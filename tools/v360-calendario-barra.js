// v360: barra do topo do Calendário. Uso: node tools/v360-calendario-barra.js (capturas em /tmp/v360-*.png)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [667, 375], [740, 360], [915, 412], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1200);
    await p.evaluate(() => document.querySelectorAll('.entov,.ov,.tzov').forEach(o => o.remove()));
    await p.getByText('Calendário', { exact: true }).first().click(); await p.waitForTimeout(700);
    const r = await p.evaluate(() => {
      const hd = document.querySelector('.nx-cal .nx-head'); if (!hd) return null; const hr = hd.getBoundingClientRect();
      const bad = [], h2 = hd.querySelector('h2');
      hd.querySelectorAll('h2,.nx-kpi small,.nx-kpi b').forEach(e => { if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).textOverflow !== 'ellipsis') bad.push(e.textContent); });
      const rs = [...hd.querySelectorAll('h2,.nx-kpi')].map(e => e.getBoundingClientRect()).filter(x => x.width);
      let ov = 0; for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) if (rs[i].left < rs[j].right - 1 && rs[j].left < rs[i].right - 1 && rs[i].top < rs[j].bottom - 1 && rs[j].top < rs[i].bottom - 1) ov++;
      return { h2: h2.textContent, h2cut: h2.scrollWidth > h2.clientWidth + 1, bad, ov, top: hr.top, bottom: hr.bottom, kp: [...hd.querySelectorAll('.nx-kpi')].map(k => k.innerText.replace(/\s+/g, ' ')), clip: [...hd.querySelectorAll('.nx-kpi')].some(k => k.getBoundingClientRect().bottom > hr.bottom + 1 || k.getBoundingClientRect().right > hr.right + 1) };
    });
    console.log(w + 'x' + h, JSON.stringify(r));
    ok(!!r && !r.h2cut && !r.ov && !r.clip, w + 'x' + h + ': título inteiro, sem sobreposição nem cortes nos cartões');
    ok(errs.length === 0, w + 'x' + h + ': sem erros JS ' + errs.join(';'));
    await p.screenshot({ path: '/tmp/v360-' + w + 'x' + h + '.png', clip: { x: 0, y: 0, width: w, height: Math.min(h, 160) } }); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
