# Mister – o que falta fazer

Checklist do trabalho pendente, com indicações para retomar mais tarde. Atualizado a 8 Dez 2026 (versão em produção: v43).

## Checklist

- [ ] 1. Cores reais dos clubes (v26 acrescentou 22; faltam 337, lista em `tools/clubes-sem-cor.txt`)
- [ ] 2. Grupos reais dos distritais AF Santarém e AF Évora
- [x] 3. Colunas das tabelas na horizontal (e na vertical) — feito na v26
- [ ] 4. Modo "mês partilhado" no jogo online
- [ ] 5. Testar o Firebase a sério (login Google, salas online, gravação na nuvem)

---

## 1. Cores reais dos clubes

**Situação (v26):** 337 clubes ainda sem cores, quase todos dos distritais (POR5: 227), Liga AFE (21) e Campeonato de Portugal (POR4: 45). A lista completa está em `tools/clubes-sem-cor.txt` (gerada por `node` com a mesma lógica de `clubColors`).

Os clubes sem cores definidas recebem um par de cores tirado de uma paleta fixa, pelo nome (função `clubColors` em `src/ui.js`). Isso dá emblemas e equipamentos com cores erradas.

**Onde mexer (`src/ui.js`, logo no início):**
- `CPAL`: paleta de códigos curtos (`r` vermelho, `b` azul, `nb` azul-escuro, `w` branco, `k` preto, `g` verde, `y` amarelo, etc.).
- `CRESTDEF`: lista `'Nome do clube:cor1 cor2 forma|...'`. A forma é `s` (escudo), `p`, `h`, `v`… (ver `crest()`). **É aqui que se acrescentam os clubes.**
- `KWCOL`: regras por palavra no nome (ex.: tudo o que começa por "Sporting" fica verde e branco).
- `CLUBCOL`: cores em hexadecimal para os clubes grandes.

**Como fazer:**
1. Gerar a lista dos clubes sem cor: correr o jogo no Node (como em `tools/stress2.js`) e listar `S.clubs` onde `crestDef(c)` é `null` e o nome não está em `CLUBCOL`.
2. Para cada clube, pesquisar as cores principais (Wikipédia / zerozero.pt) e acrescentar uma entrada em `CRESTDEF` (`'Nome:cor1 cor2 s'`). Se a cor não existir em `CPAL`, acrescentar um código novo lá.
3. Fazer por lotes (por exemplo um distrito ou um país de cada vez) para ser fácil de verificar.
4. Verificar visualmente: Tabelas e Ver clubes de cada liga (os emblemas usam estas cores).

## 2. Grupos reais AF Santarém e AF Évora

**Situação:** em `src/data.js`, a liga `POR5` (Campeonatos Distritais) tem um grupo por distrito em `groupNames`/`groups`, e `POR6` é a "Liga AFE (Évora)" com grupos A e B. Os clubes de Santarém e Évora ainda não são os da época real.

**Como fazer:**
1. Ir aos sites das associações (AF Santarém e AF Évora) ou ao zerozero.pt e tirar a lista de clubes de cada série da época 2026/27.
2. Substituir os nomes dentro dos grupos respetivos em `data.js` (manter o formato `'Nome|lotação|qualidade'` usado nas outras ligas).
3. Acrescentar cidade e estádio de cada clube novo nas tabelas do início de `data.js` (cidades e estádios), e as cores (ponto 1).
4. Confirmar que `up`/`down` das ligas continuam a bater certo com o número de grupos (subidas e descidas), e correr `node tools/stress2.js` com várias épocas.

## 3. Colunas das tabelas (feito na v26)

Na v26 as tabelas escondem sozinhas as colunas secundárias quando não cabem (lista de prioridades `COLP` em `src/ui.js`, junto a `fitAll`), com um botão "Mais colunas ▸" para ver tudo. No Calendário, quando a coluna Competição sai, a competição aparece por baixo do adversário. Se for preciso afinar, mexer nas prioridades em `COLP` (número maior = sai primeiro).

**Situação antes da v26:**
- Na vertical, a Classificação corta as colunas da direita (DG, Pts e Forma deixam de se ver); o Calendário corta o Resultado; a lista do Mercado corta o Clube.
- Na horizontal há espaço sobrante mas as colunas ficam espalhadas e a coluna "Pts" não se destaca.

**Como fazer (`src/style.css` e as funções de tabela em `src/ui.js`):**
- Definir colunas essenciais por tabela (Classificação: #, Clube, J, DG, Pts) e esconder as restantes em ecrãs estreitos com uma classe (ex. `.opt`) e `@media (max-width: 480px)`.
- Fixar a coluna do nome (`position: sticky; left: 0`) e deixar o resto deslizar na horizontal, com uma sombra a indicar que há mais.
- Usar números tabulares (`font-variant-numeric: tabular-nums`) e alinhar à direita.
- Testar com `tools/land.py` / `tools/lv.py` (ou o script de capturas) em 390×844 e 844×390.

## 4. Modo "mês partilhado" online

**Ideia:** no jogo online, em vez de esperar que todos os treinadores acabem a semana, cada um joga um mês inteiro sozinho e o jogo junta os resultados.

**Como fazer:**
1. Ver como `firebase-adapter.js` e o modo de sala em `ui.js` passam a vez entre jogadores (procurar "sala" / "online").
2. Definir quem é o "dono" da simulação do mês (proposta: o primeiro a chegar ao fim do mês simula os jogos entre clubes humanos; os outros recebem o estado).
3. Guardar na sala o estado no fim de cada mês e um marcador "pronto" por treinador.
4. Testar com dois browsers (um em janela anónima).

## 5. Firebase real

**Situação:** `firebase-config.js` já tem a configuração do projeto `mister---futebol`, mas nunca foi testado de ponta a ponta.

**Como testar:**
1. No Firebase: confirmar que Authentication tem **Anónimo** e **Google** ativos, e que `nisapt.github.io` está nos domínios autorizados.
2. Confirmar que as regras do Firestore são as de `firestore.rules`.
3. Abrir `https://nisapt.github.io/mister-fm/`, fazer "Entrar com Google", gravar, e abrir noutro aparelho para ver se o jogo aparece.
4. Criar uma sala online, entrar com o código noutro aparelho e jogar duas semanas.
5. Se falhar, ver a consola do browser (erros de permissões = regras; erros de domínio = domínios autorizados).

---

## Como publicar uma alteração (resumo)

1. Copiar `src/*` para `/home/claude/fm/` e os ficheiros da raiz para `/home/claude/fm/web/` (os scripts esperam essas pastas).
2. Editar os ficheiros em `/home/claude/fm/`, correr `python3 build.py`.
3. `node tools/stress2.js` e esperar `bugs {}`.
4. `python3 mkweb.py`.
5. Subir a versão em `ui.js` (ecrã inicial, ex. `v25` → `v26`) e a cache em `sw.js` (`mister-v25` → `mister-v26`).
6. Copiar `web/*` para a raiz do repositório e os ficheiros editados de volta para `src/`, commit e push.

## Avisos push completos (opcional, plano Blaze)
Ver `AVISOS.md`: gerar chave Web Push, colar em `firebase-config.js` (vapidKey), passar a Blaze e fazer `firebase deploy --only functions`.

## Raridade, evolução, talentos e Taça do bairro (aprovado, por fases)
- [x] Fase 1 (v37): raridade e cores.
- [ ] Fase 2: evolução com tetos por raridade (Comum ~70, Raro ~80, Épico ~90, Lendário ~99), crescimento forte até 21, abranda depois, desce após ~30; pontos de evolução atuais integrados; subida de raridade por marcos.
- [ ] Fase 3: talentos 0-3 (I-III), evoluem por uso; raros só da academia.
- [ ] Fase 4: Taça do bairro (troféus, Melhor Jovem do Torneio, histórico) e cedências com relatórios mensais. Sem mentor.
