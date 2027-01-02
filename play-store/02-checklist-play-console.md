# 2. Lista de verificação da Play Console

**Versão 1 (Play Store): sem anúncios e sem compras na app.** Tudo o que abaixo reflete isso; a ficha está em [04](04-textos-da-loja.md). Marca à medida que fazes. Tudo o que abaixo é "só o Nelson pode fazer" exige a tua conta Google. Fontes oficiais conferidas a 15/12/2026; **confirma sempre nas páginas da Google antes de avançares, estas regras mudam.**

## A. Conta de programador
- [ ] Taxa única de **25 US$** (paga com cartão, sem renovação anual).
- [ ] Verificação de identidade (documento) e, em Android, verificação de um telemóvel/dispositivo, conforme a Google pedir.
- [ ] **Conta pessoal vs organização**
  - *Pessoal*: sem empresa, é a mais barata e simples. Mas, segundo a [página oficial da Google](https://support.google.com/googleplay/android-developer/answer/14151465), as contas pessoais criadas depois de 13/11/2023 têm de fazer um **teste fechado com pelo menos 12 testadores com adesão ativa durante 14 dias seguidos** antes de poderem pedir acesso à produção (botão "Candidatar-se à produção" no Painel; a análise costuma demorar até 7 dias). Quem sair e voltar a aderir reinicia os 14 dias. O nome verdadeiro do programador aparece na ficha da loja.
  - *Organização*: exige empresa registada e número D-U-N-S; a página que li só menciona o teste dos 12 testadores para contas pessoais, mas não consegui confirmar na própria Play Console se as organizações têm outra exigência. Só faz sentido se já tiveres ou fores criar empresa.
  - **Recomendação:** conta pessoal + teste fechado. Pede a 12 a 15 amigos/familiares (precisam de uma conta Google e de um telemóvel Android; entram por um link ou por um grupo Google que indicas na Play Console). Convida logo mais de 12, porque alguns desistem.
- [ ] Endereço público de contacto (email) e, se a Google pedir, morada: ficam visíveis na loja. Usa um email só para isto.

## B. Criar a app
- [ ] Nome: ver [04](04-textos-da-loja.md). Idioma predefinido: Português (Portugal). Tipo: **Jogo**, categoria *Desporto* ou *Simulação* (ver 04). Gratuita.
- [ ] Carregar o `.aab` primeiro numa faixa de **Teste interno** (sem revisão longa) para obteres o SHA-256 do Play App Signing e o registares no Firebase e no App Check (ver [01](01-gerar-aab.md)).
- [ ] Depois: **Teste fechado**, adicionar testadores, lançar, esperar 14 dias, candidatar-se à produção.

## C. Declarações obrigatórias (Política → Conteúdo da app)
| Item | Resposta provável para o Mister | Notas |
|---|---|---|
| **Política de privacidade** | URL público da política | Ver [03](03-politica-de-privacidade.md): é preciso publicá-la num endereço público |
| **Acesso à app** | "Partes da app restritas por login" | O login Google é **opcional** («Jogar sem conta» joga-se logo), mas a **gravação na nuvem e o jogo online** só funcionam com conta. Como há funcionalidades atrás de login, a Google pede credenciais de teste: ver aviso abaixo |
| **Anúncios** | **Não, não contém anúncios** | A v1 não leva AdMob nem Play Billing (`app/variante.json` com `loja:false`). Não declarar ID de publicidade (ver D e o aviso AD_ID) |
| **Classificação de conteúdo** | Questionário IARC | Futebol de gestão, sem violência, sem apostas com dinheiro real, **sem anúncios e sem compras**. Responde «não» a compras digitais e a anúncios. Atenção à pergunta sobre **interação entre utilizadores** (salas online com nomes de treinador visíveis aos outros): responde com verdade conforme o que a app permite. Esperado: PEGI 3 / Todos, mas responde **tu** e confirma o resultado |
| **Público-alvo** | **13+** ou 16+ (não crianças) | Escolher "crianças" ativa a política Famílias, com muito mais exigências (SDKs certificados, etc.). Como há login Google, não apontar a menores de 13 |
| **Notícias / COVID / Governo / Saúde / Financeiro** | Não | "Financeiro" não: o dinheiro é fictício dentro do jogo |
| **Segurança dos dados** | Ver secção D | |
| **Eliminação de conta** | Sim, dentro da app e por URL | Já existe: *Opções → Conta → Apagar conta* e a página `apagar-conta.html` (URL: `https://nisapt.github.io/mister-fm/apagar-conta.html`). A Google exige as duas |
| **Compras na app** | **Não** | Não criar produtos nem perfil de pagamentos para a v1. A loja de Ouro e os vídeos recompensados estão desligados na app (ver [08](08-compras-na-app.md), só para uma versão futura). O Ouro grátis (bónus de boas-vindas, login diário, conquistas) não é compra |

**Decisões do Nelson (2 de janeiro de 2027):** sem morada pública nos Termos (a morada vai só na conta de programador da Play Console); contas inativas há 24 meses podem ser apagadas (já nos Termos e na privacidade; a função está em simulação até haver ordem expressa); para a revisão da Google usa-se uma **conta Google de teste** (sem verificação em dois passos), sem ativar email e palavra-passe no jogo.

**Pendentes do Nelson (não inventar):**
- [ ] **Email dedicado** de suporte e privacidade: hoje os textos usam nisartspt@gmail.com. Indica se mudas; depois trocamos em termos, privacidade, apagar-conta e ficha da loja.
- [ ] **Origem das imagens** (medalhas, bolas, molduras, figura do jogador, intro): por IA, feitas por ti ou de outra fonte? A Play e o direito de autor pedem que consigas dizer de onde vêm; se forem geradas por IA, a declaração de conteúdo da ficha tem de o refletir.
- [ ] **Chat livre:** confirmar que o jogo não tem chat livre entre jogadores (só nomes, com filtro e denúncia). Se tiver, muda a classificação etária e o conteúdo gerado por utilizadores.
- [ ] **Revisão por advogado** dos Termos e da política, se a quiseres antes de publicar.
- [ ] **Conta Google de teste** para a revisão: criar e guardar as credenciais (não vão para o repositório).

**Aviso importante sobre o login:** o login é opcional, mas o jogo online e a nuvem precisam dele; se a revisão não conseguir testá-los, pode rejeitar. Em "Acesso à app" a Google pede credenciais de teste. Com login **só com Google** não há como dar uma conta com palavra-passe sem criares uma conta Google só para isso (aceitável: cria `mister.revisao@gmail.com` ou semelhante, **sem verificação em dois passos**, e dá as credenciais nesse formulário). Alternativa melhor: ativar o login por email/palavra-passe (já existe no código, `emailLogin: false` em `firebase-config.js`; liga-se com `true` e ativando "Email/palavra-passe" na consola Firebase). Isso mudaria o jogo na web (aparece uma opção nova), por isso **não o fiz**; decide tu.

## D. Segurança dos dados (resposta sugerida para a v1, sem anúncios nem compras)
A Google pede que declares o que a app (incluindo o Firebase) recolhe. Proposta, de acordo com o código (`firebase-adapter.js`, `firestore.rules`):

| Tipo de dado | Recolhido? | Finalidade | Partilhado com terceiros? | Opcional? |
|---|---|---|---|---|
| Endereço de email | Sim, só se entrares com Google | Gestão da conta, funcionalidade | Não | **Sim** (podes jogar sem conta) |
| Nome | Sim (nome da conta Google) | Gestão da conta | Não | Sim |
| Identificadores de utilizador (uid do Firebase) | Sim, com conta | Gestão da conta, funcionalidade | Não | Sim |
| Fotografia de perfil | Lida da conta Google para o avatar | Funcionalidade | Não | Sim |
| **Identificadores de dispositivo ou outros** (Firebase installation ID, guardado só como hash 12 meses) | Sim, com conta, no bónus de boas-vindas (v161) | Prevenção de fraude e abuso | Não (prestador de serviços: Firebase) | Sim (só com conta) |
| Conteúdo gerado pelo utilizador / dados do jogo (jogos gravados na nuvem, nome de treinador, salas) | Sim, com conta | Funcionalidade (gravação na nuvem, jogo online) | Não | Sim |
| **Registos de falhas / diagnóstico** (registo de erros v371: mensagem, ficheiro e linha, pilha até 600 caracteres, versão, ecrã, tamanho da janela; uid da conta só no id do documento, para o limite de 5 por dia) | Sim, com conta | Análise (corrigir falhas), funcionalidade | Não (prestador de serviços: Firebase) | Sim. Guardado 30 dias e apagado ao apagar a conta. Escolher «Registos de falhas» e «Diagnóstico»; sem nome, email nem save |
| Interações na app (clube, nome de treinador e data da última visita, visíveis a outros jogadores no Modo Online) | Sim, com conta | Funcionalidade | Não | Sim |
| **Registos de falhas / diagnóstico** (tipo e mensagem do erro, pilha técnica, versão, ecrã, tamanho da janela; ligado ao id da conta como pseudónimo) | Sim, só com conta, máx. 5 por conta e dia (v371) | Análise/correção de falhas (escolher «Funcionalidade da app» e, se a lista o pedir, «Análise») | Não | Sim (só com conta). Apagados ao fim de **30 dias** ou ao apagar a conta |
| **Comentários dos jogadores** («Reportar um bug» e «Sugerir uma melhoria», coleção `feedback`; texto até 500 caracteres + id da conta; versão e ecrã opcionais) | Sim, só com conta, máx. 3 por conta e dia (PR 416) | Funcionalidade da app / comunicações do programador | Não | Sim (o jogador escolhe enviar). Apagados ao fim de **90 dias** ou ao apagar a conta. Tipo Play: «Mensagens dentro da app / Outro conteúdo gerado pelo utilizador» |
| **Integridade do aparelho** (Play Integrity via Firebase App Check) | Sim, na app Android | Prevenção de fraude e segurança | Não (Google, prestador de serviços) | Não (faz parte da proteção da app) |
| Localização, contactos, ficheiros, fotos, áudio, histórico de pesquisa, **dados de cartão e histórico de compras**, **ID de publicidade** | **Não** | | | |

- **Opcional:** em todas as linhas com conta, marca «Os utilizadores podem optar por não fornecer estes dados» (o jogo funciona sem conta, só neste aparelho).
- **Encriptado em trânsito:** Sim (HTTPS/Firebase).
- **Pedido de eliminação:** Sim (dentro da app, em *Opções → Conta → Apagar conta*, e por `apagar-conta.html`). Ao apagar, apaga-se a conta e os jogos da nuvem; fica só o hash do aparelho até 12 meses (limite de 2 contas por instalação). Diz isto na política e não declares «dados apagados na totalidade» sem confirmar.
- O Firebase (Google) trata os dados em nome do Mister: *prestador de serviços*, **não** conta como "partilha". Confirma na ajuda da Play Console ("Dados do utilizador").
- Avisos push: `vapidKey` vazia, **não está ativo**. Se ativares, passa a recolher o token FCM e tens de atualizar esta declaração e a política.
- Não há Firebase Analytics nem Crashlytics (o registo de erros é nosso, na coleção «erros» do Firestore, e está declarado acima): se um dia acrescentares analítica, atualiza a declaração.
- **Anúncios e compras (só versão futura):** se ligares `loja:true`, voltam as linhas do AdMob (ID de publicidade e dados do SDK, **partilhados**, finalidade «Publicidade ou marketing») e do histórico de compras, e a ficha passa a «Contém anúncios» e «Compras na app».
- **Antes de enviar o `.aab` (risco de rejeição):** abre o `AndroidManifest.xml` final (Play Console → Qualidade → Android vitals, ou `bundletool dump manifest`) e confirma que **não** há `com.google.android.gms.permission.AD_ID` nem `APPLICATION_ID` do AdMob. Se houver, a declaração «sem anúncios/ID de publicidade» não bate com o pacote.

## E. Requisitos técnicos atuais (conferidos)
- **API alvo mínima:** novas apps e atualizações têm de ter como alvo **Android 16 (API 36) ou superior desde 31/08/2026** ([Google](https://support.google.com/googleplay/android-developer/answer/11926878)). Há possibilidade de prorrogação até 01/11/2026 (já passou); hoje, qualquer app nova tem de ser API 36+.
- Formato: **Android App Bundle (.aab)**, não APK.
- Tamanho mínimo da app: a app Capacitor leva o jogo dentro (sons, imagens, `intro.mp4`): medir o `.aab` (limite de 200 MB na base).
- Faixa de teste fechado: pode demorar a aparecer disponível para testadores (primeira revisão da app).

## F. Antes de submeter, rever a política da Google
- [ ] Propriedade intelectual / marcas: ver [06](06-marcas-registadas.md).
- [ ] "Funcionalidade mínima": a app é Capacitor com o jogo dentro do pacote (não é só um site numa casca), por isso cumpre. Mas o login Google tem de funcionar dentro da app (ver [07](07-login-google-e-firebase-na-twa.md)).
- [ ] **Política de privacidade publicada** (`privacidade.html`) e igual à v1: sem «contém anúncios» nem «compras na app», com login opcional, nuvem, hash do aparelho e eliminação de conta. O URL tem de abrir sem login.
- [ ] Capturas e textos sem referências a "grátis"/"nº 1" sem prova, sem logótipos de terceiros (ver 05 e 06).
