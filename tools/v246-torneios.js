// v246: Torneios online com a equipa do solo (node tools/v246-torneios.js). Ecrã com servidor simulado + o retrato real validado pelo validador do servidor.
// Garante que o solo NÃO muda: o estado do jogo é igual antes e depois de abrir o separador, inscrever e atualizar a equipa.
const { chromium } = require('playwright'), C = require('../functions/torneio-online-core.js'), G = require('../functions/motor/engine.js');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => {
      try { localStorage.setItem('mfm_story', '1'); } catch (e) {}
      const T = { estado: 'livre', calls: [] }, ag = () => Date.now();
      window.__T = T;
      window.__install = () => { window.MISTER_AUTH = { signedIn: () => true, user: () => ({ uid: 'u1', name: 'Teste', anon: false }), onChange: () => {}, mundo: {
        tojEstado: (esc) => { T.calls.push(['estado', esc]); const mk = (tipo, n, rondas) => T.estado === 'livre' ? { n, espera: 7200000, rondas, estado: 'livre', reais: 2, arrancaEm: ag() + 3600000 }
          : T.estado === 'espera' ? { n, espera: 7200000, rondas, estado: 'espera', esc: 'E2', reais: 3, arrancaEm: ag() + 3600000 }
          : { n, espera: 7200000, rondas, estado: 'a-decorrer', esc: 'E2', reais: 3, ia: n - 3, ronda: 1, fim: false, eliminado: false, primeiraEm: ag(),
              proxima: { n: 2, em: ag() + 86400000, fechaEm: ag() + 84600000, adversario: 'Os Leões de Lisboa', casa: true },
              jogadas: [{ jogos: [{ c: 'Meu clube', f: 'Rival FC', g: [2, 1], pen: null, meu: true }, { c: 'A', f: 'B', g: [0, 0], pen: 'c', meu: false }] }],
              tabela: tipo === 'camp' ? Array.from({ length: 8 }, (_, i) => ({ e: 'x' + i, nome: i === 2 ? 'Meu clube' : 'Equipa ' + i, j: 1, v: 1, em: 0, d: 0, gm: 2, gs: 1, pts: 3, eu: i === 2 })) : undefined, equipa: { media: 90 } };
          return Promise.resolve({ ok: true, agora: ag(), tipos: { taca: mk('taca', 32, 5), camp: mk('camp', 8, 14) }, premios: [{ tipo: 'taca', titulo: true, esc: 'E2', clube: 'Meu clube', em: ag() }] }); },
        tojInscrever: (tipo, r) => { T.calls.push(['inscrever', tipo, r]); T.estado = 'espera'; return Promise.resolve({ ok: true }); },
        tojEquipa: (tipo, r) => { T.calls.push(['equipa', tipo, r]); T.estado = 'dec'; return Promise.resolve({ ok: true }); },
        tojSair: (tipo) => { T.calls.push(['sair', tipo]); T.estado = 'livre'; return Promise.resolve({ ok: true }); } } }; };
    });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    const clear = () => p.evaluate(() => { document.querySelectorAll('.entov,.ov,.hqov').forEach(o => o.remove()); document.querySelectorAll('#toasts').forEach(o => o.innerHTML = ''); });
    const snap = () => p.evaluate(() => JSON.stringify([G.S.players, G.S.clubs.map(c => [c.id, c.tac, c.bal]), G.S.week, G.S.season, G.S.humans]));
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; h.xp = 1e6; }); await clear(); await p.click('.rail2 [data-act=tab][data-t=news]'); await clear();
    const antes = await snap(); await p.evaluate(() => window.__install());
    await clear(); await p.click('.rail2 [data-act=tab][data-t=online]'); await p.waitForTimeout(600); await clear();
    if (process.env.DBG) console.log(errs, (await p.textContent('#app')).slice(-1500), await p.$$eval('[data-act^=onl]', l => l.length));
    ok(await p.$('[data-act=onlenter][data-k=taca]') != null && await p.$('[data-act=onlenter][data-k=camp]') != null, `${w}x${h}: botões de inscrição (solo, sem Modo Online)`);
    ok((await p.textContent('#main, main, .main, #app')).includes('21:00'), 'texto menciona 21:00');
    await p.screenshot({ path: `/tmp/v246-livre-${w}.png` });
    await p.click('[data-act=onlenter][data-k=taca]'); await p.waitForTimeout(800); await clear();
    const T = await p.evaluate(() => window.__T.calls), ins = T.filter(c => c[0] === 'inscrever')[0];
    ok(!!ins, 'inscrever chamado');
    const v = C.validar(ins[2], { formacoes: G.FORMATIONS, talentos: G.TAL });
    ok(v.ok, 'o retrato real passa o validador do servidor ' + (v.erro || ('média ' + v.media + ' ' + v.escalao)));
    ok(T.filter(c => c[0] === 'estado').every(c => /^E[1-4]$/.test(c[1])), 'estado pede o escalão certo');
    ok(await p.$('[data-act=onlleave][data-k=taca]') != null && await p.$('[data-act=onlteam][data-k=taca]') != null, 'espera: sair e atualizar equipa');
    await p.screenshot({ path: `/tmp/v246-espera-${w}.png` });
    await p.click('[data-act=onlteam][data-k=taca]'); await p.waitForTimeout(500); await clear();
    ok((await p.evaluate(() => window.__T.calls)).some(c => c[0] === 'equipa'), 'atualizar equipa chamado');
    await p.waitForTimeout(800); await clear();
    const txt = await p.textContent('#app');
    ok(/Próximo jogo/.test(txt) && /Os Leões de Lisboa/.test(txt) && /ronda/.test(txt), 'a decorrer: próximo jogo e adversário');
    ok(/Meu clube/.test(txt) && /2–1/.test(txt), 'resultados e tabela');
    ok(/Campeão/.test(txt), 'os teus resultados online');
    await p.screenshot({ path: `/tmp/v246-decorrer-${w}.png` });
    const sobra = await p.evaluate(() => { const bad = []; document.querySelectorAll('.panel').forEach(e => { if (e.scrollWidth > e.clientWidth + 2) bad.push(e.className); }); return bad.length; });
    ok(sobra === 0, 'sem painéis a transbordar na horizontal');
    const depois = await snap();
    ok(antes === depois, 'o SOLO ficou exatamente igual (jogadores, táticas, saldos, semana)');
    ok(errs.length === 0, 'sem erros ' + errs.join('|')); await ctx.close();
  }
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'tudo OK'); process.exit(bad ? 1 : 0);
})();
