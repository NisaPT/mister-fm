# 6. Risco de marcas registadas e direitos de imagem

> **Atualização (v154):** nomes de clubes, estádios, ligas e taças substituídos por nomes alternativos (ver NOTAS.md, v154). Risco residual: as cores dos emblemas e a semelhança dos nomes.

> **Atualização (v128):** aplicada a opção B no jogo: os 4 plantéis reais foram retirados (jogadores passam a fictícios) e "UEFA", "FIFA", "Liga dos Campeões", "Liga Europa", "Liga Conferência" foram renomeados (Taça dos Campeões Europeus, Taça Europa, Taça Desafio; "Taça Intercontinental", "Mundial de Clubes", "Campeonato do Mundo"). Continuam nomes reais de clubes, estádios e das ligas nacionais (Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Liga Portugal): risco residual médio. A tabela abaixo descreve a situação **antes** desta alteração.

**Não sou advogado; isto é uma análise de risco prática, não aconselhamento jurídico.** Baseia-se no que está nos dados do jogo (`src/data.js`, `src/engine.js`, `src/ui.js`).

## O que o jogo contém hoje
| Elemento | Situação no código | Risco |
|---|---|---|
| **Nomes de clubes reais** (Portugal da 1.ª à 6.ª divisão, Inglaterra, Espanha, Itália, Alemanha, França; centenas) | Usados tal como são ("Benfica", "Real Madrid", "Barcelona"...) | **Médio**. Nomes de clubes são marcas registadas, mas usar nomes para identificar o clube, num jogo, é o que muitos jogos independentes fazem; ainda assim é onde mais reclamações aparecem |
| **Emblemas** | Não são os reais: o jogo desenha escudos genéricos com as cores do clube (`crest()` em `ui.js`) | **Baixo**. Bom ponto de partida. Não acrescentes emblemas reais |
| **Estádios reais** (San Siro, Santiago Bernabéu, Spotify Camp Nou...) | Nomes reais; alguns incluem patrocinadores (Allianz, Riyadh Air Metropolitano, Spotify) | Médio-baixo; nomes de patrocinadores são marca de terceiros |
| **Jogadores reais** | **Só 4 plantéis** com nomes, idades, nacionalidades e qualidade reais (Benfica, Porto, Sporting CP, Braga, ~100 pessoas; `realSquads` em `data.js`). Os restantes jogadores são gerados com nomes fictícios | **Médio-alto** nesses 4. Nome + classificação de desempenho de pessoas reais é a zona mais sensível (direitos de imagem/nome, dados pessoais) e a Google pode remover |
| **Competições**: "UEFA", "FIFA", "Liga dos Campeões", "Liga Europa", "Premier League", "La Liga", "Serie A", "Bundesliga", "Ligue 1", "Liga Portugal", "Taça de Portugal" | Aparecem em texto no jogo (UEFA ~12×, FIFA ~17×, "Liga dos Campeões" ~14×) | **Médio-alto** para UEFA/FIFA/Champions League (marcas muito protegidas), médio para ligas nacionais |
| Pessoas famosas (Messi, Ronaldo...) | Não encontrei: só aparecem como nomes próprios comuns em listas de nomes aleatórios | Baixo |

## O que diz a política da Google (resumo)
A política de **Propriedade intelectual** e a de **Falsificação de identidade** proíbem apps que usem indevidamente marcas ou conteúdo de terceiros, ou sugiram ligação oficial. A forma mais comum de problema é uma queixa do titular (clube, liga, UEFA) que leva à **remoção da app** ou aviso na conta. Um "aviso legal" não protege por si só. (Confirma o texto atual em support.google.com/googleplay/android-developer, política "Intellectual Property").

## Recomendação (do mais seguro ao menos seguro)
1. **Opção A, mais segura e recomendada para a Play Store:** uma *versão para a loja* com dados fictícios para clubes e ligas e sem os 4 plantéis reais ("Lisboa FC", "Liga Lusa", "Taça Europeia"...). Obriga a mexer nos dados do jogo (um interruptor de "modo loja" ou renomeação por tabela), o que **não fiz** porque pediste para não alterar o jogo. Pode ficar a PWA web com nomes reais e a app da loja com nomes neutros? Isso exigiria duas versões de dados, o que quebra a regra "PWA = fonte única"; por isso é decisão tua.
2. **Opção B, meio-termo:** manter nomes de clubes reais, mas (i) **retirar os 4 plantéis reais** (jogadores passam a fictícios, como os outros clubes), (ii) **retirar/renomear "UEFA", "FIFA", "Liga dos Campeões", "Liga Europa"** para nomes genéricos ("Taça dos Campeões Europeus"...), (iii) não usar nomes de clubes/ligas/jogadores no título, descrição, ícone nem capturas, (iv) aviso "sem ligação oficial" na descrição e na ajuda. Risco residual: queixa de um clube por causa do nome.
3. **Opção C, publicar tal como está:** risco real de remoção e possível aviso na conta de programador (que afeta futuras apps). Não recomendo.

Esta decisão influencia 04 (textos) e 05 (capturas). Quando decidires, trato da alteração no jogo numa tarefa à parte, para a web continuar igual até lá.

## Em qualquer opção
- Não uses "Football Manager" (marca da Sports Interactive/SEGA) nem "FIFA", "Champions League" no nome, descrição ou etiquetas.
- Verifica se "Mister" é registado como marca para jogos/software em Portugal/UE (pesquisa gratuita no INPI e no EUIPO TMview). Não consegui fazer esta pesquisa.
- Se tiveres autorização/licença de algum clube ou liga, guarda-a por escrito.
