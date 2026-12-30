// v291: cofres de evento no ecrã. Uso: node tools/v291-cofres.js (capturas em /tmp/v291-*.png). Só horizontal (844x390) e PC (1280x720).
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
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500); await p.evaluate(() => { G.S.humans[0].lvAll = 1; G.S.humans[0].ent = 1; document.querySelectorAll('.entov,.ov,.tzov').forEach(o => o.remove()); }); await p.waitForTimeout(500);
    const jogou = await p.evaluate(() => { const S = G.S, h = S.humans[0], c = S.clubs[h.club]; for (let i = 0; i < 2; i++) G.evMatch({ h: c.id, a: c.id === 0 ? 1 : 0, comp: 'L', hg: 1, ag: 0, done: true }, { ev: [], xi: [[], []], subsUsed: [[], []] }); return G.evInfo(h).v.length; });
    ok(jogou === 1, n + ': 2 jogos oficiais dão 1 cofre');
    await p.evaluate(() => { document.querySelectorAll('.ov,.entov').forEach(o => o.remove()); }); await p.click('[data-act=tab][data-t=news]').catch(() => {}); await p.getByText('Painel', { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(500);
    await p.screenshot({ path: '/tmp/v291-' + n + '-painel.png' });
    const abre = await p.evaluate(() => { const li = document.querySelector('[data-act=evshow]'); if (li) li.click(); return !!li; });
    ok(abre, n + ': linha do evento no Painel'); await p.waitForSelector('.evov', { timeout: 5000 }).catch(() => {});
    const txt = await p.evaluate(() => (document.querySelector('.evov') || {}).innerText || '');
    ok(/Grátis\. Não se compra nem se troca\./.test(txt) && /46 %/.test(txt) && /2 %/.test(txt), n + ': tabela e texto «Grátis» visíveis antes de abrir');
    await p.screenshot({ path: '/tmp/v291-' + n + '-antes.png' });
    await p.click('[data-act=evopen]'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => G.evInfo(G.S.humans[0]).v.length === 0), n + ': cofre aberto e gasto');
    ok(await p.evaluate(() => !!document.querySelector('.evov .evres')), n + ': prémio mostrado depois de abrir');
    await p.screenshot({ path: '/tmp/v291-' + n + '-depois.png' });
    ok(!errs.length, n + ': sem erros JS ' + errs.join('|')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
