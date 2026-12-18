# 8. Compras na app (Ouro Mister) com Play Billing

**Estado (v146):** a estrutura existe (saldo, loja, pacotes, servidor), mas só em **modo de teste**. Nenhum pagamento real está ligado e os preços são provisórios.

## O que já existe
- **Ouro Mister**: moeda premium da conta, distinta do dinheiro do clube (M€).
- Ecrã **Loja** (menu Mundo → Loja; Opções do Jogo → Loja) com saldo, 4 pacotes e uma zona "Itens" vazia.
- Saldo no Firestore em `wallets/{uid}`; as regras (`firestore.rules`) só deixam o dono **ler**. Quem escreve são as Cloud Functions de `functions/loja.js`: `comprarOuroTeste`, `gastarOuro` (catálogo `ITENS` ainda vazio), `apagarCarteira` (chamada ao apagar a conta). Cada alteração fica em `wallets/{uid}/ledger`.
- Sem sessão Google (convidado) há um saldo de teste só no aparelho (`mfm_gold_test`).

## Pacotes provisórios (a confirmar)
| Pacote | Ouro | Preço |
|---|---|---|
| ouro_100 | 100 | 0,99 € |
| ouro_550 | 550 (+10%) | 4,99 € |
| ouro_1200 | 1 200 (+20%) | 9,99 € |
| ouro_2600 | 2 600 (+30%) | 19,99 € |

Têm de bater em `PACKS` (`src/ui.js`) e `PACOTES` (`functions/loja.js`). Na Play Console os IDs dos produtos serão estes mesmos.

## Itens da Loja (v148, preços provisórios em Ouro Mister)
| Item | Ouro |
|---|---|
| Promoção a Mestre (Lendário com qualidade máxima → Mestre) | 3000 |
| Pack de evolução S / M / L (100 / 300 / 1000 pontos) | 60 / 150 / 450 |
| Pack Comum / Raro / Épico / Lendário (3 jogadores, 1 garantido da classe) | 40 / 150 / 500 / 1800 |

Têm de bater em `SHOP_ITEMS` (`src/ui.js`) e `ITENS` (`functions/loja.js`). Se a Loja mostrar probabilidades (exigência da Play Store para packs aleatórios): nos packs, 1 carta é da classe e as outras 2 são da classe (35%) ou da anterior (65%).

## Testar sem pagamento real
1. **Convidado**: abrir o jogo, Loja, tocar num pacote (saldo local).
2. **Com conta + servidor**: `firebase deploy --only functions,firestore:rules` e pôr `LOJA_MODO_TESTE=1` nas funções (ou usar o Firebase Emulator, onde fica ligado sozinho). **Em produção deixar desligado**, senão qualquer pessoa pode encher o saldo.
3. **Fluxo real da Google**: só com conta de programador, app em teste interno e "testadores de licença" na Play Console (compram sem cobrança).

## O que falta para ligar o Play Billing (só depois de o Nelson dizer que sim)
1. `twa-manifest.json`: `"features": { "playBilling": { "enabled": true } }`, `bubblewrap update`, `bubblewrap build`, novo `.aab` ([documentação](https://developer.chrome.com/docs/android/trusted-web-activity/receive-payments-play-billing)).
2. Play Console: perfil de pagamentos, produtos **consumíveis** com os IDs acima, preços por país.
3. Cliente (`SHOPAPI.buy` em `ui.js`): `getDigitalGoodsService('https://play.google.com/billing')`, `PaymentRequest`, enviar o `purchaseToken` ao servidor.
4. Servidor: nova função que confirma o token na Google Play Developer API, **reconhece** a compra (senão é reembolsada ao fim de 3 dias), credita com `mexer()` e consome. Guardar o token para não creditar duas vezes.
5. Remover `SHOP_TEST` e a função `comprarOuroTeste`; no site (fora da app Android) mostrar a loja sem compra.
6. Play Console: declarar compras na app, classificação etária e, se houver sorteios, mostrar as probabilidades.
