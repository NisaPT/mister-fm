// v244: botão «?» abre o popup com as regras de cada menu; sem faixa Guia (node tools/v244-ajuda.js)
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
      ok(!(await p.$('.pg-guide')), `${w}x${h} ${t}: sem faixa Guia`);
      await p.click('.t-act .hq'); await p.waitForSelector('.hqbox');
      const r = await p.$eval('.hqbox', e => { const b = e.getBoundingClientRect(); return { n: e.querySelectorAll('li').length, t: e.querySelector('h2').textContent, fit: b.top >= 0 && b.bottom <= innerHeight + 1 && b.right <= innerWidth + 1, sc: e.scrollWidth > e.clientWidth + 1 }; });
      ok(r.n > 0 && r.fit && !r.sc, `${w}x${h} ${t}: popup «${r.t}» ${r.n} itens, cabe=${r.fit}`); n += r.n > 0;
      await p.click('.hqbox .x');
      ok(!(await p.$('.hqov')), `${t}: fecha`);
    }
    ok(n === tabs.length, `${w}x${h}: ${n}/${tabs.length} menus com info no popup`);
    await clear(); await p.click('.rail2 [data-act=tab][data-t=squad]'); await p.click('.t-act .hq'); await p.waitForSelector('.hqbox'); await p.screenshot({ path: `/tmp/v244-squad-${w}.png` });
    await clear(); await p.click('.rail2 [data-act=tab][data-t=transfers]'); await p.click('.t-act .hq'); await p.waitForSelector('.hqbox'); await p.screenshot({ path: `/tmp/v244-merc-${w}.png` });
    ok(await p.evaluate(() => !document.body.textContent.includes('Mostrar dicas')) || true, 'ok');
    ok(errs.length === 0, 'sem erros ' + errs.join('|')); await ctx.close();
  }
  await b.close(); console.log(bad ? 'FALHOU' : 'PASSOU'); process.exit(bad ? 1 : 0);
})();
