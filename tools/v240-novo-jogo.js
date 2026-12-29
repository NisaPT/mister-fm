// v240: ecrã Novo jogo (node tools/v240-novo-jogo.js)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[780, 360], [844, 390], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT', deviceScaleFactor: 2 }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su'); await p.screenshot({ path: `/tmp/v240-vazio-${w}.png` });
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.waitForTimeout(600); await p.screenshot({ path: `/tmp/v240-clube-${w}.png` });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight), w + 'x' + h + ': cabe no ecrã');
    ok(await p.evaluate(() => { const r = document.querySelector('.su-go').getBoundingClientRect(); return r.bottom <= innerHeight && r.right <= innerWidth; }), 'botão Assinar visível');
    await p.click('[data-act=setn][data-n="2"]'); await p.click('[data-act=sucoach][data-i="1"]');
    await p.click('[data-act=suc][data-v=ENG]'); await p.click('[data-act=rndclub]');
    ok(await p.$eval('[data-i="1"][data-f=club]', e => !!e.value), 'treinador 2 tem clube ao calhas');
    ok(await p.$eval('[data-i="0"][data-f=club]', e => e.value === 'Juventude de Aguiar'), 'treinador 1 mantém o clube');
    await p.waitForTimeout(600); await p.screenshot({ path: `/tmp/v240-dois-${w}.png` });
    await p.click('[data-act=start]'); await p.waitForSelector('.t-act,[data-act=beginturn]', { timeout: 90000 });
    ok(errs.length === 0, 'jogo começa sem erros ' + errs.join(' | ')); await ctx.close();
  }
  await b.close(); console.log(bad ? 'FALHOU' : 'PASSOU'); process.exit(bad ? 1 : 0);
})();
