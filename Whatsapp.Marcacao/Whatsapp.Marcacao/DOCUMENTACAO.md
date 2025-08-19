# Documentação Técnica - Whatsapp.Marcacao

## Visão Geral

Sistema para automação de atendimento e agendamento de consultas/exames via WhatsApp para a Clínica São Bento. Utiliza integração com banco Firebird, registro de logs e comunicação em tempo real via Socket.IO.

---

## Estrutura dos Arquivos

- **index.js**: Arquivo principal. Inicializa o cliente WhatsApp, conecta ao servidor Socket.IO e gerencia o fluxo de mensagens e confirmações de agendamento.
- **dados.js**: Função para confirmar ou cancelar agendamentos no banco Firebird, atualizando o status das consultas conforme resposta do paciente.
- **log.js**: Gerencia logs de conversas e confirmações, salvando registros em arquivos JSON. Cria diretórios e arquivos de log se não existirem.
- **parametros.js**: Define parâmetros e mensagens padrão do sistema, como nome da empresa, saudação, menu de opções, instruções para cada tipo de atendimento e logomarca.
- **media/**: Pasta para arquivos de mídia, como a imagem da logomarca utilizada nas mensagens.

---

## Principais Funcionalidades

### 1. Atendimento via WhatsApp
- Utiliza a biblioteca `whatsapp-web.js` para enviar e receber mensagens.
- Gera QR Code para autenticação do WhatsApp.
- Envia mensagens automáticas, menus e confirmações para pacientes.

### 2. Integração com Socket.IO
- Recebe comandos do servidor via eventos Socket.IO.
- Executa funções como envio de mensagens de confirmação de agendamento e comunicação com pacientes.

### 3. Confirmação de Agendamento
- Função `confirmaAgenda` (em `dados.js`) atualiza o status de consultas no banco Firebird, marcando como confirmadas ou canceladas conforme resposta do paciente.

### 4. Registro de Logs
- Salva conversas e confirmações em arquivos JSON para auditoria e histórico.
- Gera registros com data/hora local formatada.

### 5. Parâmetros e Mensagens
- Mensagens de saudação, menu de opções, instruções para cada tipo de atendimento e logomarca são definidos em `parametros.js`.
- Permite fácil customização das mensagens e opções do sistema.

---

## Fluxo Básico

1. **Inicialização**: O sistema conecta ao WhatsApp e ao servidor Socket.IO.
2. **Recepção de Evento**: Ao receber um evento via Socket.IO, verifica a função solicitada (ex: confirmação de agendamento).
3. **Processamento**: Para confirmação de agendamento, atualiza o status no banco Firebird. Para envio de mensagens, utiliza os parâmetros e a logomarca definidos.
4. **Registro**: Todas as interações são registradas em arquivos de log.

---

## Dependências

- `whatsapp-web.js`
- `qrcode-terminal`
- `socket.io-client`
- `node-firebird`
- `fs` (nativo Node.js)

---

## Observações

- O sistema utiliza arquivos locais para persistência de logs.
- O banco de dados Firebird deve estar acessível no caminho configurado.
- A imagem da logomarca deve estar presente em `media/SaoBento.jpeg`.

---

Documentação gerada em 14/08/2025.
