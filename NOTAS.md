# Mister – notas do projeto
Gestor de futebol (1–4 treinadores, hotseat/online). Ficheiro único HTML + PWA.
- Fonte: style.css, data.js (clubes, plantéis reais, estádios), engine.js (simulação), ui.js (interface)
- build.py junta tudo em index.html; mkweb.py gera web/ (PWA, Firebase, sw.js)
- Artefacto Claude: https://claude.ai/artifact/Ai4DFZatQKWYY2K8N47DuP
- Repositório: https://github.com/NisaPT/mister-fm (GitHub Pages: nisapt.github.io/mister-fm)
- Versão atual: v41 (aparece no ecrã inicial). Ao publicar: subir o número em ui.js e a cache em web/sw.js.
- Respostas em pt-PT, curtas (uso no telemóvel).
Pendente (ver PENDENTE.md): cores de 337 clubes (lista em tools/clubes-sem-cor.txt), grupos reais AF Santarém/Évora, modo "mês partilhado" online, Firebase real por testar.
v41: fundo do avatar na cor da raridade (avatar(p, px, kit, rr), AVR; só se a raridade for conhecida) e brilho à volta da ficha e das cartas da tática na cor da raridade.
v40: fase 4. Taça do Bairro (YT k='bai', semana 20, 5x5, só clubes do mesmo país): mais pontos, troféu via trophy(), prémio em dinheiro, Melhor Jovem do Torneio (ytourEnd: p.aw 'ytm', +12 pts, rarUp na Taça do Bairro). Histórico partilhado S.ythist (um registo por época e torneio, r = resultado de cada humano, co = campeões partilhados). Empréstimos estratégicos: loanOpts dá até 4 destinos com papel previsto (loanRole: Titular/Rotação/Suplente/Pouco utilizado), loanOut(h, pid, cid), p.lnr guarda o ponto de partida (atenção: p.ln é o apelido!), loanLine e relatório mensal com jogos, G/A, nota, evolução da qualidade e avaliação.
v39: fase 3, talentos (p.tal = {chave: nível 1-3}, p.txp experiência, p.thid talentos raros escondidos). Comuns: Finalizador, Visão de jogo, Muralha, Velocista, Pulmão, Físico de ferro, Disciplinado (0-3 por jogador, 45/35/15/5%, por posição). Raros só na academia (makeYouth, 10% + 0,8% por nível de academia): Génio, Líder nato, Decisivo, Gelo nas veias; revelam-se com 8% por jogo. Sobem de nível com o uso (30 e 80 xp: 1 por jogo + golos, assistências, balizas a zero). Efeitos pequenos em teamStrength, pickScorer/pickAssist, cartões, lesões, cansaço, penáltis e desempates (KO_ para jogos a eliminar). Saves migram com S.tv=1. Cartas e ficha com as cores da raridade (variáveis --r1/2/3, brilho metálico a partir de Épico).
v38: fase 2 da evolução. Raridades e tetos de qualidade: Comum 50, Raro 60, Épico 80, Lendário 90, Mítico 99 (vermelho; só por marco a partir de Lendário). rarFromPa ≥101/121/161 (RCAP em ca 100/120/160/180/198; saves migram com S.rv=2). develop: teto = mín(pa, RCAP), crescimento forte até 21 e depende da % de jogos face ao mais utilizado do plantel (0,75–1,25), abranda até 27, cai depois dos 30. Pontos de evolução também na equipa principal até aos 23 (0,5 por jogo + vitória + nota, golo +1, assist. +0,5); treinos para jogadores teus até 23 (custo ×1,3 a partir dos 21) limitados ao teto. Marcos (rarUp, 1 por época, até 23): Melhor Jovem, qualquer prémio mundial, ou nota média ≥7,2 em 15+ jogos. Carta em chamas (classe .fire) a partir de qualidade 95.
v37: fase 1 da raridade: Comum/Raro/Épico/Lendário pelo potencial (pa ≥95/130/170, ~64/26/9/1%), guardada em p.rar (nunca desce; rarOf = máx. de p.rar e do pa); escondida em jovens <21 até jogar 5 jogos (no teu clube), 15 jogos na carreira, observar ou olheiros ≥15; gemas nas listas, cor da ficha e das cartas da tática.
v36: só o botão de cima passa a vez: depois do jogo ao vivo (online) e dos resultados da semana, o "Continuar" volta ao ecrã de quem jogou e o botão de cima passa a "Passar a vez a X" (S.pass).
v35: torneio de juvenis 5 contra 5 só com juvenis (formações Fut5, mínimo 5 aptos, sem reforços do plantel), popup de pontos no fim de cada jogo (ao vivo e rápido), treinos dos jovens ~15% mais baratos (21/38 pontos, +20% por treino).
v34: aviso de vez aparece também com a app visível; botão "Testar aviso"; texto explica que com ecrã bloqueado só o push (Blaze) avisa.
v33: "Escolher melhor onze" escolhe por posição (primeiro os naturais, depois adaptados); na tática tocar num jogador abre popup com dados e botão para escolher outro para essa posição; Marcadores mostram jogos, golos, assistências, nota, homem do jogo e cartões em todas as listas.
v32: avisos no telemóvel quando é a tua vez (Notification + push FCM opcional, ver AVISOS.md e functions/); prémios por país e mundiais (Bola de Ouro, Jovem, Marcador, Assistente, Luva de Ouro, MVP) com gala e histórico em Liga → Prémios; jogadores à experiência mais difíceis (máx. 2 ao mesmo tempo e 4 por época, recusa se for 10+ acima do clube, para ficar pede salário de mercado e luvas e pode recusar); atração do clube pelo plantel limitada a +10 acima da reputação; regras do Firestore incluem w/ e tok/.
v31: online cada treinador joga o seu jogo ao vivo no seu aparelho (um de cada vez; jogo entre dois treinadores é jogado pelo da casa); ficha do jogador com scroll em PC/vertical/horizontal; torneio de juvenis com escolha do onze, jogo ao vivo e substituições (completa com os mais fracos do plantel se faltarem juvenis).
v30: online mostra sempre só o treinador deste aparelho; abrir um jogo gravado de uma sala volta à sala e pergunta quem és.
v29: escolher qual treinador és ao criar a sala; botão "Trocar de treinador" na sala.
v28: modo espera online (preparar a equipa enquanto outro joga; alterações aplicadas na nossa vez).
v27: botão "Criar sala nova" no ecrã inicial (cria jogo com 2-4 treinadores e a sala de uma vez, mostra o código).
v26: tabelas ajustam colunas ao ecrã, painel com cartão de jogo, ecrã inicial e Novo jogo redesenhados, filtros do Mercado com rótulos, letra de títulos condensada, jogo ao vivo sem jogadores sobrepostos.

## Estrutura do repositório
- raiz: jogo compilado (index.html, sw.js, manifest, ícones) — é o que o GitHub Pages serve
- src/: código-fonte (style.css, data.js, engine.js, ui.js) + build.py (gera index.html) + mkweb.py (gera a versão PWA)
- tools/: testes (stress2.js = simulação de várias épocas; land.py/lv.py/audit.py = capturas e verificação de layout)

## Como publicar uma alteração
1. Editar src/*; 2. python3 src/build.py; 3. node tools/stress2.js (esperar "bugs {}"); 4. python3 src/mkweb.py;
5. subir versão em ui.js (ecrã inicial) e cache em sw.js; 6. copiar web/* para a raiz, commit e push.

Nota: os scripts build.py/mkweb.py foram escritos para uma pasta de trabalho (/home/claude/fm) com os ficheiros de src/ lado a lado e uma subpasta web/ (cópia dos ficheiros da raiz: ícones, manifest, firebase-*.js, sw.js). Numa sessão nova, copiar src/* para essa pasta e a raiz para web/ antes de compilar.
