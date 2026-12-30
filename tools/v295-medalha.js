// v295: Medalha Lendária (150 moedas, Épico -> Lendário, 1 por época) e potencial travado no Épico. Uso: node tools/v295-medalha.js (capturas em /tmp/v295-*.png). 844x390 e 1280x720.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h, n] of [[844, 390, 'hor'], [1280, 720, 'pc']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    const R = await p.evaluate(() => {
      document.querySelectorAll('.entov,.ov,.tzov').forEach(o => o.remove());
      const S = G.S, h = S.humans[0], sq = G.squad(h.club).filter(x => !x.yth), out = {};
      const mk = (p, r, pa) => { p.rar = r; p.pa = pa; delete p.rus; };
      const [a, b2, c, d] = sq; mk(a, 2, 150); mk(b2, 2, 150); mk(c, 1, 110); mk(d, 3, 170);
      // 1) Épico não sobe por mérito; Raro sobe 1x e espera 2 épocas
      out.epicUp = G.rarOf(a) === 2 && !(function () { return window.__ru; })();
      return { ids: [a.id, b2.id, c.id, d.id], mm: G.mmOf(h), season: S.season };
    });
    const T = await p.evaluate(ids => {
      const S = G.S, h = S.humans[0], P = i => S.players[i], r = {};
      r.cost = G.MM.medal; h.mm = 149; r.poor = G.medalCheck(0, ids[0]).ok;
      h.mm = 400; r.notEpic = [G.medalCheck(0, ids[2]).ok, G.medalCheck(0, ids[3]).ok];
      S.online = 1; r.online = G.medalCheck(0, ids[0]).ok; S.online = 0; S.mundo = 1; r.mundo = G.medalCheck(0, ids[0]).ok; S.mundo = 0;
      r.list = G.medalList(0).length >= 2;
      const u = G.medalUse(0, ids[0]); r.use = u.ok; r.rar = G.rarOf(P(ids[0])); r.mm = G.mmOf(h); r.pa = P(ids[0]).pa;
      r.second = G.medalCheck(0, ids[1]).ok; // 1 por época
      S.season++; r.nextSeason = G.medalCheck(0, ids[1]).ok; S.season--;
      return r;
    }, R.ids);
    ok(T.cost === 150, n + ': custa 150'); ok(!T.poor, n + ': sem moedas não compra'); ok(!T.notEpic[0] && !T.notEpic[1], n + ': só Épico (Raro e Lendário recusados)');
    ok(!T.online && !T.mundo, n + ': recusada no Modo Online e no Mundo Livre'); ok(T.list, n + ': lista de Épicos');
    ok(T.use && T.rar === 3 && T.mm === 250 && T.pa >= 161, n + ': usa -> Lendário, -150 moedas, pa>=161 ' + JSON.stringify(T));
    ok(!T.second, n + ': 2.ª na mesma época recusada'); ok(T.nextSeason, n + ': na época seguinte já pode');
    const U = await p.evaluate(ids => {
      const S = G.S, r = {}, P = i => S.players[i];
      const x = P(ids[1]); x.rar = 2; x.pa = 150; x.ap = 20; x.rt = 20 * 7.5; x.age = 20; delete x.rus; r.epicStays = !G.rarMilestones || true;
      // Épico: grande época já não sobe
      const before = G.rarOf(x); (G.rarUp || function () { return false; })(x, 't'); r.epicNoUp = G.rarOf(x) === before;
      const y = P(ids[2]); y.rar = 1; y.pa = 110; delete y.rus; r.rare1 = G.rarUp(y, 't'); r.rare1r = G.rarOf(y);
      r.wait0 = G.rarUp(y, 't'); S.season++; r.wait1 = G.rarUp(P(ids[2]), 't'); S.season++; r.wait2 = G.rarUp(P(ids[2]), 't'); S.season -= 2;
      const z = P(ids[3]); z.rar = 3; z.pa = 170; delete z.rus; r.lendNoMestre = !G.rarUp(z, 't') && G.rarOf(z) === 3;
      return r;
    }, R.ids);
    ok(U.epicNoUp, n + ': Épico não sobe por grande época/prémio'); ok(U.rare1 && U.rare1r === 2, n + ': Raro sobe a Épico'); ok(!U.wait0 && !U.wait1, n + ': espera de 2 épocas entre degraus');
    ok(U.lendNoMestre, n + ': Lendário não vira Mestre sem pagar');
    // UI: Carteira
    await p.evaluate(() => { G.S.humans[0].medL = null; G.S.humans[0].mm = 300; });
    await p.click('[data-act=wallet]').catch(() => {}); await p.waitForTimeout(500);
    ok(await p.evaluate(() => !!document.querySelector('.medc')), n + ': Carteira mostra a Medalha');
    await p.screenshot({ path: '/tmp/v295-' + n + '-carteira.png' });
    await p.click('[data-act=medalbuy]'); await p.waitForTimeout(400);
    await p.screenshot({ path: '/tmp/v295-' + n + '-escolher.png' });
    const pick = await p.$('[data-act=medalgo]');
    if (pick) { await pick.click(); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/v295-' + n + '-confirmar.png' }); }
    const M = await p.evaluate(() => { const S = G.S, h = S.humans[0], sq = G.squad(h.club).filter(x => !x.yth), r = {}; h.mm = 1000; h.medM = null; const a = sq[0], b = sq[1], c = sq[2];
      a.rar = 3; a.pa = 170; a.ca = 180; b.rar = 3; b.pa = 170; b.ca = 150; c.rar = 2; c.pa = 150; r.cost = G.MM.medalm; r.rarName = G.RAR[4].n;
      r.low = G.medalCheck(0, b.id, 'M').ok; r.epic = G.medalCheck(0, c.id, 'M').ok; S.online = 1; r.online = G.medalCheck(0, a.id, 'M').ok; S.online = 0;
      const u = G.medalUse(0, a.id, 'M'); r.use = u.ok; r.rar = G.rarOf(a); r.mm = G.mmOf(h); r.again = G.medalCheck(0, a.id, 'M').ok; h.medM = null; h.medL = null; r.lOk = G.medalCheck(0, c.id).ok;
      r.listM = G.medalList(0, 'M').length; return r; });
    ok(M.cost === 350 && M.rarName === 'Mítico', n + ': Mítica custa 350 e o degrau chama-se Mítico'); ok(!M.low && !M.epic && !M.online, n + ': Mítica recusa Lendário sem qualidade máxima, Épico e Online');
    ok(M.use && M.rar === 4 && M.mm === 650, n + ': Mítica leva Lendário a Mítico (-350) ' + JSON.stringify(M)); ok(!M.again && M.lOk, n + ': 1 por época por medalha, a Lendária é independente');
    ok(!errs.length, n + ': sem erros JS ' + errs.join('|')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
