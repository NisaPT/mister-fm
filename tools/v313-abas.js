// v313: abas em Direção, Plantel, Taças e Painel + «Ver mais» na procura do Mercado (node tools/v313-abas.js)
const { chromium } = require('playwright');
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
    const clear = () => p.evaluate(() => { document.querySelectorAll('.entov,.ov,.hqov').forEach(o => o.remove()); });
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; h.xp = 1e6; }); await clear();
    const go = async t => { await clear(); await p.evaluate(t => window.dispatchEvent(new Event('x')) || 0, t); await p.click(`.rail2 [data-act=tab][data-t=${t}]`).catch(async () => { await p.click('[data-act=tab][data-t=' + t + ']'); }); await p.waitForTimeout(400); await clear(); };
    const tabs = () => p.$$eval('.nx-tabs button span', l => l.map(x => x.textContent));
    const shot = n => p.screenshot({ path: `/tmp/v313-${n}-${w}.png` });
    const click = async (act, s) => { await p.click(`[data-act=${act}][data-s="${s}"]`); await p.waitForTimeout(300); };
    const noOver = async n => ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), `${w}: sem overflow horizontal (${n})`);
    // Direção
    await go('board'); ok((await tabs()).join('|').startsWith('Direção|Equipa técnica|Contratar staff'), `${w}: Direção tem 3 abas`);
    ok(await p.$('.brd') != null, 'Direção mostra presidente'); await shot('dir1'); await noOver('direcao');
    await click('bsub', 'tec'); ok(await p.$('table.stf') != null && await p.$('#stfflt') == null, 'Equipa técnica só tem os cargos'); await shot('dir2');
    await click('bsub', 'mkt'); ok(await p.$('#stfflt') != null, 'Contratar staff mostra o mercado'); await shot('dir3');
    // Plantel
    await go('squad'); const t1 = await tabs(); ok(t1.length === 5 && /^Todos/.test(t1[0]) && /^GR/.test(t1[1]) && /^AVA/.test(t1[4]), `${w}: Plantel 5 abas ${t1.join(',')}`);
    const nAll = await p.$$eval('.nx-grid > *', l => l.length); await shot('plantel1');
    await click('sqsub', 'GK'); const nGk = await p.$$eval('.nx-grid > *', l => l.length); ok(nGk > 0 && nGk < nAll, `GR filtra (${nGk} de ${nAll})`);
    await click('sqsub', 'DEF'); ok((await p.$$eval('.nx-grid > *', l => l.length)) > 0, 'DEF tem jogadores'); await shot('plantel2');
    await click('sqsub', 'all'); ok((await p.$$eval('.nx-grid > *', l => l.length)) === nAll, 'Todos volta ao total'); await noOver('plantel');
    // Taças
    await go('cups'); const t2 = await tabs(); ok(t2.join('|') === 'Jogos|Quadro|Marcadores', `${w}: Taças ${t2.join(',')}`); await shot('tacas1');
    await click('cupsub', 'qd'); await shot('tacas2'); await click('cupsub', 'mc'); await p.waitForTimeout(1200); ok(/Ainda sem golos|Melhores marcadores/.test(await p.textContent('#app')), 'Marcadores tem texto'); ok(await p.$('#cupsel') != null, 'seletor da competição continua no topo'); await shot('tacas3'); await noOver('tacas');
    // Painel
    await go('home'); const t3 = await tabs(); ok(t3.join('|').replace(/\d+/g, '').startsWith('Hoje|Clube|Liga'), `${w}: Painel ${t3.join(',')}`);
    ok(await p.$('.h-next') != null && await p.$('.h-sq') == null, 'Hoje: próximo jogo, sem plantel'); await shot('painel1');
    await click('hmsub', 'cl'); ok(await p.$('.h-sq') != null && await p.$('.h-fin') != null && await p.$('.h-next') == null, 'Clube: plantel e finanças'); await shot('painel2');
    await click('hmsub', 'lg'); ok(await p.$('.h-tab') != null && await p.$('.h-msg') != null, 'Liga: classificação e mensagens'); await shot('painel3'); await noOver('painel');
    await go('squad'); await go('home'); ok((await tabs())[0].startsWith('Hoje') && await p.$('.h-next') != null, 'Painel reabre em Hoje');
    // Mercado
    await go('transfers'); await p.waitForTimeout(300);
    const n1 = await p.$$eval('.nx-grid > *', l => l.length); ok(n1 === 20, `${w}: procura mostra 20 (${n1})`); ok(await p.$('[data-act=trmore]') != null, 'botão Ver mais');
    await p.waitForTimeout(1200); await shot('mercado0'); await p.click('[data-act=trmore]'); await p.waitForTimeout(1200); ok((await p.$$eval('.nx-grid > *', l => l.length)) === 40, 'Ver mais dá +20'); await shot('mercado');
    ok(errs.length === 0, 'sem erros de JS ' + errs.join(' / '));
    await ctx.close();
  }
  await b.close(); console.log(bad ? bad + ' falhas' : 'tudo ok'); process.exit(bad ? 1 : 0);
})();
