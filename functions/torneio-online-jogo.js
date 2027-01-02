// Mister – Torneios online (v246), jogo no servidor. Usa o motor (functions/motor) com um mundo «de bancada»: os jogadores vêm sempre
// dos retratos congelados (já validados em torneio-online-core.js); nada do solo é tocado. Sem lesões, cartões nem dinheiro nas contas.
const C = require('./torneio-online-core');
const RK = require('./torneio-rank-core');
const BASE = 9000000;

// mundo de bancada (por motor): só serve para o motor ter dois clubes e um jogador-modelo
function bancada(G) {
  if (G._tojPronto) return G;
  G.seedRnd('torneio-online-bancada'); try { G.newWorld(); } finally { G.seedRnd(null); }
  G._tojPronto = true; return G;
}
const opcoes = (G) => ({ formacoes: G.FORMATIONS, talentos: G.TAL });

// retrato de um clube da bancada (equipas de IA): onze automático
function retratoIA(G, id) {
  bancada(G);
  const S = G.S, c = S.clubs[id], sq = (S._sq[id] || []).slice();
  if (!c || sq.length < C.LIM.pmin) return null;
  G.autoLineup(c);
  const jog = sq.sort((a, b) => b.ca - a.ca).slice(0, C.LIM.pmax).map((p) => ({ id: p.id, fn: p.fn, ln: p.ln, nat: p.nat, pos: p.pos, ca: p.ca, pa: p.pa, age: p.age, tal: p.tal }));
  const ids = {}; jog.forEach((j) => { ids[j.id] = 1; });
  const xi = c.tac.xi.filter((x) => ids[x]);
  if (xi.length !== c.tac.xi.length) return null;
  // v279b: o Firestore recusa `undefined` (ex.: jogador sem talento); a ida e volta por JSON tira todos os campos indefinidos
  return JSON.parse(JSON.stringify({ clube: c.name, form: c.tac.form, ment: c.tac.ment || 'bal', ins: c.tac.ins || {}, xi, subs: (c.tac.subs || []).filter((x) => ids[x]), jogadores: jog }));
}
// todas as equipas de IA com força suficiente: [{ id, esc, media }]
function poolIA(G) {
  bancada(G);
  const out = [];
  G.S.clubs.forEach((c) => {
    if (c.isB) return;
    const sq = (G.S._sq[c.id] || []).slice().sort((a, b) => b.ca - a.ca);
    if (sq.length < 16) return;
    if (!retratoIA(G, c.id)) return; // v279: clubes cujo retrato de IA seria inválido ficam fora (antes um só destes fazia falhar o arranque da edição inteira)
    const media = sq.slice(0, 11).reduce((s, p) => s + p.ca, 0) / 11;
    out.push({ id: c.id, esc: C.escalaoDe(media), media });
  });
  return out;
}

// joga um jogo entre dois retratos limpos. ko = true: se empatar, há penáltis. Devolve { g: [casa, fora], pen: 'c'|'f'|null }
function jogar(G, A, B, semente, ko) {
  bancada(G);
  const S = G.S, cl = S.clubs.filter((c) => !c.isB).slice(0, 2), lados = [A, B], modelo = JSON.parse(JSON.stringify(Object.values(S.players).filter((p) => p.club >= 0)[0]));
  const movidos = [], antes = cl.map((c) => ({ name: c.name, tac: c.tac }));
  cl.forEach((c) => { Object.values(S.players).forEach((p) => { if (p.club === c.id) { movidos.push([p, p.club]); p.club = -1; } }); });
  const criados = [];
  lados.forEach((R, s) => {
    const mapa = {};
    R.jogadores.forEach((j, i) => {
      const id = BASE + s * 1000 + i; mapa[j.id] = id; criados.push(id);
      const p = Object.assign({}, modelo, { id, fn: j.fn, ln: j.ln, nat: j.nat || modelo.nat, pos: j.pos, ca: j.ca, pa: j.pa, age: j.age, club: cl[s].id, fit: 100, mor: 70, inj: 0, sus: 0, ylw: 0, rust: 0, call: -1, pf: [0, 0, 0, 0, 0, 0, 0] });
      if (j.tal) p.tal = Object.assign({}, j.tal); else delete p.tal;
      S.players[id] = p;
    });
    cl[s].name = R.clube;
    cl[s].tac = Object.assign({}, cl[s].tac, { form: R.form, ment: R.ment, ins: Object.assign({}, R.ins), xi: R.xi.map((x) => mapa[x]), subs: R.subs.map((x) => mapa[x]), pi: {}, sp: { pen: -1, fk: -1, cor: -1 }, auto: false });
  });
  G.buildIndex();
  let r;
  try {
    G.seedRnd('toj|' + semente);
    const f = { h: cl[0].id, a: cl[1].id, comp: 'TOJ', w: S.week, ko: !!ko, n: true };
    const M = new G.LiveMatch(f, [cl[0], cl[1]]);
    for (let g = 0; !M.done && g < 6000; g++) { M.step(); if (M.pauseReq === 'inj') { M.forceSub(M.injSide, M.injP, M.min); M.injP = null; } M.pauseReq = null; }
    if (!M.done) throw new Error('jogo não acabou');
    r = { g: M.score.slice(), pen: M.pens ? (M.pens.w === cl[0].id ? 'c' : 'f') : null };
    // v275: golos e cartões (quem, quando, assistência) para «Ver jogo» e para os marcadores do torneio. Nomes lidos antes de apagar os jogadores de bancada.
    const nm = (id) => { const p = id != null && S.players[id]; return p ? (p.fn ? p.fn.charAt(0) + '. ' : '') + p.ln : null; };
    const ev = []; (M.ev || []).forEach((e) => { if (e.t === 'g' || e.t === 'y' || e.t === 'r') { const o = { t: e.t, s: e.side ? 1 : 0, m: e.min, n: nm(e.p) }; if (e.t === 'g' && e.as != null && nm(e.as)) o.a = nm(e.as); ev.push(o); } });
    ev.sort((x, y) => x.m - y.m); if (ev.length) r.ev = ev;
    // v321: cofres de evento: hat-tricks e jogadores com 3 assistências de cada lado (por id, antes de apagar os jogadores de bancada)
    const gN = [{}, {}], aN = [{}, {}]; (M.ev || []).forEach((e) => { if (e.t !== 'g') return; const sd = e.side ? 1 : 0; gN[sd][e.p] = (gN[sd][e.p] || 0) + 1; if (e.as != null) aN[sd][e.as] = (aN[sd][e.as] || 0) + 1; });
    // v346: rank de pontos: hat-tricks e 3 assistências por lado (separados) e «homem do jogo» (mesma fórmula do motor: nota + 0,15 se o lado venceu; nome lido já)
    r.ht = [0, 1].map((sd) => Object.values(gN[sd]).filter((n) => n >= 3).length); r.ha = [0, 1].map((sd) => Object.values(aN[sd]).filter((n) => n >= 3).length);
    { let bm = null; [0, 1].forEach((sd) => { Object.keys(M.played[sd] || {}).forEach((id) => { const v = (M.rt[id] == null ? 6 : M.rt[id]) + (M.score[sd] > M.score[1 - sd] ? 0.15 : 0); if (!bm || v > bm.v) bm = { id: +id, v, s: sd }; }); }); if (bm && nm(bm.id)) r.mv = { s: bm.s, n: nm(bm.id) }; }
    r.cf = [0, 1].map((sd) => Object.values(gN[sd]).filter((n) => n >= 3).length + Object.values(aN[sd]).filter((n) => n >= 3).length);
  } finally {
    G.seedRnd(null);
    criados.forEach((id) => { delete S.players[id]; });
    movidos.forEach((m) => { m[0].club = m[1]; }); cl.forEach((c, i) => { c.name = antes[i].name; c.tac = antes[i].tac; });
    G.buildIndex();
  }
  return r;
}

// joga a ronda E.ronda de uma edição. E = documento da edição, eq = { chave: { retrato } }. Devolve o que se grava: { up, fim, campeao, lugar, elim }.
function resolverRonda(G, id, E, eq) {
  const r = E.ronda, pares = C.aPares(E.rondas[r]), ko = E.tipo === 'taca';
  const res = pares.map((p, i) => {
    const A = eq[p[0]], B = eq[p[1]]; if (!A || !B) throw new Error('equipa em falta ' + p.join(' x '));
    return jogar(G, A.retrato, B.retrato, id + '|' + r + '|' + i, ko);
  });
  const jogadas = (E.jogadas || []).concat([C.deJogada(pares, res)]), up = { jogadas, ronda: r + 1 }, elim = Object.assign({}, E.elim || {});
  let fim = false, campeao = null; const lugar = {};
  if (ko) {
    const prox = C.proximaTaca(pares, res);
    pares.forEach((p, i) => { const w = C.vencedor(p, res[i]); p.forEach((k) => { if (k !== w) elim[k] = r; }); });
    if (prox) up.rondas = E.rondas.concat([C.dePares(prox)]); else { fim = true; campeao = C.vencedor(pares[0], res[0]); }
  } else if (r + 1 >= C.TIPOS.camp.rondas) {
    fim = true; const t = C.tabela(E.equipas, jogadas.map(C.aJogada)); campeao = t[0].e; t.forEach((x, i) => { lugar[x.e] = i + 1; });
  }
  up.elim = elim; up.fim = fim; if (fim) up.campeao = campeao;
  // v346: rank de pontos: resultado e hat-tricks desta ronda por conta real; no fim, os prémios do torneio (só com humanos suficientes)
  const rank = RK.pontosRonda(pares, res, ko, C.vencedor); // os prémios de fim calculam-se na transação (precisam de saber quem já está visível no rank)
  const fimDados = fim ? { campeao, lugar, elim, jogadas, nRondas: ko ? C.TIPOS.taca.rondas : C.TIPOS.camp.rondas } : null;
  return { up, fim, campeao, lugar, elim, cofres: C.cofresDaRonda(pares, res, id, r), rank, fimDados };
}

module.exports = { resolverRonda, bancada, opcoes, retratoIA, poolIA, jogar };
