// Testes da limpeza de contas inativas (24 meses). Usa contas e apagador falsos: não precisa de emulador.
// Correr: cd tests/rules && node --test inativas.test.js   (também corre dentro de "npm test")
process.env.GCLOUD_PROJECT = 'demo-mister';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const m = require(path.join(__dirname, '../../functions/conta-inativa'));
const AGORA = Date.parse('2026-12-23T12:00:00Z');
const user = (uid, sign, extra) => ({ uid, metadata: Object.assign({ creationTime: sign, lastSignInTime: sign }, extra || {}) });
const contas = [
  user('velha', 'Mon, 01 Jan 2024 10:00:00 GMT'),                                                  // ~35 meses: apagar
  user('limite-fora', 'Sat, 22 Dec 2024 10:00:00 GMT'),                                            // 24 meses e 1 dia: apagar
  user('limite-dentro', 'Mon, 23 Dec 2024 13:00:00 GMT'),                                          // menos de 24 meses: ficar
  user('recente', 'Mon, 01 Dec 2026 10:00:00 GMT'),                                                // ficar
  user('velha-mas-renovou', 'Mon, 01 Jan 2024 10:00:00 GMT', { lastRefreshTime: 'Tue, 01 Dec 2026 10:00:00 GMT' }), // sessão renovada: ficar
  { uid: 'sem-datas', metadata: {} },                                                             // sem datas: nunca apagar
];
const auth = { listUsers: async () => ({ users: contas, pageToken: undefined }) };
const corre = (extra) => { const apagadas = []; return m._limparInativas(Object.assign({ agora: AGORA, auth, db: {}, excecoes: new Set(), temCompra: async () => false, apagar: async (db, uid) => { apagadas.push(uid); } }, extra)).then((r) => ({ r, apagadas })); };

test('inativas: por defeito é simulação e não apaga nada', async () => {
  delete process.env.INATIVAS_APAGAR;
  const { r, apagadas } = await corre();
  assert.equal(r.simular, true); assert.equal(r.candidatas, 2); assert.equal(r.apagadas, 0); assert.deepEqual(apagadas, []);
});
test('inativas: modo real apaga só as contas com mais de 24 meses sem atividade', async () => {
  const { r, apagadas } = await corre({ simular: false });
  assert.deepEqual(apagadas.sort(), ['limite-fora', 'velha']); assert.equal(r.apagadas, 2); assert.equal(r.falhas, 0);
});
test('inativas: INATIVAS_APAGAR=sim liga o modo real; outro valor mantém a simulação', async () => {
  process.env.INATIVAS_APAGAR = 'sim'; assert.equal((await corre()).r.simular, false);
  process.env.INATIVAS_APAGAR = 'true'; assert.equal((await corre()).r.simular, true);
  delete process.env.INATIVAS_APAGAR;
});
test('inativas: limite por corrida e uma falha não pára as outras', async () => {
  assert.deepEqual((await corre({ simular: false, max: 1 })).apagadas, ['velha']);
  const r = await m._limparInativas({ agora: AGORA, auth, db: {}, excecoes: new Set(), temCompra: async () => false, simular: false, apagar: async (db, uid) => { if (uid === 'velha') throw new Error('x'); } });
  assert.equal(r.falhas, 1); assert.equal(r.apagadas, 1);
});
test('inativas: contas com compra e contas de exceção nunca são apagadas', async () => {
  const a = await corre({ simular: false, temCompra: async (db, uid) => uid === 'velha' });
  assert.deepEqual(a.apagadas, ['limite-fora']); assert.equal(a.r.comCompra, 1);
  const b = await corre({ simular: false, excecoes: new Set(['limite-fora']) });
  assert.deepEqual(b.apagadas, ['velha']); assert.equal(b.r.excecoes, 1);
  const c = await corre({ simular: false, temCompra: async () => { throw new Error('x'); } }); // na dúvida não apaga
  assert.deepEqual(c.apagadas, []); assert.equal(c.r.falhas, 2);
});
test('inativas: o limite conta só as apagadas com sucesso', async () => {
  const apagadas = [];
  const r = await m._limparInativas({ agora: AGORA, auth, db: {}, excecoes: new Set(), temCompra: async () => false, simular: false, max: 1, apagar: async (db, uid) => { if (uid === 'velha') throw new Error('x'); apagadas.push(uid); } });
  assert.deepEqual(apagadas, ['limite-fora']); assert.equal(r.falhas, 1); assert.equal(r.apagadas, 1);
});
test('inativas: avisa quando o teto de páginas é atingido', async () => {
  const erros = []; const e0 = console.error; console.error = (...a) => erros.push(a.join(' '));
  try { await m._limparInativas({ agora: AGORA, auth: { listUsers: async () => ({ users: [], pageToken: 'seguinte' }) }, db: {}, excecoes: new Set(), temCompra: async () => false, simular: true }); } finally { console.error = e0; }
  assert.ok(erros.some((x) => /teto/.test(x)));
});
