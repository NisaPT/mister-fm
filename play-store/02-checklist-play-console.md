# 2. Lista de verificação da Play Console

Marca à medida que fazes. Tudo o que abaixo é "só o Nelson pode fazer" exige a tua conta Google. Fontes oficiais conferidas a 15/12/2026; **confirma sempre nas páginas da Google antes de avançares, estas regras mudam.**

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
- [ ] Carregar o `.aab` primeiro numa faixa de **Teste interno** (sem revisão longa) para obteres o SHA-256 do Play App Signing e fechares o assetlinks (ver [01](01-gerar-aab.md)).
- [ ] Depois: **Teste fechado**, adicionar testadores, lançar, esperar 14 dias, candidatar-se à produção.

## C. Declarações obrigatórias (Política → Conteúdo da app)
| Item | Resposta provável para o Mister | Notas |
|---|---|---|
| **Política de privacidade** | URL público da política | Ver [03](03-politica-de-privacidade.md): é preciso publicá-la num endereço público |
| **Acesso à app** | "Partes da app restritas por login" | O jogo **obriga a entrar com Google**. Os revisores da Google precisam de entrar: ver aviso abaixo |
| **Anúncios** | **Sim, contém anúncios** | Vídeos recompensados opcionais (Google AdMob, v162): dinheiro do jogo, 1 Ouro por dia e bónus a solo. Marcar «Contém anúncios» e declarar o **ID de publicidade** (ver D). Consentimento UMP antes do 1.º anúncio |
| **Classificação de conteúdo** | Questionário IARC | Futebol de gestão, sem violência, sem apostas com dinheiro real, sem compras. Esperado: PEGI 3 / Todos (com anúncios e itens pagos, o questionário pergunta por ambos: responde que sim). Mas responde **tu**, com verdade, no questionário |
| **Público-alvo** | **13+** ou 16+ (não crianças) | Escolher "crianças" ativa a política Famílias, com muito mais exigências (SDKs certificados, etc.). Como há login Google, não apontar a menores de 13 |
| **Notícias / COVID / Governo / Saúde / Financeiro** | Não | "Financeiro" não: o dinheiro é fictício dentro do jogo |
| **Segurança dos dados** | Ver secção D | |
| **Eliminação de conta** | Sim, dentro da app e por URL | Já existe: *Opções → Conta → Apagar conta* e a página `apagar-conta.html` (URL: `https://nisapt.github.io/mister-fm/apagar-conta.html`). A Google exige as duas |
| **Compras na app** | Sim (Ouro Mister e «sem anúncios») | Ver [08](08-compras-na-app.md). Os vídeos recompensados não são compras: dão dinheiro do jogo e 1 Ouro por dia (limite global de 1000 Ouro grátis em 50 dias). Já não há packs por vídeo |

**Aviso importante sobre o login:** se a revisão não conseguir entrar, a app é rejeitada. Em "Acesso à app" a Google pede credenciais de teste. Com login **só com Google** não há como dar uma conta com palavra-passe sem criares uma conta Google só para isso (aceitável: cria `mister.revisao@gmail.com` ou semelhante, **sem verificação em dois passos**, e dá as credenciais nesse formulário). Alternativa melhor: ativar o login por email/palavra-passe (já existe no código, `emailLogin: false` em `firebase-config.js`; liga-se com `true` e ativando "Email/palavra-passe" na consola Firebase). Isso mudaria o jogo na web (aparece uma opção nova), por isso **não o fiz**; decide tu.

## D. Segurança dos dados (resposta sugerida)
A Google pede que declares o que a app (incluindo o Firebase) recolhe. Proposta, de acordo com o código (`firebase-adapter.js`, `firestore.rules`):

| Tipo de dado | Recolhido? | Finalidade | Partilhado com terceiros? | Opcional? |
|---|---|---|---|---|
| Endereço de email | Sim (login Google) | Gestão da conta, funcionalidade da app | Não | Não (login obrigatório) |
| Nome | Sim (nome da conta Google) | Gestão da conta | Não | Não |
| Identificadores de utilizador (uid do Firebase) | Sim | Gestão da conta, funcionalidade | Não | Não |
| Fotografia de perfil | Lida da conta Google para mostrar o avatar | Funcionalidade | Não | Não |
| **Identificadores de dispositivo ou outros** (Firebase installation ID, guardado só como hash 12 meses) | Sim, desde a v161 (bónus de boas-vindas) | Prevenção de fraude e abuso | Não (prestador de serviços: Firebase) | Não |
| Conteúdo gerado pelo utilizador / dados do jogo (jogos gravados, nome de treinador, salas) | Sim | Funcionalidade (gravação na nuvem, jogo online) | Não | Não |
| **Identificador de publicidade (Android Advertising ID)** | Sim (pelo Google AdMob SDK) | Publicidade ou marketing, prevenção de fraude, análise | **Sim**, com a Google AdMob | Sim: depende do consentimento UMP; sem consentimento, anúncios não personalizados |
| Interações com a app / diagnóstico (dados do SDK de anúncios: IP, modelo, idioma, vídeos vistos) | Sim | Publicidade, prevenção de fraude | Sim, com a Google AdMob | Sim |
| Histórico de compras | Sim (confirmação da Google Play: produto e conta) | Funcionalidade | Não | Não |
| Localização, contactos, ficheiros, fotos, áudio, histórico de pesquisa, dados de cartão | **Não** | | | |

- **Encriptado em trânsito:** Sim (HTTPS/Firebase).
- **Pedido de eliminação:** Sim (dentro da app e por `apagar-conta.html`).
- O Firebase (Google) trata os dados em nome do Mister: segundo a Google, isso é *prestador de serviços*, **não** conta como "partilha". Mas confirma na ajuda da Play Console ("Dados do utilizador").
- **v161:** a linha «Identificadores de dispositivo» é nova: declara-a em *Segurança dos dados → Identificadores de dispositivo ou outros*, finalidade «Prevenção de fraude, segurança e conformidade». Atualiza também a política publicada (privacidade.html) antes de enviar a versão.
- Avisos push: o código tem suporte mas `vapidKey` está vazia, ou seja, **não está ativo**. Se o ativares um dia, passa a recolher "identificadores de dispositivo" (token FCM) e tens de atualizar esta declaração e a política.
- **Anúncios (v162):** na Segurança dos dados, o AdMob conta como **partilha** (não como prestador de serviços): declarar o ID de publicidade e os dados do SDK como partilhados para «Publicidade ou marketing». Guardamos também, por conta, a contagem diária de vídeos e os registos de verificação (SSV), apagados com a conta.
- Não há Firebase Analytics nem Crashlytics no código: se um dia os acrescentares, atualiza a declaração.

## E. Requisitos técnicos atuais (conferidos)
- **API alvo mínima:** novas apps e atualizações têm de ter como alvo **Android 16 (API 36) ou superior desde 31/08/2026** ([Google](https://support.google.com/googleplay/android-developer/answer/11926878)). Há possibilidade de prorrogação até 01/11/2026 (já passou); hoje, qualquer app nova tem de ser API 36+.
- Formato: **Android App Bundle (.aab)**, não APK.
- Tamanho mínimo da app: a TWA é minúscula (alguns MB).
- Faixa de teste fechado: pode demorar a aparecer disponível para testadores (primeira revisão da app).

## F. Antes de submeter, rever a política da Google
- [ ] Propriedade intelectual / marcas: ver [06](06-marcas-registadas.md).
- [ ] "Funcionalidade mínima" para TWA: o jogo é uma app completa e funciona offline (service worker), por isso cumpre. Mas o login Google tem de funcionar dentro da app (ver [07](07-login-google-e-firebase-na-twa.md)).
- [ ] Capturas e textos sem referências a "grátis"/"nº 1" sem prova, sem logótipos de terceiros (ver 05 e 06).
