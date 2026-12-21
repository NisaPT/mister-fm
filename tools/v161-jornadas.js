// v161: 2 jornadas por dia: testa o passo com Firestore falso: recentes (máx. 8), jogos múltiplos na mesma jornada (liga + taças), agendamento 09:00/20:00 (node tools/v161-jornadas.js [passos])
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
  const sim = require('../functions/mundo-sim.js'), N = +process.argv[2] || 30, B = 'mundo/w1', fs = require('fs');
  const src = fs.readFileSync(__dirname + '/../functions/mundo-sim.js', 'utf8');
  if (!/schedule: '0 9,20 \* \* \*'/.test(src) || !/let r = await passo\(\{ slot \}\)/.test(src)) { console.log('FALHA: agendamento 09:00 e 20:00 em falta'); process.exit(1); }
  for (let i = 0; i < 12; i++) { store.set(B + '/clubes/' + (100 + i * 31), { uid: 'u' + i, nome: 'T' + i }); store.set(B + '/treinadores/u' + i, { club: 100 + i * 31, ultimo: { semana: 0, jogo: 'registo antigo' } }); } // registo antigo sem recentes
  await sim._passo({ jogar: false });
  let multi = 0, maxJ = 0, N2 = 0;
  for (let n = 0; n < N; n++) {
    const r = await sim._passo(); if (!r.ok) { console.log('FALHA passo', JSON.stringify(r)); process.exit(1); }
    for (let i = 0; i < 12; i++) { const u = store.get(B + '/treinadores/u' + i).ultimo; maxJ = Math.max(maxJ, (u.jogos || []).length); if ((u.jogos || []).length >= 2) { multi++; if (multi === 1) console.log('exemplo 2+ jogos na jornada:', JSON.stringify(u.jogos)); } }
  }
  // idempotência por jornada: o mesmo horário não joga duas vezes; outro horário joga
  { const sem = (await sim._passo({ jogar: false })).semana, r1 = await sim._passo({ slot: 'T1' }), r2 = await sim._passo({ slot: 'T1' }), r3 = await sim._passo({ slot: 'T2' });
    console.log('slot: 1.ª semana', r1.semana, '| repetida ignorada', !!r2.ignorado, '| outro horário semana', r3.semana);
    if (!(r1.semana === sem + 1 && r2.ignorado && r3.semana === sem + 2 && store.get(B + '/estado/meta').slot === 'T2')) { console.log('FALHA idempotência'); process.exit(1); }
    N2 = 2; }
  // trava presa: assumida, com erro registado e alerta
  { const m = store.get(B + '/estado/meta'); store.set(B + '/estado/meta', Object.assign({}, m, { ocupado: ts(Date.now() - 20 * 60e3) }));
    const logs = []; const ce = console.error; console.error = (...x) => logs.push(x.join(' ')); const r = await sim._passo({ jogar: false }); console.error = ce;
    console.log('trava presa: ok', r.ok, '| alerta', logs.some((x) => x.includes('MUNDO_ALERTA')), '| erro gravado depois do passo limpo', store.get(B + '/estado/meta').erro);
    if (!r.ok || !logs.some((x) => x.includes('MUNDO_ALERTA'))) { console.log('FALHA trava'); process.exit(1); } }
  // limite de escritas de mundoAcoes: 2 chamadas seguidas, a segunda recusada
  { const mu = require('../functions/mundo.js'); store.set(B + '/acoes/u0', undefined); store.delete(B + '/acoes/u0');
    const req = { auth: { uid: 'u0', token: { firebase: { sign_in_provider: 'google.com' } } }, data: { lote: [] } };
    let e1 = null, e2 = null; try { await mu.mundoAcoes(req); } catch (e) { e1 = e; } try { await mu.mundoAcoes(req); } catch (e) { e2 = e; }
    console.log('acoes: 1.ª', e1 ? 'erro ' + e1.message : 'ok', '| 2.ª seguida', e2 ? 'recusada' : 'aceite');
    if (e1 || !e2) { console.log('FALHA limite acoes'); process.exit(1); }
    // v180: a lista tem de continuar a guardada
    const wait = (ms) => new Promise((r) => setTimeout(r, ms)), go = async (lote) => { await wait(450); try { await mu.mundoAcoes({ auth: req.auth, data: { lote } }); return 'ok'; } catch (e) { return e.code || e.message; } };
    const A = { f: 'setTix', a: [1] }, B2 = { f: 'setTix', a: [2] };
    const r1 = await go([A]), r2 = await go([A, B2]), r3 = await go([B2]), r4 = await go([A, { f: 'setTix', a: [9] }]), r5 = await go(new Array(201).fill(A));
    { const d0 = store.get(B + '/acoes/u0'); store.set(B + '/acoes/u0', Object.assign({}, d0, { n: 1500 })); const rc = await go([A, B2]); console.log('acoes teto diário:', rc); if (rc !== 'resource-exhausted') { console.log('FALHA teto diário'); process.exit(1); } store.set(B + '/acoes/u0', d0); }
    console.log('acoes prefixo:', r1, r2, r3, r4, r5);
    if (r1 !== 'ok' || r2 !== 'ok' || r3 !== 'failed-precondition' || r4 !== 'failed-precondition' || r5 !== 'invalid-argument') { console.log('FALHA prefixo'); process.exit(1); } }
  const t = store.get(B + '/treinadores/u0'), rc = t.recentes, ticks = rc.map((x) => x.tick);
  console.log('recentes', rc.length, 'ticks', ticks.join(','), '| máx. jogos numa jornada', maxJ, '| jornadas com 2+ jogos', multi, '| hora', rc[0].hora);
  const ok = rc.length === Math.min(8, N + N2) && ticks.every((x, i) => i === 0 || x === ticks[i - 1] - 1) && ticks[0] === N + N2 && rc.every((x) => x.hora === '09:00' || x.hora === '20:00') && t.ultimo.tick === N + N2 && maxJ >= 2;
  console.log(ok ? 'OK' : 'FALHA'); process.exit(ok ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
