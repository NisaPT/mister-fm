// v303: cosméticos dos cofres vão para o Inventário e só se usam ao carregar. Uso: node tools/v303-cosmeticos-inventario.js (capturas em /tmp/v303-*.png). 844x390 e 1280x720.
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
    // 1) motor: cofre com cosmético -> fica por usar; evEquip veste
    const r = await p.evaluate(() => {
      const h = G.S.humans[0]; h.ev = null; G.evInfo(h); const E = h.ev, ym = '2026-12';
      E.v.push({ id: 'c1', ev: G.evNow(), src: 'jg', k: 'cos', v: 1, d: 0, ym });
      const o = G.evOpen(0, 'c1'), a = G.evVisual(h).emb, l = G.evCosList(h)[0], q = G.evEquip(0, ym), d = G.evVisual(h).emb, bad = G.evEquip(0, '2026-11');
      return [o.ok, a, l.nw, q.ok, d && d.ym, bad.ok, !!E.nw[ym]];
    });
    ok(r[0] && r[1] === null && r[2] === true, n + ': cosmético novo não se veste sozinho ' + JSON.stringify(r));
    ok(r[3] && r[4] === '2026-12' && r[5] === false && r[6] === false, n + ': evEquip veste e recusa o que não tens');
    // 2) ecrã: Treinador > Inventário
    await p.evaluate(() => { const h = G.S.humans[0]; h.ev.eq = {}; h.ev.nw = { '2026-12': 1 }; h.ev.cos['2026-10'] = 1; });
    await p.getByText('Treinador', { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(500);
    await p.click('[data-act=csub][data-v=inv]').catch(() => p.getByText('Inventário', { exact: true }).first().click().catch(() => {})); await p.waitForTimeout(500);
    ok(await p.locator('.cosit').count() === 2 && await p.locator('.cosnew').count() === 1, n + ': 2 cosméticos no Inventário, 1 novo');
    await p.screenshot({ path: '/tmp/v303-' + n + '-inv.png' });
    await p.locator('.cosnew').click(); await p.waitForTimeout(500);
    ok(await p.evaluate(() => { const v = G.evVisual(G.S.humans[0]); return v.emb && v.emb.ym === '2026-12' && v.kit && v.kit.ym === '2026-10'; }), n + ': carregar veste (selo no emblema e cor no equipamento)');
    ok(await p.locator('.cosnew').count() === 0, n + ': deixa de estar «Novo»');
    await p.screenshot({ path: '/tmp/v303-' + n + '-usado.png' });
    ok(!errs.length, n + ': sem erros JS ' + errs.join('|')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
