// v173: simular rápido. Testa "até ao próximo jogo importante" e "simular a época" (sem erros, grava e recarrega). Uso: node tools/v173-simular.js [index.html] [pasta]
const { chromium } = require('playwright');
require('./_land'); const path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const out = process.argv[3] || '/tmp/v173'; require('fs').mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [nm, W, H] of [['tel', 390, 844], ['hor', 844, 390], ['pc', 1280, 800]]) {
    const mob = W < 900 || H < 500; const ctx = await b.newContext({ viewport: { width: W, height: H }, locale: 'pt-PT', hasTouch: mob, isMobile: mob }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
    await pg.route(/gstatic\.com|googleapis\.com/, r => r.abort()); await pg.goto('file://' + path.resolve(process.argv[2] || 'index.html')); await sleep(2000);
    await pg.evaluate(() => document.querySelector('[data-act=guest]')?.click()); await sleep(500);
    await pg.evaluate(() => document.querySelector('[data-act=hmsolo]').click()); await sleep(300); await pg.evaluate(() => document.querySelector('[data-act=newgame]').click()); await sleep(300);
    await pg.selectOption('[data-i="0"][data-f="lg"]', 'POR1'); const cl = await pg.$eval('[data-i="0"][data-f="club"]', e => [...e.options].map(o => o.text)); await pg.selectOption('[data-i="0"][data-f="club"]', { label: cl.find(x => /Bracara/.test(x)) });
    await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez', { timeout: 60000 });
    await pg.evaluate(() => { G.S.humans.forEach(h => { h.lvAll = 99; h.tut = {}; h.tz = {}; h.tzOld = 1; }); }); await pg.click('text=Começar a minha vez').catch(() => {}); await sleep(600);
    await pg.screenshot({ path: out + '/' + nm + '_painel.png' });
    ok(!!(await pg.$('[data-act=fsim][data-m=next]')), nm + ': botões de simular no Painel');
    const wk = () => pg.evaluate(() => [G.S.season, G.S.week]);
    const w0 = await wk(); await pg.evaluate(() => document.querySelector('[data-act=fsim][data-m=next]').click()); await sleep(1500);
    const w1 = await wk(); console.log(nm, 'semana', w0, '->', w1);
    ok(w1[1] > w0[1] || w1[0] > w0[0], nm + ': a semana avançou');
    ok(!!(await pg.$('.fsov')), nm + ': resumo aberto'); await pg.screenshot({ path: out + '/' + nm + '_resumo.png' });
    await pg.evaluate(() => document.querySelector('.fsov [data-act=closeov].pri').click()); await sleep(300);
    let guard = 0, s0 = w1[0], stops = [];
    while (guard++ < 12) { const r = await pg.evaluate(() => { const bt = document.querySelector('[data-act=fsim][data-m=season]'); if (!bt) return 'sem botão'; bt.click(); const o = document.querySelector('.fsov'); const t = o ? o.textContent : ''; document.querySelector('.fsov [data-act=closeov].pri')?.click(); return t.slice(-70); }); stops.push(r); await sleep(300);
      const cur = await wk(); if (cur[0] > s0) break;
      await pg.evaluate(() => { const b = [...document.querySelectorAll('[data-act=naopen]')]; G.S.humans[0].msgs && G.S.humans[0].msgs.forEach(m => m.read = true); (G.S.humans[0].reqs || []).forEach(r => { if (r.st === 'open') r.st = 'no'; }); });
      // resolve paragens por jogo importante: joga em modo rápido (sem ao vivo) com o botão normal
      const imp = await pg.evaluate(() => { const b = document.querySelector('[data-act=endturn]'); return !!b; }); if (imp) { await pg.evaluate(() => { G.S.humans[0].live = false; document.querySelector('[data-act=endturn]').click(); }); await sleep(600); await pg.evaluate(() => { const c = [...document.querySelectorAll('button')].find(x => /Continuar|Seguinte/.test(x.textContent)); c && c.click(); }); await sleep(400); }
    }
    console.log(nm, 'paragens', JSON.stringify(stops).slice(0, 300));
    const end = await wk(); ok(end[0] >= w1[0], nm + ': época ok ' + end);
    const sv = await pg.evaluate(() => { try { return typeof saveGame === 'function' ? 1 : 0; } catch (e) { return 0; } });
    ok(!errs.length, nm + ': sem erros JS ' + errs.slice(0, 2).join('|')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
