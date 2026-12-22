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
- **Passo diário** (`functions/mundo-sim.js`, `mundoPasso`, todos os dias às 20:00 de Lisboa; desde a v161 às 09:00 e às 20:00): uma semana de jogo por jornada. Carrega o mundo, junta/tira treinadores (`G.mundoAdd`/`G.mundoDrop` no motor), aplica táticas e propostas, joga a semana (`G.endWeek`), publica classificações, histórico e avisos e grava. 2 GiB de memória, limite 9 min; mede-se ~1 a 2 s com 12 treinadores. Há trava (`estado/meta.ocupado`) contra dois passos ao mesmo tempo.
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
- **O que fica bloqueado**: jogar a jornada (botão passa a "⏳ Jornada às 09:00/20:00", a próxima), avançar o dia, jogos dos torneios de jovens e de espera, mudar de clube, a Loja de Ouro e gravar o jogo (o mundo vive no servidor).
- **Como chega ao servidor**: o jogo regista as chamadas ao motor que mudam o teu clube (lista `MD.H`; as leituras ficam de fora) mais `release`, `respondOffer` e `dealRespond`, e envia-as com a tática completa (`mundoAcoes`, a cada 4 s depois de mexeres). Às 20:00 o servidor repete-as uma a uma (`aplicarAcoes`), recusa o que não é permitido ou não é do teu clube, aplica a tática (onze e suplentes só com jogadores do clube) e depois joga a semana. O resultado de cada ação aparece no "último jogo".
- **Entrada no mundo**: imediata desde a v201. `mundoEntrar` (chamável) junta o treinador logo a seguir a escolher o clube, sem jogar; quem já está no mundo não custa um passo. `mundoJuntar` continua de 15 em 15 minutos como rede de segurança e para tirar quem saiu.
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

## v161: duas jornadas por dia (09:00 e 20:00)
- `mundoPasso` passou a `0 9,20 * * *` (Europe/Lisbon). Cada passo continua a ser 1 `endWeek` = 1 jornada = 1 semana de jogo. **Motor e dados não mudam**: sem migração; os mundos existentes continuam de onde estão.
- **Offline**: a jornada joga-se sempre, com a tática, o onze e as ações que o treinador deixou (`garantirOnzes` troca lesionados e castigados). Quem não entra durante dias continua com o aviso aos 10 dias e a IA aos 14 (dias reais, sem mudança).
- **Escala de tempo** (decisão do Nelson: só a jornada anda ao dobro; o resto mantém o ritmo de antes por dia real): 1 dia real = 2 semanas de jogo e a **época (50 semanas) dura 25 dias reais**, com 2 jornadas por dia. Com `S.ritmo2` (posto pelo servidor em cada passo, `S.rb` = dia de jogo em que começou):
  - treino dos juniores e olheiros: só em semanas pares (`ritmoDia()`), `scoutWeek` de 4 em 4 semanas e `scoutMonthly` de 8 em 8;
  - obras: duração ×2 em semanas de jogo (`RT()` em `facWeeks`, `licWeeks`, `expandCost`; relógios de construção tiram ×2), igual em tempo real;
  - idades: o calendário das idades corre a metade (`adayOf()` em `ageSweep`, `dobFor`, `sAge`, `nextBday`): um ano de idade = 2 épocas = 50 dias reais, como antes; a evolução dos seniores por época vale metade (`develop`), por isso por ano de idade fica igual;
  - contratos: duração em épocas ×2 (`RT()` em todos os `cy = S.season + n`, janela de renovação, valor e indemnização ajustados); ao ligar o ritmo duplo, `ritmoLigar()` duplica uma só vez as épocas que faltam nos contratos já existentes (jogadores e treinadores). Nada mais nos mundos antigos é mexido;
  - continuam por jornada (ao dobro por dia real): jogos, lesões (contam jogos falhados), finanças (salários e receitas por semana, equilíbrio igual), mercado, Obras já em curso quando isto arranca ficam com o prazo que tinham.
- **Até 4 jogos por dia**: o calendário já põe liga e taças na mesma semana; 2 jornadas dão até 4 jogos. O resumo do servidor (`resumo`) lista todos os jogos do clube na jornada, com a competição.
- **Resumo ao voltar**: `treinadores/{uid}.recentes` guarda as últimas 8 jornadas (tick, hora, jogos, posição). O ecrã do Mundo Livre mostra "Desde a tua última visita" (o que está depois do último `tick` visto, em `localStorage mfm_mdseen_<uid>`), e no jogo o "Para fazer" ganha as linhas de topo: próxima jornada com contagem, jogos desta jornada e os últimos resultados. Registos antigos sem `recentes` continuam a funcionar.
- **Custo**: ~60 execuções/mês (eram ~30) de ~10 s com 2 GiB; mais uma leitura por treinador por passo. Continua na ordem de cêntimos. A trava `ocupado` e as 6 repetições do passo cobrem a coincidência com `mundoJuntar` (que corre em ponto às 09:00 e às 20:00).
- **Revisão da Sofia e do Pedro (no mesmo PR)**: (1) cada jornada tem um *slot* (ex. `2026-12-20T09`) guardado em `estado/meta.slot` só depois de gravar; um segundo disparo do agendador para o mesmo slot é ignorado, dentro da transação da trava; (2) o servidor nega `ad*` (`adPack`, `adBuff`) nas ações; (3) `mundoAcoes` recusa escritas com menos de 2 s de intervalo por conta; (4) trava `ocupado` presa (>9 min) é assumida, regista `erro`/`erroEm` em `estado/meta` e escreve `MUNDO_ALERTA` no registo de erros (o Hugo cria o alerta no Cloud Logging); o mesmo prefixo sai se a jornada não for jogada ou o passo falhar; (5) Mundo Livre: teto de caixas dos objetivos semanais 3 por época (era 6, `pzWk()`) e propostas a jogadores: 2 por jornada (eram 3). Prémios em Ouro ficam fora deste PR.
- Teste: `node tools/v161-jornadas.js [passos]` (recentes, jornadas com 2 ou mais jogos, agendamento) e `node tools/v161-ritmo.js` (treino dos juniores, olheiros, idades e obras ao ritmo antigo por dia real), além de `tools/v150-passo.js` e `tools/v152-dia.js`.

## Por fazer
- Limites por par de treinadores e por época nos negócios entre treinadores reais.
- Ids estáveis entre o aparelho e o servidor.

## v163: poda de jogadores livres (só Mundo Livre, `S.ritmo2`)
- **Problema:** os livres cresciam (160 → ~7 000 em 200 jornadas, 98% juniores libertados pela IA), com o estado a subir ~85 KB por dia real. Risco: memória das funções, descarga e escrita, não o limite de 1 MiB.
- **`prunePool()`** (fim de `seasonPlayers`, depois da limpeza antiga): só toca em `club < 0`. Apaga adultos com mais de 32 anos, adultos acima dos 3 melhores por posição, faixa de 10 de qualidade e classe de raridade, e juniores (≤18) acima dos melhores de cada classe (165 Comuns, 75 Raros, 60 Épicos, por `pa` + 0,3×`ca`), para a mistura 55/25/20 ficar como sem poda (parecer do Pedro). Parâmetros em `PODA`.
- **Nunca apaga:** contratados, emprestados (`own`), olheiros e experiência (`pros`, `trial`), com prémios (`aw`), raridade ≥ 3 (lendários, `pa` ≥ 161), referenciados em ofertas, cláusulas, negociações, mercado recente, hall of fame ou vigilância dos treinadores, e **o que um treinador dispensou há menos de 3 épocas** (`p.dispEp`, posto em `moveIdx` quando um clube humano liberta o jogador: dispensa, contrato acabado, junior libertado aos 19). Esses também não se reformam por idade (exceto 39+) nem entram na limpeza antiga. A marca sai ao ser contratado.
- **Olheiros:** `prospectDismiss` passa a deixar o jovem nos livres, protegido (antes apagava).
- **Jogo individual:** sem alterações (tudo depende de `S.ritmo2`).
- **Teste/medição:** `node tools/v163-poda.js [jornadas]` (antes/depois no mesmo mundo + proteções + fim de época). 150 jornadas: livres 3 602 → 538, jogadores −9%, gzip 1,74 → 1,65 MB. Proposta completa: `PROPOSTA-PODA-LIVRES.md` (pasta do projeto).
- **Para o Hugo:** vigiar nº de partes do estado (alerta ≥ 4), duração/memória do passo (> 4 min ou > 1,5 GiB; o fim de época é o mais pesado, e o primeiro depois do deploy apaga milhares de livres de uma vez) e o nº de livres (< 1 000).
