# Mister – app Android (Capacitor)

A app embrulha o jogo web (`../index.html`) numa app Android nativa para ter **anúncios recompensados (AdMob + consentimento UMP)**, a **compra única «sem anúncios» (Play Billing)** e a **entrada Google nativa**. O jogo continua a ser uma só base de código: o que muda na app deteta-se com `Capacitor.isNativePlatform()`.

## Preparar (uma vez) — precisa de Node 24 (exigência do Capacitor 9), JDK 21 e Android Studio/SDK
```
cd app
npm install --legacy-peer-deps
npm run android:init      # gera app/android (não vai para o git), copia o jogo e sincroniza
npm run android:debug     # APK de teste em android/app/build/outputs/apk/debug
```
Depois de mudar o jogo: `cd src && python3 build.py` (na raiz) e `npm run android:sync` aqui.

## Passos que só a Nelson pode fazer
1. **Firebase → Authentication → Definições → Domínios autorizados:** acrescentar `localhost` (a app corre em `https://localhost`).
2. **Firebase → Definições do projeto → Adicionar app Android** com o pacote `io.github.nisapt.mister` e o **SHA-1 e SHA-256** do certificado (de depuração e, depois, o de «Play App Signing»). Descarregar `google-services.json` para `app/android/app/`. Sem isto a entrada Google nativa falha.
3. **AdMob** (admob.google.com): criar a app Android e **um bloco de anúncios recompensados**. Pôr o ID da app em `admob.json` e o ID do bloco em `firebase-config.js` (`admob.rewardedId`, e `testing: false`). Ligar `app-ads.txt` ao site do programador, se a Google o pedir.
4. **Play Console:** criar o produto **«Compra única» com o ID `sem_anuncios`** (preço à escolha), ativar o produto, e em **Configuração → Acesso à API** ligar a conta de serviço das Cloud Functions (`<projeto>@appspot.gserviceaccount.com`) com a permissão «Ver informações financeiras / Gerir encomendas», para o servidor poder confirmar compras.
5. **Assinar:** criar o keystore de envio (ver `../play-store/01-gerar-aab.md`), nunca no repositório; `npm run android:bundle` gera o `.aab`.
6. **Declarações da Play Console:** «Contém anúncios: sim»; segurança dos dados (identificador de publicidade, compras); política de privacidade (`privacidade.html`). 

## Vídeos recompensados (v162): o que o Nelson/Hugo tem de configurar
O servidor conta e credita os vídeos (dia de Lisboa) e só aceita um vídeo depois da **verificação do lado do servidor (SSV) do AdMob** (`functions/anuncios.js`). Sem isto as recompensas por vídeo não funcionam em produção.
1. **Publicar as funções** (Hugo, ver skill `firebase-mister`): `firebase deploy --only functions,firestore:rules`. Novas funções: `anuncioEstado`, `anuncioPedir`, `anuncioReclamar`, `admobSSV` (HTTP) e `anunciosLimpar` (agendada). Pede o URL da `admobSSV` na consola Firebase → Functions (algo como `https://europe-west1-<projeto>.cloudfunctions.net/admobSSV`; se a consola mostrar um URL `run.app`, usa esse).
2. **AdMob → Blocos de anúncios → o bloco recompensado → Editar → «Verificação do lado do servidor» → ativar** e colar o URL da `admobSSV`. Usar o botão «Testar URL» da AdMob (deve dar 200). Não pôr «dados de recompensa» fixos: o jogo envia o ID do utilizador e o código do pedido sozinho.
3. **Opcional (reforço):** em `functions/.env` pôr `ADMOB_AD_UNIT=<parte numérica do ID do bloco>` (o número a seguir à barra em `ca-app-pub-XXXX/NNNN`); o servidor passa a rejeitar chamadas de outros blocos.
4. **IDs reais:** `admob.json` (ID da app) e `firebase-config.js` (`admob.rewardedId`, `testing: false`). Até lá ficam os IDs de TESTE da Google e **os vídeos de teste não chamam o nosso servidor** (o bloco de teste não é nosso): para experimentar o fluxo completo com anúncios de teste, pôr `ANUNCIOS_TESTE=1` em `functions/.env`, publicar, testar, e **voltar a tirar** antes de lançar (com isso ligado o servidor aceita pedidos sem SSV).
5. **Regras de produção (já no código):** dinheiro = 10% da TV semanal do clube, mín. 5 000 € e máx. 25 000 €, 3 por dia (2 no Mundo Livre, onde o dinheiro entra no próximo dia de jogo); 1 Ouro por dia (1.º vídeo do dia, só com conta Google, fora das salas), dentro do teto global de Ouro grátis (1000 por janela de 50 dias, `functions/ouro-gratis.js`); bónus +10% ataque/defesa só a solo (3 por dia). Salas: só dinheiro. Quem tem a compra «sem anúncios» recebe o mesmo sem ver o vídeo.
6. **Consentimento (RGPD):** o jogo mostra o formulário UMP da Google antes do 1.º anúncio. Na AdMob → Privacidade e mensagens, criar e **publicar** a mensagem de consentimento do RGPD (EEE e Reino Unido) e ligar a mensagem «Opções de privacidade»; sem mensagem publicada o formulário não aparece.
7. **Play Console:** «Contém anúncios: sim» e Segurança dos dados com o ID de publicidade (ver `../play-store/02-checklist-play-console.md`). Atualizar também `app-ads.txt`.

## Testar sem gastar
- `admob.json` e `firebase-config.js` vêm com os **IDs de teste** da Google: os anúncios aparecem marcados «Test Ad».
- Compras: adicionar a conta de teste em Play Console → Configuração → Testadores de licença e usar uma faixa de teste interno.
