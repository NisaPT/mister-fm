// M5: toda a função exportada tem teto de instâncias. Correr: node --test tests/torneio/teto-instancias.test.js
process.env.GCLOUD_PROJECT = 'demo-mister';
const test = require('node:test'), assert = require('node:assert');
const e = require('../../functions/index.js');
test('todas as funções têm maxInstances (global 10; tjv* e admobSSV mantêm o seu)', () => {
  const nomes = Object.keys(e).filter((k) => e[k] && e[k].__endpoint);
  assert.ok(nomes.length > 40);
  const sem = nomes.filter((k) => !(e[k].__endpoint.maxInstances > 0));
  assert.deepEqual(sem, []);
  assert.equal(e.tjvIniciar.__endpoint.maxInstances, 3);
  assert.equal(e.admobSSV.__endpoint.maxInstances, 5);
  nomes.forEach((k) => assert.ok(e[k].__endpoint.maxInstances <= 10, k));
});
