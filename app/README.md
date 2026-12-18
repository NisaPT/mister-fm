# Mister – app Android (Capacitor)

A app embrulha o jogo web (`../index.html`) numa app Android nativa para ter **anúncios recompensados (AdMob + consentimento UMP)**, a **compra única «sem anúncios» (Play Billing)** e a **entrada Google nativa**. O jogo continua a ser uma só base de código: o que muda na app deteta-se com `Capacitor.isNativePlatform()`.

## Preparar (uma vez) — precisa de Node 24 (exigência do Capacitor 9), JDK 21 e Android Studio/SDK
```
cd app
npm install --legacy-peer-deps
npm run android:init      # gera app/android (não vai para o git), copia o jogo e sincroniza
npm run android:debug     # APK de teste em android/app/build/outputs/apk/debug
```
Verificado a 18/12/2026 (Node 24.24, JDK 21, SDK com `platforms;android-37.0` e `build-tools;37.0.0`): o APK de depuração e o `.aab` compilam; `targetSdk`/`compileSdk` = 37 (≥ 36 exigido pela Google). Defina `ANDROID_HOME` antes de compilar. `@capacitor-community/admob` tem de ser ≥ 9 (a 8.x não compila com o Gradle plugin 9 do Capacitor 9). O `.aab` sai sem assinatura: assine-o com a chave de envio (`jarsigner`) ou configure o `signingConfig` fora do repositório.

Depois de mudar o jogo: `cd src && python3 build.py` (na raiz) e `npm run android:sync` aqui.

## Passos que só a Nelson pode fazer
1. **Firebase → Authentication → Definições → Domínios autorizados:** acrescentar `localhost` (a app corre em `https://localhost`).
2. **Firebase → Definições do projeto → Adicionar app Android** com o pacote `io.github.nisapt.mister` e o **SHA-1 e SHA-256** do certificado (de depuração e, depois, o de «Play App Signing»). Descarregar `google-services.json` para `app/android/app/`. Sem isto a entrada Google nativa falha.
3. **AdMob** (admob.google.com): criar a app Android e **um bloco de anúncios recompensados**. Pôr o ID da app em `admob.json` e o ID do bloco em `firebase-config.js` (`admob.rewardedId`, e `testing: false`). Ligar `app-ads.txt` ao site do programador, se a Google o pedir.
4. **Play Console:** criar o produto **«Compra única» com o ID `sem_anuncios`** (preço à escolha), ativar o produto, e em **Configuração → Acesso à API** ligar a conta de serviço das Cloud Functions (`<projeto>@appspot.gserviceaccount.com`) com a permissão «Ver informações financeiras / Gerir encomendas», para o servidor poder confirmar compras.
5. **Assinar:** criar o keystore de envio (ver `../play-store/01-gerar-aab.md`), nunca no repositório; `npm run android:bundle` gera o `.aab`.
6. **Declarações da Play Console:** «Contém anúncios: sim»; segurança dos dados (identificador de publicidade, compras); política de privacidade (`privacidade.html`). 

## Testar sem gastar
- `admob.json` e `firebase-config.js` vêm com os **IDs de teste** da Google: os anúncios aparecem marcados «Test Ad».
- Compras: adicionar a conta de teste em Play Console → Configuração → Testadores de licença e usar uma faixa de teste interno.
