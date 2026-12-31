// v317: contornos do símbolo (s01..s50) e molduras de jogador (m01..m50) vindos dos cofres: posse, aplicar, retirar, jogador do clube, saves antigos.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '../../src');
const d = fs.readFileSync(dir + '/data.js', 'utf8'), e = fs.readFileSync(dir + '/engine.js', 'utf8');
function mk() { const ctx = { console, Math, Date, JSON, performance: { now: () => Date.now() } }; vm.createContext(ctx); vm.runInContext(d + ';' + e.replace('if (typeof module', '//') + ';this.G=G;', ctx); const G = ctx.G; G.newGame([{ name: 'T', club: 40, color: 0 }]); G.evInfo(G.S.humans[0]); return { G, h: G.S.humans[0] }; }
function cofre(X, v) { const h = X.h, E = X.G.evInfo(h) && h.ev; E.v.push({ id: 'x' + E.v.length + Math.random(), ev: X.G.evNow(), src: 'jg', k: 'cx', v, d: 0, ym: '2026-12' }); return E.v[E.v.length - 1].id; }
test('catálogo: 50 contornos + 50 molduras, raridades 0 a 4, ids únicos', () => {
  const { G } = mk(); assert.strictEqual(G.CX.length, 100); assert.strictEqual(G.CX.filter(x => x.t === 'sy').length, 50); assert.strictEqual(new Set(G.CX.map(x => x.id)).size, 100);
  assert.ok(G.CX.every(x => x.r >= 0 && x.r <= 4 && x.n)); assert.strictEqual(G.EV_PREM.reduce((a, x) => a + x.p, 0), 100);
});
test('cofre dá um cosmético novo da raridade selada; fica «Novo» e por usar', () => {
  const X = mk(), { G, h } = X, id = cofre(X, 4), r = G.evOpen(0, id);
  assert.ok(r.ok && r.cid && G.CX_ID[r.cid].r === 4); assert.ok(h.ev.cx[r.cid] && h.ev.nw[r.cid]); assert.strictEqual(G.evVisual(h).sy, null); assert.strictEqual(JSON.stringify(G.evVisual(h).fr), '{}');
});
test('símbolo: aplicar e retirar', () => {
  const X = mk(), { G, h } = X; h.ev.cx = { s05: 1 }; h.ev.nw = { s05: 1 };
  assert.ok(G.evEquip(0, 's05').ok); assert.strictEqual(G.evVisual(h).sy, 's05'); assert.ok(!h.ev.nw.s05);
  assert.ok(!G.evEquip(0, 's06').ok); assert.ok(G.evUnequip(0, 's05').ok); assert.strictEqual(G.evVisual(h).sy, null); assert.ok(h.ev.cx.s05); assert.ok(!G.evUnequip(0, 's05').ok);
});
test('moldura: pede jogador do clube; só num jogador; retirar', () => {
  const X = mk(), { G, h } = X, sq = G.squad(h.club), a = sq[0], b = sq[1], fora = Object.values(G.S.players).find(p => p && p.club !== h.club);
  h.ev.cx = { m03: 1, m04: 1 };
  assert.ok(!G.evEquip(0, 'm03').ok); assert.ok(!G.evEquip(0, 'm03', fora.id).ok); assert.ok(!G.evEquip(0, 'm09', a.id).ok);
  assert.ok(G.evEquip(0, 'm03', a.id).ok); assert.strictEqual(G.evVisual(h).fr[a.id], 'm03');
  assert.ok(G.evEquip(0, 'm03', b.id).ok); assert.strictEqual(G.evVisual(h).fr[a.id], undefined); assert.strictEqual(G.evVisual(h).fr[b.id], 'm03');
  assert.ok(G.evEquip(0, 'm04', b.id).ok); assert.strictEqual(G.evVisual(h).fr[b.id], 'm04'); assert.ok(!G.evCosList(h).find(x => x.id === 'm03').on);
  assert.ok(G.evUnequip(0, 'm04').ok); assert.strictEqual(JSON.stringify(G.evVisual(h).fr), '{}');
  G.evEquip(0, 'm03', a.id); a.club = -1; assert.strictEqual(JSON.stringify(G.evVisual(h).fr), '{}', 'jogador que saiu do clube deixa de ter a moldura');
});
test('retirar também funciona nos cosméticos do mês e saves antigos continuam iguais', () => {
  const X = mk(), { G, h } = X; h.ev.cos['2026-10'] = 1; delete h.ev.cx;
  assert.ok(G.evVisual(h).emb || G.evVisual(h).kit); const k = Object.keys(h.ev.cos)[0], it = G.evCosList(h)[0];
  assert.ok(it.on); assert.ok(G.evUnequip(0, it.ym).ok); assert.ok(!G.evCosList(h)[0].on);
});
test('todos os cosméticos teus: o cofre dá 10 pontos de treino', () => {
  const X = mk(), { G, h } = X; h.ev.cx = {}; G.CX.forEach(x => h.ev.cx[x.id] = 1); const id = cofre(X, 0), p0 = G.invOf(h).pts, r = G.evOpen(0, id);
  assert.ok(r.ok && r.cid === null && G.invOf(h).pts === p0 + 10);
});
