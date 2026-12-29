// Filtro de nomes: falsos positivos conhecidos e igualdade entre functions/palavras.js e o motor (src/engine.js). Correr: node --test tests/torneio/palavras.test.js
const test = require('node:test'), assert = require('node:assert');
const P = require('../../functions/palavras.js');
const G = require('../../functions/motor/engine.js');
const bons = ['Anna', 'Aaron', 'Eddie', 'Lluis', 'Messi', 'Matteo', 'Максим', 'Zé Maria', 'Monique', 'Dominique', 'Véronique', 'Fodé', 'Fodé Sylla', 'Computador', 'João Silva'];
const maus = ['puuuuta', 'fuuuck', 'p\u200bu\u200bt\u200ba', 'рuta', 'саralho', 'caaaralho', 'shiiit', 'Hiiitler', 'puta', 'Fode', 'FODE', 'nique', 'Nique ta mère', 'caralho', 'Hitler', 'p u t a', 'fodas', 'f0da', '<b>x</b>'];
test('nomes legítimos não são apanhados (servidor e motor)', () => bons.forEach((n) => { assert.equal(P.badName(n), false, n); assert.equal(G.badName(n), false, 'motor: ' + n); }));
test('palavras proibidas continuam apanhadas (servidor e motor)', () => maus.forEach((n) => { assert.equal(P.badName(n), true, n); assert.equal(G.badName(n), true, 'motor: ' + n); }));
test('servidor e motor dão sempre o mesmo resultado', () => {
  const amostra = bons.concat(maus, ['ｐｕｔａ', 'pu\u0301ta', 'ca\u00adral\u200bho', 'João', 'Ünal', 'Zoë', 'nazzzi', 'Tutu', 'Cuuuu', 'Ana Hit', 'ΝΑΖΙ', 'Путо', '']);
  amostra.forEach((n) => assert.equal(P.badName(n), G.badName(n), JSON.stringify(n)));
  assert.equal(P.badName('ｐｕｔａ'), true); // largura total (NFKC)
});
