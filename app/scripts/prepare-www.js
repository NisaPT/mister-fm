// Junta o jogo web em app/www para o Capacitor: copia os ficheiros, troca os scripts do Firebase (CDN) por cópias locais
// (o jogo abre mesmo sem rede), retira o service worker (o Capacitor já serve os ficheiros do pacote) e acrescenta o capacitor.js.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..'), www = path.join(__dirname, '..', 'www'), nm = path.join(__dirname, '..', 'node_modules');
fs.rmSync(www, { recursive: true, force: true }); fs.mkdirSync(www, { recursive: true });
['firebase-config.js', 'firebase-adapter.js', 'manifest.webmanifest', 'favicon.png', 'favicon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'logo.png', 'intro.mp4', 'privacidade.html', 'termos.html', 'apagar-conta.html']
  .forEach((f) => { if (fs.existsSync(path.join(root, f))) fs.copyFileSync(path.join(root, f), path.join(www, f)); });
// v265: sons gravados (CC0) em sons/*.mp3
fs.mkdirSync(path.join(www, 'sons'), { recursive: true });
fs.readdirSync(path.join(root, 'sons')).filter((f) => /\.mp3$/.test(f)).forEach((f) => fs.copyFileSync(path.join(root, 'sons', f), path.join(www, 'sons', f)));
// v335: arte do GOLO! em golo/*.webp
fs.mkdirSync(path.join(www, 'golo'), { recursive: true });
fs.readdirSync(path.join(root, 'golo')).filter((f) => /\.webp$/.test(f)).forEach((f) => fs.copyFileSync(path.join(root, 'golo', f), path.join(www, 'golo', f)));
// v317: cosméticos dos cofres (contornos de símbolo e molduras de jogador) em cosmeticos/*.webp
fs.mkdirSync(path.join(www, 'cosmeticos'), { recursive: true });
fs.readdirSync(path.join(root, 'cosmeticos')).filter((f) => /\.webp$/.test(f)).forEach((f) => fs.copyFileSync(path.join(root, 'cosmeticos', f), path.join(www, 'cosmeticos', f)));
// v367: medalhas em medalhas/*.webp e .png (Rara, Épica, Lendária, Mítica)
fs.mkdirSync(path.join(www, 'medalhas'), { recursive: true });
fs.readdirSync(path.join(root, 'medalhas')).filter((f) => /\.(webp|png)$/.test(f)).forEach((f) => fs.copyFileSync(path.join(root, 'medalhas', f), path.join(www, 'medalhas', f)));
// v360: Bolas do tempo em bolas/*.webp
fs.mkdirSync(path.join(www, 'bolas'), { recursive: true });
fs.readdirSync(path.join(root, 'bolas')).filter((f) => /\.webp$/.test(f)).forEach((f) => fs.copyFileSync(path.join(root, 'bolas', f), path.join(www, 'bolas', f)));
// v380: retratos dos jogadores em retratos/*.webp
fs.mkdirSync(path.join(www, 'retratos'), { recursive: true });
fs.readdirSync(path.join(root, 'retratos')).filter((f) => /\.webp$/.test(f)).forEach((f) => fs.copyFileSync(path.join(root, 'retratos', f), path.join(www, 'retratos', f)));
// v352: figura da aba Treino em figura/*.webp
fs.mkdirSync(path.join(www, 'figura'), { recursive: true });
fs.readdirSync(path.join(root, 'figura')).filter((f) => /\.webp$/.test(f)).forEach((f) => fs.copyFileSync(path.join(root, 'figura', f), path.join(www, 'figura', f)));
// v182: variante «v1 sem loja nem anúncios» (app/variante.json). O firebase-config.js do pacote recebe loja:false; o do site fica como está.
const vr = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'variante.json'), 'utf8'));
fs.appendFileSync(path.join(www, 'firebase-config.js'), '\nwindow.MISTER_FIREBASE.loja = ' + (vr.loja === true) + '; // app/variante.json (v203: omitido ou false = sem loja nem anúncios)\n'); console.log('variante: ' + (vr.loja === true ? 'COM loja' : 'SEM loja nem anúncios'));
const h0 = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const fb = [...new Set([...h0.matchAll(/firebasejs\/[\d.]+\/firebase-([a-z-]+)-compat\.js/g)].map((m) => m[1]))].filter((k) => k !== 'messaging');
fb.forEach((k) => fs.copyFileSync(path.join(nm, 'firebase', 'firebase-' + k + '-compat.js'), path.join(www, 'firebase-' + k + '-compat.js')));
fs.copyFileSync(path.join(nm, '@capacitor', 'core', 'dist', 'capacitor.js'), path.join(www, 'capacitor.js'));
let h = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
h = h.replace(/<script src="https:\/\/www\.gstatic\.com\/firebasejs\/[\d.]+\/firebase-messaging-compat\.js"><\/script>/, ''); // avisos push web: não existem na app
h = h.replace(/https:\/\/www\.gstatic\.com\/firebasejs\/[\d.]+\/(firebase-[a-z-]+-compat\.js)/g, '$1');
h = h.replace('<script src="firebase-app-compat.js">', '<script src="capacitor.js"></script><script src="firebase-app-compat.js">');
const sw = h.indexOf('<script>if("serviceWorker"'); if (sw >= 0) h = h.slice(0, sw) + '</body></html>';
if (/gstatic\.com/.test(h)) throw new Error('ainda há scripts do CDN no index.html');
fs.writeFileSync(path.join(www, 'index.html'), h);
console.log('www pronto:', fs.readdirSync(www).length, 'ficheiros');
