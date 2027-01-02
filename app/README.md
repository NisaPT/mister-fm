# Mister – app Android (Capacitor)

A app embrulha o jogo web (`../index.html`) numa app Android nativa para ter **anúncios recompensados (AdMob + consentimento UMP)**, a **compra única «sem anúncios» (Play Billing)** e a **entrada Google nativa**. O jogo continua a ser uma só base de código: o que muda na app deteta-se com `Capacitor.isNativePlatform()`.

## v1 SEM loja de Ouro e SEM anúncios (v183)
A 1.ª versão da Play Store sai **sem loja, sem compras e sem anúncios**, para testar a adesão. O que mudou:
- `app/variante.json` tem `loja: false`: o `prepare-www.js` põe `loja: false` no `firebase-config.js` do pacote e o jogo esconde Loja, saldo de Ouro, Recompensas/vídeos, «sem anúncios» e a cobrança de Ouro nas contratações (ver `LOJA` em `src/ui.js`). O site (web) não muda. Para ver a variante no browser: `?loja=0`.
- O pacote **já não leva** `@capacitor-community/admob` nem `@capgo/native-purchases` (sem SDK de anúncios e sem permissão de faturação). O `patch-android.js` não põe o ID do AdMob.
- Por isso, **na Play Console** a ficha pode declarar «sem anúncios» e sem compras na app (a Marta ajusta as declarações). Não criar produtos nem bloco AdMob para esta versão.
- Servidor (Hugo, só com o sim do Nelson): para as contratações no Mundo Livre também serem grátis, pôr `MUNDO_SEM_OURO=1` em `functions/.env` e publicar só `mundoPasso`/funções do mundo (`firebase deploy --only functions`). Sem a variável tudo fica como estava (cobra Ouro). Para a loja voltar, tirar a variável.
- O resto do servidor: nada a mudar nem a publicar. As funções de compras/anúncios/bónus ficam como estão (os clientes v1 nunca as chamam; sem produtos na Play e sem `ADMOB_AD_UNIT`, `confirmarOuro`/`confirmarSemAnuncios` e `admobSSV` recusam tudo).
- **Voltar a ter loja e anúncios (atualização futura):** `loja: true` em `variante.json`, `npm install @capacitor-community/admob@^8.5.1 @capgo/native-purchases@^9.0.1 --legacy-peer-deps`, e seguir os passos abaixo (AdMob, produtos da Play, SSV).

## Preparar (uma vez) — precisa de Node 24 (exigência do Capacitor 9), JDK 21 e Android Studio/SDK
```
cd app
npm install --legacy-peer-deps
npm run android:init      # gera app/android (não vai para o git), copia o jogo e sincroniza
npm run android:debug     # APK de teste em android/app/build/outputs/apk/debug
```
Verificado a 18/12/2026 (Node 24.24, JDK 21, SDK com `platforms;android-37.0` e `build-tools;37.0.0`): o APK de depuração e o `.aab` compilam; `targetSdk`/`compileSdk` = 37 (≥ 36 exigido pela Google). Defina `ANDROID_HOME` antes de compilar. Se voltar a ligar o AdMob, use `@capacitor-community/admob` ≥ 9 (a 8.x não compila com o Gradle plugin 9 do Capacitor 9). O `.aab` sai sem assinatura: assine-o com a chave de envio (`jarsigner`) ou configure o `signingConfig` fora do repositório.

Depois de mudar o jogo: `cd src && python3 build.py` (na raiz) e `npm run android:sync` aqui.

## Passos que só a Nelson pode fazer
1. **Firebase → Authentication → Definições → Domínios autorizados:** acrescentar `localhost` (a app corre em `https://localhost`).
2. **Firebase → Definições do projeto → Adicionar app Android** com o pacote `io.github.nisapt.mister` e o **SHA-1 e SHA-256** do certificado (de depuração e, depois, o de «Play App Signing»). Descarregar `google-services.json` para `app/android/app/`. Sem isto a entrada Google nativa falha («FirebaseAuthentication plugin is not implemented on android»): o `patch-android.js` (v186) pára com erro se o ficheiro faltar (ou lê-o da variável `GOOGLE_SERVICES_JSON`, usada pelo workflow com o segredo do mesmo nome) e liga `rgcfaIncludeGoogle` no `variables.gradle`.
3. **AdMob** (admob.google.com): criar a app Android e **um bloco de anúncios recompensados**. Pôr o ID da app em `admob.json` e o ID do bloco em `firebase-config.js` (`admob.rewardedId`, e `testing: false`). Ligar `app-ads.txt` ao site do programador, se a Google o pedir.
4. **Play Console:** criar o produto **«Compra única» com o ID `sem_anuncios`** (preço à escolha), ativar o produto, e em **Configuração → Acesso à API** ligar a conta de serviço das Cloud Functions (`<projeto>@appspot.gserviceaccount.com`) com a permissão «Ver informações financeiras / Gerir encomendas», para o servidor poder confirmar compras.
5. **Assinar:** criar o keystore de envio (ver `../play-store/01-gerar-aab.md`), nunca no repositório; `npm run android:bundle` gera o `.aab`.
6. **Declarações da Play Console:** «Contém anúncios: sim»; segurança dos dados (identificador de publicidade, compras); política de privacidade (`privacidade.html`). 

## Vídeos recompensados (v162): o que o Nelson/Hugo tem de configurar
O servidor conta e credita os vídeos (dia de Lisboa) e só aceita um vídeo depois da **verificação do lado do servidor (SSV) do AdMob** (`functions/anuncios.js`). Sem isto as recompensas por vídeo não funcionam em produção.
1. **Publicar as funções** (Hugo, ver skill `firebase-mister`): `firebase deploy --only functions,firestore:rules`. Novas funções: `anuncioEstado`, `anuncioPedir`, `anuncioReclamar`, `admobSSV` (HTTP) e `anunciosLimpar` (agendada). Pede o URL da `admobSSV` na consola Firebase → Functions (algo como `https://europe-west1-<projeto>.cloudfunctions.net/admobSSV`; se a consola mostrar um URL `run.app`, usa esse).
2. **AdMob → Blocos de anúncios → o bloco recompensado → Editar → «Verificação do lado do servidor» → ativar** e colar o URL da `admobSSV`. Usar o botão «Testar URL» da AdMob (deve dar 200). Não pôr «dados de recompensa» fixos: o jogo envia o ID do utilizador e o código do pedido sozinho.
3. **Obrigatório:** em `functions/.env` pôr `ADMOB_AD_UNIT=<parte numérica do ID do bloco>` (o número a seguir à barra em `ca-app-pub-XXXX/NNNN`). **Sem esta variável o `admobSSV` recusa tudo** (falha fechada, 503) e nenhum vídeo é creditado.
4. **IDs reais:** `admob.json` (ID da app) e `firebase-config.js` (`admob.rewardedId`, `testing: false`). Com IDs de TESTE os vídeos não chamam o nosso servidor (o bloco não é nosso). Para experimentar o fluxo completo: `ANUNCIOS_TESTE_UIDS=<uid da conta de teste>` em `functions/.env` (só esses uids passam sem SSV), publicar, testar, e **tirar a variável** antes de lançar.
5. **Regras de produção (já no código):** dinheiro = 15% da TV semanal do clube, mín. 500 € e máx. 20 000 €, 3 por dia (2 no Mundo Livre, onde o dinheiro entra no próximo dia de jogo); 1 Ouro por dia (1.º vídeo do dia, só com conta Google, fora das salas), dentro do teto global de Ouro grátis (1000 por janela de 50 dias, `functions/ouro-gratis.js`); bónus +10% ataque/defesa só a solo (3 por dia). Salas: só dinheiro. Quem tem a compra «sem anúncios» recebe o mesmo sem ver o vídeo.
6. **Consentimento (RGPD):** o jogo mostra o formulário UMP da Google antes do 1.º anúncio. Na AdMob → Privacidade e mensagens, criar e **publicar** a mensagem de consentimento do RGPD (EEE e Reino Unido) e ligar a mensagem «Opções de privacidade»; sem mensagem publicada o formulário não aparece.
7. **Menores e conteúdo dos anúncios (Sofia):** o jogo pede anúncios **não personalizados a todos** (`npa`) e não usa filtro de idade. Na AdMob → Bloquear controlos: bloquear as categorias **apostas e casinos, encontros/namoro e álcool** (e outras sensíveis), e pôr a **classificação máxima de anúncios em PG/T**. O manifesto precisa da permissão `com.google.android.gms.permission.AD_ID` (o plugin do AdMob já a traz; confirmar no `AndroidManifest.xml` gerado). Publicar `app-ads.txt` no site do programador.
8. **Custos e abuso (Hugo):** o `admobSSV` é público: está limitado a 5 instâncias e a atualização das chaves da Google a 1 por minuto. Criar um **alerta de orçamento** no Google Cloud (Faturação → Orçamentos e alertas) e um alerta no registo para `ADS_ALERTA` e `MUNDO_ALERTA`.
9. **Lista do Hugo antes e depois de cada deploy:** `ADMOB_AD_UNIT` definido; `ANUNCIOS_TESTE_UIDS` **ausente** (antes e depois do deploy); SSV ativo no bloco; mensagem de consentimento publicada; teste «Testar URL» da AdMob a dar 200.
10. **Reembolsos:** a compra «sem anúncios» é confirmada de novo na Google Play no máximo 1 vez por dia, quando a conta pede um vídeo sem ver anúncio; se tiver sido reembolsada, a conta volta a precisar do vídeo (e do SSV). Precisa da mesma conta de serviço da API da Play (passo 4 acima).
11. **Play Console:** «Contém anúncios: sim» e Segurança dos dados com o ID de publicidade (ver `../play-store/02-checklist-play-console.md`). Atualizar também `app-ads.txt`.

## Testar sem gastar
- `admob.json` e `firebase-config.js` vêm com os **IDs de teste** da Google: os anúncios aparecem marcados «Test Ad».
- Compras: adicionar a conta de teste em Play Console → Configuração → Testadores de licença e usar uma faixa de teste interno.
