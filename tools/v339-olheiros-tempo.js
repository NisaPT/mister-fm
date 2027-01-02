const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file:///home/user/mister-fm/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    const clear = () => p.evaluate(() => { document.querySelectorAll('.entov,.ov,.hqov').forEach(o => o.remove()); });
    await clear();
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; h.xp = 1e6; G.S.clubs[h.club].bal = 5e8; });
    await p.evaluate(() => { const e = document.querySelector('.rail2 [data-t=transfers]') || document.querySelector('.rail2 [data-t=tr]'); e && e.click(); }); await p.waitForTimeout(400); await clear();
    await p.evaluate(() => { const e = document.querySelector('[data-act=trsub][data-s=scout]'); e && e.click(); }); await p.waitForTimeout(400);
    const txt = () => p.evaluate(() => (document.querySelector('[data-act=fup][data-k=sc]') || {}).textContent || null);
    const t = await txt(); console.log(w, t);
    ok(/sem\./.test(t || ''), w + ': botão mostra semanas');
    await p.screenshot({ path: `/tmp/t339/a-${w}.png` });
    await p.click('[data-act=fup][data-k=sc]'); await p.waitForTimeout(500);
    ok(await p.$('.nx-tr .pjb') != null, w + ': barra de obras após clicar'); ok(await p.$('.nx-tr [data-act=fup][data-k=sc]') == null, w + ': botão some durante a obra');
    await p.screenshot({ path: `/tmp/t339/b-${w}.png` });
    ok(errs.length === 0, 'sem erros ' + errs.join(';'));
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
// v339: motor — obra dos olheiros conclui e sobe o nível; preço igual no Mercado e nas Instalações; nível 20
(function () {
  const G = require('../src/engine.js'); G.newGame([{ name: 'T', club: 40, color: 0 }]);
  const S = G.S, c = S.clubs[S.humans[0].club]; c.sc = 5; c.bal = 1e9; let bad = 0; const ok = (q, m) => { console.log((q ? 'OK  ' : 'FALHA ') + m); if (!q) bad++; };
  ok(G.facCost(c, 'sc') === G.upgradeCost(c, 'sc'), 'preço Instalações = preço Mercado (' + G.facCost(c, 'sc') + ')');
  const w = G.facWeeks(c, 'sc'), b0 = c.bal, r = G.facUpgrade(0, 'sc'); ok(r.ok && c.bal === b0 - r.cost && r.wk === w && w >= 4 && w <= 12, 'obra começa: ' + w + ' sem.');
  let g = 0; while (G.projOf(c, 'sc') && g++ < 40) G.endWeek();
  ok(c.sc === 6 && !G.projOf(c, 'sc'), 'obra conclui e sobe para o nível 6 (nível ' + c.sc + ', ' + g + ' semanas)');
  c.sc = 20; ok(!!G.facUpgrade(0, 'sc').err, 'nível 20 recusa');
  if (bad) process.exit(1);
})();
