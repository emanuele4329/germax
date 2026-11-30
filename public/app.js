const $=id=>document.getElementById(id);
const categories=['Automóvel','Residencial','Empresarial','Rural','Vida','Saúde','Previdência','Outros'];
const statuses=['Recebido','Em analise','Em atendimento','Aguardando cliente','Concluido'];
const names={original:'Original GERMAX',natal:'Natal',carnaval:'Carnaval',pascoa:'Páscoa','ano-novo':'Ano-Novo','festa-junina':'Festa Junina',halloween:'Halloween',primavera:'Primavera'};
const icons={original:'',natal:'🎄 ❄️ ✨',carnaval:'🎭 🎉 🎊',pascoa:'🐰 🌷 🥚','ano-novo':'🎆 ⭐ ✨','festa-junina':'🚩 🌽 🎈',halloween:'🎃 🦇 👻',primavera:'🌸 🌷 🦋'};
let me=null,clientTab='solicitacoes',config={theme:'original',baseTheme:'original',schedule:null,whatsapp:'5566984261760'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const field=(n,t='text',label=n)=>`<label>${esc(label)}<input type="${t}" name="${n}" ${t==='password'?'minlength="12"':''} required></label>`;
const form=(id,inside,button)=>`<form id="${id}">${inside}<button type="submit">${button}</button></form>`;
const options=a=>a.map(x=>`<option>${esc(x)}</option>`).join('');
function message(t){for(const id of ['notice','adminNotice','sessionNotice'])if($(id))$(id).textContent=t;}
const clientTabs={solicitacoes:'Nova solicitação',avaliar:'Avaliar atendimento',protocolos:'Meus protocolos'};
function selectClientTab(tab,updateUrl=false){
 if(!Object.hasOwn(clientTabs,tab))tab='solicitacoes';
 clientTab=tab;
 if(updateUrl&&location.hash!=='#'+tab)history.replaceState(null,'','#'+tab);
 document.querySelectorAll('[data-client-tab]').forEach(b=>{
   const active=b.dataset.clientTab===tab;
   b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;
 });
 document.querySelectorAll('[data-client-panel]').forEach(p=>p.hidden=p.dataset.clientPanel!==tab);
}
function tabFromHash(){const hash=location.hash.slice(1);return Object.hasOwn(clientTabs,hash)?hash:null;}
async function signOut(){
 const button=$('headerLogout');if(button)button.disabled=true;
 try{
   await api('logout','POST',{});
   me=null;clientTab='solicitacoes';
   if($('account')){
     history.replaceState(null,'','#conta');
     showAccess();
     window.scrollTo(0,0);
   }else{syncAccess();}
   message('Você saiu da sua conta.');
 }catch(err){message(err.message);}
 finally{if(button)button.disabled=false;}
}
if($('headerLogout'))$('headerLogout').addEventListener('click',signOut);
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
 if(/^\d{10,15}$/.test(config.whatsapp)){const w=$('whatsapp');if(w){w.href='https://wa.me/'+config.whatsapp;w.hidden=false;}document.querySelectorAll('.slide-secondary').forEach(a=>a.href='https://wa.me/'+config.whatsapp);}
}
function bind(id,fn){const el=$(id);if(!el)return;el.onsubmit=async e=>{e.preventDefault();try{await fn(Object.fromEntries(new FormData(el)));}catch(err){message(err.message);}};}
function syncAccess(){
 const intro=document.querySelector('.account-intro'),tabs=document.querySelector('.account-tabs'),client=$('conta'),admin=$('administracao');
 const accountLink=$('homeAccountLink');
 if(accountLink)accountLink.textContent=me?'Minha conta':'Minha conta / Cadastro';
 const logout=$('headerLogout');if(logout)logout.hidden=!me;
 if(!intro)return;
 intro.hidden=!!me;
 const adminView=me?me.role==='admin':location.hash==='#administracao';
 client.hidden=adminView;admin.hidden=!adminView;
 if(tabs)tabs.querySelectorAll('a').forEach(a=>{const active=a.hash===(adminView?'#administracao':'#conta');if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 const loading=$('accountLoading');if(loading)loading.hidden=true;
}
window.addEventListener('hashchange',()=>{syncAccess();if(me?.role==='client')selectClientTab(tabFromHash()||'solicitacoes');});
function showAccess(){
 if(!$('account')||!$('adminAccount'))return;
 syncAccess();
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
function renderReviews(reviews){
 if(!$('reviews'))return;
 const visible=reviews.filter(x=>x.approved);
 const score=$('reviewSummary');
 if(score)score.textContent=visible.length?(visible.reduce((sum,x)=>sum+x.rating,0)/visible.length).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+' / 5 · '+visible.length+(visible.length===1?' avaliação':' avaliações'):'Seja o primeiro a compartilhar sua experiência.';
 $('reviews').innerHTML=visible.map(r=>`<article class="tile review-card"><div class="review-stars" aria-label="${r.rating} de 5 estrelas">${'★'.repeat(r.rating)}<span>${'☆'.repeat(5-r.rating)}</span></div><p>${esc(r.comment)}</p><div class="review-author"><span class="avatar" aria-hidden="true">${esc(String(r.name||'Cliente').slice(0,1).toUpperCase())}</span><div><strong>${esc(r.name||'Cliente')}</strong><small>${r.created_at?esc(new Date(r.created_at).toLocaleDateString('pt-BR')):''}</small></div></div></article>`).join('')||'<p class="empty-reviews">Nenhuma avaliação publicada ainda.</p>';
}
async function refresh(){
 me=await api('me');syncAccess();
 const reviews=await api('reviews');
 renderReviews(reviews);
 if(!$('account'))return;
 if(!me){showAccess();return;}
 const req=await api('requests');
 let html=`<div class="dashboard-welcome"><div><p class="eyebrow">MINHA CONTA</p><h3>Olá, ${esc(me.name)}!</h3><p>${me.role==='admin'?'Gerencie a plataforma GERMAX.':'Acompanhe seus seguros e compartilhe sua experiência.'}</p></div></div>`;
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
   clientTab=tabFromHash()||clientTab;
   html+='<div class="client-tabs" role="tablist" aria-label="Área do cliente">'+Object.entries(clientTabs).map(([key,label])=>`<button type="button" role="tab" id="tab-${key}" data-client-tab="${key}" aria-controls="panel-${key}" aria-selected="${key===clientTab}" tabindex="${key===clientTab?0:-1}">${label}</button>`).join('')+'</div>';
   html+='<div role="tabpanel" id="panel-solicitacoes" aria-labelledby="tab-solicitacoes" data-client-panel="solicitacoes">';
   html+=form('request','<h3>Nova solicitação</h3><label>Tipo<select name="kind">'+options(['Cotacao','Assistencia'])+'</select></label><label>Categoria<select name="category">'+options(categories)+'</select></label><label>Descrição<textarea name="description" required></textarea></label>','Enviar solicitação');
   html+='</div><div role="tabpanel" id="panel-avaliar" aria-labelledby="tab-avaliar" data-client-panel="avaliar" hidden>';
   html+=form('review','<h3>Avaliar atendimento</h3><label>Nota<select name="rating">'+options([5,4,3,2,1])+'</select></label><label>Comentário<textarea name="comment" maxlength="2000" required></textarea></label><p class="review-disclosure">Sua nota, comentário e primeiro nome serão publicados no site. Não inclua dados pessoais, documentos ou informações de apólices.</p><label class="check"><input type="checkbox" name="publicConsent" required> Concordo com a publicação da avaliação.</label>','Enviar avaliação');
   html+='</div><div role="tabpanel" id="panel-protocolos" aria-labelledby="tab-protocolos" data-client-panel="protocolos" hidden>';
 }
 html+='<h3>Solicitações e protocolos</h3>'+(!req.length?'<p class="empty-reviews">Nenhuma solicitação registrada ainda.</p>':'')+req.map(r=>`<article class="tile"><strong>GER-${String(r.id).padStart(6,'0')} • ${esc(r.kind)} • ${esc(r.category)}</strong><p>${esc(r.description)}</p><p>Status: ${esc(r.status)}</p><p>Resposta: ${esc(r.response)}</p>${me.role==='admin'?form('req'+r.id,`<label>Status<select name="status">${statuses.map(x=>`<option ${x===r.status?'selected':''}>${x}</option>`).join('')}</select></label><label>Responsável<input name="assigned" value="${esc(r.assigned)}"></label><label>Resposta<textarea name="response">${esc(r.response)}</textarea></label>`,'Salvar'):''}</article>`).join('');
 if(me.role==='client')html+='</div>';
 $(me.role==='admin'?'adminAccount':'account').innerHTML=html;
 if(me.role==='client'){
   const buttons=Array.from(document.querySelectorAll('[data-client-tab]'));
   buttons.forEach((b,i)=>{
     b.onclick=()=>{message('');selectClientTab(b.dataset.clientTab,true);};
     b.onkeydown=e=>{
       const next=e.key==='ArrowRight'?(i+1)%buttons.length:e.key==='ArrowLeft'?(i+buttons.length-1)%buttons.length:e.key==='Home'?0:e.key==='End'?buttons.length-1:-1;
       if(next<0)return;e.preventDefault();buttons[next].click();buttons[next].focus();
     };
   });
   selectClientTab(clientTab);
 }
 if(me.role==='admin'){
   bind('newAdmin',async d=>{await api('admins','POST',d);$('newAdmin').reset();message('Administrador cadastrado.');});
   bind('themeForm',async d=>{await api('theme','PATCH',d);await loadConfig();message('Tema publicado.');});
   $('themeSelect').onchange=e=>{paint(e.target.value);message('Prévia do tema. Clique em Salvar tema para publicar.');};
   $('cancelPreview').onclick=()=>{paint(config.theme);$('themeSelect').value=config.baseTheme;};
   bind('appearanceForm',async d=>{await api('appearance','PATCH',{whatsapp:d.whatsapp.replace(/\D/g,''),schedule:d.enabled?{theme:d.scheduledTheme,start:d.start,end:d.end}:null});await loadConfig();await refresh();message('Contato e agendamento salvos.');});
   req.forEach(r=>bind('req'+r.id,async d=>{await api('requests/'+r.id,'PATCH',d);await refresh();message('Solicitação atualizada.');}));
   document.querySelectorAll('[data-review]').forEach(b=>b.onclick=async()=>{await api('reviews/'+b.dataset.review,'PATCH',{approved:b.dataset.approved==='true'});await refresh();});
 }else{
   bind('request',async d=>{const r=await api('requests','POST',d);clientTab='protocolos';history.replaceState(null,'','#protocolos');await refresh();message('Solicitação registrada: GER-'+String(r.id).padStart(6,'0'));});
   bind('review',async d=>{await api('reviews','POST',{...d,rating:Number(d.rating)});$('review').reset();message('Avaliação publicada! Ela já está disponível na página inicial.');});
 }
}
if($('services'))$('services').innerHTML=categories.map(c=>`<article class="tile"><h3>${c}</h3><p>Consulte opções e condições com a equipe.</p><a class="button" href="conta.html#solicitacoes" target="_blank" rel="noopener">Solicitar</a></article>`).join('');
if(location.protocol==='file:'){
 if($('account'))showAccess();
 message('Para fazer cadastro ou login, use o endereço publicado no Render.');
}else{
 loadConfig().catch(e=>console.warn(e.message));
 refresh().catch(e=>{const loading=$('accountLoading');if(loading)loading.textContent=e.message;else if($('reviews'))$('reviews').textContent=e.message;message(e.message);});
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden)return;
   api('me').then(session=>{
     const changed=session?.id!==me?.id||session?.role!==me?.role;
     if(changed&&$('account')){me=session;refresh().catch(e=>message(e.message));}
     else{me=session;syncAccess();}
   }).catch(()=>{});
   if($('reviews'))api('reviews').then(renderReviews).catch(()=>{});
 });
}