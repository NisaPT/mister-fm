// v191: reservas de livres: duas contas a disputar o mesmo jogador, teto de 3, ordem no passo e libertação. Uso: node tools/v191-reservas.js
process.env.MUNDO_SEM_OURO = '1'; // variante v1 sem Ouro: signFree direto (com Ouro usa contractNegotiate, tratado da mesma forma no passo)
let cadeia = Promise.resolve(); // as transações correm uma a uma (como no Firestore, que repete a que perde a corrida)
const Module = require('module'), path = require('path');
const store = new Map(); // caminho -> dados
const ts = (ms) => ({ toMillis: () => ms });
const FV = { serverTimestamp: () => ts(Date.now()), increment: (n) => ({ __inc: n }) };
const merge = (old, d, mg) => { const o = mg ? Object.assign({}, old || {}) : {}; for (const k in d) { const v = d[k]; o[k] = v && v.__inc != null ? ((old && old[k]) || 0) + v.__inc : v; } return o; };
function Doc(p) { return { path: p, id: p.split('/').pop(), async get() { const d = store.get(p); return { exists: d !== undefined, id: this.id, ref: this, data: () => d }; }, async set(d, o) { store.set(p, merge(store.get(p), d, o && o.merge)); }, async update(d) { store.set(p, merge(store.get(p), d, true)); }, async delete() { store.delete(p); }, collection: (c) => Col(p + '/' + c) }; }
function Col(p) { const q = (f) => ({ where: (k, op, v) => q((x) => f(x) && (op === '<' ? x[k] && (x[k].toMillis ? x[k].toMillis() : x[k]) < (v.getTime ? v.getTime() : v) : x[k] === v)), orderBy: () => q(f), limit: () => q(f),
  async get() { const docs = [...store.keys()].filter((k) => k.startsWith(p + '/') && !k.slice(p.length + 1).includes('/') && f(store.get(k))).map((k) => { const d = Doc(k); return { id: d.id, ref: d, data: () => store.get(k) }; }); return { docs, size: docs.length, forEach: (fn) => docs.forEach(fn) }; } });
  return Object.assign(q(() => true), { doc: (i) => Doc(p + '/' + i), async add(d) { const i = 'a' + Math.random().toString(36).slice(2); store.set(p + '/' + i, d); } }); }
const fs_ = { getFirestore: () => ({ doc: Doc, collection: Col, batch: () => { const ops = []; return { set: (r, d, o) => ops.push(() => r.set(d, o)), delete: (r) => ops.push(() => r.delete()), commit: async () => { for (const f of ops) await f(); } }; }, runTransaction: (fn) => { const p = cadeia.then(() => fn({ get: (r) => r.get(), set: (r, d, o) => r.set(d, o) })); cadeia = p.catch(() => {}); return p; } }), FieldValue: FV, Timestamp: { now: () => ts(Date.now()) } };
const load = Module._load;
Module._load = function (r, ...a) {
  if (r === 'firebase-admin/firestore') return fs_; if (r === 'firebase-admin/app') return { initializeApp() {}, getApps: () => [1] };
  if (r === 'firebase-admin/messaging') return { getMessaging: () => ({ send: async () => {} }) };
  if (r.startsWith('firebase-functions')) return { onSchedule: (o, f) => f, onCall: (o, f) => f, HttpsError: class extends Error { constructor(c, m) { super(m); this.code = c; } } };
  return load.call(this, r, ...a);
};
(async () => {
  let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  const B = 'mundo/w1', zl = require('zlib'), sim = require('../functions/mundo-sim.js'), mundo = require('../functions/mundo.js');
  const falha = async (u, pid) => { try { await mundo.mundoReservar({ auth: { uid: u, token: { firebase: { sign_in_provider: 'google.com' } } }, data: { pid } }); return null; } catch (e) { return e; } };
  const reservar = (u, pid) => mundo.mundoReservar({ auth: { uid: u, token: { firebase: { sign_in_provider: 'google.com' } } }, data: { pid } });
  const livera = () => { for (const u of ['u1', 'u2']) { const t = store.get(B + '/treinadores/' + u); if (t) t.resEm = ts(0); } }; // salta o intervalo de 2 s entre pedidos
  for (let i = 0; i < 3; i++) { store.set(B + '/clubes/' + (100 + i * 31), { uid: 'u' + i, nome: 'T' + i }); store.set(B + '/treinadores/u' + i, { club: 100 + i * 31, desde: ts(Date.now() - 3600e3) }); }
  await sim._passo({ jogar: false });
  const buf = () => { const m = store.get(B + '/estado/meta'); return JSON.parse(zl.gunzipSync(Buffer.concat(Array.from({ length: m.n }, (_, k) => Buffer.from(store.get(B + '/estado/p_' + m.g + '_' + k).d)))).toString()); };
  const W0 = buf(), livres = Object.values(W0.players).filter((p) => p.club < 0 && !p.yth && p.ca < 80).slice(0, 6).map((p) => p.id);
  // 1) duas contas ao mesmo tempo pelo mesmo livre: só uma ganha
  const [a, b] = await Promise.allSettled([reservar('u1', livres[0]), reservar('u2', livres[0])]);
  ok(a.status === 'fulfilled' && b.status === 'rejected' && b.reason.code === 'already-exists', 'duas contas ao mesmo tempo: ganha a primeira, a segunda recebe «' + (b.reason && b.reason.message) + '»');
  ok(!/u1|Treinador/.test(b.reason.message), 'a mensagem não diz quem reservou');
  livera(); const rep = await reservar('u1', livres[0]); ok(rep.ok, 'repetir o próprio pedido é aceite (não conta duas vezes)');
  // 2) teto de 3 por treinador
  livera(); await reservar('u1', livres[1]); livera(); await reservar('u1', livres[2]); livera(); const e4 = await falha('u1', livres[3]);
  ok(e4 && e4.code === 'resource-exhausted' && /3 livres/.test(e4.message), '4.ª reserva da mesma conta recusada: ' + (e4 && e4.message));
  const inv = await falha('u2', -3); ok(inv && inv.code === 'invalid-argument', 'jogador inválido recusado');
  livera(); await reservar('u2', livres[3]); ok(store.get(B + '/reservas/' + livres[3]).uid === 'u2', 'a conta 2 ainda pode reservar outro livre');
  const rapido = await falha('u2', livres[5]); ok(rapido && /Calma/.test(rapido.message), 'pedidos seguidos em menos de 2 s recusados');
  // 3) passo: ações repetem-se; a reserva da conta 1 ganha, a conta 2 não leva o livre da conta 1; máx. 3 livres por jornada
  const me1 = W0.clubs[100 + 31].bal, outros = [livres[0], livres[1], livres[2]];
  store.set(B + '/acoes/u2', { lote: [{ f: 'signFree', a: [String(livres[0]), 2000, 2, true] }, { f: 'signFree', a: [livres[3], 2000, 2, false] }], tac: null });
  store.set(B + '/acoes/u1', { lote: [livres[0], livres[1], livres[2], livres[4]].map((id) => ({ f: 'signFree', a: [id, 2000, 2, false] })), tac: null });
  const r = await sim._passo({ slot: 'teste' }); ok(r.ok, 'passo corre');
  const W1 = buf(), c1 = W1.clubs[131].id, c2 = W1.clubs[162].id, dono = (id) => W1.players[id].club;
  ok(dono(livres[0]) === 131 && dono(livres[1]) === 131 && dono(livres[2]) === 131, 'a conta 1 ficou com os 3 livres que reservou');
  ok(dono(livres[0]) !== 162, 'a conta 2 não levou o livre reservado pela conta 1');
  ok(W1.players[livres[4]].club !== 131, 'o 4.º livre da conta 1 é recusado (máx. 3 por jornada)');
  ok(dono(livres[3]) === 162, 'a conta 2 contratou o livre que reservou');
  const msgs = (store.get(B + '/treinadores/u2').ultimo.propostas || []).join(' | ') + ' // ' + (store.get(B + '/treinadores/u1').ultimo.propostas || []).join(' | ');
  ok(/reservou esse jogador primeiro/.test(msgs) && /3 livres por jornada/.test(msgs), 'mensagens claras: ' + msgs.slice(0, 220));
  ok([...store.keys()].filter((k) => k.startsWith(B + '/reservas/')).length === 0, 'reservas libertadas no fim do passo');
  ok(W1.week === W0.week + 1, 'só a jornada fez andar o relógio (semana ' + W0.week + ' → ' + W1.week + ')');
  // 4) cliente alterado: yth=true e ID em texto não fogem à reserva nem ao teto
  // (coberto abaixo)
  // 4b) livre já contratado: nova reserva é possível mas a ação falha com a mensagem do motor
  process.exit(bad ? 1 : 0);
})();
