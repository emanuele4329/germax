(() => {
  const quiz = document.getElementById('insuranceQuiz');
  if (!quiz) return;

  const option = (label, point = '', description = '') => ({ label, point, description });
  const question = (id, stage, prompt, options, multiple = false) => ({
    id, stage, prompt, options, multiple,
  });

  const profiles = {
    auto: {
      name: 'Seguro de veículo',
      intro: 'Compare modalidades de proteção para o veículo e as situações da sua rotina.',
      questions: [
        question('vehicle', 'Seu veículo', 'Qual veículo você usa?', [
          option('Carro de passeio', 'Opções para automóvel de uso pessoal.'),
          option('Motocicleta', 'Opções específicas para motocicletas.'),
          option('Caminhonete ou utilitário', 'Condições para caminhonete ou utilitário.'),
          option('Caminhão ou outro veículo', 'Disponibilidade de proteção para o tipo de veículo.'),
        ]),
        question('use', 'Sua rotina', 'Como você usa o veículo com mais frequência?', [
          option('Deslocamentos do dia a dia', 'Informe o uso habitual para ajustar a cotação.'),
          option('Viagens e rodovias', 'Alcance da assistência, guincho e atendimento fora da cidade.'),
          option('Trabalho, entregas ou transporte', 'Condições para uso profissional ou comercial.'),
          option('Uso eventual ou fins de semana', 'Alternativas considerando a frequência de utilização.'),
        ]),
        question('risks', 'Suas prioridades', 'Quais situações mais preocupam você?', [
          option('Roubo ou furto', 'Proteção contra roubo e furto, conforme as condições.'),
          option('Colisão e danos ao veículo', 'Cobertura de colisão, franquia e regras de indenização.'),
          option('Danos a outras pessoas ou veículos', 'Responsabilidade civil e limites para danos a terceiros.'),
          option('Pane ou necessidade de guincho', 'Serviços de assistência e seus limites.'),
          option('Vidros e acessórios', 'Disponibilidade e condições para vidros e acessórios.'),
          option('Ainda não sei', 'Compare as modalidades e as exclusões com a equipe.'),
        ], true),
      ],
      title: answers => ['Seguro de automóvel', 'Seguro de motocicleta', 'Seguro para caminhonete ou utilitário', 'Seguro para caminhão ou outro veículo'][answers.vehicle[0]],
    },
    residencial: {
      name: 'Seguro residencial',
      intro: 'Explore alternativas para proteger o imóvel, os bens e as necessidades do seu lar.',
      questions: [
        question('home', 'Seu imóvel', 'Como é o imóvel que você quer proteger?', [
          option('Casa própria', 'Proteção do imóvel e dos bens conforme o contrato.'),
          option('Apartamento próprio', 'Diferenças entre a proteção individual e o seguro do condomínio.'),
          option('Imóvel alugado', 'Responsabilidades de proprietário e inquilino, e proteção dos seus bens.'),
          option('Imóvel de temporada ou desocupado', 'Condições específicas para uso eventual ou imóvel desocupado.'),
        ]),
        question('contents', 'Seu patrimônio', 'O que você gostaria de incluir na proteção?', [
          option('A estrutura do imóvel', 'Coberturas e limites relacionados à estrutura.'),
          option('Móveis, eletrodomésticos e pertences', 'Proteção de conteúdo e bens do imóvel.'),
          option('Tanto o imóvel quanto os bens', 'Compare limites separados para estrutura e conteúdo.'),
          option('Preciso de orientação', 'Peça ajuda para identificar o que deve ser incluído.'),
        ]),
        question('risks', 'Suas prioridades', 'Que imprevistos mais preocupam você em casa?', [
          option('Incêndio e explosão', 'Condições de proteção contra incêndio e explosão.'),
          option('Danos elétricos', 'Cobertura de danos elétricos e limites aplicáveis.'),
          option('Vendaval, chuva ou alagamento', 'Verifique separadamente os eventos climáticos disponíveis e suas exclusões.'),
          option('Roubo de bens', 'Regras e condições para roubo de bens.'),
          option('Chaveiro, encanador ou eletricista', 'Disponibilidade e limites da assistência residencial.'),
          option('Ainda não sei', 'Peça uma comparação das coberturas e serviços disponíveis.'),
        ], true),
      ],
    },
    vida: {
      name: 'Seguro de vida',
      intro: 'Conheça possibilidades de proteção financeira para você e para quem depende da sua renda.',
      questions: [
        question('family', 'Seu momento de vida', 'Quem você quer ajudar a proteger financeiramente?', [
          option('Minha família ou pessoas que dependem de mim', 'Converse sobre beneficiários e necessidades da família.'),
          option('Eu mesmo, em caso de imprevisto', 'Explore coberturas voltadas à própria pessoa segurada.'),
          option('Eu e minha família', 'Compare proteção pessoal e dos beneficiários.'),
          option('Ainda estou planejando', 'Entenda os objetivos e tipos de cobertura antes de escolher.'),
        ]),
        question('income', 'Sua rotina', 'Qual cenário você gostaria de preparar melhor?', [
          option('Contas da casa e despesas essenciais', 'Considere as despesas que precisam de continuidade.'),
          option('Dependência da minha renda de trabalho', 'Converse sobre riscos à renda e coberturas disponíveis.'),
          option('Compromissos financeiros de longo prazo', 'Avalie compromissos, duração da proteção e valores.'),
          option('Tranquilidade financeira em geral', 'Compare as diferenças entre tipos de proteção.'),
        ]),
        question('risks', 'Suas prioridades', 'Que formas de proteção gostaria de entender?', [
          option('Apoio financeiro aos beneficiários', 'Coberturas para beneficiários e regras de indicação.'),
          option('Invalidez por acidente ou doença', 'Tipos de invalidez, critérios e exclusões contratuais.'),
          option('Afastamento do trabalho', 'Disponibilidade e critérios para coberturas relacionadas à renda.'),
          option('Assistências adicionais', 'Serviços de assistência, caso oferecidos.'),
          option('Ainda não sei', 'Peça à equipe uma explicação das coberturas disponíveis.'),
        ], true),
      ],
    },
    saude: {
      name: 'Plano ou seguro saúde',
      intro: 'Compare alternativas de acesso a serviços de saúde e confirme a disponibilidade com a equipe.',
      questions: [
        question('group', 'Quem vai utilizar', 'Para quem você está buscando opções?', [
          option('Somente para mim', 'Modalidades individuais, se disponíveis.'),
          option('Para mim e minha família', 'Modalidades familiares e regras de inclusão.'),
          option('Para funcionários da minha empresa', 'Modalidades coletivas empresariais e requisitos de contratação.'),
          option('Estou pesquisando para outra pessoa', 'Condições de adesão e perfil de contratação.'),
        ]),
        question('network', 'Onde utilizar', 'Onde o atendimento precisa estar disponível?', [
          option('Principalmente na minha cidade', 'Rede credenciada e prestadores disponíveis na região.'),
          option('Na minha cidade e em municípios próximos', 'Abrangência regional e deslocamentos.'),
          option('Em várias regiões do Brasil', 'Abrangência geográfica e rede em outras localidades.'),
          option('Ainda não sei', 'Compare a área de atendimento das opções disponíveis.'),
        ]),
        question('risks', 'Suas prioridades', 'O que é mais importante ao comparar as opções?', [
          option('Consultas e exames', 'Segmentação assistencial, rede e condições para consultas e exames.'),
          option('Atendimento hospitalar', 'Segmentação hospitalar, rede e condições de internação.'),
          option('Variedade de profissionais e hospitais', 'Consulte a lista atualizada de prestadores.'),
          option('Mensalidade e coparticipação', 'Compare mensalidades, coparticipações e demais custos.'),
          option('Carências e adaptação ao plano', 'Verifique prazos, regras e condições de adesão.'),
          option('Ainda não sei', 'Peça à equipe uma comparação de rede e condições.'),
        ], true),
      ],
    },
    empresarial: {
      name: 'Seguro empresarial',
      intro: 'Explore formas de proteger o negócio, seus bens e a continuidade da operação.',
      questions: [
        question('business', 'Seu negócio', 'Qual tipo de atividade você exerce?', [
          option('Loja, comércio ou restaurante', 'Riscos relacionados ao ponto comercial e atendimento ao público.'),
          option('Escritório ou prestação de serviços', 'Equipamentos e riscos da atividade de serviços.'),
          option('Indústria, oficina ou construção', 'Condições específicas da operação, máquinas e atividades.'),
          option('Trabalho autônomo ou negócio digital', 'Alternativas compatíveis com a atividade e local de trabalho.'),
          option('Outro tipo de negócio', 'Identifique os riscos próprios da atividade com a corretora.'),
        ]),
        question('assets', 'Sua estrutura', 'O que é essencial para sua empresa funcionar?', [
          option('Imóvel ou ponto comercial', 'Proteção da estrutura e instalações.'),
          option('Estoque e mercadorias', 'Coberturas e limites para estoque e mercadorias.'),
          option('Máquinas, ferramentas ou equipamentos', 'Condições para equipamentos utilizados na atividade.'),
          option('Pessoas, clientes e prestação de serviços', 'Responsabilidades relacionadas a clientes e atividade profissional.'),
          option('Vários desses itens', 'Dimensione separadamente os bens e riscos da empresa.'),
        ]),
        question('risks', 'Suas prioridades', 'Quais situações poderiam afetar seu negócio?', [
          option('Incêndio ou dano às instalações', 'Coberturas patrimoniais, limites e franquias.'),
          option('Roubo de mercadorias ou equipamentos', 'Condições para proteção dos bens do negócio.'),
          option('Interrupção do funcionamento', 'Disponibilidade e critérios de coberturas para interrupção de atividades.'),
          option('Danos a clientes ou terceiros', 'Alternativas de responsabilidade civil.'),
          option('Danos elétricos ou falha de equipamentos', 'Condições de proteção para danos elétricos e equipamentos.'),
          option('Ainda não sei', 'Faça um levantamento de riscos da operação com a equipe.'),
        ], true),
      ],
    },
    rural: {
      name: 'Seguro rural',
      intro: 'Conheça categorias de proteção compatíveis com a sua atividade no campo.',
      questions: [
        question('activity', 'Sua atividade rural', 'Qual é sua principal atividade no campo?', [
          option('Agricultura e lavoura', 'Modalidades relacionadas à produção agrícola e à cultura cultivada.'),
          option('Pecuária e criação de animais', 'Disponibilidade de alternativas relacionadas à atividade pecuária.'),
          option('Produção mista', 'Compare as modalidades para cada parte da produção.'),
          option('Serviços e equipamentos rurais', 'Condições de proteção para equipamentos e atividade de serviços.'),
        ]),
        question('assets', 'Sua produção', 'O que você mais quer proteger na propriedade?', [
          option('Safra ou produção', 'Riscos, culturas, períodos e condições de proteção da produção.'),
          option('Máquinas e implementos', 'Modalidades e condições para máquinas agrícolas.'),
          option('Galpões, armazéns e instalações', 'Coberturas patrimoniais para instalações rurais.'),
          option('Animais e rebanho', 'Tipos de proteção disponíveis para a criação.'),
          option('Várias partes da propriedade', 'Identifique os bens e atividades que precisam de proteção.'),
        ]),
        question('risks', 'Suas prioridades', 'Quais imprevistos mais preocupam na sua atividade?', [
          option('Seca, excesso de chuva ou granizo', 'Eventos climáticos previstos nas modalidades disponíveis.'),
          option('Danos a máquinas e equipamentos', 'Coberturas, limites e exclusões para equipamentos rurais.'),
          option('Incêndio ou danos às estruturas', 'Condições de proteção de instalações e bens.'),
          option('Perdas na produção ou na criação', 'Verifique os eventos, critérios e limites previstos em contrato.'),
          option('Ainda não sei', 'Peça uma análise das necessidades da atividade com a equipe.'),
        ], true),
      ],
    },
    futuro: {
      name: 'Previdência complementar',
      intro: 'Explore o planejamento financeiro de longo prazo e compare as condições disponíveis.',
      questions: [
        question('goal', 'Seus objetivos', 'O que você quer realizar no futuro?', [
          option('Complementar minha renda na aposentadoria', 'Objetivo de renda futura e formas de recebimento.'),
          option('Formar uma reserva de longo prazo', 'Prazo, regras de resgate e características do produto.'),
          option('Planejar o futuro da minha família', 'Objetivo, prazo e possíveis beneficiários.'),
          option('Ainda estou descobrindo', 'Diferencie previdência, reserva de emergência e seguros.'),
        ]),
        question('time', 'Seu horizonte', 'Em quanto tempo imagina utilizar essa reserva?', [
          option('Menos de 5 anos', 'Verifique se prazos e regras de resgate são compatíveis com seu objetivo.'),
          option('Entre 5 e 15 anos', 'Compare prazo, custos, riscos e regras de saída.'),
          option('Mais de 15 anos', 'Avalie condições de longo prazo, custos e flexibilidade.'),
          option('Ainda não defini', 'Defina seu horizonte antes de escolher uma opção.'),
        ]),
        question('risks', 'Suas prioridades', 'O que você gostaria de esclarecer antes de escolher?', [
          option('Como funcionam as contribuições', 'Valores, frequência e possibilidade de alterar contribuições.'),
          option('Possibilidade de resgate', 'Carências, prazos e regras de resgate.'),
          option('Custos, tributos e riscos', 'Taxas, tributação e riscos do plano ou fundo.'),
          option('Como receber o benefício no futuro', 'Modalidades e condições de recebimento.'),
          option('Ainda não sei', 'Peça uma explicação das diferenças entre os planos.'),
        ], true),
      ],
    },
  };

  const categories = Object.keys(profiles);
  const start = question('priority', 'Sua necessidade', 'O que você quer cuidar ou proteger?', [
    option('Meu carro, moto ou veículo', '', 'Deslocamentos, viagens e imprevistos no caminho.'),
    option('Minha casa ou apartamento', '', 'Imóvel, pertences e serviços para o lar.'),
    option('Minha família e minha renda', '', 'Proteção financeira diante de imprevistos.'),
    option('Acesso a cuidados com a saúde', '', 'Planos, rede de atendimento e condições.'),
    option('Minha empresa ou negócio', '', 'Estrutura, operação e patrimônio empresarial.'),
    option('Minha produção rural', '', 'Safra, máquinas, criação e instalações.'),
    option('Meu futuro financeiro', '', 'Planejamento de longo prazo e previdência.'),
    option('Ainda não sei por onde começar', '', 'Vamos identificar sua principal necessidade.'),
  ]);
  const discover = question('discover', 'Descubra sua prioridade', 'Qual situação faria mais diferença na sua vida hoje?', [
    option('Ter mais tranquilidade quando uso meu veículo'),
    option('Evitar grandes prejuízos no meu lar'),
    option('Ajudar minha família se minha renda faltar'),
    option('Encontrar alternativas de atendimento de saúde'),
    option('Manter meu negócio funcionando diante de imprevistos'),
    option('Diminuir os riscos da minha atividade no campo'),
    option('Organizar uma reserva para objetivos futuros'),
  ]);
  const shared = [
    question('existing', 'Sua situação atual', 'Você já possui alguma proteção ou plano nessa categoria?', [
      option('Não, seria minha primeira contratação', 'Peça uma explicação inicial sobre coberturas, condições e contratação.'),
      option('Sim, quero comparar ou renovar', 'Leve as condições atuais para comparar antes de trocar ou renovar.'),
      option('Sim, quero complementar o que já tenho', 'Verifique limites e eventuais lacunas da proteção atual.'),
      option('Não tenho certeza', 'A equipe pode ajudar a identificar o que você já possui.'),
    ]),

  ];

  const get = id => document.getElementById(id);
  const questions = get('quizQuestions');
  const results = get('quizResults');
  const prompt = get('quizPrompt');
  const choices = get('quizOptions');
  const hint = get('quizHint');
  const error = get('quizError');
  const back = get('quizChangePriority');
  const submit = quiz.querySelector('button[type="submit"]');
  const answerSummary = get('quizAnswerSummary');
  const whatsapp = get('quizWhatsApp');
  const answers = Object.create(null);
  let index = 0;
  let message = '';

  const activeKey = () => categories[answers.priority?.[0] === 7
    ? answers.discover?.[0] : answers.priority?.[0]];
  const activeProfile = () => profiles[activeKey()];
  function additionalQuestion() {
    return question('additional', 'Outras necessidades', 'Quer conhecer também outras formas de proteção?', [
      ...categories.filter(key => key !== activeKey()).map(key => option(profiles[key].name)),
      option('Não, apenas a proteção escolhida'),
    ], true);
  }
  function steps() {
    const profile = activeProfile();
    return [start, ...(answers.priority?.[0] === 7 ? [discover] : []),
      ...(profile?.questions || []), ...shared, ...(profile ? [additionalQuestion()] : [])];
  }
  const total = () => answers.priority?.[0] === 7 ? 7 : 6;
  const element = (tag, content, className) => {
    const node = document.createElement(tag);
    if (content) node.textContent = content;
    if (className) node.className = className;
    return node;
  };

  function render(focus = true) {
    const current = steps()[index];
    questions.hidden = false;
    results.hidden = true;
    error.hidden = true;
    get('quizStep').textContent = `Etapa ${index + 1} de ${total()}`;
    get('quizStage').textContent = current.stage;
    get('quizProgress').max = total();
    get('quizProgress').value = index + 1;
    prompt.textContent = current.prompt;
    hint.textContent = current.multiple ? 'Marque todas as opções que fazem sentido para você.' : 'Escolha uma opção para continuar.';
    choices.replaceChildren();
    current.options.forEach((item, i) => {
      const label = element('label', '', 'quiz-choice');
      const input = document.createElement('input');
      input.type = current.multiple ? 'checkbox' : 'radio';
      input.name = 'quiz-answer';
      input.value = String(i);
      input.checked = answers[current.id]?.includes(i) || false;
      const copy = element('span', '', 'quiz-choice-copy');
      copy.append(element('strong', item.label));
      if (item.description) copy.append(element('span', item.description, 'quiz-choice-description'));
      label.append(input, copy);
      choices.append(label);
    });
    back.hidden = index === 0;
    submit.textContent = index === total() - 1 ? 'Ver meu resultado' : 'Continuar';
    submit.disabled = false;
    if (focus) prompt.focus();
  }

  function selected() {
    return Array.from(choices.querySelectorAll('input:checked'), input => Number(input.value));
  }

  choices.addEventListener('change', event => {
    error.hidden = true;
    const current = steps()[index];
    if (!current.multiple || !event.target.checked) return;
    const last = current.options.length - 1;
    // A resposta de indecisão é exclusiva das prioridades específicas.
    if (current.options[last].label !== 'Ainda não sei' && current.id !== 'additional') return;
    for (const input of choices.querySelectorAll('input')) {
      if (input !== event.target && (Number(event.target.value) === last || Number(input.value) === last)) {
        input.checked = false;
      }
    }
  });
  function saveAnswer(current, values) {
    if (JSON.stringify(answers[current.id]) !== JSON.stringify(values) &&
        (current.id === 'priority' || current.id === 'discover')) {
      const keep = current.id === 'discover' ? ['priority'] : [];
      for (const key of Object.keys(answers)) if (!keep.includes(key)) delete answers[key];
    }
    answers[current.id] = values;
  }
  function updateWhatsApp() {
    const base = get('contactQuoteWhatsApp')?.href || get('whatsapp')?.href;
    if (!base) return;
    const url = new URL(base);
    url.searchParams.set('text', message);
    whatsapp.href = url.href;
  }

  function finish() {
    const profile = activeProfile();
    if (!profile) return;
    const name = profile.title ? profile.title(answers) : profile.name;
    const resultList = get('quizResultList');
    resultList.replaceChildren();
    answerSummary.replaceChildren();
    const main = element('article', '', 'tile quiz-result-card');
    main.append(element('p', 'Categoria para conhecer', 'quiz-result-label'),
      element('h4', name), element('p', profile.intro),
      element('h5', 'Pontos para conversar com a corretora'));
    const list = element('ul', '', 'quiz-points');
    const summaryLines = [];
    const extra = additionalQuestion();
    const complementary = answers.additional.filter(i => i < extra.options.length - 1).map(i => extra.options[i].label);
    for (const q of steps()) {
      const options = answers[q.id].map(i => q.options[i]);
      const response = options.map(o => o.label).join('; ');
      answerSummary.append(element('dt', q.prompt), element('dd', response));
      summaryLines.push(`${q.prompt} ${response}`);
      for (const o of options) if (o.point) list.append(element('li', o.point));
    }
    main.append(list);
    resultList.append(main);
    if (complementary.length) {
      const related = element('article', '', 'tile');
      related.append(element('h4', 'Outras opções que você escolheu'),
        element('p', 'Vale conversar também sobre: ' + complementary.join('; ') + '.'));
      resultList.append(related);
    }
    message = [
      'Olá, GERMAX! Fiz o quiz do site e gostaria de conversar sobre meu perfil de proteção.',
      `Categoria para conhecer: ${name}`,
      ...summaryLines,
    ].join('\n');
    updateWhatsApp();
    questions.hidden = true;
    results.hidden = false;
    get('quizResultHeading').focus();
  }

  quiz.addEventListener('submit', event => {
    event.preventDefault();
    const current = steps()[index];
    const values = selected();
    if (!values.length) {
      error.textContent = 'Selecione pelo menos uma opção para continuar.';
      error.hidden = false;
      choices.querySelector('input')?.focus();
      return;
    }
    saveAnswer(current, values);
    if (index === steps().length - 1) finish();
    else { index++; render(); }
  });
  back.addEventListener('click', () => {
    if (index > 0) { index--; render(); }
  });
  get('quizEdit').addEventListener('click', () => { index = 0; render(); });
  get('quizRestart').addEventListener('click', () => {
    for (const key of Object.keys(answers)) delete answers[key];
    index = 0;
    message = '';
    whatsapp.removeAttribute('href');
    answerSummary.replaceChildren();
    get('quizResultList').replaceChildren();
    render();
  });
  whatsapp.addEventListener('click', updateWhatsApp);
  render(false);
})();
