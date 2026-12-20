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

const REGION = 'europe-west1', MUNDO = 'w1';
const { onMessagePublished } = require('firebase-functions/v2/pubsub');
const { badName } = require('./palavras');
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
  const hashUid = crypto.createHash('sha256').update('mister:' + uid).digest('hex').slice(0, 32);
  if (d.obfuscatedExternalAccountId && d.obfuscatedExternalAccountId !== hashUid) throw new HttpsError('permission-denied', 'Esta compra foi feita noutra conta.'); // a app envia o hash do uid no pedido (a ligar no cliente)
  if (d.purchaseType === 0 && !(await ehTestador(uid))) throw new HttpsError('permission-denied', 'Compra de teste não permitida.'); // 0 = teste de licença
  await limitarPedidos(uid);
  if (d.purchaseState !== 0) throw new HttpsError('failed-precondition', d.purchaseState === 2 ? 'A compra está pendente: o Ouro chega quando o pagamento for confirmado.' : 'A compra não está ativa.');
  const db = getFirestore(), cRef = db.doc('compras/' + crypto.createHash('sha256').update(token).digest('hex')), wRef = db.doc('wallets/' + uid);
  const gold = await db.runTransaction(async (tx) => {
    const c = await tx.get(cRef), w = await tx.get(wRef), atual = w.exists ? (w.data().gold || 0) : 0;
    if (c.exists) { if (c.data().uid !== uid) throw new HttpsError('already-exists', 'Esta compra já está ligada a outra conta.'); return atual; } // já creditada
    const novo = atual + PACOTES[produto];
    tx.set(cRef, { uid, uidHash: hashUid, produto, em: FieldValue.serverTimestamp(), orderId: d.orderId || null, pais: d.regionCode || null, preco: d.priceAmountMicros || null, moeda: d.priceCurrencyCode || null });
    if (d.regionCode) tx.set(wRef, { pais: d.regionCode }, { merge: true }); // país da última compra: decide os packs
    tx.set(wRef, { gold: novo, updated: FieldValue.serverTimestamp() }, { merge: true });
    tx.set(wRef.collection('ledger').doc('compra_' + cRef.id), { delta: PACOTES[produto], motivo: 'compra-play', saldo: novo, produto, at: FieldValue.serverTimestamp() });
    return novo;
  });
  return { gold };
});

// a conta tem clube no Mundo Livre? (lista branca: lá só se gasta em contratações e cosmética)
async function noMundoLivre(uid) {
  const t = await getFirestore().doc('mundo/' + MUNDO + '/treinadores/' + uid).get();
  return t.exists && t.data().club != null && t.data().club >= 0;
}

// Gastar Ouro num item do catálogo (o custo vem do servidor, nunca do cliente).
exports.gastarOuro = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req), id = req.data && req.data.item;
  if (!Object.prototype.hasOwnProperty.call(ITENS, id)) throw new HttpsError('not-found', 'Esse item não existe.');
  if (/^pk_/.test(id) && !(await packsPermitidos(uid))) throw new HttpsError('failed-precondition', 'Os packs aleatórios não estão disponíveis na tua região.');
  if (await noMundoLivre(uid)) throw new HttpsError('failed-precondition', 'No Mundo Livre o Ouro só compra contratações e o nome do clube.'); // sem packs, Mestre nem evolução em jogo partilhado
  return { gold: await mexer(uid, -ITENS[id], 'compra-item', { item: id }) };
});

// Apagar conta: apaga também a carteira (pedido da Play Store).
exports.apagarCarteira = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = req.auth && req.auth.uid; if (!uid) throw new HttpsError('unauthenticated', 'Sem sessão.');
  await getFirestore().recursiveDelete(getFirestore().doc('wallets/' + uid));
  return { ok: true };
});

// Reembolsos (Google Play RTDN, tópico Pub/Sub 'play-rtdn'): quando a Google anula uma compra, retira o mesmo Ouro, uma só vez (ledger 'estorno_<hash>').
// O saldo pode ficar negativo: enquanto for < 0 o Ouro não gasta (mexer recusa) e a conta não contrata nem compra itens.
exports.reembolsoOuro = onMessagePublished({ region: REGION, topic: 'play-rtdn' }, async (ev) => {
  let m; try { m = ev.data.message.json; } catch (e) { return; }
  const v = m && m.voidedPurchaseNotification; if (!v || !v.purchaseToken || m.packageName !== PACOTE_APP) return;
  const db = getFirestore(), cRef = db.doc('compras/' + crypto.createHash('sha256').update(String(v.purchaseToken)).digest('hex'));
  await db.runTransaction(async (tx) => {
    const c = await tx.get(cRef); if (!c.exists || c.data().estornada) return; // não é nossa ou já tratada
    const { uid, produto } = c.data(), g = PACOTES[produto] || 0, wRef = db.doc('wallets/' + uid), w = await tx.get(wRef), novo = (w.exists ? (w.data().gold || 0) : 0) - g;
    tx.set(wRef, { gold: novo, updated: FieldValue.serverTimestamp() }, { merge: true });
    tx.set(wRef.collection('ledger').doc('estorno_' + cRef.id), { delta: -g, motivo: 'reembolso-play', saldo: novo, produto, at: FieldValue.serverTimestamp() });
    tx.update(cRef, { estornada: true, estornadaEm: FieldValue.serverTimestamp() });
  });
});

// Mundo Livre: mudar o nome do clube (cosmética). Cobra 500 Ouro com id fixo e deixa o pedido no clube; o passo do mundo aplica-o (ou devolve o Ouro se não for possível).
const NOME_CLUBE = { PRECO: 150, ESPERA_MS: 7 * 24 * 3600 * 1000 };
exports.mundoNomeClube = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req), nome = String((req.data && req.data.nome) || '').replace(/\s+/g, ' ').trim();
  if (nome.length < 3 || nome.length > 28 || !/^[\p{L}\p{N}][\p{L}\p{N} .'&\-]*$/u.test(nome) || !/\p{L}/u.test(nome) || /https?:|www\./i.test(nome)) throw new HttpsError('invalid-argument', 'Nome inválido: 3 a 28 caracteres, só letras, números, espaços e . \' & -');
  if (badName(nome)) throw new HttpsError('invalid-argument', 'Esse nome não é permitido. Escolhe outro.');
  const db = getFirestore(), tRef = db.doc('mundo/' + MUNDO + '/treinadores/' + uid), wRef = db.doc('wallets/' + uid);
  return db.runTransaction(async (tx) => {
    const t = await tx.get(tRef); if (!t.exists || t.data().club == null || t.data().club < 0) throw new HttpsError('failed-precondition', 'Não tens clube no Mundo Livre.');
    const cRef = db.doc('mundo/' + MUNDO + '/clubes/' + t.data().club), c = await tx.get(cRef), cd = c.exists ? c.data() : {};
    if (cd.uid !== uid) throw new HttpsError('permission-denied', 'Esse clube não é teu.');
    if (cd.nomePedido) throw new HttpsError('failed-precondition', 'Já tens uma mudança de nome à espera do próximo jogo.');
    if (cd.nomeEm && cd.nomeEm.toMillis() > Date.now() - NOME_CLUBE.ESPERA_MS) throw new HttpsError('resource-exhausted', 'Só podes mudar o nome do clube de 7 em 7 dias.');
    const uRef = db.doc('mundo/' + MUNDO + '/nomes/' + nome.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')), u = await tx.get(uRef); // índice de unicidade
    if (u.exists && u.data().club !== t.data().club) throw new HttpsError('already-exists', 'Já existe um clube com esse nome.');
    const w = await tx.get(wRef), atual = w.exists ? (w.data().gold || 0) : 0, novo = atual - NOME_CLUBE.PRECO;
    if (novo < 0) throw new HttpsError('failed-precondition', 'Não tens Ouro Mister suficiente (precisas de ' + NOME_CLUBE.PRECO + ').');
    const id = 'nomeclube_' + uid.slice(0, 8) + '_' + Date.now();
    tx.set(wRef, { gold: novo, updated: FieldValue.serverTimestamp() }, { merge: true });
    tx.set(wRef.collection('ledger').doc(id), { delta: -NOME_CLUBE.PRECO, motivo: 'mundo-nome-clube', saldo: novo, at: FieldValue.serverTimestamp() });
    tx.set(uRef, { club: t.data().club, uid });
    tx.set(cRef, { nomePedido: nome, nomeRef: id, nomeEm: FieldValue.serverTimestamp() }, { merge: true });
    return { gold: novo, ref: id };
  });
});
// usado pelo passo do mundo quando o nome não pôde ser aplicado: devolve o Ouro uma só vez (ledger 'dev_<ref>')
exports.devolverNomeClube = async function (uid, ref) {
  const db = getFirestore(), wRef = db.doc('wallets/' + uid), dRef = wRef.collection('ledger').doc('dev_' + ref);
  await db.runTransaction(async (tx) => {
    if ((await tx.get(dRef)).exists) return;
    const w = await tx.get(wRef), novo = (w.exists ? (w.data().gold || 0) : 0) + NOME_CLUBE.PRECO;
    tx.set(wRef, { gold: novo, updated: FieldValue.serverTimestamp() }, { merge: true });
    tx.set(dRef, { delta: NOME_CLUBE.PRECO, motivo: 'mundo-nome-clube-devolvido', saldo: novo, at: FieldValue.serverTimestamp() });
  });
};

// Verificação diária das compras anuladas (Voided Purchases API): apanha reembolsos cujo RTDN falhou. Estorno com id fixo, por isso nunca retira duas vezes.
// Duas anulações na mesma conta ficam marcadas para revisão humana (wallets/{uid}.revisao).
async function estornar(db, cRef) {
  await db.runTransaction(async (tx) => {
    const c = await tx.get(cRef); if (!c.exists || c.data().estornada) return;
    const { uid, produto } = c.data(), g = PACOTES[produto] || 0, wRef = db.doc('wallets/' + uid), w = await tx.get(wRef), wd = w.exists ? w.data() : {}, novo = (wd.gold || 0) - g, n = (wd.anulacoes || 0) + 1;
    tx.set(wRef, { gold: novo, anulacoes: n, revisao: n >= 2, updated: FieldValue.serverTimestamp() }, { merge: true });
    tx.set(wRef.collection('ledger').doc('estorno_' + cRef.id), { delta: -g, motivo: 'reembolso-play', saldo: novo, produto, at: FieldValue.serverTimestamp() });
    tx.update(cRef, { estornada: true, estornadaEm: FieldValue.serverTimestamp() });
  });
}
exports.anulacoesDiarias = require('firebase-functions/v2/scheduler').onSchedule({ region: REGION, schedule: 'every day 04:30', timeZone: 'Europe/Lisbon' }, async () => {
  const cli = await new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/androidpublisher'] }).getClient(), db = getFirestore();
  const r = await cli.request({ url: 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + PACOTE_APP + '/purchases/voidedpurchases?maxResults=100&startTime=' + (Date.now() - 30 * 24 * 3600 * 1000) });
  for (const v of ((r.data && r.data.voidedPurchases) || [])) {
    if (!v.purchaseToken) continue;
    await estornar(db, db.doc('compras/' + crypto.createHash('sha256').update(String(v.purchaseToken)).digest('hex')));
  }
});
