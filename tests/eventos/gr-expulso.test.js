// v380: guarda-redes expulso. Tem de ser sempre possível ter um guarda-redes (suplente GR, ou jogador de campo).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '../../src');
const d = fs.readFileSync(dir + '/data.js', 'utf8'), e = fs.readFileSync(dir + '/engine.js', 'utf8');
function mk() {
  const ctx = { console, Math, Date, JSON, performance: { now: () => Date.now() } }; vm.createContext(ctx);
  vm.runInContext(d + ';' + e.replace('if (typeof module', '//') + ';this.G=G;', ctx);
  const G = ctx.G; G.newGame([{ name: 'T', club: 40, color: 0 }]); const S = G.S, h = S.humans[0], c = S.clubs[h.club];
  return { G, S, c, ctx };
}
function jogo(X, semGR) {
  const { G, S, c } = X, opp = S.clubs.find(x => x.id !== c.id && x.human < 0);
  const M = new G.LiveMatch({ h: c.id, a: opp.id, comp: 'L', n: false }, null);
  if (semGR) M.bench[0] = M.bench[0].filter(p => p.pos !== 'GK');
  return M;
}
function expulsa(M) { const gk = M.gkSlot(0).p; M.yel[gk.id] = 1; M.card(0, gk, 30); return gk; }
test('GR expulso com suplente GR: o jogo pára e o suplente entra direto para a baliza', () => {
  const X = mk(), M = jogo(X); assert.ok(M.bench[0].some(p => p.pos === 'GK'), 'tem suplente GR');
  const gk = expulsa(M); assert.strictEqual(M.pauseReq, 'gk'); assert.ok(M.gkMissing(0));
  const sub = M.bench[0].find(p => p.pos === 'GK'), out = M.on[0].find(x => x.p && x.slot !== 'GK').p, left = M.subsLeft[0];
  assert.ok(M.sub(0, out, sub, 31)); assert.ok(!M.gkMissing(0)); assert.strictEqual(M.gkSlot(0).p, sub);
  assert.strictEqual(M.subsLeft[0], left - 1); assert.strictEqual(M.on[0].filter(x => x.p).length, 10); assert.notStrictEqual(M.keeper(0), gk);
});
test('GR expulso sem suplente GR: jogador de campo vai para a baliza', () => {
  const X = mk(), M = jogo(X, true); expulsa(M); assert.ok(M.gkMissing(0));
  const q = M.on[0].find(x => x.p && x.slot !== 'GK'), pl = q.p;
  assert.ok(M.fillGK(0, pl.id)); assert.strictEqual(M.gkSlot(0).p, pl); assert.strictEqual(q.p, null); assert.strictEqual(M.on[0].filter(x => x.p).length, 10);
  assert.strictEqual(M.subsLeft[0], 5); assert.ok(!M.gkMissing(0));
});
test('computador: preenche sozinho a baliza (suplente GR, ou jogador de campo)', () => {
  let X = mk(), M = jogo(X); M.aiS = [true, true]; expulsa(M); assert.ok(!M.pauseReq); assert.ok(!M.gkMissing(0)); assert.strictEqual(M.gkSlot(0).p.pos, 'GK');
  X = mk(); M = jogo(X, true); M.aiS = [true, true]; expulsa(M); assert.ok(!M.gkMissing(0)); assert.notStrictEqual(M.gkSlot(0).p.pos, 'GK');
  X = mk(); M = jogo(X); M.subsLeft[0] = 0; M.aiS = [true, true]; expulsa(M); assert.ok(!M.gkMissing(0)); assert.notStrictEqual(M.gkSlot(0).p.pos, 'GK');
});
test('sem substituições e sem GR: autoGK também resolve; o jogo acaba sem erro', () => {
  const X = mk(), M = jogo(X); M.subsLeft[0] = 0; expulsa(M); assert.ok(M.autoGK(0, 31)); assert.ok(!M.gkMissing(0));
  let g = 0; while (!M.done && g++ < 400) { M.step(); if (M.pauseReq === 'inj') { M.forceSub(M.injSide, M.injP, M.min); M.injP = null; } if (M.pauseReq === 'gk') M.autoGK(M.gkSide, M.min); M.pauseReq = null; }
  assert.ok(M.done);
});
