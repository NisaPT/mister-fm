// Mister – Torneios online (v246), parte do servidor. A lógica está em torneio-online-core.js (pura) e torneio-online-jogo.js (motor).
// O modo solo não muda: o jogo só LÊ o plantel e manda um «retrato» (tojInscrever / tojEquipa). O servidor valida, congela e joga.
// Dados (só o servidor lê e escreve; firestore.rules nega tudo ao cliente):
//   mundo/w1/tjolobby/{tipo}_{escalao}   edição ABERTA à inscrição: abreEm (1.ª inscrição), membros {uid: {nome}}
//   mundo/w1/tjoequipa/{uid}             último retrato aceite de cada conta (antes de arrancar): {retrato, base (retrato da inscrição), media, escalao, revisao}
//   mundo/w1/tjo/{id}                    edição que já arrancou: equipas, nomes, rondas, jogadas, ronda, primeiraEm, fim
//   mundo/w1/tjo/{id}/equipas/{chave}    retrato congelado de cada equipa ('u:<uid>' real, 'i:<n>' IA): {retrato, base}
//   mundo/w1/tjoinsc/{uid}               inscrições de cada conta: {taca|camp: {lobby|ed, desde}} (máx. 1 de cada tipo)
//   mundo/w1/tjocofres/{uid}             v321: cofres de evento por entregar ao solo: {pend: [{id, why, em}], dia, n} (máx. CF_DIA_MAX por dia)
//   mundo/w1/tjocofretj/{uid}            v360: cofre do 1.º e 2.º lugar (dinheiro, moedas e Bola do tempo sorteada no servidor) por entregar: {pend: [{id, ed, lugar, bola, sem, moe, em}], dia, nd, ym, nm, moe, ed, perd} (ver torneio-cofre-core.js)
//   mundo/w1/tjopremios/{uid}            troféus ganhos: lista [{ed, tipo, esc, lugar, titulo, em}] (sem Ouro nem dinheiro)
// O cliente chama: tojEstado (ver), tojInscrever, tojSair (só antes de arrancar), tojEquipa (trocas até 30 min antes do jogo).
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');
if (!getApps().length) initializeApp();
const C = require('./torneio-online-core');
const RK = require('./torneio-rank-core');
const CT = require('./torneio-cofre-core');
const { randomInt } = require('crypto');
const { badName } = require('./palavras');
const ENF = require('./appcheck').ENF;
const MUNDO = 'w1', REGION = 'europe-west1', LIVRE_APOS_MS = 40 * 86400e3; // uma edição esquecida liberta a inscrição ao fim de 40 dias
const dbm = () => getFirestore().doc('mundo/' + MUNDO);
const col = (n) => dbm().collection(n);
const motor = () => { delete require.cache[require.resolve('./motor/engine.js')]; return require('./motor/engine.js'); };
const J = () => require('./torneio-online-jogo');

function uidDe(req) {
  const a = req.auth;
  if (!a) throw new HttpsError('unauthenticated', 'Entra na tua conta para jogar os Torneios online.');
  if (a.token && a.token.firebase && a.token.firebase.sign_in_provider === 'anonymous') throw new HttpsError('permission-denied', 'Entra com a conta Google (ou email) para jogar os Torneios online.');
  return a.uid;
}
const tipoDe = (req) => { const t = req.data && req.data.tipo; if (!C.TIPOS[t]) throw new HttpsError('invalid-argument', 'Torneio inválido.'); return t; };
const ms = (x) => (x && x.toMillis ? x.toMillis() : +x || 0);
const chaveU = (uid) => 'u:' + uid;
// valida o retrato vindo do telemóvel com o motor do servidor (formações e talentos reais)
function retratoDe(req) {
  const G = motor(), v = C.validar(req.data && req.data.retrato, { formacoes: G.FORMATIONS, talentos: G.TAL });
  if (!v.ok) throw new HttpsError('invalid-argument', v.erro);
  if (badName(v.retrato.clube)) throw new HttpsError('invalid-argument', 'O nome do clube não é permitido nos torneios online. Muda-o no jogo e tenta outra vez.');
  if (nomeMau(v.retrato)) throw new HttpsError('invalid-argument', 'O nome de um jogador não é permitido nos torneios online. Muda-o no jogo e tenta outra vez.'); // v280 (M7): os adversários veem estes nomes nos marcadores
  return v;
}
// v280 (M7): nome ou apelido de jogador com palavras proibidas (o jogador pode ter sido renomeado no telemóvel)
const nomeMau = (retrato) => (retrato.jogadores || []).some((j) => badName(j.fn) || badName(j.ln));
// v280 (M2): equipa de média alta fica numa fila para revisão humana (mundo/w1/tjorevisao/{uid}) e deixa um erro no registo (TJO_REVISAO) para alertas.
async function marcarRevisao(uid, v, motivo) {
  console.error('TJO_REVISAO', motivo, uid, v.media, v.escalao);
  await col('tjorevisao').doc(uid).set({ uid, motivo, media: v.media, escalao: v.escalao, clube: v.retrato.clube, estado: 'pendente', em: Date.now() }, { merge: true });
}
// contas banidas no Modo Online (treinadores/{uid}.banido) também não jogam torneios
async function naoBanido(uid) {
  const t = await col('treinadores').doc(uid).get();
  if (t.exists && t.data().banido) throw new HttpsError('permission-denied', 'Esta conta não pode jogar nos torneios online.');
}
const ids = (r) => (r && r.jogadores ? r.jogadores.map((j) => j.id) : null); // convocatória (ids) para o cliente
const jogs = (r) => (r && r.jogadores ? r.jogadores.map((j) => ({ id: j.id, fn: j.fn, ln: j.ln, nat: j.nat, pos: j.pos, ca: j.ca, pa: j.pa, age: j.age, tal: j.tal || undefined })) : null); // convocatória completa: o cliente usa-a se algum convocado já saiu do plantel do solo
const resumoRetrato = (v) => ({ media: v.media, escalao: v.escalao });

exports.tojInscrever = onCall({ region: REGION, enforceAppCheck: ENF }, async (req) => {
  const uid = uidDe(req), tipo = tipoDe(req), T = C.TIPOS[tipo], v = retratoDe(req);
  await naoBanido(uid);
  await getFirestore().runTransaction(async (tx) => {
    const iRef = col('tjoinsc').doc(uid), iS = await tx.get(iRef), mine = iS.exists ? iS.data() : {}, ja = mine[tipo];
    if (ja && !(ja.ed && Date.now() - ms(ja.desde) > LIVRE_APOS_MS)) throw new HttpsError('already-exists', 'Já estás inscrito neste torneio.');
    const ativos = Object.keys(mine).filter((k) => k !== tipo && mine[k] && (mine[k].lobby || (mine[k].ed && Date.now() - ms(mine[k].desde) <= LIVRE_APOS_MS))).length; // v321 (Nelson): no máximo 3 torneios online ao mesmo tempo
    if (ativos + 1 > C.MAX_TOTAL) throw new HttpsError('failed-precondition', 'Só podes estar em ' + C.MAX_TOTAL + ' torneios online ao mesmo tempo.');
    const lRef = col('tjolobby').doc(C.idLobby(tipo, v.escalao)), lS = await tx.get(lRef), agora = Date.now();
    let L = lS.exists ? lS.data() : null;
    if (L && Object.keys(L.membros || {}).length >= T.n) throw new HttpsError('resource-exhausted', 'Esta edição está cheia e vai arrancar. Tenta daqui a 5 minutos.');
    if (!L) L = { tipo, esc: v.escalao, abreEm: agora, membros: {} };
    L.membros[uid] = { nome: v.retrato.clube };
    tx.set(lRef, L);
    tx.set(col('tjoequipa').doc(uid), { retrato: v.retrato, media: v.media, escalao: v.escalao, revisao: v.revisao, em: agora });
    tx.set(iRef, { [tipo]: { lobby: lRef.id, desde: agora } }, { mergeFields: [tipo] }); // mergeFields: troca o campo todo (um merge simples mantinha o «ed» antigo)
  });
  if (v.revisao) await marcarRevisao(uid, v, 'inscricao').catch((e) => console.error('TJO_REVISAO falhou a gravar', e && e.message));
  return Object.assign({ ok: true }, resumoRetrato(v));
});

exports.tojSair = onCall({ region: REGION, enforceAppCheck: ENF }, async (req) => {
  const uid = uidDe(req), tipo = tipoDe(req);
  await getFirestore().runTransaction(async (tx) => {
    const iRef = col('tjoinsc').doc(uid), iS = await tx.get(iRef), ja = iS.exists ? iS.data()[tipo] : null;
    if (!ja || !ja.lobby) throw new HttpsError('failed-precondition', 'Só podes sair antes de o torneio arrancar.');
    const lRef = col('tjolobby').doc(ja.lobby), lS = await tx.get(lRef);
    if (!lS.exists) throw new HttpsError('failed-precondition', 'Só podes sair antes de o torneio arrancar.'); // lobby já não existe: o torneio arrancou (não apagar a ligação à edição)
    { const L = lS.data(); delete L.membros[uid]; if (Object.keys(L.membros).length) tx.set(lRef, L); else tx.delete(lRef); }
    tx.update(iRef, { [tipo]: FieldValue.delete() });
  });
  return { ok: true };
});

// trocas: antes de arrancar, só onze, suplentes e tática (convocatória fixa; mesmo escalão); depois de arrancar, só até 30 min antes do jogo e com limites
exports.tojEquipa = onCall({ region: REGION, enforceAppCheck: ENF }, async (req) => {
  const uid = uidDe(req), tipo = tipoDe(req), v = retratoDe(req), agora = Date.now();
  await naoBanido(uid);
  const iS = await col('tjoinsc').doc(uid).get(), ja = iS.exists ? iS.data()[tipo] : null;
  if (!ja) throw new HttpsError('failed-precondition', 'Não estás inscrito neste torneio.');
  const lobbyVivo = ja.lobby ? (await col('tjolobby').doc(ja.lobby).get()).exists : false; // contas antigas podem ter «lobby» e «ed»: só conta como espera se o lobby ainda existe
  if (lobbyVivo) {
    const esc = ja.lobby.split('_')[1];
    if (v.escalao !== esc) throw new HttpsError('failed-precondition', 'A equipa mudou de escalão (' + v.escalao + '). Sai do torneio e volta a inscrever-te.');
    // v257: a convocatória feita na inscrição é fixa também antes de arrancar: só muda onze, suplentes e tática (sem jogadores novos)
    const eqRef = col('tjoequipa').doc(uid);
    await getFirestore().runTransaction(async (tx) => {
      const pS = await tx.get(eqRef), P = pS.exists ? pS.data() : null; if (!P || !P.retrato) throw new HttpsError('not-found', 'Equipa não encontrada.');
      const base = P.base || P.retrato, t = C.trocaOk(base, v.retrato);
      if (!t.ok) throw new HttpsError('failed-precondition', t.erro);
      tx.set(eqRef, { retrato: v.retrato, base, media: v.media, escalao: v.escalao, revisao: v.revisao, em: agora });
    });
    if (v.revisao) await marcarRevisao(uid, v, 'troca').catch((e) => console.error('TJO_REVISAO falhou a gravar', e && e.message));
    return Object.assign({ ok: true }, resumoRetrato(v));
  }
  if (!ja.ed) throw new HttpsError('failed-precondition', 'Não estás inscrito neste torneio.');
  const eRef = col('tjo').doc(ja.ed), eS = await eRef.get(); if (!eS.exists) throw new HttpsError('not-found', 'Edição não encontrada.');
  const E = eS.data();
  if (E.fim) throw new HttpsError('failed-precondition', 'Este torneio já acabou.');
  if (C.acimaDoEscalao(E.esc, v.media)) throw new HttpsError('failed-precondition', 'A equipa ficou mais forte do que o escalão deste torneio (' + E.esc + ').');
  if (agora >= C.fechaEm(E.primeiraEm, E.ronda)) throw new HttpsError('failed-precondition', 'A equipa está fechada até ao jogo das 21:00.');
  const qRef = eRef.collection('equipas').doc(chaveU(uid));
  await getFirestore().runTransaction(async (tx) => {
    const qS = await tx.get(qRef); if (!qS.exists) throw new HttpsError('not-found', 'Equipa não encontrada.');
    const Q = qS.data(), t = C.trocaOk(Q.base || Q.retrato, v.retrato);
    if (!t.ok) throw new HttpsError('failed-precondition', t.erro);
    tx.update(qRef, { retrato: v.retrato, media: v.media, em: agora });
  });
  if (v.revisao) await marcarRevisao(uid, v, 'troca').catch((e) => console.error('TJO_REVISAO falhou a gravar', e && e.message));
  return Object.assign({ ok: true }, resumoRetrato(v));
});

// o que o ecrã mostra, por tipo: «livre» (podes inscrever-te), «espera» (inscrito, contagem decrescente) ou «a-decorrer» (calendário, resultados, tabela)
exports.tojEstado = onCall({ region: REGION, enforceAppCheck: ENF }, async (req) => {
  const uid = uidDe(req), agora = Date.now(), out = { ok: true, agora, tipos: {} };
  const escPedido = req.data && C.ESCALOES.some((e) => e.id === req.data.esc) ? req.data.esc : null;
  const [iS, pS] = await Promise.all([col('tjoinsc').doc(uid).get(), col('tjopremios').doc(uid).get()]);
  const mine = iS.exists ? iS.data() : {};
  out.premios = ((pS.exists && pS.data().lista) || []).slice(-20).reverse();
  { const cS = await col('tjocofres').doc(uid).get(), lim = agora - C.CF_VALE_DIAS * 86400e3; out.cofres = ((cS.exists && cS.data().pend) || []).filter((x) => x.em >= lim).slice(0, 20).map((x) => ({ id: x.id, why: x.why })); out.perd = (cS.exists && cS.data().perd) | 0; } // v321: cofres de evento por entregar
  { const tS = await col('tjocofretj').doc(uid).get(); out.cofresTj = CT.paraCliente(tS.exists ? tS.data() : null, agora); out.perdTj = (tS.exists && tS.data().perd) | 0; } // v360: cofre do 1.º e 2.º lugar
  for (const tipo of Object.keys(C.TIPOS)) {
    const T = C.TIPOS[tipo], r = { n: T.n, espera: T.espera, rondas: T.rondas, estado: 'livre', reais: 0 }, ja = mine[tipo];
    const lobbyDoc = ja && ja.lobby ? await col('tjolobby').doc(ja.lobby).get() : null;
    if (lobbyDoc && lobbyDoc.exists) { // à espera (se o lobby já não existe e há edição, é porque o torneio arrancou)
      const l = lobbyDoc;
      { const L = l.data(), d = C.decidir({ tipo, abreEm: L.abreEm, reais: Object.keys(L.membros).length }, agora); Object.assign(r, { estado: 'espera', esc: L.esc, reais: Object.keys(L.membros).length, arrancaEm: d.arrancaEm }); const qe = await col('tjoequipa').doc(uid).get(); r.convoc = qe.exists ? ids(qe.data().retrato) : null; r.convocJog = qe.exists ? jogs(qe.data().retrato) : null; }
    } else if (ja && ja.ed) {
      const eRef = col('tjo').doc(ja.ed), e = await eRef.get();
      if (e.exists) {
        const E = e.data(), eu = chaveU(uid), nome = (k) => (E.nomes && E.nomes[k]) || k, qS = await eRef.collection('equipas').doc(eu).get();
        const par = (E.rondas[E.ronda] ? C.aPares(E.rondas[E.ronda]) : []).filter((p) => p.indexOf(eu) >= 0)[0], adv = par ? (par[0] === eu ? par[1] : par[0]) : null;
        const jog = (E.jogadas || []).map((R) => ({ jogos: R.j.map((x) => ({ c: nome(x.c), f: nome(x.f), g: x.g, pen: x.pen, ev: x.ev || null, meu: x.c === eu || x.f === eu })) }));
        // v276: sorteio visível: taça = 1.ª ronda sorteada; campeonato = calendário completo (só nomes de equipas, nada de dados privados)
        const sorteio = (tipo === 'taca' ? E.rondas.slice(0, 1) : E.rondas).map((R) => R.j.map((x) => ({ c: nome(x.c), f: nome(x.f), meu: x.c === eu || x.f === eu })));
        // v275: marcadores e assistentes do torneio (só dos jogos que já têm detalhe)
        const mar = {}; (E.jogadas || []).forEach((R) => R.j.forEach((x) => (x.ev || []).forEach((v) => { if (v.t !== 'g' || !v.n) return; const k = (v.s ? x.f : x.c) + '|' + v.n, a = mar[k] || (mar[k] = { n: v.n, c: nome(v.s ? x.f : x.c), g: 0, a: 0 }); a.g++; if (v.a) { const k2 = (v.s ? x.f : x.c) + '|' + v.a, b = mar[k2] || (mar[k2] = { n: v.a, c: nome(v.s ? x.f : x.c), g: 0, a: 0 }); b.a++; } })));
        const marc = Object.keys(mar).map((k) => mar[k]).sort((p, q) => q.g - p.g || q.a - p.a || (p.n < q.n ? -1 : 1)).slice(0, 15);
        Object.assign(r, { estado: 'a-decorrer', esc: E.esc, reais: E.reais.length, ia: E.ia.length, primeiraEm: E.primeiraEm, ronda: E.ronda, fim: !!E.fim, eliminado: !!(E.elim && E.elim[eu] != null),
          proxima: E.fim ? null : { n: E.ronda + 1, em: C.rondaEm(E.primeiraEm, E.ronda), fechaEm: C.fechaEm(E.primeiraEm, E.ronda), adversario: adv ? nome(adv) : null, casa: par ? par[0] === eu : null },
          jogadas: jog, sorteio: sorteio, marcadores: marc, equipa: qS.exists ? { media: qS.data().media } : null, convoc: qS.exists ? ids(qS.data().retrato) : null, convocJog: qS.exists ? jogs(qS.data().retrato) : null });
        if (tipo === 'camp') r.tabela = C.tabela(E.equipas, (E.jogadas || []).map(C.aJogada)).map((x) => Object.assign({}, x, { nome: nome(x.e), eu: x.e === eu }));
      }
    } else if (escPedido) {
      const l = await col('tjolobby').doc(C.idLobby(tipo, escPedido)).get();
      if (l.exists) { const L = l.data(); r.reais = Object.keys(L.membros).length; r.arrancaEm = L.abreEm + T.espera; }
    }
    out.tipos[tipo] = r;
  }
  return out;
});

// v347: Rank de pontos (só leitura). lista = 'sempre' | 'mes'. Devolve top 50 e a minha posição; nunca devolve uids. Cache de 60 s por lista.
const RK_CACHE = {}, RK_BAN = { t: 0, l: [] };
exports.tojRank = onCall({ region: REGION, enforceAppCheck: ENF }, async (req) => {
  const uid = uidDe(req), agora = Date.now(), lista = req.data && req.data.lista === 'mes' ? 'mes' : 'sempre', mes = RK.mesDe(agora);
  const campo = lista === 'mes' ? 'ptsM' : 'pts', base = () => { let q = col('tjorank').where('vis', '==', true); if (lista === 'mes') q = q.where('mes', '==', mes); return q; };
  let top = RK_CACHE[lista];
  if (!top || agora - top.em > 60e3) {
    const s = await base().orderBy(campo, 'desc').limit(RK.TOP_N + 10).get(), docs = s.docs;
    const ts = docs.length ? await getFirestore().getAll(...docs.map((d) => col('treinadores').doc(d.id))) : [];
    const ban = {}; ts.forEach((t) => { if (t.exists && t.data().banido) ban[t.id] = 1; });
    const linhas = docs.filter((d) => !ban[d.id]).slice(0, RK.TOP_N).map((d) => ({ uid: d.id, D: d.data() }));
    top = RK_CACHE[lista] = { em: agora, linhas };
  }
  const fmt = (D) => ({ clube: D.clube || 'Treinador', pts: D[campo] | 0, j: D.j | 0, v: D.v | 0, e: D.e | 0, d: D.d | 0, tit: D.tit | 0, fin: D.fin | 0, ht: D.ht | 0, ha: D.ha | 0 });
  const lista_ = top.linhas.map((x, i) => Object.assign({ pos: i + 1, eu: x.uid === uid }, fmt(x.D)));
  const mS = await col('tjorank').doc(uid).get(), M = mS.exists && !mS.data().apagada ? mS.data() : null;
  let eu = null;
  if (M) {
    eu = Object.assign({ pos: null, visivel: !!M.vis, faltam: Math.max(0, RK.MIN_JOGOS - (M.j | 0)) }, fmt(M));
    if (M.vis && (lista === 'sempre' || M.mes === mes)) {
      const n = await base().where(campo, '>', M[campo] | 0).count().get(); let acima = n.data().count;
      // banidos não contam para a posição: tira os banidos visíveis com mais pontos (lista curta, em cache 5 min)
      if (!RK_BAN.t || agora - RK_BAN.t > 300e3) { const b = await col('treinadores').where('banido', '==', true).limit(200).get(); const ds = b.docs.length ? await getFirestore().getAll(...b.docs.map((d) => col('tjorank').doc(d.id))) : []; RK_BAN.t = agora; RK_BAN.l = ds.filter((d) => d.exists && d.data().vis).map((d) => d.data()); }
      acima -= RK_BAN.l.filter((D) => (lista === 'sempre' || D.mes === mes) && (D[campo] | 0) > (M[campo] | 0)).length;
      eu.pos = Math.max(0, acima) + 1;
    }
  }
  return { ok: true, lista, top: lista_, eu, minJogos: RK.MIN_JOGOS };
});

// v321: o solo já recebeu estes cofres: apaga-os da lista por entregar
exports.tojCofresOk = onCall({ region: REGION, enforceAppCheck: ENF }, async (req) => {
  const uid = uidDe(req), ids = req.data && Array.isArray(req.data.ids) ? req.data.ids.filter((x) => typeof x === 'string').slice(0, 50) : [];
  const perd = Math.max(0, (req.data && req.data.perd) | 0);
  const tj = req.data && Array.isArray(req.data.tj) ? req.data.tj.filter((x) => typeof x === 'string').slice(0, 20) : [], perdTj = Math.min(50, Math.max(0, (req.data && req.data.perdTj) | 0)); // v360: cofre do 1.º e 2.º lugar
  if (!ids.length && !perd && !tj.length && !perdTj) return { ok: true };
  const ref = col('tjocofres').doc(uid), refTj = col('tjocofretj').doc(uid);
  await getFirestore().runTransaction(async (tx) => {
    const s = await tx.get(ref), sT = (tj.length || perdTj) ? await tx.get(refTj) : null;
    if (s.exists && (ids.length || perd)) { const D = s.data(); tx.update(ref, { pend: (D.pend || []).filter((x) => ids.indexOf(x.id) < 0), perd: Math.max(0, (D.perd | 0) - perd) }); }
    if (sT && sT.exists) { const D = sT.data(); tx.update(refTj, { pend: (D.pend || []).filter((x) => tj.indexOf(x.id) < 0), perd: Math.max(0, (D.perd | 0) - perdTj) }); }
  });
  return { ok: true };
});

// A cada 5 minutos: as edições cuja hora chegou (ou que já estão cheias de reais) arrancam; as vagas em falta ficam com equipas de IA.
exports.tojArrancar = onSchedule({ region: REGION, schedule: 'every 5 minutes', timeZone: 'Europe/Lisbon', memory: '2GiB', timeoutSeconds: 300, retryCount: 0 }, async () => {
  const agora = Date.now(), snap = await col('tjolobby').get(), prontas = [];
  snap.forEach((d) => { const L = d.data(), x = C.decidir({ tipo: L.tipo, abreEm: L.abreEm, reais: Object.keys(L.membros || {}).length }, agora); if (x.acao === 'arrancar') prontas.push({ id: d.id, L, porque: x.porque }); });
  if (!prontas.length) return;
  const G = motor(), jogo = J(), pool = jogo.poolIA(G);
  for (const p of prontas) {
    try {
      const uids = Object.keys(p.L.membros), eqs = {};
      for (const u of uids) { const s = await col('tjoequipa').doc(u).get(); if (s.exists) eqs[u] = s.data().retrato; }
      const membros = uids.filter((u) => eqs[u]).map((u) => ({ uid: u, nome: p.L.membros[u].nome, clube: eqs[u].clube }));
      if (!membros.length) { await col('tjolobby').doc(p.id).delete(); continue; }
      const eId = p.id + '_' + agora, ed = C.arrancar(p.L.tipo, p.L.esc, membros, pool, agora, eId);
      const iaRet = {}, nomes = {};
      ed.ia.forEach((k) => { const r = jogo.retratoIA(G, +k.slice(2)); iaRet[k] = r; });
      const iaOk = ed.ia.filter((k) => iaRet[k]);
      if (iaOk.length !== ed.ia.length) throw new Error('equipa de IA inválida');
      membros.forEach((m) => { nomes[chaveU(m.uid)] = m.clube; }); ed.ia.forEach((k) => { nomes[k] = iaRet[k].clube; });
      await getFirestore().runTransaction(async (tx) => {
        const lRef = col('tjolobby').doc(p.id), lS = await tx.get(lRef); if (!lS.exists) return;
        const eRef = col('tjo').doc(eId);
        tx.set(eRef, Object.assign(ed, { porque: p.porque, nomes, rondas: ed.rondas.map(C.dePares), jogadas: [], fim: false, elim: {}, criada: FieldValue.serverTimestamp() }));
        membros.forEach((m) => tx.set(eRef.collection('equipas').doc(chaveU(m.uid)), { retrato: eqs[m.uid], base: eqs[m.uid] }));
        ed.ia.forEach((k) => tx.set(eRef.collection('equipas').doc(k), { retrato: iaRet[k], base: iaRet[k] }));
        uids.forEach((u) => tx.set(col('tjoinsc').doc(u), { [p.L.tipo]: { ed: eId, desde: agora } }, { mergeFields: [p.L.tipo] })); // troca o campo todo: sem «lobby» antigo, o ecrã vê a edição
        tx.delete(lRef);
      });
      console.log('TJO arrancou', p.id, p.porque, membros.length + ' reais');
    } catch (e) { console.error('TJO erro', p.id, e && e.message); }
  }
});

// Todos os dias às 21:00 (verifica de 5 em 5 minutos): joga a ronda de cada edição cuja hora chegou. 1 jogo por dia por equipa.
exports.tojJogar = onSchedule({ region: REGION, schedule: 'every 5 minutes', timeZone: 'Europe/Lisbon', memory: '2GiB', timeoutSeconds: 540, retryCount: 0 }, async () => {
  const agora = Date.now(), snap = await col('tjo').where('fim', '==', false).get(), devidas = [];
  snap.forEach((d) => { const E = d.data(); if (agora >= C.rondaEm(E.primeiraEm, E.ronda)) devidas.push(d.id); });
  if (!devidas.length) return;
  const G = motor(), jogo = J();
  for (const id of devidas) {
    try { await jogarEdicao(G, jogo, id, agora); } catch (e) { console.error('TJO_ALERTA jogo falhou', id, e && e.message); }
  }
});

// joga as rondas em atraso de uma edição (normalmente uma). Resultados e passagem à ronda seguinte só se gravam depois de jogadas.
async function jogarEdicao(G, jogo, id, agora) {
  for (let guarda = 0; guarda < 20; guarda++) {
    const eRef = col('tjo').doc(id), eS = await eRef.get(); if (!eS.exists) return;
    const E = eS.data(); if (E.fim || agora < C.rondaEm(E.primeiraEm, E.ronda)) return;
    const qs = await eRef.collection('equipas').get(), eq = {}; qs.forEach((d) => { eq[d.id] = d.data(); });
    const { up, fim, campeao, lugar, elim, cofres, rank, fimDados } = jogo.resolverRonda(G, id, E, eq);
    const r = E.ronda, ko = E.tipo === 'taca', emRonda = C.rondaEm(E.primeiraEm, r); // v280 (M3): hora da ronda, igual em qualquer execução (o arrayUnion deduplica o troféu)
    const escritas = [];
    escritas.push((tx) => tx.update(eRef, up));
    // a «base» das trocas passa a ser o retrato com que se jogou
    Object.keys(eq).forEach((k) => { if (k.startsWith('u:')) escritas.push((tx) => tx.update(eRef.collection('equipas').doc(k), { base: eq[k].retrato })); });
    if (fim) {
      for (const m of E.reais) {
        const k = chaveU(m.uid), titulo = campeao === k;
        const item = { ed: id, tipo: E.tipo, esc: E.esc, titulo, em: emRonda, lugar: ko ? null : (lugar[k] || null), eliminadoNa: ko && !titulo && elim[k] != null ? elim[k] + 1 : null, clube: m.clube };
        escritas.push((tx) => tx.set(col('tjopremios').doc(m.uid), { lista: FieldValue.arrayUnion(item) }, { merge: true }));
        escritas.push((tx) => tx.set(col('tjoinsc').doc(m.uid), { [E.tipo]: FieldValue.delete() }, { merge: true }));
      }
    }
    // v347: no fim, quais das contas reais já tinham mais de 24 h quando o torneio arrancou (criação da conta no Auth); só essas contam para o mínimo de contas dos prémios
    let antigas = {}, antigas7 = {};
    if (fimDados) {
      try { const rs = await getAuth().getUsers(E.reais.map((m) => ({ uid: m.uid }))); rs.users.forEach((u) => { const idade = (E.arrancouEm || emRonda) - Date.parse(u.metadata.creationTime); if (idade >= RK.MIN_IDADE_MS) antigas[u.uid] = 1; if (idade >= CT.IDADE_MS) antigas7[u.uid] = 1; }); }
      catch (e) { console.error('TJO_ALERTA rank: idade das contas', e && e.message); antigas = {}; antigas7 = {}; } // sem saber a idade, ninguém conta: não há prémios de fim, mas nada se perde nem duplica (o marcador rk grava-se na mesma)
    }
    // v280 (M3): só grava se a edição continua na mesma ronda (duas execuções sobrepostas já não jogam nem gravam a mesma ronda duas vezes)
    const gravou = await getFirestore().runTransaction(async (tx) => {
      const atual = await tx.get(eRef);
      if (!atual.exists || atual.data().fim || atual.data().ronda !== r) return false;
      // v347: rank de pontos. Marcador «rk» no documento do torneio (última ronda pontuada): uma ronda nunca pontua duas vezes. As contas lêem-se todas antes de escrever.
      const rkUids = Array.from(new Set((rank || []).map((x) => x.uid).concat(fimDados ? E.reais.map((m) => m.uid) : []))), rkDocs = {};
      for (const u of rkUids) { const s = await tx.get(col('tjorank').doc(u)); rkDocs[u] = s.exists ? s.data() : {}; }
      let premios = {};
      if (fimDados && (atual.data().rk | 0) < r + 1) { // prémios de fim: só contam como «humanos» as contas já visíveis no rank (5 jogos e 24 h), que jogaram metade das rondas
        const visiveis = antigas; // v347: conta com mais de 24 h (1 ronda na taça, metade no campeonato); a visibilidade no rank já não é exigida
        premios = RK.premiosFim(E, fimDados.campeao, fimDados.lugar, fimDados.elim, fimDados.jogadas, visiveis, fimDados.nRondas);
      }
      const nomeDe = (u) => (E.nomes && E.nomes[chaveU(u)]) || null;
      const dia = new Date(emRonda).toISOString().slice(0, 10), ent = {}; // v321: cofres de evento (teto CF_DIA_MAX por conta e por dia; o resto perde-se)
      for (const c of (cofres || [])) (ent[c.uid] = ent[c.uid] || []).push(c);
      const cof = [];
      for (const u of Object.keys(ent)) {
        const cs = await tx.get(col('tjocofres').doc(u)), D = cs.exists ? cs.data() : {}, pend = (D.pend || []).filter((x) => x.em >= emRonda - C.CF_VALE_DIAS * 86400e3);
        let n = D.dia === dia ? D.n | 0 : 0;
        let perd = D.perd | 0;
        for (const c of ent[u]) { if (pend.some((x) => x.id === c.id)) continue; if (n >= C.CF_DIA_MAX) { perd++; continue; } pend.push({ id: c.id, why: c.why, em: emRonda }); n++; } // v321: o que passa o teto diário perde-se, mas o treinador é avisado (perd)
        cof.push([u, { pend, dia, n, perd }]);
      }
      const cofTj = []; // v360: cofre do 1.º e 2.º lugar (só quando o prémio de fim conta: premios só tem contas que passaram as regras). Lê-se antes de escrever.
      for (const u of Object.keys(premios || {})) {
        const lg = CT.lugarDe(premios[u].campos); if (!lg || !CT.elegivel(E, u, antigas7) || (rkDocs[u] && rkDocs[u].apagada)) continue;
        const ts = await tx.get(col('tjocofretj').doc(u)), o = CT.dar(ts.exists ? ts.data() : null, id, lg, emRonda, randomInt(0, 1e6) / 1e6);
        cofTj.push([u, o.D]); if (o.perdido) console.log('TJO cofre do torneio perdido (' + o.perdido + ')', u.slice(0, 6), id);
      }
      if ((atual.data().rk | 0) < r + 1) { // v347: marcador ainda não gravado → pontua
        (rank || []).filter((x) => !rkDocs[x.uid].apagada).forEach((x) => { const o = RK.aplicar(rkDocs[x.uid], x, emRonda); rkDocs[x.uid] = o.D; });
        Object.keys(premios || {}).filter((u) => !rkDocs[u].apagada).forEach((u) => { const P = premios[u]; let D = RK.premio(rkDocs[u], emRonda, P.pts); P.campos.forEach((c) => { D[c] = (D[c] | 0) + 1; }); rkDocs[u] = D; });
        rkUids.filter((u) => !rkDocs[u].apagada).forEach((u) => { const D = rkDocs[u], n = nomeDe(u); if (n && !badName(n)) D.clube = n; else if (!D.clube) D.clube = 'Treinador'; D.emb = emRonda; D.vis = RK.visivel(D, emRonda); tx.set(col('tjorank').doc(u), D); });
        tx.update(eRef, { rk: r + 1 });
      }
      escritas.forEach((w) => w(tx)); cof.forEach(([u, d]) => tx.set(col('tjocofres').doc(u), d)); cofTj.forEach(([u, d]) => tx.set(col('tjocofretj').doc(u), d)); return true;
    });
    if (!gravou) { console.log('TJO ronda já jogada por outra execução', id, r + 1); continue; }
    console.log('TJO jogou', id, 'ronda', r + 1, fim ? 'FIM' : '');
  }
}
exports._jogarEdicao = jogarEdicao; exports._nomeMau = nomeMau; exports._marcarRevisao = marcarRevisao;
