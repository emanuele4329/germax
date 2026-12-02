(() => {
  const panel = document.getElementById('minhas-duvidas');
  if (!panel) return;

  const get = id => document.getElementById(id);
  const chat = get('helpChatLog');
  const input = get('helpChatInput');
  const status = get('helpChatStatus');
  const summary = get('helpChatSummary');
  const summaryForm = get('helpChatSummaryForm');
  const summaryStatus = get('helpChatSummaryStatus');
  const send = get('helpChatSend');
  const officialGuide = 'https://www.gov.br/susep/pt-br/assuntos/meu-futuro-seguro/seguros-previdencia-e-capitalizacao/seguros/informacoes-importantes';
  const reference = ['Guia da Susep', officialGuide];
  const topics = [
    ['Automóvel', /\b(auto|carro|automovel|veiculo|moto|motocicleta|caminhonete)\b/, 'Confira na proposta quais proteções foram incluídas para o veículo e quais serviços de assistência estão contratados.'],
    ['Residencial', /\b(residencial|casa|imovel|apartamento|residencia)\b/, 'Ao comparar propostas, veja se a proteção é para o imóvel, para os bens da casa ou para ambos.'],
    ['Vida', /\b(vida|beneficiarios?)\b/, 'Na proposta, confira quais situações estão previstas, quem são os beneficiários e os valores indicados para cada cobertura.'],
    ['Saúde', /\b(saude|plano medico|plano de saude)\b/, 'Antes de escolher, confirme a rede de atendimento, as regras de uso e as carências com a equipe.'],
    ['Empresarial', /\b(empresarial|empresa|comercio|loja|negocio)\b/, 'Informe à GERMAX o tipo de negócio e o que deseja proteger para que a equipe possa orientar a cotação.'],
    ['Rural', /\b(rural|fazenda|plantacao|lavoura|agronegocio|safra)\b/, 'Descreva a atividade e o que deseja proteger. A equipe pode ajudar a identificar quais informações serão necessárias para a cotação.'],
  ];
  const rules = [
    [/\b(protocolo|protocolos|status|acompanhar|minhas solicitacoes)\b/, 'Abra Minha conta e escolha Meus protocolos. Lá você encontra o status, o próximo passo e o histórico do atendimento.', ['Abrir Meus protocolos', '/conta.html#protocolos']],
    [/\b(cotacao|cotar|orcamento|simular|simulacao|quanto (custa|fica)|preco|valor do seguro)\b/, 'Você pode preparar uma cotação na aba Contato e enviar pelo WhatsApp. A equipe confirma o valor depois de analisar as informações.', ['Abrir cotação', '#contato']],
    [/\b(localizacao|endereco|onde fica|como chegar|atendimento presencial)\b/, 'A GERMAX atende em Confresa, MT. A aba Localização tem o endereço e o atalho para o mapa.', ['Ver localização', '#localizacao']],
    [/\b(cadastro|cadastrar|criar conta|login|entrar|google|senha)\b/, 'Na página Minha conta, você pode entrar ou escolher Cadastre-se. Se o acesso pelo Google estiver disponível no formulário, também pode usar essa opção.', ['Abrir Minha conta', '/conta.html']],
    [/\b(qual seguro|seguro combina|escolher seguro|qual o melhor seguro)\b/, 'O quiz da GERMAX sugere categorias para conhecer, com base no que você quer proteger.', ['Abrir quiz de seguros', '#quiz-seguros']],
    [/\b(franquia)\b/, 'Franquia é a parte do prejuízo que pode ficar por conta do segurado, quando prevista no contrato. Consulte na apólice o valor e em quais situações ela se aplica.', reference],
    [/\b(carencia)\b/, 'Carência é um período de espera previsto para determinados usos ou coberturas. Confira o prazo e as condições na proposta ou na apólice.', reference],
    [/\b(assistencia|sinistro|guincho|acionar|socorro|batida)\b/, 'Para solicitar assistência de um seguro que você já contratou, confira o canal de atendimento da seguradora na sua apólice. A GERMAX pode ajudar a localizar o contato.', ['Falar com a GERMAX', '#contato']],
    [/\b(horario|abre que horas|fecha que horas|telefone|whatsapp|zap|falar com|contato)\b/, 'Use a aba Contato para falar com a equipe. Para confirmar o horário de atendimento, pergunte diretamente à GERMAX pelo WhatsApp.', ['Ver canais de contato', '#contato']],
  ];
  const entries = [];
  const messageTime = new Intl.DateTimeFormat('pt-BR', {hour:'2-digit', minute:'2-digit'});
  const greeting = /^(oi|ola|bom dia|boa tarde|boa noite)[!?. ]*$/;
  let lastTopic;
  let summaryDirty = false;

  function normalize(text) {
    return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  }

  function repliesFor(message, topic) {
    const text = normalize(message);
    if (/\b(meu|minha|meus|minhas|ja tenho|ja contratei)\b/.test(text) &&
        /\b(cobre|cobertura|coberto|coberta|indeniza|paga)\b/.test(text)) {
      return [['A resposta depende das condições da sua apólice e do que foi contratado. Inclua a dúvida no resumo e confirme com a GERMAX.']];
    }
    const matched = rules.filter(([match]) => match.test(text)).slice(0, 2);
    if (matched.length) return matched.map(([, answer, link]) => [answer, link]);
    if (topic) return [[topic[2], ['Conhecer seguros da GERMAX', '#seguros']]];
    if (/\b(coberturas?|cobre|apolice|exclusoes?|vigencia)\b/.test(text)) {
      return [['A apólice reúne as condições do seguro. Confira os riscos incluídos, os limites, as exclusões e o período de vigência.', reference]];
    }
    return [['Ainda não encontrei uma resposta para essa pergunta. Você pode tentar com outras palavras ou incluir a dúvida no resumo para a equipe.']];
  }

  function appendMessage(author, text, link) {
    const item = document.createElement('li');
    const meta = document.createElement('div');
    const time = document.createElement('time');
    const timestamp = new Date();
    const title = document.createElement('strong');
    const body = document.createElement('p');
    item.className = author === 'Você' ? 'help-chat-user' : 'help-chat-bot';
    title.textContent = author;
    body.textContent = text;
    time.dateTime = timestamp.toISOString();
    time.textContent = messageTime.format(timestamp);
    meta.className = 'help-chat-message-meta';
    meta.append(title, time);
    item.append(meta, body);
    if (link) {
      const anchor = document.createElement('a');
      anchor.textContent = link[0];
      anchor.href = link[1];
      item.append(anchor);
    }
    chat.append(item);
    return item;
  }

  function updateSelection() {
    const selected = entries.filter(entry => entry.selected).length;
    get('helpChatCount').textContent = selected
      ? selected + (selected === 1 ? ' pergunta selecionada.' : ' perguntas selecionadas.')
      : 'Nenhuma pergunta selecionada.';
    get('helpChatBuild').disabled = !selected;
    if (!summaryForm.hidden) {
      summaryDirty = true;
      checkLength();
    }
  }

  function ask(text) {
    const message = text.trim().replace(/\s+/g, ' ');
    if (!message || message.length > 240) {
      status.textContent = 'Escreva uma pergunta de até 240 caracteres.';
      return false;
    }
    if (entries.length >= 12) {
      status.textContent = 'O chat reuniu 12 perguntas. Gere o resumo ou recarregue a página para iniciar outra conversa.';
      return false;
    }
    status.textContent = '';
    const search = normalize(message);
    if (greeting.test(search)) {
      appendMessage('Você', message);
      appendMessage('Assistente GERMAX', 'Olá! Me diga como posso ajudar com seu seguro, cotação ou atendimento.');
      chat.scrollTop = chat.scrollHeight;
      return true;
    }
    const matchedTopics = topics.filter(([, match]) => match.test(search));
    const nextTopic = matchedTopics.length === 1 ? matchedTopics[0] : undefined;
    const followUp = /^e\b/.test(search) && /\b(cobre|coberturas?|inclui|exclusoes?)\b/.test(search) ? lastTopic : undefined;
    if (matchedTopics.length) lastTopic = nextTopic;
    const entry = {message, topic: (nextTopic || followUp)?.[0], selected: true};
    entries.push(entry);
    const item = appendMessage('Você', message);
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = true;
    const label = document.createElement('label');
    label.append(checkbox, ' Incluir no resumo');
    label.className = 'help-chat-select';
    item.append(label);
    checkbox.addEventListener('change', () => {
      entry.selected = checkbox.checked;
      updateSelection();
    });
    for (const [answer, link] of repliesFor(message, nextTopic || followUp)) {
      appendMessage('Assistente GERMAX', answer, link);
    }
    updateSelection();
    chat.scrollTop = chat.scrollHeight;
    return true;
  }

  function buildSummary() {
    const groups = new Map();
    const used = new Set();
    for (const entry of entries) {
      if (!entry.selected) continue;
      const text = entry.message.replace(/^(oi|olá|bom dia|boa tarde|boa noite)[!,.?:; ]+/iu, '').trim();
      const key = text.toLocaleLowerCase('pt-BR').replace(/[.!?]+$/u, '');
      if (!key || used.has(key)) continue;
      used.add(key);
      const topic = entry.topic || 'Dúvidas gerais';
      if (!groups.has(topic)) groups.set(topic, []);
      groups.get(topic).push('- ' + text);
    }
    if (!groups.size) {
      summaryStatus.textContent = 'Selecione pelo menos uma pergunta para gerar o resumo.';
      return;
    }
    const sections = Array.from(groups, ([topic, questions]) => [topic, ...questions].join('\n'));
    summary.value = ['Olá, GERMAX! Gostaria de tirar algumas dúvidas.', ...sections].join('\n\n');
    summaryForm.hidden = false;
    summaryDirty = false;
    checkLength();
    summary.focus();
  }

  function checkLength() {
    if (summaryDirty) {
      send.disabled = true;
      summaryStatus.textContent = 'A seleção mudou. Gere o resumo novamente para usar as perguntas atuais.';
      return false;
    }
    const message = summary.value.trim();
    const fits = message.length <= 1200 && new URLSearchParams({text:message}).toString().length <= 3800;
    summaryStatus.textContent = fits ? '' : 'O resumo ficou longo. Encurte a mensagem antes de continuar.';
    send.disabled = !message || !fits;
    return !send.disabled;
  }

  get('helpChatForm').addEventListener('submit', event => {
    event.preventDefault();
    if (ask(input.value)) input.value = '';
    input.focus();
  });
  input.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    get('helpChatForm').requestSubmit();
  });
  appendMessage('Assistente GERMAX', 'Olá! Quer ajuda com uma cotação, um seguro ou um protocolo? Pode mandar sua pergunta por aqui.');
  panel.querySelectorAll('[data-help-prompt]').forEach(button => {
    button.disabled = false;
    button.addEventListener('click', () => ask(button.dataset.helpPrompt));
  });
  get('helpChatAsk').disabled = false;
  get('helpChatBuild').addEventListener('click', buildSummary);
  summary.addEventListener('input', checkLength);
  summaryForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!checkLength()) return;
    const url = new URL(get('contactQuoteWhatsApp').href);
    url.searchParams.set('text', summary.value.trim());
    location.assign(url.href);
  });

  function focusChat() {
    if (location.hash !== '#minhas-duvidas') return;
    if (!get('assistantPanel').hidden) get('closeAssistant').click();
    get('helpChatTitle').focus();
  }
  window.addEventListener('hashchange', focusChat);
  focusChat();
})();
