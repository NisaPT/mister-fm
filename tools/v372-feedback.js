// v372: Reportar um bug / Sugerir uma melhoria nas Opções. Uso: node tools/v372-feedback.js [pasta]  (844x390, 667x375 e 1280x720)
const { chromium } = require('playwright'), fs = require('fs'), out = process.argv[2] || '/tmp/v372'; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [667, 375], [1280, 720]]) {
    for (const google of [true, false]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
      p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && !/favicon|firebase|gstatic|ERR_TUNNEL|Fetch API cannot load/i.test(m.text())) errs.push(m.text().slice(0, 200)); });
      await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
      await p.addInitScript((g) => { try { localStorage.setItem('mfm_story', '1'); if (!g) localStorage.setItem('mfm_guest', '1'); } catch (e) {}
        window.FB = []; window.FBFAIL = 0;
        window.MISTER_AUTH = { user: () => g ? { uid: 'abc123', prov: 'google', email: 'a@b.pt', name: 'X' } : null, anon: () => !g, signedIn: () => g, logErro: () => Promise.resolve(true),
          logFeedback: (o, n) => { if (window.FBFAIL > 0) { window.FBFAIL--; return Promise.resolve(false); } window.FB.push([o, n]); return Promise.resolve(true); } }; }, google);
      await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
      await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
      await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
      await p.evaluate(() => { document.querySelectorAll('.entov,.ov,.hqov,.tzov,.pzov,.pfx').forEach(o => o.remove()); });
      await p.evaluate(() => document.querySelector('[data-act=tab][data-t=menu]') ? 0 : 1); // só para existir
      await p.click('[data-act=tab][data-t=opts]').catch(() => {}); await p.click('[data-act=tab][data-t=menu]').catch(() => {}); await p.waitForTimeout(500);
      const tag = w + (google ? '' : '-semconta');
      await p.screenshot({ path: out + '/opcoes-' + tag + '.png' });
      if (!google) { ok(await p.evaluate(() => !document.querySelector('[data-act=fbopen]') && /conta Google/.test(document.body.innerText)), w + ' sem conta: sem botões, com aviso'); ok(errs.length === 0, w + ' sem conta: sem erros ' + errs.join('|')); await ctx.close(); continue; }
      await p.evaluate(() => document.querySelector('[data-act=fbopen][data-k=bug]').scrollIntoView());
      ok(await p.evaluate(() => document.querySelectorAll('[data-act=fbopen]').length === 2 && !!document.querySelector('a[href="termos.html"]')), w + ': dois botões e links dos Termos');
      await p.click('[data-act=fbopen][data-k=bug]'); await p.waitForTimeout(300);
      ok(await p.evaluate(() => document.getElementById('fbgo').disabled), w + ': Enviar desligado com texto vazio');
      await p.fill('#fbtxt', 'O botão da loja não responde ao primeiro toque.'); await p.waitForTimeout(200);
      await p.screenshot({ path: out + '/modal-' + w + '.png' });
      ok(await p.evaluate(() => { const m = document.querySelector('.fbm').getBoundingClientRect(), g = document.getElementById('fbgo').getBoundingClientRect(); return g.bottom <= innerHeight + 1 && g.top >= 0 && m.width <= innerWidth + 1; }), w + ': botão Enviar visível sem sair do ecrã');
      // falha (servidor recusa o 1.º n): tenta o seguinte
      await p.evaluate(() => { window.FBFAIL = 1; }); await p.click('#fbgo'); await p.waitForTimeout(500);
      const r = await p.evaluate(() => ({ fb: window.FB, ov: !!document.querySelector('.fbm'), toast: (document.getElementById('toasts') || {}).innerText || '' }));
      ok(r.fb.length === 1 && r.fb[0][1] === 1 && r.fb[0][0].k === 'bug' && r.fb[0][0].v && /^v\d+/.test(r.fb[0][0].v) && r.fb[0][0].w, w + ': enviado com n=1 (o 0 falhou), com versão e ecrã');
      ok(!r.ov && /Obrigado/.test(r.toast), w + ': confirmação ao jogador');
      await p.screenshot({ path: out + '/confirmacao-' + w + '.png' });
      // sugestão sem anexos
      await p.click('[data-act=fbopen][data-k=sugestao]'); await p.fill('#fbtxt', 'Queria poder ver os golos de todos os jogos.'); await p.uncheck('#fbauto'); await p.click('#fbgo'); await p.waitForTimeout(400);
      const r2 = await p.evaluate(() => window.FB[1]); ok(r2 && r2[0].k === 'sugestao' && !r2[0].v && !r2[0].e && !r2[0].w && r2[1] === 2, w + ': sugestão sem anexos, n=2');
      // 4.º no mesmo dia: bloqueado no cliente
      await p.click('[data-act=fbopen][data-k=bug]'); await p.fill('#fbtxt', 'Mais um problema qualquer aqui.'); await p.click('#fbgo'); await p.waitForTimeout(300);
      ok(await p.evaluate(() => window.FB.length === 2 && /3 relatos/.test(document.getElementById('fberr').innerText)), w + ': limite diário de 3 avisa e não envia');
      await p.screenshot({ path: out + '/limite-' + w + '.png' });
      ok(errs.length === 0, w + ': sem erros na consola ' + errs.join(' | ')); await ctx.close();
    }
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
