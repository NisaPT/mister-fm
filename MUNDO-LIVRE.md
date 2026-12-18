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

## Fase 2 (por fazer): simulação no servidor
- Cloud Function agendada que carrega o mundo, corre o motor (já corre em Node, ver `tools/stress2.js`) e grava. **Plano Blaze** necessário (já preciso para os avisos push).
- Tempo real: p. ex. 1 jornada por dia, com hora fixa; decisões (tática, onze, propostas) guardadas por clube e aplicadas no passo diário. Não se espera por ninguém.
- O motor tem de aceitar centenas de humanos em `S.humans` (hoje foi pensado para 1 a 4).
- **Custo**: um passo diário é 1 leitura + 1 escrita de ~alguns MB em partes de 200 KB, mais o tempo de CPU da função; ordem de grandeza de cêntimos por dia; planear memória (≥1 GiB) e tempo (≤9 min).
- **Anti-batota nas transferências**: limite de negócios entre os mesmos dois treinadores por época, preços dentro de uma banda do valor, bloqueio de negócios entre contas criadas há pouco.
- **Classificação e histórico**: tabelas das ligas, títulos e lista de treinadores por época (`treinadores/{uid}` já tem `titulos` e `epocas`).
- **Notificações**: jogo, proposta, fim de contrato e aviso de inatividade aos 10 dias (push já existe em `functions/index.js`).
- **Reinício**: no fim de cada época de 2 meses reais, os clubes mantêm treinador; um "mundo novo" (w2) abre quando houver reinício de dados, e o histórico de títulos fica por conta.
