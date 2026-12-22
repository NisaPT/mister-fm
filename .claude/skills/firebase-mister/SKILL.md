---
name: firebase-mister
description: Firebase do Mister para o Hugo (Servidor e Lançamento). Usar para fazer deploy das Cloud Functions, rever as tarefas agendadas (Cloud Scheduler), controlar custos e alertas de orçamento no plano Blaze, e para a lista de verificação antes e depois de um deploy. Não serve para regras do Firestore (usar firebase-security-rules-auditor) nem para o login da CLI (usar firebase-basics).
---

# Firebase do Mister (Functions, Scheduler, custos, Blaze)

Skill à medida deste repositório. Complementa `firebase-basics` (CLI, login, projeto) e `firebase-security-rules-auditor` (regras).

## Factos do projeto (confirmar no código antes de agir)
- Projeto Firebase: `mister---futebol` (ver `firebase-config.js`).
- Functions em `functions/` (Node 22, `firebase-functions` v2, região **europe-west1**). `firebase.json` só declara `functions` e `firestore.rules`.
- Funções chamáveis (`onCall`): `confirmarOuro`, `gastarOuro`, `apagarCarteira` (loja), `confirmarSemAnuncios`, `apagarConta`, `denunciarNome`, e as do Mundo Livre (`mundoEscolher`, `mundoEntrar` (2 GiB), `mundoLargar`, `mundoPresenca`, `mundoDenunciar`, `mundoTatica`, `mundoProposta`, `mundoToken`, `mundoAcoes`). Quase todas usam App Check (`functions/appcheck.js`).
- Trigger do Firestore: `avisarVez` (`rooms/{code}`).
- Tarefas agendadas (Cloud Scheduler, fuso `Europe/Lisbon`): `mundoJuntar` a cada 15 minutos, `mundoPasso` todos os dias às 20:00 (2 GiB, até 540 s), `mundoInatividade` todos os dias às 05:00.
- `functions/motor/` é gerado: tem de ser igual ao `index.html` (`CHECK=1 node tools/mk-motor.js`). Nunca editar à mão.
- Estimativa de custo do Mundo Livre: ver `MUNDO-LIVRE.md`. Avisos push e Blaze: `AVISOS.md`.

## Regras de ouro
1. **Nada é publicado sem o utilizador aprovar.** Deploy, mudança de plano e alterações de orçamento são passos do utilizador (ou só com «sim» explícito dele).
2. Usar sempre o projeto certo: `firebase use` e confirmar `mister---futebol` antes de qualquer comando que escreva.
3. Preferir `firebase deploy --only functions:<nome>` a um deploy geral. Deploy de tudo só quando a mudança o exige.
4. Nunca pôr chaves, contas de serviço (`*.json`) ou segredos no repositório. Segredos de funções: `firebase functions:secrets:set` (Secret Manager) e `defineSecret`.
5. Mudanças em `loja.js`, `anuncios.js`, `conta.js` ou nas regras passam também pela Sofia (segurança) e pelo Pedro (economia).

## Plano Blaze e custos
- Blaze é pago por utilização, mas o uso do Mister deve ficar quase todo na parte grátis. Exige cartão. **Confirmar sempre os preços e quotas atuais** em https://firebase.google.com/pricing e https://cloud.google.com/scheduler/pricing (mudam).
- Quem paga mais neste projeto: execuções das funções agendadas com 2 GiB (`mundoJuntar` corre 96 vezes por dia), leituras/escritas do Firestore (documentos grandes do Mundo Livre) e, em funções de 2.ª geração, o armazenamento de imagens no Artifact Registry.
- Cloud Scheduler: há um número pequeno de tarefas grátis por conta de faturação. O Mister tem 3 tarefas. Antes de criar uma 4.ª, confirmar o preço atual e o impacto.
- **Alertas de orçamento não param nada**, só avisam por email. Para limitar danos a sério: pôr alertas a 50 %, 90 % e 100 % de um valor baixo (por exemplo 1 €), e saber desligar à mão (ver «Travão de emergência»).
- Passos para o utilizador (consola Google Cloud, Faturação → Orçamentos e alertas): criar orçamento do projeto, valor mensal baixo, limiares de email. Confirmar que o email de faturação é lido.

## Antes de um deploy (lista)
1. `git status` limpo e na branch certa; `node --check functions/*.js`.
2. `CHECK=1 node tools/mk-motor.js` e o CI «Verificar sincronia» em verde.
3. `cd functions && npm ci` (ou `npm install`) sem avisos graves; Node 22.
4. Ver `firebase functions:list` para saber o que existe hoje.
5. Para funções agendadas: o que muda no horário ou na memória? Estimar o custo novo.
6. Pedir ao utilizador o «sim» e dizer exatamente o comando.

## Depois de um deploy (lista)
1. `firebase functions:list` mostra as funções esperadas, região europe-west1.
2. Ler os logs: `firebase functions:log --only <nome>` (ou Cloud Logging) sem erros novos.
3. Chamar uma função inofensiva da app e ver que responde. App Check ativo só depois de a app o enviar (ver `appcheck.js`).
4. Nos dois dias seguintes, ver Faturação → Relatórios para confirmar que o custo bate com a estimativa.

## Travão de emergência (custo a disparar)
1. Consola Cloud Scheduler: **pausar** a tarefa suspeita (`mundoJuntar`, `mundoPasso`, `mundoInatividade`).
2. Se for uma função chamável em ciclo: remover a função com `firebase functions:delete <nome> --region europe-west1` (pedir «sim» ao utilizador) ou publicar uma versão sem ela.
3. Verificar abuso: App Check desligado? Pedidos anormais nos logs? Avisar a Sofia.
4. Só em último caso, desassociar a faturação (o projeto volta a Spark e as funções param). Explicar ao utilizador o efeito antes.

## Problemas comuns
- Erro de permissões no deploy: faltam papéis IAM; ver mensagem e a página «Troubleshooting» da documentação Firebase.
- «Billing account required»: o projeto não está em Blaze.
- Função agendada não corre: ver se a tarefa está ativa no Cloud Scheduler e o fuso/horário; ver logs do último disparo.
- Timeout (540 s): reduzir trabalho por execução em vez de aumentar a memória.
