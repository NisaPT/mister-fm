// Mister – Mundo Livre, fase 2: o mundo único corre no servidor. Um passo por dia = uma semana de jogo (ver MUNDO-LIVRE.md).
// O motor é o do jogo (functions/motor/, gerado por tools/mk-motor.js). O estado do mundo fica em mundo/w1/estado (meta + partes comprimidas).
// Os treinadores decidem a tática (mundo/w1/taticas/{clube}) e fazem propostas (mundo/w1/pedidos); o passo diário aplica tudo, joga a semana e publica
// classificações, histórico e avisos. Os onzes são automáticos (autoLineup).
const zlib = require('zlib');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue, Timestamp } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
if (!getApps().length) initializeApp();

const MUNDO = 'w1', REGION = 'europe-west1', PARTE = 900000; // bytes por documento (limite do Firestore: 1 MiB)
const MAX_PROPOSTAS_SEMANA = 3, BANDA = [0.8, 3];
const FORMACOES = ['4-4-2', '4-3-3', '4-2-3-1', '3-5-2', '4-5-1', '4-3-3 Extremos', '4-2-3-1 Extremos', '4-1-4-1', '4-4-2 Losango', '3-4-3', '5-4-1', '4-4-1-1'];

const dbm = () => getFirestore().doc('mundo/' + MUNDO);
const estado = () => dbm().collection('estado');

function motor() { delete require.cache[require.resolve('./motor/engine.js')]; return require('./motor/engine.js'); } // motor limpo em cada passo

async function carregar(G, meta) {
  if (!meta) { G.newWorld(); G.rarCheck(true); const S = G.S; S.rq61 = 1; S.f7 = 1; S.tzm = 1; return false; }
  const partes = await Promise.all(Array.from({ length: meta.n }, (_, k) => estado().doc('p_' + meta.g + '_' + k).get()));
  const buf = Buffer.concat(partes.map((d) => { if (!d.exists) throw new Error('parte em falta ' + d.id); return Buffer.from(d.data().d.toUint8Array ? d.data().d.toUint8Array() : d.data().d); }));
  G.load(zlib.gunzipSync(buf).toString('utf8'));
  return true;
}
async function gravar(G, antigo) {
  const buf = zlib.gzipSync(Buffer.from(G.serialize(), 'utf8')), g = Date.now(), n = Math.ceil(buf.length / PARTE);
  for (let k = 0; k < n; k++) await estado().doc('p_' + g + '_' + k).set({ d: buf.subarray(k * PARTE, (k + 1) * PARTE) });
  await estado().doc('meta').set({ g, n, semana: G.S.week, epoca: G.S.season, quando: FieldValue.serverTimestamp(), ocupado: null }, { merge: true });
  if (antigo) await Promise.all(Array.from({ length: antigo.n }, (_, k) => estado().doc('p_' + antigo.g + '_' + k).delete().catch(() => {}))); // só depois de a nova estar completa
  return { g, n, bytes: buf.length };
}

// sincroniza treinadores reais com o estado do mundo; devolve mapa clube -> uid
async function sincronizar(G, avisos) {
  const S = G.S, snap = await dbm().collection('clubes').get(), dono = {};
  snap.forEach((d) => { if (d.data().uid) dono[+d.id] = { uid: d.data().uid, nome: d.data().nome || 'Treinador' }; });
  Object.keys(dono).forEach((c, i) => { if (S.clubs[c] && S.clubs[c].human < 0) { if (!G.mundoAdd(dono[c].nome, +c, i % 8)) avisos.push('não deu para juntar ' + dono[c].nome + ' ao clube ' + c); } });
  S.clubs.forEach((c) => { if (c.human >= 0 && !dono[c.id]) G.mundoDrop(c.id); });
  return dono;
}

async function aplicarTaticas(G, dono) {
  const S = G.S, snap = await dbm().collection('taticas').get();
  snap.forEach((d) => {
    const t = d.data(), c = S.clubs[+d.id], o = dono[+d.id];
    if (!c || !o || o.uid !== t.uid || c.human < 0) return;
    if (FORMACOES.indexOf(t.form) >= 0) c.tac.form = t.form;
    if (t.ment === 'def' || t.ment === 'bal' || t.ment === 'att') c.tac.ment = t.ment;
    ['press', 'width', 'tempo', 'line', 'pass'].forEach((k) => { const v = t.ins && t.ins[k]; if (v === 0 || v === 1 || v === 2) c.tac.ins[k] = v; });
  });
  S.clubs.forEach((c) => { if (c.human >= 0) G.autoLineup(c); });
}

// propostas: só a jogadores de clubes da IA ou livres, preço dentro da banda, no máximo MAX_PROPOSTAS_SEMANA por treinador e semana
async function aplicarPropostas(G, dono, resultados) {
  const S = G.S, snap = await dbm().collection('pedidos').orderBy('em').limit(500).get(), usados = {};
  for (const d of snap.docs) {
    const r = d.data(), o = dono[r.club], c = S.clubs[r.club], p = S.players[r.pid];
    let txt = null;
    if (!o || o.uid !== r.uid || !c || c.human < 0) txt = 'O clube já não é teu.';
    else if (!p) txt = 'Esse jogador já não existe.';
    else if (p.club >= 0 && S.clubs[p.club] && S.clubs[p.club].human >= 0) txt = 'Jogadores de treinadores reais não podem ser comprados por proposta (evita trocas combinadas entre contas).';
    else if (!(r.fee >= Math.round(p.val * BANDA[0]) && r.fee <= Math.round(p.val * BANDA[1]))) txt = 'Valor fora do intervalo permitido (80% a 300% do valor de mercado).';
    else if ((usados[r.uid] = (usados[r.uid] || 0) + 1) > MAX_PROPOSTAS_SEMANA) txt = 'Já fizeste ' + MAX_PROPOSTAS_SEMANA + ' propostas esta semana.';
    else { try { const x = G.makeOffer(c.human, r.pid, r.fee); txt = x && x.txt ? x.txt : (x && x.ok ? 'Proposta enviada.' : 'Proposta recusada.'); } catch (e) { txt = 'Proposta inválida.'; } }
    (resultados[r.uid] = resultados[r.uid] || []).push(txt);
    await d.ref.delete();
  }
}

function resumo(G, c, semana) {
  const S = G.S, f = S.fx.filter((x) => x.w === semana && x.done && (x.h === c.id || x.a === c.id))[0];
  let jogo = 'Sem jogo esta semana.';
  if (f) { const casa = f.h === c.id, gf = casa ? f.hg : f.ag, ga = casa ? f.ag : f.hg, adv = S.clubs[casa ? f.a : f.h].name; jogo = (gf > ga ? 'Vitória ' : gf < ga ? 'Derrota ' : 'Empate ') + gf + '-' + ga + ' ' + (casa ? 'em casa com ' : 'fora com ') + adv + '.'; }
  const t = G.standings(c.lg, c.grp), pos = t.findIndex((r) => r.id === c.id) + 1;
  return { jogo, pos, de: t.length, pts: (t[pos - 1] || {}).pts || 0 };
}

async function publicar(G, antes, dono, resultados) {
  const S = G.S, db = getFirestore(), semanaJogada = antes.week, grupos = {}, b = db.batch();
  const vistos = {};
  S.humans.forEach((h) => {
    const c = S.clubs[h.club], o = dono[c.id]; if (!o) return;
    const k = c.lg + '_' + c.grp;
    if (!grupos[k]) {
      grupos[k] = 1;
      const L = S.leagues[c.lg], rows = G.standings(c.lg, c.grp).map((r) => ({ id: r.id, n: S.clubs[r.id].name, j: r.j, v: r.v, e: r.e, d: r.d, gm: r.gm, gs: r.gs, pts: r.pts, h: S.clubs[r.id].human >= 0 ? 1 : 0 }));
      b.set(dbm().collection('classificacao').doc(k), { lg: c.lg, grp: c.grp, nome: L.name + (L.groups.length > 1 && L.groupNames ? ' (' + L.groupNames[c.grp] + ')' : ''), rows, semana: S.week, epoca: S.season });
    }
    const r = resumo(G, c, semanaJogada);
    vistos[o.uid] = { c, r, h };
    b.set(dbm().collection('treinadores').doc(o.uid), { titulos: (h.trophies || []).length, ultimo: { semana: semanaJogada, epoca: antes.season, jogo: r.jogo, pos: r.pos, de: r.de, pts: r.pts, propostas: resultados[o.uid] || [] }, jogoEm: FieldValue.serverTimestamp() }, { merge: true });
  });
  if (S.season > antes.season) { // acabou a época: histórico de campeões e contagem de épocas
    const hs = S.hist[S.hist.length - 1];
    if (hs) b.set(dbm().collection('historico').doc(String(hs.s)), { epoca: hs.s, campeoes: hs.champs, taças: hs.cups || [], treinadores: Object.keys(dono).map((id) => ({ club: +id, nome: dono[id].nome, club_nome: S.clubs[+id].name })) });
    Object.keys(dono).forEach((id) => b.set(dbm().collection('treinadores').doc(dono[id].uid), { epocas: FieldValue.increment(1) }, { merge: true }));
  }
  await b.commit();
  // notificações push (se a pessoa ativou)
  await Promise.all(Object.keys(vistos).map(async (uid) => {
    const tk = await dbm().collection('tok').doc(uid).get(); if (!tk.exists) return;
    const v = vistos[uid];
    try { await getMessaging().send({ token: tk.data().t, data: { title: v.c.name + ': ' + v.r.jogo, body: v.r.pos + 'º em ' + v.r.de + ' · ' + v.r.pts + ' pontos' }, webpush: { headers: { Urgency: 'normal', TTL: '86400' } } }); }
    catch (e) { if (e.code === 'messaging/registration-token-not-registered') await tk.ref.delete(); }
  }));
}

// um passo do mundo. Devolve um relatório (usado no registo e nos testes).
async function passo() {
  const mref = estado().doc('meta'), db = getFirestore();
  const meta = await db.runTransaction(async (tx) => {
    const m = await tx.get(mref), d = m.exists ? m.data() : null;
    if (d && d.ocupado && d.ocupado.toMillis() > Date.now() - 9 * 60e3) return 'ocupado';
    tx.set(mref, { ocupado: Timestamp.now() }, { merge: true });
    return d || null;
  });
  if (meta === 'ocupado') return { ok: false, motivo: 'já está a correr' };
  const t0 = Date.now(), G = motor(), avisos = [], resultados = {};
  try {
    const existia = await carregar(G, meta);
    const dono = await sincronizar(G, avisos), t1 = Date.now();
    await aplicarTaticas(G, dono); await aplicarPropostas(G, dono, resultados);
    const antes = { week: G.S.week, season: G.S.season };
    if (existia) G.endWeek(); // o primeiro passo só cria o mundo (não joga)
    const t2 = Date.now();
    await publicar(G, antes, dono, resultados);
    const w = await gravar(G, meta);
    return { ok: true, novo: !existia, semana: G.S.week, epoca: G.S.season, treinadores: G.S.humans.length, ...w, ms: { total: Date.now() - t0, carregar: t1 - t0, simular: t2 - t1 }, avisos };
  } catch (e) {
    await mref.set({ ocupado: null, erro: String(e && e.message || e).slice(0, 300) }, { merge: true }); throw e;
  }
}
exports._passo = passo;

// Todos os dias às 20:00 (Lisboa): 1 semana de jogo. Precisa de memória: o mundo tem ~10 MB em texto.
exports.mundoPasso = onSchedule({ region: REGION, schedule: 'every day 20:00', timeZone: 'Europe/Lisbon', memory: '2GiB', timeoutSeconds: 540, retryCount: 0 }, async () => {
  const r = await passo(); console.log('Mundo Livre passo:', JSON.stringify(r));
});
