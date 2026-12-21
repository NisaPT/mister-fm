// Gera os ícones da app a partir de tools/logo/simbolo.svg (escudo + M + bola, legível em tamanho pequeno).
// Uso (da raiz): node tools/logo/icones.js
// Saída: icon-192/512.png, icon-maskable-512.png, apple-touch-icon.png (PWA) e app/icones-android/res/ (ícone adaptativo Android).
// O app/scripts/patch-android.js copia app/icones-android/res para app/android/app/src/main/res.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const L = __dirname, R = path.join(L, '..', '..'), RES = path.join(R, 'app', 'icones-android', 'res');
const BG = '#0f1a22';
const SVG = fs.readFileSync(path.join(L, 'simbolo.svg'), 'utf8');
const RATIO = 324 / 432;

// out: ficheiro; W: lado; h: altura do símbolo; bg: fundo (null = transparente); radius: raio dos cantos do fundo (px)
async function render(b, out, W, h, bg, radius) {
  const w = h * RATIO;
  const p = await b.newPage({ viewport: { width: W, height: W } });
  await p.setContent('<html><body style="margin:0;width:' + W + 'px;height:' + W + 'px;display:flex;align-items:center;justify-content:center;background:transparent">' +
    '<div style="width:' + W + 'px;height:' + W + 'px;display:flex;align-items:center;justify-content:center;' + (bg ? 'background:' + bg + ';' : '') + (radius ? 'border-radius:' + radius + 'px;' : '') + '">' +
    SVG.replace('<svg ', '<svg style="display:block;width:' + w + 'px;height:' + h + 'px" ') + '</div></body></html>');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await p.screenshot({ path: out, omitBackground: true });
  await p.close();
  console.log(path.relative(R, out), W + 'x' + W);
}

(async () => {
  const b = await chromium.launch();
  // PWA
  await render(b, path.join(R, 'icon-512.png'), 512, 484, null);
  await render(b, path.join(R, 'icon-192.png'), 192, 182, null);
  await render(b, path.join(R, 'icon-maskable-512.png'), 512, 326, BG); // zona segura: círculo central de 80%
  await render(b, path.join(R, 'apple-touch-icon.png'), 180, 150, BG);
  // Android adaptativo: tela de 108 dp; zona segura = círculo de 66 dp -> símbolo com 57 dp (+10%, pedido do Diogo) de altura
  const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [d, k] of Object.entries(dens)) {
    await render(b, path.join(RES, 'mipmap-' + d, 'ic_launcher_foreground.png'), Math.round(108 * k), Math.round(57 * k), null);
    // antigos (Android 7.x): quadrado arredondado e redondo, 48 dp
    const s = Math.round(48 * k);
    await render(b, path.join(RES, 'mipmap-' + d, 'ic_launcher.png'), s, Math.round(s * 0.82), BG, Math.round(s * 0.18));
    await render(b, path.join(RES, 'mipmap-' + d, 'ic_launcher_round.png'), s, Math.round(s * 0.74), BG, Math.round(s / 2));
  }
  await b.close();
  const w = (f, t) => { fs.mkdirSync(path.dirname(path.join(RES, f)), { recursive: true }); fs.writeFileSync(path.join(RES, f), t); };
  const xml = '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@color/ic_launcher_background"/>\n    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n</adaptive-icon>\n';
  w('mipmap-anydpi-v26/ic_launcher.xml', xml);
  w('mipmap-anydpi-v26/ic_launcher_round.xml', xml);
  w('values/ic_launcher_background.xml', '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">' + BG + '</color>\n</resources>\n');
})();
