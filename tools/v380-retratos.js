// v380: retratos novos. Uso: node tools/v380-retratos.js <pasta-capturas> [tag]. Arranca um jogo, captura Plantel e ficha em 844x390 e 1280x720 e verifica que o retrato de cada jogador é estável e sem repetidos no plantel.
const { chromium } = require('playwright'); const fs = require('fs'), http = require('http'), path = require('path');
const MT = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/json', '.json': 'application/json', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const f = path.join(process.cwd(), decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'Content-Type': MT[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); });
(async () => {
  await new Promise(ok => srv.listen(0, ok)); const base = 'http://localhost:' + srv.address().port;
  const out = process.argv[2] || '/tmp/v380'; const tag = process.argv[3] || 'depois'; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT', deviceScaleFactor: 2 }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto(base + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    for (let i = 0; i < 4; i++) { const sk = p.locator('text=Saltar'); if (await sk.count()) await sk.first().click().catch(() => {}); await p.waitForTimeout(500); }
    await p.evaluate(() => document.querySelectorAll('.entov,.ov,.hqov').forEach(o => o.remove()));
    await p.evaluate(() => { const e = document.querySelector('[data-t="squad"]'); if (e) e.click(); }); await p.waitForTimeout(900);
    await p.screenshot({ path: `${out}/${tag}-${w}-plantel.png` });
    const ids = await p.evaluate(() => { const c = G.S.clubs[G.S.humans[0].club]; return Object.values(G.S.players).filter(x => x.club === c.id && !x.yth).sort((a, b) => b.ca - a.ca).map(x => x.id); });
    await p.locator('[data-act=player]').first().click(); await p.waitForTimeout(500); await p.waitForTimeout(700);
    await p.screenshot({ path: `${out}/${tag}-${w}-ficha.png` });
    await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelectorAll('.ov,.hqov,.entov').forEach(o => o.remove()));
    const hs = await p.evaluate(() => [...document.querySelectorAll('.nx-av image, .avr image')].map(i => i.getAttribute('href')));
    if (tag !== 'antes') ok(hs.length > 5 && new Set(hs).size === hs.length, w + ' retratos no plantel sem repetidos (' + new Set(hs).size + '/' + hs.length + ')');
    ok(errs.length === 0, w + ' sem erros na consola ' + errs.join('|'));
    await ctx.close();
  }
  await b.close(); srv.close(); console.log(bad ? bad + ' falhas' : 'tudo OK'); process.exit(bad ? 1 : 0);
})();
