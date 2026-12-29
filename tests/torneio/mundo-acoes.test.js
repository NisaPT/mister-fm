// Lista branca das ações do Mundo Livre. Correr: node --test tests/torneio/mundo-acoes.test.js
const test = require('node:test'), assert = require('node:assert');
const M = require('../../functions/mundo-sim.js');
const G = require('../../functions/motor/engine.js');
const comHIdx = Object.keys(G).filter((n) => typeof G[n] === 'function' && /^function\s*\w*\s*\(\s*(hIdx|hi)\s*[,)]/.test(Function.prototype.toString.call(G[n])) && !M._NEGADAS.test(n));
test('tjAplicarVivo nunca é aceite do cliente', () => {
  const p = M._permitidas(G);
  assert.equal(Object.prototype.hasOwnProperty.call(p, 'tjAplicarVivo'), false);
  assert.ok(M._RECUSADAS.includes('tjAplicarVivo'));
});
test('funções que não existem no motor, ou do protótipo, não passam', () => {
  const p = M._permitidas(G);
  ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'addHuman', 'newWorld', 'shopBuy'].forEach((n) => assert.equal(Object.prototype.hasOwnProperty.call(p, n), false, n));
});
test('toda a função do motor com hIdx está classificada (aceite ou recusada à mão)', () => {
  const novas = comHIdx.filter((n) => !M._ACOES_OK.includes(n) && !M._RECUSADAS.includes(n));
  assert.deepEqual(novas, [], 'função nova do motor sem decisão: acrescentar a ACOES_OK ou RECUSADAS em functions/mundo-sim.js');
});
test('a lista branca não tem nomes mortos nem repetidos', () => {
  assert.equal(new Set(M._ACOES_OK).size, M._ACOES_OK.length);
  M._ACOES_OK.forEach((n) => assert.equal(typeof G[n], 'function', n));
});
