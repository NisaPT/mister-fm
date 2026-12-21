// v175: simular a época com a confiança da direção a zero: tem de parar com o despedimento (ou fim da época) e o resumo não pode usar o clube antigo. Uso: node tools/v175-despedimento.js [index.html]
const { chromium } = require('playwright');
require('./_land'); const path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', hasTouch: true, isMobile: true }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
  await pg.route(/gstatic\.com|googleapis\.com/, r => r.abort()); await pg.goto('file://' + path.resolve(process.argv[2] || 'index.html')); await sleep(2000);
  await pg.evaluate(() => document.querySelector('[data-act=guest]')?.click()); await sleep(500);
  await pg.evaluate(() => document.querySelector('[data-act=hmsolo]').click()); await sleep(300); await pg.evaluate(() => document.querySelector('[data-act=newgame]').click()); await sleep(300);
  await pg.selectOption('[data-i="0"][data-f="lg"]', 'POR1'); const cl = await pg.$eval('[data-i="0"][data-f="club"]', e => [...e.options].map(o => o.text)); await pg.selectOption('[data-i="0"][data-f="club"]', { label: cl.find(x => /Bracara/.test(x)) });
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez', { timeout: 60000 });
  await pg.evaluate(() => { G.S.humans.forEach(h => { h.lvAll = 99; h.tut = {}; h.tz = {}; h.tzOld = 1; }); }); await pg.click('text=Começar a minha vez').catch(() => {}); await sleep(600);
  const c0 = await pg.evaluate(() => G.S.humans[0].club);
  const stops = [];
  for (let i = 0; i < 14; i++) {
    await pg.evaluate(() => { const h = G.S.humans[0]; (h.reqs || []).forEach(r => { if (r.st === 'open') r.st = 'no'; }); G.ensureBoard && G.ensureBoard(h); h.board.conf = 1; G.S.clubs[h.club]._obj = { pos: 0, txt: 'teste' }; });
    const r = await pg.evaluate(() => { const bt = document.querySelector('[data-act=fsim][data-m=season]'); if (!bt) return null; bt.click(); const o = document.querySelector('.fsov'); const t = o ? o.textContent : ''; document.querySelector('.fsov [data-act=closeov].pri')?.click(); return t; });
    if (r == null) break; stops.push(r.replace(/\s+/g, ' ').slice(-140)); await sleep(300);
    const cur = await pg.evaluate(() => [G.S.humans[0].club, G.S.season]); if (cur[0] !== c0 || cur[1] > 2026) break;
    await pg.evaluate(() => { const h = G.S.humans[0]; (h.msgs || []).forEach(m => m.read = true); });
  }
  console.log(stops.join('\n'));
  const fim = await pg.evaluate(() => [G.S.humans[0].club, G.S.season, G.S.week]);
  ok(fim[0] !== c0, 'despedido a meio da simulação: mudou de clube ' + c0 + ' -> ' + fim[0]);
  ok(stops.some(t => /Passaste|despedido/.test(t)), 'o resumo explica a paragem');
  ok(!errs.length, 'sem erros JS ' + errs.slice(0, 2).join('|')); await b.close(); process.exit(bad ? 1 : 0);
})();
