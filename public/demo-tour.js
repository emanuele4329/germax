(() => {
  const tour = document.getElementById('experimentar');
  if (!tour) return;

  const get = id => document.getElementById(id);
  const scenarios = {
    automovel: {
      label: 'Automóvel',
      details: 'Carro de passeio usado no dia a dia em Confresa.',
      reply: 'Olá! Revisamos o exemplo do seu carro de passeio. Em um atendimento real, a equipe conversaria com você sobre o uso do veículo e os tipos de assistência que gostaria de incluir.',
    },
    residencial: {
      label: 'Residencial',
      details: 'Casa térrea de uso próprio em Confresa.',
      reply: 'Olá! Revisamos o exemplo da sua casa. Em um atendimento real, a equipe perguntaria se você quer incluir o imóvel, os bens da casa ou ambos na cotação.',
    },
    empresarial: {
      label: 'Empresarial',
      details: 'Pequeno comércio com atendimento presencial em Confresa.',
      reply: 'Olá! Revisamos o exemplo do seu comércio. Em um atendimento real, a equipe perguntaria sobre sua atividade e quais equipamentos e mercadorias você gostaria de proteger.',
    },
  };
  const updates = [
    {
      status: 'Recebido',
      event: 'Cotação fictícia registrada.',
      next: 'A equipe vai revisar os dados do exemplo.',
    },
    {
      status: 'Em análise',
      event: 'A equipe iniciou a análise simulada.',
      next: 'Aguarde a resposta da equipe.',
    },
    {
      status: 'Concluído',
      event: 'A equipe publicou uma resposta simulada.',
      next: 'Você já pode ler a resposta da equipe abaixo.',
    },
  ];
  const stages = [
    ['Cotação', get('demoQuote'), get('demoQuoteHeading')],
    ['Confirmação', get('demoConfirmation'), get('demoConfirmationHeading')],
    ['Protocolo', get('demoProtocol'), get('demoProtocolHeading')],
  ];
  const scenarioControl = get('demoScenario');
  const quoteForm = get('demoQuoteForm');
  const mascot = tour.querySelector('.quote-mascot');
  const events = get('demoHistory');
  const advance = get('demoAdvance');
  const reply = get('demoReply');
  let updateIndex = 0;
  let scenario;

  function showStage(index) {
    stages.forEach(([, panel], step) => { panel.hidden = step !== index; });
    const [label, , heading] = stages[index];
    get('demoProgress').textContent = `Etapa ${index + 1} de 3 · ${label}`;
    heading.focus();
  }

  function showUpdate() {
    const {status, event, next} = updates[updateIndex];
    get('demoStatus').textContent = status;
    get('demoNext').textContent = next;
    const item = document.createElement('li');
    item.textContent = event;
    events.append(item);

    const finished = updateIndex === updates.length - 1;
    reply.hidden = !finished;
    if (finished) {
      get('demoReplyText').textContent = scenario.reply;
      get('demoReplyHeading').focus();
    }
    advance.hidden = finished;
  }

  function showScenario() {
    get('demoScenarioDetails').textContent = scenarios[scenarioControl.value].details;
  }

  scenarioControl.addEventListener('change', showScenario);
  quoteForm.addEventListener('submit', event => {
    event.preventDefault();
    scenario = scenarios[scenarioControl.value];
    const {reduce, intensity} = document.documentElement.dataset;
    if (reduce !== 'yes' && intensity !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      mascot.src = mascot.dataset.src;
    }
    showStage(1);
  });

  get('demoOpenProtocol').addEventListener('click', () => {
    updateIndex = 0;
    events.replaceChildren();
    get('demoProtocolCategory').textContent = `Cotação de exemplo · ${scenario.label}`;
    showUpdate();
    showStage(2);
  });
  advance.addEventListener('click', () => {
    if (updateIndex < updates.length - 1) {
      updateIndex += 1;
      showUpdate();
    }
  });
  get('demoRestart').addEventListener('click', () => {
    mascot.removeAttribute('src');
    quoteForm.reset();
    showScenario();
    events.replaceChildren();
    get('demoReplyText').textContent = '';
    showStage(0);
  });

  function focusTourHeading() {
    if (location.hash === '#experimentar') get('demoTourHeading').focus();
  }
  window.addEventListener('hashchange', focusTourHeading);
  focusTourHeading();
})();
