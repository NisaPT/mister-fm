// v301: página Treinador em abas Skills/Inventário/Contrato (node tools/v301-treinador-abas.js)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [667, 375], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    const clear = () => p.evaluate(() => { document.querySelectorAll('.entov,.ov,.hqov').forEach(o => o.remove()); document.querySelectorAll('#toasts').forEach(o => o.innerHTML = ''); });
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; }); await clear();
    await p.click('.rail2 [data-act=tab][data-t=coach]'); await clear();
    const names = await p.$$eval('.nx-tabs button span', l => l.map(e => e.textContent));
    ok(names.join() === 'Skills,Inventário,Contrato', `${w}x${h}: abas ${names}`);
    ok(!!(await p.$('.skrow')) && !(await p.$('.invg')) && !(await p.$('.ckv')), 'Skills: só barras');
    await p.screenshot({ path: `/tmp/v301-sk-${w}.png` });
    await p.click('[data-act=csub][data-s=inv]'); ok(!!(await p.$('.invg')) && !(await p.$('.skrow')), 'Inventário');
    await p.screenshot({ path: `/tmp/v301-inv-${w}.png` });
    await p.click('[data-act=csub][data-s=ct]'); ok(!!(await p.$('.ckv')) && !(await p.$('.tutl')), 'Contrato sem texto explicativo');
    await p.screenshot({ path: `/tmp/v301-ct-${w}.png` });
    await p.click('.t-act .hq'); await p.waitForSelector('.hqbox');
    const t = await p.$eval('.hqbox', e => e.textContent); ok(/O que dá cada nível/.test(t) && /Como ganhar experiência/.test(t) && /renovar/i.test(t), 'ajuda tem as explicações');
    ok(errs.length === 0, 'sem erros ' + errs.join('|')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
