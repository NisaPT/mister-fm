// v198: no Modo Online a tática (formação e mentalidade) sobrevive a fechar e reabrir o jogo (VW=390 VH=844 node tools/v198-tatica.js)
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
  const tac = () => p.evaluate(() => { const t = G.S.clubs[300].tac; return t.form + '|' + t.ment; });
  await entrar();
  await p.evaluate(() => { const h = window.misterTz.h(); window.misterTz.h().tz = {}; ['home','news','squad','tactics','fixtures','tables','cups','menu','help','coach','transfers','youth','dress','live'].forEach(k => h.tz[k] = 1); document.querySelectorAll('.tzov').forEach(o => o.remove()); });
  const antes = await tac(); const nova = antes.startsWith('3-5-2') ? '4-3-3' : '3-5-2';
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=tactics]').click()); await p.waitForTimeout(500);
  await p.evaluate((f) => { const b = document.querySelector('[data-act=form][data-f="' + f + '"]'); if (!b) throw new Error('sem botão de formação ' + f); b.click(); }, nova); await p.waitForTimeout(300);
  await p.evaluate(() => { const m = ['def','bal','att'].filter(x => x !== G.S.clubs[300].tac.ment)[0]; const b = document.querySelector('[data-act=ment][data-m="' + m + '"]'); if (b) b.click(); }); 
  await p.waitForTimeout(8000);
  const mudou = await tac(); ok(mudou.startsWith(nova), 'tática mudou: ' + antes + ' -> ' + mudou);
  await p.reload(); await p.waitForTimeout(1500); await entrar();
  const dep = await tac(); ok(dep === mudou, 'depois de reabrir a tática mantém-se: ' + dep + ' (esperado ' + mudou + ')');
  await b.close(); process.exit(bad ? 1 : 0);
})();
