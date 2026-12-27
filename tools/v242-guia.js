// v242: faixa «Guia» visível em cada página (node tools/v242-guia.js)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[780, 360], [844, 390], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    const clear = () => p.evaluate(() => { document.querySelectorAll('.entov,.ov,.hqov').forEach(o => o.remove()); document.querySelectorAll('#toasts').forEach(o => o.innerHTML = ''); });
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; }); await clear();
    const tabs = await p.$$eval('.rail2 [data-act=tab]', l => l.map(e => e.dataset.t)); let n = 0;
    for (const t of tabs) {
      await clear(); await p.click(`.rail2 [data-act=tab][data-t=${t}]`); await clear();
      const g = await p.$('.pg-guide');
      if (g) { n++; const r = await g.evaluate(e => { const b = e.getBoundingClientRect(); return { h: b.height, ov: e.scrollWidth > e.clientWidth + 1, pw: document.documentElement.scrollWidth > innerWidth }; });
        ok(!r.pw, `${w}x${h} ${t}: sem scroll horizontal da página`); if (h < 521) ok(r.h <= 34, `${w}x${h} ${t}: faixa ${Math.round(r.h)}px ≤ 34`); }
    }
    ok(n >= 15, `${w}x${h}: ${n} páginas com guia`);
    await clear(); await p.click('.rail2 [data-act=tab][data-t=squad]'); await clear(); await p.screenshot({ path: `/tmp/v242-squad-${w}.png` });
    await p.click('.pg-guide .pgg-x'); ok(!(await p.$('.pg-guide')), '✕ esconde'); 
    ok(await p.evaluate(() => JSON.parse(localStorage.getItem('mister.guide')).squad === 1), 'guardado em localStorage');
    await clear(); await p.click('.rail2 [data-act=tab][data-t=help]'); await clear(); await p.click('[data-act=guideon]'); await clear();
    await p.click('.rail2 [data-act=tab][data-t=squad]'); ok(!!(await p.$('.pg-guide')), 'Mostrar dicas repõe');
    await clear(); await p.click('.t-act .hq'); ok(await p.isVisible('.hqbox'), '? continua a abrir'); await p.click('.hqbox .x');
    ok(errs.length === 0, 'sem erros ' + errs.join('|')); await ctx.close();
  }
  await b.close(); console.log(bad ? 'FALHOU' : 'PASSOU'); process.exit(bad ? 1 : 0);
})();
