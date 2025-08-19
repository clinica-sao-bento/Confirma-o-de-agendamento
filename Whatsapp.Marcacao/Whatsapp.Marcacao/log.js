// -------------------------------------------------------------------
// log.js - Gerenciamento de logs de conversas e confirmações
// Salva registros em arquivos JSON e cria diretórios/arquivos se necessário
// -------------------------------------------------------------------

const fs = require('fs'); // Biblioteca para manipulação de arquivos
const { empresa, nome } = require('./parametros.js');
// -------------------------------------------------------------------
const
    dir = '../log/',
    logConversas = `${dir}conversas.${empresa}.json`,
    logConfirmacoes = `${dir}confirmacoes.${empresa}.json`;
var
    conversas = {},
    confirmacoes = {};
// -------------------------------------------------------------------
const salvar = () => {
    fs.writeFile(logConversas, JSON.stringify(conversas), (err) => { if (err) console.log(err); });
    fs.writeFile(logConfirmacoes, JSON.stringify(confirmacoes), (err) => { if (err) console.log(err); });
}

const log = (telefone, usuario, mensagem) => {
    let registro = { [dataLocal()]: `${usuario} : ${mensagem} ` };
    if (conversas[telefone]) conversas[telefone].conversa.push(registro);
    if (usuario !== nome) console.log(dataLocal().split('|')[1], telefone, usuario, mensagem);
    salvar();
}

const dataLocal = () => {
    let d = new Date();
    // formatar data no formato ISO 8601
    var iso = d.getFullYear().toString() + "-";
    iso += (d.getMonth() + 1).toString().padStart(2, '0') + "-";
    iso += d.getDate().toString().padStart(2, '0') + "|";
    iso += d.getHours().toString().padStart(2, '0') + ":";
    iso += d.getMinutes().toString().padStart(2, '0') + ":";
    iso += d.getSeconds().toString().padStart(2, '0');
    return iso;
}
// -------------------------------------------------------------------
if (!fs.existsSync(dir)) {
    fs.mkdirSync('../log');
    salvar();
} else {
    if (!fs.existsSync(logConversas)) fs.writeFile(logConversas, "{}", (err) => { if (err) console.log(err); });
    if (!fs.existsSync(logConfirmacoes)) fs.writeFile(logConfirmacoes, "{}", (err) => { if (err) console.log(err); });
    var conversas = JSON.parse(fs.readFileSync(logConversas));
    var confirmacoes = JSON.parse(fs.readFileSync(logConfirmacoes));
};
// -------------------------------------------------------------------
module.exports = { conversas, confirmacoes, log, salvar, dataLocal };