// v171: mede o texto abaixo de 11 px nos separadores principais. Uso: node tools/v171-texto.js [index.html] [largura] [altura]
const { chromium } = require('playwright');
require('./_land'); const path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const W = +process.argv[3] || 390, H = +process.argv[4] || 844;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: W, height: H }, locale: 'pt-PT', hasTouch: W < 900, isMobile: W < 900 }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.route(/gstatic\.com|googleapis\.com/, r => r.abort()); await pg.goto('file://' + path.resolve(process.argv[2] || 'index.html')); await sleep(2000);
  await pg.evaluate(() => document.querySelector('[data-act=guest]')?.click()); await sleep(500);
  await pg.evaluate(() => document.querySelector('[data-act=hmsolo]').click()); await sleep(300); await pg.evaluate(() => document.querySelector('[data-act=newgame]').click()); await sleep(300);
  await pg.selectOption('[data-i="0"][data-f="lg"]', 'POR1'); const cl = await pg.$eval('[data-i="0"][data-f="club"]', e => [...e.options].map(o => o.text)); await pg.selectOption('[data-i="0"][data-f="club"]', { label: cl.find(x => /Bracara/.test(x)) });
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez', { timeout: 60000 });
  await pg.evaluate(() => { G.S.humans.forEach(h => { h.lvAll = 99; h.tut = {}; h.tz = {}; h.tzOld = 1; }); }); await pg.click('text=Começar a minha vez').catch(() => {}); await sleep(500);
  const tot = {};
  for (const t of ['Painel', 'Mensagens', 'Plantel', 'Tática', 'Mercado', 'Calendário', 'Tabelas', 'Taças', 'Finanças', 'Treinador', 'Ajuda', 'Loja', 'Estatísticas', 'Academia']) {
    await pg.evaluate(n => { const e = [...document.querySelectorAll('button,a,[data-act]')].find(x => x.offsetParent && x.textContent.trim().replace(/^\W+/, '').startsWith(n) && /tab|go|nav|bb|nx-tabs|rail|mais/i.test(x.outerHTML.slice(0, 200)) || false); e && e.click(); }, t); await sleep(400);
    const r = await pg.evaluate(() => { const o = {}; document.querySelectorAll('#app *').forEach(e => { if (e.children.length || !e.textContent.trim() || !e.offsetParent) return; const f = parseFloat(getComputedStyle(e).fontSize); if (f < 11) { const k = e.tagName.toLowerCase() + '.' + String(e.className).replace(/\s+/g, '.') + ' ' + f + ' < ' + e.parentElement.className + ' | ' + e.parentElement.outerHTML.slice(0, 90); o[k] = (o[k] || 0) + 1; } }); return o; });
    Object.keys(r).forEach(k => tot[k] = (tot[k] || 0) + r[k]);
  }
  console.log(JSON.stringify(Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 60))); console.log('n classes', Object.keys(tot).length, 'total', Object.values(tot).reduce((a, b) => a + b, 0), 'erros', errs.length);
  await b.close();
})();
