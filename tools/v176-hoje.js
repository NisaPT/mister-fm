// v176: Mundo Livre, cartão "O que fazer hoje" no Painel (node tools/v176-hoje.js [pasta de capturas]). Usa o mesmo servidor simulado do v152-dia.js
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
  const errs = []; p.on('pageerror', e => errs.push(e.message)); 
  await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
  await p.addInitScript(([b64, pb64]) => {
    const ok = (v) => Promise.resolve(v); window.__acoes = [];
    window.MISTER_AUTH = { ready: ok({ uid: 'u1' }), user: () => ({ uid: 'u1', name: 'Ana Silva', anon: false }), signedIn: () => true, anon: () => false, logout() {}, email: false, redirectError: () => null,
      mundo: { clubes: () => ok({ 300: { uid: 'u1', nome: 'Ana' } }), eu: () => ok({ club: 300, nome: 'Ana' }), presenca: () => ok({}), classificacao: () => ok(null), historico: () => ok([]), largar: () => ok({}), denunciar: () => ok({}), tatica: () => ok({}), token: () => ok({}),
        meta: () => ok({ g: 1, n: 1, tick: 5 }), estado: () => ok([Uint8Array.from(atob(b64), c => c.charCodeAt(0))]), privado: () => ok({ g: 1, club: 300, d: Uint8Array.from(atob(pb64), c => c.charCodeAt(0)) }), acoes: (l, t) => { window.__acoes.push({ l, t }); return ok({}); } } };
    const db = { doc: () => ({ get: () => ok({ exists: false }), collection: () => ({ doc: () => ({ get: () => ok({ exists: false }), set: () => ok() }), get: () => ok({ empty: true, docs: [] }) }) }), collection: () => ({ get: () => ok({ empty: true, docs: [], forEach() {} }) }) };
    window.claude = { use: (n) => ok(n === 'db' ? db : { id: () => ok('u1') }) };
  }, [b64, pb64]);
  await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForTimeout(1500);
  await p.click('[data-act=mdopen]'); await p.waitForSelector('[data-act=mdplay]'); await p.click('[data-act=mdplay]');
  await p.waitForSelector('[data-act=mdinfo]', { timeout: 20000 });
  const out = process.argv[2] || '/tmp/v176'; require('fs').mkdirSync(out, { recursive: true }); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  await p.evaluate(() => { const h = G.S.humans.find(h => h.club === 300); h.lvAll = 99; h.tut = {}; h.tz = {}; h.tzOld = 1; });
  await p.evaluate(() => { const h = G.S.humans.find(h => h.club === 300); h.tzOld = 1; document.querySelectorAll('.tzov').forEach(o => o.remove()); }); await p.evaluate(() => document.querySelector('[data-act=tab][data-t=home]')?.click()); await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelectorAll('.tzov').forEach(o => o.remove()));
  ok(!!(await p.$('.h-hoje')), 'cartão O que fazer hoje no Painel');
  const n0 = await p.textContent('.h-hoje .nx-n'); console.log('progresso inicial', n0);
  await p.screenshot({ path: out + '/hoje_antes.png' });
  for (const t of ['tactics', 'squad', 'transfers']) { await p.evaluate((t) => document.querySelector('[data-act=tab][data-t=' + t + ']')?.click(), t); await p.waitForTimeout(400); }
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=home]')?.click()); await p.waitForTimeout(500);
  const n1 = await p.textContent('.h-hoje .nx-n'); console.log('progresso depois', n1);
  ok(parseInt(n1) > parseInt(n0), 'o progresso sobe ao abrir os separadores (' + n0 + ' -> ' + n1 + ')');
  ok(!!(await p.$('.h-hoje .nx-li.done')), 'tarefas feitas ficam marcadas');
  ok(/Próxima jornada às \d\d:00/.test(await p.textContent('.h-hoje')), 'mostra a próxima jornada');
  await p.screenshot({ path: out + '/hoje_depois.png' });
  ok(!errs.length, 'sem erros JS ' + errs.slice(0, 2).join('|')); await b.close(); process.exit(bad ? 1 : 0);
})();
