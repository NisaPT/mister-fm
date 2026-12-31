// v323: contorno do símbolo no topo. Uso: node tools/v323-contorno-topo.js (capturas em /tmp/v323-*.png). 844x390 e 1280x720.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h, n] of [[844, 390, 'hor'], [1280, 720, 'pc']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { document.querySelectorAll('.entov,.ov,.tzov').forEach(o => o.remove()); const h = G.S.humans[0]; h.lvAll = 1; h.ent = 1; G.evInfo(h); h.ev.cx = { s24: 1, s01: 1, s50: 1 }; });
    await p.getByText('Treinador', { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(500);
    await p.click('[data-act=csub][data-v=inv]').catch(() => p.getByText('Inventário', { exact: true }).first().click().catch(() => {})); await p.waitForTimeout(600);
    for (const id of ['s24', 's01', 's50']) {
      await p.locator('[data-act=evcx][data-ym=' + id + ']').click(); await p.waitForTimeout(300);
      const use = p.locator('[data-act=evcxuse]'); if (await use.count()) await use.click(); await p.waitForTimeout(500);
      const sy = await p.evaluate(() => G.evVisual(G.S.humans[0]).sy); ok(sy === id, n + ': ' + id + ' aplicado');
      await p.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); }); await p.waitForTimeout(200);
      console.log(await p.evaluate(() => document.querySelector('.t-id').innerHTML.slice(0,200))); const top = await p.evaluate(() => { const i = document.querySelector('.t-id .crest image'), r = i && i.getBoundingClientRect(), t = document.querySelector('.top2').getBoundingClientRect(), n = document.querySelector('.t-club').getBoundingClientRect(); return i ? { top: r.top - t.top, bot: t.bottom - r.bottom, w: r.width, right: r.right, nameLeft: n.left } : null; });
      ok(!!top, n + ' ' + id + ': topo tem contorno ' + JSON.stringify(top));
      await p.screenshot({ path: '/tmp/v323-' + n + '-' + id + '.png', clip: { x: 0, y: 0, width: w, height: Math.min(h, 120) } });
    }
    ok(errs.length === 0, n + ': sem erros JS ' + errs.join(';')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
