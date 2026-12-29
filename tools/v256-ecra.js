// v256: popup de idade máxima (Juniores com 19 anos). Uso: node tools/v256-ecra.js  (capturas em /tmp/v256-*.png)
const { chromium } = require('playwright');
(async () => {
 let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
 for (const [nm, W, H] of [['hor844', 844, 390], ['hor667', 667, 375], ['pc1280', 1280, 800]]) {
  const ctx = await chromium.launchPersistentContext('/tmp/v256-' + nm + process.pid, { viewport: { width: W, height: H }, locale: 'pt-PT', extraHTTPHeaders: { 'Accept-Language': 'pt-PT' } }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
  await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
  await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForTimeout(1500);
  await p.selectOption('[data-i="0"][data-f="lg"]', 'POR1'); await p.waitForTimeout(150);
  const cl = await p.$eval('[data-i="0"][data-f="club"]', e => [...e.options].map(o => o.text)); await p.selectOption('[data-i="0"][data-f="club"]', { label: cl[1] }); await p.fill('[data-i="0"][data-f="name"]', 'Teste');
  await p.click('[data-act=start]'); await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(2000);
  for (let k = 0; k < 4 && await p.$('[data-act=beginturn]'); k++) { await p.click('[data-act=beginturn]'); await p.waitForTimeout(600); }
  await p.evaluate(() => { G.S.humans.forEach(h => { h.lvAll = 99; h.tut = {}; }); document.querySelectorAll('.ov,.tzov,.entov').forEach(o => o.remove()); });
  // 2 juniores com 19 anos (um com raridade por descobrir)
  await p.evaluate(() => { const h = G.S.humans[0], j = G.juniors(h.club); [j[0], j[1]].forEach(q => { q.dob -= 366 * (19 - q.age) + 1; q.age = 19; }); j[1].rq = 1; h.rvq = [j[1].id]; window.__ids = [j[0].id, j[1].id]; });
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=youth]').click()); await p.waitForTimeout(700);
  if (await p.$('.rvaskov')) { await p.click('[data-act=rvlater]'); await p.waitForTimeout(500); }
  ok(!!await p.$('.ageov'), nm + ': popup aparece');
  await p.screenshot({ path: '/tmp/v256-' + nm + '-1.png' });
  const t1 = await p.$eval('.ageask', e => e.textContent); 
  const box = await p.$eval('.ageask', e => { const r = e.getBoundingClientRect(); return [r.top >= 0, r.bottom <= innerHeight, r.width <= innerWidth]; }); ok(box.every(Boolean), nm + ': cabe no ecrã ' + box);
  const btnsVis = await p.$$eval('.ageask .agebt button', bs => bs.map(b => { const r = b.getBoundingClientRect(); return r.bottom <= innerHeight && r.right <= innerWidth; })); ok(btnsVis.every(Boolean), nm + ': botões visíveis');
  // bloqueio: avançar dias
  const bl = await p.evaluate(() => { const b = document.querySelector('[data-act=endturn]'); return !!b; });
  await p.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); });
  await p.evaluate(() => { G.S.humans[0].msgs.forEach(m => { m.read = 1; }); const b = document.querySelector('[data-act=autoday]'); if (b) b.click(); }); await p.waitForTimeout(500);
  const wk0 = await p.evaluate(() => G.S.week + ':' + (window.U ? 0 : 0));
  const toast = await p.evaluate(() => ([...document.querySelectorAll('.toast, #toast, .toasts > *')].map(e => e.textContent).join(' | ')));
  console.log(nm, 'toast:', toast.slice(0, 120));
  ok(/19 anos|júnior/i.test(toast), nm + ': avançar dias pára por causa dos 19 anos');
  // fila: primeiro um (o de raridade por descobrir, se for o mais velho/qualidade) – decidir todos
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=news]').click()); await p.waitForTimeout(200);
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=youth]').click()); await p.waitForTimeout(600);
  let guard = 0;
  while (await p.$('.ageov') && guard++ < 6) {
    const desc = await p.$('.ageask [data-act=rvopen]');
    if (desc) { ok(true, nm + ': raridade por descobrir mostra o botão antes de decidir'); await p.evaluate(() => { G.S.players[window.__ids[1]].rq = 0; delete G.S.players[window.__ids[1]].rq; G.S.humans[0].rvq = []; G.S.players[window.__ids[1]].rvd = 1; document.querySelectorAll('.ov').forEach(o => o.remove()); }); await p.evaluate(() => document.querySelector('[data-act=tab][data-t=news]').click()); await p.evaluate(() => document.querySelector('[data-act=tab][data-t=youth]').click()); await p.waitForTimeout(500); continue; }
    const dis = await p.$('.ageask [data-act=agedis]'); await dis.click(); await p.waitForTimeout(300); await p.click('[data-act=confirmyes]'); await p.waitForTimeout(600);
  }
  ok(!await p.$('.ageov'), nm + ': fila despachada');
  const left = await p.evaluate(() => G.ageOuts(G.S.humans[0].club).length); ok(left === 0, nm + ': nenhum por decidir');
  await p.screenshot({ path: '/tmp/v256-' + nm + '-2.png' });
  ok(!errs.length, nm + ': sem erros ' + errs.join('|'));
  await ctx.close();
 }
 process.exit(bad ? 1 : 0);
})();
