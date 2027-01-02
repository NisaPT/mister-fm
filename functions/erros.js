// Mister – limpeza do registo de erros do jogo (v371). O cliente só cria documentos em «erros» (ver firestore.rules); aqui apaga-se o que tem mais de 30 dias.
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore, Timestamp } = require('firebase-admin/firestore');
if (!getApps().length) initializeApp();
const DIAS = 30;

async function limparErros(db, agora) {
  const corte = Timestamp.fromMillis((agora || Date.now()) - DIAS * 86400000);
  let total = 0;
  for (let i = 0; i < 20; i++) { // até 20 × 400 por execução
    const q = await db.collection('erros').where('t', '<', corte).limit(400).get();
    if (q.empty) break;
    const b = db.batch(); q.docs.forEach((d) => b.delete(d.ref)); await b.commit(); total += q.size;
    if (q.size < 400) break;
  }
  return total;
}
exports.limparErros = limparErros;
exports.errosLimpar = onSchedule({ region: 'europe-west1', schedule: 'every day 04:10', timeZone: 'Europe/Lisbon', timeoutSeconds: 120, retryCount: 0 }, async () => {
  const n = await limparErros(getFirestore()); console.log('errosLimpar: apagados ' + n);
});
