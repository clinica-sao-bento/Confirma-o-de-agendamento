// -------------------------------------------------------------------
// parametros.js - Parâmetros e mensagens padrão do sistema
// Define textos, opções e logomarca utilizados no atendimento automatizado
// -------------------------------------------------------------------

const { MessageMedia } = require('whatsapp-web.js'); // Importa classe para mídia do WhatsApp
// -------------------------------------------------------------------
const
    empresa = "ClinicaSaoBentoMarcacao", // Identificação da empresa
    saudacao = `Olá, a Clínica São Bento lhe dá as boas vindas ao nosso sistema de atendimento eletrônico !\n`, // Mensagem de saudação
    menu = `Selecione uma das opções abaixo e digite o número escolhido :\n` +
        `   1) Agendamento de Consultas\n` +
        `   2) Agendamento de Exames\n` +
        `   3) Confirmação de Consultas\n` +
        `   4) Outras informações\n` +
        `   5) Encerrar o atendimento\n\n` +
        `Se preferir entre em contato através do telefone: (81) 3491 - 1415.\n` +
        `Ou através do nosso Instagram : @clinicasaobento_`, // Menu de opções
    logomarca = MessageMedia.fromFilePath(`./media/SaoBento.jpeg`), // Logomarca enviada nas mensagens
    nome = "Clínica São Bento", // Nome da clínica
    opcoes = [
        `Precisamos de algumas informações para continuar o atendimento, por favor, envie :\n` +
        `   - O nome completo do paciente\n` +
        `   - A data de nascimento\n` +
        `   - O CPF\n` +
        `   - O convênio`,

        `Precisamos de algumas informações para continuar o atendimento, por favor, envie :\n` +
        `   - O nome completo do paciente\n` +
        `   - A data de nascimento\n` +
        `   - O CPF\n` +
        `   - O convênio\n` +
        `   - Foto * LEGÍVEL * da solicitação médica`,

        `Precisamos de algumas informações para continuar o atendimento, por favor, envie :\n` +
        `   - O nome completo do paciente\n` +
        `   - O convênio\n` +
        `   - Data do atendimento\n` +
        `   - Nome do médico`,

        `Como podemos te ajudar ?`,

        `Muito obrigado, atendimento finalizado !`
    ], // Instruções para cada tipo de atendimento
    inicio = '07:00', // Horário inicial de funcionamento
    fim = '17:00', // Horário final de funcionamento
    msgExpediente = `Não estamos disponíveis no momento, nosso horário de funcionamento é de segunda a sexta das ${inicio}h à ${fim}h.`; // Mensagem fora do expediente

module.exports = { empresa, saudacao, menu, logomarca, nome, opcoes, inicio, fim, msgExpediente };