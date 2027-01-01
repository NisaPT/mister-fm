// v291: cofres de evento (3 dias). Testa o motor: relógio, fontes, teto, sorteio selado, limites mensais, abertura única, data a andar para trás e saves antigos.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '../../src');
const d = fs.readFileSync(dir + '/data.js', 'utf8'), e = fs.readFileSync(dir + '/engine.js', 'utf8');
function mk(t0) {
  const clock = { t: t0 }; class D extends Date { constructor(...a) { super(...(a.length ? a : [clock.t])); } static now() { return clock.t; } }
  const ctx = { console, Math, Date: D, JSON, performance: { now: () => clock.t } }; vm.createContext(ctx);
  vm.runInContext(d + ';' + e.replace('if (typeof module', '//') + ';this.G=G;', ctx);
  const G = ctx.G; G.newGame([{ name: 'T', club: 40, color: 0 }]); return { G, clock, S: G.S, h: G.S.humans[0], c: G.S.clubs[G.S.humans[0].club] };
}
const DAY = 864e5, T0 = 20700 * DAY + 3600e3; // evento (20700/3 = 6900), dia UTC 20700
let nid = 0;
function jogo(X, o) { // jogo oficial já jogado do clube humano: o = {gf, ga, away, comp, ev}
  o = o || {}; const f = { h: o.away ? 9 : X.c.id, a: o.away ? X.c.id : 9, comp: o.comp || 'L', hg: 0, ag: 0, n: false, done: true };
  const gf = o.gf || 0, ga = o.ga || 0; f.hg = o.away ? ga : gf; f.ag = o.away ? gf : ga;
  const s = o.away ? 1 : 0, xi = [[], []], ev = (o.ev || []).concat(Array.from({ length: gf }, (_, i) => ({ t: 'g', side: s, min: 50 + i, p: 1000 + i })));
  xi[s] = o.xi || []; X.G.evMatch(f, { ev, xi, subsUsed: [[], []] }); return f;
}
test('relógio: evento = dia UTC ÷ 3, 8 formatos em ciclo de 24 dias, capa do mês', () => {
  const X = mk(T0), T = X.G.evTema(X.G.evNow());
  assert.strictEqual(X.G.evNow(), 6900); assert.strictEqual(T.fmt, 6900 % 8);
  assert.strictEqual(X.G.evTema(6908).fmt, T.fmt); assert.ok(T.mes && T.cos);
  assert.strictEqual(T.fim - T.ini, 3 * DAY);
});
test('2 jogos oficiais = 1 cofre; só 1 por fonte; teto de 3; treino e juniores não contam', () => {
  const X = mk(T0); jogo(X, { comp: 'YT', gf: 1 }); jogo(X, { comp: 'TR' });
  assert.strictEqual(X.G.evInfo(X.h).g, 0);
  jogo(X); assert.strictEqual(X.G.evInfo(X.h).v.length, 0); jogo(X);
  assert.strictEqual(X.G.evInfo(X.h).v.length, 1); jogo(X); jogo(X); assert.strictEqual(X.G.evInfo(X.h).v.length >= 1, true);
  // hat-trick dá o 3.º; depois do teto nada mais
  jogo(X, { gf: 3, ev: [] }); const ht = X.h.ev; ht.ht = 0; X.G.evMatch({ h: X.c.id, a: 9, comp: 'L', hg: 3, ag: 0, done: true }, { ev: [1, 2, 3].map(m => ({ t: 'g', side: 0, min: m, p: 77 })), xi: [[], []], subsUsed: [[], []] });
  assert.ok(X.G.evInfo(X.h).v.length <= 3);
  for (let i = 0; i < 6; i++) jogo(X, { gf: 4 }); assert.ok(X.G.evInfo(X.h).n <= 3 && X.G.evInfo(X.h).v.length <= 3);
});
test('sorteio selado e abertura única (repetir não dá nada)', () => {
  const X = mk(T0); jogo(X); jogo(X); const v = X.G.evInfo(X.h).v[0]; assert.ok(v && v.id && v.k);
  const bal = X.c.bal, pts = X.G.invOf ? 0 : 0, r = X.G.evOpen(0, v.id); assert.ok(r.ok);
  const bal2 = X.c.bal, r2 = X.G.evOpen(0, v.id); assert.strictEqual(r2.ok, false); assert.strictEqual(X.c.bal, bal2);
  assert.strictEqual(X.G.evInfo(X.h).v.length, 0);
});
test('probabilidades por cofre perto de 43/28/14/4/9/2 % (sem limites)', () => {
  const X = mk(T0), cont = { din: 0, pts: 0, rel: 0, cos: 0, cx: 0, moe: 0 }, N = 6000; X.G.evInfo(X.h);
  for (let i = 0; i < N; i++) { const E = X.h.ev; E.n = 0; E.g = 1; E.v = []; E.cos = {}; E.mo = { ym: E.mo.ym, dn: 0, pts: 0, moe: 0, rel: 0 }; E.id = X.G.evNow(); jogo(X); const v = E.v[0]; if (v) cont[v.k]++; }
  const tot = Object.values(cont).reduce((a, b) => a + b, 0), pc = k => 100 * cont[k] / tot;
  assert.ok(Math.abs(pc('din') - 43) < 3 && Math.abs(pc('pts') - 28) < 3 && Math.abs(pc('rel') - 14) < 2.5 && Math.abs(pc('cos') - 4) < 2 && Math.abs(pc('cx') - 9) < 2 && Math.abs(pc('moe') - 2) < 1.2, JSON.stringify(cont));
});
test('limites mensais: nunca passa de 50 pontos, 2 Relógios, 20 moedas, 1 semana de TV', () => {
  const X = mk(T0); const E0 = X.G.evInfo(X.h); const E = X.h.ev; let rel = 0, pts = 0, moe = 0, dn = 0;
  for (let i = 0; i < 300; i++) { E.n = 0; E.g = 1; jogo(X); const v = E.v[E.v.length - 1]; E.v.length = 0; E.cos = {}; if (v.k === 'rel') rel++; if (v.k === 'pts') pts += v.v; if (v.k === 'moe') moe += v.v; if (v.k === 'din') dn += v.d; }
  assert.ok(rel <= 2 && pts <= 50 && moe <= 20 && dn <= 100, JSON.stringify({ rel, pts, moe, dn }));
});
test('moedas entram pela tabela MM_USOS; relógio do aparelho a andar para trás não dá cofres', () => {
  const X = mk(T0); assert.ok(X.G.MM_USOS.some(u => u.k === 'vault' && u.d === 'in' && u.v === 20));
  X.h.ev = null; X.G.evInfo(X.h); X.h.ev.v.push({ id: 'x1', ev: 6900, src: 'jg', k: 'moe', v: 20, d: 0, ym: '2026-12' }); const m0 = X.G.mmOf(X.h); X.G.evOpen(0, 'x1'); assert.strictEqual(X.h.mm, m0 + 20);
  X.clock.t = T0 - 9 * DAY; jogo(X); jogo(X); assert.strictEqual(X.h.ev.v.length, 0, 'data anterior não dá cofres');
});
test('cofre expira 3 dias depois do fim do evento; save antigo sem h.ev funciona', () => {
  const X = mk(T0); delete X.h.ev; jogo(X); jogo(X); assert.strictEqual(X.h.ev.v.length, 1);
  X.clock.t = T0 + 3 * DAY; assert.strictEqual(X.G.evInfo(X.h).v.length, 1, 'ainda vale no evento seguinte');
  X.clock.t = T0 + 6 * DAY; assert.strictEqual(X.G.evInfo(X.h).v.length, 0, 'expirou');
  assert.strictEqual(X.G.evInfo(X.h).g, 0);
});
test('v321: 1 cofre por hat-trick (não só o 1.º do evento) sem gastar o teto de 3; teto extra de 10', () => {
  const X = mk(T0), ht = (p) => X.G.evMatch({ h: X.c.id, a: 9, comp: 'L', hg: 3, ag: 0, done: true }, { ev: [1, 2, 3].map(m => ({ t: 'g', side: 0, min: m, p })), xi: [[], []], subsUsed: [[], []] });
  ht(77); ht(78); ht(79); assert.strictEqual(X.G.evInfo(X.h).v.length, 4, '3 hat-tricks + 1 cofre dos 2 jogos'); assert.strictEqual(X.G.evInfo(X.h).n, 1, 'só o dos 2 jogos gasta o teto normal');
  // dois jogadores com hat-trick no mesmo jogo = 2 cofres
  X.G.evMatch({ h: X.c.id, a: 9, comp: 'L', hg: 6, ag: 0, done: true }, { ev: [1, 2, 3].map(m => ({ t: 'g', side: 0, min: m, p: 1 })).concat([4, 5, 6].map(m => ({ t: 'g', side: 0, min: m, p: 2 }))), xi: [[], []], subsUsed: [[], []] });
  assert.strictEqual(X.G.evInfo(X.h).v.length, 6);
  for (let i = 0; i < 12; i++) ht(80 + i); assert.strictEqual(X.G.evInfo(X.h).ht, 17, 'v337: sem teto, todos dão cofre'); assert.strictEqual(X.G.evInfo(X.h).x, 0);
});
test('v321: cofres dos torneios online entram uma só vez e o treino continua a não contar', () => {
  const X = mk(T0), it = [{ id: 'a|1', why: 'x' }, { id: 'a|2', why: 'y' }];
  assert.strictEqual(X.G.evOnline(0, it).ack.join(), 'a|1,a|2'); assert.strictEqual(X.G.evInfo(X.h).v.length, 2);
  const R2 = X.G.evOnline(0, it); assert.strictEqual(R2.ack.join(), 'a|1,a|2'); assert.strictEqual(R2.nv, 0, 'sem aviso repetido'); assert.strictEqual(X.G.evInfo(X.h).v.length, 2, 'repetir não duplica');
});
test('v337: hat-trick dá SEMPRE cofre, mesmo com 5 extras já ganhos; sem mensagem de cofre perdido', () => {
  const X = mk(T0); X.G.evInfo(X.h); const n0 = X.h.msgs ? X.h.msgs.length : 0;
  for (let i = 0; i < 12; i++) X.G.evMatch({ h: X.c.id, a: 9, comp: 'L', hg: 3, ag: 0, done: true }, { ev: [1, 2, 3].map(m => ({ t: 'g', side: 0, min: m, p: 77 })), xi: [[], []], subsUsed: [[], []] });
  const I = X.G.evInfo(X.h); assert.strictEqual(I.ht, 12); assert.strictEqual(I.v.filter(v => v.src === 'ht').length, 12); assert.strictEqual(I.x, 0);
  assert.ok(!JSON.stringify(X.h.msgs || X.S.msgs || []).includes('Cofre extra perdido'));
  // torneios online continuam com teto de 5 por evento (ficam à espera no servidor, não se perdem)
  const r = X.G.evOnline(0, Array.from({ length: 7 }, (_, i) => ({ id: 't' + i, why: 'x' }))); assert.strictEqual(r.nv, 5); assert.strictEqual(r.cheio, 2); assert.strictEqual(r.ack.length, 5);
});
