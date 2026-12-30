// v294: jovens dos olheiros sem qualidade visível (lista e ficha mostram "?"). Uso: node tools/v294-olheiro-qualidade.js (capturas em /tmp/v294-*.png). 844x390 e 1280x720.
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
    const pid = await p.evaluate(() => {
      document.querySelectorAll('.entov,.ov,.tzov').forEach(o => o.remove());
      const S = G.S, h = S.humans[0]; h.lvAll = 1; h.ent = 1;
      const pl = Object.keys(S.players).map(k => S.players[k]).filter(x => x.club >= 0 && x.age <= 19)[0];
      pl.club = -1; pl.ca = 77; pl.pa = 140; pl.pros = { h: 0, r: 'x', until: G.nowT() + 12, src: 'Teste', est: 140 };
      h.sreports = [{ s: S.season, w: S.week, items: [{ pid: pl.id, slot: 0, city: 'Lisboa', src: 'Teste' }] }];
      return pl.id;
    });
    await p.click('[data-act=tab][data-t=youth]'); await p.waitForTimeout(500);
    await p.click('[data-act=ysub][data-s=sct]'); await p.waitForTimeout(500);
    const row = await p.evaluate(() => { const t = [...document.querySelectorAll('tr')].find(r => r.querySelector('[data-act=prosign]')); return t ? [...t.children].map(c => c.textContent.trim()) : null; });
    ok(row && row[5] === '?', n + ': coluna Qual. mostra ? (' + JSON.stringify(row) + ')');
    ok(row && !/\b77\b|\b38\b/.test(row.slice(0, 7).join('|')) , n + ': sem número de qualidade na linha');
    await p.screenshot({ path: '/tmp/v294-' + n + '-lista.png' });
    await p.click('tr [data-act=player], tr.click'); await p.waitForTimeout(600);
    const f = await p.evaluate(() => { const m = document.querySelector('.pc3'); return m ? { ring: (m.querySelector('.ovt') || {}).textContent, txt: m.textContent } : null; });
    ok(f && f.ring === '?', n + ': ficha com ? no anel (' + (f && f.ring) + ')');
    ok(f && /só se veem depois de contratar/.test(f.txt), n + ': ficha explica que atributos ficam escondidos');
    ok(f && !/\d[\d\s.,]*\s?(M€|mil €|€)\s*\/?\s*sem/.test(f.txt.replace(/Luvas.*/, '')) && /Valor de mercado\?/.test(f.txt) && /Pede cerca de \?\/semana/.test(f.txt), n + ': Gestão mostra ? no valor de mercado e no salário pedido');
    await p.screenshot({ path: '/tmp/v294-' + n + '-ficha.png' });
    ok(!errs.length, n + ': sem erros JS ' + errs.join('|')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
