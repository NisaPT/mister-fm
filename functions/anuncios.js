// Mister – anúncios recompensados (v162) e compra única «sem anúncios» (Play Billing).
// Anúncios: o servidor é quem conta (por dia de Lisboa) e credita. Fluxo: 1) anuncioPedir cria um pedido (nonce) e devolve o userId/nonce que o jogo passa ao AdMob
// (SSV); 2) o jogador vê o vídeo; 3) o AdMob chama admobSSV (GET, assinado) → verificamos a assinatura ECDSA com as chaves públicas da Google e o transaction_id só serve uma vez;
// 4) o jogo chama anuncioReclamar(nonce): só se o SSV chegou (ou há compra «sem anúncios» confirmada) é que se conta e credita (Ouro, 1 por dia, no teto global de Ouro grátis).
// O dinheiro do jogo vive no save: a solo/salas o jogo aplica-o depois do OK do servidor; no Mundo Livre o servidor deixa mundo/w1/videos/{uid} e o passo diário credita.
// Configuração (consola Firebase / AdMob): ver app/README.md → «Vídeos recompensados». ANUNCIOS_TESTE=1 (functions/.env) aceita pedidos sem SSV: SÓ para testar com anúncios de teste.
//
// Compra única «sem anúncios» (Play Billing). O jogo compra na app e envia o purchaseToken para aqui; o servidor confirma-o na
// Google Play Developer API e só então marca a conta (wallets/{uid}.semAnuncios = true). As regras do Firestore só deixam o dono LER.
// Precisa de: produto «sem_anuncios» ativo na Play Console e a conta de serviço do projeto com acesso à API (Play Console → Acesso à API).
const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { GoogleAuth } = require('google-auth-library');
const crypto = require('crypto');
const G = require('./ouro-gratis');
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

// ---------- v162: vídeos recompensados ----------
const LIM = { din: { solo: 3, sala: 3, mundo: 2 }, buf: { solo: 3 } }; // vídeos por dia (Lisboa); bónus de ataque/defesa só a solo
const OURO_DIA = 1, TESTE = process.env.ANUNCIOS_TESTE === '1', AD_UNIT = process.env.ADMOB_AD_UNIT || ''; // AD_UNIT = parte numérica do ID do bloco (opcional, reforça a verificação)
const MUNDO = 'w1', ESPERA_SSV_MS = 30 * 60 * 1000;

function uidAnuncio(req) { const a = req.auth; if (!a) throw new HttpsError('unauthenticated', 'Entra na tua conta.'); return a.uid; }
const anonimo = (req) => !!(req.auth && req.auth.token && req.auth.token.firebase && req.auth.token.firebase.sign_in_provider === 'anonymous');
function diaDe(d, hoje) { return d && d.dia === hoje ? d : { dia: hoje, din: 0, buf: 0, ouro: 0 }; }
function restam(d, modo) { return { din: Math.max(0, (LIM.din[modo] || LIM.din.solo) - d.din), buf: LIM.buf[modo] ? Math.max(0, LIM.buf[modo] - d.buf) : 0, ouro: Math.max(0, OURO_DIA - d.ouro) }; }
const ehModo = (m) => m === 'solo' || m === 'sala' || m === 'mundo';

// Quantos vídeos faltam hoje (para o ecrã Recompensas)
exports.anuncioEstado = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidAnuncio(req), modo = String((req.data && req.data.modo) || 'solo'); if (!ehModo(modo)) throw new HttpsError('invalid-argument', 'Modo inválido.');
  const d = diaDe((await getFirestore().doc('anuncios/' + uid).get()).data(), G.hojeLisboa());
  return { restam: restam(d, modo), ouroOk: !anonimo(req) && modo !== 'sala' };
});

// 1) Pedido: cria o nonce que liga o vídeo ao pedido. Ainda não conta nada.
exports.anuncioPedir = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidAnuncio(req), tipo = String((req.data && req.data.tipo) || ''), modo = String((req.data && req.data.modo) || '');
  if ((tipo !== 'din' && tipo !== 'buf') || !ehModo(modo)) throw new HttpsError('invalid-argument', 'Pedido inválido.');
  if (tipo === 'buf' && !LIM.buf[modo]) throw new HttpsError('failed-precondition', 'Os bónus de ataque e defesa só existem no jogo a solo.');
  const db = getFirestore(), d = diaDe((await db.doc('anuncios/' + uid).get()).data(), G.hojeLisboa());
  if (!restam(d, modo)[tipo]) throw new HttpsError('resource-exhausted', 'Já usaste todos os vídeos de hoje. Volta amanhã.');
  const nonce = crypto.randomBytes(16).toString('hex');
  await db.doc('anuncios_pend/' + nonce).set({ uid, tipo, modo, em: FieldValue.serverTimestamp(), ssv: null, feito: false });
  return { nonce, userId: uid, restam: restam(d, modo) };
});

// 2) Chamada do AdMob (SSV). Assinatura ECDSA/SHA-256 sobre a query string (sem signature e key_id); chaves em gstatic. transaction_id só uma vez.
let _chaves = null, _chavesEm = 0;
async function chavesGoogle(forcar) {
  if (!forcar && _chaves && Date.now() - _chavesEm < 24 * 3600e3) return _chaves;
  const r = await fetch('https://www.gstatic.com/admob/reward/verifier-keys.json'); if (!r.ok) throw new Error('chaves ' + r.status);
  const j = await r.json(), m = {}; (j.keys || []).forEach((k) => { m[String(k.keyId)] = k.pem; }); _chaves = m; _chavesEm = Date.now(); return m;
}
function b64url(s) { return Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64'); }
async function assinaturaValida(rawQuery) {
  const i = rawQuery.indexOf('&signature='); if (i < 0) return false;
  const conteudo = rawQuery.slice(0, i), resto = new URLSearchParams(rawQuery.slice(i + 1)), sig = resto.get('signature'), keyId = resto.get('key_id');
  if (!sig || !keyId) return false;
  let ks = await chavesGoogle(false); if (!ks[keyId]) ks = await chavesGoogle(true);
  if (!ks[keyId]) return false;
  try { return crypto.verify('sha256', Buffer.from(conteudo), ks[keyId], b64url(sig)); } catch (e) { return false; }
}
exports.admobSSV = onRequest({ region: REGION }, async (req, res) => {
  if (req.method !== 'GET') { res.status(405).send('GET'); return; }
  const raw = (req.originalUrl || req.url || '').split('?')[1] || '';
  let ok = false; try { ok = await assinaturaValida(raw); } catch (e) { console.error('SSV chaves', e && e.message); res.status(503).send('retry'); return; }
  if (!ok) { res.status(400).send('assinatura inválida'); return; }
  const q = new URLSearchParams(raw), tid = q.get('transaction_id') || '', uid = q.get('user_id') || '', nonce = q.get('custom_data') || '', ts = Number(q.get('timestamp') || 0), unit = q.get('ad_unit') || '';
  if (!/^[A-Za-z0-9_-]{6,128}$/.test(tid) || !/^[a-f0-9]{32}$/.test(nonce) || !uid) { res.status(200).send('ignorado'); return; }
  if (AD_UNIT && unit !== AD_UNIT) { console.warn('SSV: ad_unit inesperado', unit); res.status(200).send('ignorado'); return; }
  if (!(ts > 0) || Math.abs(Date.now() - ts) > 24 * 3600e3) { res.status(200).send('ignorado'); return; }
  const db = getFirestore(), tRef = db.doc('anuncios_ssv/' + tid), pRef = db.doc('anuncios_pend/' + nonce);
  await db.runTransaction(async (tx) => {
    const [t, p] = await Promise.all([tx.get(tRef), tx.get(pRef)]);
    if (t.exists) return; // o mesmo transaction_id só vale uma vez (repetições do AdMob)
    tx.set(tRef, { uid, nonce, em: FieldValue.serverTimestamp() });
    if (p.exists && p.data().uid === uid && !p.data().ssv && !p.data().feito) tx.update(pRef, { ssv: tid, ssvEm: FieldValue.serverTimestamp() });
  });
  res.status(200).send('ok');
});

// 3) O jogo pede a recompensa. Devolve { pendente: true } enquanto o SSV não chegou (o jogo repete); o que conta e credita é decidido aqui.
exports.anuncioReclamar = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidAnuncio(req), anon = anonimo(req), nonce = String((req.data && req.data.nonce) || '');
  if (!/^[a-f0-9]{32}$/.test(nonce)) throw new HttpsError('invalid-argument', 'Pedido inválido.');
  const db = getFirestore(), pRef = db.doc('anuncios_pend/' + nonce), aRef = db.doc('anuncios/' + uid), wRef = db.doc('wallets/' + uid), hoje = G.hojeLisboa();
  const out = await db.runTransaction(async (tx) => {
    const [p, a, w] = await Promise.all([tx.get(pRef), tx.get(aRef), tx.get(wRef)]);
    if (!p.exists || p.data().uid !== uid) throw new HttpsError('not-found', 'Pedido desconhecido.');
    const P = p.data(), W = w.exists ? w.data() : {}, sem = !!W.semAnuncios;
    if (P.feito) return { feito: true, tipo: P.tipo }; // repetido: não conta outra vez
    if (!(P.ssv || sem || TESTE)) {
      const em = P.em && P.em.toMillis ? P.em.toMillis() : Date.now();
      if (Date.now() - em > ESPERA_SSV_MS) throw new HttpsError('failed-precondition', 'O anúncio não foi confirmado.');
      return { pendente: true };
    }
    const d = diaDe(a.exists ? a.data() : null, hoje), r = restam(d, P.modo);
    if (!r[P.tipo]) throw new HttpsError('resource-exhausted', 'Já usaste todos os vídeos de hoje. Volta amanhã.');
    if (P.modo === 'mundo') { // o Mundo Livre só aceita quem tem clube
      const t = await tx.get(db.doc('mundo/' + MUNDO + '/treinadores/' + uid));
      if (!t.exists || !(t.data().club >= 0)) throw new HttpsError('failed-precondition', 'Não treinas nenhum clube no Mundo Livre.');
    }
    d[P.tipo]++;
    let ouro = 0, gold = null;
    if (r.ouro && !anon && P.modo !== 'sala') { // 1 Ouro por dia (1.º vídeo do dia), dentro do teto global de Ouro grátis
      const g = G.gratisAplicar(W, hoje, OURO_DIA);
      if (g.pode > 0) { ouro = g.pode; d.ouro = OURO_DIA; gold = (W.gold || 0) + ouro; tx.set(wRef, { gold, gratis: g.gratis, updated: FieldValue.serverTimestamp() }, { merge: true }); tx.set(wRef.collection('ledger').doc(), { delta: ouro, motivo: 'video', saldo: gold, at: FieldValue.serverTimestamp() }); }
    }
    tx.set(aRef, d);
    tx.update(pRef, { feito: true, feitoEm: FieldValue.serverTimestamp() });
    if (P.modo === 'mundo' && P.tipo === 'din') tx.set(db.doc('mundo/' + MUNDO + '/videos/' + uid), { n: FieldValue.increment(1), em: FieldValue.serverTimestamp() }, { merge: true });
    return { ok: true, tipo: P.tipo, modo: P.modo, ouro, gold, restam: restam(d, P.modo) };
  });
  return out;
});

// limpeza: pedidos e registos SSV com mais de 3 dias
const { onSchedule } = require('firebase-functions/v2/scheduler');
exports.anunciosLimpar = onSchedule({ region: REGION, schedule: 'every day 04:30', timeZone: 'Europe/Lisbon' }, async () => {
  const db = getFirestore(), lim = new Date(Date.now() - 3 * 24 * 3600e3);
  for (const col of ['anuncios_pend', 'anuncios_ssv']) {
    const q = await db.collection(col).where('em', '<', lim).limit(400).get(); const b = db.batch(); q.forEach((d) => b.delete(d.ref)); if (!q.empty) await b.commit();
  }
});
