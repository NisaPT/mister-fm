// v201: o servidor repete os jogos de treino: o dia vem do servidor e só 3 contam. Uso: node tools/v201-servidor.js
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
  const sim = require('../functions/mundo-sim.js'), B = 'mundo/w1', zl = require('zlib'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  store.set(B + '/clubes/100', { uid: 'u0', nome: 'T0' }); store.set(B + '/treinadores/u0', { club: 100 });
  await sim._passo({ jogar: false });
  const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  // o cliente tenta datas falsas: torneio 2 vezes e 3 jogos de treino de «ontem» (o servidor troca sempre o dia)
  const lote = [{ f: 'dmDia', a: ['1999-01-01'] }, { f: 'torneioJovem', a: ['1999-01-01'] }, { f: 'torneioJovem', a: ['2030-01-01'] }, { f: 'treinoAmigavel', a: ['1999-01-02'] }, { f: 'treinoAmigavel', a: ['1999-01-03'] }];
  store.set(B + '/acoes/u0', { lote, tac: null });
  const r = await sim._passo(); ok(r.ok, 'passo corre');
  const meta = store.get(B + '/estado/meta'), buf = Buffer.concat(Array.from({ length: meta.n }, (_, k) => Buffer.from(store.get(B + '/estado/p_' + meta.g + '_' + k).d)));
  const S = JSON.parse(zl.gunzipSync(buf).toString()), h = S.humans[0];
  ok(h.dm && h.dm.d === hoje, 'missões: o dia é o do servidor (' + (h.dm && h.dm.d) + ')');
  ok(h.tj && h.tj.d === hoje && h.tj.tot > 0 && h.tj.tot <= 16, 'Torneio Jovem: dia do servidor, ' + (h.tj && h.tj.tot) + ' pontos (≤ 16)');
  ok(h.dm && h.dm.ok.tr === 1 && h.dm.c === 150, 'missão dos 2 jogos de treino paga 1 vez (150 €): ' + (h.dm && h.dm.c));
  const t = store.get(B + '/treinadores/u0'); ok(t.torneioJovem && t.torneioJovem[hoje] && t.torneioJovem[hoje].pontos === h.tj.tot, 'registo do torneio por dia no treinador: ' + JSON.stringify(t.torneioJovem));
  ok(t.missoes && t.missoes[hoje] && t.missoes[hoje].moedas === 150 && t.missoes[hoje].feitas.indexOf('tr') >= 0, 'registo «missão + dia» no treinador: ' + JSON.stringify(t.missoes));
  ok(/recusada/.test(t.ultimo.propostas.join(' | ')), 'o 2.º torneio do dia foi recusado e o jogador foi avisado: ' + t.ultimo.propostas.join(' | ').slice(0, 140));
  // 2.º passo no mesmo dia, mesmas ações: nada se paga outra vez
  const tot0 = h.tj.tot, c0 = h.dm.c; store.set(B + '/acoes/u0', { lote: [{ f: 'torneioJovem', a: ['x'] }, { f: 'treinoAmigavel', a: ['x'] }, { f: 'treinoAmigavel', a: ['x'] }], tac: null });
  store.set(B + '/estado/meta', Object.assign({}, store.get(B + '/estado/meta'), { slot: null }));
  await sim._passo(); const m2 = store.get(B + '/estado/meta'), b2 = Buffer.concat(Array.from({ length: m2.n }, (_, k) => Buffer.from(store.get(B + '/estado/p_' + m2.g + '_' + k).d))), h2 = JSON.parse(zl.gunzipSync(b2).toString()).humans[0];
  ok(h2.tj.tot === tot0 && h2.dm.c === c0, 'repetir no mesmo dia não paga outra vez (torneio ' + h2.tj.tot + ', missões ' + h2.dm.c + ' €)');
  process.exit(bad ? 1 : 0);
})();
