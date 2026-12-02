(() => {
  const quiz = document.getElementById('insuranceQuiz');
  if (!quiz) return;

  const routes = {
    patrimonio: {
      prompt: 'Qual bem você quer proteger?',
      options: [
        ['Seu carro', ['Automóvel']],
        ['Sua casa ou apartamento', ['Residencial']],
        ['Os dois', ['Automóvel', 'Residencial']],
      ],
    },
    familia: {
      prompt: 'Que tipo de cuidado você quer conhecer?',
      options: [
        ['Proteção financeira para pessoas que dependem de você', ['Vida']],
        ['Opções de atendimento e cuidados com a saúde', ['Saúde']],
        ['Os dois', ['Vida', 'Saúde']],
      ],
    },
    trabalho: {
      prompt: 'Em que tipo de atividade você trabalha?',
      options: [
        ['Comércio, serviços ou outro negócio', ['Empresarial']],
        ['Produção ou atividade no campo', ['Rural']],
        ['Nos dois', ['Empresarial', 'Rural']],
      ],
    },
    futuro: {
      prompt: 'O que você deseja planejar?',
      options: [
        ['Formar uma reserva para usar no futuro', ['Previdência']],
        ['Proteger financeiramente quem depende de você', ['Vida']],
        ['Os dois', ['Previdência', 'Vida']],
      ],
    },
  };
  const explanations = {
    Automóvel: 'Você quer cuidar do seu carro. Vale conversar sobre proteção para o veículo e assistência no caminho.',
    Residencial: 'Você quer cuidar do seu lar. Procure conhecer opções para o imóvel, os bens da casa ou ambos.',
    Vida: 'Você quer proteger quem depende da sua renda. Um seguro de vida é uma categoria para conversar com a corretora sobre esse objetivo.',
    Saúde: 'Você está buscando acesso a cuidados. Vale comparar a rede de atendimento e as condições das opções disponíveis.',
    Empresarial: 'Você quer cuidar do seu negócio. Vale conhecer opções para o local de trabalho e os bens usados na operação.',
    Rural: 'Sua atividade é no campo. Converse com a corretora sobre opções adequadas ao que você produz ou utiliza.',
    Previdência: 'Você quer se preparar para o longo prazo. Vale entender como funcionam as contribuições, taxas e regras de resgate.',
  };

  const priority = document.getElementById('quizPriority');
  const firstQuestion = document.getElementById('quizFirstQuestion');
  const detail = document.getElementById('quizDetail');
  const detailLabel = document.getElementById('quizDetailLabel');
  const questions = document.getElementById('quizQuestions');
  const results = document.getElementById('quizResults');
  const resultHeading = document.getElementById('quizResultHeading');
  const resultList = document.getElementById('quizResultList');
  const secondQuestion = document.getElementById('quizSecondQuestion');
  const back = document.getElementById('quizChangePriority');
  const submit = quiz.querySelector('button[type="submit"]');
  let currentRoute;

  function showFirstQuestion(reset = false) {
    currentRoute = undefined;
    if (reset) quiz.reset();
    questions.hidden = false;
    results.hidden = true;
    resultList.replaceChildren();
    firstQuestion.hidden = false;
    secondQuestion.hidden = true;
    back.hidden = true;
    detail.disabled = true;
    priority.disabled = false;
    submit.textContent = 'Continuar';
    priority.focus();
  }

  back.addEventListener('click', () => showFirstQuestion());
  document.getElementById('quizRestart').addEventListener('click', () => showFirstQuestion(true));

  quiz.addEventListener('submit', event => {
    event.preventDefault();
    if (!currentRoute) {
      currentRoute = routes[priority.value];
      if (!currentRoute) return;
      detail.replaceChildren(new Option('Selecione uma opção', ''));
      currentRoute.options.forEach(([label], index) => detail.add(new Option(label, String(index))));
      detailLabel.textContent = currentRoute.prompt;
      firstQuestion.hidden = true;
      priority.disabled = true;
      detail.disabled = false;
      secondQuestion.hidden = false;
      back.hidden = false;
      submit.textContent = 'Ver sugestões';
      detail.focus();
      return;
    }

    const recommendation = currentRoute.options[detail.value];
    if (!recommendation) return;
    for (const category of recommendation[1]) {
      const card = document.createElement('article');
      card.className = 'tile';
      const name = document.createElement('h4');
      name.textContent = category;
      const explanation = document.createElement('p');
      explanation.textContent = explanations[category];
      card.append(name, explanation);
      resultList.append(card);
    }
    questions.hidden = true;
    results.hidden = false;
    resultHeading.focus();
  });
})();
