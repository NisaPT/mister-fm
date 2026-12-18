// Depois de "cap add android": põe o ID da app AdMob no AndroidManifest e a versão da app. Os IDs reais estão em app/admob.json.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'android', 'app', 'src', 'main');
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'admob.json'), 'utf8'));
const mf = path.join(dir, 'AndroidManifest.xml'); let x = fs.readFileSync(mf, 'utf8');
x = x.replace(/\s*<meta-data android:name="com\.google\.android\.gms\.ads\.APPLICATION_ID"[^>]*\/>/, '');
x = x.replace('</application>', '    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="' + cfg.appId + '"/>\n    </application>');
fs.writeFileSync(mf, x);
console.log('AndroidManifest: AdMob appId', cfg.appId);
