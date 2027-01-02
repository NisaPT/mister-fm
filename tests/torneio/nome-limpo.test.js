// v372: nomes de treinador sem < ou > (servidor). Correr: node --test tests/torneio/nome-limpo.test.js
const test = require('node:test'), assert = require('node:assert');
const { temMarcas } = require('../../functions/nome-limpo.js');
test('rejeita < e >', () => ['<svg onload=x>', 'a<b', 'a>b', '<b>x</b>'].forEach((n) => assert.equal(temMarcas(n), true, n)));
test('aceita nomes normais, incluindo aspa simples e &', () => ["D'Artagnan", "O'Neill", 'João Silva', 'Zé & Ana', 'Zoë'].forEach((n) => assert.equal(temMarcas(n), false, n)));
test('valores vazios não rebentam', () => [null, undefined, ''].forEach((n) => assert.equal(temMarcas(n), false)));
