// Mister – Ouro Mister (moeda premium da conta) e loja. O Ouro compra-se com Play Billing: o jogo envia o purchaseToken e `confirmarOuro` confirma-o na Google Play Developer API antes de creditar.
// O saldo vive em wallets/{uid} ({gold}) e só estas funções escrevem (as regras do Firestore bloqueiam o cliente).
// Cada alteração fica em wallets/{uid}/ledger. Os pacotes têm de bater com PACKS em src/ui.js.
// Ver play-store/08-compras-na-app.md.
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { GoogleAuth } = require('google-auth-library');
const crypto = require('crypto');
if (!getApps().length) initializeApp();

const REGION = 'europe-west1';
// preços provisórios (€) só informativos; o servidor só usa o ouro de cada pacote
const PACOTES = { ouro_100: 100, ouro_550: 550, ouro_1200: 1200, ouro_2600: 2600 };
// itens à venda (id → custo em ouro), preços provisórios
// v148: ids e custos (Ouro) têm de bater com SHOP_ITEMS em src/ui.js. O efeito no jogo (jogador Mestre, pontos, packs) é aplicado no cliente,
// porque o jogo vive no save do utilizador; aqui só se cobra de forma atómica.
const ITENS = { mestre: 3000, nome_clube: 500, evo_100: 60, evo_300: 150, evo_1000: 450, pk_0: 40, pk_1: 150, pk_2: 500, pk_3: 1800 };

function uidDe(req) {
  const a = req.auth;
  if (!a) throw new HttpsError('unauthenticated', 'Entra na tua conta para usar a loja.');
  if (a.token && a.token.firebase && a.token.firebase.sign_in_provider === 'anonymous') throw new HttpsError('permission-denied', 'Entra com a conta Google para usar a loja.');
  return a.uid;
}

// altera o saldo de forma atómica; delta negativo só se houver saldo
async function mexer(uid, delta, motivo, extra) {
  const db = getFirestore(), ref = db.doc('wallets/' + uid);
  return db.runTransaction(async (tx) => {
    const d = await tx.get(ref), atual = d.exists ? (d.data().gold || 0) : 0, novo = atual + delta;
    if (novo < 0) throw new HttpsError('failed-precondition', 'Não tens Ouro Mister suficiente.');
    tx.set(ref, { gold: novo, updated: FieldValue.serverTimestamp() }, { merge: true });
    tx.set(ref.collection('ledger').doc(), Object.assign({ delta, motivo, saldo: novo, at: FieldValue.serverTimestamp() }, extra || {}));
    return novo;
  });
}

// Compra real (Play Billing). O jogo compra no Google Play e envia o purchaseToken; aqui confirma-se na Google Play Developer API
// (purchaseState 0 = paga), credita-se o Ouro UMA só vez por token (compras/{sha256(token)}) e o jogo consome a compra a seguir.
// Pedir outra vez com o mesmo token não credita de novo (serve para recuperar compras que ficaram a meio).
const PACOTE_APP = 'io.github.nisapt.mister';
async function verificar(produto, token) {
  const auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/androidpublisher'] }), cli = await auth.getClient();
  const base = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + PACOTE_APP + '/purchases/products/' + produto + '/tokens/' + encodeURIComponent(token);
  return (await cli.request({ url: base })).data;
}
exports.confirmarOuro = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req), produto = String((req.data && req.data.produto) || ''), token = String((req.data && req.data.token) || '');
  if (!Object.prototype.hasOwnProperty.call(PACOTES, produto)) throw new HttpsError('invalid-argument', 'Produto desconhecido.');
  if (token.length < 20 || token.length > 2000) throw new HttpsError('invalid-argument', 'Compra inválida.');
  let d;
  try { d = await verificar(produto, token); } catch (e) { console.error('Play API', e && e.message); throw new HttpsError('unavailable', 'Não consegui confirmar a compra agora. Tenta outra vez daqui a pouco.'); }
  if (d.purchaseState !== 0) throw new HttpsError('failed-precondition', d.purchaseState === 2 ? 'A compra está pendente: o Ouro chega quando o pagamento for confirmado.' : 'A compra não está ativa.');
  const db = getFirestore(), cRef = db.doc('compras/' + crypto.createHash('sha256').update(token).digest('hex')), wRef = db.doc('wallets/' + uid);
  const gold = await db.runTransaction(async (tx) => {
    const c = await tx.get(cRef), w = await tx.get(wRef), atual = w.exists ? (w.data().gold || 0) : 0;
    if (c.exists) { if (c.data().uid !== uid) throw new HttpsError('already-exists', 'Esta compra já está ligada a outra conta.'); return atual; } // já creditada
    const novo = atual + PACOTES[produto];
    tx.set(cRef, { uid, produto, em: FieldValue.serverTimestamp(), orderId: d.orderId || null });
    tx.set(wRef, { gold: novo, updated: FieldValue.serverTimestamp() }, { merge: true });
    tx.set(wRef.collection('ledger').doc(), { delta: PACOTES[produto], motivo: 'compra-play', saldo: novo, produto, at: FieldValue.serverTimestamp() });
    return novo;
  });
  return { gold };
});

// Gastar Ouro num item do catálogo (o custo vem do servidor, nunca do cliente).
exports.gastarOuro = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req), id = req.data && req.data.item;
  if (!Object.prototype.hasOwnProperty.call(ITENS, id)) throw new HttpsError('not-found', 'Esse item não existe.');
  return { gold: await mexer(uid, -ITENS[id], 'compra-item', { item: id }) };
});

// Apagar conta: apaga também a carteira (pedido da Play Store).
exports.apagarCarteira = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = req.auth && req.auth.uid; if (!uid) throw new HttpsError('unauthenticated', 'Sem sessão.');
  await getFirestore().recursiveDelete(getFirestore().doc('wallets/' + uid));
  return { ok: true };
});
