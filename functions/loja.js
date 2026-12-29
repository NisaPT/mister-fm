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
const ITENS = { mestre: 3000, nome_clube: 150, evo_100: 60, evo_300: 150, evo_1000: 450, pk_0: 40, pk_1: 150, pk_2: 500, pk_3: 1800 };

function uidDe(req) {
  const a = req.auth;
  if (!a) throw new HttpsError('unauthenticated', 'Entra na tua conta para usar a loja.');
  if (a.token && a.token.firebase && a.token.firebase.sign_in_provider === 'anonymous') throw new HttpsError('permission-denied', 'Entra com a conta Google para usar a loja.');
  return a.uid;
}

// altera o saldo de forma atómica; delta negativo só se houver saldo
async function mexer(uid, delta, motivo, extra, lid) {
  const db = getFirestore(), ref = db.doc('wallets/' + uid);
  return db.runTransaction(async (tx) => {
    const d = await tx.get(ref), atual = d.exists ? (d.data().gold || 0) : 0, novo = atual + delta;
    if (novo < 0) throw new HttpsError('failed-precondition', 'Não tens Ouro Mister suficiente.');
    tx.set(ref, { gold: novo, updated: FieldValue.serverTimestamp() }, { merge: true });
    tx.set(lid ? ref.collection('ledger').doc(lid) : ref.collection('ledger').doc(), Object.assign({ delta, motivo, saldo: novo, at: FieldValue.serverTimestamp() }, extra || {}));
    return novo;
  });
}

// Compra real (Play Billing). O jogo compra no Google Play e envia o purchaseToken; aqui confirma-se na Google Play Developer API
// (purchaseState 0 = paga), credita-se o Ouro UMA só vez por token (compras/{sha256(token)}) e o jogo consome a compra a seguir.
// Pedir outra vez com o mesmo token não credita de novo (serve para recuperar compras que ficaram a meio).
const OBFUSC_DESDE = Date.parse('2026-12-20T00:00:00Z'); // fixar na data do 1.º deploy com o id de conta obrigatório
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
  const antiga = !d.obfuscatedExternalAccountId && Number(d.purchaseTimeMillis) < OBFUSC_DESDE; // sem id só em compras anteriores ao deploy
  if (!antiga && d.obfuscatedExternalAccountId !== hashUid) throw new HttpsError('permission-denied', 'Esta compra foi feita noutra conta.'); // a app envia o hash do uid no pedido (appAccountToken do plugin = obfuscatedAccountId no Android); sem ele a compra é recusada
  if (d.purchaseType === 0 && !(await ehTestador(uid))) throw new HttpsError('permission-denied', 'Compra de teste não permitida.'); // 0 = teste de licença
  await limitarPedidos(uid);
  if (d.purchaseState !== 0) throw new HttpsError('failed-precondition', d.purchaseState === 2 ? 'A compra está pendente: o Ouro chega quando o pagamento for confirmado.' : 'A compra não está ativa.');
  const db = getFirestore(), cRef = db.doc('compras/' + crypto.createHash('sha256').update(token).digest('hex')), wRef = db.doc('wallets/' + uid);
  let gastoEur = 0;
  const gold = await db.runTransaction(async (tx) => {
    const c = await tx.get(cRef), w = await tx.get(wRef), atual = w.exists ? (w.data().gold || 0) : 0;
    if (c.exists) { if (c.data().uid !== uid) throw new HttpsError('already-exists', 'Esta compra já está ligada a outra conta.'); return atual; } // já creditada
    const novo = atual + PACOTES[produto];
    tx.set(cRef, { uid, uidHash: hashUid, produto, em: FieldValue.serverTimestamp(), orderId: d.orderId || null, pais: d.regionCode || null, preco: d.priceAmountMicros || null, moeda: d.priceCurrencyCode || null });
    const mes = new Date().toISOString().slice(0, 7), eur = d.priceCurrencyCode === 'EUR' ? (Number(d.priceAmountMicros) || 0) / 1e6 : 0, gm = (w.exists && w.data().gastoMes && w.data().gastoMes.m === mes ? w.data().gastoMes.eur : 0) + eur;
    gastoEur = gm;
    tx.set(wRef, { gold: novo, gastoMes: { m: mes, eur: gm }, updated: FieldValue.serverTimestamp() }, { merge: true });
    tx.set(wRef.collection('ledger').doc('compra_' + cRef.id), { delta: PACOTES[produto], motivo: 'compra-play', saldo: novo, produto, at: FieldValue.serverTimestamp() });
    return novo;
  });
  if (d.acknowledgementState === 0) { try { await ackPlay(produto, token); } catch (e) { console.error('ack', e && e.message); } } // reconhecer só depois de creditar
  return { gold, gastoMes: Math.round(gastoEur * 100) / 100 };
});

// reconhecer (acknowledge) a compra no Google Play, só depois de creditar
async function ackPlay(produto, token) {
  const cli = await new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/androidpublisher'] }).getClient();
  await cli.request({ method: 'POST', url: 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/' + PACOTE_APP + '/purchases/products/' + produto + '/tokens/' + encodeURIComponent(token) + ':acknowledge', data: {} });
}
// testadores de licença: config/testadores { uids: [] }
async function ehTestador(uid) { const t = await getFirestore().doc('config/testadores').get(); return t.exists && (t.data().uids || []).indexOf(uid) >= 0; }
// máx. 20 pedidos de confirmação por hora por conta
async function limitarPedidos(uid) {
  const ref = getFirestore().doc('wallets/' + uid + '/limites/confirmar'), h = String(Math.floor(Date.now() / 3600000));
  await getFirestore().runTransaction(async (tx) => { const d = await tx.get(ref), x = d.exists && d.data().h === h ? d.data().n : 0; if (x >= 20) throw new HttpsError('resource-exhausted', 'Demasiados pedidos. Tenta daqui a uma hora.'); tx.set(ref, { h, n: x + 1 }); });
}
// packs aleatórios (pk_*): só em países PERMITIDOS e conhecidos (país da compra no Google Play). Bélgica, Países Baixos e Brasil ficam fora até haver parecer jurídico.
const PACKS_ATIVOS = false; // packs aleatórios fora da v1 (decisão do Nelson, 20/12). Para reativar: true aqui, FEATURES.packs na app e parecer jurídico.
const PAISES_PACKS = ['PT', 'ES', 'FR', 'DE', 'IT', 'IE', 'LU', 'AT', 'GB', 'US', 'CA'];
async function packsPermitidos(uid) { // país vem do registo da compra (compras/{hash}.pais, registo fiscal); a carteira já não o guarda
  if (!PACKS_ATIVOS) return false;
  try { const q = await getFirestore().collection('compras').where('uid', '==', uid).limit(10).get(); return q.docs.some((x) => PAISES_PACKS.indexOf(x.data().pais) >= 0) && !q.docs.some((x) => PAISES_PACKS.indexOf(x.data().pais) < 0); } catch (e) { return false; }
}
exports.packsDisponiveis = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => ({ ok: await packsPermitidos(uidDe(req)) }));

// a conta tem clube no Mundo Livre? (lista branca: lá só se gasta em contratações e cosmética)
async function noMundoLivre(uid) {
  const t = await getFirestore().doc('mundo/' + MUNDO + '/treinadores/' + uid).get();
  return t.exists && t.data().club != null && t.data().club >= 0;
}

// Gastar Ouro num item do catálogo (o custo vem do servidor, nunca do cliente).
exports.gastarOuro = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  require('./loja-flag').exigirLoja(); // v205: sem loja o servidor recusa
  const uid = uidDe(req), id = req.data && req.data.item;
  if (!Object.prototype.hasOwnProperty.call(ITENS, id)) throw new HttpsError('not-found', 'Esse item não existe.');
  if (/^pk_/.test(id) && !(await packsPermitidos(uid))) throw new HttpsError('failed-precondition', 'Os packs aleatórios não estão disponíveis.');
  if (await noMundoLivre(uid)) throw new HttpsError('failed-precondition', 'No Modo Online o Ouro só compra contratações e o nome do clube.'); // sem packs, Mestre nem evolução em jogo partilhado
  // registo pendente/entregue: o Ouro sai e a linha fica 'pendente' até a app confirmar a entrega (confirmarEntrega); pendentes antigos são os casos para o apoio resolver
  const ref = crypto.randomBytes(10).toString('hex');
  return { gold: await mexer(uid, -ITENS[id], 'compra-item', { item: id, entrega: 'pendente' }, ref), ref };
});
exports.confirmarEntrega = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req), ref = String((req.data && req.data.ref) || ''); if (!/^[A-Za-z0-9]{10,40}$/.test(ref)) throw new HttpsError('invalid-argument', 'Referência inválida.');
  const lRef = getFirestore().doc('wallets/' + uid + '/ledger/' + ref);
  return getFirestore().runTransaction(async (tx) => { const l = await tx.get(lRef); if (!l.exists || l.data().motivo !== 'compra-item') throw new HttpsError('not-found', 'Compra não encontrada.'); if (l.data().entrega !== 'entregue') tx.update(lRef, { entrega: 'entregue', entregueEm: FieldValue.serverTimestamp() }); return { ok: true }; });
});


// v162: Ouro por contratação (só jogo online com conta; a solo e sem conta é grátis, e no Mundo Livre está desligado no cliente).
// Preço por classe do jogador (Comum, Raro, Épico, Lendário). Por época (25 dias reais = 50 semanas de jogo): 8 fichas grátis para Comuns e Raros,
// no máximo 4 contratações pagas de Épicos ou Lendários, e 1 contratação de emergência (Comum, plantel abaixo do mínimo) grátis.
// O débito é atómico (transação) e fica no ledger; se a assinatura falhar o cliente pede a devolução (idempotente, máx. 1 por época).
// O save vive no aparelho, por isso a classe e a emergência vêm do cliente: o servidor limita o que pode (preço por classe, fichas, teto, emergência, devoluções).
const CONTRATAR = { ATIVA: true, PRECO: [5, 40, 80, 200], OCULTA: 15, OCULTA_ATIVA: false, // OCULTA_ATIVA: cobrança da raridade por descobrir desligada até a jurista rever
   FICHAS: 8, CARAS_MAX: 4, EMERG_MAX: 1, DEVOL_MAX: 1, EPOCA_MS: 25 * 24 * 3600 * 1000, DEVOL_MS: 15 * 60 * 1000 };
function pedidoContratar(req) {
  if (!CONTRATAR.ATIVA) throw new HttpsError('failed-precondition', 'A cobrança por contratação está desligada.');
  const uid = uidDe(req), cls = req.data && req.data.cls, emerg = !!(req.data && req.data.emerg);
  if (req.data && req.data.oculta === true) { if (!CONTRATAR.OCULTA_ATIVA) throw new HttpsError('failed-precondition', 'Esta cobrança está desligada.'); return { uid, cls: null, emerg: false, oculta: true }; } // raridade por descobrir: 15 Ouro fixos
  if (typeof cls !== 'number' || !Number.isInteger(cls) || cls < 0 || cls > 3) throw new HttpsError('invalid-argument', 'Classe inválida.');
  return { uid, cls, emerg };
}
// decide o que custa esta contratação com o contador da época (sem escrever nada)
function decidirContratacao(cls, emerg, per, oculta, carasMax) {
  carasMax = carasMax || CONTRATAR.CARAS_MAX;
  if (oculta) return { cobrar: CONTRATAR.OCULTA, tipo: 'oculta', preco: CONTRATAR.OCULTA }; // sem ficha, sem teto, sem emergência
  const preco = CONTRATAR.PRECO[cls];
  if (emerg && cls === 0 && (per.emerg || 0) < CONTRATAR.EMERG_MAX) return { cobrar: 0, tipo: 'emergencia', preco };
  if (cls <= 1 && (per.gratis || 0) < CONTRATAR.FICHAS) return { cobrar: 0, tipo: 'ficha', preco };
  if (cls >= 2 && (per.caras || 0) >= carasMax) return { erro: 'Já fizeste ' + carasMax + ' contratações de Épicos ou Lendários nesta época. Volta na próxima.' };
  return { cobrar: preco, tipo: 'ouro', preco };
}
function epocaAtual() { return String(Math.floor(Date.now() / CONTRATAR.EPOCA_MS)); }
// preço e estado das fichas, sem cobrar (para o aviso antes de gastar)
exports.precoContratacao = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const { uid, cls, emerg, oculta } = pedidoContratar(req), db = getFirestore();
  const [w, p] = await Promise.all([db.doc('wallets/' + uid).get(), db.doc('wallets/' + uid + '/epocas/' + epocaAtual()).get()]);
  const per = p.exists ? p.data() : {}, d = decidirContratacao(cls, emerg, per, oculta), gold = w.exists ? (w.data().gold || 0) : 0;
  return { gold, preco: d.preco || null, cobrar: d.erro ? null : d.cobrar, tipo: d.tipo || null, erro: d.erro || null, fichas: Math.max(0, CONTRATAR.FICHAS - (per.gratis || 0)), caras: Math.max(0, CONTRATAR.CARAS_MAX - (per.caras || 0)), emergencia: (per.emerg || 0) < CONTRATAR.EMERG_MAX };
});
exports.cobrarContratacao = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const { uid, cls, emerg, oculta } = pedidoContratar(req), db = getFirestore(), wRef = db.doc('wallets/' + uid), pRef = db.doc('wallets/' + uid + '/epocas/' + epocaAtual()), lRef = wRef.collection('ledger').doc();
  return db.runTransaction(async (tx) => {
    const w = await tx.get(wRef), p = await tx.get(pRef), per = p.exists ? p.data() : {}, atual = w.exists ? (w.data().gold || 0) : 0, d = decidirContratacao(cls, emerg, per, oculta);
    if (d.erro) throw new HttpsError('resource-exhausted', d.erro);
    if (atual < d.cobrar) throw new HttpsError('failed-precondition', 'Não tens Ouro Mister suficiente (precisas de ' + d.cobrar + ').');
    const novo = atual - d.cobrar, inc = { gratis: per.gratis || 0, caras: per.caras || 0, emerg: per.emerg || 0, devol: per.devol || 0 };
    if (d.tipo === 'ficha') inc.gratis++; else if (d.tipo === 'emergencia') inc.emerg++; else if (d.tipo === 'ouro' && cls >= 2) inc.caras++;
    tx.set(pRef, Object.assign(inc, { updated: FieldValue.serverTimestamp() }), { merge: true });
    if (d.cobrar) tx.set(wRef, { gold: novo, updated: FieldValue.serverTimestamp() }, { merge: true });
    tx.set(lRef, { delta: -d.cobrar, motivo: 'contratacao', tipo: d.tipo, cls, epoca: epocaAtual(), saldo: novo, revertida: false, at: FieldValue.serverTimestamp() });
    return { ref: lRef.id, gold: novo, cobrado: d.cobrar, tipo: d.tipo };
  });
});
// A assinatura falhou: devolve o Ouro e a ficha. Só uma vez por contratação, só nos primeiros 15 minutos e no máximo 1 por época.
exports.devolverContratacao = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req), ref = String((req.data && req.data.ref) || '');
  if (!/^[A-Za-z0-9]{10,40}$/.test(ref)) throw new HttpsError('invalid-argument', 'Referência inválida.');
  const db = getFirestore(), wRef = db.doc('wallets/' + uid), lRef = wRef.collection('ledger').doc(ref);
  return db.runTransaction(async (tx) => {
    const l = await tx.get(lRef), w = await tx.get(wRef); if (!l.exists || l.data().motivo !== 'contratacao') throw new HttpsError('not-found', 'Contratação não encontrada.');
    const x = l.data(), atual = w.exists ? (w.data().gold || 0) : 0; if (x.revertida) return { gold: atual, devolvido: 0 };
    const pRef = db.doc('wallets/' + uid + '/epocas/' + x.epoca), p = await tx.get(pRef), per = p.exists ? p.data() : {};
    const t = x.at && x.at.toMillis ? x.at.toMillis() : 0; if (!t || Date.now() - t > CONTRATAR.DEVOL_MS) throw new HttpsError('failed-precondition', 'Já passou o tempo para devolver esta contratação.');
    if ((per.devol || 0) >= CONTRATAR.DEVOL_MAX) throw new HttpsError('resource-exhausted', 'Muitas devoluções nesta época. Fala com o apoio se foi um erro.');
    const dev = -x.delta, novo = atual + dev, up = { devol: (per.devol || 0) + 1, updated: FieldValue.serverTimestamp() };
    if (x.tipo === 'ficha') up.gratis = Math.max(0, (per.gratis || 0) - 1); else if (x.tipo === 'emergencia') up.emerg = Math.max(0, (per.emerg || 0) - 1); else if (x.tipo === 'ouro' && x.cls >= 2) up.caras = Math.max(0, (per.caras || 0) - 1);
    tx.set(pRef, up, { merge: true });
    if (dev) tx.set(wRef, { gold: novo, updated: FieldValue.serverTimestamp() }, { merge: true });
    tx.update(lRef, { revertida: true, revertidaEm: FieldValue.serverTimestamp() });
    tx.set(wRef.collection('ledger').doc(), { delta: dev, motivo: 'contratacao-devolvida', ref, saldo: novo, at: FieldValue.serverTimestamp() });
    return { gold: novo, devolvido: dev };
  });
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
    const { uid, produto } = c.data(); if (!uid) { tx.update(cRef, { estornada: true, estornadaEm: FieldValue.serverTimestamp() }); return; } // compra anonimizada (conta apagada): só marca
    const g = PACOTES[produto] || 0, wRef = db.doc('wallets/' + uid), w = await tx.get(wRef), novo = (w.exists ? (w.data().gold || 0) : 0) - g;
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
    const t = await tx.get(tRef); if (!t.exists || t.data().club == null || t.data().club < 0) throw new HttpsError('failed-precondition', 'Não tens clube no Modo Online.');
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
    const { uid, produto } = c.data(); if (!uid) { tx.update(cRef, { estornada: true, estornadaEm: FieldValue.serverTimestamp() }); return; } // compra anonimizada (conta apagada): só marca
    const g = PACOTES[produto] || 0, wRef = db.doc('wallets/' + uid), w = await tx.get(wRef), wd = w.exists ? w.data() : {}, novo = (wd.gold || 0) - g, n = (wd.anulacoes || 0) + 1;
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

// Mundo Livre (v162): a cobrança de cada contratação é feita pelo servidor ao aplicar as ações do dia, com a classe REAL do jogador (nunca a que o aparelho diz).
// Ledger com id fixo por (conta, jornada, nº da ação): se o passo repetir, não cobra duas vezes. Época = época do mundo; teto de 3 contratações pagas de Épico/Lendário.
exports.cobrarNoMundo = async function (uid, pr, lid, epoca) {
  if (!CONTRATAR.ATIVA) return { ok: true, ref: null, cobrado: 0 };
  const db = getFirestore(), wRef = db.doc('wallets/' + uid), pRef = wRef.collection('epocas').doc('m' + epoca), lRef = wRef.collection('ledger').doc(lid), cls = pr.hid ? null : pr.cls, emerg = !!pr.emerg;
  if (pr.hid) return { ok: false, erro: 'Cobrança por descobrir desligada.' };
  try {
    return await db.runTransaction(async (tx) => {
      const l = await tx.get(lRef); if (l.exists) return { ok: true, ref: lid, cobrado: -l.data().delta, repetido: true };
      const w = await tx.get(wRef), p = await tx.get(pRef), per = p.exists ? p.data() : {}, atual = w.exists ? (w.data().gold || 0) : 0, d = decidirContratacao(cls, emerg, per, false, 3);
      if (d.erro) return { ok: false, erro: d.erro };
      if (atual < d.cobrar) return { ok: false, erro: 'Sem Ouro suficiente (precisavas de ' + d.cobrar + ').' };
      const novo = atual - d.cobrar, inc = { gratis: per.gratis || 0, caras: per.caras || 0, emerg: per.emerg || 0, devol: per.devol || 0 };
      if (d.tipo === 'ficha') inc.gratis++; else if (d.tipo === 'emergencia') inc.emerg++; else if (d.tipo === 'ouro' && cls >= 2) inc.caras++;
      tx.set(pRef, Object.assign(inc, { updated: FieldValue.serverTimestamp() }), { merge: true });
      if (d.cobrar) tx.set(wRef, { gold: novo, updated: FieldValue.serverTimestamp() }, { merge: true });
      tx.set(lRef, { delta: -d.cobrar, motivo: 'contratacao-mundo', tipo: d.tipo, cls, epoca: 'm' + epoca, saldo: novo, at: FieldValue.serverTimestamp() });
      return { ok: true, ref: lid, cobrado: d.cobrar, tipo: d.tipo };
    });
  } catch (e) { console.error('cobrarNoMundo', e && e.message); return { ok: false, erro: 'Não consegui cobrar agora.' }; }
};
exports.devolverNoMundo = async function (uid, lid, valor) {
  const db = getFirestore(), wRef = db.doc('wallets/' + uid), dRef = wRef.collection('ledger').doc('dev_' + lid);
  await db.runTransaction(async (tx) => {
    if ((await tx.get(dRef)).exists) return;
    const w = await tx.get(wRef), novo = (w.exists ? (w.data().gold || 0) : 0) + valor;
    tx.set(wRef, { gold: novo, updated: FieldValue.serverTimestamp() }, { merge: true });
    tx.set(dRef, { delta: valor, motivo: 'contratacao-mundo-devolvida', saldo: novo, at: FieldValue.serverTimestamp() });
  });
};
