# Mister na Play Store (preparação, nada foi publicado)

Esta pasta contém **só documentação, textos e imagens**. Não altera o jogo, o `index.html`, o `sw.js`, nem o fluxo de publicação no GitHub Pages. Podes continuar a jogar, alterar e melhorar o jogo como até aqui; o código do jogo é um só (`index.html`/`src`); a app Android (Capacitor, pasta `app/`) leva uma cópia dele dentro do pacote, por isso **cada atualização do jogo só chega aos jogadores Android com um novo `.aab` na Play**.

## Ordem sugerida
| # | Ficheiro | Para quê |
|---|---|---|
| 1 | [01-gerar-aab.md](01-gerar-aab.md) | Gerar o ficheiro `.aab` assinado (workflow do GitHub), segredos e chave de assinatura |
| 2 | [02-checklist-play-console.md](02-checklist-play-console.md) | Conta, testes fechados, Segurança dos dados, classificação etária, API alvo |
| 3 | [03-politica-de-privacidade.md](03-politica-de-privacidade.md) (+ `.html`) | Rascunho da política de privacidade |
| 4 | [04-textos-da-loja.md](04-textos-da-loja.md) | Título, descrições curta e longa (PT e EN) |
| 5 | [05-recursos-graficos.md](05-recursos-graficos.md) + `graficos/` | Ícone, imagem de destaque e capturas já geradas |
| 6 | [06-marcas-registadas.md](06-marcas-registadas.md) | Risco de nomes reais de clubes e jogadores, com recomendação |
| 7 | [07-login-google-e-firebase-na-twa.md](07-login-google-e-firebase-na-twa.md) | Login Google nativo e Firebase na app Capacitor, e o que configurar |
| 8 | [08-compras-na-app.md](08-compras-na-app.md) | Ouro Mister e loja: o que já existe (modo de teste) e o que falta para o Play Billing |

`twa-manifest.json` e `assetlinks.exemplo.json` são **obsoletos** (vinham da ideia antiga de TWA; a app é Capacitor) e não se usam. `.gitignore` impede que chaves e `.aab` sejam commitados por engano.

## Decisões que só tu podes tomar (resumo)
1. **Segredos do GitHub e keystore** (ver 01, secção 1): sem eles o workflow não gera o `.aab` assinado.
2. **Nomes reais de clubes e jogadores** (ver 06): é o maior risco de a app ser rejeitada ou removida.
3. **Login só com Google** (ver 07): quem revê a app na Google precisa de conseguir entrar.
