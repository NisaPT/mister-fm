// v209 (a partir da v190): jogo de treino AO VIVO no Painel do Mundo Livre (VW=390 VH=844 node tools/v209-ui.js [pasta de capturas]; repetir com 844x390 e 1280x800). Usa o servidor simulado do v176-hoje.js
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
  await p.click('[data-act=mdopen]'); await p.waitForSelector('.t-act', { timeout: 8000 });
  await p.waitForSelector('[data-act=mdinfo]', { timeout: 20000 });
  const out = process.argv[2] || '/tmp/v209'; require('fs').mkdirSync(out, { recursive: true }); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  const innerW = +(process.env.VW || 390), innerH = +(process.env.VH || 844); const quieto = () => p.evaluate(() => document.querySelectorAll('.tzov').forEach(o => o.remove()));
  await p.evaluate(() => { const h = G.S.humans.find(h => h.club === 300); h.tz = {}; ['base','transfers','youth','dress'].forEach(k => 0); }); 
  await p.evaluate(() => { const h = G.S.humans.find(h => h.club === 300); window.__tzAll = 1; const Z = Object.keys(h.tz || {}); }); await quieto();
  const lvl = await p.evaluate(() => G.coachLv(G.S.humans.find(h => h.club === 300))); ok(lvl === 4, 'o treinador entra no nível 4 (nível ' + lvl + ')');
  await p.evaluate(() => { const h = G.S.humans.find(h => h.club === 300); h.tz = h.tz || {}; ['home','news','squad','tactics','fixtures','tables','cups','menu','help','coach','transfers','youth','dress','live'].forEach(k => h.tz[k] = 1); });
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=home]').click()); await p.waitForTimeout(400); await quieto();
  ok(!!(await p.$('.h-treino')), 'cartão «Jogo de treino» no Painel');
  const rivais = await p.$$('.h-treino [data-act=trplay]'); ok(rivais.length >= 1, 'há ' + rivais.length + ' adversário(s) sugerido(s)');
  const wk0 = await p.evaluate(() => [G.S.week, G.S.day]);
  const pill = () => p.textContent('.h-treino .nx-pill'); ok((await pill()).trim() === '●●●', 'três bolas cheias antes: ' + (await pill()));
  await p.screenshot({ path: out + '/painel-treino-vertical.png' });
  const jogar = async (shot) => {
    await p.click('.h-treino [data-act=trplay]'); await p.waitForTimeout(800); console.log('DBG', await p.evaluate(() => [document.body.innerText.slice(0,150), document.querySelectorAll('.ov').length]), errs); await p.screenshot({ path: '/tmp/dbg.png' }); await p.waitForSelector('#mx', { timeout: 5000 }); await quieto();
    ok((await p.$$('#mx [class*=pl], #mx .dot, #dots *')).length >= 10, 'campo com jogadores das duas equipas');
    ok(!!(await p.$('[data-act=playpause]')) && !!(await p.$('.mxc .seg')), 'botões Começar e Lento/Normal/Rápido');
    if (shot) await p.screenshot({ path: out + '/treino-ao-vivo-' + innerW + 'x' + innerH + '.png' });
    await p.click('[data-act=playpause]'); await p.waitForTimeout(1500); await p.click('[data-act=skip]');
    await p.waitForSelector('.ov .modal', { timeout: 15000 });
  };
  await jogar(true);
  const txt = await p.textContent('.ov .modal'); ok(/Jogo de treino/.test(txt) && /–/.test(txt) && /Restam 2 hoje/.test(txt), 'resultado mostrado, restam 2: ' + txt.replace(/\s+/g, ' ').slice(0, 120));
  await p.screenshot({ path: out + '/resultado-vertical.png' });
  await p.click('.ov [data-act=closeov]'); await p.waitForTimeout(300); await quieto();
  ok((await pill()).trim() === '○●●', 'uma bola gasta: ' + (await pill()));
  ok(JSON.stringify(await p.evaluate(() => [G.S.week, G.S.day])) === JSON.stringify(wk0), 'o relógio não andou');
  const ac = await p.evaluate(() => window.__acoes.length ? window.__acoes[window.__acoes.length - 1].l.map(x => x.f) : []); ok(ac.indexOf('treinoAmigavel') >= 0 && ac.indexOf('treinoJogo') < 0, 'enviou ao servidor só treinoAmigavel: ' + ac.join(','));
  for (let i = 0; i < 2; i++) { await jogar(false); await p.click('.ov [data-act=closeov]'); await p.waitForTimeout(250); await quieto(); }
  ok((await pill()).trim() === '○○○' && !(await p.$('.h-treino [data-act=trplay]')), 'ao 3.º jogo fecha: ' + (await pill()));
  await p.screenshot({ path: out + '/painel-treino-' + innerW + 'x' + innerH + '.png' });
  const over = await p.evaluate(() => { const c = document.querySelector('.h-treino'); if (!c) return 'sem cartão'; const r = c.getBoundingClientRect(); return r.right > innerWidth + 1 ? 'transborda ' + Math.round(r.right) : ''; }); ok(!over, 'cartão cabe em ' + innerW + 'x' + innerH + ' ' + over);
  ok(errs.length === 0, 'sem erros de página ' + errs.slice(0, 2).join(' | '));
  await b.close(); process.exit(bad ? 1 : 0);
})();
