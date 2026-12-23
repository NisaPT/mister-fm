// Mister – anúncios recompensados (v162) e compra única «sem anúncios» (Play Billing).
// Anúncios: o servidor é quem conta (por dia de Lisboa) e credita. Fluxo: 1) anuncioPedir cria um pedido (nonce) e devolve o userId/nonce que o jogo passa ao AdMob
// (SSV); 2) o jogador vê o vídeo; 3) o AdMob chama admobSSV (GET, assinado) → verificamos a assinatura ECDSA com as chaves públicas da Google e o transaction_id só serve uma vez;
// 4) o jogo chama anuncioReclamar(nonce): só se o SSV chegou (ou há compra «sem anúncios» confirmada) é que se conta e credita (Ouro, 1 por dia, no teto global de Ouro grátis).
// O dinheiro do jogo vive no save: a solo/salas o jogo aplica-o depois do OK do servidor; no Mundo Livre o servidor deixa mundo/w1/videos/{uid} e o passo diário credita.
// Configuração (consola Firebase / AdMob): ver app/README.md → «Vídeos recompensados». ADMOB_AD_UNIT (functions/.env) é OBRIGATÓRIO: sem ele admobSSV recusa tudo. ANUNCIOS_TESTE_UIDS (uids separados por vírgulas) deixa só esses uids receber sem SSV: SÓ para testes.
//
// Compra única «sem anúncios» (Play Billing). O jogo compra na app e envia o purchaseToken para aqui; o servidor confirma-o na
// Google Play Developer API e só então marca a conta (wallets/{uid}.semAnuncios = true). As regras do Firestore só deixam o dono LER.
// Precisa de: produto «sem_anuncios» ativo na Play Console e a conta de serviço do projeto com acesso à API (Play Console → Acesso à API).
const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { GoogleAuth } = require('google-auth-library');
const crypto = require('crypto');
const G = require('./ouro-gratis'); // creditar(): único contador de Ouro grátis (1000 por 50 dias) partilhado com as caixas e os vídeos (o bónus do tutorial fica de fora)
function hojeLisboa() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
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
    tx.set(db.doc('wallets/' + a.uid), { semAnuncios: true, semAnunciosEm: FieldValue.serverTimestamp(), semAnunciosToken: token, semAnunciosVerif: hojeLisboa() }, { merge: true });
  });
  return { ok: true };
});

// ---------- v162: vídeos recompensados ----------
const LIM = { din: { solo: 3, sala: 3, mundo: 2 }, buf: { solo: 3 } }; // vídeos por dia (Lisboa); bónus de ataque/defesa só a solo
const OURO_DIA = 1, AD_UNIT = process.env.ADMOB_AD_UNIT || '';
// Só para testar com anúncios de teste: aceita pedidos SEM SSV, mas apenas para os uids listados em ANUNCIOS_TESTE_UIDS (separados por vírgulas). Sem a variável não há exceção.
const TESTE_UIDS = (process.env.ANUNCIOS_TESTE_UIDS || '').split(',').map((x) => x.trim()).filter(Boolean); // AD_UNIT = parte numérica do ID do bloco (opcional, reforça a verificação)
const MUNDO = 'w1', ESPERA_SSV_MS = 30 * 60 * 1000;

function uidAnuncio(req) { const a = req.auth; if (!a) throw new HttpsError('unauthenticated', 'Entra na tua conta.'); return a.uid; }
const anonimo = (req) => !!(req.auth && req.auth.token && req.auth.token.firebase && req.auth.token.firebase.sign_in_provider === 'anonymous');
function diaDe(d, hoje) { return d && d.dia === hoje ? d : { dia: hoje, din: 0, buf: 0, ouro: 0 }; }
function restam(d, modo) { return { din: Math.max(0, (LIM.din[modo] || LIM.din.solo) - d.din), buf: LIM.buf[modo] ? Math.max(0, LIM.buf[modo] - d.buf) : 0, ouro: Math.max(0, OURO_DIA - d.ouro) }; }
const ehModo = (m) => m === 'solo' || m === 'sala' || m === 'mundo';

// Quantos vídeos faltam hoje (para o ecrã Recompensas)
exports.anuncioEstado = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidAnuncio(req), modo = String((req.data && req.data.modo) || 'solo'); if (!ehModo(modo)) throw new HttpsError('invalid-argument', 'Modo inválido.');
  const d = diaDe((await getFirestore().doc('anuncios/' + uid).get()).data(), hojeLisboa());
  return { restam: restam(d, modo), ouroOk: !anonimo(req) && modo !== 'sala' };
});

// 1) Pedido: cria o nonce que liga o vídeo ao pedido. Ainda não conta nada.
exports.anuncioPedir = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  require('./loja-flag').exigirLoja(); // v205: sem loja o servidor recusa
  const uid = uidAnuncio(req), tipo = String((req.data && req.data.tipo) || ''), modo = String((req.data && req.data.modo) || '');
  if ((tipo !== 'din' && tipo !== 'buf') || !ehModo(modo)) throw new HttpsError('invalid-argument', 'Pedido inválido.');
  if (tipo === 'buf' && !LIM.buf[modo]) throw new HttpsError('failed-precondition', 'Os bónus de ataque e defesa só existem no jogo a solo.');
  const db = getFirestore(), d = diaDe((await db.doc('anuncios/' + uid).get()).data(), hojeLisboa());
  if (!restam(d, modo)[tipo]) throw new HttpsError('resource-exhausted', 'Já usaste todos os vídeos de hoje. Volta amanhã.');
  const nonce = crypto.randomBytes(16).toString('hex');
  await db.doc('anuncios_pend/' + nonce).set({ uid, tipo, modo, em: FieldValue.serverTimestamp(), ssv: null, feito: false });
  return { nonce, userId: uid, restam: restam(d, modo) };
});

// 2) Chamada do AdMob (SSV). Assinatura ECDSA/SHA-256 sobre a query string (sem signature e key_id); chaves em gstatic. transaction_id só uma vez.
let _chaves = null, _chavesEm = 0;
let _forcadoEm = 0;
async function chavesGoogle(forcar) {
  if (_chaves && (!forcar || Date.now() - _forcadoEm < 60e3) && Date.now() - _chavesEm < 24 * 3600e3) return _chaves; // atualização forçada: no máximo 1 por minuto por instância
  if (forcar) _forcadoEm = Date.now();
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
exports.admobSSV = onRequest({ region: REGION, maxInstances: 5, memory: '256MiB', timeoutSeconds: 30 }, async (req, res) => {
  if (req.method !== 'GET') { res.status(405).send('GET'); return; }
  if (!AD_UNIT) { console.error('ADS_ALERTA ADMOB_AD_UNIT não está definido: o SSV recusa tudo (falha fechada)'); res.status(503).send('não configurado'); return; }
  const raw = (req.originalUrl || req.url || '').split('?')[1] || '';
  let ok = false; try { ok = await assinaturaValida(raw); } catch (e) { console.error('SSV chaves', e && e.message); res.status(503).send('retry'); return; }
  if (!ok) { res.status(400).send('assinatura inválida'); return; }
  const q = new URLSearchParams(raw), tid = q.get('transaction_id') || '', uid = q.get('user_id') || '', nonce = q.get('custom_data') || '', ts = Number(q.get('timestamp') || 0), unit = q.get('ad_unit') || '';
  if (!/^[A-Za-z0-9_-]{6,128}$/.test(tid) || !/^[a-f0-9]{32}$/.test(nonce) || !uid) { res.status(200).send('ignorado'); return; }
  if (unit !== AD_UNIT) { console.warn('SSV: ad_unit inesperado', unit); res.status(200).send('ignorado'); return; }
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

// Reembolso da compra «sem anúncios»: se a Google Play já não a der como paga, a conta deixa de dispensar o vídeo (e passa a precisar de SSV).
async function revalidarSemAnuncios(db, uid) {
  const wRef = db.doc('wallets/' + uid), w = await wRef.get(), W = w.exists ? w.data() : {};
  if (!W.semAnuncios || W.semAnunciosVerif === hojeLisboa()) return;
  if (!W.semAnunciosToken) { await wRef.set({ semAnuncios: false, semAnunciosVerif: hojeLisboa() }, { merge: true }); return; } // sem token guardado: tem de restaurar a compra
  try {
    const d = await verificar(W.semAnunciosToken);
    await wRef.set(d.purchaseState === 0 ? { semAnunciosVerif: hojeLisboa() } : { semAnuncios: false, semAnunciosVerif: hojeLisboa() }, { merge: true });
  } catch (e) { console.error('ADS_ALERTA revalidação sem anúncios', e && e.message); } // se a Google falhar, mantém-se e tenta-se mais tarde
}
// 3) O jogo pede a recompensa. Devolve { pendente: true } enquanto o SSV não chegou (o jogo repete); o que conta e credita é decidido aqui.
exports.anuncioReclamar = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  require('./loja-flag').exigirLoja(); // v205: sem loja o servidor recusa
  const uid = uidAnuncio(req), anon = anonimo(req), nonce = String((req.data && req.data.nonce) || '');
  if (!/^[a-f0-9]{32}$/.test(nonce)) throw new HttpsError('invalid-argument', 'Pedido inválido.');
  const db = getFirestore(), pRef = db.doc('anuncios_pend/' + nonce), aRef = db.doc('anuncios/' + uid), wRef = db.doc('wallets/' + uid), hoje = hojeLisboa();
  await revalidarSemAnuncios(db, uid); // reembolsos: a compra «sem anúncios» é confirmada outra vez na Google Play no máximo 1 vez por dia
  const out = await db.runTransaction(async (tx) => {
    const [p, a, w, b] = await Promise.all([tx.get(pRef), tx.get(aRef), tx.get(wRef), tx.get(db.doc('bonus/' + uid))]);
    if (!p.exists || p.data().uid !== uid) throw new HttpsError('not-found', 'Pedido desconhecido.');
    const P = p.data(), W = w.exists ? w.data() : {}, sem = !!W.semAnuncios;
    if (P.feito) return { feito: true, tipo: P.tipo }; // repetido: não conta outra vez
    if (!(P.ssv || sem || TESTE_UIDS.indexOf(uid) >= 0)) {
      const em = P.em && P.em.toMillis ? P.em.toMillis() : Date.now();
      if (Date.now() - em > ESPERA_SSV_MS) throw new HttpsError('failed-precondition', 'O anúncio não foi confirmado.');
      return { pendente: true };
    }
    const d = diaDe(a.exists ? a.data() : null, hoje), r = restam(d, P.modo);
    if (!r[P.tipo]) throw new HttpsError('resource-exhausted', 'Já usaste todos os vídeos de hoje. Volta amanhã.');
    if (P.modo === 'mundo') { // o Mundo Livre só aceita quem tem clube
      const t = await tx.get(db.doc('mundo/' + MUNDO + '/treinadores/' + uid));
      if (!t.exists || !(t.data().club >= 0)) throw new HttpsError('failed-precondition', 'Não treinas nenhum clube no Modo Online.');
    }
    d[P.tipo]++;
    let ouro = 0, gold = null;
    if (r.ouro && !anon && P.modo !== 'sala') { // 1 Ouro por dia (1.º vídeo do dia), dentro do teto global de Ouro grátis (g pode vir 0 se o teto estiver cheio)
      const c = G.creditar(tx, db, uid, { b, w, id: 'video_' + nonce, delta: OURO_DIA, motivo: 'video', fonte: 'video' });
      if (c.g > 0) { ouro = c.g; d.ouro = OURO_DIA; gold = c.gold; }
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
