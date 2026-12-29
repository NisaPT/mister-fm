// v276: sorteio visível e aviso (número vermelho) no ícone dos Torneios online. Uso: node tools/v276-sorteio.js  (capturas em /tmp/v276-*.png). Só horizontal e PC.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [667, 375], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => {
      try { localStorage.setItem('mfm_story', '1'); } catch (e) {}
      const T = { st: 'espera', n: 0, serv: true }; window.__T = T;
      const nm = i => 'Equipa ' + i, par = i => ({ c: i === 0 ? 'Eu FC' : nm(2 * i), f: nm(2 * i + 1), meu: i === 0 });
      const R1 = Array.from({ length: 16 }, (_, i) => par(i)), CAMP = Array.from({ length: 14 }, (_, r) => [{ c: r % 2 ? 'Eq B' : 'Eu FC', f: r % 2 ? 'Eu FC' : 'Eq B', meu: true }, { c: 'Eq C', f: 'Eq D', meu: false }]);
      const taca = () => {
        if (T.st === 'espera') return { n: 32, espera: 7200000, rondas: 5, estado: 'espera', esc: 'E2', reais: 3, arrancaEm: Date.now() + 3600000, convoc: null };
        const jog = Array.from({ length: T.n }, (_, i) => ({ jogos: R1.map((x, k) => ({ c: x.c, f: x.f, g: [2, 1], pen: null, ev: null, meu: x.meu })) }));
        const o = { n: 32, espera: 7200000, rondas: 5, estado: 'a-decorrer', esc: 'E2', reais: 3, ia: 29, primeiraEm: Date.now() + 86400000, ronda: T.n, fim: false, eliminado: false, proxima: { n: T.n + 1, em: Date.now() + 86400000, fechaEm: Date.now() + 80000000, adversario: 'Equipa 1', casa: true }, jogadas: jog, marcadores: [], equipa: null, convoc: null };
        if (T.serv) o.sorteio = [R1]; return o;
      };
      const camp = () => ({ n: 8, espera: 1, rondas: 14, estado: 'livre', reais: 0, arrancaEm: Date.now() });
      window.__install = () => { window.MISTER_AUTH = { signedIn: () => true, user: () => ({ uid: 'u1', name: 'Teste', anon: false }), onChange: () => {}, mundo: {
        tojEstado: () => Promise.resolve({ ok: true, agora: Date.now(), tipos: { taca: taca(), camp: camp() }, premios: [] }),
        tojEquipa: () => Promise.resolve({ ok: true }), tojInscrever: () => Promise.resolve({ ok: true }), tojSair: () => Promise.resolve({ ok: true }) } }; };
    });
    await p.clock.install();
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    const clear = () => p.evaluate(() => { document.querySelectorAll('.entov,.hqov').forEach(o => o.remove()); document.querySelectorAll('#toasts').forEach(o => o.innerHTML = ''); });
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; h.xp = 1e6; }); await clear();
    await p.evaluate(() => window.__install());
    const badge = () => p.$eval('.rail2 [data-t=online]', e => { const b = e.querySelector('.badge'); return b ? b.textContent : ''; }).catch(() => 'x');
    // 1) inscrito, à espera: sem aviso; abrir o separador guarda a base
    await p.click('.rail2 [data-act=tab][data-t=tactics]'); await p.waitForTimeout(800);
    ok(await badge() === '', `${w}x${h}: sem aviso enquanto está à espera`);
    await p.click('.rail2 [data-act=tab][data-t=online]'); await p.waitForTimeout(800);
    ok((await p.textContent('body')).includes('Inscrito') && (await p.textContent('body')).includes('arranca às'), 'à espera: mostra «Inscrito · arranca às»');
    await p.click('.rail2 [data-act=tab][data-t=home]'); await p.waitForTimeout(500);
    // 2) o servidor faz o sorteio; passam 5 minutos (leitura em segundo plano)
    await p.evaluate(() => { window.__T.st = 'dec'; }); await p.clock.fastForward(310000); await p.waitForTimeout(600);
    ok(await badge() === '1', 'sorteio feito: número 1 no ícone dos Torneios online');
    ok(await p.$('.h-onl') != null && (await p.textContent('.h-onl')).includes('Sorteio feito'), 'Painel: cartão «Torneios online · Sorteio feito»');
    await p.screenshot({ path: `/tmp/v276-aviso-${w}.png` });
    await p.clock.fastForward(310000); await p.waitForTimeout(400); ok(await badge() === '1', 'continua 1 (não soma de novo)');
    // 3) abrir: mostra o sorteio e o aviso desaparece
    await p.click('.rail2 [data-act=tab][data-t=online]'); await p.waitForTimeout(900);
    const body = await p.textContent('body');
    ok(body.includes('Sorteio da 1.ª ronda') && body.includes('Equipa 31') && body.includes('Eu FC'), 'painel do sorteio com os 16 jogos');
    ok(await p.$$eval('.onl-det .onl-j', l => l.length) === 16 && await p.$$eval('.onl-det .onl-j.me', l => l.length) === 1, '16 jogos, o meu destacado');
    ok(body.includes('Sorteio feito'), 'marca 🆕 «Sorteio feito»');
    ok(await badge() === '', 'o número desaparece ao abrir');
    await p.screenshot({ path: `/tmp/v276-sorteio-${w}.png` });
    await p.click('.rail2 [data-act=tab][data-t=home]'); await p.waitForTimeout(500); ok(await badge() === '', 'e não volta sem novidades');
    // 4) resultado novo
    await p.evaluate(() => { window.__T.n = 1; }); await p.clock.fastForward(310000); await p.waitForTimeout(600);
    ok(await badge() === '1', 'jogo novo: número 1');
    await p.click('.rail2 [data-act=tab][data-t=online]'); await p.waitForTimeout(900);
    ok((await p.textContent('body')).includes('Resultado novo') && await badge() === '', 'abrir mostra «Resultado novo» e limpa o número');
    // 5) servidor antigo (sem sorteio): usa a 1.ª ronda já jogada, sem erro
    await p.evaluate(() => { window.__T.serv = false; }); await p.click('[data-act=onlsec][data-k=taca][data-v=sor]'); await p.waitForTimeout(500);
    ok(await p.$$eval('.onl-det .onl-j', l => l.length) === 16, 'sem campo sorteio no servidor: mostra a 1.ª ronda jogada');
    ok(errs.length === 0, 'sem erros ' + errs.join('|')); await ctx.close();
  }
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'tudo OK'); process.exit(bad ? 1 : 0);
})();
