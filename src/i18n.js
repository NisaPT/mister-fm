/* Mister – idiomas (v139). Português (pt) é o idioma do jogo; en/es/fr/de são traduzidos no ecrã.
   Como funciona: o jogo continua a escrever os textos em português e este ficheiro traduz os textos
   (e title/placeholder/aria-label) que aparecem no ecrã, com um dicionário exato (números viram '#').
   Textos que não estão no dicionário ficam em português. Para acrescentar texto: uma linha em LEX,
   no formato  português|inglês|espanhol|francês|alemão  (emojis/pontuação nas pontas são ignorados). */
(function () {
  'use strict';
  var LANGS = [['pt', 'Português'], ['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch']];
  var KEY = 'mister.lang', IDX = { en: 1, es: 2, fr: 3, de: 4 };
  var LEX = [
    'Já sei jogar: saltar todos os tutoriais|I already know how to play: skip all tutorials|Ya sé jugar: saltar todos los tutoriales|Je sais déjà jouer : passer tous les tutoriels|Ich kann schon spielen: alle Tutorials überspringen',
    'Salários/sem|Wages/wk|Salarios/sem|Salaires/sem|Gehälter/Wo.',
    'forma média #%|average form #%|forma media #%|forme moyenne #%|Durchschnittsform #%',
    'Saltar tutorial|Skip tutorial|Saltar tutorial|Passer le tutoriel|Tutorial überspringen',
    'Entendi ✓|Got it ✓|Entendido ✓|Compris ✓|Verstanden ✓',
    'Entendido|Got it|Entendido|Compris|Verstanden',
    'Mais tarde|Later|Más tarde|Plus tard|Später',
    '‹ Anterior|‹ Previous|‹ Anterior|‹ Précédent|‹ Zurück',
    'Seguinte ›|Next ›|Siguiente ›|Suivant ›|Weiter ›',
    'Como subir de nível|How to level up|Cómo subir de nivel|Comment monter de niveau|So steigst du auf',
    // ----- ajuda e textos longos (v141)
    'A primeira gala é no fim desta época.|The first gala is at the end of this season.|La primera gala es al final de esta temporada.|La première gala a lieu à la fin de cette saison.|Die erste Gala findet am Ende dieser Saison statt.',
    'Os clubes mexem-se quando o mercado abre.|Clubs make their moves when the market opens.|Los clubes se mueven cuando abre el mercado.|Les clubs bougent quand le marché ouvre.|Die Vereine werden aktiv, wenn der Transfermarkt öffnet.',
    'Ainda não há dados. Joga algumas jornadas.|No data yet. Play a few matchdays.|Aún no hay datos. Juega algunas jornadas.|Pas encore de données. Joue quelques journées.|Noch keine Daten. Spiele ein paar Spieltage.',
    'Faz evoluir os guarda-redes mais depressa.|Makes goalkeepers improve faster.|Hace que los porteros evolucionen más rápido.|Fait progresser les gardiens plus vite.|Lässt Torhüter schneller besser werden.',
    'Mais merchandising e patrocínios por jogo.|More merchandising and sponsorship per match.|Más merchandising y patrocinios por partido.|Plus de merchandising et de sponsoring par match.|Mehr Merchandising und Sponsoring pro Spiel.',
    'Acelera o crescimento dos jovens da academia.|Speeds up the growth of academy youngsters.|Acelera el crecimiento de los jóvenes de la academia.|Accélère la croissance des jeunes de l\'académie.|Beschleunigt das Wachstum der Akademietalente.',
    'Lesões mais curtas e recuperação mais rápida.|Shorter injuries and faster recovery.|Lesiones más cortas y recuperación más rápida.|Blessures plus courtes et récupération plus rapide.|Kürzere Verletzungen und schnellere Erholung.',
    'O histórico aparece no fim da primeira época.|The history appears at the end of the first season.|El historial aparece al final de la primera temporada.|L\'historique apparaît à la fin de la première saison.|Der Verlauf erscheint am Ende der ersten Saison.',
    'Os melhores marcadores da liga aparecem aqui.|The league\'s top scorers appear here.|Los máximos goleadores de la liga aparecen aquí.|Les meilleurs buteurs de la ligue apparaissent ici.|Die besten Torschützen der Liga erscheinen hier.',
    'Relatórios melhores e avaliações mais exatas.|Better reports and more accurate assessments.|Mejores informes y valoraciones más exactas.|Meilleurs rapports et évaluations plus précises.|Bessere Berichte und genauere Bewertungen.',
    'Tira um filtro para veres o resto do plantel.|Remove a filter to see the rest of the squad.|Quita un filtro para ver el resto de la plantilla.|Retire un filtre pour voir le reste de l\'effectif.|Entferne einen Filter, um den Rest des Kaders zu sehen.',
    'Inclui jogos de todas as competições da época.|Includes matches from all competitions of the season.|Incluye partidos de todas las competiciones de la temporada.|Inclut les matchs de toutes les compétitions de la saison.|Enthält Spiele aller Wettbewerbe der Saison.',
    'Mantém a moral do plantel alta e a equipa unida.|Keeps squad morale high and the team united.|Mantiene alta la moral de la plantilla y al equipo unido.|Garde le moral de l\'effectif haut et l\'équipe unie.|Hält die Moral des Kaders hoch und die Mannschaft zusammen.',
    'As contas mensais aparecem depois do primeiro mês.|The monthly accounts appear after the first month.|Las cuentas mensuales aparecen después del primer mes.|Les comptes mensuels apparaissent après le premier mois.|Die Monatsabrechnung erscheint nach dem ersten Monat.',
    'Escolher a equipa automaticamente antes de cada jogo|Pick the team automatically before each match|Elegir el equipo automáticamente antes de cada partido|Choisir l\'équipe automatiquement avant chaque match|Mannschaft vor jedem Spiel automatisch aufstellen',
    'Mais hospitalidade e adeptos dispostos a pagar mais.|More hospitality and fans willing to pay more.|Más hospitalidad y aficionados dispuestos a pagar más.|Plus d\'hospitalité et de supporters prêts à payer davantage.|Mehr Hospitality und Fans, die bereit sind, mehr zu zahlen.',
    'A condição física recupera mais depressa entre jogos.|Fitness recovers faster between matches.|La condición física se recupera más rápido entre partidos.|La condition physique récupère plus vite entre les matchs.|Die Fitness erholt sich zwischen Spielen schneller.',
    'As melhores notas aparecem depois dos primeiros jogos.|The best ratings appear after the first matches.|Las mejores notas aparecen después de los primeros partidos.|Les meilleures notes apparaissent après les premiers matchs.|Die besten Noten erscheinen nach den ersten Spielen.',
    'Os jogadores evoluem mais depressa e recuperam melhor.|Players develop faster and recover better.|Los jugadores evolucionan más rápido y se recuperan mejor.|Les joueurs progressent plus vite et récupèrent mieux.|Spieler entwickeln sich schneller und erholen sich besser.',
    'Toca num jogo para ver o dia, o resultado e os atalhos.|Tap a match to see the day, the result and the shortcuts.|Toca un partido para ver el día, el resultado y los atajos.|Touche un match pour voir le jour, le résultat et les raccourcis.|Tippe auf ein Spiel, um Tag, Ergebnis und Kurzbefehle zu sehen.',
    'A relação com os adeptos e com o lado comercial do clube.|The relationship with the fans and the club\'s commercial side.|La relación con la afición y con el lado comercial del club.|La relation avec les supporters et le côté commercial du club.|Die Beziehung zu den Fans und die kommerzielle Seite des Vereins.',
    'Valores da tua divisão: iguais para todos os clubes dela.|Values for your division: the same for all its clubs.|Valores de tu división: iguales para todos sus clubes.|Valeurs de ta division : les mêmes pour tous ses clubs.|Werte deiner Liga: für alle Vereine gleich.',
    'Estimativas de potencial mais fiáveis e melhores negócios.|More reliable potential estimates and better deals.|Estimaciones de potencial más fiables y mejores negocios.|Estimations de potentiel plus fiables et meilleures affaires.|Zuverlässigere Potenzialeinschätzungen und bessere Geschäfte.',
    'Mais olheiros disponíveis e relatórios de jovens melhores.|More scouts available and better youth reports.|Más ojeadores disponibles y mejores informes de jóvenes.|Plus de recruteurs disponibles et de meilleurs rapports sur les jeunes.|Mehr Scouts verfügbar und bessere Jugendberichte.',
    'Pede jogadores emprestados na lista de baixo, com o mercado aberto.|Ask for loan players from the list below, with the market open.|Pide jugadores cedidos en la lista de abajo, con el mercado abierto.|Demande des joueurs en prêt dans la liste ci-dessous, marché ouvert.|Frage Leihspieler in der Liste unten an, bei geöffnetem Markt.',
    'Prepara o adversário: relatório detalhado e pequeno bónus nos jogos.|Prepare for the opponent: detailed report and a small bonus in matches.|Prepara al rival: informe detallado y pequeña bonificación en los partidos.|Prépare l\'adversaire : rapport détaillé et petit bonus en match.|Bereite den Gegner vor: detaillierter Bericht und kleiner Bonus in Spielen.',
    'Vitórias (# XP), empates (#) e derrotas (#). Jogos europeus valem mais.|Wins (# XP), draws (#) and defeats (#). European matches are worth more.|Victorias (# XP), empates (#) y derrotas (#). Los partidos europeos valen más.|Victoires (# XP), nuls (#) et défaites (#). Les matchs européens valent plus.|Siege (# XP), Unentschieden (#) und Niederlagen (#). Europäische Spiele zählen mehr.',
    'Nenhum pedido pendente. Quem for ignorado fica descontente e a moral desce.|No pending requests. Anyone ignored becomes unhappy and morale drops.|Ninguna petición pendiente. Quien sea ignorado se queda descontento y la moral baja.|Aucune demande en attente. Ceux qui sont ignorés deviennent mécontents et le moral baisse.|Keine offenen Wünsche. Wer ignoriert wird, ist unzufrieden und die Moral sinkt.',
    'Ofensivo ajuda no ataque mas deixa buracos atrás; defensivo faz o contrário.|Attacking helps in attack but leaves gaps at the back; defensive does the opposite.|Ofensivo ayuda en ataque pero deja huecos atrás; defensivo hace lo contrario.|Offensif aide en attaque mais laisse des trous derrière ; défensif fait le contraire.|Offensiv hilft im Angriff, lässt aber Lücken hinten; defensiv macht das Gegenteil.',
    'Os relatórios chegam às Mensagens a cada duas semanas. Define onde procurar.|Reports arrive in Messages every two weeks. Set where to look.|Los informes llegan a Mensajes cada dos semanas. Define dónde buscar.|Les rapports arrivent dans Messages toutes les deux semaines. Définis où chercher.|Berichte kommen alle zwei Wochen in die Nachrichten. Lege fest, wo gesucht wird.',
    'Os juniores jogam todas as semanas de campeonato. Os resultados aparecem aqui.|The youth teams play every league week. Results appear here.|Los juveniles juegan todas las semanas de liga. Los resultados aparecen aquí.|Les jeunes jouent toutes les semaines de championnat. Les résultats apparaissent ici.|Die Jugendteams spielen jede Ligawoche. Die Ergebnisse erscheinen hier.',
    'Grupos descontentes arrastam-se uns aos outros: cuida do capitão e das promessas.|Unhappy groups drag each other down: look after the captain and the promises.|Los grupos descontentos se arrastran unos a otros: cuida del capitán y de las promesas.|Les groupes mécontents s\'entraînent mutuellement : occupe-toi du capitaine et des promesses.|Unzufriedene Gruppen ziehen sich gegenseitig runter: Kümmere dich um den Kapitän und die Versprechen.',
    'Mais olheiros dão relatórios mais frequentes e estrelas de potencial mais fiáveis.|More scouts give more frequent reports and more reliable potential stars.|Más ojeadores dan informes más frecuentes y estrellas de potencial más fiables.|Plus de recruteurs donnent des rapports plus fréquents et des étoiles de potentiel plus fiables.|Mehr Scouts liefern häufigere Berichte und zuverlässigere Potenzialsterne.',
    'Não tens ninguém emprestado. Empresta jovens na ficha do jogador para ganharem rodagem.|You have nobody on loan. Loan youngsters out from the player profile so they get experience.|No tienes a nadie cedido. Cede jóvenes desde la ficha del jugador para que ganen rodaje.|Tu n\'as personne en prêt. Prête des jeunes depuis la fiche du joueur pour qu\'ils prennent du rythme.|Du hast niemanden verliehen. Verleihe Talente im Spielerprofil, damit sie Spielpraxis sammeln.',
    'Reservas e jovens que os clubes aceitam emprestar. Pagas o salário até ao fim da época.|Reserves and youngsters that clubs agree to loan. You pay the wage until the end of the season.|Suplentes y jóvenes que los clubes aceptan ceder. Pagas el salario hasta el final de la temporada.|Remplaçants et jeunes que les clubs acceptent de prêter. Tu paies le salaire jusqu\'à la fin de la saison.|Reservisten und Talente, die Vereine verleihen. Du zahlst das Gehalt bis zum Saisonende.',
    'No jogo seguinte, os prémios do jogo (golos, vitória, baliza inviolada…) valem a dobrar.|In the next match, match bonuses (goals, win, clean sheet…) are doubled.|En el siguiente partido, las primas del partido (goles, victoria, portería a cero…) valen el doble.|Au match suivant, les primes de match (buts, victoire, cage inviolée…) sont doublées.|Im nächsten Spiel zählen die Spielprämien (Tore, Sieg, weiße Weste …) doppelt.',
    'O estádio vai ficar meio vazio: a atmosfera e as receitas de camarotes e merchandising caem.|The stadium will be half empty: the atmosphere and the revenue from boxes and merchandising fall.|El estadio quedará medio vacío: la atmósfera y los ingresos de palcos y merchandising bajan.|Le stade sera à moitié vide : l\'ambiance et les revenus des loges et du merchandising baissent.|Das Stadion wird halb leer sein: Atmosphäre sowie Logen- und Merchandising-Einnahmen sinken.',
    'Balneário feliz no fim de cada mês: até #. Responder bem a pedidos e cumprir promessas também conta.|Happy dressing room at the end of each month: up to #. Answering requests well and keeping promises also counts.|Vestuario feliz al final de cada mes: hasta #. Responder bien a las peticiones y cumplir promesas también cuenta.|Vestiaire heureux à la fin de chaque mois : jusqu\'à #. Bien répondre aux demandes et tenir ses promesses compte aussi.|Zufriedene Kabine am Ende jedes Monats: bis zu #. Wünsche gut beantworten und Versprechen halten zählt ebenfalls.',
    'Para emprestar um jogador teu, abre a ficha e escolhe Emprestar. Jovens a jogar evoluem mais depressa.|To loan out one of your players, open the profile and choose Loan out. Youngsters who play develop faster.|Para ceder a un jugador tuyo, abre la ficha y elige Ceder. Los jóvenes que juegan evolucionan más rápido.|Pour prêter un de tes joueurs, ouvre la fiche et choisis Prêter. Les jeunes qui jouent progressent plus vite.|Um einen deiner Spieler zu verleihen, öffne das Profil und wähle Verleihen. Spielende Talente entwickeln sich schneller.',
    'Abre a ficha de um jogador e carrega em Negociar transferência. As propostas que receberes também aparecem aqui.|Open a player\'s profile and press Negotiate transfer. Offers you receive also appear here.|Abre la ficha de un jugador y pulsa Negociar traspaso. Las ofertas que recibas también aparecen aquí.|Ouvre la fiche d\'un joueur et appuie sur Négocier le transfert. Les offres que tu reçois apparaissent aussi ici.|Öffne das Profil eines Spielers und drücke Transfer verhandeln. Erhaltene Angebote erscheinen ebenfalls hier.',
    'Toca num jogador para ver os dados dele e escolher outro para essa posição. A cor mostra se joga na posição certa.|Tap a player to see his details and pick another for that position. The colour shows whether he plays in the right position.|Toca un jugador para ver sus datos y elegir otro para esa posición. El color muestra si juega en la posición correcta.|Touche un joueur pour voir ses infos et en choisir un autre pour ce poste. La couleur indique s\'il joue au bon poste.|Tippe auf einen Spieler, um seine Daten zu sehen und einen anderen für diese Position zu wählen. Die Farbe zeigt, ob er auf der richtigen Position spielt.',
    'Abre a ficha de um jogador e carrega em Observar. Avisamos-te quando ficar livre, for listado ou entrar no último ano de contrato.|Open a player\'s profile and press Scout. We let you know when he becomes a free agent, is listed or enters the last year of his contract.|Abre la ficha de un jugador y pulsa Observar. Te avisamos cuando quede libre, se ponga en venta o entre en el último año de contrato.|Ouvre la fiche d\'un joueur et appuie sur Observer. On te prévient quand il devient libre, est mis en vente ou entre dans la dernière année de contrat.|Öffne das Profil eines Spielers und drücke Beobachten. Wir sagen dir Bescheid, wenn er ablösefrei wird, gelistet wird oder ins letzte Vertragsjahr geht.',
    'Bons resultados e finanças saudáveis aumentam a confiança. Se acabares a época abaixo do objetivo com a confiança no fim, o presidente despede-te.|Good results and healthy finances raise confidence. If you finish the season below the objective with confidence at rock bottom, the chairman sacks you.|Los buenos resultados y unas finanzas sanas aumentan la confianza. Si acabas la temporada por debajo del objetivo con la confianza al mínimo, el presidente te despide.|De bons résultats et des finances saines augmentent la confiance. Si tu termines la saison sous l\'objectif avec la confiance au plus bas, le président te licencie.|Gute Ergebnisse und gesunde Finanzen erhöhen das Vertrauen. Wenn du die Saison unter dem Ziel und mit am Boden liegendem Vertrauen beendest, entlässt dich der Präsident.',
    'Treinadores livres e profissionais ao serviço de outros clubes (pagas uma indemnização ao clube de origem). A lista renova-se em cada janela de transferências.|Free managers and professionals working for other clubs (you pay compensation to their club). The list refreshes in every transfer window.|Entrenadores libres y profesionales al servicio de otros clubes (pagas una indemnización al club de origen). La lista se renueva en cada ventana de fichajes.|Entraîneurs libres et professionnels au service d\'autres clubs (tu paies une indemnité au club d\'origine). La liste se renouvelle à chaque fenêtre de transferts.|Freie Trainer und Profis anderer Vereine (du zahlst dem Heimatverein eine Entschädigung). Die Liste erneuert sich in jedem Transferfenster.',
    'Ainda não chegou nenhuma lista. Envia um olheiro a uma cidade: ele visita clubes e escolas e entrega uma lista mensal (a cada # semanas).|No list has arrived yet. Send a scout to a city: he visits clubs and schools and delivers a monthly list (every # weeks).|Aún no ha llegado ninguna lista. Envía un ojeador a una ciudad: visita clubes y escuelas y entrega una lista mensual (cada # semanas).|Aucune liste n\'est encore arrivée. Envoie un recruteur dans une ville : il visite clubs et écoles et remet une liste mensuelle (toutes les # semaines).|Noch keine Liste angekommen. Schicke einen Scout in eine Stadt: Er besucht Vereine und Schulen und liefert eine Monatsliste (alle # Wochen).',
    'O limite do terreno e das licenças sobe com a reputação do clube e com a compra de terreno. Ampliar só vale a pena se o estádio já esgota.|The land and licence limit rises with the club\'s reputation and with buying land. Expanding is only worth it if the stadium already sells out.|El límite del terreno y de las licencias sube con la reputación del club y con la compra de terreno. Ampliar solo compensa si el estadio ya se llena.|La limite du terrain et des licences monte avec la réputation du club et l\'achat de terrain. Agrandir ne vaut la peine que si le stade affiche déjà complet.|Das Limit für Grundstück und Lizenzen steigt mit dem Ansehen des Vereins und dem Kauf von Land. Ein Ausbau lohnt sich nur, wenn das Stadion schon ausverkauft ist.',
    'Nenhum jogador teu está no top # de uma lista com prémio. Golos, assistências, nota média, homens do jogo e guarda-redes de baliza inviolada dão dinheiro ao clube.|None of your players is in the top # of a list with a prize. Goals, assists, average rating, men of the match and goalkeepers with clean sheets earn the club money.|Ningún jugador tuyo está en el top # de una lista con premio. Goles, asistencias, nota media, jugadores del partido y porteros con la portería a cero dan dinero al club.|Aucun de tes joueurs n\'est dans le top # d\'une liste avec prime. Buts, passes décisives, note moyenne, hommes du match et gardiens à cage inviolée rapportent de l\'argent au club.|Keiner deiner Spieler ist in den Top # einer Liste mit Prämie. Tore, Vorlagen, Durchschnittsnote, Spieler des Spiels und Torhüter mit weißer Weste bringen dem Verein Geld.',
    'Puxa cada barra para o lado em que queres apostar. No meio ficas com metade de cada efeito; num extremo ganhas tudo de um lado e nada do outro.|Pull each bar towards the side you want to bet on. In the middle you get half of each effect; at an extreme you get everything on one side and nothing on the other.|Tira de cada barra hacia el lado en el que quieres apostar. En el medio tienes la mitad de cada efecto; en un extremo ganas todo de un lado y nada del otro.|Tire chaque barre du côté sur lequel tu veux miser. Au milieu tu as la moitié de chaque effet ; à une extrémité tu gagnes tout d\'un côté et rien de l\'autre.|Ziehe jeden Balken zu der Seite, auf die du setzen willst. In der Mitte bekommst du die Hälfte jedes Effekts; an einem Extrem alles von einer Seite und nichts von der anderen.',
    // ----- tutoriais, posições, atributos (v140)
    'O teu Painel|Your Dashboard|Tu Panel|Ton tableau de bord|Deine Übersicht',
    'É o resumo da semana. Tudo o que precisa da tua atenção aparece aqui, por ordem de importância.|It is the summary of the week. Everything that needs your attention appears here, in order of importance.|Es el resumen de la semana. Todo lo que necesita tu atención aparece aquí, por orden de importancia.|C\'est le résumé de la semaine. Tout ce qui demande ton attention apparaît ici, par ordre d\'importance.|Das ist die Zusammenfassung der Woche. Alles, was deine Aufmerksamkeit braucht, erscheint hier, nach Wichtigkeit geordnet.',
    'Vê o adversário, a data e a competição. Toca no cartão para preparar o jogo.|See the opponent, the date and the competition. Tap the card to prepare the match.|Mira el rival, la fecha y la competición. Toca la tarjeta para preparar el partido.|Vois l\'adversaire, la date et la compétition. Touche la carte pour préparer le match.|Sieh Gegner, Datum und Wettbewerb. Tippe auf die Karte, um das Spiel vorzubereiten.',
    'A lista do que está pendente. Toca numa linha para ir direto ao assunto.|The list of what is pending. Tap a line to go straight to it.|La lista de lo pendiente. Toca una línea para ir directo al asunto.|La liste de ce qui est en attente. Touche une ligne pour aller droit au but.|Die Liste dessen, was ansteht. Tippe auf eine Zeile, um direkt dorthin zu gelangen.',
    'Passa os dias até ao jogo. No dia do jogo carrega em <b>Jogar jornada</b> e vês o jogo ao vivo, com substituições.|Skips the days until the match. On match day press <b>Play matchday</b> and watch the match live, with substitutions.|Pasa los días hasta el partido. El día del partido pulsa <b>Jugar jornada</b> y ves el partido en directo, con sustituciones.|Fait passer les jours jusqu\'au match. Le jour du match, appuie sur <b>Jouer la journée</b> et regarde le match en direct, avec remplacements.|Überspringt die Tage bis zum Spiel. Am Spieltag drücke <b>Spieltag spielen</b> und sieh das Spiel live, mit Auswechslungen.',
    'A direção, os jogadores e os outros clubes falam contigo aqui.|The board, the players and the other clubs talk to you here.|La directiva, los jugadores y los otros clubes hablan contigo aquí.|La direction, les joueurs et les autres clubs te parlent ici.|Hier sprechen der Vorstand, die Spieler und die anderen Vereine mit dir.',
    'As mensagens importantes param o avanço automático. Usa o filtro <b>Por ler</b> para não perder nenhuma.|Important messages stop the automatic advance. Use the <b>Unread</b> filter so you miss none.|Los mensajes importantes detienen el avance automático. Usa el filtro <b>Sin leer</b> para no perderte ninguno.|Les messages importants arrêtent l\'avance automatique. Utilise le filtre <b>Non lus</b> pour n\'en manquer aucun.|Wichtige Nachrichten stoppen das automatische Weiterspielen. Nutze den Filter <b>Ungelesen</b>, damit dir keine entgeht.',
    'Abrir o assunto|Open the topic|Abrir el asunto|Ouvrir le sujet|Thema öffnen',
    'Cada mensagem tem um botão que te leva diretamente à secção certa.|Each message has a button that takes you straight to the right section.|Cada mensaje tiene un botón que te lleva directamente a la sección correcta.|Chaque message a un bouton qui t\'amène directement à la bonne section.|Jede Nachricht hat eine Schaltfläche, die dich direkt zum passenden Bereich führt.',
    'O teu plantel|Your squad|Tu plantilla|Ton effectif|Dein Kader',
    'Todos os jogadores do clube, por posição, com forma, moral e estado.|All the club\'s players, by position, with form, morale and status.|Todos los jugadores del club, por posición, con forma, moral y estado.|Tous les joueurs du club, par poste, avec forme, moral et état.|Alle Spieler des Vereins nach Position, mit Form, Moral und Status.',
    'Filtrar e ordenar|Filter and sort|Filtrar y ordenar|Filtrer et trier|Filtern und sortieren',
    'Usa os filtros e a ordenação para encontrar quem está lesionado, com contrato a acabar ou à venda.|Use the filters and sorting to find who is injured, has an expiring contract or is for sale.|Usa los filtros y el orden para encontrar quién está lesionado, con contrato a punto de acabar o en venta.|Utilise les filtres et le tri pour trouver qui est blessé, en fin de contrat ou à vendre.|Mit Filtern und Sortierung findest du, wer verletzt ist, einen auslaufenden Vertrag hat oder zum Verkauf steht.',
    'Ficha do jogador|Player profile|Ficha del jugador|Fiche du joueur|Spielerprofil',
    'Toca num jogador para ver a ficha, a evolução, o contrato e renovar.|Tap a player to see the profile, development and contract, and to renew.|Toca un jugador para ver la ficha, la evolución, el contrato y renovar.|Touche un joueur pour voir la fiche, l\'évolution, le contrat et renouveler.|Tippe auf einen Spieler, um Profil, Entwicklung und Vertrag zu sehen und zu verlängern.',
    'Aqui escolhes como a equipa joga: sistema, mentalidade e onze inicial.|Here you choose how the team plays: formation, mentality and starting XI.|Aquí eliges cómo juega el equipo: sistema, mentalidad y once inicial.|Ici tu choisis comment l\'équipe joue : système, mentalité et onze de départ.|Hier legst du fest, wie die Mannschaft spielt: Formation, Mentalität und Startelf.',
    'Toca num lugar do campo para trocar o jogador. <b>Escolher melhor onze</b> faz tudo por ti.|Tap a spot on the pitch to swap the player. <b>Pick best XI</b> does it all for you.|Toca un lugar del campo para cambiar al jugador. <b>Elegir mejor once</b> lo hace todo por ti.|Touche un emplacement du terrain pour changer le joueur. <b>Choisir le meilleur onze</b> fait tout pour toi.|Tippe auf einen Platz auf dem Feld, um den Spieler zu tauschen. <b>Beste Elf wählen</b> erledigt alles für dich.',
    'Sistema e mentalidade|Formation and mentality|Sistema y mentalidad|Système et mentalité|Formation und Mentalität',
    'O sistema define as linhas; a mentalidade e as instruções mudam o risco e a pressão.|The formation sets the lines; mentality and instructions change the risk and the pressing.|El sistema define las líneas; la mentalidad y las instrucciones cambian el riesgo y la presión.|Le système définit les lignes ; la mentalité et les instructions changent le risque et le pressing.|Die Formation legt die Linien fest; Mentalität und Anweisungen ändern Risiko und Pressing.',
    'Os teus jogos, as janelas do mercado, as pausas para seleções e os aniversários.|Your matches, the transfer windows, the international breaks and the birthdays.|Tus partidos, las ventanas de mercado, los parones de selecciones y los cumpleaños.|Tes matchs, les fenêtres de transferts, les trêves internationales et les anniversaires.|Deine Spiele, die Transferfenster, die Länderspielpausen und die Geburtstage.',
    'Mês e época|Month and season|Mes y temporada|Mois et saison|Monat und Saison',
    'Muda de vista e de mês. Toca num dia para ver os detalhes.|Change the view and the month. Tap a day to see the details.|Cambia de vista y de mes. Toca un día para ver los detalles.|Change de vue et de mois. Touche un jour pour voir les détails.|Wechsle Ansicht und Monat. Tippe auf einen Tag, um Details zu sehen.',
    'Os filtros servem também de legenda das cores.|The filters also work as a colour legend.|Los filtros sirven también de leyenda de los colores.|Les filtres servent aussi de légende des couleurs.|Die Filter dienen auch als Farblegende.',
    'As classificações e os resultados de todas as ligas do jogo.|The standings and results of all the leagues in the game.|Las clasificaciones y los resultados de todas las ligas del juego.|Les classements et résultats de toutes les ligues du jeu.|Die Tabellen und Ergebnisse aller Ligen im Spiel.',
    'As eliminatórias das taças nacionais, europeias e dos torneios.|The knockout rounds of the national and European cups and the tournaments.|Las eliminatorias de las copas nacionales, europeas y de los torneos.|Les tours à élimination des coupes nationales, européennes et des tournois.|Die K.-o.-Runden der nationalen und europäischen Pokale und der Turniere.',
    'Ganhas experiência com vitórias, títulos e jovens promovidos. Cada nível até ao 10 abre uma função nova.|You gain experience from wins, titles and promoted youngsters. Each level up to 10 unlocks a new feature.|Ganas experiencia con victorias, títulos y jóvenes promocionados. Cada nivel hasta el 10 abre una función nueva.|Tu gagnes de l\'expérience avec les victoires, les titres et les jeunes promus. Chaque niveau jusqu\'au 10 débloque une nouvelle fonction.|Du sammelst Erfahrung durch Siege, Titel und beförderte Talente. Jede Stufe bis zur 10 schaltet eine neue Funktion frei.',
    'Skills|Skills|Habilidades|Compétences|Fähigkeiten',
    'Barras em que escolhes onde apostar (por exemplo moral ou condição física). Depois de guardar, só mudam ao fim de algumas semanas.|Bars where you choose what to focus on (for example morale or fitness). Once saved, they only change after a few weeks.|Barras en las que eliges dónde apostar (por ejemplo moral o condición física). Una vez guardadas, solo cambian al cabo de unas semanas.|Des barres où tu choisis sur quoi miser (par exemple le moral ou la condition physique). Une fois enregistrées, elles ne changent qu\'après quelques semaines.|Balken, mit denen du Schwerpunkte setzt (zum Beispiel Moral oder Fitness). Nach dem Speichern ändern sie sich erst nach einigen Wochen.',
    'O teu salário e a duração do contrato. Podes pedir aumento ou renovar.|Your wage and the length of your contract. You can ask for a raise or renew.|Tu salario y la duración del contrato. Puedes pedir un aumento o renovar.|Ton salaire et la durée de ton contrat. Tu peux demander une augmentation ou renouveler.|Dein Gehalt und die Vertragslaufzeit. Du kannst eine Erhöhung fordern oder verlängern.',
    'Só abre no verão (até à semana #) e no inverno (semanas #-#). Jogadores livres, em qualquer altura.|Only open in summer (until week #) and in winter (weeks #-#). Free agents, at any time.|Solo abre en verano (hasta la semana #) y en invierno (semanas #-#). Jugadores libres, en cualquier momento.|N\'ouvre qu\'en été (jusqu\'à la semaine #) et en hiver (semaines #-#). Joueurs libres, à tout moment.|Nur im Sommer (bis Woche #) und im Winter (Wochen #-#) geöffnet. Vereinslose Spieler jederzeit.',
    'Filtra por posição, idade, qualidade e preço. Toca num jogador para ver a ficha e propor.|Filter by position, age, quality and price. Tap a player to see the profile and make an offer.|Filtra por posición, edad, calidad y precio. Toca un jugador para ver la ficha y proponer.|Filtre par poste, âge, qualité et prix. Touche un joueur pour voir la fiche et faire une offre.|Filtere nach Position, Alter, Qualität und Preis. Tippe auf einen Spieler, um das Profil zu sehen und ein Angebot zu machen.',
    'Primeiro acordas com o clube, depois o contrato com o jogador.|First you agree terms with the club, then the contract with the player.|Primero acuerdas con el club, después el contrato con el jugador.|D\'abord tu t\'accordes avec le club, puis sur le contrat avec le joueur.|Zuerst einigst du dich mit dem Verein, dann über den Vertrag mit dem Spieler.',
    'Empréstimos e olheiros|Loans and scouts|Cesiones y ojeadores|Prêts et recruteurs|Leihen und Scouts',
    'Cede jogadores para ganharem minutos e guarda os que te interessam na lista de <b>Observados</b>.|Loan out players so they get minutes and keep the ones you like on the <b>Scouted</b> list.|Cede jugadores para que ganen minutos y guarda los que te interesan en la lista de <b>Observados</b>.|Prête des joueurs pour qu\'ils gagnent des minutes et garde ceux qui t\'intéressent dans la liste des <b>Observés</b>.|Verleihe Spieler, damit sie Einsatzzeit bekommen, und speichere Interessante in der Liste <b>Beobachtet</b>.',
    'Os teus jovens por escalões: Juniores (16-18) e, com a academia a subir, Juvenis, Iniciados e Infantis.|Your youngsters by age group: Under-19s (16-18) and, as the academy levels up, Under-17s, Under-15s and Under-13s.|Tus jóvenes por categorías: Juveniles (16-18) y, al subir la academia, Cadetes, Infantiles y Alevines.|Tes jeunes par catégorie : Juniors (16-18) et, quand l\'académie monte, Cadets, Minimes et Poussins.|Deine Talente nach Altersklassen: A-Junioren (16-18) und, wenn die Akademie aufsteigt, B-, C- und D-Junioren.',
    'Treinos|Training|Entrenamientos|Entraînements|Training',
    'Gasta pontos de evolução na qualidade ou no potencial de cada jovem.|Spend evolution points on each youngster\'s quality or potential.|Gasta puntos de evolución en la calidad o el potencial de cada joven.|Dépense des points d\'évolution sur la qualité ou le potentiel de chaque jeune.|Gib Entwicklungspunkte für Qualität oder Potenzial jedes Talents aus.',
    'Só os Juniores sobem. Aos 18 sobem normalmente; aos 19 têm de subir ou sair.|Only the Under-19s are promoted. At 18 they move up normally; at 19 they must move up or leave.|Solo suben los Juveniles. A los 18 suben con normalidad; a los 19 tienen que subir o salir.|Seuls les Juniors montent. À 18 ans ils montent normalement ; à 19 ans ils doivent monter ou partir.|Nur die A-Junioren rücken auf. Mit 18 normal; mit 19 müssen sie aufrücken oder gehen.',
    'Jogos e torneios|Matches and tournaments|Partidos y torneos|Matchs et tournois|Spiele und Turniere',
    'Juniores e Juvenis jogam <b>futebol de 7</b>; Iniciados e Infantis jogam de 5. Os torneios dão pontos e troféus.|Under-19s and Under-17s play <b>7-a-side</b>; Under-15s and Under-13s play 5-a-side. Tournaments give points and trophies.|Juveniles y Cadetes juegan <b>fútbol 7</b>; Infantiles y Alevines juegan a 5. Los torneos dan puntos y trofeos.|Juniors et Cadets jouent à <b>7</b> ; Minimes et Poussins jouent à 5. Les tournois donnent des points et des trophées.|A- und B-Junioren spielen <b>7 gegen 7</b>; C- und D-Junioren 5 gegen 5. Turniere bringen Punkte und Trophäen.',
    'Fica escondida até 5 jogos numa época ou 19 anos. Depois aparece <b>Descobrir raridade</b>. Antes, o 🔒 diz o que falta.|It stays hidden until 5 matches in a season or age 19. Then <b>Reveal rarity</b> appears. Before that, the 🔒 shows what is missing.|Queda oculta hasta 5 partidos en una temporada o 19 años. Luego aparece <b>Descubrir rareza</b>. Antes, el 🔒 dice lo que falta.|Elle reste cachée jusqu\'à 5 matchs dans une saison ou 19 ans. Ensuite apparaît <b>Révéler la rareté</b>. Avant, le 🔒 indique ce qui manque.|Sie bleibt verborgen bis zu 5 Spielen in einer Saison oder bis zum Alter von 19. Dann erscheint <b>Seltenheit aufdecken</b>. Davor zeigt das 🔒, was fehlt.',
    'O ambiente do plantel. Um balneário feliz dá experiência todos os meses.|The squad\'s atmosphere. A happy dressing room gives experience every month.|El ambiente de la plantilla. Un vestuario feliz da experiencia todos los meses.|L\'ambiance de l\'effectif. Un vestiaire heureux donne de l\'expérience chaque mois.|Die Stimmung im Kader. Eine zufriedene Kabine bringt jeden Monat Erfahrung.',
    'Um bom líder acalma discussões e levanta a moral de todos.|A good leader calms arguments and lifts everyone\'s morale.|Un buen líder calma discusiones y levanta la moral de todos.|Un bon leader calme les disputes et remonte le moral de tous.|Ein guter Anführer beruhigt Streit und hebt die Moral aller.',
    'Pedidos e promessas|Requests and promises|Peticiones y promesas|Demandes et promesses|Wünsche und Versprechen',
    'Responde a tempo aos pedidos de aumento e minutos. Se prometeres minutos, cumpre nas 10 semanas seguintes.|Answer raise and playing-time requests in time. If you promise minutes, deliver within the next 10 weeks.|Responde a tiempo a las peticiones de aumento y minutos. Si prometes minutos, cumple en las 10 semanas siguientes.|Réponds à temps aux demandes d\'augmentation et de temps de jeu. Si tu promets des minutes, tiens parole dans les 10 semaines suivantes.|Beantworte Gehalts- und Einsatzzeitwünsche rechtzeitig. Wenn du Einsatzzeit versprichst, halte sie in den nächsten 10 Wochen ein.',
    'Prepara o próximo jogo com calma.|Prepare the next match calmly.|Prepara con calma el próximo partido.|Prépare tranquillement le prochain match.|Bereite das nächste Spiel in Ruhe vor.',
    'Relatório do adversário|Opponent report|Informe del rival|Rapport sur l\'adversaire|Gegnerbericht',
    'O sistema, os pontos fortes e os jogadores perigosos do rival.|The rival\'s formation, strengths and dangerous players.|El sistema, los puntos fuertes y los jugadores peligrosos del rival.|Le système, les points forts et les joueurs dangereux du rival.|Formation, Stärken und gefährliche Spieler des Gegners.',
    'Bolas paradas e instruções|Set pieces and instructions|Balón parado e instrucciones|Coups de pied arrêtés et instructions|Standards und Anweisungen',
    'Escolhe quem marca penáltis, livres e cantos, e dá instruções individuais.|Choose who takes penalties, free kicks and corners, and give individual instructions.|Elige quién lanza penaltis, faltas y córners, y da instrucciones individuales.|Choisis qui tire les penalties, les coups francs et les corners, et donne des instructions individuelles.|Wähle, wer Elfmeter, Freistöße und Ecken schießt, und gib individuelle Anweisungen.',
    'Finanças, estádio e instalações do clube.|The club\'s finances, stadium and facilities.|Finanzas, estadio e instalaciones del club.|Finances, stade et installations du club.|Finanzen, Stadion und Anlagen des Vereins.',
    'Estádio e bilhetes|Stadium and tickets|Estadio y entradas|Stade et billets|Stadion und Tickets',
    'Preços mais altos dão mais dinheiro mas enchem menos o estádio.|Higher prices bring more money but fill the stadium less.|Precios más altos dan más dinero pero llenan menos el estadio.|Des prix plus élevés rapportent plus d\'argent mais remplissent moins le stade.|Höhere Preise bringen mehr Geld, füllen aber das Stadion weniger.',
    'Obras|Works|Obras|Travaux|Bauarbeiten',
    'As obras demoram e custam dinheiro: a barra mostra quantos dias faltam. Os Relógios da Construção encurtam uma obra em curso.|Works take time and cost money: the bar shows how many days are left. Construction Clocks shorten an ongoing project.|Las obras tardan y cuestan dinero: la barra muestra cuántos días faltan. Los Relojes de Obras acortan una obra en curso.|Les travaux prennent du temps et coûtent de l\'argent : la barre montre combien de jours restent. Les Horloges du Chantier raccourcissent un chantier en cours.|Bauarbeiten dauern und kosten Geld: Der Balken zeigt, wie viele Tage fehlen. Bauuhren verkürzen ein laufendes Projekt.',
    'O detalhe de cada receita e despesa, semana a semana.|The detail of every income and expense, week by week.|El detalle de cada ingreso y gasto, semana a semana.|Le détail de chaque recette et dépense, semaine par semaine.|Das Detail jeder Einnahme und Ausgabe, Woche für Woche.',
    'Emprestados|On loan|Cedidos|Prêtés|Verliehen',
    'Onde estão os jogadores emprestados, quantos jogos fizeram e como evoluem.|Where the loaned players are, how many matches they played and how they develop.|Dónde están los jugadores cedidos, cuántos partidos jugaron y cómo evolucionan.|Où sont les joueurs prêtés, combien de matchs ils ont joués et comment ils évoluent.|Wo die verliehenen Spieler sind, wie viele Spiele sie gemacht haben und wie sie sich entwickeln.',
    'A confiança da direção depende dos resultados e do objetivo da época.|The board\'s confidence depends on results and the season objective.|La confianza de la directiva depende de los resultados y del objetivo de la temporada.|La confiance de la direction dépend des résultats et de l\'objectif de la saison.|Das Vertrauen des Vorstands hängt von den Ergebnissen und dem Saisonziel ab.',
    'Contrata adjuntos, preparadores físicos, treinadores de jovens e olheiros. Vê o salário antes de contratar.|Hire assistants, fitness coaches, youth coaches and scouts. Check the wage before hiring.|Contrata ayudantes, preparadores físicos, entrenadores de jóvenes y ojeadores. Mira el salario antes de contratar.|Recrute des adjoints, préparateurs physiques, entraîneurs de jeunes et recruteurs. Vérifie le salaire avant de recruter.|Verpflichte Co-Trainer, Fitnesstrainer, Jugendtrainer und Scouts. Prüfe das Gehalt vor der Einstellung.',
    'Golos, assistências, notas e homens do jogo de todas as competições.|Goals, assists, ratings and men of the match from all competitions.|Goles, asistencias, notas y jugadores del partido de todas las competiciones.|Buts, passes décisives, notes et hommes du match de toutes les compétitions.|Tore, Vorlagen, Noten und Spieler des Spiels aus allen Wettbewerben.',
    'No fim da época há gala com Bola de Ouro, Melhor Jovem e outros. Vê a corrida durante a época.|At the end of the season there is a gala with the Golden Ball, Best Young Player and others. Follow the race during the season.|Al final de la temporada hay gala con Balón de Oro, Mejor Joven y otros. Sigue la carrera durante la temporada.|À la fin de la saison, il y a une gala avec le Ballon d\'Or, le Meilleur Jeune et d\'autres. Suis la course pendant la saison.|Am Saisonende gibt es eine Gala mit Goldenem Ball, Bestem Nachwuchsspieler und weiteren. Verfolge das Rennen während der Saison.',
    'Os campeões, as taças e os melhores marcadores de cada época.|The champions, the cups and the top scorers of each season.|Los campeones, las copas y los máximos goleadores de cada temporada.|Les champions, les coupes et les meilleurs buteurs de chaque saison.|Die Meister, die Pokale und die besten Torschützen jeder Saison.',
    'Clubes e treinadores|Clubs and managers|Clubes y entrenadores|Clubs et entraîneurs|Vereine und Trainer',
    'Espreita o plantel de qualquer clube do mundo e os troféus de cada treinador.|Peek at the squad of any club in the world and each manager\'s trophies.|Echa un vistazo a la plantilla de cualquier club del mundo y a los trofeos de cada entrenador.|Jette un œil à l\'effectif de n\'importe quel club du monde et aux trophées de chaque entraîneur.|Wirf einen Blick auf den Kader jedes Vereins der Welt und auf die Trophäen jedes Trainers.',
    'Vês o jogo a acontecer. Carrega em <b>Começar</b> para o pontapé de saída.|You watch the match happen. Press <b>Start</b> for the kick-off.|Ves el partido mientras ocurre. Pulsa <b>Empezar</b> para el saque inicial.|Tu vois le match se dérouler. Appuie sur <b>Commencer</b> pour le coup d\'envoi.|Du siehst das Spiel live. Drücke <b>Starten</b> für den Anstoß.',
    'Velocidade|Speed|Velocidad|Vitesse|Geschwindigkeit',
    'Escolhe Lento, Normal ou Rápido. Podes pausar quando quiseres.|Choose Slow, Normal or Fast. You can pause whenever you like.|Elige Lento, Normal o Rápido. Puedes pausar cuando quieras.|Choisis Lent, Normal ou Rapide. Tu peux mettre en pause quand tu veux.|Wähle Langsam, Normal oder Schnell. Du kannst jederzeit pausieren.',
    'Substituições e tática|Substitutions and tactics|Sustituciones y táctica|Remplacements et tactique|Auswechslungen und Taktik',
    'Nos separadores mudas jogadores e instruções durante o jogo. Tocar num jogador no relvado também abre as substituições.|In the tabs you change players and instructions during the match. Tapping a player on the pitch also opens substitutions.|En las pestañas cambias jugadores e instrucciones durante el partido. Tocar un jugador en el césped también abre las sustituciones.|Dans les onglets tu changes joueurs et instructions pendant le match. Toucher un joueur sur la pelouse ouvre aussi les remplacements.|In den Reitern änderst du während des Spiels Spieler und Anweisungen. Ein Tipp auf einen Spieler auf dem Rasen öffnet ebenfalls die Auswechslungen.',
    'Jogar jornada|Play matchday|Jugar jornada|Jouer la journée|Spieltag spielen',
    'GR|GK|POR|GB|TW',
    'DE|LB|LI|LG|LV',
    'DC|CB|DFC|DC|IV',
    'DD|RB|LD|LD|RV',
    'MC|CM|MC|MC|ZM',
    'MDC|DM|MCD|MDC|DM',
    'ME|LM|MI|MG|LM',
    'MD|RM|MD|MD|RM',
    'EE|LW|EI|AG|LA',
    'ED|RW|ED|AD|RA',
    'MO|AM|MP|MO|OM',
    'PL|ST|DC|BU|ST',
    'Guarda-redes|Goalkeeper|Portero|Gardien|Torwart',
    'Defesa esquerdo|Left back|Lateral izquierdo|Latéral gauche|Linker Verteidiger',
    'Defesa central|Centre back|Defensa central|Défenseur central|Innenverteidiger',
    'Defesa direito|Right back|Lateral derecho|Latéral droit|Rechter Verteidiger',
    'Médio defensivo|Defensive midfielder|Mediocentro defensivo|Milieu défensif|Defensiver Mittelfeldspieler',
    'Médio centro|Central midfielder|Mediocentro|Milieu central|Zentraler Mittelfeldspieler',
    'Médio esquerdo|Left midfielder|Mediocampista izquierdo|Milieu gauche|Linker Mittelfeldspieler',
    'Médio direito|Right midfielder|Mediocampista derecho|Milieu droit|Rechter Mittelfeldspieler',
    'Extremo esquerdo|Left winger|Extremo izquierdo|Ailier gauche|Linker Flügel',
    'Extremo direito|Right winger|Extremo derecho|Ailier droit|Rechter Flügel',
    'Médio ofensivo|Attacking midfielder|Mediapunta|Milieu offensif|Offensiver Mittelfeldspieler',
    'Ponta de lança|Striker|Delantero centro|Avant-centre|Stürmer',
    'Remate|Shooting|Remate|Tir|Schuss',
    'Desarme|Tackling|Entrada|Tacle|Zweikampf',
    'Técnica|Technique|Técnica|Technique|Technik',
    'Físico|Physical|Físico|Physique|Physis',
    'Mental|Mental|Mental|Mental|Mental',
    'Reflexos|Reflexes|Reflejos|Réflexes|Reflexe',
    'Jogo de mãos|Handling|Juego de manos|Jeu de mains|Fangsicherheit',
    'Saídas|Rushing out|Salidas|Sorties|Strafraumbeherrschung',
    'Agilidade|Agility|Agilidad|Agilité|Beweglichkeit',
    // ----- ecrã inicial e novo jogo
    'Língua do jogo. Os textos do menu, botões e janelas mudam logo; o que ainda não estiver traduzido fica em português.|Game language. Menus, buttons and windows change straight away; anything not translated yet stays in Portuguese.|Idioma del juego. Los menús, botones y ventanas cambian al instante; lo que aún no esté traducido queda en portugués.|Langue du jeu. Les menus, boutons et fenêtres changent aussitôt ; ce qui n\'est pas encore traduit reste en portugais.|Sprache des Spiels. Menüs, Schaltflächen und Fenster wechseln sofort; was noch nicht übersetzt ist, bleibt auf Portugiesisch.',
    'O jogo grava automaticamente no fim de cada semana, neste browser. Para guardar uma cópia segura ou passar para outro computador, exporta o ficheiro.|The game saves automatically at the end of each week, in this browser. To keep a safe copy or move to another computer, export the file.|El juego guarda automáticamente al final de cada semana, en este navegador. Para guardar una copia segura o pasar a otro ordenador, exporta el archivo.|Le jeu sauvegarde automatiquement à la fin de chaque semaine, dans ce navigateur. Pour garder une copie sûre ou passer sur un autre ordinateur, exporte le fichier.|Das Spiel speichert automatisch am Ende jeder Woche in diesem Browser. Für eine sichere Kopie oder den Wechsel auf einen anderen Computer exportiere die Datei.',
    'Alguém quer entrar no jogo? Escolhe o nome e o clube.|Does someone want to join the game? Choose the name and the club.|¿Alguien quiere unirse a la partida? Elige el nombre y el club.|Quelqu\'un veut rejoindre la partie ? Choisis le nom et le club.|Möchte jemand mitspielen? Wähle Name und Verein.',
    'Muda jogadores, clubes e competições antes de começar.|Change players, clubs and competitions before you start.|Cambia jugadores, clubes y competiciones antes de empezar.|Modifie joueurs, clubs et compétitions avant de commencer.|Ändere Spieler, Vereine und Wettbewerbe vor dem Start.',
    'Abre um jogo exportado em ficheiro (.json).|Opens a game exported as a file (.json).|Abre una partida exportada en archivo (.json).|Ouvre une partie exportée en fichier (.json).|Öffnet ein als Datei (.json) exportiertes Spiel.',
    'Clubes reais de Portugal (da Liga Portugal aos campeonatos distritais), Inglaterra, Espanha, Itália, Alemanha e França. Jogadores inventados. Vários treinadores no mesmo jogo, à vez.|Real clubs from Portugal (from the Liga Portugal to the district leagues), England, Spain, Italy, Germany and France. Invented players. Several managers in the same game, taking turns.|Clubes reales de Portugal (de la Liga Portugal a los campeonatos distritales), Inglaterra, España, Italia, Alemania y Francia. Jugadores inventados. Varios entrenadores en la misma partida, por turnos.|Clubs réels du Portugal (de la Liga Portugal aux championnats de district), d\'Angleterre, d\'Espagne, d\'Italie, d\'Allemagne et de France. Joueurs inventés. Plusieurs entraîneurs dans la même partie, chacun son tour.|Echte Vereine aus Portugal (von der Liga Portugal bis zu den Bezirksligen), England, Spanien, Italien, Deutschland und Frankreich. Erfundene Spieler. Mehrere Trainer im selben Spiel, abwechselnd.',
    'Raridade · #/# jogos|Rarity · #/# matches|Rareza · #/# partidos|Rareté · #/# matchs|Seltenheit · #/# Spiele',
    'Raridade · nos Juniores|Rarity · in the Under-19s|Rareza · en Juveniles|Rareté · chez les Juniors|Seltenheit · bei den A-Junioren',
    'Mister – Gestor de Futebol|Mister – Football Manager|Mister – Gestor de Fútbol|Mister – Gestionnaire de Football|Mister – Fußballmanager',
    'casa|home|casa|domicile|zu Hause',
    'fora|away|fuera|extérieur|auswärts',
    'Menu|Menu|Menú|Menu|Menü',
    'mil €|k €|mil €|k €|Tsd. €',
    '# mil €|# k €|# mil €|# k €|# Tsd. €',
    '# mil €/sem|# k €/wk|# mil €/sem|# k €/sem|# Tsd. €/Wo.',
    '# mil €/sem.|# k €/wk|# mil €/sem.|# k €/sem.|# Tsd. €/Wo.',
    '# M€|€# M|# M€|# M€|# Mio. €',
    '# M€ · # sem.|€# M · # wk|# M€ · # sem.|# M€ · # sem.|# Mio. € · # Wo.',
    '€/sem|€/wk|€/sem|€/sem|€/Wo.',
    '/semana|/week|/semana|/semaine|/Woche',
    'Média|Average|Media|Moyenne|Durchschnitt',
    'Subida|Pushed up|Adelantada|Remontée|Aufgerückt',
    'subida/campeão|promotion/champion|ascenso/campeón|montée/champion|Aufstieg/Meister',
    'Livre|Free|Libre|Libre|Frei',
    'Livres|Free|Libres|Libres|Frei',
    'Outros|Others|Otros|Autres|Sonstige',
    'Veteranos|Veterans|Veteranos|Vétérans|Veteranen',
    'Vazio|Empty|Vacío|Vide|Leer',
    'Qualquer|Any|Cualquiera|Peu importe|Beliebig',
    'Nac|Nat|Nac|Nat|Nat',
    'Nac.|Nat.|Nac.|Nat.|Nat.',
    'Nomear|Appoint|Nombrar|Nommer|Ernennen',
    'Normais|Normal|Normales|Normaux|Normal',
    'Rubrica|Item|Concepto|Rubrique|Posten',
    'Natural|Natural|Natural|Naturel|Natürlich',
    'Joga bem|Plays well|Juega bien|Joue bien|Spielt gut',
    'Adaptado|Adapted|Adaptado|Adapté|Angepasst',
    'Joga em|Plays at|Juega en|Joue à|Spielt auf',
    'Local|Venue|Lugar|Lieu|Ort',
    'Prontos|Ready|Listos|Prêts|Bereit',
    'Alas|Wing-backs|Carrileros|Pistons|Außenverteidiger',
    'Extremos|Wingers|Extremos|Ailiers|Flügel',
    'Losango|Diamond|Rombo|Losange|Raute',
    'Falso|False|Falso|Faux|Falsche',
    'Largo|Wide|Ancho|Large|Breit',
    'Linha de #|# at the back|Línea de #|Défense à #|#er-Kette',
    'Os sistemas a dourado usam extremos, alas ou falso #.|Gold systems use wingers, wing-backs or a false #.|Los sistemas dorados usan extremos, carrileros o falso #.|Les systèmes dorés utilisent des ailiers, des pistons ou un faux #.|Goldene Systeme nutzen Flügel, Außenverteidiger oder eine falsche #.',
    'ano|year|año|an|Jahr',
    '# anos|# years|# años|# ans|# Jahre',
    '#-# anos|#-# years|#-# años|#-# ans|#-# Jahre',
    'Terminar nos # primeiros|Finish in the top #|Terminar entre los # primeros|Finir dans les # premiers|Unter die ersten # kommen',
    'Aleatório|Random|Aleatorio|Aléatoire|Zufällig',
    'Mais|More|Más|Plus|Mehr',
    'Só neste aparelho|Only on this device|Solo en este dispositivo|Seulement sur cet appareil|Nur auf diesem Gerät',
    'Sincronizado na tua conta|Synced to your account|Sincronizado en tu cuenta|Synchronisé avec ton compte|Mit deinem Konto synchronisiert',
    '6 países|6 countries|6 países|6 pays|6 Länder',
    '700+ clubes|700+ clubs|700+ clubes|700+ clubs|700+ Vereine',
    '1 a 4 treinadores|1 to 4 managers|1 a 4 entrenadores|1 à 4 entraîneurs|1 bis 4 Trainer',
    'Época #/#|Season #/#|Temporada #/#|Saison #/#|Saison #/#',
    'Bem-vindo, mister|Welcome, mister|Bienvenido, míster|Bienvenue, coach|Willkommen, Trainer',
    'Ainda não tens jogos gravados|You have no saved games yet|Aún no tienes partidas guardadas|Tu n\'as pas encore de parties sauvegardées|Du hast noch keine gespeicherten Spiele',
    'Começa em|Start with|Empieza en|Commence avec|Starte mit',
    'Novo jogo|New game|Nueva partida|Nouvelle partie|Neues Spiel',
    ': escolhe um clube, de um distrital à Liga, e leva-o ao topo.|: pick a club, from a district league to the top flight, and take it to the top.|: elige un club, de un distrital a la Liga, y llévalo a la cima.|: choisis un club, du championnat de district à la Ligue, et mène-le au sommet.|: Wähle einen Verein, von der Bezirksliga bis zur Topliga, und führe ihn an die Spitze.',
    'Escolhe o clube e começa|Pick a club and start|Elige el club y empieza|Choisis le club et lance-toi|Wähle den Verein und leg los',
    'Criar sala online|Create online room|Crear sala online|Créer un salon en ligne|Online-Raum erstellen',
    'Joga com amigos, à vez|Play with friends, in turns|Juega con amigos, por turnos|Joue avec tes amis, chacun son tour|Spiele mit Freunden, abwechselnd',
    'Jogar online com amigos|Play online with friends|Jugar online con amigos|Jouer en ligne avec des amis|Online mit Freunden spielen',
    'Cada um joga no seu telemóvel ou PC, à vez.|Everyone plays on their own phone or PC, in turns.|Cada uno juega en su móvil u ordenador, por turnos.|Chacun joue sur son téléphone ou PC, à tour de rôle.|Jeder spielt auf seinem Handy oder PC, abwechselnd.',
    'Sem ligação ao servidor|No connection to the server|Sin conexión con el servidor|Pas de connexion au serveur|Keine Verbindung zum Server',
    'Voltar à sala|Back to the room|Volver a la sala|Retour au salon|Zurück zum Raum',
    'Tenho um código|I have a code|Tengo un código|J\'ai un code|Ich habe einen Code',
    'Entrar na sala|Join room|Entrar en la sala|Rejoindre le salon|Raum betreten',
    'Código da sala|Room code|Código de la sala|Code du salon|Raumcode',
    'A procurar jogos gravados|Looking for saved games|Buscando partidas guardadas|Recherche des parties sauvegardées|Suche nach gespeicherten Spielen',
    'Mais opções|More options|Más opciones|Plus d\'options|Weitere Optionen',
    'Conta e opções|Account and options|Cuenta y opciones|Compte et options|Konto und Optionen',
    'Quantos treinadores?|How many managers?|¿Cuántos entrenadores?|Combien d\'entraîneurs ?|Wie viele Trainer?',
    'Treinador #|Manager #|Entrenador #|Entraîneur #|Trainer #',
    'Nome|Name|Nombre|Nom|Name',
    'País|Country|País|Pays|Land',
    'Liga|League|Liga|Ligue|Liga',
    'Clube|Club|Club|Club|Verein',
    'Escolhe…|Choose…|Elige…|Choisis…|Wähle…',
    'Clube ao calhas|Random club|Club aleatorio|Club au hasard|Zufälliger Verein',
    'Portugal|Portugal|Portugal|Portugal|Portugal',
    'Inglaterra|England|Inglaterra|Angleterre|England',
    'Espanha|Spain|España|Espagne|Spanien',
    'Itália|Italy|Italia|Italie|Italien',
    'Alemanha|Germany|Alemania|Allemagne|Deutschland',
    'França|France|Francia|France|Frankreich',
    'Campeonato de Portugal|Campeonato de Portugal|Campeonato de Portugal|Campeonato de Portugal|Campeonato de Portugal',
    'Campeonatos Distritais|District leagues|Campeonatos distritales|Championnats de district|Bezirksligen',
    'Dica: começar num clube pequeno (por exemplo, num campeonato distrital) e subir de divisão até à Liga é o desafio clássico!|Tip: starting at a small club (for example in a district league) and climbing the divisions to the top flight is the classic challenge!|Consejo: empezar en un club pequeño (por ejemplo, en un campeonato distrital) y subir de división hasta la Liga es el reto clásico.|Astuce : commencer dans un petit club (par exemple en championnat de district) et monter de division jusqu\'à la Ligue est le défi classique !|Tipp: Mit einem kleinen Verein (zum Beispiel in einer Bezirksliga) zu starten und bis in die Topliga aufzusteigen ist die klassische Herausforderung!',
    'Voltar|Back|Volver|Retour|Zurück',
    'Começar ▶|Start ▶|Empezar ▶|Commencer ▶|Starten ▶',
    // ----- opções e idioma
    'Idioma|Language|Idioma|Langue|Sprache',
    'Gravar|Save|Guardar|Sauvegarder|Speichern',
    'Gravar agora|Save now|Guardar ahora|Sauvegarder maintenant|Jetzt speichern',
    'Exportar ficheiro|Export file|Exportar archivo|Exporter le fichier|Datei exportieren',
    'Sair para o menu inicial|Exit to the main menu|Salir al menú inicial|Quitter vers le menu principal|Zum Hauptmenü zurück',
    'Mudar de clube|Change club|Cambiar de club|Changer de club|Verein wechseln',
    'Mudar|Change|Cambiar|Changer|Wechseln',
    'Juntar mais um treinador|Add another manager|Añadir otro entrenador|Ajouter un entraîneur|Weiteren Trainer hinzufügen',
    'Adicionar|Add|Añadir|Ajouter|Hinzufügen',
    'Como se joga|How to play|Cómo se juega|Comment jouer|Spielanleitung',
    'Gravar e opções|Save and options|Guardar y opciones|Sauvegarde et options|Speichern und Optionen',
    'Gravar, carregar e definições|Save, load and settings|Guardar, cargar y ajustes|Sauvegarder, charger et réglages|Speichern, Laden und Einstellungen',
    'Opções|Options|Opciones|Options|Optionen',
    'Opções do Jogo|Game options|Opciones del juego|Options du jeu|Spieloptionen',
    'Conta|Account|Cuenta|Compte|Konto',
    'Ferramentas|Tools|Herramientas|Outils|Werkzeuge',
    'Sobre|About|Acerca de|À propos|Über das Spiel',
    'Terminar sessão|Sign out|Cerrar sesión|Se déconnecter|Abmelden',
    'Apagar conta|Delete account|Eliminar cuenta|Supprimer le compte|Konto löschen',
    'Editor do mundo|World editor|Editor del mundo|Éditeur du monde|Welt-Editor',
    'Importar cópia de segurança|Import backup|Importar copia de seguridad|Importer une sauvegarde|Sicherung importieren',
    'Fechar|Close|Cerrar|Fermer|Schließen',
    'Cancelar|Cancel|Cancelar|Annuler|Abbrechen',
    'Confirmar|Confirm|Confirmar|Confirmer|Bestätigen',
    'Guardar|Save|Guardar|Enregistrer|Sichern',
    'Sim|Yes|Sí|Oui|Ja',
    'Não|No|No|Non|Nein',
    // ----- navegação
    'Painel|Dashboard|Panel|Tableau de bord|Übersicht',
    'Mensagens|Messages|Mensajes|Messages|Nachrichten',
    'Plantel|Squad|Plantilla|Effectif|Kader',
    'Tática|Tactics|Táctica|Tactique|Taktik',
    'Calendário|Calendar|Calendario|Calendrier|Kalender',
    'Tabelas|Tables|Clasificaciones|Classements|Tabellen',
    'Taças|Cups|Copas|Coupes|Pokale',
    'Taças e Torneios|Cups and Tournaments|Copas y Torneos|Coupes et Tournois|Pokale und Turniere',
    'Tabelas e Taças|Tables and Cups|Clasificaciones y Copas|Classements et Coupes|Tabellen und Pokale',
    'Mercado|Market|Mercado|Marché|Transfermarkt',
    'Transferências|Transfers|Fichajes|Transferts|Transfers',
    'Clube|Club|Club|Club|Verein',
    'Academia|Academy|Academia|Académie|Akademie',
    'Estatísticas|Statistics|Estadísticas|Statistiques|Statistiken',
    'Estatísticas e prémios|Statistics and awards|Estadísticas y premios|Statistiques et récompenses|Statistiken und Auszeichnungen',
    'Prémios|Awards|Premios|Récompenses|Auszeichnungen',
    'Histórico|History|Historial|Historique|Verlauf',
    'Histórico e mundo|History and world|Historial y mundo|Historique et monde|Verlauf und Welt',
    'Treinador|Manager|Entrenador|Entraîneur|Trainer',
    'Treinadores|Managers|Entrenadores|Entraîneurs|Trainer',
    'Contas|Accounts|Cuentas|Comptes|Finanzen',
    'Contas e empréstimos|Accounts and loans|Cuentas y cesiones|Comptes et prêts|Finanzen und Leihen',
    'Contas e Empréstimos|Accounts and Loans|Cuentas y Cesiones|Comptes et Prêts|Finanzen und Leihen',
    'Contas do clube|Club accounts|Cuentas del club|Comptes du club|Vereinsfinanzen',
    'Direção|Board|Directiva|Direction|Vorstand',
    'Direção e equipa técnica|Board and staff|Directiva y cuerpo técnico|Direction et staff|Vorstand und Betreuerstab',
    'Direção e Equipa Técnica|Board and Staff|Directiva y Cuerpo Técnico|Direction et Staff|Vorstand und Betreuerstab',
    'Balneário|Dressing room|Vestuario|Vestiaire|Kabine',
    'Preparação|Preparation|Preparación|Préparation|Vorbereitung',
    'Preparação do jogo|Match preparation|Preparación del partido|Préparation du match|Spielvorbereitung',
    'Preparação do Jogo|Match Preparation|Preparación del Partido|Préparation du Match|Spielvorbereitung',
    'Clubes|Clubs|Clubes|Clubs|Vereine',
    'Ajuda|Help|Ayuda|Aide|Hilfe',
    'Ajuda e tutoriais|Help and tutorials|Ayuda y tutoriales|Aide et tutoriels|Hilfe und Tutorials',
    'Social|Social|Social|Social|Soziales',
    'Gestão|Management|Gestión|Gestion|Management',
    'Mundo|World|Mundo|Monde|Welt',
    'Clube, estádio e finanças|Club, stadium and finances|Club, estadio y finanzas|Club, stade et finances|Verein, Stadion und Finanzen',
    'Finanças e Estádio|Finances and Stadium|Finanzas y Estadio|Finances et Stade|Finanzen und Stadion',
    'Camadas jovens e olheiros|Youth and scouts|Cantera y ojeadores|Jeunes et recruteurs|Jugend und Scouts',
    'Jogar online|Play online|Jugar online|Jouer en ligne|Online spielen',
    'Ver clubes|View clubs|Ver clubes|Voir les clubs|Vereine ansehen',
    'Inventário|Inventory|Inventario|Inventaire|Inventar',
    'Seleções|National teams|Selecciones|Sélections|Nationalmannschaften',
    'Aniversários|Birthdays|Cumpleaños|Anniversaires|Geburtstage',
    'Comunicação|Communication|Comunicación|Communication|Kommunikation',
    'Ecrã anterior|Previous screen|Pantalla anterior|Écran précédent|Vorheriger Bildschirm',
    'Ecrã seguinte|Next screen|Pantalla siguiente|Écran suivant|Nächster Bildschirm',
    'Abrir o calendário|Open the calendar|Abrir el calendario|Ouvrir le calendrier|Kalender öffnen',
    'Fechar o calendário|Close the calendar|Cerrar el calendario|Fermer le calendrier|Kalender schließen',
    // ----- jogo, vez, semana
    'Começar a minha vez|Start my turn|Empezar mi turno|Commencer mon tour|Meinen Zug beginnen',
    'Começar a minha vez ▶|Start my turn ▶|Empezar mi turno ▶|Commencer mon tour ▶|Meinen Zug beginnen ▶',
    'Concluir a minha vez|Finish my turn|Terminar mi turno|Terminer mon tour|Meinen Zug beenden',
    'Avançar|Advance|Avanzar|Avancer|Weiter',
    'Continuar|Continue|Continuar|Continuer|Weiter',
    'Semana|Week|Semana|Semaine|Woche',
    'Sem|Wk|Sem|Sem|Wo.',
    'Sem.|Wk.|Sem.|Sem.|Wo.',
    'Semana # · hoje|Week # · today|Semana # · hoy|Semaine # · aujourd\'hui|Woche # · heute',
    'Época|Season|Temporada|Saison|Saison',
    'Jornada|Matchday|Jornada|Journée|Spieltag',
    'Jornada #|Matchday #|Jornada #|Journée #|Spieltag #',
    'Hoje|Today|Hoy|Aujourd\'hui|Heute',
    'hoje|today|hoy|aujourd\'hui|heute',
    'Próximo jogo|Next match|Próximo partido|Prochain match|Nächstes Spiel',
    'Próximo|Next|Próximo|Prochain|Nächstes',
    'A seguir|Up next|A continuación|À suivre|Als Nächstes',
    'Jogo em direto|Live match|Partido en directo|Match en direct|Live-Spiel',
    'Direto|Direct|Directo|Direct|Direkt',
    'Jogos|Matches|Partidos|Matchs|Spiele',
    'Jogos do|Matches of|Partidos del|Matchs du|Spiele des',
    'Jogo|Match|Partido|Match|Spiel',
    'Em casa|Home|En casa|À domicile|Heim',
    'Fora|Away|Fuera|À l\'extérieur|Auswärts',
    'Adversário|Opponent|Rival|Adversaire|Gegner',
    'Resultado|Result|Resultado|Résultat|Ergebnis',
    'Resumo|Summary|Resumen|Résumé|Zusammenfassung',
    'Para fazer|To do|Pendiente|À faire|Zu erledigen',
    'Metas da semana|Weekly goals|Metas de la semana|Objectifs de la semaine|Wochenziele',
    'Esta semana|This week|Esta semana|Cette semaine|Diese Woche',
    'Fim da época|End of season|Fin de temporada|Fin de saison|Saisonende',
    'Fim de época|End of season|Fin de temporada|Fin de saison|Saisonende',
    'Última jornada do campeonato|Last league matchday|Última jornada de liga|Dernière journée du championnat|Letzter Ligaspieltag',
    'Início da pré-época|Start of pre-season|Inicio de la pretemporada|Début de la pré-saison|Beginn der Vorbereitung',
    'Pré-época|Pre-season|Pretemporada|Pré-saison|Vorbereitung',
    'Mês atual|Current month|Mes actual|Mois en cours|Aktueller Monat',
    'Mês anterior|Previous month|Mes anterior|Mois précédent|Vorheriger Monat',
    'Mês seguinte|Next month|Mes siguiente|Mois suivant|Nächster Monat',
    'Mês|Month|Mes|Mois|Monat',
    'Vista|View|Vista|Vue|Ansicht',
    'sem jogos|no matches|sin partidos|pas de matchs|keine Spiele',
    'Ainda sem jogos|No matches yet|Aún sin partidos|Pas encore de matchs|Noch keine Spiele',
    'Ainda sem golos|No goals yet|Aún sin goles|Pas encore de buts|Noch keine Tore',
    'Ainda sem troféus|No trophies yet|Aún sin trofeos|Pas encore de trophées|Noch keine Trophäen',
    'Ainda sem troféus.|No trophies yet.|Aún sin trofeos.|Pas encore de trophées.|Noch keine Trophäen.',
    // ----- plantel, jogadores, tática
    'Jogadores|Players|Jugadores|Joueurs|Spieler',
    'jogadores|players|jugadores|joueurs|Spieler',
    'Jogador|Player|Jugador|Joueur|Spieler',
    'Equipa titular|Starting XI|Once inicial|Onze titulaire|Startelf',
    'Equipa técnica|Coaching staff|Cuerpo técnico|Staff technique|Betreuerstab',
    'Escolher melhor onze|Pick best XI|Elegir mejor once|Choisir le meilleur onze|Beste Elf wählen',
    'Banco|Bench|Banquillo|Banc|Bank',
    'Suplentes|Substitutes|Suplentes|Remplaçants|Ersatzspieler',
    'Titular|Starter|Titular|Titulaire|Stammspieler',
    'Substituir|Substitute|Sustituir|Remplacer|Auswechseln',
    'Substituições|Substitutions|Sustituciones|Remplacements|Auswechslungen',
    'Sistema|Formation|Sistema|Système|Formation',
    'Mentalidade|Mentality|Mentalidad|Mentalité|Mentalität',
    'Instruções|Instructions|Instrucciones|Instructions|Anweisungen',
    'Instruções de equipa|Team instructions|Instrucciones de equipo|Instructions d\'équipe|Mannschaftsanweisungen',
    'Instruções individuais|Individual instructions|Instrucciones individuales|Instructions individuelles|Individuelle Anweisungen',
    'Ataque|Attack|Ataque|Attaque|Angriff',
    'Defesa|Defence|Defensa|Défense|Abwehr',
    'Meio-campo|Midfield|Mediocampo|Milieu|Mittelfeld',
    'Defensiva|Defensive|Defensiva|Défensive|Defensiv',
    'Defensivo|Defensive|Defensivo|Défensif|Defensiv',
    'Equilibrada|Balanced|Equilibrada|Équilibrée|Ausgewogen',
    'Ofensiva|Attacking|Ofensiva|Offensive|Offensiv',
    'Ofensivo|Attacking|Ofensivo|Offensif|Offensiv',
    'Normal|Normal|Normal|Normal|Normal',
    'Largura|Width|Anchura|Largeur|Breite',
    'Larga|Wide|Ancha|Large|Breit',
    'Estreita|Narrow|Estrecha|Étroite|Schmal',
    'Pressão|Pressing|Presión|Pressing|Pressing',
    'Ritmo|Tempo|Ritmo|Rythme|Tempo',
    'Passe|Passing|Pase|Passe|Passspiel',
    'Curto|Short|Corto|Court|Kurz',
    'Misto|Mixed|Mixto|Mixte|Gemischt',
    'Lento|Slow|Lento|Lent|Langsam',
    'Rápido|Fast|Rápido|Rapide|Schnell',
    'Linha defensiva|Defensive line|Línea defensiva|Ligne défensive|Abwehrlinie',
    'Recuada|Deep|Retrasada|Basse|Tief',
    'Alta|High|Alta|Haute|Hoch',
    'Baixa|Low|Baja|Basse|Niedrig',
    'Livres diretos|Direct free kicks|Faltas directas|Coups francs directs|Direkte Freistöße',
    'Cantos|Corners|Córners|Corners|Ecken',
    'Penáltis|Penalties|Penaltis|Penalties|Elfmeter',
    'Bolas paradas|Set pieces|Balón parado|Coups de pied arrêtés|Standardsituationen',
    'Capitão|Captain|Capitán|Capitaine|Kapitän',
    'Guarda-redes|Goalkeepers|Porteros|Gardiens|Torhüter',
    'Defesas|Defenders|Defensas|Défenseurs|Verteidiger',
    'Médios|Midfielders|Centrocampistas|Milieux|Mittelfeldspieler',
    'Avançados|Forwards|Delanteros|Attaquants|Stürmer',
    'Posição|Position|Posición|Poste|Position',
    'Qualquer posição|Any position|Cualquier posición|Tout poste|Jede Position',
    'Todas as posições|All positions|Todas las posiciones|Tous les postes|Alle Positionen',
    'Fora de posição|Out of position|Fuera de posición|Hors position|Außer Position',
    'Idade|Age|Edad|Âge|Alter',
    '# anos|# years|# años|# ans|# Jahre',
    'Qualidade|Quality|Calidad|Qualité|Qualität',
    'Qual.|Qual.|Cal.|Qual.|Qual.',
    'QUAL.|QUAL.|CAL.|QUAL.|QUAL.',
    'Potencial|Potential|Potencial|Potentiel|Potenzial',
    'Moral|Morale|Moral|Moral|Moral',
    'Forma|Form|Forma|Forme|Form',
    'Condição física|Fitness|Condición física|Condition physique|Fitness',
    'Nota|Rating|Nota|Note|Note',
    'Golos|Goals|Goles|Buts|Tore',
    'Assistências|Assists|Asistencias|Passes décisives|Vorlagen',
    'golo|goal|gol|but|Tor',
    'assist.|assists|asist.|passes déc.|Vorl.',
    'Salário|Wage|Salario|Salaire|Gehalt',
    'Salários|Wages|Salarios|Salaires|Gehälter',
    'Salário/sem.|Wage/wk|Salario/sem.|Salaire/sem.|Gehalt/Wo.',
    'Sal./sem|Wage/wk|Sal./sem|Sal./sem|Geh./Wo.',
    'Contrato|Contract|Contrato|Contrat|Vertrag',
    'Contrato até|Contract until|Contrato hasta|Contrat jusqu\'à|Vertrag bis',
    'Até|Until|Hasta|Jusqu\'à|Bis',
    'Até #|Until #|Hasta #|Jusqu\'à #|Bis #',
    'Fim de contrato|Contract expiring|Fin de contrato|Fin de contrat|Vertragsende',
    'Renovar contrato|Renew contract|Renovar contrato|Renouveler le contrat|Vertrag verlängern',
    'Pedir aumento|Ask for a raise|Pedir aumento|Demander une augmentation|Gehaltserhöhung fordern',
    'Valor|Value|Valor|Valeur|Wert',
    'Valor máximo|Maximum value|Valor máximo|Valeur maximale|Höchstwert',
    'Indisponíveis|Unavailable|No disponibles|Indisponibles|Nicht verfügbar',
    'Todos disponíveis|All available|Todos disponibles|Tous disponibles|Alle verfügbar',
    'Lesões|Injuries|Lesiones|Blessures|Verletzungen',
    'Listados|Listed|En venta|En vente|Gelistet',
    'Por descobrir|Undiscovered|Por descubrir|À découvrir|Unentdeckt',
    'Cartões|Cards|Tarjetas|Cartons|Karten',
    'Cartões amarelos|Yellow cards|Tarjetas amarillas|Cartons jaunes|Gelbe Karten',
    'Cartões vermelhos|Red cards|Tarjetas rojas|Cartons rouges|Rote Karten',
    'amarelo|yellow|amarilla|jaune|gelb',
    'vermelho|red|roja|rouge|rot',
    'Tabela|Table|Tabla|Tableau|Tabelle',
    'Ordenar por|Sort by|Ordenar por|Trier par|Sortieren nach',
    'Todas|All|Todas|Toutes|Alle',
    'Todos|All|Todos|Tous|Alle',
    'Todas as ligas|All leagues|Todas las ligas|Toutes les ligues|Alle Ligen',
    'Todo o mundo|Whole world|Todo el mundo|Monde entier|Ganze Welt',
    'Mundo inteiro|Whole world|Mundo entero|Monde entier|Ganze Welt',
    'Mais filtros|More filters|Más filtros|Plus de filtres|Mehr Filter',
    'Limpar filtros|Clear filters|Quitar filtros|Effacer les filtres|Filter löschen',
    'Filtros rápidos|Quick filters|Filtros rápidos|Filtres rapides|Schnellfilter',
    'Mostrar|Show|Mostrar|Afficher|Anzeigen',
    'Mais jogos|More matches|Más partidos|Plus de matchs|Mehr Spiele',
    'Mais colunas ▸|More columns ▸|Más columnas ▸|Plus de colonnes ▸|Mehr Spalten ▸',
    'Mais novos|Youngest|Más jóvenes|Plus jeunes|Jüngste',
    'Nome ou clube|Name or club|Nombre o club|Nom ou club|Name oder Verein',
    'Jogador ou clube|Player or club|Jugador o club|Joueur ou club|Spieler oder Verein',
    'Idade máxima|Maximum age|Edad máxima|Âge maximum|Höchstalter',
    'Idade mínima|Minimum age|Edad mínima|Âge minimum|Mindestalter',
    'Ler tudo|Read all|Leer todo|Tout lire|Alle lesen',
    'Ver tudo|See all|Ver todo|Tout voir|Alle ansehen',
    'Por ler|Unread|Sin leer|Non lus|Ungelesen',
    '# por ler|# unread|# sin leer|# non lus|# ungelesen',
    'mensagens|messages|mensajes|messages|Nachrichten',
    'mensagens por ler|unread messages|mensajes sin leer|messages non lus|ungelesene Nachrichten',
    'Últimas mensagens|Latest messages|Últimos mensajes|Derniers messages|Neueste Nachrichten',
    'Mensagem mais antiga|Oldest message|Mensaje más antiguo|Message le plus ancien|Älteste Nachricht',
    'Mensagem mais recente|Newest message|Mensaje más reciente|Message le plus récent|Neueste Nachricht',
    // ----- mercado, academia, clube, finanças
    'Procurar|Search|Buscar|Rechercher|Suchen',
    'Procurar jogadores|Search players|Buscar jugadores|Rechercher des joueurs|Spieler suchen',
    'Observados|Scouted|Observados|Observés|Beobachtet',
    'Movimentos|Movements|Movimientos|Mouvements|Bewegungen',
    'Empréstimos|Loans|Cesiones|Prêts|Leihen',
    'Empréstimo|Loan|Cesión|Prêt|Leihe',
    'Emprestados a mim|Loaned to me|Cedidos a mí|Prêtés à moi|An mich verliehen',
    'Emprestados por mim|Loaned out by me|Cedidos por mí|Prêtés par moi|Von mir verliehen',
    'Emprestados e disponíveis|Loaned and available|Cedidos y disponibles|Prêtés et disponibles|Verliehen und verfügbar',
    'Ninguém emprestado|Nobody on loan|Nadie cedido|Personne en prêt|Niemand verliehen',
    'Contratar|Sign|Fichar|Recruter|Verpflichten',
    'Negócios|Deals|Negocios|Affaires|Geschäfte',
    'Barato|Cheap|Barato|Bon marché|Günstig',
    'Mercado aberto|Market open|Mercado abierto|Marché ouvert|Transfermarkt offen',
    'Aberto|Open|Abierto|Ouvert|Offen',
    'Abrir|Open|Abrir|Ouvrir|Öffnen',
    'Enviar|Send|Enviar|Envoyer|Senden',
    'Olheiros|Scouts|Ojeadores|Recruteurs|Scouts',
    'Olheiro #|Scout #|Ojeador #|Recruteur #|Scout #',
    'Rede de olheiros|Scout network|Red de ojeadores|Réseau de recruteurs|Scout-Netzwerk',
    'Chefe de Olheiros|Head of Scouting|Jefe de Ojeadores|Chef recruteur|Chefscout',
    'Jovens|Youngsters|Jóvenes|Jeunes|Junge Spieler',
    'jovens|youngsters|jóvenes|jeunes|Junge',
    'Jovens talentos|Young talents|Jóvenes talentos|Jeunes talents|Junge Talente',
    'Juniores|Under-19s|Juveniles|Juniors|A-Junioren',
    'Juvenis|Under-17s|Cadetes|Cadets|B-Junioren',
    'Iniciados|Under-15s|Infantiles|Minimes|C-Junioren',
    'Infantis|Under-13s|Alevines|Poussins|D-Junioren',
    'Formação|Youth development|Formación|Formation|Nachwuchs',
    'Treinador da Formação|Youth Coach|Entrenador de Cantera|Entraîneur des Jeunes|Nachwuchstrainer',
    'Torneios|Tournaments|Torneos|Tournois|Turniere',
    'Torneios de juniores|Youth tournaments|Torneos juveniles|Tournois de jeunes|Jugendturniere',
    'Subir à equipa principal|Promote to first team|Subir al primer equipo|Promouvoir en équipe première|In die erste Mannschaft befördern',
    'Subir à equipa principal ⚠|Promote to first team ⚠|Subir al primer equipo ⚠|Promouvoir en équipe première ⚠|In die erste Mannschaft befördern ⚠',
    'Pontos de evolução|Evolution points|Puntos de evolución|Points d\'évolution|Entwicklungspunkte',
    'Descobrir raridade|Reveal rarity|Descubrir rareza|Révéler la rareté|Seltenheit aufdecken',
    'Raridade|Rarity|Rareza|Rareté|Seltenheit',
    'Raridade dos jovens|Youth rarity|Rareza de los jóvenes|Rareté des jeunes|Seltenheit der Jugend',
    'Comum|Common|Común|Commun|Gewöhnlich',
    'Raro|Rare|Raro|Rare|Selten',
    'Épico|Epic|Épico|Épique|Episch',
    'Lendário|Legendary|Legendario|Légendaire|Legendär',
    'Mítico|Mythic|Mítico|Mythique|Mythisch',
    'Nível|Level|Nivel|Niveau|Stufe',
    'Nível #|Level #|Nivel #|Niveau #|Stufe #',
    'Nv #|Lv #|Nv #|Niv #|Stf #',
    'Nível de treinador|Manager level|Nivel de entrenador|Niveau d\'entraîneur|Trainerstufe',
    'Skills do treinador|Manager skills|Habilidades del entrenador|Compétences de l\'entraîneur|Trainerfähigkeiten',
    'Efeitos do teu nível|Your level effects|Efectos de tu nivel|Effets de ton niveau|Effekte deiner Stufe',
    'Bilhete|Ticket|Entrada|Billet|Ticket',
    'Bilhete de nível|Level ticket|Entrada de nivel|Billet de niveau|Stufen-Ticket',
    'Bilhete Duplo|Double Ticket|Entrada Doble|Billet Double|Doppelticket',
    'Contrato Gold|Gold Contract|Contrato Gold|Contrat Gold|Gold-Vertrag',
    'Bilheteira|Gate receipts|Taquilla|Billetterie|Ticketeinnahmen',
    'Bilheteira / jogo|Gate receipts / match|Taquilla / partido|Billetterie / match|Ticketeinnahmen / Spiel',
    'Preço dos bilhetes|Ticket prices|Precio de las entradas|Prix des billets|Ticketpreise',
    'Estádio|Stadium|Estadio|Stade|Stadion',
    'Estádio e conforto|Stadium and comfort|Estadio y confort|Stade et confort|Stadion und Komfort',
    'Lotação|Capacity|Aforo|Capacité|Kapazität',
    'Lotação esperada|Expected attendance|Asistencia esperada|Affluence attendue|Erwartete Zuschauer',
    'Capacidade|Capacity|Capacidad|Capacité|Kapazität',
    'Instalações|Facilities|Instalaciones|Installations|Anlagen',
    'Centro de treino|Training centre|Centro de entrenamiento|Centre d\'entraînement|Trainingszentrum',
    'Licenças|Licences|Licencias|Licences|Lizenzen',
    'Comprar terreno e licenças|Buy land and licences|Comprar terreno y licencias|Acheter du terrain et des licences|Grundstück und Lizenzen kaufen',
    'Manutenção das instalações|Facilities maintenance|Mantenimiento de las instalaciones|Entretien des installations|Instandhaltung der Anlagen',
    'Finanças|Finances|Finanzas|Finances|Finanzen',
    'Orçamento|Budget|Presupuesto|Budget|Budget',
    'Saldo|Balance|Saldo|Solde|Kontostand',
    'Custo total|Total cost|Coste total|Coût total|Gesamtkosten',
    'Receitas comerciais|Commercial revenue|Ingresos comerciales|Revenus commerciaux|Kommerzielle Einnahmen',
    'Receitas de TV e patrocínios|TV and sponsorship revenue|Ingresos de TV y patrocinios|Revenus TV et sponsoring|TV- und Sponsoreneinnahmen',
    'Televisão e patrocínios|Television and sponsorship|Televisión y patrocinios|Télévision et sponsoring|Fernsehen und Sponsoring',
    'Patrocínios|Sponsorships|Patrocinios|Sponsoring|Sponsoring',
    'Vendas de jogadores|Player sales|Venta de jugadores|Ventes de joueurs|Spielerverkäufe',
    'Compras e contratos|Purchases and contracts|Compras y contratos|Achats et contrats|Käufe und Verträge',
    'Prémios por jogo|Match bonuses|Primas por partido|Primes par match|Spielprämien',
    'Prémios e bónus|Awards and bonuses|Premios y bonificaciones|Récompenses et bonus|Prämien und Boni',
    'Prémio/golo|Bonus/goal|Prima/gol|Prime/but|Prämie/Tor',
    'Marketing e comercial|Marketing and commercial|Marketing y comercial|Marketing et commercial|Marketing und Vertrieb',
    'Departamento médico|Medical department|Departamento médico|Service médical|Medizinische Abteilung',
    'Custos da equipa técnica|Staff costs|Costes del cuerpo técnico|Coûts du staff|Betreuerkosten',
    'Salário do treinador|Manager salary|Salario del entrenador|Salaire de l\'entraîneur|Trainergehalt',
    'Reputação|Reputation|Reputación|Réputation|Ansehen',
    'Confiança|Confidence|Confianza|Confiance|Vertrauen',
    'Confiança da direção|Board confidence|Confianza de la directiva|Confiance de la direction|Vertrauen des Vorstands',
    'Objetivo da direção|Board objective|Objetivo de la directiva|Objectif de la direction|Ziel des Vorstands',
    'Objetivo|Objective|Objetivo|Objectif|Ziel',
    'Objetivo desta época|This season\'s objective|Objetivo de esta temporada|Objectif de cette saison|Ziel dieser Saison',
    'Objetivos e caixas de prémios|Objectives and reward boxes|Objetivos y cajas de premios|Objectifs et coffres de récompenses|Ziele und Prämienkisten',
    'Humor dos adeptos|Fan mood|Humor de la afición|Humeur des supporters|Stimmung der Fans',
    'Empatia com os adeptos|Rapport with fans|Empatía con la afición|Lien avec les supporters|Verbundenheit mit den Fans',
    'Ambição|Ambition|Ambición|Ambition|Ehrgeiz',
    'Paciência|Patience|Paciencia|Patience|Geduld',
    'Liderança|Leadership|Liderazgo|Leadership|Führung',
    'Rigor financeiro|Financial discipline|Rigor financiero|Rigueur financière|Finanzdisziplin',
    'Descontentes|Unhappy|Descontentos|Mécontents|Unzufrieden',
    'Candidato|Candidate|Candidato|Candidat|Kandidat',
    'Despedir|Dismiss|Despedir|Licencier|Entlassen',
    'Treino intensivo|Intensive training|Entrenamiento intensivo|Entraînement intensif|Intensivtraining',
    'Treino de potencial|Potential training|Entrenamiento de potencial|Entraînement du potentiel|Potenzialtraining',
    'Fisioterapeuta|Physiotherapist|Fisioterapeuta|Kinésithérapeute|Physiotherapeut',
    'Analista de Jogo|Match Analyst|Analista de Partido|Analyste de Match|Spielanalyst',
    'Preparador Físico|Fitness Coach|Preparador Físico|Préparateur Physique|Fitnesstrainer',
    'Treinador Adjunto|Assistant Manager|Entrenador Ayudante|Entraîneur Adjoint|Co-Trainer',
    'Diretor Desportivo|Sporting Director|Director Deportivo|Directeur Sportif|Sportdirektor',
    'Treinador de Guarda-Redes|Goalkeeping Coach|Entrenador de Porteros|Entraîneur des Gardiens|Torwarttrainer',
    'Todos os cargos|All roles|Todos los cargos|Tous les postes|Alle Positionen im Staff',
    'Cargo|Role|Cargo|Poste|Rolle',
    'Mercado de equipa técnica|Staff market|Mercado del cuerpo técnico|Marché du staff|Betreuer-Markt',
    'Pedidos dos jogadores|Player requests|Peticiones de los jugadores|Demandes des joueurs|Spielerwünsche',
    'Grupos do balneário|Dressing room groups|Grupos del vestuario|Groupes du vestiaire|Kabinengruppen',
    'Jogadores-chave|Key players|Jugadores clave|Joueurs clés|Schlüsselspieler',
    'Jogadores menos motivados|Least motivated players|Jugadores menos motivados|Joueurs les moins motivés|Am wenigsten motivierte Spieler',
    'Pontos fortes e fracos|Strengths and weaknesses|Puntos fuertes y débiles|Points forts et faibles|Stärken und Schwächen',
    'Relatório|Report|Informe|Rapport|Bericht',
    'Pedir relatório já|Request report now|Pedir informe ya|Demander le rapport maintenant|Bericht jetzt anfordern',
    'Lista mensal|Monthly list|Lista mensual|Liste mensuelle|Monatsliste',
    'Foco dos olheiros|Scouting focus|Enfoque de los ojeadores|Cible des recruteurs|Scouting-Fokus',
    // ----- classificações, prémios, histórico
    'Classificação|Standing|Clasificación|Classement|Platzierung',
    'Classificações|Standings|Clasificaciones|Classements|Tabellen',
    'Classificações e resultados das ligas|League standings and results|Clasificaciones y resultados de las ligas|Classements et résultats des ligues|Ligatabellen und Ergebnisse',
    'Posição atual|Current position|Posición actual|Position actuelle|Aktuelle Platzierung',
    'Melhores marcadores|Top scorers|Máximos goleadores|Meilleurs buteurs|Beste Torschützen',
    'Marcadores da liga|League scorers|Goleadores de la liga|Buteurs de la ligue|Torschützen der Liga',
    'Melhor Marcador|Top Scorer|Máximo Goleador|Meilleur Buteur|Torschützenkönig',
    'Melhor Assistente|Top Assister|Máximo Asistente|Meilleur Passeur|Bester Vorlagengeber',
    'Jogador do Ano|Player of the Year|Jugador del Año|Joueur de l\'Année|Spieler des Jahres',
    'Jovem do Ano|Young Player of the Year|Joven del Año|Jeune de l\'Année|Nachwuchsspieler des Jahres',
    'Guarda-Redes do Ano|Goalkeeper of the Year|Portero del Año|Gardien de l\'Année|Torhüter des Jahres',
    'MVP (Homem do Jogo)|MVP (Man of the Match)|MVP (Jugador del Partido)|MVP (Homme du Match)|MVP (Spieler des Spiels)',
    'Homem do jogo (vezes)|Man of the match (times)|Jugador del partido (veces)|Homme du match (fois)|Spieler des Spiels (Mal)',
    'Golos na carreira|Career goals|Goles en la carrera|Buts en carrière|Karrieretore',
    'Ganhos na carreira|Career earnings|Ganancias en la carrera|Gains en carrière|Karriereeinnahmen',
    'Marcos da carreira|Career milestones|Hitos de la carrera|Étapes de carrière|Karrieremeilensteine',
    'Troféus|Trophies|Trofeos|Trophées|Trophäen',
    'Títulos|Titles|Títulos|Titres|Titel',
    'Palmarés|Honours|Palmarés|Palmarès|Erfolge',
    'Campeões e registos das épocas|Champions and season records|Campeones y registros de las temporadas|Champions et records des saisons|Meister und Saisonrekorde',
    'Prémios da época e histórico|Season awards and history|Premios de la temporada e historial|Récompenses de la saison et historique|Saisonauszeichnungen und Verlauf',
    'Plantéis de todos os clubes|Squads of all clubs|Plantillas de todos los clubes|Effectifs de tous les clubs|Kader aller Vereine',
    'Os melhores em cada estatística|The best in each statistic|Los mejores en cada estadística|Les meilleurs dans chaque statistique|Die Besten in jeder Statistik',
    'O teu clube nos rankings|Your club in the rankings|Tu club en los rankings|Ton club dans les classements|Dein Verein in den Ranglisten',
    'Eliminatória|Round|Eliminatoria|Tour|Runde',
    'Taça de Portugal|Taça de Portugal|Copa de Portugal|Coupe du Portugal|Taça de Portugal',
    'Taça da Liga|League Cup|Copa de la Liga|Coupe de la Ligue|Ligapokal',
    'Taça dos Campeões Europeus|European Champions Cup|Copa de Campeones de Europa|Coupe des Champions d\'Europe|Europapokal der Landesmeister',
    'Taça Europa|Europa Cup|Copa de Europa|Coupe d\'Europe|Europapokal',
    'Taça Desafio|Challenge Cup|Copa Desafío|Coupe Défi|Herausforderungspokal',
    'Taça do Bairro|Neighbourhood Cup|Copa del Barrio|Coupe du Quartier|Stadtteilpokal',
    'Supertaças, FIFA e seleções|Super Cups, FIFA and national teams|Supercopas, FIFA y selecciones|Supercoupes, FIFA et sélections|Supercups, FIFA und Nationalmannschaften',
    'Pausa para as seleções|International break|Parón de selecciones|Trêve internationale|Länderspielpause',
    'Hat-trick|Hat-trick|Hat-trick|Triplé|Hattrick',
    // ----- meses e dias
    'Jan|Jan|Ene|Janv.|Jan',
    'Fev|Feb|Feb|Févr.|Feb',
    'Mar|Mar|Mar|Mars|Mär',
    'Abr|Apr|Abr|Avr.|Apr',
    'Mai|May|May|Mai|Mai',
    'Jun|Jun|Jun|Juin|Jun',
    'Jul|Jul|Jul|Juil.|Jul',
    'Ago|Aug|Ago|Août|Aug',
    'Set|Sep|Sep|Sept.|Sep',
    'Out|Oct|Oct|Oct.|Okt',
    'Nov|Nov|Nov|Nov.|Nov',
    'Dez|Dec|Dic|Déc.|Dez',
    'Janeiro|January|Enero|Janvier|Januar',
    'Fevereiro|February|Febrero|Février|Februar',
    'Março|March|Marzo|Mars|März',
    'Abril|April|Abril|Avril|April',
    'Maio|May|Mayo|Mai|Mai',
    'Junho|June|Junio|Juin|Juni',
    'Julho|July|Julio|Juillet|Juli',
    'Agosto|August|Agosto|Août|August',
    'Setembro|September|Septiembre|Septembre|September',
    'Outubro|October|Octubre|Octobre|Oktober',
    'Novembro|November|Noviembre|Novembre|November',
    'Dezembro|December|Diciembre|Décembre|Dezember',
    'Seg|Mon|Lun|Lun|Mo',
    'Ter|Tue|Mar|Mar|Di',
    'Qua|Wed|Mié|Mer|Mi',
    'Qui|Thu|Jue|Jeu|Do',
    'Sex|Fri|Vie|Ven|Fr',
    'Sáb|Sat|Sáb|Sam|Sa',
    'Dom|Sun|Dom|Dim|So',
    'Segunda|Monday|Lunes|Lundi|Montag',
    'Sábado|Saturday|Sábado|Samedi|Samstag',
    'de||de||',
    'dias|days|días|jours|Tage',
    // ----- cabeçalhos de tabelas
    'J|P|PJ|J|Sp',
    'V|W|G|V|S',
    'E|D|E|N|U',
    'D|L|P|D|N',
    'Pts|Pts|Pts|Pts|Pkt',
    'Pos|Pos|Pos|Pos|Pos',
    // ----- ajuda e tutoriais
    'Tutoriais|Tutorials|Tutoriales|Tutoriels|Tutorials',
    'Tutoriais e explicações de cada menu|Tutorials and explanations for each menu|Tutoriales y explicaciones de cada menú|Tutoriels et explications pour chaque menu|Tutorials und Erklärungen zu jedem Menü',
    'Rever todos desde o início|Review all from the start|Repasar todos desde el principio|Tout revoir depuis le début|Alle von vorn ansehen',
    'Saltar|Skip|Saltar|Passer|Überspringen',
    'Seguinte|Next|Siguiente|Suivant|Weiter',
    'Anterior|Previous|Anterior|Précédent|Zurück',
    'Já sei jogar|I know how to play|Ya sé jugar|Je sais jouer|Ich kann das schon',
    'Começar|Start|Empezar|Commencer|Starten',
    'À tua espera|Waiting for you|Te está esperando|T\'attend|Wartet auf dich',
    // ----- avisos comuns
    'Gravado.|Saved.|Guardado.|Sauvegardé.|Gespeichert.',
    'Escolhe uma opção|Choose an option|Elige una opción|Choisis une option|Wähle eine Option',
    'Nenhum jogador com estes filtros|No players match these filters|Ningún jugador con estos filtros|Aucun joueur avec ces filtres|Keine Spieler mit diesen Filtern',
    'Ninguém emprestado a ti|Nobody loaned to you|Nadie cedido a ti|Personne prêté à toi|Niemand an dich verliehen',
    'Sem negociações|No negotiations|Sin negociaciones|Pas de négociations|Keine Verhandlungen',
    'Ainda não houve movimentos|No movements yet|Aún no ha habido movimientos|Pas encore de mouvements|Noch keine Bewegungen',
    'Ainda não observas ninguém|You are not scouting anyone yet|Aún no observas a nadie|Tu n\'observes encore personne|Du beobachtest noch niemanden',
    'Ainda sem candidatos.|No candidates yet.|Aún sin candidatos.|Pas encore de candidats.|Noch keine Kandidaten.',
    'Sem torneio em curso.|No tournament in progress.|Sin torneo en curso.|Aucun tournoi en cours.|Kein Turnier im Gange.',
    'Ainda não terminou nenhum torneio.|No tournament has finished yet.|Aún no ha terminado ningún torneo.|Aucun tournoi n\'est encore terminé.|Noch kein Turnier beendet.',
    'Ainda não há dados. Joga algumas jornadas.|No data yet. Play a few matchdays.|Aún no hay datos. Juega algunas jornadas.|Pas encore de données. Joue quelques journées.|Noch keine Daten. Spiele ein paar Spieltage.',
    'Esta semana não tens jogo, por isso não há metas.|You have no match this week, so there are no goals.|Esta semana no tienes partido, así que no hay metas.|Tu n\'as pas de match cette semaine, donc pas d\'objectifs.|Diese Woche hast du kein Spiel, also gibt es keine Ziele.',
    'Nenhum pedido pendente. Quem for ignorado fica descontente e a moral desce.|No pending requests. Anyone ignored becomes unhappy and morale drops.|Ninguna petición pendiente. Quien sea ignorado se queda descontento y la moral baja.|Aucune demande en attente. Ceux qui sont ignorés deviennent mécontents et le moral baisse.|Keine offenen Wünsche. Wer ignoriert wird, ist unzufrieden und die Moral sinkt.'
  ];
  var TPL_SRC = [
    '{p} aparece isolado na área...|{p} appears alone in the box...|{p} aparece solo en el área...|{p} apparaît seul dans la surface...|{p} taucht allein im Strafraum auf...',
    '{p} remata de fora da área...|{p} shoots from outside the box...|{p} remata desde fuera del área...|{p} frappe de l\'extérieur de la surface...|{p} schießt von außerhalb des Strafraums...',
    'Cruzamento perigoso para {p}...|Dangerous cross for {p}...|Peligroso centro para {p}...|Centre dangereux pour {p}...|Gefährliche Flanke für {p}...',
    '{p} tabela e entra na área...|{p} plays a one-two and enters the box...|{p} hace una pared y entra al área...|{p} fait un une-deux et entre dans la surface...|{p} spielt einen Doppelpass und dringt in den Strafraum ein...',
    'Livre direto. {p} prepara-se...|Direct free kick. {p} steps up...|Falta directa. {p} se prepara...|Coup franc direct. {p} se prépare...|Direkter Freistoß. {p} legt sich den Ball zurecht...',
    '{p} recebe de costas, roda e remata...|{p} receives with his back to goal, turns and shoots...|{p} recibe de espaldas, se gira y remata...|{p} reçoit dos au but, se retourne et frappe...|{p} nimmt den Ball mit dem Rücken zum Tor an, dreht sich und schießt...',
    'Contra-ataque rápido! {p} corre para a baliza...|Quick counter-attack! {p} runs towards goal...|¡Contraataque rápido! {p} corre hacia la portería...|Contre-attaque rapide ! {p} fonce vers le but...|Schneller Konter! {p} läuft aufs Tor zu...',
    'Canto. A bola sobra para {p}...|Corner. The ball falls to {p}...|Córner. El balón le cae a {p}...|Corner. Le ballon revient à {p}...|Ecke. Der Ball fällt {p} vor die Füße...',
    'GOLO! {p} não perdoa!|GOAL! {p} shows no mercy!|¡GOL! ¡{p} no perdona!|BUT ! {p} ne pardonne pas !|TOR! {p} lässt nichts anbrennen!',
    'GOOOLO! Que remate de {p}!|GOOOAL! What a shot from {p}!|¡GOOOL! ¡Qué disparo de {p}!|BUUUT ! Quelle frappe de {p} !|TOOOR! Was für ein Schuss von {p}!',
    'GOLO! {p} encosta para o fundo da baliza!|GOAL! {p} slots it into the back of the net!|¡GOL! ¡{p} la empuja al fondo de la red!|BUT ! {p} pousse le ballon au fond des filets !|TOR! {p} schiebt den Ball ins Netz!',
    'GOLO! Bola no ângulo, {p} faz a festa!|GOAL! Top corner, {p} celebrates!|¡GOL! ¡Balón en la escuadra, {p} lo celebra!|BUT ! Dans la lucarne, {p} exulte !|TOR! Ball im Winkel, {p} jubelt!',
    'GOLO! {p} desvia de cabeça!|GOAL! {p} directs it in with his head!|¡GOL! ¡{p} la desvía de cabeza!|BUT ! {p} dévie de la tête !|TOR! {p} köpft ein!',
    'Grande defesa de {k}!|Great save by {k}!|¡Gran parada de {k}!|Superbe arrêt de {k} !|Große Parade von {k}!',
    '{k} voa e tira a bola!|{k} dives and keeps it out!|¡{k} vuela y saca el balón!|{k} s\'envole et sort le ballon !|{k} fliegt und lenkt den Ball weg!',
    'Defesa segura de {k}.|Safe save by {k}.|Parada segura de {k}.|Arrêt sûr de {k}.|Sichere Parade von {k}.',
    '{k} evita o golo com os pés!|{k} stops the goal with his feet!|¡{k} evita el gol con los pies!|{k} évite le but du pied !|{k} verhindert das Tor mit den Füßen!',
    'Ao lado!|Wide!|¡Fuera!|À côté !|Daneben!',
    'Por cima da barra!|Over the bar!|¡Por encima del larguero!|Au-dessus de la barre !|Über die Latte!',
    'Ao poste!!|Off the post!!|¡¡Al poste!!|Sur le poteau !!|An den Pfosten!!',
    'A bola sai a rasar o poste.|The ball goes just past the post.|El balón sale rozando el poste.|Le ballon passe tout près du poteau.|Der Ball geht knapp am Pfosten vorbei.',
    'Remate fraco, sem perigo.|Weak shot, no danger.|Remate flojo, sin peligro.|Tir faible, sans danger.|Schwacher Schuss, keine Gefahr.',
    'Cortado em cima da linha!|Cleared off the line!|¡Despejado sobre la línea!|Dégagé sur la ligne !|Auf der Linie geklärt!',
    'A bola circula no meio-campo.|The ball is moving around midfield.|El balón circula en el mediocampo.|Le ballon circule au milieu de terrain.|Der Ball zirkuliert im Mittelfeld.',
    '{t} tenta construir pelo meio.|{t} try to build through the middle.|{t} intenta construir por el centro.|{t} tente de construire par l\'axe.|{t} versucht, durch die Mitte aufzubauen.',
    'Jogo muito disputado nesta fase.|A very contested phase of the match.|Partido muy disputado en esta fase.|Match très disputé à ce stade.|In dieser Phase ist das Spiel hart umkämpft.',
    '{t} tem mais bola.|{t} have more of the ball.|{t} tiene más el balón.|{t} a plus le ballon.|{t} hat mehr Ballbesitz.',
    'Falta no meio-campo.|Foul in midfield.|Falta en el mediocampo.|Faute au milieu de terrain.|Foul im Mittelfeld.',
    'Pontapé de baliza.|Goal kick.|Saque de puerta.|Six mètres.|Abstoß.',
    'O público faz-se ouvir!|The crowd makes itself heard!|¡La afición se hace oír!|Le public se fait entendre !|Die Fans machen sich bemerkbar!',
    '{t} pressiona alto.|{t} press high.|{t} presiona alto.|{t} presse haut.|{t} presst hoch.',
    'Lançamento lateral.|Throw-in.|Saque de banda.|Remise en touche.|Einwurf.',
    'Fora de jogo assinalado.|Offside flagged.|Fuera de juego señalado.|Hors-jeu signalé.|Abseits gepfiffen.',
    'Cartão amarelo para {p}.|Yellow card for {p}.|Tarjeta amarilla para {p}.|Carton jaune pour {p}.|Gelbe Karte für {p}.',
    '{p} vê o amarelo por entrada dura.|{p} is booked for a hard tackle.|{p} ve la amarilla por entrada dura.|{p} prend un jaune pour un tacle appuyé.|{p} sieht Gelb für ein hartes Einsteigen.',
    'CARTÃO VERMELHO! {p} é expulso!|RED CARD! {p} is sent off!|¡TARJETA ROJA! ¡{p} es expulsado!|CARTON ROUGE ! {p} est expulsé !|ROTE KARTE! {p} wird des Feldes verwiesen!',
    'Vermelho direto para {p}!|Straight red for {p}!|¡Roja directa para {p}!|Rouge direct pour {p} !|Glatt Rot für {p}!',
    '{p} está no chão, parece lesionado...|{p} is down, he looks injured...|{p} está en el suelo, parece lesionado...|{p} est au sol, il semble blessé...|{p} liegt am Boden, er scheint verletzt...',
    '{p} sai a coxear.|{p} limps off.|{p} sale cojeando.|{p} sort en boitant.|{p} humpelt vom Platz.',
    'Penálti para o {t}! {p} dirige-se à marca...|Penalty for {t}! {p} walks to the spot...|¡Penalti para el {t}! {p} se dirige al punto...|Penalty pour {t} ! {p} se dirige vers le point...|Elfmeter für {t}! {p} geht zum Punkt...',
    'GOLO! {p} não falha da marca de penálti!|GOAL! {p} doesn\'t miss from the penalty spot!|¡GOL! ¡{p} no falla desde el punto de penalti!|BUT ! {p} ne rate pas depuis le point de penalty !|TOR! {p} verwandelt vom Elfmeterpunkt sicher!',
    'Penálti defendido por {k}!|Penalty saved by {k}!|¡Penalti parado por {k}!|Penalty arrêté par {k} !|Elfmeter von {k} gehalten!',
    'Penálti falhado por {p}!|Penalty missed by {p}!|¡Penalti fallado por {p}!|Penalty raté par {p} !|Elfmeter von {p} verschossen!',
    'Livre direto perigoso. {p} prepara-se...|Dangerous direct free kick. {p} steps up...|Peligrosa falta directa. {p} se prepara...|Coup franc direct dangereux. {p} se prépare...|Gefährlicher direkter Freistoß. {p} legt sich den Ball zurecht...',
    'GOLO! Livre fantástico de {p}!|GOAL! Fantastic free kick from {p}!|¡GOL! ¡Fantástica falta de {p}!|BUT ! Coup franc fantastique de {p} !|TOR! Fantastischer Freistoß von {p}!',
    '{k} defende o livre de {p}.|{k} saves {p}\'s free kick.|{k} detiene la falta de {p}.|{k} arrête le coup franc de {p}.|{k} hält den Freistoß von {p}.',
    'O livre de {p} passa por cima da barra.|{p}\'s free kick goes over the bar.|La falta de {p} pasa por encima del larguero.|Le coup franc de {p} passe au-dessus de la barre.|Der Freistoß von {p} geht über die Latte.',
    'Cruzamento para a área. {p} sobe mais alto...|Cross into the box. {p} rises highest...|Centro al área. {p} salta más alto...|Centre dans la surface. {p} monte plus haut...|Flanke in den Strafraum. {p} steigt am höchsten...',
    'GOLO! {p} cabeceia para o fundo da baliza!|GOAL! {p} heads it into the net!|¡GOL! ¡{p} cabecea al fondo de la red!|BUT ! {p} place sa tête au fond des filets !|TOR! {p} köpft ins Netz!',
    '{k} segura o cabeceamento de {p}.|{k} holds {p}\'s header.|{k} atrapa el cabezazo de {p}.|{k} capte la tête de {p}.|{k} hält den Kopfball von {p}.',
    'O cabeceamento de {p} vai ao lado.|{p}\'s header goes wide.|El cabezazo de {p} se va fuera.|La tête de {p} passe à côté.|Der Kopfball von {p} geht daneben.',
    '{p} arma o pé de fora da área...|{p} lines up a shot from outside the box...|{p} arma la pierna desde fuera del área...|{p} arme sa frappe de loin...|{p} holt aus der Distanz aus...',
    'GOLO! Bomba de {p} de longe!|GOAL! A rocket from {p} from distance!|¡GOL! ¡Bombazo de {p} desde lejos!|BUT ! Une bombe de {p} de loin !|TOR! Eine Granate von {p} aus der Distanz!',
    '{k} estica-se todo e defende o tiro de longe.|{k} stretches full length and saves the long shot.|{k} se estira por completo y detiene el disparo lejano.|{k} s\'étire de tout son long et arrête la frappe lointaine.|{k} streckt sich und hält den Fernschuss.',
    'O remate de longe de {p} passa a rasar o poste.|{p}\'s long shot just misses the post.|El disparo lejano de {p} pasa rozando el poste.|La frappe lointaine de {p} passe tout près du poteau.|Der Fernschuss von {p} geht knapp am Pfosten vorbei.',
    'Segundo amarelo para {p}!|Second yellow for {p}!|¡Segunda amarilla para {p}!|Deuxième jaune pour {p} !|Gelb-Rot für {p}!',
    'Apita o árbitro! Começa o {p} – {k}.|The referee blows the whistle! {p} v {k} gets under way.|¡Pita el árbitro! Comienza el {p} – {k}.|L\'arbitre siffle ! {p} – {k} est lancé.|Der Schiedsrichter pfeift! {p} – {k} beginnt.',
    'Intervalo: #-#|Half-time: #-#|Descanso: #-#|Mi-temps : #-#|Halbzeit: #-#',
    'Fim do jogo! {p} #-# {k}|Full time! {p} #-# {k}|¡Final del partido! {p} #-# {k}|Fin du match ! {p} #-# {k}|Abpfiff! {p} #-# {k}',
    'Substituição no {p}: sai {k}, entra {t}.|Substitution at {p}: {k} off, {t} on.|Sustitución en el {p}: sale {k}, entra {t}.|Remplacement à {p} : {k} sort, {t} entre.|Wechsel bei {p}: {k} raus, {t} rein.',
    'Fica suspenso por # jogo.|Suspended for # match.|Queda suspendido # partido.|Suspendu pour # match.|Gesperrt für # Spiel.',
    'Fica suspenso por # jogos.|Suspended for # matches.|Queda suspendido # partidos.|Suspendu pour # matchs.|Gesperrt für # Spiele.',
    '(assistência de {p})|(assist by {p})|(asistencia de {p})|(passe décisive de {p})|(Vorlage von {p})',
    '🏅 Homem do jogo: {p} ({k}), nota #.|🏅 Man of the match: {p} ({k}), rating #.|🏅 Jugador del partido: {p} ({k}), nota #.|🏅 Homme du match : {p} ({k}), note #.|🏅 Spieler des Spiels: {p} ({k}), Note #.',
    '{p} passa a jogar em {k}.|{p} switch to {k}.|{p} pasa a jugar con {k}.|{p} passe en {k}.|{p} stellt auf {k} um.',
    'o guarda-redes|the goalkeeper|el portero|le gardien|dem Torwart',
  ];
  var WORDW = { 'Seg': 1, 'Ter': 1, 'Qua': 1, 'Qui': 1, 'Sex': 1, 'Sáb': 1, 'Dom': 1, 'Jan': 1, 'Fev': 1, 'Mar': 1, 'Abr': 1, 'Mai': 1, 'Jun': 1, 'Jul': 1, 'Ago': 1, 'Set': 1, 'Out': 1, 'Nov': 1, 'Dez': 1, 'de': 1, 'Segunda': 1, 'Sábado': 1, 'Janeiro': 1, 'Fevereiro': 1, 'Março': 1, 'Abril': 1, 'Maio': 1, 'Junho': 1, 'Julho': 1, 'Agosto': 1, 'Setembro': 1, 'Outubro': 1, 'Novembro': 1, 'Dezembro': 1, 'Semana': 1, 'Época': 1, 'Jornada': 1, 'dias': 1, 'dia': 1, 'Alas': 1, 'Extremos': 1, 'Losango': 1, 'Falso': 1, 'Largo': 1, 'Equilibrada': 1, 'anos': 1, 'ano': 1 };

  // frases com partes variáveis: [regex, en, es, fr, de]; $1.. = grupos (já traduzidos se forem texto conhecido)
  var RULES = [
    [/^É a vez de (.+)!$/, 'It\'s $1\'s turn!', '¡Es el turno de $1!', 'C\'est à $1 de jouer !', '$1 ist am Zug!'],
    [/^Tens (\d+) mensagens? nova\(s\)\.$/, 'You have $1 new message(s).', 'Tienes $1 mensaje(s) nuevo(s).', 'Tu as $1 nouveau(x) message(s).', 'Du hast $1 neue Nachricht(en).'],
    [/^Mercado aberto até à semana (\d+) \((.+)\)$/, 'Market open until week $1 ($2)', 'Mercado abierto hasta la semana $1 ($2)', 'Marché ouvert jusqu\'à la semaine $1 ($2)', 'Transfermarkt offen bis Woche $1 ($2)'],
    [/^Aberto até à semana (\d+) \((.+)\)$/, 'Open until week $1 ($2)', 'Abierto hasta la semana $1 ($2)', 'Ouvert jusqu\'à la semaine $1 ($2)', 'Offen bis Woche $1 ($2)'],
    [/^Lotação prevista (\d+%)$/, 'Expected attendance $1', 'Asistencia prevista $1', 'Affluence prévue $1', 'Erwartete Auslastung $1'],
    [/^Lotação esperada (\d+%)$/, 'Expected attendance $1', 'Asistencia esperada $1', 'Affluence attendue $1', 'Erwartete Auslastung $1'],
    [/^Nível (\d+)\/(\d+) · (.+)$/, 'Level $1/$2 · $3', 'Nivel $1/$2 · $3', 'Niveau $1/$2 · $3', 'Stufe $1/$2 · $3'],
    [/^Terminar nos (\d+) primeiros$/, 'Finish in the top $1', 'Terminar entre los $1 primeros', 'Finir dans les $1 premiers', 'Unter die ersten $1 kommen'],
    [/^objetivo: Terminar nos (\d+) primeiros$/, 'objective: finish in the top $1', 'objetivo: terminar entre los $1 primeros', 'objectif : finir dans les $1 premiers', 'Ziel: unter die ersten $1 kommen'],
    [/^Ambiente (\d+%)$/, 'Atmosphere $1', 'Ambiente $1', 'Ambiance $1', 'Stimmung $1'],
    [/^(\d+%) · Satisfeita$/, '$1 · Satisfied', '$1 · Satisfecha', '$1 · Satisfaite', '$1 · Zufrieden'],
    [/^Gasta (\d+%) da confiança\.$/, 'Spends $1 of confidence.', 'Gasta el $1 de la confianza.', 'Dépense $1 de la confiance.', 'Verbraucht $1 des Vertrauens.'],
    [/^Pedir verba para reforços \((.+)\)$/, 'Ask for transfer funds ($1)', 'Pedir fondos para fichajes ($1)', 'Demander un budget de recrutement ($1)', 'Geld für Verstärkungen anfordern ($1)'],
    [/^Abdicar de (\d+%)$/, 'Waive $1', 'Renunciar al $1', 'Renoncer à $1', 'Auf $1 verzichten'],
    [/^Ao substituir alguém pagas (\d+) semanas de salário ao atual\.$/, 'When you replace someone you pay $1 weeks of wages to the current one.', 'Al sustituir a alguien pagas $1 semanas de salario al actual.', 'En remplaçant quelqu\'un, tu paies $1 semaines de salaire à l\'actuel.', 'Beim Ersetzen zahlst du dem Aktuellen $1 Wochengehälter.'],
    [/^Relógio da Construção · (\d+) (dia|dias|semana|semanas|mês|meses)$/, 'Construction Clock · $1 $2', 'Reloj de Obras · $1 $2', 'Horloge du Chantier · $1 $2', 'Bauuhr · $1 $2'],
    [/^Relógio da Construção$/, 'Construction Clock', 'Reloj de Obras', 'Horloge du Chantier', 'Bauuhr'],
    [/^Pai · treinador do$/, 'Pai · manager of', 'Pai · entrenador del', 'Pai · entraîneur du', 'Pai · Trainer von'],
    [/^A mostrar os (\d+) primeiros\. Usa os filtros para afinar\.$/, 'Showing the first $1. Use the filters to narrow down.', 'Mostrando los $1 primeros. Usa los filtros para afinar.', 'Affichage des $1 premiers. Utilise les filtres pour affiner.', 'Die ersten $1 werden angezeigt. Mit den Filtern kannst du eingrenzen.'],
    [/^Época (\d+\/\d+) · semana (\d+) de (\d+) · (.+)$/, 'Season $1 · week $2 of $3 · $4', 'Temporada $1 · semana $2 de $3 · $4', 'Saison $1 · semaine $2 sur $3 · $4', 'Saison $1 · Woche $2 von $3 · $4']
  ];
  var T = { en: {}, es: {}, fr: {}, de: {} };
  LEX.forEach(function (ln) {
    var p = ln.split('|'); if (p.length < 5) return; var k = p[0];
    ['en', 'es', 'fr', 'de'].forEach(function (l) { if (!(k in T[l])) T[l][k] = p[IDX[l]]; });
  });
  // modelos com {p} {k} {t} (comentários do jogo ao vivo): viram regras de regex
  var TPLS = TPL_SRC.map(function (ln) {
    var p = ln.split('|'), names = [], rx = p[0].replace(/[.*+?^$()[\]\\|]/g, '\\$&').replace(/\{([pkt])\}/g, function (_, n) { names.push(n); return '(.+?)'; }).replace(/#/g, '(\\d+(?:[.,]\\d+)?)');
    var hashes = (p[0].match(/#/g) || []).length;
    return { rx: new RegExp('^' + rx + '$'), names: names, hashes: hashes, to: [null, p[1], p[2], p[3], p[4]] };
  });
  function trTpl(core, l) {
    for (var i = 0; i < TPLS.length; i++) {
      var t = TPLS[i], m = t.rx.exec(core); if (!m) continue;
      var vals = {}, nums = [], gi = 1, pos = [];
      // grupos em ordem de aparição: {p}/{k}/{t} e #; reconstrói pela ordem do modelo original
      var orig = TPL_SRC[i].split('|')[0], toks = orig.match(/\{[pkt]\}|#/g) || [];
      toks.forEach(function (tk) { var g = m[gi++]; if (tk === '#') nums.push(g); else vals[tk[1]] = g; });
      var ni = 0;
      return t.to[IDX[l]].replace(/\{([pkt])\}|#/g, function (x, n) { return n ? (n === 'k' && vals.k === 'o guarda-redes' ? tr('o guarda-redes', l) : vals[n]) : nums[ni++]; }).replace(/ de le /g, ' du ').replace(/ de el /g, ' del ');
    }
    return null;
  }
  T.en['dia'] = 'day'; T.es['dia'] = 'día'; T.fr['dia'] = 'jour'; T.de['dia'] = 'Tag';

  var lang = 'pt';
  try { var sv = localStorage.getItem(KEY); if (sv && (sv === 'pt' || T[sv])) lang = sv; } catch (e) {}
  var cache = { en: {}, es: {}, fr: {}, de: {} };
  var NUM = /\d+(?:[.,]\d+)*/g;

  function sym(norm, dict) { // tira símbolos/emojis/pontuação das pontas e procura o miolo
    if (dict[norm] != null) return dict[norm];
    var m = /^([^A-Za-zÀ-ÿ#]*)([\s\S]*?)([^A-Za-zÀ-ÿ#]*)$/.exec(norm), r;
    if (!m) return null;
    var p = m[1], c = m[2], x = m[3];
    if (p && (r = dict[c + x]) != null) return p + r; // só o início (ex.: "-# mil €")
    if (x && (r = dict[p + c]) != null) return r + x; // só o fim
    if ((p || x) && c && (r = dict[c]) != null) return p + r + x;
    return null;
  }
  function dateWords(norm, dict) {
    var hit = false, ok = true;
    var r = norm.split(/(\s+|,)/).map(function (w) {
      if (!w || /^\s+$/.test(w) || w === ',' || /^[#.\-]+$/.test(w)) return w;
      var wl = w.charAt(0).toUpperCase() + w.slice(1);
      if (WORDW[w] || WORDW[wl]) { var v = dict[w] != null ? dict[w] : dict[wl]; if (v != null) { hit = true; return w === wl ? v : v.toLowerCase(); } }
      ok = false; return w;
    });
    return ok && hit ? r.join('').replace(/\s{2,}/g, ' ').trim() : null;
  }
  function trCore(core, l) {
    var c = cache[l]; if (core in c) return c[core];
    var dict = T[l], nums = [], out = null;
    out = trTpl(core, l);
    for (var i = 0; i < RULES.length && out == null; i++) {
      var mm = RULES[i][0].exec(core);
      if (mm) out = RULES[i][IDX[l]].replace(/\$(\d)/g, function (_, k) { var g = mm[+k] || ''; return trCore(g, l) || g; });
    }
    if (out == null) {
      var norm = core.replace(NUM, function (m) { nums.push(m); return '#'; });
      out = sym(norm, dict);
      if (out == null && norm.indexOf(' · ') > 0) {
        var any = false, ps = norm.split(' · ').map(function (x) { var r = sym(x, dict); if (r == null) r = dateWords(x, dict); if (r != null) { any = true; return r; } return x; });
        if (any) out = ps.join(' · ');
      }
      if (out == null) out = dateWords(norm, dict);
      if (out == null && /[.!?)] \S/.test(core)) { // várias frases no mesmo texto (ex.: golo + assistência + marcador)
        var cuts = [], rg = /[.!?)]\s+(?=\S)/g, mm2; while ((mm2 = rg.exec(core))) cuts.push(mm2.index + 1);
        for (var ci = cuts.length - 1; ci >= 0 && out == null; ci--) {
          var left = core.slice(0, cuts[ci]).trim(), right = core.slice(cuts[ci]).trim(), lt = trCore(left, l);
          if (lt != null) { var rt = trCore(right, l); return (c[core] = lt + ' ' + (rt == null ? right : rt)); }
        }
        var any2 = false, pcs = core.split(/(?<=[.!?)])\s+/).map(function (x) { var r = trCore(x, l); if (r != null) { any2 = true; return r; } return x; });
        if (any2) return (c[core] = pcs.join(' '));
      }
      if (out != null) { var k = 0; out = out.replace(/#/g, function () { return k < nums.length ? nums[k++] : '#'; }); }
    }
    c[core] = out; return out;
  }
  function tr(s, l) {
    if (!s || l === 'pt') return s;
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s); if (!m[2]) return s;
    var core = m[2].replace(/\s+/g, ' ');
    var r = trCore(core, l); return r == null ? s : m[1] + r + m[3];
  }

  // ---- DOM
  var TN = new WeakMap(), AT = new WeakMap(), ATTRS = ['title', 'placeholder', 'aria-label'], busy = false;
  function skipEl(el) { return !el || /^(SCRIPT|STYLE|TEXTAREA|CODE)$/.test(el.nodeName) || (el.closest && el.closest('[data-i18n="off"]')); }
  function doText(n) {
    var v = n.nodeValue, rec = TN.get(n), src = (rec && v === rec.out) ? rec.src : v;
    if (rec && v !== rec.out) TN.delete(n);
    var out = lang === 'pt' ? src : tr(src, lang);
    if (out === src) { if (v !== src) n.nodeValue = src; TN.delete(n); return; }
    if (v !== out) n.nodeValue = out; TN.set(n, { src: src, out: out });
  }
  function doAttrs(el) {
    var rec = AT.get(el) || {};
    ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) { delete rec[a]; return; }
      var v = el.getAttribute(a), r = rec[a], src = (r && v === r.out) ? r.src : v;
      var out = lang === 'pt' ? src : tr(src, lang);
      if (out === src) { if (v !== src) el.setAttribute(a, src); delete rec[a]; return; }
      if (v !== out) el.setAttribute(a, out); rec[a] = { src: src, out: out };
    });
    AT.set(el, rec);
  }
  var HM = new WeakMap(), INL = /^(B|I|U|EM|STRONG|BR|SMALL)$/;
  function inlineMixed(el) { // só texto + <b>/<i>/<br>…, com pelo menos uma etiqueta
    var tag = false;
    for (var c = el.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 1) { if (!INL.test(c.nodeName) || c.children.length) return false; tag = true; }
      else if (c.nodeType !== 3) return false;
    }
    return tag;
  }
  function doHtml(el) { // traduz o innerHTML inteiro (frases com negrito)
    var rec = HM.get(el), v = el.innerHTML, src = (rec && v === rec.out) ? rec.src : v;
    var out = lang === 'pt' ? src : tr(src.replace(/\s+/g, ' ').trim(), lang);
    if (out === src.replace(/\s+/g, ' ').trim() || out === src) { if (v !== src) el.innerHTML = src; HM.delete(el); return false; }
    if (v !== out) el.innerHTML = out; HM.set(el, { src: src, out: out }); return true;
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (!skipEl(root.parentNode)) doText(root); return; }
    if (root.nodeType !== 1 || skipEl(root)) return;
    doAttrs(root);
    if (HM.has(root) || inlineMixed(root)) { if (doHtml(root)) return; if (HM.has(root)) return; }
    for (var c = root.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) doText(c); else if (c.nodeType === 1 && !skipEl(c)) walk(c);
    }
  }
  function all() { busy = true; try { walk(document.body); document.title = lang === 'pt' ? 'Mister – Gestor de Futebol' : tr('Mister – Gestor de Futebol', lang); } finally { busy = false; } }
  var mo = null;
  function observe() {
    if (mo || !window.MutationObserver) return;
    mo = new MutationObserver(function (list) {
      if (lang === 'pt' && !pendingRestore) return;
      mo.disconnect();
      try {
        list.forEach(function (m) {
          if (m.type === 'characterData') { if (!skipEl(m.target.parentNode)) doText(m.target); }
          else if (m.type === 'attributes') { if (!skipEl(m.target)) doAttrs(m.target); }
          else m.addedNodes.forEach(function (n) { walk(n); });
        });
      } finally { mo.observe(document.body, OPTS); }
    });
    mo.observe(document.body, OPTS);
  }
  var OPTS = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS }, pendingRestore = false;

  function set(l) {
    if (l !== 'pt' && !T[l]) return;
    var was = lang; lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) {}
    document.documentElement.lang = l === 'pt' ? 'pt-PT' : l;
    if (mo) mo.disconnect();
    all(); if (mo) mo.observe(document.body, OPTS); else observe();
    refreshSelects();
    if (was !== l) { try { document.dispatchEvent(new CustomEvent('mister-lang', { detail: l })); } catch (e) {} }
  }
  function refreshSelects() { [].forEach.call(document.querySelectorAll('select[data-lang-sel]'), function (s) { s.value = lang; }); }
  function pickerHtml() {
    return '<select data-lang-sel="1" data-i18n="off" aria-label="' + tr('Idioma', lang) + '" style="min-width:150px">' +
      LANGS.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === lang ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>';
  }
  function panelHtml() {
    return '<div class="panel" id="langpanel"><h3>Idioma</h3><p class="dim">Língua do jogo. Os textos do menu, botões e janelas mudam logo; o que ainda não estiver traduzido fica em português.</p><div class="row">' + pickerHtml() + '</div></div>';
  }
  function sectionHtml() { return '<div class="hm-sec"><div class="hm-sh">Idioma</div><div class="row">' + pickerHtml() + '</div></div>'; }

  document.addEventListener('change', function (e) {
    var t = e.target; if (t && t.getAttribute && t.getAttribute('data-lang-sel')) set(t.value);
  });
  window.MisterI18n = { langs: LANGS, get: function () { return lang; }, set: set, tr: function (s) { return tr(s, lang); }, panelHtml: panelHtml, sectionHtml: sectionHtml, pickerHtml: pickerHtml, _T: T };
  function boot() { document.documentElement.lang = lang === 'pt' ? 'pt-PT' : lang; if (lang !== 'pt') all(); observe(); }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
