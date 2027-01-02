// v367: Medalhas Rara e Épica (loja, pagamento, aba Treino, animação). Uso: node tools/v367-medalhas.js [pasta] (844x390 e 1280x720)
const { chromium } = require('playwright'), out = process.argv[2] || '/tmp';
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h, n] of [[844, 390, 'hor'], [1280, 720, 'pc']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    const ids = await p.evaluate(() => {
      document.querySelectorAll('.entov,.ov,.tzov').forEach(o => o.remove());
      const S = G.S, hh = S.humans[0], sq = G.squad(hh.club).filter(x => !x.yth); hh.mm = 200;
      const [a, c] = sq; a.rar = 0; a.pa = 100; a.ca = 90; a.ypt = 130; a.age = 19; c.rar = 1; c.pa = 120; c.ca = 100; c.ypt = 50; delete a.rus; delete c.rus;
      return [a.id, c.id];
    });
    await p.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'wallet'; b.id = 'tmpw'; document.body.appendChild(b); b.click(); });
    await p.waitForSelector('.shop-it', { timeout: 5000 }); await p.waitForTimeout(400);
    ok(await p.locator('.shop-it').count() >= 5, n + ': loja tem Rara, Épica, Lendária, Mítica e Símbolo');
    await p.screenshot({ path: out + '/v367-' + n + '-1-loja.png' });
    await p.click('[data-act=walitem][data-i=medR]'); await p.waitForTimeout(300); await p.screenshot({ path: out + '/v367-' + n + '-2-detalhe.png' });
    await p.click('.shopd [data-act=medalbuy]'); await p.waitForTimeout(300); await p.screenshot({ path: out + '/v367-' + n + '-3-escolher.png' });
    await p.click('[data-act=medalgo][data-p="' + ids[0] + '"]'); await p.waitForTimeout(300); await p.screenshot({ path: out + '/v367-' + n + '-4-pagar.png' });
    await p.click('[data-act=medalpay][data-pay=pts]'); await p.waitForSelector('.pfx', { timeout: 3000 }); ok(true, n + ': animação apareceu');
    await p.waitForTimeout(2600); await p.screenshot({ path: out + '/v367-' + n + '-5-animacao.png' });
    const R = await p.evaluate(ids => ({ rar: G.rarOf(G.S.players[ids[0]]), ypt: G.S.players[ids[0]].ypt, mm: G.mmOf(G.S.humans[0]) }), ids);
    ok(R.rar === 1 && R.ypt === 30 && R.mm === 200, n + ': Rara por pontos ' + JSON.stringify(R));
    await p.keyboard.press('Escape'); await p.waitForTimeout(400); await p.keyboard.press('Escape');
    await p.evaluate(id => { document.querySelectorAll('.pfx,.ov').forEach(o => o.remove()); window.__t = id; }, ids[1]);
    await p.evaluate(id => { const b = document.createElement('button'); b.dataset.act = 'ptab'; b.dataset.p = id; b.dataset.tab = 'trn'; document.body.appendChild(b); b.click(); }, ids[1]);
    await p.waitForSelector('.trn', { timeout: 5000 }); await p.waitForTimeout(500);
    await p.evaluate(id => { const q = G.S.players[id]; q.pa = 120; }, ids[1]);
    await p.evaluate(id => { const b = document.createElement('button'); b.dataset.act = 'ptab'; b.dataset.p = id; b.dataset.tab = 'trn'; document.body.appendChild(b); b.click(); }, ids[1]);
    await p.waitForTimeout(600);
    await p.waitForTimeout(2500); ok(await p.locator('.trmed').count() === 1, n + ': botão da medalha na aba Treino'); await p.screenshot({ path: out + '/v367-' + n + '-6-treino.png' });
    await p.click('.trmed [data-act=medalgo]'); await p.waitForTimeout(300); await p.screenshot({ path: out + '/v367-' + n + '-7-pagar-epica.png' });
    await p.click('[data-act=medalpay][data-pay=mm]'); await p.waitForSelector('.pfx'); await p.waitForTimeout(2600); await p.screenshot({ path: out + '/v367-' + n + '-8-animacao-epica.png' });
    const R2 = await p.evaluate(ids => ({ rar: G.rarOf(G.S.players[ids[1]]), mm: G.mmOf(G.S.humans[0]) }), ids);
    ok(R2.rar === 2 && R2.mm === 100, n + ': Épica por moedas ' + JSON.stringify(R2));
    ok(!errs.length, n + ': sem erros JS ' + errs.join(' | '));
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
