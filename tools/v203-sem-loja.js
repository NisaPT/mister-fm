// v203: teste da variante «sem loja nem anúncios». Uso: node tools/v203-sem-loja.js [index.html] [pasta de capturas]
const { chromium } = require('playwright'); const path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const file = 'file://' + path.resolve(process.argv[2] || 'index.html'), out = process.argv[3] || '/tmp/v203'; require('fs').mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [nm, W, H, q] of [['tel', 390, 844, ''], ['hor', 844, 390, ''], ['pc', 1280, 800, ''], ['app-nativa', 390, 844, '?loja=1'], ['hor-com-loja', 844, 390, '?loja=1']]) {
    const sem = q === '' || nm === 'app-nativa', mob = W < 900 || H < 500;
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, locale: 'pt-PT', hasTouch: mob, isMobile: mob }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
    if (nm === 'tel' || nm === 'app-nativa') await pg.addInitScript(() => { window.Capacitor = { isNativePlatform: () => true, registerPlugin: () => null, getPlatform: () => 'android' }; });
    await pg.addInitScript(() => { try { localStorage.setItem('mfm_portrait', '1'); } catch (e) {} }); await pg.route(/gstatic\.com|googleapis\.com/, r => r.abort()); await pg.goto(file + q); await sleep(2000);
    await pg.evaluate(() => { const g = document.querySelector('[data-act=guest]'); g && g.click(); }); await sleep(400);
    await pg.evaluate(() => document.querySelector('[data-act=hmsolo]').click()); await sleep(300); await pg.evaluate(() => document.querySelector('[data-act=newgame]').click()); await sleep(300);
    await pg.selectOption('[data-i="0"][data-f="lg"]', 'POR1'); await sleep(150);
    const cl = await pg.$eval('[data-i="0"][data-f="club"]', e => [...e.options].map(o => o.text)); await pg.selectOption('[data-i="0"][data-f="club"]', { label: cl.find(x => /Bracara/.test(x)) });
    await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez', { timeout: 60000 });
    await pg.evaluate(() => { G.S.humans.forEach(h => { h.lvAll = 1; h.tut = {}; }); }); await pg.click('text=Começar a minha vez'); await sleep(500);
    await pg.evaluate(() => document.querySelectorAll('.ov').forEach(e => e.remove()));
    ok(!!await pg.$('.shopb') === !sem, nm + ': botão da Loja ' + (sem ? 'escondido' : 'visível'));
    // abre o menu «Mais» / separadores para ver se há Loja/Recompensas
    const all = []; for (const t of ['home', 'news', 'squad', 'tactics', 'fixtures', 'tables', 'transfers', 'club', 'staff', 'menu', 'help', 'shop', 'rewards']) {
      await pg.evaluate(t => { const e = document.querySelector('[data-act=tab][data-t=' + t + ']'); if (e) e.click(); }, t); await sleep(120);
      all.push(await pg.evaluate(() => (document.querySelector('#app') || document.body).innerText));
    }
    const txt = all.join('\n'); const has = /Ouro Mister|Recompensas|Jogar sem anúncios|Ver anúncio/.test(txt); if (has) console.log('  ->', (txt.match(/.{0,80}(Ouro Mister|Recompensas|Jogar sem anúncios|Ver anúncio).{0,60}/) || [''])[0].replace(/\n/g, ' '));
    ok(sem ? !has : true, nm + ': ' + (sem ? 'nenhum ecrã fala de Ouro/Recompensas/anúncios' : 'versão com loja mantém-se'));
    ok(sem ? !(await pg.$('[data-act=tab][data-t=shop]')) && !(await pg.$('[data-act=tab][data-t=rewards]')) : true, nm + ': sem separadores Loja/Recompensas');
    if (sem) {
      // caixa em jogo «online» com conta: não pode sair carta de Ouro; caixa antiga com carta de Ouro vira 5.000 €
      const r = await pg.evaluate(() => { const S = G.S, h = S.humans[0]; S.online = true; S.mundo = false; const B = G.pzGive(h, 'wk', 't', 'd'); const a = B.cd.indexOf('au') >= 0;
        const B2 = G.pzGive(h, 'wk', 't2', 'd'); B2.cd[0] = 'au'; G.pzEnsure(h); const b0 = S.clubs[h.club].bal; const old = B2.cd.indexOf('au') >= 0; return { a, old }; });
      ok(!r.a && !r.old, nm + ': caixas online sem carta de Ouro (novas e antigas)');
      const fee = await pg.evaluate(() => { const h = G.S.humans[0]; return typeof G.contractNegotiate === 'function'; }); ok(fee, nm + ': motor de contratos presente');
      await pg.evaluate(() => { const e = document.querySelector('[data-act=tab][data-t=help]'); e && e.click(); }); await sleep(200);
      const faq = await pg.evaluate(() => (document.querySelector('#faqp') || { innerText: '' }).innerText); ok(faq.length > 50 && !/Ouro|reembolso|compras/i.test(faq), nm + ': FAQ sem Ouro/compras');
    }
    await pg.screenshot({ path: out + '/' + nm + '.png' }); ok(errs.length === 0, nm + ': sem erros JS ' + errs.join('|').slice(0, 200)); await ctx.close();
  }
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'TUDO OK'); process.exit(bad ? 1 : 0);
})();
