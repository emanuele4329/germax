const $=id=>document.getElementById(id);
const categories=['Automóvel','Residencial','Empresarial','Rural','Vida','Saúde','Previdência','Outros'];
const statuses=['Recebido','Em analise','Em atendimento','Aguardando cliente','Concluido'];
const names={original:'Original GERMAX',natal:'Natal',carnaval:'Carnaval',pascoa:'Páscoa','ano-novo':'Ano-Novo','festa-junina':'Festa Junina',halloween:'Halloween',primavera:'Primavera'};
const icons={original:'',natal:'🎄 ❄️ ✨',carnaval:'🎭 🎉 🎊',pascoa:'🐰 🌷 🥚','ano-novo':'🎆 ⭐ ✨','festa-junina':'🚩 🌽 🎈',halloween:'🎃 🦇 👻',primavera:'🌸 🌷 🦋'};
let me=null,config={theme:'original',baseTheme:'original',schedule:null,whatsapp:'5566984261760'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const field=(n,t='text',label=n)=>`<label>${esc(label)}<input type="${t}" name="${n}" ${t==='password'?'minlength="12"':''} required></label>`;
const form=(id,inside,button)=>`<form id="${id}">${inside}<button type="submit">${button}</button></form>`;
const options=a=>a.map(x=>`<option>${esc(x)}</option>`).join('');
function message(t){for(const id of ['notice','adminNotice'])if($(id))$(id).textContent=t;}
function paint(theme){
 document.documentElement.dataset.theme=theme in names?theme:'original';
 const season=$('season'),decor=$('decorations');
 if(season){season.hidden=theme==='original';season.textContent=theme==='original'?'':icons[theme]+' '+names[theme]+' • GERMAX';}
 if(decor)decor.textContent=theme==='original'?'':icons[theme].repeat(3);
}
async function api(path,method='GET',data){
 let response;
 try{response=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json'},credentials:'same-origin',...(data===undefined?{}:{body:JSON.stringify(data)})});}
 catch{throw Error('Sem conexão com o servidor. Abra o site publicado no Render, não o arquivo da pasta Downloads.');}
 const payload=await response.json().catch(()=>({error:'Resposta inválida do servidor. Verifique os Logs do Render.'}));
 if(!response.ok)throw Error(payload.error||'Falha na operação');
 return payload;
}
async function loadConfig(){
 config=await api('config');paint(config.theme);
 const w=$('whatsapp');if(w&&/^\d{10,15}$/.test(config.whatsapp)){w.href='https://wa.me/'+config.whatsapp;w.hidden=false;}
}
function bind(id,fn){const el=$(id);if(!el)return;el.onsubmit=async e=>{e.preventDefault();try{await fn(Object.fromEntries(new FormData(el)));}catch(err){message(err.message);}};}
function showAccess(){
 if(!$('account')||!$('adminAccount'))return;
 if(me){$('account').innerHTML=me.role==='client'?'<p>Carregando seus dados...</p>':'<p>Você está conectado como administrador.</p>';$('adminAccount').innerHTML=me.role==='admin'?'<p>Carregando painel...</p>':'<p>Você está conectado como cliente.</p>';return;}
 const base=field('email','email','E-mail')+field('password','password','Senha');
 $('account').innerHTML=`<div class="client-access"><div id="loginView">${form('clientLogin','<h3>Entrar na minha conta</h3>'+base,'Entrar')}<p class="access-switch">Não tem uma conta? <button type="button" class="text-button" id="showRegister">Cadastre-se</button></p></div><div id="registerView" hidden>${form('register','<h3>Criar minha conta</h3>'+field('name','text','Nome completo')+base,'Criar conta')}<p class="access-switch">Já tem uma conta? <button type="button" class="text-button" id="showLogin">Entrar</button></p></div></div>`;
 $('adminAccount').innerHTML=form('adminLogin','<h3>Acesso administrativo</h3><p>Somente para pessoas autorizadas.</p>'+base,'Entrar como administrador');
 $('showRegister').onclick=()=>{$('loginView').hidden=true;$('registerView').hidden=false;message('');};
 $('showLogin').onclick=()=>{$('loginView').hidden=false;$('registerView').hidden=true;message('');};
 for(const [id,role] of [['clientLogin','client'],['adminLogin','admin']])bind(id,async data=>{await api('login','POST',{...data,role});await refresh();message('Login realizado.');});
 bind('register',async data=>{await api('register','POST',data);await api('login','POST',{email:data.email,password:data.password,role:'client'});await refresh();message('Cadastro realizado!');});
}
function scheduleForm(){
 const s=config.schedule;
 return form('appearanceForm',`<h3>Contato e agendamento</h3><label>WhatsApp com DDI e DDD<input name="whatsapp" required value="${esc(config.whatsapp)}"></label><label class="check"><input type="checkbox" name="enabled" ${s?'checked':''}> Ativar agendamento</label><label>Tema agendado<select name="scheduledTheme">${Object.entries(names).map(([key,n])=>`<option value="${key}" ${s?.theme===key?'selected':''}>${n}</option>`).join('')}</select></label><label>Início<input type="date" name="start" value="${esc(s?.start)}"></label><label>Fim<input type="date" name="end" value="${esc(s?.end)}"></label><small>Fuso horário: Mato Grosso. O tema manual retorna após o período.</small>`,'Salvar contato e agendamento');
}
async function refresh(){
 me=await api('me');
 const reviews=await api('reviews');
 if($('reviews'))$('reviews').innerHTML=reviews.filter(x=>x.approved).map(r=>`<article class="tile"><strong>${'★'.repeat(r.rating)}</strong><p>${esc(r.comment)}</p><small>${esc(r.name)}</small></article>`).join('')||'<p>Nenhuma avaliação publicada.</p>';
 if(!$('account'))return;
 if(!me){showAccess();return;}
 const req=await api('requests');
 let html=`<p>Olá, ${esc(me.name)}! <button id="logout" type="button">Sair</button></p>`;
 if(me.role==='admin'){
   const clients=await api('clients');
   html+='<h3>Painel administrativo</h3>';
   html+=form('newAdmin','<h3>Cadastrar administrador autorizado</h3>'+field('name','text','Nome')+field('email','email','E-mail')+field('password','password','Senha (mínimo 12 caracteres)'),'Cadastrar administrador');
   html+=form('themeForm',`<h3>Personalização do site</h3><label>Tema visual<select name="theme" id="themeSelect">${Object.entries(names).map(([k,n])=>`<option value="${k}" ${k===config.baseTheme?'selected':''}>${n}</option>`).join('')}</select></label><p>A seleção mostra a prévia. Salve para publicar.</p>`,'Salvar tema');
   html+='<button type="button" id="cancelPreview">Cancelar prévia</button>'+scheduleForm();
   html+=`<div class="grid">${[['Clientes',clients.length],['Cotações',req.filter(x=>x.kind==='Cotacao').length],['Assistências',req.filter(x=>x.kind==='Assistencia').length]].map(([n,v])=>`<div class="tile">${n}<h2>${v}</h2></div>`).join('')}</div>`;
   html+='<h3>Clientes</h3>'+clients.map(c=>`<p>${esc(c.name)} — ${esc(c.email)}</p>`).join('');
   html+='<h3>Moderar avaliações</h3>'+reviews.map(r=>`<div class="tile">${esc(r.comment)} (${r.rating}/5) <button type="button" data-review="${r.id}" data-approved="${!r.approved}">${r.approved?'Ocultar':'Aprovar'}</button></div>`).join('');
 }else{
   html+=form('request','<h3>Nova solicitação</h3><label>Tipo<select name="kind">'+options(['Cotacao','Assistencia'])+'</select></label><label>Categoria<select name="category">'+options(categories)+'</select></label><label>Descrição<textarea name="description" required></textarea></label>','Enviar solicitação');
   html+=form('review','<h3>Avaliar atendimento</h3><label>Nota<select name="rating">'+options([5,4,3,2,1])+'</select></label><label>Comentário<textarea name="comment" required></textarea></label>','Enviar avaliação');
 }
 html+='<h3>Solicitações e protocolos</h3>'+req.map(r=>`<article class="tile"><strong>GER-${String(r.id).padStart(6,'0')} • ${esc(r.kind)} • ${esc(r.category)}</strong><p>${esc(r.description)}</p><p>Status: ${esc(r.status)}</p><p>Resposta: ${esc(r.response)}</p>${me.role==='admin'?form('req'+r.id,`<label>Status<select name="status">${statuses.map(x=>`<option ${x===r.status?'selected':''}>${x}</option>`).join('')}</select></label><label>Responsável<input name="assigned" value="${esc(r.assigned)}"></label><label>Resposta<textarea name="response">${esc(r.response)}</textarea></label>`,'Salvar'):''}</article>`).join('');
 $(me.role==='admin'?'adminAccount':'account').innerHTML=html;
 $('logout').onclick=async()=>{await api('logout','POST',{});await refresh();};
 if(me.role==='admin'){
   bind('newAdmin',async d=>{await api('admins','POST',d);$('newAdmin').reset();message('Administrador cadastrado.');});
   bind('themeForm',async d=>{await api('theme','PATCH',d);await loadConfig();message('Tema publicado.');});
   $('themeSelect').onchange=e=>{paint(e.target.value);message('Prévia do tema. Clique em Salvar tema para publicar.');};
   $('cancelPreview').onclick=()=>{paint(config.theme);$('themeSelect').value=config.baseTheme;};
   bind('appearanceForm',async d=>{await api('appearance','PATCH',{whatsapp:d.whatsapp.replace(/\D/g,''),schedule:d.enabled?{theme:d.scheduledTheme,start:d.start,end:d.end}:null});await loadConfig();await refresh();message('Contato e agendamento salvos.');});
   req.forEach(r=>bind('req'+r.id,async d=>{await api('requests/'+r.id,'PATCH',d);await refresh();message('Solicitação atualizada.');}));
   document.querySelectorAll('[data-review]').forEach(b=>b.onclick=async()=>{await api('reviews/'+b.dataset.review,'PATCH',{approved:b.dataset.approved==='true'});await refresh();});
 }else{
   bind('request',async d=>{const r=await api('requests','POST',d);await refresh();message('Solicitação registrada: GER-'+String(r.id).padStart(6,'0'));});
   bind('review',async d=>{await api('reviews','POST',{...d,rating:Number(d.rating)});await refresh();message('Avaliação enviada para moderação.');});
 }
}
if($('services'))$('services').innerHTML=categories.map(c=>`<article class="tile"><h3>${c}</h3><p>Consulte opções e condições com a equipe.</p><a class="button" href="conta.html#conta" target="_blank" rel="noopener">Solicitar</a></article>`).join('');
if($('account'))showAccess();
if(location.protocol==='file:')message('Para fazer cadastro ou login, use o endereço publicado no Render.');
else loadConfig().then(refresh).catch(e=>message(e.message));