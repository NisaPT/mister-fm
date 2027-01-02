// v369: Bola do tempo de cobre na Loja. Uso: node tools/v369-bola-loja.js [pasta]  (844x390 e 1280x720)
const { chromium } = require('playwright'), fs = require('fs'), out = process.argv[2] || '/tmp/v369'; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [667, 375], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && !/favicon|firebase|gstatic|ERR_TUNNEL|Fetch API cannot load/i.test(m.text())) errs.push(m.text().slice(0, 200)); });
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { document.querySelectorAll('.entov,.ov,.hqov,.tzov,.pzov,.pfx').forEach(o => o.remove()); G.S.humans[0].mm = 100; });
    await p.evaluate(() => window.openWallet ? openWallet() : 0).catch(() => {});
    if (!(await p.$('.shop-it'))) { await p.click('[data-act=wallet]').catch(() => {}); }
    await p.waitForSelector('.shop-it', { timeout: 5000 }); await p.waitForTimeout(400);
    await p.screenshot({ path: out + '/loja-' + w + '.png' });
    ok(await p.evaluate(() => !!document.querySelector('.shop-it[data-i=btc]')), w + ': cartão da Bola de cobre na Loja');
    ok(await p.evaluate(() => document.querySelectorAll('.shop-it[data-i^=bt]').length === 1), w + ': só a de cobre');
    await p.click('.shop-it[data-i=btc]'); await p.waitForTimeout(400); await p.screenshot({ path: out + '/detalhe-' + w + '.png' });
    ok(await p.evaluate(() => /\+2 meses/.test(document.querySelector('.shopd').innerText) && /36 meses/.test(document.querySelector('.shopd').innerText)), w + ': detalhe explica para que serve');
    await p.click('[data-act=btbuy]'); await p.waitForTimeout(400); await p.screenshot({ path: out + '/confirmar-' + w + '.png' });
    const yes = await p.$('[data-act=confirmyes]'); if (yes) await yes.click(); else console.log('sem botão de confirmação visível');
    await p.waitForTimeout(700); await p.screenshot({ path: out + '/anim1-' + w + '.png' }); await p.waitForTimeout(900); await p.screenshot({ path: out + '/anim2-' + w + '.png' }); await p.waitForTimeout(1500); await p.screenshot({ path: out + '/anim3-' + w + '.png' });
    ok(await p.evaluate(() => G.invOf(G.S.humans[0]).bt.c === 1 && G.mmOf(G.S.humans[0]) === 70), w + ': comprou (1 Bola, 70 moedas)');
    ok(errs.length === 0, w + ': sem erros na consola ' + errs.join(' | ')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
