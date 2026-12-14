# GERMAX Corretora de Seguros

Versão 2.0 integrada (MVP). Node.js 22 e PostgreSQL. Não contém dados reais de clientes.

## Windows / execução local
1. Instale Node.js e PostgreSQL. Crie um banco chamado `germax` (pgAdmin ou psql).
2. Abra o terminal na pasta extraída e execute `npm.cmd install`.
3. Copie `.env.example` para `.env` (PowerShell: `Copy-Item .env.example .env`). Ajuste DATABASE_URL, SESSION_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD (mínimo 12 caracteres) e WHATSAPP_NUMBER (somente dígitos, com DDI).
4. Execute `npm.cmd start` e abra http://localhost:3000. As tabelas e a conta administrativa são criadas automaticamente. A conta administrativa usa o mesmo formulário de login dos clientes.
5. Teste criando uma conta de cliente, registrando uma cotação, entrando como administrador, respondendo e consultando novamente como cliente.

## Render
Envie o conteúdo para um repositório privado Git e crie um Blueprint no Render com render.yaml. Preencha as variáveis solicitadas. Verifique custos e disponibilidade do banco e do serviço antes de implantar. Não publique o arquivo .env.

## Estado da entrega
Inclui site responsivo, cadastro/login, sessões PostgreSQL, solicitações com protocolo, acompanhamento, resposta administrativa, listagem de clientes, indicadores básicos, avaliações moderadas e link WhatsApp configurável. As oito categorias são sugestões, não serviços confirmados. Localização, CNPJ, telefone e conteúdo institucional dependem de validação.

Pendências para produção: anexos seguros, formulários de cotação por etapas, edição cadastral e de conteúdo, histórico completo de alterações, notificações, gráficos avançados, recuperação de senha, revisão de segurança (inclusive CSRF), política LGPD e termos aprovados, backups automatizados e testes de integração. Não há integração direta com seguradoras. Não usar dados reais antes dessas validações. A sintaxe JavaScript foi verificada; não houve teste com banco ativo nem implantação.

## Atualização do Render existente
No GitHub, envie os arquivos extraídos mantendo public/index.html, public/app.js, public/style.css e public/logo.png dentro de public. Não envie o ZIP, .env ou node_modules. Substitua server.js, schema.sql, package.json e render.yaml na raiz. Se houver package-lock.json antigo, atualize-o com npm install ou remova-o. Faça Commit changes e, no serviço germax do Render, Manual Deploy > Deploy latest commit. Não crie outro banco. O esquema adiciona a tabela settings sem apagar dados existentes. O servidor usa caminho absoluto para public, rota / explícita e verifica a existência de index.html antes de iniciar. /health retorna ok quando o servidor está ativo. Os planos free são solicitados no YAML, sujeitos à disponibilidade e limites do Render.

## Temas sazonais
Entre na Área do cliente com a conta administrativa. Em Personalização do site, selecione o tema e clique Salvar tema. A preferência é gravada no PostgreSQL e aplicada aos visitantes ao carregar a página. O logotipo original é mantido. Não é necessário novo deploy para trocar o tema. Há oito opções, incluindo o tema original.

## Verificação
Nesta revisão foram executadas verificações de sintaxe JavaScript. Não foi possível testar a implantação real, autenticação ou persistência com PostgreSQL ativo neste ambiente. O erro Cannot GET / também pode decorrer de arquivos ausentes no GitHub; a nova verificação de inicialização torna essa causa explícita nos logs.

## Aparencia V3
Logo oficial no cabecalho, modo claro/escuro individual salvo no navegador, independente dos temas sazonais. Envie todos os arquivos da pasta public ao GitHub.

## V4 — Personalização
Entre como administrador, na área do cliente. Selecione um tema para prévia e salve para publicar. Configure um período inclusivo de agendamento (fuso America/Cuiaba) e o WhatsApp no formulário de contato. Desmarque o agendamento para desativá-lo. O número inicial é 5566984261760. O modo claro/escuro é individual. Abra index.html para prévia visual; as APIs exigem Node e PostgreSQL. No Render, preserve o banco existente e as credenciais, substitua os arquivos no GitHub mantendo public/ e faça deploy. Não envie .env nem node_modules. Testes de sintaxe não equivalem a teste de integração.

## V5 — Acessos separados
- Menu Área do cliente: cadastro público, login e avaliações sujeitas à aprovação.
- Menu Administração: login com a conta inicial configurada no Render; após entrar, use Cadastrar administrador para criar outras contas autorizadas. Não existe cadastro público de administradores.
- As contas existentes são preservadas. A senha inicial do Render não substitui a senha de uma conta já existente.
- Abra pelo endereço do Render para autenticar; a prévia local não conecta ao banco.

## V6
Acesse Minha conta / Cadastro no canto superior direito. A pagina conta.html abre em nova aba, com acessos de cliente e administrador. O banco existente permanece o mesmo.

Atualização direta via GitHub: páginas de conta e cadastro, painéis de cliente/admin, oito temas, agendamento e WhatsApp. As imagens logo-claro/logo-escuro reutilizam temporariamente o logo.png existente no repositório.


## V8 — Área autenticada e página inicial

Após login, apenas o painel da função autenticada aparece. O seletor de acesso volta ao sair. Novas avaliações são gravadas no PostgreSQL com publicação imediata após confirmação do cliente; o administrador pode ocultá-las. Avaliações antigas não publicadas continuam ocultas para não desfazer moderação anterior. Fotos ilustrativas externas do Pexels: [família, August de Richelieu](https://www.pexels.com/photo/happy-family-sitting-on-a-couch-4260639/), [viagem, Atlantic Ambience](https://www.pexels.com/photo/family-sitting-on-car-back-12932548/), [casa, Mingyang LIU](https://www.pexels.com/photo/modern-suburban-home-with-lush-landscaping-33350019/). As imagens são ilustrativas, não retratam clientes da GERMAX. O carrossel tem fallback de fundo, controles e pausa. Imagens dependem do CDN do Pexels.


## V9 — Navegação da conta

O cliente autenticado acessa Nova solicitação, Avaliar atendimento e Meus protocolos em abas independentes. O botão Sair da conta aparece no cabeçalho da página inicial e da conta, para clientes e administradores. O logout encerra a sessão no servidor e remove o cookie. A publicação de avaliações e o banco existente são preservados.


## V13 — Menus organizados

Site público: Início, Seguros, Avaliações, Localização e Perguntas frequentes. Cliente: Nova solicitação, Avaliar atendimento e Meus protocolos. Administrador: Visão geral, Clientes, Cotações, Assistências, Avaliações, Temas, Agendamento, Contato e Administradores. Uma seção visível por vez. Doze temas com SVG e movimento reduzido; localização na Av. Canaã com link do Google Maps. Banco e sessões preservados.


## V14 — Identidade visual e modos

Logotipo horizontal oficial recuperado da imagem enviada, convertido em SVG por contorno, preto no modo claro e dourado no escuro. Os 12 temas agora têm paletas específicas em ambos os modos, incluindo cabeçalho, cartões, fundo, faixa, botões e rodapé. Menus, funcionalidades, APIs e banco de dados não foram alterados.


## V15 — Recursos adicionais

Perfil e troca de senha com senha atual, notificações persistentes quando status/resposta mudam, cadastro de apólices e impressão de resumos, pré-cotação, editor dos três banners Pexels, intensidade de animações, calendário de até 24 períodos, indicadores reais, CSV e impressão PDF, histórico das novas alterações administrativas, assistente de navegação, manifesto PWA com rede obrigatória, informações preliminares de privacidade. Nenhuma tabela antiga é apagada. O serviço de recuperação por e-mail, 2FA, permissões granulares de funcionários, upload de documentos/fotos e backup automático ainda requerem implementação/configuração e testes; não são simulados. Configure backups reais no provedor antes de produção.


## V16 — Relacionamento e gestão

Chat por protocolo com autorização por conta e atualização a cada 10 segundos enquanto aberto; notificações de resposta; identificação digital imprimível (não comprova cobertura); vencimentos consultados sob demanda; agendamento presencial sujeito a confirmação; contratação e comissão registradas por cotação; páginas institucionais editáveis em texto; pesquisa do menu administrativo/cliente; acessibilidade; seis novas campanhas em ambos os modos. Migrações aditivas. Não inclui envio externo de lembretes, QR Code, upload de fotos/documentos, autenticação em dois fatores, recuperação de senha por e-mail, backups automáticos ou funções de manutenção. Não há dados institucionais fictícios.


## V17 — Preservação visual da V15

Cabeçalho e navegação principal restaurados exatamente da V15 (com favicon). As quatro páginas institucionais novas e acessibilidade ficam no menu recolhível Mais opções do rodapé. Os botões antigos dos painéis permanecem na ordem original; funções V16 e busca ficam em Mais opções no menu lateral. Paletas, APIs, banco, dados e recursos V16 preservados.

## Ativar acesso com o Google no Render

1. Na [Google Auth Platform](https://console.cloud.google.com/auth/overview), configure a marca e o público do app. Crie um cliente OAuth do tipo **Aplicativo da Web**. No modo de teste, adicione os endereços Google dos usuários de teste na aba **Público**.
2. Em **URIs de redirecionamento autorizados**, adicione a URL pública do serviço seguida de `/api/auth/google/callback`. Exemplo: `https://germax.onrender.com/api/auth/google/callback`. Use exatamente o domínio pelo qual os clientes acessam a GERMAX.
3. No painel **Environment** do serviço no Render, adicione `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` e `GOOGLE_REDIRECT_URI`. Preencha a última variável com a URL completa do passo anterior. Salve e faça o deploy. Mantenha o segredo somente nas variáveis do ambiente.
4. Abra **Minha conta / Cadastro** e teste **Continuar com o Google** com uma conta Google autorizada. Para testar no computador, adicione também `http://localhost:3000/api/auth/google/callback` ao cliente OAuth e configure esse endereço no `.env` local.

O botão aparece quando as três variáveis estão configuradas. O primeiro acesso pelo Google cria uma conta de cliente. Quem já tem cadastro com senha continua usando o acesso original. A área administrativa usa suas credenciais GERMAX.

## Organização das funcionalidades

A área do cliente reúne cotação e assistência em Nova solicitação (cotação inclui prazo desejado), avaliação e histórico em Minhas avaliações, e apólices e alertas de vencimento em Meus seguros e vencimentos. A área administrativa reúne cotações e assistências em Solicitações, com filtro por tipo; temas, agendamento individual e calendário anual em Temas e calendário; e carrossel e páginas institucionais em Conteúdo do site. Os atalhos anteriores continuam reconhecidos, inclusive os filtros de tipo de solicitação e vencimentos. O chat público automático substitui o antigo painel de atalhos; o chat privado por protocolo e a cotação pelo WhatsApp continuam disponíveis.

Essas mudanças não removem registros nem alteram o esquema do banco de dados ou os endpoints. A prioridade do agendamento individual sobre o calendário anual é a mesma. A lógica de navegação, os formulários e os filtros foram verificados com dados de teste; é necessário validar o visual e as integrações na instância do Render.
