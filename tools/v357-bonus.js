// v357: bónus dos contornos/selos/molduras e botão Retirar nos selos (node tools/v357-bonus.js)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [nome, vp] of [['horizontal', { width: 844, height: 390 }], ['pc', { width: 1280, height: 720 }]]) {
    const ctx = await b.newContext({ viewport: vp, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; document.querySelectorAll('.entov,.ov,.tzov').forEach(e => e.remove()); G.evInfo(h); const E = h.ev; E.cos['2026-06'] = 1; E.cos['2026-12'] = 1; E.cx = { s45: 1, s01: 1, m25: 1 }; E.eq = { emb: '2026-06', sy: 's45' }; E.fr = { [G.squad(h.club)[0].id]: 'm25' }; });
    await p.evaluate(() => { document.querySelector('[data-act=tab][data-t=news]').click(); });
    const abrir = await p.evaluate(() => { const bt = [...document.querySelectorAll('[data-act=tab]')].map(e => e.dataset.t); return bt.join(','); }); console.log(nome, abrir);
    const html = await p.evaluate(() => { const h = G.S.humans[0]; const d = document.createElement('div'); return G.evCosList(h).map(x => x.n + ' | ' + x.b + ' | on=' + !!x.on).join('\n'); }); console.log(html);
    ok(/Verão/.test(html) && /Bilheteira \+2%/.test(html), nome + ': selo Verão descreve o bónus');
    ok(/Defesa \+3% nos jogos fora/.test(html), nome + ': contorno s45 descreve o bónus');
    errs.length && console.log(errs); ok(!errs.length, nome + ': sem erros');
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
