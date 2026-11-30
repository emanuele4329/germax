
function renewalCards(rows,role){
 return '<h3>Vencimentos e renovações</h3><p>Apólices ativas vencidas ou com vencimento nos próximos 30 dias. Atualizado ao consultar esta área.</p>'+(rows.map(r=>'<article class="tile"><strong>'+esc(r.category)+' — '+esc(r.insurer)+'</strong><p>Apólice '+esc(r.policy_number)+'</p>'+(role==='admin'?'<p>Cliente: '+esc(r.name)+'</p>':'')+'<p>Vencimento: '+fmtDate(r.ends_on)+'</p><p class="renewal-status">'+(r.days_left<0?'Vencida há '+Math.abs(r.days_left)+' dias':r.days_left===0?'Vence hoje':'Vence em '+r.days_left+' dias')+'</p></article>').join('')||'<p>Sem vencimentos próximos registrados.</p>');
}
function chatPanel(req){
 return '<h3>Chat de atendimento</h3><p>Converse com a equipe dentro de um protocolo. Mensagens são privadas entre a conta titular e administradores autorizados.</p><label>Protocolo<select id="chatRequest"><option value="">Selecione</option>'+req.map(r=>'<option value="'+r.id+'">GER-'+String(r.id).padStart(6,'0')+' — '+esc(r.category)+(r.name?' — '+esc(r.name):'')+'</option>').join('')+'</select></label><div id="chatMessages" class="chat-messages" aria-live="polite"><p>Selecione um protocolo para iniciar.</p></div><button type="button" id="refreshChat">Atualizar conversa</button>'+form('chatForm','<label>Mensagem<textarea name="body" maxlength="2000" required></textarea></label>','Enviar mensagem');
}
let chatBusy=false;
async function refreshChat(){
 const select=$('chatRequest'),target=$('chatMessages');if(!select||!target||chatBusy)return;
 if(!select.value){target.textContent='Selecione um protocolo.';return;}
 const id=select.value;chatBusy=true;
 try{const rows=await api('chat/'+id);if(select!==$('chatRequest')||select.value!==id)return;
 const content=rows.map(r=>'<article class="chat-bubble '+(r.sender_role===me?.role?'mine':'')+'"><strong>'+ (r.sender_role==='admin'?'Equipe GERMAX':'Cliente')+'</strong><p>'+esc(r.body)+'</p><small>'+esc(new Date(r.created_at).toLocaleString('pt-BR',{timeZone:'America/Cuiaba'}))+'</small></article>').join('')||'<p>Nenhuma mensagem neste protocolo.</p>';
 if(target.innerHTML!==content){target.innerHTML=content;target.scrollTop=target.scrollHeight;}
 }finally{chatBusy=false;}
}
function appointmentsPanel(rows,role){
 return '<h3>Atendimento presencial</h3><p>Horário de Confresa. Solicitações só se tornam reservas após confirmação da equipe.</p>'+(role==='client'?form('appointmentForm','<label>Data<input type="date" name="date" required></label><label>Horário<input type="time" name="time" required></label><label>Motivo<textarea name="reason" maxlength="500" required></textarea></label>','Solicitar horário'):'')+(rows.map(r=>'<article class="tile"><strong>'+esc(r.requested_at)+'</strong><p>'+esc(r.name)+' — '+esc(r.reason)+'</p><p>'+esc(r.status)+'</p>'+(role==='admin'?form('appointment'+r.id,'<label>Status<select name="status">'+['Pendente','Confirmado','Cancelado','Concluído'].map(x=>'<option '+(x===r.status?'selected':'')+'>'+x+'</option>').join('')+'</select></label>','Salvar status'):'')+'</article>').join('')||'<p>Nenhum agendamento registrado.</p>');
}
const brl=c=>Number(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function salesPanel(sales,req){
 const quotes=req.filter(r=>r.kind==='Cotacao'),sold=new Set(sales.map(r=>Number(r.request_id))),count=quotes.length;
 const metrics=[['Cotações registradas',count],['Contratações registradas',sales.length],['Conversão registrada',count?(100*sales.length/count).toFixed(1)+'%':'—'],['Valor contratado',brl(sales.reduce((n,r)=>n+Number(r.amount_cents),0))],['Comissões registradas',brl(sales.reduce((n,r)=>n+Number(r.commission_cents),0))]];
 return '<h3>Gestão comercial</h3><p>Dados reais registrados pela equipe. Valores não representam lucro ou fluxo de caixa. Conversão acumulada: contratações registradas ÷ cotações registradas.</p><div class="grid">'+metrics.map(([k,v])=>'<article class="tile"><p>'+k+'</p><h2>'+v+'</h2></article>').join('')+'</div>'+form('saleForm','<h3>Registrar contratação</h3><label>Cotação<select name="requestId" required><option value="">Selecione</option>'+quotes.filter(r=>!sold.has(Number(r.id))).map(r=>'<option value="'+r.id+'">GER-'+String(r.id).padStart(6,'0')+' — '+esc(r.name)+' — '+esc(r.category)+'</option>').join('')+'</select></label><label>Valor contratado (R$)<input name="amount" type="number" step="0.01" min="0" max="99999999.99" required></label><label>Comissão (R$)<input name="commission" type="number" step="0.01" min="0" max="99999999.99" required></label><label>Data da contratação<input name="soldOn" type="date" required></label>','Registrar')+sales.map(r=>'<article class="tile"><strong>'+esc(r.category)+' · GER-'+String(r.request_id).padStart(6,'0')+'</strong><p>'+brl(Number(r.amount_cents))+' · Comissão '+brl(Number(r.commission_cents))+'</p><small>'+fmtDate(r.sold_on)+'</small></article>').join('');
}
function pageEditor(data){
 return form('publicPagesForm','<h3>Páginas institucionais</h3><p>Informe apenas dados reais e autorizados. Texto vazio mantém a seção sem conteúdo publicado.</p>'+[['about','Quem somos'],['team','Nossa equipe'],['partners','Seguradoras parceiras'],['news','Notícias e dicas']].map(([k,n])=>'<label>'+n+'<textarea name="'+k+'" maxlength="5000">'+esc(data[k])+'</textarea></label>').join(''),'Publicar conteúdo');
}
function cardPanel(){
 return '<h3>Carteirinha digital</h3><div class="digital-card"><img src="logo-oficial-escuro.svg" alt="GERMAX"><p>IDENTIFICAÇÃO DE CLIENTE</p><h2>'+esc(me.name)+'</h2><strong>GER-'+String(me.id).padStart(6,'0')+'</strong><p>Cartão de relacionamento — não comprova cobertura de seguro.</p></div><button type="button" id="printCard">Imprimir / salvar PDF</button>';
}
async function morePanels(role,req){
 const [renewals,appointments]=await Promise.all([api('renewals'),api('appointments')]);
 let out=panel('chat',chatPanel(req))+panel('renovacoes',renewalCards(renewals,role))+panel('agenda',appointmentsPanel(appointments,role));
 if(role==='admin'){const [sales,pages]=await Promise.all([api('sales'),api('pages')]);out+=panel('comercial',salesPanel(sales,req))+panel('paginas',pageEditor(pages));}
 else out+=panel('carteira',cardPanel());
 return out;
}
function wireMorePanels(role){
 const select=$('chatRequest');if(select)select.onchange=()=>refreshChat().catch(e=>message(e.message));
 if($('refreshChat'))$('refreshChat').onclick=()=>refreshChat().catch(e=>message(e.message));
 bind('chatForm',async d=>{const id=$('chatRequest').value;if(!id)throw Error('Selecione um protocolo.');await api('chat/'+id,'POST',d);$('chatForm').reset();await refreshChat();message('Mensagem enviada.');});
 if(role==='client'){
   if($('printCard'))$('printCard').onclick=printPanel;
   bind('appointmentForm',async d=>{await api('appointments','POST',d);await refresh();message('Horário solicitado. Aguarde a confirmação da equipe.');});
 }else{
   document.querySelectorAll('form[id^="appointment"]').forEach(el=>bind(el.id,async d=>{await api('appointments/'+el.id.slice('appointment'.length),'PATCH',d);await refresh();message('Agendamento atualizado.');}));
   bind('saleForm',async d=>{await api('sales','POST',d);await refresh();message('Contratação registrada.');});
   bind('publicPagesForm',async d=>{await api('pages','PATCH',d);message('Páginas publicadas.');});
 }
}
setInterval(()=>{if(!document.hidden&&me&&(me.role==='admin'?adminTab:clientTab)==='chat')refreshChat().catch(()=>{});},10000);
async function loadInstitutional(){
 if(!document.querySelector('[data-page-content]'))return;
 try{const data=await api('pages');document.querySelectorAll('[data-page-content]').forEach(el=>{el.textContent=data[el.dataset.pageContent]||'Informações serão publicadas pela equipe GERMAX.';});}
 catch{document.querySelectorAll('[data-page-content]').forEach(el=>el.textContent='Não foi possível carregar o conteúdo.');}
}
