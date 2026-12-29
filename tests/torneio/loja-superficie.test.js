// Funções chamáveis da loja que NÃO devem existir. Correr: node --test tests/torneio/loja-superficie.test.js
const test = require('node:test'), assert = require('node:assert');
const L = require('../../functions/loja.js');
test('apagarCarteira foi retirada (só o apagarConta apaga a carteira)', () => {
  assert.equal(L.apagarCarteira, undefined);
  assert.equal(typeof L.confirmarOuro, 'function');
});
