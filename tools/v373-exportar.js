// v373: «Exportar cópia de segurança» em Mais. Uso: node tools/v373-exportar.js [pasta-capturas]
// Sem jogo gravado: avisa. Com jogo gravado: descarrega mister-copia-*.json, que é um save válido (tem treinadores e clubes). Capturas de Mais em 844x390, 667x375 e 1280x720.
const { chromium } = require('playwright'); const fs = require('fs'), http = require('http'), path = require('path');
const MT = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/json', '.json': 'application/json', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const f = path.join(process.cwd(), decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); });
(async () => {
  await new Promise(ok => srv.listen(0, ok)); const base = 'http://localhost:' + srv.address().port;
  const out = process.argv[2] || '/tmp/v373'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [667, 375], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT', acceptDownloads: true }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto(base + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelectorAll('.entov,.ov,.hqov').forEach(o => o.remove())); await p.evaluate(() => { const b = document.createElement('button'); b.id = '__m'; b.dataset.act = 'menu'; document.body.appendChild(b); }); await p.click('#__m'); await p.waitForSelector('[data-act=exportsave]'); await p.waitForTimeout(400);
    await p.evaluate(() => document.querySelector('[data-act=exportsave]').scrollIntoView({ block: 'center' })); await p.waitForTimeout(200);
    await p.screenshot({ path: `${out}/${w}x${h}-opcoes.png` });
    const vis = await p.evaluate(() => { const r = document.querySelector('[data-act=exportsave]').getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), ok: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, sc: document.documentElement.scrollWidth - innerWidth }; });
    ok(vis.h >= 32 && vis.ok && vis.sc <= 1, w + ' botão visível e sem scroll lateral (' + vis.w + 'x' + vis.h + ')');
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.click('[data-act=exportsave]')]);
    if (dl) { const f = path.join(out, w + '-' + dl.suggestedFilename()); await dl.saveAs(f); const j = JSON.parse(fs.readFileSync(f, 'utf8')); ok(/^mister-copia-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()) && j.humans && j.humans.length === 1, w + ' descarregou ' + dl.suggestedFilename() + ' (' + fs.statSync(f).size + ' bytes, treinadores ' + j.humans.length + ')'); ok(!/@/.test(JSON.stringify(j.humans)), w + ' sem email nos treinadores'); }
    else ok(false, w + ' sem descarga');
    ok(errs.length === 0, w + ' sem erros de JS ' + errs.join('|')); await ctx.close();
  }
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
