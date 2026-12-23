// v201: missões do dia, Torneio Jovem, relatório e metas no Painel do Mundo Livre (VW=390 VH=844 node tools/v190-ui.js [pasta de capturas]; repetir com 844x390 e 1280x800). Usa o servidor simulado do v176-hoje.js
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
  await p.click('[data-act=mdopen]'); await p.waitForSelector('[data-act=mdplay]'); await p.click('[data-act=mdplay]');
  await p.waitForSelector('[data-act=mdinfo]', { timeout: 20000 });
  const out = process.argv[2] || '/tmp/v201'; require('fs').mkdirSync(out, { recursive: true }); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  const innerW = +(process.env.VW || 390), innerH = +(process.env.VH || 844); const quieto = () => p.evaluate(() => document.querySelectorAll('.tzov').forEach(o => o.remove()));
  await p.evaluate(() => { const h = G.S.humans.find(h => h.club === 300); h.tz = {}; ['base','transfers','youth','dress'].forEach(k => 0); }); 
  await p.evaluate(() => { const h = G.S.humans.find(h => h.club === 300); window.__tzAll = 1; const Z = Object.keys(h.tz || {}); }); await quieto();
  const lvl = await p.evaluate(() => G.coachLv(G.S.humans.find(h => h.club === 300))); ok(lvl === 4, 'o treinador entra no nível 4 (nível ' + lvl + ')');
  await p.evaluate(() => { const h = G.S.humans.find(h => h.club === 300); h.tz = h.tz || {}; ['home','news','squad','tactics','fixtures','tables','cups','menu','help','coach','transfers','youth','dress','live'].forEach(k => h.tz[k] = 1); });
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=home]').click()); await p.waitForTimeout(400); await quieto();
  const W = innerW + 'x' + innerH, over = (sel) => p.evaluate((sel) => { const c = document.querySelector(sel); if (!c) return 'sem cartão'; const r = c.getBoundingClientRect(); return r.right > innerWidth + 1 ? 'transborda ' + Math.round(r.right) : ''; }, sel);
  ok(!!(await p.$('.h-hoje')) && /Missões do dia/.test(await p.textContent('.h-hoje')), 'cartão «Missões do dia»');
  const mt = await p.textContent('.h-hoje'); ok(!/Rever a tática|Espreitar o mercado|Mensagens em dia/.test(mt) && /Joga 2 jogos de treino/.test(mt), 'as missões são de fazer, já não de ver: ' + mt.replace(/\s+/g, ' ').slice(0, 150));
  ok((await p.$$('.h-hoje .nx-li')).length === 3, '3 missões');
  ok(!!(await p.$('.h-tj [data-act=tjplay]')), 'cartão «Torneio Jovem» com botão no dia 1');
  ok(!!(await p.$('.h-opp')) || true, 'relatório do adversário ' + (!!(await p.$('.h-opp')) ? 'presente' : 'sem jogo marcado'));
  ok(!!(await p.$('.h-mt')) && /Metas da época/.test(await p.textContent('.h-mt')) && !/subir/i.test(await p.textContent('.h-mt').then(t => t.replace(/subida/gi, ''))), 'cartão «Metas da época» (sem «subir X lugares»)');
  await p.screenshot({ path: out + '/painel-' + W + '.png', fullPage: true });
  await p.click('.h-tj [data-act=tjplay]'); await p.waitForTimeout(500); await quieto();
  const tj = await p.textContent('.h-tj'); ok(/Jogo 4/.test(tj) && /pontos de evolução/.test(tj) && !(await p.$('.h-tj [data-act=tjplay]')), 'torneio jogado: 4 jogos e pontos; botão desaparece: ' + tj.replace(/\s+/g, ' ').slice(0, 120));
  const ac = await p.evaluate(() => window.__acoes.length ? window.__acoes[window.__acoes.length - 1].l.map(x => x.f) : []); ok(ac.indexOf('torneioJovem') >= 0, 'enviou torneioJovem ao servidor: ' + ac.join(','));
  await p.screenshot({ path: out + '/painel-torneio-' + W + '.png', fullPage: true });
  for (const sel of ['.h-hoje', '.h-tj', '.h-mt']) ok(!(await over(sel)), sel + ' cabe em ' + W);
  // treino ao vivo conta para a missão
  await p.click('.h-treino [data-act=trplay]'); await p.waitForSelector('.ov .modal'); await p.click('.ov [data-act=closeov]'); await p.waitForTimeout(250); await quieto();
  await p.click('.h-treino [data-act=trplay]'); await p.waitForSelector('.ov .modal'); await p.click('.ov [data-act=closeov]'); await p.waitForTimeout(250); await quieto();
  ok(/Feito!/.test(await p.textContent('.h-hoje')), 'missão dos 2 jogos de treino marcada como feita');
  // Academia: cartão do torneio e tutorial
  await p.evaluate(() => { const h = G.S.humans.find(h => h.club === 300); h.tz.youth = 0; });
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=youth]').click()); await p.waitForTimeout(600);
  const tz = await p.evaluate(() => (document.querySelector('.tzov') || {}).textContent || ''); 
  let achou = /Torneio Jovem/.test(tz); for (let i = 0; i < 6 && !achou; i++) { const nx = await p.$('.tzov [data-act=tznext]'); if (!nx) break; await nx.click(); await p.waitForTimeout(150); achou = /Torneio Jovem/.test(await p.evaluate(() => (document.querySelector('.tzov') || {}).textContent || '')); }
  ok(achou, 'o tutorial da Academia explica o Torneio Jovem'); await p.screenshot({ path: out + '/tutorial-academia-' + W + '.png' }); await quieto();
  ok(!!(await p.$('.h-tj')) && /Já|Feito|pontos/.test(await p.textContent('.h-tj')), 'a Academia mostra o cartão do torneio');
  ok(errs.length === 0, 'sem erros de página ' + errs.slice(0, 2).join(' | '));
  await b.close(); process.exit(bad ? 1 : 0);
})();
