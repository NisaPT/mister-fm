// Mister – login diário com prémios do jogo (v359, pedido do Nelson). NÃO paga Ouro e NÃO depende da Loja.
// Ciclo de 7 dias seguidos: dia 1 = 25 000 €, 2 = 50 000 €, 3 = 100 000 €, 4 = 150 000 €, 5 = 200 000 €, 6 = 250 000 €, 7 = 15 moedas Mister. Ao 7.º o ciclo recomeça no dia 1; falhar um dia (UTC) também recomeça no dia 1.
// O servidor decide o dia da sequência com a SUA hora, só para contas Google (com App Check), uma vez por dia UTC e por conta (bonus/{uid}.ld = {dia, seq}).
// O dinheiro e as moedas entram no save do aparelho (o jogo a solo vive no aparelho): o motor (G.loginDia) aplica o prémio uma só vez por dia e recusa dias repetidos ou anteriores.
// A tabela abaixo tem de bater com LOGIN_PREM em src/engine.js (teste: tests/login/login.test.js).
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
if (!getApps().length) initializeApp();

const { CICLO, diaUTC, premioDia, seqHoje, seqViva } = require('./login-diario-core');
const REGION = 'europe-west1';
const enf = () => ({ region: REGION, enforceAppCheck: require('./appcheck').ENF });

function uidDe(req) {
  const a = req.auth;
  if (!a) throw new HttpsError('unauthenticated', 'Entra na tua conta para receber o login diário.');
  if (a.token && a.token.firebase && a.token.firebase.sign_in_provider === 'anonymous') throw new HttpsError('permission-denied', 'Entra com a conta Google para receber o login diário.');
  if (!req.app && process.env.BONUS_SEM_APPCHECK !== '1') throw new HttpsError('failed-precondition', 'Não consegui confirmar que esta é a app oficial. Atualiza a app e tenta outra vez.');
  return a.uid;
}

// data.estado = true só consulta (não regista). Repetir o pedido no mesmo dia devolve o mesmo dia e o mesmo prémio (o jogo só o aplica uma vez).
exports.loginDiario = onCall(enf(), async (req) => {
  const uid = uidDe(req), soEstado = !!(req.data && req.data.estado), db = getFirestore(), bRef = db.doc('bonus/' + uid);
  return db.runTransaction(async (tx) => {
    const agora = Date.now(), hoje = diaUTC(agora), b = await tx.get(bRef), bd = b.exists ? b.data() : {}, ld = bd.ld || null;
    const feito = !!(ld && ld.dia === hoje), seq = feito ? Math.min(CICLO, Math.max(1, ld.seq || 1)) : seqHoje(ld, agora);
    const viva = seqViva(ld, agora);
    if (feito) return { estado: 'ja', dia: hoje, seq, hoje: true, premio: premioDia(seq) };
    if (soEstado) return { estado: 'pronto', dia: hoje, seq: viva, hoje: false, premio: premioDia(seq) };
    tx.set(bRef, { ld: { dia: hoje, seq } }, { merge: true });
    return { estado: 'creditado', dia: hoje, seq, hoje: true, premio: premioDia(seq) };
  });
});
