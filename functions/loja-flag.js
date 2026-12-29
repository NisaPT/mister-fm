// v205: interruptor da loja no servidor. Desligado por defeito: Ouro, caixas com Ouro, bónus, anúncios recompensados e gastos devolvem failed-precondition.
// Para ligar na atualização com loja: definir LOJA_ON=1 no ambiente das funções (functions/.env) e voltar a publicar. confirmarOuro e confirmarSemAnuncios mantêm a verificação real e não dependem disto.
const { HttpsError } = require('firebase-functions/v2/https');
exports.lojaLigada = () => process.env.LOJA_ON === '1';
exports.exigirLoja = () => { if (!exports.lojaLigada()) throw new HttpsError('failed-precondition', 'A loja de Ouro e os anúncios não estão disponíveis nesta versão.'); };
