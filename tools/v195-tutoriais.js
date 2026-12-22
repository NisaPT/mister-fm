// v195: no Modo Online os tutoriais vistos e o separador aberto sobrevivem a sair e voltar a entrar (VW=390 VH=844 node tools/v195-tutoriais.js)
const { chromium } = require('playwright'), zlib = require('zlib');
require('./_land');
const G = require('../functions/motor/engine.js');
G.newWorld(); G.mundoAdd('Ana', 300, 1); G.mundoAdd('Rui', 50, 2);
G.S.humans[1].msgs.push({ t: 'SEGREDO-DO-RUI' });
const priv = G.mundoPrivado(300), pub = G.mundoPublico();
if (pub.includes('SEGREDO-DO-RUI')) { console.log('FALHA: o estado público leva dados privados'); process.exit(1); }
const buf = zlib.gzipSync(Buffer.from(pub)), b64 = buf.toString('base64'), pb64 = zlib.gzipSync(Buffer.from(priv)).toString('base64');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +(process.env.VW || 390), height: +(process.env.VH || 844) }, locale: 'pt-PT' });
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
  let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  const entrar = async () => { await p.click('[data-act=mdopen]'); await p.waitForSelector('[data-act=mdplay]'); await p.click('[data-act=mdplay]'); await p.waitForSelector('[data-act=mdinfo]', { timeout: 20000 }); await p.waitForTimeout(1200); };
  const tz = () => p.$('.tzov');
  await entrar();
  ok(!!(await tz()), '1.ª entrada: abre o tutorial do Painel');
  await p.evaluate(() => { const h = G.S.humans.find(h => h.club === 300); window.__antes = JSON.stringify(h.tz || {}); });
  await p.click('.tz-all'); await p.waitForTimeout(500);
  ok(!(await tz()), 'saltar todos fecha o tutorial');
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=squad]').click()); await p.waitForTimeout(500);
  ok(!(await tz()), 'Plantel não repete o tutorial na mesma sessão');
  await p.reload(); await p.waitForTimeout(1500);
  await entrar();
  ok(!(await tz()), 'depois de sair e voltar a entrar NÃO repete os tutoriais');
  const t = await p.evaluate(() => document.querySelector('.rail2 [aria-current],.rail2 .on,.bnav .on') ? (document.querySelector('.rail2 .on,.bnav .on').dataset.t || '') : ''); 
  const tab = await p.evaluate(() => window.misterTz && 1 ? JSON.parse(localStorage.getItem('mfm_mdui_u1')).tab : '');
  ok(tab === 'squad', 'o separador onde ficaste fica guardado: ' + tab);
  ok(!!(await p.$('.nx-head')) , 'ecrã aberto no jogo');
  const lim = await p.evaluate(() => { const h = window.misterTz.h(); return Object.keys(h.tz || {}).length; }); ok(lim > 5, 'h.tz restaurado (' + lim + ' zonas)');
  await b.close(); process.exit(bad ? 1 : 0);
})();
