// v369: Bola do tempo de cobre à venda na Loja (30 moedas Mister, máx. 6 por época e clube, só a solo e com amigos).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '../../src');
const d = fs.readFileSync(dir + '/data.js', 'utf8'), e = fs.readFileSync(dir + '/engine.js', 'utf8');
function mk() { const ctx = { console, Math, Date, JSON, performance: { now: () => Date.now() } }; vm.createContext(ctx); vm.runInContext(d + ';' + e.replace('if (typeof module', '//') + ';this.G=G;', ctx); const G = ctx.G; G.newGame([{ name: 'T', club: 40, color: 0 }]); return { G, h: G.S.humans[0] }; }
test('preço 30 e compra soma 1 Bola de cobre', () => {
  const { G, h } = mk(); assert.strictEqual(G.MM.btc, 30); h.mm = 70; const n0 = G.invOf(h).bt.c;
  const r = G.btCompra(0); assert.ok(r.ok, r.txt); assert.strictEqual(G.mmOf(h), 40); assert.strictEqual(G.invOf(h).bt.c, n0 + 1);
});
test('sem moedas suficientes recusa e não mexe em nada', () => {
  const { G, h } = mk(); h.mm = 29; const r = G.btCompra(0); assert.ok(!r.ok); assert.strictEqual(G.mmOf(h), 29); assert.strictEqual(G.invOf(h).bt.c, 0);
});
test('limite por época (6) e volta na época seguinte', () => {
  const { G, h } = mk(); h.mm = 1000; for (let i = 0; i < 6; i++) assert.ok(G.btCompra(0).ok);
  assert.ok(!G.btCompra(0).ok); assert.strictEqual(G.mmOf(h), 820); assert.strictEqual(G.invOf(h).bt.c, 6);
  G.S.season++; assert.ok(G.btCompra(0).ok);
});
test('Modo Online e Mundo Livre recusam', () => {
  const { G, h } = mk(); h.mm = 100; G.S.online = true; assert.ok(!G.btCompra(0).ok); G.S.online = false; G.S.mundo = true; assert.ok(!G.btCompra(0).ok); assert.strictEqual(G.mmOf(h), 100);
});
test('entrada inválida não rebenta', () => { const { G } = mk(); assert.ok(!G.btCompra(5).ok); });
test('servidor recusa btCompra (o saldo vive no aparelho)', () => { assert.ok(/'btCompra'/.test(fs.readFileSync(path.join(__dirname, '../../functions/mundo-sim.js'), 'utf8'))); });
test('o texto das moedas usa o mesmo limite que BT_LOJA_MAX', () => { const { G } = mk(); const u = G.MM_USOS.find(x => x.k === 'btc'); assert.ok(u.t.includes('no máximo ' + G.BT_LOJA_MAX + ' por época')); });
