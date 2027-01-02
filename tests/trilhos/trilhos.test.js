// v349: trilhos de carreira (vitórias, golos, assistências). Testa o motor: sobe, desce, piso 0, degrau paga 1 vez, exclusões e saves antigos.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '../../src');
const d = fs.readFileSync(dir + '/data.js', 'utf8'), e = fs.readFileSync(dir + '/engine.js', 'utf8');
function mk() {
  const ctx = { console, Math, Date, JSON, performance: { now: () => Date.now() } }; vm.createContext(ctx);
  vm.runInContext(d + ';' + e.replace('if (typeof module', '//') + ';this.G=G;', ctx);
  const G = ctx.G; G.newGame([{ name: 'T', club: 40, color: 0 }]); return { G, S: G.S, h: G.S.humans[0], c: G.S.clubs[G.S.humans[0].club] };
}
// jogo oficial do clube humano: gf/ga, af = assistências da equipa, aa = do adversário
function jogo(X, o) {
  o = o || {}; const opp = o.opp != null ? o.opp : 9, s = o.away ? 1 : 0, gf = o.gf || 0, ga = o.ga || 0;
  const f = { h: s ? opp : X.c.id, a: s ? X.c.id : opp, comp: o.comp || 'L', hg: s ? ga : gf, ag: s ? gf : ga, n: false, done: true, ko: !!o.ko, pw: o.pw };
  const ev = []; for (let i = 0; i < gf; i++) ev.push({ t: 'g', side: s, min: 10 + i, p: 1000 + i, as: i < (o.af == null ? gf : o.af) ? 2000 + i : null });
  for (let i = 0; i < ga; i++) ev.push({ t: 'g', side: 1 - s, min: 50 + i, p: 3000 + i, as: i < (o.aa == null ? ga : o.aa) ? 4000 + i : null });
  X.G.trMatch ? X.G.trMatch(X.h, f, { ev }, s) : X.G.pzMatch(f, { ev, xi: [[], []], subsUsed: [[], []] }); return f;
}
const L = X => Object.fromEntries(X.G.trList(X.h).map(x => [x.k, x]));
test('vitória sobe 2, derrota desce 1; golos e assistências sobem e descem', () => {
  const X = mk(); jogo(X, { gf: 3, ga: 1 });
  let t = L(X); assert.strictEqual(t.w.v, 3); assert.strictEqual(t.g.v, 8); assert.strictEqual(t.a.v, 8);
  jogo(X, { gf: 0, ga: 2 }); t = L(X); assert.strictEqual(t.w.v, 2); assert.strictEqual(t.g.v, 6); assert.strictEqual(t.a.v, 6);
});
test('nunca desce de 0 e empate não mexe nas vitórias', () => {
  const X = mk(); jogo(X, { ga: 5 }); let t = L(X); assert.deepStrictEqual([t.w.v, t.g.v, t.a.v], [0, 0, 0]);
  jogo(X, { gf: 1, ga: 1 }); t = L(X); assert.strictEqual(t.w.v, 0); assert.strictEqual(t.g.v, 2);
});
test('treino, juniores e jogos contra outro treinador não contam', () => {
  const X = mk(); jogo(X, { comp: 'TR', gf: 4 }); jogo(X, { comp: 'YT', gf: 4 });
  assert.strictEqual(L(X).g.v, 0);
});
test('penáltis nas taças: ganhar conta vitória, perder conta derrota', () => {
  const X = mk(); jogo(X, { gf: 1, ga: 1, ko: true, pw: X.c.id }); assert.strictEqual(L(X).w.v, 3);
  jogo(X, { gf: 1, ga: 1, ko: true, pw: 9 }); assert.strictEqual(L(X).w.v, 2);
});
test('degrau alcançado não paga sozinho; receber paga uma só vez, mesmo descendo e voltando a subir', () => {
  const X = mk(), pend = () => X.h.pz ? X.h.pz.q.length : 0;
  for (let i = 0; i < 5; i++) jogo(X, { gf: 1 }); // 15 pontos -> degrau 15 = XP (sem caixa)
  assert.strictEqual(L(X).w.p, 1); assert.strictEqual(L(X).w.c, 0); const xp0 = X.h.xp || 0; assert.strictEqual(xp0, 0);
  let r = X.G.trClaim(X.h, 'w'); assert.ok(r.ok && r.xp === 5 && !r.box); const xp = X.h.xp; assert.strictEqual(xp, 5);
  assert.strictEqual(X.G.trClaim(X.h, 'w').ok, false); assert.strictEqual(X.h.xp, xp); // duplo toque não paga outra vez
  jogo(X, { ga: 1 }); jogo(X, { gf: 1 }); jogo(X, { gf: 1 });
  assert.strictEqual(L(X).w.p, 1); assert.strictEqual(X.h.xp, xp);
  for (let i = 0; i < 7; i++) jogo(X, { gf: 1 }); // passa os 40 = caixa
  assert.strictEqual(L(X).w.p, 2); assert.strictEqual(pend(), 0); // ainda por receber
  r = X.G.trClaim(X.h, 'w'); assert.ok(r.ok && r.box); const n = pend(); assert.strictEqual(n, 1);
  jogo(X, { ga: 1 }); jogo(X, { gf: 1 }); assert.strictEqual(pend(), n); assert.strictEqual(X.G.trClaim(X.h, 'w').ok, false);
});
test('saves antigos com degraus já pagos ficam como recebidos', () => {
  const X = mk(); X.h.tr = { w: { v: 50, p: 2 } }; const t = L(X); assert.strictEqual(t.w.c, 2); assert.strictEqual(X.G.trClaim(X.h, 'w').ok, false);
});
test('vários degraus por receber pagam-se por ordem', () => {
  const X = mk(); X.h.tr = { w: { v: 0, p: 0 } }; for (let i = 0; i < 27; i++) jogo(X, { gf: 1 }); // 81 pontos -> degraus 15, 40, 80
  assert.strictEqual(L(X).w.p, 3); assert.strictEqual(L(X).w.c, 0);
  assert.strictEqual(X.G.trClaim(X.h, 'w').i, 0); assert.strictEqual(X.G.trClaim(X.h, 'w').i, 1); assert.strictEqual(X.G.trClaim(X.h, 'w').i, 2); assert.strictEqual(X.G.trClaim(X.h, 'w').ok, false);
});
test('saves antigos (sem h.tr) abrem e começam a zero', () => {
  const X = mk(); delete X.h.tr; const t = L(X); assert.deepStrictEqual([t.w.v, t.g.v, t.a.v], [0, 0, 0]); assert.strictEqual(t.w.next, 15);
});
test('contra outro treinador não conta', () => {
  const X = mk(); X.G.newGame([{ name: 'A', club: 40, color: 0 }, { name: 'B', club: 41, color: 1 }]);
  const S = X.G.S, a = S.humans[0], b = S.clubs[S.humans[1].club];
  const f = { h: S.clubs[a.club].id, a: b.id, comp: 'L', hg: 3, ag: 0, done: true };
  X.G.trMatch(a, f, { ev: [] }, 0); const t = Object.fromEntries(X.G.trList(a).map(x => [x.k, x])); assert.strictEqual(t.g.v, 0);
});
test('só os degraus 2 e 4 dão caixa; dados estragados são corrigidos; barra a 0 abaixo do degrau pago', () => {
  const X = mk(); X.h.tr = { w: { v: -5.7, p: 99 }, g: { v: 'x', p: -2 } }; const t = L(X);
  assert.strictEqual(t.w.v, 0); assert.strictEqual(t.w.p, 6); assert.strictEqual(t.g.v, 0); assert.strictEqual(t.g.p, 0);
  X.h.tr.w = { v: 10, p: 2 }; assert.strictEqual(L(X).w.pct, 0);
  const Y = mk(); for (let i = 0; i < 200; i++) jogo(Y, { gf: 2 }); while (Y.G.trClaim(Y.h, 'w').ok || Y.G.trClaim(Y.h, 'g').ok || Y.G.trClaim(Y.h, 'a').ok); assert.strictEqual(Y.h.pz.q.length, 6);
});
