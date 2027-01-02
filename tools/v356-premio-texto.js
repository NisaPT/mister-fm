// v356: texto do último prémio no painel do evento (node tools/v356-premios.js)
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
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; document.querySelectorAll('.entov,.ov,.tzov').forEach(e => e.remove()); const Z = G.evInfo(h); const E = h.ev; E.v.push({ id: 'evT_1', ev: G.evNow(), src: 'mi', why: 'Missão «Marcar 3 golos» cumprida.', k: 'din', v: 50000, d: 0, ym: Z.t.ym }); document.querySelector('[data-act=tab][data-t=news]').click(); document.querySelector('[data-act=tab][data-t=home]').click(); });
    await p.waitForSelector('.pfx', { timeout: 5000 }); ok(await p.$eval('.pfx', e => e.classList.contains('k-missao')), nome + ': missão cumprida mostra a animação');
    if (!calm) { await p.waitForTimeout(1800); await p.screenshot({ path: `/tmp/v356-missao-${nome}.png` }); }
    await p.waitForSelector('.pfx.done .pfx-go'); await p.click('.pfx-go'); await p.waitForSelector('.evwin');
    ok(true, nome + ': depois da missão aparece «Abrir / Inventário»');
    await p.click('[data-act=evwopen]'); await p.waitForSelector('.pfx.k-cofre', { timeout: 5000 });
    ok(true, nome + ': abrir cofre mostra a animação');
    await p.waitForSelector('.pfx.done .pfx-go', { timeout: 9000 }); await p.screenshot({ path: `/tmp/v356-cofre-${nome}.png` });
    ok(/50|€/.test(await p.textContent('.pfx-its')), nome + ': mostra o prémio (dinheiro)'); await p.click('.pfx-go'); await p.waitForSelector('.evov');
    ok(/50|€/.test(await p.textContent('.evres')||''), nome + ': painel mostra o texto do último prémio'); await p.screenshot({ path: `/tmp/v356-painel-${nome}.png` });
    ok(!(await p.$('.pfx')), nome + ': animação fecha e volta ao painel do evento');
    ok(errs.length === 0, nome + ': sem erros ' + errs.join('|')); await ctx.close();
  }
  await b.close(); console.log(bad ? 'FALHOU' : 'PASSOU'); process.exit(bad ? 1 : 0);
})();
