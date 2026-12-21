# 8. Compras na app (Ouro Mister) com Play Billing

**Estado (v1):** a Loja está ligada (`FEATURES.shop`). O Ouro Mister compra-se com o Google Play **na app Android (Capacitor)**, o servidor confirma cada compra na Google Play Developer API antes de creditar, e não há Ouro grátis sem conta.

## Como funciona
1. Entra com a conta Google no jogo (sem conta não há Ouro nem compras).
2. Loja → toca num pacote → paga no Google Play (`NativePurchases.purchaseProduct`, sem reconhecer automaticamente).
3. O jogo envia o `purchaseToken` a `confirmarOuro` (`functions/loja.js`): confirma na API (`purchaseState` = paga), credita o Ouro **uma só vez por token** (`compras/{sha256(token)}`) e escreve no `ledger`.
4. Só depois o jogo consome a compra (`consumePurchase`), para se poder comprar outra vez. Se a app fechar a meio, ao abrir a Loja o jogo recupera as compras por creditar (o mesmo token nunca credita duas vezes).
5. Gastar Ouro continua a ser `gastarOuro` (o custo vem do servidor). Os packs mostram as probabilidades.

## O que só tu podes fazer na Play Console
1. Criar o **perfil de pagamentos** e aceitar os acordos (Play Console → Configuração → Perfil de pagamentos).
2. Criar os produtos (Monetizar → Produtos → **Produtos na app**), todos **geridos / consumíveis**, estado **Ativo**, com estes IDs exatos:

| ID do produto | Ouro | Preço sugerido (EUR, com IVA) |
|---|---|---|
| `ouro_100` | 100 | 0,99 € |
| `ouro_550` | 550 (+10%) | 4,99 € |
| `ouro_1200` | 1 200 (+20%) | 9,99 € |
| `ouro_2600` | 2 600 (+30%) | 19,99 € |
| `sem_anuncios` | (não é Ouro) compra única que tira os anúncios | 3,99 € |

   Os preços por país a Google converte sozinha; confirma-os. O jogo mostra o preço que o Google Play devolve.
3. **Acesso à API:** Play Console → Configuração → Acesso à API → ligar a conta de serviço do projeto Firebase (`<id>@appspot.gserviceaccount.com`) com permissão de «Ver informações financeiras» e «Gerir encomendas e subscrições». Sem isto o servidor não consegue confirmar compras (o jogador vê «Não consegui confirmar a compra»).
4. **Testadores de licença** (Configuração → Testes de licença): põe o teu email para comprares sem cobrança no teste interno.
5. Declarações: «Anúncios» (sim), «Compras na app» (sim), classificação etária (packs aleatórios: indica itens aleatórios pagos) e **Segurança dos dados** (compras, identificadores). Os packs mostram as probabilidades, como a política da Google exige. Anúncios: ver 02 (Anúncios e Segurança dos dados: ID de publicidade).
6. Depois de publicares as funções: `firebase deploy --only functions,firestore:rules`. **Não** uses `LOJA_MODO_TESTE`: a compra de teste foi removida.

## Itens da Loja (preços em Ouro Mister)
| Item | Ouro |
|---|---|
| Promoção a Mestre (Lendário com qualidade máxima → Mestre) | 3000 |
| Pack de evolução S / M / L (100 / 300 / 1000 pontos) | 60 / 150 / 450 |
| Pack Comum / Raro / Épico / Lendário (3 jogadores) | 40 / 150 / 500 / 1800 |

Probabilidades dos packs: o 1.º jogador é sempre da classe do pack; cada um dos outros 2 é da classe do pack com 35% e da classe abaixo com 65% (o Pack Comum dá 3 Comuns). Ids e custos têm de bater em `SHOP_ITEMS` (`src/ui.js`) e `ITENS` (`functions/loja.js`); os pacotes em `PACKS` e `PACOTES`.

## Limites conhecidos
- Reembolsos: se a Google reembolsar uma compra, o Ouro **não** é retirado automaticamente (falta ligar as notificações de reembolso da Google). Vê as encomendas na Play Console.
- Só funciona na app Android; no site a Loja abre mas diz que as compras só existem na app.
- Ao apagar a conta, a carteira e o registo de compras são apagados (confirma com o contabilista o prazo legal para guardar os registos de venda).

## v174: packs aleatórios retirados
Na v1 não há packs de jogadores (loot boxes): `FEATURES.packs = false` na app e `PACKS_ATIVOS = false` no servidor. Por isso, na Play Console, a declaração de itens aleatórios pagos fica «não». Para reativar: pôr ambos a `true`, rever os países permitidos (`PAISES_PACKS`) e ter parecer jurídico.
