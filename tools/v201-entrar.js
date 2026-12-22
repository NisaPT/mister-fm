// v201: entrada imediata no mundo (node tools/v201-entrar.js). Servidor: mundoEntrar com um Firestore falso. Ecrã: escolher o clube e abrir logo, sem «volta daqui a 15 minutos».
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
const zlib = require('zlib'), B = 'mundo/w1';
let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
const escolhe = (uid, club) => { store.set(B + '/clubes/' + club, { uid, nome: 'T' + uid }); store.set(B + '/treinadores/' + uid, { club, nome: 'T' + uid }); };
const larga = (uid) => { const t = store.get(B + '/treinadores/' + uid); store.delete(B + '/clubes/' + t.club); store.set(B + '/treinadores/' + uid, { club: -1 }); };
const publico = () => { const m = store.get(B + '/publico/meta'); return Buffer.concat(Array.from({ length: m.n }, (_, k) => Buffer.from(store.get(B + '/publico/p_' + m.g + '_' + k).d))); };
const registo = (uid) => { const p = store.get(B + '/privado/' + uid); return p && JSON.parse(zlib.gunzipSync(Buffer.from(p.d)).toString()); };
const noMundo = (club) => JSON.parse(zlib.gunzipSync(publico()).toString()).humans.filter((h) => h.club === club);

async function servidor() {
  const sim = require('../functions/mundo-sim.js'), entrar = (uid) => sim.mundoEntrar({ auth: { uid } });
  escolhe('a', 300); await entrar('a'); ok(noMundo(300).length === 1 && registo('a').club === 300, 'mundo por criar: o 1.º treinador entra na hora');
  await sim._passo(); await sim._passo();
  const antes = { g: store.get(B + '/publico/meta').g, tick: store.get(B + '/publico/meta').tick };
  await entrar('a'); ok(store.get(B + '/publico/meta').g === antes.g, 'quem já está no mundo não gasta um passo');
  const semPub = zlib.gzipSync(zlib.gunzipSync(publico())), xpA = registo('a').xp;
  escolhe('b', 50); const t0 = Date.now(); await entrar('b');
  ok(noMundo(50).length === 1 && registo('b').club === 50, 'novo treinador entra na hora (' + (Date.now() - t0) + ' ms sem rede)');
  ok(store.get(B + '/publico/meta').tick === antes.tick, 'entrar não joga nenhuma jornada'); ok(registo('a').xp === xpA && registo('a').msgs.length > 0, 'quem já lá estava não perde nada');
  const ui = { sem: semPub.toString('base64'), com: publico().toString('base64'), priv: Buffer.from(store.get(B + '/privado/b').d).toString('base64') };
  larga('a'); escolhe('c', 300); await entrar('c');
  ok(noMundo(300).length === 1 && noMundo(300)[0].name === 'Tc' && registo('c').name === 'Tc' && !registo('a'), 'clube trocado de dono: o novo não herda o registo do anterior');
  store.set(B + '/estado/meta', Object.assign({}, store.get(B + '/estado/meta'), { ocupado: ts(Date.now()) })); escolhe('d', 131);
  setTimeout(() => store.set(B + '/estado/meta', Object.assign({}, store.get(B + '/estado/meta'), { ocupado: null })), 4000);
  await entrar('d'); ok(noMundo(131).length === 1, 'jornada a correr: espera e entra a seguir');
  const sem = await entrar('z').then(() => null, (e) => e); ok(!!sem, 'sem clube: recusado');
  if (global.gc) { const m = []; for (let i = 0; i < 6; i++) { await sim._passo({ jogar: false }); global.gc(); m.push(Math.round(process.memoryUsage().heapUsed / 1e6)); } ok(m[5] - m[1] < 40, 'memória estável entre passos (MB): ' + m.join(' ')); }
  return ui;
}
async function ecra(ui, modo) { // modo: ok | falha (função indisponível)
  const { chromium } = require('playwright'); require('./_land');
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: 'pt-PT' });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.route('**/firebase-adapter.js', (r) => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', (r) => r.fulfill({ body: '' }));
  await p.addInitScript(([ui, modo]) => {
    const ok = (v) => Promise.resolve(v), by = (x) => Uint8Array.from(atob(x), (c) => c.charCodeAt(0)); let me = null, dentro = false; window.__entrar = 0; window.__toasts = [];
    new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => { if (n.textContent) window.__toasts.push(n.textContent.slice(0, 200)); }))).observe(document, { childList: true, subtree: true });
    window.MISTER_AUTH = { ready: ok({ uid: 'b' }), user: () => ({ uid: 'b', name: 'Tb', anon: false }), signedIn: () => true, anon: () => false, logout() {}, email: false, redirectError: () => null,
      mundo: { clubes: () => ok({}), eu: () => ok(me), presenca: () => ok({}), classificacao: () => ok(null), historico: () => ok([]), tatica: () => ok({}), token: () => ok({}), acoes: () => ok({}),
        escolher: () => { me = { club: 50, nome: 'Tb' }; return ok({}); },
        entrar: () => { window.__entrar++; return modo === 'falha' ? Promise.reject(Object.assign(new Error('internal'), { code: 'functions/internal' })) : new Promise((r) => setTimeout(() => { dentro = true; r({ ok: true }); }, 1500)); },
        meta: () => ok({ g: dentro ? 2 : 1, n: 1, tick: 2 }), estado: (m) => ok([by(m.g === 2 ? ui.com : ui.sem)]), privado: () => ok(dentro ? { g: 2, club: 50, d: by(ui.priv) } : null) } };
    const db = { doc: () => ({ get: () => ok({ exists: false }), collection: () => ({ doc: () => ({ get: () => ok({ exists: false }), set: () => ok() }), get: () => ok({ empty: true, docs: [] }) }) }), collection: () => ({ get: () => ok({ empty: true, docs: [], forEach() {} }) }) };
    window.claude = { use: (n) => ok(n === 'db' ? db : { id: () => ok('b') }) };
  }, [ui, modo]);
  await p.goto('file://' + require('path').resolve(__dirname, '../index.html')); await p.waitForTimeout(1500);
  await p.click('[data-act=mdopen]'); await p.waitForSelector('.mdw .mdc'); await p.click('[data-act=mdpick] >> nth=0'); await p.fill('#mdname', 'Tb'); await p.click('[data-act=mdgo]');
  await p.waitForSelector('[data-act=mdplay]'); const t0 = Date.now(); await p.click('[data-act=mdplay]');
  if (modo === 'ok') {
    const abriu = await p.waitForSelector('[data-act=mdinfo]', { timeout: 20000 }).then(() => true, () => false);
    ok(abriu, 'ecrã: escolher e abrir logo entra no jogo com um toque (' + (Date.now() - t0) + ' ms, servidor simulado a 1,5 s)');
    ok(await p.evaluate(() => G.S.humans[G.S.turn].club) === 50, 'ecrã: abre no clube certo');
  } else {
    await p.waitForTimeout(4000); const t = (await p.evaluate(() => window.__toasts)).join('|');
    ok(/Tenta de novo daqui a um instante/.test(t) && !/internal/.test(t), 'ecrã: se o servidor falhar, aviso claro'); ok(await p.isEnabled('[data-act=mdplay]'), 'ecrã: e o botão «Abrir o jogo» volta a funcionar');
  }
  ok(!/15 minutos/.test((await p.evaluate(() => window.__toasts.filter((x) => x.length < 200))).join('|')), 'ecrã: nunca aparece «15 minutos»'); ok(!errs.length, 'ecrã: sem erros ' + errs.join(' | ')); await b.close();
}
(async () => { const ui = await servidor(); await ecra(ui, 'ok'); await ecra(ui, 'falha'); console.log(bad ? bad + ' FALHA(S)' : 'TUDO OK'); process.exit(bad ? 1 : 0); })().catch((e) => { console.error(e); process.exit(1); });
