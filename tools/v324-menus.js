// v324: Preparação e Balneário em abas na Tática; Contas -> Finanças (aba da Direção); Torneios online em abas (node tools/v324-menus.js)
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
    const go = async t => { await clear(); await p.evaluate(t => { const b = document.createElement('button'); b.dataset.act = 'tab'; b.dataset.t = t; b.style.cssText = 'position:fixed;left:0;top:0'; document.body.appendChild(b); b.click(); b.remove(); }, t); await p.waitForTimeout(400); await clear(); };
    const tabs = () => p.$$eval('.nx-tabs button span', l => l.map(x => x.textContent));
    const rail = () => p.$$eval('.rail2 .rb.on .nl', l => l.map(x => x.textContent));
    const shot = n => p.screenshot({ path: `/tmp/v324-${n}-${w}.png` });
    const noOver = async n => ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), `${w}: sem overflow horizontal (${n})`);
    const nlbl = await p.$$eval('.rail2 .nl', l => l.map(x => x.textContent));
    ok(!nlbl.includes('Balneário') && !nlbl.includes('Preparação') && !nlbl.includes('Contas'), `${w}: menu já sem Balneário/Preparação/Contas (${nlbl.join(',')})`);
    // Tática
    await go('tactics'); ok((await tabs()).slice(0, 3).join('|') === 'Tática|Preparação|Balneário', `${w}: Tática tem 3 abas ${(await tabs()).join(',')}`); ok(await p.$('.nx-tac') != null, 'Tática mostra o campo'); await shot('tatica'); await noOver('tatica');
    await p.click('.nx-tabs [data-t=prep]'); await p.waitForTimeout(400); ok(await p.$('select[data-sp]') != null, 'Preparação mostra bolas paradas'); ok((await rail()).join() === 'Tática', 'menu lateral continua em Tática'); ok((await tabs())[1] === 'Preparação' && await p.$('.nx-tabs .on [data-x]') == null, 'barra mantém-se'); await shot('prep'); await noOver('prep');
    await p.click('.nx-tabs [data-t=dress]'); await p.waitForTimeout(400); ok(/Capitão/.test(await p.textContent('#main')), 'Balneário mostra Capitão'); await shot('balneario'); await noOver('balneario');
    await p.click('.nx-tabs [data-t=tactics]'); await p.waitForTimeout(400); ok(await p.$('.nx-tac') != null, 'volta à Tática');
    // Direção + Finanças
    await go('board'); ok((await tabs()).join('|').replace(/\d+/g, '') === 'Direção|Equipa técnica|Contratar staff|Finanças', `${w}: Direção tem 4 abas ${(await tabs()).join(',')}`); await shot('dir'); await noOver('direcao');
    await p.click('.nx-tabs [data-s=fin]'); await p.waitForTimeout(400); ok(/Finanças do clube/.test(await p.textContent('#main')) && /emprestados/i.test(await p.textContent('#main')), 'Finanças mostra contas e emprestados'); ok((await rail()).join() === 'Direção', 'menu lateral continua em Direção'); await shot('fin'); await noOver('financas');
    ok(!/Contas/.test(await p.textContent('#main').then(t => t.replace(/Contas do jogo/g, ''))), 'sem a palavra «Contas» no ecrã');
    await p.click('.nx-tabs [data-s=tec]'); await p.waitForTimeout(400); ok(await p.$('table.stf') != null, 'volta à Equipa técnica');
    await go('acc'); ok((await tabs())[3].startsWith('Finanças') && (await rail()).join() === 'Direção', 'atalho antigo «acc» abre Finanças dentro da Direção');
    // Torneios online
    await go('online'); const t3 = await tabs(); ok(t3.join('|') === 'Taça diária|Campeonato paralelo', `${w}: Torneios online em abas ${t3.join(',')}`); ok(await p.$$eval('.onl-card', l => l.length) === 1, 'só um torneio de cada vez'); await shot('online1'); await noOver('online');
    await p.click('.nx-tabs [data-s=camp]'); await p.waitForTimeout(400); ok(/Campeonato paralelo/.test(await p.textContent('.onl-card h3')), 'aba Campeonato'); await shot('online2');
    await go('trophies'); await go('online'); ok((await p.$eval('.nx-tabs .on span', e => e.textContent)) === 'Campeonato paralelo', 'lembra a aba escolhida');
    ok(errs.length === 0, 'sem erros de JS ' + errs.join(' / '));
    await ctx.close();
  }
  await b.close(); console.log(bad ? bad + ' falhas' : 'tudo ok'); process.exit(bad ? 1 : 0);
})();
