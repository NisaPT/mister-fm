// Mister – Torneio Jovem AO VIVO (v207), parte do servidor. A lógica do jogo está em torneio-vivo-core.js (testada sem Firestore).
// Dados (só o servidor lê e escreve; firestore.rules nega tudo ao cliente):
//   mundo/w1/tjvivo/{uid}        sessão do dia: fotografia do plantel, sementes SECRETAS, decisões carimbadas, relógio, estado
//   mundo/w1/tjresultados/{uid}  resultado dos 4 jogos já calculado pelo servidor; o passo das 09:00/20:00 aplica-o no mundo (tjAplicarVivo) e apaga-o
// O cliente chama: tjvIniciar (abre a sessão do dia) e tjvJogar (lê os lances e, se quiser, manda UMA decisão).
const crypto = require('crypto');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue, Timestamp } = require('firebase-admin/firestore');
if (!getApps().length) initializeApp();
const C = require('./torneio-vivo-core');

const MUNDO = 'w1', REGION = 'europe-west1', INICIO_MS = 4000;
const dbm = () => getFirestore().doc('mundo/' + MUNDO);
const sessRef = (uid) => dbm().collection('tjvivo').doc(uid);
const hojeLisboa = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const ENF = require('./appcheck').ENF;

let _B = null; // motor «de bancada» desta instância: só refaz jogos, nunca carrega o mundo real
function bancada() { if (!_B) { const k = require.resolve('./motor/engine.js'); delete require.cache[k]; _B = require('./motor/engine.js'); delete require.cache[k]; } return _B; }

function uidDe(req) {
  const a = req.auth;
  if (!a) throw new HttpsError('unauthenticated', 'Entra na tua conta para jogar no Modo Online.');
  if (a.token && a.token.firebase && a.token.firebase.sign_in_provider === 'anonymous') throw new HttpsError('permission-denied', 'Entra com a conta Google (ou email) para jogar no Modo Online.');
  return a.uid;
}
async function clubeDe(uid) {
  const t = await dbm().collection('treinadores').doc(uid).get();
  if (!t.exists || t.data().club == null || t.data().club < 0) throw new HttpsError('failed-precondition', 'Não treinas nenhum clube.');
  return t.data().club;
}

// ---- relógio e estado da sessão ----
const fimCache = new Map(); // «sessão|jogo» -> tick em que o jogo acaba (não depende das decisões: a semente fixa a duração)
function fimTick(B, sess, uid, j) {
  const k = uid + '|' + sess.seeds[j]; let v = fimCache.get(k);
  if (v == null) { v = C.correr(B, sess, j, 2000).tick; if (fimCache.size > 500) fimCache.clear(); fimCache.set(k, v); }
  return v;
}
// em que jogo vamos e há quantos ticks começou (ini[j] = instante em ms em que o jogo j começou)
function situacao(B, sess, uid, agora) {
  const ini = [sess.t0]; let j = 0, fim = false;
  for (;;) {
    const f = fimTick(B, sess, uid, j), fimMs = ini[j] + f * C.PACE_MS;
    if (agora < fimMs) break;                                   // jogo j ainda a decorrer
    if (j === C.N_JOGOS - 1) { fim = true; break; }             // acabou o último
    const prox = fimMs + C.ESPERA_TICKS * C.PACE_MS;
    if (agora < prox) return { j, T: f, esperaMs: prox - agora, fim: false, ini }; // jogo j acabado; à espera do seguinte
    ini.push(prox); j++;
  }
  return { j, T: fim ? fimTick(B, sess, uid, j) : C.ticksDecorridos(ini[j], agora), esperaMs: 0, fim, ini };
}

// resultado dos 4 jogos (só quando o tempo já acabou, ou ao fechar por abandono/passo)
function resultadosTodos(B, sess) {
  return [0, 1, 2, 3].map((j) => C.resultado(B, C.correr(B, sess, j, 2000).M));
}
async function fechar(B, uid, ref) {
  // uma só vez: transação que passa fechado=true e escreve o resultado (idempotente)
  return getFirestore().runTransaction(async (tx) => {
    const d = await tx.get(ref); if (!d.exists) return null;
    const sess = d.data(); if (sess.fechado) return sess;
    const jogos = resultadosTodos(B, sess);
    tx.set(dbm().collection('tjresultados').doc(uid), { dia: sess.dia, jogos, club: sess.club, em: FieldValue.serverTimestamp() });
    tx.update(ref, { fechado: true, fechadoEm: FieldValue.serverTimestamp() });
    return Object.assign({}, sess, { fechado: true });
  });
}

// ---- abrir a sessão do dia ----
exports.tjvIniciar = onCall({ region: REGION, enforceAppCheck: ENF, memory: '2GiB', timeoutSeconds: 120, maxInstances: 3 }, async (req) => {
  const uid = uidDe(req), club = await clubeDe(uid), dia = hojeLisboa(), ref = sessRef(uid);
  const ex = await ref.get();
  if (ex.exists && ex.data().dia === dia) {
    const x = ex.data(); if (x.fechado) throw new HttpsError('already-exists', 'Já jogaste o Torneio Jovem de hoje.');
    return { ok: true, retomar: true };
  }
  // o mundo (só para a fotografia do plantel)
  const sim = require('./mundo-sim'), G = sim._motor(), meta = (await dbm().collection('estado').doc('meta').get()).data();
  if (!meta) throw new HttpsError('unavailable', 'O mundo ainda não arrancou.');
  try { await sim._carregar(G, meta); } catch (e) { throw new HttpsError('unavailable', 'O mundo está a ser atualizado. Tenta daqui a um minuto.'); }
  const c = G.S.clubs[club], hIdx = c ? c.human : -1;
  if (hIdx < 0) throw new HttpsError('failed-precondition', 'O teu clube ainda não entrou no mundo. Tenta daqui a 15 minutos.');
  const ini = req.data && typeof req.data === 'object' ? req.data : {};
  let sess;
  try { sess = C.fotografar(G, hIdx, dia, { form: ini.form, starters: ini.starters }, crypto.randomBytes(24).toString('hex')); }
  catch (e) { throw new HttpsError('failed-precondition', e.message === 'já jogado' ? 'Já jogaste o Torneio Jovem de hoje.' : 'Precisas de juniores aptos para jogar o Torneio Jovem.'); }
  sess.t0 = Date.now() + INICIO_MS; sess.uid = uid; sess.criada = FieldValue.serverTimestamp(); sess.fechado = false; sess.nDec = [0, 0, 0, 0]; sess.nTat = [0, 0, 0, 0]; sess.ultDec = 0;
  await getFirestore().runTransaction(async (tx) => {
    const d = await tx.get(ref); if (d.exists && d.data().dia === dia) throw new HttpsError('already-exists', 'Já tens o Torneio Jovem de hoje aberto.');
    tx.set(ref, sess);
  });
  return { ok: true, retomar: false, comecaEmMs: INICIO_MS };
});

// ---- ler os lances (e, opcionalmente, decidir) ----
const ultLeitura = new Map(); // limite por conta e por instância: 1 leitura por segundo
exports.tjvJogar = onCall({ region: REGION, enforceAppCheck: ENF, memory: '1GiB', timeoutSeconds: 30, maxInstances: 20 }, async (req) => {
  const uid = uidDe(req), B = bancada(), ref = sessRef(uid), d = req.data || {};
  const agora = Date.now(); if (!d.dec && agora - (ultLeitura.get(uid) || 0) < 900) throw new HttpsError('resource-exhausted', 'Calma: um pedido por segundo.'); ultLeitura.set(uid, agora); if (ultLeitura.size > 2000) ultLeitura.clear();
  const snap = await ref.get(); if (!snap.exists) throw new HttpsError('not-found', 'Não tens um Torneio Jovem aberto.');
  let sess = snap.data(); if (sess.fechado) return { ok: true, fechado: true, jogos: resultadosTodos(B, sess).map((r) => ({ o: r.o, gf: r.gf, ga: r.ga })) };
  let s = situacao(B, sess, uid, agora);
  // uma decisão (opcional): carimbada com o tick do servidor; só no jogo em curso e nunca depois do fim
  if (d.dec) {
    const dec = C.limparDecisao(d.dec); if (!dec || JSON.stringify(d.dec).length > 300) throw new HttpsError('invalid-argument', 'Decisão inválida.');
    if (s.fim || s.esperaMs > 0 || s.T < 0) throw new HttpsError('failed-precondition', 'O jogo não está a decorrer.');
    const j = s.j, T = s.T;
    const ok = await getFirestore().runTransaction(async (tx) => {
      const x = (await tx.get(ref)).data(), t = Date.now();
      if (x.fechado || t - (x.ultDec || 0) < C.MIN_ENTRE_DEC_MS) return 'depressa';
      if ((x.nDec[j] || 0) >= C.MAX_DEC || (C.ehTatica(dec) && (x.nTat[j] || 0) >= C.MAX_TAT)) return 'limite';
      const sx = situacao(B, x, uid, t); if (sx.j !== j || sx.esperaMs > 0 || sx.fim) return 'fora';
      const { M } = C.correr(B, x, j, sx.T);
      if (M.done || !C.aplicar(B, M, dec)) return 'recusada';
      const nova = Object.assign({ k: sx.T }, dec), decs = x.dec.map((l) => l.slice()); decs[j].push(nova);
      const nDec = x.nDec.slice(), nTat = x.nTat.slice(); nDec[j]++; if (C.ehTatica(dec)) nTat[j]++;
      tx.update(ref, { dec: decs, nDec, nTat, ultDec: t });
      sess = Object.assign({}, x, { dec: decs }); return 'ok';
    });
    if (ok !== 'ok') throw new HttpsError(ok === 'depressa' ? 'resource-exhausted' : 'failed-precondition', ok === 'depressa' ? 'Uma decisão de cada vez (espera 2 segundos).' : ok === 'limite' ? 'Limite de decisões neste jogo.' : 'Decisão recusada.');
    s = situacao(B, sess, uid, Date.now());
  }
  const v = C.vista(B, sess, s.j, s.T, d.desde);
  const anteriores = []; for (let j = 0; j < s.j; j++) { const r = C.resultado(B, C.correr(B, sess, j, 2000).M); anteriores.push({ o: r.o, gf: r.gf, ga: r.ga }); }
  const out = { ok: true, jogo: s.j, v, anteriores, esperaMs: s.esperaMs, fim: s.fim };
  if (s.fim) { try { await fechar(B, uid, ref); out.fechado = true; } catch (e) { console.error('TJV fechar', e && e.message); } }
  return out;
});

// ---- passo das 09:00/20:00: fecha sessões acabadas ou abandonadas e aplica os resultados no mundo ----
async function aplicarVivos(G, dono, resultados, apagar) {
  const B = bancada(), agora = Date.now();
  const abertas = await dbm().collection('tjvivo').where('fechado', '==', false).get();
  for (const d of abertas.docs) {
    try { const x = d.data(); if (agora >= x.t0 + 40 * 60e3 || situacao(B, x, d.id, agora).fim) await fechar(B, d.id, d.ref); } catch (e) { console.error('TJV fechar no passo', d.id, e && e.message); }
  }
  const snap = await dbm().collection('tjresultados').get();
  for (const d of snap.docs) {
    const x = d.data(), clube = Object.keys(dono).filter((c) => dono[c].uid === d.id)[0], c = clube != null ? G.S.clubs[+clube] : null;
    if (c && c.human >= 0 && Array.isArray(x.jogos)) {
      G.S.turn = c.human; const r = G.tjAplicarVivo(c.human, x.dia, x.jogos); G.S.turn = 0;
      (resultados[d.id] = resultados[d.id] || []).push(r.ok ? 'Torneio Jovem ao vivo: ' + r.tot + ' pontos de evolução.' : 'Torneio Jovem ao vivo não contou (' + String(r.txt).slice(0, 80) + ').');
    }
    apagar.push(d.ref); // só se apaga depois de o mundo ficar gravado
  }
}
exports._aplicarVivos = aplicarVivos; exports._situacao = situacao;
