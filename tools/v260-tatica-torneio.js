// v260: a Tática do torneio online usa o mesmo ecrã da Tática do solo. Uso: node tools/v260-tatica-torneio.js  (capturas em /tmp/v260-*.png)
const { chromium } = require('playwright'), C = require('../functions/torneio-online-core.js'), G = require('../functions/motor/engine.js');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [667, 375], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => {
      try { localStorage.setItem('mfm_story', '1'); } catch (e) {}
      const T = { calls: [], convoc: [] }; window.__T = T;
      window.__install = () => { window.MISTER_AUTH = { signedIn: () => true, user: () => ({ uid: 'u1', name: 'Teste', anon: false }), onChange: () => {}, mundo: {
        tojEstado: () => Promise.resolve({ ok: true, agora: Date.now(), tipos: { taca: { n: 32, espera: 7200000, rondas: 5, estado: 'espera', esc: 'E2', reais: 3, arrancaEm: Date.now() + 3600000, convoc: T.convoc }, camp: { n: 8, espera: 1, rondas: 14, estado: 'livre', reais: 0, arrancaEm: Date.now() } }, premios: [] }),
        tojEquipa: (tipo, r) => { T.calls.push(['equipa', tipo, r]); return Promise.resolve({ ok: true }); }, tojInscrever: () => Promise.resolve({ ok: true }), tojSair: () => Promise.resolve({ ok: true }) } }; };
    });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    const clear = () => p.evaluate(() => { document.querySelectorAll('.entov,.hqov').forEach(o => o.remove()); document.querySelectorAll('#toasts').forEach(o => o.innerHTML = ''); });
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; h.xp = 1e6; }); await clear();
    await p.evaluate(() => { const c = G.S.clubs[G.S.humans[0].club]; window.__T.convoc = G.squad(c.id).slice().sort((a, b) => b.ca - a.ca).slice(0, 20).map(q => q.id); });
    const snap = () => p.evaluate(() => JSON.stringify([G.S.players, G.S.clubs.map(c => [c.id, c.tac, c.bal]), G.S.week, G.S.season]));
    const antes = await snap(); await p.evaluate(() => window.__install());
    await clear(); await p.click('.rail2 [data-act=tab][data-t=online]'); await p.waitForTimeout(700); await clear();
    ok(await p.$('[data-act=onltat][data-k=taca]') != null, `${w}x${h}: botão Tática do torneio`);
    await p.click('[data-act=onltat][data-k=taca]'); await p.waitForTimeout(700); await clear();
    ok(await p.$('.nx-tac .pitch') != null && await p.$('.nx-tac .bench') != null && await p.$('.nx-forms') != null, 'mesmo ecrã da Tática do solo (campo, banco, sistemas)');
    ok(await p.$('[data-act=torsave]') != null && await p.$('#autochk') == null, 'guardar/cancelar; sem opções do solo');
    const ids = await p.evaluate(() => window.__T.convoc);
    ok(await p.$$eval('.nx-tac .pitch .pcard', l => l.length) === 11, '11 no campo');
    await p.screenshot({ path: `/tmp/v260-tatica-${w}.png` });
    // mudar de formação (só convocados) e de mentalidade, trocar um jogador pelo candidato
    const forms = await p.$$eval('.nx-forms .nx-form', l => l.map(e => e.dataset.f)); const nf = forms.find(f => f !== '4-4-2') || forms[0];
    await p.click(`.nx-form[data-f="${nf}"]`); await p.waitForTimeout(300);
    await p.click('.nx-seg [data-m=att]'); await p.waitForTimeout(300);
    await p.click('.nx-tac .pitch .pcard >> nth=3'); await p.waitForTimeout(300);
    await p.click('#cand [data-act=tlist]'); await p.waitForTimeout(300);
    const cs = await p.$$eval('.cand[data-act=tpick]', l => l.map(e => +e.dataset.p)); ok(cs.length > 0 && cs.every(i => ids.indexOf(i) >= 0), 'candidatos só com convocados (' + cs.length + ')');
    await p.click('.cand[data-act=tpick]'); await p.waitForTimeout(400); await clear();
    await p.click('[data-act=torsave]'); await p.waitForTimeout(700);
    const call = (await p.evaluate(() => window.__T.calls))[0];
    ok(!!call, 'tojEquipa chamado ao guardar');
    const r = call && call[2];
    ok(r && r.form === nf && r.ment === 'att', 'formação e mentalidade escolhidas seguem para o servidor');
    ok(r && r.xi.concat(r.subs).every(i => ids.indexOf(i) >= 0), 'onze e suplentes só com convocados');
    const v = r && C.validar(r, { formacoes: G.FORMATIONS, talentos: G.TAL }); ok(v && v.ok, 'o retrato passa o validador do servidor ' + (v && (v.erro || '')));
    ok(await p.$('[data-act=onltat][data-k=taca]') != null, 'voltou ao ecrã dos torneios');
    const depois = await snap(); ok(antes === depois, 'a tática e o estado do SOLO ficaram iguais');
    // reabrir: guarda o que escolheste
    await p.click('[data-act=onltat][data-k=taca]'); await p.waitForTimeout(600); await clear();
    ok((await p.$eval('.nx-form.on', e => e.dataset.f)) === nf, 'reabrir mostra a tática guardada');
    // cancelar e sair do separador não mexem no solo
    await p.click('[data-act=torcancel]'); await p.waitForTimeout(400);
    ok(await p.$('.nx-tac') == null, 'cancelar volta aos torneios');
    await p.click('.rail2 [data-act=tab][data-t=tactics]'); await p.waitForTimeout(500);
    ok(await p.$('[data-act=torsave]') == null && await p.$('#autochk') != null, 'a Tática normal continua a ser a do solo');
    ok(await snap() === antes, 'solo igual no fim');
    ok(errs.length === 0, 'sem erros ' + errs.join('|')); await ctx.close();
  }
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'tudo OK'); process.exit(bad ? 1 : 0);
})();
