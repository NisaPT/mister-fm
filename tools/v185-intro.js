// v185: intro sempre ao abrir (também em vertical), «Tocar para jogar» pede ecrã inteiro + horizontal (node tools/v185-intro.js)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
const mf = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));
ok(mf.display === 'fullscreen' && mf.orientation === 'landscape' && mf.display_override[0] === 'fullscreen', 'manifest: display fullscreen + landscape');
ok(/MISTER_IMERSIVO/.test(fs.readFileSync('app/scripts/patch-android.js', 'utf8')), 'Android: patch imersivo');
(async () => {
  const b = await chromium.launch();
  for (const [nm, W, H, touch] of [['vertical', 390, 844, true], ['horizontal', 844, 390, true], ['PC', 1280, 800, false]]) {
    const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch, locale: 'pt-PT' }), pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { window.__c = { fs: 0, lock: [] }; Element.prototype.requestFullscreen = function () { window.__c.fs++; return Promise.resolve(); }; try { Object.defineProperty(screen.orientation, 'lock', { value: (o) => { window.__c.lock.push(o); return Promise.resolve(); } }); } catch (e) {} });
    await pg.route(/gstatic\.com|googleapis\.com/, r => r.abort()); await pg.goto('file://' + path.resolve('index.html') + '?intro=1'); await pg.waitForTimeout(800);
    ok(await pg.evaluate(() => !!document.getElementById('nisIntro')), nm + ': intro aparece');
    const gate = await pg.evaluate(() => /Tocar para jogar/.test(document.getElementById('nisIntro').textContent));
    ok(gate === touch, nm + ': «Tocar para jogar» ' + (gate ? 'visível' : 'ausente'));
    if (touch) { await pg.mouse.click(W / 2, H / 2); await pg.waitForTimeout(500); const c = await pg.evaluate(() => window.__c); ok(c.fs >= 1 && c.lock.indexOf('landscape') >= 0, nm + ': toque pediu ecrã inteiro + horizontal ' + JSON.stringify(c)); ok(await pg.evaluate(() => !!document.getElementById('nisIntro')), nm + ': intro continua depois do toque'); }
    await pg.waitForTimeout(4800); ok(await pg.evaluate(() => !document.getElementById('nisIntro')), nm + ': intro termina sozinha');
    ok(!errs.length, nm + ': sem erros JS ' + errs.join('|').slice(0, 100)); await ctx.close();
  }
  console.log(bad ? 'FALHAS' : 'tudo OK'); await b.close(); process.exit(bad ? 1 : 0);
})();
