// Mister – Torneios online (v242), parte do servidor. A lógica está em torneio-online-core.js (testada sem Firestore).
// Dados (só o servidor lê e escreve; firestore.rules nega tudo ao cliente):
//   mundo/w1/tjolobby/{tipo}_{lg}  edição ABERTA à inscrição: abreEm (1.ª inscrição), membros {uid: {club, nome}}
//   mundo/w1/tjo/{id}              edição que já arrancou: equipas, vagas de IA, calendário/chave, primeira jornada
//   mundo/w1/tjoinsc/{uid}         inscrições de cada conta: {taca|camp: {lobby|ed, ...}} (máx. 1 de cada tipo)
// O cliente chama: tojEstado (ver), tojInscrever, tojSair (só antes de arrancar). O nível e o escalão vêm de mundo/w1/treinadores/{uid}, escritos pelo servidor.
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue, Timestamp } = require('firebase-admin/firestore');
if (!getApps().length) initializeApp();
const C = require('./torneio-online-core');
const ENF = require('./appcheck').ENF;
const MUNDO = 'w1', REGION = 'europe-west1', LIVRE_APOS_MS = 20 * 86400e3; // uma edição esquecida liberta a inscrição ao fim de 20 dias
const dbm = () => getFirestore().doc('mundo/' + MUNDO);
const col = (n) => dbm().collection(n);

function uidDe(req) {
  const a = req.auth;
  if (!a) throw new HttpsError('unauthenticated', 'Entra na tua conta para jogar no Modo Online.');
  if (a.token && a.token.firebase && a.token.firebase.sign_in_provider === 'anonymous') throw new HttpsError('permission-denied', 'Entra com a conta Google (ou email) para jogar no Modo Online.');
  return a.uid;
}
const tipoDe = (req) => { const t = req.data && req.data.tipo; if (!C.TIPOS[t]) throw new HttpsError('invalid-argument', 'Torneio inválido.'); return t; };
function treinadorOk(t) {
  if (!t || t.club == null || t.club < 0) throw new HttpsError('failed-precondition', 'Não treinas nenhum clube no Modo Online.');
  if (t.banido) throw new HttpsError('permission-denied', 'Esta conta não pode jogar no Modo Online.');
  if (t.nivel == null) throw new HttpsError('failed-precondition', 'Ainda não sabemos o teu nível. Volta a tentar depois da próxima jornada (09:00 ou 20:00).');
  if (t.nivel < C.NIVEL_MIN) throw new HttpsError('failed-precondition', 'Os torneios online abrem no nível ' + C.NIVEL_MIN + ' de treinador.');
  if (t.lg == null) throw new HttpsError('failed-precondition', 'Ainda não sabemos o teu escalão. Volta a tentar depois da próxima jornada (09:00 ou 20:00).');
  return t;
}
const ms = (x) => (x && x.toMillis ? x.toMillis() : +x || 0);

exports.tojInscrever = onCall({ region: REGION, enforceAppCheck: ENF }, async (req) => {
  const uid = uidDe(req), tipo = tipoDe(req), T = C.TIPOS[tipo];
  await getFirestore().runTransaction(async (tx) => {
    const tRef = col('treinadores').doc(uid), iRef = col('tjoinsc').doc(uid);
    const [tS, iS] = await Promise.all([tx.get(tRef), tx.get(iRef)]);
    const t = treinadorOk(tS.exists ? tS.data() : null), mine = iS.exists ? iS.data() : {}, ja = mine[tipo];
    if (ja && !(ja.ed && Date.now() - ms(ja.desde) > LIVRE_APOS_MS)) throw new HttpsError('already-exists', 'Já estás inscrito neste torneio.');
    const lRef = col('tjolobby').doc(C.idLobby(tipo, t.lg)), lS = await tx.get(lRef), agora = Date.now();
    let L = lS.exists ? lS.data() : null;
    if (L && Object.keys(L.membros || {}).length >= T.n) throw new HttpsError('resource-exhausted', 'Esta edição está cheia e vai arrancar. Tenta daqui a 5 minutos.');
    if (!L) L = { tipo, lg: t.lg, tier: t.tier == null ? 0 : t.tier, abreEm: agora, membros: {} };
    L.membros[uid] = { club: t.club, nome: String(t.nome || '').slice(0, 24) };
    tx.set(lRef, L);
    tx.set(iRef, { [tipo]: { lobby: lRef.id, desde: agora } }, { merge: true });
  });
  return { ok: true };
});

exports.tojSair = onCall({ region: REGION, enforceAppCheck: ENF }, async (req) => {
  const uid = uidDe(req), tipo = tipoDe(req);
  await getFirestore().runTransaction(async (tx) => {
    const iRef = col('tjoinsc').doc(uid), iS = await tx.get(iRef), ja = iS.exists ? iS.data()[tipo] : null;
    if (!ja || !ja.lobby) throw new HttpsError('failed-precondition', 'Só podes sair antes de o torneio arrancar.');
    const lRef = col('tjolobby').doc(ja.lobby), lS = await tx.get(lRef);
    if (lS.exists) { const L = lS.data(); delete L.membros[uid]; if (Object.keys(L.membros).length) tx.set(lRef, L); else tx.delete(lRef); }
    tx.update(iRef, { [tipo]: FieldValue.delete() });
  });
  return { ok: true };
});

// o que o ecrã mostra: por tipo, ou «livre» (podes inscrever-te; mostra quantos reais já estão), «espera» (inscrito, contagem decrescente) ou «a-decorrer»
exports.tojEstado = onCall({ region: REGION, enforceAppCheck: ENF }, async (req) => {
  const uid = uidDe(req), agora = Date.now(), out = { ok: true, agora, nivelMin: C.NIVEL_MIN, tipos: {} };
  const [tS, iS] = await Promise.all([col('treinadores').doc(uid).get(), col('tjoinsc').doc(uid).get()]);
  const t = tS.exists ? tS.data() : {}, mine = iS.exists ? iS.data() : {};
  out.nivel = t.nivel == null ? null : t.nivel;
  for (const tipo of Object.keys(C.TIPOS)) {
    const T = C.TIPOS[tipo], r = { n: T.n, espera: T.espera, estado: 'livre', reais: 0 }, ja = mine[tipo];
    if (ja && ja.lobby) {
      const l = await col('tjolobby').doc(ja.lobby).get();
      if (l.exists) { const L = l.data(), d = C.decidir({ tipo, abreEm: L.abreEm, reais: Object.keys(L.membros).length }, agora); Object.assign(r, { estado: 'espera', reais: Object.keys(L.membros).length, arrancaEm: d.arrancaEm }); }
    } else if (ja && ja.ed) {
      const e = await col('tjo').doc(ja.ed).get();
      if (e.exists) { const E = e.data(); Object.assign(r, { estado: 'a-decorrer', reais: E.reais.length, ia: E.ia.length, primeiraEm: E.primeiraEm, ronda: E.ronda }); }
    } else if (t.lg != null) {
      const l = await col('tjolobby').doc(C.idLobby(tipo, t.lg)).get();
      if (l.exists) { const L = l.data(); r.reais = Object.keys(L.membros).length; r.arrancaEm = L.abreEm + T.espera; }
    }
    out.tipos[tipo] = r;
  }
  return out;
});

// A cada 5 minutos: as edições cuja hora chegou (ou que já estão cheias de reais) arrancam; as vagas em falta ficam com clubes de IA.
exports.tojArrancar = onSchedule({ region: REGION, schedule: 'every 5 minutes', timeZone: 'Europe/Lisbon', memory: '2GiB', timeoutSeconds: 300, retryCount: 0 }, async () => {
  const agora = Date.now(), snap = await col('tjolobby').get(), prontas = [];
  snap.forEach((d) => { const L = d.data(), x = C.decidir({ tipo: L.tipo, abreEm: L.abreEm, reais: Object.keys(L.membros || {}).length }, agora); if (x.acao === 'arrancar') prontas.push({ id: d.id, L, porque: x.porque }); });
  if (!prontas.length) return;
  const sim = require('./mundo-sim'), G = sim._motor(), meta = (await col('estado').doc('meta').get()).data();
  if (!meta) { console.error('TJO: mundo sem arrancar; as edições esperam.'); return; }
  await sim._carregar(G, meta);
  const clubes = G.S.clubs.filter((c) => !c.isB).map((c) => ({ id: c.id, lg: c.lg, tier: (G.S.leagues[c.lg] || {}).tier || 0, human: c.human }));
  for (const p of prontas) {
    try {
      await getFirestore().runTransaction(async (tx) => {
        const lRef = col('tjolobby').doc(p.id), lS = await tx.get(lRef); if (!lS.exists) return;
        const L = lS.data(), uids = Object.keys(L.membros);
        const membros = uids.map((u) => ({ uid: u, club: L.membros[u].club, nome: L.membros[u].nome }));
        const eId = p.id + '_' + agora, ed = C.arrancar(L.tipo, L.lg, L.tier, membros, clubes, agora, eId);
        tx.set(col('tjo').doc(eId), Object.assign(ed, { porque: p.porque, rondas: ed.rondas.map((r) => r.map((j) => ({ c: j[0], f: j[1] }))), criada: FieldValue.serverTimestamp() }));
        uids.forEach((u) => tx.set(col('tjoinsc').doc(u), { [L.tipo]: { ed: eId, desde: agora } }, { merge: true }));
        tx.delete(lRef);
      });
      console.log('TJO arrancou', p.id, p.porque);
    } catch (e) { console.error('TJO erro', p.id, e && e.message); }
  }
});
