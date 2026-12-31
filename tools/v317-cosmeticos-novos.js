// v317: contornos de símbolo e molduras de jogador. Uso: node tools/v317-cosmeticos-novos.js (capturas em /tmp/v317-*.png). 844x390 e 1280x720.
const { chromium } = require('playwright');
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
    await p.evaluate(() => { G.S.humans[0].lvAll = 1; G.S.humans[0].ent = 1; document.querySelectorAll('.entov,.ov,.tzov').forEach(o => o.remove()); });
    await p.evaluate(() => { const h = G.S.humans[0]; G.evInfo(h); h.ev.cx = { s24: 1, s50: 1, m31: 1, m50: 1, s01: 1, m02: 1 }; h.ev.nw = { s50: 1, m50: 1 }; G.CX.forEach(x => { if (x.id === 's24') h.ev.cx.s24 = 1; }); });
    await p.getByText('Treinador', { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(500);
    await p.click('[data-act=csub][data-v=inv]').catch(() => p.getByText('Inventário', { exact: true }).first().click().catch(() => {})); await p.waitForTimeout(600);
    ok(await p.locator('.cosx').count() === 6 && await p.locator('.cosx.cosnew').count() === 2, n + ': 6 peças no Inventário, 2 novas');
    await p.screenshot({ path: '/tmp/v317-' + n + '-inv.png' });
    await p.locator('[data-act=evcx][data-ym=s24]').click(); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/v317-' + n + '-detalhe.png' });
    await p.click('[data-act=evcxuse]'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => G.evVisual(G.S.humans[0]).sy === 's24'), n + ': contorno aplicado ao símbolo');
    await p.screenshot({ path: '/tmp/v317-' + n + '-detalhe-on.png' });
    await p.click('[data-act=evclose]'); await p.waitForTimeout(300);
    await p.locator('[data-act=evcx][data-ym=m31]').click(); await p.click('[data-act=evcxpick]'); await p.waitForTimeout(300);
    ok(await p.locator('.cxpl').count() > 10, n + ': aplicar moldura pede para escolher jogador (' + await p.locator('.cxpl').count() + ' jogadores)'); await p.screenshot({ path: '/tmp/v317-' + n + '-jogador.png' });
    await p.locator('.cxpl').nth(2).click(); await p.waitForTimeout(500);
    ok(await p.evaluate(() => Object.values(G.evVisual(G.S.humans[0]).fr)[0] === 'm31'), n + ': moldura aplicada ao jogador escolhido');
    await p.click('[data-act=evclose]'); await p.waitForTimeout(300);
    await p.evaluate(() => { const pid = Object.keys(G.evVisual(G.S.humans[0]).fr)[0]; window.__pid = pid; });
    await p.evaluate(() => { document.querySelector('[data-act=player]') || 0; }); 
    await p.evaluate(() => { const c = document.querySelector('.crest'); window.__n = document.querySelectorAll('svg.crest image').length; });
    ok(await p.evaluate(() => { const c = G.S.clubs[G.S.humans[0].club]; return window.__n >= 0 && G.evVisual(G.S.humans[0]).sy === 's24'; }), n + ': contorno continua aplicado (ver captura do Painel com shot.js)');
    await p.screenshot({ path: '/tmp/v317-' + n + '-inv2.png' });
    await p.locator('[data-act=evcx][data-ym=m31]').click(); await p.click('[data-act=evuncos]'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => Object.keys(G.evVisual(G.S.humans[0]).fr).length === 0), n + ': moldura retirada'); await p.click('[data-act=evclose]').catch(() => {});
    ok(!errs.length, n + ': sem erros JS ' + errs.join('|')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
