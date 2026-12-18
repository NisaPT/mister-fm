// Mister – compra única «sem anúncios» (Play Billing). O jogo compra na app e envia o purchaseToken para aqui; o servidor confirma-o na
// Google Play Developer API e só então marca a conta (wallets/{uid}.semAnuncios = true). As regras do Firestore só deixam o dono LER.
// Precisa de: produto «sem_anuncios» ativo na Play Console e a conta de serviço do projeto com acesso à API (Play Console → Acesso à API).
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { GoogleAuth } = require('google-auth-library');
if (!getApps().length) initializeApp();

const REGION = 'europe-west1', PACOTE = 'io.github.nisapt.mister', PRODUTO = 'sem_anuncios';

async function verificar(token) {
  const auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/androidpublisher'] }), cli = await auth.getClient();
  const url = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + PACOTE + '/purchases/products/' + PRODUTO + '/tokens/' + encodeURIComponent(token);
  const r = await cli.request({ url });
  return r.data; // purchaseState: 0 = comprado, 1 = cancelado, 2 = pendente
}

exports.confirmarSemAnuncios = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const a = req.auth; if (!a) throw new HttpsError('unauthenticated', 'Entra na tua conta.');
  if (a.token && a.token.firebase && a.token.firebase.sign_in_provider === 'anonymous') throw new HttpsError('permission-denied', 'Entra com a conta Google.');
  const token = String((req.data && req.data.token) || '');
  if (token.length < 20 || token.length > 2000) throw new HttpsError('invalid-argument', 'Compra inválida.');
  const db = getFirestore(), cRef = db.doc('compras/' + require('crypto').createHash('sha256').update(token).digest('hex'));
  let d;
  try { d = await verificar(token); } catch (e) { console.error('Play API', e && e.message); throw new HttpsError('unavailable', 'Não consegui confirmar a compra agora. Tenta restaurar mais tarde.'); }
  if (d.purchaseState !== 0) throw new HttpsError('failed-precondition', d.purchaseState === 2 ? 'A compra está pendente.' : 'A compra não está ativa.');
  await db.runTransaction(async (tx) => {
    const c = await tx.get(cRef);
    if (c.exists && c.data().uid !== a.uid) throw new HttpsError('already-exists', 'Esta compra já está ligada a outra conta.'); // um token só serve uma conta
    if (!c.exists) tx.set(cRef, { uid: a.uid, produto: PRODUTO, em: FieldValue.serverTimestamp(), orderId: d.orderId || null });
    tx.set(db.doc('wallets/' + a.uid), { semAnuncios: true, semAnunciosEm: FieldValue.serverTimestamp() }, { merge: true });
  });
  return { ok: true };
});
