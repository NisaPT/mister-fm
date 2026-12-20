# 9. App Check (anti-abuso)

O código já está pronto e **desligado** (só passa a valer quando a consola for configurada). Há dois caminhos, conforme onde o jogo corre:

| Onde | Fornecedor | Chave no código |
|---|---|---|
| **App Android** (Capacitor, Play Store) | **Play Integrity** (v167) | nenhuma; `appCheckPlayIntegrity: true` em `firebase-config.js` (já é o valor por omissão) |
| **Site / PWA** | reCAPTCHA v3 | `appCheckKey` em `firebase-config.js` |

O reCAPTCHA v3 **não serve** para a app Android (corre numa WebView e é fácil de simular). Na app, o jogo pede o token ao plugin nativo `@capacitor-firebase/app-check` (Play Integrity) e entrega-o ao SDK web como fornecedor personalizado (`firebase-adapter.js`). Tanto o Firestore como as funções aceitam os dois tipos de token.

## A. App Android: Play Integrity (para o Hugo; só a Nelson tem acesso às consolas)
1. **Play Console → a app → Teste e lançamento → Integridade da app (App integrity) → API Play Integrity:** ligar a **API Play Integrity** e associar o **projeto Google Cloud do Firebase** (`mister---futebol`). Sem esta associação a Play Integrity não devolve veredictos.
2. **Firebase → Definições do projeto → a app Android** (`io.github.nisapt.mister`): confirmar que o **SHA-256** do certificado de «Play App Signing» está registado (Play Console → Integridade da app → Assinatura da app → «Certificado da chave de assinatura da app»). Sem o SHA-256 certo o token não é aceite.
3. **Firebase → App Check → Apps → app Android → Play Integrity → Registar.** Prazo de validade do token: o valor por omissão (1 hora) serve.
4. **Reconstruir a app** (`npm install` em `app/` traz o plugin novo; depois `npm run android:sync` e o AAB). A versão que sai já pede o token.
5. **Observar uns dias** em Firebase → App Check → Pedidos (verificados vs. não verificados). Só deve haver «não verificados» de versões antigas da app.
6. Para desenvolver num aparelho/emulador (que não passa na Play Integrity): `appCheckDebug: true` em `firebase-config.js` **só na build de teste**; o token de depuração aparece no `adb logcat | grep DebugAppCheckProvider` e regista-se em App Check → Gerir tokens de depuração. **Nunca** publicar com `appCheckDebug: true`.

## B. Site: reCAPTCHA v3
1. **Chave reCAPTCHA v3:** https://www.google.com/recaptcha/admin → criar chave **v3**, domínio `nisapt.github.io` (e `localhost` só para desenvolver). Copiar a *chave do site* e a *chave secreta*.
2. **Firebase → App Check → Apps → Web →** registar com o fornecedor reCAPTCHA v3 e colar a chave secreta.
3. Pôr a chave do site em `firebase-config.js`: `appCheckKey: "..."` e publicar o site.

## C. Impor (só depois de quase todos terem atualizado a app)
1. Firebase → App Check → **Cloud Firestore → Impor**.
2. Nas funções: `functions/.env` com `ENFORCAR_APPCHECK=1` e `firebase deploy --only functions`. (`apagarConta` fica de fora de propósito: quem perdeu o acesso ao aparelho tem de conseguir apagar a conta.)
3. Ordem segura: publicar a nova app → esperar que os pedidos «não verificados» desçam → impor.

Nota: imposto cedo demais deixa de funcionar para quem ainda tem a versão antiga da app; impor só quando quase todos tiverem atualizado.

## Bónus de boas-vindas (v161): App Check é obrigatório
As funções `bonusTutorial` e `sortearOuroCaixa` (functions/bonus.js) **não pagam nada** se o pedido não trouxer um token App Check válido, mesmo antes de impores. Por isso, antes do lançamento:
1. Faz os passos 1 a 3 acima (chave reCAPTCHA v3, registo da app Web no App Check, `appCheckKey` em `firebase-config.js`). Sem isto ninguém recebe o bónus nem o Ouro das caixas.
2. Para a app Android (TWA/Capacitor), confirma em App Check → Pedidos que os pedidos aparecem como «verificados».
3. Impõe também nas funções: `functions/.env` com `ENFORCAR_APPCHECK=1` e `firebase deploy --only functions`.
4. **TTL de 12 meses** (privacidade): na consola do Firestore → Time-to-live → criar política para o campo `expira` nos grupos de coleções `bonus_aparelhos`, `bonus` e `bonus_revisao`. (Ou: `gcloud firestore fields ttls update expira --collection-group=bonus_aparelhos --enable-ttl`, e o mesmo para `bonus` e `bonus_revisao`.)
5. Opcional: `BONUS_PEPPER=<texto aleatório longo>` em `functions/.env` (segredo extra no hash do aparelho). Não o mudes depois de lançar: os hashes antigos deixariam de coincidir.
6. **Revisão humana** dos 60 Ouro retidos: Firestore → coleção `bonus_revisao` (lista de contas retidas e o motivo). Para pagar, abre `bonus/{uid}` e cria o campo `decisao` = `libertar`; para recusar, `recusar`. A função `bonusRevisao` aplica às 06:00 (Lisboa).

### Para o Hugo: três coisas obrigatórias antes do lançamento (bónus v161)
1. **TTL de 12 meses** ativo nas coleções `bonus_aparelhos`, `bonus` e `bonus_revisao` (campo `expira`). Sem isto os hashes ficam para sempre, contra o que a política promete.
2. **`BONUS_PEPPER`** definido em `functions/.env` (texto aleatório longo, guardado num sítio seguro) **antes do primeiro deploy de produção** e nunca mudado depois. Sem pepper o hash do aparelho é só SHA-256 do identificador.
3. **`BONUS_SEM_APPCHECK` nunca definido em produção.** Só serve para testes no emulador; com ele, a app sem App Check recebe bónus e Ouro das caixas.

Limites do Ouro das caixas (servidor, a rever pelo Pedro): 2 por dia e 6 por 7 dias por conta, 300 Ouro vitalício por conta e por aparelho, 3 por dia por aparelho, e o teto global de 1000 Ouro grátis em 50 dias (`functions/ouro-gratis.js`). Só contas com a parte A feita e sem retenção. Parte B: 7 dias, 10 jornadas, 3 dias distintos com presença no Mundo Livre e 20 ações aceites.
