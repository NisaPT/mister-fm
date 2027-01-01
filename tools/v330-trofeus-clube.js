// v330: Sala de troféus como aba «Troféus» do Clube (node tools/v330-trofeus-clube.js)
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
    await clear();
    const shot = n => p.screenshot({ path: `/tmp/v330-${n}-${w}.png` });
    // nível 1: menu sem «Sala de troféus», Clube abre só com Troféus
    ok(await p.evaluate(() => !/Sala de troféus/.test(document.querySelector('.rail2').textContent)), `${w}: menu lateral sem Sala de troféus`);
    await p.evaluate(() => { const e = document.querySelector('.rail2 [data-t=club]'); if (e) e.click(); }); await p.waitForTimeout(400); await clear();
    ok(await p.$('.nx-club') != null, 'nível 1: o Clube abre'); ok(await p.$('.nx-club .trs') != null, 'nível 1: abre na aba Troféus'); await shot('n1');
    await p.click('[data-act=clsub][data-s=std]'); await p.waitForTimeout(300);
    ok(await p.$('.nx-club .nx-tix') == null, 'nível 1: Estádio continua bloqueado');
    ok(await p.evaluate(() => /Os troféus já estão abertos/.test((document.querySelector('.tz,.tzov,[role=dialog]')||document.body).textContent)), 'aviso do cadeado explica o Clube');
    ok(w > 900 || await p.evaluate(() => getComputedStyle(document.querySelector('.nx-club .nx-kpis')).display === 'none'), 'horizontal: KPIs escondidos na aba Troféus'); await clear();
    // nível alto
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; h.xp = 1e6; }); await clear();
    await p.click('[data-act=tab][data-t=club]'); await p.waitForTimeout(400); await clear();
    const names = await p.$$eval('.nx-club .nx-tabs button span', l => l.map(x => x.textContent));
    ok(names.join('|') === 'Resumo|Estádio|Instalações|Troféus', `abas ${names.join(',')}`);
    await p.click('[data-act=clsub][data-s=res]'); await p.waitForTimeout(200);
    await p.click('[data-act=clsub][data-s=tro]'); await p.waitForTimeout(300);
    ok(await p.$('.nx-club .trs') != null, 'aba Troféus mostra a sala'); await shot('tro');
    // atalho antigo
    await p.click('[data-act=tab][data-t=tactics]'); await p.waitForTimeout(300);
    await p.evaluate(() => { document.querySelector('[data-act=tab]').outerHTML; });
    await p.evaluate(() => { const a = document.createElement('a'); a.dataset.act = 'tab'; a.dataset.t = 'trophies'; a.id = 'oldl'; document.body.appendChild(a); a.click(); }); await p.waitForTimeout(300);
    ok(await p.$('.nx-club .trs') != null, 'atalho antigo «trophies» abre a aba Troféus');
    // save antigo com tab trophies
    await p.evaluate(() => { const U = window.U; });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), 'sem overflow horizontal');
    ok(errs.length === 0, 'sem erros JS ' + errs.join(';')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
