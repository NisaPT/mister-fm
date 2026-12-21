// v183: teste do Ouro por login diário e por conquistas (functions/ouro-diario.js), com um Firestore simulado em memória.
// Uso: node tools/v183-ouro.js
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
const req = (uid, data, app = true, anon = false) => ({ auth: { uid, token: { firebase: { sign_in_provider: anon ? 'anonymous' : 'google.com' } } }, app: app ? { appId: 'x' } : undefined, data });
const gold = (u) => (DB['wallets/' + u] || {}).gold || 0;
const rej = async (p, code) => { try { await p; assert.fail('devia falhar'); } catch (e) { assert.strictEqual(e.code, code, e.message); } };
const B = require(path.join(__dirname, '../functions/bonus.js'));
const O = require(path.join(__dirname, '../functions/ouro-diario.js'));
const FID = 'abcdefghij1234567890', DIA = 86400e3;
const login = (u, anon) => O.ouroLogin(req(u, {}, true, anon)), conq = (u, id) => O.ouroConquista(req(u, { id }));
const ledger = (u, id) => DB['wallets/' + u + '/ledger/' + id];
(async () => {
  let r;
  // alinha o relógio ao início de um dia UTC + 1 h para os saltos de 24 h caírem sempre em dias seguidos
  const t = Date.now(); offset = (Math.floor(t / DIA) + 1) * DIA + 3600e3 - t;
  // ---- sem direito: sem App Check / anónimo / sem tutorial
  await rej(O.ouroLogin(req('u1', {}, false)), 'failed-precondition');
  await rej(login('u1', true), 'permission-denied');
  await rej(O.ouroLogin({ data: {} }), 'unauthenticated');
  await rej(conq('u1', 'inventada'), 'invalid-argument');
  r = await login('u1'); assert.strictEqual(r.estado, 'sem-a'); assert.strictEqual(gold('u1'), 0);
  r = await conq('u1', 'liga'); assert.strictEqual(r.estado, 'sem-a'); assert.strictEqual(gold('u1'), 0);
  r = await B.bonusTutorial(req('u1', { parte: 'a', fid: FID })); assert.strictEqual(r.estado, 'creditado'); assert.strictEqual(gold('u1'), 40);
  // ---- login: dia 1 = 1 Ouro; repetir no mesmo dia não paga
  r = await login('u1'); assert.strictEqual(r.estado, 'creditado'); assert.strictEqual(r.g, 1); assert.strictEqual(r.seq, 1); assert.strictEqual(gold('u1'), 41);
  r = await login('u1'); assert.strictEqual(r.estado, 'ja'); assert.strictEqual(gold('u1'), 41);
  r = await Promise.all([login('u1'), login('u1')]); assert.strictEqual(gold('u1'), 41);
  r = await O.ouroLogin(req('u1', { estado: true })); assert.strictEqual(r.hoje, true); assert.strictEqual(r.seq, 1);
  // ---- dias seguidos 2..7: 1 Ouro e 6 ao 7.º
  const esperado = { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 6 };
  for (let s = 2; s <= 7; s++) { offset += DIA; r = await login('u1'); assert.strictEqual(r.seq, s); assert.strictEqual(r.g, esperado[s], 'dia ' + s); }
  assert.strictEqual(gold('u1'), 41 + 5 + 6);
  assert.strictEqual(ledger('u1', 'login_u1_' + new Date(Date.now()).toISOString().slice(0, 10)).delta, 6);
  // ---- falhar um dia reinicia a sequência
  offset += 2 * DIA; r = await login('u1'); assert.strictEqual(r.seq, 1); assert.strictEqual(r.g, 1);
  // ---- até ao 30.º: 7, 14, 21, 28 dão 6; o 30.º dá 1+20; depois recomeça no dia 1
  let tot = 0, g30 = 0;
  for (let s = 2; s <= 30; s++) {
    offset += DIA; DB['bonus/u1'].sem = []; DB['bonus/u1'].gratis = []; // limpa os tetos (testados mais abaixo) para isolar a sequência
    r = await login('u1'); assert.strictEqual(r.seq, s); tot += r.g; if (s === 30) g30 = r.g;
  }
  assert.strictEqual(g30, 21); assert.strictEqual(tot, 4 * 6 + 24 * 1 + 21 + 1 /* dia 29 */ - 1);
  offset += DIA; DB['bonus/u1'].sem = []; r = await login('u1'); assert.strictEqual(r.seq, 1);
  // ---- conquistas: valores, uma só vez; teto de 40 por semana com dívida paga depois
  DB['bonus/u1'].sem = []; DB['bonus/u1'].gratis = []; const g0 = gold('u1');
  r = await conq('u1', 'liga'); assert.strictEqual(r.estado, 'creditado'); assert.strictEqual(r.g, 25); assert.strictEqual(gold('u1'), g0 + 25);
  r = await conq('u1', 'liga'); assert.strictEqual(r.estado, 'ja'); assert.strictEqual(gold('u1'), g0 + 25);
  await Promise.all([conq('u1', 'taca'), conq('u1', 'taca')]); assert.strictEqual(gold('u1'), g0 + 40); // 25 + 15 = 40 = teto da semana, taça paga uma só vez
  r = await conq('u1', 'subida'); assert.strictEqual(r.estado, 'adiado'); assert.strictEqual(gold('u1'), g0 + 40);
  offset += DIA; r = await login('u1'); assert.strictEqual(r.estado, 'sem-ouro'); assert.strictEqual(r.seq, 2); // semana cheia: o dia conta para a sequência, sem Ouro
  // uma semana depois a dívida paga-se
  offset += 8 * DIA; let g1 = gold('u1');
  r = await conq('u1', 'subida'); assert.strictEqual(r.estado, 'creditado'); assert.strictEqual(r.g, 20); assert.strictEqual(gold('u1'), g1 + 20);
  // conquista de 100 Ouro (título europeu) paga-se em fatias de ≤40 por semana, sem nunca passar de 100
  g1 = gold('u1'); let pago = 0;
  for (let i = 0; i < 4 && pago < 100; i++) { r = await conq('u1', 'europeu'); pago = r.pago; offset += 8 * DIA; }
  assert.strictEqual(pago, 100); assert.strictEqual(gold('u1'), g1 + 100); r = await conq('u1', 'europeu'); assert.strictEqual(r.estado, 'ja'); assert.strictEqual(gold('u1'), g1 + 100);
  // ---- conta com bónus retido ou recusado não recebe
  await B.bonusTutorial(req('u2', { parte: 'a', fid: 'zzzzzzzzzz9999999999' })); DB['bonus/u2'].recusado = true;
  r = await login('u2'); assert.strictEqual(r.estado, 'sem-a'); r = await conq('u2', 'liga'); assert.strictEqual(r.estado, 'sem-a');
  // ---- aparelho: no máximo 2 contas por dia a receber o login; 2.ª conta do mesmo aparelho ainda recebe, uma 3.ª nem tem bónus
  await B.bonusTutorial(req('u3', { parte: 'a', fid: FID })); // 2.ª conta do aparelho FID (retida só na parte B)
  r = await login('u3'); assert.strictEqual(r.estado, 'sem-a'); // a 2.ª conta do aparelho fica retida: sem login nem conquistas até à revisão humana
  DB['bonus/u3'].retido = null; r = await login('u3'); assert.strictEqual(r.estado, 'creditado'); // libertada pela revisão: já recebe
  const h = DB['bonus/u3'].hash; DB['bonus_aparelhos/' + h].loginN = 2; DB['bonus_aparelhos/' + h].loginDia = new Date(Date.now()).toISOString().slice(0, 10); offset += DIA; // aparelho cheio hoje
  DB['bonus_aparelhos/' + h].loginDia = new Date(Date.now()).toISOString().slice(0, 10); r = await login('u3'); assert.strictEqual(r.estado, 'aparelho'); assert.strictEqual((DB['bonus/u3'].login || {}).seq, 1);
  console.log('ok: ouro-diario');
})().catch((e) => { console.error(e); process.exit(1); });
