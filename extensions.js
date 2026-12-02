
import bcrypt from 'bcryptjs';
import {rateLimit} from 'express-rate-limit';

const valid=(x,max=2000)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const themeNames=["original","natal","carnaval","pascoa","ano-novo","festa-junina","halloween","primavera","dia-das-maes","dia-dos-pais","black-friday","institucional","outubro-rosa","novembro-azul","semana-cliente","aniversario-germax","setembro-amarelo","dia-da-mulher"];
const policyStatuses=['Ativa','Pendente','Encerrada','Cancelada'];
const safeImage=x=>{try{const u=new URL(x);return u.protocol==='https:'&&u.hostname==='images.pexels.com'&&!u.username&&!u.password&&u.pathname.startsWith('/photos/');}catch{return false;}};
const csvCell=x=>{let s=String(x??'');if(/^[\s]*[=+\-@]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
export function installExtensions(app,pool,{wrap,auth,admin,setting,setSetting}){
 const client=(q,s,n)=>q.session.user?.role==='client'?n():s.status(403).json({error:'Acesso exclusivo de clientes'});
 const audit=async(q,action)=>pool.query('INSERT INTO germax_audit(actor_id,action) VALUES($1,$2)',[q.session.user.id,action]);
 const json=async(key,fallback)=>{try{return JSON.parse(await setting(key)||'null')??fallback;}catch{return fallback;}};
 app.get('/api/profile',auth,wrap(async(q,s)=>{const r=(await pool.query('SELECT id,name,email,role,password IS NOT NULL AS has_password FROM users WHERE id=$1',[q.session.user.id])).rows[0];s.json(r);}));
 app.patch('/api/profile',auth,wrap(async(q,s)=>{
   const {name}=q.body||{};if(!valid(name,120))return s.status(400).json({error:'Informe um nome válido'});
   await pool.query('UPDATE users SET name=$1 WHERE id=$2',[name.trim(),q.session.user.id]);q.session.user.name=name.trim();s.json({ok:true});
 }));
 app.post('/api/password',auth,rateLimit({windowMs:60000,limit:5}),wrap(async(q,s)=>{
   const {currentPassword,newPassword}=q.body||{};
   if(!valid(currentPassword,72)||!valid(newPassword,72)||newPassword.length<12||Buffer.byteLength(newPassword)>72)return s.status(400).json({error:'Use uma nova senha de 12 a 72 bytes'});
   const u=(await pool.query('SELECT password FROM users WHERE id=$1',[q.session.user.id])).rows[0];
   if(u?.password===null)return s.status(409).json({error:'Esta conta usa o acesso pelo Google.'});
   if(!u||!await bcrypt.compare(currentPassword,u.password))return s.status(403).json({error:'Senha atual incorreta'});
   await pool.query('UPDATE users SET password=$1 WHERE id=$2',[await bcrypt.hash(newPassword,12),q.session.user.id]);s.json({ok:true});
 }));
 app.get('/api/notifications',client,wrap(async(q,s)=>s.json((await pool.query('SELECT id,request_id,message,created_at,read_at FROM germax_notifications WHERE user_id=$1 ORDER BY id DESC LIMIT 100',[q.session.user.id])).rows)));
 app.post('/api/notifications/read',client,wrap(async(q,s)=>{await pool.query('UPDATE germax_notifications SET read_at=now() WHERE user_id=$1 AND read_at IS NULL',[q.session.user.id]);s.json({ok:true});}));
 app.get('/api/my-reviews',client,wrap(async(q,s)=>s.json((await pool.query('SELECT id,rating,comment,approved,created_at FROM reviews WHERE user_id=$1 ORDER BY id DESC',[q.session.user.id])).rows)));
 app.get('/api/policies',auth,wrap(async(q,s)=>{const isAdmin=q.session.user.role==='admin';s.json((await pool.query(isAdmin?'SELECT p.*,u.name AS client_name FROM germax_policies p JOIN users u ON u.id=p.user_id ORDER BY p.id DESC':'SELECT id,category,insurer,policy_number,starts_on,ends_on,status,notes FROM germax_policies WHERE user_id=$1 ORDER BY id DESC',isAdmin?[]:[q.session.user.id])).rows);}));
 app.post('/api/policies',admin,wrap(async(q,s)=>{
   const {userId,category,insurer,policyNumber,startsOn,endsOn,status,notes}=q.body||{};
   if(!Number.isSafeInteger(Number(userId))||Number(userId)<1||!valid(category,100)||!valid(insurer,160)||!valid(policyNumber,120)||!date(startsOn)||!date(endsOn)||startsOn>endsOn||!policyStatuses.includes(status)||typeof notes!=='string'||notes.length>2000)return s.status(400).json({error:'Preencha os dados da apólice e confira as datas'});
   const u=(await pool.query("SELECT id FROM users WHERE id=$1 AND role='client'",[Number(userId)])).rows[0];if(!u)return s.status(404).json({error:'Cliente não encontrado'});
   await pool.query('INSERT INTO germax_policies(user_id,category,insurer,policy_number,starts_on,ends_on,status,notes) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[u.id,category.trim(),insurer.trim(),policyNumber.trim(),startsOn,endsOn,status,notes.trim()]);await audit(q,'Cadastro de apólice');s.status(201).json({ok:true});
 }));
 app.patch('/api/policies/:id',admin,wrap(async(q,s)=>{
   if(!policyStatuses.includes(q.body?.status)||!/^\d+$/.test(q.params.id))return s.status(400).json({error:'Status inválido'});
   const r=await pool.query('UPDATE germax_policies SET status=$1 WHERE id=$2',[q.body.status,q.params.id]);if(!r.rowCount)return s.status(404).json({error:'Apólice não encontrada'});
   await audit(q,'Atualização de apólice');s.json({ok:true});
 }));
 app.get('/api/site-content',wrap(async(q,s)=>s.json({banners:await json('banners',[]),intensity:await json('themeIntensity','normal')})));
 app.patch('/api/banners',admin,wrap(async(q,s)=>{
   const banners=q.body?.banners;if(!Array.isArray(banners)||banners.length!==3||banners.some(b=>!valid(b.tag,70)||!valid(b.title,120)||!valid(b.copy,250)||!valid(b.alt,150)||!safeImage(b.image)))return s.status(400).json({error:'Informe os três banners. Use URLs HTTPS de images.pexels.com e textos válidos.'});
   await setSetting('banners',JSON.stringify(banners.map(({tag,title,copy,alt,image})=>({tag:tag.trim(),title:title.trim(),copy:copy.trim(),alt:alt.trim(),image}))));await audit(q,'Edição dos banners');s.json({ok:true});
 }));
 app.delete('/api/banners',admin,wrap(async(q,s)=>{await setSetting('banners','[]');await audit(q,'Restauração dos banners');s.json({ok:true});}));
 app.patch('/api/theme-intensity',admin,wrap(async(q,s)=>{
   if(!['off','light','normal'].includes(q.body?.intensity))return s.status(400).json({error:'Intensidade inválida'});
   await setSetting('themeIntensity',JSON.stringify(q.body.intensity));await audit(q,'Ajuste das animações');s.json({ok:true});
 }));
 app.get('/api/calendar',wrap(async(q,s)=>s.json(await json('calendar',[]))));
 app.patch('/api/calendar',admin,wrap(async(q,s)=>{
   const entries=q.body?.entries;if(!Array.isArray(entries)||entries.length>24||entries.some(e=>!themeNames.includes(e.theme)||!date(e.start)||!date(e.end)||e.start>e.end))return s.status(400).json({error:'Calendário inválido (até 24 períodos)'});
   const ordered=entries.map(({theme,start,end})=>({theme,start,end})).sort((a,b)=>a.start.localeCompare(b.start));
   if(ordered.some((e,i)=>i>0&&e.start<=ordered[i-1].end))return s.status(400).json({error:'Os períodos do calendário não podem se sobrepor'});
   await setSetting('calendar',JSON.stringify(ordered));await audit(q,'Atualização do calendário');s.json({ok:true});
 }));
 app.get('/api/audit',admin,wrap(async(q,s)=>s.json((await pool.query('SELECT a.action,a.created_at,u.name FROM germax_audit a LEFT JOIN users u ON u.id=a.actor_id ORDER BY a.id DESC LIMIT 150')).rows)));
 app.get('/api/report.csv',admin,wrap(async(q,s)=>{
   const rows=(await pool.query('SELECT id,kind,category,status,created_at FROM requests ORDER BY id DESC')).rows;
   const lines=[['Protocolo','Tipo','Categoria','Status','Data'],...rows.map(r=>['GER-'+String(r.id).padStart(6,'0'),r.kind,r.category,r.status,r.created_at.toISOString()])];
   s.set('Content-Type','text/csv; charset=utf-8');s.attachment('germax-solicitacoes.csv');s.set('Content-Type','text/csv; charset=utf-8');s.send('\uFEFF'+lines.map(row=>row.map(csvCell).join(';')).join('\r\n'));
 }));
}
