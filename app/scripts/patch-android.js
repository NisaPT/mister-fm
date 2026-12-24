// Depois de "cap add android": põe o ID da app AdMob no AndroidManifest e a versão da app. Os IDs reais estão em app/admob.json.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'android', 'app', 'src', 'main');
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'admob.json'), 'utf8'));
const vr = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'variante.json'), 'utf8')); // v182: loja:false = sem AdMob
const mf = path.join(dir, 'AndroidManifest.xml'); let x = fs.readFileSync(mf, 'utf8');
x = x.replace(/\s*<meta-data android:name="com\.google\.android\.gms\.ads\.APPLICATION_ID"[^>]*\/>/, '');
if (vr.loja === false) console.log('AndroidManifest: variante sem anúncios, sem ID do AdMob');
else x = x.replace('</application>', '    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="' + cfg.appId + '"/>\n    </application>');
// v187: ícone da app (adaptativo + antigos) a partir de app/icones-android/res (gerado por tools/logo/icones.js). Substitui os ícones de origem do Capacitor.
const res = path.join(dir, 'res'), ico = path.join(__dirname, '..', 'icones-android', 'res');
for (const f of ['drawable/ic_launcher_background.xml', 'drawable-v24/ic_launcher_foreground.xml']) fs.rmSync(path.join(res, f), { force: true });
for (const d of fs.existsSync(res) ? fs.readdirSync(res).filter((n) => /^mipmap-/.test(n)) : []) for (const f of fs.readdirSync(path.join(res, d))) if (/^ic_launcher(_round|_foreground)?\.(png|webp|xml)$/.test(f)) fs.rmSync(path.join(res, d, f), { force: true });
fs.cpSync(ico, res, { recursive: true });
console.log('Ícone: adaptativo + antigos copiados de app/icones-android/res');
// v184: o jogo só funciona na horizontal: a atividade principal abre e fica em horizontal (os dois sentidos, conforme o sensor)
x = x.replace(/\s+android:screenOrientation="[^"]*"/g, '').replace(/<activity\b/, '<activity android:screenOrientation="sensorLandscape"');
// v206: avisos locais (10 min antes da jornada). O plugin traz SCHEDULE_EXACT_ALARM, que a Play restringe a apps de alarme/calendário: retira-se. Sem ela os avisos saem em modo "inexato" (podem atrasar uns minutos com o telemóvel em repouso).
if (!/xmlns:tools=/.test(x)) x = x.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ');
if (!/SCHEDULE_EXACT_ALARM/.test(x)) x = x.replace('<application', '<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" tools:node="remove"/>\n    <application');
console.log('AndroidManifest: SCHEDULE_EXACT_ALARM retirada (avisos inexatos, sem declaração de alarmes exatos)');
fs.writeFileSync(mf, x);
console.log('AndroidManifest: screenOrientation=sensorLandscape');
if (vr.loja !== false) console.log('AndroidManifest: AdMob appId', cfg.appId);
// v185: modo imersivo: esconde a barra de estado e a de navegação (ecrã inteiro a sério). Deslizar da borda mostra-as um instante e voltam a esconder-se.
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const mj = walk(path.join(dir, 'java')).find((f) => /MainActivity\.(java|kt)$/.test(f));
if (!mj) throw new Error('MainActivity não encontrada (corre "cap add android" primeiro)');
let m = fs.readFileSync(mj, 'utf8');
if (!/MISTER_IMERSIVO/.test(m)) {
  if (mj.endsWith('.java')) {
    const metodos = `
    // MISTER_IMERSIVO
    private void imersivo() {
        androidx.core.view.WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        // v187: ocupa também a zona do recorte da câmara (sem faixa cinzenta ao lado); o jogo usa env(safe-area-inset-*) para não pôr conteúdo por baixo
        if (android.os.Build.VERSION.SDK_INT >= 28) { android.view.WindowManager.LayoutParams lp = getWindow().getAttributes(); lp.layoutInDisplayCutoutMode = android.os.Build.VERSION.SDK_INT >= 30 ? android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS : android.view.WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES; getWindow().setAttributes(lp); }
        getWindow().getDecorView().setBackgroundColor(0xFF0F1A22);
        androidx.core.view.WindowInsetsControllerCompat c = androidx.core.view.WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(androidx.core.view.WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(androidx.core.view.WindowInsetsCompat.Type.systemBars());
    }
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) imersivo(); }
`;
    // o modelo do Capacitor 9 já traz um onCreate (EdgeToEdge): acrescenta-lhe a chamada; se não houver onCreate, cria um
    if (/super\.onCreate\(\w+\);/.test(m)) m = m.replace(/(super\.onCreate\(\w+\);)/, '$1\n        imersivo();');
    else m = m.replace(/\}\s*$/, '    @Override public void onCreate(android.os.Bundle b) { super.onCreate(b); imersivo(); }\n}');
    m = m.replace(/\}\s*$/, metodos + '}');
    if (!/MISTER_IMERSIVO/.test(m)) throw new Error('não consegui alterar a MainActivity.java (formato inesperado)');
  } else throw new Error('MainActivity.kt: ainda não suportado');
  fs.writeFileSync(mj, m);
}
console.log('MainActivity: modo imersivo (barras escondidas)');

// v186: entrada Google nativa. (1) O plugin só inclui as bibliotecas do Google se rgcfaIncludeGoogle=true (por omissão fica compileOnly e falta em runtime).
const vg = path.join(__dirname, '..', 'android', 'variables.gradle'); let g = fs.readFileSync(vg, 'utf8');
if (!/rgcfaIncludeGoogle/.test(g)) { g = g.replace(/ext\s*\{/, "ext {\n    rgcfaIncludeGoogle = true"); fs.writeFileSync(vg, g); }
console.log('variables.gradle: rgcfaIncludeGoogle = true');
// (2) Sem google-services.json o FirebaseApp nativo não inicia, o plugin FirebaseAuthentication falha ao carregar e o JS recebe «plugin is not implemented on android».
const gs = path.join(__dirname, '..', 'android', 'app', 'google-services.json');
if (process.env.GOOGLE_SERVICES_JSON && !fs.existsSync(gs)) { fs.writeFileSync(gs, process.env.GOOGLE_SERVICES_JSON); console.log('google-services.json escrito a partir de GOOGLE_SERVICES_JSON'); }
if (!fs.existsSync(gs)) {
  const msg = 'FALTA app/android/app/google-services.json: sem ele a entrada Google nativa NÃO funciona (erro «FirebaseAuthentication plugin is not implemented on android»). Descarrega-o na consola Firebase (app Android io.github.nisapt.mister).';
  if (process.env.MISTER_SEM_GOOGLE_SERVICES === '1') console.warn('AVISO: ' + msg); else throw new Error(msg);
}
