// v152: jogar o mundo durante o dia: abre o estado do servidor, regista ações, bloqueia a jornada (node tools/v152-dia.js)
const { chromium } = require('playwright'), zlib = require('zlib');
require('./_land');
const G = require('../functions/motor/engine.js');
G.newWorld(); G.mundoAdd('Ana', 300, 1); G.mundoAdd('Rui', 50, 2);
G.S.humans[1].msgs.push({ t: 'SEGREDO-DO-RUI' });
const priv = G.mundoPrivado(300), pub = G.mundoPublico();
if (pub.includes('SEGREDO-DO-RUI')) { console.log('FALHA: o estado público leva dados privados'); process.exit(1); }
const buf = zlib.gzipSync(Buffer.from(pub)), b64 = buf.toString('base64'), pb64 = zlib.gzipSync(Buffer.from(priv)).toString('base64');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: 'pt-PT' });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { console.log('C:', m.text().slice(0, 100)); });
  await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
  await p.addInitScript(([b64, pb64]) => {
    const ok = (v) => Promise.resolve(v); window.__acoes = [];
    window.MISTER_AUTH = { ready: ok({ uid: 'u1' }), user: () => ({ uid: 'u1', name: 'Ana Silva', anon: false }), signedIn: () => true, anon: () => false, logout() {}, email: false, redirectError: () => null,
      mundo: { clubes: () => ok({ 300: { uid: 'u1', nome: 'Ana' } }), eu: () => ok({ club: 300, nome: 'Ana' }), presenca: () => ok({}), classificacao: () => ok(null), historico: () => ok([]), largar: () => ok({}), denunciar: () => ok({}), tatica: () => ok({}), token: () => ok({}),
        meta: () => ok({ g: 1, n: 1, tick: 5 }), estado: () => ok([Uint8Array.from(atob(b64), c => c.charCodeAt(0))]), privado: () => ok({ g: 1, club: 300, d: Uint8Array.from(atob(pb64), c => c.charCodeAt(0)) }), acoes: (l, t) => { window.__acoes.push({ l, t }); if (!window.__rej) { window.__rej = 1; return Promise.reject(Object.assign(new Error('x'), { code: 'functions/failed-precondition', details: { lote: [{ f: 'setTix', a: [1.7] }] } })); } return ok({}); } } };
    const db = { doc: () => ({ get: () => ok({ exists: false }), collection: () => ({ doc: () => ({ get: () => ok({ exists: false }), set: () => ok() }), get: () => ok({ empty: true, docs: [] }) }) }), collection: () => ({ get: () => ok({ empty: true, docs: [], forEach() {} }) }) };
    window.claude = { use: (n) => ok(n === 'db' ? db : { id: () => ok('u1') }) };
  }, [b64, pb64]);
  await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForTimeout(1500);
  await p.click('[data-act=mdopen]'); await p.waitForSelector('[data-act=mdplay]'); await p.click('[data-act=mdplay]');
  await p.waitForSelector('[data-act=mdinfo]', { timeout: 20000 });
  console.log('jogo aberto; botão:', (await p.textContent('[data-act=mdinfo]')).trim());
  await p.waitForTimeout(3000);
  const fim = await p.evaluate(() => ({ q: JSON.parse(localStorage.getItem('mfm_mdq_u1')).q, tix: G.S.clubs[300].tix, n: window.__acoes.length }));
  const T = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; }; let bad = 0;
  console.log(JSON.stringify(fim));
  T(fim.q.length >= 1 && fim.q[0].f === 'setTix' && fim.q[0].a[0] === 1.7, 'o aparelho adotou a lista do servidor');
  T(Math.abs(fim.tix - 1.7) < 1e-9, 'e o mundo foi recarregado com ela (preço dos bilhetes 1.7)');
  T(!errs.length, 'sem erros JS');
  console.log(bad ? 'FALHAS' : 'tudo OK'); await b.close(); process.exit(bad ? 1 : 0);
})();
