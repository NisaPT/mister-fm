// v326: Tática com Mentalidade | Instruções | Sistema em abas (node tools/v326-tatica-abas.js)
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
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; h.xp = 1e6; }); await clear();
    await p.click('[data-act=tab][data-t=tactics]'); await p.waitForTimeout(500); await clear();
    const shot = n => p.screenshot({ path: `/tmp/v326-${n}-${w}.png` });
    const names = await p.$$eval('.nx-tacr .nx-tabs button span', l => l.map(x => x.textContent));
    ok(names.join('|') === 'Mentalidade|Instruções|Sistema', `${w}: abas ${names.join(',')}`);
    ok(await p.$('.nx-tacr [data-act=ment]') != null && await p.$('.nx-tacr .nx-forms') == null, 'abre em Mentalidade'); await shot('ment');
    const m0 = await p.evaluate(() => G.S.clubs[G.S.humans[0].club].tac.ment);
    const other = await p.$$eval('.nx-tacr [data-act=ment]', l => l.map(x => x.dataset.m)); const nm = other.find(x => x !== m0);
    await p.click(`.nx-tacr [data-act=ment][data-m="${nm}"]`); await p.waitForTimeout(200);
    ok(await p.evaluate(() => G.S.clubs[G.S.humans[0].club].tac.ment) === nm, 'mudar a mentalidade funciona');
    await p.click('[data-act=tacsub][data-s=ins]'); await p.waitForTimeout(200); ok(await p.$('.nx-tacr .nx-ins') != null, 'Instruções mostra as instruções'); await shot('ins');
    await p.click('.nx-tacr .nx-ins [data-act=ins]:not(.on)'); await p.waitForTimeout(200); ok(await p.$('.nx-tacr .nx-ins') != null, 'mudar instrução mantém a aba');
    await p.click('[data-act=tacsub][data-s=sys]'); await p.waitForTimeout(200); ok(await p.$('.nx-tacr .nx-forms') != null, 'Sistema mostra as formações'); await shot('sys');
    const f = await p.$$eval('.nx-tacr [data-act=form]:not(.on)', l => l[0].dataset.f); await p.click(`.nx-tacr [data-act=form][data-f="${f}"]`); await p.waitForTimeout(300);
    ok(await p.evaluate(() => G.S.clubs[G.S.humans[0].club].tac.form) === f && await p.$('.nx-tacr .nx-forms') != null, 'mudar o sistema funciona e mantém a aba');
    ok(await p.$('#autochk') != null, 'Opções continua visível');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), 'sem overflow horizontal');
    ok(errs.length === 0, 'sem erros JS ' + errs.join(';')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
