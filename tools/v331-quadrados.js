// v331: «Para fazer» só no sino; inventário e loja em quadradinhos (node tools/v330-quadrados.js)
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
    const clear = () => p.evaluate(() => { document.querySelectorAll('.entov,.ov,.hqov').forEach(o => o.remove()); });
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; h.xp = 1e6; const i = G.invOf(h); i.pts = 40; i.lvl = 2; i.c5 = 1; i.dbl = 1; }); await clear();
    ok(await p.$('.h-todo') == null, `${w}: Painel sem cartão «Para fazer»`);
    ok(await p.$('.bellb') != null, `${w}: sino no topo`);
    await p.screenshot({ path: `/tmp/s/painel-${w}.png` });
    await p.click('.bellb'); await p.waitForTimeout(300); ok(await p.$('.bellov') != null, `${w}: sino abre a lista`); await clear();
    await p.click('[data-act=tab][data-t=coach]'); await p.waitForTimeout(400); await clear();
    await p.click('[data-act=csub][data-s=inv]'); await p.waitForTimeout(400); await clear();
    const n = await p.$$eval('.invg .invt', l => l.length), wd = await p.$$eval('.invg .invt', l => l.map(x => Math.round(x.getBoundingClientRect().width)));
    ok(n > 3 && new Set(wd).size <= 2, `${w}: inventário em grelha (${n} quadrados, larguras ${[...new Set(wd)]})`);
    await p.screenshot({ path: `/tmp/s/inv-${w}.png` });
    ok(errs.length === 0, `${w}: sem erros JS ${errs.join('|')}`);
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
