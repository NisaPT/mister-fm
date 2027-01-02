// v360: confirma que as barras de Clube, Direção, Academia e Competições não ficaram cortadas. Uso: node tools/v360-outros-ecras.js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const [w, h] of [[844, 390], [667, 375]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage();
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1200);
    await p.evaluate(() => document.querySelectorAll('.entov,.ov,.tzov').forEach(o => o.remove()));
    for (const n of ['Clube', 'Direção', 'Academia', 'Competições', 'Plantel', 'Mercado']) {
      const l = p.getByText(n, { exact: true }).first(); if (!(await l.count())) { console.log(w, n, 'sem botão'); continue; }
      await l.click().catch(() => {}); await p.waitForTimeout(600); await p.evaluate(() => document.querySelectorAll('.ov,.tzov').forEach(o => o.remove()));
      const r = await p.evaluate(() => { const hd = document.querySelector('.nx-head'); if (!hd) return null; const hr = hd.getBoundingClientRect(); const cut = [...hd.querySelectorAll('h2,.nx-kpi')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow !== 'ellipsis').map(e => e.textContent.trim().slice(0, 30)); return { h: Math.round(hr.height), cut, kp: [...hd.querySelectorAll('.nx-kpi')].map(k => k.innerText.replace(/\s+/g, ' ')) }; });
      console.log(w, n, JSON.stringify(r)); if (r && r.cut.length) bad++;
      await p.screenshot({ path: '/tmp/v360-' + w + '-' + n + '.png', clip: { x: 0, y: 0, width: w, height: 120 } });
    }
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
