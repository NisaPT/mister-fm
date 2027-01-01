// v331: Competições = Classificações | Taças | Estatísticas (node tools/v331-competicoes.js)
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
    const menu = await p.$$eval('.rail2 .rb .nl', l => l.map(x => x.textContent));
    ok(menu.includes('Competições') && !menu.includes('Tabelas') && !menu.includes('Taças') && !menu.includes('Estatísticas'), `${w}: menu lateral ${menu.join(',')}`);
    await p.evaluate(() => document.querySelector('.rail2 [data-t=tables]').click()); await p.waitForTimeout(400); await clear();
    const shot = n => p.screenshot({ path: `/tmp/v331-${n}-${w}.png` });
    const names = async () => p.$$eval('.nx-tabs.sb', l => [...l[0].querySelectorAll('button span')].map(x => x.textContent));
    ok((await names()).join('|') === 'Classificações|Taças|Estatísticas', `${w}: abas ${(await names()).join(',')}`); await shot('tables');
    ok(await p.evaluate(() => document.querySelector('.rail2 .rb.on').dataset.t) === 'tables', 'menu Competições aceso');
    for (const t of ['cups', 'stats', 'tables']) {
      await p.evaluate(x => document.querySelector('.nx-tabs.sb [data-t=' + x + ']').click(), t); await p.waitForTimeout(400); await clear();
      ok(await p.evaluate(() => document.querySelector('.nx-tabs.sb button.on').dataset.t) === t, `${w}: aba ${t}`); ok((await p.$$eval('.nx-tabs.sb', l => l[0].querySelectorAll('button').length)) === 3, `${t}: barra mantém-se`);
      ok(await p.evaluate(() => document.querySelector('.rail2 .rb.on').dataset.t) === 'tables', `${t}: menu Competições aceso`); await shot(t);
    }
    // atalho antigo
    await p.evaluate(() => { const bt = document.createElement('button'); bt.dataset.act = 'tab'; bt.dataset.t = 'stats'; bt.id = 'atalho'; document.body.appendChild(bt); bt.click(); }); await p.waitForTimeout(400); await clear();
    ok((await names()).length === 3 && await p.evaluate(() => document.querySelector('.nx-tabs.sb button.on').dataset.t) === 'stats', 'atalho data-t=stats abre a aba Estatísticas');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), 'sem overflow horizontal');
    ok(errs.length === 0, 'sem erros JS ' + errs.join(';')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
