// Exporta os PNG do logotipo a partir dos SVG (tools/logo/*.svg) com o Chromium do Playwright.
// Uso: node tools/logo/exportar.js   (corre da raiz do repositório)
// Gera na raiz: logo.png, icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png, favicon.png, favicon.svg
// O ecrã inicial usa tools/logo/logo.svg embutido em src/ui.js (tools/logo/embutir.py).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const L = __dirname, R = path.join(L, '..', '..');
const BG = '#0f1a22';
const svg = f => fs.readFileSync(path.join(L, f), 'utf8');
const ratio = s => { const v = /viewBox="([^"]+)"/.exec(s)[1].split(/\s+/).map(Number); return v[2] / v[3]; };

// out, svg, lado do quadrado (ou null = só o logo), altura do logo, fundo
const jobs = [
  ['logo.png', 'logo.svg', null, 600, null],
  ['icon-512.png', 'logo.svg', 512, 492, null],
  ['icon-192.png', 'logo.svg', 192, 184, null],
  ['icon-maskable-512.png', 'logo.svg', 512, 340, BG],
  ['apple-touch-icon.png', 'logo.svg', 180, 158, BG],
  ['favicon.png', 'simbolo.svg', 64, 62, null],
];

(async () => {
  const b = await chromium.launch();
  for (const [out, f, sq, h, bg] of jobs) {
    const s = svg(f), w = Math.round(h * ratio(s));
    const W = sq || w, H = sq || h;
    const p = await b.newPage({ viewport: { width: W, height: H } });
    await p.setContent('<html><body style="margin:0;width:' + W + 'px;height:' + H + 'px;display:flex;align-items:center;justify-content:center;background:' + (bg || 'transparent') + '">' +
      s.replace('<svg ', '<svg style="display:block;width:' + w + 'px;height:' + h + 'px" ') + '</body></html>');
    await p.screenshot({ path: path.join(R, out), omitBackground: !bg });
    await p.close();
    console.log(out, W + 'x' + H);
  }
  await b.close();
  fs.copyFileSync(path.join(L, 'simbolo.svg'), path.join(R, 'favicon.svg'));
})();
