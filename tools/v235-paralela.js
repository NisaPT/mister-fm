// v235: botão Continuar guiado no Mundo Livre (VW=844 VH=390 node tools/v235-continuar.js [pasta]; repetir com 1280x800). Usa o servidor simulado do v209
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
  const errs = []; p.on('pageerror', e => errs.push(e.stack.split('\n').slice(0,4).join(' / '))); 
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
  await p.click("[data-act=mdopen]"); await p.waitForSelector(".t-act", { timeout: 8000 }); await p.waitForSelector("[data-act=mdinfo]", { timeout: 20000 });
  await p.evaluate(() => { const h = G.S.humans.find(h => h.club === 300); h.tz = h.tz || {}; ['home','news','squad','tactics','fixtures','tables','cups','menu','help','coach','transfers','youth','dress','live','club'].forEach(k => h.tz[k] = 1); });
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=menu]').click()); await p.waitForTimeout(500); await p.evaluate(() => document.querySelectorAll('.tzov,.ov').forEach(o => o.remove())); await p.waitForSelector("[data-act=mdpar]", { timeout: 5000 });
  let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  const out = process.argv[2] || '/tmp/v235'; require('fs').mkdirSync(out, { recursive: true }); const W = +(process.env.VW || 844), Hh = +(process.env.VH || 390);
  await p.screenshot({ path: out + '/mundo-' + W + 'x' + Hh + '.png' });
  await p.click('[data-act=mdpar]'); await p.waitForTimeout(400); await p.screenshot({ path: out + '/confirmar-' + W + 'x' + Hh + '.png' });
  const yes = await p.$('text=Começar carreira'); ok(!!yes, 'pede confirmação'); await yes.click(); await p.waitForTimeout(3500);
  const r = await p.evaluate(() => ({ n: G.S.humans.length, ritmo2: !!G.S.ritmo2, nome: G.S.humans[0].name, club: G.S.clubs[G.S.humans[0].club].name, mundo: !!window.U && !!U.mundo }));
  ok(r.n === 1 && !r.ritmo2 && r.nome === 'Ana' && r.club === 'CD Monte Trigo', 'jogo individual novo, mesmo clube e nome: ' + JSON.stringify(r));
  await p.screenshot({ path: out + '/solo-' + W + 'x' + Hh + '.png' });
  ok(!errs.length, 'sem erros de página ' + errs.join('|'));
  await b.close(); console.log(bad ? 'FALHOU' : 'PASSOU'); process.exit(bad ? 1 : 0);
})();
