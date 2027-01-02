// v374: nomes de treinador sem marcas HTML. O cliente usa esc(), mas o servidor é a última defesa (auditoria da Sofia, A4).
// Puro (sem Firebase) para se poder testar. Correr: node --test tests/torneio/nome-limpo.test.js
function temMarcas(nome) { return /[<>]/.test(String(nome == null ? '' : nome)); }
module.exports = { temMarcas };
