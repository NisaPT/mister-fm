// v277: menus mais limpos. O texto explicativo saiu dos menus e está no «?» (bloco «Como funciona»).
// Uso: node tools/v277-menus.js  (capturas em /tmp/v277-*.png). Só horizontal (844x390) e PC (1280x720).
const { chromium } = require('playwright');
const SAI = { // texto que já NÃO pode aparecer na página do menu
  online: ['Compete com outros treinadores', 'Prémios e justiça', 'Mais competições com o nível', 'Grátis, sem Ouro. Máximo', 'Eliminatória de 32 equipas', 'O servidor confere cada equipa'],
  coach: ['Cada caixa mostra 7 cartas', '7 dias = 1 caixa', 'uma só vez', 'Cada subida de nível dá cartas', 'Hat-trick ou 3 assistências'],
  stats: ['Inclui jogos de todas as competições', '👕 jogos', 'recebe um prémio que só depende da posição'],
  awards: ['Entregues na gala'],
  fixtures: ['Toca num mês para o abrir', 'Pontos: jogos'],
  tables: ['subida/campeão'],
  squad: ['Qual. = qualidade atual', 'Por descobrir'],
  youth: ['Sobem à equipa principal aos 18', 'Como evoluir um jovem', 'Os juniores jogam todas as semanas'],
  club: ['Instalações acima da média', 'Nível 10 abre os Juvenis'],
  dress: ['Um bom capitão ajuda', 'Quem for ignorado'],
  acc: ['Empresta jovens na ficha'],
  transfers: ['Propostas enviadas e recebidas', 'Abre a ficha de um jogador'],
  trophies: ['Só se ganham em torneios online'],
  menu: ['Sons de estádio']
};
const COMO = ['online', 'coach', 'stats', 'awards', 'fixtures', 'tables', 'squad', 'youth', 'club', 'dress', 'acc', 'transfers', 'trophies', 'menu'];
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
    const clear = () => p.evaluate(() => { document.querySelectorAll('.entov,.hqov,.ov').forEach(o => o.remove()); });
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; h.xp = 1e6; }); await clear();
    const tabs = await p.$$eval('.rail2 [data-act=tab]', l => l.map(e => e.dataset.t));
    ok(tabs.length > 10, `${w}x${h}: ${tabs.length} menus no carril`);
    for (const t of tabs) {
      await p.click(`.rail2 [data-act=tab][data-t=${t}]`).catch(() => {}); await p.waitForTimeout(400); await clear();
      const body = await p.textContent('#page').catch(() => '');
      (SAI[t] || []).forEach(x => ok(!body.includes(x), `${w}: «${t}» já não tem «${x}»`));
      await p.click('.hq').catch(() => {}); await p.waitForTimeout(150);
      const hq = await p.$('.hqbox');
      if (hq) {
        const tx = await hq.textContent();
        if (COMO.includes(t)) ok(tx.includes('Como funciona'), `${w}: «?» de «${t}» tem «Como funciona»`);
        const sc = await hq.evaluate(e => ({ sh: e.scrollHeight, ch: e.clientHeight, ov: getComputedStyle(e).overflowY }));
        ok(sc.sh <= sc.ch + 2 || sc.ov === 'auto' || sc.ov === 'scroll', `${w}: «?» de «${t}» rola quando é comprido (${sc.sh}/${sc.ch})`);
        if (['online', 'coach', 'youth'].includes(t)) await p.screenshot({ path: `/tmp/v277-ajuda-${t}-${w}.png` });
      } else ok(false, `${w}: «${t}» sem janela «?»`);
      await clear();
      if (['online', 'coach', 'stats', 'youth'].includes(t)) await p.screenshot({ path: `/tmp/v277-menu-${t}-${w}.png` });
    }
    ok(errs.length === 0, 'sem erros ' + errs.join('|')); await ctx.close();
  }
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'tudo OK'); process.exit(bad ? 1 : 0);
})();
