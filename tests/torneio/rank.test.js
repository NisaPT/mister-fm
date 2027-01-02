// Testes do rank de pontos dos torneios online (v346). Correr: node --test tests/torneio/rank.test.js
const test = require('node:test'), assert = require('node:assert');
const R = require('../../functions/torneio-rank-core.js');
const C = require('../../functions/torneio-online-core.js');
const J = require('../../functions/torneio-online-jogo.js');
const G = require('../../functions/motor/engine.js');
const T0 = Date.parse('2027-01-10T21:00:00Z');
const vs = (p, r) => C.vencedor(p, r);

test('pontos de jogo: V3 E1 D0, só contas reais, IA não pontua', () => {
  const o = R.pontosRonda([['u:a', 'u:b'], ['u:c', 'i:1'], ['i:2', 'i:3']], [{ g: [2, 1] }, { g: [1, 1] }, { g: [4, 0] }], false, vs);
  assert.deepEqual(o.map((x) => [x.uid, x.pts, x.ia]), [['a', 3, false], ['b', 0, false], ['c', 1, true]]);
});
test('taça: não há empates; quem passa nos penáltis ganha', () => {
  const o = R.pontosRonda([['u:a', 'i:1']], [{ g: [1, 1], pen: 'f' }], true, vs);
  assert.equal(o[0].d, 1); assert.equal(o[0].pts, 0);
});
test('hat-trick e 3 assistências valem 2 cada', () => {
  const o = R.pontosRonda([['u:a', 'i:1']], [{ g: [5, 0], ht: [1, 0], ha: [1, 0] }], false, vs)[0];
  assert.equal(o.pts, 3); assert.equal(o.ptsHat, 4);
  assert.equal(R.aplicar({}, o, T0).dado, 7);
});
test('teto diário contra IA (30) e total (60); dia novo repõe', () => {
  let D = {}; const r = { v: 1, e: 0, d: 0, ht: 3, ha: 3, ia: true, opp: null, pts: 3, ptsHat: 12 };
  D = R.aplicar(D, r, T0).D; assert.equal(D.pts, 15); D = R.aplicar(D, r, T0).D; assert.equal(D.pts, 30); assert.equal(R.aplicar(D, r, T0).dado, 0);
  const H = { v: 1, e: 0, d: 0, ht: 3, ha: 3, ia: false, opp: 'x', pts: 3, ptsHat: 12 };
  let E = { dia: R.diaDe(T0), dTot: 55 }; assert.equal(R.aplicar(E, H, T0).dado, 5);
  assert.equal(R.aplicar(D, r, T0 + 86400e3).dado, 15);
});
test('teto por adversário real e mês', () => {
  let D = {}; const r = { v: 1, e: 0, d: 0, ht: 0, ha: 0, ia: false, opp: 'x', pts: 3, ptsHat: 0 };
  for (let i = 0; i < 4; i++) D = R.aplicar(D, r, T0 + i * 86400e3 * 0).D; // mesmo dia: teto diário 60 não atinge
  assert.equal(D.pts, 12); assert.equal(R.aplicar(D, r, T0).dado, 0); assert.equal(D.j, 4);
});
const jog = (ev, mv) => ({ j: [{ c: 'u:a', f: 'u:b', ev, mv }] });
const E = (tipo, n) => ({ tipo, reais: Array.from({ length: n }, (_, i) => ({ uid: i ? 'x' + i : 'a' })) });
const vis = (n) => { const o = {}; for (let i = 0; i < n; i++) o[i ? 'x' + i : 'a'] = 1; return o; };
const muitos = (tipo) => Array.from({ length: 5 }, () => ({ j: [{ c: 'u:a', f: 'i:1' }].concat(['x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7'].map((u) => ({ c: 'u:' + u, f: 'i:2' }))) }));
test('prémios de fim: taça 50/20; campeonato 100/50/25', () => {
  const jg = muitos('taca'), t = R.premiosFim(E('taca', 6), 'u:a', {}, { 'u:b': 4, 'u:c': 3, 'i:1': 4 }, jg, vis(6), 5);
  assert.equal(t.a.pts, 50); assert.equal(t.b.pts, 20); assert.ok(!t.c);
  const c = R.premiosFim(E('camp', 8), 'u:a', { 'u:a': 1, 'u:b': 2, 'u:c': 3, 'u:d': 4 }, {}, jg, vis(8), 5);
  assert.deepEqual([c.a.pts, c.b.pts, c.c.pts, c.d], [100, 50, 25, undefined]);
});
test('mínimos: taça 5 contas, campeonato 8, só visíveis e com metade das rondas', () => {
  const jg = muitos('taca');
  assert.deepEqual(R.premiosFim(E('taca', 6), 'u:a', {}, {}, jg, vis(4), 5), {}, 'só 4 visíveis');
  assert.deepEqual(R.premiosFim(E('camp', 8), 'u:a', {}, {}, jg, vis(7), 5), {}, 'camp precisa de 8');
  assert.deepEqual(R.premiosFim(E('camp', 8), 'u:a', {}, {}, jg, vis(8), 14), {}, 'campeonato: metade de 14 rondas = 7, só jogaram 5');
  assert.ok(R.premiosFim(E('taca', 6), 'u:a', {}, { 'u:b': 4 }, jg, vis(6), 5).a === undefined && R.premiosFim(E('taca', 6), 'u:a', {}, { 'u:b': 4 }, jg, vis(6), 5).b.pts === 20, 'taça: 1 ronda basta');
});
test('melhor marcador / assistente / homem do jogo: 10; mínimo 2 na taça e 4 no campeonato; empates levam todos; IA não', () => {
  const ev = [{ t: 'g', s: 0, n: 'A', a: 'B' }, { t: 'g', s: 0, n: 'A', a: 'B' }, { t: 'g', s: 1, n: 'Z', a: 'Y' }, { t: 'g', s: 1, n: 'Z' }];
  const jg = [jog(ev, { s: 0, n: 'A' }), jog([], { s: 0, n: 'A' })].concat(muitos('taca'));
  const p = R.premiosFim(E('taca', 6), null, {}, {}, jg, vis(6), 5);
  assert.deepEqual(p.a.campos.sort(), ['ass', 'mar', 'mvp']); assert.equal(p.a.pts, 30);
  assert.deepEqual(p.b.campos, ['mar']); assert.equal(p.b.pts, 10); // empate a 2 golos: ambos levam, sem desempate
  assert.ok(!R.premiosFim(E('camp', 8), null, {}, {}, jg, vis(8), 5).a, 'campeonato exige 4');
  const i = R.premiosFim(E('taca', 6), null, {}, {}, muitos('taca').concat([{ j: [{ c: 'i:1', f: 'u:b', ev: [{ t: 'g', s: 0, n: 'K' }, { t: 'g', s: 0, n: 'K' }] }] }]), vis(6), 5);
  assert.deepEqual(i, {});
});
test('teto mensal de prémios: 300 pontos; o troféu conta na mesma', () => {
  let D = R.premio({}, T0, 100, 'tit'); D = R.premio(D, T0, 100, 'tit'); D = R.premio(D, T0, 100, 'tit'); D = R.premio(D, T0, 100, 'tit');
  assert.equal(D.pts, 300); assert.equal(D.tit, 4);
  assert.equal(R.premio(D, T0 + 40 * 86400e3, 50).pts, 350);
});
test('visível só com 5 jogos e 24 h', () => {
  assert.ok(!R.visivel({ j: 4, desde: T0 - 99 * 3600e3 }, T0)); assert.ok(!R.visivel({ j: 9, desde: T0 - 3600e3 }, T0)); assert.ok(R.visivel({ j: 5, desde: T0 - 25 * 3600e3 }, T0));
});
test('motor: um jogo devolve ht, ha e homem do jogo; resolverRonda devolve rank', () => {
  const pool = J.poolIA(G), a = pool.filter((p) => p.esc === 'E3').slice(0, 2), A = J.retratoIA(G, a[0].id), B = J.retratoIA(G, a[1].id);
  const r = J.jogar(G, A, B, 'teste|rank', false);
  assert.equal(r.ht.length, 2); assert.equal(r.ha.length, 2); assert.ok(r.mv && (r.mv.s === 0 || r.mv.s === 1) && r.mv.n);
  assert.equal(r.cf[0], r.ht[0] + r.ha[0]);
});
