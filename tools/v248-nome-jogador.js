// v248: o lápis do jogador abre o pedido de nome e cobra 3 moedas Mister (node tools/v248-nome-jogador.js)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h, tag] of [[780, 360, 'hor'], [1280, 720, 'pc']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    const open = async () => { await p.evaluate(() => { document.querySelectorAll('.ov,.entov,.hqov').forEach(o => o.remove()); const id = G.squad(G.S.humans[0].club).filter(x => !x.yth)[0].id; const x = document.createElement('button'); x.dataset.act = 'player'; x.dataset.p = id; document.getElementById('main').appendChild(x); x.click(); }); await p.waitForSelector('.pen'); await p.click('.pen'); };
    await open(); ok(await p.isVisible('#pnfn'), tag + ': lápis abre o pedido de nome');
    ok((await p.textContent('.pnmod')).includes('3 moedas Mister'), tag + ': mostra o custo de 3 moedas');
    await p.screenshot({ path: '/tmp/v248-' + tag + '.png' });
    await p.fill('#pnfn', 'Rui'); await p.fill('#pnln', 'Teste'); await p.click('[data-act=pnsave]');
    let mm = await p.evaluate(() => G.S.humans[0].mm); ok(mm === 7, tag + ': cobrou 3 (10→' + mm + ')');
    await open(); await p.fill('#pnfn', 'Bobo'); await p.fill('#pnln', 'Merda'); await p.click('[data-act=pnsave]');
    ok(/não é permitido/.test(await p.textContent('#pnerr')) && (await p.evaluate(() => G.S.humans[0].mm)) === 7, tag + ': nome impróprio bloqueado e sem cobrança');
    await p.evaluate(() => { G.S.humans[0].mm = 2; }); await p.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); });
    const id = await p.evaluate(() => G.squad(G.S.humans[0].club).filter(x => !x.yth)[1].id);
    const r = await p.evaluate(id => G.renamePlayer(0, id, 'Ana', 'Lima'), id); ok(!r.ok && /3 moedas/.test(r.txt) && (await p.evaluate(() => G.S.humans[0].mm)) === 2, tag + ': sem saldo recusa');
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tag + ': cabe na largura');
    ok(!errs.length, tag + ': sem erros JS ' + errs.join('|')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
