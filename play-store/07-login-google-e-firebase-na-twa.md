# 7. Login Google e Firebase dentro da app Android (Capacitor)

> O nome do ficheiro ficou (`...-na-twa`) para não partir ligações, mas a app **não é uma TWA**: é uma app **Capacitor** (`app/`), com o jogo dentro do pacote e o login Google **nativo**. O conteúdo antigo sobre TWA/assetlinks foi retirado.

## Como funciona
- O jogo corre numa WebView do Capacitor em `https://localhost` (servido do pacote). O plugin `@capacitor-firebase/authentication` faz o login Google **nativo** (`skipNativeAuth`); o Firebase Auth web recebe depois a credencial. Não há popups nem redirects, por isso as limitações do Google para login OAuth em WebViews não se aplicam.
- O `app/scripts/patch-android.js` liga `rgcfaIncludeGoogle` no `variables.gradle` e **pára com erro** se faltar `google-services.json` (ou lê-o do segredo `GOOGLE_SERVICES_JSON`). Sem ele aparece «FirebaseAuthentication plugin is not implemented on android».
- App Check com Play Integrity (`appCheckPlayIntegrity: true`, `appCheckDebug: false`). Ver [09](09-app-check.md).
- Firestore usa HTTPS/WebChannel normal (com `experimentalAutoDetectLongPolling`).
- Avisos: só notificações locais (sem push/FCM). O jogo deve pedir a permissão `POST_NOTIFICATIONS` (Android 13+) com contexto.

## O que configurar (só o Nelson, nas consolas)
| Onde | O quê |
|---|---|
| Firebase → Definições do projeto → Adicionar app Android | Pacote `io.github.nisapt.mister` + **SHA-1 e SHA-256** da chave de depuração, da de envio e (depois do 1.º envio) da do **Play App Signing**. Descarregar o `google-services.json` → segredo `GOOGLE_SERVICES_JSON` |
| Firebase → Authentication → Domínios autorizados | Acrescentar `localhost` (e manter `nisapt.github.io` para o site) |
| Play Console → Integridade da app | Ligar o Play Integrity ao projeto Firebase; depois Firebase → App Check → registar o Play Integrity |
| Google Cloud → Credenciais | Restringir a `apiKey` (ver [10](10-lista-seguranca-hugo.md)) |

## Teste recomendado (num telemóvel/tablet ou emulador, horizontal)
1. Instalar o APK de teste (workflow «App Android (APK de teste)») ou o AAB (via `bundletool`).
2. Entrar com Google, gravar, fechar e abrir de novo: a sessão continua.
3. Abrir noutro aparelho com a mesma conta e ver o jogo aparecer.
4. Apagar conta (Opções → Conta) funciona (a Play exige).
5. Confirmar em Firebase → App Check → Pedidos que os pedidos da app aparecem como verificados.
6. Revisão da Play: «Acesso à app» exige uma conta de teste utilizável; o login é só Google (decisão do Nelson, ver [02](02-checklist-play-console.md)).

## Por verificar
Login real num aparelho Android, domínios autorizados e SHA nas consolas (precisam do Nelson), e o comportamento em tablets (Android 16+ ignora o bloqueio de orientação em ecrãs grandes).
