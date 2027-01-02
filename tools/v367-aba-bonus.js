// v367: bónus e moldura na ficha do jogador. Uso: node tools/v367-ficha-bonus.js [pasta]  (844x390 e 1280x720)
const OP = async (p, id, tab) => { await p.evaluate(([i, t]) => { document.querySelectorAll('.ov').forEach(e => e.remove()); const o = document.getElementById('__op'); if (o) o.remove(); document.body.insertAdjacentHTML('beforeend', '<button id="__op" data-act="player" data-p="' + i + '"></button>'); document.getElementById('__op').click(); }, [id, tab]); await p.waitForSelector('.pc3'); if (tab && tab !== 'sum' && await p.locator('.ptabs3 [data-tab=' + tab + ']').isVisible()) { await p.click('.ptabs3 [data-tab=' + tab + ']'); } else if (tab === 'trn') { await p.click('.ptrb:not(.ptbb)'); } else if (tab === 'bon') { await p.click('.ptbb'); } await p.waitForTimeout(500); };
const { chromium } = require('playwright'), fs = require('fs'); const out = process.argv[2] || '/tmp/v367'; fs.mkdirSync(out, { recursive: true });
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
    await p.evaluate((i) => { const q = G.S.players[i]; q.tal = { fin: 2, fer: 2, gel: 1 }; q.txp = { fin: 40 }; const h = G.S.humans[0]; h.ev.ex = h.ev.ex || {}; Object.keys(h.ev.cx).forEach(id => h.ev.ex[id] = G.today ? G.today() + 100 : 1e9); }, pid);
    await p.evaluate((i) => { const h = G.S.humans[0], c = G.S.clubs[h.club], E = h.ev; const sy = G.CX.filter(x => x.t === 'sy' && x.id !== Object.keys(E.eq || {}).length && Math.floor((parseInt(x.id.slice(1), 10) - 1) / 10) === 3)[0]; E.cx[sy.id] = 1; E.eq = { sy: sy.id }; E.ex[sy.id] = G.today() + 20; const frs = G.CX.filter(x => x.t === 'fr'), lu = G.lineupOf(c).filter(x => x.p && x.p.id !== i).slice(0, 5); E.fr = {}; lu.forEach((x, k) => { E.cx[frs[frs.length - 1 - k].id] = 1; E.fr[x.p.id] = frs[frs.length - 1 - k].id; }); const lo = frs.filter(x => x.r === 0)[0]; E.cx[lo.id] = 1; E.fr[i] = lo.id; }, pid);
    for (const tab of ['sum', 'bon']) { await OP(p, pid, tab); await p.screenshot({ path: out + '/' + nome + '-' + tab + '.png' }); }
    const t = await p.evaluate(() => ({ cards: document.querySelectorAll('.pc3 .s6 .bcd').length, vis: getComputedStyle(document.querySelector('.pc3 .s6')).display, sumBox: !!document.querySelector('.pc3 .bns'), txt: document.querySelector('.pc3 .s6').innerText }));
    console.log(t.txt);
    ok(t.cards >= 5 && t.vis === 'block', nome + ': aba Bónus com cartões (' + t.cards + ')'); ok(!t.sumBox, nome + ': caixa já não está no Perfil');
    ok(/Restam 20 dias/.test(t.txt) && /Não afeta/.test(t.txt) && /Não conta/.test(t.txt), nome + ': estados amarelo e não conta'); ok(/Restam/.test(t.txt) && /Finalizador/.test(t.txt) && /Físico de ferro/.test(t.txt), nome + ': duração e talentos');
    ok(await p.evaluate(() => { const m = document.querySelector('.pc3'); return m.scrollWidth <= m.clientWidth + 1; }), nome + ': sem overflow horizontal');
    await p.evaluate((i) => { const E = G.S.humans[0].ev; E.ex[E.eq.sy] = 0; E.ex[E.fr[i]] = 0; }, pid); await OP(p, pid, 'bon'); await p.screenshot({ path: out + '/' + nome + '-bon-adormecido.png' });
    ok(await p.evaluate(() => { const t = document.querySelector('.pc3 .s6').innerText; return /Adormecid/.test(t) && /Bola do tempo/.test(t) && /Quando acordar/.test(t); }), nome + ': peças adormecidas visíveis com aviso da Bola do tempo');
    const oid = await p.evaluate(() => Object.values(G.S.players).filter(x => x.club >= 0 && x.club !== G.S.humans[0].club && x.tal)[0].id); await OP(p, oid, 'bon'); await p.screenshot({ path: out + '/' + nome + '-bon-outro.png' });
    ok(await p.evaluate(() => document.querySelectorAll('.pc3 .s6 .bcd').length >= 1), nome + ': jogador de outro clube mostra talentos'); ok(!errs.length, nome + ': sem erros ' + errs.join(';'));
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
