// v239: Opções só com som, apagar equipa e apagar conta (node tools/v239-opcoes.js)
const { chromium } = require('playwright');
(async () => {
  const ctx = await chromium.launchPersistentContext('/tmp/v239-' + process.pid, { viewport: { width: 844, height: 390 }, locale: 'pt-PT' }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
  let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  const saves = () => p.evaluate(() => new Promise(res => { const r = indexedDB.open('mister-fm'); r.onsuccess = () => { const q = r.result.transaction('meta').objectStore('meta').getAll(); q.onsuccess = () => res(q.result.length); }; r.onerror = () => res(-1); }));
  const clear = () => p.evaluate(() => document.querySelectorAll('.ov,.tzov,.entov').forEach(o => o.remove()));
  await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
  await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForTimeout(1500);
  await p.selectOption('[data-i="0"][data-f="lg"]', 'POR1'); await p.waitForTimeout(150);
  const cl = await p.$eval('[data-i="0"][data-f="club"]', e => [...e.options].map(o => o.text)); await p.selectOption('[data-i="0"][data-f="club"]', { label: cl[1] }); await p.fill('[data-i="0"][data-f="name"]', 'Teste');
  await p.click('[data-act=start]'); await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(2000);
  for (let k = 0; k < 4 && await p.$('[data-act=beginturn]'); k++) { await p.click('[data-act=beginturn]'); await p.waitForTimeout(600); }
  await p.waitForTimeout(1500); await clear();
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=menu]').click()); await p.waitForTimeout(600); await clear();
  const titles = await p.$$eval('#page .panel h3', l => l.map(x => x.textContent.trim()));
  ok(titles.join('|') === 'Sons|Começar de novo', 'sem conta: ' + titles.join(', '));
  await p.screenshot({ path: '/tmp/v239-opcoes.png' });
  ok(await saves() === 1, 'há 1 jogo gravado');
  await p.evaluate(() => document.querySelector('[data-act=delteam]').click()); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('[data-act=confirmyes]').click()); await p.waitForTimeout(9000);
  ok(!!(await p.$('[data-act=start]')), 'vai para Novo jogo');
  ok(await saves() === 0, 'jogo apagado e não voltou');
  await p.reload(); await p.waitForTimeout(3000);
  ok(!!(await p.$('[data-act=start]')) && await saves() === 0, 'depois de recarregar continua apagado');
  ok(errs.length === 0, 'sem erros de JS ' + errs.join(' | '));
  await ctx.close(); console.log(bad ? 'FALHOU' : 'PASSOU'); process.exit(bad ? 1 : 0);
})();
