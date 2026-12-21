// v179: mede tarefas longas (>50 ms) ao avançar dias e quando chegam mensagens novas. Uso: node tools/v179-soluco.js [index.html] [segundos]
const { chromium } = require('playwright');
require('./_land'); const path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', hasTouch: true, isMobile: true }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.route(/gstatic\.com|googleapis\.com/, r => r.abort()); await pg.goto('file://' + path.resolve(process.argv[2] || 'index.html')); await sleep(2000);
  await pg.evaluate(() => document.querySelector('[data-act=guest]')?.click()); await sleep(500);
  await pg.evaluate(() => document.querySelector('[data-act=hmsolo]').click()); await sleep(300); await pg.evaluate(() => document.querySelector('[data-act=newgame]').click()); await sleep(300);
  await pg.selectOption('[data-i="0"][data-f="lg"]', 'POR1'); const cl = await pg.$eval('[data-i="0"][data-f="club"]', e => [...e.options].map(o => o.text)); await pg.selectOption('[data-i="0"][data-f="club"]', { label: cl.find(x => /Bracara/.test(x)) });
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez', { timeout: 60000 });
  await pg.evaluate(() => { G.S.humans.forEach(h => { h.lvAll = 99; h.tut = {}; h.tz = {}; h.tzOld = 1; }); }); await pg.click('text=Começar a minha vez').catch(() => {}); await sleep(800);
  await pg.evaluate(() => { window.__lt = []; window.__msg = []; new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ entryTypes: ['longtask'] }); });
  // lê o relógio de cada render para ver o custo de redesenhar quando chega uma mensagem
  const r = await pg.evaluate(async () => {
    const out = []; const t = () => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
    const h = G.S.humans[0]; for (let i = 0; i < 12; i++) { const a = performance.now(); G.msg(h, 'Teste ' + i, 'corpo da mensagem ' + i); const mid = performance.now(); document.body.classList.add('noanim'); const btn = document.querySelector('[data-act=tab][data-t=home]'); btn && btn.click(); await t(); out.push([Math.round(mid - a), Math.round(performance.now() - mid)]); }
    return out; });
  console.log('mensagem -> render+2 frames (ms):', JSON.stringify(r));
  console.log('tarefas longas', JSON.stringify(await pg.evaluate(() => window.__lt)), 'erros', errs.length);
  await pg.evaluate(() => document.querySelector('[data-act=autoday]')?.click()); await sleep((+process.argv[3] || 12) * 1000);
  console.log('tarefas longas após avançar', JSON.stringify(await pg.evaluate(() => window.__lt)).slice(0, 400)); await b.close();
})();
