# 7. Login Google e Firebase dentro de uma app TWA

**O que verifiquei no código** (`firebase-adapter.js`, `firebase-config.js`, `firestore.rules`) e **o que não consegui testar** (não tenho telemóvel Android aqui; só um teste real no teu aparelho o confirma).

## Como funciona hoje
- Firebase Auth versão web (10.12.2, "compat"), login com `signInWithPopup` e, se o browser bloquear popups, `signInWithRedirect` (`popupOrRedirect`). Já tem esse "plano B".
- `authDomain` = `mister---futebol.firebaseapp.com`. O jogo corre em `nisapt.github.io`, que já está nos domínios autorizados do Firebase (PENDENTE.md indica que é para confirmar).
- Base de dados: Firestore, com regras só para utilizadores com sessão (anónima ou Google).
- Dados guardados no aparelho em IndexedDB/localStorage.

## Numa TWA, o que muda
Uma TWA corre **dentro do Chrome** (mesmo motor, mesmos cookies e armazenamento que o Chrome do telemóvel, quando o Chrome é o browser escolhido), **não** é uma WebView isolada. Isso é bom: o Google **bloqueia** login OAuth em WebViews incorporadas, mas **permite** em Chrome/Custom Tabs, por isso o login Google deve ser aceite.

| Pergunta | Resposta |
|---|---|
| Preciso de SHA-256 no Firebase? | **Não.** O SHA-1/SHA-256 no Firebase serve para apps Android *nativas* com o SDK Android do Firebase. O Mister usa o SDK web, portanto não. O SHA-256 que importa é o do **assetlinks.json** (ver [01](01-gerar-aab.md)). |
| Domínios autorizados do Firebase | Têm de incluir o domínio onde a TWA abre (`nisapt.github.io` já devia estar). Se mudares para domínio próprio, **acrescenta-o** (Firebase → Authentication → Definições → Domínios autorizados). |
| Funciona `signInWithPopup`? | **Provável, mas não verificado.** Na TWA, `window.open` abre uma janela do Chrome (ou separador); funciona em muitos casos, noutros é bloqueado. O código cai para `signInWithRedirect` nesses casos. |
| E o `signInWithRedirect`? | Navega para `mister---futebol.firebaseapp.com`/Google e volta. Em TWA, ao sair do domínio verificado, o Chrome mostra temporariamente a barra de endereço (Custom Tab) e volta à app. **Risco conhecido:** browsers que bloqueiam armazenamento de terceiros podem fazer o resultado do redirect falhar quando `authDomain` é de outro domínio. Mitigação oficial do Firebase: servir `/__/auth/` no mesmo domínio ou usar um domínio próprio como `authDomain`. Só vale a pena fazer se o teste falhar. |
| Firestore dentro da TWA | Usa HTTPS/WebChannel normal; já tem `experimentalAutoDetectLongPolling`. Não espero problemas. |
| Notificações push | Desativadas (`vapidKey` vazia). Se ativares, a TWA precisa de `enableNotifications: true` e de ser testada. Não é necessário para a loja. |
| Offline | O service worker funciona na TWA. Mas com login obrigatório, **a primeira abertura precisa de internet** (o jogo avisa). |

## Teste recomendado (30 minutos, no teu telemóvel)
1. Gerar o APK de teste ([01](01-gerar-aab.md)), instalar.
2. Com a app aberta: Entrar com Google, escolher conta, gravar jogo, fechar a app, abrir de novo, confirmar que continua com sessão.
3. Abrir noutro aparelho/browser com a mesma conta e ver se o jogo aparece (isto é o item 5 do `PENDENTE.md`, "Testar o Firebase a sério", que ainda não foi feito).
4. Apagar conta (Opções → Conta) funciona? A Play exige.
5. Se aparecer a barra do Chrome no topo: o assetlinks não está certo (SHA-256 errado ou ficheiro não acessível).
6. Se o login falhar com "popup bloqueado"/ficar em branco depois do redirect: avisa-me e tratamos (domínio próprio ou proxy do `/__/auth`).

## O que ficou por verificar
- Funcionamento real do login Google na TWA (precisa de aparelho Android).
- Se `nisapt.github.io` está mesmo nos domínios autorizados do Firebase (precisa da tua consola).
- Se existe o repositório `nisapt.github.io` para o assetlinks.
