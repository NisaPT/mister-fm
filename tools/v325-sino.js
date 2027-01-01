// v325: sino de tarefas no topo + ícones maiores no menu lateral (node tools/v325-sino.js)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; h.xp = 1e6; document.querySelectorAll('.entov,.ov,.hqov').forEach(o => o.remove()); });
    await p.click('.rb[data-t=news]'); await p.waitForTimeout(300); await p.click('.rb[data-t=home]'); await p.waitForTimeout(400);
    ok(await p.$('.top2 .bellb') != null, `${w}: há sino no topo`);
    const nb = await p.$eval('.bellb', e => e.getBoundingClientRect().toJSON()), nw = await p.$eval('.walchip', e => e.getBoundingClientRect().toJSON());
    ok(nb.right <= nw.left + 1 && nb.width > 0, `${w}: sino à esquerda do dinheiro`);
    const ic = await p.$eval('.rb .ni img, .rb .ni', e => e.getBoundingClientRect().height); ok(ic >= (w > 1000 ? 30 : 24), `${w}: ícone do menu com ${ic.toFixed(0)}px`);
    const cnt = await p.$eval('.bellb', e => +(e.textContent.trim() || 0)); console.log('itens', cnt);
    const hb = await p.$eval('.bellb', e => e.getBoundingClientRect().height), hw = await p.$eval('.walchip', e => e.getBoundingClientRect().height); ok(Math.abs(hb - hw) <= 6, `${w}: altura do sino ${hb.toFixed(0)} ~ chip ${hw.toFixed(0)}`);
    for (const n of [0, 5, 12, 150]) { await p.evaluate(n => { const b = document.querySelector('.bellb'); b.querySelector('.badge')?.remove(); if (n) { const s = document.createElement('span'); s.className = 'badge' + (n > 9 ? ' b2' : ''); s.textContent = n > 99 ? '99+' : n; b.appendChild(s); } }, n); const r = await p.$eval('.bellb', e => { const b = e.querySelector('.badge'); const a = e.getBoundingClientRect(), c = b && b.getBoundingClientRect(); return { a, c }; }); ok(!r.c || (r.c.height === 16 && r.c.right <= r.a.right + 7), `${w}: círculo com ${n} tarefas ok`); if (n === 12) await p.locator('.top2').screenshot({ path: `/tmp/v325-b12-${w}.png` }); }
    await p.screenshot({ path: `/tmp/v325-topo-${w}.png` });
    await p.click('.bellb'); await p.waitForSelector('.bellov');
    const n = await p.$$eval('.bellov .nx-li', l => l.length); ok(n === cnt, `${w}: lista tem ${n} linhas = contador ${cnt}`);
    await p.screenshot({ path: `/tmp/v325-lista-${w}.png` });
    await p.click('.bellov .x');
    if (n) {
      const before = await p.$eval('.rail2 .rb.on', e => e.dataset.t);
      await p.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'tab'; b.dataset.t = 'squad'; b.style.cssText = 'position:fixed;left:0;top:0'; document.body.appendChild(b); b.click(); b.remove(); });
      await p.waitForTimeout(300);
      await p.click('.bellb'); await p.waitForSelector('.bellov'); await p.click('.bellov .nx-li'); await p.waitForTimeout(500);
      ok(await p.$('.bellov') == null, `${w}: lista fecha ao escolher`);
      console.log('separador depois:', await p.$eval('.rail2 .rb.on', e => e.dataset.t), '(antes', before + ')');
    }
    await p.click('.bellb'); await p.click('.bellov .x'); ok(await p.$('.bellov') == null, `${w}: fecha no X`);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), `${w}: sem overflow`);
    ok(errs.length === 0, `${w}: sem erros JS ${errs.join(';')}`);
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
