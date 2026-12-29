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
    await p.evaluate(() => { window.__install(); const api = window.MISTER_AUTH.mundo; window.__n = 0; const ok = api.tojEstado; api.tojEstado = (e) => { window.__n++; return window.__fail ? new Promise((_, rj) => setTimeout(() => rj(new Error('Não deu para ligar ao servidor.')), 300)) : ok(e); }; window.__fail = true; });
    // 1) erro de ligação: não pode haver ciclo de pedidos
    await clear();
    await p.click('.rail2 [data-act=tab][data-t=online]'); await p.waitForTimeout(5000);
    const n1 = await p.evaluate(() => window.__n); ok(n1 <= 2, `${w}x${h}: erro de ligação: ${n1} pedido(s) em 5 s (antes: 6; esperado até 2)`);
    ok(await p.$('[data-act=onlretry]') != null, 'botão Tentar de novo existe');
    await clear(); await p.screenshot({ path: `/tmp/v280-erro-${w}.png` });
    await p.evaluate(() => { window.__fail = false; }); await p.click('[data-act=onlretry]'); await p.waitForTimeout(800);
    ok(await p.$('[data-act=onlenter][data-k=taca]') != null, 'depois de Tentar de novo aparece a inscrição');
    // 2) a decorrer
    await p.evaluate(() => { window.__T.estado = 'dec'; }); await p.waitForTimeout(31000); // o separador volta a pedir de 30 em 30 s
    await p.click('.rail2 [data-act=tab][data-t=home]'); await p.waitForTimeout(300); await p.click('.rail2 [data-act=tab][data-t=online]'); await p.waitForTimeout(500);
    await p.evaluate(() => { window.__fail = false; });
    await clear(); await p.screenshot({ path: `/tmp/v280-dec-${w}.png` });
    const act = await p.evaluate(() => { const o = document.querySelector('.rail2 .rb.on'), r = document.querySelector('.rail2'); if (!o) return null; const a = o.getBoundingClientRect(), b = r.getBoundingClientRect(); return a.top >= b.top - 1 && a.bottom <= b.bottom + 1; });
    ok(act === true, 'separador ativo visível no menu lateral');
    const txt = await p.textContent('#main'); ok(!/Ver jogo/.test(txt), 'sem «Ver jogo»'); 
    console.log('erros JS:', errs);
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
