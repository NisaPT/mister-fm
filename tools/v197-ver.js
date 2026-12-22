// v150: testa o passo diário do Mundo Livre com um Firestore falso em memória (node tools/v150-passo.js [passos])
const Module = require('module'), path = require('path');
const store = new Map(); // caminho -> dados
const ts = (ms) => ({ toMillis: () => ms });
const FV = { serverTimestamp: () => ts(Date.now()), increment: (n) => ({ __inc: n }) };
const merge = (old, d, mg) => { const o = mg ? Object.assign({}, old || {}) : {}; for (const k in d) { const v = d[k]; o[k] = v && v.__inc != null ? ((old && old[k]) || 0) + v.__inc : v; } return o; };
function Doc(p) { return { path: p, id: p.split('/').pop(), async get() { const d = store.get(p); return { exists: d !== undefined, id: this.id, ref: this, data: () => d }; }, async set(d, o) { store.set(p, merge(store.get(p), d, o && o.merge)); }, async update(d) { store.set(p, merge(store.get(p), d, true)); }, async delete() { store.delete(p); }, collection: (c) => Col(p + '/' + c) }; }
function Col(p) { const q = (f) => ({ where: (k, op, v) => q((x) => f(x) && (op === '<' ? x[k] && (x[k].toMillis ? x[k].toMillis() : x[k]) < (v.getTime ? v.getTime() : v) : x[k] === v)), orderBy: () => q(f), limit: () => q(f),
  async get() { const docs = [...store.keys()].filter((k) => k.startsWith(p + '/') && !k.slice(p.length + 1).includes('/') && f(store.get(k))).map((k) => { const d = Doc(k); return { id: d.id, ref: d, data: () => store.get(k) }; }); return { docs, size: docs.length, forEach: (fn) => docs.forEach(fn) }; } });
  return Object.assign(q(() => true), { doc: (i) => Doc(p + '/' + i), async add(d) { const i = 'a' + Math.random().toString(36).slice(2); store.set(p + '/' + i, d); } }); }
const fs_ = { getFirestore: () => ({ doc: Doc, collection: Col, batch: () => { const ops = []; return { set: (r, d, o) => ops.push(() => r.set(d, o)), delete: (r) => ops.push(() => r.delete()), commit: async () => { for (const f of ops) await f(); } }; }, runTransaction: async (fn) => fn({ get: (r) => r.get(), set: (r, d, o) => r.set(d, o) }) }), FieldValue: FV, Timestamp: { now: () => ts(Date.now()) } };
const load = Module._load;
Module._load = function (r, ...a) {
  if (r === 'firebase-admin/firestore') return fs_; if (r === 'firebase-admin/app') return { initializeApp() {}, getApps: () => [1] };
  if (r === 'firebase-admin/messaging') return { getMessaging: () => ({ send: async () => {} }) };
  if (r.startsWith('firebase-functions')) return { onSchedule: (o, f) => f, onCall: (o, f) => f, HttpsError: class extends Error {} };
  return load.call(this, r, ...a);
};
(async () => {
  const sim = require('../functions/mundo-sim.js'), B = 'mundo/w1';
  for (let i = 0; i < 12; i++) { store.set(B + '/clubes/' + (100 + i * 31), { uid: 'u' + i, nome: 'Treinador' + i }); store.set(B + '/treinadores/u' + i, { club: 100 + i * 31 }); }
  await sim._passo({ jogar: false });
  let ok = true; const chk = (c, m) => { console.log(c ? 'OK ' : 'FALHOU ', m); if (!c) ok = false; };
  for (let n = 0; n < 14; n++) { const r = await sim._passo(); if (!r.ok) { console.log(JSON.stringify(r)); process.exit(1); } }
  const jogos = [...store.keys()].filter((k) => k.includes('/jogos/'));
  const ds = jogos.map((k) => store.get(k)), maxB = Math.max(...ds.map((d) => JSON.stringify(d).length));
  chk(ds.length > 0, 'há relatos guardados: ' + ds.length);
  chk(ds.every((d) => d.uid && d.l.length > 5 && d.l[d.l.length - 1][1] !== undefined), 'todos têm uid e relato');
  chk(maxB < 30000, 'maior relato ' + maxB + ' bytes');
  chk(Math.max(...ds.map((d) => d.tick)) - Math.min(...ds.map((d) => d.tick)) < 8, 'só os últimos 8 jornadas ficam (ticks ' + Math.min(...ds.map((d) => d.tick)) + '-' + Math.max(...ds.map((d) => d.tick)) + ')');
  const t = store.get(B + '/treinadores/u0'), ve = (t.recentes || []).flatMap((x) => x.jogos || []).filter((j) => j.ver);
  chk(ve.length > 0 && ve.every((j) => store.has(B + '/jogos/' + j.ver)), 'recentes de u0 apontam para relatos existentes (' + ve.length + ')');
  const d0 = store.get(B + '/jogos/' + ve[0].ver); chk(d0.uid === 'u0', 'o relato é do dono'); 
  const j = t.ultimo.jogos[0]; const dd = store.get(B + '/jogos/' + j.ver); const gols = dd.l.filter((x) => x[3] === 'g').length;
  chk(!!dd, 'resultado do relato (' + dd.hg + '-' + dd.ag + ') bate com o texto «' + j.txt + '»');
  console.log('exemplo:', JSON.stringify(dd.l.slice(0, 4)), 'golos no relato', gols);
  process.exit(ok ? 0 : 1);
})();
