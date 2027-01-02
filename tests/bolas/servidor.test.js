// v360: cofre do 1.º e 2.º lugar dos torneios online, parte pura do servidor (sorteio da Bola, tetos, sem repetir).
const test = require('node:test'), assert = require('node:assert'), CT = require('../../functions/torneio-cofre-core.js'), RK = require('../../functions/torneio-rank-core.js');
const T = Date.UTC(2027, 0, 10, 21, 0), DIA = 86400e3;
test('sorteio: 40/30/18/9/3 % (100 000 valores uniformes)', () => {
  const n = {}; for (let i = 0; i < 100000; i++) { const b = CT.sortearBola(i / 100000); n[b] = (n[b] || 0) + 1; }
  assert.strictEqual(JSON.stringify(n), JSON.stringify({ c: 40000, b: 30000, p: 18000, o: 9000, d: 3000 })); assert.strictEqual(CT.sortearBola(0.99999999), 'd');
});
test('só 1.º e 2.º lugar: campeão/finalista (tit/fin); os outros nada', () => {
  assert.strictEqual(CT.lugarDe(['tit']), 1); assert.strictEqual(CT.lugarDe(['fin']), 2); assert.strictEqual(CT.lugarDe(['mar']), 0); assert.strictEqual(CT.lugarDe([]), 0); assert.strictEqual(CT.lugarDe(['mvp', 'tit']), 1);
  assert.strictEqual(CT.dar(null, 'ed', 3, T, .1).cofre, null); assert.strictEqual(CT.dar(null, 'ed', 0, T, .1).cofre, null);
});
test('cofre: 5 semanas, 25 moedas, Bola sorteada; nunca duas vezes pela mesma edição', () => {
  let o = CT.dar(null, 'e1', 1, T, .5); assert.strictEqual(o.cofre.bola, 'b'); assert.strictEqual(o.cofre.sem, 5); assert.strictEqual(o.cofre.moe, 25); assert.strictEqual(o.cofre.id, 'c_e1');
  const o2 = CT.dar(o.D, 'e1', 2, T + 1000, .99); assert.strictEqual(o2.cofre, null); assert.strictEqual(o2.perdido, null); assert.strictEqual(o2.D.pend.length, 1, 'repetir a mesma edição não dá outro nem muda a Bola');
  assert.strictEqual(o2.D.pend[0].bola, 'b');
});
test('tetos: mesmo dia só 1; no mês só 4; o 3.º e 4.º do mês sem moedas; o mês seguinte recomeça', () => {
  let D = null; const r = [];
  for (let k = 0; k < 6; k++) { const o = CT.dar(D, 'e' + k, 1, T + k * DIA, .1); D = o.D; r.push(o); }
  assert.ok(r.slice(0, 4).every((o) => o.cofre), 'os 4 primeiros dão'); assert.ok(r.slice(4).every((o) => !o.cofre && o.perdido === 'mes'));
  assert.strictEqual(r.slice(0, 4).map((o) => o.cofre.moe).join(), '25,25,0,0'); assert.strictEqual(D.perd, 2);
  const m = CT.dar(D, 'e9', 2, Date.UTC(2027, 1, 2, 21), .1); assert.ok(m.cofre && m.cofre.moe === 25, 'mês novo');
  let Q = CT.dar(null, 'a', 1, T, .1).D; const dd = CT.dar(Q, 'b', 1, T + 1000, .1); assert.strictEqual(dd.cofre, null); assert.strictEqual(dd.perdido, 'dia');
});
test('cofre caduca ao fim de 30 dias e o cliente só vê os campos públicos', () => {
  const o = CT.dar(null, 'e1', 1, T, .1); assert.strictEqual(CT.paraCliente(o.D, T + 29 * DIA).length, 1); assert.strictEqual(CT.paraCliente(o.D, T + 31 * DIA).length, 0);
  assert.strictEqual(Object.keys(CT.paraCliente(o.D, T)[0]).sort().join(), 'bola,ed,id,lugar,moe,sem');
});
test('as mesmas regras do prémio de fim: poucas contas reais = ninguém leva (premiosFim vazio)', () => {
  const E = { tipo: 'taca', reais: [{ uid: 'a' }, { uid: 'b' }] };
  assert.strictEqual(Object.keys(RK.premiosFim(E, 'u:a', {}, { 'u:b': 4 }, [], { a: 1, b: 1 }, 5)).length, 0);
});
test('Sofia: o cofre só conta contas com 7 dias e exige 8 delas (taça e campeonato)', () => {
  const reais = (n) => Array.from({ length: n }, (_, i) => ({ uid: 'u' + i })), vel = (n, k) => Object.fromEntries(reais(n).slice(0, k).map((m) => [m.uid, 1]));
  assert.ok(CT.elegivel({ tipo: 'taca', reais: reais(10) }, 'u0', vel(10, 8)));
  assert.ok(!CT.elegivel({ tipo: 'taca', reais: reais(10) }, 'u0', vel(10, 7)), '7 contas antigas não chegam');
  assert.ok(!CT.elegivel({ tipo: 'taca', reais: reais(10) }, 'u9', vel(10, 8)), 'a própria conta tem de ter 7 dias');
  assert.ok(CT.elegivel({ tipo: 'camp', reais: reais(8) }, 'u3', vel(8, 8))); assert.ok(!CT.elegivel({ tipo: 'camp', reais: reais(8) }, 'u3', vel(8, 7)));
  assert.ok(!CT.elegivel({ tipo: 'camp', reais: reais(8) }, 'u3', null));
});
