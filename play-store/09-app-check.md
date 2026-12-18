# 9. App Check (anti-abuso)

O código já está pronto e **desligado**. Para ligar (só a Nelson tem acesso à consola):

1. **Chave reCAPTCHA v3:** https://www.google.com/recaptcha/admin → criar chave **v3**, domínios `nisapt.github.io` e `localhost` (a app Capacitor corre em `https://localhost`). Copiar a *chave do site* e a *chave secreta*.
2. **Firebase → App Check → Apps → Web →** registar com o fornecedor reCAPTCHA v3 e colar a chave secreta.
3. Pôr a chave do site em `firebase-config.js`: `appCheckKey: "..."` e publicar o site/app.
4. **Observar uns dias** em Firebase → App Check → Pedidos (verificados vs. não verificados). Para desenvolver, `appCheckDebug: true` imprime um token de depuração na consola do browser que se regista em App Check → Gerir tokens de depuração.
5. **Impor:** em App Check → Cloud Firestore → *Impor*; e nas funções criar `functions/.env` com `ENFORCAR_APPCHECK=1` e correr `firebase deploy --only functions`. (As funções de `conta.js`, depois de o PR de apagar conta fundir, ganham a mesma linha: `enforceAppCheck: require('./appcheck').ENF`.)

Nota: imposto cedo demais deixa de funcionar para quem ainda tem a versão antiga da app; impor só quando quase todos tiverem atualizado.
