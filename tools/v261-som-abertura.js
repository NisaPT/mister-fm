// v261: o som da abertura tem de parar ao saltar (toque) e ao terminar. Mede o volume à saída do AudioContext.
// Uso: W=844 H=390 T=2500 node tools/v261-som-abertura.js [ficheiro.html]  (T = ms até ao toque; horizontal 844x390 ou PC 1280x720)
const { chromium } = require('playwright'), path = require('path');
const file = 'file://' + path.resolve(process.argv[2] || __dirname + '/../index.html') + '?intro=1', w = +(process.env.W || 844), h = +(process.env.H || 390), T = +(process.env.T || 2500);
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const pg = await b.newPage({ viewport: { width: w, height: h } });
  await pg.addInitScript(() => {
    const AC = window.AudioContext, oc = AudioNode.prototype.connect;
    window.AudioContext = function () { const c = new AC(), an = c.createAnalyser(); an.fftSize = 2048; c.__an = an; window.__c = c; const d = c.destination, z = c.createGain(); z.gain.value = 0; oc.call(an, z); oc.call(z, d);
      AudioNode.prototype.connect = function (t) { if (t === d) { try { oc.call(this, an); } catch (e) {} } return oc.apply(this, arguments); }; return c; };
    window.__rms = () => { const a = new Float32Array(2048); __c.__an.getFloatTimeDomainData(a); let s = 0; for (const x of a) s += x * x; return Math.sqrt(s / a.length); };
  });
  await pg.route(/gstatic|googleapis/, r => r.abort());
  await pg.goto(file, { waitUntil: 'commit' }); await pg.waitForTimeout(T);
  const samp = async n => { let m = 0; for (let k = 0; k < n; k++) { m = Math.max(m, await pg.evaluate(() => window.__c ? __rms() : 0)); await pg.waitForTimeout(40); } return m; };
  const before = await samp(60); 
  await pg.mouse.click(w / 2, h / 2); await pg.waitForTimeout(300); if (await pg.evaluate(() => !!document.getElementById('nisIntro') && getComputedStyle(document.getElementById('nisIntro')).opacity > 0)) { await pg.mouse.click(w / 2, h / 2); } await pg.waitForTimeout(500);
  const after = await samp(25);
  console.log(w + 'x' + h, 'toque aos', T, 'ms: antes', before.toFixed(4), 'depois', after.toFixed(4), after < 0.002 ? 'OK' : 'FALHA');
  await b.close(); process.exit(after < 0.002 ? 0 : 1);
})();
