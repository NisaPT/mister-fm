// M4: o mundoJuntar não corre na janela das jornadas (Lisboa). Correr: node --test tests/torneio/mundo-janela.test.js
process.env.GCLOUD_PROJECT = 'demo-mister';
const test = require('node:test'), assert = require('node:assert');
const M = require('../../functions/mundo-sim.js');
const t = (iso) => M._naJanelaJornada(new Date(iso));
test('janela 08:55-09:10 e 19:55-20:10 de Lisboa (inverno e verão)', () => {
  assert.equal(t('2026-12-29T08:54:00Z'), false); assert.equal(t('2026-12-29T08:55:00Z'), true);
  assert.equal(t('2026-12-29T09:00:00Z'), true); assert.equal(t('2026-12-29T09:10:00Z'), true); assert.equal(t('2026-12-29T09:15:00Z'), false);
  assert.equal(t('2026-12-29T19:55:00Z'), true); assert.equal(t('2026-12-29T20:10:00Z'), true); assert.equal(t('2026-12-29T20:15:00Z'), false);
  assert.equal(t('2026-07-01T08:00:00Z'), true); // 09:00 em Lisboa no verão
  assert.equal(t('2026-07-01T09:00:00Z'), false);
  assert.equal(t('2026-12-29T12:00:00Z'), false);
});
