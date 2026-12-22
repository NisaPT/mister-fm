# 10. Lista de segurança antes do lançamento (para o Hugo; só a Nelson tem as consolas)

Vem da auditoria da Sofia (B4, B5, B6, M4). Nada disto muda o código; são passos de consola e de ambiente.

## Antes do primeiro deploy de produção
- [ ] `functions/.env`: `ADMOB_AD_UNIT` definido, `BONUS_PEPPER` definido (texto aleatório longo, guardado num sítio seguro, **nunca mudar depois**), `ANUNCIOS_TESTE_UIDS` **ausente**, `BONUS_SEM_APPCHECK` **ausente**.
- [ ] `firebase-config.js`: `admob.testing: false`, `admob.rewardedId` com o bloco real; `app/admob.json` com o ID real da app. Hoje vêm com IDs de teste.
- [ ] **TTL de 12 meses** (campo `expira`) nos grupos `bonus_aparelhos`, `bonus` e `bonus_revisao` (comandos em `09-app-check.md`).
- [ ] **Alerta de orçamento no plano Blaze** (skill `firebase-mister`). É o travão de custos contra abusos de armazenamento.
- [ ] **Restringir a `apiKey` do Firebase** no Google Cloud → APIs e serviços → Credenciais: aplicações Android (`io.github.nisapt.mister` + SHA-1 de depuração e o de «Play App Signing») e referrers HTTP do site. A chave é pública por desenho, mas assim fica presa à nossa app.
- [ ] App Check: seguir `09-app-check.md` (Play Integrity na app, reCAPTCHA v3 no site) e só impor depois de quase todos terem a versão nova.
- [ ] Publicar regras e funções: `firebase deploy --only firestore:rules,functions`. As regras novas (v167) exigem a versão v167 da app para criar salas (a versão antiga grava as partes antes da sala e falha). **Publicar a app antes ou ao mesmo tempo das regras**, ou aceitar que criar sala falha para quem ainda tem a versão antiga.

## M4: anti-farm do bónus
O identificador do aparelho é o ID de instalação do Firebase (muda ao desinstalar). Com Play Integrity ativo (`09-app-check.md`) cada pedido já vem de uma app e aparelho legítimos, o que encarece o abuso. Falta, e **não está feito**: ler o veredicto de Play Integrity no servidor no passo «a» do bónus para ligar o bónus ao aparelho real (decisão de desenho com o Pedro). Até lá: manter a revisão humana (`bonus_revisao`) e o teto global de Ouro grátis.

## B5: dependências
- `npm audit --omit=dev` em `functions/`: 8 avisos **moderados**, todos transitivos de `firebase-admin` (`@google-cloud/storage`, `retry-request`, `teeny-request`). Não há correção sem atualizar o `firebase-admin` para outra versão maior; fica para a revisão da Tânia e do Hugo.
- `app/`: o `npm audit` não correu (sem ficheiro de bloqueio; correr `npm install` em `app/` e depois `npm audit`). O Firebase JS está fixo em 10.12.2 na app e no site.

## B6: dados públicos no Modo Online
`mundo/{w}/clubes` e `classificacao` mostram `uid` e nome do treinador a qualquer conta com sessão. É público no jogo e a política de privacidade já diz que o nome de treinador é visível a todos. Não se muda.
