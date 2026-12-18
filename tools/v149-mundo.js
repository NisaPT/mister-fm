// v149: teste do ecrã Mundo Livre com um servidor simulado (node tools/v149-mundo.js)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
  await p.addInitScript(() => {
    const taken = { 0: { uid: 'x', nome: 'Rui' } }; let me = null;
    const ok = (v) => Promise.resolve(v);
    window.MISTER_AUTH = { ready: ok({ uid: 'u1' }), user: () => ({ uid: 'u1', name: 'Ana Silva', anon: false }), signedIn: () => true, anon: () => false, logout() {}, email: false, redirectError: () => null,
      mundo: { clubes: () => ok(taken), eu: () => ok(me), presenca: () => ok({}), escolher: (c, n) => { if (taken[c]) return Promise.reject(new Error('Esse clube já tem treinador.')); taken[c] = { uid: 'u1', nome: n }; me = { club: c, nome: n }; return ok({}); }, largar: () => { me = { club: -1 }; return ok({}); }, denunciar: () => ok({}) } };
    const db = { doc: () => ({ get: () => ok({ exists: false }), collection: () => ({ doc: () => ({ get: () => ok({ exists: false }), set: () => ok() }), get: () => ok({ empty: true, docs: [] }) }) }), collection: () => ({ get: () => ok({ empty: true, docs: [], forEach() {} }) }) };
    window.claude = { use: (n) => ok(n === 'db' ? db : { id: () => ok('u1') }) };
  });
  await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForTimeout(1500);
  await p.click('[data-act=mdopen]'); await p.waitForSelector('.mdw .mdc'); 
  const rows = await p.$$eval('.mdw .mdc', r => r.length); console.log('linhas', rows);
  await p.screenshot({ path: '/tmp/mundo0.png' }); await p.click('[data-act=mdpick] >> nth=0'); await p.fill('#mdname', 'Ana'); await p.click('[data-act=mdgo]'); await p.waitForSelector('[data-act=mdleave]');
  console.log((await p.textContent('.mdw')).slice(0, 220));
  await p.screenshot({ path: '/tmp/mundo.png' });
  console.log('erros', errs); await b.close();
})();
