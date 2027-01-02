// Depois de "cap add android": põe o ID da app AdMob no AndroidManifest, a versão da app (versionCode/versionName), a assinatura de release e retira do manifesto o que a v1 não usa. Os IDs reais estão em app/admob.json.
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
// v372: sem anúncios na v1: retira do manifesto final o ID de publicidade (AD_ID) se alguma dependência o trouxer (a declaração da Play diz «sem anúncios»). Com loja:true (AdMob) mantém-se.
if (vr.loja === false) {
  if (!/AD_ID/.test(x)) x = x.replace('<application', '<uses-permission android:name="com.google.android.gms.permission.AD_ID" tools:node="remove"/>\n    <application');
  console.log('AndroidManifest: AD_ID retirada (sem anúncios)');
}
// v372: sem cópia de segurança automática da Google (saves locais e dados da app não vão para o Drive do utilizador; o progresso está na conta/nuvem). Ver play-store/10.
x = x.replace(/android:allowBackup="[^"]*"/, 'android:allowBackup="false"');
if (!/android:allowBackup=/.test(x)) x = x.replace('<application', '<application android:allowBackup="false"');
console.log('AndroidManifest: allowBackup=false');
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

// v372: versão da app. versionCode = número de APP_V em src/ui.js (v371 -> 371; só sobe, como a Play exige); versionName = 1.0.<número>.
// Podem ser forçados com MISTER_VERSION_CODE / MISTER_VERSION_NAME (ex.: no workflow).
const av = /var APP_V\s*=\s*'v(\d+)'/.exec(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'ui.js'), 'utf8'));
const vcode = parseInt(process.env.MISTER_VERSION_CODE || (av && av[1]), 10);
if (!Number.isInteger(vcode) || vcode < 1 || vcode > 2100000000) throw new Error('Não consegui ler a versão (APP_V em src/ui.js) nem MISTER_VERSION_CODE');
const vname = process.env.MISTER_VERSION_NAME || ('1.0.' + vcode);
const bg = path.join(__dirname, '..', 'android', 'app', 'build.gradle'); let b = fs.readFileSync(bg, 'utf8');
if (!/versionCode \d+/.test(b) || !/versionName "[^"]*"/.test(b)) throw new Error('build.gradle: não encontrei versionCode/versionName (modelo do Capacitor mudou?)');
b = b.replace(/versionCode \d+/, 'versionCode ' + vcode).replace(/versionName "[^"]*"/, 'versionName "' + vname + '"');
console.log('build.gradle: versionCode ' + vcode + ', versionName ' + vname);
// v372: assinatura de release. A chave NUNCA está no repositório: vem de variáveis de ambiente (workflow, segredos do GitHub) ou de app/android/keystore.properties (local, ignorado pelo git).
// Campos: storeFile, storePassword, keyAlias, keyPassword (ou MISTER_KEYSTORE_FILE, MISTER_KEYSTORE_PASSWORD, MISTER_KEY_ALIAS, MISTER_KEY_PASSWORD).
if (!/MISTER_ASSINATURA/.test(b)) {
  const sign = `// MISTER_ASSINATURA
def misterProps = new Properties()
def misterPropsFile = rootProject.file('keystore.properties')
if (misterPropsFile.exists()) misterPropsFile.withInputStream { misterProps.load(it) }
def misterStore = System.getenv('MISTER_KEYSTORE_FILE') ?: misterProps['storeFile']
def misterStorePw = System.getenv('MISTER_KEYSTORE_PASSWORD') ?: misterProps['storePassword']
def misterAlias = System.getenv('MISTER_KEY_ALIAS') ?: misterProps['keyAlias']
def misterKeyPw = System.getenv('MISTER_KEY_PASSWORD') ?: misterProps['keyPassword']
def misterAssina = misterStore && misterStorePw && misterAlias && misterKeyPw && file(misterStore).exists()
gradle.taskGraph.whenReady { graph ->
    if (!misterAssina && graph.allTasks.any { it.name == 'bundleRelease' || it.name == 'assembleRelease' }) {
        throw new GradleException('Falta a chave de assinatura (MISTER_KEYSTORE_FILE/_PASSWORD, MISTER_KEY_ALIAS/_PASSWORD ou android/keystore.properties). Um AAB sem assinatura não serve na Play.')
    }
}
`;
  b = b.replace(/\nandroid \{/, '\n' + sign + 'android {');
  b = b.replace(/\n    buildTypes \{/, `
    signingConfigs {
        release {
            if (misterAssina) { storeFile file(misterStore); storePassword misterStorePw; keyAlias misterAlias; keyPassword misterKeyPw }
        }
    }
    buildTypes {`);
  b = b.replace(/(buildTypes \{\s*\n\s*release \{\s*\n)/, '$1            if (misterAssina) signingConfig signingConfigs.release\n');
  if (!/\n\s*if \(misterAssina\) signingConfig signingConfigs\.release/.test(b) || !/MISTER_ASSINATURA/.test(b)) throw new Error('build.gradle: não consegui ligar a assinatura (modelo do Capacitor mudou?)');
}
fs.writeFileSync(bg, b);
console.log('build.gradle: assinatura de release ligada (chave por variáveis de ambiente ou keystore.properties)');
