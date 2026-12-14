const $=id=>document.getElementById(id);
const categories=['Automóvel','Residencial','Empresarial','Rural','Vida','Saúde','Previdência','Outros'];
const statuses=['Recebido','Em analise','Em atendimento','Aguardando cliente','Concluido'];
const themes={
  "original": {
    "name": "Original GERMAX",
    "msg": "",
    "shape": ""
  },
  "natal": {
    "name": "Natal",
    "msg": "Proteção e esperança neste Natal.",
    "shape": "snow"
  },
  "carnaval": {
    "name": "Carnaval",
    "msg": "Celebre com alegria e segurança.",
    "shape": "confetti"
  },
  "pascoa": {
    "name": "Páscoa",
    "msg": "Renove a esperança e cuide de quem você ama.",
    "shape": "egg"
  },
  "ano-novo": {
    "name": "Ano-Novo",
    "msg": "Um novo ciclo de conquistas e proteção.",
    "shape": "spark"
  },
  "festa-junina": {
    "name": "Festa Junina",
    "msg": "Celebre as tradições com segurança.",
    "shape": "flag"
  },
  "halloween": {
    "name": "Halloween",
    "msg": "Mais tranquilidade, menos sustos.",
    "shape": "bat"
  },
  "primavera": {
    "name": "Primavera",
    "msg": "Novas possibilidades florescem com proteção.",
    "shape": "flower"
  },
  "dia-das-maes": {
    "name": "Dia das Mães",
    "msg": "Proteção para quem sempre cuidou.",
    "shape": "heart"
  },
  "dia-dos-pais": {
    "name": "Dia dos Pais",
    "msg": "Proteção para quem inspira confiança.",
    "shape": "shield"
  },
  "black-friday": {
    "name": "Black Friday",
    "msg": "Conheça nossas soluções e solicite uma cotação.",
    "shape": "spark"
  },
  "institucional": {
    "name": "Campanha institucional",
    "msg": "GERMAX. Confiança para proteger o que importa.",
    "shape": "shield"
  }
};
Object.assign(themes,{"outubro-rosa":{"name":"Outubro Rosa","msg":"Informação e cuidado fazem parte da proteção.","shape":"heart"},"novembro-azul":{"name":"Novembro Azul","msg":"Cuidar da saúde é também cuidar do futuro.","shape":"shield"},"semana-cliente":{"name":"Semana do Cliente","msg":"Obrigado por confiar na GERMAX.","shape":"spark"},"aniversario-germax":{"name":"Aniversário GERMAX","msg":"Celebrando confiança, cuidado e proteção.","shape":"confetti"},"setembro-amarelo":{"name":"Setembro Amarelo","msg":"Valorize a vida. Cuidar e acolher faz diferença.","shape":"spark"},"dia-da-mulher":{"name":"Dia da Mulher","msg":"Respeito, reconhecimento e proteção todos os dias.","shape":"flower"}});
const names=Object.fromEntries(Object.entries(themes).map(([k,v])=>[k,v.name]));
const seasonalShapes={"snow":"M16 2v28M4 9l24 14M4 23L28 9M12 5l4 4 4-4M12 27l4-4 4 4","confetti":"M5 4c20 0 3 24 23 24M4 24l6-7M22 4l5 6","egg":"M16 3C8 3 4 17 4 21a12 12 0 0024 0C28 17 24 3 16 3ZM7 15l5 3 4-3 4 3 5-3M5 23h22","spark":"M16 2v8m0 12v8M2 16h8m12 0h8M6 6l6 6m8 8 6 6M6 26l6-6m8-8 6-6","flag":"M2 5h28M5 5v19l6-5 6 5V5m3 0v15l5-4 5 4V5","bat":"M16 14 12 7 10 12C6 8 3 7 1 8l3 13 5-4 5 5 2-4 2 4 5-5 5 4 3-13c-2-1-5 0-9 4l-2-5Z","flower":"M16 16C1 15 1 2 10 4c4 1 6 7 6 12Zm0 0c1-15 14-15 12-6-1 4-7 6-12 6Zm0 0c15 1 15 14 6 12-4-1-6-7-6-12Zm0 0C15 31 2 31 4 22c1-4 7-6 12-6Z","heart":"M16 28 5 17C-2 8 8 0 16 9c8-9 18-1 11 8Z","shield":"M16 3 5 7v9c0 7 6 11 11 14 5-3 11-7 11-14V7ZM10 16l4 4 8-9"};
let me=null,clientTab='solicitacoes',config={theme:'original',baseTheme:'original',schedule:null,whatsapp:'5566984261760'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const field=(n,t='text',label=n)=>`<label>${esc(label)}<input type="${t}" name="${n}" ${t==='password'?'minlength="12"':''} required></label>`;
const form=(id,inside,button)=>`<form id="${id}">${inside}<button type="submit">${button}</button></form>`;
const options=a=>a.map(x=>`<option>${esc(x)}</option>`).join('');
function message(t){
 const target=$('account')&&me?(me.role==='admin'?'adminNotice':'notice'):'sessionNotice';
 for(const id of ['notice','adminNotice','sessionNotice'])if($(id))$(id).textContent=id===target?t:'';
}
const clientTabs={solicitacoes:'Solicitar cotação ou assistência',protocolos:'Meus protocolos',avaliar:'Minhas avaliações',apolices:'Meus seguros e vencimentos',notificacoes:'Notificações',perfil:'Meu perfil',chat:'Chat de atendimento',agenda:'Agendamento presencial',carteira:'Carteirinha digital'};
const adminTabs={painel:'Visão geral',clientes:'Clientes',solicitacoes:'Solicitações',moderacao:'Avaliações',temas:'Temas e calendário',contato:'Contato',administradores:'Administradores',conteudo:'Conteúdo do site',apolices:'Apólices dos clientes',relatorios:'Relatórios',auditoria:'Histórico de alterações',perfil:'Meu perfil',chat:'Chat de atendimento',renovacoes:'Renovações',agenda:'Agenda presencial',comercial:'Gestão comercial'};
const tabAliases={
 client:{simulador:'solicitacoes',minhasavaliacoes:'avaliar',renovacoes:'apolices'},
 admin:{cotacoes:'solicitacoes',assistencias:'solicitacoes',agendamento:'temas',calendario:'temas',banners:'conteudo',paginas:'conteudo'}
};
function canonicalTab(role,tab){return Object.hasOwn(tabAliases[role],tab)?tabAliases[role][tab]:tab;}
let adminTab='painel';
const originalClientKeys=['solicitacoes','protocolos','avaliar','apolices','notificacoes','perfil'];
const originalAdminKeys=['painel','clientes','solicitacoes','moderacao','temas','contato','administradores','conteudo','apolices','relatorios','auditoria','perfil'];
function tabMenu(items,role,active){
 const original=role==='admin'?originalAdminKeys:originalClientKeys;
 const button=([key,label])=>`<button type="button" data-dashboard-role="${role}" data-dashboard-tab="${key}" aria-current="${key===active?'page':'false'}">${label}</button>`;
 const primary=Object.entries(items).filter(([key])=>original.includes(key)).map(button).join('');
 const additional=Object.entries(items).filter(([key])=>!original.includes(key)).map(button).join('');
 return '<nav class="dashboard-menu" aria-label="'+(role==='admin'?'Menu administrativo':'Menu do cliente')+'">'+primary+'<details class="dashboard-more" '+(!original.includes(active)?'open':'')+'><summary>Mais opções</summary><div class="dashboard-more-items"><label class="menu-search">Buscar no menu<input type="search" id="dashboardSearch" placeholder="Pesquisar função" aria-label="Pesquisar função"></label>'+additional+'</div></details></nav>';
}
function panel(key,content){return `<section class="dashboard-panel" data-dashboard-panel="${key}" hidden>${content}</section>`;}
function selectDashboard(role,tab,updateUrl=false){
 const items=role==='admin'?adminTabs:clientTabs;
 const raw=updateUrl?tab:location.hash.slice(1);
 tab=canonicalTab(role,tab);
 if(!Object.hasOwn(items,tab))tab=role==='admin'?'painel':'solicitacoes';
 if(role==='admin')adminTab=tab;else clientTab=tab;
 if(updateUrl&&location.hash!=='#'+tab)history.replaceState(null,'','#'+tab);
 const host=$(role==='admin'?'adminAccount':'account');if(!host)return;
 host.querySelectorAll('[data-dashboard-tab]').forEach(b=>b.setAttribute('aria-current',b.dataset.dashboardTab===tab?'page':'false'));
 host.querySelectorAll('[data-dashboard-panel]').forEach(p=>{p.hidden=p.dataset.dashboardPanel!==tab;});
 const selected=host.querySelector('[data-dashboard-tab][aria-current="page"]');const extra=selected?.closest('.dashboard-more');if(extra)extra.open=true;
 if(role==='admin'&&tab==='solicitacoes'&&$('requestKindFilter')){
  $('requestKindFilter').value=raw==='cotacoes'?'Cotacao':raw==='assistencias'?'Assistencia':'';
  filterAdminRequests();
 }
 if(role==='client'&&tab==='apolices'&&$('policyRenewalFilter')){
  $('policyRenewalFilter').checked=raw==='renovacoes';
  filterClientPolicies();
 }
 if(role==='admin'&&tab==='temas'){
  if(raw==='agendamento'&&$('singleThemeSchedule'))$('singleThemeSchedule').open=true;
  if(raw==='calendario'&&$('yearThemeSchedule'))$('yearThemeSchedule').open=true;
 }
 if(role==='admin'&&tab==='conteudo'){
  if(raw==='paginas'&&$('institutionalEditor'))$('institutionalEditor').open=true;
  if(raw==='banners'&&$('carouselEditor'))$('carouselEditor').open=true;
 }
 if(tab==='chat')refreshChat().catch(e=>message(e.message));
}
function selectClientTab(tab,updateUrl=false){selectDashboard('client',tab,updateUrl);}
function tabFromHash(){const h=canonicalTab('client',location.hash.slice(1));return Object.hasOwn(clientTabs,h)?h:null;}
function adminFromHash(){const h=canonicalTab('admin',location.hash.slice(1));return Object.hasOwn(adminTabs,h)?h:null;}
function filterAdminRequests(){
 const kind=$('requestKindFilter')?.value||'';
 const rows=Array.from(document.querySelectorAll('#adminRequestRows [data-request-kind]'));
 rows.forEach(row=>{row.hidden=Boolean(kind&&row.dataset.requestKind!==kind);});
 if($('adminRequestsEmpty'))$('adminRequestsEmpty').hidden=rows.some(row=>!row.hidden);
}
function filterClientPolicies(){
 const onlyRenewals=$('policyRenewalFilter')?.checked;
 const rows=Array.from(document.querySelectorAll('#clientPolicyRows [data-policy-renewal]'));
 rows.forEach(row=>{row.hidden=Boolean(onlyRenewals&&row.dataset.policyRenewal!=='true');});
 if($('clientPolicyEmpty'))$('clientPolicyEmpty').hidden=rows.some(row=>!row.hidden);
 if($('clientPolicyEmpty'))$('clientPolicyEmpty').textContent=onlyRenewals?'Sem vencimentos próximos registrados.':'Nenhuma apólice cadastrada. Entre em contato com a GERMAX.';
}
function requestEditor(){
 return form('request','<h3>Nova solicitação</h3><label>Tipo<select name="kind" id="requestKind"><option value="Cotacao">Cotação</option><option value="Assistencia">Assistência</option></select></label><label>Categoria<select name="category" id="requestCategory">'+options(categories)+'</select></label><label id="requestDescriptionLabel">Descreva o que você precisa<textarea name="description" maxlength="1950" required></textarea></label><div id="quoteDetails"><label>Prazo desejado<select name="urgency" id="requestUrgency">'+options(['Sem urgência','Nesta semana','O quanto antes'])+'</select></label><p>O envio inicia uma análise pela equipe. Não é uma proposta de seguro nem cálculo de valor.</p></div>','Enviar solicitação');
}
function updateRequestKind(){
 const editor=$('request');if(!editor)return;
 const quote=$('requestKind').value==='Cotacao';
 $('quoteDetails').hidden=!quote;
 $('requestUrgency').disabled=!quote;
 editor.elements.description.maxLength=quote?1950:2000;
}
function applyServiceSelection(){
 if(!$('requestCategory'))return;
 const url=new URL(location.href);
 const category=url.searchParams.get('seguro');
 if(!categories.includes(category))return;
 $('requestCategory').value=category;
 $('requestKind').value='Cotacao';
 updateRequestKind();
 url.searchParams.delete('seguro');
 history.replaceState(history.state,'',url);
}

async function signOut(){
 const button=$('headerLogout');if(button)button.disabled=true;
 try{
   await api('logout','POST',{});
   me=null;clientTab='solicitacoes';adminTab='painel';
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
 const key=Object.hasOwn(themes,theme)?theme:'original';
 const selected=themes[key];document.documentElement.dataset.theme=key;
 const season=$('season'),decor=$('decorations');
 if(season){season.hidden=key==='original';season.textContent=key==='original'?'':selected.name+' — '+selected.msg;}
 if(decor){decor.replaceChildren();if(key!=='original')for(let i=0;i<18;i++){
   const el=document.createElement('span');el.className='season-particle particle-'+i;
   el.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+seasonalShapes[selected.shape]+'"/></svg>';decor.append(el);
 }}
}
async function api(path,method='GET',data,headers={}){
 let response;
 try{response=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json',...headers},credentials:'same-origin',...(data===undefined?{}:{body:JSON.stringify(data)})});}
 catch{throw Error('Sem conexão com o servidor. Abra o site publicado no Render, não o arquivo da pasta Downloads.');}
 const payload=await response.json().catch(()=>({error:'Resposta inválida do servidor. Verifique os Logs do Render.'}));
 if(!response.ok)throw Error(payload.error||'Falha na operação');
 return payload;
}
async function writeReview(path,method,data){
 const {token}=await api('reviews/csrf');
 return api(path,method,data,{'X-CSRF-Token':token});
}
async function loadConfig(){
 config=await api('config');paint(config.theme);
 loadInstitutional();
 if(typeof updateContactQuoteNumber==='function')updateContactQuoteNumber(config.whatsapp);
 try{await loadPublicEnhancements();}catch(e){console.warn(e.message);}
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
window.addEventListener('hashchange',()=>{syncAccess();if(me?.role==='client')selectClientTab(tabFromHash()||'solicitacoes');if(me?.role==='admin')selectDashboard('admin',adminFromHash()||'painel');});
function showAccess(){
 if(!$('account')||!$('adminAccount'))return;
 syncAccess();
 if(me){$('account').innerHTML=me.role==='client'?'<p>Carregando seus dados...</p>':'<p>Você está conectado como administrador.</p>';$('adminAccount').innerHTML=me.role==='admin'?'<p>Carregando painel...</p>':'<p>Você está conectado como cliente.</p>';return;}
 const base=field('email','email','E-mail')+field('password','password','Senha');
 const googleLink=config?.googleAuthEnabled
   ? '<a class="google-sign-in" href="/api/auth/google"><img src="/google-g.svg" width="18" height="18" alt="">Continuar com o Google</a>'
   : '';
 $('account').innerHTML=`<div class="client-access">
   <div id="loginView">
     ${form('clientLogin',`<div class="access-card-heading">
      <h3 tabindex="-1">Entrar na minha conta</h3>
      <img class="account-falcon" src="/falcao-animado.webp?v=3" width="72" height="72" alt="" loading="lazy" decoding="async">
     </div>`+base,'Entrar')}
     ${googleLink}
     <p class="access-switch">Não tem uma conta? <button type="button" class="text-button" id="showRegister">Cadastre-se</button></p>
   </div>
   <div id="registerView" hidden>
     ${form('register','<div class="access-card-heading"><h3 tabindex="-1">Criar minha conta</h3></div>'+field('name','text','Nome completo')+base,'Criar conta')}
     ${googleLink}
     <p class="access-switch">Já tem uma conta? <button type="button" class="text-button" id="showLogin">Entrar</button></p>
   </div>
 </div>`;
 $('adminAccount').innerHTML=form('adminLogin','<h3>Acesso administrativo</h3><p>Somente para pessoas autorizadas.</p>'+base,'Entrar como administrador');
 const falcon=$('clientLogin').querySelector('.account-falcon');
 function switchClientForm(registering){
  const chosen=$(registering?'registerView':'loginView');
  chosen.querySelector('.access-card-heading').append(falcon);
  $('loginView').hidden=registering;
  $('registerView').hidden=!registering;
  message('');
  chosen.querySelector('h3').focus();
 }
 $('showRegister').onclick=()=>switchClientForm(true);
 $('showLogin').onclick=()=>switchClientForm(false);
 for(const [id,role] of [['clientLogin','client'],['adminLogin','admin']])bind(id,async data=>{await api('login','POST',{...data,role});await refresh();message('Login realizado.');});
 bind('register',async data=>{await api('register','POST',data);await api('login','POST',{email:data.email,password:data.password,role:'client'});await refresh();message('Cadastro realizado!');});
}
function themeEditor(){
 return form('themeForm',`<h3>Personalização do site</h3><label>Tema visual<select name="theme" id="themeSelect">${Object.entries(names).map(([k,n])=>`<option value="${k}" ${k===config.baseTheme?'selected':''}>${n}</option>`).join('')}</select></label><p>Selecione para visualizar. Salve para publicar.</p>`,'Salvar tema')+'<button type="button" id="cancelPreview">Cancelar prévia</button>'+intensityForm();
}
function scheduleForm(){
 const s=config.schedule;
 return form('scheduleForm','<h3>Agendar tema comemorativo</h3><p>O tema escolhido fica ativo no período programado.</p><label class="check"><input type="checkbox" name="enabled" '+(s?'checked':'')+'> Ativar agendamento</label><label>Tema<select name="scheduledTheme">'+Object.entries(names).map(([key,n])=>`<option value="${key}" ${s?.theme===key?'selected':''}>${n}</option>`).join('')+'</select></label><label>Início<input type="date" name="start" value="'+esc(s?.start)+'"></label><label>Fim<input type="date" name="end" value="'+esc(s?.end)+'"></label><p>Fuso horário de Mato Grosso. Após o período, volta o tema do calendário anual, se houver, ou o tema manual.</p>','Salvar agendamento');
}
function contactForm(){return form('contactForm','<h3>WhatsApp da empresa</h3><label>Número com DDI e DDD<input name="whatsapp" value="'+esc(config.whatsapp)+'" required></label>','Salvar contato');}
function renderReviews(reviews){
 const container=$('reviews');
 if(!container)return;
 const visible=reviews.filter(r=>r.approved&&Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5);
 const score=$('reviewSummary');
 if(score)score.textContent=visible.length?(visible.reduce((sum,r)=>sum+r.rating,0)/visible.length).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+' / 5 · '+visible.length+(visible.length===1?' avaliação':' avaliações'):'Seja o primeiro a compartilhar sua experiência.';
 function element(tag,text,className=''){
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(className)node.className=className;
  return node;
 }
 if(!visible.length){
  container.replaceChildren(element('p','Nenhuma avaliação publicada ainda.','empty-reviews'));
  return;
 }
 const cards=visible.map(review=>{
  const name=review.name||'Cliente';
  const card=element('article','','tile review-card');
  const stars=element('div','★'.repeat(review.rating),'review-stars');
  stars.setAttribute('aria-label',review.rating+' de 5 estrelas');
  stars.append(element('span','☆'.repeat(5-review.rating)));
  const author=element('div','','review-author');
  const avatar=element('span',name.slice(0,1).toUpperCase(),'avatar');
  avatar.setAttribute('aria-hidden','true');
  const details=element('div');
  details.append(element('strong',name),element('small',review.created_at?fmtDate(review.created_at):''));
  author.append(avatar,details);
  card.append(stars,element('p',review.comment),author);
  return card;
 });
 container.replaceChildren(...cards);
}
function requestCards(req,admin=false){
 return req.map(r=>{
  const isCustomerView=!admin&&Array.isArray(r.history);
  const status=protocolStatusLabel(r.status,isCustomerView);
  const editor=admin?form('req'+r.id,`
   <label>Status<select name="status">${statuses.map(x=>`<option value="${esc(x)}" ${x===r.status?'selected':''}>${esc(protocolStatusLabel(x))}</option>`).join('')}</select></label>
   <label>Responsável<input name="assigned" value="${esc(r.assigned)}"></label>
   <label>Orientação para o cliente<textarea name="response">${esc(r.response)}</textarea></label>
   <p>Ao aguardar o cliente, informe na orientação o que ele precisa enviar.</p>`,'Salvar'):'';
  return `<article class="tile"${admin?' data-request-kind="'+esc(r.kind)+'"':''}>
   <strong>GER-${String(r.id).padStart(6,'0')} • ${r.kind==='Cotacao'?'Cotação':esc(r.kind)} • ${esc(r.category)}</strong>
   ${admin?'<p>Cliente: '+esc(r.name)+'</p>':''}
   <p>${esc(r.description)}</p><p>Status: ${esc(status)}</p>
   ${isCustomerView?protocolDetails(r):'<p>Resposta: '+esc(r.response)+'</p>'}
   ${editor}
  </article>`;
 }).join('')||'<p class="empty-reviews">Nenhum registro encontrado.</p>';
}
async function submitCustomerRequest(data,requestForm,successLabel){
 const submit=requestForm.querySelector('[type="submit"]');
 if(submit.disabled)return;
 submit.disabled=true;
 try{
  const request=await api('requests','POST',data);
  const text=successLabel+' · GER-'+String(request.id).padStart(6,'0');
  requestForm.reset();
  clientTab='protocolos';
  history.replaceState(null,'','#protocolos');
  try{await refresh();}
  catch{message(text+'. A lista de protocolos não carregou agora. Atualize a página para consultar.');return;}
  if(data.kind!=='Cotacao'){message(text);return;}
  const confirmation=$('quoteConfirmation');
  if(!confirmation){message(text);return;}
  message('');
  confirmation.querySelector('p').textContent=text;
  const mascot=confirmation.querySelector('img');
  const noMotion=document.documentElement.dataset.reduce==='yes'||
    document.documentElement.dataset.intensity==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!noMotion)mascot.src=mascot.dataset.src;
  confirmation.hidden=false;
  confirmation.focus();
 }finally{
  submit.disabled=false;
 }
}
async function refresh(){
 me=await api('me');syncAccess();
 if(!$('account')){renderReviews(await api('reviews'));return;}
 if(!me){showAccess();return;}
 const role=me.role==='admin'?'admin':'client';
 const inactive=$(role==='admin'?'account':'adminAccount');
 if(inactive)inactive.replaceChildren();
 const req=await api('requests');
 const welcome=`<div class="dashboard-welcome"><div><h3>Olá, ${esc(me.name)}!</h3></div></div>`;
 let body='', adminClients=[];
 if(role==='admin'){
   const [clients,reviews]=await Promise.all([api('clients'),api('reviews')]);
   adminClients=clients;
   adminTab=adminFromHash()||adminTab;
   const quotes=req.filter(x=>x.kind==='Cotacao'),assists=req.filter(x=>x.kind==='Assistencia');
   body+=panel('painel','<h3>Visão geral</h3><div class="grid">'+[['Clientes',clients.length],['Cotações',quotes.length],['Assistências',assists.length],['Avaliações',reviews.length]].map(([n,v])=>`<div class="tile"><p>${n}</p><h2>${v}</h2></div>`) .join('')+'</div>'+dashboardMetrics(req,reviews));
   body+=panel('clientes','<h3>Clientes cadastrados</h3>'+(clients.map(c=>`<article class="tile"><strong>${esc(c.name)}</strong><p>${esc(c.email)}</p></article>`).join('')||'<p>Nenhum cliente cadastrado.</p>'));
   body+=panel('solicitacoes','<h3>Solicitações de clientes</h3><label>Filtrar por tipo<select id="requestKindFilter"><option value="">Todas</option><option value="Cotacao">Cotações</option><option value="Assistencia">Assistências</option></select></label><div id="adminRequestRows">'+(req.length?requestCards(req,true):'')+'</div><p id="adminRequestsEmpty" hidden>Nenhuma solicitação encontrada.</p>');
   body+=panel('moderacao','<h3>Moderar avaliações</h3>'+(reviews.map(r=>`<div class="tile"><strong>${esc(r.name)} — ${r.rating}/5</strong><p>${esc(r.comment)}</p><button type="button" data-review="${r.id}" data-approved="${!r.approved}">${r.approved?'Ocultar':'Aprovar'}</button></div>`).join('')||'<p>Nenhuma avaliação.</p>'));
   body+=panel('contato',contactForm());
   body+=panel('administradores',form('newAdmin','<h3>Cadastrar administrador autorizado</h3>'+field('name','text','Nome')+field('email','email','E-mail')+field('password','password','Senha (mínimo 12 caracteres)'),'Cadastrar administrador'));
 }else{
   clientTab=tabFromHash()||clientTab;
   body+=panel('solicitacoes',requestEditor());
   body+=panel('protocolos',`<h3>Meus protocolos</h3>
    <div id="quoteConfirmation" class="quote-confirmation" tabindex="-1" hidden>
     <p role="status"></p>
     <img class="quote-mascot" data-src="/falcao-animado.webp?v=3&amp;uso=cotacao" width="64" height="64" alt="">
    </div>`+requestCards(req));
 }
 const host=$(role==='admin'?'adminAccount':'account');
 const active=role==='admin'?adminTab:clientTab;
 const openGroups=role==='admin'?['singleThemeSchedule','yearThemeSchedule','carouselEditor','institutionalEditor'].map(id=>[id,$(id)?.open]):[];
 body+=await extraPanels(role,req,adminClients);
 body+=await morePanels(role,req); 
 host.innerHTML=welcome+'<div class="dashboard-layout">'+tabMenu(role==='admin'?adminTabs:clientTabs,role,active)+'<div class="dashboard-content">'+body+'</div></div>';
 host.querySelectorAll('[data-dashboard-tab]').forEach(b=>b.onclick=()=>{message('');if(role==='admin'&&adminTab==='temas'&&b.dataset.dashboardTab!=='temas')paint(config.theme);selectDashboard(role,b.dataset.dashboardTab,true);});
 for(const [id,open] of openGroups)if(open!==undefined&&$(id))$(id).open=open;
 selectDashboard(role,active);
 const search=$('dashboardSearch');if(search)search.oninput=()=>host.querySelectorAll('[data-dashboard-tab]').forEach(b=>b.hidden=!b.textContent.toLocaleLowerCase('pt-BR').includes(search.value.toLocaleLowerCase('pt-BR')));
 wireExtraPanels(role);
 wireMorePanels(role);
 if(role==='admin'){
   if($('requestKindFilter'))$('requestKindFilter').onchange=()=>{const key=$('requestKindFilter').value;history.replaceState(null,'','#'+(key==='Cotacao'?'cotacoes':key==='Assistencia'?'assistencias':'solicitacoes'));filterAdminRequests();};
   bind('newAdmin',async d=>{await api('admins','POST',d);$('newAdmin').reset();message('Administrador cadastrado.');});
   bind('themeForm',async d=>{await api('theme','PATCH',d);await loadConfig();message('Tema publicado.');});
   $('themeSelect').onchange=e=>{paint(e.target.value);message('Prévia do tema. Clique em Salvar tema para publicar.');};
   $('cancelPreview').onclick=()=>{paint(config.theme);$('themeSelect').value=config.baseTheme;message('Prévia cancelada.');};
   bind('scheduleForm',async d=>{await api('appearance','PATCH',{whatsapp:config.whatsapp,schedule:d.enabled?{theme:d.scheduledTheme,start:d.start,end:d.end}:null});await loadConfig();await refresh();message('Agendamento salvo.');});
   bind('contactForm',async d=>{await api('appearance','PATCH',{whatsapp:d.whatsapp.replace(/\D/g,''),schedule:config.schedule});await loadConfig();await refresh();message('Contato salvo.');});
   req.forEach(r=>bind('req'+r.id,async d=>{await api('requests/'+r.id,'PATCH',d);await refresh();message('Solicitação atualizada.');}));
   host.querySelectorAll('[data-review]').forEach(b=>b.onclick=async()=>{try{await writeReview('reviews/'+b.dataset.review,'PATCH',{approved:b.dataset.approved==='true'});await refresh();message('Avaliação atualizada.');}catch(e){message(e.message);}});
 }else{
   host.querySelectorAll('[data-reply-to-protocol]').forEach(button=>button.onclick=()=>{
    const protocol=$('chatRequest');
    if(!protocol)return;
    protocol.value=button.dataset.replyToProtocol;
    selectClientTab('chat',true);
    protocol.focus();
   });
   if($('requestKind'))$('requestKind').onchange=updateRequestKind;
   updateRequestKind();
   applyServiceSelection();
   if($('policyRenewalFilter'))$('policyRenewalFilter').onchange=()=>{history.replaceState(null,'',$('policyRenewalFilter').checked?'#renovacoes':'#apolices');filterClientPolicies();};
   bind('request',d=>submitCustomerRequest(
    {kind:d.kind,category:d.category,description:d.description+(d.kind==='Cotacao'?' | Prazo: '+d.urgency:'')},
    $('request'), d.kind==='Cotacao'?'Cotação enviada':'Solicitação registrada'
   ));
   bind('review',async d=>{
    await writeReview('reviews','POST',{...d,rating:Number(d.rating)});
    $('review').reset();
    try{await refresh();}catch{message('Avaliação enviada. Atualize a página para consultar o histórico.');return;}
    message('Avaliação enviada. Ela aparecerá no site após a aprovação da equipe.');
   });
 }
}
function showGoogleNotice(){
 const url=new URL(location.href);
 const result=url.searchParams.get('google');
 if(!result||!$('account'))return;
 const notices=new Map([
   ['canceled','Entrada com o Google cancelada.'],
   ['existing','Já existe uma conta GERMAX com esse e-mail. Entre com a senha que você já usa.'],
   ['retry','A entrada com o Google não foi concluída. Tente novamente.'],
   ['unavailable','A entrada com o Google ainda não está disponível.'],
 ]);
 if(notices.has(result))message(notices.get(result));
 url.searchParams.delete('google');
 history.replaceState(history.state,'',url);
}
if($('services'))renderServiceCards();
if(location.protocol==='file:'){
 if($('account'))showAccess();
 message('Para fazer cadastro ou login, use o endereço publicado no Render.');
}else{
 loadConfig().catch(e=>console.warn(e.message)).then(refresh).then(showGoogleNotice).catch(e=>{const loading=$('accountLoading');if(loading)loading.textContent=e.message;else if($('reviews'))$('reviews').textContent=e.message;message(e.message);});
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
