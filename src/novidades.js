/* Novidades do jogo (popup «Novidades» na 1.ª entrada depois de uma atualização, v259).
   COMO ACRESCENTAR (obrigatório em cada PR que sobe a versão e muda algo que o jogador vê):
   põe uma entrada NO TOPO da lista com o número da versão (o mesmo de APP_V em src/ui.js) e 1 a 3 itens [emoji, título curto, frase simples].
   Escreve em português de Portugal, para jogadores, sem jargão (nada de «cache», «servidor», «PR», nomes de funções).
   Correções que ninguém nota ou mudanças só técnicas: não precisam de entrada (a versão fica sem popup).
   Mais de uma versão por atualizar junta-se num só popup. Quem começa um jogo novo não vê o histórico. */
window.MISTER_NEWS = [
  { v: 292, n: [['🗄', 'Cofre com arte nova', 'A janela do cofre ganhou a imagem do cofre, mostra o prémio que saiu e a tua coleção de cosméticos do mês.']] },
  { v: 291, n: [['🗄', 'Cofres de evento', 'De 3 em 3 dias há um evento novo com uma missão simples. Joga, cumpre a missão e ganha cofres grátis com um prémio surpresa. Vês as hipóteses antes de abrir. Os cofres não se compram nem se trocam.']] },
  { v: 290, n: [['⚽', 'Menos goleadas', 'Quando uma equipa já vai a ganhar por muito, tira o pé do acelerador, e ser muito mais forte já não dá 7-0 atrás de 7-0. Ganhar continua a ser fácil, mas os jogos ficam mais equilibrados.']] },
  { v: 288, n: [['💶', 'Dinheiro e treino no fim do jogo', 'No ecrã do fim do jogo vês logo o dinheiro que o clube ganhou e os pontos de treino que a equipa somou.']] },
  { v: 287, n: [['🧾', 'Ícones únicos em cada sítio', 'Cada função tem agora o seu ícone: o Balneário já não tem três figuras e Online, Clubes, Prémios, Preparação e Calendário deixaram de repetir desenhos.']] },
  { v: 286, n: [['💎', 'Mais ícones novos', 'Dinheiro, prémios, calendário, mensagens, cadeados, direção, academia e muitos outros ganharam desenhos novos.']] },
  { v: 285, n: [['🏆', 'Ícones novos', 'Troféus, bola, medalhas, camisolas e muito mais ganharam desenhos novos, feitos à medida do Mister.']] },
  { v: 283, n: [['📋', 'Sorteio, jogos e classificação à mão', 'Na Taça e no Campeonato online há um botão que te leva ao sorteio, aos resultados, à classificação e aos marcadores.'], ['🎯', 'Tática do torneio com a equipa completa', 'Se um convocado já saiu do teu plantel, a tática do torneio continua a funcionar com a convocatória que escolheste.']] },
  { v: 282, n: [['📡', 'Torneios online sem ecrã vazio', 'Depois de te inscreveres vês logo o teu torneio, com o botão «Tática». Se der erro, há «Tentar de novo» e os Lances do teu jogo estão à mão.'], ['⚽', 'Jogo em direto mais claro', 'O comentário do jogo fica numa faixa própria e já não tapa os jogadores.'], ['👤', 'Conta mais clara', 'Em Opções > Conta vês como entraste, o teu email e o teu ID curto.']] },
  { v: 278, n: [['🏆', 'Fim de jogo com emoção', 'Ao apitar o fim vês logo VITÓRIA, EMPATE ou DERROTA, os golos, o homem do jogo e o que diz o treinador. As contas ficam no botão «Contas e evolução».'], ['👕', 'Camisolas no campo', 'Os jogadores têm a camisola do clube com o número. A ★ dourada marca o craque, o C o capitão e um anel avisa quem veio com pouca forma.'], ['📱', 'Mais espaço no telemóvel deitado', 'O cabeçalho ficou mais fino e a Tática mostra o relvado inteiro.']] },
  { v: 277, n: [['❓', 'Menus mais limpos', 'As explicações saíram dos menus e estão todas no botão «?». Os Torneios online também ficaram mais simples.']] },
  { v: 276, n: [['🎲', 'Sorteio e aviso nos Torneios online', 'Vê o sorteio da taça e do campeonato e recebe um número vermelho no ícone dos Torneios online quando há novidades.']] },
  { v: 275, n: [['📡', 'Torneios online por dentro', 'Vê os resultados de todos os jogos, o quadro ou a classificação, os marcadores e o relato do teu jogo (golos e cartões).']] },
  { v: 274, n: [['💎', 'Metas de qualidade certas', 'As metas «Ter um jogador com qualidade» passam a usar a qualidade que vês (0-100): 60 e 75. Quem já tinha cumprido não perde nada.']] },
  { v: 273, n: [['⚽', 'Marcadores mais claros', 'Golos e cartões aparecem numa linha do tempo, com o minuto ao centro e cada equipa de seu lado.']] },
  { v: 271, n: [['⏩', 'Jogo em direto mais limpo', 'O botão de saltar o jogo saiu. Ficam só Lento, Normal e Rápido.']] },
  { v: 270, n: [['👕', 'Equipamentos diferentes', 'Se duas equipas têm a mesma cor, a visitante joga com o segundo equipamento.'], ['🚩', 'Menos foras de jogo', 'Os avançados respeitam a linha do penúltimo defesa e só de vez em quando passam dela.']] },
  { v: 269, n: [['🔀', 'Mudar a posição', 'Na ficha do jogador, gasta 50 moedas Mister para o passar a uma posição vizinha. Fica natural lá, mas perde um pouco de qualidade.'], ['✂️', 'Baixar o salário', 'Por 40 moedas Mister baixas 10% ao salário de um jogador, 1 vez por contrato e no máximo 3 vezes por época.']] },
  { v: 268, n: [['🔭', 'Olheiros de três em três meses', 'Os olheiros passam a trazer jovens só de três em três meses, mas agora cada um traz 6 de cada vez (antes eram 2 por mês). Vês quanto falta para a próxima lista na Academia.']] },
  { v: 267, n: [['🎉', 'Mais festa no golo', 'O golo tem agora gritos, cânticos, palmas e fogo de artifício. Sem golo, os adeptos já não fazem «óóó».']] },
  { v: 264, n: [['⚽', 'Jogo em direto em ecrã completo', 'O campo ocupa o ecrã todo, com o placar e os botões por cima. As bolinhas mostram o número da camisola.'], ['🟨', 'Marcadores e cartões', 'Nova aba «Marcadores» com golos, assistências e cartões de cada equipa. A aba das substituições ficou só com notas e trocas.'], ['🏆', 'Competição sempre visível', 'Vês em baixo, no canto, se o jogo é de campeonato, taça ou outra competição.']] },
  { v: 262, n: [['🔊', 'Sons de estádio', 'Público a vibrar durante o jogo, apito do árbitro, chutos, defesas, golos e cartões. Nas Opções podes ligar, desligar e ajustar o volume.']] },
  { v: 261, n: [['🔇', 'Som da abertura', 'No iPhone, o som da abertura já pára quando tocas para saltar.']] },
  { v: 260, n: [['🏆', 'Tática do torneio igual à do solo', 'O botão «Tática» dos torneios online abre o mesmo ecrã da Tática: campo, banco, sistema, mentalidade e instruções. Só com os convocados, e não muda a tática do teu jogo a solo.']] },
  { v: 258, n: [['🎓', 'Júnior com 19 anos', 'O salário que aparece no aviso já é o mesmo que vais pagar ao subir o jogador.']] },
  { v: 257, n: [['🏆', 'Torneios online: convocatória e tática', 'Depois de te inscreveres a convocatória fica fechada. Podes mudar a tática (formação, onze e suplentes) até às 20:30 de cada dia de jogo.']] },
  { v: 256, n: [['🎓', 'Juniores com 19 anos', 'Quando um júnior faz 19 anos, tens de decidir: subir à equipa principal ou dispensar. Já não saem sozinhos.']] },
  { v: 255, n: [['🎓', 'Academia por escalão', 'Na Academia há um botão por escalão (Juniores, Juvenis, Iniciados, Infantis). Carrega num para ver essa equipa.']] },
  { v: 254, n: [['❓', 'Menus mais limpos', 'As explicações saíram das páginas e estão no botão «?» de cada menu.']] },
  { v: 253, n: [['🔍', 'Raridade guardada', 'A raridade que já descobriste não desaparece quando muda a época.']] },
  { v: 252, n: [['🪙', 'Moedas Mister a saltar', 'Ganhas moedas e elas saltam até à carteira, tantas quantas ganhaste.'], ['🧢', 'Regras do capitão', 'Só podes nomear outro capitão se o atual estiver ausente ou passadas 20 semanas.']] },
  { v: 250, n: [['🪙', 'Carteira de moedas Mister', 'A carteira explica como ganhar moedas (início, vitórias, títulos) e em que as gastar.']] },
  { v: 249, n: [['📋', 'Convocatória nos torneios online', 'Ao inscreveres-te escolhes os jogadores do teu plantel que vão ao torneio.']] },
  { v: 248, n: [['✏️', 'Mudar o nome do jogador', 'O lápis na ficha do jogador volta a funcionar. Custa 3 moedas Mister e só pagas se o nome for aceite.']] },
  { v: 247, n: [['🏗️', 'Obras na Academia', 'Melhorar a Academia leva algumas semanas e tem custo, como as obras do Clube.']] },
  { v: 245, n: [['💰', 'Obras mais caras', 'A partir do nível 10 cada melhoria custa bastante mais.']] },
  { v: 242, n: [['🔴', 'Pontos vermelhos nos menus', 'Academia e Balneário mostram um ponto vermelho com o número de coisas à tua espera.'], ['📡', 'Torneios online mais cedo', 'Abrem a partir do nível 8 de treinador.']] },
  { v: 240, n: [['🏟️', 'Ecrã inicial novo', 'Novo ecrã inicial e novo «Novo jogo», com estádio, emblemas e cores do clube.']] },
  { v: 239, n: [['⚙️', 'Opções mais simples', 'As Opções ficaram só com Sons, Apagar equipa e Conta.']] },
  { v: 233, n: [['▶️', 'Entras direto no jogo', 'Ao abrir, o jogo continua logo onde ficaste, sem menu pelo meio.']] },
  { v: 231, n: [['🏆', 'Torneios online', 'Uma taça por dia e um campeonato à parte, jogados com a equipa do teu clube.']] }
];
