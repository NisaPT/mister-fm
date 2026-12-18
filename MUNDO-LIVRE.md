# Mundo Livre

Três modos de jogo: **Individual** (Novo jogo), **Salas** (online à vez com amigos) e **Mundo Livre** (um mundo aberto, a qualquer momento, **um clube por conta**).

## Fase 1 (v149, esta versão): base
- **Escolha do clube** (`src/ui.js` → `MD`, `mundoScreen`): lista com divisão, reputação e orçamento; as equipas pequenas aparecem primeiro. Só clubes sem treinador real; um clube por conta.
- **Servidor** (`functions/mundo.js`, tudo validado e transacional; o cliente só lê, ver `firestore.rules`):
  - `mundoEscolher`: um clube por conta, clube livre, nome do treinador moderado, conta não banida, espera de 24 h depois de largar um clube (evita trocas combinadas entre contas).
  - `mundoLargar`, `mundoPresenca` (renova "visto" ao entrar).
  - `mundoInatividade` (todos os dias às 05:00): clubes sem treinador ativo há 14 dias voltam à IA.
  - `mundoDenunciar`: máx. 10 por dia por conta; 3 contas diferentes a denunciar escondem o nome até revisão.
- **Moderação de nomes**: lista de palavras (normalizada: acentos, números por letras, símbolos), sem ligações/emails, 2 a 24 letras. A lista é curta de propósito; deve crescer.
- **Loja**: itens de Ouro desligados quando o jogo é do Mundo Livre (`SHOPAPI.spend`), para ninguém comprar vantagem.
- Dados: `mundo/w1/clubes/{id}`, `mundo/w1/treinadores/{uid}`, `mundo/w1/denuncias/{id}`. O catálogo dos 730 clubes sai de `G.worldCatalog()` (mesmos ids que `newWorld`).
- Teste: `node tools/v149-mundo.js` (servidor simulado, Playwright).

## Fase 2 (v150): o mundo corre no servidor
- **Passo diário** (`functions/mundo-sim.js`, `mundoPasso`, todos os dias às 20:00 de Lisboa): uma semana de jogo por dia. Carrega o mundo, junta/tira treinadores (`G.mundoAdd`/`G.mundoDrop` no motor), aplica táticas e propostas, joga a semana (`G.endWeek`), publica classificações, histórico e avisos e grava. 2 GiB de memória, limite 9 min; mede-se ~1 a 2 s com 12 treinadores. Há trava (`estado/meta.ocupado`) contra dois passos ao mesmo tempo.
- **Motor no servidor**: `functions/motor/` é gerado do `index.html` com `node tools/mk-motor.js`. **Correr sempre que o motor mudar e antes de publicar as funções**, para o servidor e o jogo serem o mesmo.
- **Estado**: `mundo/w1/estado/meta` + partes `p_{g}_{k}` (gzip, 900 KB cada, ~2 a 3 partes). As partes antigas só são apagadas depois de as novas estarem completas.
- **Táticas** (`mundoTatica`): formação, mentalidade e instruções, aplicadas no passo seguinte; os onzes são automáticos.
- **Propostas** (`mundoProposta`): validadas outra vez no servidor. **Anti-batota:** só a jogadores de clubes da IA ou livres (nunca a treinadores reais, o que impede trocas combinadas entre contas), valor entre 80% e 300% do valor de mercado, máx. 3 por semana, máx. 5 em espera.
- **Classificação e histórico**: `classificacao/{liga}_{grupo}` (só dos grupos com treinadores), `historico/{época}` (campeões e taças) e `treinadores/{uid}` com títulos, épocas e último jogo. O ecrã do Mundo Livre mostra tática, último jogo, tabela e campeões.
- **Notificações**: `mundoToken` guarda o token; o passo envia o resultado; `mundoInatividade` avisa aos 10 dias e liberta aos 14. Precisa de `vapidKey` no `firebase-config.js` (como as salas).
- **Custo** (estimativa, plano Blaze): ~30 execuções/mês de ~10 s com 2 GiB, ~3 documentos de 900 KB lidos e escritos por passo, mais as classificações; ordem de grandeza de cêntimos por mês. Cresce com o nº de treinadores (o motor demora ~14 ms por treinador por semana) e com a memória (~700 MB com 300 treinadores).
- **Reinício**: o mundo continua de época em época. Um mundo novo (`w2`) só com uma decisão explícita (mudar `MUNDO` em `mundo.js` e `mundo-sim.js` e o `w1` do adaptador); títulos e épocas ficam registados por conta.
- Testes: `node tools/v150-passo.js [passos]` (Firestore falso, 56 passos = uma época e meia: junta, tira e troca treinadores, publica o histórico) e `node tools/v149-mundo.js` (ecrã).

## v152: durante o dia faz-se tudo, menos a jornada
- **Abrir o jogo** (`MD.play` em `src/ui.js`): o aparelho descarrega o estado do mundo (`estado/meta` + partes, só leitura) e abre-o no jogo normal, no teu clube. Plantel, tática, mercado, contratos, academia, olheiros, estádio, empréstimos e direção funcionam como no jogo individual.
- **O que fica bloqueado**: jogar a jornada (botão passa a "⏳ Jogo às 20:00"), avançar o dia, jogos dos torneios de jovens e de espera, mudar de clube, a Loja de Ouro e gravar o jogo (o mundo vive no servidor).
- **Como chega ao servidor**: o jogo regista as chamadas ao motor que mudam o teu clube (lista `MD.H`; as leituras ficam de fora) mais `release`, `respondOffer` e `dealRespond`, e envia-as com a tática completa (`mundoAcoes`, a cada 4 s depois de mexeres). Às 20:00 o servidor repete-as uma a uma (`aplicarAcoes`), recusa o que não é permitido ou não é do teu clube, aplica a tática (onze e suplentes só com jogadores do clube) e depois joga a semana. O resultado de cada ação aparece no "último jogo".
- **Entrada no mundo**: `mundoJuntar` corre de 15 em 15 minutos e junta/tira treinadores sem esperar pelas 20:00 (não joga). Só trabalha quando há diferenças.
- **Novo dia**: o aparelho verifica de minuto a minuto; quando o servidor joga (`meta.tick` muda), abre o novo estado. As ações ainda não enviadas ficam guardadas no aparelho e voltam a ser aplicadas ao reabrir o mesmo dia.
- **Limites desta fase** (honestos): o estado no aparelho é uma cópia; o resultado de coisas aleatórias (olheiros, caixas, negociações) pode ser diferente no servidor, que é quem manda. Os ids criados no aparelho durante o dia (por exemplo uma proposta feita e respondida no mesmo dia) podem não bater com os do servidor. O estado completo do mundo é legível por qualquer conta com sessão (inclui dados de outros treinadores); fechar isto pede uma versão "só o teu clube". Propostas a jogadores de treinadores reais: o servidor deixa passar o que o motor permitir; não há limite por par de contas nesta fase (a vigiar, ver anti-batota).
- Se o motor ganhar funções novas com o treinador como 1.º parâmetro, acrescentá-las a `MD.H` (o servidor deteta-as sozinho). `tools/v152-dia.js` testa o ecrã com um mundo real; `tools/v150-passo.js` testa as ações no servidor (ação válida, da Loja, de jogador alheio e inexistente).

## Fase 3 (v153): cada jogador só recebe o que é seu
- O servidor guarda três coisas por passo: `estado/*` (mundo completo, **só o servidor lê**), `publico/*` (o mundo sem os dados privados dos treinadores reais: mensagens, vigilância, olheiros, direção, academia, pessoal, prémios) e `privado/{uid}` (o registo completo desse treinador, só ele lê).
- O jogo descarrega `publico/*` e o seu `privado/{uid}` e junta os dois (`G.mundoSetPrivado`). Os outros treinadores aparecem só com nome, clube, cor, títulos e épocas.
- `privado/{uid}` é apagado no passo seguinte a quem deixa de ter clube (largou, inativo, conta apagada).
- Ler `publico/*` exige já ter clube no mundo (`firestore.rules`).
- **Limite que fica:** negociações, ofertas e dívidas entre clubes (`S.offers`, `S.neg`, `S.debts`) continuam no estado público, como parte do mercado do mundo. Os jogadores e clubes são públicos por natureza.
- Testes: `node tools/v150-passo.js 3` (verifica que o público não leva mensagens e que cada treinador tem o registo), `node tools/v152-dia.js` (o jogo abre com público + privado e o segredo de outro treinador não chega ao aparelho) e `tools/regras/test.js` (regras).

## Por fazer
- Limites por par de treinadores e por época nos negócios entre treinadores reais.
- Ids estáveis entre o aparelho e o servidor.
