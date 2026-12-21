// v184: jogo só na horizontal: manifest, Android, aviso na vertical e bloqueio pedido (node tools/v184-horizontal.js)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
ok(JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8')).orientation === 'landscape', 'manifest.webmanifest: orientation landscape');
ok(/sensorLandscape/.test(fs.readFileSync('app/scripts/patch-android.js', 'utf8')), 'Android: patch-android.js põe screenOrientation=sensorLandscape');
(async () => {
  const b = await chromium.launch();
  for (const [nm, W, H, esp, flag] of [['telemóvel vertical', 390, 844, true], ['telemóvel vertical pequeno', 360, 640, true], ['telemóvel horizontal', 844, 390, false], ['PC', 1280, 800, false], ['vertical com flag de teste', 390, 844, false, true]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, locale: 'pt-PT', hasTouch: W < 900, isMobile: W < 900 }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript((f) => { window.__lock = []; try { Object.defineProperty(screen.orientation, 'lock', { value: (o) => { window.__lock.push(o); return Promise.resolve(); } }); } catch (e) {} if (f) localStorage.setItem('mfm_portrait', '1'); }, !!flag);
    await pg.route(/gstatic\.com|googleapis\.com/, r => r.abort()); await pg.goto('file://' + path.resolve('index.html')); await pg.waitForTimeout(1200);
    const vis = await pg.evaluate(() => { const e = document.getElementById('rotov'); const r = e.getBoundingClientRect(); return getComputedStyle(e).display !== 'none' && r.width > 0; });
    ok(vis === esp, nm + ': aviso ' + (vis ? 'visível' : 'escondido') + (esp ? ' (esperado visível)' : ' (esperado escondido)'));
    await pg.mouse.click(10, 10).catch(() => {}); await pg.waitForTimeout(200);
    const lk = await pg.evaluate(() => window.__lock.join(','));
    if (W < 900) ok(/landscape/.test(lk), nm + ': pediu o bloqueio em horizontal (' + lk + ')'); 
    if (esp) { await pg.screenshot({ path: '/tmp/v184_vertical.png' }); }
    ok(!errs.length, nm + ': sem erros JS ' + errs.join('|').slice(0, 100)); await ctx.close();
  }
  console.log(bad ? 'FALHAS' : 'tudo OK'); await b.close(); process.exit(bad ? 1 : 0);
})();
