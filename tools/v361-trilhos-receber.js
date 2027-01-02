// v360: receber prémios dos Trilhos. Uso: node tools/v360-trilhos-receber.js [pasta-das-capturas]  (844x390 e 1280x720)
const { chromium } = require('playwright'), fs = require('fs');
const out = process.argv[2] || '/tmp/v360'; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; h.tr = { w: { v: 16, p: 1, c: 0, hi: 16 }, g: { v: 200, p: 2, c: 0, hi: 200 }, a: { v: 0, p: 0, c: 0 } }; document.querySelectorAll('.entov,.ov,.hqov,.tzov,.pzov').forEach(o => o.remove()); });
    await p.click('[data-act=calev]'); await p.waitForTimeout(400); await p.click('[data-act=caltab][data-k=tr]'); await p.waitForTimeout(600);
    await p.screenshot({ path: out + '/tr-pendente-' + w + '.png' });
    ok(await p.$$eval('.trhit', e => e.length) === 1, w + ': 1 marco por receber clicável');
    const xp0 = await p.evaluate(() => G.S.humans[0].xp || 0);
    await p.click('.trhit'); await p.waitForSelector('.pfx', { timeout: 3000 }); await p.waitForTimeout(1500); await p.screenshot({ path: out + '/tr-animacao-' + w + '.png' });
    await p.click('.pfx-go').catch(() => {}); await p.waitForTimeout(800);
    await p.evaluate(() => { const o = document.querySelector('.pfx'); if (o) o.remove(); });
    ok(await p.evaluate(() => G.S.humans[0].xp) - xp0 === 5, w + ': +5 XP recebido');
    ok(await p.$$eval('.trhit', e => e.length) === 0, w + ': deixou de estar clicável');
    await p.screenshot({ path: out + '/tr-recebido-' + w + '.png' });
    await p.click('[data-act=trk][data-k=g]'); await p.waitForTimeout(500);
    ok(await p.$$eval('.trhit', e => e.length) === 2, w + ': trilho dos golos com 2 marcos por receber');
    await p.click('.trhit'); await p.waitForSelector('.pfx'); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelector('.pfx').remove()); await p.waitForTimeout(300);
    await p.click('.trhit'); await p.waitForSelector('.pfx'); await p.waitForTimeout(1500); await p.screenshot({ path: out + '/tr-caixa-' + w + '.png' });
    ok(await p.evaluate(() => G.S.humans[0].pz.q.length) === 1, w + ': caixa de prémios no inventário');
    ok(errs.length === 0, w + ': sem erros na consola ' + errs.join(' | ')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
