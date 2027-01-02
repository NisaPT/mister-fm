// v352: aba «Treino» da ficha do jogador (melhorias com pontos + figura recolorida). Uso: node tools/v352-treino.js [pasta-capturas]
// Abre a ficha de 3 jogadores de clubes/retratos diferentes, carrega em Treino, verifica que a figura pinta, que treinar mantém a aba e que nada novo entra no save.
const { chromium } = require('playwright'); const fs = require('fs'), http = require('http'), path = require('path');
// servidor local: a figura é pintada num canvas, e imagens file:// sujam o canvas (no jogo real o site é https e não há problema)
const MT = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/json', '.json': 'application/json', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const f = path.join(process.cwd(), decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); });
(async () => {
  await new Promise(ok => srv.listen(0, ok)); const base = 'http://localhost:' + srv.address().port;
  const out = process.argv[2] || '/tmp/v352'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [667, 375], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto(base + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; });
    const ids = await p.evaluate(() => { const c = G.S.clubs[G.S.humans[0].club]; const L = Object.values(G.S.players).filter(x => x.club === c.id && !x.yth); L.forEach((x, i) => { if (i < 3) { x.ypt = 200; x.pa = Math.max(x.pa, x.ca + 20); } }); return L.slice(0, 3).map(x => x.id); });
    const clear = () => p.evaluate(() => document.querySelectorAll('.entov,.ov,.hqov').forEach(o => o.remove()));
    
    for (let i = 0; i < ids.length; i++) {
      await clear(); await p.evaluate(() => { const o = document.getElementById('__op'); if (o) o.remove(); }); await p.evaluate(id => document.querySelector('body').insertAdjacentHTML('beforeend', '<button id="__op" data-act="player" data-p="' + id + '"></button>') || document.querySelector('#__op').click(), ids[i]);
      await p.waitForSelector('.pc3'); await p.click('.pc3 [data-act=ptab][data-tab=trn]:visible');
      await p.waitForSelector('canvas.trcv.on', { timeout: 15000 });
      const col = await p.evaluate(() => { const c = document.querySelector('canvas.trcv'), x = c.getContext('2d'); const a = x.getImageData(306, 330, 1, 1).data, s = x.getImageData(300, 120, 1, 1).data; return [[...a], [...s]]; });
      ok(col[0][3] > 200, w + ' figura pintada (camisola ' + col[0].slice(0, 3) + ', pele/cara ' + col[1].slice(0, 3) + ')');
      const vis = await p.evaluate(() => { const r = e => { const b = document.querySelector(e).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; }; return { modal: r('.pc3'), cv: r('canvas.trcv'), l: r('.trl'), sc: document.querySelector('.pc3[data-tab=trn] .s5').scrollHeight - document.querySelector('.pc3[data-tab=trn] .s5').clientHeight, sl: document.querySelector('.trl').scrollHeight - document.querySelector('.trl').clientHeight }; });
      console.log(w, i, JSON.stringify(vis)); ok(vis.cv[3] <= vis.modal[3] && vis.cv[1] >= vis.modal[1], w + ' figura dentro do modal'); ok(vis.sc <= 8 && vis.sl <= 1, w + ' sem scroll (' + vis.sc + '/' + vis.sl + ')');
      await p.waitForTimeout(450); await p.screenshot({ path: `${out}/${w}x${h}-${i}.png` });
    }
    // treinar mantém a aba Treino aberta
    const before2 = await p.evaluate(id => JSON.stringify(Object.keys(G.S.players[id]).sort()), ids[2]); const pts0 = await p.evaluate(id => Math.floor(G.S.players[id].ypt), ids[2]);
    console.log('botões', await p.$$eval('.trb', a => a.map(x => x.dataset.k + ':' + x.disabled + ':' + x.title))); await p.click('.trb[data-k=q]:not([disabled])'); await p.waitForTimeout(600); console.log('toast', await p.evaluate(() => (document.querySelector('#toasts')||{}).textContent));
    const tab = await p.evaluate(() => (document.querySelector('.pc3') || {}).dataset.tab), pts1 = await p.evaluate(id => Math.floor(G.S.players[id].ypt), ids[2]);
    ok(tab === 'trn', w + ' depois de treinar continua na aba Treino'); ok(pts1 < pts0, w + ' gastou pontos (' + pts0 + ' → ' + pts1 + ')');
    const after = await p.evaluate(id => JSON.stringify(Object.keys(G.S.players[id]).sort()), ids[2]); const nw = JSON.parse(after).filter(k => !JSON.parse(before2).includes(k)); ok(nw.every(k => k === 'ytr'),  w + ' só o contador de treinos (ytr) entra no jogador; nada da figura é gravado (' + nw + ')');
    const ser = await p.evaluate(() => JSON.stringify(G.serialize ? G.serialize() : {}).length); console.log(w, 'save bytes', ser);
    await p.click('.pc3 [data-act=ptab][data-tab=sum]:visible').catch(() => p.click('.pc3 .ptabs3 [data-tab=sum]')); await p.waitForTimeout(300);
    ok(await p.evaluate(() => document.querySelector('.pc3').dataset.tab) === 'sum', w + ' volta ao Perfil');
    console.log('erros JS:', errs); ok(!errs.length, w + ' sem erros JS'); await ctx.close();
  }
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
