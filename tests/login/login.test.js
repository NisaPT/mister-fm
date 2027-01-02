// v359: login diário com dinheiro e moedas Mister. Motor (G.loginDia) + regras puras do servidor (functions/login-diario-core.js).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const core = require('../../functions/login-diario-core');
const dir = path.join(__dirname, '../../src');
const d = fs.readFileSync(dir + '/data.js', 'utf8'), e = fs.readFileSync(dir + '/engine.js', 'utf8');
function mk() {
  const ctx = { console, Math, Date, JSON, performance: { now: () => Date.now() } }; vm.createContext(ctx);
  vm.runInContext(d + ';' + e.replace('if (typeof module', '//') + ';this.G=G;', ctx);
  const G = ctx.G; G.newGame([{ name: 'T', club: 40, color: 0 }]); return { G, S: G.S, h: G.S.humans[0], c: G.S.clubs[G.S.humans[0].club] };
}
const hoje = (off) => new Date(Date.now() + (off || 0) * 86400e3).toISOString().slice(0, 10);
test('a tabela do motor é igual à do servidor', () => { assert.deepStrictEqual(JSON.parse(JSON.stringify(mk().G.LOGIN_PREM)), core.PREMIOS); });
test('prémios: 25k, 50k, 100k, 150k, 200k, 250k e 15 moedas; semana = 775 000 €', () => {
  const X = mk(); let din = 0, moe = 0, bal0 = X.c.bal, mm0 = X.G.mmOf(X.h);
  for (let s = 1; s <= 7; s++) { const R = X.G.loginDia(0, hoje(s - 7), s); assert.ok(R.ok, 'dia ' + s); din += R.din; moe += R.moe; }
  assert.strictEqual(din, 775000); assert.strictEqual(moe, 15);
  assert.strictEqual(X.c.bal - bal0, 775000); assert.strictEqual(X.G.mmOf(X.h) - mm0, 15);
});
test('o mesmo dia (ou um anterior) só paga uma vez', () => {
  const X = mk(), b = X.c.bal; assert.ok(X.G.loginDia(0, hoje(), 1).ok); assert.strictEqual(X.c.bal, b + 25000);
  assert.ok(!X.G.loginDia(0, hoje(), 6).ok); assert.ok(!X.G.loginDia(0, hoje(-1), 3).ok); assert.strictEqual(X.c.bal, b + 25000);
});
test('valores inventados são recusados', () => {
  const X = mk(), b = X.c.bal;
  [[hoje(), 0], [hoje(), 8], [hoje(), 1.5e9], [hoje(), NaN], ['ontem', 2], [hoje(5), 3], [hoje(), undefined], [null, 2]].forEach(a => assert.ok(!X.G.loginDia(0, a[0], a[1]).ok, String(a)));
  assert.ok(!X.G.loginDia(5, hoje(), 2).ok); assert.strictEqual(X.c.bal, b);
});
test('servidor: continua se foi ontem, recomeça se falhou ou acabou o ciclo de 7', () => {
  const t = Date.parse('2027-03-10T12:00:00Z'), ont = '2027-03-09', ant = '2027-03-08';
  assert.strictEqual(core.seqHoje(null, t), 1); assert.strictEqual(core.seqHoje({ dia: ont, seq: 1 }, t), 2); assert.strictEqual(core.seqHoje({ dia: ont, seq: 6 }, t), 7);
  assert.strictEqual(core.seqHoje({ dia: ont, seq: 7 }, t), 1); assert.strictEqual(core.seqHoje({ dia: ant, seq: 4 }, t), 1); assert.strictEqual(core.seqHoje({ dia: ont, seq: 30 }, t), 1);
  assert.strictEqual(core.seqViva({ dia: '2027-03-10', seq: 3 }, t), 3); assert.strictEqual(core.seqViva({ dia: ont, seq: 7 }, t), 0); assert.strictEqual(core.seqViva({ dia: ant, seq: 5 }, t), 0);
  assert.deepStrictEqual(core.premioDia(7), { moe: 15 }); assert.deepStrictEqual(core.premioDia(1), { din: 25000 });
});
test('o servidor nunca aceita G.loginDia (Mundo Livre)', () => { assert.ok(/RECUSADAS = \[[^\]]*'loginDia'/.test(fs.readFileSync(path.join(__dirname, '../../functions/mundo-sim.js'), 'utf8'))); });
