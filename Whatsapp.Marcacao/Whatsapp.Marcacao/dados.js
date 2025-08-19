// -------------------------------------------------------------------
// dados.js - Função para confirmar ou cancelar agendamentos no banco Firebird
// Atualiza o status das consultas conforme resposta do paciente
// -------------------------------------------------------------------

var Firebird = require('node-firebird'); // Biblioteca para conexão com Firebird
// -------------------------------------------------------------------
const options = {
    host: '127.0.0.1',
    port: 3050,
    database: 'C:/Dados/CLINICA.FDB',
    user: 'SYSDBA',
    password: 'CANIBALUMON'
}; // Configurações de acesso ao banco de dados
// -------------------------------------------------------------------
const confirmaAgenda = (consultas, resposta) => {
    Firebird.attach(options, function (err, db) {
        if (err) throw err;

        let cancelar = '';
        if (resposta) resposta = 1; // 1 = confirmado
        else {
            resposta = 2; // 2 = cancelado
            cancelar = ", cancelado = 'S'";
        }

        // Atualiza cada consulta no banco
        consultas.forEach((consulta, i) => {
            db.execute(`UPDATE agendamento set confirmado = ?${cancelar} where (codigo = ?) and (confirmado = 0)`, [resposta, consulta]);
            if (i === (consultas.length - 1)) {
                db.detach(); // Encerra conexão ao final
            }
        });
    });
}

module.exports = { confirmaAgenda };