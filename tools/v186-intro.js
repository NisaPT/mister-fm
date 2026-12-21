// v186: intro com 6 s reais e nome mais pequeno (node tools/v186-intro.js)
const { chromium } = require('playwright'), path = require('path'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
(async () => {
  const b = await chromium.launch();
  for (const [nm, W, H] of [['tel horizontal 844x390', 844, 390], ['tel pequeno 740x360', 740, 360], ['PC 1280x800', 1280, 800]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, locale: 'pt-PT' }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.route(/gstatic\.com|googleapis\.com/, r => r.abort()); await pg.goto('file://' + path.resolve('index.html') + '?intro=1');
    const t0 = Date.now(); await pg.waitForSelector('#nisIntro');
    await pg.waitForSelector('#nisIntro', { state: 'detached', timeout: 9000 }); const d = (Date.now() - t0) / 1000;
    ok(d > 5.5 && d < 7.2, nm + ': dura ' + d.toFixed(1) + ' s'); ok(!errs.length, nm + ': sem erros JS');
    await pg.goto('file://' + path.resolve('index.html') + '?intro=1'); await pg.waitForSelector('#nisIntro'); await pg.evaluate(() => window.misterIntro.seek(5.2)); await pg.screenshot({ path: '/tmp/intro-' + W + '.png' }); await ctx.close();
  }
  console.log(bad ? 'FALHAS' : 'tudo OK'); await b.close(); process.exit(bad ? 1 : 0);
})();
