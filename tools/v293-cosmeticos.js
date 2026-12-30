// v293: cosméticos do mês à vista no emblema (Selo/Moldura) e no equipamento (Cor). Uso: node tools/v293-cosmeticos.js (capturas em /tmp/v293-*.png). 844x390 e 1280x720.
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
    const r = await p.evaluate(() => { const h = G.S.humans[0]; h.ev = h.ev || {}; h.ev.cos = { '2026-12': 1 }; const v1 = G.evVisual(h); h.ev.cos['2026-10'] = 1; const v2 = G.evVisual(h); h.ev.cos['2026-02'] = 1; return [v1.emb && v1.emb.t, v2.kit && v2.kit.t, G.evVisual(h).emb.ym]; });
    ok(r[0] === 'Selo' && r[1] === 'Cor' && r[2] === '2026-12', n + ': evVisual escolhe o mais recente de cada tipo ' + r.join(','));
    await p.click('[data-act=tab][data-t=news]').catch(() => {}); await p.getByText('Painel', { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(600);
    ok(await p.evaluate(() => /#22c55e/.test(document.querySelector('.crest') ? document.querySelector('.crest').outerHTML : '')), n + ': selo de Natal no emblema do teu clube');
    await p.screenshot({ path: '/tmp/v293-' + n + '-selo.png' });
    await p.evaluate(() => { const h = G.S.humans[0]; delete h.ev.cos['2026-12']; h.ev.cos['2026-02'] = 1; }); 
    await p.click('[data-act=tab][data-t=news]').catch(() => {}); await p.getByText('Painel', { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(600);
    ok(await p.evaluate(() => /#ff5fa2/.test(document.querySelector('.crest').outerHTML)), n + ': moldura da Máscara no emblema');
    await p.screenshot({ path: '/tmp/v293-' + n + '-moldura.png' });
    ok(!errs.length, n + ': sem erros JS ' + errs.join('|')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
