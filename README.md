# GERMAX Corretora de Seguros

Versão inicial integrada (MVP). Node.js 22 e PostgreSQL. Não contém dados reais de clientes.

## Windows / execução local
1. Instale Node.js e PostgreSQL. Crie um banco chamado `germax` (pgAdmin ou psql).
2. Abra o terminal na pasta extraída e execute `npm install`.
3. Copie `.env.example` para `.env` (PowerShell: `Copy-Item .env.example .env`). Ajuste DATABASE_URL, SESSION_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD (mínimo 12 caracteres) e WHATSAPP_NUMBER (somente dígitos, com DDI).
4. Execute `npm start` e abra http://localhost:3000. As tabelas e a conta administrativa são criadas automaticamente. A conta administrativa usa o mesmo formulário de login dos clientes.
5. Teste criando uma conta de cliente, registrando uma cotação, entrando como administrador, respondendo e consultando novamente como cliente.

## Render
Envie o conteúdo para um repositório privado Git e crie um Blueprint no Render com render.yaml. Preencha as variáveis solicitadas. Verifique custos e disponibilidade do banco e do serviço antes de implantar. Não publique o arquivo .env.

## Estado da entrega
Inclui site responsivo, cadastro/login, sessões PostgreSQL, solicitações com protocolo, acompanhamento, resposta administrativa, listagem de clientes, indicadores básicos, avaliações moderadas e link WhatsApp configurável. As oito categorias são sugestões, não serviços confirmados. Localização, CNPJ, telefone e conteúdo institucional dependem de validação.

Pendências para produção: anexos seguros, formulários de cotação por etapas, edição cadastral e de conteúdo, histórico completo de alterações, notificações, gráficos avançados, recuperação de senha, revisão de segurança (inclusive CSRF), política LGPD e termos aprovados, backups automatizados e testes de integração. Não há integração direta com seguradoras. Não usar dados reais antes dessas validações. A sintaxe JavaScript foi verificada; não houve teste com banco ativo nem implantação.
