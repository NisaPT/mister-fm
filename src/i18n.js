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
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (!skipEl(root.parentNode)) doText(root); return; }
    if (root.nodeType !== 1 || skipEl(root)) return;
    doAttrs(root);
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
