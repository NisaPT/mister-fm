# 1. Gerar o ficheiro .aab assinado (Capacitor)

**Ideia:** a app Android é feita com o **Capacitor** (pasta `app/`). O jogo vai **dentro do pacote** (`app/scripts/prepare-www.js` copia `index.html`, o Firebase JS e os recursos para `www/`). Por isso, **cada alteração ao jogo só chega aos jogadores Android com um novo `.aab` carregado na Play** (ao contrário do site, que atualiza logo). Nada aqui custa dinheiro; o único custo da Play é a conta de programador (25 US$, uma vez).

> Este documento substitui a versão antiga (TWA/Bubblewrap/assetlinks), que já não se aplica: não há `assetlinks.json` nem `twa-manifest.json` a usar.

## 1. Caminho recomendado: GitHub Actions (não depende do teu computador)
Workflow **«App Android (AAB assinado para a Play)»** (`.github/workflows/app-android-aab.yml`), só se corre à mão: GitHub → Actions → o workflow → *Run workflow*. Não publica nada na Play: gera o `.aab` como artefacto (3 dias) e o `mapping.txt`.

> **Repositório público:** qualquer conta GitHub pode descarregar os artefactos do Actions. Descarrega o `.aab`, carrega-o na Play e **apaga o artefacto** (Actions → a execução → Artifacts → apagar).

### Segredos a criar (Settings → Secrets and variables → Actions → New repository secret)
| Segredo | O que é |
|---|---|
| `GOOGLE_SERVICES_JSON` | Conteúdo inteiro do `google-services.json` da app Android no Firebase (pacote `io.github.nisapt.mister`) |
| `MISTER_KEYSTORE_BASE64` | A keystore de envio em base64 (ver abaixo) |
| `MISTER_KEYSTORE_PASSWORD` | Palavra-passe da keystore |
| `MISTER_KEY_ALIAS` | Alias da chave (ex.: `mister-upload`) |
| `MISTER_KEY_PASSWORD` | Palavra-passe da chave |

Se faltar algum, o workflow pára logo a dizer qual. Nada disto vai para o repositório.

### Criar a keystore (uma vez, no teu computador, fora do repositório)
```bash
keytool -genkeypair -v -keystore mister-upload.keystore -alias mister-upload \
  -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 mister-upload.keystore      # Linux; no Mac: base64 -i mister-upload.keystore
```
Copia o resultado do `base64` para o segredo `MISTER_KEYSTORE_BASE64`. Guarda a keystore e as palavras-passe (ver secção 4).

## 2. O que o workflow faz
1. Confirma que os 5 segredos existem.
2. `npm run android:init`: gera `app/android` (não vai para o git), copia o jogo e aplica `app/scripts/patch-android.js`.
3. `./gradlew bundleRelease` com a keystore (o ficheiro é apagado no fim).
4. Verifica o AAB: assinatura, `versionCode`/`versionName`, `targetSdk`, sem `AD_ID`, `allowBackup=false`, e alinhamento de 16 KB das bibliotecas nativas de 64 bits.

### Versão
`versionCode` = número de `APP_V` em `src/ui.js` (`v371` → `371`), `versionName` = `1.0.371`. Só sobe quando sobe o `APP_V`, por isso **a Play recusa um 2.º envio com o mesmo `APP_V`**. Podem ser forçados com as variáveis `MISTER_VERSION_CODE` / `MISTER_VERSION_NAME`.

## 3. Alternativa: no teu computador
Precisa de Node 24, JDK 21 e Android SDK.
```bash
cd app
npm install --legacy-peer-deps
npm run android:init
# criar app/android/keystore.properties (ignorado pelo git) com:
#   storeFile=/caminho/absoluto/mister-upload.keystore
#   storePassword=...
#   keyAlias=mister-upload
#   keyPassword=...
npm run android:bundle
```
O `.aab` fica em `app/android/app/build/outputs/bundle/release/`. Sem chave, o `bundleRelease` pára com erro (um AAB sem assinatura não serve na Play). Para um APK de teste: `npm run android:debug`, ou o workflow «App Android (APK de teste)».

## 4. Play App Signing e guardar a chave
- Ao carregar o `.aab`, a Play Console ativa o **Play App Signing**: a Google volta a assinar a app com a chave dela; a tua é só a chave de **envio**. Com o Play App Signing, se perderes a chave de envio podes pedir à Google que a reponha (demorado mas possível).
- **Só depois do 1.º envio** (pode ser em Teste interno) se sabe o SHA-256 da chave da Google: Play Console → Integridade da app → Assinatura de apps. Regista-o no Firebase (app Android) e no App Check (ver [09](09-app-check.md)). Regista também o SHA-1/SHA-256 da chave de envio e da de depuração para testar APKs assinados por ti.
- A keystore e as palavras-passe **nunca** vão para o GitHub (só como segredos), nem para o Drive partilhado, nem para conversas. Guarda **duas cópias** da keystore e as palavras-passe num gestor de palavras-passe.

## 5. Pontos a confirmar no dia (mudam com o tempo)
- **API alvo:** a Google exige API 36 ou superior (ver [02](02-checklist-play-console.md)). O Capacitor 9 traz `targetSdk` 37; o workflow mostra-o no manifesto.
- **`applicationId`** (`io.github.nisapt.mister`, em `app/capacitor.config.json`): fica **para sempre** depois do 1.º envio.
- **16 KB:** o workflow verifica as bibliotecas nativas de 64 bits; confirma também no relatório da Play Console depois do envio.
- **Tamanho:** verifica o tamanho do `.aab` (limite de 200 MB na base; o jogo leva sons, imagens e `intro.mp4`).
