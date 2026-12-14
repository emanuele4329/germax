
/* V15 additions. The original menus, logos, modes and theme definitions remain in app.js. */
const defaultBanners=[
 {tag:'SEGUROS PARA SUA FAMÍLIA',title:'Proteja o que realmente importa.',copy:'Cuidado, confiança e soluções de proteção para cada etapa da vida.',alt:'Família reunida no sofá de casa',image:'https://images.pexels.com/photos/4260639/pexels-photo-4260639.jpeg?auto=compress&cs=tinysrgb&w=1600'},
 {tag:'SEGURO AUTO',title:'Mais tranquilidade em cada caminho.',copy:'Conheça opções de proteção para seu veículo e viaje com mais segurança.',alt:'Família junto ao carro durante uma viagem',image:'https://images.pexels.com/photos/12932548/pexels-photo-12932548.jpeg?auto=compress&cs=tinysrgb&w=1600'},
 {tag:'SEGURO RESIDENCIAL',title:'Seu lar merece cuidado.',copy:'Converse com nossa equipe sobre soluções de proteção para seu patrimônio.',alt:'Casa residencial com jardim e garagem',image:'https://images.pexels.com/photos/33350019/pexels-photo-33350019.jpeg?auto=compress&cs=tinysrgb&w=1600'}
];
let siteContent={banners:[],intensity:'normal'},calendarEntries=[];
const fmtDate=v=>v?new Date(v).toLocaleDateString('pt-BR',{timeZone:'UTC'}):'—';
function applyPublicEnhancements(){
 document.documentElement.dataset.intensity=siteContent.intensity||'normal';
 const banners=siteContent.banners.length===3?siteContent.banners:defaultBanners;
 document.querySelectorAll('.hero-slide').forEach((slide,i)=>{
   const b=banners[i];if(!b)return;
   slide.querySelector('.eyebrow').textContent=b.tag;
   slide.querySelector('h1,h2').textContent=b.title;
   slide.querySelector('.slide-content>p:not(.eyebrow)').textContent=b.copy;
   const img=slide.querySelector('.slide-photo');if(img){img.src=b.image;img.alt=b.alt;}
 });
}
async function loadPublicEnhancements(){siteContent=await api('site-content');applyPublicEnhancements();}
const protocolStates = {
 'Recebido': {label: 'Recebido', next: 'A GERMAX vai revisar sua solicitação.'},
 'Em analise': {label: 'Em análise', next: 'A equipe está conferindo as informações e vai atualizar este protocolo.'},
 'Em atendimento': {label: 'Em atendimento', next: 'A equipe está cuidando do atendimento. Confira a orientação da GERMAX para saber mais.'},
 'Aguardando cliente': {label: 'Aguardando você', next: 'Confira a orientação abaixo e envie o que foi pedido pelo chat deste protocolo.'},
 'Concluido': {label: 'Concluído', next: 'O atendimento foi encerrado. Você pode consultar a orientação e o histórico abaixo.'},
};
function protocolStatusLabel(status,customerView=false){
 if(status==='Aguardando cliente'&&!customerView)return status;
 return Object.hasOwn(protocolStates,status)?protocolStates[status].label:status;
}
const protocolDate = new Intl.DateTimeFormat('pt-BR',{
 dateStyle:'short', timeStyle:'short', timeZone:'America/Cuiaba',
});

function protocolDetails(request){
 const waiting = request.status === 'Aguardando cliente';
 const state = Object.hasOwn(protocolStates,request.status) ? protocolStates[request.status] : null;
 const response = request.response?.trim();
 const next = waiting && !response
  ? 'A equipe precisa de informações. Abra o chat deste protocolo para perguntar o que falta.'
  : state?.next || 'Consulte a última orientação da GERMAX para acompanhar o atendimento.';
 const history = (request.history || []).map(event => {
  const changes = [];
  if(event.status) changes.push('Status atualizado para '+protocolStatusLabel(event.status,true));
  if(event.response_changed) changes.push('Orientação da GERMAX atualizada');
  return {text:changes.join(' · '), date:event.created_at};
 });
 history.unshift({text:'Solicitação registrada',date:request.created_at});
 const timeline = history.map(({text,date}) => {
  const time = date ? `<time datetime="${esc(date)}">${esc(protocolDate.format(new Date(date)))}</time>` : '';
  return `<li>${esc(text)} ${time}</li>`;
 }).join('');
 return `
  <div class="protocol-next${waiting?' protocol-waiting':''}">
   <p><strong>${waiting?'Precisamos de você':'Próximo passo'}</strong></p>
   <p>${esc(next)}</p>
   ${waiting?`<button type="button" data-reply-to-protocol="${esc(request.id)}">Abrir chat do protocolo</button>`:''}
  </div>
  ${response?`<p class="protocol-response"><strong>Orientação da GERMAX</strong><br>${esc(response)}</p>`:''}
  <details class="protocol-history">
   <summary>Histórico do protocolo</summary>
   <ol>${timeline}</ol>
  </details>`;
}
function intensityForm(){return form('intensityForm','<h3>Intensidade das animações</h3><label>Movimento<select name="intensity">'+[['normal','Normal'],['light','Discreto'],['off','Desativado']].map(([v,n])=>'<option value="'+v+'" '+(siteContent.intensity===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label>','Salvar intensidade');}
function dashboardMetrics(req,reviews){
 const published=reviews.filter(x=>x.approved),avg=published.length?(published.reduce((n,x)=>n+Number(x.rating),0)/published.length).toFixed(1):'—';
 const buckets=Array.from({length:6},(_,i)=>{const d=new Date();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-5+i);return {key:d.toISOString().slice(0,7),label:d.toLocaleDateString('pt-BR',{month:'short',year:'2-digit',timeZone:'UTC'}),count:0};});
 req.forEach(r=>{const b=buckets.find(x=>x.key===String(r.created_at||'').slice(0,7));if(b)b.count++;});
 const max=Math.max(1,...buckets.map(b=>b.count));
 return '<div class="grid"><article class="tile"><p>Avaliação média publicada</p><h2>'+avg+' / 5</h2></article><article class="tile"><p>Solicitações concluídas</p><h2>'+req.filter(r=>r.status==='Concluido').length+'</h2></article></div><article class="tile"><h3>Solicitações nos últimos seis meses</h3><div class="metric-chart">'+buckets.map(b=>'<div><span>'+b.count+'</span><progress max="'+max+'" value="'+b.count+'"></progress><small>'+esc(b.label)+'</small></div>').join('')+'</div></article>';
}
function renewalLabel(row){
 const days=Number(row.days_left);
 return days<0?'Vencida há '+Math.abs(days)+' dias':days===0?'Vence hoje':'Vence em '+days+' dias';
}
function policyCards(rows,admin=false,renewals=[]){
 const upcoming=new Map(renewals.map(r=>[String(r.id),r]));
 const sorted=admin?rows:[...rows].sort((a,b)=>{
  const aDays=upcoming.has(String(a.id))?Number(upcoming.get(String(a.id)).days_left):Infinity;
  const bDays=upcoming.has(String(b.id))?Number(upcoming.get(String(b.id)).days_left):Infinity;
  return aDays===bDays?0:aDays-bDays;
 });
 return sorted.map(p=>{
  const renewal=upcoming.get(String(p.id));
  return '<article class="tile"'+(!admin?' data-policy-renewal="'+Boolean(renewal)+'"':'')+'><h3>'+esc(p.category)+' — '+esc(p.insurer)+'</h3><p>Apólice: '+esc(p.policy_number)+'</p>'+(admin?'<p>Cliente: '+esc(p.client_name)+'</p>':'')+'<p>Vigência: '+fmtDate(p.starts_on)+' a '+fmtDate(p.ends_on)+'</p><p>Status: '+esc(p.status)+'</p>'+(renewal?'<p class="renewal-status">'+esc(renewalLabel(renewal))+'</p>':'')+'<p>'+esc(p.notes)+'</p>'+(admin?form('policyStatus'+p.id,'<label>Status<select name="status">'+['Ativa','Pendente','Encerrada','Cancelada'].map(x=>'<option '+(p.status===x?'selected':'')+'>'+x+'</option>').join('')+'</select></label>','Atualizar'):'<button type="button" data-print-policy="'+esc(p.id)+'">Imprimir resumo</button>')+'</article>';
 }).join('')||(admin?'<p>Nenhuma apólice cadastrada. Entre em contato com a GERMAX.</p>':'');
}
function bannerEditor(){
 const banners=siteContent.banners.length===3?siteContent.banners:defaultBanners;
 return form('bannerForm','<h3>Personalizar carrossel</h3><p>Edite os três banners existentes. As fotos devem ser URLs HTTPS de images.pexels.com. Use somente imagens autorizadas.</p>'+banners.map((b,i)=>'<fieldset><legend>Banner '+(i+1)+'</legend>'+[['tag','Categoria'],['title','Título'],['copy','Descrição'],['alt','Descrição acessível da foto'],['image','URL da foto']].map(([k,n])=>'<label>'+n+'<input name="'+k+i+'" value="'+esc(b[k])+'" required '+(k==='image'?'type="url"':'')+'></label>').join('')+'</fieldset>').join(''),'Publicar banners')+'<button type="button" id="resetBanners">Restaurar banners originais</button>';
}
function calendarEditor(){
 return '<h3>Calendário anual de temas</h3><p>Até 24 períodos sem sobreposição. O agendamento individual existente tem prioridade.</p>'+calendarEntries.map((e,i)=>'<article class="tile"><strong>'+esc(names[e.theme])+'</strong><p>'+fmtDate(e.start)+' a '+fmtDate(e.end)+'</p><button type="button" data-remove-calendar="'+i+'">Remover período</button></article>').join('')+form('calendarForm','<label>Tema<select name="theme">'+Object.entries(names).map(([k,n])=>'<option value="'+k+'">'+esc(n)+'</option>').join('')+'</select></label><label>Início<input type="date" name="start" required></label><label>Fim<input type="date" name="end" required></label>','Adicionar período');
}
function profileEditor(profile){
 const passwordForm=profile.has_password===false?'':form('passwordForm','<h3>Alterar senha</h3><label>Senha atual<input name="currentPassword" type="password" autocomplete="current-password" required></label><label>Nova senha (mín. 12 caracteres)<input name="newPassword" type="password" autocomplete="new-password" minlength="12" required></label>','Alterar senha');
 return form('profileForm','<h3>Meu perfil</h3><p>E-mail: '+esc(profile.email)+'</p><label>Nome<input name="name" value="'+esc(profile.name)+'" required maxlength="120"></label>','Salvar perfil')+passwordForm;
}
async function extraPanels(role,req,clients=[]){
 let out='';
 const profile=await api('profile');
 out+=panel('perfil',profileEditor(profile));
 if(role==='admin'){
   const [policies,audit,calendar,pages]=await Promise.all([api('policies'),api('audit'),api('calendar'),api('pages')]);
   calendarEntries=calendar;
   out+=panel('temas',themeEditor()+'<details class="tile dashboard-settings-group" id="singleThemeSchedule"><summary>Agendamento individual de tema</summary>'+scheduleForm()+'</details><details class="tile dashboard-settings-group" id="yearThemeSchedule"><summary>Calendário anual</summary>'+calendarEditor()+'</details>');
   out+=panel('conteudo','<h3>Conteúdo do site</h3><details class="tile dashboard-settings-group" id="carouselEditor" open><summary>Carrossel de imagens</summary>'+bannerEditor()+'</details><details class="tile dashboard-settings-group" id="institutionalEditor"><summary>Páginas institucionais</summary>'+pageEditor(pages)+'</details>');
   out+=panel('apolices',form('policyForm','<h3>Cadastrar apólice</h3><label>Cliente<select name="userId" required><option value="">Selecione</option>'+clients.map(c=>'<option value="'+c.id+'">'+esc(c.name)+' — '+esc(c.email)+'</option>').join('')+'</select></label><label>Categoria<select name="category">'+options(categories)+'</select></label>'+field('insurer','text','Seguradora')+field('policyNumber','text','Número da apólice')+'<label>Início<input type="date" name="startsOn" required></label><label>Vencimento<input type="date" name="endsOn" required></label><label>Status<select name="status">'+options(['Ativa','Pendente','Encerrada','Cancelada'])+'</select></label><label>Observações<textarea name="notes"></textarea></label>','Salvar apólice')+policyCards(policies,true));
   out+=panel('relatorios','<h3>Relatórios de solicitações</h3><p>CSV compatível com Excel, sem dados de contato. Para PDF, use a impressão do resumo.</p><a class="button" href="/api/report.csv" download>Exportar CSV</a> <button type="button" id="printReport">Imprimir / salvar PDF</button><div class="tile"><label>Filtrar por status<select id="reportFilter"><option value="">Todos</option>'+options(statuses)+'</select></label><div id="reportRows">'+requestCards(req,false)+'</div></div>');
   out+=panel('auditoria','<h3>Histórico das novas funções administrativas</h3>'+audit.map(a=>'<article class="tile"><strong>'+esc(a.action)+'</strong><p>'+esc(a.name||'Administrador')+' — '+fmtDate(a.created_at)+'</p></article>').join(''));
 }else{
   const [policies,notes,reviews,renewals]=await Promise.all([api('policies'),api('notifications'),api('my-reviews'),api('renewals')]);
   out+=panel('apolices','<h3>Meus seguros e vencimentos</h3><p>Registros cadastrados pela equipe. O resumo não substitui a apólice oficial emitida pela seguradora.</p><label class="check"><input type="checkbox" id="policyRenewalFilter"> Mostrar somente apólices ativas vencidas ou a vencer em até 30 dias ('+renewals.length+')</label><div id="clientPolicyRows">'+policyCards(policies,false,renewals)+'</div><p id="clientPolicyEmpty" hidden></p>');
   out+=panel('notificacoes','<h3>Notificações ('+notes.filter(n=>!n.read_at).length+' novas)</h3><button type="button" id="readNotifications">Marcar todas como lidas</button>'+notes.map(n=>'<article class="tile"><strong>'+(!n.read_at?'Nova atualização':'Lida')+'</strong><p>'+esc(n.message)+'</p><small>'+fmtDate(n.created_at)+'</small></article>').join(''));
   out+=panel('avaliar',form('review','<h3>Avaliar atendimento</h3><label>Nota<select name="rating">'+options([5,4,3,2,1])+'</select></label><label>Comentário<textarea name="comment" maxlength="2000" required></textarea></label><p class="review-disclosure">Após aprovação, sua nota, comentário e primeiro nome serão publicados. Não inclua dados pessoais, documentos ou informações de apólices.</p><label class="check"><input type="checkbox" name="publicConsent" required> Concordo com a publicação da avaliação.</label>','Enviar avaliação')+'<h3>Histórico de avaliações</h3>'+(reviews.map(r=>'<article class="tile"><strong>'+r.rating+'/5 — '+(r.approved?'Publicada':'Aguardando aprovação ou oculta')+'</strong><p>'+esc(r.comment)+'</p><small>'+fmtDate(r.created_at)+'</small></article>').join('')||'<p>Nenhuma avaliação enviada.</p>'));

 }
 return out;
}
function printPanel(){
 document.body.classList.add('print-dashboard');window.print();document.body.classList.remove('print-dashboard');
}
function wireExtraPanels(role){
 bind('profileForm',async d=>{await api('profile','PATCH',d);await refresh();message('Perfil atualizado.');});
 bind('passwordForm',async d=>{await api('password','POST',d);$('passwordForm').reset();message('Senha alterada.');});
 if(role==='admin'){
   bind('intensityForm',async d=>{await api('theme-intensity','PATCH',d);await loadPublicEnhancements();message('Intensidade salva.');});
   bind('bannerForm',async d=>{const banners=Array.from({length:3},(_,i)=>Object.fromEntries(['tag','title','copy','alt','image'].map(k=>[k,d[k+i]])));await api('banners','PATCH',{banners});await loadPublicEnhancements();message('Banners publicados.');});
   if($('resetBanners'))$('resetBanners').onclick=async()=>{if(!confirm('Restaurar os três banners originais?'))return;try{await api('banners','DELETE');await loadPublicEnhancements();await refresh();message('Banners restaurados.');}catch(e){message(e.message);}};
   bind('calendarForm',async d=>{await api('calendar','PATCH',{entries:[...calendarEntries,d]});await loadConfig();await refresh();message('Período salvo.');});
   document.querySelectorAll('[data-remove-calendar]').forEach(b=>b.onclick=async()=>{try{await api('calendar','PATCH',{entries:calendarEntries.filter((_,i)=>i!==Number(b.dataset.removeCalendar))});await loadConfig();await refresh();message('Período removido.');}catch(e){message(e.message);}});
   bind('policyForm',async d=>{await api('policies','POST',d);await refresh();message('Apólice cadastrada.');});
   document.querySelectorAll('form[id^="policyStatus"]').forEach(el=>bind(el.id,async d=>{await api('policies/'+el.id.replace('policyStatus',''),'PATCH',d);await refresh();message('Status atualizado.');}));
   if($('printReport'))$('printReport').onclick=printPanel;
   if($('reportFilter'))$('reportFilter').onchange=async e=>{try{const rows=await api('requests');$('reportRows').innerHTML=requestCards(rows.filter(r=>!e.target.value||r.status===e.target.value),false);}catch(err){message(err.message);}};
 }else{
   if($('readNotifications'))$('readNotifications').onclick=async()=>{try{await api('notifications/read','POST',{});await refresh();message('Notificações marcadas como lidas.');}catch(e){message(e.message);}};
   document.querySelectorAll('[data-print-policy]').forEach(b=>b.onclick=printPanel);

 }
}
const serviceDescriptions={'Automóvel':'Proteção para seu veículo e imprevistos no caminho.','Residencial':'Soluções para cuidar do lar e do patrimônio.','Empresarial':'Converse sobre proteção para sua empresa.','Rural':'Conheça opções para sua atividade no campo.','Vida':'Planejamento e proteção para quem você ama.','Saúde':'Conheça as opções de assistência e proteção.','Previdência':'Planejamento para o futuro.','Outros':'Encontre uma solução com nossa equipe.'};
function renderServiceCards(){
 const icon='<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 2 4 5v7c0 5 4 8 8 10 4-2 8-5 8-10V5z"/><path d="m8 12 3 3 5-6"/></svg>';
 $('services').innerHTML=categories.map(c=>'<article class="tile service-card"><div class="service-symbol">'+icon+'</div><h3>'+esc(c)+'</h3><p>'+esc(serviceDescriptions[c])+'</p><a class="button" href="conta.html?seguro='+encodeURIComponent(c)+'#solicitacoes" target="_blank" rel="noopener">Solicitar cotação</a></article>').join('');
}
