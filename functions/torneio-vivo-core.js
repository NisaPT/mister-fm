// Mister – Torneio Jovem AO VIVO (v207), parte pura: não toca no Firestore. Parecer da Sofia: functions/../mister/sofia/PARECER-JOGO-NO-SERVIDOR.md.
// Regras de ouro:
//  - o telemóvel só manda DECISÕES (substituição, formação, mentalidade, instrução); nunca resultados, minutos nem jogadores de fora;
//  - a semente de cada jogo é secreta e aleatória (só o servidor a conhece); o telemóvel só recebe os lances até ao minuto que o RELÓGIO DO SERVIDOR já permite;
//  - cada decisão é carimbada com o tempo do servidor e vale daí para a frente (nada retroativo, nada de pré-visualizar);
//  - o plantel vem de uma fotografia tirada pelo servidor no início da sessão (a mesma fotografia serve para refazer o jogo, mesmo que o mundo já tenha avançado);
//  - o resultado e os pontos saem sempre do servidor, uma vez por dia (o motor aplica os tetos de sempre: tjAplicarVivo).
// O jogo refaz-se do início a cada pedido (≈90 passos, milissegundos) a partir da semente e da lista de decisões, por isso não há estado do motor guardado nem fugido.
const PACE_MS = 1200;      // 1 minuto de jogo = 1,2 s reais (um jogo ≈ 2 min; os 4 jogos ≈ 8 min)
const INTERVALO = 8;       // o intervalo dura 8 «ticks» (≈ 10 s) em que se pode decidir
const ESPERA_TICKS = 20;   // pausa entre jogos (≈ 24 s) para ver o resultado e mudar o onze
const MAX_DEC = 30;        // decisões por jogo
const MAX_TAT = 6;         // mudanças de formação/mentalidade/instruções por jogo (teto igual para todos; Pedro)
const MIN_ENTRE_DEC_MS = 2000;
const N_JOGOS = 4;
const INS_VALIDAS = ['press', 'width', 'tempo', 'line', 'pass'];

let _mundo = null;
// Mundo «de bancada» (cache por instância): só serve para o motor ter clubes e tabelas a que se agarrar; os jogadores vêm sempre da fotografia da sessão.
function bancada(G) {
  if (!_mundo || _mundo.G !== G) { G.seedRnd('torneio-vivo-bancada'); try { G.newWorld(); } finally { G.seedRnd(null); } _mundo = { G, pronto: true }; }
  return G;
}
const clone = (o) => JSON.parse(JSON.stringify(o));

// ---- fotografia (feita com o mundo real carregado) ----
function fotografar(G, hIdx, dia, ini, semente) {
  const S = G.S, h = S.humans[hIdx], c = h && S.clubs[h.club];
  if (!c) throw new Error('sem clube');
  const info = G.tjInfo(hIdx, dia);
  if (!info || !info.ok) throw new Error('jovens a menos');
  if (info.done) throw new Error('já jogado');
  G.seedRnd('tjv|' + semente + '|opp');
  const opp = [], excl = [];
  try { for (let g = 0; g < N_JOGOS; g++) { const o = G.yOppPick(c, excl); if (o) { opp.push(o.id); excl.push(o.id); } else opp.push(-1); } } finally { G.seedRnd(null); }
  const ids = [c.id].concat(opp.filter((x) => x >= 0).filter((x, i, a) => a.indexOf(x) === i));
  const jogadores = {}, clubes = {};
  ids.forEach((id) => {
    const k = S.clubs[id]; clubes[id] = { id: k.id, name: k.name, rep: k.rep };
    G.escList(id, G.JUN).forEach((p) => { jogadores[p.id] = clone(p); });
  });
  const f = ini && G.fmtOk(ini.form, G.JUN) ? ini.form : null;
  const meus = Object.keys(jogadores).filter((id) => jogadores[id].club === c.id).map(Number);
  const st = ini && Array.isArray(ini.starters) ? ini.starters.filter((id) => Number.isInteger(id) && meus.indexOf(id) >= 0).filter((x, i, a) => a.indexOf(x) === i).slice(0, G.escFmt().n) : [];
  return { dia, club: c.id, semana: S.week, epoca: S.season, opp, clubes, jogadores, form: f, starters: st.length === G.escFmt().n ? st : [], seeds: [0, 1, 2, 3].map((g) => semente + '|' + g), jogo: 0, t0: null, dec: [[], [], [], []], res: [] };
}

// ---- reconstrução de um jogo ----
function montar(G, sess, jogo) {
  bancada(G);
  const S = G.S, cid = sess.club, oid = sess.opp[jogo];
  Object.keys(sess.jogadores).forEach((id) => { S.players[id] = clone(sess.jogadores[id]); });
  Object.keys(sess.clubes).forEach((id) => { const k = S.clubs[id], x = sess.clubes[id]; k.name = x.name; k.rep = x.rep; k.tac = Object.assign({}, k.tac, { sp: { pen: -1, fk: -1, cor: -1 } }); });
  // jogadores da bancada que pertençam a estes clubes e não estejam na fotografia saem (senão entravam no onze)
  Object.keys(S.players).forEach((id) => { const p = S.players[id]; if (p && !sess.jogadores[id] && (p.club === cid || p.club === oid)) p.club = -1; });
  S.week = sess.semana;
  G.buildIndex(); // o motor guarda listas de jogadores por clube: refazer depois de mexer nos jogadores
  G.seedRnd(sess.seeds[jogo]);
  const c = S.clubs[cid], o = oid >= 0 ? S.clubs[oid] : null;
  if (!o) throw new Error('sem adversário');
  const f = { h: c.id, a: o.id, comp: 'YT', w: S.week, ko: true, n: true, yt: true };
  const M = new G.LiveMatch(f, [G.ySide(c, 0, sess.form, sess.starters), G.ySide(o, -1)]), nb = G.escFmt().nb;
  M.subsLeft = [nb, nb];
  return M;
}

// aplica uma decisão já limpa; devolve true se foi aceite
function aplicar(G, M, d) {
  const lado = 0;
  if (d.t === 'sub') {
    const out = M.on[lado].filter((x) => x.p && x.p.id === d.out)[0], inn = M.bench[lado].filter((p) => p.id === d.in)[0];
    if (!out || !inn || M.subsLeft[lado] <= 0 || M.done) return false;
    return !!M.sub(lado, out.p, inn, M.min);
  }
  if (d.t === 'form') { if (!G.fmtOk(d.v, G.JUN) || M.form[lado] === d.v || M.done) return false; M.setForm(lado, d.v); return true; }
  if (d.t === 'ment') { if (['def', 'bal', 'att'].indexOf(d.v) < 0 || M.ment[lado] === d.v || M.done) return false; M.setMent(lado, d.v); return true; }
  if (d.t === 'ins') { if (INS_VALIDAS.indexOf(d.k) < 0 || ![0, 1, 2].includes(d.v) || M.ins[lado][d.k] === d.v || M.done) return false; M.setIns(lado, d.k, d.v); return true; }
  return false;
}

// refaz o jogo até ao tick T (T = ticks de relógio já decorridos). Devolve {M, tick, esperar}
function correr(G, sess, jogo, T) {
  const M = montar(G, sess, jogo), decs = sess.dec[jogo] || [];
  let tick = 0, intervalo = 0, di = 0, gard = 0;
  const aplicarAte = (k) => { while (di < decs.length && decs[di].k <= k) { aplicar(G, M, decs[di]); di++; } };
  try {
    while (tick < T && !M.done && gard++ < 2000) {
      aplicarAte(tick);
      tick++;
      if (intervalo > 0) { intervalo--; continue; }
      M.step();
      if (M.pauseReq === 'inj') { M.forceSub(M.injSide, M.injP, M.min); M.injP = null; }
      if (M.pauseReq === 'ht') intervalo = INTERVALO;
      M.pauseReq = null;
    }
    aplicarAte(tick);
  } finally { G.seedRnd(null); }
  return { M, tick };
}

// ---- tempo ----
function ticksDecorridos(t0Ms, agoraMs) { return t0Ms == null ? 0 : Math.max(0, Math.floor((agoraMs - t0Ms) / PACE_MS)); }

// o que o telemóvel pode ver do jogo no tick T: lances (a partir de «desde»), minuto, placar, o seu onze e banco. Nunca o resultado final antes de o jogo acabar nem estado interno do motor.
function vista(G, sess, jogo, T, desde) {
  const { M } = correr(G, sess, jogo, T), min = M.min;
  const lances = M.log.slice(Math.max(0, desde | 0), (desde | 0) + 400).map((l, i) => ({ i: (desde | 0) + i, m: l.m, t: l.t, c: l.c, s: l.s, k: l.k, p: l.p, q: l.q }));
  const nome = (p) => (p ? G.pname(p) : '');
  const v = {
    jogo, min, feito: !!M.done, placar: M.score.slice(), n: M.log.length, lances,
    casa: M.side[0].name, fora: M.side[1].name,
    onze: M.on[0].map((x) => ({ id: x.p ? x.p.id : -1, n: nome(x.p), slot: x.slot, pos: x.p ? x.p.pos : '' })),
    banco: M.bench[0].map((p) => ({ id: p.id, n: nome(p), pos: p.pos })),
    subs: M.subsLeft[0], form: M.form[0], ment: M.ment[0], ins: Object.assign({}, M.ins[0]),
  };
  if (M.done) { const r = resultado(G, M); v.pens = M.pens ? M.pens.txt : null; v.gf = r.gf; v.ga = r.ga; }
  return v;
}

// resultado e pontos de um jogo acabado: 1 por jogar + 1 se marcou, assistiu ou foi o homem do jogo (como no Torneio Jovem normal); máx. 2 por jogo
function resultado(G, M) {
  const pts = {};
  Object.keys(M.played[0]).forEach((id) => { pts[id] = 1; });
  const extra = {};
  (M.ev || []).forEach((e) => { if (e.t === 'g' && e.side === 0) { extra[e.p] = 1; if (e.as != null) extra[e.as] = 1; } });
  let bm = null;
  [0, 1].forEach((s) => Object.keys(M.played[s]).forEach((id) => { const v = (M.rt[id] == null ? 6 : M.rt[id]) + (M.score[s] > M.score[1 - s] ? 0.15 : 0); if (!bm || v > bm.v) bm = { id: +id, v, s }; }));
  if (bm && bm.s === 0) extra[bm.id] = 1;
  Object.keys(extra).forEach((id) => { if (pts[id] != null) pts[id] = Math.min(2, pts[id] + 1); });
  const pn = M.pens ? M.pens.w === M.side[0].id : M.score[0] > M.score[1];
  return { o: M.side[1].name, gf: M.score[0], ga: M.score[1], pts, venceu: pn };
}

// limpa e valida uma decisão vinda do telemóvel (campos desconhecidos ignorados)
function limparDecisao(d) {
  if (!d || typeof d !== 'object') return null;
  if (d.t === 'sub') return Number.isInteger(d.out) && Number.isInteger(d.in) ? { t: 'sub', out: d.out, in: d.in } : null;
  if (d.t === 'form') return typeof d.v === 'string' && d.v.length < 40 ? { t: 'form', v: d.v } : null;
  if (d.t === 'ment') return typeof d.v === 'string' ? { t: 'ment', v: d.v } : null;
  if (d.t === 'ins') return typeof d.k === 'string' && Number.isInteger(d.v) ? { t: 'ins', k: d.k, v: d.v } : null;
  return null;
}
const ehTatica = (d) => d.t !== 'sub';

module.exports = { PACE_MS, INTERVALO, ESPERA_TICKS, MAX_DEC, MAX_TAT, MIN_ENTRE_DEC_MS, N_JOGOS, fotografar, correr, vista, resultado, aplicar, limparDecisao, ehTatica, ticksDecorridos };
