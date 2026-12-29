// v252: moeda Mister a saltar para a carteira + popups (node tools/v252-moeda-animada.js)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [nome, vp, calm] of [['horizontal', { width: 780, height: 360 }, false], ['pc', { width: 1280, height: 720 }, false], ['pc-reduzir-movimento', { width: 1280, height: 720 }, true]]) {
    const ctx = await b.newContext({ viewport: vp, locale: 'pt-PT', reducedMotion: calm ? 'reduce' : 'no-preference' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500); await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; document.querySelectorAll('.entov,.ov,.tzov').forEach(o => o.remove()); });
    const mm = () => p.$eval('.walchip .mmn', e => +e.textContent);
    ok(await mm() === 10, nome + ': começa com 10 moedas');
    ok(!(await p.$('.mmfx')), nome + ': sem moeda a voar ao abrir (sem animação falsa)');
    await p.evaluate(() => { G.S.humans[0].mm += 1; document.querySelector('[data-act=tab][data-t=news]').click(); });
    await p.waitForTimeout(500);
    ok(!(await p.$('.mmfx')), nome + ': fora do Painel espera (sem moeda)');
    await p.evaluate(() => document.querySelector('[data-act=tab][data-t=home]').click()); await p.waitForTimeout(500);
    if (calm) { ok(!(await p.$('.mmfx')), nome + ': reduzir movimento = sem moeda a voar'); }
    else {
      ok(!!(await p.$('.mmfx')), nome + ': moeda aparece ao ganhar'); ok(await p.$$eval('.mmfx .mmc', e => e.length) === 1, nome + ': 1 moeda ganha = 1 moeda a saltar'); await p.waitForTimeout(700); await p.screenshot({ path: `/tmp/v252-${nome}.png` });
      await p.waitForTimeout(4500); ok(!(await p.$('.mmfx')), nome + ': moedas desaparecem no fim');
    }
    await p.evaluate(() => { G.S.humans[0].mm += 25; document.querySelector('[data-act=tab][data-t=news]').click(); document.querySelector('[data-act=tab][data-t=home]').click(); }); await p.waitForTimeout(400);
    if (!calm) { ok(await p.$$eval('.mmfx .mmc', e => e.length) === 25, nome + ': título = 25 moedas a saltar'); await p.waitForTimeout(1200); await p.screenshot({ path: `/tmp/v252-25-${nome}.png` }); await p.waitForTimeout(4500); ok(!(await p.$('.mmfx')), nome + ': 25 moedas limpas no fim'); await p.evaluate(() => { G.S.humans[0].mm += 90; document.querySelector('[data-act=tab][data-t=news]').click(); document.querySelector('[data-act=tab][data-t=home]').click(); }); await p.waitForTimeout(400); ok(await p.$$eval('.mmfx .mmc', e => e.length) === 30, nome + ': total grande limitado a 30 moedas'); await p.waitForTimeout(5500); await p.evaluate(() => { G.S.humans[0].mm -= 90; document.querySelector('[data-act=tab][data-t=news]').click(); document.querySelector('[data-act=tab][data-t=home]').click(); }); await p.waitForTimeout(600); }
    ok(await mm() === 36, nome + ': valores intactos (36)');
    await p.click('.walchip'); const t = await p.textContent('.wal');
    ok(/Como ganhar/.test(t) && /vitória/.test(t) && /título/.test(t) && /Como gastar/.test(t) && /nome de um jogador/.test(t) && /nome do clube/.test(t), nome + ': carteira lista ganhar e gastar');
    await p.screenshot({ path: `/tmp/v252-carteira-${nome}.png` }); await p.click('.wal .x');
    await p.click('.t-act .hq'); ok(/Moedas Mister/.test(await p.textContent('.hqbox')), nome + ': «?» do Painel fala das moedas'); await p.screenshot({ path: `/tmp/v252-ajuda-${nome}.png` });
    ok(errs.length === 0, nome + ': sem erros ' + errs.join('|')); await ctx.close();
  }
  await b.close(); console.log(bad ? 'FALHOU' : 'PASSOU'); process.exit(bad ? 1 : 0);
})();
