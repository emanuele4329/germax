
const valid=(s,max=2000)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
const idOk=x=>/^[1-9]\d{0,8}$/.test(String(x));
const isoDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const money=x=>typeof x==='string'&&/^\d{1,8}(\.\d{1,2})?$/.test(x)?Math.round(Number(x)*100):null;
const contentKeys=['about','team','partners','news'];
export function installMore(app,pool,{auth,admin,wrap,setting,setSetting}){
 const client=(q,s,n)=>q.session.user?.role==='client'?n():s.status(403).json({error:'Área exclusiva de clientes'});
 const audit=(q,action)=>pool.query('INSERT INTO germax_audit(actor_id,action) VALUES($1,$2)',[q.session.user.id,action]);
 async function access(q){if(!idOk(q.params.id))return null;return (await pool.query('SELECT id,user_id FROM requests WHERE id=$1 AND ($2 OR user_id=$3)',[q.params.id,q.session.user.role==='admin',q.session.user.id])).rows[0];}
 app.get('/api/chat/:id',auth,wrap(async(q,s)=>{
   if(!await access(q))return s.status(404).json({error:'Protocolo não encontrado'});
   const rows=(await pool.query('SELECT * FROM (SELECT id,sender_role,body,created_at FROM germax_chat WHERE request_id=$1 ORDER BY id DESC LIMIT 200) c ORDER BY id',[q.params.id])).rows;
   s.json(rows);
 }));
 app.post('/api/chat/:id',auth,wrap(async(q,s)=>{
   const request=await access(q);if(!request)return s.status(404).json({error:'Protocolo não encontrado'});
   if(!valid(q.body?.body))return s.status(400).json({error:'Digite uma mensagem de até 2000 caracteres'});
   const role=q.session.user.role;
   await pool.query("WITH sent AS (INSERT INTO germax_chat(request_id,sender_id,sender_role,body) VALUES($1,$2,$3,$4) RETURNING request_id) INSERT INTO germax_notifications(user_id,request_id,message) SELECT $5,request_id,'Nova mensagem da GERMAX no seu protocolo.' FROM sent WHERE $3='admin'",[request.id,q.session.user.id,role,q.body.body.trim(),request.user_id]);
   s.status(201).json({ok:true});
 }));
 app.get('/api/appointments',auth,wrap(async(q,s)=>{
   const isAdmin=q.session.user.role==='admin';
   s.json((await pool.query("SELECT a.id,to_char(a.requested_at,'YYYY-MM-DD HH24:MI') AS requested_at,a.reason,a.status,u.name FROM germax_appointments a JOIN users u ON u.id=a.user_id WHERE ($1 OR a.user_id=$2) ORDER BY a.requested_at DESC LIMIT 300",[isAdmin,q.session.user.id])).rows);
 }));
 app.post('/api/appointments',client,wrap(async(q,s)=>{
   const {date,time,reason}=q.body||{};
   const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Cuiaba',dateStyle:'short',timeStyle:'short'}).format(new Date()).replace(',','');
   if(!isoDate(date)||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)||date+' '+time<=now||!valid(reason,500))return s.status(400).json({error:'Informe uma data futura, horário e motivo'});
   await pool.query('INSERT INTO germax_appointments(user_id,requested_at,reason) VALUES($1,$2,$3)',[q.session.user.id,date+' '+time,reason.trim()]);s.status(201).json({ok:true});
 }));
 app.patch('/api/appointments/:id',admin,wrap(async(q,s)=>{
   if(!idOk(q.params.id)||!['Pendente','Confirmado','Cancelado','Concluído'].includes(q.body?.status))return s.status(400).json({error:'Status inválido'});
   try{const result=await pool.query("WITH changed AS (UPDATE germax_appointments SET status=$1 WHERE id=$2 RETURNING user_id) INSERT INTO germax_notifications(user_id,message) SELECT user_id,'Seu agendamento presencial foi atualizado: '||$1 FROM changed",[q.body.status,q.params.id]);if(!result.rowCount)return s.status(404).json({error:'Agendamento não encontrado'});}
   catch(e){if(e.code==='23505')return s.status(409).json({error:'Este horário já está confirmado para outro atendimento'});throw e;}
   await audit(q,'Atualização de agendamento presencial');s.json({ok:true});
 }));
 app.get('/api/renewals',auth,wrap(async(q,s)=>{
   s.json((await pool.query("SELECT p.id,p.category,p.insurer,p.policy_number,p.ends_on,u.name,(p.ends_on-(now() AT TIME ZONE 'America/Cuiaba')::date) AS days_left FROM germax_policies p JOIN users u ON u.id=p.user_id WHERE p.status='Ativa' AND p.ends_on IS NOT NULL AND p.ends_on<=(now() AT TIME ZONE 'America/Cuiaba')::date+30 AND ($1 OR p.user_id=$2) ORDER BY p.ends_on",[q.session.user.role==='admin',q.session.user.id])).rows);
 }));
 app.get('/api/sales',admin,wrap(async(q,s)=>{
   const rows=(await pool.query('SELECT s.*,r.category FROM germax_sales s JOIN requests r ON r.id=s.request_id ORDER BY s.sold_on DESC,s.id DESC')).rows;
   s.json(rows);
 }));
 app.post('/api/sales',admin,wrap(async(q,s)=>{
   const {requestId,amount,commission,soldOn}=q.body||{},a=money(amount),c=money(commission);
   const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Cuiaba'}).format(new Date());
   if(!idOk(requestId)||a===null||c===null||c>a||!isoDate(soldOn)||soldOn>today)return s.status(400).json({error:'Confira protocolo, valores e data da contratação'});
   const result=await pool.query("INSERT INTO germax_sales(request_id,amount_cents,commission_cents,sold_on) SELECT id,$2,$3,$4 FROM requests WHERE id=$1 AND kind='Cotacao' ON CONFLICT(request_id) DO NOTHING RETURNING id",[requestId,a,c,soldOn]);
   if(!result.rowCount)return s.status(409).json({error:'Cotação inexistente ou contratação já registrada'});
   await audit(q,'Registro de contratação');s.status(201).json({ok:true});
 }));
 app.get('/api/pages',wrap(async(q,s)=>{let data={};try{data=JSON.parse(await setting('publicPages')||'{}')||{};}catch{}s.json(Object.fromEntries(contentKeys.map(k=>[k,typeof data[k]==='string'?data[k]:''])));}));
 app.patch('/api/pages',admin,wrap(async(q,s)=>{
   if(contentKeys.some(k=>typeof q.body?.[k]!=='string'||q.body[k].length>5000))return s.status(400).json({error:'Cada seção aceita até 5000 caracteres'});
   await setSetting('publicPages',JSON.stringify(Object.fromEntries(contentKeys.map(k=>[k,q.body[k].trim()]))));await audit(q,'Edição de páginas institucionais');s.json({ok:true});
 }));
}
