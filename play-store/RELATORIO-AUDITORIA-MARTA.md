# Auditoria Play Console: o Mister passa à primeira?

Papel: Marta (Marketing). Data: 2 de janeiro de 2027. Só leitura: nada foi publicado nem alterado no repositório.
Legenda: **[C]** confirmado numa página oficial lida hoje (link e data de consulta) ou no código do repositório; **[I]** inferido / de memória, confirmar na Play Console antes de agir.
Não sou advogada. Os pontos legais (marcas, loot boxes por país, crianças) precisam de parecer jurídico.

## 1. Resumo

O que já está em `play-store/` é bom e cobre a maior parte: conta, teste fechado, Data safety, marcas, assetlinks, App Check. Encontrei **3 problemas que podem levar a rejeição ou a correção obrigatória** e **5 pontos em falta**:

1. **Os Termos (`termos.html`) ainda descrevem anúncios recompensados e a compra «sem anúncios»**, mas a v1 não tem anúncios nem compras e a política de privacidade diz o contrário. A Google compara ficha, política, Data safety e comportamento da app. [C: `termos.html` §1, 4, 5, 5.1 vs `privacidade.html` e `app/variante.json` `loja:false`]
2. **Data safety do doc 02 está desatualizado**: diz «sem Crashlytics/diagnóstico», mas desde a v371 a app envia registos de erros para o Firestore (tipo, mensagem, pilha, versão, ecrã; ligado a um pseudónimo da conta). Tem de ser declarado (diagnóstico/registos de falhas). O mesmo para o Play Integrity / App Check (doc 09). [C: NOTAS v371; `privacidade.html` «Registo de erros»]
3. **Conteúdo gerado por utilizadores (UGC)**: nomes de treinador visíveis a todos no Modo Online. Já há botão ⚑ para denunciar nomes e cláusula de conduta, mas a política da Google pede também **bloquear** em interações 1:1 e «processo para agir sobre denúncias». Não encontrei bloqueio de utilizadores no código. [C: política UGC, consultada 20/12/2026; código `src/ui.js` linha 2363]
4. Em falta: **declaração de «trader» na UE** (prazo 1/2/2027). [C]
5. Em falta: **verificação de programador Android** (2027, global). [C, com data vaga]
6. Em falta: decidir a **conta de revisão** (credenciais de teste) para o jogo online.
7. Em falta: confirmar o **teste fechado de 12 testadores / 14 dias** se a conta for pessoal criada após 13/11/2023.
8. Em falta: **captura/gráficos** conferidos com as regras de tamanho (não consegui confirmar os limites numa página oficial; ver secção 3).

## 2. Riscos de rejeição por ordem de gravidade

| # | Risco | Gravidade | Estado | Quem |
|---|---|---|---|---|
| 1 | Termos contradizem a v1 (anúncios/compra/Ouro) e a política | Alta | [C] por corrigir | Rui (texto), Sofia (rever) |
| 2 | Data safety / política sem registos de erros e Play Integrity | Alta | [C] doc 02 desatualizado; política já diz | Sofia + Nelson (preenche) |
| 3 | Conta pessoal nova sem 12 testadores × 14 dias: não se publica em produção | Alta (bloqueia) | [C] regra; desconhece-se a data da conta | Nelson |
| 4 | UGC: falta bloquear/ processo de denúncias documentado | Média-alta | [C] regra; [C] só denúncia de nomes | Rui + Sofia |
| 5 | Acesso à app: jogo online e nuvem exigem Google; revisor tem de conseguir testar | Média-alta | [C] doc 02 já avisa; por decidir | Nelson (conta de revisão) ou Rui (email/palavra-passe) |
| 6 | Marcas e jogadores reais: nomes de clubes e ligas nacionais continuam; 4 plantéis reais foram retirados (v128) | Média | [C] doc 06; risco residual | Nelson + parecer jurídico |
| 7 | Declarações incoerentes (anúncios, compras, IARC, público-alvo) | Média | por preencher | Nelson (eu dou as respostas) |
| 8 | Trader UE não declarado (prazo 1/2/2027; risco de suspensão se errado) | Média | [C] prazo | Nelson |
| 9 | Restos de AdMob/AD_ID no pacote (declaração «sem anúncios» não bate) | Média | `patch-android.js` já não põe o ID; confirmar no `.aab` final | Hugo |
| 10 | API alvo 36 | Baixa | [C] exigida desde 31/8/2026; confirmar no AAB | Hugo |
| 11 | Listagem: títulos/descrições enganosos | Baixa | textos atuais são honestos | Marta |

## 3. Requisito a requisito

### Conta de programador
- Taxa única 25 US$, verificação de identidade e de dispositivo: doc 02 secção A. [I: não li a página de verificação de dispositivo; a Google só a liga na barra lateral]
- **Teste fechado**: contas pessoais criadas depois de 13/11/2023 precisam de 12 testadores com adesão contínua durante 14 dias e depois pedir produção; revisão normalmente até 7 dias; quem sai e volta reinicia a contagem. [C: https://support.google.com/googleplay/android-developer/answer/14151465, consultada 2/1/2027] A página não menciona isenção para organizações. Recomendação: convidar 15 a 20 pessoas.
- **Conta pessoal vs organização**: a pessoal mostra o nome verdadeiro. **Novo:** a Google passa a mostrar telefone e morada publicamente a programadores «trader» em conta pessoal a partir de 1/3/2027; declaração obrigatória até **1/2/2027**. Uma app gratuita de hobby «provavelmente» não é trader, mas se houver Ouro pago ou anúncios no futuro a Google trata como lucro. [C: https://support.google.com/googleplay/android-developer/answer/17594752, 25/12/2026]. Decisão do Nelson: «não trader» agora (v1 gratuita, sem anúncios), rever quando houver loja.
- **Verificação de programador Android**: a Google regista as apps automaticamente (99%); proteções começam a 30/9/2026 em Brasil, Indonésia, Singapura e Tailândia e estendem-se a todo o mundo em 2027. Para apps na Play, registo automático; manual só se faltar. [C: https://developer.android.com/developer-verification, 2/1/2027]

### Ficha da loja
- Título ≤30: «Mister - Treinador Futebol» (26). Curta ≤80 (74). Longa ≤4000. [C: doc 04; limites citados pelo doc, não os reconfirmei hoje]
- Gráficos existem em `play-store/graficos/` (ícone 512, destaque 1024×500, capturas de telemóvel). **Falta conferir**: ícone 512×512 PNG, destaque 1024×500, mínimo 2 capturas; as páginas da Google que abri não mostram os limites, por isso [I]. Capturas só horizontal, sem moldura enganosa.
- Conteúdo: não usar «grátis/nº 1», logótipos de terceiros nem nomes de clubes nos textos (doc 04 já evita). O texto diz «Funciona… na vertical e na horizontal» mas o pacote Android fixa `sensorLandscape` [C: `app/scripts/patch-android.js`]: **corrigir o texto da loja** (só horizontal) para não induzir em erro. Quem: Marta.
- Descrição diz «sem anúncios e sem compras»: verdade hoje. Tem de ser retirada quando a loja voltar.

### Classificação de conteúdo (IARC)
Questionário feito pelo Nelson. Respostas: sem violência real, sem apostas a dinheiro, sem anúncios, sem compras; **interação entre utilizadores: sim** (salas online com nomes visíveis); partilha de nome/conta: sim. Esperado PEGI 3 a 7 [I]. Re-responder quando a loja e os packs voltarem. [I: não consegui ler a página da Google sobre IARC]

### Público-alvo e crianças
Público 13+ (ou 16+). **Não** escolher «crianças». A app pergunta a faixa de idade no arranque e bloqueia <13 [C: `privacidade.html`]. Sem anúncios na v1, não há conflito com a política Famílias. [I]

### Data safety e privacidade
- Política URL pública e sem login: `https://nisapt.github.io/mister-fm/privacidade.html`, atualizada a 2/1/2027 (região eur3, visibilidade a outros jogadores, registo de erros). [C]
- A Google exige o formulário mesmo sem dados, política ligada, e a declaração tem de corresponder ao comportamento; divergências levam a bloqueio de atualizações ou remoção. [C: https://support.google.com/googleplay/android-developer/answer/10787469, 1/1/2027]
- **Acrescentar ao doc 02, secção D**: «Registos de falhas/diagnóstico» (recolhido, não partilhado, função: análise/correção de falhas, obrigatório para quem tem conta) e dados de integridade do aparelho (Play Integrity, função: fraude/segurança). Já lá estão: email, nome, ID de utilizador, foto, conteúdo do jogo, hash do aparelho.
- **Eliminação de conta**: dentro da app e por URL (`apagar-conta.html`). A Google pede pergunta na Data safety; o doc já cobre. [C]

### Anúncios e compras
- v1: «Não contém anúncios», sem compras. Coerente com o código (`loja:false`). Corrigir os Termos (secção 1 acima). Doc 08 descreve a versão futura e está marcado como tal; o doc 10 ainda manda preencher `ADMOB_AD_UNIT`: irrelevante na v1 mas confunde o Hugo.
- **Loot boxes**: quando houver pagamento por itens aleatórios, a Google exige divulgar as probabilidades antes e junto da compra. [C: https://support.google.com/googleplay/android-developer/answer/9858738, 1/1/2027] Hoje `packs:false`. Regras por país (p. ex. Bélgica, Países Baixos) ficam com o Pedro.
- Jogo simulado: não há dinheiro real; Ouro fictício. Jogo simulado de apostas: não aplicável. [C: jogo não tem apostas]

### Conteúdo gerado por IA
A app não usa IA generativa visível ao utilizador que eu tenha encontrado. **Se** as imagens/textos da loja forem gerados por IA, não pode haver representação enganosa. [I: não li a política em detalhe; existe em https://support.google.com/googleplay/android-developer/answer/14094294]

### UGC e moderação
Regra: termos que proíbam conteúdo ofensivo, moderação contínua, **denunciar e bloquear** (1:1) e processo para agir. [C: https://support.google.com/googleplay/android-developer/answer/9876937, 20/12/2026]
Hoje: cláusula de conduta nos Termos §3, botão ⚑ por nome, revisão humana, email de denúncia. **Falta**: bloquear jogador; ou justificar que o jogo não tem chat/mensagens 1:1 (só nomes). Se não há chat, o risco baixa. Rui confirma se há algum texto livre entre jogadores.

### Propriedade intelectual e marcas
Doc 06 já fez o essencial (nomes de competições alterados, emblemas genéricos, só 4 plantéis reais retirados). **Risco residual médio**: nomes reais de clubes portugueses e das ligas nacionais. Ao pedir revisão, a Google pode pedir prova de licença; mitigação: aviso «sem ligação oficial» (já na descrição) e email para retirada (Termos §8). [C: docs 04, 06] Recomendo, antes de produção, retirar da **ficha** (texto, capturas) qualquer nome de clube/liga real visível nas capturas. Quem: Marta + Diogo (capturas).

### Requisitos técnicos
- API alvo 36 exigida a novas apps e atualizações desde 31/8/2026. [C: https://developer.android.com/google/play/requirements/target-sdk, 2/1/2027] Confirmar no `.aab` final. Formato `.aab`.
- Permissões/`AD_ID`: confirmar no manifesto final.
- TWA/Capacitor: «funcionalidade mínima» cumprida (jogo completo). Login Google nativo precisa do SHA-256 do Play App Signing (doc 07).

### Países e preço
Gratuita. Países: UE/PT à partida; evitar países onde a regulação de loot boxes ou idade seja mais dura quando houver compras (Pedro). [I]

## 4. Checklist

| Item | Estado | Quem |
|---|---|---|
| Política de privacidade pública e atual | Feito | Sofia |
| Página de apagar conta | Feito | Rui |
| Textos da loja PT e EN | Feito (ajustar «vertical») | Marta |
| Gráficos (ícone, destaque, capturas horizontal) | Feito, conferir tamanhos | Diogo |
| Corrigir Termos (sem anúncios, sem compras, sem Ouro pago) | **Falta** | Rui, Sofia rever |
| Data safety: acrescentar registos de erros e Play Integrity | **Falta** | Sofia + Nelson |
| UGC: decidir bloqueio de jogadores ou justificar | **Falta** | Rui + Sofia |
| Conta de revisão (email/palavra-passe ou conta Google de teste) | **Falta** | Nelson / Rui |
| Conta de programador paga, verificada | Falta | Nelson |
| Declaração trader UE até 1/2/2027 | **Falta** | Nelson |
| Teste fechado 12 × 14 dias + pedir produção | Falta | Nelson |
| `.aab` com API 36, sem AD_ID, assinado, assetlinks | Falta | Hugo |
| IARC, público-alvo 13+, anúncios «não», compras «não» | Falta (é no formulário) | Nelson |
| Parecer jurídico sobre marcas e, mais tarde, loot boxes | Falta | Nelson |
| Publicar na Play Store | Precisa de aprovação do Nelson | Nelson |

## 5. Fontes (consultadas a 2/1/2027, salvo indicação)
- Testes para contas pessoais: https://support.google.com/googleplay/android-developer/answer/14151465
- API alvo: https://developer.android.com/google/play/requirements/target-sdk
- Pagamentos e loot boxes: https://support.google.com/googleplay/android-developer/answer/9858738
- Data safety: https://support.google.com/googleplay/android-developer/answer/10787469
- UGC: https://support.google.com/googleplay/android-developer/answer/9876937
- Trader UE: https://support.google.com/googleplay/android-developer/answer/17594752
- Verificação de programador: https://developer.android.com/developer-verification
- IA generativa (não lida em detalhe): https://support.google.com/googleplay/android-developer/answer/14094294
- Não consegui ler: limites dos gráficos da ficha e a página IARC (as páginas que abri eram outras). Confirmar na Play Console.
