// v161: teste das funções do bónus de boas-vindas e das cartas de Ouro, com um Firestore simulado em memória (sem rede).
// Uso: node tools/v161-bonus.js
const Module = require('module'), path = require('path'), assert = require('assert');
const DB = {}; // path -> dados
const SV = { sv: 1 }, DEL = { del: 1 };
class Timestamp { constructor(ms) { this.ms = ms; } toMillis() { return this.ms; } static now() { return new Timestamp(NOW()); } static fromDate(d) { return new Timestamp(d.getTime()); } }
let offset = 0; const realNow = Date.now.bind(Date); Date.now = () => realNow() + offset; const NOW = () => Date.now();
const FieldValue = { serverTimestamp: () => SV, delete: () => DEL, increment: (n) => ({ inc: n }) };
function merge(old, nu) { const o = Object.assign({}, old); for (const k of Object.keys(nu)) { const v = nu[k]; if (v === DEL) delete o[k]; else if (v === SV) o[k] = new Timestamp(NOW()); else if (v && v.inc !== undefined) o[k] = (o[k] || 0) + v.inc; else if (v && typeof v === 'object' && !(v instanceof Timestamp) && !Array.isArray(v) && o[k] && typeof o[k] === 'object' && !(o[k] instanceof Timestamp)) o[k] = merge(o[k], v); else o[k] = v; } return o; }
function plain(v) { return merge({}, v); }
const ref = (p) => ({ path: p, id: p.split('/').pop(), get: async () => snap(p), set: async (d, o) => put(p, d, o), delete: async () => { delete DB[p]; }, collection: (n) => ({ doc: (i) => ref(p + '/' + n + '/' + i) }) });
const snap = (p) => ({ exists: p in DB, data: () => DB[p], ref: ref(p), id: p.split('/').pop() });
const put = (p, d, o) => { DB[p] = o && o.merge ? merge(DB[p] || {}, d) : plain(d); };
const fs = { getFirestore: () => ({ doc: ref, collection: (n) => ({ doc: (i) => ref(n + '/' + i) }), runTransaction: async (fn) => { const w = []; const tx = { get: async (r) => snap(r.path), set: (r, d, o) => w.push([r.path, d, o]) }; const out = await fn(tx); w.forEach(([p, d, o]) => put(p, d, o)); return out; } }), FieldValue, Timestamp };
class HttpsError extends Error { constructor(code, m) { super(m); this.code = code; } }
const mocks = { 'firebase-functions/v2/https': { onCall: (o, f) => f, HttpsError }, 'firebase-functions/v2/scheduler': { onSchedule: (o, f) => f }, 'firebase-admin/app': { initializeApp() {}, getApps: () => [1] }, 'firebase-admin/firestore': fs };
const orig = Module._load; Module._load = function (r, ...a) { return mocks[r] || orig.call(this, r, ...a); };
process.env.BONUS_SEM_APPCHECK = ''; // o teste exige req.app
const B = require(path.join(__dirname, '../functions/bonus.js'));
const req = (uid, data, app = true, anon = false) => ({ auth: { uid, token: { firebase: { sign_in_provider: anon ? 'anonymous' : 'google.com' } } }, app: app ? { appId: 'x' } : undefined, data });
const gold = (u) => (DB['wallets/' + u] || {}).gold || 0;
const rej = async (p, code) => { try { await p; assert.fail('devia falhar'); } catch (e) { assert.strictEqual(e.code, code, e.message); } };
const FID = 'abcdefghij1234567890';
(async () => {
  let r;
  // ---- sem App Check / anónimo / sem aparelho
  await rej(B.bonusTutorial(req('u1', { parte: 'a', fid: FID }, false)), 'failed-precondition');
  await rej(B.bonusTutorial(req('u1', { parte: 'a', fid: FID }, true, true)), 'permission-denied');
  await rej(B.bonusTutorial(req('u1', { parte: 'a', fid: '' })), 'failed-precondition');
  assert.strictEqual(gold('u1'), 0);
  // ---- parte A: 40 Ouro, uma só vez, ledger com id fixo
  r = await B.bonusTutorial(req('u1', { parte: 'a', fid: FID })); assert.strictEqual(r.estado, 'creditado'); assert.strictEqual(gold('u1'), 40);
  assert.ok(DB['wallets/u1/ledger/tutorial_a_u1'], 'ledger tutorial_a');
  r = await B.bonusTutorial(req('u1', { parte: 'a', fid: FID })); assert.strictEqual(r.estado, 'ja'); assert.strictEqual(gold('u1'), 40);
  const hashDoc = Object.keys(DB).filter((k) => k.startsWith('bonus_aparelhos/'));
  assert.strictEqual(hashDoc.length, 1); assert.ok(!JSON.stringify(DB).includes(FID), 'o id do aparelho nunca é guardado em claro'); assert.ok(!JSON.stringify(DB[hashDoc[0]]).includes('u1'), 'só hashes de contas');
  // ---- parte B cedo: sem 7 dias nem 10 jornadas
  r = await B.bonusTutorial(req('u1', { parte: 'b' })); assert.strictEqual(r.estado, 'cedo'); assert.strictEqual(gold('u1'), 40);
  // 8 dias depois mas só 5 jornadas
  offset = 8 * 86400e3; DB['mundo/w1/treinadores/u1'] = { jornadas: 5, acoes: 30, acoesRec: 1, diasPres: ['a', 'b', 'c'] };
  r = await B.bonusTutorial(req('u1', { parte: 'b' })); assert.strictEqual(r.estado, 'cedo'); assert.strictEqual(r.jornadas, 5);
  // ---- 10 jornadas: 60 Ouro, uma vez
  DB['mundo/w1/treinadores/u1'].jornadas = 10; DB['mundo/w1/treinadores/u1'].diasPres = ['a', 'b']; r = await B.bonusTutorial(req('u1', { parte: 'b' })); assert.strictEqual(r.estado, 'cedo', 'faltam dias de presença'); DB['mundo/w1/treinadores/u1'].diasPres = ['a', 'b', 'c']; DB['mundo/w1/treinadores/u1'].acoes = 22; DB['mundo/w1/treinadores/u1'].acoesRec = 5; r = await B.bonusTutorial(req('u1', { parte: 'b' })); assert.strictEqual(r.estado, 'cedo', 'poucas ações aceites'); DB['mundo/w1/treinadores/u1'].acoes = 30; DB['mundo/w1/treinadores/u1'].acoesRec = 1;
  r = await B.bonusTutorial(req('u1', { parte: 'b' })); assert.strictEqual(r.estado, 'creditado'); assert.strictEqual(gold('u1'), 100);
  r = await B.bonusTutorial(req('u1', { parte: 'b' })); assert.strictEqual(r.estado, 'ja'); assert.strictEqual(gold('u1'), 100);
  assert.ok(DB['wallets/u1/ledger/tutorial_b_u1']);
  // ---- 2.ª conta no mesmo aparelho: A paga, B retida; 3.ª não recebe nada
  offset = 0;
  r = await B.bonusTutorial(req('u2', { parte: 'a', fid: FID })); assert.strictEqual(r.estado, 'creditado'); assert.strictEqual(gold('u2'), 40);
  r = await B.bonusTutorial(req('u3', { parte: 'a', fid: FID })); assert.strictEqual(r.estado, 'negado'); assert.strictEqual(gold('u3'), 0);
  offset = 9 * 86400e3; DB['mundo/w1/treinadores/u2'] = { jornadas: 12, acoes: 30, acoesRec: 0, diasPres: ['a', 'b', 'c'] };
  r = await B.bonusTutorial(req('u2', { parte: 'b' })); assert.strictEqual(r.estado, 'retido'); assert.strictEqual(gold('u2'), 40);
  assert.strictEqual(DB['bonus_revisao/u2'].motivo, 'mesmo-aparelho');
  // ---- ações recusadas em massa e negócios entre humanos retêm a parte B (sem banir)
  offset = 0;
  r = await B.bonusTutorial(req('u4', { parte: 'a', fid: 'zzzzzzzzzz9999999999' })); assert.strictEqual(r.estado, 'creditado');
  offset = 9 * 86400e3; DB['mundo/w1/treinadores/u4'] = { jornadas: 12, acoes: 80, acoesRec: 30, diasPres: ['a', 'b', 'c'] };
  r = await B.bonusTutorial(req('u4', { parte: 'b' })); assert.strictEqual(r.estado, 'creditado', 'ações recusadas sozinhas são só sinal fraco'); assert.strictEqual(gold('u4'), 100);
  offset = 0; r = await B.bonusTutorial(req('u5', { parte: 'a', fid: 'yyyyyyyyyy8888888888' })); offset = 9 * 86400e3;
  DB['mundo/w1/treinadores/u5'] = { jornadas: 12, acoes: 40, acoesRec: 1, diasPres: ['a', 'b', 'c'], negPar: { pX: 3 } };
  r = await B.bonusTutorial(req('u5', { parte: 'b' })); assert.strictEqual(r.estado, 'retido'); assert.strictEqual(DB['bonus_revisao/u5'].motivo, 'negocios-mesmo-parceiro');
  // 3 negócios com parceiros diferentes, um deles do mesmo aparelho (u1 tem o hash de FID)
  offset = 0; await B.bonusTutorial(req('u8', { parte: 'a', fid: 'wwwwwwwwww7777777777' })); offset = 9 * 86400e3;
  DB['bonus/pB'] = { hash: DB['bonus/u8'].hash }; DB['bonus/pC'] = { retido: 'x' };
  DB['mundo/w1/treinadores/u8'] = { jornadas: 12, acoes: 40, acoesRec: 1, diasPres: ['a', 'b', 'c'], negPar: { pB: 2, pC: 1, pD: 1 } };
  r = await B.bonusTutorial(req('u8', { parte: 'b' })); assert.strictEqual(r.estado, 'retido'); assert.strictEqual(DB['bonus_revisao/u8'].motivo, 'negocios-mesmo-aparelho-ou-retido');
  // 2 negócios com parceiros normais: passa
  offset = 0; await B.bonusTutorial(req('u9', { parte: 'a', fid: 'vvvvvvvvvv6666666666' })); offset = 9 * 86400e3; DB['bonus/pE'] = { hash: 'outro' };
  DB['mundo/w1/treinadores/u9'] = { jornadas: 12, acoes: 40, acoesRec: 1, diasPres: ['a', 'b', 'c'], negPar: { pE: 2 } };
  r = await B.bonusTutorial(req('u9', { parte: 'b' })); assert.strictEqual(r.estado, 'creditado');
  // contas sem bónus A não recebem B
  r = await B.bonusTutorial(req('u6', { parte: 'b' })); assert.strictEqual(r.estado, 'sem-a'); assert.strictEqual(gold('u6'), 0);
  // ---- cartas de Ouro das caixas (só com parte A feita, sem retenção, com limites por conta e por aparelho)
  offset = 0;
  await rej(B.sortearOuroCaixa(req('u7', { id: 'abc123def450' })), 'failed-precondition'); // sem parte A
  await rej(B.sortearOuroCaixa(req('u2', { id: 'abc123def451' })), 'failed-precondition'); // conta retida (mesmo aparelho)
  await B.bonusTutorial(req('u7', { parte: 'a', fid: 'uuuuuuuuuu5555555555' }));
  r = await B.sortearOuroCaixa(req('u7', { id: 'abc123def456' })); assert.ok([5, 10, 15, 20].includes(r.g)); assert.strictEqual(gold('u7'), 40 + r.g);
  const g1 = r.g, saldo = gold('u7');
  r = await B.sortearOuroCaixa(req('u7', { id: 'abc123def456' })); assert.strictEqual(r.g, g1); assert.strictEqual(r.repetido, true); assert.strictEqual(gold('u7'), saldo, 'a mesma caixa não paga duas vezes');
  r = await B.sortearOuroCaixa(req('u7', { id: 'abc123def457' })); assert.ok(r.g >= 5);
  await rej(B.sortearOuroCaixa(req('u7', { id: 'abc123def458' })), 'resource-exhausted'); // 3.ª no mesmo dia
  await rej(B.sortearOuroCaixa(req('u7', { id: 'x' })), 'invalid-argument');
  await rej(B.sortearOuroCaixa(req('u7', { id: 'abc123def459' }, false)), 'failed-precondition');
  // torneira: ids inventados todos os dias não passam do limite semanal (6) nem do vitalício (300)
  let pagas = 2; for (let d = 1; d <= 20; d++) { offset = d * 86400e3 + 3600e3; for (let k = 0; k < 4; k++) { try { await B.sortearOuroCaixa(req('u7', { id: 'torn' + d + 'k' + k + 'xxxx' })); pagas++; } catch (e) { assert.strictEqual(e.code, 'resource-exhausted'); } } }
  assert.ok(pagas <= 2 + 6 * 3 + 6, 'semanal: ' + pagas); assert.ok(DB['bonus/u7'].caixasOuro <= 300 + 20, 'vitalício'); offset = 0;
  // limite por aparelho: 3 cartas por dia somando as contas do aparelho
  await B.bonusTutorial(req('u10', { parte: 'a', fid: 'ttttttttt44444444444' })); let ok10 = 0;
  for (let k = 0; k < 3; k++) { try { await B.sortearOuroCaixa(req('u10', { id: 'apar0000000' + k })); ok10++; } catch (e) { } } assert.strictEqual(ok10, 2); // máx. 2 por conta/dia
  // ---- teto global de Ouro grátis: 1000 por 50 dias
  DB['wallets/t1'] = { gold: 0 }; DB['wallets/t1/ledger/tutorial_a_t1'] = { delta: 40 }; DB['bonus/t1'] = { gratis: [{ t: Date.now() - 10 * 86400e3, g: 995, f: 'video' }] };
  r = await B.sortearOuroCaixa(req('t1', { id: 'teto0000001' })); assert.strictEqual(r.g, 5); assert.strictEqual(gold('t1'), 5);
  await rej(B.sortearOuroCaixa(req('t1', { id: 'teto0000002' })), 'resource-exhausted'); assert.strictEqual(gold('t1'), 5);
  offset = 45 * 86400e3; // as entradas de há 55 dias saem da janela
  r = await B.sortearOuroCaixa(req('t1', { id: 'teto0000003' })); assert.ok(r.g >= 5); offset = 0;
  assert.strictEqual(require('../functions/ouro-gratis.js').TETO, 1000);
  console.log('v161-bonus: tudo OK');
})().catch((e) => { console.error('FALHOU', e); process.exit(1); });
