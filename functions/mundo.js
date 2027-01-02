// Mister – Mundo Livre (v149, fase 1): registo de clubes e treinadores de um mundo aberto.
// Esta fase NÃO simula o mundo: só decide quem treina que clube (um clube por conta), liberta clubes inativos,
// modera nomes e recebe denúncias. A simulação diária no servidor é a fase 2 (ver MUNDO-LIVRE.md).
// Dados: mundo/{mundo} (meta), mundo/{mundo}/clubes/{id}, mundo/{mundo}/treinadores/{uid}, mundo/{mundo}/denuncias/{id}.
// Só estas funções escrevem; as regras do Firestore deixam o cliente apenas ler.
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
const { getAuth } = require('firebase-admin/auth');
if (!getApps().length) initializeApp();

const REGION = 'europe-west1';
const MUNDO = 'w1';
const N_CLUBES = 730;              // tem de bater com G.worldCatalog().length
const INATIVO_DIAS = 14;           // sem entrar há tanto tempo, o clube volta à IA
const AVISO_DIAS = 10;             // a partir daqui o treinador é avisado (fase 2: notificação)
const COOLDOWN_H = 24;             // depois de largar um clube, espera antes de escolher outro (trocas combinadas entre contas)
const MAX_DENUNCIAS_DIA = 10;
const { badName } = require('./palavras');

function uidDe(req) {
  const a = req.auth;
  if (!a) throw new HttpsError('unauthenticated', 'Entra na tua conta para jogar no Modo Online.');
  if (a.token && a.token.firebase && a.token.firebase.sign_in_provider === 'anonymous') throw new HttpsError('permission-denied', 'Entra com a conta Google (ou email) para jogar no Modo Online.');
  return a.uid;
}
// normaliza para apanhar "p.u.t.a", "pu7a", maiúsculas e acentos
function norm(t) {
  return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[01345$@7]/g, (c) => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', $: 's', '@': 'a', 7: 't' }[c])).replace(/[^a-z]/g, '');
}
const { temMarcas } = require('./nome-limpo');
function nomeLimpo(t) {
  const nome = String(t || '').replace(/\s+/g, ' ').trim();
  if (nome.length < 2 || nome.length > 24) throw new HttpsError('invalid-argument', 'O nome tem de ter entre 2 e 24 letras.');
  if (temMarcas(nome)) throw new HttpsError('invalid-argument', 'O nome não pode ter os sinais < ou >.');
  if (/https?:|www\.|\.com|@/i.test(nome)) throw new HttpsError('invalid-argument', 'O nome não pode ter ligações nem emails.');
  if (badName(nome)) throw new HttpsError('invalid-argument', 'Esse nome não é permitido. Escolhe outro.');
  return nome;
}
const dbm = () => getFirestore().doc('mundo/' + MUNDO);

// Escolher o clube (e o nome do treinador). Transação: um clube por conta, clube livre, sem cooldown.
exports.mundoEscolher = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req), db = getFirestore();
  const club = Number(req.data && req.data.club), nome = nomeLimpo(req.data && req.data.nome);
  if (!Number.isInteger(club) || club < 0 || club >= N_CLUBES) throw new HttpsError('invalid-argument', 'Clube inválido.');
  const tRef = dbm().collection('treinadores').doc(uid), cRef = dbm().collection('clubes').doc(String(club));
  await db.runTransaction(async (tx) => {
    const [t, c] = await Promise.all([tx.get(tRef), tx.get(cRef)]);
    const td = t.exists ? t.data() : {};
    if (td.club != null && td.club >= 0) throw new HttpsError('failed-precondition', 'Já treinas um clube. Larga-o primeiro.');
    if (td.livreEm && td.livreEm.toMillis() > Date.now()) throw new HttpsError('failed-precondition', 'Acabaste de largar um clube. Espera ' + COOLDOWN_H + ' horas para escolher outro.');
    if (td.banido) throw new HttpsError('permission-denied', 'Esta conta não pode jogar no Modo Online.');
    if (c.exists && c.data().uid) throw new HttpsError('already-exists', 'Esse clube já tem treinador. Escolhe outro.');
    const agora = FieldValue.serverTimestamp();
    tx.set(cRef, { uid, nome, desde: agora, visto: agora });
    tx.set(tRef, { club, nome, desde: agora, visto: agora, livreEm: null, titulos: td.titulos || 0, epocas: td.epocas || 0 }, { merge: true });
  });
  return { ok: true };
});

// Largar o clube: volta à IA e a conta fica em espera antes de escolher outro.
exports.mundoLargar = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req), db = getFirestore(), tRef = dbm().collection('treinadores').doc(uid);
  await db.runTransaction(async (tx) => {
    const t = await tx.get(tRef); if (!t.exists || t.data().club == null || t.data().club < 0) throw new HttpsError('failed-precondition', 'Não treinas nenhum clube.');
    tx.delete(dbm().collection('clubes').doc(String(t.data().club)));
    tx.set(tRef, { club: -1, livreEm: new Date(Date.now() + COOLDOWN_H * 3600e3) }, { merge: true });
  });
  return { ok: true };
});

// v188: telemetria do arranque (só contagens, sem texto livre): toques em separadores bloqueados, por função. Só chaves conhecidas, máx. 20 de cada vez.
const FUNCOES_TEL = ['transfers', 'youth', 'dress', 'prep', 'club', 'acc', 'board', 'stats', 'world'];
function telLimpa(t) {
  const lk = t && typeof t === 'object' && t.lk && typeof t.lk === 'object' ? t.lk : null, o = {};
  if (lk) FUNCOES_TEL.forEach((k) => { const n = Math.floor(Number(lk[k])); if (n > 0) o['tel.lk.' + k] = FieldValue.increment(Math.min(n, 20)); });
  return o;
}
// Presença: o cliente chama ao entrar no Mundo Livre; renova "visto" para o clube não ser libertado.
exports.mundoPresenca = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req), tRef = dbm().collection('treinadores').doc(uid), t = await tRef.get();
  if (!t.exists || t.data().club == null || t.data().club < 0) return { club: -1 };
  const agora = FieldValue.serverTimestamp(), tel = telLimpa(req.data && req.data.tel);
  await Promise.all([tRef.update({ visto: agora, ...tel, diasPres: FieldValue.arrayUnion(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(new Date())) }), // v161: dias distintos com presença (bónus de boas-vindas, functions/bonus.js)
     dbm().collection('clubes').doc(String(t.data().club)).update({ visto: agora, avisado: false })]);
  return { club: t.data().club };
});

// Denúncia de nome (clube ou treinador). Limite diário por conta; três denúncias de contas diferentes escondem o nome até revisão.
exports.mundoDenunciar = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req), db = getFirestore();
  const club = Number(req.data && req.data.club), motivo = String((req.data && req.data.motivo) || 'nome').slice(0, 40);
  if (!Number.isInteger(club) || club < 0 || club >= N_CLUBES) throw new HttpsError('invalid-argument', 'Clube inválido.');
  const desde = new Date(Date.now() - 24 * 3600e3);
  const todas = await dbm().collection('denuncias').where('de', '==', uid).limit(200).get();
  const hoje = { docs: todas.docs.filter((d) => d.data().em && d.data().em.toMillis() > desde.getTime()) }; hoje.size = hoje.docs.length;
  if (hoje.size >= MAX_DENUNCIAS_DIA) throw new HttpsError('resource-exhausted', 'Já fizeste muitas denúncias hoje.');
  // v280 (M9): uma denúncia por conta e clube, para sempre (antes repetia-se passadas 24 h e 3 contas escondiam qualquer clube)
  if (todas.docs.some((d) => d.data().club === club)) return { ok: true, repetida: true };
  await dbm().collection('denuncias').add({ de: uid, club, motivo, em: FieldValue.serverTimestamp(), estado: 'nova' });
  const cRef = dbm().collection('clubes').doc(String(club)), n = await dbm().collection('denuncias').where('club', '==', club).where('estado', '==', 'nova').get();
  // v280 (M9): só contam contas com mais de 3 dias (contas criadas de propósito não escondem clubes)
  const quem = Array.from(new Set(n.docs.map((d) => d.data().de))), velhas = new Set();
  await Promise.all(quem.map(async (u) => { try { const c = Date.parse((await getAuth().getUser(u)).metadata.creationTime); if (Date.now() - c > 3 * 86400e3) velhas.add(u); } catch (e) { /* conta apagada: não conta */ } }));
  if (velhas.size >= 3) {
    const c = await cRef.get();
    if (!(c.exists && c.data().oculto)) { // alerta uma só vez por clube
      await cRef.set({ oculto: true, alertado: true }, { merge: true });
      console.error('MOD_ALERTA clube ' + club + ' escondido por ' + velhas.size + ' denúncias (rever com modLista/modRever)');
    }
  }
  return { ok: true };
});


async function clubeDe(uid) {
  const t = await dbm().collection('treinadores').doc(uid).get();
  if (!t.exists || t.data().club == null || t.data().club < 0) throw new HttpsError('failed-precondition', 'Não treinas nenhum clube.');
  return t.data().club;
}
const FORMACOES = ['4-4-2', '4-3-3', '4-2-3-1', '3-5-2', '4-5-1', '4-3-3 Extremos', '4-2-3-1 Extremos', '4-1-4-1', '4-4-2 Losango', '3-4-3', '5-4-1', '4-4-1-1'];
// Tática do clube (aplicada no próximo passo diário do mundo)
exports.mundoTatica = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req), club = await clubeDe(uid), d = req.data || {}, ins = {};
  if (FORMACOES.indexOf(d.form) < 0) throw new HttpsError('invalid-argument', 'Formação inválida.');
  if (['def', 'bal', 'att'].indexOf(d.ment) < 0) throw new HttpsError('invalid-argument', 'Mentalidade inválida.');
  ['press', 'width', 'tempo', 'line', 'pass'].forEach((k) => { const v = d.ins && d.ins[k]; ins[k] = v === 0 || v === 2 ? v : 1; });
  await dbm().collection('taticas').doc(String(club)).set({ uid, form: d.form, ment: d.ment, ins, em: FieldValue.serverTimestamp() });
  return { ok: true };
});
// Proposta por um jogador (validada outra vez no passo diário: banda de preço, só clubes da IA, máx. 3 por semana)
exports.mundoProposta = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req), club = await clubeDe(uid), pid = Number(req.data && req.data.pid), fee = Math.round(Number(req.data && req.data.fee));
  if (!Number.isInteger(pid) || pid < 0 || !(fee > 0) || fee > 5e9) throw new HttpsError('invalid-argument', 'Proposta inválida.');
  const pend = await dbm().collection('pedidos').where('uid', '==', uid).limit(6).get();
  if (pend.size >= 5) throw new HttpsError('resource-exhausted', 'Tens propostas a mais à espera do próximo dia.');
  await dbm().collection('pedidos').add({ uid, club, pid, fee, em: FieldValue.serverTimestamp() });
  return { ok: true };
});
// Avisos no telemóvel: guarda o token do Firebase Cloud Messaging
exports.mundoToken = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req), t = String((req.data && req.data.token) || '');
  if (t.length < 20 || t.length > 4096) throw new HttpsError('invalid-argument', 'Token inválido.');
  await dbm().collection('tok').doc(uid).set({ t, em: FieldValue.serverTimestamp() });
  return { ok: true };
});

// Ações do dia (o jogo regista as chamadas ao motor durante o dia; o servidor repete-as à hora do jogo, ver mundo-sim.js).
// Substitui a lista inteira de cada vez (o cliente envia sempre tudo o que fez desde o último jogo).
const CONTRATAR = ['signFree', 'trialSign', 'prospectSign', 'contractNegotiate', 'makeOffer']; // v188: ações que contam como «1.ª contratação» na telemetria
const MAX_ACOES = 1000;          // v180: tem de bater com MD.MAXQ em src/ui.js (a posição de cada ação dá a semente do sorteio, por isso a lista nunca perde nem troca itens)
const MAX_CHAMADAS_DIA = 3000;  // v180: teto de chamadas por conta e por dia (Lisboa)
const MAX_BYTES = 200000; // v195: tamanho da lista (1000 ações ≈ 80 KB)
// v216: forma canónica de uma ação só para COMPARAR: objetos como lista de pares [chave, valor] por ordem alfabética (assim «__proto__» e outras chaves não se perdem) e undefined como null; profundidade máxima 8. O Firestore não garante a ordem das chaves ao ler, por isso a lista guardada e a enviada não se comparam pelo JSON.stringify direto.
const PROF_MAX = 8;
const canonA = (v, d = 0) => {
  if (d > PROF_MAX) throw new HttpsError('invalid-argument', 'Ação com dados demasiado fundos.');
  if (Array.isArray(v)) return v.map((x) => canonA(x, d + 1));
  if (v && typeof v === 'object') return { o: Object.keys(v).sort().map((k) => [k, canonA(v[k], d + 1)]) };
  return v === undefined ? null : v;
};
const acaoIgual = (x, y) => x.f === y.f && JSON.stringify(canonA(x.a)) === JSON.stringify(canonA(y.a));
exports.acaoIgual = acaoIgual;
exports.mundoAcoes = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req); await clubeDe(uid);
  const d = req.data || {}, lote = Array.isArray(d.lote) ? d.lote : [];
  if (lote.length > MAX_ACOES || JSON.stringify(d).length > MAX_BYTES) throw new HttpsError('invalid-argument', 'Ações a mais para uma jornada.');
  const limpo = lote.filter((c) => c && typeof c.f === 'string' && c.f.length < 40 && Array.isArray(c.a)).map((c) => ({ f: c.f, a: c.a }));
  if (limpo.length !== lote.length) throw new HttpsError('invalid-argument', 'Ação inválida.');
  limpo.forEach((c) => canonA(c.a)); // v216: recusa já dados demasiado fundos (invalid-argument)
  const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  // no máximo uma escrita de 0,4 em 0,4 segundos por conta (v180: o cliente envia logo a cada ação) e MAX_CHAMADAS_DIA por dia
  const ref = dbm().collection('acoes').doc(uid);
  await getFirestore().runTransaction(async (tx) => {
    const a = await tx.get(ref), o = a.exists ? a.data() : {}, t = o.em && o.em.toMillis ? o.em.toMillis() : 0;
    if (Date.now() - t < 400) throw new HttpsError('resource-exhausted', 'Calma: guarda de novo daqui a um instante.');
    const n = (o.dia === dia ? o.n || 0 : 0) + 1;
    if (n > MAX_CHAMADAS_DIA) throw new HttpsError('resource-exhausted', 'Limite diário de gravações atingido. Volta amanhã.');
    // v180: só se aceita uma lista que continue a já guardada (mesmas ações, mesma ordem); senão não se podia "refazer" uma jogada com um cliente alterado
    const ant = Array.isArray(o.lote) ? o.lote : [];
    if (limpo.length < ant.length || ant.some((c, i) => !acaoIgual(c, limpo[i]))) throw new HttpsError('failed-precondition', 'A lista de ações não bate com a guardada.', { lote: ant, tac: o.tac && typeof o.tac === 'object' ? o.tac : null }); // v180: devolve a lista guardada (2.º aparelho na mesma conta adota-a)
    tx.set(ref, { lote: ant.concat(limpo.slice(ant.length)), tac: d.tac && typeof d.tac === 'object' ? d.tac : null, em: FieldValue.serverTimestamp(), dia, n });
  });
  // v209: tutoriais e avisos já vistos ficam também na conta (treinadores/{uid}.ui), para voltarem em qualquer aparelho ou browser. Só chaves curtas com valor 1, no máximo 40 por grupo.
  try {
    const ui = d.ui && typeof d.ui === 'object' ? d.ui : null, limpa = (o) => { const r = {}; if (o && typeof o === 'object') Object.keys(o).slice(0, 40).forEach((k) => { if (/^[A-Za-z0-9_-]{1,24}$/.test(k) && o[k]) r[k] = 1; }); return r; };
    if (ui) await dbm().collection('treinadores').doc(uid).set({ ui: { tz: limpa(ui.tz), tut: limpa(ui.tut) } }, { merge: true });
  } catch (e) { /* não bloqueia a gravação das ações */ }
  // v188: telemetria: quanto tempo desde a entrada até à 1.ª contratação registada (tel.contratou = {em, minutos}); só uma vez, nunca bloqueia a gravação
  if (limpo.some((c) => CONTRATAR.indexOf(c.f) >= 0)) {
    try {
      const tr = dbm().collection('treinadores').doc(uid), t = await tr.get(), x = t.exists ? t.data() : {};
      if (!(x.tel && x.tel.contratou) && x.desde && x.desde.toMillis) await tr.update({ 'tel.contratou': { em: FieldValue.serverTimestamp(), minutos: Math.max(0, Math.round((Date.now() - x.desde.toMillis()) / 60000)) } });
    } catch (e) { /* telemetria nunca falha a gravação */ }
  }
  return { ok: true, n: limpo.length };
});

// v191: reservar um jogador livre ANTES de o contratar. Primeiro a pedir ganha (transação em reservas/{pid}); só depois de aceite o cliente contrata.
// A reserva ganha à IA (as ações repetem-se antes de a IA mexer no mercado) e liberta-se no passo da jornada (aplicada ou falhada, functions/mundo-sim.js).
// 3 reservas ativas por treinador (repõe a cada jornada). O servidor não diz quem tem a reserva. Quem é livre e quem tem dinheiro confirma-se de novo no passo.
const MAX_RESERVAS = 3;
exports.mundoReservar = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req), club = await clubeDe(uid), pid = Number(req.data && req.data.pid);
  if (!Number.isInteger(pid) || pid < 0 || pid > 1e6) throw new HttpsError('invalid-argument', 'Jogador inválido.');
  const db = getFirestore(), col = dbm().collection('reservas'), rRef = col.doc(String(pid)), tRef = dbm().collection('treinadores').doc(uid);
  const m = await dbm().collection('estado').doc('meta').get(), tick = m.exists ? (m.data().tick || 0) : 0;
  await db.runTransaction(async (tx) => {
    const [r, t, minhas] = await Promise.all([tx.get(rRef), tx.get(tRef), tx.get(col.where('uid', '==', uid))]);
    const ult = t.exists && t.data().resEm && t.data().resEm.toMillis ? t.data().resEm.toMillis() : 0;
    if (Date.now() - ult < 2000) throw new HttpsError('resource-exhausted', 'Calma: tenta outra vez daqui a um instante.');
    if (r.exists) { if (r.data().uid === uid) return; throw new HttpsError('already-exists', 'Outro treinador já o contratou ou reservou.'); }
    if (minhas.size >= MAX_RESERVAS) throw new HttpsError('resource-exhausted', 'Já tens ' + MAX_RESERVAS + ' livres reservados para esta jornada. Volta depois das 09:00 ou das 20:00.');
    tx.set(rRef, { uid, club, tick, em: FieldValue.serverTimestamp() });
    tx.set(tRef, { resEm: FieldValue.serverTimestamp() }, { merge: true });
  });
  return { ok: true };
});

// Todos os dias: clubes sem treinador ativo há INATIVO_DIAS voltam à IA.
exports.mundoInatividade = onSchedule({ region: REGION, schedule: 'every day 05:00', timeZone: 'Europe/Lisbon' }, async () => {
  const db = getFirestore(), corte = new Date(Date.now() - INATIVO_DIAS * 86400e3), aviso = new Date(Date.now() - AVISO_DIAS * 86400e3);
  // aviso aos treinadores que estão quase a perder o clube (uma vez)
  const quase = await dbm().collection('clubes').where('visto', '<', aviso).limit(400).get();
  for (const d of quase.docs) {
    const x = d.data(); if (!x.uid || x.avisado || x.visto.toMillis() < corte.getTime()) continue;
    const tk = await dbm().collection('tok').doc(x.uid).get(); await d.ref.update({ avisado: true });
    if (tk.exists) await getMessaging().send({ token: tk.data().t, data: { title: 'O teu clube vai ficar livre', body: 'Entra no Modo Online nos próximos ' + (INATIVO_DIAS - AVISO_DIAS) + ' dias para continuares a treinar.' } }).catch(() => {});
  }
  const q = await dbm().collection('clubes').where('visto', '<', corte).limit(400).get();
  const b = db.batch();
  q.docs.forEach((d) => {
    const uid = d.data().uid; b.delete(d.ref);
    if (uid) b.set(dbm().collection('treinadores').doc(uid), { club: -1, livreEm: null, libertadoPorInatividade: FieldValue.serverTimestamp() }, { merge: true });
  });
  await b.commit();
  console.log('Mundo Livre: clubes libertados por inatividade:', q.size, '(aviso aos ' + AVISO_DIAS + ' dias: fase 2)');
});
