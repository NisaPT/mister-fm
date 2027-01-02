// v360: molduras com duração e Bola do tempo (Inventário, ecrã do contorno, usar Bola, cofre do torneio). Uso: node tools/v360-bolas.js [pasta]  (844x390 e 1280x720)
const { chromium } = require('playwright'), fs = require('fs'), out = process.argv[2] || '/tmp/v360'; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && !/favicon|firebase|gstatic|ERR_TUNNEL|Fetch API cannot load/i.test(m.text())) errs.push(m.text().slice(0, 160)); });
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    const clear = () => p.evaluate(() => { document.querySelectorAll('.entov,.ov,.hqov,.tzov,.pzov,.pfx').forEach(o => o.remove()); });
    await p.evaluate(() => {
      const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; h.xp = 1e6; G.evInfo(h); const E = h.ev, t = G.today();
      E.cx = { s01: 1, s12: 1, s25: 1, m05: 1, m31: 1, m42: 1, s48: 1 }; E.ex = { s01: t + 200, s12: t + 20, s25: t - 3, m05: t + 290, m31: t - 40, m42: t + 75, s48: t + 5 }; E.nw = { s48: 1 };
      G.evEquip(0, 's01'); G.evEquip(0, 'm05', G.squad(h.club)[0].id);
      const inv = G.invOf(h); inv.bt.c = 3; inv.bt.b = 1; inv.bt.p = 2; inv.bt.d = 1;
      G.evTorneioNovo(0, [{ id: 'c_demo', lugar: 1, bola: 'o', sem: 5, moe: 25, ed: 'demo' }]);
    });
    await clear(); await p.click('.rail2 [data-act=tab][data-t=coach]'); await p.waitForTimeout(500); await p.click('[data-act=csub][data-s=inv]'); await p.waitForTimeout(500);
    await p.screenshot({ path: out + '/inventario-' + w + '.png' });
    ok(await p.evaluate(() => !!document.querySelector('.btrow') && document.querySelectorAll('.btb').length === 5), w + ': linha das 5 Bolas no Inventário');
    ok(await p.evaluate(() => /Cofre do torneio online/.test(document.body.innerText)), w + ': cofre do torneio por abrir');
    ok(await p.evaluate(() => document.querySelectorAll('.cosx.dorm').length === 2), w + ': 2 itens adormecidos (s25, m31)');
    await p.evaluate(() => { const b = document.querySelector('.cosx.dorm'); b.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(200); await p.screenshot({ path: out + '/colecao-' + w + '.png' });
    await p.click('.cosx.dorm'); await p.waitForTimeout(400); await p.screenshot({ path: out + '/item-adormecido-' + w + '.png' });
    ok(await p.evaluate(() => /Adormecido/.test(document.querySelector('.cxm').innerText) && !document.querySelector('[data-act=evcxuse],[data-act=evcxpick]')), w + ': adormecido sem botão Aplicar');
    await p.click('[data-act=btpick]'); await p.waitForTimeout(400); await p.screenshot({ path: out + '/usar-bola-' + w + '.png' });
    const ym = await p.evaluate(() => document.querySelector('[data-act=btuse]').dataset.ym);
    await p.click('[data-act=btuse][data-k=c]'); await p.waitForTimeout(500);
    ok(await p.evaluate((id) => { const x = G.evCosList(G.S.humans[0]).find(y => y.id === id); return !x.dorm && x.dias === 50 && G.invOf(G.S.humans[0]).bt.c === 2; }, ym), w + ': Bola de cobre acordou o item por 2 meses (50 dias) e gastou 1 Bola');
    await p.screenshot({ path: out + '/item-acordado-' + w + '.png' });
    await clear(); await p.click('.rail2 [data-act=tab][data-t=coach]'); await p.click('[data-act=csub][data-s=inv]'); await p.waitForTimeout(300);
    await p.click('[data-act=tjopen]'); await p.waitForTimeout(3800); await p.screenshot({ path: out + '/cofre-torneio-' + w + '.png' });
    const r = await p.evaluate(() => { const h = G.S.humans[0]; return { o: G.invOf(h).bt.o, tp: (h.ev.tp || []).length }; }); ok(r.o === 1 && r.tp === 0, w + ': cofre aberto deu Bola de ouro e já não está por abrir');
    await p.waitForTimeout(1500); await p.click('.pfx-go').catch(() => {}); await p.waitForTimeout(300);
    ok(errs.length === 0, w + ': sem erros na consola ' + errs.join(' | ')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
