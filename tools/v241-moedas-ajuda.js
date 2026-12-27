// v241: ±10%, avisos sem etiquetas, «?», carteira e moedas Mister (node tools/v241-moedas-ajuda.js)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  const ctx = await b.newContext({ viewport: { width: 780, height: 360 }, locale: 'pt-PT', deviceScaleFactor: 2 }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
  await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
  await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
  await p.click('.su [data-act=ajuda]'); ok(await p.isVisible('.hqbox'), '? no Novo jogo'); await p.click('.hqbox .x'); ok(!(await p.$('.hqov')), '? fecha');
  await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
  await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
  const clear = () => p.evaluate(() => { document.querySelectorAll('.entov,.ov,.hqov').forEach(o => o.remove()); document.querySelectorAll('#toasts').forEach(o => o.innerHTML = ''); });
  await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; }); await clear();
  const tabs = await p.$$eval('.rail2 [data-act=tab]', l => l.map(e => e.dataset.t));
  for (const t of tabs) { await clear(); await p.click(`.rail2 [data-act=tab][data-t=${t}]`); await clear(); await p.click('.t-act .hq'); const n = await p.$$eval('.hqbox li', l => l.length); ok(n > 0, 'ajuda ' + t + ' (' + n + ')'); }
  await clear(); await p.click('.rail2 [data-act=tab][data-t=home]'); await clear(); await p.screenshot({ path: '/tmp/v241-painel.png' });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'cabe na largura');
  await p.click('.t-act .hq'); await p.screenshot({ path: '/tmp/v241-ajuda.png' }); await clear();
  await p.click('.walchip'); ok((await p.textContent('.wal-g')).includes('10'), 'carteira com 10 moedas'); await p.screenshot({ path: '/tmp/v241-carteira.png' });
  await p.click('.wal [data-act=clren]'); await p.fill('#clnm', 'Aguiar Novo'); await p.click('[data-act=clrensave]');
  let r = await p.evaluate(() => ({ n: G.S.clubs[G.S.humans[0].club].name, mm: G.S.humans[0].mm, c: G.mmClubCost(G.S.humans[0]) }));
  ok(r.n === 'Aguiar Novo' && r.mm === 10 && r.c === 50, '1.ª vez grátis ' + JSON.stringify(r));
  r = await p.evaluate(() => G.clubRename(0, 'Outro Nome')); ok(!r.ok && /50/.test(r.txt), '2.ª vez pede 50');
  r = await p.evaluate(() => { const h = G.S.humans[0], q = G.squad(h.club).filter(x => !x.yth); const a = G.renamePlayer(0, q[0].id, 'Rui', 'Costa'), m1 = h.mm; const c = G.renamePlayer(0, q[1].id, 'Nuno', 'Silva'), m2 = h.mm; h.mm = 2; const d = G.renamePlayer(0, q[2].id, 'Ana', 'Lima'); h.mm = 10; return [a.ok, m1, c.ok, m2, d.ok]; });
  ok(JSON.stringify(r) === '[true,7,true,4,false]', 'jogador custa 3 ' + JSON.stringify(r));
  await clear(); await p.click('.rail2 [data-act=tab][data-t=club]'); await clear(); ok(await p.isVisible('[data-act=clren]'), 'botão nome no Clube'); await p.waitForTimeout(1500); await p.screenshot({ path: '/tmp/v241-clube.png' });
  await clear(); await p.click('.rail2 [data-act=tab][data-t=transfers]'); await clear();
  const pid = await p.evaluate(() => { const me = G.S.humans[0].club; return Object.values(G.S.players).find(x => x && x.club >= 0 && x.club !== me && !x.yth && G.S.clubs[x.club].lg === G.S.clubs[me].lg).id; });
  await p.evaluate(id => { const x = document.createElement('button'); x.dataset.act = 'dealopen'; x.dataset.p = id; document.getElementById('main').appendChild(x); x.click(); }, pid);
  await p.fill('[data-dt=fee]', '10000'); await p.click('[data-act=dealfee][data-k="0.1"]'); ok(await p.inputValue('[data-dt=fee]') === '11000', '+10%');
  await p.click('[data-act=dealfee][data-k="-0.1"]'); ok(await p.inputValue('[data-dt=fee]') === '9900', '−10%');
  await p.screenshot({ path: '/tmp/v241-proposta.png' });
  await p.click('.modal .hq'); ok(await p.isVisible('.hqbox'), '? na proposta'); await p.click('.hqbox .x'); ok(await p.isVisible('.modal [data-dt=fee]'), 'proposta continua aberta');
  await clear(); await p.evaluate(() => { window.__t = 1; }); 
  ok(errs.length === 0, 'sem erros ' + errs.join(' | '));
  await b.close(); console.log(bad ? 'FALHOU' : 'PASSOU'); process.exit(bad ? 1 : 0);
})();
