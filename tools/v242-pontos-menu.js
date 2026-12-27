// v242: pontos vermelhos nos menus laterais (Academia, Balneário). Uso: node tools/v242-pontos-menu.js
const { chromium } = require('playwright');
(async () => {
 let bad = 0;
 for (const [nm, W, H] of [['hor844', 844, 390], ['hor667', 667, 375], ['pc1280', 1280, 800]]) {
  const ctx = await chromium.launchPersistentContext('/tmp/v242-' + nm + process.pid, { viewport: { width: W, height: H }, locale: 'pt-PT' }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
  await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
  await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForTimeout(1500);
  await p.selectOption('[data-i="0"][data-f="lg"]', 'POR1'); await p.waitForTimeout(150);
  const cl = await p.$eval('[data-i="0"][data-f="club"]', e => [...e.options].map(o => o.text)); await p.selectOption('[data-i="0"][data-f="club"]', { label: cl[1] }); await p.fill('[data-i="0"][data-f="name"]', 'Teste');
  await p.click('[data-act=start]'); await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(2000);
  for (let k = 0; k < 4 && await p.$('[data-act=beginturn]'); k++) { await p.click('[data-act=beginturn]'); await p.waitForTimeout(600); }
  await p.evaluate(() => { G.S.humans.forEach(h => { h.lvAll = 99; h.tut = {}; }); document.querySelectorAll('.ov,.tzov,.entov').forEach(o => o.remove()); });
  await p.evaluate(() => { const h = G.S.humans[0]; h.reqs = (h.reqs || []).concat([{ st: 'open' }, { st: 'open' }]); const fa = Object.values(G.S.players).slice(-2); fa.forEach(q => { q.club = -1; q.pros = q.pros || {}; }); h.sreports = [{ items: fa.map(q => ({ pid: q.id })) }]; });
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=youth]').click()); await p.waitForTimeout(600);
  const r = await p.evaluate(() => [...document.querySelectorAll('[data-act=tab]')].filter(e => e.offsetParent && e.querySelector('.badge')).map(e => e.dataset.t + ':' + e.querySelector('.badge').textContent));
  console.log(nm, JSON.stringify(r), errs.join('|'));
  if (!r.includes('dress:2') || !r.includes('youth:2') || errs.length) bad++;
  await p.screenshot({ path: '/tmp/v242-' + nm + '.png' }); await ctx.close();
 }
 process.exit(bad ? 1 : 0);
})();
