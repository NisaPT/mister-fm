// v360: bónus e moldura na ficha do jogador. Uso: node tools/v360-ficha-bonus.js [pasta]  (844x390 e 1280x720)
const OP = async (p, id, tab) => { await p.evaluate(([i, t]) => { document.querySelectorAll('.ov').forEach(e => e.remove()); const o = document.getElementById('__op'); if (o) o.remove(); document.body.insertAdjacentHTML('beforeend', '<button id="__op" data-act="player" data-p="' + i + '"></button>'); document.getElementById('__op').click(); }, [id, tab]); await p.waitForSelector('.pc3'); if (tab && tab !== 'sum' && await p.locator('.ptabs3 [data-tab=' + tab + ']').isVisible()) { await p.click('.ptabs3 [data-tab=' + tab + ']'); } else if (tab === 'trn') { await p.click('.ptrb'); } await p.waitForTimeout(500); };
const { chromium } = require('playwright'), fs = require('fs'); const out = process.argv[2] || '/tmp/v360'; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [nome, vp] of [['hor', { width: 844, height: 390 }], ['pc', { width: 1280, height: 720 }]]) {
    const ctx = await b.newContext({ viewport: vp, locale: 'pt-PT', deviceScaleFactor: 1 }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    const pid = await p.evaluate(() => { const h = G.S.humans[0], c = G.S.clubs[h.club]; h.lvAll = true; h.tzOld = true; document.querySelectorAll('.entov,.ov,.tzov').forEach(e => e.remove()); G.evInfo(h); const E = h.ev; G.validateLineup(c);
      const lu = G.lineupOf(c).filter(x => x.p), d = lu.filter(x => x.slot === 'DC')[0] || lu[1], fr = G.CX.filter(x => x.t === 'fr' && x.id.charAt(0) === G.CX.filter(y => y.t === 'fr')[0].id.charAt(0) && x.r >= 3)[0], sy = G.CX.filter(x => x.t === 'sy' && x.r === 3)[0];
      E.cx = {}; E.cx[fr.id] = 1; E.cx[sy.id] = 1; E.fr = {}; E.fr[d.p.id] = fr.id; E.eq = { sy: sy.id }; E.cos = E.cos || {}; window.__fr = fr.n; return d.p.id; });
    for (const tab of ['sum', 'att', 'trn']) {
      await OP(p, pid, tab);
      await p.screenshot({ path: out + '/' + nome + '-' + tab + '.png' });
    }
    const t = await p.evaluate(() => ({ chip: document.querySelectorAll('.pc3 .st.bnc').length, bx: document.querySelectorAll('.pc3 .abar u.bx').length, sum: !!document.querySelector('.pc3 .bns') }));
    await OP(p, pid, 'sum');
    const t2 = await p.evaluate(() => ({ chip: document.querySelectorAll('.pc3 .st.bnc').length, sum: !!document.querySelector('.pc3 .bns'), txt: (document.querySelector('.pc3 .bns') || {}).innerText }));
    ok(t2.chip >= 1 && t2.sum, nome + ': etiqueta e resumo na ficha'); console.log(t2.txt);
    await OP(p, pid, 'att');
    ok(await p.evaluate(() => document.querySelectorAll('.pc3 .abar u.bx').length > 5), nome + ': barras com parte do bónus');
    const oid = await p.evaluate(() => Object.values(G.S.players).filter(x => x.club >= 0 && x.club !== G.S.humans[0].club)[0].id); await OP(p, oid, 'att'); const out2 = await p.evaluate(() => document.querySelectorAll('.pc3 .bx,.pc3 .bns,.pc3 .bnc').length);
    ok(out2 === 0, nome + ': jogador de outro clube sem bónus'); ok(!errs.length, nome + ': sem erros ' + errs.join(';'));
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
