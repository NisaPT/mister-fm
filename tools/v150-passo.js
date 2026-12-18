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
  const sim = require('../functions/mundo-sim.js'), N = +process.argv[2] || 8, B = 'mundo/w1';
  for (let i = 0; i < 12; i++) { store.set(B + '/clubes/' + (100 + i * 31), { uid: 'u' + i, nome: 'Treinador' + i }); store.set(B + '/treinadores/u' + i, { club: 100 + i * 31 }); }
  store.set(B + '/taticas/100', { uid: 'u0', form: '4-3-3', ment: 'att', ins: { press: 2 } });
  // v152: ações do dia: uma válida (preço do bilhete), uma proibida (loja) e uma de jogador alheio
  const um = await sim._passo({ jogar: false }); console.log('juntar', JSON.stringify({ ok: um.ok, treinadores: um.treinadores, semana: um.semana }));
  store.set(B + '/acoes/u0', { lote: [{ f: 'setTix', a: [15] }, { f: 'shopEvo', a: [100] }, { f: 'release', a: [1] }, { f: 'inexistente', a: [] }], tac: { form: '3-5-2', ment: 'def', ins: { press: 0 }, xi: [-1, -1, -1], subs: [] } });
  for (let n = 0; n < N; n++) {
    if (n === 3) store.delete(B + '/clubes/131'); // um treinador sai: o clube volta à IA
    if (n === 4) store.set(B + '/clubes/50', { uid: 'u99', nome: 'Novo' }); // e entra outro
    const r = await sim._passo(); console.log(JSON.stringify(r));
    if (!r.ok) process.exit(1);
    if (n === 0) console.log('feedback u0:', JSON.stringify(store.get(B + '/treinadores/u0').ultimo.propostas));
  }
  console.log('historico', [...store.keys()].filter((k) => k.includes('/historico/')).length, 'titulos u0', store.get(B + '/treinadores/u0').titulos, 'epocas', store.get(B + '/treinadores/u0').epocas);
  console.log('ações em fila depois:', store.has(B + '/acoes/u0'));
  const t = store.get(B + '/treinadores/u0'); console.log('ultimo', JSON.stringify(t.ultimo));
  // v153: o estado público não leva dados privados e cada treinador tem o seu registo
  { const zl = require('zlib'), pm = store.get(B + '/publico/meta'), em = store.get(B + '/estado/meta');
    const buf = Buffer.concat(Array.from({ length: pm.n }, (_, k) => Buffer.from(store.get(B + '/publico/p_' + pm.g + '_' + k).d)));
    const pub = JSON.parse(zl.gunzipSync(buf).toString()), priv = store.get(B + '/privado/u0');
    const msgsPub = pub.humans.reduce((s, h) => s + h.msgs.length, 0), mine = JSON.parse(zl.gunzipSync(Buffer.from(priv.d)).toString());
    console.log('publico: humanos', pub.humans.length, 'mensagens no público', msgsPub, '| privado u0 mensagens', mine.msgs.length, '| erro no meta público?', 'erro' in pm || 'ocupado' in pm, '| g igual', pm.g === em.g && priv.g === em.g);
    if (msgsPub || !mine.msgs.length || 'ocupado' in pm) { console.log('FALHA'); process.exit(1); } }
  console.log('classificacoes', [...store.keys()].filter((k) => k.includes('/classificacao/')).length, 'partes', [...store.keys()].filter((k) => k.includes('/estado/p_')).length);
})().catch((e) => { console.error(e); process.exit(1); });
