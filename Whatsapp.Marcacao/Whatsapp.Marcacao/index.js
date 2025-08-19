// ------------------------------------------------------------------------
// index.js - Arquivo principal da aplicação Whatsapp.Marcacao
// Inicializa o cliente WhatsApp, conecta ao servidor Socket.IO e gerencia o fluxo de mensagens e confirmações de agendamento.
// ------------------------------------------------------------------------

// whatsapp-web ------------------------------------------------------------------------
const qrcode = require('qrcode-terminal'); // Gera QR Code para autenticação do WhatsApp
const { Client, LocalAuth } = require('whatsapp-web.js'); // Cliente WhatsApp
const client = new Client({ authStrategy: new LocalAuth() }); // Inicializa cliente WhatsApp
/*const client = new Client({
    authStrategy: new LocalAuth({
        dataPath: "sessions",
    }),
    webVersionCache: {
        type: 'remote',
        remotePath: 'https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.2412.54.html',
    }
});*/
// socket.io ---------------------------------------------------------------------------
const { io } = require("socket.io-client"); // Cliente Socket.IO
const socket = io("http://localhost:21054", { transports: ["websocket", "polling"] }); // Conecta ao servidor Socket.IO
// scheduler ---------------------------------------------------------------------------
const cron = require('node-cron'); // Agendador de tarefas (npm install node-cron)
const Firebird = require('node-firebird'); // Para consultar agendamentos
// -------------------------------------------------------------------------------------
const { empresa, saudacao, menu, logomarca, nome, opcoes, inicio, fim, msgExpediente } = require('./parametros.js'); // Parâmetros do sistema
const { log, salvar, dataLocal } = require('./log.js'); // Funções de log
var { conversas, confirmacoes } = require('./log.js'); // Dados de conversas e confirmações
const { confirmaAgenda } = require('./dados.js'); // Função de confirmação de agendamento
// configurações do banco de dados (mesmo do dados.js)
const dbOptions = {
    host: '127.0.0.1',
    port: 3050,
    database: 'C:/Dados/CLINICA.FDB',
    user: 'SYSDBA',
    password: 'CANIBALUMON'
};
// socket.io ---------------------------------------------------------------------------
socket.on("connect", () => {
    console.log("Conectado ao servidor socket...");
});

// Recebe comandos do servidor e executa funções específicas
socket.on(empresa, async (parametros) => {
    let funcao = parametros.funcao, args = parametros.args;
    if (funcao === "whatsapp.agenda") {
        // Confirma agendamento via WhatsApp
        let telefone = args.telefone.replace(/[^\d]/g, '') + '@c.us';
        telefone = await (await (client.getNumberId(telefone)))._serialized ?? telefone;
        if (!confirmacoes[telefone]) confirmacoes[telefone] = [];
        if (!confirmacoes[telefone].includes(args.codigo)) {
            confirmacoes[telefone].push(args.codigo);
            salvar();
            client.sendMessage(telefone, logomarca, { caption: args.mensagem });
        }
    } else if (funcao === "whatsapp.lembreteT4h") {
        // NOVA FUNÇÃO: Envia lembrete T-4h para consultas confirmadas ou pendentes
        enviarLembreteT4h(args);
    } else if (funcao === "whatsapp.mensagemPacientes") {
        // Envia mensagem para pacientes
        console.log('mensagemPacientes');
        let telefone = args.telefone.replace(/[^\d]/g, '') + '@c.us';
        telefone = await (await (client.getNumberId(telefone)))._serialized ?? telefone;
        client.sendMessage(telefone, args.mensagem);
    }
});

// NOVA FUNÇÃO: Lembrete T-4h
const enviarLembreteT4h = async (args) => {
    try {
        let telefone = args.telefone.replace(/[^\d]/g, '') + '@c.us';
        telefone = await (await (client.getNumberId(telefone)))._serialized ?? telefone;
        
        // Monta mensagem de lembrete
        const mensagemLembrete = `🏥 *Lembrete de Consulta* 🏥\n\n` +
            `Sua consulta com *${args.nome_medico || 'Dr(a)'}* é hoje, às *${args.hora}*, na *${args.unidade_endereco || 'Clínica São Bento'}*.\n\n` +
            `📍 Chegue com *${args.antecedencia_minutos || '15'} minutos* de antecedência\n` +
            `📋 Traga: documento com foto e cartão do convênio\n\n` +
            `Dúvidas: ${args.canal_contato || '(81) 3491-1415'}\n\n` +
            `_Este é um lembrete automático - não é necessário responder_`;
        
        // Envia mensagem de lembrete (sem aguardar resposta)
        await client.sendMessage(telefone, logomarca, { caption: mensagemLembrete });
        
        // Log do lembrete enviado
        log(telefone, nome, `Lembrete T-4h enviado para consulta código: ${args.codigo}`);
        
        console.log(`Lembrete T-4h enviado para: ${telefone} - Consulta: ${args.codigo}`);
        
    } catch (error) {
        console.error('Erro ao enviar lembrete T-4h:', error);
    }
};

// whatsapp-web ------------------------------------------------------------------------
client.on('qr', qr => {
    qrcode.generate(qr, { small: true }); // Exibe QR Code para autenticação
});

// Funções ----------------------------------------------------------------------------

client.on('incoming_call', (call) => {
    console.log(call);
    client.sendMessage(
        call.from,
        `* Atenção : Não atendemos ligações por este canal,\n` +
        `se preferir entre em contato através dos telefones(81) 3491-1415 ou pelo whatsapp pelos numeros 98893-6159 / 99804-9600 / 99490-2395\n`
    );
});

client.on('message_create', (msg) => {
    if (msg.fromMe) {
        if (msg.body.match(/^atendimento conclu(i|í)do$/gmi)) delete conversas[msg.to];
        log(msg.to, nome, msg.body);
    } else {
        if (msg.from !== "status@broadcast") recebeuMensagem(msg);
    }
});

client.initialize();

// SCHEDULER - Disparo automático de lembretes T-4h ----------------------------------------
// Executa a cada 15 minutos para verificar se há lembretes para enviar
cron.schedule('*/15 * * * *', () => {
    verificarLembretesT4h();
});

// Função para verificar e enviar lembretes T-4h
const verificarLembretesT4h = () => {
    Firebird.attach(dbOptions, function (err, db) {
        if (err) {
            console.error('Erro ao conectar ao banco para lembretes:', err);
            return;
        }

        // Calcula horário de 4 horas a partir de agora
        const agora = new Date();
        const em4horas = new Date(agora.getTime() + (4 * 60 * 60 * 1000));
        
        // Formata data e hora para consulta SQL
        const dataConsulta = em4horas.toISOString().split('T')[0]; // YYYY-MM-DD
        const horaInicio = em4horas.toTimeString().split(' ')[0].substring(0, 5); // HH:MM
        
        // Query para buscar consultas confirmadas ou pendentes nas próximas 4 horas
        const query = `
            SELECT 
                a.codigo,
                a.telefone,
                a.hora,
                a.medico as nome_medico,
                a.unidade as unidade_endereco,
                a.data_agendamento
            FROM agendamento a 
            WHERE a.data_agendamento = ? 
            AND a.hora BETWEEN ? AND ?
            AND (a.confirmado = 1 OR a.confirmado = 0)
            AND (a.cancelado IS NULL OR a.cancelado <> 'S')
            AND (a.lembrete_enviado IS NULL OR a.lembrete_enviado <> 'S')
        `;
        
        // Margem de 30 minutos para capturar consultas próximas do horário
        const horaFim = new Date(em4horas.getTime() + (30 * 60 * 1000)).toTimeString().split(' ')[0].substring(0, 5);
        
        db.query(query, [dataConsulta, horaInicio, horaFim], function (err, result) {
            if (err) {
                console.error('Erro ao consultar agendamentos para lembrete:', err);
                db.detach();
                return;
            }

            if (result && result.length > 0) {
                console.log(`Encontrados ${result.length} agendamentos para lembrete T-4h`);
                
                // Processa cada agendamento encontrado
                result.forEach((agendamento) => {
                    // Monta argumentos para o lembrete
                    const argsLembrete = {
                        telefone: agendamento.TELEFONE,
                        codigo: agendamento.CODIGO,
                        nome_medico: agendamento.NOME_MEDICO || 'Dr(a)',
                        hora: agendamento.HORA,
                        unidade_endereco: agendamento.UNIDADE_ENDERECO || 'Clínica São Bento',
                        antecedencia_minutos: '15',
                        canal_contato: '(81) 3491-1415'
                    };
                    
                    // Envia lembrete
                    enviarLembreteT4h(argsLembrete);
                    
                    // Marca como lembrete enviado no banco
                    db.execute(
                        "UPDATE agendamento SET lembrete_enviado = 'S' WHERE codigo = ?",
                        [agendamento.CODIGO],
                        function (err) {
                            if (err) {
                                console.error('Erro ao marcar lembrete como enviado:', err);
                            }
                        }
                    );
                });
            }
            
            db.detach();
        });
    });
};

// Inicia verificação de lembretes quando o cliente WhatsApp estiver pronto
client.on('ready', () => {
    console.log('Cliente pronto...'); // Cliente WhatsApp está pronto
    console.log('Scheduler de lembretes T-4h ativado...');
});
function recebeuMensagem(message) {
    // Processa mensagens recebidas e confirmações de agendamento
    if (confirmacoes[message.from]) {
        if (message.body.trim().match(/^sim$|^n(a|ã|ão)o$/gmi)) {
            if (message.body.match(/^sim$/gmi)) {
                client.sendMessage(message.from, "Obrigado pela atenção, agradecemos a sua confirmação !");
                confirmaAgenda(confirmacoes[message.from], true);
                socket.emit(empresa, { funcao: `whatsapp.confirmaAgenda`, args: confirmacoes[message.from] });
            } else {
                client.sendMessage(message.from, "Obrigado pela atenção, entre em contato para o reagendamento da(o) consulta / procedimento !");
                confirmaAgenda(confirmacoes[message.from], false);
                socket.emit(empresa, { funcao: `whatsapp.cancelaAgenda`, args: confirmacoes[message.from] });
            }
            delete confirmacoes[message.from];
        } else {
            client.sendMessage(message.from, "Digite *sim* para confirmar ou *não* para cancelar");
        }
        log(message.from, message._data.notifyName, message.body);
    } else {
        client.sendMessage(message.from, "Não atendemos por esse canal, se preferir entre em contato pelo whatsapp através dos telefones (81) 99490-2395, (81) 98893-6159 ou  (81) 3011-8138. Obrigado pela compreensão.");
    }
}

const expediente = () => {
    // Verifica se está dentro do horário de expediente
    let d = new Date();
    let hora = d.getHours(),
        diaDaSemana = d.getDay();
    let retorno = ((hora >= parseInt(inicio.split(':')[0])) && (hora < parseInt(fim.split(':')[0]))) && ((diaDaSemana > 0) && (diaDaSemana < 6));
    return retorno;
}