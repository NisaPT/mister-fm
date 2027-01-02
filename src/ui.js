var APP_V='v342'; // versão: muda aqui, em sw.js (V) e nas NOTAS
// ===================== INTERFACE =====================
(function () {
  'use strict';
  var COLORS = ['#f2c94c', '#56ccf2', '#eb5757', '#6fcf97', '#bb6bd9', '#f2994a', '#2f80ed', '#ff8fab'];
  var U = { screen: 'title', tab: 'home', sqSort: 'pos', sel: null, filt: {}, compSel: null, live: null };
  var $ = function (s) { return document.querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // v153: interruptores da v1 da Play Store. Loja (Ouro e packs aleatórios) e Modo Online ficam DESLIGADOS até estarem prontos (ver relatório de auditoria).
  // v183: LOJA = interruptor único da loja de Ouro Mister, das compras, dos anúncios/vídeos recompensados e de tudo o que cobra ou dá Ouro. A variante «v1 sem loja» (app Android) desliga-o
  // com «loja: false» em firebase-config.js (o app/scripts/prepare-www.js põe-no sozinho quando app/variante.json diz loja:false); para ver essa variante no browser abre o jogo com ?loja=0. Para a loja voltar: loja: true (ou apagar a linha).
  var LOJA = !!(window.MISTER_FIREBASE && window.MISTER_FIREBASE.loja === true); // v205: DESLIGADA por defeito em todo o lado (site, PWA e app); só o firebase-config.js a liga (loja: true; no servidor LOJA_ON=1). Sem atalhos por URL
  var FEATURES = { torneios: true, packs: false, shop: LOJA, mundo: true, signFee: LOJA, signFeeHidden: false, ads: LOJA && !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) }; // ads: só na app Android (Capacitor)
  var ONL_LV = 8, ROOMS_END = '26 de janeiro de 2027'; // v231: torneios online abrem no nível 8 (v242); as salas fecham 30 dias depois do aviso
  var S = function () { return G.S; };
  function H() { return S().humans[S().turn]; }
  function myClub() { return S().clubs[H().club]; }
  function club(id) { return S().clubs[id]; }
  var POSORD = { GK: 0, DL: 1, DC: 2, DR: 3, HM: 4, ML: 5, MC: 6, MR: 7, WL: 8, AM: 9, WR: 10, ST: 11 };
  function posTag(p) { return '<span class="pos p-' + p + '">' + G.POS_PT[p] + '</span>'; }
  function q(p) { return Math.round(p.ca / 2); }
  function starStr(v) { var f = Math.floor(v), h = v - f >= 0.5; return '<span class="stars">' + '★'.repeat(f) + (h ? '½' : '') + '</span>'; }
  // v60: avisos empilhados (no máximo 4 ao mesmo tempo, o mesmo texto não se repete); b = { t: 'Abrir', act: 'msgopen', … } junta um botão
  function toast(t, err, b) {
    var box = document.getElementById('toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    var key = (err ? 'e' : 'o') + t, d = null;
    Array.prototype.forEach.call(box.children, function (x) { if (x.getAttribute('data-k') === key) d = x; });
    if (!d) {
      d = document.createElement('div'); d.className = 'toast' + (err ? ' err' : ''); d.setAttribute('data-k', key);
      d.innerHTML = '<i class="tic" aria-hidden="true">' + (err ? '!' : '✓') + '</i><span class="tmsg"></span><b class="tbar" aria-hidden="true"></b>'; d.querySelector('.tmsg').textContent = String(t == null ? '' : t).replace(/<br\s*\/?>/gi, ' ').replace(/<\/?(b|i|em|strong|span|small)(\s[^<>]*)?>/gi, ''); // v241: sem etiquetas à vista // v167: texto simples (nomes de outros jogadores nunca viram HTML) // v74: aviso com o desenho nx-*
      if (b) { var bt = document.createElement('button'); bt.className = 'sm pri'; bt.textContent = b.t; Object.keys(b).forEach(function (k) { if (k !== 't') bt.dataset[k] = b[k]; }); bt.addEventListener('click', function () { setTimeout(function () { d.remove(); }, 0); }); d.appendChild(bt); }
      box.appendChild(d); while (box.children.length > 4) box.firstChild.remove(); if (window.MisterSom) { if (b) MisterSom.play('notif'); else if (err && !(U.live && U.live.run)) MisterSom.play('err'); }
    }
    var ms = b ? 7000 : Math.min(3800, 2200 + String(t).replace(/<[^>]*>/g, '').length * 20), bar = d.querySelector('.tbar'); clearTimeout(d._t); d._t = setTimeout(function () { d.classList.add('tout'); setTimeout(function () { d.remove(); }, 220); }, ms);
    if (bar) { d.style.setProperty('--td', ms + 'ms'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
  }
  function cname(id) { return id >= 0 ? esc(club(id).name) : '<span class="dim">Livre</span>'; }
  function money(v) { return G.money(v); }
  function acls(v) { return v >= 16 ? 'a4' : v >= 11 ? 'a3' : v >= 6 ? 'a2' : 'a1'; }
  var CPAL = { r: '#d0102a', b: '#1d4fa0', nb: '#0f2a5c', sk: '#7fc4ec', w: '#ffffff', k: '#15171c', g: '#0b8a3e', y: '#f4c20d', o: '#f08a00', mg: '#7d1f3d', pu: '#6a2f93', pk: '#f2a7c3', gr: '#8a929c', gd: '#d8b04a', br: '#5c3a1e', bg: '#a50044', bb: '#004d98' };
  var CRESTDEF = {}; (function () { 'Amarante:w k s|Chaves:b r s|Feirense:b w s|Penafiel:r k s|Lusitano Évora:g w s|Sanjoanense:w k s|Barakaldo:y k s|Unionistas:w k s|Algeciras:r w s|Antequera:g w s|Sant Andreu:r y s|UD Ourense:b w s|Lumezzane:r b s|Pergolettese:y b s|Renate:b k s|Union Brescia:b w s|Forlì:r w s|Grosseto:r w s|Casarano:r b s|Cavese:b w s|Scafatese:y b s|Amiens:w k s|Académico de Viseu:k w s|Alverca:r y s|Arouca:y b s|Benfica:r w p|Braga:r w p|Casa Pia:k w v|Estoril Praia:y b p|Estrela da Amadora:r g h|Famalicão:b w s|Gil Vicente:r b s|Marítimo:r g v|Moreirense:g w p|Nacional:k w s|Porto:b w s|Rio Ave:g w p|Santa Clara:r w p|Sporting CP:g w h|Vitória de Guimarães:w k p|Académica:k w p|AFS:g w p|Benfica B:r w p|Leixões:r w s|Portimonense:k w s|Porto B:b w s|Sporting CP B:g w h|Tondela:g y s|Torreense:r w p|Vizela:r w s|Farense:k w s|Leça:r w s|Mafra:r w s|Os Belenenses:nb w p|Covilhã:r w p|Varzim:k w s|Vitória SC B:w k p|Oliveirense:r w p|Sp. Braga B:r w p|Beira-Mar:y k s|Salgueiros:r w p|Vitória de Setúbal:g w s|Alverca B:r y s|Santa Clara B:r w p|Sporting de Viana do Alentejo:g w h|Chaves B:b w p|Arsenal:r w p|Aston Villa:mg sk p|Brentford:r w s|Bournemouth:r k s|Brighton:b w s|Chelsea:b w p|Coventry City:sk w p|Crystal Palace:b r s|Everton:b w p|Fulham:w k p|Hull City:o k s|Ipswich Town:b w p|Leeds United:w b p|Liverpool:r y p|Manchester City:sk w p|Manchester United:r w p|Newcastle United:k w s|Nottingham Forest:r w p|Sunderland:r w s|Tottenham Hotspur:w nb p|Birmingham City:b w p|Blackburn Rovers:b w v|Bolton Wanderers:w nb p|Bristol City:r w p|Burnley:mg sk p|Cardiff City:b w p|Charlton Athletic:r w p|Derby County:w k p|Lincoln City:r w s|Middlesbrough:r w p|Millwall:nb w p|Norwich City:y g p|Portsmouth:b w p|Preston North End:w nb p|Queens Park Rangers:b w h|Sheffield United:r w s|Southampton:r w s|Stoke City:r w s|Swansea City:w k p|Watford:y k p|West Bromwich Albion:nb w s|West Ham United:mg sk p|Wolverhampton:o k p|Wrexham:r w p|AFC Wimbledon:b y p|Barnsley:r w p|Blackpool:o w p|Bradford City:mg y s|Bromley:w k p|Burton Albion:y k p|Cambridge United:y k p|Doncaster Rovers:r w h|Huddersfield Town:b w s|Leicester City:b w p|Leyton Orient:r w p|Luton Town:o nb p|Mansfield Town:y b p|MK Dons:w r p|Notts County:k w s|Oxford United:y nb p|Peterborough United:b w p|Plymouth Argyle:g w p|Reading:b w h|Sheffield Wednesday:b w s|Stevenage:r w p|Stockport County:b w p|Wigan Athletic:b w p|Wycombe Wanderers:sk nb p|Alavés:b w s|Athletic Club:r w s|Atlético Madrid:r w s|Barcelona:bg bb s|Celta de Vigo:sk w p|Deportivo de La Coruña:b w s|Elche:w g p|Espanyol:b w s|Getafe:b w p|Levante:bg bb s|Málaga:sk w p|Osasuna:r nb p|Racing Santander:g w p|Rayo Vallecano:w r d|Real Betis:g w s|Real Madrid:w gd p|Real Sociedad:b w s|Sevilla:w r p|Valencia:w k p|Villarreal:y b p|Albacete:w r p|Almería:r w s|Andorra:b y p|Burgos:w k p|Cádiz:y b p|Castellón:k w s|Celta Fortuna:sk w p|Ceuta:w k p|Córdoba:g w s|Eibar:bg bb s|Eldense:b w p|Girona:r w s|Granada:r w s|Las Palmas:y b p|Leganés:b w s|Mallorca:r k p|Real Oviedo:b w p|Real Sociedad B:b w s|Sabadell:b w p|Sporting de Gijón:r w s|Tenerife:w b p|Real Valladolid:w pu p|Real Madrid Castilla:w gd p|Villarreal B:y b p|Bilbao Athletic:r w s|Cartagena:w k s|Huesca:b mg s|Real Zaragoza:w b p|Hércules:b w s|Real Murcia:r w p|Pontevedra:mg w p|Ponferradina:b w s|Mirandés:r k s|Lugo:r w s|Alcorcón:y b s|Gimnàstic:mg w p|Ibiza:sk w p|Racing de Ferrol:g w s|Deportivo Fabril:b w s|Atalanta:b k s|Bologna:r nb s|Cagliari:r nb s|Como:b w p|Fiorentina:pu w p|Frosinone:y b p|Genoa:r nb v|Inter:b k s|Juventus:k w s|Lazio:sk w p|Lecce:y r s|AC Milan:r k s|Monza:r w p|Napoli:sk w p|Parma:w y p|Roma:mg o p|Sassuolo:g k s|Torino:mg w p|Udinese:w k s|Venezia:k g v|Modena:y b s|Palermo:pk k p|Mantova:r w p|Ascoli:w k s|Pisa:b k s|Avellino:g w p|Cesena:w k p|Carrarese:y b s|Benevento:y r s|Cremonese:gr r s|Südtirol:w r p|Hellas Verona:y nb p|Padova:w r p|Sampdoria:b w p|Juve Stabia:y b p|Catanzaro:r y s|Arezzo:mg w p|Virtus Entella:w sk p|Vicenza:r w p|Empoli:b w p|Perugia:r w p|Bari:w r p|Cosenza:b r s|Crotone:r b s|Livorno:mg w p|Pescara:sk w s|Spezia:w k s|Reggiana:mg w p|Catania:r sk s|Salernitana:mg w p|Novara:sk w p|Cittadella:mg w p|Foggia:r k s|Juventus Next Gen:k w s|Inter U23:b k s|Atalanta U23:b k s|Augsburg:r g s|Union Berlin:r w p|Werder Bremen:g w p|Borussia Dortmund:y k p|Elversberg:w k p|Eintracht Frankfurt:r k s|Freiburg:r w p|Hamburger SV:w b p|Hoffenheim:b w p|Köln:w r p|RB Leipzig:w r p|Bayer Leverkusen:r k p|Mainz 05:r w p|Borussia Mönchengladbach:w g p|Bayern München:r w p|Paderborn:b k s|Schalke 04:b w s|VfB Stuttgart:w r p|Hertha BSC:b w s|Arminia Bielefeld:b w s|VfL Bochum:b w p|Eintracht Braunschweig:y b p|Energie Cottbus:r w p|Darmstadt 98:b w p|Dynamo Dresden:y k s|Greuther Fürth:w g p|Hannover 96:r k s|Heidenheim:r b s|Kaiserslautern:r w p|Karlsruher SC:b w p|Holstein Kiel:b w s|Magdeburg:b w s|Nürnberg:r k p|VfL Osnabrück:pu w p|St. Pauli:br w p|VfL Wolfsburg:g w p|Alemannia Aachen:y k s|MSV Duisburg:b w s|Fortuna Düsseldorf:r w p|Rot-Weiss Essen:r w p|Ingolstadt:r k s|Fortuna Köln:r w p|Viktoria Köln:r w p|Waldhof Mannheim:b k s|SV Meppen:b w s|Preußen Münster:g w s|Jahn Regensburg:r w p|Hansa Rostock:b w p|Saarbrücken:b k s|SC Verl:b w p|Wehen Wiesbaden:r w p|Würzburger Kickers:r w p|VfB Stuttgart II:w r p|Hoffenheim II:b w p|Auxerre:w b p|Le Havre:sk nb p|Le Mans:y r s|Lille:r w p|Lorient:o k p|Monaco:r w d|Nice:r k s|Paris Saint-Germain:nb r p|Strasbourg:b w p|Angers:k w s|Brest:r w p|Troyes:b w p|Paris FC:sk nb p|Marseille:w sk p|Toulouse:pu w p|Lens:r y s|Rennes:r k s|Lyon:w r p|Annecy:r w p|Boulogne:r w p|Clermont:r b s|Dijon:r w p|Dunkerque:b w p|Grenoble:b w p|Guingamp:r k s|Laval:o w s|Metz:mg w p|Montpellier:o nb p|Nancy:w r p|Nantes:y g p|Pau:y g p|Red Star:g w p|Reims:r w p|Rodez:r y s|Saint-Étienne:g w p|Sochaux:y b p|Elétrico:g w p|União de Leiria:b w p|Paços de Ferreira:y g p|Olhanense:r k s|Real Avilés:b w p|Cacereño:g w p|Cultural Leonesa:w r p|UD Logroñés:w r p|Mérida:k w s|Real Unión:w b p|Zamora:w k p|Atlético Madrileño:r w s|Europa:w b s|Real Jaén:w g p|AlbinoLeffe:sk nb s|Carpi:w r s|Lecco:sk nb s|Pro Vercelli:w k p|Trento:y b s|Treviso:w sk s|Campobasso:r b s|Gubbio:r b s|Latina:k b s|Ravenna:y r s|Sambenedettese:r b s|Torres:r b s|Vado:r b s|Vis Pesaro:r w p|Altamura:w r p|Audace Cerignola:gr r s|Barletta:w r p|Casertana:r b s|Monopoli:w g s|Picerno:r b s|Potenza:r b s|Savoia:w k s|Bastia:b w p|Quevilly Rouen:r k s|Rouen:r k s|Caen:b r s|Valenciennes:r w p|Cannes:r w p'.split('|').forEach(function (e) { var i = e.lastIndexOf(':'), n = e.slice(0, i), p = e.slice(i + 1).split(' '); CRESTDEF[n] = [CPAL[p[0]], CPAL[p[1]], p[2]]; }); })();
  var KWCOL = [[/^sporting|^sp\. /i, ['g', 'w', 'h']], [/benfica/i, ['r', 'w', 'p']], [/\bporto\b|^fc porto/i, ['b', 'w', 's']], [/acad[ée]mic/i, ['k', 'w', 'p']], [/belenenses/i, ['nb', 'w', 'p']], [/^vit[óo]ria/i, ['w', 'k', 'p']], [/^atl[ée]tico/i, ['r', 'w', 's']], [/^real (madrid|valladolid|mallorca)/i, ['w', 'nb', 'p']]];
  function baseName(n) { return n.replace(/ (B|II|U23|Next Gen)$/, ''); }
  // v154: os clubes têm nomes alternativos; as cores e emblemas continuam a ser escolhidos pelo nome antigo (tabela invertida de DATA.renames)
  var REVN = {}; (function () { var r = DATA.renames || {}; for (var k in r) REVN[r[k]] = k; })();
  function oldName(n) { return REVN[n] || n; }
  function crestDef(c) {
    var nm = c.on || oldName(c.name), d = CRESTDEF[nm] || CRESTDEF[baseName(nm)];
    if (d) return d;
    for (var i = 0; i < KWCOL.length; i++) if (KWCOL[i][0].test(nm)) { var k = KWCOL[i][1]; return [CPAL[k[0]], CPAL[k[1]], k[2]]; }
    return null;
  }
  var CLUBCOL = {
    'Benfica': ['#d0021b', '#ffffff'], 'Porto': ['#1d4fa0', '#ffffff'], 'Sporting CP': ['#0a8a3d', '#ffffff'], 'Braga': ['#c8102e', '#ffffff'], 'Vitória de Guimarães': ['#ffffff', '#111111'],
    'Beira-Mar': ['#f2c300', '#111111'], 'Vitória de Setúbal': ['#0a7a3a', '#ffffff'], 'Académica': ['#111111', '#ffffff'], 'Marítimo': ['#c8102e', '#0a7a3a'], 'Boavista': ['#111111', '#ffffff'],
    'Arsenal': ['#db0007', '#ffffff'], 'Liverpool': ['#c8102e', '#f6eb61'], 'Manchester City': ['#6cabdd', '#ffffff'], 'Manchester United': ['#da291c', '#fbe122'], 'Chelsea': ['#034694', '#ffffff'], 'Tottenham Hotspur': ['#ffffff', '#132257'], 'Newcastle United': ['#111111', '#ffffff'],
    'Real Madrid': ['#ffffff', '#febe10'], 'Barcelona': ['#a50044', '#004d98'], 'Atlético Madrid': ['#cb3524', '#ffffff'], 'Sevilla': ['#ffffff', '#d81920'], 'Valencia': ['#ffffff', '#ee3524'],
    'Juventus': ['#111111', '#ffffff'], 'Inter': ['#0068a8', '#111111'], 'AC Milan': ['#fb090b', '#111111'], 'Napoli': ['#12a0d7', '#ffffff'], 'Roma': ['#8e1f2f', '#f0bc42'], 'Lazio': ['#87d8f7', '#ffffff'],
    'Bayern München': ['#dc052d', '#ffffff'], 'Borussia Dortmund': ['#fde100', '#111111'], 'Bayer Leverkusen': ['#e32221', '#111111'], 'Schalke 04': ['#004d9d', '#ffffff'],
    'Paris Saint-Germain': ['#004170', '#da291c'], 'Marseille': ['#ffffff', '#2faee0'], 'Lyon': ['#ffffff', '#da0812'], 'Monaco': ['#e51b22', '#ffffff']
  };
  // v56: as equipas jovens (ex. "Benfica Juniores") usam o emblema e as cores da equipa principal
  function mainC(c) { if (!c) return c; var st = S(), m = c.ytb != null && st && st.clubs ? st.clubs[c.ytb] : null; if (m) return m; var n = String(c.name || ''), b = n.replace(/ (Juniores|Juvenis|Iniciados|Infantis)$/, ''); return b !== n ? Object.assign({}, c, { name: b }) : c; }
  function clubColors(c) {
    c = mainC(c);
    if (c.col) return c.col;
    var cd = crestDef(c); if (cd) return [cd[0], cd[1]];
    var nm = c.on || oldName(c.name); if (CLUBCOL[nm]) return CLUBCOL[nm];
    var pal = [['#c8102e', '#ffffff'], ['#1d4fa0', '#ffffff'], ['#0a7a3a', '#ffffff'], ['#111111', '#ffffff'], ['#f2c300', '#111111'], ['#5b2a86', '#ffffff'], ['#e86a10', '#111111'], ['#6cabdd', '#111111'], ['#8e1f2f', '#f0bc42'], ['#ffffff', '#c8102e']];
    var h = 0; for (var i = 0; i < nm.length; i++) h = (h * 31 + nm.charCodeAt(i)) >>> 0;
    return pal[h % pal.length];
  }

  // ---------- emblemas gerados (originais, não são os logótipos oficiais) ----------
  var CRN = 0, CRC = {};
  function hashN(str) { var h = 7; for (var i = 0; i < str.length; i++) h = (h * 33 + str.charCodeAt(i)) >>> 0; return h; }
  function lumOf(hex) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || ''); if (!m) return 0.5; return (0.299 * parseInt(m[1], 16) + 0.587 * parseInt(m[2], 16) + 0.114 * parseInt(m[3], 16)) / 255; }
  function crInit(name) {
    var skip = { de: 1, do: 1, da: 1, dos: 1, das: 1, e: 1, the: 1, fc: 1, sc: 1, cf: 1, cd: 1, ac: 1, as: 1, ud: 1, sd: 1, gd: 1, cs: 1, sl: 1, '1.º': 1, '1º': 1, afc: 1, '1.': 1, rc: 1, rcd: 1, ssc: 1, us: 1, fk: 1, vfl: 1, vfb: 1, sv: 1, tsg: 1, fsv: 1, fcb: 1, '(b)': 1 };
    var w = String(name).replace(/[()]/g, '').split(/[\s\-]+/).filter(function (x) { return x && !skip[x.toLowerCase()]; });
    if (!w.length) w = String(name).split(/\s+/);
    if (w.length === 1) return w[0].slice(0, w[0].length > 4 ? 3 : 2).toUpperCase();
    return w.slice(0, 3).map(function (x) { return x[0]; }).join('').toUpperCase();
  }
  function evVis(c) { var st = S(); if (!c || c.human == null || c.human < 0 || !st || !st.humans || !st.humans[c.human]) return null; var v = G.evVisual(st.humans[c.human]); return v.emb; } // v293: cosmético do mês no emblema do teu clube
  function evKit(c) { var st = S(); if (!c || c.human == null || c.human < 0 || !st || !st.humans || !st.humans[c.human]) return null; return G.evVisual(st.humans[c.human]).kit; } // v293: cor do mês no equipamento
  // v299: desenha o símbolo do clube e[s,l,g,f] (src/emblemas.js); o cosmético do mês (Moldura/Selo) continua por cima
  // v317: 100 cosméticos novos em cosmeticos/<id>.webp (s = contorno do símbolo, m = moldura do jogador). COSF[id] = fração da imagem que o «buraco» ocupa: a imagem é desenhada para o buraco coincidir com o símbolo/foto
  var COSF = {s01:0.511,s02:0.505,s03:0.47,s04:0.435,s05:0.485,s06:0.421,s07:0.469,s08:0.456,s09:0.475,s10:0.47,s11:0.47,s12:0.452,s13:0.466,s14:0.452,s15:0.465,s16:0.461,s17:0.463,s18:0.426,s19:0.456,s20:0.452,s21:0.456,s22:0.416,s23:0.37,s24:0.346,s25:0.336,s26:0.447,s27:0.409,s28:0.456,s29:0.338,s30:0.439,s31:0.381,s32:0.406,s33:0.412,s34:0.495,s35:0.397,s36:0.434,s37:0.347,s38:0.42,s39:0.357,s40:0.382,s41:0.343,s42:0.358,s43:0.476,s44:0.381,s45:0.39,s46:0.372,s47:0.46,s48:0.452,s49:0.32,s50:0.291,m01:0.66,m02:0.636,m03:0.654,m04:0.656,m05:0.656,m06:0.698,m07:0.605,m08:0.646,m09:0.642,m10:0.636,m11:0.606,m12:0.64,m13:0.645,m14:0.62,m15:0.56,m16:0.565,m17:0.642,m18:0.716,m19:0.641,m20:0.56,m21:0.505,m22:0.722,m23:0.592,m24:0.548,m25:0.569,m26:0.552,m27:0.66,m28:0.56,m29:0.554,m30:0.481,m31:0.437,m32:0.441,m33:0.439,m34:0.571,m35:0.458,m36:0.479,m37:0.61,m38:0.612,m39:0.585,m40:0.47,m41:0.654,m42:0.606,m43:0.613,m44:0.543,m45:0.56,m46:0.613,m47:0.602,m48:0.596,m49:0.515,m50:0.43};
  // cap: a imagem nunca passa de «cap» vezes o tamanho do símbolo/foto (asas e chamas grandes não tapam o ecrã); fica atrás do desenho
  function cosImg(id, cx, cy, side, cap) { var f = COSF[id]; if (!f) return ''; var w = Math.round(Math.min(side / f, side * cap) * 10) / 10; return '<image href="cosmeticos/' + id + '.webp" x="' + Math.round((cx - w / 2) * 10) / 10 + '" y="' + Math.round((cy - w / 2) * 10) / 10 + '" width="' + w + '" height="' + w + '"/>'; }
  function evSy(c) { var st = S(); if (!c || c.human == null || c.human < 0 || !st || !st.humans || !st.humans[c.human]) return null; return G.evVisual(st.humans[c.human]).sy; }
  function frOf(p) { var c = p && p.club >= 0 ? S().clubs[p.club] : null, st = S(); if (!c || c.human == null || c.human < 0 || !st.humans || !st.humans[c.human]) return null; return G.evVisual(st.humans[c.human]).fr[p.id] || null; }
  function embMarkup(e, px, vz, sy) {
    var s = '<svg class="crest" width="' + px + '" height="' + Math.round(px * 1.15) + '" viewBox="0 0 100 115" aria-hidden="true"' + (sy ? ' style="overflow:visible"' : '') + '>' + (sy ? cosImg(sy, 50, 57.5, 100, px < 28 ? 1.3 : 1.7) : '') + EMB.svg(e.s, { l: e.l, g: e.g, f: e.f }, vz);
    if (vz && vz.t === 'Selo') s += '<g transform="scale(2.5)"><circle cx="33" cy="39" r="6.5" fill="' + vz.cor + '" stroke="#fff" stroke-width="1.6"/><path d="M33 35.2l1.1 2.4 2.6.3-1.9 1.8.5 2.6-2.3-1.3-2.3 1.3.5-2.6-1.9-1.8 2.6-.3z" fill="#fff"/></g>';
    return s + '</svg>';
  }
  function crest(c, px, syOv) {
    px = px || 22; c = mainC(c);
    var vz = evVis(c), sy = syOv || (px >= 24 ? evSy(c) : null), key = (sy ? sy + '|' : '') + c.name + '|' + (c.col ? c.col.join() : '') + '|' + px + (vz ? '|' + vz.ym : '') + (c.emb ? '|e' + c.emb.s + c.emb.l + c.emb.g + c.emb.f : '');
    if (CRC[key]) return CRC[key];
    if (c.emb && !G.embCheck(c.emb)) c.emb = null; // v299: nunca desenha símbolo inválido (o save pode ter sido editado)
    if (c.emb && window.EMB) return (CRC[key] = embMarkup(c.emb, px, vz, sy)); // v299: símbolo escolhido pelo treinador (80 desenhos, 3 cores)
    var k = clubColors(c), h = hashN(c.on || c.name), id = 'cr' + (++CRN), cd = c.col ? null : crestDef(c);
    var shapes = ['M4 3h32v21c0 11-9 17-16 20C13 41 4 35 4 24z', 'M4 3h32v18c0 13-10 19-16 22C14 40 4 34 4 21z', 'M4 5q16-5 32 0v19c0 10-9 16-16 19C13 40 4 34 4 24z'];
    var sh = shapes[h % 3], pat = (h >> 3) % 6, a = k[0], b = k[1], body = '';
    if (cd) pat = { p: 0, v: 1, s: 2, h: 3, d: 4, c: 5 }[cd[2]];
    if (pat === 0) body = '<rect x="0" y="0" width="40" height="46" fill="' + a + '"/><rect x="0" y="0" width="40" height="9" fill="' + b + '"/>';
    else if (pat === 1) body = '<rect width="40" height="46" fill="' + a + '"/><rect x="20" width="20" height="46" fill="' + b + '"/>';
    else if (pat === 2) body = '<rect width="40" height="46" fill="' + a + '"/><rect x="8" width="8" height="46" fill="' + b + '"/><rect x="24" width="8" height="46" fill="' + b + '"/>';
    else if (pat === 3) body = '<rect width="40" height="46" fill="' + a + '"/><rect y="7" width="40" height="8" fill="' + b + '"/><rect y="23" width="40" height="8" fill="' + b + '"/><rect y="39" width="40" height="8" fill="' + b + '"/>';
    else if (pat === 4) body = '<rect width="40" height="46" fill="' + a + '"/><path d="M-4 10L10 -4 46 32 32 46z" fill="' + b + '"/>';
    else body = '<rect width="40" height="46" fill="' + a + '"/><path d="M0 14L20 30 40 14V24L20 40 0 24z" fill="' + b + '"/>';
    var txt = crInit(c.name), fs = txt.length > 2 ? 11 : 13;
    // cor do texto: contra o fundo médio (central) do escudo
    var avg = pat === 0 ? lumOf(a) : (lumOf(a) + lumOf(b)) / 2, tc = avg > 0.6 ? '#10131a' : '#ffffff', sc = tc === '#ffffff' ? '#10131a' : '#ffffff';
    var svg = '<svg class="crest" width="' + px + '" height="' + Math.round(px * 1.15) + '" viewBox="0 0 40 46" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="' + sh + '"/></clipPath></defs>' +
      '<g clip-path="url(#' + id + ')">' + body + '</g><path d="' + sh + '" fill="none" stroke="' + (vz && vz.t === 'Moldura' ? vz.cor : '#d9b865') + '" stroke-width="' + (vz && vz.t === 'Moldura' ? 3.6 : 2) + '"/><path d="' + sh + '" fill="none" stroke="#0008" stroke-width=".6"/>' +
      '<text x="20" y="' + (pat === 0 ? 29 : 27) + '" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="' + fs + '" fill="' + tc + '" stroke="' + sc + '" stroke-width="2.2" paint-order="stroke" stroke-linejoin="round">' + esc(txt) + '</text></svg>';
    if (vz && vz.t === 'Selo') svg = svg.replace('</svg>', '<circle cx="33" cy="39" r="6.5" fill="' + vz.cor + '" stroke="#fff" stroke-width="1.6"/><path d="M33 35.2l1.1 2.4 2.6.3-1.9 1.8.5 2.6-2.3-1.3-2.3 1.3.5-2.6-1.9-1.8 2.6-.3z" fill="#fff"/></svg>');
    if (sy) svg = svg.replace('<svg class="crest"', '<svg style="overflow:visible" class="crest"').replace(/(<svg[^>]*>)/, '$1' + cosImg(sy, 20, 23, 40, px < 28 ? 1.3 : 1.7));
    return (CRC[key] = svg);
  }
  // ---------- avatares (retratos semi-realistas gerados por código) ----------
  var AVC = {};
  var DARK = ' NGA GHA SEN CIV MLI CMR COD GUI GNB CPV ANG MOZ GAM SLE LBR BFA TOG BEN GAB CGO ZAM ZIM KEN TAN UGA ETH SSD ',
    MED = ' BRA COL URU ARG ESP POR ITA GRE TUR MAR ALG TUN EGY MEX CHI PER ECU VEN PAR BOL CRC PAN HON JAM HAI DOM CUB USA ISR GEO ARM ALB MKD BIH SRB MNE KOS ROU BUL CRO CYP MLT FRA LBY ',
    ASIA = ' JPN KOR CHN THA PHI IDN VIE ';
  var AVR = [['#7d8798', '#1b2029', '#e4e8ef'], ['#2f78d6', '#08193a', '#bfe0ff'], ['#8a46dc', '#1c0a36', '#e7d0ff'], ['#d99a22', '#331f03', '#fff1bf'], ['#d8322a', '#330505', '#ffd0c2']];
  function avatar(p, px, kit, rr) {
    px = px || 40; rr = rr == null ? -1 : rr;
    var key = p.id + '|' + px + '|' + (kit ? kit.join() : '') + '|' + rr;
    if (AVC[key]) return AVC[key];
    var h = ((p.id + 17) * 2654435761) >>> 0, r = function (n) { h = (h * 1664525 + 1013904223) >>> 0; return (h >>> 9) % n; };
    var nt = ' ' + p.nat + ' ', dkc = DARK.indexOf(nt) >= 0, tone, undertone = r(3);
    var SK = {
      dark: ['#3b2318', '#4a2e22', '#5c3a2a', '#6f4733', '#855a40', '#98694a'],
      med: ['#9a6a49', '#a97650', '#b98259', '#c99468', '#d8a678', '#c08a62'],
      lt: ['#cf9c7c', '#d9a98a', '#e3b896', '#ebc6a8', '#f1d3ba', '#f6dcc8', '#e8b9a0'],
      asia: ['#d3a97e', '#dcb58a', '#e6c298', '#efd0ac']
    };
    if (dkc) tone = SK.dark[r(6)];
    else if (ASIA.indexOf(nt) >= 0) tone = SK.asia[r(4)];
    else if (MED.indexOf(nt) >= 0) tone = r(100) < 62 ? SK.med[r(6)] : SK.lt[r(7)];
    else tone = SK.lt[r(7)];
    if (undertone === 1 && !dkc) tone = shade(tone, -0.02);
    var dk = shade(tone, -0.22), dk2 = shade(tone, -0.38), lt = shade(tone, 0.12), age = p.age;
    var hairCols = dkc ? ['#0b0807', '#120d0b', '#1a1310', '#241a14'] : ['#100c0a', '#1c1410', '#2a1b12', '#3d2918', '#4f3320', '#6a4526', '#8a6034', '#a7794a', '#c9a45f', '#d9bb7a', '#8a3b22', '#a8502a', '#d7d0c4'];
    var hc = hairCols[r(hairCols.length)];
    if (age > 33 && r(100) < 40) hc = r(2) ? '#9a9690' : '#bdb8b0';
    var hl = shade(hc, 0.2), hd = shade(hc, -0.3);
    // proporções
    var fw = 0.9 + r(21) / 100, jaw = r(4), fh = r(3);        // largura, tipo de maxilar, altura da testa
    var eyeD = r(5) - 2, eyeS = 0.85 + r(5) / 20, eyeT = r(3), brow = 1.4 + r(5) * .45, browA = r(5) - 1, browY = r(3) - 1;
    var noseT = r(5), mouthT = r(5), lipW = r(3), earS = 0.8 + r(5) / 12;
    var eyeC = ['#1f150e', '#2b1d12', '#3b2a1a', '#5a3b1f', '#4a5a3a', '#5a7a4a', '#4b6a8a', '#6a8aa8', '#2a2a2a'][dkc ? r(3) : r(9)];
    var k = kit || ['#444', '#fff'], k1 = k[0], k2 = k[1];
    var id = 'av' + p.id + '_' + px;
    // estilos de cabelo (14)
    var hs = dkc ? [0, 1, 2, 3, 6, 7, 8, 9, 12, 13, 13][r(11)] : r(14);
    var hP = 'fill="url(#' + id + 'h)"', hair = '', back = '';
    var tp = [
      /*0 rapado*/ '<path d="M30 40q-1-20 20-21q21 1 20 21q-4-9-10-11q-10-3-20 0q-7 2-10 11z" ' + hP + '/>',
      /*1 curto*/ '<path d="M29 42q-3-24 21-24q24 0 21 24q-2-8-6-12q-14-6-30 0q-4 4-6 12z" ' + hP + '/>',
      /*2 risca lado*/ '<path d="M28 44q-5-28 22-28q27 0 22 28q-3-10-8-14q-5 3-14 2q-9 1-14-2q-5 4-8 14z" ' + hP + '/><path d="M40 21q8 6 22 8" stroke="' + hd + '" stroke-width="1" fill="none" opacity=".6"/>',
      /*3 volume*/ '<path d="M27 46q-6-32 23-31q29-1 23 31q-2-12-7-17q-16-5-32 0q-5 5-7 17z" ' + hP + '/><path d="M36 22q14-6 28 0" stroke="' + hl + '" stroke-width="1.6" fill="none" opacity=".5"/>',
      /*4 penteado atrás*/ '<path d="M29 44q-4-26 21-26q25 0 21 26q-1-9-5-13q10-9-3-13q-14-5-27 1q-8 6-7 25z" ' + hP + '/><path d="M31 30q19-12 38 0" stroke="' + hl + '" stroke-width="1.5" fill="none" opacity=".45"/>',
      /*5 comprido */ '<path d="M27 48q-6-34 23-33q29-1 23 33q0-14-5-19q-18-9-36 0q-5 5-5 19z" ' + hP + '/><path d="M26 48q-3 12 0 22q3-6 5-10zM74 48q3 12 0 22q-3-6-5-10z" ' + hP + '/>',
      /*6 caracóis*/ '<g ' + hP + '><circle cx="33" cy="31" r="7"/><circle cx="42" cy="24" r="8"/><circle cx="52" cy="22" r="8"/><circle cx="62" cy="25" r="8"/><circle cx="68" cy="34" r="6"/><circle cx="31" cy="40" r="5"/><circle cx="70" cy="42" r="5"/></g>',
      /*7 afro */ '<g ' + hP + '><circle cx="50" cy="28" r="22"/><circle cx="31" cy="36" r="9"/><circle cx="69" cy="36" r="9"/><circle cx="38" cy="18" r="9"/><circle cx="62" cy="18" r="9"/></g><path d="M32 42q18-14 36 0q-4-9-18-10q-14 1-18 10z" fill="' + tone + '"/>',
      /*8 crista*/ '<path d="M31 42q0-12 6-15q-4 8 0 13zM69 42q0-12-6-15q4 8 0 13z" ' + hP + '/><path d="M45 14q5-5 10 0l2 14h-14z" ' + hP + '/>',
      /*9 rapado degradê*/ '<path d="M31 42q0-16 19-17q19 1 19 17q-2-6-6-9q-13-5-26 0q-4 3-6 9z" ' + hP + '/><path d="M31 46q1-6 3-8M69 46q-1-6-3-8" stroke="' + hc + '" stroke-width="2" opacity=".5" fill="none"/>',
      /*10 carrapito*/ '<path d="M29 42q-3-24 21-24q24 0 21 24q-2-8-6-12q-14-6-30 0q-4 4-6 12z" ' + hP + '/><circle cx="50" cy="12" r="6" ' + hP + '/>',
      /*11 entradas*/ '<path d="M30 42q-1-16 8-21q12-5 24 0q9 5 8 21q-3-8-7-10q-4 5-7 4q-9-3-18 0q-4-1-7-4q-3 2-1 10z" ' + hP + '/>',
      /*12 tranças*/ '<path d="M29 42q-3-24 21-24q24 0 21 24q-2-8-6-12q-14-6-30 0q-4 4-6 12z" ' + hP + '/><path d="M31 32l-2 24M37 28l-2 28M43 26l-1 26M57 26l1 26M63 28l2 28M69 32l2 24" stroke="' + hd + '" stroke-width="1.6" opacity=".7"/>',
      /*13 rente*/ '<path d="M31 41q0-15 19-16q19 1 19 16q-4-5-9-6q-10-3-20 0q-5 1-9 6z" ' + hP + '/>'
    ];
    hair = tp[hs];
    var bald = (age > 28 && r(100) < (age > 34 ? 34 : 9));
    if (bald) hair = '<path d="M31 44q-1-8 5-13q-3 8-1 13zM69 44q1-8-5-13q3 8 1 13z" fill="' + hc + '" opacity=".8"/>';
    // barba
    var bt = r(100) < (age > 21 ? 58 : 14) ? 1 + r(5) : (r(100) < 42 ? 6 : 0);
    var bc = hc, bs = '';
    if (bt === 1) bs = '<path d="M31 56q1 22 19 25q18-3 19-25q-3 9-8 11q-11 5-22 0q-5-2-8-11z" fill="' + bc + '" opacity=".85"/>';                      // cheia
    else if (bt === 2) bs = '<path d="M33 58q1 18 17 22q16-4 17-22q-3 8-8 10q-9 4-18 0q-5-2-8-10z" fill="' + bc + '" opacity=".6"/>';                          // curta
    else if (bt === 3) bs = '<path d="M44 70q6 3 12 0q0 8-6 9q-6-1-6-9z" fill="' + bc + '" opacity=".85"/><path d="M43 66q7 3 14 0" stroke="' + bc + '" stroke-width="2" fill="none"/>'; // pera + bigode
    else if (bt === 4) bs = '<path d="M42 65q8 4 16 0q-2-3-8-2q-6-1-8 2z" fill="' + bc + '" opacity=".9"/>';                                                     // bigode
    else if (bt === 5) bs = '<path d="M31 56q2 22 19 25q17-3 19-25q-2 4-4 5q0 10-15 13q-15-3-15-13q-2-1-4-5z" fill="' + bc + '" opacity=".75"/><path d="M42 66q8 4 16 0" stroke="' + shade(bc, -.3) + '" stroke-width="1.2" fill="none"/>'; // longa
    else if (bt === 6) bs = '<path d="M32 58q1 20 18 23q17-3 18-23q-3 8-8 10q-10 5-20 0q-5-2-8-10z" fill="' + bc + '" opacity=".24"/>';                          // barba rala
    var rug = age > 30 ? Math.min(.5, (age - 30) / 18) : 0;
    var mouths = [
      '<path d="M43.5 69.5q6.5 3.2 13 0q-6.5 5-13 0z" fill="#8a3b3a" opacity=".85"/><path d="M43.5 69.5q6.5 1.6 13 0" stroke="#5b2a28" stroke-width=".9" fill="none"/>',
      '<path d="M44 70q6 2.4 12 0" stroke="#5b2a28" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M45 71.6q5 1.6 10 0" stroke="' + shade('#a85a52', 0) + '" stroke-width="1.6" fill="none" opacity=".55"/>',
      '<path d="M44 70q6 3.4 12 0" stroke="#5b2a28" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
      '<path d="M43 69.6q3.5 1.4 7 .6q3.5.8 7-.6q-3 5.2-7 5.2q-4 0-7-5.2z" fill="#7a2f2f" opacity=".9"/><path d="M45 70.6h10v1.5h-10z" fill="#f5f2ee"/>',
      '<path d="M44.5 70.4q5.5 1.2 11 0" stroke="#5b2a28" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M44.6 70.4q-1 -1 -1.5 -2.2M55.4 70.4q1 -1 1.5 -2.2" stroke="' + dk + '" stroke-width=".8" fill="none"/>'
    ];
    var noses = [
      '<path d="M50 49v9q-3 2.5-1 3.6q1 .6 4 0" stroke="' + dk + '" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".7"/><ellipse cx="46.8" cy="62" rx="1.1" ry=".7" fill="' + dk2 + '" opacity=".6"/><ellipse cx="53.2" cy="62" rx="1.1" ry=".7" fill="' + dk2 + '" opacity=".6"/>',
      '<path d="M50 48v10q-4 3-2.5 4.4q2.5 1 5 0q1.5-1.4-2.5-4.4" stroke="' + dk + '" stroke-width="1.2" fill="none" opacity=".65"/><ellipse cx="46" cy="62.4" rx="1.4" ry=".9" fill="' + dk2 + '" opacity=".65"/><ellipse cx="54" cy="62.4" rx="1.4" ry=".9" fill="' + dk2 + '" opacity=".65"/>',
      '<path d="M49 49v8q-1.5 4 1 5q2.5-1 1-5" stroke="' + dk + '" stroke-width="1" fill="none" opacity=".6"/><ellipse cx="47.6" cy="61.6" rx=".9" ry=".6" fill="' + dk2 + '" opacity=".6"/><ellipse cx="52.4" cy="61.6" rx=".9" ry=".6" fill="' + dk2 + '" opacity=".6"/>',
      '<path d="M50 48v11q-5 2.4-3.6 3.5q3 1.4 7.2 0q1.4-1.2-3.6-3.5" stroke="' + dk + '" stroke-width="1.3" fill="none" opacity=".7"/><path d="M44 61.6q-2 1.4 0 2.2M56 61.6q2 1.4 0 2.2" stroke="' + dk + '" stroke-width="1" fill="none" opacity=".5"/>',
      '<path d="M50 49v9q-2.5 2-.5 3.8q1.5.4 3.2-.6" stroke="' + dk + '" stroke-width="1.2" fill="none" opacity=".7"/><ellipse cx="47.4" cy="62" rx="1.2" ry=".8" fill="' + dk2 + '" opacity=".6"/><ellipse cx="52.6" cy="62" rx="1.2" ry=".8" fill="' + dk2 + '" opacity=".6"/>'
    ];
    var faces = [
      'M31 42q0-24 19-24q19 0 19 24v10q0 18-19 24q-19-6-19-24z',
      'M31 42q0-24 19-24q19 0 19 24v12q0 12-8 17q-5 4-11 5q-6-1-11-5q-8-5-8-17z',
      'M30 42q0-24 20-24q20 0 20 24v8q0 20-20 27q-20-7-20-27z',
      'M32 42q0-24 18-24q18 0 18 24v9q0 17-18 25q-18-8-18-25z'
    ];
    var faceP = faces[jaw];
    var ey = 49 + (eyeT === 2 ? .6 : 0), lx = 42 - eyeD * .5, rx = 58 + eyeD * .5, ew = 3.9 * eyeS;
    var eyes = '<ellipse cx="' + lx + '" cy="' + ey + '" rx="' + ew + '" ry="' + (eyeT === 1 ? 2.5 : eyeT === 2 ? 1.9 : 2.3) * eyeS + '" fill="#f3efe9"/><ellipse cx="' + rx + '" cy="' + ey + '" rx="' + ew + '" ry="' + (eyeT === 1 ? 2.5 : eyeT === 2 ? 1.9 : 2.3) * eyeS + '" fill="#f3efe9"/>' +
      '<circle cx="' + lx + '" cy="' + ey + '" r="' + 1.9 * eyeS + '" fill="' + eyeC + '"/><circle cx="' + rx + '" cy="' + ey + '" r="' + 1.9 * eyeS + '" fill="' + eyeC + '"/><circle cx="' + lx + '" cy="' + ey + '" r=".8" fill="#050505"/><circle cx="' + rx + '" cy="' + ey + '" r=".8" fill="#050505"/>' +
      '<circle cx="' + (lx + .6) + '" cy="' + (ey - .7) + '" r=".5" fill="#fff"/><circle cx="' + (rx + .6) + '" cy="' + (ey - .7) + '" r=".5" fill="#fff"/>' +
      '<path d="M' + (lx - 4.2) + ' ' + (ey - 1.4) + 'q' + 4.2 + ' -' + (2.8 + (eyeT === 1 ? .6 : 0)) + ' ' + 8.4 + ' 0M' + (rx - 4.2) + ' ' + (ey - 1.4) + 'q4.2 -' + (2.8 + (eyeT === 1 ? .6 : 0)) + ' 8.4 0" stroke="' + dk2 + '" stroke-width=".9" fill="none"/>' +
      '<path d="M' + (lx - 3.8) + ' ' + (ey + 1.8) + 'q3.8 1.6 7.6 0M' + (rx - 3.8) + ' ' + (ey + 1.8) + 'q3.8 1.6 7.6 0" stroke="' + dk + '" stroke-width=".6" fill="none" opacity="' + (.4 + rug) + '"/>';
    var bcol = shade(hc, -.1), by = 43.5 + browY;
    var brows = '<path d="M' + (lx - 5.5) + ' ' + (by + browA * .3) + 'q5-' + (browA + 2) + ' 10.5 ' + (-browA * .6 - .6) + '" stroke="' + bcol + '" stroke-width="' + brow + '" fill="none" stroke-linecap="round"/><path d="M' + (rx - 5) + ' ' + (by - browA * .6 - .6) + 'q5.5 ' + (-(2 + browA) + 0) + ' 10.5 ' + (browA * .3 + .6) + '" stroke="' + bcol + '" stroke-width="' + brow + '" fill="none" stroke-linecap="round"/>';
    var extras = '';
    if (rug > 0) extras += '<path d="M36 40q5-2 10 0M54 40q5-2 10 0" stroke="' + dk + '" stroke-width=".6" fill="none" opacity="' + rug + '"/><path d="M42 59q-2 4 0 8M58 59q2 4 0 8" stroke="' + dk + '" stroke-width=".6" fill="none" opacity="' + rug * .9 + '"/>';
    if (r(100) < 16 && !dkc) extras += '<g fill="' + dk + '" opacity=".35"><circle cx="38" cy="55" r=".5"/><circle cx="41" cy="57" r=".5"/><circle cx="44" cy="55" r=".4"/><circle cx="56" cy="55" r=".5"/><circle cx="59" cy="57" r=".5"/><circle cx="62" cy="55" r=".4"/><circle cx="46" cy="56" r=".4"/><circle cx="54" cy="56.5" r=".4"/></g>';
    if (r(100) < 5) extras += '<path d="M60 40l3 7" stroke="#b86d5a" stroke-width=".8" opacity=".7"/>';
    var glasses = r(100) < 4 ? '<g stroke="#10151a" stroke-width="1" fill="none" opacity=".85"><rect x="35" y="45" width="13" height="8" rx="3"/><rect x="52" y="45" width="13" height="8" rx="3"/><path d="M48 49h4"/></g>' : '';
    var earCol = shade(tone, -.04);
    var ears = '<ellipse cx="' + (50 - 20.5 * fw) + '" cy="52" rx="' + 4 * earS + '" ry="' + 6 * earS + '" fill="' + earCol + '"/><ellipse cx="' + (50 + 20.5 * fw) + '" cy="52" rx="' + 4 * earS + '" ry="' + 6 * earS + '" fill="' + earCol + '"/><ellipse cx="' + (50 - 20.5 * fw) + '" cy="52" rx="' + 2 * earS + '" ry="' + 3.6 * earS + '" fill="' + dk + '" opacity=".35"/><ellipse cx="' + (50 + 20.5 * fw) + '" cy="52" rx="' + 2 * earS + '" ry="' + 3.6 * earS + '" fill="' + dk + '" opacity=".35"/>';
    var collar = r(3), shirt = collar === 0 ? '<path d="M40 72l10 9l10-9" fill="' + k2 + '" opacity=".95"/>' : collar === 1 ? '<path d="M42 72q8 8 16 0v3q-8 8-16 0z" fill="' + k2 + '" opacity=".95"/>' : '<path d="M42 71h16l-2 4h-12z" fill="' + k2 + '" opacity=".9"/>';
    var neckW = 8 + (jaw === 1 ? 1.5 : 0);
    var tf = 'transform="translate(50 0) scale(' + fw.toFixed(2) + ' 1) translate(-50 0)"';
    var svg = '<svg class="avt" viewBox="0 0 100 100" width="' + px + '" height="' + px + '" aria-hidden="true"><defs>' +
      '<radialGradient id="' + id + 'f" cx="45%" cy="38%" r="70%"><stop offset="0" stop-color="' + lt + '"/><stop offset=".6" stop-color="' + tone + '"/><stop offset="1" stop-color="' + dk + '"/></radialGradient>' +
      '<linearGradient id="' + id + 'h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + hl + '"/><stop offset="1" stop-color="' + hc + '"/></linearGradient>' +
      (rr >= 0 ? '<linearGradient id="' + id + 'b" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="' + AVR[rr][0] + '"/><stop offset=".62" stop-color="' + shade(AVR[rr][0], -0.45) + '"/><stop offset="1" stop-color="' + AVR[rr][1] + '"/></linearGradient><radialGradient id="' + id + 'g" cx="50%" cy="36%" r="52%"><stop offset="0" stop-color="' + AVR[rr][2] + '" stop-opacity=".55"/><stop offset="1" stop-color="' + AVR[rr][2] + '" stop-opacity="0"/></radialGradient>' : '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + ['#2b3a4a', '#3a3a44', '#33423a', '#40362e'][r(4)] + '"/><stop offset="1" stop-color="#121a24"/></linearGradient>') +
      '<linearGradient id="' + id + 'k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + shade(k1, .15) + '"/><stop offset="1" stop-color="' + shade(k1, -.25) + '"/></linearGradient>' +
      '<clipPath id="' + id + 'c"><rect width="100" height="100" rx="14"/></clipPath></defs>' +
      '<g clip-path="url(#' + id + 'c)"><rect width="100" height="100" fill="url(#' + id + 'b)"/>' + (rr >= 0 ? '<rect width="100" height="100" fill="url(#' + id + 'g)"/><path d="M-10 30L40 -10L58 -10L-10 52Z" fill="#fff" opacity=".07"/>' : '') +
      '<path d="M8 100q2-20 22-24l12-4h16l12 4q20 4 22 24z" fill="url(#' + id + 'k)"/>' + shirt +
      '<path d="M' + (50 - neckW) + ' 62h' + neckW * 2 + 'v12q-' + neckW + ' 7-' + neckW * 2 + ' 0z" fill="' + dk + '"/>' +
      ears +
      '<g ' + tf + '><path d="' + faceP + '" fill="url(#' + id + 'f)"/><path d="M31 44q-1 14 6 24q4 5 13 8q-14-3-18-14q-3-8-1-18z" fill="' + dk + '" opacity=".25"/>' +
      hair + brows + '<g>' + eyes + '</g>' + noses[noseT] + bs + mouths[mouthT] + extras + glasses + '</g></g></svg>';
    return (AVC[key] = svg);
  }
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { return Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f)))); });
    return '#' + c.map(function (v) { return (v < 16 ? '0' : '') + v.toString(16); }).join('');
  }
  function avFor(p, px, frOv) {
    var c = p.club >= 0 ? S().clubs[p.club] : null, a = avatar(p, px, c ? clubColors(c) : null, rarI(p)), fr = frOv || (px >= 40 ? frOf(p) : null); // v317: moldura do cofre à volta da foto
    return fr ? a.replace('<svg class="avt"', '<svg style="overflow:visible" class="avt"').replace('</defs>', '</defs>' + cosImg(fr, 50, 50, 100, 1.5)) : a;
  }
  function cnC(c, px) { return crest(c, px || 16) + '<span class="cnm">' + esc(c.name) + '</span>'; }
  // v100: bandeiras (fonte Twemoji embutida, funciona também no Windows); Inglaterra e Escócia desenhadas à mão
  var FLAGISO = { POR: 'PT', ENG: 'ENG', SCO: 'SCO', ESP: 'ES', ITA: 'IT', GER: 'DE', FRA: 'FR', BRA: 'BR', NED: 'NL', BEL: 'BE', COL: 'CO', ARG: 'AR', GHA: 'GH', CHI: 'CL', CIV: 'CI', URU: 'UY', SEN: 'SN', NGA: 'NG', MLI: 'ML', SWE: 'SE', CMR: 'CM', NOR: 'NO', DEN: 'DK', SRB: 'RS', BIH: 'BA', CRO: 'HR', SVN: 'SI', UKR: 'UA', AUS: 'AU', MAR: 'MA', LUX: 'LU', POL: 'PL', GRE: 'GR', KOR: 'KR', MEX: 'MX', MOZ: 'MZ', GEO: 'GE', ALB: 'AL', SUI: 'CH', AUT: 'AT', TUR: 'TR', CZE: 'CZ', HUN: 'HU', ROU: 'RO', JPN: 'JP', USA: 'US', EUA: 'US', EGY: 'EG', ECU: 'EC', IRN: 'IR', PAR: 'PY', GUI: 'GN', CPV: 'CV', ANG: 'AO', COD: 'CD', GNB: 'GW', ISL: 'IS', FIN: 'FI', IRL: 'IE', WAL: 'GB-WLS', SVK: 'SK', BUL: 'BG', MNE: 'ME', MKD: 'MK', ISR: 'IL', CAN: 'CA', VEN: 'VE', PER: 'PE', BOL: 'BO', CRC: 'CR', ALG: 'DZ', TUN: 'TN', GAB: 'GA', BFA: 'BF', TOG: 'TG', BEN: 'BJ', ZAM: 'ZM', ZIM: 'ZW', KEN: 'KE', GAM: 'GM', SLE: 'SL', LBR: 'LR', JAM: 'JM', NZL: 'NZ', UZB: 'UZ', KVX: 'XK', LTU: 'LT', LVA: 'LV', EST: 'EE', CYP: 'CY', ARM: 'AM', AZE: 'AZ', KSA: 'SA', QAT: 'QA', CGO: 'CG', TAN: 'TZ', UGA: 'UG', ETH: 'ET' };
  var FLAGSVG = { ENG: '<svg class="fgs" viewBox="0 0 5 3" aria-hidden="true"><rect width="5" height="3" fill="#fff"/><rect x="2.1" width=".8" height="3" fill="#cf142b"/><rect y="1.1" width="5" height=".8" fill="#cf142b"/></svg>', SCO: '<svg class="fgs" viewBox="0 0 5 3" aria-hidden="true"><rect width="5" height="3" fill="#0a50a1"/><path d="M0 0L5 3M5 0L0 3" stroke="#fff" stroke-width=".6"/></svg>', 'GB-WLS': '<svg class="fgs" viewBox="0 0 5 3" aria-hidden="true"><rect width="5" height="1.5" fill="#fff"/><rect y="1.5" width="5" height="1.5" fill="#00873e"/><circle cx="2.5" cy="1.5" r=".7" fill="#d4213d"/></svg>' };
  function flagGlyph(n) {
    var i = FLAGISO[n]; if (!i) return '';
    if (FLAGSVG[i]) return FLAGSVG[i];
    if (i.length !== 2) return '';
    return String.fromCodePoint(0x1F1E6 + i.charCodeAt(0) - 65, 0x1F1E6 + i.charCodeAt(1) - 65);
  }
  // bandeira (com o código ao lado se code=1); sem bandeira conhecida mostra só o código
  function flagH(n, code) {
    var g = flagGlyph(n), nm = (G.NAT_PT && G.NAT_PT[n]) || n;
    if (!g) return '<span class="dim" style="font-size:11px">' + esc(n) + '</span>';
    return '<span class="fg" title="' + esc(nm) + '">' + g + '</span>' + (code ? '<span class="fgc">' + esc(n) + '</span>' : '');
  }
  function flag(n) { return flagH(n, 0); }
  // v100: tempo que falta ao contrato (acaba em Junho do ano cy+1)
  function ctLeft(p) {
    if (p.club < 0) return null;
    var left = Math.round(Date.UTC(p.cy + 1, 5, 30) / 864e5) - G.today(), m = Math.max(0, Math.round(left / 30.44));
    var t = m >= 12 ? Math.floor(m / 12) + (Math.floor(m / 12) === 1 ? ' ano' : ' anos') + (m % 12 ? ' e ' + (m % 12) + (m % 12 === 1 ? ' mês' : ' meses') : '') : m > 1 ? m + ' meses' : m === 1 ? '1 mês' : 'menos de 1 mês';
    return { m: m, txt: t, warn: m <= 12 };
  }

  // ---------- gravação (IndexedDB com alternativa) ----------
  var DB = {
    db: null,
    open: function () {
      return new Promise(function (res) {
        try {
          var r = indexedDB.open('mister-fm', 1);
          r.onupgradeneeded = function () { var d = r.result; d.createObjectStore('meta', { keyPath: 'name' }); d.createObjectStore('data', { keyPath: 'name' }); };
          r.onsuccess = function () { DB.db = r.result; res(true); };
          r.onerror = function () { res(false); };
        } catch (e) { res(false); }
      });
    },
    put: function (name, label, data, title) {
      return new Promise(function (res) {
        if (!DB.db) { try { localStorage.setItem('mfm_' + name, data); localStorage.setItem('mfm_meta_' + name, JSON.stringify({ name: name, title: title, label: label, when: Date.now() })); res(true); } catch (e) { res(false); } return; }
        var t = DB.db.transaction(['meta', 'data'], 'readwrite');
        t.objectStore('meta').put({ name: name, title: title, label: label, when: Date.now() });
        t.objectStore('data').put({ name: name, data: data });
        t.oncomplete = function () { res(true); }; t.onerror = function () { res(false); };
      });
    },
    list: function () {
      return new Promise(function (res) {
        if (!DB.db) { var out = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('mfm_meta_') === 0) out.push(JSON.parse(localStorage.getItem(k))); } } catch (e) {} res(out); return; }
        var r = DB.db.transaction('meta').objectStore('meta').getAll(); r.onsuccess = function () { res(r.result || []); }; r.onerror = function () { res([]); };
      });
    },
    get: function (name) {
      return new Promise(function (res) {
        if (!DB.db) { try { res(localStorage.getItem('mfm_' + name)); } catch (e) { res(null); } return; }
        var r = DB.db.transaction('data').objectStore('data').get(name); r.onsuccess = function () { res(r.result ? r.result.data : null); }; r.onerror = function () { res(null); };
      });
    },
    del: function (name) {
      return new Promise(function (res) {
        if (!DB.db) { try { localStorage.removeItem('mfm_' + name); localStorage.removeItem('mfm_meta_' + name); } catch (e) {} res(); return; }
        var t = DB.db.transaction(['meta', 'data'], 'readwrite'); t.objectStore('meta').delete(name); t.objectStore('data').delete(name); t.oncomplete = function () { res(); };
      });
    }
  };
  // ---------- gravação na conta (guarda no Claude, sobrevive a limpar o browser) ----------
  var CLD = {
    db: null, uid: null, ok: false,
    init: function () {
      if (!(window.claude && window.claude.use)) return Promise.resolve();
      return Promise.all([window.claude.use('db'), window.claude.use('user')]).then(function (r) {
        if (!r[0] || !r[1]) return;
        return r[1].id().then(function (id) { if (id) { CLD.db = r[0]; CLD.uid = id; CLD.ok = true; } });
      }).catch(function () {});
    },
    base: function () { return CLD.db.doc('data/users/' + CLD.uid + '/saves'); },
    gz: function (str) {
      if (typeof CompressionStream === 'undefined') return Promise.resolve('r:' + str);
      return new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer().then(function (b) {
        var u = new Uint8Array(b), s = '', i; for (i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
        return 'z:' + btoa(s);
      });
    },
    ungz: function (t) {
      if (t.indexOf('r:') === 0) return Promise.resolve(t.slice(2));
      var s = atob(t.slice(2)), u = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
      return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    },
    // v139: sincronização entre aparelhos. Cada gravação na nuvem sobe a revisão (rev) e guarda quem a fez (dev).
    // Se a nuvem tem uma revisão mais nova de outro aparelho que este ainda não viu, não se sobrepõe: devolve 'conflict'.
    devId: function () { var d = null; try { d = localStorage.getItem('mfm_dev'); if (!d) { d = 'd' + Math.random().toString(36).slice(2, 10); localStorage.setItem('mfm_dev', d); } } catch (e) {} return d || 'd0'; },
    rev: function (id) { try { return +(localStorage.getItem('mfm_rev_' + id) || 0); } catch (e) { return 0; } },
    setRev: function (id, r) { try { localStorage.setItem('mfm_rev_' + id, String(r || 0)); } catch (e) {} },
    put: function (id, title, label, str, force) {
      if (!CLD.ok) return Promise.resolve(false);
      var b = CLD.base(), mref = b.collection('m').doc(id), dev = CLD.devId(), parts = [], g = Date.now(), N = 200000, om = null, cm = null, newRev = 0;
      var undo = function () { var c = Promise.resolve(), k; for (k = 0; k < parts.length; k++) (function (k) { c = c.then(function () { return b.collection('c').doc(id + '_' + g + '_' + k).delete(); }); })(k); return c.catch(function () {}); };
      return mref.get().then(function (old) {
        om = old.exists ? old.data() : null;
        if (om && !force && (om.rev || 0) > CLD.rev(id) && om.dev !== dev) { CLD.conflictRev = om.rev || 0; return 'conflict'; }
        return CLD.gz(str).then(function (t) {
          var i; for (i = 0; i < t.length; i += N) parts.push(t.slice(i, i + N));
          var chain = Promise.resolve();
          parts.forEach(function (p, k) { chain = chain.then(function () { return b.collection('c').doc(id + '_' + g + '_' + k).set({ d: p }); }); });
          return chain;
        }).then(function () {
          var meta = function (cur) { cm = cur; newRev = (cur ? cur.rev || 0 : 0) + 1; return { id: id, title: title, label: label, when: Date.now(), n: parts.length, g: g, rev: newRev, dev: dev }; };
          if (!CLD.db.runTransaction) return mref.get().then(function (c) { return mref.set(meta(c.exists ? c.data() : null)); });
          return CLD.db.runTransaction(function (t) {
            return t.get(mref).then(function (c) {
              var cur = c.exists ? c.data() : null;
              if (!force && cur && (cur.rev || 0) !== (om ? om.rev || 0 : 0) && cur.dev !== dev) { CLD.conflictRev = cur.rev || 0; var e = new Error('conflict'); e.conflict = true; throw e; }
              t.set(mref, meta(cur));
            });
          });
        }).then(function () {
          CLD.setRev(id, newRev);
          if (!cm) return true;
          var c2 = Promise.resolve(), k; for (k = 0; k < cm.n; k++) (function (k) { c2 = c2.then(function () { return b.collection('c').doc(id + '_' + (cm.g ? cm.g + '_' : '') + k).delete(); }); })(k);
          return c2.catch(function () {}).then(function () { return true; });
        }, function (e) { return undo().then(function () { if (e && e.conflict) return 'conflict'; throw e; }); });
      }).catch(function () { return false; });
    },
    list: function () {
      if (!CLD.ok) return Promise.resolve([]);
      return CLD.base().collection('m').get().then(function (q) { return q.docs.map(function (d) { var x = d.data(); return { name: x.id, title: x.title, label: x.label, when: x.when, cloud: true }; }); }).catch(function () { return []; });
    },
    get: function (id) {
      var b = CLD.base();
      return b.collection('m').doc(id).get().then(function (m) {
        if (!m.exists) return null; var n = m.data().n, out = [], chain = Promise.resolve(), k; CLD.setRev(id, m.data().rev || 0);
        for (k = 0; k < n; k++) (function (k) { chain = chain.then(function () { return b.collection('c').doc(id + '_' + (m.data().g ? m.data().g + '_' : '') + k).get(); }).then(function (d) { if (!d.exists) throw new Error('parte em falta'); out.push(d.data().d); }); })(k);
        return chain.then(function () { return CLD.ungz(out.join('')); });
      }).catch(function () { return null; });
    },
    del: function (id) {
      if (!CLD.ok) return Promise.resolve();
      var b = CLD.base();
      return b.collection('m').doc(id).get().then(function (m) {
        var n = m.exists ? m.data().n : 0, ch = Promise.resolve(), k;
        for (k = 0; k < n; k++) (function (k) { ch = ch.then(function () { return b.collection('c').doc(id + '_' + (m.data().g ? m.data().g + '_' : '') + k).delete(); }); })(k);
        return ch.then(function () { return b.collection('m').doc(id).delete(); });
      }).catch(function () {});
    }
  };

  // ---------- salas online (cada treinador no seu dispositivo, à vez) ----------
  // ---------- avisos no telemóvel ----------
  // token FCM usando o sw.js da app (sem isto o SDK pede /firebase-messaging-sw.js na raiz do domínio e dá 404 no GitHub Pages)
  function fcmToken(cfg) {
    return navigator.serviceWorker.ready.then(function (reg) {
      var m = firebase.messaging();
      try { if (m.useServiceWorker) m.useServiceWorker(reg); } catch (e) {}
      return m.getToken({ vapidKey: cfg.vapidKey, serviceWorkerRegistration: reg });
    });
  }
  var NT = {
    ok: function () { return typeof Notification !== 'undefined'; },
    perm: function () { return NT.ok() ? Notification.permission : 'none'; },
    ask: function () {
      if (!NT.ok()) { toast('Este browser não permite avisos. No iPhone, instala primeiro a app no ecrã principal (Partilhar → Adicionar ao ecrã principal).', true); return; }
      Notification.requestPermission().then(function (p) { if (p === 'granted') { toast('🔔 Avisos ativos: vais ser avisado quando for a tua vez.'); NT.push(); } else toast('Os avisos ficaram bloqueados. Podes ativá-los nas definições do site.', true); render(); });
    },
    title: null,
    show: function (t, b) {
      try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) {}
      if (document.hidden) {
        if (!NT.title) NT.title = document.title; document.title = '⚽ ' + t;
        document.addEventListener('visibilitychange', function f() { if (!document.hidden) { document.title = NT.title || document.title; NT.title = null; document.removeEventListener('visibilitychange', f); } });
      }
      if (NT.perm() !== 'granted') return;
      var o = { body: b, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'mister-vez', renotify: true, vibrate: [200, 100, 200] };
      var plain = function () { try { new Notification(t, o); return true; } catch (e) { return false; } };
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (r) { if (r && r.showNotification) return r.showNotification(t, o); if (!plain()) throw new Error('sem aviso'); }).catch(function () { if (!plain() && NT.testing) toast('Este browser não deixou mostrar o aviso. Confirma nas definições do telemóvel que as notificações do browser/app estão ligadas.', true); });
      else try { new Notification(t, o); } catch (e) {}
    },
    // push completo (Firebase Cloud Messaging): só funciona se houver vapidKey no firebase-config.js e a função instalada
    push: function () {
      var cfg = window.MISTER_FIREBASE || {};
      if (!cfg.vapidKey || !window.firebase || !firebase.messaging || NT.perm() !== 'granted' || !ON.code || ON.slot < 0 || !CLD.ok) return;
      fcmToken(cfg)
        .then(function (t) { if (t) return ON.ref().collection('tok').doc(String(ON.slot)).set({ t: t, uid: CLD.uid, upd: Date.now() }); }).catch(function () {});
    }
  };
  var ON = {
    code: null, slot: -1, g: 0, meta: null, busy: false, dirty: false, timer: null, sig: '',
    ref: function (c) { return CLD.db.doc('rooms/' + (c || ON.code)); },
    mk: function () { var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', o = '', i; for (i = 0; i < 6; i++) o += A.charAt(Math.floor(Math.random() * A.length)); return o; },
    store: function () { try { if (ON.code) localStorage.setItem('mfm_online', JSON.stringify({ code: ON.code, slot: ON.slot })); else localStorage.removeItem('mfm_online'); } catch (e) {} },
    saved: function () { try { return JSON.parse(localStorage.getItem('mfm_online') || 'null'); } catch (e) { return null; } },
    // v167: "antes" (opcional) corre depois de partir o estado e antes de gravar as partes; ao criar a sala é aqui que a sala é criada,
    // porque as regras já não deixam gravar partes numa sala que não existe (anti-abuso de armazenamento).
    putSnap: function (antes) {
      return CLD.gz(G.serialize()).then(function (t) {
        var parts = [], i, N = 200000, g = Date.now(), b = CLD.db.doc('rooms/' + ON.code).collection('c'), chain = Promise.resolve();
        for (i = 0; i < t.length; i += N) parts.push(t.slice(i, i + N));
        if (antes) chain = chain.then(function () { return antes({ g: g, n: parts.length }); });
        parts.forEach(function (x, k) { chain = chain.then(function () { return b.doc(g + '_' + k).set({ d: x }); }); });
        return chain.then(function () { return { g: g, n: parts.length }; });
      });
    },
    getSnap: function (code, d) {
      var b = CLD.db.doc('rooms/' + code).collection('c'), out = [], chain = Promise.resolve(), k;
      for (k = 0; k < d.n; k++) (function (k) { chain = chain.then(function () { return b.doc(d.g + '_' + k).get(); }).then(function (x) { if (!x.exists) throw new Error('parte em falta'); out.push(x.data().d); }); })(k);
      return chain.then(function () { return CLD.ungz(out.join('')); });
    },
    dropSnap: function (code, d) {
      if (!d || !d.n) return Promise.resolve();
      var b = CLD.db.doc('rooms/' + code).collection('c'), ch = Promise.resolve(), k;
      for (k = 0; k < d.n; k++) (function (k) { ch = ch.then(function () { return b.doc(d.g + '_' + k).delete(); }); })(k);
      return ch.catch(function () {});
    },
    create: function (slot) {
      var st = S(); ON.code = ON.mk(); ON.slot = slot; ON.g = 0;
      var code = ON.code, criada = false;
      return ON.putSnap(function (r) {
        var slots = st.humans.map(function (h, i) { return { name: h.name, club: h.club, cn: club(h.club).name, uid: i === slot ? CLD.uid : null }; });
        return ON.ref().set({ code: ON.code, host: CLD.uid, uids: [CLD.uid], g: r.g, n: r.n, turn: st.turn, season: st.season, week: st.week, slots: slots, upd: Date.now(), by: CLD.uid }).then(function () { criada = true; });
      }).then(function (r) { ON.g = r.g; st.online = ON.code; ON.store(); ON.start(); return true; })
        .catch(function () { ON.code = null; ON.slot = -1; if (criada) { try { ON.ref(code).delete().catch(function () {}); } catch (e) {} } return false; });
    },
    push: function () {
      if (!ON.code || !CLD.ok) return Promise.resolve();
      if (ON.busy) { ON.dirty = true; return Promise.resolve(); }
      ON.busy = true; ON.dirty = false;
      return ON.ref().get().then(function (m) {
        var d = m.exists ? m.data() : null;
        if (!d) throw new Error('sala removida');
        if (d.g !== ON.g) { ON.busy = false; toast('O jogo foi atualizado noutro dispositivo. A sincronizar…', true); return ON.pull(d); }
        return ON.putSnap().then(function (r) {
          return ON.ref().update({ g: r.g, n: r.n, turn: S().turn, season: S().season, week: S().week, upd: Date.now(), by: CLD.uid }).then(function () { ON.g = r.g; return ON.dropSnap(ON.code, d); });
        });
      }).then(function () { ON.busy = false; U.onErr = false; }, function (e) { ON.busy = false; ON.dirty = true; U.onErr = true; console.warn('PUSHERR', e && (e.stack || e)); });
    },
    pull: function (d) {
      var wasW = !!U.wmode;
      return ON.getSnap(ON.code, d).then(function (str) {
        if (U.wmode) WP.leave();
        G.load(str); ON.g = d.g; ON.meta = d; S().online = ON.code;
        if (S().turn === ON.slot && WP.apply(WP.get())) { WP.put(null); ON.dirty = true; toast('Aplicámos o que preparaste enquanto esperavas.'); }
        try { saveGame(); } catch (e) {}
        if (U.live) { try { stopLoop(U.live); } catch (e) {} U.live = null; }
        U.screen = 'handover'; U.tab = 'home'; U.msgSel = null; render();
        if (S().turn === ON.slot) { toast('É a tua vez, ' + H().name + '!'); NT.show(S().mday ? 'É a tua vez de jogar o jogo ao vivo!' : 'É a tua vez, ' + H().name + '!', 'Sala ' + ON.code + ' · ' + club(H().club).name); ON.applyWait(); }
        else if (wasW) { WP.enter(); toast('O jogo avançou noutro dispositivo. Continuas a preparar a equipa.'); }
      }).catch(function () { U.onErr = true; });
    },
    wref: function () { return ON.ref().collection('w').doc(String(ON.slot)); },
    wtSave: function () { if (!ON.code || !CLD.ok || !U.wt) return Promise.resolve(); return ON.wref().set(U.wt).catch(function () {}); },
    applyWait: function () {
      if (!ON.code || !CLD.ok || ON.slot < 0 || S().turn !== ON.slot) return;
      ON.wref().get().then(function (d) {
        U.wt = null; if (!d.exists) return;
        var t = d.data(), keys = Object.keys(t.pts || {});
        if (keys.length) {
          var tot = 0; keys.forEach(function (k) { tot += t.pts[k]; });
          G.waitApply(ON.slot, t.pts, 'Enquanto esperavas, os juniores jogaram ' + (t.ed || 0) + ' torneio' + ((t.ed || 0) === 1 ? '' : 's') + '' + (t.champ ? ' e foi campeã ' + t.champ + ' vez' + (t.champ === 1 ? '' : 'es') + '' : '') + '.');
          toast('🏆 Torneio de espera: +' + Math.round(tot) + ' pontos de evolução para os teus jovens.'); ON.dirty = true;
        }
        return ON.wref().delete().then(function () { render(); });
      }).catch(function () {});
    },
    tick: function () {
      if (!ON.code || !CLD.ok || ON.busy) return;
      if (ON.dirty && !U.wmode) { ON.push(); return; }
      ON.ref().get().then(function (m) {
        if (!m.exists) return; var d = m.data(), sg = JSON.stringify([d.g, d.slots.map(function (x) { return x.uid ? 1 : 0; })]);
        ON.meta = d;
        if (d.g !== ON.g && (U.screen === 'handover' || U.wmode)) return ON.pull(d);
        if (sg !== ON.sig) { ON.sig = sg; if (U.screen === 'handover') render(); }
      }).catch(function () {});
    },
    start: function () { if (ON.timer) clearInterval(ON.timer); ON.timer = setInterval(ON.tick, 4000); ON.tick(); setTimeout(NT.push, 3000); },
    leave: function () { if (U.wmode) WP.leave(); if (ON.timer) clearInterval(ON.timer); ON.timer = null; if (S()) delete S().online; ON.code = null; ON.slot = -1; ON.g = 0; ON.meta = null; ON.store(); },
    join: function (code) {
      code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!CLD.ok) return Promise.reject(new Error('Precisas de iniciar sessão com a tua conta.'));
      return CLD.db.doc('rooms/' + code).get().then(function (m) { if (!m.exists) throw new Error('Sala não encontrada: ' + code); return m.data(); }).then(function (d) { U.join = { code: code, d: d }; U.screen = 'join'; render(); });
    },
    // junta um treinador novo (no fim da lista, para não mexer na ordem das vezes) a uma sala já criada
    addH: function (name, cid) {
      var st = S();
      if (!ON.code || !CLD.ok) return Promise.reject(new Error('Sem ligação à sala.'));
      if (st.turn !== ON.slot || st.mday) return Promise.reject(new Error('Só podes juntar um treinador na tua vez, antes do jogo ao vivo.'));
      if (st.humans.length >= 4) return Promise.reject(new Error('O máximo são 4 treinadores.'));
      if (ON.busy) return Promise.reject(new Error('A sincronizar, tenta daqui a um instante.'));
      ON.busy = true;
      return ON.ref().get().then(function (m) {
        var d = m.exists ? m.data() : null;
        if (!d) throw new Error('Sala removida.');
        if (d.g !== ON.g || d.slots.length !== st.humans.length) { ON.busy = false; ON.pull(d); throw new Error('O jogo foi atualizado noutro aparelho. Tenta outra vez.'); }
        if (!G.addHuman(name, cid, st.humans.length % 8)) throw new Error('Esse clube já tem treinador.');
        return ON.putSnap().then(function (r) {
          var slots = d.slots.slice(); slots.push({ name: name, club: cid, cn: club(cid).name, uid: null });
          return ON.ref().update({ g: r.g, n: r.n, turn: st.turn, season: st.season, week: st.week, slots: slots, upd: Date.now(), by: CLD.uid }).then(function () { ON.g = r.g; return ON.dropSnap(ON.code, d); });
        }).then(function () {
          // se alguém escolheu o seu treinador ao mesmo tempo, volta a garantir que o lugar novo existe
          return ON.ref().get().then(function (m2) { var d2 = m2.data(); if (d2.slots.length < st.humans.length) { var sl = d2.slots.slice(); sl.push({ name: name, club: cid, cn: club(cid).name, uid: null }); return ON.ref().update({ slots: sl }); } });
        });
      }).then(function () { ON.busy = false; U.onErr = false; try { saveGame(); } catch (e) {} ON.tick(); }, function (e) {
        ON.busy = false;
        // falhou a meio: volta ao estado da sala para não ficar um treinador só neste aparelho
        ON.ref().get().then(function (m) { if (m.exists && S().humans.length !== m.data().slots.length) ON.pull(m.data()); }).catch(function () {});
        throw e;
      });
    },
    claim: function (code, i) {
      var r = CLD.db.doc('rooms/' + code);
      return r.get().then(function (m) {
        var d = m.data(), sl = d.slots; if (sl[i].uid && sl[i].uid !== CLD.uid) throw new Error('Esse treinador já foi escolhido por outra pessoa.');
        sl.forEach(function (x, k) { if (k !== i && x.uid === CLD.uid) x.uid = null; });
        sl[i].uid = CLD.uid;
        // v153: quem pode escrever na sala (as regras do Firestore usam 'uids'); salas antigas passam a ter a lista com quem já lá estava
        var uids = (d.uids || sl.map(function (x) { return x.uid; }).filter(Boolean)).filter(function (x) { return x !== CLD.uid; }).concat(CLD.uid);
        return r.update({ slots: sl, uids: uids }).then(function () { return r.get(); });
      }).then(function (m) {
        var d = m.data(); if (d.slots[i].uid !== CLD.uid) throw new Error('Alguém foi mais rápido a escolher esse treinador.');
        return ON.getSnap(code, d).then(function (str) {
          G.load(str); ON.code = code; ON.slot = i; ON.g = d.g; ON.meta = d; S().online = code; ON.store(); ON.start();
          try { saveGame(); } catch (e) {}
          U.screen = 'handover'; U.tab = 'home'; render();
        });
      });
    }
  };
  // ---------- modo espera (online): gerir o clube sem avançar o calendário ----------
  // Enquanto outro treinador joga, este dispositivo trabalha numa cópia local. As alterações ao próprio clube
  // (tática, onze, instruções, bilhetes, capitão, lista de venda, observados, olheiros, mensagens lidas) ficam
  // guardadas como "rascunho" e são aplicadas por cima do jogo atualizado quando chega a nossa vez.
  // v58: no modo espera pode fazer-se tudo menos contratar. As ações do motor (vender, renovar, academia, clube,
  // equipa técnica, direção, inventário…) ficam num diário (WJ) que se repete por ordem no jogo atualizado.
  var WBLOCK = {}; 'offer contract sign dealaccc dealgold ctgold loanin trialsign trialkeep prosign scoutnow rwpick rwflip rwnext rwopen rwdone rwficha ycpick yccont pzpick pzopen pzouro pzdone pzficha shopitem shopmestre shopnome'.split(' ').forEach(function (k) { WBLOCK[k] = 'hire'; });
  'lglive rvopen rvgo rvlater endturn autoday onskip delteam ytplay wtplay wtquick wtgo beginturn aftres finok finskip resok resfin newgame onnew start storynext storyskip totitle load delsave import openeditor edstart edback edbal eddelp edheal ednewp edrichall edsquad'.split(' ').forEach(function (k) { WBLOCK[k] = 'turn'; });
  function wBlocked(a, d) {
    if (WBLOCK[a]) return WBLOCK[a];
    if (a === 'dealopen') { var o = d.o ? S().offers.filter(function (x) { return x.id === +d.o; })[0] : null; if (!o || o.to !== myClub().id) return 'hire'; }
    if (a === 'ctopen' && d.mode !== 'renew') return 'hire';
    if (a === 'ctopen' || a === 'ctsend' || a === 'ctacc') { var pid = a === 'ctopen' ? +d.p : U.ct && U.ct.pid, p = S().players[pid]; if (p && p.trial) return 'hire'; if (a !== 'ctopen' && U.ct && U.ct.mode !== 'renew' && U.ct.mode !== 'pro') return 'hire'; }
    if (a === 'dealsend' && (!U.deal || U.deal.side !== 'sell')) return 'hire';
    if (a === 'invuse' && d.k === 'gold') return 'hire';
    return 0;
  }
  var WJ = { log: [], on: 0 };
  'facUpgrade buyLic stadExpand setTix skSet ctAct invDbl invLvl invClk invPts renamePlayer release renew contractNegotiate dealRespond dealWithdraw respondOffer loanRespond loanRecall loanOut reqRespond stfHire stfFire boardAsk youthTrain scoutSend scoutRecall prospectDismiss promoteYouth releaseYouth upgrade'.split(' ').forEach(function (k) {
    var f = G[k]; if (typeof f !== 'function') return;
    G[k] = function () {
      var args = Array.prototype.slice.call(arguments), rec = U.wmode && !WJ.on ? JSON.parse(JSON.stringify(args)) : null, r = f.apply(null, args);
      if (rec) { var bad = r && typeof r === 'object' && (r.err || r.ok === false); if (!bad || r.state) { WJ.log.push({ f: k, a: rec, ok: !bad }); WP.put(WP.capture()); } }
      return r;
    };
  });
  // repete o diário no estado atual; devolve as ações que tinham corrido bem e agora falharam
  function wjReplay(log) {
    var fail = [];
    WJ.on = 1;
    try {
      (log || []).forEach(function (e) {
        var r; try { r = G[e.f].apply(null, e.a); } catch (x) { r = { ok: false, txt: 'erro' }; }
        var bad = r && typeof r === 'object' && (r.err || r.ok === false);
        if (bad && e.ok) fail.push(r.err || r.txt || e.f);
      });
    } finally { WJ.on = 0; }
    return fail;
  }
  var WP = {
    key: function () { return 'mfm_wp_' + ON.code + '_' + ON.slot; },
    get: function () { try { return JSON.parse(localStorage.getItem(WP.key()) || 'null'); } catch (e) { return null; } },
    put: function (p) { try { if (p) localStorage.setItem(WP.key(), JSON.stringify(p)); else localStorage.removeItem(WP.key()); } catch (e) {} },
    capture: function () {
      var st = S(), h = st.humans[ON.slot], c = st.clubs[h.club], listed = [];
      G.squad(c.id).forEach(function (p) { if (p.listed) listed.push(p.id); });
      return { tac: JSON.parse(JSON.stringify(c.tac)), tix: c.tix, cap: h.cap, live: h.live, listed: listed, watch: (h.watch || []).slice(), scout: h.scout, read: (h.msgs || []).filter(function (m) { return m.read; }).map(function (m) { return m.id; }), j: WJ.log.slice() };
    },
    apply: function (p, quiet) {
      if (!p) return 0;
      var st = S(), h = st.humans[ON.slot], c = st.clubs[h.club];
      var fail = wjReplay(p.j);
      if (!quiet && p.j && p.j.length) G.msg(h, 'Feito enquanto esperavas', 'Aplicámos <b>' + p.j.length + '</b> aç' + (p.j.length === 1 ? 'ão' : 'ões') + ' que fizeste enquanto esperavas (vendas, renovações, academia, clube…).' + (fail.length ? ' Algumas já não foram possíveis com o jogo atualizado:<br>• ' + fail.map(esc).join('<br>• ') : ''));
      var mine = function (id) { var x = st.players[id]; return !!(x && x.club === c.id && !x.yth); };
      var t = p.tac;
      if (t) {
        t.xi = (t.xi || []).map(function (id) { return id >= 0 && mine(id) ? id : -1; });
        t.subs = (t.subs || []).filter(mine);
        if (t.pi) Object.keys(t.pi).forEach(function (k) { if (!mine(+k)) delete t.pi[k]; });
        if (t.sp) Object.keys(t.sp).forEach(function (k) { if (t.sp[k] >= 0 && !mine(t.sp[k])) t.sp[k] = -1; });
        c.tac = Object.assign({}, c.tac, t);
        try { G.validateLineup(c); } catch (e) {}
      }
      if (p.tix) c.tix = p.tix;
      if (p.cap != null && mine(p.cap)) h.cap = p.cap;
      if (p.live != null) h.live = p.live;
      var L = {}; (p.listed || []).forEach(function (id) { L[id] = 1; }); G.squad(c.id).forEach(function (x) { x.listed = !!L[x.id]; });
      if (p.watch) h.watch = p.watch.filter(function (id) { return !!st.players[id]; });
      if (p.scout) h.scout = p.scout;
      var R = {}; (p.read || []).forEach(function (id) { R[id] = 1; }); (h.msgs || []).forEach(function (m) { if (R[m.id]) m.read = true; });
      return 1;
    },
    enter: function () {
      var st = S(); if (!ON.code || st.turn === ON.slot) return;
      var wp = WP.get(); U.wReal = st.turn; st.turn = ON.slot; WP.apply(wp, true); WJ.log = wp && wp.j ? wp.j.slice() : [];
      U.wmode = true; U.screen = 'game'; U.tab = 'home'; U.msgSel = null; document.body.classList.add('wmode'); render(); toast('Modo espera: podes fazer tudo menos contratar jogadores. O que fizeres é aplicado na tua vez.');
    },
    leave: function () { if (!U.wmode) return; WP.put(WP.capture()); WJ.log = []; S().turn = U.wReal; U.wmode = false; document.body.classList.remove('wmode'); }
  };
  function loadSave(n, preferCloud) {
    var srcs = preferCloud ? [CLD, DB] : [DB, CLD], errs = [];
    var tmo = function (p, ms) { return new Promise(function (res) { var t = setTimeout(function () { res(null); }, ms); p.then(function (v) { clearTimeout(t); res(v); }, function () { clearTimeout(t); res(null); }); }); };
    return srcs.reduce(function (pr, s) {
      return pr.then(function (done) {
        if (done) return done;
        return tmo(s === CLD ? (CLD.ok ? CLD.get(n) : Promise.resolve(null)) : s.get(n), 25000).then(function (str) {
          if (!str) return null;
          try { G.load(str); return true; } catch (e) { errs.push(e); return null; }
        });
      });
    }, Promise.resolve(null)).then(function (ok) { if (!ok) throw new Error(errs.length ? errs[0].message : 'os dados deste jogo não estão acessíveis neste dispositivo.'); });
  }
  function allSaves() {
    return Promise.all([DB.list(), CLD.list()]).then(function (r) {
      var m = {}; r[0].forEach(function (x) { x.lw = x.when; }); r[1].forEach(function (x) { x.cw = x.when; });
      r[0].concat(r[1]).forEach(function (x) { var o = m[x.name]; if (!o) m[x.name] = x; else { var lw = x.lw || o.lw || 0, cw = x.cw || o.cw || 0; if (x.when > o.when) { x.cloud = x.cloud || o.cloud; m[x.name] = x; } else o.cloud = o.cloud || x.cloud; m[x.name].lw = lw; m[x.name].cw = cw; } });
      return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.when - a.when; });
    });
  }
  function saveLabel() { var s = S(); if (!s.humans.length) return 'Mundo editado (sem treinadores) · ' + G.weekDate(s.season, s.week); return (s.online ? '📡 ' : '') + s.humans.map(function (h) { return h.name + ' (' + club(h.club).name + ')'; }).join(', ') + ' · ' + G.weekDate(s.season, s.week); }
  function cloudChip() {
    var el = $('#cldchip'); if (!el) return;
    var st = U.cloudSt;
    el.innerHTML = !CLD.ok ? '<i>💾</i>Só neste dispositivo' : st === 'busy' ? '<i>☁️</i>A sincronizar…' : st === 'err' ? '<i>⚠️</i>Falhou a sincronização' : st === 'conflict' ? '<i>⚠️</i>Conflito de gravação' : U.cloudAt ? '<i>☁️</i>Sincronizado ' + new Date(U.cloudAt).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }) : '<i>☁️</i>Online';
    el.title = !CLD.ok ? 'Sem sessão iniciada neste dispositivo: o jogo fica só aqui.' : 'O jogo é gravado na tua conta e abre no telemóvel ou PC.';
  }
  var cloudBusy = false, cloudPend = null, cloudLast = 0, cloudTimer = null, cloudWait = [], cloudHash = {};
  function strHash(s) { var h = 5381, i, n = s.length; for (i = 0; i < n; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return n + ':' + h; }
  // v139: outro aparelho gravou este jogo depois da tua última sincronização: perguntar antes de apagar o trabalho de um deles
  function cloudConflict(p) {
    if (document.getElementById('cflov')) return;
    document.body.insertAdjacentHTML('beforeend', '<div class="ov" id="cflov"><div class="modal" data-stop="1" style="max-width:420px"><h2>⚠️ Jogo gravado noutro aparelho</h2><p>Este jogo foi gravado na tua conta, noutro aparelho, depois da última vez que sincronizaste aqui. Qual queres manter?</p><div class="row"><button class="pri" data-act="cflcloud">Carregar o da nuvem</button></div><p class="dim">Abre o jogo mais recente da conta. O progresso deste aparelho que ainda não foi enviado perde-se.</p><div class="row"><button data-act="cflkeep">Ficar com este aparelho</button></div><p class="dim">Substitui o da nuvem por este. O que foi feito no outro aparelho perde-se.</p></div></div>');
  }
  // v113: devolve uma promessa que só resolve quando a nuvem terminou (ou falhou); force = gravar já, sem esperar os 60 s
  function cloudPush(id, title, label, str, force) {
    if (!CLD.ok) { cloudChip(); return Promise.resolve(false); }
    cloudPend = { id: id, title: title, label: label, str: str };
    var slow = navigator.connection && navigator.connection.saveData ? 900000 : 300000, wait = force ? 0 : Math.max(0, slow - (Date.now() - cloudLast)); // v127: na nuvem de 5 em 5 minutos (antes 1 em 1), para poupar escritas; ao sair ou gravar à mão envia logo
    if (cloudTimer) clearTimeout(cloudTimer);
    cloudTimer = setTimeout(cloudRun, wait);
    if (!force) return Promise.resolve(true);
    return new Promise(function (res) { cloudWait.push(res); });
  }
  function cloudRun() {
    cloudTimer = null; if (!cloudPend) return;
    if (cloudBusy) { cloudTimer = setTimeout(cloudRun, 2000); return; }
    var p = cloudPend, W = cloudWait; cloudPend = null; cloudWait = [];
    // v139: se nada mudou desde a última gravação na nuvem, não se escreve outra vez (poupa escritas e dados móveis)
    var hh = strHash(p.str);
    if (cloudHash[p.id] === hh) { U.cloudSt = 'ok'; cloudChip(); W.forEach(function (r) { r(true); }); return; }
    cloudBusy = true; U.cloudSt = 'busy'; cloudChip();
    CLD.put(p.id, p.title, p.label, p.str).then(function (ok) {
      if (ok === 'conflict') { cloudBusy = false; U.cloudSt = 'conflict'; cloudChip(); U.cfl = p; cloudConflict(p); W.forEach(function (r) { r(false); }); return; }
      if (ok) cloudHash[p.id] = hh;
      cloudBusy = false; cloudLast = Date.now(); U.cloudSt = ok ? 'ok' : 'err'; if (ok) U.cloudAt = Date.now(); U.cloudOK = ok; cloudChip();
      // falhou: volta a tentar daqui a 15 s (a não ser que já haja uma gravação mais recente à espera)
      if (!ok && !cloudPend) { cloudPend = p; if (!cloudTimer) cloudTimer = setTimeout(cloudRun, 15000); }
      W.forEach(function (r) { r(ok); });
    });
  }
  function cloudFlush() { if (S() && U.screen !== 'title' && U.screen !== 'solo' && U.screen !== 'friends' && U.screen !== 'setup') { if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; } if (U.saveT) { clearTimeout(U.saveT); U.saveT = null; } try { saveGame(null, true); } catch (e) {} if (cloudPend) { if (cloudTimer) clearTimeout(cloudTimer); cloudRun(); } } }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') cloudFlush(); else if (U.screen === 'title') render(); });
  window.addEventListener('pagehide', cloudFlush);
  function saveGame(title, force) {
    if (U.mundo || (S() && S().mundo)) { if (U.mundo) { MD.save(); MD.flushSoon(); } return Promise.resolve(true); } // o mundo vive no servidor: não se grava como jogo pessoal
    if (U.wmode) { WP.put(WP.capture()); return Promise.resolve(true); }
    var s = S();
    if (!s.saveId) s.saveId = 'g' + Date.now().toString(36);
    if (title) s.saveTitle = title;
    if (!s.saveTitle) s.saveTitle = s.humans.length ? 'Jogo de ' + s.humans.map(function (h) { return h.name; }).join(', ') : 'Mundo editado';
    var str = G.serialize(), label = saveLabel();
    var cp = cloudPush(s.saveId, s.saveTitle, label, str, !!(title || force));
    var lp = DB.put(s.saveId, label, str, s.saveTitle).then(function (ok) { if (!ok && !CLD.ok) toast('Não foi possível gravar neste browser. Entra com a tua conta para guardar o jogo.', true); return ok; });
    saveGame.cloud = cp; // v113: quem precisa de esperar pela nuvem (botão Gravar) usa isto
    return lp;
  }
  var autoTimer = null;
  function autosaveSoon() { if (U.screen === 'editor') return; if (U.mundo) MD.uiSave(); if (autoTimer) clearTimeout(autoTimer); autoTimer = setTimeout(function run() { autoTimer = null; if (!S()) return; if (U.screen === 'match' && U.live && U.live.run) { autoTimer = setTimeout(run, 4000); return; } saveGame(); }, 6000); } // v131: com o jogo ao vivo a correr não grava (serialize parava a animação ~0,1 s num jogo novo e muito mais num jogo grande); grava quando o jogo pára // v127: 6 s (antes 1,5 s) para não serializar 15-25 MB a cada toque; ao esconder a app grava logo
  // ---------- render raiz ----------
  (function () {
    var q = 0;
    function mark() {
      q = 0;
      var ts = document.querySelectorAll('.tbl-wrap table:not([data-stk])');
      for (var i = 0; i < ts.length; i++) {
        var t = ts[i], th = t.querySelector('th'); t.setAttribute('data-stk', '1');
        if (th && /^(Pos|#)$/.test(th.textContent.trim())) { t.classList.add('stk'); t.style.setProperty('--c1', Math.ceil(th.getBoundingClientRect().width || 40) + 'px'); }
      }
    }
    // v26: esconder colunas secundárias quando a tabela não cabe (vertical, horizontal e PC)
    var COLP = { 'Clube': 1.5, 'GM': 6, 'GS': 6, 'Nac': 6, 'Contrato': 5, 'Salário/sem': 5, 'Salário': 5, 'Competição': 5, 'V': 4, 'E': 4, 'D': 4, 'Nota': 4, 'G': 4, 'Moral': 4, 'Cidade': 4, 'Liga': 3, 'Vem de': 3, 'Forma': 3, 'J': 2, 'Potencial': 2, 'Valor': 1, 'A': 4, 'HJ': 5, '🟨': 6, '🟥': 6, 'Avaliação': 5 };
    var ALLC = {};
    function sig(t) { var hr = t.rows[0]; return hr ? hr.textContent.replace(/\s+/g, '') : ''; }
    function fit(t) {
      var w = t.parentElement; if (!w || !w.classList.contains('tbl-wrap')) return;
      var old = t.querySelectorAll('.hc'); for (var i = 0; i < old.length; i++) old[i].classList.remove('hc');
      t.classList.remove('cut', 'hid-comp', 'hid-club');
      var nb = w.nextElementSibling; if (nb && nb.classList.contains('colbtn')) nb.remove();
      if (!w.clientWidth) return; t.setAttribute('data-fit', '1');
      var hr = t.rows[0]; if (!hr || !hr.querySelector('th') || hr.querySelector('th[colspan]')) return;
      var key = sig(t);
      if (t.scrollWidth <= w.clientWidth + 1 && !ALLC[key]) return;
      var cols = [], lv = {};
      for (var c = 0; c < hr.cells.length; c++) { var pr = COLP[hr.cells[c].textContent.replace(/[▲▼]/g, '').trim()]; if (pr) { cols.push({ i: c, p: pr }); lv[pr] = 1; } }
      if (!cols.length) return;
      var levels = Object.keys(lv).map(Number).sort(function (a, b) { return b - a; }), hid = 0;
      if (!ALLC[key]) for (var k = 0; k < levels.length && t.scrollWidth > w.clientWidth + 1; k++) {
        cols.forEach(function (cc) {
          if (cc.p !== levels[k]) return; hid++;
          for (var r = 0; r < t.rows.length; r++) { var row = t.rows[r]; if (row.cells.length === hr.cells.length) row.cells[cc.i].classList.add('hc'); }
          var hn = hr.cells[cc.i].textContent.replace(/[▲▼]/g, '').trim(); if (hn === 'Competição') t.classList.add('hid-comp'); if (hn === 'Clube') t.classList.add('hid-club');
        });
      }
      if (hid || ALLC[key]) {
        if (hid) t.classList.add('cut');
        w.insertAdjacentHTML('afterend', '<button class="sm colbtn" type="button" data-key="' + key.replace(/"/g, '') + '">' + (ALLC[key] ? '◂ Menos colunas' : 'Mais colunas ▸') + '</button>');
      }
    }
    // v60: colunas de botões (Nomear, Subir, Substituir…) passam para uma segunda linha quando a tabela não cabe
    function actCell(td) {
      if (!td.querySelector('button')) { var t0 = td.textContent.trim(); return !t0 || !!td.querySelector('.chip, .nw, select') && t0.length < 24; }
      var cl = td.cloneNode(true); Array.prototype.forEach.call(cl.querySelectorAll('button, select, .chip, .nw'), function (e) { e.remove(); });
      return cl.textContent.trim().length <= 2;
    }
    function avail(t) { var p = t.parentElement; if (!p) return 0; var cs = getComputedStyle(p); return p.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0); }
    function actFit(t) {
      var old = t.querySelectorAll('tr.actrow'); for (var i = 0; i < old.length; i++) old[i].remove();
      old = t.querySelectorAll('.ha'); for (i = 0; i < old.length; i++) old[i].classList.remove('ha');
      t.classList.remove('acted');
      if (!t.offsetWidth || t.closest('#mx, .noact')) return;
      t.setAttribute('data-af', '1');
      var aw = avail(t); if (!aw || t.offsetWidth <= aw + 1) return;
      var rows = Array.prototype.slice.call(t.rows); if (!rows.length) return;
      var hr = rows[0].querySelector('th') ? rows[0] : null; if (hr && hr.querySelector('th[colspan]')) return;
      var N = rows[0].cells.length, data = rows.filter(function (r) { return r !== hr && r.cells.length === N && !r.querySelector('th'); });
      if (!data.length || N < 2) return;
      var cols = [];
      for (var c = 0; c < N; c++) {
        if (hr && hr.cells[c].textContent.trim()) continue;
        var hasB = false, ok = true;
        for (var r = 0; r < data.length && ok; r++) { var td = data[r].cells[c]; if (td.querySelector('button')) hasB = true; if (!actCell(td)) ok = false; }
        if (hasB && ok) cols.push(c);
      }
      if (!cols.length || cols.length >= N - 1) return;
      t.classList.add('acted');
      if (hr) cols.forEach(function (c) { hr.cells[c].classList.add('ha'); });
      data.forEach(function (r) {
        var box = document.createElement('div'); box.className = 'actw'; box.style.width = Math.max(120, aw - 12) + 'px';
        cols.forEach(function (c) { var td = r.cells[c]; td.classList.add('ha'); Array.prototype.forEach.call(td.childNodes, function (n) { if (n.nodeType === 1 || n.textContent.trim()) box.appendChild(n.cloneNode(true)); }); });
        if (!box.childNodes.length) return;
        var tr = document.createElement('tr'); tr.className = 'actrow'; var td = document.createElement('td'); td.colSpan = N - cols.length; td.appendChild(box); tr.appendChild(td);
        r.parentNode.insertBefore(tr, r.nextSibling);
      });
    }
    function actAll(force) { var ts = document.querySelectorAll(force ? '#app table, .ov table' : '#app table:not([data-af]), .ov table:not([data-af])'); for (var i = 0; i < ts.length; i++) actFit(ts[i]); }
    function fitAll(force) { actAll(force); var ts = document.querySelectorAll(force ? '.tbl-wrap > table' : '.tbl-wrap > table:not([data-fit])'); for (var i = 0; i < ts.length; i++) fit(ts[i]); }
    var mark0 = mark; mark = function () { mark0(); fitAll(false); };
    var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { fitAll(true); }, 150); });
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.colbtn'); if (!b) return;
      var w = b.previousElementSibling, t = w && w.querySelector('table'); if (!t) return;
      var key = sig(t); if (ALLC[key]) delete ALLC[key]; else ALLC[key] = 1; actFit(t); fit(t);
    });
    if (typeof MutationObserver !== 'undefined') new MutationObserver(function () { if (!q) q = requestAnimationFrame(mark); }).observe(document.body, { childList: true, subtree: true });
  })();
  // v91: as caixas das Mensagens (lista e leitura) vão do seu topo até ao fundo do ecrã útil (visualViewport), em qualquer tamanho/orientação
  function fitInbox() {
    var ib = document.querySelector('.nx-news > .nx-inbox'); if (!ib) return;
    ib.style.flex = 'none'; ib.style.height = '0px';
    var vv = window.visualViewport, bn = document.querySelector('.bnav'), vb = vv ? vv.offsetTop + vv.height : innerHeight;
    if (bn && getComputedStyle(bn).display !== 'none') vb = Math.min(vb, bn.getBoundingClientRect().top);
    var h = Math.floor(vb - 8 - ib.getBoundingClientRect().top); if (h < 140) h = 140; ib.style.height = h + 'px';
  }
  (function () { var t = 0, f = function () { clearTimeout(t); t = setTimeout(fitInbox, 60); }; window.addEventListener('resize', f); window.addEventListener('orientationchange', f); if (window.visualViewport) window.visualViewport.addEventListener('resize', f); })();
  // v94: diagnóstico escondido: tocar 5 vezes na versão do ecrã inicial mostra o tamanho real da janela e das caixas das Mensagens
  (function () { var n = 0, t = 0; document.addEventListener('click', function (e) {
    var v = e.target && e.target.closest && e.target.closest('.hm-ver'); if (!v) return;
    clearTimeout(t); t = setTimeout(function () { n = 0; }, 1500); if (++n < 5) return; n = 0;
    var vv = window.visualViewport, ml = document.querySelector('.nx-ml'), mr = document.querySelector('.nx-mr2'), bx = function (el) { return el ? Math.round(el.getBoundingClientRect().width) + 'x' + Math.round(el.getBoundingClientRect().height) : '-'; };
    var txt = APP_V + ' · janela ' + innerWidth + 'x' + innerHeight + ' · visual ' + (vv ? Math.round(vv.width) + 'x' + Math.round(vv.height) : '-') + ' · ecrã ' + screen.width + 'x' + screen.height + ' · dpr ' + devicePixelRatio + ' · ' + (matchMedia('(orientation: landscape)').matches ? 'horizontal' : 'vertical') + ' · lista ' + bx(ml) + ' · leitura ' + bx(mr);
    var d = document.createElement('div'); d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;background:#000d;color:#fff;font:12px/1.4 monospace;padding:8px 10px;border-radius:8px;border:1px solid #fff4'; d.textContent = txt; d.onclick = function () { d.remove(); }; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 30000);
  }); })();
  function render() {
    var app = $('#app');
    if (!SOFT) document.body.classList.remove('softin');
    if (U.screen === 'deleting') return;
    if (U.tz && U.screen !== 'game' && U.screen !== 'match') tzClose();
    if (AUTH() && !U.authOk) { app.innerHTML = '<div class="handover"><div><div class="big">Mister</div><p class="dim">A ligar…</p></div></div>'; return; }
    if (needConsent()) return consentScreen(app);
    if (needLogin()) return loginScreen(app);
    ouroTick(); bonusRetomar(); // v183: o Ouro grátis e o bónus do tutorial funcionam mesmo com a Loja escondida
    if (U.screen === 'title' && !U.autoDone) { // v233: sem menu ao abrir: entra direto no último jogo gravado (ou em Novo jogo, se não houver nenhum)
      if (U.cldTried) autoEnter(); else app.innerHTML = '<div class="handover"><div><div class="big">Mister</div><p class="dim">A abrir o teu jogo…</p></div></div>';
      return;
    }
    if (U.screen === 'title') return titleScreen(app);
    if (U.screen === 'story') return storyScreen(app);
    if (U.screen === 'mundo') return mundoScreen(app);
    if (U.screen === 'setup') return setupScreen(app);
    if (U.screen === 'editor') return editorScreen(app);
    if (ON.code && S() && S().humans.length > 1 && U.screen === 'game' && S().turn !== ON.slot) U.screen = 'handover';
    if (U.screen === 'join') return joinScreen(app);
    if (U.screen === 'handover' && ON.code && S() && S().turn !== ON.slot) return waitScreen(app);
    if (U.screen === 'handover' && ON.code && S() && S().turn === ON.slot) { if (S().mday) { U.screen = 'match0'; setTimeout(playMine, 0); return; } U.screen = 'game'; U.msgSel = null; }
    if (U.screen === 'handover' && !ON.code && S() && S().humans.length === 1) { U.screen = 'game'; U.tab = 'home'; U.msgSel = null; entrada(); } // v237: com 1 treinador não há ecrã «É a vez de…»: entra direto no jogo
    if (U.screen === 'handover') return handoverScreen(app);
    if (U.screen === 'match') return matchScreen(app);
    if (U.screen === 'results') return resultsScreen(app);
    gameScreen(app); cloudChip(); autoUI(); if (U.autoOn && !U.dt) autoStart(); lvPopups(); sgPopups(); rvPopups(); agePopups(); newsPopups();
  }

  // ---------- v48: nível de treinador, funções desbloqueadas e tutoriais ----------
  // ---------- v88: tutoriais passo a passo (um popup por passo, por zona), o mesmo sistema em todo o jogo ----------
  // Cada zona tem passos {ic, t, x, sel?}; sel = elemento do ecrã a destacar (lista de seletores, usa o primeiro visível).
  var NAVSEL = function (t) { return '.rail2 [data-act=tab][data-t=' + t + '], .bnav [data-act=tab][data-t=' + t + '], .sheet2 [data-act=tab][data-t=' + t + ']'; };
  var TZ = {
    home: { t: 'Painel', ic: '🏠', tabs: ['home'], s: [
      { ic: '🏠', t: 'O teu Painel', x: 'É o resumo da semana. Tudo o que precisa da tua atenção aparece aqui, por ordem de importância.', sel: '.nx-head' },
      { ic: '⏭', t: 'Próximo jogo', x: 'Vê o adversário, a data e a competição. Toca no cartão para preparar o jogo.', sel: '.h-next' },
      { ic: '🔔', t: 'Para fazer', x: 'A lista do que está pendente está no <b>sino</b> 🔔 lá em cima, ao lado do dinheiro. Toca numa linha para ir direto ao assunto.', sel: '.bellb' },
      { ic: '▶', t: 'Avançar', x: 'Passa os dias até ao jogo. No dia do jogo carrega em <b>Jogar jornada</b> e vês o jogo ao vivo, com substituições.', sel: '[data-act=autoday], [data-act=endturn]' }] },
    news: { t: 'Mensagens', ic: '✉️', tabs: ['news'], s: [
      { ic: '✉️', t: 'Mensagens', x: 'A direção, os jogadores e os outros clubes falam contigo aqui.', sel: '.nx-head' },
      { ic: '🔵', t: 'Por ler', x: 'As mensagens importantes param o avanço automático. Usa o filtro <b>Por ler</b> para não perder nenhuma.', sel: '.nx-chips, .nx-seg, .nx-msgs' },
      { ic: '➡️', t: 'Abrir o assunto', x: 'Cada mensagem tem um botão que te leva diretamente à secção certa.', sel: '.nx-msgs' }] },
    squad: { t: 'Plantel', ic: '👥', tabs: ['squad'], s: [
      { ic: '👥', t: 'O teu plantel', x: 'Todos os jogadores do clube, por posição, com forma, moral e estado.', sel: '.nx-head' },
      { ic: '🔎', t: 'Filtrar e ordenar', x: 'Usa os filtros e a ordenação para encontrar quem está lesionado, com contrato a acabar ou à venda.', sel: '.nx-chips, .nx-seg' },
      { ic: '👕', t: 'Ficha do jogador', x: 'Toca num jogador para ver a ficha, a evolução, o contrato e renovar.', sel: '.sqc, .nx-pl, .nx-pcl, .tbl-wrap' }] },
    tactics: { t: 'Tática', ic: '📋', tabs: ['tactics'], s: [
      { ic: '📋', t: 'Tática', x: 'Aqui escolhes como a equipa joga: sistema, mentalidade e onze inicial.', sel: '.nx-head' },
      { ic: '🧩', t: 'Equipa titular', x: 'Toca num lugar do campo para trocar o jogador. <b>Escolher melhor onze</b> faz tudo por ti.', sel: '.nx-xi' },
      { ic: '🧠', t: 'Sistema e mentalidade', x: 'O sistema define as linhas; a mentalidade e as instruções mudam o risco e a pressão.', sel: '.nx-tacr, .nx-sys' }] },
    fixtures: { t: 'Calendário', ic: '📅', tabs: ['fixtures'], s: [
      { ic: '📅', t: 'Calendário', x: 'Os teus jogos, as janelas do mercado, as pausas para seleções e os aniversários.', sel: '.nx-head' },
      { ic: '🗓️', t: 'Mês e época', x: 'Muda de vista e de mês. Toca num dia para ver os detalhes.', sel: '.nx-cal, .calg' },
      { ic: '🗂️', t: 'Filtros', x: 'Os filtros servem também de legenda das cores.', sel: '.nx-chips, .nx-seg' }] },
    league: { t: 'Competições', ic: '🏆', tabs: ['tables', 'cups'], s: [
      { ic: '📊', t: 'Classificações', x: 'As classificações e os resultados de todas as ligas do jogo.', sel: '.nx-head' },
      { ic: '🏆', t: 'Taças e Estatísticas', x: 'As abas de cima levam-te às eliminatórias das taças e às estatísticas e prémios.', sel: '.nx-tabs.sb' }] },
    coach: { t: 'Treinador', ic: '👔', tabs: ['coach'], s: [
      { ic: '⭐', t: 'Nível de treinador', x: 'Ganhas experiência com vitórias, títulos e jovens promovidos. Cada nível até ao 10 abre uma função nova.', sel: '.coachhd' },
      { ic: '🎚️', t: 'Skills', x: 'Barras em que escolhes onde apostar (por exemplo moral ou condição física). Depois de guardar, só mudam ao fim de algumas semanas.', sel: '.skrow' },
      { ic: '📝', t: 'Contrato', x: 'O teu salário e a duração do contrato. Podes pedir aumento ou renovar.', sel: '.ckv' }] },
    transfers: { t: 'Mercado', ic: '🔀', tabs: ['transfers'], s: [
      { ic: '🔀', t: 'Mercado', x: 'Só abre no verão (até à semana ' + G.WIN_S[1] + ') e no inverno (semanas ' + G.WIN_W[0] + '-' + G.WIN_W[1] + '). Jogadores livres, em qualquer altura.', sel: '.nx-head' },
      { ic: '🔍', t: 'Procurar', x: 'Filtra por posição, idade, qualidade e preço. Toca num jogador para ver a ficha e propor.', sel: '.nx-tabs' },
      { ic: '🤝', t: 'Negócios', x: 'Primeiro acordas com o clube, depois o contrato com o jogador.' },
      { ic: '🔭', t: 'Empréstimos e olheiros', x: 'Cede jogadores para ganharem minutos e guarda os que te interessam na lista de <b>Observados</b>.' }] },
    youth: { t: 'Academia', ic: '🎓', tabs: ['youth'], s: [
      { ic: '🎓', t: 'Academia', x: 'Os teus jovens por escalões: Juniores (16-18) e, com a academia a subir, Juvenis, Iniciados e Infantis.', sel: '.nx-head' },
      { ic: '⚡', t: 'Treinos', x: 'Gasta pontos de evolução na qualidade ou no potencial de cada jovem.', sel: '.nx-tabs' },
      { ic: '⬆️', t: 'Subir à equipa principal', x: 'Só os Juniores sobem. Aos 18 sobem normalmente; aos 19 têm de subir ou sair.' },
      { ic: '🚩', t: 'Jogos e torneios', x: 'Juniores e Juvenis jogam <b>futebol de 7</b>; Iniciados e Infantis jogam de 5. Os torneios dão pontos e troféus.' },
      { ic: '💎', t: 'Raridade', x: 'Fica escondida até 5 jogos numa época ou 19 anos. Depois aparece <b>Descobrir raridade</b>. Antes, o 🔒 diz o que falta.' }] },
    dress: { t: 'Balneário', ic: '🛋️', tabs: ['dress'], s: [
      { ic: '🛋️', t: 'Balneário', x: 'O ambiente do plantel. Um balneário feliz dá experiência todos os meses.', sel: '.nx-head' },
      { ic: '🧢', t: 'Capitão', x: 'Um bom líder acalma discussões e levanta a moral de todos.' },
      { ic: '💬', t: 'Pedidos e promessas', x: 'Responde a tempo aos pedidos de aumento e minutos. Se prometeres minutos, cumpre nas 10 semanas seguintes.' }] },
    prep: { t: 'Preparação do jogo', ic: '🎯', tabs: ['prep'], s: [
      { ic: '🎯', t: 'Preparação', x: 'Prepara o próximo jogo com calma.', sel: '.nx-head' },
      { ic: '🕵️', t: 'Relatório do adversário', x: 'O sistema, os pontos fortes e os jogadores perigosos do rival.' },
      { ic: '💥', t: 'Bolas paradas e instruções', x: 'Escolhe quem marca penáltis, livres e cantos, e dá instruções individuais.' }] },
    club: { t: 'Clube', ic: '🏟️', tabs: ['club'], s: [
      { ic: '🏟️', t: 'Clube', x: 'Finanças, estádio e instalações do clube.', sel: '.nx-head' },
      { ic: '🎟️', t: 'Estádio e bilhetes', x: 'Preços mais altos dão mais dinheiro mas enchem menos o estádio.', sel: '.nx-tabs' },
      { ic: '🏗️', t: 'Obras', x: 'As obras demoram e custam dinheiro: a barra mostra quantos dias faltam. Os Relógios da Construção encurtam uma obra em curso.' }] },
    acc: { t: 'Finanças', ic: '📒', tabs: ['acc'], s: [
      { ic: '📒', t: 'Finanças do clube', x: 'O detalhe de cada receita e despesa, semana a semana.', sel: '.nx-head' },
      { ic: '📤', t: 'Emprestados', x: 'Onde estão os jogadores emprestados, quantos jogos fizeram e como evoluem.' }] },
    board: { t: 'Direção', ic: '🏛️', tabs: ['board'], s: [
      { ic: '🏛️', t: 'Direção', x: 'A confiança da direção depende dos resultados e do objetivo da época.', sel: '.nx-head' },
      { ic: '👔', t: 'Equipa técnica', x: 'Contrata adjuntos, preparadores físicos, treinadores de jovens e olheiros. Vê o salário antes de contratar.' }] },
    stats: { t: 'Estatísticas e prémios', ic: '📈', tabs: ['stats'], s: [
      { ic: '📈', t: 'Estatísticas', x: 'Golos, assistências, notas e homens do jogo de todas as competições.', sel: '.nx-head' },
      { ic: '🏅', t: 'Prémios', x: 'No fim da época há gala com Bola Dourada, Melhor Jovem e outros. Vê a corrida aqui em baixo durante a época. Os prémios de cada jogador ficam na ficha dele, em Carreira.' }] },
    world: { t: 'Mundo', ic: '🌍', tabs: ['browse'], s: [
      { ic: '🛡️', t: 'Clubes', x: 'Espreita o plantel de qualquer clube do mundo.' }] },
    live: { t: 'Jogo em direto', ic: '🎮', tabs: [], s: [
      { ic: '🎮', t: 'Jogo em direto', x: 'Vês o jogo a acontecer. Carrega em <b>Começar</b> para o pontapé de saída.', sel: '#playbtn' },
      { ic: '⏩', t: 'Velocidade', x: 'Escolhe Lento, Normal ou Rápido. Podes pausar quando quiseres.', sel: '.mxc .seg' },
      { ic: '🔁', t: 'Substituições e tática', x: 'Nos separadores mudas jogadores e instruções durante o jogo. Tocar num jogador no relvado também abre as substituições.', sel: '.mtabs' }] }
  };
  var TZ_ORDER = ['home', 'news', 'squad', 'tactics', 'fixtures', 'league', 'coach', 'transfers', 'youth', 'dress', 'prep', 'club', 'acc', 'board', 'stats', 'world', 'live'];
  var TZ_FEAT = { transfers: 'transfers', youth: 'youth', dress: 'dress', prep: 'prep', club: 'club', acc: 'acc', board: 'board', stats: 'stats', world: 'world' };
  function featK(k) { return G.FEAT.filter(function (f) { return f.k === k; })[0]; }
  function lockedFeat(tab) { var s = S(), h = s && s.humans && H(); if (!h) return null; if (tab === 'club') return null; /* v330: o Clube abre sempre (tem a aba Troféus, do nível 1); Resumo, Estádio e Instalações ficam com cadeado até ao nível 6 */ var f = G.featOf(tab); return f && !G.featOpen(h, f.k) ? f : null; }
  function tzOf(tab) { for (var i = 0; i < TZ_ORDER.length; i++) if (TZ[TZ_ORDER[i]].tabs.indexOf(tab) >= 0) return TZ_ORDER[i]; return null; }
  function tzOpen(h, z) { return !TZ_FEAT[z] || G.featOpen(h, TZ_FEAT[z]); }
  function tzSeen(h, z) { return !!(h.tzOld || (h.tz && h.tz[z])); }
  function tzVisible(el) { if (!el) return false; var r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(el).visibility !== 'hidden'; }
  function tzTarget(sel) { if (!sel) return null; var l = document.querySelectorAll(sel); for (var i = 0; i < l.length; i++) if (tzVisible(l[i]) && !l[i].closest('.tzov')) return l[i]; return null; }
  var tzTimer = 0;
  window.misterTz = { end: function () { endTurn(); }, cur: function () { return U.tz; }, h: function () { return H(); } };
  function tzClose() { clearInterval(tzTimer); tzTimer = 0; U.tz = null; document.querySelectorAll('.tzov').forEach(function (o) { o.remove(); }); }
  function tzPlace() {
    var o = document.querySelector('.tzov'), T = U.tz; if (!o || !T) return;
    var st = T.steps[T.i], el = tzTarget(st && st.sel), sp = o.querySelector('.tz-spot'), card = o.querySelector('.tz-card'), W = innerWidth, H_ = innerHeight, pos = 'c';
    if (el) {
      var r = el.getBoundingClientRect();
      if ((r.bottom < 70 || r.top > H_ - 60) && !T.scrolled) { T.scrolled = 1; try { el.scrollIntoView({ block: 'center', behavior: 'auto' }); } catch (e) {} r = el.getBoundingClientRect(); }
      var pad = 6, x = Math.max(4, r.left - pad), y = Math.max(4, r.top - pad), w = Math.min(W - 8 - x, r.width + pad * 2), h2 = Math.min(H_ - 8 - y, r.height + pad * 2);
      sp.style.cssText = 'display:block;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h2 + 'px';
      var cy = y + h2 / 2, cx = x + w / 2;
      if (W > H_ * 1.15) pos = cx < W / 2 ? 'r' : 'l'; else pos = cy < H_ / 2 ? 'b' : 't';
      o.classList.add('hasspot');
    } else { sp.style.display = 'none'; o.classList.remove('hasspot'); if (W > H_ * 1.15) pos = 'r'; } // v168: em horizontal o cartão sem alvo vai para a direita, não tapa o menu lateral
    card.classList.remove('tzc', 'tzb', 'tzt', 'tzl', 'tzr'); card.classList.add('tz' + pos);
  }
  function tzRender() {
    var T = U.tz, o = document.querySelector('.tzov'); if (!T) return;
    var st = T.steps[T.i], n = T.steps.length, last = T.i === n - 1, first = T.i === 0, z = TZ[T.z] || {}, f = T.feat;
    var kick = (T.mode === 'unlock' ? 'Nível ' + f.lv + ' de treinador' : T.mode === 'locked' ? '🔒 Nível ' + f.lv + ' de treinador' : esc(z.t)) + (n > 1 ? ' · ' + (T.i + 1) + '/' + n : '');
    var dots = n > 1 ? '<div class="tz-dots" aria-hidden="true">' + T.steps.map(function (s, i) { return '<i class="' + (i < T.i ? 'done' : i === T.i ? 'on' : '') + '"></i>'; }).join('') + '</div>' : '';
    var btns;
    if (T.mode === 'unlock') btns = '<button data-act="lvok">Mais tarde</button><button class="pri" data-act="lvgo" data-t="' + f.tabs[0] + '">Abrir ' + esc(f.n) + ' ▶</button>';
    else if (T.mode === 'locked') btns = '<button data-act="lvinfo">Como subir de nível</button><button class="pri" data-act="tzdone">Entendido</button>';
    else btns = (last ? '' : '<button class="tz-sk" data-act="tzskip">Saltar</button>') + '<span class="grow"></span>' + (first ? '' : '<button data-act="tzprev">‹ Anterior</button>') + '<button class="pri" data-act="' + (last ? 'tzdone' : 'tznext') + '">' + (last ? (T.mode === 'review' ? 'Fechar' : 'Entendi ✓') : 'Seguinte ›') + '</button>';
    var html = '<div class="tz-top"><span class="tz-kick">' + kick + '</span>' + (T.mode === 'first' ? '<button class="tz-x" data-act="tzskip" aria-label="Saltar tutorial">✕</button>' : T.mode === 'unlock' ? '<button class="tz-x" data-act="lvok" aria-label="Mais tarde">✕</button>' : '<button class="tz-x" data-act="tzdone" aria-label="Fechar">✕</button>') + '</div>' +
      '<div class="tz-hd"><span class="tz-ic" aria-hidden="true">' + (T.mode === 'locked' ? '🔒' : st.ic) + '</span><h3 id="tz-t">' + (T.mode === 'unlock' ? 'Desbloqueaste: ' + f.ic + ' ' + esc(f.n) : esc(st.t)) + '</h3></div>' +
      '<p class="tz-tx">' + st.x + '</p>' + (st.tip ? '<p class="tz-tip">💡 ' + st.tip + '</p>' : '') + dots +
      (T.mode === 'first' && first && T.all > 1 ? '<button class="tz-all" data-act="tzall">Já sei jogar: saltar todos os tutoriais</button>' : '') +
      '<div class="tz-btns">' + btns + '</div>';
    var card = o.querySelector('.tz-card'); card.innerHTML = html; card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    T.scrolled = 0; tzPlace();
    var b = card.querySelector('.pri'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {}
  }
  function tzOpenUI(T) {
    closeOv(); tzClose(); U.tz = T;
    document.body.insertAdjacentHTML('beforeend', '<div class="ov tzov" role="dialog" aria-modal="true" aria-labelledby="tz-t"><div class="tz-spot"></div><div class="tz-card"></div></div>');
    tzRender();
    tzTimer = setInterval(function () { if (!document.querySelector('.tzov') || U.screen === 'handover' || U.screen === 'title') { tzClose(); return; } tzPlace(); }, 300);
  }
  // modo: 'first' (primeira vez que entras na zona), 'review' (Ajuda), 'unlock' (nível novo), 'locked' (função ainda fechada)
  function showTz(z, mode, tab) {
    var h = H(), Z = TZ[z], steps = Z.s, feat = null;
    if (mode === 'unlock' || mode === 'locked') { feat = featK(TZ_FEAT[z] || z); var onlT = mode === 'locked' && tab === 'online'; steps = [{ ic: onlT ? '📡' : feat.ic, t: onlT ? 'Torneios online' : Z.t, x: mode === 'locked' && tab === 'club' ? '<span>Resumo, Estádio e Instalações abrem no nível ' + feat.lv + ' de treinador (estás no ' + G.coachLv(h) + '). Os troféus já estão abertos.</span>' : mode === 'locked' ? '<span>Abre no nível ' + feat.lv + ' de treinador (estás no ' + G.coachLv(h) + ').</span> <span>' + (onlT ? 'Compete com outros treinadores em taças e campeonatos.' : Z.s[0].x) + '</span>' : 'Quando entrares pela primeira vez, mostro-te como funciona, passo a passo. ' + Z.s[0].x }]; }
    if (U.mundo && z === 'youth' && (mode === 'first' || mode === 'review')) steps = Z.s.slice(0, 1).concat([{ ic: '🎒', t: 'Torneio Jovem', x: 'Os teus jovens jogam todos os dias! O <b>Torneio Jovem</b> tem 4 jogos curtos contra equipas jovens. Cada jovem que joga ganha <b>+1 ponto de evolução</b>, e mais 1 se marcar, assistir ou for o homem do jogo. Há limites por dia, semana e mês, e nunca passam o potencial do jogador, por isso aproveita todos os dias. Os pontos gastam-se em <b>Treinos</b>. Começa já o primeiro torneio, no Painel ou aqui na Academia.' }], Z.s.slice(1)); // v201: o tutorial da Academia explica o Torneio Jovem desde o 1.º dia
    if (mode === 'first') { h.tz = h.tz || {}; h.tz[z] = 1; autosaveSoon(); }
    var all = TZ_ORDER.filter(function (k) { return tzOpen(h, k) && !tzSeen(h, k); }).length;
    tzOpenUI({ z: z, i: 0, mode: mode, steps: steps, feat: feat, all: all });
  }
  function tzOfFeat(k) { for (var i = 0; i < TZ_ORDER.length; i++) if (TZ_FEAT[TZ_ORDER[i]] === k) return TZ_ORDER[i]; return 'home'; }
  // v236: entrada imersiva. Na 1.ª vez de cada treinador numa carreira nova (sem tutoriais já vistos), antes do tutorial: túnel escuro, luz do estádio, boas-vindas do presidente. Toque ou Enter salta; no fim abre o tutorial.
  function entrada() {
    var h = H(), c = myClub(); if (!h || !c || h.ent || h.tzOld || (h.tz && Object.keys(h.tz).length) || h.lvAll || document.querySelector('.entov')) return;
    h.ent = 1; autosaveSoon();
    G.ensureBoard(h); var P = h.board.pres, obj = c._obj || G.objective(c), col = COLORS[h.color % 8];
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.body.insertAdjacentHTML('beforeend', '<div class="entov' + (reduce ? ' ent-r' : '') + '" data-act="entend" role="dialog" aria-label="Entrada no clube" style="--hc:' + col + '">' +
      '<div class="ent-tun"></div><div class="ent-lights"><i></i><i></i><i></i><i></i></div><div class="ent-pitch"></div>' +
      '<div class="ent-t1">O túnel do estádio…</div>' +
      '<div class="ent-t2"><div class="ent-crest">' + crest(c, 76) + '</div><div class="ent-club">' + esc(c.name) + '</div><div class="ent-stad">🏟️ ' + esc(c.stad + (c.city ? ', ' + c.city : '')) + ' · ' + c.cap.toLocaleString('pt-PT') + ' lugares</div></div>' +
      '<div class="ent-t3"><div class="ent-w">Bem-vindo, <b>' + esc(h.name) + '</b></div><div class="ent-p">O presidente <b>' + esc(P.fn + ' ' + P.ln) + '</b> espera por ti.</div><div class="ent-o">Objetivo: ' + esc(obj.txt) + '</div><button class="pri ent-go" data-act="entend">Começar ▶</button></div>' +
      '<button class="ent-skip" data-act="entend" aria-label="Saltar introdução">Saltar ⏭</button></div>');
    try { if (window.MisterSom && MisterSom.play) MisterSom.play('notif'); } catch (e) { }
  }
  function entradaFim() {
    var o = document.querySelector('.entov'); if (!o) return;
    o.classList.add('ent-out'); setTimeout(function () { o.remove(); render(); }, reduce0() ? 0 : 350);
  }
  function reduce0() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function tzAuto() {
    var s = S(), h = H(); if (!s || !h || U.screen !== 'game' || U.wmode || h.lvAll || document.querySelector('.ov, .sgov, .rvov, .ycov, .entov')) return false;
    var z = tzOf(U.tab); if (!z || tzSeen(h, z) || !tzOpen(h, z)) return false;
    showTz(z, 'first'); return true;
  }
  function tzLive() {
    var s = S(), h = H(), L = U.live; if (!s || !h || !L || L.started || U.screen !== 'match' || h.lvAll || document.querySelector('.ov') || tzSeen(h, 'live')) return;
    if (L.yt && L.ytm === 'wait') return;
    showTz('live', 'first');
  }
  function tzAct(a) {
    var T = U.tz; if (!T) return;
    if (a === 'tznext' && T.i < T.steps.length - 1) { T.i++; tzRender(); }
    else if (a === 'tzprev' && T.i > 0) { T.i--; tzRender(); }
    else { if (a === 'tzdone' && T.mode === 'first') bonusTz(T.z); tzClose(); if (a === 'tzall') { var h = H(); h.tz = h.tz || {}; TZ_ORDER.forEach(function (k) { h.tz[k] = 1; }); autosaveSoon(); toast('Tutoriais saltados. Podes revê-los em Ajuda.'); } if (U.screen !== 'match') render(); }
  }
  document.addEventListener('keydown', function (e) { if (!document.querySelector('.tzov')) return; if (e.key === 'ArrowRight' || e.key === 'Enter') { var b = document.querySelector('.tzov .pri'); if (b) { e.preventDefault(); e.stopImmediatePropagation(); b.click(); } } else if (e.key === 'ArrowLeft') { var p = document.querySelector('.tzov [data-act=tzprev]'); if (p) { e.preventDefault(); p.click(); } } else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); tzAct('tzdone'); } }, true);
  window.addEventListener('resize', function () { if (document.querySelector('.tzov')) tzPlace(); });
  // v161: bónus de boas-vindas. 40 Ouro ao acabar o tutorial a sério (chegar ao fim de pelo menos 3 zonas; saltar não conta); 60 Ouro 7 dias reais e 10 jornadas no Modo Online depois.
  // Quem paga é só o servidor (functions/bonus.js, uma vez por conta); aqui só se pede e se mostra o resultado.
  var BONUS = { st: null, busy: false, tried: false };
  function bonusTz(z) {
    var h = H(); if (!h || h.bonusA) return; // v183: não depende da Loja estar visível
    h.tzd = h.tzd || {}; h.tzd[z] = 1; autosaveSoon();
    if (Object.keys(h.tzd).length >= 3) bonusPedir('a');
  }
  // tutorial acabado sem conta ou sem rede: volta a pedir os 40 Ouro quando houver conta (no máx. 1 vez por minuto)
  function bonusRetomar() {
    var h = S() && S().humans && H(); if (!h || h.bonusA || !h.tzd || Object.keys(h.tzd).length < 3 || !shopRemote() || BONUS.busy || Date.now() - (BONUS.ret || 0) < 60000) return;
    BONUS.ret = Date.now(); bonusPedir('a');
  }
  function bonusPedir(parte) {
    var A = AUTH(); if (!LOJA || !A || !A.bonus || !shopRemote() || BONUS.busy) return; // v203: sem loja não se pede nem se mostra Ouro
    BONUS.busy = true;
    A.bonus.tutorial(parte).then(function (r) {
      BONUS.st = r; if (r.gold != null) SHOP.bal = r.gold;
      if (parte === 'a' && r.estado !== 'cedo') { var h = H(); if (h) { h.bonusA = 1; autosaveSoon(); } }
      if (r.estado === 'creditado') toast('🪙 Bónus de boas-vindas: +' + r.ouro + ' Ouro Mister na tua conta!');
      else if (parte === 'a' && r.estado === 'negado') toast('Esta instalação já deu o bónus de boas-vindas a 2 contas.', true);
    }, function () {}).then(function () { BONUS.busy = false; if (U.tab === 'shop') render(); });
  }
  // uma vez por sessão, com conta: vê se já pode receber a 2.ª parte
  function bonusVer() { if (!LOJA || BONUS.tried || !shopRemote()) return; BONUS.tried = true; bonusPedir('b'); }
  // v183: Ouro grátis por login diário (sequência) e por conquistas. Quem paga é só o servidor (functions/ouro-diario.js); aqui só se pede e se mostra.
  // Não depende da Loja: o Ouro vai para a carteira da conta mesmo com a Loja escondida (FEATURES.shop = false).
  var OURO = { st: null, busy: false, ts: 0, dia: '', tsC: 0 };
  var OURO_CQ = [['liga', '🏆', 'Primeiro título de liga', 25], ['taca', '🥇', 'Ganhar uma taça', 15], ['subida', '⬆️', 'Subir de divisão', 20], ['invicta', '🛡️', 'Época invicta na liga', 30], ['bola', '⚽', 'Bola de Ouro com um jogador teu', 30], ['epocas10', '📅', '10 épocas no mesmo jogo', 40], ['europeu', '🌍', 'Título europeu', 100]];
  // só o treinador deste aparelho, com conta Google: a solo (1 treinador) ou o teu lugar no jogo online; hotseat e Modo Online ficam de fora
  function ouroDono(i) { var s = S(); return !!(LOJA && s && s.humans && s.humans[i] && !s.mundo && shopRemote() && (s.online ? ON.slot === i : s.humans.length === 1)); }
  function ouroTick() {
    var A = AUTH(); if (!A || !A.bonus || !A.bonus.login || OURO.busy || !S() || !S().humans || !ouroDono(S().turn)) return;
    var now = Date.now(), h = H(), pend = (h.ouroEv || []).filter(function (id) { return (h.ouroOk || []).indexOf(id) < 0; });
    var preciso = !OURO.hoje || OURO.dia !== new Date().toISOString().slice(0, 10), id = pend[0];
    if (preciso && now - OURO.ts > 10 * 60000) { OURO.ts = now; OURO.busy = true;
      A.bonus.login().then(function (r) {
        OURO.st = r; if (r.gold != null) SHOP.bal = r.gold;
        if (r.estado === 'aparelho') OURO.ts = now + 50 * 60000; // volta a tentar daqui a ~1 h
        if (r.estado === 'creditado' || r.estado === 'ja' || r.estado === 'sem-ouro') { OURO.hoje = true; OURO.dia = new Date().toISOString().slice(0, 10); }
        if (r.estado === 'creditado') toast('🪙 Login diário: +' + r.g + ' Ouro Mister (dia ' + r.seq + ' de 30)' + (r.seq === 30 ? ' 🎉' : r.seq % 7 === 0 ? ' 🎉' : '') + '.');
      }, function () {}).then(function () { OURO.busy = false; if (U.tab === 'shop' || U.tab === 'help') render(); });
      return;
    }
    if (id && now - OURO.tsC > 60000) { OURO.tsC = now; OURO.busy = true;
      A.bonus.conquista(id).then(function (r) {
        if (r.gold != null) SHOP.bal = r.gold;
        if (r.estado === 'sem-a' || r.estado === 'aparelho') return;
        if (r.completo) { h.ouroOk = (h.ouroOk || []).concat(id); h.ouroEv = (h.ouroEv || []).filter(function (x) { return x !== id; }); autosaveSoon(); }
        if (r.g > 0) toast('🪙 Conquista: +' + r.g + ' Ouro Mister' + (r.completo ? '' : ' (o resto chega nos próximos dias: limite de 40 Ouro por semana)') + '.');
        else if (r.estado === 'adiado') OURO.tsC = now + 30 * 60000; // limite semanal cheio: volta a tentar mais tarde
      }, function () {}).then(function () { OURO.busy = false; if (U.tab === 'shop' || U.tab === 'help') render(); });
    }
  }
  function ouroCard() {
    var h = H(), r = OURO.st, ok = h && h.ouroOk || [], ev = h && h.ouroEv || [];
    var seq = r && r.seq ? r.seq : 0, px = r && r.proximo ? r.proximo : null;
    var topo = !shopRemote() ? 'Entra com a conta Google (menu → Conta) para receber Ouro Mister grátis todos os dias e com as conquistas.'
      : !r || r.estado === 'sem-a' ? 'Acaba o tutorial com a tua conta para começares a receber Ouro grátis.'
      : '🔥 Sequência: <b>' + seq + '</b> dia' + (seq === 1 ? '' : 's') + ' seguido' + (seq === 1 ? '' : 's') + '. ' + (r.estado === 'sem-ouro' ? 'O limite de 40 Ouro por semana está cheio: hoje não pagou Ouro, mas o dia conta para a sequência.' : r.estado === 'aparelho' ? 'Este aparelho já recebeu o login diário de 2 contas hoje, por isso hoje não conta aqui.' : r.hoje ? 'O Ouro de hoje já está na tua conta.' : 'Entra todos os dias: o prémio de hoje espera por ti.') + (px ? ' Próximo prémio especial: <b>' + px.ouro + ' Ouro</b> no dia ' + px.dia + ' (' + (px.faltam <= 1 ? 'é já a seguir' : 'faltam ' + px.faltam + ' dias') + ').' : '');
    var lista = OURO_CQ.map(function (c) { var f = ok.indexOf(c[0]) >= 0, p = !f && ev.indexOf(c[0]) >= 0; return '<div class="todo2"><span>' + (f ? '✅' : p ? '⏳' : c[1]) + '</span><span class="grow"><b>' + c[2] + '</b></span><span class="dim">' + (f ? 'recebido' : p ? 'a receber…' : '+' + c[3] + ' Ouro') + '</span></div>'; }).join('');
    return '<div class="panel"><h3>Ouro grátis</h3><div class="dim" style="margin:0 0 8px">' + topo + '</div>' +
      '<div class="dim" style="margin:0 0 8px">Login diário: 1 Ouro por dia, 6 ao 7.º dia seguido e +20 ao 30.º. Se falhares um dia, a sequência recomeça. Máximo de 40 Ouro por semana (login e conquistas) e 1.000 Ouro grátis em 50 dias. As conquistas dão Ouro uma só vez.</div>' + lista + '</div>';
  }
  function bonusCard() {
    var r = BONUS.st; if (!LOJA || !shopRemote() || !r || r.estado === 'sem-a') return '';
    var t = r.estado === 'ja' || (r.a && r.b) ? '✅ Já recebeste os 100 Ouro de boas-vindas.' : r.estado === 'retido' ? '⏳ Os 60 Ouro da 2.ª parte estão em revisão. Não tens de fazer nada.' : r.estado === 'recusado' ? 'A 2.ª parte do bónus não foi atribuída.' :
      '✅ 40 Ouro recebidos. Os outros <b>60 Ouro</b> chegam depois de <b>' + (r.diasMax || 7) + ' dias</b> (' + (r.dias || 0) + '/' + (r.diasMax || 7) + ') e <b>' + (r.jornadasMax || 10) + ' jornadas no Modo Online</b> (' + (r.jornadas || 0) + '/' + (r.jornadasMax || 10) + ').';
    return '<p class="nx-sub">🎁 ' + t + '</p>';
  }
  function lvProg(h) { var L = G.coachLv(h), a = G.lvXp(L), b = G.lvXp(L + 1), x = h.xp || 0; return L >= G.LV_MAX ? { L: L, pct: 100, txt: 'nível máximo' } : { L: L, pct: Math.max(0, Math.min(100, Math.round((x - a) / (b - a) * 100))), txt: Math.floor(x - a) + ' / ' + (b - a) + ' XP' }; }
  function tabHelp(m) {
    var h = H(), p = lvProg(h), nv = TZ_ORDER.filter(function (z) { return tzOpen(h, z) && !tzSeen(h, z); }).length;
    m.innerHTML = '<div class="panel lvpan todo2" data-act="tab" data-t="coach"><span class="lvbig">⭐ ' + p.L + '</span><span class="grow"><b>Nível de treinador</b><div class="lvbar"><i style="width:' + p.pct + '%"></i></div><span class="dim">' + p.txt + ' · abre o menu 👔 Treinador para ver os níveis, as skills e o contrato</span></span><span class="dim">›</span></div>' +
      (LOJA ? ouroCard() : '') + '<div class="panel"><h3>Tutoriais</h3><p class="dim" style="margin:0 0 8px">Cada zona do jogo tem um tutorial curto, passo a passo, que abre na primeira vez que lá entras. <span>' + (h.lvAll ? 'Neste jogo tens todas as funções abertas.' : 'Cada nível de treinador até ao 10 abre uma função nova.') + '</span> <span>Revê aqui o que quiseres.</span></p>' +
      TZ_ORDER.map(function (z) { var op = tzOpen(h, z), f = TZ_FEAT[z] ? featK(TZ_FEAT[z]) : null; return '<div class="todo2' + (op ? '' : ' lkrow') + '" data-act="tut" data-k="' + z + '"><span>' + (op ? TZ[z].ic : '🔒') + '</span><span class="grow"><b>' + esc(TZ[z].t) + '</b> <span class="dim">· ' + TZ[z].s.length + (TZ[z].s.length === 1 ? ' passo' : ' passos') + (op ? (tzSeen(h, z) ? ' · visto' : ' · novo') : ' · abre no nível ' + f.lv) + '</span></span><span class="dim">›</span></div>'; }).join('') +
      '<div class="row" style="margin-top:8px"><span class="grow"></span><button class="sm" data-act="tzreset">Rever todos desde o início</button></div></div>' + faqPanel();
  }
  // v167: suporte e FAQ curta (textos da Carla). Nunca prometer reembolsos nem prazos; quem decide reembolsos é a Google Play.
  var SUP_EMAIL = 'nisartspt@gmail.com';
  function faqPanel() {
    var Q = [
      ['Perdi o meu jogo / mudei de telemóvel', 'Se entraste com Google, o jogo está na tua conta: entra com a mesma conta no outro aparelho. Sem conta, o jogo só existe nesse aparelho e não o conseguimos recuperar. Para o proteger, entra com Google (Opções → Conta).'],
      ['Comprei Ouro e não chegou', 'Abre a Loja com internet e espera um minuto: as compras por creditar são recuperadas sozinhas. Se continuar sem Ouro, escreve-nos com o número da encomenda do Google Play (GPA.xxxx-xxxx-xxxx-xxxxx).'],
      ['Como peço um reembolso?', 'As compras são feitas pela Google Play, por isso os reembolsos pedem-se à Google (play.google.com/store/account/orderhistory). A Google decide. Se uma compra for reembolsada, o Ouro dessa compra pode ser retirado.'],
      ['O que é o Ouro Mister?', 'É a moeda especial do jogo. Podes ganhá-la de graça (1 Ouro por dia ao ver um anúncio opcional, bónus de boas-vindas) e a Loja mostra o que cada compra dá. Não tem valor fora do jogo.'],
      ['Como denuncio um nome?', 'Usa o botão ⚑ junto ao nome. Os nomes inadequados são revistos e, se for caso disso, trocados.'],
      ['Como apago a conta e os dados?', 'Opções → Conta → Apagar conta, ou na página apagar-conta.html. Apaga a conta e os dados associados; podemos guardar registos antiabuso (por exemplo, de compras e denúncias) até 12 meses.'],
      ['Idade mínima e privacidade', 'A idade mínima é 13 anos (ou a do teu país, se for superior). ' + (LOJA ? 'Menores de 18 anos só podem fazer compras com autorização dos pais. ' : '') + 'A classificação etária do jogo é a que consta na ficha da Google Play. Lê a Política de privacidade e os Termos abaixo.']
    ];
    if (!LOJA) Q = Q.filter(function (x) { return !/Ouro|reembolso/i.test(x[0]); }); // v183: sem loja não há compras nem Ouro
    return '<div class="panel" id="faqp"><h3>Suporte e perguntas frequentes</h3>' +
      Q.map(function (x) { return '<details class="faqd" style="margin:4px 0"><summary><b>' + esc(x[0]) + '</b></summary><p class="dim" style="margin:6px 0 4px">' + esc(x[1]) + '</p></details>'; }).join('') +
      '<p style="margin:10px 0 4px">Precisas de ajuda? Escreve para <a href="mailto:' + SUP_EMAIL + '?subject=Mister%20-%20suporte">' + SUP_EMAIL + '</a> (indica a versão ' + APP_V + ').</p>' +
      '<p class="dim" style="margin:0"><a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade</a> · <a href="termos.html" target="_blank" rel="noopener">Termos de utilização</a> · <a href="apagar-conta.html" target="_blank" rel="noopener">Apagar conta</a></p></div>';
  }
  // ---------- v49: menu Treinador (nível, skills com barras e contrato) ----------
  function skBg(r) { var g = '#1c2433', A = r >= 50 ? '#d9b865' : '#3d8fd1', a = Math.min(r, 50), b = Math.max(r, 50);
    return 'linear-gradient(90deg,' + g + ' 0,' + g + ' ' + a + '%,' + A + ' ' + a + '%,' + A + ' ' + b + '%,' + g + ' ' + b + '%,' + g + ' 100%),linear-gradient(90deg,transparent calc(50% - 1px),#8f9bb2 calc(50% - 1px),#8f9bb2 calc(50% + 1px),transparent calc(50% + 1px))'; }
  function skSideTxt(h, d, side, v) { return d[side].f(G.skSide(h, d.k, side, v)); }
  function skRow(h, d) {
    var open = G.skOpen(h, d.k), cur = G.skVal(h, d.k), v = U.skd && U.skd[d.k] != null ? U.skd[d.k] : cur, wt = G.skWait(h, d.k), lockT = open && wt > 0;
    var r = (v + 100) / 2;
    return '<div class="skrow' + (open ? '' : ' lkrow') + '" data-sk="' + d.k + '"><div class="row skhd"><b>' + (open ? d.ic : '🔒') + ' ' + esc(d.n) + '</b><span class="dim grow">' + esc(d.d) + '</span>' +
      (open ? (lockT ? '<span class="dim sm2">⏳ ' + wt + ' sem.</span>' : v !== cur ? '<span class="acc sm2">por guardar</span>' : '') : '<span class="dim sm2">abre no nível ' + d.lv + '</span>') + '</div>' +
      '<div class="skbar"><span class="skl"><i>' + d.L.ic + '</i>' + esc(d.L.n) + '<small>' + (100 - r) + '%</small></span>' +
      '<input type="range" class="skr" data-skr="' + d.k + '" min="-100" max="100" step="10" value="' + v + '"' + (open && !lockT ? '' : ' disabled') + ' style="--bg:' + skBg(r) + '">' +
      '<span class="skr2"><i>' + d.R.ic + '</i>' + esc(d.R.n) + '<small>' + r + '%</small></span></div>' +
      '<div class="skfx"><span>◀ ' + skSideTxt(h, d, 'L', v) + '</span><span>' + skSideTxt(h, d, 'R', v) + ' ▶</span></div></div>';
  }
  function coachLevelsTxt(h) { // v301: lista dos níveis para o «?» (texto simples, uma linha por nível)
    var L = G.coachLv(h), rows = [];
    for (var n = 2; n <= 10; n++) {
      var f = G.FEAT.filter(function (x) { return x.lv === n; })[0], sk = G.SK.filter(function (x) { return x.lv === n; });
      var got = h.lvAll || L >= n, what = (f ? f.ic + ' ' + esc(f.n) : '') + sk.map(function (x) { return (f ? ' + ' : '') + 'barra ' + x.ic + ' ' + esc(x.n); }).join('');
      rows.push((got ? '✓ ' : '🔒 ') + '<b>' + n + '</b>: ' + what);
    }
    rows.push((L >= G.LV_MAX ? '✓ ' : '') + '<b>11–' + G.LV_MAX + '</b>: cada nível aumenta a força das barras e os efeitos do nível (moral, pedidos, salários)');
    return rows.join('<br>');
  }
  function tabCoach(m) {
    var h = H(), c = myClub(), p = lvProg(h), T = G.ctEnsure(h), B = h.board || { conf: 50 }, s = S(), sub = U.cSub || 'sk';
    if (['sk', 'inv', 'ct'].indexOf(sub) < 0) sub = 'sk';
    var nx = G.FEAT.filter(function (f) { return !G.featOpen(h, f.k); })[0], nsk = G.SK.filter(function (x) { return !G.skOpen(h, x.k); })[0];
    var amp = Math.round(G.skAmp(h) * 100), dirty = U.skd && Object.keys(U.skd).some(function (k) { return U.skd[k] !== G.skVal(h, k); });
    var yrs = T.cy - s.season, base = G.coachBase(h), used = T.act === s.season, R = h.rwq ? h.rwq.length : 0, pend = G.pzInfo(h).pend || 0;
    var tabs = [['sk', 'Skills', '🎚️', dirty ? '!' : 0], ['inv', 'Inventário', '🎒', R + pend], ['ct', 'Contrato', '📝', 0]];
    var body = '';
    if (sub === 'sk') body = '<div class="panel"><div class="row"><h3 class="grow" style="margin:0">Skills do treinador</h3>' + (dirty ? '<button class="sm" data-act="skreset">Desfazer</button><button class="pri sm" data-act="sksave">Guardar</button>' : '') + '</div>' +
      G.SK.map(function (d) { return skRow(h, d); }).join('') + '</div>' + lvRecent(h);
    else if (sub === 'inv') body = invPanel(h) + pzPanel(h);
    else body = '<div class="panel"><h3>Contrato</h3>' +
      '<div class="ckv"><span>Salário</span><b>' + money(T.w) + '/sem.</b></div><div class="ckv"><span>Termina</span><b>Junho de ' + (T.cy + 1) + (yrs <= 0 ? ' (esta época)' : '') + '</b></div><div class="ckv"><span>No clube desde</span><b>' + T.since + '/' + String(T.since + 1).slice(2) + '</b></div><div class="ckv"><span>Salário de mercado para o teu nível</span><b>' + money(base) + '/sem.</b></div><div class="ckv"><span>Ganhos na carreira</span><b>' + money(T.earn) + '</b></div>' + (T.bon ? '<div class="ckv"><span>dos quais prémios por títulos</span><b>' + money(T.bon) + '</b></div>' : '') +
      '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">' +
      '<button class="sm" data-act="ctact" data-k="raise"' + (used ? ' disabled' : '') + '>Pedir aumento</button>' +
      '<button class="sm" data-act="ctact" data-k="cut"' + (used ? ' disabled' : '') + '>Abdicar de 20%</button>' +
      '<button class="sm" data-act="ctact" data-k="renew"' + (yrs > 1 ? ' disabled' : '') + '>Renovar contrato</button></div></div>';
    m.innerHTML =
      '<div class="panel lvpan coachhd"><div class="row"><span class="lvbig">⭐ ' + p.L + '</span><div class="grow"><b>' + esc(h.name) + '</b> <span class="dim">· treinador do ' + esc(c.name) + '</span><div class="lvbar"><i style="width:' + p.pct + '%"></i></div><span class="dim">' + p.txt + (nx ? ' · próxima função: ' + nx.ic + ' ' + esc(nx.n) + ' no nível ' + nx.lv : nsk ? ' · próxima barra: ' + nsk.ic + ' ' + esc(nsk.n) + ' no nível ' + nsk.lv : '') + '</span></div></div>' +
      '<div class="cstats"><span><small>Força das barras</small><b>' + amp + '%</b></span><span><small>Salário</small><b>' + money(T.w) + '/sem.</b></span><span><small>Contrato até</small><b>' + (T.cy + 1) + '</b></span><span><small>Confiança da direção</small><b>' + Math.round(B.conf) + '%</b></span></div></div>' +
      '<div class="nx">' + nxTabs('csub', sub, tabs).replace('class="nx-tabs"', 'class="nx-tabs t3"') + '</div><div class="csub-body">' + body + '</div>';
  }
  function lvRecent(h) {
    var src = (h.xpl || []).slice(0, 8); if (!src.length) return '';
    return '<div class="panel"><h3>Experiência recente</h3><div class="dim">' + src.map(function (x) { return '+' + String(x.v).replace('.', ',') + ' ' + esc(x.t) + ' <span style="opacity:.7">(' + G.weekDate(Math.floor(x.w / 60), x.w % 60) + ')</span>'; }).join('<br>') + '</div></div>';
  }
  function skLive(k, v) {
    var h = H(), d = G.SK.filter(function (x) { return x.k === k; })[0], row = document.querySelector('.skrow[data-sk="' + k + '"]'); if (!row || !d) return;
    var r = (v + 100) / 2, sm = row.querySelectorAll('.skbar small'), fx = row.querySelectorAll('.skfx span'), inp = row.querySelector('input');
    sm[0].textContent = (100 - r) + '%'; sm[1].textContent = r + '%'; inp.style.setProperty('--bg', skBg(r));
    fx[0].textContent = '◀ ' + skSideTxt(h, d, 'L', v); fx[1].textContent = skSideTxt(h, d, 'R', v) + ' ▶';
  }
  function localYmdUI() { var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function lvPopups() {
    var s = S(); if (!s || U.screen !== 'game' || U.wmode || document.querySelector('.ov')) return;
    var h = H(); if (!h) return;
    h.tut = h.tut || {};
    while (h.lvq && h.lvq.length) {
      var L = h.lvq[0], f = G.FEAT.filter(function (x) { return x.lv === L; })[0];
      if (f && !h.lvAll) { h.tut[f.k] = 1; return showTz(tzOfFeat(f.k), 'unlock'); }
      h.lvq.shift(); toast('⭐ Subiste ao nível ' + L + ' de treinador! Os jogadores confiam mais em ti.');
    }
    if (G.ycCur(h)) { return showYc(); }
    if (G.rwCur(h)) { return showRw(); }
    if (evWinCur(h)) { return showEvWin(evWinCur(h)); } // v301: cofre de evento ganho: animação + Abrir / Inventário
    var pzk = localYmdUI(); if (U.pzS !== S() || U.pzD !== pzk) { U.pzS = S(); U.pzD = pzk; G.pzStreak(S().turn); } // v202: uma vez por dia e por mundo (cada chamada contava como ação no Modo Online)
    if (G.pzCur(h)) { return showPz(); }
    tzAuto();
  }
  // ---------- v54: celebração de contratação (carta animada com faíscas) ----------
  var SGA_OUT = ['REM', 'PAS', 'DES', 'TÉC', 'VEL', 'FÍS'], SGA_GK = ['REF', 'MÃO', 'SAÍ', 'PAS', 'AGI', 'FÍS'];
  var SG_COL = [['#ffffff', '#c9d2e0', '#f0d98f'], ['#bfe0ff', '#3f93ee', '#ffffff'], ['#e7d0ff', '#a05ef2', '#ffd6ff'], ['#fff1bf', '#e9a62a', '#ffffff'], ['#ffd0c2', '#e8352c', '#ffb000']];
  function sgPopups() {
    var s = S(); if (!s || U.screen !== 'game' || U.wmode || document.querySelector('.sgov, .rvov')) return;
    if (ON.code && s.turn !== ON.slot) return;
    var hs = s.humans[s.turn]; if (!hs || !hs.sgq || !hs.sgq.length) return; // v202: sem fila não chama G.sgTake (no Modo Online cada chamada ia para a lista de ações e enchia as 200 da jornada só com renders)
    var id = G.sgTake(s.turn); if (id == null) return;
    var p = s.players[id]; autosaveSoon();
    plAnim(p, p.trial ? 'trial' : 'sign'); // v72: a mesma animação lenta da raridade
  }
  // v72: todas as animações de jogadores (contratação, experiência, carta de recompensa) usam a sequência da raridade
  function plAnim(p, kind) { var r = rarI(p); rvAnim(p, r, kind); }
  function celebrate(p, kind) {
    var old = document.querySelector('.sgov'); if (old) old.remove();
    var c = myClub(), r = G.rarOf(p), known = rarI(p) >= 0, rr = known ? r : 0, at = G.attrs(p), lb = p.pos === 'GK' ? SGA_GK : SGA_OUT;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hd = kind === 'reveal' ? (rr ? '✨ É ' + G.RAR[rr].n + '!' : '🔍 É Comum') : kind === 'card' ? '🃏 Carta de jogador' : kind === 'trial' ? '🧪 Chegou à experiência' : '🎉 Novo reforço!';
    var sub = kind === 'trial' ? '3 meses à experiência no ' + c.name : p.yth ? 'Academia · ' + G.ESC[G.escOf(p)].n + ' do ' + c.name : 'Já está no plantel do ' + c.name;
    var fx = '';
    if (!reduce) {
      var col = SG_COL[rr], n = 26 + rr * 8, waves = rr >= 3 ? 3 : 2;
      for (var w = 0; w < waves; w++) for (var i = 0; i < n; i++) {
        var a = Math.round(360 * i / n + Math.random() * 14), d = Math.round(150 + Math.random() * Math.min(260, innerWidth * 0.45) + rr * 12), t = (0.45 + w * 0.75 + Math.random() * 0.18).toFixed(2), sz = (3 + Math.random() * 4 + (i % 5 === 0 ? 3 : 0)).toFixed(1);
        fx += '<i class="sgsp" style="--a:' + a + 'deg;--d:' + d + 'px;--t:' + t + 's;--s:' + sz + 'px;--c:' + col[i % 3] + '"></i>';
      }
      for (var j = 0; j < 12; j++) { var ang = j / 12 * Math.PI * 2 + Math.random() * 0.3; fx += '<i class="sgtw" style="--x:' + (50 + Math.cos(ang) * (34 + Math.random() * 12)).toFixed(1) + '%;--y:' + (46 + Math.sin(ang) * (30 + Math.random() * 10)).toFixed(1) + '%;--t:' + (1 + Math.random() * 1.6).toFixed(2) + 's;--c:' + col[j % 3] + '">✦</i>'; }
      var nc = 14 + rr * 6;
      for (var k = 0; k < nc; k++) fx += '<i class="sgcf" style="--x:' + Math.round(Math.random() * 100) + 'vw;--t:' + (0.3 + Math.random() * 1.6).toFixed(2) + 's;--r:' + Math.round(Math.random() * 720 - 360) + 'deg;--dx:' + Math.round(Math.random() * 120 - 60) + 'px;--c:' + col[k % 3] + '"></i>';
    }
    var seq = !reduce; // v66/v72: os dados do jogador entram um a um (raridade, contratação e cartas)
    var stats = lb.map(function (l, i) { return '<span style="--i:' + i + '"><b' + (seq ? ' data-v="' + at[i] + '">0' : '>' + at[i]) + '</b><small>' + l + '</small>' + (seq ? '<em><i style="--v:' + Math.max(4, Math.min(100, at[i])) + '%"></i></em>' : '') + '</span>'; }).join('');
    var nm = esc(G.pname(p)), nmH = seq ? Array.from(G.pname(p)).map(function (ch, i) { return '<i style="--k:' + i + '">' + (ch === ' ' ? '&nbsp;' : esc(ch)) + '</i>'; }).join('') : nm;
    var meta = seq ? '<i>' + p.age + ' anos</i><i> · ' + flagH(p.nat, 1) + '</i><i> · ' + starStr(G.starsPA(p, c.id)) + '</i>' : p.age + ' anos · ' + flagH(p.nat, 1) + ' · ' + starStr(G.starsPA(p, c.id));
    var html = '<div class="sgov rr' + rr + (rr >= 3 ? ' hot' : '') + (kind === 'reveal' ? ' rv' : '') + (seq ? ' seq' : '') + '" data-p="' + p.id + '" role="dialog" aria-modal="true" aria-label="' + esc(hd.replace(/^\S+\s/, '') + ': ' + G.fullName(p)) + '" tabindex="-1">' +
      '<div class="sgrays"></div>' +
      '<div class="sgwrap"><div class="sghd">' + esc(hd) + '</div>' +
      '<div class="sgcard' + (q(p) >= 95 ? ' fire' : '') + '"><div class="sgshine"></div>' +
      '<div class="sgtop"><span class="sgq"><b' + (seq ? ' data-v="' + q(p) + '">0' : '>' + q(p)) + '</b><small>' + G.POS_PT[p.pos] + '</small></span>' + (known ? '<span class="rarb r' + r + '">' + G.RAR[r].n + '</span>' : '<span class="rarb rq">Raridade ?</span>') + '</div>' +
      '<div class="sgav">' + avatar(p, 120, clubColors(c), known ? r : -1) + '</div>' +
      '<div class="sgnm">' + nmH + '</div><div class="sgmeta">' + meta + '</div>' +
      '<div class="sgat">' + stats + '</div></div>' +
      '<div class="sgsub">' + esc(sub) + '</div><div class="sgtap">Toca para continuar</div></div><div class="sgfx" aria-hidden="true">' + fx + '</div></div>';
    document.body.insertAdjacentHTML('beforeend', html);
    var ov = document.querySelector('.sgov'); if (ov) try { ov.focus({ preventScroll: true }); } catch (e) {}
    if (seq && ov) sgCount(ov);
  }
  // v66: números da carta a contar (qualidade e atributos), cada um no momento em que entra
  var SG_SEQ = { q: 1900, at: 5200, atStep: 450, end: 8300 };
  function sgCount(ov) {
    var T = U.sgT = [];
    var run = function (b, ms) { T.push(setTimeout(function () { var v = +b.dataset.v, t0 = 0; var f = function (ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / 650); b.textContent = Math.round(v * (1 - Math.pow(1 - k, 3))); if (k < 1 && document.body.contains(b)) requestAnimationFrame(f); }; requestAnimationFrame(f); }, ms)); };
    var qb = ov.querySelector('.sgq b[data-v]'); if (qb) run(qb, SG_SEQ.q);
    ov.querySelectorAll('.sgat b[data-v]').forEach(function (b, i) { run(b, SG_SEQ.at + i * SG_SEQ.atStep + 150); });
    T.push(setTimeout(function () { ov.classList.add('fin'); }, SG_SEQ.end));
  }
  function sgSkip(o) { (U.sgT || []).forEach(clearTimeout); U.sgT = null; o.querySelectorAll('b[data-v]').forEach(function (b) { b.textContent = b.dataset.v; }); o.classList.add('fin', 'now'); }
  function sgClose() { var o = document.querySelector('.sgov'); if (!o) return;
    if (o.classList.contains('seq') && !o.classList.contains('fin')) return sgSkip(o); // 1.º toque mostra tudo, 2.º fecha
    o.classList.add('out'); var rv = o.classList.contains('rv'), pid = +o.dataset.p; setTimeout(function () { o.remove(); if (rv) { var back = U.rvFrom; U.rvFrom = null; render(); if (back === 'ficha' && !document.querySelector('.ov')) openPlayer(pid); } else sgPopups(); }, 180); }
  // ---------- v61: descobrir a raridade de um jovem (carta a abrir, ao estilo de um pack) ----------
  function rvPopups() {
    var s = S(); if (!s || U.screen !== 'game' || U.wmode || document.querySelector('.ov, .sgov, .rvov')) return;
    if (ON.code && s.turn !== ON.slot) return;
    var p = G.rvNext(s.turn); if (p) rvAsk(p);
  }
  function rvBack(p) { return '<div class="rvpk rr0"><div class="rvpat"></div><div class="rvq">?</div><div class="rvlg">' + esc(myClub().name) + '</div></div>'; }
  // ---------- v256: Juniores que fizeram 19 anos têm de subir à equipa principal ou ser dispensados (fila de popups, um de cada vez) ----------
  function agePopups() {
    var s = S(); if (!s || U.screen !== 'game' || U.wmode || document.querySelector('.ov, .sgov, .rvov')) return;
    if (ON.code && s.turn !== ON.slot) return;
    if (U.tab === 'youth') U.agSkip = null;
    var p = G.ageOuts(H().club).filter(function (x) { return !(U.agSkip && U.agSkip[x.id]); })[0]; if (!p) return;
    ageAsk(p);
  }
  // ---------- v259: popup «Novidades» na 1.ª entrada depois de uma atualização (lista em src/novidades.js; última versão vista em localStorage mister.news) ----------
  var NEWS_BASE = 230; // quem já jogava antes desta função vê tudo o que veio depois da v230
  function newsNum(v) { return +String(v).replace(/\D/g, '') || 0; }
  function newsGet() { try { var x = localStorage.getItem('mister.news'); return x == null ? null : newsNum(x); } catch (e) { return NEWS_BASE; } }
  function newsSet(n) { try { localStorage.setItem('mister.news', String(n)); } catch (e) {} }
  function newsSeed() { newsSet(newsNum(APP_V)); } // jogo novo (1.ª vez): não mostra o histórico
  function newsPopups() {
    var s = S(); if (!s || U.screen !== 'game' || U.wmode || document.querySelector('.ov, .sgov, .rvov, .ycov, .entov, .tzov, #nisIntro')) return;
    if (ON.code && s.turn !== ON.slot) return;
    var cur = newsNum(APP_V), last = newsGet(); if (last == null) last = NEWS_BASE;
    if (last >= cur) { if (last > cur) newsSet(cur); return; }
    var L = (window.MISTER_NEWS || []).filter(function (e) { return e.v > last && e.v <= cur; });
    if (!L.length) { newsSet(cur); return; }
    var items = []; L.forEach(function (e) { e.n.forEach(function (x) { items.push(x); }); });
    document.body.insertAdjacentHTML('beforeend', '<div class="ov newsov"><div class="modal newsask" data-stop="1" role="alertdialog" aria-label="Novidades do jogo">' +
      '<div class="newshd"><span class="dim">Versão ' + cur + '</span><h2>🆕 Novidades</h2></div>' +
      '<ul class="newslist">' + items.map(function (x) { return '<li><span class="newsic" aria-hidden="true">' + x[0] + '</span><div><b>' + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span></div></li>'; }).join('') + '</ul>' +
      '<div class="row newsbt"><span class="grow"></span><button class="pri" data-act="newsok">Continuar</button></div></div></div>');
    newsSet(cur);
  }
  function ageAsk(p) {
    var h = H(), n = G.ageOuts(h.club).length, I = G.ageOutInfo(p), r = rarI(p), c = myClub(), blind = !!p.rq;
    var st = function (l, v) { return '<span><small>' + l + '</small><b>' + v + '</b></span>'; };
    var rar = blind ? '<span class="dim">Raridade por descobrir</span>' : r >= 0 ? '<span class="rarb r' + r + '">' + G.RAR[r].n + '</span>' : '<span class="dim">Raridade ?</span>';
    var wl = I.sent ? 'Volta com o contrato que tinha (' + money(I.wage) + '/sem)' : 'Salário na equipa principal: cerca de <b>' + money(I.wage) + '/sem</b>';
    closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov ageov"><div class="modal ageask" data-stop="1" role="alertdialog" aria-label="Júnior com 19 anos">' +
      '<div class="agehd"><span class="dim">🎓 Idade máxima dos Juniores' + (n > 1 ? ' · ' + n + ' à espera' : '') + '</span><h2>' + esc(G.fullName(p)) + ' fez ' + p.age + ' anos</h2></div>' +
      '<div class="agebd"><div class="agepl"><span class="agev">' + avFor(p, 64) + '</span><div class="agei"><div>' + posTag(p.pos) + ' ' + flagH(p.nat, 1) + ' ' + rar + '</div><div>' + starStr(G.starsPA(p, c.id)) + '</div></div><div class="ageq"><b>' + q(p) + '</b><small>QUAL.</small></div></div>' +
      '<div class="agest">' + st('J', p.ya || 0) + st('G', p.yg || 0) + st('A', p.yas || 0) + st('Nota', p.ya ? (p.yrt / p.ya).toFixed(1) : '–') + st('Idade', p.age) + '</div>' +
      '<p class="agetx">Já não pode continuar nos Juniores. Tens de decidir: <b>subir à equipa principal</b> (' + wl + ') ou <b>dispensar</b> (indemnização ' + money(I.comp) + '). Sem decidir, os dias não avançam.</p>' +
      (blind ? '<p class="agewh">🔍 Descobre primeiro a raridade para decidires com todos os dados.</p>' : !I.can ? '<p class="agewh">⚠ ' + esc(I.why) + '</p>' : '') + '</div>' +
      '<div class="row agebt">' + (!I.can && !blind ? '<button data-act="agelater" data-p="' + p.id + '">Ver plantel</button>' : '') + '<span class="grow"></span>' +
      (blind ? '<button class="pri" data-act="rvopen" data-p="' + p.id + '">🔍 Descobrir raridade</button>' :
        '<button class="bad" data-act="agedis" data-p="' + p.id + '">Dispensar</button><button class="pri" data-act="ypromote" data-p="' + p.id + '"' + (I.can ? '' : ' disabled') + '>⬆ Subir à equipa principal</button>') + '</div></div></div>');
  }
  function rvAsk(p) {
    closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov rvaskov"><div class="modal rvask" data-stop="1"><div class="rvmini">' + rvBack(p) + '</div><div class="rvtx"><div class="dim">🔍 Momento da verdade</div><h2 style="margin:2px 0 6px">Raridade por descobrir</h2>' +
      '<p><b>' + esc(G.fullName(p)) + '</b> (' + G.POS_PT[p.pos] + ', ' + esc(G.ESC[G.escOf(p)].n) + ', ' + p.age + ' anos) já mostrou o que vale. Chegou o momento de saber a raridade dele: Comum, Raro, Épico ou Lendário?</p>' +
      '<div class="row rvbt"><span class="grow"></span><button data-act="rvlater" data-p="' + p.id + '">Mais tarde</button><button class="pri" data-act="rvgo" data-p="' + p.id + '">🔍 Descobrir raridade</button></div>' +
      '<p class="dim" style="margin:6px 0 0;font-size:12px">Se deixares para depois, o botão fica na ficha do jogador e na Academia.</p></div></div></div>');
  }
  function rvGo(pid, from) {
    var s = S(), p = s.players[pid]; if (!p) return;
    var r = G.rarReveal(s.turn, pid); if (!r.ok) return toast(r.txt, true);
    rwSave(); closeOv(); U.rvFrom = from || null; rvAnim(p, r.r);
  }
  // v66/v85: lento, uma fase de cada vez (queda, 3 pistas, tremor final); a carta é preta até virar
  var RV_T = { drop: 1300, clue: [2000, 3700, 5400], col: 7000, shake: 1700 };
  function rvAnim(p, r, kind) {
    kind = kind || 'reveal'; U.rvK = kind;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return celebrate(p, kind);
    var unk = r == null || r < 0; if (unk) r = 0;
    var NP = G.NAT_PT || {}, cl = [['🌍', esc(NP[p.nat] || p.nat), 'País'], ['👟', G.POS_PT[p.pos], 'Posição'], p.yth ? ['🎓', esc(G.ESC[G.escOf(p)].n) + ' · ' + p.age, 'Escalão'] : ['🎂', p.age + ' anos', 'Idade']];
    var HD = { reveal: 'A abrir a carta de <b>' + esc(G.pname(p)) + '</b>…', sign: '🎉 Novo reforço a caminho…', trial: '🧪 Chega um jogador à experiência…', card: '🃏 A abrir a carta de jogador…' };
    document.body.insertAdjacentHTML('beforeend', '<div class="rvov rr0" role="dialog" aria-modal="true" aria-label="' + (kind === 'reveal' ? 'A descobrir a raridade de ' : 'A apresentar ') + esc(G.fullName(p)) + '" tabindex="-1"><div class="sgrays"></div>' +
      '<div class="rvwrap"><div class="rvhd">' + (HD[kind] || HD.reveal) + '</div><div class="rvcard">' + rvBack(p) + '</div>' +
      '<div class="rvst" aria-live="polite"><span>Prepara-te…</span></div>' +
      '<div class="rvcls">' + cl.map(function (x) { return '<span class="rvcl"><i>' + x[0] + '</i><b>' + x[1] + '</b><small>' + x[2] + '</small></span>'; }).join('') + '</div><div class="sgtap">Toca para saltar</div></div><div class="rvflash"></div></div>');
    var ov = document.querySelector('.rvov'), pk = ov.querySelector('.rvpk'), cs = ov.querySelectorAll('.rvcl'), st = ov.querySelector('.rvst'), T = U.rvT = [];
    try { ov.focus({ preventScroll: true }); } catch (e) {}
    var at = function (ms, f) { T.push(setTimeout(f, ms)); };
    var say = function (t) { st.innerHTML = '<span>' + t + '</span>'; };
    at(RV_T.drop - 300, function () { say('A carta caiu na mesa…'); });
    // pistas: país, posição, escalão (cada uma com o seu momento)
    [['Primeira pista…', ''], ['Segunda pista…', 's1'], ['Última pista…', 's2']].forEach(function (x, i) {
      at(RV_T.clue[i] - 700, function () { say(x[0]); });
      at(RV_T.clue[i], function () { cs[i].classList.add('on'); if (x[1]) pk.classList.add(x[1]); });
    });
    // v85: a carta é toda preta (sem cor, brilho nem pistas de raridade) até virar; o tempo é igual para qualquer raridade.
    // A cor só aparece no momento do virar (rajada final) e depois na carta já virada.
    var t = RV_T.col;
    at(t - 900, function () { say('Prepara-te…'); });
    at(t, function () { pk.classList.add('s3'); say('Aí vem!'); });
    var end = t + RV_T.shake;
    at(end, function () { ov.className = ov.className.replace(/\brr\d\b/, 'rr' + r) + ' burst'; say('A virar a carta…'); });
    at(end + 420, rvFinish);
    U.rvP = p;
  }
  function rvFinish() {
    (U.rvT || []).forEach(clearTimeout); U.rvT = null;
    var ov = document.querySelector('.rvov'), p = U.rvP, k = U.rvK || 'reveal'; U.rvP = null; U.rvK = null; if (ov) ov.remove();
    if (p) celebrate(p, k);
  }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.rvov')) { e.stopPropagation(); e.preventDefault(); rvFinish(); } }, true);
  document.addEventListener('keydown', function (e) { if (document.querySelector('.rvov') && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopImmediatePropagation(); rvFinish(); } }, true);
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.sgov')) { e.stopPropagation(); e.preventDefault(); sgClose(); } }, true);
  document.addEventListener('keydown', function (e) { if (document.querySelector('.sgov') && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopImmediatePropagation(); sgClose(); } }, true);
  document.addEventListener('click', function () { if (!document.querySelector('.sgov')) setTimeout(sgPopups, 60); });
  // ---------- v50: recompensas de nível (cartas) e inventário ----------
  function rwSave() { if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; } saveGame(); }
  function rwItFace(k) { var I = G.RW_IT[k]; return '<span class="rwic">' + I.ic + '</span><b>' + esc(I.n) + '</b><small>' + esc(I.d) + '</small>'; }
  function rwPFace(p) {
    var r = G.rarOf(p), c = myClub(), dst = p.yth ? 'Academia · ' + G.ESC[G.escOf(p)].n : 'Plantel principal';
    return '<span class="rwav">' + avatar(p, 58, clubColors(c), r) + '</span><span class="rarb r' + r + '">' + G.RAR[r].n + '</span><b class="rwpn">' + esc(G.pname(p)) + '</b>' +
      '<span class="rwps">' + posTag(p.pos) + ' ' + p.age + ' anos</span><span class="rwpq">Qualidade <b>' + Math.round(p.ca / 2) + '</b> · ' + starStr(G.starsPA(p, c.id)) + '</span><small>' + esc(dst) + '</small>';
  }
  function rwFeat(p) { var r = G.rarOf(p), c = myClub(); return '<div class="rwfeat rr' + r + '"><span class="rwav">' + avatar(p, 64, clubColors(c), r) + '</span><div class="grow"><b>' + esc(G.fullName(p)) + '</b> <span class="rarb r' + r + '">' + G.RAR[r].n + '</span><div class="rwps" style="justify-content:flex-start">' + posTag(p.pos) + ' ' + p.age + ' anos · qualidade <b>' + Math.round(p.ca / 2) + '</b> · ' + starStr(G.starsPA(p, c.id)) + '</div><small>' + esc(p.yth ? 'Academia · ' + G.ESC[G.escOf(p)].n : 'Plantel principal') + '</small></div></div>'; }
  function rwRFace(r) { return '<span class="rarb r' + r + '">' + G.RAR[r].n + '</span><span class="rwq">?</span>'; }
  function rwCard(i, act, face, st, cls) { // st: '' (virada para baixo), 'on' (virada), 'on rv' (revelada depois, apagada)
    return '<button class="rwc ' + (cls || '') + ' ' + st + '" data-act="' + act + '" data-i="' + i + '" style="--d:' + (i * 60) + 'ms"><span class="rwin"><span class="rwb"><i>⭐</i></span><span class="rwf">' + face + '</span></span></button>';
  }
  function showRw() {
    var h = H(), R = G.rwCur(h); if (!R) return;
    var n = h.rwq.length, ph2 = false;
    var hd = '<div class="rwhd"><span class="lvst">⭐</span><div><div class="dim">Nível ' + R.L + ' de treinador' + (n > 1 ? ' · recompensa 1 de ' + n : '') + '</div><h2 style="margin:0">' + 'Recompensa de nível' + '</h2></div></div>', body, foot;
    if (!ph2) {
      var done = R.pk.length >= G.RW_PICK;
      body = '<p class="rwtip">' + (done ? 'Ficaste com estas duas.' : 'Escolhe <b>' + G.RW_PICK + '</b> cartas. ' + (R.pk.length ? 'Falta 1.' : '')) + '</p><div class="rwgrid rwi">' +
        R.it.map(function (k, i) { var on = R.pk.indexOf(i) >= 0; return rwCard(i, 'rwpick', on || done ? rwItFace(k) : '', on ? 'on nt' : done ? 'on rv nt' : '', 'it'); }).join('') + '</div>';
      foot = '<button class="pri" data-act="rwdone"' + (done ? '' : ' disabled') + '>' + (n > 1 ? 'Próxima recompensa ▶' : 'Continuar') + '</button>';
    } else {
      var pl = R.pid != null ? S().players[R.pid] : null;
      body = '<p class="rwtip">' + (pl ? 'Saiu <b>' + esc(G.fullName(pl)) + '</b>! Já está no teu clube.' : 'Vira <b>uma</b> das 10 cartas. Há 5 comuns, 2 raras, 2 épicas e 1 lendária. Idades de 10 a 28 anos, só dos escalões que a tua academia já tem.') + '</p><div class="rwgrid rwp">' +
        R.rc.map(function (r, i) { return i === R.pi ? rwCard(i, 'rwflip', pl ? rwPFace(pl) : rwRFace(r), 'on nt', 'pl rr' + r) : rwCard(i, 'rwflip', R.pi >= 0 ? rwRFace(r) : '', R.pi >= 0 ? 'on rv nt' : '', 'pl rr' + (R.pi >= 0 ? r : 0)); }).join('') + '</div>' + (pl ? rwFeat(pl) : '<div class="rwfw"></div>');
      foot = pl ? '<button data-act="rwficha" data-p="' + pl.id + '">Ver ficha</button><button class="pri" data-act="rwdone">' + (n > 1 ? 'Próxima recompensa ▶' : 'Continuar') + '</button>' : '';
    }
    closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov rwov"><div class="modal rwm" data-stop="1">' + hd + body + '<div class="row rwft"><span class="grow"></span>' + foot + '</div></div></div>');
  }
  function rwFlipEl(b, face, cls) { var f = b.querySelector('.rwf'); f.innerHTML = face; b.classList.remove('nt'); if (cls) b.className = b.className.replace(/\brr\d\b/, cls); void b.offsetWidth; b.classList.add('on'); }
  function rwPickUI(i) {
    var h = H(), R = G.rwCur(h); if (!R || U.rwBusy) return;
    var r = G.rwPick(S().turn, i); if (!r.ok) return; rwSave();
    var b = document.querySelector('.rwc[data-i="' + i + '"]'); if (b) rwFlipEl(b, rwItFace(r.k));
    if (r.k === 'cash') toast('💶 +' + money(G.rwCash(myClub())) + ' no saldo do clube.');
    if (R.pk.length >= G.RW_PICK) {
      U.rwBusy = 1;
      setTimeout(function () {
        document.querySelectorAll('.rwc:not(.on)').forEach(function (x, j) { setTimeout(function () { x.classList.add('rv'); rwFlipEl(x, rwItFace(R.it[+x.dataset.i])); }, j * 120); });
        var t = document.querySelector('.rwtip'); if (t) t.innerHTML = 'Ficaste com estas duas.';
        var nb = document.querySelector('[data-act="rwdone"]'); if (nb) nb.disabled = false; U.rwBusy = 0;
      }, 750);
    } else { var t = document.querySelector('.rwtip'); if (t) t.innerHTML = 'Escolhe <b>' + G.RW_PICK + '</b> cartas. Falta 1.'; }
  }
  function rwFlipUI(i) {
    var h = H(), R = G.rwCur(h); if (!R || R.pi >= 0 || U.rwBusy) return;
    var r = G.rwFlip(S().turn, i); if (!r.ok) return toast(r.txt, true); rwSave();
    var p = S().players[r.pid], b = document.querySelector('.rwc[data-i="' + i + '"]'); U.rwBusy = 1;
    if (b) { b.classList.add('pick'); rwFlipEl(b, rwPFace(p), 'rr' + R.rc[i]); if (R.rc[i] >= 2) setTimeout(function () { b.classList.add('glow'); }, 600); }
    setTimeout(function () {
      document.querySelectorAll('.rwc:not(.on)').forEach(function (x, j) { setTimeout(function () { x.classList.add('rv'); rwFlipEl(x, rwRFace(R.rc[+x.dataset.i]), 'rr' + R.rc[+x.dataset.i]); }, j * 90); });
      var t = document.querySelector('.rwtip'); if (t) t.innerHTML = 'Saiu <b>' + esc(G.fullName(p)) + '</b>! Já está no teu clube.'; var fw = document.querySelector('.rwfw'); if (fw) fw.outerHTML = rwFeat(p);
      var f = document.querySelector('.rwft'); if (f) f.innerHTML = '<span class="grow"></span><button data-act="rwficha" data-p="' + p.id + '">Ver ficha</button><button class="pri" data-act="rwdone">' + (h.rwq.length > 1 ? 'Próxima recompensa ▶' : 'Continuar') + '</button>';
      U.rwBusy = 0; plAnim(p, 'card');
    }, 1100);
  }
  // ---------- v87: 20 cartas de juniores ao desbloquear a Academia (jogo novo) ----------
  function ycCardEl(i, face, st, cls) { return rwCard(i, 'ycpick', face, st, cls).replace(/--d:\d+ms/, '--d:' + (i * 35) + 'ms'); }
  function ycGrid(Y) {
    var done = Y.pk.length >= G.YC_PICK;
    return '<div class="rwgrid rwp ycg">' + Y.cd.map(function (r, i) {
      var k = Y.pk.indexOf(i);
      if (k >= 0) return ycCardEl(i, rwPFace(S().players[Y.pid[k]]), 'on nt', 'pl rr' + r);
      return done ? ycCardEl(i, rwRFace(r), 'on rv nt', 'pl rr' + r) : ycCardEl(i, '', '', 'pl rr0');
    }).join('') + '</div>';
  }
  function ycTip(Y) {
    var left = G.YC_PICK - Y.pk.length;
    return left <= 0 ? 'Já tens os teus <b>' + G.YC_PICK + '</b> juniores! Estão na Academia.' : 'Vira <b>' + G.YC_PICK + '</b> das ' + G.YC_N + ' cartas. Há 1 lendária, 3 épicas, 5 raras e 11 comuns, mas só vês a raridade quando viras. ' + (Y.pk.length ? '<b>Faltam ' + left + '.</b>' : '');
  }
  function showYc() {
    var h = H(), Y = G.ycCur(h); if (!Y) return;
    var done = Y.pk.length >= G.YC_PICK;
    var hd = '<div class="rwhd"><span class="lvst">🎓</span><div><div class="dim">Academia desbloqueada</div><h2 style="margin:0">Escolhe os teus 7 juniores</h2></div></div>';
    closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov rwov ycov"><div class="modal rwm ycm" data-stop="1">' + hd + '<p class="rwtip">' + ycTip(Y) + '</p>' + ycGrid(Y) +
      '<div class="row rwft"><span class="grow"></span><button class="pri" data-act="yccont"' + (done ? '' : ' disabled') + '>Continuar</button></div></div></div>');
  }
  function ycPickUI(i) {
    var h = H(), Y = G.ycCur(h); if (!Y || U.rwBusy || Y.pk.indexOf(i) >= 0) return;
    var r = G.ycPick(S().turn, i); if (!r.ok) return toast(r.txt, true); rwSave();
    var p = S().players[r.pid], b = document.querySelector('.rwc[data-i="' + i + '"]'); U.rwBusy = 1;
    if (b) { b.classList.add('pick'); rwFlipEl(b, rwPFace(p), 'rr' + r.r); if (r.r >= 2) setTimeout(function () { b.classList.add('glow'); }, 600); }
    var t = document.querySelector('.rwtip');
    setTimeout(function () {
      if (t) t.innerHTML = r.left > 0 ? 'Saiu <b>' + esc(G.fullName(p)) + '</b> (' + G.RAR[r.r].n + ')! <b>Faltam ' + r.left + '.</b>' : 'Saiu <b>' + esc(G.fullName(p)) + '</b> (' + G.RAR[r.r].n + ')! Já tens os teus <b>' + G.YC_PICK + '</b> juniores.';
      U.rwBusy = 0;
      if (r.left <= 0) {
        U.rwBusy = 1;
        document.querySelectorAll('.rwc:not(.on)').forEach(function (x, j) { setTimeout(function () { x.classList.add('rv'); rwFlipEl(x, rwRFace(Y.cd[+x.dataset.i]), 'rr' + Y.cd[+x.dataset.i]); }, j * 80); });
        setTimeout(function () { var nb = document.querySelector('[data-act="yccont"]'); if (nb) nb.disabled = false; U.rwBusy = 0; }, 13 * 80 + 400);
      }
    }, 1100);
  }
  // ---------- v96: caixas de prémios (7 cartas viradas, abre-se só 1) ----------
  function pzFace(k) { var I = G.PZ[k]; return '<span class="rwic">' + I.ic + '</span><b>' + esc(I.n) + '</b><small>' + esc(I.d) + '</small>'; }
  function pzTip(B, pl) {
    if (B.pi < 0) return 'Vira <b>uma</b> das ' + B.cd.length + ' cartas: só podes abrir 1!';
    var I = G.PZ[B.k]; if (B.k === 'au') return B.pend ? '🪙 Saiu <b>Ouro Mister</b>! ' + (B.err ? esc(B.err) : 'A pedir ao servidor…') : (B.g ? 'Saiu: <b>' + B.g + ' Ouro Mister</b>. Já está na tua conta.' : 'Saiu o Ouro, mas sem conta ou com o limite de Ouro atingido o prémio são <b>5.000 €</b> para o clube.');
    return 'Saiu: <b>' + esc(pl ? G.fullName(pl) : I.n) + '</b>' + (pl ? ' (' + G.RAR[G.rarOf(pl)].n + ', ' + pl.age + ' anos). Já está no teu clube.' : '. ' + (I.amt ? 'Já está no saldo do clube.' : 'Está no teu inventário.'));
  }
  function pzFoot(h, B, pl) {
    if (B.pend) return (B.err ? '<button class="pri" data-act="pzouro">Tentar outra vez</button>' : '<button disabled>A receber…</button>'); // só «Tentar outra vez»: os 5.000 € só vêm de erros definitivos (limite, conta sem direito), nunca de uma resposta que ainda pode chegar
    return (pl ? '<button data-act="pzficha" data-p="' + pl.id + '">Ver ficha</button>' : '') + '<button class="pri" data-act="pzdone">' + (h.pz.q.length > 1 ? 'Próxima caixa ▶' : 'Continuar') + '</button>';
  }
  // v161: carta de Ouro Mister: o servidor sorteia (5 a 20) e credita uma só vez por caixa (id fixo); o jogo só mostra o resultado
  function pzOuroPedir() {
    var h = H(), B = G.pzCur(h), A = AUTH(); if (!B || B.k !== 'au' || !B.pend) return;
    B.err = ''; var id = B.id;
    var fim = function (txt) { var c = G.pzCur(H()); if (c && c.id === id) { c.err = txt || ''; var t = document.querySelector('.rwtip'), f = document.querySelector('.rwft'); if (t) t.innerHTML = pzTip(c, null); if (f) f.innerHTML = '<span class="grow"></span>' + pzFoot(H(), c, null); } };
    if (!A || !A.bonus || !shopRemote()) return fim('Sem ligação à conta.');
    var tm = setTimeout(function () { fim('O servidor está a demorar a responder.'); }, 15000); // passados 15 s oferece «Tentar outra vez» e «Receber 5.000 €»; se a resposta chegar depois, aplica-se na mesma
    A.bonus.caixa(id).then(function (r) {
      clearTimeout(tm);
      var res = G.pzOuro(S().turn, r && r.g); if (!res.ok) return fim(res.txt);
      rwSave(); if (r.gold != null) SHOP.bal = r.gold; toast('🪙 +' + res.g + ' Ouro Mister na tua conta.'); fim('');
    }, function (e) {
      clearTimeout(tm);
      var cd = String((e && e.code) || ''), msg = (e && e.message) || 'Não consegui falar com o servidor.';
      // limite atingido ou conta ainda sem direito ao Ouro: a carta dá logo os 5.000 € no clube e o ecrã explica porquê
      if (/resource-exhausted|failed-precondition/.test(cd) && G.pzCur(H()) && G.pzCur(H()).id === id) {
        var rr = G.pzOuroTroca(S().turn); if (rr.ok) { rwSave(); var c = G.pzCur(H()); if (c) c.err = ''; toast('💶 +5.000 € no saldo do clube. ' + msg.replace(/ Podes receber 5\.000 € no clube em vez disso\.$/, ''), false); fim(''); return; }
      }
      fim(msg);
    });
  }
  function showPz() {
    var h = H(), B = G.pzCur(h); if (!B) return;
    var n = h.pz.q.length, op = B.pi >= 0, pl = B.pid != null ? S().players[B.pid] : null;
    var hd = '<div class="rwhd"><span class="lvst">🎁</span><div><div class="dim">' + esc(B.t) + (n > 1 ? ' · caixa 1 de ' + n : '') + '</div><h2 style="margin:0">Caixa de prémios</h2></div></div>';
    var grid = '<div class="rwgrid pzg">' + B.cd.map(function (k, i) {
      if (i === B.pi) return pl ? rwCard(i, 'pzpick', rwPFace(pl), 'on nt', 'pl rr' + G.rarOf(pl)) : rwCard(i, 'pzpick', pzFace(k), 'on nt', 'it rr0');
      return rwCard(i, 'pzpick', op ? pzFace(k) : '', op ? 'on rv nt' : '', 'it rr0');
    }).join('') + '</div>';
    var foot = op ? pzFoot(h, B, pl) : '';
    closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov rwov pzov"><div class="modal rwm pzm" data-stop="1">' + hd + '<p class="rwtip">' + pzTip(B, pl) + '</p>' + grid + '<div class="row rwft"><span class="grow"></span>' + foot + '</div></div></div>');
  }
  // ---------- v291: cofres de evento (grátis; tabela de probabilidades sempre visível antes de abrir) ----------
  var EV_ART = 'data:image/jpeg;base64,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'; // arte do cofre (mister/bruno/cofre/design-cofre-evento.jpg), 480 px
  function evTimeLeft(ms) { var m = Math.max(0, Math.round(ms / 6e4)), d = Math.floor(m / 1440), hh = Math.floor((m % 1440) / 60); return d ? d + ' d ' + hh + ' h' : hh + ' h ' + (m % 60) + ' min'; }
  // v302: cofre desenhado em SVG (aço escuro, luz ciano/verde, cantoneiras e fecho dourados, bola no centro). Com a classe «open» no <svg> a tampa sobe presa à traseira e sai luz do interior.
  function evVault(u, cls) {
    var g = 'g' + u, G_ = function (k) { return 'url(#' + g + k + ')'; };
    var ball = '<g class="evv-ball"><circle cx="130" cy="160" r="19" fill="#f4f8fa" stroke="#0b1015" stroke-width="2"/>' +
      '<polygon points="130,152 137.6,157.5 134.7,166.5 125.3,166.5 122.4,157.5" fill="#0b1015"/>' +
      '<path d="M130 152V143M137.6 157.5L146 154.5M134.7 166.5L140 174M125.3 166.5L120 174M122.4 157.5L114 154.5" stroke="#0b1015" stroke-width="2" stroke-linecap="round"/>' +
      '<polygon points="130,141 136,143.6 134.4,146.5 125.6,146.5 124,143.6" fill="#0b1015"/><polygon points="147.5,153 149.4,159.5 145,161.5 142,157.2 144,153.5" fill="#0b1015"/><polygon points="112.5,153 110.6,159.5 115,161.5 118,157.2 116,153.5" fill="#0b1015"/>' +
      '<ellipse cx="124" cy="150" rx="6" ry="3" fill="#fff" opacity=".7"/></g>';
    var corners = '<g class="evv-cn" fill="none" stroke="#e8bd4a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M34 128V114M34 114H48"/><path d="M226 128V114M226 114H212"/><path d="M34 178V192M34 192H48"/><path d="M226 178V192M226 192H212"/></g>';
    return '<svg class="evv ' + (cls || '') + '" viewBox="0 0 260 230" role="img" aria-label="Cofre do evento"><defs>' +
      '<linearGradient id="' + g + 'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#66768a"/><stop offset=".45" stop-color="#2d3844"/><stop offset="1" stop-color="#141a21"/></linearGradient>' +
      '<linearGradient id="' + g + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aabbb"/><stop offset=".25" stop-color="#5a6a7a"/><stop offset="1" stop-color="#2b3641"/></linearGradient>' +
      '<linearGradient id="' + g + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27333e"/><stop offset="1" stop-color="#0e1419"/></linearGradient>' +
      '<linearGradient id="' + g + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".35" stop-color="#e8bd4a"/><stop offset="1" stop-color="#8a621a"/></linearGradient>' +
      '<radialGradient id="' + g + 'd" cx=".5" cy=".75" r=".7"><stop offset="0" stop-color="#e6ffff"/><stop offset=".3" stop-color="#4ff5e6"/><stop offset="1" stop-color="#0c4a4f"/></radialGradient>' +
      '<linearGradient id="' + g + 'e" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#bffff8" stop-opacity="1"/><stop offset=".6" stop-color="#6ff5e8" stop-opacity=".55"/><stop offset="1" stop-color="#6ff5e8" stop-opacity="0"/></linearGradient>' +
      '<filter id="' + g + 'x" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.5"/></filter>' +
      '</defs>' +
      '<ellipse cx="130" cy="214" rx="108" ry="9" fill="#000" opacity=".5"/>' +
      // corpo: aro (trapézio) + interior com brilho + frente
      '<g class="evv-body">' +
        '<path d="M44 96 H216 L238 118 H22 Z" fill="' + G_('b') + '" stroke="#0b1015" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M56 101 H204 L222 116 H38 Z" fill="' + G_('d') + '" class="evv-in" stroke="#0b1015" stroke-width="2"/>' +
        '<path d="M56 101 H204 L206 106 H54 Z" fill="#0b1015" opacity=".55"/>' +
        '<rect x="22" y="117" width="216" height="86" rx="9" fill="' + G_('a') + '" stroke="#0b1015" stroke-width="3"/>' +
        '<path d="M26 120H234" stroke="#fff" stroke-opacity=".4" stroke-width="1.5"/>' +
        '<rect x="22" y="117" width="216" height="9" fill="#0b1015" opacity=".35"/>' +
        '<rect x="56" y="134" width="148" height="58" rx="9" fill="' + G_('c') + '" stroke="#0b1015" stroke-width="2"/><path d="M60 136H200" stroke="#fff" stroke-opacity=".18" stroke-width="1.2"/>' +
        '<rect class="evv-led" x="66" y="141" width="46" height="4" rx="2" fill="#38f2a0"/><rect class="evv-led" x="148" y="141" width="46" height="4" rx="2" fill="#38f2a0"/>' +
        '<circle cx="130" cy="160" r="25" fill="#10171d" stroke="' + G_('f') + '" stroke-width="4"/>' + ball + corners +
        '<g fill="#b9c6d0" stroke="#0b1015" stroke-width="1"><circle cx="44" cy="124" r="3"/><circle cx="216" cy="124" r="3"/><circle cx="44" cy="196" r="3"/><circle cx="216" cy="196" r="3"/></g>' +
        '<rect x="26" y="196" width="208" height="8" rx="4" fill="#0b1015" opacity=".55"/>' +
      '</g>' +
      // tampa fechada (frente + topo)
      '<g class="evv-lc">' +
        '<path d="M46 64 H214 L236 90 H24 Z" fill="' + G_('b') + '" stroke="#0b1015" stroke-width="3" stroke-linejoin="round"/><path d="M52 67H208" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/>' +
        '<path d="M24 90 H236 V117 Q236 121 232 121 H28 Q24 121 24 117 Z" fill="' + G_('a') + '" stroke="#0b1015" stroke-width="3"/><path d="M28 93H232" stroke="#fff" stroke-opacity=".4" stroke-width="1.5"/>' +
        '<rect x="46" y="72" width="168" height="5" rx="2.5" fill="#38f2a0" class="evv-led"/>' +
        '<path d="M24 121 H236" stroke="#0b1015" stroke-width="5" opacity=".5"/>' +
        '<rect x="112" y="98" width="36" height="32" rx="6" fill="' + G_('f') + '" stroke="#0b1015" stroke-width="2.5"/><rect x="112" y="98" width="36" height="9" rx="6" fill="#fff" opacity=".35"/><rect x="124" y="108" width="12" height="14" rx="3" fill="#0b1015"/><circle cx="130" cy="113" r="2.2" fill="#e8bd4a"/>' +
        '<g fill="#b9c6d0" stroke="#0b1015" stroke-width="1"><circle cx="40" cy="104" r="3"/><circle cx="220" cy="104" r="3"/></g>' +
        '<g class="evv-cn" fill="none" stroke="#e8bd4a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M30 118V98M30 98H44"/><path d="M230 118V98M230 98H216"/></g>' +
      '</g>' +
      // tampa aberta (presa à traseira, em perspetiva)
      '<g class="evv-lo">' +
        '<path d="M58 98 L70 14 Q71 8 77 8 H183 Q189 8 190 14 L202 98 Z" fill="' + G_('b') + '" stroke="#0b1015" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M68 90 L78 22 H182 L192 90 Z" fill="' + G_('c') + '" stroke="#0b1015" stroke-width="2"/>' +
        '<path d="M80 30 H180 L188 84 H72 Z" fill="#3ff0e0" opacity=".22"/><path d="M96 40L88 80M130 32V84M164 40L172 80" stroke="#9ffcf4" stroke-width="2.5" opacity=".5"/>' +
        '<path d="M64 20H194" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>' +
        '<rect x="50" y="94" width="160" height="8" rx="3" fill="#202a33" stroke="#0b1015" stroke-width="2"/><g fill="#e8bd4a" stroke="#0b1015" stroke-width="1.5"><rect x="74" y="92" width="14" height="12" rx="3"/><rect x="172" y="92" width="14" height="12" rx="3"/></g>' +
        '<path d="M66 40 L70 14 M194 40 L190 14" stroke="#e8bd4a" stroke-width="4" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="evv-beams" filter="url(#' + g + 'x)"><polygon points="58,104 92,0 152,0 130,104" fill="' + G_('e') + '"/><polygon points="116,104 150,-4 214,8 184,104" fill="' + G_('e') + '"/><polygon points="86,104 34,22 80,14 146,104" fill="' + G_('e') + '" opacity=".6"/></g>' +
      '<g class="evv-sp" fill="#d6fffb"><circle cx="86" cy="80" r="3"/><circle cx="130" cy="62" r="4"/><circle cx="178" cy="78" r="3"/><circle cx="106" cy="40" r="2.5"/><circle cx="156" cy="34" r="2.5"/><circle cx="130" cy="20" r="2"/></g>' +
      '</svg>';
  }
  // v301: ao ganhar um cofre de evento aparece o cofre animado e a pergunta «Abrir» ou «Enviar para o Inventário» (o prémio continua selado; o cofre mantém a validade de sempre)
  function evWinCur(h) { var E = h && h.ev; if (!E || !E.v) return null; for (var i = 0; i < E.v.length; i++) if (!E.v[i].an) return E.v[i]; return null; }
  function showEvWin(V) {
    V.an = 1; var T = G.evTema(V.ev); closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov evov evwin"><div class="modal" data-stop="1"><div class="evwc"><div class="evwglow"></div>' + evVault('w', 'evv-big') + '</div>' +
      '<h3 style="color:' + T.cor + ';text-align:center;margin:6px 0 0"><span>Ganhaste um cofre do evento</span></h3><p style="text-align:center;margin:0 0 2px;color:' + T.cor + '"><b>«' + esc(T.mes) + '»</b></p>' +
      '<p class="dim" style="text-align:center;margin:0 0 8px">O prémio já está dentro. Queres abrir agora?</p>' +
      '<div class="row evwb"><button class="btn pri" data-act="evwopen" data-id="' + esc(V.id) + '">🔓 Abrir</button><button class="btn" data-act="evwinv">🎒 Enviar para o Inventário</button></div></div></div>');
  }
  function showEv() {
    var h = H(), Z = G.evInfo(h), T = Z.t, rows = Z.tab.map(function (x) { return '<tr><td>' + x.ic + ' ' + esc(x.n) + '</td><td><b>' + x.p + ' %</b></td><td>' + esc(evPrizeTxt(x.k, Z)) + '</td></tr>'; }).join('');
    var vs = Z.v.map(function (v) { return '<button class="btn pri" data-act="evopen" data-id="' + esc(v.id) + '">🔓 Abrir cofre</button>'; }).join(' ');
    var lim = Z.lim, mo = Z.mo, R = U.evRes, RC = U.evCid; U.evRes = null; U.evCid = null;
    var col = G.EV_MESES.map(function (m, i) { var ym = Object.keys(Z.cos).filter(function (k) { return +k.slice(5) === i + 1; }); return '<span class="' + (ym.length ? 'on' : '') + '" style="color:' + m.c + '">' + (ym.length ? '✔ ' : '') + esc(m.cos) + (ym.length > 1 ? ' ×' + ym.length : '') + '</span>'; }).join('');
    closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov evov"><div class="modal" data-stop="1"><div class="evb"><div class="evart">' + evVault('s', '') + '</div><div>' +
      '<h3 style="color:' + T.cor + '">Evento «' + esc(T.mes) + '» · ' + esc(T.fn) + '</h3>' +
      (R ? '<div class="evres">' + (RC ? '<img class="evresi" src="cosmeticos/' + esc(RC) + '.webp" alt="" width="64" height="64">' : '') + '<b>🔓 ' + esc(R) + '</b></div>' : '') +
      '<p class="dim">Termina em ' + evTimeLeft(T.fim - Date.now()) + ' (UTC). Missão: <b>' + esc(Z.mt) + '</b>' + (Z.md ? ' ✅' : ' (' + Z.mi + '/' + Z.mm + ')') + '. Jogos oficiais: ' + Z.g + '/' + Z.gm + '. Cofres ganhos: ' + Z.n + ' de ' + Z.max + '. Hat-tricks e 3 assistências dão sempre cofre (neste evento: ' + (Z.ht | 0) + '). Cofres extra dos torneios online: ' + (Z.x | 0) + ' de ' + Z.maxx + '.</p>' +
      '<p><b>' + esc(Z.txt) + '</b> Sem Ouro, não vale em torneios online nem em rankings. Expira 3 dias depois do fim do evento.</p></div></div>' +
      '<table class="evt"><thead><tr><th>Prémio</th><th>Hipótese</th><th>Valor</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="dim" style="margin:4px 0 0">Cosméticos do mês (só estética; «×2» = tens o do mesmo mês de dois anos diferentes):</p><div class="evcol">' + col + '</div>' +
      '<p class="dim">Limites deste mês: dinheiro ' + Math.min(mo.dn, lim.dn) / 100 + '/' + lim.dn / 100 + ' semana de TV, pontos ' + mo.pts + '/' + lim.pts + ', Relógios ' + mo.rel + '/' + lim.rel + ', moedas ' + mo.moe + '/' + lim.moe + '. O prémio já está sorteado quando ganhas o cofre; passado um limite, sai o prémio seguinte da lista.</p>' +
      '<div class="row">' + (vs || '<span class="dim">Sem cofres por abrir.</span>') + '<span class="grow"></span><button class="btn" data-act="evclose">Fechar</button></div></div></div>');
  }
  function evPrizeTxt(k, Z) {
    if (k === 'din') return Z.din.map(function (a) { return a[0]; }).join(' / ') + ' % de uma semana de TV · mín. ' + Z.piso + ' €';
    if (k === 'pts') return Z.pts.map(function (a) { return a[0]; }).join(' / ') + ' pontos (60/30/10 %)';
    if (k === 'rel') return '1 dia de obras'; if (k === 'cos') return 'só estética'; if (k === 'cx') return 'só estética, 100 cosméticos. Raridade: ' + G.CX_RAR.map(function (r) { return r.n + ' ' + r.p + ' % (' + r.pi + ' % cada)'; }).join(', ');
    return Z.moe + ' moedas';
  }
  function pzPickUI(i) {
    var h = H(), B = G.pzCur(h); if (!B || B.pi >= 0 || U.rwBusy) return;
    var r = G.pzOpen(S().turn, i); if (!r.ok) return toast(r.txt, true); rwSave();
    var pl = r.pid != null ? S().players[r.pid] : null, b = document.querySelector('.rwc[data-i="' + i + '"]'); U.rwBusy = 1;
    if (b) {
      b.classList.add('pick');
      if (pl) { b.classList.remove('it'); b.classList.add('pl'); rwFlipEl(b, rwPFace(pl), 'rr' + G.rarOf(pl)); if (G.rarOf(pl) >= 2) setTimeout(function () { b.classList.add('glow'); }, 600); }
      else rwFlipEl(b, pzFace(r.k));
    }
    if (G.PZ[r.k].amt) toast('💶 +' + G.PZ[r.k].n + ' no saldo do clube.');
    if (r.swap) toast('💶 +5.000 € no saldo do clube (sem conta, o Ouro não se aplica).');
    if (r.pend) pzOuroPedir();
    setTimeout(function () {
      document.querySelectorAll('.pzg .rwc:not(.on)').forEach(function (x, j) { setTimeout(function () { x.classList.add('rv'); rwFlipEl(x, pzFace(B.cd[+x.dataset.i])); }, j * 110); });
      var t = document.querySelector('.rwtip'); if (t) t.innerHTML = pzTip(B, pl);
      var f = document.querySelector('.rwft'); if (f) f.innerHTML = '<span class="grow"></span>' + pzFoot(h, B, pl);
      U.rwBusy = 0; if (pl) plAnim(pl, 'card');
    }, pl ? 1100 : 800);
  }
  function pzPanel(h) {
    var Z = G.pzInfo(h), ms = Z.ms || {}, g = Z.goals;
    var gl = g.length ? '<div class="pzgl">' + g.map(function (x) { return '<div class="pzgo ' + x.s + '"><i>' + (x.s === 'ok' ? '✅' : x.s === 'bad' ? '❌' : '⬜') + '</i><span>' + esc(x.t) + '</span></div>'; }).join('') + '</div>' :
      '<p class="dim" style="margin:6px 0">' + (Z.capWk >= Z.capWkMax ? 'Já ganhaste as ' + Z.capWkMax + ' caixas de objetivos desta época. Voltam na próxima!' : Z.nofx ? 'Esta semana não tens jogo, por isso não há metas.' : 'Sem metas esta semana.') + '</p>';
    var dots = ''; for (var i = 1; i <= Z.streakMax; i++) dots += '<i class="' + (i <= Z.streak ? 'on' : '') + '"></i>';
    return '<div class="panel pzpan"><div class="row"><h3 class="grow" style="margin:0">🧭 Objetivos e caixas de prémios</h3>' + (Z.pend ? '<button class="pri sm" data-act="pzopen">🎁 Abrir caixas (' + Z.pend + ')</button>' : '') + '</div>' +
      (LOJA ? '<p class="dim" style="margin:4px 0 6px">No jogo online com conta, uma carta pode dar <b>5 a 20 Ouro Mister</b> (5 Ouro 40%, 10 Ouro 30%, 15 Ouro 20%, 20 Ouro 10%; sorteado pelo servidor, máx. 2 por dia).</p>' : '') +
      '<div class="pzsec"><b>Metas da semana</b> <span class="dim">· ' + Z.capWk + '/' + Z.capWkMax + ' caixas nesta época</span>' + gl + '</div>' +
      '<div class="pzsec"><b>Dias seguidos a jogar</b> <span class="dim">· ' + Z.streak + '/' + Z.streakMax + '</span><div class="pzdots" aria-label="' + Z.streak + ' de ' + Z.streakMax + ' dias">' + dots + '</div></div>' +
      '<div class="pzsec"><b>Metas de carreira</b><div class="pzgl">' + G.cgList(h).map(function (x) { return '<div class="pzgo ' + (x.done ? 'ok' : '') + '"><i>' + (x.done ? '✅' : x.ic) + '</i><span>' + esc(x.t) + '</span><span class="grow"></span><small class="dim">' + x.cur + '/' + x.n + '</small></div>'; }).join('') + '</div></div>' +
      '<div class="pzsec"><b>Marcos da carreira</b><div class="pzgl"><div class="pzgo ' + (ms.away1 ? 'ok' : '') + '"><i>' + (ms.away1 ? '✅' : '⬜') + '</i><span>Primeira vitória fora de casa</span></div><div class="pzgo ' + (ms.grad1 ? 'ok' : '') + '"><i>' + (ms.grad1 ? '✅' : '⬜') + '</i><span>Primeiro jovem formado na equipa principal</span></div><div class="pzgo ' + (Object.keys(ms).some(function (k) { return /^up/.test(k); }) ? 'ok' : '') + '"><i>' + (Object.keys(ms).some(function (k) { return /^up/.test(k); }) ? '✅' : '⬜') + '</i><span>Subir de divisão (1 caixa por divisão)</span></div></div></div>' +
      '<div class="pzsec"><b>Fim de época</b> <span class="dim">· ' + Z.capSe + '/' + Z.capSeMax + ' nesta época</span></div></div>';
  }
  // inventário (menu Treinador)
  function invPanel(h) {
    var inv = G.invOf(h), R = h.rwq ? h.rwq.length : 0;
    var it = function (k, n, extra) { var I = G.RW_IT[k]; return '<button class="invt' + (n ? '' : ' none') + '" data-act="invuse" data-k="' + k + '"><span class="rwic">' + I.ic + '</span><span class="grow"><b>' + esc(k === 'pts' ? 'Pontos de evolução' : I.n) + '</b><small>' + (extra || esc(I.d)) + '</small></span><b class="invn">' + n + '</b></button>'; };
    var EVn = (h.ev && h.ev.v) ? h.ev.v.length : 0, evRow = EVn ? '<div class="row" style="margin:4px 0;align-items:center"><span class="evmini">' + evVault('i', '') + '</span><span class="grow"><b>' + EVn + '</b> cofre' + (EVn === 1 ? '' : 's') + ' do evento por abrir <small class="dim">(grátis; expira 3 dias depois do fim do evento)</small></span><button class="pri sm" data-act="evshow">🔓 Abrir cofre' + (EVn === 1 ? '' : 's') + '</button></div>' : '';
    return '<div class="panel"><div class="row"><h3 class="grow" style="margin:0">🎒 Inventário</h3>' + (R ? '<button class="pri sm" data-act="rwopen">🃏 Abrir recompensas (' + R + ')</button>' : '') + '</div>' + evRow +
      '<div class="invg">' +
      cosRows(h) + it('pts', inv.pts) + it('lvl', inv.lvl) + it('gold', inv.gold, 'No ecrã do contrato: aceita de certeza, por metade do salário. Até ' + G.goldMax(myClub()) + ' de qualidade (+20% da média da equipa).') + it('dbl', inv.dbl, h.dblOn ? '<b class="win">Ativo: o próximo jogo dá prémios a dobrar.</b>' : esc(G.RW_IT.dbl.d)) + it('cd', inv.cd) + it('c5', inv.c5) + it('cw', inv.cw) + it('cm', inv.cm) + '</div></div>';
  }
  // v303: cosméticos ganhos nos cofres: ficam aqui; carregar veste-os (selo/moldura no emblema, cor no equipamento)
  function cosRows(h) {
    var L = G.evCosList(h), t = '', g = '';
    L.forEach(function (x) {
      if (x.cx) { g += '<button class="cosx' + (x.nw ? ' cosnew' : '') + (x.on ? ' on' : '') + '" style="--rc:' + x.cor + '" data-act="evcx" data-ym="' + esc(x.ym) + '" aria-label="' + esc(x.n + ', ' + x.rn + (x.on ? ', em uso' : '')) + '"><span class="cosxi"><img src="cosmeticos/' + x.id + '.webp" alt="" loading="lazy" width="56" height="56"></span><small>' + (x.nw ? '★ Novo' : x.on ? '✔ Em uso' : esc(x.rn)) + '</small></button>'; return; }
      t += '<button class="invt cosit' + (x.nw ? ' cosnew' : '') + '" data-act="evcos" data-ym="' + esc(x.ym) + '"><span class="rwic" style="color:' + x.cor + '">🎨</span><span class="grow"><b>' + esc(x.n) + '</b><small>' + (x.on ? 'Em uso. ' : x.nw ? 'Novo! ' : '') + (x.slot === 'kit' ? 'Cor do equipamento do teu clube.' : 'Enfeite do emblema do teu clube.') + (x.on ? '' : ' Carrega para usar.') + '</small></span><b class="invn">' + (x.on ? '✔' : x.nw ? '★' : '') + '</b></button>';
    });
    return t + (g ? '<div class="cosg" style="grid-column:1/-1"><b>🛡️ Contornos e molduras</b> <small class="dim">Carrega para ver, aplicar ou retirar.</small><div class="cosgg">' + g + '</div></div>' : '');
  }
  function cxName(x) { return '<b style="color:' + x.cor + '">' + esc(x.n) + '</b>'; }
  // v317: ecrã de um contorno/moldura: aplicar (moldura: escolher o jogador) ou retirar
  function cxToastOff() { var t = document.getElementById('toasts'); if (t) t.innerHTML = ''; }
  function showCx(ym) {
    var h = H(), x = null; G.evCosList(h).forEach(function (y) { if (y.ym === ym) x = y; }); if (!x) return;
    var P = x.pid != null ? S().players[x.pid] : null, who = P ? esc(G.fullName(P)) : '';
    if (!P && x.slot === 'fr') { var sq = G.squad(h.club).filter(function (q) { return !q.yth; }); P = G.captainOf(h) || sq[0]; }
    var pv = x.slot === 'sy' ? '<div class="cxpv">' + crest(myClub(), 88, x.id) + '</div>' : P ? '<div class="cxpv">' + avFor(P, 88, x.id) + '</div>' : '<img src="cosmeticos/' + x.id + '.webp" alt="" width="128" height="128">';
    closeOv(); cxToastOff();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov evov"><div class="modal cxm" data-stop="1"><div class="cxbig" style="--rc:' + x.cor + '">' + pv + '</div><div class="cxinfo"><h3 style="margin:0">' + cxName(x) + '</h3><p class="dim" style="margin:2px 0 8px">' + esc(x.rn) + ' · ' + (x.slot === 'sy' ? 'contorno do símbolo do clube' : 'moldura para a foto de um jogador') + '</p>' +
      (x.on ? '<p><b class="win">Em uso' + (who ? ' em ' + who : ' no símbolo do teu clube') + '.</b></p>' : '<p class="dim">' + (x.slot === 'fr' && P ? 'Pré-visualização em ' + esc(G.pname(P)) + '. ' : '') + 'Só estética. Podes retirar quando quiseres: fica sempre no Inventário.</p>') +
      '<div class="row">' + (x.slot === 'fr' ? '<button class="btn pri" data-act="evcxpick" data-ym="' + esc(x.ym) + '">' + (x.on ? '🔁 Mudar de jogador' : '✅ Aplicar') + '</button>' : (x.on ? '' : '<button class="btn pri" data-act="evcxuse" data-ym="' + esc(x.ym) + '">✅ Aplicar</button>')) + (x.on ? '<button class="btn" data-act="evuncos" data-ym="' + esc(x.ym) + '" data-close="1">↩ Retirar</button>' : '') + '<span class="grow"></span><button class="btn" data-act="evclose">Fechar</button></div></div></div></div>');
  }
  function showCxPick(ym) {
    var h = H(), c = myClub(), x = null; G.evCosList(h).forEach(function (y) { if (y.ym === ym) x = y; }); if (!x) return;
    var sq = G.squad(c.id).filter(function (p) { return !p.yth; }).sort(function (a, b) { return POSORD[a.pos] - POSORD[b.pos] || b.ca - a.ca; });
    closeOv(); cxToastOff();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov evov"><div class="modal cxm cxp" data-stop="1"><div class="cxph"><button class="btn" data-act="evcx" data-ym="' + esc(ym) + '">← Voltar</button><div class="grow"><h3 style="margin:0">Escolhe o jogador</h3><small class="dim">' + cxName(x) + ' fica à volta da foto. Só pode estar num jogador de cada vez.</small></div></div><div class="cxpg">' +
      sq.map(function (p) { return '<button class="cxpl' + (x.pid === p.id ? ' on' : '') + '" data-act="evcxgo" data-ym="' + esc(ym) + '" data-p="' + p.id + '" title="' + esc(G.fullName(p)) + '"><span class="cxpos">' + posTag(p.pos) + '</span><span class="cxpa">' + avFor(p, 56, x.id) + '</span><span class="cxpn">' + esc(G.fullName(p)) + (x.pid === p.id ? '<small>✔ tem a moldura</small>' : '') + '</span></button>'; }).join('') + '</div></div></div>');
  }
  function invUse(k) {
    var h = H(), inv = G.invOf(h), I = G.RW_IT[k], c = myClub(), html;
    if (k === 'gold') html = '<p>' + esc(I.d) + '</p><p class="dim">Tens <b>' + inv.gold + '</b>. Abre um jogador no Mercado (ou um jogador livre), negocia e, no ecrã do contrato, carrega em <b>💎 Usar Contrato Gold</b>. Se o jogador nem quiser ouvir a proposta, o botão aparece também na negociação com o clube.</p><p class="dim">Só serve para jogadores até <b>20% acima da qualidade média da tua equipa</b> (média dos 11 melhores do plantel: ' + Math.round(G.teamQ(c) / 2) + ', por isso até qualidade <b>' + G.goldMax(c) + '</b>). O jogador recebe <b>metade do salário</b> que pediria.</p><div class="row"><span class="grow"></span><button class="pri" data-act="closeov">Entendido</button></div>';
    else if (G.CLK[k] && inv[k]) {
      var pj = (c.proj || []);
      html = '<p>Queres usar um <b>' + esc(I.n) + '</b>? Escolhe a obra a acelerar.</p><p class="dim">Tens ' + inv[k] + '.</p>' + (pj.length ? '<div class="invb">' + pj.map(function (p) { var X = G.projInfo(c, p);
        return '<button class="todo2" data-act="clkuse" data-c="' + k + '" data-k="' + p.k + '"><span class="grow"><b>' + esc(X.n) + '</b> <span class="dim">faltam ' + X.left + ' dia' + (X.left === 1 ? '' : 's') + '</span><br><small class="dim">' + clkLeft(k, X.left) + '</small></span><span class="dim">›</span></button>'; }).join('') + '</div>'
        : '<p class="dim">Não há obras em curso. Começa uma em <b>Clube → Instalações</b> ou no estádio e volta aqui.</p>') + '<div class="row"><span class="grow"></span><button data-act="closeov">Agora não</button></div>';
    }
    else if (!inv[k]) html = '<p>' + esc(I.d) + '</p><p class="dim">Ainda não tens nenhum. Ganhas mais ao subir de nível de treinador' + (G.CLK[k] ? (k === 'cd' ? ', ou com um hat-trick ou 3 assistências de um jogador teu num jogo' : '') : '') + '.</p><div class="row"><span class="grow"></span><button class="pri" data-act="closeov">Fechar</button></div>';
    else if (k === 'dbl') html = h.dblOn ? '<p>Já tens um Bilhete Duplo ativo para o próximo jogo.</p><div class="row"><span class="grow"></span><button class="pri" data-act="closeov">Fechar</button></div>'
      : '<p>Queres usar um <b>Bilhete Duplo</b>? No teu próximo jogo, os prémios do jogo (golos, assistências, homem do jogo, baliza inviolada, vitória ou empate) valem a dobrar. A bilheteira e as multas não mudam.</p><p class="dim">Tens ' + inv.dbl + '.</p><div class="row"><span class="grow"></span><button data-act="closeov">Agora não</button><button class="pri" data-act="invdbl">Usar no próximo jogo</button></div>';
    else if (k === 'lvl') html = '<p>Queres usar um <b>Bilhete de nível</b>? Escolhe o edifício que sobe 1 nível, ou amplia o estádio, já, sem custos nem obras.</p><p class="dim">Tens ' + inv.lvl + '.</p><div class="invb">' + lvlStadBtn(c) +
      G.FAC_KEYS.map(function (f) { var F = G.FAC[f], mx = f === 'ac' ? G.AC_MAX : 20, pj = (c.proj || []).filter(function (x) { return x.k === f; })[0], full = c[f] >= mx || (pj && pj.to >= mx);
        return '<button class="todo2" data-act="invlvl" data-k="' + f + '"' + (full ? ' disabled' : '') + '><span class="grow"><b>' + esc(F.n) + '</b> <span class="dim">nível ' + c[f] + (full ? ' (máximo)' : ' → ' + (c[f] + 1)) + (pj ? ' · obra em curso' : '') + '</span><br><small class="dim">' + esc(F.d) + '</small></span><span class="dim">›</span></button>'; }).join('') + '</div><div class="row"><span class="grow"></span><button data-act="closeov">Agora não</button></div>';
    else if (k === 'pts') {
      var all = G.squad(c.id).concat(G.youthOf(c.id)).sort(function (a, b) { return a.age - b.age || b.pa - a.pa; });
      html = '<p>Dá os teus <b>pontos de evolução</b> a um jogador. Juntam-se aos pontos dele e servem para os treinos de qualidade e potencial (na ficha do jogador).</p><p class="dim">Tens ' + inv.pts + '.</p>' +
        '<div class="row"><span>Jogador</span><select id="invp" style="max-width:100%">' + all.map(function (p) { return '<option value="' + p.id + '">' + esc(G.pname(p)) + ' · ' + p.age + ' anos · ' + G.POS_PT[p.pos] + (p.yth ? ' · ' + G.ESC[G.escOf(p)].n : '') + ' · tem ' + Math.floor(p.ypt || 0) + ' pts</option>'; }).join('') + '</select></div>' +
        '<div class="row"><span>Pontos</span><input id="invn" type="number" min="1" max="' + inv.pts + '" step="1" value="' + inv.pts + '" style="width:90px"><span class="dim">de ' + inv.pts + '</span><span class="grow"></span><button data-act="closeov">Agora não</button><button class="pri" data-act="invpts">Dar pontos</button></div>';
    }
    closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="closeov"><div class="modal invm" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>' + I.ic + ' ' + esc(k === 'pts' ? 'Pontos de evolução' : I.n) + '</h2>' + html + '</div></div>');
  }
  // v230: dias bancados (ideia 2): escolher a obra a adiantar 1 dia
  function bkOpen() {
    var h = H(), c = myClub(), bk = h.bk || 0, pj = (c.proj || []), html;
    html = '<p>Tens <b>' + bk + ' de ' + G.BANCO.max + '</b> dias bancados. Ganhas 1 a cada jornada (09:00 e 20:00). Cada um adianta <b>1 dia de obras</b> (cerca de 2 horas) numa obra do teu clube. Não mexe na liga nem nos outros treinadores e não se compra.</p>' +
      (pj.length ? '<div class="invb">' + pj.map(function (p) { var X = G.projInfo(c, p);
        return '<button class="todo2" data-act="bkuse" data-k="' + p.k + '"' + (bk ? '' : ' disabled') + '><span class="grow"><b>' + esc(X.n) + '</b> <span class="dim">faltam ' + X.left + ' dia' + (X.left === 1 ? '' : 's') + '</span><br><small class="dim">Adianta 1 dia</small></span><span class="dim">›</span></button>'; }).join('') + '</div>'
        : '<p class="dim">Não há obras em curso. Começa uma em <b>Clube → Instalações</b> e volta aqui.</p>') + '<div class="row"><span class="grow"></span><button data-act="closeov">Fechar</button></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="closeov"><div class="modal invm" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>⏩ Dias bancados</h2>' + html + '</div></div>');
  }
  // v231: faixas em paralelo (ideia 3)
  function fxOpen() {
    var h = H(), L = h.fx || [], free = L.length < G.FX_SLOTS, html;
    html = '<p>Tens <b>' + G.FX_SLOTS + ' faixas</b> para tarefas curtas, ao mesmo tempo que as obras. Acabam nas jornadas (09:00 e 20:00). São grátis e não se aceleram com Ouro.</p>' +
      (L.length ? '<div class="invb">' + L.map(function (x, i) { var F = G.FX[x.k]; return '<button class="todo2" data-act="fxcancel" data-i="' + i + '"><span class="grow"><b>' + F.ic + ' ' + esc(F.n) + '</b> <span class="dim">acaba ' + projTickTxt(Math.max(1, Math.ceil(x.wl - 1e-6))) + '</span><br><small class="dim">Tocar para cancelar</small></span><span class="dim">✕</span></button>'; }).join('') + '</div>' : '') +
      '<div class="invb">' + Object.keys(G.FX).map(function (k) { var F = G.FX[k], on = L.some(function (x) { return x.k === k; }); return '<button class="todo2" data-act="fxstart" data-k="' + k + '"' + (free && !on ? '' : ' disabled') + '><span class="grow"><b>' + F.ic + ' ' + esc(F.n) + '</b> <span class="dim">' + F.wk + (F.wk === 1 ? ' jornada' : ' jornadas') + '</span><br><small class="dim">' + esc(F.d) + '</small></span><span class="dim">›</span></button>'; }).join('') + '</div><div class="row"><span class="grow"></span><button data-act="closeov">Fechar</button></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="closeov"><div class="modal invm" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>⏱️ Faixas</h2>' + html + '</div></div>');
  }
  // v83: Bilhete de nível no estádio (+10% de lugares na hora, sem custos)
  function lvlStadBtn(c) {
    var E = G.lvlStadPlan(c), smax = G.stadMax(c), ex = G.expandPlan(c, 10);
    return '<button class="todo2 lvsd" data-act="invlvl" data-k="cap"' + (E ? '' : ' disabled') + '><span class="grow"><b>🏟️ Estádio</b> <span class="dim">' + c.cap.toLocaleString('pt-PT') + ' lugares' + (E ? ' → ' + E.to.toLocaleString('pt-PT') + ' (+' + E.seats.toLocaleString('pt-PT') + (E.last ? ', até ao limite' : '') + ')' : ' (no limite)') + (E && E.pend ? ' · ampliação em curso' : '') + '</span><br><small class="dim">' +
      (E ? 'Ampliação feita na hora' + (ex && !E.last ? ', em vez de ' + money(ex.cost) + ' e ' + ex.wk + ' semanas de obras' : ', sem custos') + '. Limite: ' + smax.toLocaleString('pt-PT') + ' lugares.' : 'Chegou ao limite do terreno e das licenças (' + smax.toLocaleString('pt-PT') + '). Compra terreno e licenças para poder ampliar.') + '</small></span><span class="dim">›</span></button>';
  }
  function invDone(r) { toast(r.txt, !r.ok); if (r.ok) { closeOv(); rwSave(); render(); } }
  // ---------- v48: entrar (obrigatório) e conta ----------
  function AUTH() { return window.MISTER_AUTH || null; }
  function needLogin() {
    var A = AUTH(); if (!A) return false;
    try { if (localStorage.getItem('mfm_guest')) return false; } catch (e) {} // v126: jogar sem conta, só neste aparelho
    if (A.offline) { try { return !localStorage.getItem('mfm_login'); } catch (e) { return true; } }
    return !A.signedIn();
  }
  // ---------- v200: idade (13+) no 1.º arranque e aceitação dos Termos e da Privacidade (versão e data ficam gravadas neste aparelho) ----------
  // Não se pede data de nascimento: só uma faixa («13–17» ou «18+»), que fica em mfm_consent.age (serve mais tarde para anúncios não personalizados a menores). Menos de 13: não se joga (mfm_consent.u13).
  // Quem já tinha jogos gravados também passa por aqui uma vez; os saves não são tocados. Mudar LEGAL_V quando os textos legais mudarem: volta a pedir. Não corre em testes automáticos (navigator.webdriver) salvo ?gate=1.
  var LEGAL_V = '2026-12-22';
  function consentGet() { try { return JSON.parse(localStorage.getItem('mfm_consent') || 'null') || {}; } catch (e) { return {}; } }
  function needConsent() {
    if (!/[?&]gate=1/.test(location.search) && navigator.webdriver) return false;
    var c = consentGet(); return c.u13 ? true : c.v !== LEGAL_V || (c.age !== '13-17' && c.age !== '18+');
  }
  function consentScreen(app) {
    var c = consentGet(), u13 = !!c.u13, sel = U.ageSel || '';
    var ab = function (k, t) { return '<button type="button" class="agebtn' + (sel === k ? ' on' : '') + '" data-act="agepick" data-b="' + k + '" aria-pressed="' + (sel === k) + '">' + t + '</button>'; };
    app.innerHTML = '<div class="title"><div class="card tcard logincard"><div class="tc-l"><div class="logo logoimg"><img alt="Mister - Treinador Futebol" src="' + logoSrc() + '"><small>2026/27 · ' + APP_V + '</small></div></div><div class="tc-r">' +
      (u13 ? '<h2 style="margin-top:6px">Ainda não podes jogar</h2><p>O Mister é para maiores de 13 anos. Pede a um adulto ou volta quando tiveres idade.</p><p class="dim" style="font-size:11.5px">Neste aparelho só fica guardado que és menor de 13 anos. Para apagar esse registo: <a href="apagar-conta.html" target="_blank" rel="noopener">apagar-conta.html</a>. Contacto: <a href="mailto:nisartspt@gmail.com">nisartspt@gmail.com</a>.</p>'
        : '<h2 style="margin-top:6px">Antes de jogar</h2><p style="margin:4px 0">Qual é a tua idade?</p><div class="agerow">' + ab('u13', 'Menos de 13') + ab('13-17', '13 a 17') + ab('18+', '18 ou mais') + '</div>' +
          '<p class="dim" style="font-size:11.5px;margin:10px 0 2px">Ao continuar aceitas os Termos e a Política de privacidade. Não pedimos a data de nascimento.</p><p style="font-size:11.5px;margin:0 0 6px"><a href="termos.html" target="_blank" rel="noopener">Termos de utilização</a> · <a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade</a></p>' +
          '<div class="row"><button class="pri" data-act="consent"' + (sel ? '' : ' disabled') + '>Aceitar e continuar</button></div>') +
      '</div></div></div>';
  }
  var LOGO_SRC = null;
  function logoSrc() { if (LOGO_SRC == null) { var m = /src="(data:image\/[a-z+]+;base64,[^"]+)"/.exec(titleScreen.toString()); LOGO_SRC = m ? m[1] : 'icon-192.png'; } return LOGO_SRC; }
  function loginScreen(app) {
    var A = AUTH(), off = A.offline, old = A.anon && A.anon();
    app.innerHTML = '<div class="title"><div class="card tcard logincard"><div class="tc-l"><div class="logo logoimg"><img alt="Mister - Treinador Futebol" src="' + logoSrc() + '"><small>2026/27 · ' + APP_V + '</small></div></div><div class="tc-r">' +
      '<h2 style="margin-top:6px">Entra para jogar</h2>' +
      (off ? '<p>Sem ligação à internet. Liga-te para entrares pela primeira vez neste aparelho.</p><div class="row"><button class="pri" data-act="reload">Tentar de novo</button><button data-act="guest">Jogar sem conta</button></div><p class="dim" style="font-size:11px">Sem conta, os jogos ficam só neste aparelho (sem nuvem nem jogo online).</p>'
        : '<p class="dim">' + (old ? 'Agora é preciso entrar com uma conta. Os jogos que já tens neste aparelho continuam cá e passam a ficar guardados na tua conta.' : 'Os teus jogos ficam guardados na tua conta e abrem no telemóvel e no PC.') + '</p>' +
        '<button class="pri gbtn" data-act="glogin"><span class="gg"><svg viewBox="0 0 48 48" width="18" height="18"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-5 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg></span>Entrar com Google</button>' +
        (A.email ? '<div class="orl"><span>ou com email</span></div><label class="fld"><span>Email</span><input id="lem" type="email" autocomplete="email"></label><label class="fld"><span>Palavra-passe</span><input id="lpw" type="password" autocomplete="current-password"></label>' +
          '<div class="row"><button data-act="elogin">Entrar</button><button data-act="ecreate">Criar conta</button><span class="grow"></span><button class="sm" data-act="ereset">Esqueci-me da palavra-passe</button></div>' : '') +
        '<div class="row" style="margin-top:10px"><button data-act="guest">Jogar sem conta (só neste aparelho)</button></div><p class="dim" style="margin-top:14px;font-size:11px">Ao entrar, guardamos o teu identificador, email e jogos gravados para poderes jogar em vários aparelhos. Podes apagar a conta e todos os dados a qualquer momento em Opções → Conta.</p>') +
      '</div></div></div>';
    var re = A.redirectError && A.redirectError(); if (re && !U.reShown) { U.reShown = 1; toast(authErr(re), true); }
  }
  function authErr(e) {
    var c = (e && e.code) || '';
    if (/popup-closed-by-user|cancelled-popup/.test(c)) return 'Login cancelado.';
    if (/network/.test(c)) return 'Sem ligação à internet. Tenta de novo.';
    if (/wrong-password|invalid-credential|invalid-login|user-not-found/.test(c)) return 'Email ou palavra-passe errados.';
    if (/email-already-in-use/.test(c)) return 'Já existe uma conta com este email. Usa Entrar.';
    if (/weak-password/.test(c)) return 'A palavra-passe tem de ter pelo menos 6 caracteres.';
    if (/invalid-email/.test(c)) return 'Esse email não é válido.';
    if (/operation-not-allowed/.test(c)) return 'Este método de entrada não está ativo.';
    if (/unauthorized-domain/.test(c)) return 'Este endereço não está autorizado no Firebase.';
    if (/requires-recent-login/.test(c)) return 'Por segurança, entra outra vez e repete.';
    if (/functions\/(unavailable|internal|deadline-exceeded|resource-exhausted)|app-check|appcheck/.test(c)) return 'O servidor não respondeu. Confirma a ligação e tenta de novo.';
    return 'Não consegui: ' + ((e && e.message) || e);
  }
  function acctPanel() {
    var A = AUTH(), u = A && A.user && A.user(); if (!u || u.anon) return '';
    var met = u.prov === 'google' ? 'Google' : u.prov === 'password' ? 'Email e palavra-passe' : 'Outro',
      id = u.uid ? String(u.uid).slice(-6).toUpperCase() : '—', nm = u.name ? '<div>Nome: <b>' + esc(u.name) + '</b></div>' : '';
    return '<div class="panel"><h3>👤 Conta</h3><div class="dim" style="margin:0 0 8px;line-height:1.5">' + nm +
      '<div>Método de entrada: <b>' + met + '</b></div><div>Email: <b>' + esc(u.email || 'sem email') + '</b></div>' +
      '<div>ID da conta: <b style="font-family:monospace;letter-spacing:1px">…' + esc(id) + '</b> <small>(só tu o vês)</small></div>' +
      '<div>Os jogos gravados ficam nesta conta.</div></div>' +
      '<div class="row"><button class="bad" data-act="delacct">Apagar conta</button></div></div>';
  }
  function delAcctModal() {
    var A = AUTH(), u = A.user(); closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov"><div class="modal delm" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>Apagar conta</h2>' +
      '<p>Vais apagar a conta <b>' + esc(u.email || u.name || '') + '</b> e todos os dados do Mister ligados a ela:</p>' +
      '<ul class="tutl"><li>todos os jogos gravados na tua conta (na nuvem);</li><li>os jogos gravados neste aparelho;</li><li>a conta de acesso ao Mister.</li></ul>' +
      '<p class="loss"><b>Isto não dá para desfazer.</b></p>' +
      (u.prov === 'password' ? '<label class="fld"><span>Palavra-passe</span><input id="delpw" type="password" autocomplete="current-password"></label>' : '<p class="dim">Pode aparecer a janela do Google para confirmares que és tu.</p>') +
      '<label class="fld"><span>Escreve <b>APAGAR</b> para confirmar</span><input id="delok" autocomplete="off" autocapitalize="characters"></label>' +
      '<div class="row" style="margin-top:10px"><span class="grow"></span><button data-act="closeov">Cancelar</button><button class="bad" id="delgo" data-act="delacctgo" disabled>Apagar conta para sempre</button></div></div></div>');
    $('#delok').oninput = function () { $('#delgo').disabled = this.value.trim().toUpperCase() !== 'APAGAR'; };
  }
  function wipeLocal() {
    try { JN.limpar(); } catch (e) {}
    return new Promise(function (res) {
      try { if (DB.db) DB.db.close(); } catch (e) {}
      try { var r = indexedDB.deleteDatabase('mister-fm'); r.onsuccess = r.onerror = r.onblocked = function () { res(); }; } catch (e) { res(); }
      setTimeout(res, 3000);
    }).then(function () { try { Object.keys(localStorage).filter(function (k) { return k.indexOf('mfm_') === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {} });
  }
  function accountDelete() {
    var A = AUTH(), b = $('#delgo'), pw = ($('#delpw') || {}).value, rooms = [], sv = ON.saved();
    if (sv && sv.code) rooms.push(sv.code); if (ON.code && rooms.indexOf(ON.code) < 0) rooms.push(ON.code);
    if (b) { b.disabled = true; b.textContent = 'A apagar…'; }
    A.reauth(pw).then(function () {
      if (ON.timer) { clearInterval(ON.timer); ON.timer = null; }
      return A.deleteAccount(rooms);
    }).then(wipeLocal).then(function () {
      closeOv(); U.screen = 'title';
      $('#app').innerHTML = '<div class="handover"><div><div class="big">Conta apagada</div><p>A tua conta e os teus dados do Mister foram apagados.</p><button class="pri" data-act="reload">Voltar ao início</button></div></div>';
    }).catch(function (e) { if (b) { b.disabled = false; b.textContent = 'Apagar conta para sempre'; } toast(authErr(e) + (/functions\/(unavailable|internal|deadline-exceeded|resource-exhausted)|app-check|appcheck/.test((e && e.code) || '') ? ' A conta pode não ter ficado apagada: repete «Apagar conta».' : ''), true); });
  }
  // ---------- Modo Online (v149, fase 1: escolha de clube, um por conta; a simulação no servidor é a fase 2) ----------
  // ---------- v213: aviso 10 minutos antes da jornada do Mundo Livre (09:00 e 20:00, hora de Lisboa) — só na app Android ----------
  // Avisos locais (plugin @capacitor/local-notifications): agendados no próprio telemóvel, sem servidor e sem enviar dados. Só para quem tem clube no Mundo Livre.
  // Agenda os próximos 14 dias de cada vez que o jogo abre (as horas de Lisboa são convertidas para a hora do telemóvel, com mudança de hora incluída).
  var JN = {
    ID0: 71000, DIAS: 14, HORAS: [[9, 0], [20, 0]], ANTES: 10,
    pl: function () { try { return window.Capacitor.registerPlugin('LocalNotifications'); } catch (e) { return null; } },
    ok: function () { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && JN.pl()); },
    on: function () { try { return localStorage.getItem('mfm_avisojogo') !== '0'; } catch (e) { return true; } },
    clube: function () { try { return localStorage.getItem('mfm_mundoclube') === '1'; } catch (e) { return false; } },
    setClube: function (v) { try { localStorage.setItem('mfm_mundoclube', v ? '1' : '0'); } catch (e) {} JN.sync(true); },
    perm: 'prompt',
    // apaga os avisos agendados (apagar conta / terminar sessão)
    limpar: function () { try { localStorage.setItem('mfm_mundoclube', '0'); } catch (e) {} if (!JN.ok()) return Promise.resolve(); var P = JN.pl(); return JN.cancelAll(P).catch(function () {}); },
    // instante (ms) em que são h:m em Lisboa no dia y-mo-d
    lis: function (y, mo, d, h, m) {
      var f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
      var off = function (t) { var p = {}; f.formatToParts(new Date(t)).forEach(function (x) { p[x.type] = +x.value; }); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(t / 60000) * 60000; };
      var g = Date.UTC(y, mo, d, h, m); var t = g - off(g); return g - off(t);
    },
    // lista de avisos: [{ id, at (ms), h, m }] para os próximos dias (a partir de "agora")
    plano: function (agora) {
      var f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', year: 'numeric', month: 'numeric', day: 'numeric' }), p = {}, out = [], i, j, base;
      f.formatToParts(new Date(agora)).forEach(function (x) { p[x.type] = +x.value; });
      base = Date.UTC(p.year, p.month - 1, p.day);
      for (i = 0; i <= JN.DIAS; i++) for (j = 0; j < JN.HORAS.length; j++) {
        var dt = new Date(base + i * 86400000), jogo = JN.lis(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate(), JN.HORAS[j][0], JN.HORAS[j][1]), at = jogo - JN.ANTES * 60000;
        if (at > agora + 5000) out.push({ id: JN.ID0 + i * 2 + j, at: at, h: JN.HORAS[j][0] });
      }
      return out.slice(0, JN.DIAS * 2);
    },
    check: function () { var P = JN.pl(); return P.checkPermissions().then(function (r) { JN.perm = r && r.display || 'prompt'; return JN.perm; }, function () { return 'denied'; }); },
    cancelAll: function (P) {
      return P.getPending().then(function (r) { var l = ((r && r.notifications) || []).filter(function (n) { return n.id >= JN.ID0 && n.id < JN.ID0 + 100; }).map(function (n) { return { id: n.id }; }); return l.length ? P.cancel({ notifications: l }) : null; });
    },
    // põe os avisos de acordo com o estado: tem clube no Mundo, interruptor ligado e permissão dada. Em qualquer outro caso apaga os que existirem.
    sync: function (pedir) {
      if (!JN.ok()) return Promise.resolve(false);
      var P = JN.pl();
      return JN.cancelAll(P).then(function () {
        if (!JN.on() || !JN.clube()) return false;
        return JN.check().then(function (pm) { return pm === 'prompt' && pedir ? P.requestPermissions().then(function (r) { JN.perm = r && r.display || 'denied'; return JN.perm; }) : pm; }).then(function (pm) {
          if (pm !== 'granted') return false;
          return Promise.resolve(P.createChannel && P.createChannel({ id: 'jogo', name: 'Hora do jogo', description: 'Aviso 10 minutos antes da jornada (09:00 e 20:00)', importance: 4, visibility: 1, vibration: true })).catch(function () {}).then(function () {
            var pl = JN.plano(Date.now()); if (!pl.length) return false;
            return P.schedule({ notifications: pl.map(function (x) { return { id: x.id, title: '⚽ Jogo daqui a 10 minutos', body: 'A jornada das ' + (x.h < 10 ? '0' : '') + x.h + ':00 está quase a começar. Confirma a tática e o onze.', channelId: 'jogo', isExactNotification: false, schedule: { at: new Date(x.at), allowWhileIdle: true } }; }) }).then(function () { return true; });
          });
        });
      }).catch(function () { return false; });
    },
    set: function (v) {
      try { localStorage.setItem('mfm_avisojogo', v ? '1' : '0'); } catch (e) {}
      JN.sync(true).then(function (ok) {
        if (v && JN.clube() && !ok && JN.perm === 'denied') toast('Os avisos estão bloqueados no telemóvel. Ativa-os em Definições → Apps → Mister → Notificações.', true);
        else if (v && !JN.clube()) toast('Avisos ligados. Começam quando tiveres um clube no Mundo Livre.');
        else toast(v ? '🔔 Avisos ligados: 10 minutos antes das 09:00 e das 20:00.' : 'Avisos desligados.');
        render();
      });
      render();
    },
    panel: function () {
      if (!JN.ok()) return '';
      var on = JN.on(), bloq = on && JN.perm === 'denied';
      return '<div class="panel"><h3>Avisos da hora do jogo</h3><p class="dim">No Mundo Livre, o telemóvel avisa 10 minutos antes das jornadas das 09:00 e das 20:00 (hora de Lisboa). Os avisos ficam só neste telemóvel.' + (bloq ? ' <b>Estão bloqueados no telemóvel: ativa as notificações do Mister nas definições do Android.</b>' : '') + '</p><div class="row"><button data-act="avisojogo" aria-pressed="' + on + '">' + (on ? '🔔 Avisos ligados (desligar)' : '🔕 Avisos desligados (ligar)') + '</button></div></div>';
    }
  };
  var MD = {
    cat: null, taken: {}, me: null, cl: null, hist: null, tac: null, loading: false, sel: -1, busy: false, err: '', q: '', tier: 0, only: true, lim: 60, name: '',
    api: function () { return AUTH() && AUTH().mundo; },
    open: function () { if (!FEATURES.mundo) return; U.screen = 'mundo'; MD.err = ''; MD.sel = -1; MD.auto = true; MD.load(); render(); }, // v201: quem já tem equipa entra logo no jogo (MD.auto), sem passar pelo menu intermédio
    load: function () {
      if (!MD.cat) MD.cat = G.worldCatalog();
      MD.loading = true;
      if (BONUS.tried) bonusPedir('b'); // v161: ao entrar no Modo Online, vê se a 2.ª parte do bónus de boas-vindas já pode ser paga
      var euErro = false; Promise.all([MD.api().clubes(), MD.api().eu().catch(function () { euErro = true; return null; })]).then(function (r) { MD.taken = r[0]; MD.me = r[1]; if (!euErro) JN.setClube(!!(MD.me && MD.me.club >= 0)); /* v208: se a rede falhar não se mexe nos avisos */ MD.loading = false; MD.err = ''; if (MD.me && MD.me.club >= 0) { MD.telSend(); MD.more(); if (MD.auto && U.screen === 'mundo') { MD.auto = false; MD.play(); return; } } MD.auto = false; if (U.screen === 'mundo') render(); })
        .catch(function (e) { MD.loading = false; MD.auto = false; MD.err = (e && e.message) || 'Não consegui ler o mundo.'; if (U.screen === 'mundo') render(); });
    },
    more: function () {
      var c = MD.cat[MD.me.club]; if (!c) return;
      MD.api().classificacao(c.lg + '_' + c.grp).then(function (k) { MD.cl = k; if (U.screen === 'mundo') render(); }).catch(function () {});
      MD.api().historico().then(function (h) { MD.hist = h; if (U.screen === 'mundo') render(); }).catch(function () {});
    },
    saveTac: function () {
      var f = $('#mdform'), m = $('#mdment'); if (!f || !m) return; MD.tac = { form: f.value, ment: m.value };
      MD.api().tatica({ form: f.value, ment: m.value, ins: {} }).then(function () { toast('Tática guardada. Vale a partir do próximo dia.'); }, function (e) { toast((e && e.message) || 'Não consegui guardar a tática.', true); });
    },
    notif: function () {
      if (!window.Notification) return toast('Este aparelho não suporta avisos.', true);
      Notification.requestPermission().then(function (p) {
        if (p !== 'granted') return toast('Os avisos ficaram desligados.', true);
        var cfg = window.MISTER_FIREBASE || {}; if (!cfg.vapidKey || !window.firebase || !firebase.messaging) return toast('Avisos ligados neste aparelho; o servidor ainda não tem a chave de notificações.');
        fcmToken(cfg).then(function (t) { return t && MD.api().token(t); }).then(function () { toast('Avisos ligados.'); render(); }).catch(function () { toast('Não consegui ligar os avisos.', true); });
      });
    },
    // ---- v152: jogar o mundo durante o dia (tudo menos a jornada, que é às 09:00 e às 20:00) ----
    NEG: /^(ad[A-Z]|shop|ytNow$|ytQuick$|ytApply$|wait|ed[A-Z]|addHuman$|changeClub$|newWorld$|endWeek$|load$|mundo)/,
    RO: { contractPreview: 1, trialDemand: 1, loansOut: 1, loanOpts: 1, trialInfo: 1, rvNext: 1, oppReport: 1 },
    EXTRA: { release: 1, respondOffer: 1, dealRespond: 1 },
    // funções do motor cujo 1.º parâmetro é o índice do treinador e que mudam o jogo (as de leitura e as da Loja/jogos ficam de fora). Gerada com o servidor: ver permitidas() em functions/mundo-sim.js
    H: { torneioJovem: 1, dmDia: 1, treinoAmigavel: 1, msTac: 1, youthSend: 1, upgrade: 1, loanOut: 1, loanRespond: 1, loanIn: 1, facUpgrade: 1, stadExpand: 1, buyLic: 1, setTix: 1, dealPropose: 1, scoutNow: 1, makeOffer: 1, signFree: 1, sgTake: 1, setCaptain: 1, renamePlayer: 1, reqRespond: 1, setSP: 1, setPI: 1, loanRecall: 1, stfHire: 1, stfFire: 1, boardAsk: 1, youthTrain: 1, ytLineup: 1, prospectDismiss: 1, trialSign: 1, scoutSend: 1, scoutRecall: 1, prospectSign: 1, trialKeep: 1, rarReveal: 1, rvLater: 1, ctAct: 1, pzOpen: 1, evOpen: 1, evEquip: 1, evUnequip: 1, pzDone: 1, pzStreak: 1, rwPick: 1, rwFlip: 1, rwDone: 1, ycPick: 1, ycDone: 1, invPts: 1, invLvl: 1, invLvlStad: 1, invClk: 1, bancoDia: 1, invDbl: 1, contractNegotiate: 1 },
    prim: function (v) { return v === null || ['number', 'string', 'boolean'].indexOf(typeof v) >= 0 || (Array.isArray(v) && v.length < 40 && v.every(MD.prim)) || (v && typeof v === 'object' && Object.keys(v).length < 20 && Object.keys(v).every(function (k) { return MD.prim(v[k]); })); },
    wrap: function () {
      if (MD.wrapped) return; MD.wrapped = true;
      Object.keys(G).forEach(function (n) {
        var o = G[n]; if (typeof o !== 'function' || MD.NEG.test(n) || MD.RO[n]) return;
        var hid = !!MD.H[n]; // lista fixa: algumas funções já vêm embrulhadas pelo diário da espera e a assinatura não se lê
        if (!hid && !MD.EXTRA[n]) return;
        G[n] = function () {
          var a = Array.prototype.slice.call(arguments), m = U.mundo; if (m && !m.replay && m.q.length >= MD.MAXQ && (!hid || a[0] === m.idx)) { toast('Muitas ações seguidas nesta jornada. Espera pela próxima.', true); return { ok: false, txt: 'Muitas ações seguidas nesta jornada. Espera pela próxima.' }; } // v180: recusa ANTES de aplicar, para o ecrã nunca mostrar uma jogada que o servidor não faz
          if (m) G.seedRnd(MD.seed(m.q.length)); // v180: semente da ação (igual à do servidor)
          var cp = null; if (m && !m.replay) { try { cp = MD.canon(a); } catch (x) {} } // v211: cópia dos argumentos antes de o motor os poder alterar: a lista enviada tem de ser igual à que o servidor repete
          var r; try { r = o.apply(G, a); } finally { if (m) G.seedRnd(null); }
          if (m && !m.replay) { var rest = cp ? (hid ? cp.slice(1) : cp) : (hid ? a.slice(1) : a); if ((!hid || a[0] === m.idx) && MD.prim(rest) && !(r && r.ok === false)) MD.rec(n, rest); }
          return r;
        };
      });
    },
    // v195: o que é só do aparelho (tutoriais vistos, avisos de nível, separador aberto) fica guardado aqui. O estado do mundo vem do servidor em cada entrada e não sabia disto, por isso os tutoriais repetiam-se.
    uiKey: function () { return 'mfm_mdui_' + (CLD.uid || ''); },
    uiGet: function () { try { return JSON.parse(localStorage.getItem(MD.uiKey()) || 'null') || {}; } catch (e) { return {}; } },
    uiPut: function (f) { try { var v = MD.uiGet(); f(v); localStorage.setItem(MD.uiKey(), JSON.stringify(v)); } catch (e) {} },
    uiSave: function () {
      if (!U.mundo || U.mundo.replay || !S()) return; var h = H(); if (!h) return;
      var uj = JSON.stringify(MD.uiOf()); if (uj !== MD.uiSent) { MD.uiSent = uj; MD.flushSoon(800); } // v209: só vai para a conta quando muda
      MD.uiPut(function (v) { v.rd = v.rd || {}; (h.msgs || []).forEach(function (m) { if (m.read && m.id != null) v.rd[m.id] = 1; }); var kr = Object.keys(v.rd); if (kr.length > 400) kr.slice(0, kr.length - 400).forEach(function (k) { delete v.rd[k]; }); v.tz = h.tz || {}; v.tut = h.tut || {}; v.lvd = v.lvd || []; (h.lvd || []).forEach(function (l) { if (v.lvd.indexOf(l) < 0) v.lvd.push(l); }); });
    },
    uiOf: function () { var h = H(); return h ? { tz: h.tz || {}, tut: h.tut || {} } : null; }, // v209: o que vai para a conta
    uiSoon: function () { if (MD.uT) return; MD.uT = setTimeout(function () { MD.uT = null; MD.uiSave(); }, 800); }, // v219: grava já as mensagens lidas
    uiApply: function (h) {
      var v = MD.uiGet(), sv = (MD.me && MD.me.ui) || {}; (h.msgs || []).forEach(function (m) { if (v.rd && v.rd[m.id]) m.read = true; }); h.tz = Object.assign({}, h.tz || {}, sv.tz || {}, v.tz || {}); h.tut = Object.assign({}, h.tut || {}, sv.tut || {}, v.tut || {}); // v209: a conta também lembra os tutoriais
      if (h.lvq && v.lvd) h.lvq = h.lvq.filter(function (l) { return v.lvd.indexOf(l) < 0; });
    },
    // v188: telemetria do arranque (só contagens): toques em separadores ainda bloqueados. Fica no aparelho e vai com a presença (functions/mundo.js mundoPresenca)
    telKey: function () { return 'mfm_mdtel_' + (CLD.uid || ''); },
    telLk: function (k) { if (!U.mundo || !k) return; try { var t = JSON.parse(localStorage.getItem(MD.telKey()) || '{}'); t[k] = Math.min(20, (t[k] || 0) + 1); localStorage.setItem(MD.telKey(), JSON.stringify(t)); } catch (e) {} },
    telSend: function () { var t = null; try { t = JSON.parse(localStorage.getItem(MD.telKey()) || 'null'); } catch (e) {} if (!t || !Object.keys(t).length) return MD.api().presenca().catch(function () {}); try { localStorage.removeItem(MD.telKey()); } catch (e) {} return MD.api().presenca({ lk: t }).catch(function () { try { var o = JSON.parse(localStorage.getItem(MD.telKey()) || '{}'); Object.keys(t).forEach(function (k) { o[k] = Math.min(20, (o[k] || 0) + t[k]); }); localStorage.setItem(MD.telKey(), JSON.stringify(o)); } catch (e) {} }); },
    qKey: function () { return 'mfm_mdq_' + (CLD.uid || ''); },
    MAXQ: 1000, // v203: igual ao servidor (functions/mundo.js MAX_ACOES=1000, 200 KB; publicado com os PRs 211/212). A v196b tinha-o em 200 e a v201 encheu a fila com sgTake/pzStreak automáticos; o servidor só aceita listas que continuam a guardada, por isso essas ações não se podem apagar, só dar espaço.
    seed: function (i) { return (CLD.uid || '') + '|' + U.mundo.tick + '|' + i; },
    // v212: cópia com as chaves dos objetos por ordem alfabética, que é a ordem em que o Firestore as devolve: o servidor compara a lista guardada com a enviada em texto, e uma ordem diferente dava «a lista não bate» mesmo com um só aparelho
    rebase: function () { var api = MD.api(); if (!api.acoesLer) return; api.acoesLer().then(function (x) { if (x && Array.isArray(x.lote)) MD.base = x.lote; }, function () {}); }, // v213: lê o que o servidor guardou, para enviar a mesma forma da próxima vez
    // v213: diagnóstico sem dados pessoais: código do erro e onde a lista enviada deixa de bater com a do servidor
    diag: function (c, sent, srv) {
      var d = c, i = -1; try { if (Array.isArray(srv)) { for (var k = 0; k < Math.max(sent.length, srv.length); k++) { if (!sent[k] || !srv[k] || sent[k].f !== srv[k].f || JSON.stringify(sent[k].a) !== JSON.stringify(srv[k].a)) { i = k; break; } } d += ' · env ' + sent.length + ' / srv ' + srv.length + (i >= 0 ? ' · difere em #' + i + ' ' + String((srv[i] || sent[i] || {}).f || '?') : ' · prefixo igual'); if (i >= 0) { d += ' · ordem ' + (sent[i] && srv[i] && JSON.stringify(MD.canon(sent[i].a)) === JSON.stringify(MD.canon(srv[i].a)) ? 'das chaves' : 'dos valores'); console.warn('MD diag', JSON.stringify(sent[i]), JSON.stringify(srv[i])); } } } catch (x) {}
      MD.lastDiag = d; return d;
    },
    canon: function (v) { if (Array.isArray(v)) return v.map(MD.canon); if (v && typeof v === 'object') { var o = {}; Object.keys(v).sort().forEach(function (k) { if (v[k] !== undefined) o[k] = MD.canon(v[k]); }); return o; } return v === undefined ? null : v; },
    rec: function (f, a) { var m = U.mundo; if (m.q.length >= MD.MAXQ) return; m.q.push({ f: f, a: a }); MD.save(); MD.flush(); }, // v180: vai logo para o servidor, sem espera
    save: function () { try { localStorage.setItem(MD.qKey(), JSON.stringify({ tick: U.mundo.tick, q: U.mundo.q, tac: S() ? MD.tacOf() : null })); } catch (e) {} }, // v198: guarda também a tática (formação, mentalidade, onze, instruções): o servidor tem-na, mas o jogo reabre com o estado da última jornada e ela perdia-se
    // v198: repõe a tática guardada neste aparelho (mesmos campos que o servidor aplica em aplicarTacCompleta)
    applyTac: function (club, t) {
      var c = S().clubs[club]; if (!c || !t || typeof t !== 'object') return;
      if (typeof t.form === 'string' && MD_FORMS.indexOf(t.form) >= 0) c.tac.form = t.form;
      if (t.ment === 'def' || t.ment === 'bal' || t.ment === 'att') c.tac.ment = t.ment;
      if (t.ins && typeof t.ins === 'object') ['press', 'width', 'tempo', 'line', 'pass'].forEach(function (k) { var v = t.ins[k]; if (v === 0 || v === 1 || v === 2) c.tac.ins[k] = v; });
      var mine = function (i) { var p = S().players[i]; return Number.isInteger(i) && p && p.club === club; };
      try { var fora = (t.xi || []).filter(function (i) { return i !== -1 && !mine(i); }).length; MD.motivos.push('tática: ' + (fora ? fora + ' do onze já não estão no plantel' : 'repôs formação ' + t.form + ' e onze')); } catch (x) {}
      if (Array.isArray(t.xi) && t.xi.length === c.tac.xi.length) { // v218: um jogador que já não está no plantel (contratação que não se repetiu) deixa só o seu lugar vago, em vez de perder o onze todo
        c.tac.xi = t.xi.map(function (i) { return i === -1 || mine(i) ? i : -1; }); if (Array.isArray(t.subs) && t.subs.length <= 12 && t.subs.every(mine)) c.tac.subs = t.subs.filter(function (i) { return c.tac.xi.indexOf(i) < 0; }); c.tac.auto = !!t.auto;
      }
      if (t.sp && typeof t.sp === 'object') { c.tac.sp = c.tac.sp || { pen: -1, fk: -1, cor: -1 }; ['pen', 'fk', 'cor'].forEach(function (k) { if (Number.isInteger(t.sp[k]) && (t.sp[k] === -1 || mine(t.sp[k]))) c.tac.sp[k] = t.sp[k]; }); }
      try { if (c.tac.auto || !(c.tac.xi || []).some(function (i) { return i >= 0; })) G.autoLineup(c); else G.validateLineup(c); } catch (e) { G.autoLineup(c); }
    },
    tacOf: function () { var c = S().clubs[U.mundo.club], t = c.tac; return { form: t.form, ment: t.ment, ins: t.ins, xi: t.xi, subs: t.subs, sp: t.sp, auto: !!t.auto }; },
    flushSoon: function (ms) { if (MD.ft) clearTimeout(MD.ft); MD.ft = setTimeout(MD.flush, ms || 1500); }, // só para repetir depois de falhar
    // v180: envio imediato; se já há um envio a correr, junta-se e envia de novo logo a seguir com tudo
    flush: function () {
      if (MD.ft) { clearTimeout(MD.ft); MD.ft = null; } var m = U.mundo; if (!m || !S()) return Promise.resolve();
      if (MD.fly) { MD.dirty = true; return MD.fly; }
      MD.dirty = false;
      var L = m.q, B = MD.base; // v213: a parte já guardada vai tal como o servidor a devolveu (mesma ordem das chaves), só as ações novas são do aparelho
      if (B && B.length && B.length <= m.q.length && B.every(function (c, i) { return c.f === m.q[i].f && JSON.stringify(MD.canon(c.a)) === JSON.stringify(MD.canon(m.q[i].a)); })) L = B.concat(m.q.slice(B.length));
      MD.fly = MD.api().acoes(L, MD.tacOf(), MD.uiOf()).then(function () { MD.fly = null; MD.bo = 0; MD.warned = 0; MD.adoptN = 0; MD.rebase(); if (MD.dirty && U.mundo) MD.flushSoon(550); }, function (e) {
        MD.fly = null; var c = String((e && e.code) || '').replace('functions/', '');
        if (c === 'failed-precondition' && e.details && Array.isArray(e.details.lote) && !MD.adopt && (MD.adoptN || 0) < 3) { MD.adoptN = (MD.adoptN || 0) + 1; // v212: no máximo 3 recargas seguidas; antes repetia para sempre e o jogo ficava preso em «A abrir o mundo…»
          // v180: outro aparelho da mesma conta já gravou ações: adota a lista do servidor e recarrega o mundo (as ações só locais perdem-se, avisa-se)
          MD.base = e.details.lote; var dg = MD.diag(c, L, e.details.lote); MD.adopt = 1; if (MD.ft) { clearTimeout(MD.ft); MD.ft = null; } try { localStorage.setItem(MD.qKey(), JSON.stringify({ tick: m.tick, q: e.details.lote, tac: e.details.tac && typeof e.details.tac === 'object' ? e.details.tac : null })); } catch (x) {}
          toast('Outro aparelho já guardou ações neste mundo. A recarregar com a lista do servidor… (' + dg + ')', true);
          setTimeout(function () { MD.adopt = 0; if (U.mundo === m) { MD.exit(); MD.play(); } }, 400); return;
        }
        if (c === 'failed-precondition' || c === 'permission-denied' || c === 'unauthenticated') { MD.bo = 0; toast('Não consegui guardar as tuas ações. Fecha e volta a abrir o Modo Online. (' + (e && e.details && Array.isArray(e.details.lote) ? MD.diag(c, L, e.details.lote) : c + ' · ' + String((e && e.message) || '').slice(0, 60)) + ')', true); return; } // erro permanente: não insiste
        if (c === 'resource-exhausted' && /^Calma/.test(String((e && e.message) || ''))) { MD.flushSoon(600); return; } // v197: o servidor só aceita 1 envio por 0,4 s: repete em silêncio, sem aviso nem recuo
        if (!MD.warned) { MD.warned = 1; toast('Ainda não consegui guardar as tuas ações no servidor. Mantém a app aberta: continuo a tentar.', true); } // v196b: antes falhava em silêncio
        MD.bo = Math.min(60000, MD.bo ? MD.bo * 2 : 1500); MD.flushSoon(MD.bo); // recuo: 1,5 s, 3 s, 6 s … até 60 s
      });
      return MD.fly;
    },
    // v161: duas jornadas por dia, às 09:00 e às 20:00 de Lisboa
    JORN: [9, 20],
    proxima: function () {
      try {
        var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()), now = (+p[0].value % 24) * 60 + (+p[2].value), best = null;
        MD.JORN.forEach(function (j) { var m = ((j * 60 - now) + 1440) % 1440; if (best === null || m < best.mins) best = { h: j, mins: m }; });
        return best;
      } catch (e) { return { h: 20, mins: 0 }; }
    },
    hh: function (h) { return (h < 10 ? '0' : '') + h + ':00'; },
    nextTxt: function () {
      var n = MD.proxima(), mins = n.mins;
      return 'às ' + MD.hh(n.h) + (mins ? ' (dentro de ' + (mins >= 60 ? Math.floor(mins / 60) + ' h ' : '') + (mins % 60) + ' min)' : '');
    },
    // v162: contagem decrescente até à próxima jornada ("Jogo em 5 h 20 min")
    cdTxt: function () {
      var m = MD.proxima().mins, h = Math.floor(m / 60), r = m % 60;
      return m < 1 ? 'Jogo a começar' : 'Jogo em ' + (h ? h + ' h' + (r ? ' ' : '') : '') + (r ? r + ' min' : '');
    },
    cdPill: function () { return '<span class="nx-pill info md-cd">⏳ ' + MD.cdTxt() + '</span>'; },
    // v162: o resumo "Desde a tua última visita" fica guardado até ser dispensado ou até ao dia seguinte (hora de Lisboa)
    dayKey: function () { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); } },
    sumKey: function () { return 'mfm_mdsum_' + (CLD.uid || ''); },
    resumo: function () { try { var v = JSON.parse(localStorage.getItem(MD.sumKey()) || 'null'); return v && v.d === MD.dayKey() && v.l && v.l.length ? v.l : []; } catch (e) { return []; } },
    saveResumo: function (nv) {
      if (!nv.length) return; var old = MD.resumo(), t = {}; old.forEach(function (x) { t[x.tick] = 1; });
      var l = old.concat(nv.filter(function (x) { return !t[x.tick]; })).slice(-8);
      try { localStorage.setItem(MD.sumKey(), JSON.stringify({ d: MD.dayKey(), l: l })); } catch (e) {}
    },
    dismissResumo: function () { try { localStorage.removeItem(MD.sumKey()); } catch (e) {} },
    // v199: «Ver o jogo». O servidor guarda o relato de cada jogo do teu clube (mundo/w1/jogos); ao entrar abre o jogo mais recente que ainda não viste e, nos outros, há o botão «Ver o jogo» nos resumos.
    // v206: o jogo só deixa de ser «novo» depois de o abrires (mfm_mdver_<uid>), e a abertura automática espera até 60 s por tutoriais e avisos abertos (antes desistia ao fim de 4,5 s e o jogador só via o resultado)
    verKey: function () { return 'mfm_mdver_' + (CLD.uid || ''); },
    verSeen: function () { try { return +localStorage.getItem(MD.verKey()) || 0; } catch (e) { return 0; } },
    verMark: function (t) { try { if (t > MD.verSeen()) localStorage.setItem(MD.verKey(), String(t)); } catch (e) {} },
    verUltimo: function () { // o jogo mais recente com relato guardado (do servidor): { id, tick }
      var r = ((MD.me && MD.me.recentes) || []).slice().sort(function (a, b) { return (b.tick || 0) - (a.tick || 0); }), o = null;
      r.forEach(function (x) { if (!o) (x.jogos || []).forEach(function (j) { if (j.ver) o = { id: j.ver, tick: x.tick || 0 }; }); });
      return o;
    },
    verAuto: function () {
      var u = MD.verUltimo(); if (!u || u.tick <= MD.verSeen()) return;
      var m = U.mundo, go = function (n) {
        if (!U.mundo || U.mundo !== m) return;
        if (U.screen !== 'game' || document.querySelector('.ov')) { if (n < 40) setTimeout(function () { go(n + 1); }, 1500); return; }
        MD.verOpen(u.id, true, u.tick);
      };
      setTimeout(function () { go(0); }, 900);
    },
    verOpen: function (id, auto, tick) {
      if (!MD.api() || !MD.api().jogo) return;
      MD.api().jogo(id).then(function (d) {
        if (!d || !d.l || !d.l.length) { if (!auto) toast('Este jogo já não está disponível para ver.', true); return; }
        MD.verMark(tick || (d && d.tick) || 0); MD.verShow(d);
      }).catch(function (e) { if (!auto) toast(e && e.code === 'permission-denied' ? 'Este jogo já não está disponível para ver.' : 'Não consegui abrir o jogo. Tenta de novo.', true); }); // jogo apagado (mais de 8 jornadas): a regra recusa em vez de «não existe»
    },
    verStop: function () { if (MD.verT) { clearInterval(MD.verT); MD.verT = null; } MD.ver = null; },
    verShow: function (d) {
      MD.verStop(); closeOv();
      var v = MD.ver = { d: d, i: 0, sp: 1, sc: [0, 0] };
      document.body.insertAdjacentHTML('beforeend', '<div class="ov" id="verov"><div class="modal verm" data-stop="1"><button class="x sm" data-act="verclose" aria-label="Fechar">✕</button>' +
        '<p class="dim verc">' + esc(d.comp || '') + (d.pen ? ' · penáltis ' + esc(d.pen) : '') + '</p>' +
        '<div class="verb"><span class="vert">' + esc(d.h) + '</span><b id="versc">0 - 0</b><span class="vert">' + esc(d.a) + '</span></div>' +
        '<div class="verlog" id="verlog" aria-live="polite"></div>' +
        '<div class="row"><button class="sm" data-act="verfast" id="verfast">⏩ x1</button><span class="grow"></span><button class="sm" data-act="verend">⏭ Ir para o resultado</button><button class="sm pri" data-act="verclose">Fechar</button></div></div></div>');
      MD.verT = setInterval(function () { MD.verStep(); }, 650);
      MD.verStep();
    },
    verLine: function (x) { var ic = ({ g: '⚽', y: '🟨', r: '🟥', i: '🩹', sb: '🔁', sv: '🧤', ch: '🔥', ms: '💨' })[x[3]] || (x[3] === 'k' ? '📣' : '•'); return '<p class="vl vl-' + esc(x[3]) + '"><b>' + (x[3] === 'k' && !x[0] ? '' : x[0] + '\u2019') + '</b> ' + ic + ' ' + esc(x[1]) + '</p>'; },
    verStep: function (all) {
      var v = MD.ver, log = $('#verlog'); if (!v || !log) return MD.verStop();
      var n = all ? v.d.l.length : v.sp;
      for (var k = 0; k < n && v.i < v.d.l.length; k++) {
        var x = v.d.l[v.i++]; log.insertAdjacentHTML('beforeend', MD.verLine(x));
        if (x[3] === 'g' && (x[2] === 0 || x[2] === 1)) v.sc[x[2]]++;
      }
      log.scrollTop = log.scrollHeight;
      var fin = v.i >= v.d.l.length, sc = $('#versc'); if (sc) sc.textContent = fin ? v.d.hg + ' - ' + v.d.ag : v.sc[0] + ' - ' + v.sc[1];
      if (fin) { if (MD.verT) { clearInterval(MD.verT); MD.verT = null; } }
    },
    // v176: "O que fazer hoje" (ideia 2 do Bruno): rotina diária no Modo Online. Só UI; guarda neste aparelho que separadores já abriste hoje (hora de Lisboa)
    hojeKey: function () { return 'mfm_mdhoje_' + (CLD.uid || ''); },
    hojeGet: function () { try { var v = JSON.parse(localStorage.getItem(MD.hojeKey()) || 'null'); return v && v.d === MD.dayKey() && v.t ? v.t : {}; } catch (e) { return {}; } },
    visit: function (tab) { if (U.mundo && tab === 'tactics' && !U.mundo.replay) { var hh = H(); if (hh && hh.ms && !hh.ms.off && hh.ms.free && !hh.ms.tac) G.msTac(U.mundo.idx); } if (!U.mundo || { tactics: 1, news: 1, transfers: 1, squad: 1 }[tab] !== 1) return; var t = MD.hojeGet(); if (t[tab]) return; t[tab] = 1; try { localStorage.setItem(MD.hojeKey(), JSON.stringify({ d: MD.dayKey(), t: t })); } catch (e) {} },
    // v201: «Missões do dia»: 3 missões de FAZER (jogos de treino, olheiro, renovação, instrução, livre) no lugar das tarefas de «ver». Prémio fixo e pequeno em moedas, só no servidor.
    dm: function () { if (U.mundo && !U.mundo.replay && S()) G.dmDia(U.mundo.idx, MD.dayKey()); },
    hojeCard: function (h, c) {
      MD.dm(); var L = G.dmList(h); if (!L.length) return '';
      var rows = L.map(function (x) {
        var lk = lockedFeat(x.tab) && x.tab !== 'home';
        return nxLi(x.done ? '✅' : x.ic, '<b>' + x.t + '</b>' + (x.n > 1 ? ' <span class="dim">' + x.p + '/' + x.n + '</span>' : '') + '<small>' + (x.done ? 'Feito! +' + money(G.DM_COIN) + ' para o clube.' : x.x + ' +' + money(G.DM_COIN)) + '</small>', { act: ' data-act="tab" data-t="' + x.tab + '"', cls: x.done ? 'done' : lk ? 'nolk' : '' });
      }).join('');
      var n = L.filter(function (x) { return x.done; }).length, nx = MD.proxima();
      return nxCard('<div class="nx-lis">' + rows + '</div><p class="nx-sub" style="margin:8px 0 0">' + (n === L.length ? '🎉 Missões de hoje feitas. ' : '') + 'Valor fixo, máximo ' + money(G.DM_CAP) + ' por dia, sem Ouro nem sorteios. Novas à meia-noite (Lisboa). Próxima jornada ' + MD.nextTxt() + '.</p>',
        { t: 'Missões do dia', ic: '🔥', n: n + '/' + L.length, d: 0, cls: 'h-hoje', r: MD.cdPill() });
    },
    // v234: Modo Férias (ideia 6): cartão no Painel; escolher dias e (opcional) treino por defeito
    ferCard: function (h) {
      if (!G.S.ritmo2) return '';
      if (h.fer) return nxCard('<p class="nx-sub" style="margin:0 0 8px">Faltam ' + Math.ceil(h.fer.wl / 2) + ' dias. O clube não fica livre por inatividade, as propostas de compra são recusadas e nada é gasto nem renovado por ti.</p><div class="nx-acts"><button data-act="ferstop">Voltar das férias</button></div>', { t: 'Modo Férias ligado', ic: '🏖️', d: 0, cls: 'h-fer' });
      var cd = Math.ceil((h.ferCd || 0) / 2);
      return nxCard(nxLi('🏖️', '<b>Vais estar fora uns dias?</b><small>' + (cd ? 'Podes pedir férias outra vez daqui a ' + cd + ' dias.' : 'Mantém o clube sem o perderes, sem vender ninguém.') + '</small>', cd ? { cls: 'wrap' } : { act: ' data-act="feropen"' }), { t: 'Modo Férias', ic: '🏖️', d: 0, cls: 'h-fer' });
    },
    ferOpen: function () {
      closeOv(); var c = myClub(), wl = G.SEASON_WEEKS - G.S.week + 1, ex = G.squad(c.id).filter(function (p) { return p.cy <= G.S.season; }), aviso = ex.length ? '<p class="dim">⚠️ Contratos a acabar no fim desta época (faltam ' + Math.ceil(Math.max(0, wl) / 2) + ' dias): <b>' + esc(ex.slice(0, 8).map(G.pname).join(', ')) + (ex.length > 8 ? '…' : '') + '</b>. O assistente não renova: se estiveres fora nessa altura, saem a custo zero.</p>' : '';
      document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="closeov"><div class="modal invm" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>🏖️ Modo Férias</h2><p>Durante as férias o assistente <b>recusa todas as propostas de compra</b> pelos teus jogadores e o clube <b>não fica livre por inatividade</b>. Não aceita ofertas, não renova contratos nem gasta dinheiro. Só podes pedir de 30 em 30 dias. Os dilemas param e os dias bancados enchem até ao máximo (o que passar de 4 perde-se).</p>' + aviso + '<label class="row"><input type="checkbox" id="fertr" checked> <span>Pôr o treino de recuperação a correr nas faixas</span></label><div class="invb">' + G.FER.dias.map(function (n) { return '<button class="todo2" data-act="ferstart" data-n="' + n + '"><span class="grow"><b>' + n + ' dias</b><br><small class="dim">Acaba depois de ' + (n * 2) + ' jornadas</small></span><span class="dim">›</span></button>'; }).join('') + '</div><div class="row"><span class="grow"></span><button data-act="closeov">Agora não</button></div></div></div>');
    },
    // v233: dilemas com prazo (ideia 5): cartão no Painel com 2 opções; se não responderes até à próxima jornada, aplica-se «ignorar»
    dilCard: function (h) {
      var d = h.dil, D = d && typeof d.k === 'string' && Object.prototype.hasOwnProperty.call(G.DIL, d.k) ? G.DIL[d.k] : null; if (!D || !G.S.ritmo2) return '';
      return nxCard('<p class="nx-sub" style="margin:0 0 8px">' + esc(D.x(d.n)) + '</p><div class="nx-acts">' + D.o.map(function (o, i) { return '<button' + (i ? '' : ' class="pri"') + ' data-act="dilresp" data-id="' + d.id + '" data-o="' + i + '">' + esc(o.n) + '<br><small style="opacity:.85">' + esc(o.r) + '</small></button>'; }).join('') + '</div><p class="nx-sub" style="margin:8px 0 0">Responde até ' + projTickTxt(Math.max(1, d.wl)) + '. Sem resposta: ' + esc(D.ig.r) + '.</p>', { t: 'Dilema: ' + esc(D.t(d.n)), ic: D.ic, d: 0, cls: 'h-dil hot' });
    },
    // v232: semana temática (ideia 4): cada dia da semana (Lisboa) tem um foco. Só texto e atalhos; não muda regras nem servidor.
    TEMA: [
      { d: 'Dom', ic: '🧘', t: 'Dia de balanço', x: 'Vê o resumo da semana e prepara a próxima.', tab: 'news' },
      { d: 'Seg', ic: '🏋️', t: 'Dia de treino', x: 'Plantel, condição e pontos de evolução.', tab: 'squad' },
      { d: 'Ter', ic: '🔀', t: 'Dia de mercado', x: 'Propostas, livres e contratos.', tab: 'transfers' },
      { d: 'Qua', ic: '🏆', t: 'Dia de taças e amigáveis', x: 'Taças, jogos de treino e torneios.', tab: 'cups' },
      { d: 'Qui', ic: '🔭', t: 'Dia de olheiros', x: 'Academia, olheiros e jovens.', tab: 'youth' },
      { d: 'Sex', ic: '⚽', t: 'Dia de jogo', x: 'Define o onze e a tática antes das jornadas.', tab: 'tactics' },
      { d: 'Sáb', ic: '⚽', t: 'Dia de jogo', x: 'Define o onze e a tática antes das jornadas.', tab: 'tactics' }
    ],
    temaHoje: function () { var wd = 0; try { wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(new Date().toLocaleDateString('en-US', { timeZone: 'Europe/Lisbon', weekday: 'short' })); } catch (e) {} return Math.max(0, wd); },
    temaCard: function () {
      var i = MD.temaHoje(), T = MD.TEMA[i], strip = MD.TEMA.map(function (t, k) { return '<span class="' + (k === i ? 'win' : 'dim') + '" style="margin-right:8px">' + (k === i ? '<b>' + t.d + '</b>' : t.d) + ' ' + t.ic + '</span>'; }).join('');
      return nxCard('<div class="nx-lis">' + nxLi(T.ic, '<b>' + T.t + '</b><small>' + T.x + '</small>', { act: ' data-act="tab" data-t="' + T.tab + '"' }) + '</div><p class="nx-sub" style="margin:8px 0 0">' + strip + '</p><p class="nx-sub" style="margin:4px 0 0">É uma sugestão: podes fazer tudo todos os dias.</p>', { t: 'Foco de hoje', ic: '📅', d: 0, cls: 'h-tema' });
    },
    // v203: Taça do Mundo (onda 2, peça 1): cartão no Painel do Mundo Livre. Só leitura: o sorteio, os jogos e os prémios são do servidor.
    tmCard: function (h) {
      var o = G.tmInfo(U.mundo.idx); if (!o) return '';
      var dias = function (j) { var d = Math.max(1, Math.ceil(j / 2)); return d === 1 ? 'amanhã' : 'daqui a ' + d + ' dias'; }, rows = '';
      if (o.on) {
        rows += nxLi('🏆', o.alive ? '<b>' + o.rn + ': contra ' + esc(o.opp) + '</b><small>Joga ' + dias(o.next) + '. Ganhar: +' + money(o.pz) + '. Perder: +' + o.xp + ' XP.</small>' : '<b>Estás fora desta edição</b><small>' + o.rn + ' ' + dias(o.next) + '.</small>', { cls: 'wrap' });
        var last = o.res && o.res.length ? o.res[o.res.length - 1] : null;
        if (last) rows += nxLi('📋', '<b>' + esc(last.n) + '</b>' + last.m.map(function (m) { return '<small' + (m.me ? ' style="color:var(--acc,#6ee7a8)"' : '') + '>' + esc(m.a) + ' ' + m.ga + '-' + m.gb + ' ' + esc(m.b) + (m.pen ? ' (pen. ' + esc(m.pen) + ')' : m.et ? ' (prol.)' : '') + '</small>'; }).join(''), { cls: 'wrap' });
      } else rows += nxLi('⏳', '<b>Próxima edição ' + dias(o.next) + '</b><small>Até 32 treinadores; quem ficar de fora tem prioridade.</small>', { cls: 'wrap' });
      if (o.hist.length) rows += nxLi('👑', '<b>Último campeão: ' + esc(o.hist[0].w) + '</b><small>Edição ' + o.hist[0].ed + ', final contra ' + esc(o.hist[0].f) + '.</small>', { cls: 'wrap' });
      return nxCard('<div class="nx-lis">' + rows + '</div><p class="nx-sub" style="margin:8px 0 0">Prémio fixo por ronda ganha (' + money(o.prz[32]) + ' a ' + money(o.prz[2]) + '), igual para todos e sempre abaixo de ganhar a liga. Sem Ouro, sorteios nem nada que se compre. Não há lesões nem cartões.</p>', { t: 'Taça do Mundo', ic: '🏆', n: o.on ? 'Ed. ' + o.ed : '', d: 0 });
    },
    // jogos desta jornada (liga + taças) que o clube ainda vai fazer
    jogosJornada: function () {
      var s = S(), m = U.mundo; if (!s || !m) return [];
      return s.fx.filter(function (f) { return f.w === s.week && !f.done && !f.yt && (f.h === m.club || f.a === m.club); });
    },
    // v161: "Desde a tua última visita": jornadas jogadas desde a última vez que abriste o jogo
    seenKey: function () { return 'mfm_mdseen_' + (CLD.uid || ''); },
    seen: function () { try { return +localStorage.getItem(MD.seenKey()) || 0; } catch (e) { return 0; } },
    novas: function () { var r = (MD.me && MD.me.recentes) || [], v = MD.seen(); return r.filter(function (x) { return x.tick > v; }).slice().sort(function (a, b) { return a.tick - b.tick; }); },
    markSeen: function () { var r = (MD.me && MD.me.recentes) || [], t = r.reduce(function (m, x) { return Math.max(m, x.tick || 0); }, MD.seen()); try { localStorage.setItem(MD.seenKey(), String(t)); } catch (e) {} },
    when: function (x) { try { return new Date(x.em).toLocaleString('pt-PT', { timeZone: 'Europe/Lisbon', weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + (x.hora || ''); } catch (e) { return x.hora || ''; } },
    jornadaHtml: function (x) {
      var js = x.jogos && x.jogos.length ? x.jogos.map(function (j) { return '<span class="res ' + j.r + '">' + j.r + '</span> ' + esc(j.txt) + (j.comp ? ' <small class="dim">' + esc(j.comp) + '</small>' : '') + (j.ver ? ' <button class="sm" data-act="mdver" data-id="' + esc(j.ver) + '">▶ Ver o jogo</button>' : ''); }).join('<br>') : esc(x.jogo || 'Sem jogo.');
      return '<p style="margin:4px 0"><b>' + esc(MD.when(x)) + '</b><br>' + js + '<br><small class="dim">' + x.pos + 'º de ' + x.de + ' · ' + x.pts + ' pts</small>' + (x.propostas || []).map(function (t) { return '<br><small class="dim">' + esc(t) + '</small>'; }).join('') + '</p>';
    },
    resumoCard: function (l) { return l.length ? nxCard('<div class="nx-lis">' + l.map(MD.jornadaHtml).join('') + '</div><div class="nx-acts"><button class="sm" data-act="mddismiss">Dispensar resumo</button></div>', { t: 'Desde a tua última visita', ic: '📰', n: l.length, d: 2, cls: 'h-sum' }) : ''; },
    novasHtml: function (l) { return l.length ? '<div class="panel"><h3>Desde a tua última visita</h3>' + l.map(MD.jornadaHtml).join('') + '</div>' : ''; },
    play: function () {
      if (MD.busy) return; MD.busy = true; toast('A abrir o mundo…');
      var api = MD.api(), meta, club = MD.mine();
      api.eu().then(function (me) { if (me) MD.me = me; }, function () {}).then(function () { return api.meta(); }).then(function (m) { if (!m) throw new Error('O mundo ainda não foi criado. Tenta daqui a pouco.'); meta = m; return api.estado(m); })
        .then(function (parts) {
          var n = parts.reduce(function (s, x) { return s + x.length; }, 0), u = new Uint8Array(n), o = 0; parts.forEach(function (x) { u.set(x, o); o += x.length; });
          var gz = function (bytes) { return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); };
          // v153: o mundo vem sem os dados privados dos outros treinadores; o teu registo vem à parte
          return Promise.all([gz(u), api.privado().then(function (pv) { return pv && pv.club === club ? gz(pv.d) : null; }), api.acoesLer ? api.acoesLer().catch(function () { return null; }) : null]);
        }).then(function (r) {
          var txt = r[0], pvTxt = r[1];
          G.load(txt); var idx = -1; S().humans.forEach(function (h, i) { if (h.club === club) idx = i; });
          if (idx < 0) throw new Error('O teu clube ainda está a entrar no mundo. Volta daqui a 15 minutos.');
          if (!pvTxt || !G.mundoSetPrivado(idx, pvTxt)) throw new Error('O teu registo de treinador ainda não está pronto. Volta daqui a 15 minutos.');
          MD.uiApply(S().humans[idx]); // v195: tutoriais e avisos já vistos neste aparelho
          if (!MD.uiGet().tz && MD.me && (MD.me.recentes || []).length) S().humans[idx].tzOld = 1; // v209: aparelho ou browser sem registo local mas treinador que já jogou jornadas: não repete os tutoriais
          G.mundoMigrar(); // v192: o arranque no nível 4 aplica-se já no aparelho a quem ainda não foi migrado pelo servidor (a regra é a mesma e o servidor repete-a na próxima jornada)
          S().mundo = 1; S().turn = idx;
          var q = [], stac = null; try { var sv = JSON.parse(localStorage.getItem(MD.qKey()) || 'null'); if (sv && sv.tick === meta.tick && Array.isArray(sv.q)) { q = sv.q; stac = sv.tac || null; } } catch (e) {}
          var sa = r[2]; MD.base = sa && Array.isArray(sa.lote) ? sa.lote : null; if (sa && Array.isArray(sa.lote) && sa.lote.length && !(q.length >= sa.lote.length && sa.lote.every(function (c, i) { return q[i] && q[i].f === c.f && JSON.stringify(MD.canon(q[i].a)) === JSON.stringify(MD.canon(c.a)); }))) { q = sa.lote; stac = sa.tac && typeof sa.tac === 'object' ? sa.tac : stac; } else if (!stac && sa && sa.tac && typeof sa.tac === 'object') stac = sa.tac; // v210: a lista local não continua a do servidor (mais curta ou diferente): vale a do servidor, que é a que ele aplica na jornada; repõe-a logo, sem esperar pelo erro de «lista não bate»
          U.mundo = { club: club, idx: idx, tick: meta.tick || 0, q: [], replay: true, novas: MD.novas() }; MD.saveResumo(U.mundo.novas); MD.markSeen();
          MD.wrap();
          var falhou = []; MD.motivos = [];
          q.forEach(function (c) { try { var rr = G[c.f].apply(G, (MD.EXTRA[c.f] ? [] : [idx]).concat(MD.canon(c.a))); if (rr && rr.ok === false) { falhou.push(c.f); MD.motivos.push(c.f + ': ' + String(rr.txt || rr.state || '').replace(/<[^>]+>/g, '').slice(0, 90)); } } catch (e) { falhou.push(c.f); MD.motivos.push(c.f + ': erro ' + String((e && e.message) || '').slice(0, 60)); } U.mundo.q.push({ f: c.f, a: MD.canon(c.a) }); });
          MD.repostas = { n: q.length, falhou: falhou }; if (falhou.length) { try { console.warn('MD repor', q.length, 'ações,', falhou.length, 'não se repetiram:', MD.motivos.join(' | ')); } catch (x) {} } // v217: ao repor, regista quantas ações não se repetiram (antes falhavam em silêncio) // v211: o motor não altera a lista (usa cópias) e uma ação que falha ao repetir fica na lista na mesma, para continuar igual à do servidor // v180: o wrap usa a semente da posição, por isso o resultado repete-se igual
          if (stac) try { MD.applyTac(club, stac); } catch (e) {} // v198: a tática que deixaste volta (antes só voltavam as ações registadas)
          MD.flush(); // v180: ao abrir confere já com o servidor (2.º aparelho na mesma conta)
          U.mundo.replay = false;
          if (MD.poll) clearInterval(MD.poll); MD.poll = setInterval(MD.check, 60000);
          if (MD.cdT) clearInterval(MD.cdT); MD.cdT = setInterval(function () { var e = document.querySelectorAll('.md-cd'); for (var i = 0; i < e.length; i++) e[i].textContent = '⏳ ' + MD.cdTxt(); }, 20000);
          MD.busy = false; U.screen = 'game'; U.tab = MD.uiGet().tab || 'home'; U.msgSel = null; U.autoOn = false; render(); // v195: volta ao separador onde ficaste
          MD.verAuto();
          if (MD.repostas && MD.repostas.falhou.length) toast('Ao reabrir, ' + MD.repostas.falhou.length + ' de ' + MD.repostas.n + ' ações não se repetiram (' + MD.motivos.slice(0, 2).join(' · ') + '). Envia-nos esta mensagem.', true); // v217: diagnóstico à vista
        }).catch(function (e) { MD.busy = false; toast((e && e.message) || 'Não consegui abrir o mundo.', true); render(); });
    },
    check: function () {
      var m = U.mundo; if (!m || MD.busy) return;
      MD.api().meta().then(function (x) { if (x && (x.tick || 0) !== m.tick && U.mundo === m) { toast('O mundo jogou uma jornada! A carregar…'); MD.exit(); MD.play(); } }).catch(function () {});
    },
    exit: function () { if (MD.poll) clearInterval(MD.poll); MD.poll = null; if (MD.cdT) clearInterval(MD.cdT); MD.cdT = null; if (MD.ft) { clearTimeout(MD.ft); MD.flush(); } U.mundo = null; },
    mine: function () { return MD.me && MD.me.club != null && MD.me.club >= 0 ? MD.me.club : -1; },
    pick: function (n) { MD.sel = n; render(); },
    go: function () {
      var i = $('#mdname'), nm = i ? i.value.trim() : '';
      if (MD.busy || MD.sel < 0) return; if (nm.length < 2) return toast('Escreve o teu nome de treinador (2 a 24 letras).', true);
      MD.name = nm; MD.busy = true; render();
      MD.api().escolher(MD.sel, nm).then(function () { MD.busy = false; MD.sel = -1; MD.auto = true; toast('Clube escolhido. Boa sorte, mister!'); MD.load(); render(); }, function (e) { MD.busy = false; toast((e && e.message) || 'Não consegui escolher o clube.', true); MD.load(); render(); });
    },
    leave: function () { MD.busy = true; render(); MD.api().largar().then(function () { MD.busy = false; toast('Clube largado.'); MD.load(); render(); }, function (e) { MD.busy = false; toast((e && e.message) || 'Não consegui largar o clube.', true); render(); }); },
    // v201: largar o clube a partir do jogo (Opções > Modo Online), com confirmação
    leaveGame: function () {
      if (MD.busy || !U.mundo) return; MD.busy = true;
      MD.api().largar().then(function () { MD.busy = false; MD.exit(); MD.auto = false; MD.sel = -1; MD.me = null; JN.setClube(false); MD.cl = null; U.screen = 'mundo'; toast('Clube largado.'); MD.load(); render(); }, function (e) { MD.busy = false; toast((e && e.message) || 'Não consegui largar o clube.', true); });
    },
    report: function (n) { MD.api().denunciar(n, 'nome').then(function () { toast('Denúncia enviada. Obrigado.'); }, function (e) { toast((e && e.message) || 'Não consegui denunciar.', true); }); }
  };
  // v150: painel do clube no Modo Online (tática, último jogo, classificação, histórico, avisos)
  var MD_FORMS = ['4-4-2', '4-3-3', '4-2-3-1', '3-5-2', '4-5-1', '4-3-3 Extremos', '4-2-3-1 Extremos', '4-1-4-1', '4-4-2 Losango', '3-4-3', '5-4-1', '4-4-1-1'];
  function mdTeam(t) {
    var u = t.ultimo, tt = MD.tac || { form: '4-4-2', ment: 'bal' };
    var h = '<p class="dim">O mundo joga sozinho: <b>duas jornadas por dia</b>, às 09:00 e às 20:00, mesmo que não estejas ligado: joga com a equipa e a tática que deixares definidas. Quando há taças, um dia pode ter até 4 jogos. Entre jornadas podes fazer tudo no jogo (plantel, tática, mercado, contratos, academia) menos jogar. Carrega em <b>Abrir o jogo</b>; o que fizeres é aplicado na jornada seguinte. Próxima jornada ' + MD.nextTxt() + '.</p>';
    var nv = MD.novas(), rs = MD.resumo();
    if (nv.length) h += MD.novasHtml(nv);
    else if (rs.length) h += '<div class="panel"><h3>Desde a tua última visita</h3>' + rs.map(MD.jornadaHtml).join('') + '<div class="row"><button class="sm" data-act="mddismiss">Dispensar resumo</button></div></div>';
    else if (u && MD.verUltimo()) h += '<div class="panel"><h3>Último jogo</h3>' + MD.jornadaHtml(u) + '</div>';
    else if (u) h += '<p>' + esc(u.jogo) + ' <span class="dim">· ' + u.pos + 'º de ' + u.de + ' · ' + u.pts + ' pts · semana ' + u.semana + '</span></p>' + (u.propostas || []).map(function (x) { return '<p class="dim">Proposta: ' + esc(x) + '</p>'; }).join('');
    h += '<div class="row"><label class="dim">Formação</label><select id="mdform">' + MD_FORMS.map(function (f) { return '<option' + (f === tt.form ? ' selected' : '') + '>' + f + '</option>'; }).join('') + '</select>' +
      '<label class="dim">Mentalidade</label><select id="mdment">' + [['def', 'Defensiva'], ['bal', 'Equilibrada'], ['att', 'Ofensiva']].map(function (m) { return '<option value="' + m[0] + '"' + (m[0] === tt.ment ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select><button class="sm pri" data-act="mdtac">Guardar tática</button></div>';
    if (window.Notification && Notification.permission !== 'granted') h += '<div class="row"><button class="sm" data-act="mdnotif">🔔 Avisar-me dos jogos e do clube</button></div>';
    return h;
  }
  // liga + grupo sem repetir (ex.: «Liga AFE (Évora)» + «Évora · Liga AFE B» -> «Évora · Liga AFE B»)
  function mdLiga(c) {
    var base = String(c.ln || '').replace(/\s*\([^)]*\)\s*$/, ''), gn = c.gn || '';
    if (!gn) return c.ln || '';
    return gn.indexOf(base) >= 0 || gn.indexOf(c.ln) >= 0 ? gn : (c.ln || '') + ' · ' + gn;
  }
  function mdTable() {
    var k = MD.cl; if (!k) return '';
    return '<div class="panel"><h3>Classificação · ' + esc(k.nome) + '</h3><div class="mdl">' + k.rows.map(function (r, i) {
      return '<div class="mdc"><div class="mdi"><b>' + (i + 1) + '. ' + esc(r.n) + (r.h ? ' 👤' : '') + '</b><small>' + r.j + ' J · ' + r.v + 'V ' + r.e + 'E ' + r.d + 'D · ' + r.gm + '-' + r.gs + '</small></div><div class="mda"><b>' + r.pts + '</b></div></div>';
    }).join('') + '</div></div>';
  }
  function mdHist() {
    var l = MD.hist || []; if (!l.length) return '';
    return '<div class="panel"><h3>Campeões por época</h3>' + l.slice(0, 5).map(function (e) { return '<p><b>' + e.epoca + '/' + String(e.epoca + 1).slice(2) + '</b> <span class="dim">' + (e.campeoes || []).slice(0, 6).map(function (c) { return esc(c.lg) + ': ' + esc(c.c); }).join(' · ') + '</span></p>'; }).join('') + '</div>';
  }
  function mundoScreen(app) {
    var me = MD.mine(), cat = MD.cat || [], q = MD.q.toLowerCase(), h;
    var free = cat.filter(function (c) { return !(MD.taken[c.id] && MD.taken[c.id].uid); }).length;
    h = '<div class="panel mdw"><div class="row"><button class="sm" data-act="mdback">‹ Voltar</button><h2 style="margin:0 0 0 8px">🌍 Modo Online</h2></div>' +
      '<p class="dim">Um mundo aberto, sem salas: qualquer pessoa pode entrar e treinar <b>um clube</b> por conta. Só se podem escolher clubes <b>sem treinador real</b>; se um treinador ficar inativo ' + 14 + ' dias, o clube volta à IA. Entre jornadas (09:00 e 20:00) fazes tudo, menos jogar.</p>';
    if (MD.err) h += '<p class="bad">' + esc(MD.err) + '</p>';
    if (MD.loading && !cat.length) h += '<p class="dim">A carregar o mundo…</p>';
    if (MD.auto && (MD.loading || me >= 0)) { app.innerHTML = h + '<p class="dim">A abrir o teu clube…</p></div>'; return; }
    if (me >= 0 && cat[me]) {
      var c = cat[me], t = MD.me || {};
      h += '<div class="mdgrid"><div class="panel mdclub"><h3>O teu clube</h3><div class="mdhead"><b class="mdname">' + esc(c.name) + '</b>' +
        '<span class="mdchip">' + esc(mdLiga(c)) + '</span><span class="mdchip">Treinador: ' + esc(t.nome || '—') + '</span></div>' +
        mdTeam(t) +
        '<div class="row mdbtns"><button class="pri" data-act="mdplay"' + (MD.busy ? ' disabled' : '') + '>▶ Abrir o jogo</button><button data-act="mdpar"' + (MD.busy ? ' disabled' : '') + ' title="Joga o mesmo clube a solo, avançando os dias quando quiseres">🎮 Carreira paralela</button></div></div>' +
        '<div class="mdside">' + mdTable() + mdHist() + '</div></div>';
    } else if (MD.me && MD.me.livreEm && MD.me.livreEm.toMillis && MD.me.livreEm.toMillis() > Date.now()) {
      h += '<p class="dim">Largaste um clube há pouco. Podes escolher outro às ' + new Date(MD.me.livreEm.toMillis()).toLocaleString('pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '.</p>';
    }
    if (me < 0) {
      if (MD.sel >= 0 && cat[MD.sel]) {
        var s = cat[MD.sel];
        h += '<div class="panel"><h3>' + esc(s.name) + '</h3><p class="dim">' + esc(s.ln) + (s.gn ? ' (' + esc(s.gn) + ')' : '') + ' · Reputação ' + s.rep + ' · Orçamento ' + money(s.bal) + ' · Estádio ' + s.cap + ' lugares</p>' +
          '<label class="dim">Nome de treinador (visível para todos)</label><input id="mdname" maxlength="24" value="' + esc(MD.name || ((AUTH().user() || {}).name || '').split(' ')[0] || '') + '" autocomplete="off">' +
          '<div class="row"><button class="pri" data-act="mdgo"' + (MD.busy ? ' disabled' : '') + '>' + (MD.busy ? 'A confirmar…' : 'Treinar este clube') + '</button><button class="sm" data-act="mdcancel">Cancelar</button></div></div>';
      } else {
        h += '<div class="row"><input id="mdq" placeholder="Procurar clube" value="' + esc(MD.q) + '" style="flex:1">' +
          '<select id="mdtier"><option value="0">Todas as divisões</option>' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<option value="' + n + '"' + (MD.tier === n ? ' selected' : '') + '>Divisão ' + n + '</option>'; }).join('') + '</select>' +
          '<label class="dim"><input type="checkbox" id="mdfree"' + (MD.only ? ' checked' : '') + '> Só livres (' + free + ')</label></div>';
        var list = cat.filter(function (c) {
          var tk = MD.taken[c.id] && MD.taken[c.id].uid;
          return (!MD.only || !tk) && (!MD.tier || c.tier === MD.tier) && (!q || c.name.toLowerCase().indexOf(q) >= 0);
        });
        // quem começa vê primeiro as equipas pequenas (menor reputação)
        list.sort(function (a, b) { return a.rep - b.rep || a.id - b.id; });
        h += '<div class="mdl">' + list.slice(0, MD.lim).map(function (c) {
          var tk = MD.taken[c.id] && !MD.taken[c.id].oculto ? MD.taken[c.id] : null;
          return '<div class="mdc"><div class="mdi"><b>' + esc(c.name) + '</b><small>' + esc(c.ln) + (c.gn ? ' · ' + esc(c.gn) : '') + '</small><small>Rep. ' + c.rep + ' · Orçamento ' + money(c.bal) + '</small></div><div class="mda">' + (tk ? '<small>' + esc(tk.nome || '') + '</small><button class="sm" data-act="mdreport" data-n="' + c.id + '" title="Denunciar nome" aria-label="Denunciar nome">⚑</button>' : '<button class="sm pri" data-act="mdpick" data-n="' + c.id + '">Escolher</button>') + '</div></div>';
        }).join('') + '</div>' + (list.length > MD.lim ? '<div class="row"><button class="sm" data-act="mdmore">Ver mais (' + (list.length - MD.lim) + ')</button></div>' : '') + (list.length ? '' : '<p class="dim">Nenhum clube com estes filtros.</p>');
      }
    }
    h += '</div>';
    app.innerHTML = h;
    var qi = $('#mdq'); if (qi) qi.oninput = function () { MD.q = qi.value; MD.lim = 60; var p = qi.selectionStart; render(); var n = $('#mdq'); if (n) { n.focus(); try { n.setSelectionRange(p, p); } catch (e) {} } };
    var ti = $('#mdtier'); if (ti) ti.onchange = function () { MD.tier = +ti.value; MD.lim = 60; render(); };
    var fi = $('#mdfree'); if (fi) fi.onchange = function () { MD.only = fi.checked; MD.lim = 60; render(); };
  }
  // v158: cada modo (Jogar sozinho / Jogar com amigos) tem o seu ecrã, com os jogos gravados desse modo
  function hmOnline(m) { return (m.label || '').indexOf('📡 ') === 0; }
  // v233: ao abrir, vai direto ao último jogo a solo; sem jogos vai a Novo jogo; Trocar, apagar e novo jogo: o ecrã «Os meus jogos» abre pelo «Voltar» do Novo jogo.
  // v233: 1.ª vez (sem jogos e sem ter visto a história neste aparelho): a história do treinador que chega ao clube, depois a criação do treinador e a escolha da equipa (setupScreen) e o tutorial
  var STORY = [
    ['🚌', 'A estrada', 'É de manhã cedo. Largas a mala à porta do estádio, ainda com o cheiro a relva molhada.'],
    ['🏟️', 'O clube', 'Os adeptos esperam algo que há muito não veem: uma equipa com ideias. Há um plantel por moldar e uma época inteira pela frente.'],
    ['📋', 'A prancheta', 'Ninguém te conhece. Vais ter de ganhar o balneário, as contas e a bancada, jogo a jogo.'],
    ['🏆', 'O teu nome', 'Falta só dizeres quem és e onde começas. Do distrital à Liga, o caminho faz-se um jogo de cada vez.']
  ];
  function storySeen() { try { return !!localStorage.getItem('mfm_story'); } catch (e) { return false; } }
  function storyScreen(app) {
    var i = U.stI || 0, st = STORY[i], last = i === STORY.length - 1;
    app.innerHTML = '<div class="hm hm-sub hm-story"><div class="hm-bg" aria-hidden="true"><i class="hm-grid"></i><i class="hm-glow g1"></i><i class="hm-glow g2"></i></div>' +
      '<header class="hm-top" style="--d:0"><span class="grow"></span><button class="hm-more" data-act="storyskip">Saltar</button></header>' +
      '<div class="hm-main"><section class="hm-hero hm-in" style="--d:1;padding:0 16px"><div class="st-ic" aria-hidden="true">' + st[0] + '</div><span class="hm-k">' + esc(st[1]) + '</span><p class="st-tx">' + esc(st[2]) + '</p>' +
      '<div class="st-dots" aria-hidden="true">' + STORY.map(function (x, k) { return '<i' + (k === i ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
      '<button class="pri st-go" data-act="storynext">' + (last ? 'Criar o meu treinador ▶' : 'Continuar ›') + '</button></section></div></div>';
  }
  function storyDone() { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} U.stI = 0; if (setup) setup.n = 1; U.screen = 'setup'; render(); }
  function autoEnter() {
    if (U.autoDone) return; U.autoDone = 1;
    var app = $('#app'); if (app) app.innerHTML = '<div class="handover"><div><div class="big">Mister</div><p class="dim">A abrir o teu jogo…</p></div></div>';
    allSaves().then(function (l) {
      if (U.screen !== 'title') return;
      var so = l.filter(function (m) { return !hmOnline(m); });
      if (so.length) {
        var f = so[0];
        return loadSave(f.name, (f.cw || 0) > (f.lw || 0) + 60000).then(function () { if (!S().saveId) S().saveId = f.name; afterLoad(); });
      }
      if (!l.length) { if (setup) setup.n = 1; U.screen = storySeen() ? 'setup' : 'story'; }
      render();
    }).catch(function (err) { console.error(err); U.screen = 'title'; render(); toast('Não consegui abrir o último jogo. Escolhe-o em «Os meus jogos».', true); });
  }
  // ---------- título ----------
  // v240: ecrã inicial em estádio: a carreira atual em destaque com as cores do clube, as outras por emblema
  function ttClub(m) { var x = /^[^(]*\((.+?)\)(?:, |$)/.exec(hmSplit(m).who); return x ? { name: x[1] } : { name: m.title || m.name }; }
  function ttLoad(m) { return 'data-act="load" data-n="' + esc(m.name) + '" data-cw="' + (m.cw || 0) + '" data-lw="' + (m.lw || 0) + '"'; }
  function ttDel(m) { var t = m.title || m.name; return '<button class="tt-del" data-act="delsave" data-n="' + esc(m.name) + '" data-t="' + esc(t) + '" title="Apagar este jogo" aria-label="Apagar ' + esc(t) + '">' + HM_BIN + '</button>'; }
  function titleScreen(app) {
    if (U.mundo) MD.exit();
    var A = AUTH(), u = A && A.user && A.user(), nm = u ? (u.name || u.email || '') : '';
    app.innerHTML = '<div class="tt"><header class="tt-top">' + hqBtn('title') + '<span class="tt-sync' + (CLD.ok ? ' on' : '') + '"><i></i>' + (CLD.ok ? 'Sincronizado na tua conta' : 'Só neste aparelho') + '</span><span class="grow"></span>' +
      (u ? '<button class="tt-av" data-act="hmore" title="Conta: ' + esc(nm) + '" aria-label="Conta e opções">' + esc((nm.trim()[0] || '?').toUpperCase()) + '</button>' : '') +
      '<button class="tt-more" data-act="hmore" aria-label="Mais opções"><span aria-hidden="true">☰</span> Mais</button></header>' +
      '<section class="tt-brand"><img alt="Mister - Treinador Futebol" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjE0IDAgMzcyIDQzMiI+PGRlZnM+CjxsaW5lYXJHcmFkaWVudCBpZD0icmltIiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjYzhmZjdlIi8+PHN0b3Agb2Zmc2V0PSIuMzUiIHN0b3AtY29sb3I9IiM0NmQxNmEiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjY2MzMiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9InJpbTIiIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMwZTRhMmEiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwNDE5MGQiLz48L2xpbmVhckdyYWRpZW50Pgo8cmFkaWFsR3JhZGllbnQgaWQ9ImJvZHkiIGN4PSIuNSIgY3k9Ii4zOCIgcj0iLjciPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzFhNTUzNSIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMwZDJmMWQiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwNjFhMGYiLz48L3JhZGlhbEdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9Im1nIiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZTRmZjljIi8+PHN0b3Agb2Zmc2V0PSIuNDUiIHN0b3AtY29sb3I9IiM1ZmRjNmMiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMxNTgxM2YiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9Im1kIiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjM2ZiMzVhIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMGM1YTJjIi8+PC9saW5lYXJHcmFkaWVudD4KPGxpbmVhckdyYWRpZW50IGlkPSJ3b3JkIiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZjZmZmQ4Ii8+PHN0b3Agb2Zmc2V0PSIuNDIiIHN0b3AtY29sb3I9IiNiNGYzNzciLz48c3RvcCBvZmZzZXQ9Ii41IiBzdG9wLWNvbG9yPSIjNGZjZjYyIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMTY4MjNmIi8+PC9saW5lYXJHcmFkaWVudD4KPGxpbmVhckdyYWRpZW50IGlkPSJwaXRjaCIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzNhYTg1NyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzFjNmUzNyIvPjwvbGluZWFyR3JhZGllbnQ+CjxsaW5lYXJHcmFkaWVudCBpZD0iY29hdCIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjAiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzJmOWE1MiIvPjxzdG9wIG9mZnNldD0iLjU1IiBzdG9wLWNvbG9yPSIjMWM2YzNhIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjMGY0NjI2Ii8+PC9saW5lYXJHcmFkaWVudD4KPGxpbmVhckdyYWRpZW50IGlkPSJyaWIiIHgxPSIwIiB5MT0iMCIgeDI9IjAiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMxNDQwMmEiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwNzFhMTAiLz48L2xpbmVhckdyYWRpZW50Pgo8cmFkaWFsR3JhZGllbnQgaWQ9Imdsb3ciIGN4PSIuNSIgY3k9Ii41IiByPSIuNSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjOWRmZjhhIiBzdG9wLW9wYWNpdHk9Ii4zNSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlkZmY4YSIgc3RvcC1vcGFjaXR5PSIwIi8+PC9yYWRpYWxHcmFkaWVudD4KPGNsaXBQYXRoIGlkPSJpbm5lciI+PHBhdGggZD0iTTIwMCAxNiBMMjYyIDMzIEwzMjggMzkgUTM0NSA0MC41IDM0NSA1NyBMMzQ1IDE4NiBDMzQ1IDI4NiAyODIgMzU2IDIwMCA0MTggQzExOCAzNTYgNTUgMjg2IDU1IDE4NiBMNTUgNTcgUTU1IDQwLjUgNzIgMzkgTDEzOCAzMyBaIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyMDAgMjEwKSBzY2FsZSgwLjg2KSB0cmFuc2xhdGUoLTIwMCAtMjEwKSIvPjwvY2xpcFBhdGg+CjxtYXJrZXIgaWQ9ImFoIiB2aWV3Qm94PSIwIDAgMTAgMTAiIHJlZlg9IjYiIHJlZlk9IjUiIG1hcmtlcldpZHRoPSI0LjIiIG1hcmtlckhlaWdodD0iNC4yIiBvcmllbnQ9ImF1dG8tc3RhcnQtcmV2ZXJzZSI+PHBhdGggZD0iTTAgMCBMMTAgNSBMMCAxMCBaIiBmaWxsPSIjZmZmIi8+PC9tYXJrZXI+CjwvZGVmcz48cGF0aCBkPSJNMjAwIDE2IEwyNjIgMzMgTDMyOCAzOSBRMzQ1IDQwLjUgMzQ1IDU3IEwzNDUgMTg2IEMzNDUgMjg2IDI4MiAzNTYgMjAwIDQxOCBDMTE4IDM1NiA1NSAyODYgNTUgMTg2IEw1NSA1NyBRNTUgNDAuNSA3MiAzOSBMMTM4IDMzIFoiIGZpbGw9IiMwMzEzMGEiIHN0cm9rZT0iIzAzMTMwYSIgc3Ryb2tlLXdpZHRoPSIxNCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjxwYXRoIGQ9Ik0yMDAgMTYgTDI2MiAzMyBMMzI4IDM5IFEzNDUgNDAuNSAzNDUgNTcgTDM0NSAxODYgQzM0NSAyODYgMjgyIDM1NiAyMDAgNDE4IEMxMTggMzU2IDU1IDI4NiA1NSAxODYgTDU1IDU3IFE1NSA0MC41IDcyIDM5IEwxMzggMzMgWiIgZmlsbD0idXJsKCNyaW0pIi8+PHBhdGggZD0iTTIwMCAxNiBMMjYyIDMzIEwzMjggMzkgUTM0NSA0MC41IDM0NSA1NyBMMzQ1IDE4NiBDMzQ1IDI4NiAyODIgMzU2IDIwMCA0MTggQzExOCAzNTYgNTUgMjg2IDU1IDE4NiBMNTUgNTcgUTU1IDQwLjUgNzIgMzkgTDEzOCAzMyBaIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyMDAgMjEwKSBzY2FsZSgwLjkzKSB0cmFuc2xhdGUoLTIwMCAtMjEwKSIgZmlsbD0idXJsKCNyaW0yKSIvPjxwYXRoIGQ9Ik0yMDAgMTYgTDI2MiAzMyBMMzI4IDM5IFEzNDUgNDAuNSAzNDUgNTcgTDM0NSAxODYgQzM0NSAyODYgMjgyIDM1NiAyMDAgNDE4IEMxMTggMzU2IDU1IDI4NiA1NSAxODYgTDU1IDU3IFE1NSA0MC41IDcyIDM5IEwxMzggMzMgWiIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjAwIDIxMCkgc2NhbGUoMC44OTUpIHRyYW5zbGF0ZSgtMjAwIC0yMTApIiBmaWxsPSJub25lIiBzdHJva2U9IiM4ZWYwOGEiIHN0cm9rZS1vcGFjaXR5PSIuNTUiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0yMDAgMTYgTDI2MiAzMyBMMzI4IDM5IFEzNDUgNDAuNSAzNDUgNTcgTDM0NSAxODYgQzM0NSAyODYgMjgyIDM1NiAyMDAgNDE4IEMxMTggMzU2IDU1IDI4NiA1NSAxODYgTDU1IDU3IFE1NSA0MC41IDcyIDM5IEwxMzggMzMgWiIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjAwIDIxMCkgc2NhbGUoMC44NikgdHJhbnNsYXRlKC0yMDAgLTIxMCkiIGZpbGw9InVybCgjYm9keSkiLz48cGF0aCBkPSJNNzIgNDYgTDEzOCA0MCBMMjAwIDIzIEwyNjIgNDAgTDMyOCA0NiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZjBmZmMwIiBzdHJva2Utb3BhY2l0eT0iLjciIHN0cm9rZS13aWR0aD0iMi4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48ZyBjbGlwLXBhdGg9InVybCgjaW5uZXIpIiBmaWxsPSJub25lIiBzdHJva2U9IiM1ZmQ4NzciIHN0cm9rZS1vcGFjaXR5PSIuNTUiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIj48cGF0aCBkPSJNODYgMTk2IFE4MCAxNTAgOTggMTEyIiBtYXJrZXItZW5kPSJ1cmwoI2FoKSIvPjxwYXRoIGQ9Ik0zMTQgMTk2IFEzMjAgMTUwIDMwMiAxMTIiIG1hcmtlci1lbmQ9InVybCgjYWgpIi8+PGNpcmNsZSBjeD0iMjAwIiBjeT0iMTQwIiByPSIxMjAiIGZpbGw9InVybCgjZ2xvdykiIHN0cm9rZT0ibm9uZSIvPjwvZz48ZyBzdHJva2U9IiMwMzEzMGEiIHN0cm9rZS13aWR0aD0iNSIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgcGFpbnQtb3JkZXI9InN0cm9rZSI+PHBhdGggZD0iTTEwMCAxODYgTDEwMCA2NiBMMTMyIDY2IEwxNjIgMTI0IEwxOTIgNjYgTDIyNCA2NiBMMjI0IDE4NiBMMTk4IDE4NiBMMTk4IDExOCBMMTcwIDE3MCBMMTU0IDE3MCBMMTI2IDExOCBMMTI2IDE4NiBaIiBmaWxsPSJ1cmwoI21nKSIvPjwvZz48cGF0aCBkPSJNMTI2IDExOCBMMTU0IDE3MCBMMTYyIDE1NCBMMTMyIDk4IFoiIGZpbGw9IiMwZjZhMzMiIG9wYWNpdHk9Ii41NSIvPjxwYXRoIGQ9Ik0xNjIgMTI0IEwxOTIgNjYgTDIwOCA2NiBMMTk4IDExOCBMMTcwIDE3MCBaIiBmaWxsPSIjMGY2YTMzIiBvcGFjaXR5PSIuNCIvPjxwYXRoIGQ9Ik0yMTQgNzAgTDIyNCA2NiBMMjI0IDE4NiBMMjE0IDE4MiBaIiBmaWxsPSIjMGI1MjI5IiBvcGFjaXR5PSIuNDUiLz48cGF0aCBkPSJNMTAwIDcwIEwxMDAgNjYgTDEzMiA2NiBMMTYyIDEyNCBMMTkyIDY2IEwyMjQgNjYgTDIyNCA3MCBMMTk0IDcwIEwxNjIgMTMwIEwxMzAgNzAgWiIgZmlsbD0iI2ZiZmZlNiIgb3BhY2l0eT0iLjU1Ii8+PGcgc3Ryb2tlPSIjMDMxMzBhIiBzdHJva2Utd2lkdGg9IjMuMiIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBwYWludC1vcmRlcj0ic3Ryb2tlIj48cGF0aCBkPSJNMjM4IDE3NiBMMjM0IDIwNCBMMjQ2IDIwNCBMMjUwIDE3OCBaIiBmaWxsPSIjMGUzZDIyIi8+PHBhdGggZD0iTTI1OCAxNzYgTDI2NiAyMDQgTDI3OCAyMDQgTDI3MCAxNzQgWiIgZmlsbD0iIzBlM2QyMiIvPjxwYXRoIGQ9Ik0yMzAgMjA0IEwyNDggMjA0IEwyNDggMjA5IEwyMjggMjA5IFogTTI2MiAyMDQgTDI4MiAyMDQgTDI4NCAyMDkgTDI2NCAyMDkgWiIgZmlsbD0iIzA2MTgwZCIvPjxwYXRoIGQ9Ik0yMzYgMTA4IFEyMjYgMTM0IDIzMCAxNjAgTDIzOCAxNjAgUTIzNiAxMzYgMjQ0IDExMiBaIiBmaWxsPSIjMTc2MDNhIi8+PHBhdGggZD0iTTI1NSA5MCBMMjU1IDk4IEwyNjIgOTggTDI2MiA5MCBaIiBmaWxsPSIjYzQ5YTc0Ii8+PHBhdGggZD0iTTI0MiA5OCBRMjU2IDkyIDI3MiA5OCBMMjgwIDEyMCBMMjg0IDE4MiBRMjYyIDE4OCAyMzIgMTgyIEwyMzYgMTIwIFoiIGZpbGw9InVybCgjY29hdCkiLz48cGF0aCBkPSJNMjUwIDk3IEwyNTggMTE2IEwyNjYgOTciIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2E4ZjU5YSIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBhdGggZD0iTTI1OCAxMTYgTDI1NiAxODIiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzBhM2ExZiIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBhdGggZD0iTTIzNiAxNDYgTDI4MiAxNDYiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzBhM2ExZiIgc3Ryb2tlLXdpZHRoPSIyLjQiLz48cGF0aCBkPSJNMjY4IDEwMiBMMzEyIDg4IFEzMTggODcgMzE5IDkyIFEzMjAgOTcgMzE0IDk5IEwyNzYgMTE2IFoiIGZpbGw9IiMyYThjNGMiLz48cGF0aCBkPSJNMzE0IDg3IEwzMzAgODQgUTMzMyA4NCAzMzMgODcgUTMzMyA5MCAzMzAgOTAgTDMxOCA5NCBaIiBmaWxsPSIjZDhiMzhhIi8+PHBhdGggZD0iTTI1MCA3NCBRMjU4IDY2IDI2NiA3NCBMMjY2IDg4IFEyNTggOTYgMjUwIDg4IFoiIGZpbGw9IiNkOGIzOGEiLz48cGF0aCBkPSJNMjQ4IDc2IFEyNTAgNjIgMjYyIDYyIFEyNzIgNjMgMjcwIDc2IFoiIGZpbGw9IiMxZjdhNDMiLz48cGF0aCBkPSJNMjYyIDc0IEwyODAgNzYgUTI3OCA4MCAyNjYgNzkgWiIgZmlsbD0iIzE0NWEzMSIvPjwvZz48cGF0aCBkPSJNMjM2IDEyMiBMMjMzIDE4MCIgc3Ryb2tlPSIjYjlmZjljIiBzdHJva2Utd2lkdGg9IjEuNiIgc3Ryb2tlLW9wYWNpdHk9Ii44IiBmaWxsPSJub25lIi8+PHBhdGggZD0iTTExMiAxOTYgTDI4OCAxOTYgTDMxNiAyODIgTDg0IDI4MiBaIiBmaWxsPSJ1cmwoI3BpdGNoKSIgc3Ryb2tlPSIjMDMxMzBhIiBzdHJva2Utd2lkdGg9IjUiIHN0cm9rZS1saW5lam9pbj0icm91bmQiIHBhaW50LW9yZGVyPSJzdHJva2UiLz48cGF0aCBkPSJNMTM0IDE5NiBMMTU2IDE5NiBMMTQyIDI4MiBMMTEzIDI4MiBaIiBmaWxsPSIjMDAwIiBvcGFjaXR5PSIuMDgiLz48cGF0aCBkPSJNMTc4IDE5NiBMMjAwIDE5NiBMMjAwIDI4MiBMMTcxIDI4MiBaIiBmaWxsPSIjMDAwIiBvcGFjaXR5PSIuMDgiLz48cGF0aCBkPSJNMjIyIDE5NiBMMjQ0IDE5NiBMMjU4IDI4MiBMMjI5IDI4MiBaIiBmaWxsPSIjMDAwIiBvcGFjaXR5PSIuMDgiLz48cGF0aCBkPSJNMjY2IDE5NiBMMjg4IDE5NiBMMzE2IDI4MiBMMjg3IDI4MiBaIiBmaWxsPSIjMDAwIiBvcGFjaXR5PSIuMDgiLz48cGF0aCBkPSJNMTE3IDIwMSBMMjgzIDIwMSBMMzA5IDI3NyBMOTEgMjc3IFoiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2Y0ZmZmMCIgc3Ryb2tlLXdpZHRoPSIyLjIiIHN0cm9rZS1vcGFjaXR5PSIuOTIiLz48cGF0aCBkPSJNMjAwIDIwMSBMMjAwIDI3NyIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZjRmZmYwIiBzdHJva2Utd2lkdGg9IjIuMiIgc3Ryb2tlLW9wYWNpdHk9Ii45MiIvPjxlbGxpcHNlIGN4PSIyMDAiIGN5PSIyMzkiIHJ4PSIyNSIgcnk9IjIwIiBmaWxsPSJub25lIiBzdHJva2U9IiNmNGZmZjAiIHN0cm9rZS13aWR0aD0iMi4yIiBzdHJva2Utb3BhY2l0eT0iLjkyIi8+PHBhdGggZD0iTTExMi4xNCAyMTQgTDEzOC4xNCAyMTQgTDEyNy44NiAyNjQgTDk3Ljg2MDUgMjY0IiBmaWxsPSJub25lIiBzdHJva2U9IiNmNGZmZjAiIHN0cm9rZS13aWR0aD0iMi4yIiBzdHJva2Utb3BhY2l0eT0iLjkyIi8+PHBhdGggZD0iTTI4Ny44NiAyMTQgTDI2MS44NiAyMTQgTDI3Mi4xNCAyNjQgTDMwMi4xNCAyNjQiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2Y0ZmZmMCIgc3Ryb2tlLXdpZHRoPSIyLjIiIHN0cm9rZS1vcGFjaXR5PSIuOTIiLz48cGF0aCBkPSJNMTMyIDIwOCBMMTQwIDIxNiBNMTQwIDIwOCBMMTMyIDIxNiIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIuNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTE0NCAyNjIgTDE1MiAyNzAgTTE1MiAyNjIgTDE0NCAyNzAiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIyLjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxwYXRoIGQ9Ik0yNjIgMjY0IEwyNzAgMjcyIE0yNzAgMjY0IEwyNjIgMjcyIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMi40IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48Y2lyY2xlIGN4PSIxNjYiIGN5PSIyMjgiIHI9IjQiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIyLjIiLz48Y2lyY2xlIGN4PSIyNDAiIGN5PSIyMTQiIHI9IjQiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIyLjIiLz48Y2lyY2xlIGN4PSIyMzIiIGN5PSIyNjIiIHI9IjQiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIyLjIiLz48cGF0aCBkPSJNMTUwIDI1NCBRMTU2IDIzNiAxNzIgMjQyIiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMi40IiBzdHJva2UtbGluZWNhcD0icm91bmQiIG1hcmtlci1lbmQ9InVybCgjYWgpIi8+PHBhdGggZD0iTTIyOCAyMjYgUTI0OCAyMTQgMjYyIDIyMiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIuNCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBtYXJrZXItZW5kPSJ1cmwoI2FoKSIvPjxwYXRoIGQ9Ik0yMjIgMjYyIFEyNDYgMjY2IDI3MiAyNTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIyLjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgbWFya2VyLWVuZD0idXJsKCNhaCkiLz48cGF0aCBkPSJNMTc2IDIxMCBRMTg2IDIwNCAxOTQgMjA4IiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMi40IiBzdHJva2UtbGluZWNhcD0icm91bmQiIG1hcmtlci1lbmQ9InVybCgjYWgpIi8+PGNsaXBQYXRoIGlkPSJiYzEiPjxjaXJjbGUgY3g9IjIwMCIgY3k9IjIzOSIgcj0iMTUiLz48L2NsaXBQYXRoPjxjaXJjbGUgY3g9IjIwMCIgY3k9IjIzOSIgcj0iMTguMjgxMiIgZmlsbD0iIzAzMTMwYSIvPjxjaXJjbGUgY3g9IjIwMCIgY3k9IjIzOSIgcj0iMTUiIGZpbGw9IiNmZmYiLz48ZyBjbGlwLXBhdGg9InVybCgjYmMxKSI+PHBhdGggZD0iTTIwMC4wMCAyMzMuNzUgTDIwNC45OSAyMzcuMzggTDIwMy4wOSAyNDMuMjUgTDE5Ni45MSAyNDMuMjUgTDE5NS4wMSAyMzcuMzhaIiBmaWxsPSIjMTUxODFhIi8+PHBhdGggZD0iTTIwMC4wMCAyMzMuNzUgTDIwMC4wMCAyMjYuODEiIHN0cm9rZT0iIzE1MTgxYSIgc3Ryb2tlLXdpZHRoPSIxLjQwNjI1Ii8+PHBhdGggZD0iTTIwMC4wMCAyMjcuNzUgTDE5NC42NSAyMjMuODYgTDE5Ni42OSAyMTcuNTcgTDIwMy4zMSAyMTcuNTcgTDIwNS4zNSAyMjMuODZaIiBmaWxsPSIjMTUxODFhIi8+PHBhdGggZD0iTTIwNC45OSAyMzcuMzggTDIxMS41OSAyMzUuMjMiIHN0cm9rZT0iIzE1MTgxYSIgc3Ryb2tlLXdpZHRoPSIxLjQwNjI1Ii8+PHBhdGggZD0iTTIxMC43MCAyMzUuNTIgTDIxMi43NCAyMjkuMjMgTDIxOS4zNiAyMjkuMjMgTDIyMS40MCAyMzUuNTIgTDIxNi4wNSAyMzkuNDFaIiBmaWxsPSIjMTUxODFhIi8+PHBhdGggZD0iTTIwMy4wOSAyNDMuMjUgTDIwNy4xNiAyNDguODYiIHN0cm9rZT0iIzE1MTgxYSIgc3Ryb2tlLXdpZHRoPSIxLjQwNjI1Ii8+PHBhdGggZD0iTTIwNi42MSAyNDguMTAgTDIxMy4yMyAyNDguMTAgTDIxNS4yNyAyNTQuMzkgTDIwOS45MiAyNTguMjggTDIwNC41NyAyNTQuMzlaIiBmaWxsPSIjMTUxODFhIi8+PHBhdGggZD0iTTE5Ni45MSAyNDMuMjUgTDE5Mi44NCAyNDguODYiIHN0cm9rZT0iIzE1MTgxYSIgc3Ryb2tlLXdpZHRoPSIxLjQwNjI1Ii8+PHBhdGggZD0iTTE5My4zOSAyNDguMTAgTDE5NS40MyAyNTQuMzkgTDE5MC4wOCAyNTguMjggTDE4NC43MyAyNTQuMzkgTDE4Ni43NyAyNDguMTBaIiBmaWxsPSIjMTUxODFhIi8+PHBhdGggZD0iTTE5NS4wMSAyMzcuMzggTDE4OC40MSAyMzUuMjMiIHN0cm9rZT0iIzE1MTgxYSIgc3Ryb2tlLXdpZHRoPSIxLjQwNjI1Ii8+PHBhdGggZD0iTTE4OS4zMCAyMzUuNTIgTDE4My45NSAyMzkuNDEgTDE3OC42MCAyMzUuNTIgTDE4MC42NCAyMjkuMjMgTDE4Ny4yNiAyMjkuMjNaIiBmaWxsPSIjMTUxODFhIi8+PGNpcmNsZSBjeD0iMjAxLjQwNiIgY3k9IjI0MC40MDYiIHI9IjE1IiBmaWxsPSJub25lIiBzdHJva2U9IiMwMDAiIHN0cm9rZS1vcGFjaXR5PSIuMjgiIHN0cm9rZS13aWR0aD0iMy43NSIvPjwvZz48ZWxsaXBzZSBjeD0iMTk0LjM3NSIgY3k9IjIzMS41IiByeD0iMy4yODEyNSIgcnk9IjEuODc1IiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIuNyIgdHJhbnNmb3JtPSJyb3RhdGUoLTMwIDE5NC4zNzUgMjMxLjUpIi8+PHBhdGggZD0iTTQ2LjA5NjY4OTQzNzcyOTkgMzUyLjBWMjg4LjcwNEg2OS41NzQ4ODE3NjU2MzMyMUw3OC40MzE0MjQwNjcyNjIyMSAzMjIuMUg3OS4wOTk4NDIzNTQxNzc2MUw4Ny43ODkyODAwODQwNzc3NyAyODguNzA0SDExMS4yNjc0NzI0MTE5ODEwN1YzNTIuMEg5NC44MDc2NzIwOTY2ODk0M1YzMTMuODJIOTQuMDU1NzAxNTIzOTA5NjJMODQuMTk2NTMxNzkxOTA3NTIgMzUyLjBINzIuNjY2MzE2MzQyNjE2OTJMNjIuODA3MTQ2NjEwNjE0ODIgMzEzLjgySDYyLjA1NTE3NjAzNzgzNVYzNTIuMFpNMTIzLjEzMTg5NzAwNDcyOTM4IDM1Mi4wVjI4OC43MDRIMTQwLjM0MzY2Nzg5MjgwMDg1VjM1Mi4wWk0xNzMuODQ4MTM0NTI0NDM1MTIgMzUyLjczNlExNzAuNDIyNDkwODAzOTkzNyAzNTIuNzM2IDE2Ni40MTE5ODEwODI1MDEzIDM1Mi41MDZRMTYyLjQwMTQ3MTM2MTAwODk2IDM1Mi4yNzYgMTU4LjY0MTYxODQ5NzEwOTg1IDM1MS45NTRRMTU0Ljg4MTc2NTYzMzIxMDczIDM1MS42MzIgMTUxLjk1NzQzNTYyNzk1NTg3IDM1MS4xNzJWMzM3LjgzMlExNTUuMDQ4ODcwMjA0OTM5NiAzMzguMTA4IDE1OC4wOTg1Mjg2Mzg5OTEwNyAzMzguMzM3OTk5OTk5OTk5OTdRMTYxLjE0ODE4NzA3MzA0MjU4IDMzOC41NjggMTYzLjg2MzYzNjM2MzYzNjM3IDMzOC43MDZRMTY2LjU3OTA4NTY1NDIzMDE3IDMzOC44NDQgMTY4LjUwMDc4ODIyOTExMTk1IDMzOC44NDRRMTcyLjA5MzUzNjUyMTI4MjIgMzM4Ljg0NCAxNzMuOTczNDYyOTUzMjMxNzcgMzM4LjYxNDAwMDAwMDAwMDAzUTE3NS44NTMzODkzODUxODEzMiAzMzguMzg0IDE3Ni42MDUzNTk5NTc5NjExMyAzMzcuNzRRMTc3LjE5MDIyNTk1OTAxMjEgMzM3LjI4IDE3Ny4zOTkxMDY2NzM2NzMxNSAzMzYuNjgyUTE3Ny42MDc5ODczODgzMzQyIDMzNi4wODQgMTc3LjY5MTUzOTY3NDE5ODYyIDMzNS4yNTZRMTc3Ljc3NTA5MTk2MDA2MzA3IDMzNC40MjggMTc3Ljc3NTA5MTk2MDA2MzA3IDMzMy40MTZRMTc3Ljc3NTA5MTk2MDA2MzA3IDMzMS44NTIgMTc3LjUyNDQzNTEwMjQ2OTggMzMwLjkzMlExNzcuMjczNzc4MjQ0ODc2NTIgMzMwLjAxMiAxNzYuNjA1MzU5OTU3OTYxMTMgMzI5LjQ2MDAwMDAwMDAwMDA0UTE3NS45MzY5NDE2NzEwNDU3MyAzMjguOTA4IDE3NC41NTgzMjg5NTQyODI3MyAzMjguNTg2UTE3My4xNzk3MTYyMzc1MTk3MyAzMjguMjY0IDE3MC44NDAyNTIyMzMzMTU4MiAzMjcuOTg4TDE2MC4xNDU1NTk2NDI2Njk1IDMyNi41MTZRMTU3LjEzNzY3NzM1MTU1MDIgMzI2LjA1NiAxNTUuMjU3NzUwOTE5NjAwNjUgMzI0LjU4NFExNTMuMzc3ODI0NDg3NjUxMDggMzIzLjExMiAxNTIuMjQ5ODY4NjI4NDgxMzUgMzIwLjY3NFExNTEuMTIxOTEyNzY5MzExNjIgMzE4LjIzNiAxNTAuNzA0MTUxMzM5OTg5NSAzMTQuNzg2UTE1MC4yODYzODk5MTA2Njc0IDMxMS4zMzYgMTUwLjI4NjM4OTkxMDY2NzQgMzA3LjE5NlExNTAuMjg2Mzg5OTEwNjY3NCAzMDAuOTQgMTUxLjk5OTIxMTc3MDg4ODEgMjk3LjEyMTk5OTk5OTk5OTk2UTE1My43MTIwMzM2MzExMDg4IDI5My4zMDQgMTU2Ljc2MTY5MjA2NTE2MDI4IDI5MS4zMjZRMTU5LjgxMTM1MDQ5OTIxMTc4IDI4OS4zNDggMTYzLjg2MzYzNjM2MzYzNjM3IDI4OC42NThRMTY3LjkxNTkyMjIyODA2MDk2IDI4Ny45NjggMTcyLjU5NDg1MDIzNjQ2ODc0IDI4Ny45NjhRMTc2LjEwNDA0NjI0Mjc3NDYgMjg3Ljk2OCAxNzkuNzM4NTcwNjc3ODc3MDUgMjg4LjI0NFExODMuMzczMDk1MTEyOTc5NSAyODguNTIgMTg2LjYzMTYzNDI2MTY5MjA2IDI4OC44ODhRMTg5Ljg5MDE3MzQxMDQwNDYzIDI4OS4yNTYgMTkxLjk3ODk4MDU1NzAxNTI2IDI4OS44MDhWMzAyLjk2NFExODkuODkwMTczNDEwNDA0NjMgMzAyLjY4OCAxODcuMDQ5Mzk1NjkxMDE0MTggMzAyLjQxMjAwMDAwMDAwMDAzUTE4NC4yMDg2MTc5NzE2MjM3NyAzMDIuMTM2IDE4MS4yMDA3MzU2ODA1MDQ0NyAzMDEuOTk4MDAwMDAwMDAwMDVRMTc4LjE5Mjg1MzM4OTM4NTIgMzAxLjg2IDE3NS41MTkxODAyNDE3MjM2IDMwMS44NlExNzIuOTI5MDU5Mzc5OTI2NDYgMzAxLjg2IDE3MS4zODMzNDIwOTE0MzQ2IDMwMi4wNDRRMTY5LjgzNzYyNDgwMjk0Mjc0IDMwMi4yMjggMTY5LjAwMjEwMTk0NDI5ODUgMzAyLjc4UTE2OC4wODMwMjY3OTk3ODk4MiAzMDMuMzMyIDE2Ny43OTA1OTM3OTkyNjQzNCAzMDQuMjk4UTE2Ny40OTgxNjA3OTg3Mzg4NCAzMDUuMjY0IDE2Ny40OTgxNjA3OTg3Mzg4NCAzMDYuNjQ0UTE2Ny40OTgxNjA3OTg3Mzg4NCAzMDguNTc2IDE2Ny43NDg4MTc2NTYzMzIxIDMwOS41ODhRMTY3Ljk5OTQ3NDUxMzkyNTQgMzEwLjYgMTY5LjA4NTY1NDIzMDE2MjkgMzEwLjk2OFExNzAuMTcxODMzOTQ2NDAwNDMgMzExLjMzNiAxNzIuNTExMjk3OTUwNjA0MzMgMzExLjcwNEwxODIuNTM3NTcyMjU0MzM1MjYgMzEyLjk5MlExODQuNzA5OTMxNjg2ODEwMyAzMTMuMjY4MDAwMDAwMDAwMDMgMTg2LjY3MzQxMDQwNDYyNDMgMzEzLjkxMjAwMDAwMDAwMDAzUTE4OC42MzY4ODkxMjI0MzgyOCAzMTQuNTU2IDE5MC4yNjYxNTg2OTY3OTQ1NSAzMTUuOTM2MDAwMDAwMDAwMDRRMTkxLjg5NTQyODI3MTE1MDgyIDMxNy4zMTYwMDAwMDAwMDAwMyAxOTMuMTQ4NzEyNTU5MTE3MiAzMTkuODkyUTE5My43MzM1Nzg1NjAxNjgxNiAzMjEuMDg4IDE5NC4wNjc3ODc3MDM2MjU4NyAzMjIuNzlRMTk0LjQwMTk5Njg0NzA4MzU4IDMyNC40OTIgMTk0LjY1MjY1MzcwNDY3Njg1IDMyNi43OTIwMDAwMDAwMDAwM1ExOTQuOTAzMzEwNTYyMjcwMTIgMzI5LjA5MiAxOTQuOTAzMzEwNTYyMjcwMTIgMzMyLjAzNlExOTQuOTAzMzEwNTYyMjcwMTIgMzM3LjY0OCAxOTMuOTAwNjgzMTMxODk3MDQgMzQxLjQyUTE5Mi44OTgwNTU3MDE1MjM5MyAzNDUuMTkyIDE5MC45NzYzNTMxMjY2NDIxNSAzNDcuNDQ2UTE4OS4wNTQ2NTA1NTE3NjA0IDM0OS43IDE4Ni40MjI3NTM1NDcwMzEwMiAzNTAuODVRMTgzLjc5MDg1NjU0MjMwMTY0IDM1Mi4wIDE4MC42MTU4Njk2Nzk0NTM1IDM1Mi4zNjhRMTc3LjQ0MDg4MjgxNjYwNTM4IDM1Mi43MzYgMTczLjg0ODEzNDUyNDQzNTEyIDM1Mi43MzZaTTIxNS45NTg0ODY2MDAxMDUxIDM1Mi4wVjMwMy4zMzJIMjAxLjA4NjE3OTcxNjIzNzUyVjI4OC43MDRIMjQ4LjA0MjU2NDM3MjA0NDEzVjMwMy4zMzJIMjMzLjE3MDI1NzQ4ODE3NjU2VjM1Mi4wWk0yNTYuMTQ3MTM2MTAwODkzMyAzNTIuMFYyODguNzA0SDI5Ny4zMzg0MTMwMzIwNTQ2M1YzMDIuNTk2SDI3My4yNzUzNTQ3MDMxMDA0VjMxMy4xNzZIMjkzLjQxMTQ1NTU5NjQyNjdWMzI2Ljg4NEgyNzMuMjc1MzU0NzAzMTAwNFYzMzguMTA4SDI5Ny4zMzg0MTMwMzIwNTQ2M1YzNTIuMFpNMzA4LjI4Mzc2MjQ4MDI5NDIzIDM1Mi4wVjI4OC43MDRIMzM3LjYxMDYxNDgxODcwNzNRMzQzLjM3NTcyMjU0MzM1MjYgMjg4LjcwNCAzNDYuODg0OTE4NTQ5NjU4NDQgMjkwLjAzOFEzNTAuMzk0MTE0NTU1OTY0MiAyOTEuMzcyIDM1Mi4xOTA0ODg3MDIwNDk0IDI5My45OTRRMzUzLjk4Njg2Mjg0ODEzNDUgMjk2LjYxNiAzNTQuNjEzNTA0OTkyMTE3NjcgMzAwLjUyNTk5OTk5OTk5OTk1UTM1NS4yNDAxNDcxMzYxMDA4NiAzMDQuNDM2IDM1NS4yNDAxNDcxMzYxMDA4NiAzMDkuNDk2UTM1NS4yNDAxNDcxMzYxMDA4NiAzMTMuNTQ0IDM1NC43ODA2MDk1NjM4NDY1IDMxNy4xMzJRMzU0LjMyMTA3MTk5MTU5MjIgMzIwLjcyIDM1Mi43NzUzNTQ3MDMxMDAzMyAzMjMuNTI2UTM1MS4yMjk2Mzc0MTQ2MDg1IDMyNi4zMzIgMzQ4LjIyMTc1NTEyMzQ4OTIgMzI3Ljk4OEwzNTYuNDA5ODc5MTM4MjAyOCAzNTIuMEgzMzguNjk2Nzk0NTM0OTQ0OEwzMzEuMjYwNjQxMDkzMDExMDMgMzI2Ljg4NEwzMzUuNTIxODA3NjcyMDk2NjYgMzI5LjQ2UTMzNC43Njk4MzcwOTkzMTY5IDMzMC4wMTIgMzMzLjkzNDMxNDI0MDY3MjYgMzMwLjE1UTMzMy4wOTg3OTEzODIwMjgzNyAzMzAuMjg4IDMzMS43NjE5NTQ4MDgxOTc2IDMzMC4yODhIMzI1LjQ5NTUzMzM2ODM2NTdWMzUyLjBaTTMyNS40OTU1MzMzNjgzNjU3IDMxNy4xMzJIMzMxLjE3NzA4ODgwNzE0NjU2UTMzMy41MTY1NTI4MTEzNTA1IDMxNy4xMzIgMzM0Ljg1MzM4OTM4NTE4MTMgMzE2LjkwMjAwMDAwMDAwMDA0UTMzNi4xOTAyMjU5NTkwMTIxIDMxNi42NzIgMzM2LjkwMDQyMDM4ODg1OTcgMzE1LjkzNjAwMDAwMDAwMDA0UTMzNy42MTA2MTQ4MTg3MDczIDMxNS4yIDMzNy44MTk0OTU1MzMzNjgzNSAzMTMuNzI3OTk5OTk5OTk5OTVRMzM4LjAyODM3NjI0ODAyOTQgMzEyLjI1NiAzMzguMDI4Mzc2MjQ4MDI5NCAzMDkuNzcyUTMzOC4wMjgzNzYyNDgwMjk0IDMwNy4zOCAzMzcuOTAzMDQ3ODE5MjMyNzcgMzA1LjkwOFEzMzcuNzc3NzE5MzkwNDM2MSAzMDQuNDM2IDMzNy4xNTEwNzcyNDY0NTI5IDMwMy43UTMzNi41MjQ0MzUxMDI0Njk3NCAzMDIuOTY0IDMzNS4xMDQwNDYyNDI3NzQ1MyAzMDIuNjQyUTMzMy42ODM2NTczODMwNzkzIDMwMi4zMiAzMzEuMTc3MDg4ODA3MTQ2NTYgMzAyLjMySDMyNS40OTU1MzMzNjgzNjU3WiIgZmlsbD0iIzAzMTMwYSIgc3Ryb2tlPSIjMDMxMzBhIiBzdHJva2Utd2lkdGg9IjE2IiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PHBhdGggZD0iTTQ2LjA5NjY4OTQzNzcyOTkgMzUyLjBWMjg4LjcwNEg2OS41NzQ4ODE3NjU2MzMyMUw3OC40MzE0MjQwNjcyNjIyMSAzMjIuMUg3OS4wOTk4NDIzNTQxNzc2MUw4Ny43ODkyODAwODQwNzc3NyAyODguNzA0SDExMS4yNjc0NzI0MTE5ODEwN1YzNTIuMEg5NC44MDc2NzIwOTY2ODk0M1YzMTMuODJIOTQuMDU1NzAxNTIzOTA5NjJMODQuMTk2NTMxNzkxOTA3NTIgMzUyLjBINzIuNjY2MzE2MzQyNjE2OTJMNjIuODA3MTQ2NjEwNjE0ODIgMzEzLjgySDYyLjA1NTE3NjAzNzgzNVYzNTIuMFpNMTIzLjEzMTg5NzAwNDcyOTM4IDM1Mi4wVjI4OC43MDRIMTQwLjM0MzY2Nzg5MjgwMDg1VjM1Mi4wWk0xNzMuODQ4MTM0NTI0NDM1MTIgMzUyLjczNlExNzAuNDIyNDkwODAzOTkzNyAzNTIuNzM2IDE2Ni40MTE5ODEwODI1MDEzIDM1Mi41MDZRMTYyLjQwMTQ3MTM2MTAwODk2IDM1Mi4yNzYgMTU4LjY0MTYxODQ5NzEwOTg1IDM1MS45NTRRMTU0Ljg4MTc2NTYzMzIxMDczIDM1MS42MzIgMTUxLjk1NzQzNTYyNzk1NTg3IDM1MS4xNzJWMzM3LjgzMlExNTUuMDQ4ODcwMjA0OTM5NiAzMzguMTA4IDE1OC4wOTg1Mjg2Mzg5OTEwNyAzMzguMzM3OTk5OTk5OTk5OTdRMTYxLjE0ODE4NzA3MzA0MjU4IDMzOC41NjggMTYzLjg2MzYzNjM2MzYzNjM3IDMzOC43MDZRMTY2LjU3OTA4NTY1NDIzMDE3IDMzOC44NDQgMTY4LjUwMDc4ODIyOTExMTk1IDMzOC44NDRRMTcyLjA5MzUzNjUyMTI4MjIgMzM4Ljg0NCAxNzMuOTczNDYyOTUzMjMxNzcgMzM4LjYxNDAwMDAwMDAwMDAzUTE3NS44NTMzODkzODUxODEzMiAzMzguMzg0IDE3Ni42MDUzNTk5NTc5NjExMyAzMzcuNzRRMTc3LjE5MDIyNTk1OTAxMjEgMzM3LjI4IDE3Ny4zOTkxMDY2NzM2NzMxNSAzMzYuNjgyUTE3Ny42MDc5ODczODgzMzQyIDMzNi4wODQgMTc3LjY5MTUzOTY3NDE5ODYyIDMzNS4yNTZRMTc3Ljc3NTA5MTk2MDA2MzA3IDMzNC40MjggMTc3Ljc3NTA5MTk2MDA2MzA3IDMzMy40MTZRMTc3Ljc3NTA5MTk2MDA2MzA3IDMzMS44NTIgMTc3LjUyNDQzNTEwMjQ2OTggMzMwLjkzMlExNzcuMjczNzc4MjQ0ODc2NTIgMzMwLjAxMiAxNzYuNjA1MzU5OTU3OTYxMTMgMzI5LjQ2MDAwMDAwMDAwMDA0UTE3NS45MzY5NDE2NzEwNDU3MyAzMjguOTA4IDE3NC41NTgzMjg5NTQyODI3MyAzMjguNTg2UTE3My4xNzk3MTYyMzc1MTk3MyAzMjguMjY0IDE3MC44NDAyNTIyMzMzMTU4MiAzMjcuOTg4TDE2MC4xNDU1NTk2NDI2Njk1IDMyNi41MTZRMTU3LjEzNzY3NzM1MTU1MDIgMzI2LjA1NiAxNTUuMjU3NzUwOTE5NjAwNjUgMzI0LjU4NFExNTMuMzc3ODI0NDg3NjUxMDggMzIzLjExMiAxNTIuMjQ5ODY4NjI4NDgxMzUgMzIwLjY3NFExNTEuMTIxOTEyNzY5MzExNjIgMzE4LjIzNiAxNTAuNzA0MTUxMzM5OTg5NSAzMTQuNzg2UTE1MC4yODYzODk5MTA2Njc0IDMxMS4zMzYgMTUwLjI4NjM4OTkxMDY2NzQgMzA3LjE5NlExNTAuMjg2Mzg5OTEwNjY3NCAzMDAuOTQgMTUxLjk5OTIxMTc3MDg4ODEgMjk3LjEyMTk5OTk5OTk5OTk2UTE1My43MTIwMzM2MzExMDg4IDI5My4zMDQgMTU2Ljc2MTY5MjA2NTE2MDI4IDI5MS4zMjZRMTU5LjgxMTM1MDQ5OTIxMTc4IDI4OS4zNDggMTYzLjg2MzYzNjM2MzYzNjM3IDI4OC42NThRMTY3LjkxNTkyMjIyODA2MDk2IDI4Ny45NjggMTcyLjU5NDg1MDIzNjQ2ODc0IDI4Ny45NjhRMTc2LjEwNDA0NjI0Mjc3NDYgMjg3Ljk2OCAxNzkuNzM4NTcwNjc3ODc3MDUgMjg4LjI0NFExODMuMzczMDk1MTEyOTc5NSAyODguNTIgMTg2LjYzMTYzNDI2MTY5MjA2IDI4OC44ODhRMTg5Ljg5MDE3MzQxMDQwNDYzIDI4OS4yNTYgMTkxLjk3ODk4MDU1NzAxNTI2IDI4OS44MDhWMzAyLjk2NFExODkuODkwMTczNDEwNDA0NjMgMzAyLjY4OCAxODcuMDQ5Mzk1NjkxMDE0MTggMzAyLjQxMjAwMDAwMDAwMDAzUTE4NC4yMDg2MTc5NzE2MjM3NyAzMDIuMTM2IDE4MS4yMDA3MzU2ODA1MDQ0NyAzMDEuOTk4MDAwMDAwMDAwMDVRMTc4LjE5Mjg1MzM4OTM4NTIgMzAxLjg2IDE3NS41MTkxODAyNDE3MjM2IDMwMS44NlExNzIuOTI5MDU5Mzc5OTI2NDYgMzAxLjg2IDE3MS4zODMzNDIwOTE0MzQ2IDMwMi4wNDRRMTY5LjgzNzYyNDgwMjk0Mjc0IDMwMi4yMjggMTY5LjAwMjEwMTk0NDI5ODUgMzAyLjc4UTE2OC4wODMwMjY3OTk3ODk4MiAzMDMuMzMyIDE2Ny43OTA1OTM3OTkyNjQzNCAzMDQuMjk4UTE2Ny40OTgxNjA3OTg3Mzg4NCAzMDUuMjY0IDE2Ny40OTgxNjA3OTg3Mzg4NCAzMDYuNjQ0UTE2Ny40OTgxNjA3OTg3Mzg4NCAzMDguNTc2IDE2Ny43NDg4MTc2NTYzMzIxIDMwOS41ODhRMTY3Ljk5OTQ3NDUxMzkyNTQgMzEwLjYgMTY5LjA4NTY1NDIzMDE2MjkgMzEwLjk2OFExNzAuMTcxODMzOTQ2NDAwNDMgMzExLjMzNiAxNzIuNTExMjk3OTUwNjA0MzMgMzExLjcwNEwxODIuNTM3NTcyMjU0MzM1MjYgMzEyLjk5MlExODQuNzA5OTMxNjg2ODEwMyAzMTMuMjY4MDAwMDAwMDAwMDMgMTg2LjY3MzQxMDQwNDYyNDMgMzEzLjkxMjAwMDAwMDAwMDAzUTE4OC42MzY4ODkxMjI0MzgyOCAzMTQuNTU2IDE5MC4yNjYxNTg2OTY3OTQ1NSAzMTUuOTM2MDAwMDAwMDAwMDRRMTkxLjg5NTQyODI3MTE1MDgyIDMxNy4zMTYwMDAwMDAwMDAwMyAxOTMuMTQ4NzEyNTU5MTE3MiAzMTkuODkyUTE5My43MzM1Nzg1NjAxNjgxNiAzMjEuMDg4IDE5NC4wNjc3ODc3MDM2MjU4NyAzMjIuNzlRMTk0LjQwMTk5Njg0NzA4MzU4IDMyNC40OTIgMTk0LjY1MjY1MzcwNDY3Njg1IDMyNi43OTIwMDAwMDAwMDAwM1ExOTQuOTAzMzEwNTYyMjcwMTIgMzI5LjA5MiAxOTQuOTAzMzEwNTYyMjcwMTIgMzMyLjAzNlExOTQuOTAzMzEwNTYyMjcwMTIgMzM3LjY0OCAxOTMuOTAwNjgzMTMxODk3MDQgMzQxLjQyUTE5Mi44OTgwNTU3MDE1MjM5MyAzNDUuMTkyIDE5MC45NzYzNTMxMjY2NDIxNSAzNDcuNDQ2UTE4OS4wNTQ2NTA1NTE3NjA0IDM0OS43IDE4Ni40MjI3NTM1NDcwMzEwMiAzNTAuODVRMTgzLjc5MDg1NjU0MjMwMTY0IDM1Mi4wIDE4MC42MTU4Njk2Nzk0NTM1IDM1Mi4zNjhRMTc3LjQ0MDg4MjgxNjYwNTM4IDM1Mi43MzYgMTczLjg0ODEzNDUyNDQzNTEyIDM1Mi43MzZaTTIxNS45NTg0ODY2MDAxMDUxIDM1Mi4wVjMwMy4zMzJIMjAxLjA4NjE3OTcxNjIzNzUyVjI4OC43MDRIMjQ4LjA0MjU2NDM3MjA0NDEzVjMwMy4zMzJIMjMzLjE3MDI1NzQ4ODE3NjU2VjM1Mi4wWk0yNTYuMTQ3MTM2MTAwODkzMyAzNTIuMFYyODguNzA0SDI5Ny4zMzg0MTMwMzIwNTQ2M1YzMDIuNTk2SDI3My4yNzUzNTQ3MDMxMDA0VjMxMy4xNzZIMjkzLjQxMTQ1NTU5NjQyNjdWMzI2Ljg4NEgyNzMuMjc1MzU0NzAzMTAwNFYzMzguMTA4SDI5Ny4zMzg0MTMwMzIwNTQ2M1YzNTIuMFpNMzA4LjI4Mzc2MjQ4MDI5NDIzIDM1Mi4wVjI4OC43MDRIMzM3LjYxMDYxNDgxODcwNzNRMzQzLjM3NTcyMjU0MzM1MjYgMjg4LjcwNCAzNDYuODg0OTE4NTQ5NjU4NDQgMjkwLjAzOFEzNTAuMzk0MTE0NTU1OTY0MiAyOTEuMzcyIDM1Mi4xOTA0ODg3MDIwNDk0IDI5My45OTRRMzUzLjk4Njg2Mjg0ODEzNDUgMjk2LjYxNiAzNTQuNjEzNTA0OTkyMTE3NjcgMzAwLjUyNTk5OTk5OTk5OTk1UTM1NS4yNDAxNDcxMzYxMDA4NiAzMDQuNDM2IDM1NS4yNDAxNDcxMzYxMDA4NiAzMDkuNDk2UTM1NS4yNDAxNDcxMzYxMDA4NiAzMTMuNTQ0IDM1NC43ODA2MDk1NjM4NDY1IDMxNy4xMzJRMzU0LjMyMTA3MTk5MTU5MjIgMzIwLjcyIDM1Mi43NzUzNTQ3MDMxMDAzMyAzMjMuNTI2UTM1MS4yMjk2Mzc0MTQ2MDg1IDMyNi4zMzIgMzQ4LjIyMTc1NTEyMzQ4OTIgMzI3Ljk4OEwzNTYuNDA5ODc5MTM4MjAyOCAzNTIuMEgzMzguNjk2Nzk0NTM0OTQ0OEwzMzEuMjYwNjQxMDkzMDExMDMgMzI2Ljg4NEwzMzUuNTIxODA3NjcyMDk2NjYgMzI5LjQ2UTMzNC43Njk4MzcwOTkzMTY5IDMzMC4wMTIgMzMzLjkzNDMxNDI0MDY3MjYgMzMwLjE1UTMzMy4wOTg3OTEzODIwMjgzNyAzMzAuMjg4IDMzMS43NjE5NTQ4MDgxOTc2IDMzMC4yODhIMzI1LjQ5NTUzMzM2ODM2NTdWMzUyLjBaTTMyNS40OTU1MzMzNjgzNjU3IDMxNy4xMzJIMzMxLjE3NzA4ODgwNzE0NjU2UTMzMy41MTY1NTI4MTEzNTA1IDMxNy4xMzIgMzM0Ljg1MzM4OTM4NTE4MTMgMzE2LjkwMjAwMDAwMDAwMDA0UTMzNi4xOTAyMjU5NTkwMTIxIDMxNi42NzIgMzM2LjkwMDQyMDM4ODg1OTcgMzE1LjkzNjAwMDAwMDAwMDA0UTMzNy42MTA2MTQ4MTg3MDczIDMxNS4yIDMzNy44MTk0OTU1MzMzNjgzNSAzMTMuNzI3OTk5OTk5OTk5OTVRMzM4LjAyODM3NjI0ODAyOTQgMzEyLjI1NiAzMzguMDI4Mzc2MjQ4MDI5NCAzMDkuNzcyUTMzOC4wMjgzNzYyNDgwMjk0IDMwNy4zOCAzMzcuOTAzMDQ3ODE5MjMyNzcgMzA1LjkwOFEzMzcuNzc3NzE5MzkwNDM2MSAzMDQuNDM2IDMzNy4xNTEwNzcyNDY0NTI5IDMwMy43UTMzNi41MjQ0MzUxMDI0Njk3NCAzMDIuOTY0IDMzNS4xMDQwNDYyNDI3NzQ1MyAzMDIuNjQyUTMzMy42ODM2NTczODMwNzkzIDMwMi4zMiAzMzEuMTc3MDg4ODA3MTQ2NTYgMzAyLjMySDMyNS40OTU1MzMzNjgzNjU3WiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMmZiZjVhIiBzdHJva2Utd2lkdGg9IjciIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48cGF0aCBkPSJNNDYuMDk2Njg5NDM3NzI5OSAzNTIuMFYyODguNzA0SDY5LjU3NDg4MTc2NTYzMzIxTDc4LjQzMTQyNDA2NzI2MjIxIDMyMi4xSDc5LjA5OTg0MjM1NDE3NzYxTDg3Ljc4OTI4MDA4NDA3Nzc3IDI4OC43MDRIMTExLjI2NzQ3MjQxMTk4MTA3VjM1Mi4wSDk0LjgwNzY3MjA5NjY4OTQzVjMxMy44Mkg5NC4wNTU3MDE1MjM5MDk2Mkw4NC4xOTY1MzE3OTE5MDc1MiAzNTIuMEg3Mi42NjYzMTYzNDI2MTY5Mkw2Mi44MDcxNDY2MTA2MTQ4MiAzMTMuODJINjIuMDU1MTc2MDM3ODM1VjM1Mi4wWk0xMjMuMTMxODk3MDA0NzI5MzggMzUyLjBWMjg4LjcwNEgxNDAuMzQzNjY3ODkyODAwODVWMzUyLjBaTTE3My44NDgxMzQ1MjQ0MzUxMiAzNTIuNzM2UTE3MC40MjI0OTA4MDM5OTM3IDM1Mi43MzYgMTY2LjQxMTk4MTA4MjUwMTMgMzUyLjUwNlExNjIuNDAxNDcxMzYxMDA4OTYgMzUyLjI3NiAxNTguNjQxNjE4NDk3MTA5ODUgMzUxLjk1NFExNTQuODgxNzY1NjMzMjEwNzMgMzUxLjYzMiAxNTEuOTU3NDM1NjI3OTU1ODcgMzUxLjE3MlYzMzcuODMyUTE1NS4wNDg4NzAyMDQ5Mzk2IDMzOC4xMDggMTU4LjA5ODUyODYzODk5MTA3IDMzOC4zMzc5OTk5OTk5OTk5N1ExNjEuMTQ4MTg3MDczMDQyNTggMzM4LjU2OCAxNjMuODYzNjM2MzYzNjM2MzcgMzM4LjcwNlExNjYuNTc5MDg1NjU0MjMwMTcgMzM4Ljg0NCAxNjguNTAwNzg4MjI5MTExOTUgMzM4Ljg0NFExNzIuMDkzNTM2NTIxMjgyMiAzMzguODQ0IDE3My45NzM0NjI5NTMyMzE3NyAzMzguNjE0MDAwMDAwMDAwMDNRMTc1Ljg1MzM4OTM4NTE4MTMyIDMzOC4zODQgMTc2LjYwNTM1OTk1Nzk2MTEzIDMzNy43NFExNzcuMTkwMjI1OTU5MDEyMSAzMzcuMjggMTc3LjM5OTEwNjY3MzY3MzE1IDMzNi42ODJRMTc3LjYwNzk4NzM4ODMzNDIgMzM2LjA4NCAxNzcuNjkxNTM5Njc0MTk4NjIgMzM1LjI1NlExNzcuNzc1MDkxOTYwMDYzMDcgMzM0LjQyOCAxNzcuNzc1MDkxOTYwMDYzMDcgMzMzLjQxNlExNzcuNzc1MDkxOTYwMDYzMDcgMzMxLjg1MiAxNzcuNTI0NDM1MTAyNDY5OCAzMzAuOTMyUTE3Ny4yNzM3NzgyNDQ4NzY1MiAzMzAuMDEyIDE3Ni42MDUzNTk5NTc5NjExMyAzMjkuNDYwMDAwMDAwMDAwMDRRMTc1LjkzNjk0MTY3MTA0NTczIDMyOC45MDggMTc0LjU1ODMyODk1NDI4MjczIDMyOC41ODZRMTczLjE3OTcxNjIzNzUxOTczIDMyOC4yNjQgMTcwLjg0MDI1MjIzMzMxNTgyIDMyNy45ODhMMTYwLjE0NTU1OTY0MjY2OTUgMzI2LjUxNlExNTcuMTM3Njc3MzUxNTUwMiAzMjYuMDU2IDE1NS4yNTc3NTA5MTk2MDA2NSAzMjQuNTg0UTE1My4zNzc4MjQ0ODc2NTEwOCAzMjMuMTEyIDE1Mi4yNDk4Njg2Mjg0ODEzNSAzMjAuNjc0UTE1MS4xMjE5MTI3NjkzMTE2MiAzMTguMjM2IDE1MC43MDQxNTEzMzk5ODk1IDMxNC43ODZRMTUwLjI4NjM4OTkxMDY2NzQgMzExLjMzNiAxNTAuMjg2Mzg5OTEwNjY3NCAzMDcuMTk2UTE1MC4yODYzODk5MTA2Njc0IDMwMC45NCAxNTEuOTk5MjExNzcwODg4MSAyOTcuMTIxOTk5OTk5OTk5OTZRMTUzLjcxMjAzMzYzMTEwODggMjkzLjMwNCAxNTYuNzYxNjkyMDY1MTYwMjggMjkxLjMyNlExNTkuODExMzUwNDk5MjExNzggMjg5LjM0OCAxNjMuODYzNjM2MzYzNjM2MzcgMjg4LjY1OFExNjcuOTE1OTIyMjI4MDYwOTYgMjg3Ljk2OCAxNzIuNTk0ODUwMjM2NDY4NzQgMjg3Ljk2OFExNzYuMTA0MDQ2MjQyNzc0NiAyODcuOTY4IDE3OS43Mzg1NzA2Nzc4NzcwNSAyODguMjQ0UTE4My4zNzMwOTUxMTI5Nzk1IDI4OC41MiAxODYuNjMxNjM0MjYxNjkyMDYgMjg4Ljg4OFExODkuODkwMTczNDEwNDA0NjMgMjg5LjI1NiAxOTEuOTc4OTgwNTU3MDE1MjYgMjg5LjgwOFYzMDIuOTY0UTE4OS44OTAxNzM0MTA0MDQ2MyAzMDIuNjg4IDE4Ny4wNDkzOTU2OTEwMTQxOCAzMDIuNDEyMDAwMDAwMDAwMDNRMTg0LjIwODYxNzk3MTYyMzc3IDMwMi4xMzYgMTgxLjIwMDczNTY4MDUwNDQ3IDMwMS45OTgwMDAwMDAwMDAwNVExNzguMTkyODUzMzg5Mzg1MiAzMDEuODYgMTc1LjUxOTE4MDI0MTcyMzYgMzAxLjg2UTE3Mi45MjkwNTkzNzk5MjY0NiAzMDEuODYgMTcxLjM4MzM0MjA5MTQzNDYgMzAyLjA0NFExNjkuODM3NjI0ODAyOTQyNzQgMzAyLjIyOCAxNjkuMDAyMTAxOTQ0Mjk4NSAzMDIuNzhRMTY4LjA4MzAyNjc5OTc4OTgyIDMwMy4zMzIgMTY3Ljc5MDU5Mzc5OTI2NDM0IDMwNC4yOThRMTY3LjQ5ODE2MDc5ODczODg0IDMwNS4yNjQgMTY3LjQ5ODE2MDc5ODczODg0IDMwNi42NDRRMTY3LjQ5ODE2MDc5ODczODg0IDMwOC41NzYgMTY3Ljc0ODgxNzY1NjMzMjEgMzA5LjU4OFExNjcuOTk5NDc0NTEzOTI1NCAzMTAuNiAxNjkuMDg1NjU0MjMwMTYyOSAzMTAuOTY4UTE3MC4xNzE4MzM5NDY0MDA0MyAzMTEuMzM2IDE3Mi41MTEyOTc5NTA2MDQzMyAzMTEuNzA0TDE4Mi41Mzc1NzIyNTQzMzUyNiAzMTIuOTkyUTE4NC43MDk5MzE2ODY4MTAzIDMxMy4yNjgwMDAwMDAwMDAwMyAxODYuNjczNDEwNDA0NjI0MyAzMTMuOTEyMDAwMDAwMDAwMDNRMTg4LjYzNjg4OTEyMjQzODI4IDMxNC41NTYgMTkwLjI2NjE1ODY5Njc5NDU1IDMxNS45MzYwMDAwMDAwMDAwNFExOTEuODk1NDI4MjcxMTUwODIgMzE3LjMxNjAwMDAwMDAwMDAzIDE5My4xNDg3MTI1NTkxMTcyIDMxOS44OTJRMTkzLjczMzU3ODU2MDE2ODE2IDMyMS4wODggMTk0LjA2Nzc4NzcwMzYyNTg3IDMyMi43OVExOTQuNDAxOTk2ODQ3MDgzNTggMzI0LjQ5MiAxOTQuNjUyNjUzNzA0Njc2ODUgMzI2Ljc5MjAwMDAwMDAwMDAzUTE5NC45MDMzMTA1NjIyNzAxMiAzMjkuMDkyIDE5NC45MDMzMTA1NjIyNzAxMiAzMzIuMDM2UTE5NC45MDMzMTA1NjIyNzAxMiAzMzcuNjQ4IDE5My45MDA2ODMxMzE4OTcwNCAzNDEuNDJRMTkyLjg5ODA1NTcwMTUyMzkzIDM0NS4xOTIgMTkwLjk3NjM1MzEyNjY0MjE1IDM0Ny40NDZRMTg5LjA1NDY1MDU1MTc2MDQgMzQ5LjcgMTg2LjQyMjc1MzU0NzAzMTAyIDM1MC44NVExODMuNzkwODU2NTQyMzAxNjQgMzUyLjAgMTgwLjYxNTg2OTY3OTQ1MzUgMzUyLjM2OFExNzcuNDQwODgyODE2NjA1MzggMzUyLjczNiAxNzMuODQ4MTM0NTI0NDM1MTIgMzUyLjczNlpNMjE1Ljk1ODQ4NjYwMDEwNTEgMzUyLjBWMzAzLjMzMkgyMDEuMDg2MTc5NzE2MjM3NTJWMjg4LjcwNEgyNDguMDQyNTY0MzcyMDQ0MTNWMzAzLjMzMkgyMzMuMTcwMjU3NDg4MTc2NTZWMzUyLjBaTTI1Ni4xNDcxMzYxMDA4OTMzIDM1Mi4wVjI4OC43MDRIMjk3LjMzODQxMzAzMjA1NDYzVjMwMi41OTZIMjczLjI3NTM1NDcwMzEwMDRWMzEzLjE3NkgyOTMuNDExNDU1NTk2NDI2N1YzMjYuODg0SDI3My4yNzUzNTQ3MDMxMDA0VjMzOC4xMDhIMjk3LjMzODQxMzAzMjA1NDYzVjM1Mi4wWk0zMDguMjgzNzYyNDgwMjk0MjMgMzUyLjBWMjg4LjcwNEgzMzcuNjEwNjE0ODE4NzA3M1EzNDMuMzc1NzIyNTQzMzUyNiAyODguNzA0IDM0Ni44ODQ5MTg1NDk2NTg0NCAyOTAuMDM4UTM1MC4zOTQxMTQ1NTU5NjQyIDI5MS4zNzIgMzUyLjE5MDQ4ODcwMjA0OTQgMjkzLjk5NFEzNTMuOTg2ODYyODQ4MTM0NSAyOTYuNjE2IDM1NC42MTM1MDQ5OTIxMTc2NyAzMDAuNTI1OTk5OTk5OTk5OTVRMzU1LjI0MDE0NzEzNjEwMDg2IDMwNC40MzYgMzU1LjI0MDE0NzEzNjEwMDg2IDMwOS40OTZRMzU1LjI0MDE0NzEzNjEwMDg2IDMxMy41NDQgMzU0Ljc4MDYwOTU2Mzg0NjUgMzE3LjEzMlEzNTQuMzIxMDcxOTkxNTkyMiAzMjAuNzIgMzUyLjc3NTM1NDcwMzEwMDMzIDMyMy41MjZRMzUxLjIyOTYzNzQxNDYwODUgMzI2LjMzMiAzNDguMjIxNzU1MTIzNDg5MiAzMjcuOTg4TDM1Ni40MDk4NzkxMzgyMDI4IDM1Mi4wSDMzOC42OTY3OTQ1MzQ5NDQ4TDMzMS4yNjA2NDEwOTMwMTEwMyAzMjYuODg0TDMzNS41MjE4MDc2NzIwOTY2NiAzMjkuNDZRMzM0Ljc2OTgzNzA5OTMxNjkgMzMwLjAxMiAzMzMuOTM0MzE0MjQwNjcyNiAzMzAuMTVRMzMzLjA5ODc5MTM4MjAyODM3IDMzMC4yODggMzMxLjc2MTk1NDgwODE5NzYgMzMwLjI4OEgzMjUuNDk1NTMzMzY4MzY1N1YzNTIuMFpNMzI1LjQ5NTUzMzM2ODM2NTcgMzE3LjEzMkgzMzEuMTc3MDg4ODA3MTQ2NTZRMzMzLjUxNjU1MjgxMTM1MDUgMzE3LjEzMiAzMzQuODUzMzg5Mzg1MTgxMyAzMTYuOTAyMDAwMDAwMDAwMDRRMzM2LjE5MDIyNTk1OTAxMjEgMzE2LjY3MiAzMzYuOTAwNDIwMzg4ODU5NyAzMTUuOTM2MDAwMDAwMDAwMDRRMzM3LjYxMDYxNDgxODcwNzMgMzE1LjIgMzM3LjgxOTQ5NTUzMzM2ODM1IDMxMy43Mjc5OTk5OTk5OTk5NVEzMzguMDI4Mzc2MjQ4MDI5NCAzMTIuMjU2IDMzOC4wMjgzNzYyNDgwMjk0IDMwOS43NzJRMzM4LjAyODM3NjI0ODAyOTQgMzA3LjM4IDMzNy45MDMwNDc4MTkyMzI3NyAzMDUuOTA4UTMzNy43Nzc3MTkzOTA0MzYxIDMwNC40MzYgMzM3LjE1MTA3NzI0NjQ1MjkgMzAzLjdRMzM2LjUyNDQzNTEwMjQ2OTc0IDMwMi45NjQgMzM1LjEwNDA0NjI0Mjc3NDUzIDMwMi42NDJRMzMzLjY4MzY1NzM4MzA3OTMgMzAyLjMyIDMzMS4xNzcwODg4MDcxNDY1NiAzMDIuMzJIMzI1LjQ5NTUzMzM2ODM2NTdaIiBmaWxsPSJub25lIiBzdHJva2U9IiMwMzEzMGEiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjxwYXRoIGQ9Ik00Ni4wOTY2ODk0Mzc3Mjk5IDM1Mi4wVjI4OC43MDRINjkuNTc0ODgxNzY1NjMzMjFMNzguNDMxNDI0MDY3MjYyMjEgMzIyLjFINzkuMDk5ODQyMzU0MTc3NjFMODcuNzg5MjgwMDg0MDc3NzcgMjg4LjcwNEgxMTEuMjY3NDcyNDExOTgxMDdWMzUyLjBIOTQuODA3NjcyMDk2Njg5NDNWMzEzLjgySDk0LjA1NTcwMTUyMzkwOTYyTDg0LjE5NjUzMTc5MTkwNzUyIDM1Mi4wSDcyLjY2NjMxNjM0MjYxNjkyTDYyLjgwNzE0NjYxMDYxNDgyIDMxMy44Mkg2Mi4wNTUxNzYwMzc4MzVWMzUyLjBaTTEyMy4xMzE4OTcwMDQ3MjkzOCAzNTIuMFYyODguNzA0SDE0MC4zNDM2Njc4OTI4MDA4NVYzNTIuMFpNMTczLjg0ODEzNDUyNDQzNTEyIDM1Mi43MzZRMTcwLjQyMjQ5MDgwMzk5MzcgMzUyLjczNiAxNjYuNDExOTgxMDgyNTAxMyAzNTIuNTA2UTE2Mi40MDE0NzEzNjEwMDg5NiAzNTIuMjc2IDE1OC42NDE2MTg0OTcxMDk4NSAzNTEuOTU0UTE1NC44ODE3NjU2MzMyMTA3MyAzNTEuNjMyIDE1MS45NTc0MzU2Mjc5NTU4NyAzNTEuMTcyVjMzNy44MzJRMTU1LjA0ODg3MDIwNDkzOTYgMzM4LjEwOCAxNTguMDk4NTI4NjM4OTkxMDcgMzM4LjMzNzk5OTk5OTk5OTk3UTE2MS4xNDgxODcwNzMwNDI1OCAzMzguNTY4IDE2My44NjM2MzYzNjM2MzYzNyAzMzguNzA2UTE2Ni41NzkwODU2NTQyMzAxNyAzMzguODQ0IDE2OC41MDA3ODgyMjkxMTE5NSAzMzguODQ0UTE3Mi4wOTM1MzY1MjEyODIyIDMzOC44NDQgMTczLjk3MzQ2Mjk1MzIzMTc3IDMzOC42MTQwMDAwMDAwMDAwM1ExNzUuODUzMzg5Mzg1MTgxMzIgMzM4LjM4NCAxNzYuNjA1MzU5OTU3OTYxMTMgMzM3Ljc0UTE3Ny4xOTAyMjU5NTkwMTIxIDMzNy4yOCAxNzcuMzk5MTA2NjczNjczMTUgMzM2LjY4MlExNzcuNjA3OTg3Mzg4MzM0MiAzMzYuMDg0IDE3Ny42OTE1Mzk2NzQxOTg2MiAzMzUuMjU2UTE3Ny43NzUwOTE5NjAwNjMwNyAzMzQuNDI4IDE3Ny43NzUwOTE5NjAwNjMwNyAzMzMuNDE2UTE3Ny43NzUwOTE5NjAwNjMwNyAzMzEuODUyIDE3Ny41MjQ0MzUxMDI0Njk4IDMzMC45MzJRMTc3LjI3Mzc3ODI0NDg3NjUyIDMzMC4wMTIgMTc2LjYwNTM1OTk1Nzk2MTEzIDMyOS40NjAwMDAwMDAwMDAwNFExNzUuOTM2OTQxNjcxMDQ1NzMgMzI4LjkwOCAxNzQuNTU4MzI4OTU0MjgyNzMgMzI4LjU4NlExNzMuMTc5NzE2MjM3NTE5NzMgMzI4LjI2NCAxNzAuODQwMjUyMjMzMzE1ODIgMzI3Ljk4OEwxNjAuMTQ1NTU5NjQyNjY5NSAzMjYuNTE2UTE1Ny4xMzc2NzczNTE1NTAyIDMyNi4wNTYgMTU1LjI1Nzc1MDkxOTYwMDY1IDMyNC41ODRRMTUzLjM3NzgyNDQ4NzY1MTA4IDMyMy4xMTIgMTUyLjI0OTg2ODYyODQ4MTM1IDMyMC42NzRRMTUxLjEyMTkxMjc2OTMxMTYyIDMxOC4yMzYgMTUwLjcwNDE1MTMzOTk4OTUgMzE0Ljc4NlExNTAuMjg2Mzg5OTEwNjY3NCAzMTEuMzM2IDE1MC4yODYzODk5MTA2Njc0IDMwNy4xOTZRMTUwLjI4NjM4OTkxMDY2NzQgMzAwLjk0IDE1MS45OTkyMTE3NzA4ODgxIDI5Ny4xMjE5OTk5OTk5OTk5NlExNTMuNzEyMDMzNjMxMTA4OCAyOTMuMzA0IDE1Ni43NjE2OTIwNjUxNjAyOCAyOTEuMzI2UTE1OS44MTEzNTA0OTkyMTE3OCAyODkuMzQ4IDE2My44NjM2MzYzNjM2MzYzNyAyODguNjU4UTE2Ny45MTU5MjIyMjgwNjA5NiAyODcuOTY4IDE3Mi41OTQ4NTAyMzY0Njg3NCAyODcuOTY4UTE3Ni4xMDQwNDYyNDI3NzQ2IDI4Ny45NjggMTc5LjczODU3MDY3Nzg3NzA1IDI4OC4yNDRRMTgzLjM3MzA5NTExMjk3OTUgMjg4LjUyIDE4Ni42MzE2MzQyNjE2OTIwNiAyODguODg4UTE4OS44OTAxNzM0MTA0MDQ2MyAyODkuMjU2IDE5MS45Nzg5ODA1NTcwMTUyNiAyODkuODA4VjMwMi45NjRRMTg5Ljg5MDE3MzQxMDQwNDYzIDMwMi42ODggMTg3LjA0OTM5NTY5MTAxNDE4IDMwMi40MTIwMDAwMDAwMDAwM1ExODQuMjA4NjE3OTcxNjIzNzcgMzAyLjEzNiAxODEuMjAwNzM1NjgwNTA0NDcgMzAxLjk5ODAwMDAwMDAwMDA1UTE3OC4xOTI4NTMzODkzODUyIDMwMS44NiAxNzUuNTE5MTgwMjQxNzIzNiAzMDEuODZRMTcyLjkyOTA1OTM3OTkyNjQ2IDMwMS44NiAxNzEuMzgzMzQyMDkxNDM0NiAzMDIuMDQ0UTE2OS44Mzc2MjQ4MDI5NDI3NCAzMDIuMjI4IDE2OS4wMDIxMDE5NDQyOTg1IDMwMi43OFExNjguMDgzMDI2Nzk5Nzg5ODIgMzAzLjMzMiAxNjcuNzkwNTkzNzk5MjY0MzQgMzA0LjI5OFExNjcuNDk4MTYwNzk4NzM4ODQgMzA1LjI2NCAxNjcuNDk4MTYwNzk4NzM4ODQgMzA2LjY0NFExNjcuNDk4MTYwNzk4NzM4ODQgMzA4LjU3NiAxNjcuNzQ4ODE3NjU2MzMyMSAzMDkuNTg4UTE2Ny45OTk0NzQ1MTM5MjU0IDMxMC42IDE2OS4wODU2NTQyMzAxNjI5IDMxMC45NjhRMTcwLjE3MTgzMzk0NjQwMDQzIDMxMS4zMzYgMTcyLjUxMTI5Nzk1MDYwNDMzIDMxMS43MDRMMTgyLjUzNzU3MjI1NDMzNTI2IDMxMi45OTJRMTg0LjcwOTkzMTY4NjgxMDMgMzEzLjI2ODAwMDAwMDAwMDAzIDE4Ni42NzM0MTA0MDQ2MjQzIDMxMy45MTIwMDAwMDAwMDAwM1ExODguNjM2ODg5MTIyNDM4MjggMzE0LjU1NiAxOTAuMjY2MTU4Njk2Nzk0NTUgMzE1LjkzNjAwMDAwMDAwMDA0UTE5MS44OTU0MjgyNzExNTA4MiAzMTcuMzE2MDAwMDAwMDAwMDMgMTkzLjE0ODcxMjU1OTExNzIgMzE5Ljg5MlExOTMuNzMzNTc4NTYwMTY4MTYgMzIxLjA4OCAxOTQuMDY3Nzg3NzAzNjI1ODcgMzIyLjc5UTE5NC40MDE5OTY4NDcwODM1OCAzMjQuNDkyIDE5NC42NTI2NTM3MDQ2NzY4NSAzMjYuNzkyMDAwMDAwMDAwMDNRMTk0LjkwMzMxMDU2MjI3MDEyIDMyOS4wOTIgMTk0LjkwMzMxMDU2MjI3MDEyIDMzMi4wMzZRMTk0LjkwMzMxMDU2MjI3MDEyIDMzNy42NDggMTkzLjkwMDY4MzEzMTg5NzA0IDM0MS40MlExOTIuODk4MDU1NzAxNTIzOTMgMzQ1LjE5MiAxOTAuOTc2MzUzMTI2NjQyMTUgMzQ3LjQ0NlExODkuMDU0NjUwNTUxNzYwNCAzNDkuNyAxODYuNDIyNzUzNTQ3MDMxMDIgMzUwLjg1UTE4My43OTA4NTY1NDIzMDE2NCAzNTIuMCAxODAuNjE1ODY5Njc5NDUzNSAzNTIuMzY4UTE3Ny40NDA4ODI4MTY2MDUzOCAzNTIuNzM2IDE3My44NDgxMzQ1MjQ0MzUxMiAzNTIuNzM2Wk0yMTUuOTU4NDg2NjAwMTA1MSAzNTIuMFYzMDMuMzMySDIwMS4wODYxNzk3MTYyMzc1MlYyODguNzA0SDI0OC4wNDI1NjQzNzIwNDQxM1YzMDMuMzMySDIzMy4xNzAyNTc0ODgxNzY1NlYzNTIuMFpNMjU2LjE0NzEzNjEwMDg5MzMgMzUyLjBWMjg4LjcwNEgyOTcuMzM4NDEzMDMyMDU0NjNWMzAyLjU5NkgyNzMuMjc1MzU0NzAzMTAwNFYzMTMuMTc2SDI5My40MTE0NTU1OTY0MjY3VjMyNi44ODRIMjczLjI3NTM1NDcwMzEwMDRWMzM4LjEwOEgyOTcuMzM4NDEzMDMyMDU0NjNWMzUyLjBaTTMwOC4yODM3NjI0ODAyOTQyMyAzNTIuMFYyODguNzA0SDMzNy42MTA2MTQ4MTg3MDczUTM0My4zNzU3MjI1NDMzNTI2IDI4OC43MDQgMzQ2Ljg4NDkxODU0OTY1ODQ0IDI5MC4wMzhRMzUwLjM5NDExNDU1NTk2NDIgMjkxLjM3MiAzNTIuMTkwNDg4NzAyMDQ5NCAyOTMuOTk0UTM1My45ODY4NjI4NDgxMzQ1IDI5Ni42MTYgMzU0LjYxMzUwNDk5MjExNzY3IDMwMC41MjU5OTk5OTk5OTk5NVEzNTUuMjQwMTQ3MTM2MTAwODYgMzA0LjQzNiAzNTUuMjQwMTQ3MTM2MTAwODYgMzA5LjQ5NlEzNTUuMjQwMTQ3MTM2MTAwODYgMzEzLjU0NCAzNTQuNzgwNjA5NTYzODQ2NSAzMTcuMTMyUTM1NC4zMjEwNzE5OTE1OTIyIDMyMC43MiAzNTIuNzc1MzU0NzAzMTAwMzMgMzIzLjUyNlEzNTEuMjI5NjM3NDE0NjA4NSAzMjYuMzMyIDM0OC4yMjE3NTUxMjM0ODkyIDMyNy45ODhMMzU2LjQwOTg3OTEzODIwMjggMzUyLjBIMzM4LjY5Njc5NDUzNDk0NDhMMzMxLjI2MDY0MTA5MzAxMTAzIDMyNi44ODRMMzM1LjUyMTgwNzY3MjA5NjY2IDMyOS40NlEzMzQuNzY5ODM3MDk5MzE2OSAzMzAuMDEyIDMzMy45MzQzMTQyNDA2NzI2IDMzMC4xNVEzMzMuMDk4NzkxMzgyMDI4MzcgMzMwLjI4OCAzMzEuNzYxOTU0ODA4MTk3NiAzMzAuMjg4SDMyNS40OTU1MzMzNjgzNjU3VjM1Mi4wWk0zMjUuNDk1NTMzMzY4MzY1NyAzMTcuMTMySDMzMS4xNzcwODg4MDcxNDY1NlEzMzMuNTE2NTUyODExMzUwNSAzMTcuMTMyIDMzNC44NTMzODkzODUxODEzIDMxNi45MDIwMDAwMDAwMDAwNFEzMzYuMTkwMjI1OTU5MDEyMSAzMTYuNjcyIDMzNi45MDA0MjAzODg4NTk3IDMxNS45MzYwMDAwMDAwMDAwNFEzMzcuNjEwNjE0ODE4NzA3MyAzMTUuMiAzMzcuODE5NDk1NTMzMzY4MzUgMzEzLjcyNzk5OTk5OTk5OTk1UTMzOC4wMjgzNzYyNDgwMjk0IDMxMi4yNTYgMzM4LjAyODM3NjI0ODAyOTQgMzA5Ljc3MlEzMzguMDI4Mzc2MjQ4MDI5NCAzMDcuMzggMzM3LjkwMzA0NzgxOTIzMjc3IDMwNS45MDhRMzM3Ljc3NzcxOTM5MDQzNjEgMzA0LjQzNiAzMzcuMTUxMDc3MjQ2NDUyOSAzMDMuN1EzMzYuNTI0NDM1MTAyNDY5NzQgMzAyLjk2NCAzMzUuMTA0MDQ2MjQyNzc0NTMgMzAyLjY0MlEzMzMuNjgzNjU3MzgzMDc5MyAzMDIuMzIgMzMxLjE3NzA4ODgwNzE0NjU2IDMwMi4zMkgzMjUuNDk1NTMzMzY4MzY1N1oiIGZpbGw9InVybCgjd29yZCkiLz48cGF0aCBkPSJNODQgMzYyIEwzMTYgMzYyIEwzMDYgMzc3IEwzMTYgMzkyIEw4NCAzOTIgTDk0IDM3NyBaIiBmaWxsPSJ1cmwoI3JpYikiIHN0cm9rZT0iIzAzMTMwYSIgc3Ryb2tlLXdpZHRoPSI4IiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBwYWludC1vcmRlcj0ic3Ryb2tlIi8+PHBhdGggZD0iTTg0IDM2MiBMMzE2IDM2MiBMMzA2IDM3NyBMMzE2IDM5MiBMODQgMzkyIEw5NCAzNzcgWiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjM2ZjMTYzIiBzdHJva2Utd2lkdGg9IjIiLz48cGF0aCBkPSJNMTA3LjQ0MjU0Mjc4NzI4NjA2IDM4NC4wVjM3My42MjE1SDEwNC4yOTMzOTg1MzMwMDczM1YzNzEuMjcySDExMy41ODQzNTIwNzgyMzk2VjM3My42MjE1SDExMC40MzUyMDc4MjM5NjA4OFYzODQuMFpNMTE2LjI2NDA1ODY3OTcwNjYxIDM4NC4wVjM3MS4yNzJIMTIxLjg3Nzc1MDYxMTI0Njk1UTEyMy4wOTA0NjQ1NDc2NzcyNyAzNzEuMjcyIDEyMy44MzM3NDA4MzEyOTU4NCAzNzEuNTQwMjVRMTI0LjU3NzAxNzExNDkxNDQzIDM3MS44MDg1IDEyNC45NTg0MzUyMDc4MjM5NSAzNzIuMzM1NzQ5OTk5OTk5OTZRMTI1LjMzOTg1MzMwMDczMzUgMzcyLjg2MyAxMjUuNDY2OTkyNjY1MDM2NjggMzczLjYyMTQ5OTk5OTk5OTk3UTEyNS41OTQxMzIwMjkzMzk4NiAzNzQuMzggMTI1LjU5NDEzMjAyOTMzOTg2IDM3NS4zNjA1UTEyNS41OTQxMzIwMjkzMzk4NiAzNzYuMTAwNSAxMjUuNDg2NTUyNTY3MjM3MTcgMzc2LjgyMlExMjUuMzc4OTczMTA1MTM0NDggMzc3LjU0MzUgMTI1LjA0NjQ1NDc2NzcyNjE3IDM3OC4xMTY5OTk5OTk5OTk5NlExMjQuNzEzOTM2NDMwMzE3ODYgMzc4LjY5MDUgMTI0LjAwOTc3OTk1MTEwMDI2IDM3OS4wMjM1TDEyNS44NDg0MTA3NTc5NDYyMSAzODQuMEgxMjIuNzU3OTQ2MjEwMjY4OTVMMTIxLjA5NTM1NDUyMzIyNzM5IDM3OS4wMjM1TDEyMS43Nzk5NTExMDAyNDQ1IDM3OS4zMzhRMTIxLjY0MzAzMTc4NDg0MTA5IDM3OS40MTIgMTIxLjQ2Njk5MjY2NTAzNjY4IDM3OS40MzA1UTEyMS4yOTA5NTM1NDUyMzIyOCAzNzkuNDQ5IDEyMS4wNTYyMzQ3MTg4MjY0MiAzNzkuNDQ5SDExOS4yNTY3MjM3MTYzODE0M1YzODQuMFpNMTE5LjI1NjcyMzcxNjM4MTQzIDM3Ny4yNjZIMTIwLjg5OTc1NTUwMTIyMjVRMTIxLjQ4NjU1MjU2NzIzNzE3IDM3Ny4yNjYgMTIxLjgyODg1MDg1NTc0NTczIDM3Ny4xNzM1UTEyMi4xNzExNDkxNDQyNTQyOSAzNzcuMDgxIDEyMi4zMzc0MDgzMTI5NTg0NCAzNzYuODc3NVExMjIuNTAzNjY3NDgxNjYyNiAzNzYuNjc0IDEyMi41NTI1NjcyMzcxNjM4MyAzNzYuMzA0UTEyMi42MDE0NjY5OTI2NjUwNCAzNzUuOTM0IDEyMi42MDE0NjY5OTI2NjUwNCAzNzUuMzc5UTEyMi42MDE0NjY5OTI2NjUwNCAzNzQuODA1NSAxMjIuNTUyNTY3MjM3MTYzODMgMzc0LjQ0NDc1UTEyMi41MDM2Njc0ODE2NjI2IDM3NC4wODQgMTIyLjM0NzE4ODI2NDA1ODY5IDM3My44ODA1UTEyMi4xOTA3MDkwNDY0NTQ3NyAzNzMuNjc3IDEyMS44NDg0MTA3NTc5NDYyMSAzNzMuNTkzNzVRMTIxLjUwNjExMjQ2OTQzNzY1IDM3My41MTA1IDEyMC44OTk3NTU1MDEyMjI1IDM3My41MTA1SDExOS4yNTY3MjM3MTYzODE0M1pNMTI4Ljg2MDYzNTY5NjgyMTUgMzg0LjBWMzcxLjI3MkgxMzYuODk5NzU1NTAxMjIyNVYzNzMuNTI5SDEzMS44NTMzMDA3MzM0OTYzM1YzNzYuNDUySDEzNi4xNTY0NzkyMTc2MDM5VjM3OC42OTA1SDEzMS44NTMzMDA3MzM0OTYzM1YzODEuNzQzSDEzNi44OTk3NTU1MDEyMjI1VjM4NC4wWk0xNDAuMTY2MjU5MTY4NzA0MTYgMzg0LjBWMzcxLjI3MkgxNDMuMTU4OTI0MjA1Mzc4OTVWMzg0LjBaTTE0Ni43Nzc1MDYxMTI0Njk0NCAzODQuMFYzNzEuMjcySDE0OS44MDkyOTA5NTM1NDUyNkwxNTMuNTQ1MjMyMjczODM4NjUgMzc4LjIyOEgxNTMuNjQzMDMxNzg0ODQxMVYzNzEuMjcySDE1Ni40OTg3Nzc1MDYxMTI0OFYzODQuMEgxNTMuNzIxMjcxMzkzNjQzMDRMMTQ5LjczMTA1MTM0NDc0MzMgMzc2LjQ3MDVIMTQ5LjY1MjgxMTczNTk0MTMzVjM4NC4wWk0xNTkuMDQxNTY0NzkyMTc2MDUgMzg0LjAgMTYyLjY0MDU4Njc5NzA2NjAyIDM3MS4yNzJIMTY2LjgwNjg0NTk2NTc3MDE4TDE3MC40MDU4Njc5NzA2NjAxNSAzODQuMEgxNjcuMzkzNjQzMDMxNzg0ODVMMTY2LjY4OTQ4NjU1MjU2NzI1IDM4MS4zNTQ1SDE2Mi42Nzk3MDY2MDE0NjcwMkwxNjEuOTk1MTEwMDI0NDQ5OSAzODQuMFpNMTYzLjI0Njk0Mzc2NTI4MTIgMzc5LjE1M0gxNjYuMTIyMjQ5Mzg4NzUzMDZMMTY0LjczMzQ5NjMzMjUxODM0IDM3My44MjVIMTY0LjYxNjEzNjkxOTMxNTRaTTE3Mi45NDg2NTUyNTY3MjM3IDM4NC4wVjM3MS4yNzJIMTc3LjA5NTM1NDUyMzIyNzM3UTE3OC42NDA1ODY3OTcwNjYwMiAzNzEuMjcyIDE3OS42MDg4MDE5NTU5OTAyIDM3MS40NDc3NVExODAuNTc3MDE3MTE0OTE0NCAzNzEuNjIzNSAxODEuMTM0NDc0MzI3NjI4MzcgMzcyLjA0OVExODEuNjkxOTMxNTQwMzQyMyAzNzIuNDc0NSAxODEuOTM2NDMwMzE3ODQ4NDIgMzczLjIwNTI1UTE4Mi4xODA5MjkwOTUzNTQ1MSAzNzMuOTM2IDE4Mi4yMzk2MDg4MDE5NTU5NyAzNzUuMDI3NTAwMDAwMDAwMDNRMTgyLjI5ODI4ODUwODU1NzQ1IDM3Ni4xMTkgMTgyLjI5ODI4ODUwODU1NzQ1IDM3Ny42MzZRMTgyLjI5ODI4ODUwODU1NzQ1IDM3OS4xNTMgMTgyLjIzOTYwODgwMTk1NTk3IDM4MC4yNDQ1UTE4Mi4xODA5MjkwOTUzNTQ1MSAzODEuMzM2IDE4MS45MzY0MzAzMTc4NDg0MiAzODIuMDY2NzVRMTgxLjY5MTkzMTU0MDM0MjMgMzgyLjc5NzUgMTgxLjEzNDQ3NDMyNzYyODM3IDM4My4yMjNRMTgwLjU3NzAxNzExNDkxNDQgMzgzLjY0ODUgMTc5LjYwODgwMTk1NTk5MDIgMzgzLjgyNDI1UTE3OC42NDA1ODY3OTcwNjYwMiAzODQuMCAxNzcuMDk1MzU0NTIzMjI3MzcgMzg0LjBaTTE3NS45NDEzMjAyOTMzOTg1MiAzODEuNzQzSDE3Ny4wNTYyMzQ3MTg4MjY0UTE3Ny43MDE3MTE0OTE0NDI1MiAzODEuNzQzIDE3OC4xMTI0Njk0Mzc2NTI4IDM4MS42OTY3NVExNzguNTIzMjI3MzgzODYzMSAzODEuNjUwNSAxNzguNzY3NzI2MTYxMzY5MTggMzgxLjQ1NjI1UTE3OS4wMTIyMjQ5Mzg4NzUzIDM4MS4yNjIgMTc5LjEyOTU4NDM1MjA3ODI0IDM4MC44MjcyNVExNzkuMjQ2OTQzNzY1MjgxMTcgMzgwLjM5MjUgMTc5LjI3NjI4MzYxODU4MTg5IDM3OS42MTU1UTE3OS4zMDU2MjM0NzE4ODI2MyAzNzguODM4NSAxNzkuMzA1NjIzNDcxODgyNjMgMzc3LjYzNlExNzkuMzA1NjIzNDcxODgyNjMgMzc2LjQzMzUgMTc5LjI3NjI4MzYxODU4MTg5IDM3NS42NTY1UTE3OS4yNDY5NDM3NjUyODExNyAzNzQuODc5NSAxNzkuMTI5NTg0MzUyMDc4MjQgMzc0LjQ0NDc1UTE3OS4wMTIyMjQ5Mzg4NzUzIDM3NC4wMSAxNzguNzY3NzI2MTYxMzY5MTggMzczLjgxNTc1UTE3OC41MjMyMjczODM4NjMxIDM3My42MjE1IDE3OC4xMTI0Njk0Mzc2NTI4IDM3My41NzUyNVExNzcuNzAxNzExNDkxNDQyNTIgMzczLjUyOSAxNzcuMDU2MjM0NzE4ODI2NCAzNzMuNTI5SDE3NS45NDEzMjAyOTMzOTg1MlpNMTkwLjMzNzQwODMxMjk1ODQyIDM4NC4xNDhRMTg4Ljk0ODY1NTI1NjcyMzcgMzg0LjE0OCAxODguMDI5MzM5ODUzMzAwNyAzODMuOTkwNzUwMDAwMDAwMDVRMTg3LjExMDAyNDQ0OTg3NzczIDM4My44MzM1IDE4Ni41NzIxMjcxMzkzNjQyOCAzODMuNDE3MjQ5OTk5OTk5OTdRMTg2LjAzNDIyOTgyODg1MDg0IDM4My4wMDEgMTg1Ljc3MDE3MTE0OTE0NDIzIDM4Mi4yNzAyNVExODUuNTA2MTEyNDY5NDM3NjIgMzgxLjUzOTUgMTg1LjQyNzg3Mjg2MDYzNTY2IDM4MC40MDE3NVExODUuMzQ5NjMzMjUxODMzNzIgMzc5LjI2NCAxODUuMzQ5NjMzMjUxODMzNzIgMzc3LjYzNlExODUuMzQ5NjMzMjUxODMzNzIgMzc2LjAwOCAxODUuNDI3ODcyODYwNjM1NjYgMzc0Ljg3MDI1UTE4NS41MDYxMTI0Njk0Mzc2MiAzNzMuNzMyNSAxODUuNzcwMTcxMTQ5MTQ0MjMgMzczLjAwMTc1UTE4Ni4wMzQyMjk4Mjg4NTA4NCAzNzIuMjcxIDE4Ni41NzIxMjcxMzkzNjQyOCAzNzEuODU0NzQ5OTk5OTk5OTdRMTg3LjExMDAyNDQ0OTg3NzczIDM3MS40Mzg1IDE4OC4wMjkzMzk4NTMzMDA3IDM3MS4yODEyNVExODguOTQ4NjU1MjU2NzIzNyAzNzEuMTI0IDE5MC4zMzc0MDgzMTI5NTg0MiAzNzEuMTI0UTE5MS43NDU3MjEyNzEzOTM2MiAzNzEuMTI0IDE5Mi42NjUwMzY2NzQ4MTY2IDM3MS4yODEyNVExOTMuNTg0MzUyMDc4MjM5NiAzNzEuNDM4NSAxOTQuMTIyMjQ5Mzg4NzUzMDMgMzcxLjg1NDc0OTk5OTk5OTk3UTE5NC42NjAxNDY2OTkyNjY0OCAzNzIuMjcxIDE5NC45MjQyMDUzNzg5NzMwOCAzNzMuMDAxNzVRMTk1LjE4ODI2NDA1ODY3OTcgMzczLjczMjUgMTk1LjI2NjUwMzY2NzQ4MTYzIDM3NC44NzAyNVExOTUuMzQ0NzQzMjc2MjgzNiAzNzYuMDA4IDE5NS4zNDQ3NDMyNzYyODM2IDM3Ny42MzZRMTk1LjM0NDc0MzI3NjI4MzYgMzc5LjI2NCAxOTUuMjY2NTAzNjY3NDgxNjMgMzgwLjQwMTc1UTE5NS4xODgyNjQwNTg2Nzk3IDM4MS41Mzk1IDE5NC45MjQyMDUzNzg5NzMwOCAzODIuMjcwMjVRMTk0LjY2MDE0NjY5OTI2NjQ4IDM4My4wMDEgMTk0LjEyMjI0OTM4ODc1MzAzIDM4My40MTcyNDk5OTk5OTk5N1ExOTMuNTg0MzUyMDc4MjM5NiAzODMuODMzNSAxOTIuNjY1MDM2Njc0ODE2NiAzODMuOTkwNzUwMDAwMDAwMDVRMTkxLjc0NTcyMTI3MTM5MzYyIDM4NC4xNDggMTkwLjMzNzQwODMxMjk1ODQyIDM4NC4xNDhaTTE5MC4zMzc0MDgzMTI5NTg0MiAzODEuODkxUTE5MC45MjQyMDUzNzg5NzMwOCAzODEuODkxIDE5MS4yOTU4NDM1MjA3ODI0IDM4MS44MzU1UTE5MS42Njc0ODE2NjI1OTE2OCAzODEuNzggMTkxLjg4MjY0MDU4Njc5NzA0IDM4MS41NzY1UTE5Mi4wOTc3OTk1MTEwMDI0MiAzODEuMzczIDE5Mi4yMDUzNzg5NzMxMDUxIDM4MC45MTk3NVExOTIuMzEyOTU4NDM1MjA3OCAzODAuNDY2NSAxOTIuMzMyNTE4MzM3NDA4MyAzNzkuNjcxUTE5Mi4zNTIwNzgyMzk2MDg3NyAzNzguODc1NSAxOTIuMzUyMDc4MjM5NjA4NzcgMzc3LjYzNlExOTIuMzUyMDc4MjM5NjA4NzcgMzc2LjM5NjUgMTkyLjMzMjUxODMzNzQwODMgMzc1LjYwMVExOTIuMzEyOTU4NDM1MjA3OCAzNzQuODA1NSAxOTIuMjA1Mzc4OTczMTA1MSAzNzQuMzUyMjVRMTkyLjA5Nzc5OTUxMTAwMjQyIDM3My44OTkgMTkxLjg4MjY0MDU4Njc5NzA0IDM3My42OTU1MDAwMDAwMDAwNFExOTEuNjY3NDgxNjYyNTkxNjggMzczLjQ5MiAxOTEuMjk1ODQzNTIwNzgyNCAzNzMuNDM2NVExOTAuOTI0MjA1Mzc4OTczMDggMzczLjM4MSAxOTAuMzM3NDA4MzEyOTU4NDIgMzczLjM4MVExODkuNzcwMTcxMTQ5MTQ0MjMgMzczLjM4MSAxODkuMzk4NTMzMDA3MzM0OTUgMzczLjQzNjVRMTg5LjAyNjg5NDg2NTUyNTY2IDM3My40OTIgMTg4LjgxMTczNTk0MTMyMDI4IDM3My42OTU1MDAwMDAwMDAwNFExODguNTk2NTc3MDE3MTE0OSAzNzMuODk5IDE4OC40OTg3Nzc1MDYxMTI0NSAzNzQuMzUyMjVRMTg4LjQwMDk3Nzk5NTExIDM3NC44MDU1IDE4OC4zNzE2MzgxNDE4MDkyOSAzNzUuNjAxUTE4OC4zNDIyOTgyODg1MDg1NCAzNzYuMzk2NSAxODguMzQyMjk4Mjg4NTA4NTQgMzc3LjYzNlExODguMzQyMjk4Mjg4NTA4NTQgMzc4Ljg3NTUgMTg4LjM3MTYzODE0MTgwOTI5IDM3OS42NzFRMTg4LjQwMDk3Nzk5NTExIDM4MC40NjY1IDE4OC40OTg3Nzc1MDYxMTI0NSAzODAuOTE5NzVRMTg4LjU5NjU3NzAxNzExNDkgMzgxLjM3MyAxODguODExNzM1OTQxMzIwMjggMzgxLjU3NjVRMTg5LjAyNjg5NDg2NTUyNTY2IDM4MS43OCAxODkuMzk4NTMzMDA3MzM0OTUgMzgxLjgzNTVRMTg5Ljc3MDE3MTE0OTE0NDIzIDM4MS44OTEgMTkwLjMzNzQwODMxMjk1ODQyIDM4MS44OTFaTTE5OC42ODk0ODY1NTI1NjcyMiAzODQuMFYzNzEuMjcySDIwNC4zMDMxNzg0ODQxMDc1OFEyMDUuNTE1ODkyNDIwNTM3ODggMzcxLjI3MiAyMDYuMjU5MTY4NzA0MTU2NDggMzcxLjU0MDI1UTIwNy4wMDI0NDQ5ODc3NzUwNSAzNzEuODA4NSAyMDcuMzgzODYzMDgwNjg0NiAzNzIuMzM1NzQ5OTk5OTk5OTZRMjA3Ljc2NTI4MTE3MzU5NDEzIDM3Mi44NjMgMjA3Ljg5MjQyMDUzNzg5NzMgMzczLjYyMTQ5OTk5OTk5OTk3UTIwOC4wMTk1NTk5MDIyMDA0OCAzNzQuMzggMjA4LjAxOTU1OTkwMjIwMDQ4IDM3NS4zNjA1UTIwOC4wMTk1NTk5MDIyMDA0OCAzNzYuMTAwNSAyMDcuOTExOTgwNDQwMDk3OCAzNzYuODIyUTIwNy44MDQ0MDA5Nzc5OTUxIDM3Ny41NDM1IDIwNy40NzE4ODI2NDA1ODY3OCAzNzguMTE2OTk5OTk5OTk5OTZRMjA3LjEzOTM2NDMwMzE3ODQ3IDM3OC42OTA1IDIwNi40MzUyMDc4MjM5NjA4NyAzNzkuMDIzNUwyMDguMjczODM4NjMwODA2ODQgMzg0LjBIMjA1LjE4MzM3NDA4MzEyOTU2TDIwMy41MjA3ODIzOTYwODggMzc5LjAyMzVMMjA0LjIwNTM3ODk3MzEwNTEzIDM3OS4zMzhRMjA0LjA2ODQ1OTY1NzcwMTcgMzc5LjQxMiAyMDMuODkyNDIwNTM3ODk3MyAzNzkuNDMwNVEyMDMuNzE2MzgxNDE4MDkyOSAzNzkuNDQ5IDIwMy40ODE2NjI1OTE2ODcwNCAzNzkuNDQ5SDIwMS42ODIxNTE1ODkyNDIwNFYzODQuMFpNMjAxLjY4MjE1MTU4OTI0MjA0IDM3Ny4yNjZIMjAzLjMyNTE4MzM3NDA4MzFRMjAzLjkxMTk4MDQ0MDA5NzggMzc3LjI2NiAyMDQuMjU0Mjc4NzI4NjA2MzUgMzc3LjE3MzVRMjA0LjU5NjU3NzAxNzExNDkgMzc3LjA4MSAyMDQuNzYyODM2MTg1ODE5MDUgMzc2Ljg3NzVRMjA0LjkyOTA5NTM1NDUyMzIgMzc2LjY3NCAyMDQuOTc3OTk1MTEwMDI0NDQgMzc2LjMwNFEyMDUuMDI2ODk0ODY1NTI1NjYgMzc1LjkzNCAyMDUuMDI2ODk0ODY1NTI1NjYgMzc1LjM3OVEyMDUuMDI2ODk0ODY1NTI1NjYgMzc0LjgwNTUgMjA0Ljk3Nzk5NTExMDAyNDQ0IDM3NC40NDQ3NVEyMDQuOTI5MDk1MzU0NTIzMiAzNzQuMDg0IDIwNC43NzI2MTYxMzY5MTkzIDM3My44ODA1UTIwNC42MTYxMzY5MTkzMTU0IDM3My42NzcgMjA0LjI3MzgzODYzMDgwNjg0IDM3My41OTM3NVEyMDMuOTMxNTQwMzQyMjk4MyAzNzMuNTEwNSAyMDMuMzI1MTgzMzc0MDgzMSAzNzMuNTEwNUgyMDEuNjgyMTUxNTg5MjQyMDRaTTIxNi43NjI4MzYxODU4MTkwNSAzODQuMFYzNzEuMjcySDIyNC40NDk4Nzc3NTA2MTEyNVYzNzMuNTI5SDIxOS43NTU1MDEyMjI0OTM4OFYzNzYuODIySDIyMy44NjMwODA2ODQ1OTY1OFYzNzkuMDc5SDIxOS43NTU1MDEyMjI0OTM4OFYzODQuMFpNMjMyLjA1ODY3OTcwNjYwMTQ1IDM4NC4xNDhRMjMwLjc0ODE2NjI1OTE2ODcgMzg0LjE0OCAyMjkuODg3NTMwNTYyMzQ3MiAzODMuOTgxNVEyMjkuMDI2ODk0ODY1NTI1NjYgMzgzLjgxNSAyMjguNTE4MzM3NDA4MzEyOTYgMzgzLjQzNTc1UTIyOC4wMDk3Nzk5NTExMDAyNiAzODMuMDU2NSAyMjcuNzU1NTAxMjIyNDkzODggMzgyLjM5MDVRMjI3LjUwMTIyMjQ5Mzg4NzUyIDM4MS43MjQ1IDIyNy40MjI5ODI4ODUwODU1NiAzODAuNzE2MjVRMjI3LjM0NDc0MzI3NjI4MzYyIDM3OS43MDggMjI3LjM0NDc0MzI3NjI4MzYyIDM3OC4zMjA1VjM3MS4yNzJIMjMwLjMzNzQwODMxMjk1ODQ0VjM3OS4wNDJRMjMwLjMzNzQwODMxMjk1ODQ0IDM3OS45ODU1IDIzMC4zODYzMDgwNjg0NTk2NCAzODAuNTU4OTk5OTk5OTk5OTdRMjMwLjQzNTIwNzgyMzk2MDg3IDM4MS4xMzI1IDIzMC41OTE2ODcwNDE1NjQ4IDM4MS40MDk5OTk5OTk5OTk5N1EyMzAuNzQ4MTY2MjU5MTY4NyAzODEuNjg3NSAyMzEuMTAwMjQ0NDk4Nzc3NSAzODEuNzhRMjMxLjQ1MjMyMjczODM4NjMgMzgxLjg3MjUgMjMyLjA1ODY3OTcwNjYwMTQ1IDM4MS44NzI1UTIzMi42ODQ1OTY1NzcwMTcxMiAzODEuODcyNSAyMzMuMDM2Njc0ODE2NjI1OTIgMzgxLjc4UTIzMy4zODg3NTMwNTYyMzQ3MiAzODEuNjg3NSAyMzMuNTU1MDEyMjI0OTM4ODggMzgxLjQwOTk5OTk5OTk5OTk3UTIzMy43MjEyNzEzOTM2NDMwNCAzODEuMTMyNSAyMzMuNzUwNjExMjQ2OTQzNzggMzgwLjU1ODk5OTk5OTk5OTk3UTIzMy43Nzk5NTExMDAyNDQ1IDM3OS45ODU1IDIzMy43Nzk5NTExMDAyNDQ1IDM3OS4wNDJWMzcxLjI3MkgyMzYuNzcyNjE2MTM2OTE5M1YzNzguMzIwNVEyMzYuNzcyNjE2MTM2OTE5MyAzNzkuNzA4IDIzNi43MDQxNTY0NzkyMTc2IDM4MC43MTYyNVEyMzYuNjM1Njk2ODIxNTE1OSAzODEuNzI0NSAyMzYuMzgxNDE4MDkyOTA5NTQgMzgyLjM5MDVRMjM2LjEyNzEzOTM2NDMwMzIgMzgzLjA1NjUgMjM1LjYxODU4MTkwNzA5MDQ2IDM4My40MzU3NVEyMzUuMTEwMDI0NDQ5ODc3NzYgMzgzLjgxNSAyMzQuMjM5NjA4ODAxOTU2IDM4My45ODE1UTIzMy4zNjkxOTMxNTQwMzQyNCAzODQuMTQ4IDIzMi4wNTg2Nzk3MDY2MDE0NSAzODQuMTQ4Wk0yNDIuNTQyNzg3Mjg2MDYzNTcgMzg0LjBWMzczLjYyMTVIMjM5LjM5MzY0MzAzMTc4NDg1VjM3MS4yNzJIMjQ4LjY4NDU5NjU3NzAxNzEyVjM3My42MjE1SDI0NS41MzU0NTIzMjI3MzgzN1YzODQuMFpNMjUxLjM2NDMwMzE3ODQ4NDEgMzg0LjBWMzcxLjI3MkgyNTkuNDAzNDIyOTgyODg1MVYzNzMuNTI5SDI1NC4zNTY5NjgyMTUxNTg5M1YzNzYuNDUySDI1OC42NjAxNDY2OTkyNjY1M1YzNzguNjkwNUgyNTQuMzU2OTY4MjE1MTU4OTNWMzgxLjc0M0gyNTkuNDAzNDIyOTgyODg1MVYzODQuMFpNMjYyLjY1MDM2Njc0ODE2NjIgMzg0LjBWMzcxLjI3MkgyNjguMzQyMjk4Mjg4NTA4NVEyNjkuNTM1NDUyMzIyNzM4MzcgMzcxLjI3MiAyNzAuMzE3ODQ4NDEwNzU3OTYgMzcxLjYzMjc1UTI3MS4xMDAyNDQ0OTg3Nzc1IDM3MS45OTM1IDI3MS40ODE2NjI1OTE2ODcwNCAzNzIuNjk2NVEyNzEuODYzMDgwNjg0NTk2NSAzNzMuMzk5NSAyNzEuODYzMDgwNjg0NTk2NSAzNzQuNDcyNVEyNzEuODYzMDgwNjg0NTk2NSAzNzUuMzYwNSAyNzEuNjI4MzYxODU4MTkwNjYgMzc1Ljk3MVEyNzEuMzkzNjQzMDMxNzg0OCAzNzYuNTgxNSAyNzAuOTMzOTg1MzMwMDczMyAzNzYuOTQyMjVRMjcwLjQ3NDMyNzYyODM2MTgzIDM3Ny4zMDMgMjY5Ljc1MDYxMTI0Njk0MzcgMzc3LjQ2OTVWMzc3LjU0MzVRMjcwLjUzMzAwNzMzNDk2MzMgMzc3LjY5MTUgMjcxLjAyMjAwNDg4OTk3NTUgMzc4LjA1MjI1UTI3MS41MTEwMDI0NDQ5ODc3NSAzNzguNDEzIDI3MS43MzU5NDEzMjAyOTMzNiAzNzkuMDMyNzQ5OTk5OTk5OTZRMjcxLjk2MDg4MDE5NTU5OSAzNzkuNjUyNSAyNzEuOTYwODgwMTk1NTk5IDM4MC42MTQ1UTI3MS45NjA4ODAxOTU1OTkgMzgxLjQyODUgMjcxLjc2NTI4MTE3MzU5NDEgMzgyLjA1NzVRMjcxLjU2OTY4MjE1MTU4OTIzIDM4Mi42ODY1IDI3MS4xMzkzNjQzMDMxNzg0NyAzODMuMTIxMjUwMDAwMDAwMDNRMjcwLjcwOTA0NjQ1NDc2NzcgMzgzLjU1NiAyNzAuMDE0NjY5OTI2NjUwMyAzODMuNzc4UTI2OS4zMjAyOTMzOTg1MzI5NSAzODQuMCAyNjguMzIyNzM4Mzg2MzA4MDYgMzg0LjBaTTI2NS42MjM0NzE4ODI2NDA1NiAzODEuNzhIMjY3LjM4Mzg2MzA4MDY4NDZRMjY4LjA0ODg5OTc1NTUwMTIgMzgxLjc4IDI2OC4zODE0MTgwOTI5MDk1IDM4MS42NTA0OTk5OTk5OTk5N1EyNjguNzEzOTM2NDMwMzE3OCAzODEuNTIxIDI2OC44NDEwNzU3OTQ2MjEgMzgxLjE2OTQ5OTk5OTk5OTk3UTI2OC45NjgyMTUxNTg5MjQyIDM4MC44MTggMjY4Ljk2ODIxNTE1ODkyNDIgMzgwLjIwNzVRMjY4Ljk2ODIxNTE1ODkyNDIgMzc5LjU3ODUgMjY4LjgzMTI5NTg0MzUyMDc2IDM3OS4yMjdRMjY4LjY5NDM3NjUyODExNzM1IDM3OC44NzU1IDI2OC4zNjE4NTgxOTA3MDkwMyAzNzguNzM2NzUwMDAwMDAwMDNRMjY4LjAyOTMzOTg1MzMwMDcgMzc4LjU5OCAyNjcuMzgzODYzMDgwNjg0NiAzNzguNTk4SDI2NS42MjM0NzE4ODI2NDA1NlpNMjY1LjYyMzQ3MTg4MjY0MDU2IDM3Ni41MjZIMjY3LjM0NDc0MzI3NjI4MzU3UTI2Ny45NTExMDAyNDQ0OTg4IDM3Ni41MjYgMjY4LjI4MzYxODU4MTkwNzA0IDM3Ni4zOTY1UTI2OC42MTYxMzY5MTkzMTUzNSAzNzYuMjY3IDI2OC43NTMwNTYyMzQ3MTg3NyAzNzUuOTMzOTk5OTk5OTk5OTdRMjY4Ljg4OTk3NTU1MDEyMjI0IDM3NS42MDEgMjY4Ljg4OTk3NTU1MDEyMjI0IDM3NS4wMjc1UTI2OC44ODk5NzU1NTAxMjIyNCAzNzQuMzk4NSAyNjguNzcyNjE2MTM2OTE5MyAzNzQuMDc0NzVRMjY4LjY1NTI1NjcyMzcxNjQgMzczLjc1MSAyNjguMzMyNTE4MzM3NDA4MjYgMzczLjYyMTQ5OTk5OTk5OTk3UTI2OC4wMDk3Nzk5NTExMDAyIDM3My40OTIgMjY3LjM0NDc0MzI3NjI4MzU3IDM3My40OTJIMjY1LjYyMzQ3MTg4MjY0MDU2Wk0yNzkuODgyNjQwNTg2Nzk3MDQgMzg0LjE0OFEyNzguNDkzODg3NTMwNTYyMzUgMzg0LjE0OCAyNzcuNTc0NTcyMTI3MTM5NCAzODMuOTkwNzUwMDAwMDAwMDVRMjc2LjY1NTI1NjcyMzcxNjQgMzgzLjgzMzUgMjc2LjExNzM1OTQxMzIwMjk2IDM4My40MTcyNDk5OTk5OTk5N1EyNzUuNTc5NDYyMTAyNjg5NSAzODMuMDAxIDI3NS4zMTU0MDM0MjI5ODI4NSAzODIuMjcwMjVRMjc1LjA1MTM0NDc0MzI3NjMgMzgxLjUzOTUgMjc0Ljk3MzEwNTEzNDQ3NDMgMzgwLjQwMTc1UTI3NC44OTQ4NjU1MjU2NzIzNCAzNzkuMjY0IDI3NC44OTQ4NjU1MjU2NzIzNCAzNzcuNjM2UTI3NC44OTQ4NjU1MjU2NzIzNCAzNzYuMDA4IDI3NC45NzMxMDUxMzQ0NzQzIDM3NC44NzAyNVEyNzUuMDUxMzQ0NzQzMjc2MyAzNzMuNzMyNSAyNzUuMzE1NDAzNDIyOTgyODUgMzczLjAwMTc1UTI3NS41Nzk0NjIxMDI2ODk1IDM3Mi4yNzEgMjc2LjExNzM1OTQxMzIwMjk2IDM3MS44NTQ3NDk5OTk5OTk5N1EyNzYuNjU1MjU2NzIzNzE2NCAzNzEuNDM4NSAyNzcuNTc0NTcyMTI3MTM5NCAzNzEuMjgxMjVRMjc4LjQ5Mzg4NzUzMDU2MjM1IDM3MS4xMjQgMjc5Ljg4MjY0MDU4Njc5NzA0IDM3MS4xMjRRMjgxLjI5MDk1MzU0NTIzMjI0IDM3MS4xMjQgMjgyLjIxMDI2ODk0ODY1NTIgMzcxLjI4MTI1UTI4My4xMjk1ODQzNTIwNzgyIDM3MS40Mzg1IDI4My42Njc0ODE2NjI1OTE2IDM3MS44NTQ3NDk5OTk5OTk5N1EyODQuMjA1Mzc4OTczMTA1MSAzNzIuMjcxIDI4NC40Njk0Mzc2NTI4MTE3MyAzNzMuMDAxNzVRMjg0LjczMzQ5NjMzMjUxODMgMzczLjczMjUgMjg0LjgxMTczNTk0MTMyMDMgMzc0Ljg3MDI1UTI4NC44ODk5NzU1NTAxMjIyNCAzNzYuMDA4IDI4NC44ODk5NzU1NTAxMjIyNCAzNzcuNjM2UTI4NC44ODk5NzU1NTAxMjIyNCAzNzkuMjY0IDI4NC44MTE3MzU5NDEzMjAzIDM4MC40MDE3NVEyODQuNzMzNDk2MzMyNTE4MyAzODEuNTM5NSAyODQuNDY5NDM3NjUyODExNzMgMzgyLjI3MDI1UTI4NC4yMDUzNzg5NzMxMDUxIDM4My4wMDEgMjgzLjY2NzQ4MTY2MjU5MTYgMzgzLjQxNzI0OTk5OTk5OTk3UTI4My4xMjk1ODQzNTIwNzgyIDM4My44MzM1IDI4Mi4yMTAyNjg5NDg2NTUyIDM4My45OTA3NTAwMDAwMDAwNVEyODEuMjkwOTUzNTQ1MjMyMjQgMzg0LjE0OCAyNzkuODgyNjQwNTg2Nzk3MDQgMzg0LjE0OFpNMjc5Ljg4MjY0MDU4Njc5NzA0IDM4MS44OTFRMjgwLjQ2OTQzNzY1MjgxMTczIDM4MS44OTEgMjgwLjg0MTA3NTc5NDYyMSAzODEuODM1NVEyODEuMjEyNzEzOTM2NDMwMyAzODEuNzggMjgxLjQyNzg3Mjg2MDYzNTcgMzgxLjU3NjVRMjgxLjY0MzAzMTc4NDg0MTA3IDM4MS4zNzMgMjgxLjc1MDYxMTI0Njk0MzggMzgwLjkxOTc1UTI4MS44NTgxOTA3MDkwNDY0IDM4MC40NjY1IDI4MS44Nzc3NTA2MTEyNDY5NCAzNzkuNjcxUTI4MS44OTczMTA1MTM0NDc0IDM3OC44NzU1IDI4MS44OTczMTA1MTM0NDc0IDM3Ny42MzZRMjgxLjg5NzMxMDUxMzQ0NzQgMzc2LjM5NjUgMjgxLjg3Nzc1MDYxMTI0Njk0IDM3NS42MDFRMjgxLjg1ODE5MDcwOTA0NjQgMzc0LjgwNTUgMjgxLjc1MDYxMTI0Njk0MzggMzc0LjM1MjI1UTI4MS42NDMwMzE3ODQ4NDEwNyAzNzMuODk5IDI4MS40Mjc4NzI4NjA2MzU3IDM3My42OTU1MDAwMDAwMDAwNFEyODEuMjEyNzEzOTM2NDMwMyAzNzMuNDkyIDI4MC44NDEwNzU3OTQ2MjEgMzczLjQzNjVRMjgwLjQ2OTQzNzY1MjgxMTczIDM3My4zODEgMjc5Ljg4MjY0MDU4Njc5NzA0IDM3My4zODFRMjc5LjMxNTQwMzQyMjk4Mjg1IDM3My4zODEgMjc4Ljk0Mzc2NTI4MTE3MzU3IDM3My40MzY1UTI3OC41NzIxMjcxMzkzNjQzIDM3My40OTIgMjc4LjM1Njk2ODIxNTE1ODkgMzczLjY5NTUwMDAwMDAwMDA0UTI3OC4xNDE4MDkyOTA5NTM1IDM3My44OTkgMjc4LjA0NDAwOTc3OTk1MTA3IDM3NC4zNTIyNVEyNzcuOTQ2MjEwMjY4OTQ4NiAzNzQuODA1NSAyNzcuOTE2ODcwNDE1NjQ3ODUgMzc1LjYwMVEyNzcuODg3NTMwNTYyMzQ3MTQgMzc2LjM5NjUgMjc3Ljg4NzUzMDU2MjM0NzE0IDM3Ny42MzZRMjc3Ljg4NzUzMDU2MjM0NzE0IDM3OC44NzU1IDI3Ny45MTY4NzA0MTU2NDc4NSAzNzkuNjcxUTI3Ny45NDYyMTAyNjg5NDg2IDM4MC40NjY1IDI3OC4wNDQwMDk3Nzk5NTEwNyAzODAuOTE5NzVRMjc4LjE0MTgwOTI5MDk1MzUgMzgxLjM3MyAyNzguMzU2OTY4MjE1MTU4OSAzODEuNTc2NVEyNzguNTcyMTI3MTM5MzY0MyAzODEuNzggMjc4Ljk0Mzc2NTI4MTE3MzU3IDM4MS44MzU1UTI3OS4zMTU0MDM0MjI5ODI4NSAzODEuODkxIDI3OS44ODI2NDA1ODY3OTcwNCAzODEuODkxWk0yODguMjM0NzE4ODI2NDA1ODcgMzg0LjBWMzcxLjI3MkgyOTEuMjI3MzgzODYzMDgwN1YzODEuNjUwNUgyOTUuNjQ3OTIxNzYwMzkxMlYzODQuMFoiIGZpbGw9IiNjOWY3YTgiLz48L3N2Zz4="><div class="tt-ver">Época 2026/27 · ' + APP_V + '</div></section>' +
      '<main class="tt-main" id="saves"></main><input type="file" id="impf" accept=".json,application/json" style="display:none"></div>';
    allSaves().then(function (all) {
      var el = $('#saves'); if (!el || U.screen !== 'title') return;
      var l = all.filter(function (m) { return !hmOnline(m); }), f = l[0];
      if (!f) { el.innerHTML = '<div class="tt-first"><h2>A tua carreira começa aqui</h2><p>Escolhe um clube, de um distrital à Liga, e leva-o ao topo.</p><button class="tt-go" data-act="newgame">Começar carreira ▶</button></div>'; return; }
      var c = ttClub(f), k = clubColors(c), fp = hmSplit(f);
      el.innerHTML = '<div class="tt-cont" style="--c1:' + k[0] + ';--c2:' + k[1] + '"><button class="tt-play" ' + ttLoad(f) + '><span class="tt-crest">' + crest(c, 76) + '</span>' +
        '<span class="tt-info"><span class="tt-k">Continuar</span><b>' + esc(c.name) + '</b><span>' + esc(f.title || f.name) + '</span><small>' + (fp.date ? esc(fp.date) + ' · ' : '') + 'gravado ' + hmAgo(f.when) + '</small></span><span class="tt-arrow" aria-hidden="true">▶</span></button>' + ttDel(f) + '</div>' +
        '<div class="tt-row">' + l.slice(1).map(function (m) { var c = ttClub(m), k = clubColors(c); return '<div class="tt-old" style="--c1:' + k[0] + '"><button ' + ttLoad(m) + '>' + crest(c, 30) + '<b>' + esc(c.name) + '</b><small>gravado ' + hmAgo(m.when) + '</small></button>' + ttDel(m) + '</div>'; }).join('') +
        '<button class="tt-new" data-act="newgame"><i aria-hidden="true">＋</i><b>Nova carreira</b></button></div>';
    });
    $('#impf').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      var r = new FileReader(); r.onload = function () { try { G.load(r.result); afterLoad(); } catch (err) { toast('Ficheiro inválido.', true); } }; r.readAsText(f);
    };
  }
  var hmOpen = false;
  var HM_BIN = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';
  function hmSplit(m) { var s = (m.label || '').replace(/^📡 /, ''), i = s.lastIndexOf(' · '); return i < 0 ? { who: s, date: '' } : { who: s.slice(0, i), date: s.slice(i + 3) }; }
  function hmAgo(t) {
    var d = Date.now() - (t || 0), mi = Math.round(d / 60000), h = Math.round(d / 3600000), dy = Math.floor(d / 86400000);
    if (mi < 1) return 'agora mesmo'; if (mi < 60) return 'há ' + mi + ' min'; if (h < 24) return 'há ' + h + ' h'; if (dy < 2) return 'ontem'; if (dy < 7) return 'há ' + dy + ' dias';
    return 'a ' + new Date(t).toLocaleDateString('pt-PT');
  }
  function hmMore() {
    var A = AUTH(), u = A && A.user && A.user(); closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov hm-ov" data-act="closeov"><div class="modal hm-sheet" data-stop="1" role="dialog" aria-label="Mais opções"><button class="x sm" data-act="closeov" aria-label="Fechar">✕</button><h2>Mais</h2>' +
      (u && !u.anon ? '<div class="hm-sec"><div class="hm-sh">Conta</div><div class="hm-acc"><i aria-hidden="true">' + esc(((u.name || u.email || '?').trim()[0] || '?').toUpperCase()) + '</i><span><b>' + esc(u.email || u.name || 'sem email') + '</b><small>' + (u.prov === 'google' ? 'Google' : u.prov === 'password' ? 'Email' : 'Conta') + ' · ' + (CLD.ok ? 'jogos sincronizados nesta conta' : 'sincronização indisponível agora') + '</small></span></div>' +
        '<div class="hm-two"><button data-act="logout">Terminar sessão</button><button class="hm-danger" data-act="delacct">Apagar conta</button></div></div>' : '') +
      (window.MisterI18n ? MisterI18n.sectionHtml() : '') +
      '<div class="hm-sec"><div class="hm-sh">Ferramentas</div>' +
      '<button class="hm-opt" data-act="openeditor"><i aria-hidden="true">✎</i><span><b>Editor do mundo</b><small>Muda jogadores, clubes e competições antes de começar.</small></span><em aria-hidden="true">›</em></button>' +
      '<button class="hm-opt" data-act="import"><i aria-hidden="true">⤓</i><span><b>Importar cópia de segurança</b><small>Abre um jogo exportado em ficheiro (.json).</small></span><em aria-hidden="true">›</em></button></div>' +
      '<div class="hm-sec"><div class="hm-sh">Sobre</div><p class="dim" style="margin:0">Clubes e ligas com nomes inspirados em Portugal (da Liga Lusa aos campeonatos distritais), Inglaterra, Espanha, Itália, Alemanha e França; no editor do mundo podes mudar todos os nomes. Jogadores inventados. Vários treinadores no mesmo jogo, à vez.</p><p class="dim" style="margin:6px 0 0">Mister · época 2026/27 · ' + APP_V + '</p></div></div></div>');
  }
  function afterLoad() {
    if (!S().humans || !S().humans.length) { U.world = true; U.screen = 'editor'; render(); return; }
    U.tab = 'home';
    delete S().online; // v240: as salas acabaram; um jogo exportado de uma sala abre como jogo normal
    U.screen = 'handover'; render();
  }

  // ---------- configuração ----------
  var setup = null;
  function lgn(l) { return U.world && S().leagues[l.id] ? S().leagues[l.id].name : l.name; }
  function clubsOf(lg) {
    if (U.world) return S().leagues[lg].groups.reduce(function (a, g) { return a.concat(g); }, []).map(function (id) { return S().clubs[id].name; }).sort();
    return DATA.leagues.filter(function (l) { return l.id === lg; })[0].groups.reduce(function (a, g) { return a.concat(g); }, []).map(function (s) { return s.split('|')[0]; }).sort();
  }
  // v240: Novo jogo como assinatura de contrato: cartão do clube (camisola, emblema, estádio) e escolha por emblemas
  var SUCAT = null;
  function suClubs(lg) { // clubes de uma liga, por grupo
    if (U.world) return S().leagues[lg].groups.map(function (g) { return g.map(function (id) { return S().clubs[id]; }); });
    if (!SUCAT) SUCAT = G.worldCatalog();
    var out = []; SUCAT.forEach(function (c) { if (c.lg === lg) (out[c.grp] || (out[c.grp] = [])).push(c); }); return out;
  }
  function suShirt(c) {
    var k = clubColors(c), d = c.col ? null : crestDef(c), t = d ? d[2] : 'p', a = k[0], b = k[1], x = '';
    if (t === 'v') x = '<rect x="60" width="60" height="130" fill="' + b + '"/>';
    else if (t === 's') x = '<path d="M38 0h11v130H38zM71 0h11v130H71z" fill="' + b + '"/>';
    else if (t === 'h') x = '<path d="M0 36h120v15H0zM0 66h120v15H0zM0 96h120v15H0z" fill="' + b + '"/>';
    else if (t === 'd') x = '<path d="M-6 34L20 10l106 94-26 24z" fill="' + b + '"/>';
    else if (t === 'c') x = '<path d="M20 38l40 30 40-30v18L60 86 20 56z" fill="' + b + '"/>';
    var sh = 'M38 6q22 14 44 0l34 18-12 28-14-6v76q-30 8-60 0V46l-14 6L4 24z';
    return '<svg class="su-shirt" viewBox="0 0 120 130" aria-hidden="true"><defs><clipPath id="susp"><path d="' + sh + '"/></clipPath></defs><g clip-path="url(#susp)"><rect width="120" height="130" fill="' + a + '"/>' + x + '</g><path d="' + sh + '" fill="none" stroke="#fff5" stroke-width="1.5"/><path d="M38 6q22 14 44 0" fill="none" stroke="' + b + '" stroke-width="5"/></svg>';
  }
  function suSize(rep) { var n = rep < 18 ? 1 : rep < 32 ? 2 : rep < 46 ? 3 : rep < 62 ? 4 : 5; return { n: n, t: ['Clube de aldeia', 'Clube modesto', 'Clube ambicioso', 'Clube grande', 'Gigante'][n - 1] }; }
  function setupScreen(app) {
    if (!setup) setup = { n: 1, rows: [] };
    while (setup.rows.length < 4) setup.rows.push({ name: 'Treinador ' + (setup.rows.length + 1), c: 'POR', lg: 'POR1', club: '' });
    var cur = setup.cur = Math.min(setup.cur || 0, setup.n - 1);
    setup.rows.slice(0, setup.n).forEach(function (r) { var l = DATA.leagues.filter(function (l) { return l.c === r.c; }); if (!l.some(function (x) { return x.id === r.lg; })) r.lg = l[0].id; });
    var r = setup.rows[cur], lgs = DATA.leagues.filter(function (l) { return l.c === r.c; }), lg = lgs.filter(function (l) { return l.id === r.lg; })[0], groups = suClubs(r.lg);
    var all = groups.reduce(function (a, g) { return a.concat(g); }, []), sel = all.filter(function (c) { return c.name === r.club; })[0];
    if (r.grpLg !== r.lg) { r.grpLg = r.lg; r.grp = 0; }
    var names = lg.groupNames || []; r.grp = Math.min(r.grp, groups.length - 1);
    var old = $('.su-grid'), keep = old && old.dataset.k === r.lg + r.grp + cur ? old.scrollTop : 0;

    var hero;
    if (sel) {
      var k = clubColors(sel), sz = suSize(sel.rep), stad = sel.stad || (DATA.stadiums && DATA.stadiums[sel.name]) || 'Estádio do ' + sel.name;
      hero = '<div class="su-hero" style="--c1:' + k[0] + ';--c2:' + k[1] + '"><div class="su-kit">' + suShirt(sel) + '<span class="su-badge">' + crest(sel, 46) + '</span></div>' +
        '<h3 class="su-name">' + esc(sel.name) + '</h3><p class="su-lg">' + esc(lgn(lg)) + '</p>' +
        '<p class="su-size"><span class="su-stars" aria-label="' + sz.n + ' de 5">' + '★★★★★'.slice(0, sz.n) + '<i>' + '★★★★★'.slice(sz.n) + '</i></span> <b>' + sz.t + '</b></p>' +
        '<dl class="su-facts"><div><dt>Estádio</dt><dd>' + esc(stad) + '</dd></div><div><dt>Lugares</dt><dd>' + Number(sel.cap).toLocaleString('pt-PT') + '</dd></div><div><dt>Saldo</dt><dd>' + money(sel.bal) + '</dd></div></dl></div>';
    } else hero = '<div class="su-hero su-none"><div class="su-q" aria-hidden="true">?</div><h3 class="su-name">Que clube te espera?</h3><p class="su-lg">Toca num emblema.</p></div>';

    var coaches = '';
    for (var i = 0; i < setup.n; i++) {
      var x = setup.rows[i];
      coaches += '<div class="su-coach' + (i === cur ? ' on' : '') + '" style="--pc:' + COLORS[i] + '"><button class="su-who" data-act="sucoach" data-i="' + i + '" aria-label="Escolher o clube do treinador ' + (i + 1) + '" aria-pressed="' + (i === cur) + '">' + (i + 1) + '</button>' +
        '<input data-i="' + i + '" data-f="name" value="' + esc(x.name) + '" maxlength="24" aria-label="Nome do treinador ' + (i + 1) + '">' + (setup.n > 1 ? '<small>' + esc(x.club || 'sem clube') + '</small>' : '') + '</div>';
    }
    // listas escondidas (um conjunto por treinador): mantêm o estado acessível aos testes
    var hidden = '';
    setup.rows.slice(0, setup.n).forEach(function (x, i) {
      var ls = DATA.leagues.filter(function (l) { return l.c === x.c; });
      hidden += '<select data-i="' + i + '" data-f="c">' + Object.keys(DATA.countries).map(function (c) { return '<option value="' + c + '"' + (c === x.c ? ' selected' : '') + '>' + DATA.countries[c].name + '</option>'; }).join('') + '</select>' +
        '<select data-i="' + i + '" data-f="lg">' + ls.map(function (l) { return '<option value="' + l.id + '"' + (l.id === x.lg ? ' selected' : '') + '>' + esc(lgn(l)) + '</option>'; }).join('') + '</select>' +
        '<select data-i="' + i + '" data-f="club"><option value="">Escolhe…</option>' + clubsOf(x.lg).map(function (n) { return '<option' + (n === x.club ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select>';
    });
    var taken = {}; setup.rows.slice(0, setup.n).forEach(function (x, i) { if (i !== cur && x.club) taken[x.club] = i + 1; });
    var tiles = (groups[r.grp] || []).slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (c) {
      var k = clubColors(c), on = c.name === r.club;
      return '<button class="su-club' + (on ? ' on' : '') + '" style="--c1:' + k[0] + ';--c2:' + k[1] + '" data-act="suclub" data-n="' + esc(c.name) + '" aria-pressed="' + on + '"' + (taken[c.name] ? ' disabled' : '') + '>' + crest(c, 34) + '<span>' + esc(c.name) + '</span>' + (taken[c.name] ? '<em>' + taken[c.name] + '</em>' : '') + '</button>';
    }).join('');

    app.innerHTML = '<div class="su"><header class="su-top"><button class="su-back" data-act="totitle">‹ <span>Voltar</span></button><h2>Novo jogo</h2>' + hqBtn('setup') + '<span class="grow"></span>' +
      '<span class="su-lbl">Treinadores</span><div class="su-n">' + [1, 2, 3, 4].map(function (n) { return '<button class="' + (setup.n === n ? 'on' : '') + '" data-act="setn" data-n="' + n + '" aria-pressed="' + (setup.n === n) + '">' + n + '</button>'; }).join('') + '</div></header>' +
      '<aside class="su-side"><div class="su-coaches">' + coaches + '</div>' + hero + '<button class="su-go" data-act="start">Assinar contrato ▶</button></aside>' +
      '<main class="su-main"><nav class="su-row su-flags" aria-label="País">' + Object.keys(DATA.countries).map(function (c) { return '<button class="' + (c === r.c ? 'on' : '') + '" data-act="suc" data-v="' + c + '" aria-pressed="' + (c === r.c) + '">' + flag(c) + ' <span>' + DATA.countries[c].name + '</span></button>'; }).join('') + '</nav>' +
      '<nav class="su-row su-ladder" aria-label="Divisão">' + lgs.map(function (l) { return '<button class="' + (l.id === r.lg ? 'on' : '') + '" data-act="sulg" data-v="' + l.id + '" aria-pressed="' + (l.id === r.lg) + '">' + esc(lgn(l)) + '</button>'; }).join('') + '</nav>' +
      (groups.length > 1 ? '<nav class="su-row su-groups" aria-label="Série">' + groups.map(function (g, gi) { return '<button class="' + (gi === r.grp ? 'on' : '') + '" data-act="sugrp" data-v="' + gi + '" aria-pressed="' + (gi === r.grp) + '">' + esc(String(names[gi] || 'Série ' + (gi + 1)).replace(/^.*· /, '')) + '</button>'; }).join('') + '</nav>' : '') +
      '<div class="su-grid" data-k="' + r.lg + r.grp + cur + '"><button class="su-club su-dice" data-act="rndclub" data-i="' + cur + '"><b aria-hidden="true">🎲</b><span>Surpreende-me</span></button>' + tiles + '</div></main>' +
      '<div class="su-hide" aria-hidden="true">' + hidden + '</div></div>';
    app.querySelector('.su-grid').scrollTop = keep;
    app.querySelectorAll('.su-row .on').forEach(function (b) { var n = b.parentNode; n.scrollLeft = b.offsetLeft - n.offsetLeft - (n.clientWidth - b.offsetWidth) / 2; });
    app.querySelectorAll('.su-hide select').forEach(function (e) { e.tabIndex = -1; });
    app.querySelectorAll('[data-f]').forEach(function (e) {
      e.onchange = e.oninput = function () {
        var i = +e.dataset.i, x = setup.rows[i], f = e.dataset.f; x[f] = e.value;
        if (f === 'name') return;
        setup.cur = i;
        if (f === 'c') { x.lg = DATA.leagues.filter(function (l) { return l.c === x.c; })[0].id; x.club = ''; }
        if (f === 'lg') x.club = '';
        if (f === 'club') suClubs(x.lg).forEach(function (g, gi) { if (g.some(function (c) { return c.name === x.club; })) { x.grpLg = x.lg; x.grp = gi; } });
        render();
      };
    });
  }
  function startGame() {
    var rows = setup.rows.slice(0, setup.n), names = {}, err = '';
    rows.forEach(function (r, i) { if (!r.club) err = 'Falta escolher o clube de ' + (r.name || 'treinador ' + (i + 1)) + '.'; if (names[r.club]) err = 'Dois treinadores não podem ter o mesmo clube (' + r.club + ').'; names[r.club] = 1; if (!r.name.trim()) r.name = 'Treinador ' + (i + 1); if (G.badName(r.name)) err = 'O nome «' + r.name.trim() + '» não é permitido. Escolhe outro.'; });
    if (err) return toast(err, true);
    $('#app').innerHTML = '<div class="handover"><div><div class="big">A criar o mundo do futebol…</div><p class="dim">Mais de 700 clubes e 20 mil jogadores</p></div></div>';
    setTimeout(function () {
      if (!U.world) G.newWorld();
      var humans = rows.map(function (r, i) { var c = S().clubs.filter(function (x) { return x.name === r.club; })[0]; return { name: r.name.trim(), club: c.id, color: i }; });
      G.assignHumans(humans); newsSeed();
      U.world = false; setup = null; U.screen = 'handover'; U.tab = 'home';
      saveGame('Jogo de ' + rows.map(function (r) { return r.name; }).join(', ')).then(function () { render(); });
    }, 30);
  }

  // ---------- passagem de vez ----------

  function slotList(d, meSlot, turn) {
    return d.slots.map(function (x, i) {
      return '<div class="row" style="margin:4px 0;justify-content:center"><span class="chip ' + (i === turn ? 'win' : '') + '">' + (i === turn ? '⏳ ' : '') + esc(x.name) + '</span><span class="dim">' + esc(x.cn || '') + '</span>' + (i === meSlot ? '<span class="chip">tu</span>' : !x.uid ? '<span class="chip loss">livre</span>' : '<span class="chip">ligado</span>') + (ON.code && x.uid && i !== meSlot && x.uid !== CLD.uid ? '<button class="sm" data-act="repname" data-i="' + i + '" title="Denunciar nome">🚩</button>' : '') + '</div>';
    }).join('');
  }
  var WT_RND = ['Quartos-de-final', 'Meias-finais', 'Final'], WT_MULT = [1, 0.7, 0.5];
  function wtPanel() {
    var t = U.wt;
    if (t === undefined || (t && t.loading)) {
      if (t === undefined && CLD.ok) { U.wt = { loading: true }; ON.wref().get().then(function (d) { U.wt = d.exists ? d.data() : { ed: 0, stage: 0, alive: false, log: [], pts: {}, champ: 0 }; render(); }).catch(function () { U.wt = { ed: 0, stage: 0, alive: false, log: [], pts: {}, champ: 0 }; render(); }); }
      return '';
    }
    if (!t) { U.wt = { ed: 0, stage: 0, alive: false, log: [], pts: {}, champ: 0 }; t = U.wt; }
    var tot = 0; Object.keys(t.pts || {}).forEach(function (k) { tot += t.pts[k]; });
    var my = club(S().humans[ON.slot].club), ny = G.juniors ? G.juniors(my.id).length : 0;
    var can = t.alive || (t.ed || 0) < 3, lab = t.alive ? 'Jogar ' + WT_RND[t.stage] : ((t.ed || 0) >= 3 ? 'Já jogaste as 3 edições' : (t.ed ? 'Nova edição' : 'Começar o torneio'));
    return '<div class="panel" style="max-width:430px;margin:14px auto;text-align:left"><h3>🏆 Torneio de espera · juniores</h3>' +
      '<p class="dim">Torneio de futebol de 7, só com juniores (precisas de 7 aptos). Escolhe os 7 titulares, vê o jogo ao vivo e faz substituições enquanto esperas. Os pontos de evolução vão para os teus jovens assim que for a tua vez.</p>' +
      '<p>Edição ' + Math.max(1, t.ed || 0) + '/3' + (t.champ ? ' · 🏆 ' + t.champ + ' título' + (t.champ === 1 ? '' : 's') + '' : '') + ' · <b>' + Math.round(tot) + '</b> pontos acumulados</p>' +
      (t.log && t.log.length ? '<div class="dim" style="font-size:12px;margin-bottom:6px">' + t.log.slice(-5).reverse().map(function (l) { return esc(l); }).join('<br>') + '</div>' : '') +
      '<div class="row"><button class="pri" data-act="wtplay" ' + (can ? '' : 'disabled') + '>' + lab + '</button></div></div>';
  }
  function wtStart() { var t = U.wt; if (!t.alive) { if ((t.ed || 0) >= 3) return false; t.ed = (t.ed || 0) + 1; t.stage = 0; t.alive = true; t.edLog = 1; t.opps = []; } return true; }
  function wtExcl() { var t = U.wt; return t && t.alive && t.opps ? t.opps : []; }
  function wtRes(r) {
    var t = U.wt, m = WT_MULT[t.ed - 1], base = Math.round((8 + (r.win ? 12 : 0)) / 2.5 * m * 10) / 10, rd = WT_RND[t.stage], gain = {};
    Object.keys(r.perf).forEach(function (id) { var g = Math.round(((r.bn && r.bn.indexOf(+id) >= 0 ? base / 2 : base) + r.perf[id] * 0.6 * m) * 10) / 10; gain[id] = g; t.pts[id] = Math.round(((t.pts[id] || 0) + g) * 10) / 10; });
    var res = r.gf + '-' + r.ga + (r.pen === true ? ' (pen.)' : r.pen === false ? ' (pen.)' : '');
    t.log = t.log || [];
    if (!r.win) { t.alive = false; t.log.push('Ed. ' + t.ed + ' · ' + rd + ': derrota com o ' + r.opp + ' ' + res); }
    else if (t.stage === 2) { t.alive = false; t.champ = (t.champ || 0) + 1; Object.keys(r.perf).forEach(function (id) { t.pts[id] = Math.round((t.pts[id] + 16 * m) * 10) / 10; gain[id] = Math.round((gain[id] + 16 * m) * 10) / 10; }); t.log.push('Ed. ' + t.ed + ' · Final: campeões! ' + res + ' ao ' + r.opp + ' 🏅'); }
    else { t.log.push('Ed. ' + t.ed + ' · ' + rd + ': vitória ' + res + ' ao ' + r.opp); t.stage++; }
    ON.wtSave();
    return gain;
  }
  // popup com os pontos ganhos por cada jovem no jogo
  function wtPoints(r, gain, rd, det, tn) {
    var ids = Object.keys(gain).filter(function (id) { return S().players[id]; }).sort(function (a, b) { return gain[b] - gain[a]; }), tot = 0;
    ids.forEach(function (id) { tot += gain[id]; });
    var res = r.win ? (rd === 'Final' ? '🏆 Campeões!' : '✅ Vitória') : '❌ Eliminados';
    var html = '<div class="ov" data-act="closeov"><div class="modal wide wtm" data-stop="1"><button class="x sm" data-act="closeov">✕</button>' +
      '<h3>' + (tn ? esc(tn) + ' · ' : '') + rd + ' · ' + res + '</h3><p style="margin:2px 0 8px"><b>' + r.gf + '-' + r.ga + '</b>' + (r.pen != null ? ' (pen.)' : '') + ' contra o ' + esc(r.opp) + '</p>' +
      '<div class="tbl-wrap"><table class="nosort"><tr><th>Jogador</th><th class="n">⚽</th><th class="n">🅰</th><th class="n">⭐</th><th class="n">Pontos</th></tr>' + ids.map(function (id) {
        var p = S().players[id], d = (det && det[id]) || {};
        return '<tr><td>' + posTag(p.pos) + ' <b>' + esc(G.pname(p)) + '</b></td><td class="n">' + (d.g || 0) + '</td><td class="n">' + (d.a || 0) + '</td><td class="n">' + (d.rt ? d.rt.toFixed(1) : '—') + '</td><td class="n"><b class="win">+' + gain[id].toFixed(1) + '</b></td></tr>';
      }).join('') + '<tr><td><b>Total</b></td><td></td><td></td><td></td><td class="n"><b class="acc">+' + tot.toFixed(1) + '</b></td></tr></table></div>' +
      '<p class="dim" style="margin-top:6px">' + (tn ? 'Os pontos já estão na ficha de cada jovem (jogo + ronda do torneio' + (rd === 'Final' && r.win ? ' + título' : '') + '). Usa-os nos treinos.' : 'Os pontos passam para os jovens quando for a tua vez (no máximo 12 por jovem de cada vez e 40 por época) e servem para os treinos na Academia.') + '</p>' +
      '<div class="row"><span class="grow"></span><button class="pri" data-act="closeov">Continuar</button></div></div></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', html);
  }
  function ytPoints(r) {
    var rr = { win: r.win, gf: r.gf, ga: r.ga, pen: r.pen, opp: r.opp }; wtPoints(rr, r.gain, r.rd, r.det, r.tn);
  }
  // jogo rápido (só o resultado)
  function wtPlay() {
    if (U.ytm === 'yt') { var P0 = U.wtP; if (P0 && P0.st && P0.st.length === G.ytN()) G.ytLineup(S().turn, P0.form, P0.st); var q0 = G.ytQuick(S().turn); closeOv(); if (!q0) { toast('Não há jogo do torneio esta semana.', true); return; } autosaveSoon(); render(); ytPoints(q0); return; }
    var t = U.wt; if (!t || t.loading) return;
    if (!t.alive && (t.ed || 0) >= 3) return;
    var r = G.waitMatch(ON.slot, wtExcl()); if (!r) { toast('Precisas de pelo menos ' + G.ytN() + ' juniores (futebol de 7).', true); return; }
    wtStart(); (U.wt.opps = U.wt.opps || []).push(r.oid); var rd = WT_RND[U.wt.stage], gain = wtRes(r); render(); wtPoints(r, gain, rd, r.det);
  }
  // escolher os 7 juniores antes do jogo (v76: futebol de 7; o banco são os melhores dos restantes)
  function wtPick(fresh) {
    var yt = U.ytm === 'yt', sl = yt ? S().turn : ON.slot, YR = yt ? G.ytNow(sl, true) : null;
    if (yt) { if (!YR) { toast('Não há jogo do torneio de juniores esta semana.', true); return; } }
    else { var t = U.wt; if (!t || t.loading) return; if (!t.alive && (t.ed || 0) >= 3) return; }
    var my = club(S().humans[sl].club), ys = G.juniors(my.id).filter(function (p) { return p.club === my.id && p.yth && !(p.inj > 0); });
    var Fm = G.escFmt(), N = Fm.n;
    if (ys.length < N) { toast('O torneio é de ' + Fm.t + ': precisas de pelo menos ' + N + ' juniores aptos (tens ' + ys.length + '). Recruta ou espera que subam jovens dos Juvenis.', true); return; }
    var P = U.wtP || (U.wtP = {});
    if (yt) P.opp = YR.oc; else if (fresh || P.opp == null || P.opp < 0) P.opp = G.waitOpp(sl, wtExcl());
    if (P.opp < 0) { toast('Não há adversários disponíveis para o torneio.', true); return; }
    if (!G.fmtOk(P.form)) P.form = Fm.def;
    var ids = ys.map(function (p) { return p.id; }), ln = yt && YR.t.ln;
    if (ln && !P.ln0) { // v56: a equipa do torneio mantém-se; só se completa se algum estiver lesionado
      P.ln0 = 1; P.form = G.fmtOk(ln.form) ? ln.form : P.form; P.st = ln.st.filter(function (id) { return ids.indexOf(id) >= 0; }).slice(0, N);
      if (P.st.length < N) G.ySide(my, sl, P.form).tac.xi.forEach(function (id) { if (P.st.length < N && id >= 0 && P.st.indexOf(id) < 0) P.st.push(id); });
    }
    if (!P.st || !P.st.length) P.st = G.ySide(my, sl, P.form).tac.xi;
    P.st = P.st.filter(function (id) { return ids.indexOf(id) >= 0; }).slice(0, N);
    var bench = ys.filter(function (p) { return P.st.indexOf(p.id) < 0; }).sort(function (a, b) { return b.ca - a.ca; }).slice(0, Fm.nb).map(function (p) { return p.id; });
    var rd = yt ? YR.T.n + ' · ' + YR.rd : WT_RND[t.alive ? t.stage : 0], oc = club(P.opp);
    var rows = ys.slice().sort(function (a, b) { var o = ['GK', 'DL', 'DC', 'DR', 'HM', 'ML', 'MC', 'MR', 'AM', 'WL', 'WR', 'ST']; return (P.st.indexOf(b.id) >= 0) - (P.st.indexOf(a.id) >= 0) || o.indexOf(a.pos) - o.indexOf(b.pos) || b.ca - a.ca; }).map(function (p) {
      var on = P.st.indexOf(p.id) >= 0, bn = !on && bench.indexOf(p.id) >= 0;
      return '<div class="wtp' + (on ? ' on' : bn ? ' bn' : '') + '" data-act="wtst" data-p="' + p.id + '" role="button" tabindex="0">' + posTag(p.pos) + '<span class="grow"><a class="wtn" data-act="wtpl" data-p="' + p.id + '" title="Ver ficha">' + esc(G.pname(p)) + '</a><small class="wti">' + p.age + ' anos · ' + esc(G.ESC[G.escOf(p)].n) + '</small></span><span class="wtq"><small>Qualidade</small><b>' + q(p) + '</b></span><span class="wtk">' + (on ? 'Titular' : bn ? 'Suplente' : 'Fora') + '</span></div>';
    }).join('');
    var html = '<div class="ov" data-act="closeov"><div class="modal wide wtm" data-stop="1"><button class="x sm" data-act="closeov">✕</button>' +
      '<h3>🏆 ' + rd + ' · juniores, ' + Fm.t + '</h3><div class="row" style="align-items:center;gap:8px;margin:4px 0 8px">' + crest(my, 26) + '<b>' + esc(my.name) + '</b><span class="dim">vs</span>' + crest(oc, 26) + '<b>' + esc(oc.name) + ' ' + esc(G.ESC[G.JUN].n) + '</b></div>' +
      '<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><label>Sistema <select id="wtform">' + G.fmtForms().map(function (k) { return '<option value="' + k + '"' + (k === P.form ? ' selected' : '') + '>' + k.replace(Fm.pre + ' ', 'GR + ') + '</option>'; }).join('') + '</select></label>' +
      '<span class="' + (P.st.length === N ? 'win' : 'dim') + '">Titulares: <b>' + P.st.length + '/' + N + '</b>' + (P.st.length < N ? ' · escolhe mais ' + (N - P.st.length) : '') + ' · banco: ' + bench.length + '</span><button class="sm" data-act="wtauto">🔄 Melhor equipa</button></div>' +
      (yt ? '<p class="dim" style="margin:6px 0">' + (ln ? '👥 Esta é a <b>equipa do torneio</b>: joga todos os jogos, ao vivo ou simulados.' + (ln.st.some(function (id) { return ids.indexOf(id) < 0; }) ? ' <span class="loss">Um titular está lesionado e foi substituído.</span>' : '') : '👥 Os ' + N + ' que escolheres ficam como <b>equipa do torneio</b> e jogam todos os jogos, ao vivo ou simulados.') + ' Podes mudá-la aqui antes de cada jogo.</p>' : '') +
      '<p class="dim" style="margin:6px 0">Só aparecem os juniores do ' + esc(my.name) + '. Toca no nome para ver a ficha; toca no resto da linha para o pôr a titular ou tirar. No banco ficam os ' + Fm.nb + ' melhores dos restantes; durante o jogo podes fazer até ' + Fm.nb + ' substituições e mudar o sistema.</p>' +
      '<div class="wtlist">' + rows + '</div>' +
      '<div class="row wtgo"><button class="pri" data-act="wtgo">▶ Jogar ao vivo</button><button data-act="wtquick">⚡ Só o resultado</button><span class="grow"></span><button class="sm" data-act="closeov">Cancelar</button></div></div></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', html);
    var sel = document.getElementById('wtform'); if (sel) sel.onchange = function () { P.form = sel.value; wtPick(); };
  }
  function wtToggle(id) {
    var P = U.wtP; if (!P) return; var i = P.st.indexOf(id);
    if (i >= 0) P.st.splice(i, 1); else { if (P.st.length >= G.ytN()) { toast('Já tens ' + G.ytN() + ' titulares. Tira um primeiro.', true); return; } P.st.push(id); }
    wtPick();
  }
  function wtGo() {
    var t = U.wt, P = U.wtP; if (!P || (U.ytm !== 'yt' && !t)) return;
    if (P.st.length < G.ytN()) { toast('Escolhe ' + G.ytN() + ' titulares (é futebol de 7).', true); return; }
    var yt = U.ytm === 'yt', YR = yt ? G.ytNow(S().turn, true) : null;
    if (yt) { if (!YR) return; G.ytLineup(S().turn, P.form, P.st); } else if (!wtStart()) return;
    if (!yt) (t.opps = t.opps || []).push(P.opp);
    var M = G.waitLive(yt ? S().turn : ON.slot, P.opp, P.form, P.st); M.f.rn = yt ? YR.T.n + ' · ' + YR.rd : WT_RND[t.stage];
    U.wtP.opp = null; closeOv();
    U.live = { m: M, speed: (U.speed >= 400 ? U.speed : 1000), paused: true, started: false, yt: true, ytm: yt ? 'yt' : 'wait' };
    U.screen = 'match'; render();
  }
  function lgGo(e) {
    var M = G.ylgLive(S().turn, e); if (!M) { toast('Este jogo já não está disponível.', true); render(); return; }
    M.f.rn = G.ESC[e].n + ' · Liga';
    U.live = { m: M, speed: (U.speed >= 400 ? U.speed : 1000), paused: true, started: false, yt: true, ytm: 'lg', e: e };
    U.screen = 'match'; render();
  }
  function wtEnd() {
    if (U.live && U.live.ytm === 'tr') return trEnd();
    if (U.live && U.live.ytm === 'lg') {
      var L0 = U.live, M0 = L0.m, a0 = M0.score[0], b0 = M0.score[1], det0 = {};
      Object.keys(M0.played[0]).forEach(function (id) { var p = S().players[id]; if (!p || !p.yth) return; var n = +id; det0[id] = { g: M0.ev.filter(function (x) { return x.t === 'g' && x.side === 0 && x.p === n; }).length, a: M0.ev.filter(function (x) { return x.t === 'g' && x.side === 0 && x.as === n; }).length, rt: M0.rt[id] || 6 }; });
      var r0 = G.ylgApply(S().turn, L0.e, { gf: a0, ga: b0, det: det0 });
      stopLoop(L0); U.live = null; U.screen = 'game'; autosaveSoon(); render();
      if (r0) toast(r0.n + ' ' + r0.gf + '-' + r0.ga + ' ' + r0.opp + ': pontos de evolução na caixa de Mensagens.');
      return;
    }
    var L = U.live, M = L.m, a = M.score[0], b = M.score[1], win = a > b || (a === b && !!M.pens && M.pens.w === M.side[0].id), perf = {}, det = {};
    if (L.ytm === 'yt') {
      Object.keys(M.played[0]).forEach(function (id) { var p = S().players[id]; if (!p || !p.yth) return; var n = +id; det[id] = { g: M.ev.filter(function (e) { return e.t === 'g' && e.side === 0 && e.p === n; }).length, a: M.ev.filter(function (e) { return e.t === 'g' && e.side === 0 && e.as === n; }).length, rt: M.rt[id] || 6 }; });
      var yr = G.ytApply(S().turn, { gf: a, ga: b, pen: M.pens ? win : null, win: win, det: det });
      stopLoop(L); U.live = null; U.screen = 'game'; U.ytm = null; autosaveSoon(); render(); if (yr) ytPoints(yr); return;
    }
    Object.keys(M.played[0]).forEach(function (id) {
      if (!S().players[id] || !S().players[id].yth) return;
      var n = +id, g = M.ev.filter(function (e) { return e.t === 'g' && e.side === 0 && e.p === n; }).length, as = M.ev.filter(function (e) { return e.t === 'g' && e.side === 0 && e.as === n; }).length, rt = M.rt[id] || 6;
      perf[id] = Math.round((1 + (win ? 1 : a === b ? 0.5 : 0) + g * 2 + as + (rt >= 7.5 ? 2 : rt >= 6.8 ? 1 : 0)) * 10) / 10; det[id] = { g: g, a: as, rt: rt };
    });
    var rd = WT_RND[U.wt.stage];
    var rr = { opp: M.side[1].name, gf: a, ga: b, pen: M.pens ? win : null, win: win, perf: perf }, gain = wtRes(rr);
    stopLoop(L); U.live = null; U.screen = 'handover';
    render(); wtPoints(rr, gain, rd, det);
  }
  function waitScreen(app) {
    var st = S(), d = ON.meta || { slots: st.humans.map(function (h) { return { name: h.name, cn: club(h.club).name, uid: 1 }; }) }, w = st.humans[st.turn];
    var host = d.host && d.host === CLD.uid;
    app.innerHTML = '<div class="handover"><div><div class="dim">📡 Sala <b class="acc" style="letter-spacing:.15em">' + esc(ON.code) + '</b> · ' + G.weekDate(st.season, st.week) + ' · Semana ' + st.week + '</div>' +
      (st.humans[ON.slot] ? '<div class="hocrest">' + crest(club(st.humans[ON.slot].club), 64) + '</div><div class="big" style="color:' + COLORS[st.humans[ON.slot].color % 8] + '">' + esc(st.humans[ON.slot].name) + '</div><div style="font-size:18px;margin:2px 0 10px">' + esc(club(st.humans[ON.slot].club).name) + '</div>' : '') +
      (st.mday ? '<div class="wline">⚽ <b>' + esc(w.name) + '</b> está a jogar o jogo ao vivo <span class="dim">(' + esc(club(w.club).name) + ')</span>…</div>' : '<div class="wline">⏳ A aguardar por <b>' + esc(w.name) + '</b> <span class="dim">(' + esc(club(w.club).name) + ')</span>…</div>') +
      '<p class="dim">Assim que acabar a vez, o jogo atualiza aqui e é a tua vez.' + (U.onErr ? ' <span class="loss">Ligação instável, a tentar de novo…</span>' : '') + '</p>' + slotList(d, ON.slot, st.turn) +
      '<div class="row" style="justify-content:center;margin:10px 0"><button class="pri" style="font-size:16px;padding:10px 20px" data-act="wenter">⚙️ Gerir o clube enquanto espero</button></div><p class="dim" style="margin-top:-4px">Podes fazer tudo (plantel, tática, academia, clube, vendas, renovações) menos contratar jogadores. É aplicado quando for a tua vez.</p>' +
      (NT.perm() === 'granted' ? '<p class="dim">🔔 Avisos ativos neste aparelho: quando for a tua vez, o telemóvel avisa enquanto o Mister estiver aberto. Com o ecrã bloqueado ou a app fechada o telemóvel pausa a página e o aviso só chega com os avisos push. <button class="sm" data-act="nttest">Testar aviso</button></p>' : NT.perm() === 'denied' ? '<p class="dim">🔕 Os avisos estão bloqueados neste browser. Ativa-os nas definições do site para seres avisado quando for a tua vez.</p>' : '<div class="row" style="justify-content:center;margin:4px 0"><button data-act="ntask">🔔 Avisar-me quando for a minha vez</button></div>') +
      wtPanel() +
      '<p class="dim">Diz o código <b>' + esc(ON.code) + '</b> aos amigos: no ecrã inicial, em "Jogar com amigos", escrevem o código.</p>' +
      '<div class="row" style="justify-content:center">' + (host ? '<button class="sm" data-act="onskip">Saltar a vez de ' + esc(w.name) + ' (equipa automática)</button>' : '') + '<button class="sm" data-act="onswitch">🔄 Trocar de treinador</button><button class="sm" data-act="onhome">Menu inicial</button><button class="sm bad" data-act="onleave">Sair da sala</button></div></div></div>';
  }
  function joinScreen(app) {
    var J = U.join, d = J.d;
    app.innerHTML = '<div class="handover"><div><div class="big">Sala ' + esc(J.code) + '</div><p>Quem és tu? Escolhe o <b>teu</b> treinador e o teu clube.</p><p class="dim">Cada aparelho fica só com um treinador. Os outros entram com o mesmo código.</p>' +
      d.slots.map(function (x, i) { var mine = x.uid === CLD.uid, taken = x.uid && !mine; return '<div class="row" style="margin:6px 0;justify-content:center"><button class="' + (mine ? 'pri' : '') + '" ' + (taken ? 'disabled' : '') + ' data-act="onclaim" data-i="' + i + '">' + (mine ? 'Continuar como ' : taken ? 'Ocupado: ' : 'Ser ') + esc(x.name) + ' · ' + esc(x.cn || '') + '</button></div>'; }).join('') +
      '<br><button class="sm" data-act="onhome">Voltar</button></div></div>';
  }
  function handoverScreen(app) {
    var h = H(), c = myClub();
    var unread = vm(h).filter(function (m) { return !m.read; }).length;
    var nf = G.nextOppText(c.id);
    app.innerHTML = '<div class="handover hov2"><div style="--hc:' + COLORS[h.color % 8] + '"><div class="dim">' + G.weekDate(S().season, S().week) + ' · Semana ' + S().week + (S().humans.length > 1 ? ' · Vez ' + (S().turn + 1) + ' de ' + S().humans.length : '') + '</div>' +
      '<div class="big" style="color:' + COLORS[h.color % 8] + '">É a vez de ' + esc(h.name) + '!</div>' +
      '<div class="hocrest">' + crest(c, 64) + '</div><div style="font-size:20px;margin:8px 0">' + esc(c.name) + ' <span class="dim">· ' + esc(S().leagues[c.lg].name) + '</span></div>' +
      (nf ? '<p>Próximo jogo: <b>' + esc(club(nf.h).name) + ' – ' + esc(club(nf.a).name) + '</b> <span class="dim">(' + esc(G.compName(nf)) + ', ' + G.weekDate(S().season, nf.w) + ')</span></p>' : '') +
      (unread ? '<p class="acc">Tens ' + unread + ' mensage' + (unread === 1 ? 'm nova' : 'ns novas') + '.</p>' : '') +
      '<button class="pri" style="font-size:18px;padding:12px 26px" data-act="beginturn">Começar a minha vez ▶</button></div></div>'; // v236: sem botão «Menu» (trocar de jogo e gravar: Opções > Gravar e opções > Os meus jogos)
  }

  // v241: «?» com as regras de cada menu, carteira e nome do clube
  function hqBtn(k) { return '<button class="hq" data-act="ajuda"' + (k ? ' data-k="' + k + '"' : '') + ' title="Como se joga" aria-label="Como se joga">?</button>'; }
  var HELPX = {
    title: ['Como se joga', ['És o treinador e gestor de um clube. Escolhes a equipa, a tática e os negócios.', 'Começa em <b>Nova carreira</b> ou continua a que já tens. O jogo grava sozinho.', 'Dentro do jogo, o <b>?</b> explica o menu onde estás.']],
    setup: ['Novo jogo', ['Escreve o teu nome, escolhe o país, a divisão e o clube.', 'As estrelas indicam a força do clube: quanto mais fraco, mais difícil.', 'Carrega em <b>Assinar contrato</b> para começar.']],
    home: ['Painel', ['<b>Moedas Mister</b> (a moeda verde ao lado do dinheiro): ganhas a vencer jogos e títulos e gastas em mudar nomes, posições e salários. Toca na carteira para ver a lista completa e os valores.', '<b>⏩ Até ao próximo jogo</b> joga as semanas sem ver os jogos ao vivo. Para sempre que houver mensagem ou pedido por resolver, e antes de taças, finais e da última jornada.', 'Os prémios por jogo dependem só da divisão: são iguais para todos os clubes dela.']],
    coach: ['Treinador', ['<b>Skills</b>: puxa cada barra para o lado em que queres apostar. No meio ficas com metade de cada efeito; num extremo ganhas tudo de um lado e nada do outro.', 'A força total das skills cresce com o teu nível de treinador. Depois de guardar, cada barra demora semanas a poder mudar outra vez.']],
    youth: ['Academia', ['<b>Raridade</b>: fica escondida até o jovem mostrar o que vale, com <b>5 jogos numa época</b> (Juniores ou equipa principal) ou aos <b>19 anos</b>. Nessa altura recebes um aviso e aparece o botão <b>🔍 Descobrir raridade</b> no cartão dele e na ficha. Quem ainda espera tem <b>🔒 Raridade</b>: toca para ver o que falta.', 'Os novos jovens entram no fim da época no escalão mais novo que tiveres aberto e sobem um escalão de cada vez, conforme a idade. Aos 18 sobem à equipa principal (um Júnior pode subir a partir dos 16, com menos 25% de pontos de evolução até fazer 18). Aos 19 têm de subir ou sair. Só os Juniores jogam os torneios e podem ser emprestados.', 'Uma academia melhor produz mais e melhores talentos todos os anos e abre escalões mais novos: os jovens ficam mais tempo na formação, mas evoluem devagar e com teto de qualidade até chegarem aos Juniores.']],
    board: ['Direção', ['<b>Confiança</b>: bons resultados e finanças saudáveis aumentam-na. Se acabares a época abaixo do objetivo com a confiança no fim, o presidente despede-te.', '<b>Equipa técnica</b>: o efeito depende do nível (1-20); 8 é a média. Ao substituir alguém pagas 10 semanas de salário ao atual.', 'Os treinadores livres e os de outros clubes custam uma indemnização ao clube de origem. A lista renova-se em cada janela de transferências.']],
    dress: ['Balneário', ['Grupos descontentes arrastam-se uns aos outros: cuida do capitão e das promessas.']],
    prep: ['Preparação do jogo', ['<b>Bolas paradas</b>: o marcador escolhido só bate se estiver em campo. O número entre parêntesis é a qualidade na especialidade.', '<b>Instruções individuais</b>: ofensivo ajuda no ataque mas deixa buracos atrás; defensivo faz o contrário.']],
    acc: ['Finanças', ['<b>Emprestados</b>: ganham pontos de evolução nos jogos que fazem, com as mesmas regras da tua equipa. Recebes um relatório todos os meses. Só os podes chamar de volta com o mercado aberto.']],
    tactics: ['Tática', ['Toca num jogador para ver os dados dele e escolher outro para essa posição. A cor e o símbolo mostram se joga na posição certa.', 'Os sistemas a dourado usam extremos, alas ou falso 9.', '<b>Instruções de equipa</b>: pressão alta ganha a bola mais cedo mas deixa espaço atrás; linha subida ajuda o ataque e expõe os centrais.']],
    squad: ['Plantel', ['Mudar o nome de um jogador custa <b>{mm.player} moedas Mister</b> de cada vez.']],
    transfers: ['Mercado', ['Numa proposta podes usar dinheiro, prestações, bónus, percentagem de venda futura e até 3 jogadores na troca.', 'Os botões −10% e +10% ajustam o valor.', '<b>Olheiros</b>: mais olheiros dão relatórios mais frequentes e estrelas de potencial mais fiáveis.']],
    deal: ['Negociar', ['<b>Valor</b>: o que se paga pela transferência. Os botões −10% e +10% ajustam-no.', '<b>Pagamento</b>: de uma vez ou em 2 ou 3 prestações anuais.', '<b>Bónus</b>: valor extra se o jogador chegar a um número de jogos ou de golos.', '<b>Venda futura</b>: percentagem da próxima venda.', 'Podes juntar até 3 jogadores à troca.']],
    contract: ['Contrato', ['Acerta salário, anos e cláusulas com o jogador.', 'Se a proposta for fraca, o jogador recusa ou pede mais.']],
    club: ['Clube', ['Mudar o nome do clube: a <b>1.ª vez é grátis</b>, depois custa <b>{mm.club} moedas Mister</b>.', 'O limite do terreno e das licenças do estádio sobe com a reputação do clube e com a compra de terreno. Ampliar só vale a pena se o estádio já esgota.', 'Os prémios por jogo dependem só da divisão (iguais para todos os clubes dela). As instalações acima da média custam manutenção.']],
    cups: ['Taças', ['Nas eliminatórias, quem perde fica fora.', 'As seleções e a Taça Planetária de Clubes são simuladas em segundo plano no fim de cada época. Os teus jogadores voltam com a moral em alta se forem campeões e os clubes recebem os prémios.']],
    online: ['Torneios online', ['Competições contra outros treinadores. Abrem no nível 8. Inscreve-te: a taça começa 2 horas depois e o campeonato ao fim de 6 horas (ou quando as vagas reais estiverem cheias). As vagas que faltarem ficam com equipas de IA.']],
    trophies: ['Sala de troféus', ['Aqui ficam os troféus que ganhares.', 'Cada título no fim da época dá <b>{mm.title} moedas Mister</b>.']],
    menu: ['Opções', ['Som, apagar a equipa para começar de novo e apagar a conta.', '<b>Apagar equipa</b> não tem volta.']],
    help: ['Ajuda', ['Revê aqui os tutoriais de cada zona.']],
    shop: ['Loja', ['Compras com Ouro Mister.']],
    rewards: ['Recompensas', ['Prémios por vídeos.']]
  };
  function openHelp(k) {
    var z = tzOf(k), Z = z ? TZ[z] : null, X = HELPX[k], t = X ? X[0] : Z ? Z.t : tabLabel(k) || 'Ajuda';
    var R = (helpRules()[k] || []).map(function (r) { return '<li><i aria-hidden="true">' + r[0] + '</i><div><b>' + esc(r[1]) + '</b><p>' + esc(r[2]) + '</p></div></li>'; });
    var cap = function (x) { return x.charAt(0).toUpperCase() + x.slice(1) + (/[.!?]$/.test(x) ? '' : '.'); };
    R = (helpRules()[k] || []).map(function (r) { return '<li><i aria-hidden="true">' + r[0] + '</i><div><b>' + esc(r[1]) + '</b><p>' + esc(cap(r[2])) + '</p></div></li>'; });
    var hh = function (x) { return '<li class="hqh">' + x + '</li>'; };
    var HW = (helpHow()[k] || []).map(function (r) { return '<li><i aria-hidden="true">' + r[0] + '</i><div><b>' + r[1] + '</b><p>' + r[2] + '</p></div></li>'; }); // v277: explicações dos menus vivem aqui (texto próprio, sem entrada do jogador)
    var li = (HW.length ? [hh('Como funciona')].concat(HW) : []).concat(R.length ? [hh('Regras e valores')].concat(R) : []).concat(Z ? [hh('Passo a passo')] : []).concat(Z ? Z.s.map(function (s) { return '<li><i aria-hidden="true">' + s.ic + '</i><div><b>' + s.t + '</b><p>' + s.x + '</p></div></li>'; }) : []).concat((X ? X[1] : []).map(function (x) { return '<li><i aria-hidden="true">📌</i><div><p>' + String(x).replace(/\{mm\.(\w+)\}/g, function (m, k) { return G.MM[k]; }) + '</p></div></li>'; }));
    document.querySelectorAll('.hqov').forEach(function (o) { o.remove(); });
    document.body.insertAdjacentHTML('beforeend', '<div class="hqov" data-act="ajudax" role="dialog" aria-modal="true"><div class="hqbox" data-stop="1"><button class="x sm" data-act="ajudax" aria-label="Fechar">✕</button><h2>' + esc(t) + '</h2><ul>' + li.join('') + '</ul></div></div>');
  }
  // v295: Medalha Lendária (moedas Mister, não Ouro): arte em medalhas/lendaria.png (a da Mítica, medalhas/mitica.png, fica para depois)
  var MEDAL_IMG = '<img class="medal-img" alt="" src="data:image/png;base64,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">';
  var MEDAL_IMG_M = '<img class="medal-img" alt="" src="data:image/png;base64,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">';
  // v296: Loja de moedas em cartões por item: imagem grande, tipo («Medalha»), o que faz (Épico → Lendário) e o preço em destaque. Novos itens = nova entrada em MEDAIS.
  function rarChip(i) { var r = G.RAR[i]; return '<b class="rch" style="--rc:' + r.c + '">' + r.n + '</b>'; }
  function medalCard(h, kind, o) {
    var n = G.mmOf(h), used = G.medalEpoca(h, kind), L = G.medalList(S().turn, kind), price = G.MM[o.mm], poor = n < price;
    var st = used ? '<span class="mc-st off">Já usada nesta época</span>' : !L.length ? '<span class="mc-st off">' + o.none + '</span>' : poor ? '<span class="mc-st warn">Faltam ' + (price - n) + ' moedas</span>' : '<span class="mc-st ok">Disponível</span>';
    return '<button class="medc ' + o.cls + (used || poor || !L.length ? ' dis' : '') + '" data-act="medalbuy" data-k="' + kind + '">' + o.img +
      '<span class="mc-b"><b class="mc-n">' + o.n + '</b><span class="mc-up">' + rarChip(o.from) + '<i>→</i>' + rarChip(o.to) + '</span><small>1 por época e por clube. Não se vende nem se troca.</small>' + st + '</span>' +
      '<span class="mc-p' + (poor ? ' poor' : '') + '"><small>Preço</small><b>' + GCOIN + price + '</b><em>moedas</em></span></button>';
  }
  var MEDAL_O = {
    L: { n: 'Medalha Lendária', cls: 'mL', mm: 'medal', from: 2, to: 3, none: 'Sem jogadores Épicos' },
    M: { n: 'Medalha Mítica', cls: 'mM', mm: 'medalm', from: 3, to: 4, none: 'Sem Lendários com qualidade máxima' }
  };
  function medalImg(kind) { return kind === 'M' ? MEDAL_IMG_M : MEDAL_IMG; }
  // v299: cartão do símbolo do clube na Loja de moedas (mostra o símbolo atual; abre o editor)
  function embCard(h) {
    var n = G.mmOf(h), price = G.MM.emb, poor = n < price, c = myClub();
    return '<button class="medc mE' + (poor ? ' dis' : '') + '" data-act="emblem"><span class="mc-ic">' + crest(c, 46) + '</span>' +
      '<span class="mc-b"><b class="mc-n">Símbolo do clube</b><small>80 escudos à escolha e 3 cores: linhas, logo e fundo. Só moedas do jogo.</small>' + (poor ? '<span class="mc-st warn">Faltam ' + (price - n) + ' moedas</span>' : '<span class="mc-st ok">Disponível</span>') + '</span>' +
      '<span class="mc-p' + (poor ? ' poor' : '') + '"><small>Preço</small><b>' + GCOIN + price + '</b><em>moedas</em></span></button>';
  }
  // v333: a Loja da Carteira em quadradinhos (como o Inventário): tocar num quadrado abre o detalhe com descrição, preço e comprar
  function shopItems(h) {
    var n = G.mmOf(h), out = [];
    ['L', 'M'].forEach(function (k) {
      var o = MEDAL_O[k], used = G.medalEpoca(h, k), L = G.medalList(S().turn, k), price = G.MM[o.mm];
      out.push({ id: 'med' + k, n: o.n, img: medalImg(k), cls: o.cls, price: price, from: o.from, to: o.to,
        d: 'Passa um jogador ' + G.RAR[o.from].n + (k === 'M' ? ' com a qualidade máxima' : '') + ' a ' + G.RAR[o.to].n + '. 1 por época e por clube. Não se vende nem se troca.',
        off: used ? 'Já usada nesta época' : !L.length ? o.none : '', act: 'medalbuy', k: k, poor: n < price, btn: 'Escolher jogador' });
    });
    var c = myClub();
    out.push({ id: 'emb', n: 'Símbolo do clube', img: '<span class="mc-ic">' + crest(c, 46) + '</span>', cls: 'mE', price: G.MM.emb,
      d: '80 escudos à escolha e 3 cores: linhas, logo e fundo. Só moedas do jogo.', off: '', act: 'emblem', poor: n < G.MM.emb, btn: 'Mudar símbolo' });
    return out;
  }
  function shopTile(it) {
    return '<button class="shop-it sqt ' + it.cls + (it.off || it.poor ? ' dis' : '') + '" data-act="walitem" data-i="' + it.id + '"><span class="sq-im">' + it.img + '</span><b class="sq-n">' + it.n + '</b><span class="sq-p' + (it.poor ? ' poor' : '') + '">' + GCOIN + it.price + '</span></button>';
  }
  function openShopItem(id) {
    var h = H(), it = shopItems(h).filter(function (x) { return x.id === id; })[0]; if (!it) return;
    var n = G.mmOf(h), st = it.off ? '<span class="mc-st off">' + it.off + '</span>' : it.poor ? '<span class="mc-st warn">Faltam ' + (it.price - n) + ' moedas</span>' : '<span class="mc-st ok">Disponível</span>';
    closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="closeov"><div class="modal shopd" data-stop="1"><button class="x sm" data-act="closeov">✕</button>' +
      '<div class="medc ' + it.cls + '">' + it.img + '<span class="mc-b"><b class="mc-n">' + it.n + '</b>' + (it.from != null ? '<span class="mc-up">' + rarChip(it.from) + '<i>→</i>' + rarChip(it.to) + '</span>' : '') + '<small>' + it.d + '</small>' + st + '</span>' +
      '<span class="mc-p' + (it.poor ? ' poor' : '') + '"><small>Preço</small><b>' + GCOIN + it.price + '</b><em>moedas</em></span></div>' +
      '<p class="dim">Tens <b>' + n + '</b> moedas Mister.</p>' +
      '<div class="row"><button data-act="wallet">‹ Loja</button><span class="grow"></span><button class="pri" data-act="' + it.act + '"' + (it.k ? ' data-k="' + it.k + '"' : '') + (it.off || it.poor ? ' disabled' : '') + '>' + it.btn + '</button></div></div></div>');
  }
  function medalBlock(h) {
    if (U.mundo || S().mundo || S().online) return '<div class="wal-shop"><p class="dim">A Loja de medalhas e símbolos só está disponível a solo e com amigos. No Modo Online não se usa.</p></div>';
    return '<div class="wal-shop"><div class="ws-h"><b>Gasta as tuas moedas</b><span class="dim">Toca num quadrado para ver o detalhe</span></div><div class="shop-items">' + shopItems(h).map(shopTile).join('') + '</div></div>';
  }
  // v333: aba «Moedas»: como ganhar, como gastar e limites, a partir da tabela única MM_USOS (os números são sempre os reais)
  function moedasTab(h) {
    var SH = { // textos curtos por uso; os números vêm sempre de G.MM (tabela MM_USOS do motor)
      start: ['Começas com estas moedas', ''], win: ['Cada vitória (campeonato ou taça)', ''], title: ['Cada título no fim da época', 'Liga, taça nacional ou provas europeias.'],
      vault: ['Prémio raro do cofre de evento', 'No máximo 1 prémio destes por mês. Os cofres são grátis.'],
      player: ['Mudar o nome de um jogador', ''], club: ['Mudar o nome do clube', 'A 1.ª vez é grátis.'], pos: ['Mudar a posição de um jogador', 'Para uma posição vizinha.'],
      medal: ['Medalha Lendária (Épico → Lendário)', '1 por época e por clube. Não se vende nem se troca.'], medalm: ['Medalha Mítica (Lendário máximo → Mítico)', '1 por época e por clube. Não se vende nem se troca.'],
      emb: ['Mudar o símbolo do clube', '80 escudos e 3 cores.'], cut: ['Baixar 10% ao salário de um jogador', '1 vez por contrato, no máximo 3 por época.']
    };
    var row = function (u) { var s = SH[u.k] || [u.t.replace(/<\/?b>/g, '').replace('{v}', G.MM[u.k]), ''], v = G.MM[u.k];
      return '<li class="mo-r"><span class="mo-b ' + u.d + '">' + (u.d === 'in' ? (u.k === 'start' ? v : '+' + v) : '−' + v) + '</span><span class="mo-t">' + s[0] + (s[1] ? '<small>' + s[1] + '</small>' : '') + '</span></li>'; };
    var rows = function (d) { return G.MM_USOS.filter(function (u) { return u.d === d; }).map(row).join(''); };
    return '<div class="wal-mo"><p class="mo-i">Ganhas moedas a jogar e gastas-as na Loja. <b>Não se compram com dinheiro.</b></p>' +
      '<div class="mo-c in"><h3>⬆️ Ganhas</h3><ul>' + rows('in') + '</ul></div>' +
      '<div class="mo-c out"><h3>⬇️ Gastas</h3><ul>' + rows('out') + '</ul></div>' +
      '<div class="mo-c lim"><h3>ℹ️ Bom saber</h3><ul class="mo-bs">' +
      (U.mundo ? '<li>No Modo Online as moedas não têm uso: mudar o nome de um jogador é grátis, e não há mudança de posição, corte de salário, medalhas nem símbolo.</li><li>Mudar o nome do clube no Modo Online custa ' + ML_NOME + ' de <b>Ouro</b> (não são moedas Mister) e só 1 vez em 7 dias.</li>' : '<li>Medalhas, símbolo, posição e corte de salário só a solo e com amigos, não no Modo Online.</li>') + '</ul>' +
      '<details class="mo-full"><summary>Ver regras completas</summary><b>Como ganhar</b><ul>' + G.mmUsosHtml('in') + '</ul><b>Como gastar</b><ul>' + G.mmUsosHtml('out') + '</ul></details></div></div>';
  }
  function medalPick(kind) {
    kind = kind || 'L'; var h = H(), O = MEDAL_O[kind], L = G.medalList(S().turn, kind), price = G.MM[O.mm];
    if (S().mundo || S().online) return toast('As medalhas não estão disponíveis no Modo Online.', true);
    if (G.medalEpoca(h, kind)) return toast('Já usaste a ' + O.n + ' nesta época.', true);
    if (G.mmOf(h) < price) return toast('Precisas de ' + price + ' moedas Mister (tens ' + G.mmOf(h) + ').', true);
    closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="closeov"><div class="modal invm" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>' + medalImg(kind) + ' ' + O.n + '</h2><p>Escolhe um jogador <b>' + G.RAR[O.from].n + '</b>' + (kind === 'M' ? ' com a qualidade máxima' : '') + ' para passar a <b>' + G.RAR[O.to].n + '</b>. Custa <b>' + price + ' moedas Mister</b> e não se desfaz.</p>' + (L.length
      ? '<div class="invb">' + L.map(function (p) { return '<button class="todo2" data-act="medalgo" data-k="' + kind + '" data-p="' + p.id + '"><span class="grow"><b>' + esc(G.pname(p)) + '</b> <span class="dim">' + G.POS_PT[p.pos] + ' · ' + p.age + ' anos · qualidade ' + Math.round(p.ca / 2) + '</span></span><span class="dim">›</span></button>'; }).join('') + '</div>'
      : '<p class="dim">' + (kind === 'M' ? 'Não tens nenhum Lendário com a qualidade máxima no plantel principal.' : 'Não tens nenhum jogador Épico no plantel principal.') + '</p>') + '<div class="row"><span class="grow"></span><button data-act="closeov">' + (L.length ? 'Agora não' : 'Fechar') + '</button></div></div></div>');
  }
  function medalGo(pid, kind) {
    kind = kind || 'L'; var hi = S().turn, c = G.medalCheck(hi, pid, kind); if (!c.ok) return toast(c.txt, true);
    var p = S().players[pid], O = MEDAL_O[kind];
    ask('Usar a ' + O.n + ' em <b>' + esc(G.fullName(p)) + '</b>? Passa a ' + G.RAR[O.to].n + ' e custa <b>' + G.MM[O.mm] + ' moedas Mister</b>. Só podes usar 1 por época.', 'Usar medalha', function () {
      var r = G.medalUse(hi, pid, kind); toast(r.txt, !r.ok);
      if (r.ok) { closeOv(); rwSave(); render(); openPlayer(pid); }
    });
  }
  // v325: sino de tarefas no topo: o mesmo conteúdo do cartão «Para fazer» do Painel; tocar numa linha vai direto ao assunto
  function bellBtn() {
    var n = 0, hot = 0; try { var T = homeTodo(); n = T.todo.length; hot = T.hot; } catch (e) { }
    return '<button class="bellb' + (n ? ' has' : '') + (hot ? ' hot' : '') + '" data-act="bell" title="Para fazer" aria-label="Para fazer"><i aria-hidden="true">🔔</i>' + (n ? '<span class="badge' + (n > 9 ? ' b2' : '') + '">' + (n > 99 ? '99+' : n) + '</span>' : '') + '</button>';
  }
  // v339: calendário de eventos 🗓️ ao lado do sino: evento ativo, faixa de recompensas (login diário que já existe; sem Ouro novo) e os 12 temas do ano
  function calBtn() {
    var n = 0; try { n = G.evInfo(H()).v.length; } catch (e) { }
    return '<button class="bellb calb' + (n ? ' has' : '') + '" data-act="calev" title="Calendário de eventos" aria-label="Calendário de eventos"><i aria-hidden="true">🎁</i>' + (n ? '<span class="badge">' + n + '</span>' : '') + '</button>';
  }
  function calFaixa() {
    if (!LOJA) return ''; // v342: sem loja o login diário não paga Ouro: a faixa não promete nada
    var r = OURO.st, seq = r && r.seq ? r.seq : 0, pos = seq > 0 ? ((seq - 1) % 7) + 1 : 0, px = r && r.proximo ? r.proximo : null, dots = '';
    for (var i = 1; i <= 7; i++) dots += '<span class="cald' + (i <= pos ? ' on' : '') + (i === 7 ? ' big' : '') + '"><b>' + (i <= pos ? '✔' : i) + '</b><small>' + (i === 7 ? '6 Ouro' : '1 Ouro') + '</small></span>';
    var t = !shopRemote() ? 'Entra com a conta Google (menu → Conta) para receberes o login diário.'
      : !r || r.estado === 'sem-a' ? 'Acaba o tutorial com a tua conta para começares a receber o login diário.'
      : '🔥 Dia <b>' + seq + '</b> de 30' + (r.hoje ? ' · o de hoje já está recebido.' : ' · o prémio de hoje espera por ti.') + (px ? ' Próximo prémio especial: dia ' + px.dia + ' (' + (px.faltam <= 1 ? 'é já a seguir' : 'faltam ' + px.faltam + ' dias') + ').' : '');
    return '<div class="calf"><div class="row"><b>🎁 Recompensas</b><span class="grow"></span><small class="dim">Login diário</small></div><div class="cald-r">' + dots + '</div><p class="dim calft">' + t + '</p></div>';
  }
  function openCal() {
    closeOv();
    var h = H(), Z = G.evInfo(h), T = Z.t, cur = new Date(T.ini).getUTCMonth(), mn = G.EV_MESES;
    var card = '<div class="calev" style="border-color:' + T.cor + '"><div class="row"><b style="color:' + T.cor + '">Evento «' + esc(T.mes) + '» · ' + esc(T.fn) + '</b><span class="grow"></span><small class="dim">termina em ' + evTimeLeft(T.fim - Date.now()) + '</small></div>' +
      '<p class="dim" style="margin:4px 0">Missão: <b>' + esc(Z.mt) + '</b>' + (Z.md ? ' ✅' : ' (' + Z.mi + '/' + Z.mm + ')') + ' · Jogos oficiais ' + Z.g + '/' + Z.gm + ' · Cofres ganhos ' + Z.n + '/' + Z.max + '</p>' +
      '<div class="row"><button class="pri sm" data-act="evshow">' + (Z.v.length ? '🔓 Abrir cofre' + (Z.v.length > 1 ? 's (' + Z.v.length + ')' : '') : '🗄 Ver prémios e probabilidades') + '</button></div></div>';
    var grid = mn.map(function (m, i) { return '<div class="calt' + (i === cur ? ' now' : i < cur ? ' past' : '') + '" style="--c:' + m.c + '"><b>' + esc(m.n) + '</b><small>' + esc(m.cos) + '</small>' + (i === cur ? '<em>ativo</em>' : '') + '</div>'; }).join('');
    document.body.insertAdjacentHTML('beforeend', '<div class="ov calov" data-act="closeov"><div class="modal calm" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>🎁 Calendário de eventos</h2><div class="calt2' + (LOJA ? '' : ' un') + '">' + calFaixa() + card + '</div>' +
      '<div class="calg-h"><b>Os 12 temas do ano</b> <small class="dim">um evento de 3 dias de cada vez</small></div><div class="calg">' + grid + '</div></div></div>');
  }
  function openBell() {
    closeOv();
    var T = homeTodo();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov bellov" data-act="closeov"><div class="modal bellm" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>🔔 Para fazer' + (T.todo.length ? ' <span class="dim">(' + T.todo.length + ')</span>' : '') + '</h2>' +
      (T.todo.length ? '<div class="nx-lis">' + T.todo.join('') + '</div>' : '<p class="dim" style="margin:8px 0">✅ Tudo em ordem. Carrega em Avançar quando estiveres pronto.</p>') + '</div></div>');
    var ov = document.querySelector('.bellov'); if (ov) ov.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.nx-li')) setTimeout(function () { var o = document.querySelector('.bellov'); if (o) o.remove(); }, 0); });
  }
  function openWallet(tab) {
    var h = H(), c = myClub(); closeOv(); if (typeof tab === 'string') U.walTab = tab; var t = U.walTab === 'moedas' ? 'moedas' : 'loja';
    document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="closeov"><div class="modal wal" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>Carteira</h2>' +
      '<div class="wal-g wal-strip"><div><i>💰</i><span>Dinheiro do clube</span><b>' + money(c.bal) + '</b></div><div class="gold">' + GCOIN + '<span>Moedas Mister</span><b>' + G.mmOf(h) + '</b></div></div>' +
      '<div class="waltabs"><button data-act="waltab" data-k="loja" class="' + (t === 'loja' ? 'on' : '') + '">🛍️ Loja</button><button data-act="waltab" data-k="moedas" class="' + (t === 'moedas' ? 'on' : '') + '">🪙 Como funcionam</button></div>' +
      (t === 'loja' ? medalBlock(h) + (U.mundo ? '' : '<button class="pri" data-act="clren">🔤 Mudar o nome do clube</button>') : moedasTab(h)) + '</div></div>');
  }
  // v299: editor do símbolo do clube (100 moedas Mister): 80 desenhos e 3 cores (linhas, logo, fundo)
  function embDefault() { var c = myClub(), k = clubColors(c), a = k[0], b = k[1]; return c.emb ? { s: c.emb.s, l: c.emb.l, g: c.emb.g, f: c.emb.f } : { s: 0, l: lumOf(a) > .6 ? '#10131a' : '#ffffff', g: b, f: a }; }
  function embPrice() { var h = H(); return '<b>' + G.MM.emb + ' moedas Mister</b> (tens ' + G.mmOf(h) + ')'; }
  function embSwatches(k) {
    var cl = clubColors(myClub()), list = [cl[0], cl[1], '#ffffff', '#111111', '#d0102a', '#1d4fa0', '#0b8a3e', '#f4c20d'], seen = {};
    return list.filter(function (x) { x = x.toLowerCase(); if (seen[x]) return 0; seen[x] = 1; return 1; }).map(function (x) { return '<button type="button" class="emb-sw" data-act="embcol" data-k="' + k + '" data-v="' + x + '" style="background:' + x + '" aria-label="Cor ' + x + '"></button>'; }).join('');
  }
  function embGrid() {
    var e = U.emd, o = '', i; for (i = 0; i < EMB.N; i++) o += '<button type="button" class="emb-i' + (i === e.s ? ' on' : '') + '" data-act="embpick" data-i="' + i + '" aria-label="Símbolo ' + (i + 1) + '">' + embMarkup({ s: i, l: e.l, g: e.g, f: e.f }, 40) + '</button>';
    return o;
  }
  function embState() { // v299: aviso se as 3 cores são iguais e botão desligado sem moedas
    var e = U.emd, h = H(), err = document.getElementById('emerr'), b = document.getElementById('emsave'); if (!b) return;
    var same = G.embSame(e), poor = G.mmOf(h) < G.MM.emb;
    b.disabled = same || poor; if (err) err.textContent = same ? 'Linhas, logo e fundo têm a mesma cor: o símbolo ficava invisível.' : poor ? 'Faltam ' + (G.MM.emb - G.mmOf(h)) + ' moedas Mister.' : '';
  }
  function embRefresh() { var e = U.emd, pv = document.getElementById('empv'), g = document.getElementById('emg'); if (!pv) return; pv.innerHTML = embMarkup(e, 84); embState(); if (U.emT) clearTimeout(U.emT); U.emT = setTimeout(function () { if (g) { var st = g.scrollTop; g.innerHTML = embGrid(); g.scrollTop = st; } }, 90); ['l', 'g', 'f'].forEach(function (k) { var i = document.getElementById('emc_' + k); if (i && i.value !== e[k]) i.value = e[k]; }); }
  function openEmblem() {
    if (U.mundo || G.embBlocked()) return toast(G.embBlocked() || 'No Modo Online o símbolo do clube não se muda.', true);
    U.emd = embDefault(); closeOv();
    var rows = [['l', 'Linhas'], ['g', 'Logo'], ['f', 'Fundo']].map(function (r) { return '<div class="emed-row"><span>' + r[1] + '</span><input type="color" class="emc" id="emc_' + r[0] + '" data-k="' + r[0] + '" value="' + U.emd[r[0]] + '" aria-label="Cor de ' + r[1].toLowerCase() + '"><span class="emed-sw">' + embSwatches(r[0]) + '</span></div>'; }).join('');
    document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="closeov"><div class="modal emed" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>Símbolo do clube</h2>' +
      '<div class="emed-l"><div class="emed-pv" id="empv">' + embMarkup(U.emd, 84) + '</div>' + rows + '<p class="dim emed-p">Custa ' + embPrice() + ', só com moedas do jogo. Não se vende nem se troca.</p><p class="pnerr" id="emerr" role="alert"></p><div class="row"><span class="grow"></span><button data-act="closeov">Cancelar</button><button class="pri" id="emsave" data-act="embsave">Aplicar (' + G.MM.emb + ')</button></div></div>' +
      '<div class="emed-g" id="emg">' + embGrid() + '</div></div></div>');
    embState();
    var on = document.querySelector('#emg .emb-i.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
  }
  document.addEventListener('input', function (e) { var t = e.target; if (t && t.classList && t.classList.contains('emc') && U.emd) { U.emd[t.dataset.k] = t.value; embRefresh(); } });
  function openClubName() {
    var h = H(), cost = G.mmClubCost(h); closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="closeov"><div class="modal wal" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>Nome do clube</h2><p class="dim">' + (cost ? 'Custa <b>' + cost + ' moedas Mister</b> (tens ' + G.mmOf(h) + ').' : 'Desta vez é <b>grátis</b>. Depois custa ' + G.MM.club + ' moedas Mister.') + '</p><input id="clnm" maxlength="28" autocomplete="off" value="' + esc(myClub().name) + '" style="width:100%"><p class="pnerr" id="clerr" role="alert"></p><div class="row"><span class="grow"></span><button data-act="closeov">Cancelar</button><button class="pri" data-act="clrensave">' + (cost ? 'Mudar (' + cost + ' moedas)' : 'Mudar de graça') + '</button></div></div></div>');
  }

  // ---------- ecrã principal ----------
  var SECS = [
    ['club', null, [['home', 'Painel'], ['coach', 'Treinador'], ['news', 'Mensagens'], ['squad', 'Plantel'], ['youth', 'Academia'], ['tactics', 'Tática, Preparação e Balneário'], ['club', 'Clube e Estádio'], ['board', 'Direção, Equipa Técnica e Finanças'], ['transfers', 'Mercado']]],
    ['comp', 'Competições', [['fixtures', 'Calendário'], ['tables', 'Competições'], ['online', 'Torneios online']]],
    ['world', 'Nações e Clubes', [['browse', 'Ver clubes']]],
    ['opts', 'Opções do Jogo', [['shop', 'Loja'], ['rewards', 'Recompensas'], ['menu', 'Opções e Ajuda']].filter(function (x) { return (FEATURES.shop || x[0] !== 'shop') && (FEATURES.ads || x[0] !== 'rewards'); })]
  ];
  // v324: Preparação e Balneário vivem dentro da Tática; Finanças (antiga «Contas») dentro da Direção. Continuam a ser ecrãs com nome próprio (links e mensagens não mudam), mas mostram a barra de abas do grupo e acendem o menu do pai
  try { G.FEAT.forEach(function (f) { if (f.k === 'acc') f.n = 'Finanças e empréstimos'; }); } catch (e) { } // nome só do ecrã; o motor do servidor não muda
  var TABPAR = { prep: 'tactics', dress: 'tactics', acc: 'board', help: 'menu', cups: 'tables', stats: 'tables' }; // v330: Taças e Estatísticas são abas de Competições
  var TABSUB = { prep: ['🎯', 'Preparação'], dress: ['🛋️', 'Balneário'], acc: ['📒', 'Finanças'], help: ['❓', 'Ajuda'] };
  function tabPar(t) { return TABPAR[t] || t; }
  function dirBar(cur) { // abas da Direção: Direção | Equipa técnica | Contratar staff | Finanças (cur = 'fin' quando o ecrã é o das Finanças)
    var c = myClub(), nvago = G.STAFF_ORDER.filter(function (r) { return !(c.staff && c.staff[r]); }).length, lf = lockedFeat('acc');
    return subBar('bsub', cur, [['dir', 'Direção', '🎩', 0], ['tec', 'Equipa técnica', '👔', nvago], ['mkt', 'Contratar staff', '🔀', 0], ['fin', 'Finanças', lf ? '🔒' : '📒', 0]]);
  }
  function grpBar() { // abas do grupo Tática (Tática | Preparação | Balneário); a Direção tem a sua barra própria (bsub)
    if (U.tab === 'acc') return dirBar('fin');
    if (tabPar(U.tab) === 'menu') return subBar('tab', U.tab, [['menu', 'Opções', '⚙️', 0], ['help', 'Ajuda', '❓', tabBadge('help') || 0]]).replace(/data-s="/g, 'data-t="'); // v326: a Ajuda é uma aba das Opções
    if (tabPar(U.tab) === 'tables') return subBar('tab', U.tab, [['tables', 'Classificações', '📊'], ['cups', 'Taças', '🏆'], ['stats', 'Estatísticas', lockedFeat('stats') ? '🔒' : '📈']].map(function (x) { return [x[0], x[1], x[2], 0]; })).replace('nx-tabs sb', 'nx-tabs sb comp').replace(/data-s="/g, 'data-t="'); // v330: Competições = Classificações | Taças | Estatísticas
    if (U.tor || tabPar(U.tab) !== 'tactics') return '';
    var L = [['tactics', 'Tática', '📋'], ['prep', 'Preparação', '🎯'], ['dress', 'Balneário', '🛋️']].map(function (x) { var lf = lockedFeat(x[0]), bn = lf ? 0 : tabBadge(x[0]); return [x[0], x[1], lf ? '🔒' : x[2], bn || 0]; });
    return subBar('tab', U.tab, L).replace(/data-s="/g, 'data-t="');
  }
  function secOf(tab) { tab = tabPar(tab); for (var i = 0; i < SECS.length; i++) for (var j = 0; j < SECS[i][2].length; j++) if (SECS[i][2][j][0] === tab) return SECS[i]; return SECS[0]; }
  function tabLabel(tab) { tab = tabPar(tab); var sc = secOf(tab); for (var j = 0; j < sc[2].length; j++) if (sc[2][j][0] === tab) return sc[2][j][1]; return ''; }
  function gotoTab(t) { if (t === 'trophies') { t = 'club'; U.clSub = 'tro'; } if ((t === 'shop' && !FEATURES.shop) || (t === 'rewards' && !FEATURES.ads)) return; var lf = lockedFeat(t); if (lf) { U.more = false; MD.telLk(lf.k); return showTz(tzOfFeat(lf.k), 'locked', t); } U.more = false; if (t === 'home' && U.tab !== 'home') U.hmSub = 'hj'; U.tab = t; if (t === 'news') U.msgSel = null; render(); }
  var NAV = [
    ['Clube', [['home', '🏠', 'Painel'], ['coach', '👔', 'Treinador'], ['news', '✉️', 'Mensagens'], ['squad', '👥', 'Plantel'], ['tactics', '📋', 'Tática'], ['youth', '🎓', 'Academia'], ['transfers', '🔀', 'Mercado'], ['club', '🏟️', 'Clube'], ['board', '🏛️', 'Direção']]],
    ['Liga', [['fixtures', '📅', 'Calendário'], ['tables', '🏆', 'Competições'], ['online', '📡', 'Torneios online']]],
    ['Mundo', [['browse', '🛡️', 'Clubes'], ['shop', '🪙', 'Loja'], ['rewards', '🎁', 'Recompensas'], ['menu', '⚙️', 'Opções']].filter(function (x) { return (FEATURES.shop || x[0] !== 'shop') && (FEATURES.ads || x[0] !== 'rewards'); })]
  ];
  var BNAV = ['home', 'news', 'squad', 'tactics', 'transfers'];
  function navBtn(t, cls) {
    var lf = lockedFeat(t[0]), bn = lf ? 0 : tabBadge(t[0]) + (t[0] === 'tactics' && !lockedFeat('dress') ? tabBadge('dress') : 0);
    return '<button class="' + cls + (tabPar(U.tab) === t[0] ? ' on' : '') + (lf ? ' locked' : '') + '" data-act="tab" data-t="' + t[0] + '" title="' + t[2] + (lf ? ' · abre no nível ' + lf.lv : '') + '"><span class="ni">' + (lf ? '🔒' : t[1]) + '</span><span class="nl">' + t[2] + '</span>' + (bn ? '<span class="badge">' + bn + '</span>' : '') + '</button>';
  }
  function vm(h) { var s = S(), k = s.season * 100 + s.week, d = U.day || 0; return G.msgSort((h.msgs || []).filter(function (m) { return !(m.k === k && m.d > d && s.humans.length === 1); })); }
  var DAYN = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'], MATCHDAY = 5;
  function dayLabel() { var s = S(); return DAYN[U.day] + ' ' + G.dayDate(s.season, s.week, U.day); }
  function blockers() {
    var h = H(), s = S(), out = [];
    var rq = (h.reqs || []).filter(function (r) { return r.st === 'open'; });
    if (rq.length) out.push({ ic: '📨', t: '<b>' + rq.length + '</b> pedido' + (rq.length === 1 ? '' : 's') + ' de jogadores à espera de resposta', tab: 'dress' });
    var ao = G.ageOuts(h.club); if (ao.length) out.push({ ic: '🎓', t: '<b>' + ao.length + '</b> júnior' + (ao.length === 1 ? '' : 'es') + ' com 19 anos: subir à equipa principal ou dispensar', tab: 'youth' });
    var tr = G.squad(h.club).filter(function (p) { return p.trial && p.trial.c === h.club && p.trial.end <= G.nowT(); });
    tr.forEach(function (p) { out.push({ ic: '🧪', t: 'Experiência de <b>' + esc(G.fullName(p)) + '</b> terminou: decide', tab: 'squad' }); });
    return out;
  }
  // v228: botão «Continuar» no Mundo Livre (ideia 1 da Inês/Bruno): leva de decisão em decisão, sem andar pelo calendário. Só UI, com dados que já existem; não muda o servidor.
  // v229: «Projetos em curso» (ideia 3, só ecrã): obras e olheiros lado a lado, com a hora a que cada um acaba (jornadas às 09:00 e 20:00, 1 jornada = 1 semana de jogo). Não cria prazos novos nem toca no servidor.
  function projTickTxt(k) { // k = nº de jornadas a contar a partir de já (1 = a próxima)
    var n = MD.proxima(), t = Date.now() + n.mins * 60000, i = MD.JORN.indexOf(n.h), x;
    for (x = 1; x < k; x++) { var nx = MD.JORN[(i + 1) % 2]; t += (((nx - MD.JORN[i]) + 24) % 24) * 3600000; i = (i + 1) % 2; }
    var dk = function (d) { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(d); } catch (e) { return ''; } }, d0 = dk(new Date()), d1 = dk(new Date(t)), d2 = dk(new Date(Date.now() + 86400000));
    var when = d1 === d0 ? 'hoje' : d1 === d2 ? 'amanhã' : (function () { try { return new Date(t).toLocaleDateString('pt-PT', { timeZone: 'Europe/Lisbon', weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return d1; } })();
    return when + ' às ' + MD.hh(MD.JORN[i]);
  }
  function projCard(h, c, d) {
    var rows = [], pj = (c.proj || []);
    pj.forEach(function (p) { var X = G.projInfo(c, p), k = Math.max(1, Math.ceil((p.wl || 1) - 1e-6)); rows.push(nxLi('🏗️', '<b>' + esc(X.n) + '</b><small>Acaba ' + projTickTxt(k) + ' (' + k + (k === 1 ? ' jornada' : ' jornadas') + ')</small>', { act: ' data-act="tab" data-t="club"', r: Math.round(X.pct * 100) + '%' })); });
    var sl = G.scoutSlots(c), sc = (h.scouts || []).slice(0, sl).filter(Boolean).length, rest = G.scoutRest();
    if (G.featOpen(h, 'youth')) rows.push(nxLi('🔭', '<b>Olheiros: ' + sc + ' de ' + sl + ' ocupados</b><small>' + (sc ? 'Lista nova ' + projTickTxt(rest) : 'Envia um olheiro para ter uma lista nova a cada ciclo.') + '</small>', { act: ' data-act="tab" data-t="youth"' }));
    if (S().ritmo2) { var bk = h.bk || 0; rows.push(nxLi('⏩', '<b>Dias bancados: ' + bk + ' de ' + G.BANCO.max + '</b><small>' + (pj.length ? (bk ? 'Gasta 1 para adiantar uma obra.' : 'Ganhas 1 a cada jornada.') : 'Ganhas 1 a cada jornada; servem para adiantar obras.') + '</small>', { act: ' data-act="bkopen"', r: bk ? 'Usar' : null })); } // v230
    if (S().ritmo2) { var fx = h.fx || []; fx.forEach(function (x, i) { var F = G.FX[x.k]; if (F) rows.push(nxLi(F.ic, '<b>' + esc(F.n) + '</b><small>Acaba ' + projTickTxt(Math.max(1, Math.ceil(x.wl - 1e-6))) + '</small>', { act: ' data-act="fxopen"', r: 'Faixa' })); }); if (fx.length < G.FX_SLOTS) rows.push(nxLi('➕', '<b>Faixa livre (' + fx.length + ' de ' + G.FX_SLOTS + ')</b><small>Põe uma tarefa curta a correr: treino, balneário ou olheiros.</small>', { act: ' data-act="fxopen"' })); } // v231
    if (!pj.length && !sc && !(S().ritmo2 && (h.fx || []).length)) rows.unshift(nxLi('💤', '<b>Nada em curso</b><small>Começa uma obra em Clube ou manda um olheiro à Academia: correm os dois ao mesmo tempo.</small>', { act: ' data-act="tab" data-t="club"' }));
    return nxCard('<div class="nx-lis">' + rows.join('') + '</div>', { t: 'Projetos em curso', ic: '⏱️', n: pj.length + sc + (S().ritmo2 ? (h.fx || []).length : 0), d: d, cls: 'h-proj' });
  }
  function contSteps() {
    var h = H(), s = S(), c = myClub(), L = [], strip = function (t) { return String(t).replace(/<[^>]+>/g, ''); };
    if (!h || !s || !c || !U.mundo || U.mundo.replay) return L;
    blockers().forEach(function (b, i) { L.push({ k: 'b' + i + strip(b.t).slice(0, 30), tab: b.tab, t: strip(b.t) }); });
    var offs = tabBadge('transfers'); if (offs) L.push({ k: 'off', tab: 'transfers', t: offs + (offs === 1 ? ' negociação ou proposta à espera' : ' negociações ou propostas à espera') });
    var sq = G.squad(c.id).filter(function (p) { return !p.yth; }), exp = sq.filter(function (p) { return p.cy === s.season; });
    if (exp.length) L.push({ k: 'exp', tab: 'squad', t: exp.length + (exp.length === 1 ? ' contrato acaba' : ' contratos acabam') + ' em Junho' });
    var um = vm(h).filter(function (x) { return !x.read; });
    if (um.some(function (x) { return /Obras conclu/i.test(x.t || ''); })) L.push({ k: 'obra', tab: 'club', t: 'Obra concluída: começa outra' });
    if (um.some(function (x) { return /Lista (mensal|trimestral) dos olheiros/i.test(x.t || ''); })) L.push({ k: 'olh', tab: 'youth', t: 'Lista nova dos olheiros' });
    if (um.length) L.push({ k: 'msg', tab: 'news', t: um.length + (um.length === 1 ? ' mensagem por ler' : ' mensagens por ler') });
    var hurt = sq.filter(function (p) { return p.inj > 0; }).length, sus = sq.filter(function (p) { return p.sus > 0; }).length;
    if (hurt || sus) L.push({ k: 'inj', tab: 'tactics', t: 'Rever o onze (' + hurt + ' lesionado' + (hurt === 1 ? '' : 's') + ', ' + sus + ' castigado' + (sus === 1 ? '' : 's') + ')' });
    if (MD.jogosJornada().length) L.push({ k: 'tac', tab: 'tactics', t: 'Confirmar a tática da jornada' });
    return L;
  }
  function contPend() { var m = U.mundo, d = (m && m.cont && m.cont.tick === m.tick) ? m.cont.d : {}; return contSteps().filter(function (x) { return !d[x.k]; }); }
  function contBtn() { if (!U.mundo || U.mundo.replay) return ''; var n = contPend().length; return n ? '<button class="pri go2" data-act="mdcont" title="Leva-te à próxima decisão por tomar">▶ Continuar<span class="gx"> (' + n + ')</span></button>' : '<button class="go2" data-act="mdcont" title="Já fizeste tudo o que havia por decidir">✅ Tudo feito</button>'; }
  function contGo() {
    var m = U.mundo, L = contPend(); if (!m || m.replay) return;
    if (!L.length) { toast('✅ Tudo feito. Próxima jornada ' + MD.nextTxt() + '.'); return; }
    if (!m.cont || m.cont.tick !== m.tick) m.cont = { tick: m.tick, d: {} };
    var x = L[0], tot = L.length; m.cont.d[x.k] = 1; gotoTab(x.tab); toast('▶ ' + x.t + (tot > 1 ? ' · faltam ' + (tot - 1) : ' · é a última'));
  }
  function needsAction() {
    var h = H(), s = S(), why = null, rx = /Proposta|Pedido|Quer jogar|experiência|Contrato|contrato|lesion|Convocad|Negócio|Foste|Último aviso|[Dd]ireção|Oferta|oferta|renov|Agente|agente|Transfer|Empréstimo|Torneio/;
    U.naGo = null;
    vm(h).some(function (m) { if (!m.read && rx.test(m.t)) { why = 'Mensagem por ler: ' + m.t; U.naGo = { act: 'naopen', id: String(m.id) }; return true; } });
    if (!why) { var bl = blockers(); if (bl.length) { why = bl[0].t.replace(/<[^>]+>/g, ''); U.naGo = { act: 'naopen', t: bl[0].tab }; } }
    return why;
  }
  // v60: o aviso de 'Avançar dias' parado traz um botão Abrir (mensagem por ler ou separador a resolver)
  function naBtn() { var g = U.naGo; if (!g) return null; var b = { t: 'Abrir', act: g.act }; if (g.id) b.id = g.id; if (g.t) b.t2 = g.t; return b; }
  function autoUI() {
    if (S().humans.length === 1) G.setDay(U.day || 0);
    var ch = $('#daychip'), b = $('#autobtn');
    if (ch) ch.innerHTML = '<i>🕘</i><b>Sem ' + S().week + '</b><span class="dl"> ' + dayLabel() + '</span>';
    if (b) { var hm = G.humanFixtures().length > 0; b.innerHTML = U.autoOn ? '⏸ Parar' : (U.day >= MATCHDAY && hm ? 'Dia do jogo' : '▶ Avançar<span class="gx"> dias</span>'); b.disabled = !U.autoOn && U.day >= MATCHDAY && hm; }
  }
  function autoTick() {
    U.dt = null;
    if (!U.autoOn || U.screen !== 'game' || S().humans.length > 1) return;
    var why = needsAction();
    if (why) { U.autoOn = false; autoUI(); toast('⏸ ' + why, false, naBtn()); return; }
    var hm = G.humanFixtures().length > 0;
    if (U.day >= MATCHDAY) { if (hm) { U.autoOn = false; autoUI(); toast('Dia do jogo! Carrega em Jogar jornada.'); } else endTurn(); return; }
    var nb = vm(H()).length; U.day++; autoUI();
    if (vm(H()).length > nb) {
      softRender(); toast('📩 Nova mensagem');
      // v145: a mensagem que acabou de chegar é avaliada já, antes de o dia seguinte (ou o fim da semana) avançar
      var w2 = needsAction(); if (w2) { U.autoOn = false; autoUI(); toast('⏸ ' + w2, false, naBtn()); return; }
    }
    if (U.day >= MATCHDAY && hm) { U.autoOn = false; softRender(); toast('Dia do jogo! Carrega em Jogar jornada.'); return; }
    U.dt = setTimeout(autoTick, 1100);
  }
  // v145: redesenha sem repetir as animações de entrada (antes o ecrã inteiro piscava a cada mensagem nova)
  // v284: causa do «pisco»: ao tirar a classe noanim as animações de entrada (nxup/hmup) começavam do zero e o ecrã inteiro voltava a aparecer.
  // Agora o redesenho suave deixa a classe softin (só anula as animações de entrada) até ao próximo redesenho normal (mudar de ecrã/menu)
  var SOFT = false;
  function softRender() {
    var b = document.body; b.classList.add('noanim', 'softin'); SOFT = true;
    try { render(); } finally { SOFT = false; }
    requestAnimationFrame(function () { requestAnimationFrame(function () { b.classList.remove('noanim'); }); });
  }
  function autoStart() { if (U.dt) clearTimeout(U.dt); if (U.autoOn && S().humans.length === 1 && U.screen === 'game') U.dt = setTimeout(autoTick, 700); }
  function gameScreen(app) {
    var h = H(), c = myClub(), s = S();
    var snap = U.lastTab === U.tab ? scrollSnap() : null; U.lastTab = U.tab; // v72: no mesmo menu o ecrã não volta ao topo
    var dk = s.season * 100 + s.week; if (U.dayKey !== dk) { U.dayKey = dk; U.day = 0; }
    if (s.humans.length === 1) G.setDay(U.day || 0);
    if (U.tab === 'news' && vm(h).length) { var sel = U.msgSel == null ? vm(h)[0] : vm(h).filter(function (x) { return x.id === U.msgSel; })[0]; if (sel) { if (!sel.read && U.mundo) MD.uiSoon(); sel.read = true; } }
    var last = s.turn === s.humans.length - 1, hasMatch = G.humanFixtures().length > 0;
    var btn = s.pass != null ? 'Passar a vez a ' + ((s.humans[s.pass] || {}).name || '') : last ? (hasMatch ? 'Jogar jornada' : 'Avançar semana') : 'Concluir a minha vez';
    if (!U.nav) { U.nav = []; U.ni = -1; }
    if (U.nav[U.ni] !== U.tab) { U.nav = U.nav.slice(0, U.ni + 1); U.nav.push(U.tab); if (U.nav.length > 60) U.nav.shift(); U.ni = U.nav.length - 1; }
    if (U.tab === 'awards') U.tab = 'stats'; else if (U.tab === 'history') U.tab = 'trophies'; // v320: menus antigos
    if (U.tab === 'trophies') { U.tab = 'club'; U.clSub = 'tro'; } // v330: a Sala de troféus é a aba «Troféus» do Clube (saves, atalhos e histórico antigos)
    if (U.tab === 'family') U.tab = 'browse'; // v327: o ecrã «Treinadores» foi eliminado (saves e atalhos antigos vão para os Clubes)
    if (lockedFeat(U.tab)) U.tab = 'home';
    if (U.mundo) { MD.visit(U.tab); if (!U.mundo.replay && MD.uiGet().tab !== U.tab) MD.uiPut(function (v) { v.tab = U.tab; }); }
    var all = []; NAV.forEach(function (g) { g[1].forEach(function (t) { all.push(t); }); });
    var curNav = all.filter(function (t) { return t[0] === tabPar(U.tab); })[0] || all[0], cur = TABSUB[U.tab] ? [U.tab, TABSUB[U.tab][0], TABSUB[U.tab][1]] : curNav;
    var cc = clubColors(c), pos = posIn(c.id), win = G.WINDOW(s.week), calOn = U.tab === 'fixtures';
    var top = '<header class="top2"><div class="t-id">' + crest(c, 26) + '<div><b class="t-club">' + esc(c.name) + '</b><div class="t-sub">' + esc(s.leagues[c.lg].name) + ' · ' + pos + 'º<span class="tsw"> · Sem ' + s.week + '</span><span class="lvsep"> · </span><a class="lvlink" data-act="lvinfo" title="Nível de treinador">⭐ Nv ' + G.coachLv(h) + '</a>' + (s.humans.length > 1 ? ' · <span style="color:' + COLORS[h.color % 8] + '">' + esc(h.name) + '</span>' : '') + '</div></div></div>' +
      bellBtn() + calBtn() + '<div class="t-chips"><span class="chip3 tapc walchip" data-act="wallet" role="button" tabindex="0" title="Carteira: dinheiro e moedas Mister"><i>💰</i><b class="' + (c.bal < 0 ? 'loss' : '') + '">' + money(c.bal) + '</b>' + GCOIN + '<b class="mmn">' + G.mmOf(h) + '</b></span>' +
      '<span class="chip3 tapc' + (calOn ? ' on' : '') + '" id="daychip" data-act="caltog" role="button" tabindex="0" aria-pressed="' + calOn + '" title="' + (calOn ? 'Fechar o calendário' : 'Abrir o calendário') + '"><i>🕘</i><b>Sem ' + s.week + '</b><span class="dl"> ' + dayLabel() + '</span></span>' +
      '<span class="chip3" id="cldchip"></span><span class="chip3 tapc ' + (win ? 'ok' : '') + '" data-act="caltog" role="button" tabindex="0" aria-pressed="' + calOn + '" title="' + (calOn ? 'Fechar o calendário' : 'Ver as datas do mercado no calendário') + '">' + (win ? '🔓 Mercado aberto' : '🔒 Mercado fechado') + '</span></div>' +
      '<div class="t-act">' + hqBtn('') + shopBtn() + (U.mundo ? '' : '<button class="ib" data-act="navback" title="Ecrã anterior"' + (U.ni > 0 ? '' : ' disabled') + '>◀</button><button class="ib" data-act="navfwd" title="Ecrã seguinte"' + (U.ni < U.nav.length - 1 ? '' : ' disabled') + '>▶</button>') + (s.humans.length === 1 ? '<button class="sm" id="autobtn" data-act="autoday"></button>' : '') + '' + (U.mundo ? contBtn() + '<button class="go2 wchip" data-act="mdinfo" title="As jornadas do mundo são às 09:00 e às 20:00">⏳ Jornada às ' + MD.hh(MD.proxima().h) + '</button>' : ((s.humans.length > 1 || U.day >= MATCHDAY) ? '<button class="pri go2" data-act="endturn">' + btn + ' ▶</button>' : '')) + (U.wmode ? '<button class="go2 wchip" data-act="wback" title="Voltar ao ecrã de espera">⏳ Vez de ' + esc((s.humans[U.wReal] || {}).name || '') + '<span class="gx"> · em espera</span></button>' : '') + '</div></header>';
    var rail = '<nav class="rail2">' + NAV.map(function (g) { return '<div class="rgp"><span class="rcap">' + g[0] + '</span>' + g[1].map(function (t) { return navBtn(t, 'rb'); }).join('') + '</div>'; }).join('') + '<div class="ver">Mister 1.3</div></nav>';
    var more = all.filter(function (t) { return BNAV.indexOf(t[0]) < 0; }), moreOn = more.some(function (t) { return t[0] === tabPar(U.tab); });
    var bnav = '<nav class="bnav">' + BNAV.map(function (k) { return navBtn(all.filter(function (t) { return t[0] === k; })[0], 'bb'); }).join('') + '<button class="bb' + (moreOn || U.more ? ' on' : '') + '" data-act="more"><span class="ni">☰</span><span class="nl">' + (moreOn ? curNav[2] : 'Mais') + '</span>' + (!lockedFeat('online') && tabBadge('online') ? '<span class="badge">' + tabBadge('online') + '</span>' : '') + '</button></nav>';
    if (G.featOpen(h, 'online')) onlWatch();
    var sheet = U.more ? '<div class="sheet2" data-act="more"><div class="sheet-in" data-stop="1">' + more.map(function (t) { return navBtn(t, 'sb2'); }).join('') + '</div></div>' : '';
    app.innerHTML = '<div class="shell2" style="--c1:' + cc[0] + ';--c2:' + cc[1] + '">' + top + rail + '<main class="page2" id="page"><div class="pgh"><a class="lvlink pglv" data-act="lvinfo">⭐ Nível ' + G.coachLv(h) + '</a><b>' + curNav[1] + ' ' + tabLabel(U.tab) + '</b></div><div id="main"></div></main>' + bnav + sheet + '</div>';
    if (U.tor && U.tab !== 'tactics') torEnd();
    var m = $('#main'); U.lateBar = '';
    ({ home: tabHome, news: tabNews, squad: tabSquad, tactics: tabTactics, fixtures: tabFixtures, tables: tabTables, cups: tabCups, online: tabOnline, transfers: tabTransfers, club: tabClub, stats: tabStats, menu: tabMenu, browse: tabBrowse, youth: tabYouth, board: tabBoard, dress: tabDress, prep: tabPrep, acc: tabAcc, help: tabHelp, coach: tabCoach, shop: tabShop, rewards: tabRewards }[U.tab] || tabHome)(m);
    nxWrap(m, U.tab, cur);
    var gb = grpBar(), hd = !gb && U.lateBar && m.querySelector('.nx-head'); if (hd) hd.insertAdjacentHTML('afterend', U.lateBar); else if (gb || U.lateBar) m.insertAdjacentHTML('afterbegin', gb || U.lateBar); // Torneios online: a faixa grande do título fica antes das abas
    try { var ron = document.querySelector('.rail2 .rb.on'), rl = ron && ron.parentNode.parentNode; if (rl && rl.scrollHeight > rl.clientHeight) { var rr = ron.getBoundingClientRect(), lr = rl.getBoundingClientRect(); if (rr.bottom > lr.bottom) rl.scrollTop += rr.bottom - lr.bottom + 6; else if (rr.top < lr.top) rl.scrollTop -= lr.top - rr.top + 6; } } catch (e) { } // v280: o separador ativo fica sempre à vista no menu lateral
    fitInbox(); requestAnimationFrame(fitInbox);
    thRestore(m); uiSave(); mmFx(h);
    if (U.keepScroll != null) { $('#page').scrollTop = U.keepScroll; U.keepScroll = null; }
    else if (snap) scrollBack(snap);
  }
  // v252: moeda Mister ganha = saltam tantas moedas verdes (M dourado, brilho, faíscas, confetis) quantas as ganhas (máx. MMCAP no ecrã) e voam uma a uma para a carteira. Só visual (transform/opacity); com reduzir movimento só pisca a carteira
  var MMCAP = 30;
  // v269: moedas Mister gastas: saem da carteira em arco para cima, esbatem-se e aparece «−N». Só visual; com reduzir movimento só pisca a carteira
  function mmSpendFx(n) {
    try {
      var chip = document.querySelector('.walchip .gcoin'), box = chip && chip.closest('.walchip'), calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!chip || !chip.getBoundingClientRect().width || !document.body.animate) return;
      if (calm) { if (box && box.animate) box.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(.6)' }, { filter: 'brightness(1)' }], { duration: 400 }); return; }
      var r = chip.getBoundingClientRect(), m = Math.min(n, 12), sz = Math.max(24, Math.min(40, innerHeight * 0.09)), half = sz / 2, ox = r.left + r.width / 2 - half, oy = r.top + r.height / 2 - half, rnd = Math.random;
      var el = document.createElement('div'); el.className = 'mmfx mmspend'; el.setAttribute('aria-hidden', 'true'); el.style.fontSize = sz + 'px';
      var h2 = ''; for (var i = 0; i < m; i++) h2 += '<span class="mmc"><b class="mmci">M</b></span>';
      el.innerHTML = h2 + '<span class="mmplus mmminus">−' + n + '</span>'; document.body.appendChild(el);
      [].forEach.call(el.querySelectorAll('.mmc'), function (c, j) {
        var dx = (rnd() * 2 - 1) * 110, dy = sz * (1.6 + rnd() * 2.2) + innerHeight * 0.08;
        c.animate([{ transform: 'translate(' + ox + 'px,' + oy + 'px) scale(1)', opacity: 1, offset: 0 }, { transform: 'translate(' + (ox + dx * .6) + 'px,' + (oy + dy * .55) + 'px) scale(1.05)', opacity: 1, offset: .35, easing: 'ease-out' }, { transform: 'translate(' + (ox + dx) + 'px,' + (oy + dy) + 'px) scale(.7)', opacity: 0, offset: 1 }], { duration: 1100, delay: j * 45, fill: 'both', easing: 'ease-in' });
      });
      var pl = el.querySelector('.mmplus'); pl.style.left = (r.left + r.width / 2) + 'px'; pl.style.top = (r.bottom + 6) + 'px';
      pl.animate([{ transform: 'translate(-50%,-6px) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,0) scale(1.15)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,6px) scale(1)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,14px) scale(1)', opacity: 0 }], { duration: 1500, fill: 'both' });
      if (box && box.animate) box.animate([{ transform: 'scale(1)' }, { transform: 'scale(.92)', filter: 'brightness(.7)' }, { transform: 'scale(1)' }], { duration: 320 });
      setTimeout(function () { if (el.parentNode) el.remove(); }, 1500 + m * 45 + 400);
    } catch (e) {}
  }
  function mmFx(h) {
    try {
      var n = G.mmOf(h), k = S().humans.indexOf(h) + ':' + h.club, P = U.mmP;
      if (!P || P.k !== k || P.s !== S()) { U.mmP = { k: k, s: S(), n: n }; return; }
      if (n <= P.n) { P.n = n; return; }
      var chip = document.querySelector('.walchip .gcoin');
      // só dispara com o Painel à vista e sem janelas por cima (fim do jogo, contas...); fica pendente e repete até poder
      if (U.tab !== 'home' || !chip || !chip.getBoundingClientRect().width || document.querySelector('.ov, .modal, .hqov, .entov, .tzov')) {
        if (!P.t && (P.r = (P.r || 0) + 1) < 60) P.t = setTimeout(function () { P.t = null; if (U.mmP === P && S() === P.s) mmFx(H()); }, 700);
        return;
      }
      P.r = 0; var d = n - P.n; P.n = n;
      var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, box = chip.closest('.walchip');
      var pulse = function (big) { if (box && box.animate && !calm) box.animate([{ transform: 'scale(1)' }, { transform: 'scale(' + (big ? 1.22 : 1.1) + ')', filter: 'brightness(1.5)' }, { transform: 'scale(1)' }], { duration: big ? 460 : 240, easing: 'ease-out' }); else if (box) { box.classList.add('mmhit'); setTimeout(function () { box.classList.remove('mmhit'); }, 900); } };
      if (calm || !document.body.animate) { pulse(true); return; }
      var r = chip.getBoundingClientRect(), W = innerWidth, Hh = innerHeight, m = Math.min(d, MMCAP);
      var sz = Math.round(Math.max(30, Math.min(84, Hh * (m <= 3 ? 0.2 : m <= 8 ? 0.15 : m <= 16 ? 0.115 : 0.09))));
      var ox = W / 2, oy = Hh * 0.62, spread = Math.min(W * 0.34, 340), stag = Math.min(70, 800 / m), ms = 2100, rnd = Math.random, half = sz / 2;
      var tx = r.left + r.width / 2 - half, ty = r.top + r.height / 2 - half, sc = Math.max(.2, (r.width || 18) / sz);
      var el = document.createElement('div'); el.className = 'mmfx'; el.setAttribute('aria-hidden', 'true'); el.style.fontSize = sz + 'px';
      var h2 = '<span class="mmglow"></span>';
      for (var i = 0; i < m; i++) h2 += '<span class="mmc"><b class="mmci">M</b></span>';
      for (i = 0; i < 12; i++) h2 += '<i class="mmsp"></i>';
      for (i = 0; i < 12; i++) h2 += '<i class="mmcf"></i>';
      el.innerHTML = h2 + '<span class="mmplus">+' + d + '</span>';
      document.body.appendChild(el);
      var done = function () { if (el.parentNode) el.remove(); };
      // clarão de saída
      var gl = el.querySelector('.mmglow'); gl.style.left = (ox - sz * 1.2) + 'px'; gl.style.top = (oy - sz * 1.2) + 'px'; gl.style.width = gl.style.height = (sz * 2.4) + 'px';
      gl.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.1)', opacity: .95, offset: .18 }, { transform: 'scale(1.8)', opacity: 0 }], { duration: 900, fill: 'forwards', easing: 'ease-out' });
      // faíscas e confetis a rodar à volta da saída
      [].forEach.call(el.querySelectorAll('.mmsp, .mmcf'), function (sp, j) {
        var cf = sp.className === 'mmcf', ang = rnd() * Math.PI * 2, dist = sz * (1.2 + rnd() * 2.6) * (cf ? 1.3 : 1), dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist * .8 - (cf ? sz * .8 : 0), rot = (rnd() - .5) * 900;
        sp.style.left = ox + 'px'; sp.style.top = oy + 'px';
        sp.animate([{ transform: 'translate(0,0) scale(.2) rotate(0)', opacity: 0, offset: 0 }, { transform: 'translate(' + dx * .55 + 'px,' + dy * .55 + 'px) scale(1.2) rotate(' + rot * .5 + 'deg)', opacity: 1, offset: .3, easing: 'ease-out' }, { transform: 'translate(' + dx + 'px,' + (dy + (cf ? sz * 1.8 : 0)) + 'px) scale(.3) rotate(' + rot + 'deg)', opacity: 0 }], { duration: 1000 + rnd() * 700, delay: rnd() * 300, fill: 'both', easing: 'ease-in' });
      });
      // as moedas: sobem em arco, giram, caem, ressaltam e voam para a carteira
      var hits = 0, cs = el.querySelectorAll('.mmc'), last = m - 1;
      [].forEach.call(cs, function (c, j) {
        var dx = (rnd() * 2 - 1) * spread, ax = ox - half + dx, ay = oy - sz * (1.4 + rnd() * 2.4) - Hh * .06, gy = oy - half + sz * (.2 + rnd() * .9), gx = ax + dx * .25 + (rnd() * 2 - 1) * 20, delay = j * stag, tilt = (rnd() * 2 - 1) * 28;
        var a = c.animate([
          { transform: 'translate(' + (ox - half) + 'px,' + (oy - half) + 'px) scale(.2)', opacity: 0, offset: 0 },
          { transform: 'translate(' + (ox - half + dx * .5) + 'px,' + (ay + sz * .4) + 'px) scale(1.15)', opacity: 1, offset: .1, easing: 'ease-out' },
          { transform: 'translate(' + ax + 'px,' + ay + 'px) scale(1.1)', opacity: 1, offset: .26, easing: 'ease-in' },
          { transform: 'translate(' + gx + 'px,' + gy + 'px) scale(1)', opacity: 1, offset: .48, easing: 'ease-out' },
          { transform: 'translate(' + (gx + dx * .08) + 'px,' + (gy - sz * .45) + 'px) scale(1)', opacity: 1, offset: .56, easing: 'ease-in' },
          { transform: 'translate(' + (gx + dx * .12) + 'px,' + gy + 'px) scale(1)', opacity: 1, offset: .64 },
          { transform: 'translate(' + (gx + dx * .12) + 'px,' + gy + 'px) scale(1)', opacity: 1, offset: .72, easing: 'cubic-bezier(.5,0,.9,.6)' },
          { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + sc + ')', opacity: 1, offset: .98 },
          { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + sc + ')', opacity: 0, offset: 1 }
        ], { duration: ms, delay: delay, fill: 'both' });
        var ci = c.firstChild, w = 2 + Math.floor(rnd() * 3);
        var fr = [], q, cs2;
        for (q = 0; q <= 4 * w; q++) { cs2 = Math.cos(q / (4 * w) * Math.PI * 2 * w); fr.push({ transform: 'rotate(' + tilt + 'deg) scaleX(' + (Math.abs(cs2) < .1 ? .1 * (cs2 < 0 ? -1 : 1) : cs2).toFixed(2) + ')', offset: q / (4 * w) }); }
        ci.animate(fr, { duration: ms * .6, delay: delay, fill: 'both', easing: 'ease-out' });
        a.onfinish = function () { hits++; pulse(j === last); if (j === last) setTimeout(function () { plusEl(); }, 0); if (hits >= m) setTimeout(done, 1400); };
      });
      function plusEl() {
        var pl = el.querySelector('.mmplus'); pl.style.left = (r.left + r.width / 2) + 'px'; pl.style.top = (r.bottom + 6) + 'px';
        pl.animate([{ transform: 'translate(-50%,-6px) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,0) scale(1.15)', opacity: 1, offset: .25, easing: 'ease-out' }, { transform: 'translate(-50%,0) scale(1)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,8px) scale(.9)', opacity: 0 }], { duration: 1300, fill: 'both' });
      }
      setTimeout(function () { if (el.parentNode) done(); }, ms + m * stag + 2600);
    } catch (e) {}
  }
  // v173: simular rápido (ideia 1 do Bruno). Encadeia o fim de vez + jogar jornada sem jogo ao vivo; não mexe no motor nem nos saves
  function fastOk() { var s = S(); return !!s && !U.mundo && !ON.code && !U.wmode && s.humans.length === 1 && s.pass == null && !s.mday; }
  // na época inteira só param o despedimento, o último aviso da direção e pedidos ou experiências por decidir; propostas, lesões e restantes mensagens da direção passam (ficam nas Mensagens)
  function fastNeeds(mode) {
    if (mode !== 'season') return needsAction();
    var why = null; vm(H()).some(function (m) { if (!m.read && /^(Foste despedido|Último aviso da direção)/.test(m.t)) { why = 'Mensagem por ler: ' + m.t; U.naGo = { act: 'naopen', id: String(m.id) }; return true; } });
    if (!why) { var bl = blockers(); if (bl.length) { why = bl[0].t.replace(/<[^>]+>/g, ''); U.naGo = { act: 'naopen', t: bl[0].tab }; } }
    return why;
  }
  function fastImportant() { var s = S(); return G.humanFixtures().some(function (f) { return f.ko || f.n || !s.leagues[f.comp] || s.week >= G.LEAGUE_LAST; }); }
  function fastSim(mode) {
    if (!fastOk()) return;
    var s = S(), h = H(), c = myClub(), why = fastNeeds(mode);
    if (why) { toast('Antes de simular: ' + why, true, naBtn()); return; }
    var season0 = s.season, wk0 = s.week, pos0 = posIn(c.id), liveOld = h.live, R = { weeks: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, stop: '' }, n = 0;
    U.autoOn = false; if (U.dt) { clearTimeout(U.dt); U.dt = null; } h.live = false;
    try {
      while (n++ < 60) {
        if (R.weeks > 0) { if (mode === 'next' && fastImportant()) { R.stop = 'próximo jogo importante'; break; } }
        U.day = 0; endTurn();
        (U.played || []).forEach(function (f) { if (!f.done || (f.h !== c.id && f.a !== c.id)) return; var gf = f.h === c.id ? f.hg : f.ag, ga = f.h === c.id ? f.ag : f.hg; R.gf += gf; R.ga += ga; if (gf > ga) R.w++; else if (gf < ga) R.l++; else R.d++; });
        R.weeks++; U.screen = 'game'; U.tab = 'home'; U.msgSel = null;
        if (h.club !== c.id) { R.stop = 'foste despedido e mudaste de clube'; R.moved = 1; break; }
        if (S().season !== season0) { R.stop = 'fim da época'; break; }
        var w2 = fastNeeds(mode); if (w2) { R.stop = w2; break; }
      }
    } finally { h.live = liveOld; }
    U.screen = 'game'; U.tab = 'home'; render();
    var p1 = posIn(club(h.club).id);
    document.querySelectorAll('.ov.fsov').forEach(function (o) { o.remove(); });
    document.body.insertAdjacentHTML('beforeend', '<div class="ov fsov" data-act="closeov"><div class="modal tutm fsm" data-stop="1"><button class="x sm" data-act="closeov" aria-label="Fechar">✕</button><h3 style="margin:0 30px 6px 0">⏩ Resumo da simulação</h3>' +
      '<p>Simulei <b>' + R.weeks + '</b> semana' + (R.weeks === 1 ? '' : 's') + ' (semana ' + wk0 + (S().season !== season0 ? ' até ao fim da época' : ' até à ' + S().week) + ').</p>' +
      '<div class="nx-kpis" style="margin:8px 0"><div class="nx-kpi"><small>Jogos</small><b>' + (R.w + R.d + R.l) + '</b></div><div class="nx-kpi"><small>V-E-D</small><b style="white-space:nowrap">' + R.w + '-' + R.d + '-' + R.l + '</b></div><div class="nx-kpi"><small>Golos</small><b>' + R.gf + '-' + R.ga + '</b></div></div>' +
      (R.moved ? '<p>Passaste do <b>' + esc(c.name) + '</b> para o <b>' + esc(club(h.club).name) + '</b>.</p>' : '<p>Classificação: <b>' + pos0 + 'º</b> → <b>' + p1 + 'º</b>' + (S().season !== season0 ? ' <span class="dim">(já na época nova)</span>' : '') + '</p>') +
      (R.stop ? '<p class="dim">Parei por: ' + esc(R.stop) + '.</p>' : '<p class="dim">Parei ao fim de ' + R.weeks + ' semanas por segurança.</p>') +
      '<div class="row"><button class="pri" data-act="closeov">Continuar</button></div></div></div>');
  }
  // v71: menus ainda sem desenho próprio ficam com o mesmo cabeçalho e cartões nx-* (os elementos são movidos, não recriados, para manter os onchange)
  function nxGenHead(t) {
    var c = myClub(), h = H(), s = S();
    if (t === 'acc') return [esc(c.name) + ' · contas da época', nxKpi('💶', 'Saldo', money(c.bal), c.bal < 0 ? 'bad' : 'gold') + nxKpi('💼', 'Orçamento', money(G.budget(c))) + nxKpi('📆', 'Semana', money(c.tv - G.wageBill(c.id) - G.upkeep(c)))];
    if (t === 'board') { G.ensureBoard(h); var cf = Math.round(h.board.conf); return [esc(c.name) + ' · objetivo: <span>' + esc((c._obj || G.objective(c)).txt) + '</span>', nxKpi('🏛️', 'Confiança', cf + '%', cf < 30 ? 'bad' : cf >= 60 ? 'gold' : 'hot') + nxKpi('🏁', 'Posição', posIn(c.id) + 'º') + nxKpi('💶', 'Saldo', money(c.bal), c.bal < 0 ? 'bad' : '')]; }
    if (t === 'dress') { var sq = G.squad(c.id).filter(function (p) { return !p.yth; }), mo = sq.length ? Math.round(sq.reduce(function (a, p) { return a + p.mor; }, 0) / sq.length) : 0, un = sq.filter(function (p) { return p.unrest; }).length, cp = G.captainOf(h); return [esc(c.name) + ' · ambiente do plantel', nxKpi('🙂', 'Moral média', mo, mo < 50 ? 'bad' : 'gold') + nxKpi('😠', 'Descontentes', un, un ? 'hot' : '') + nxKpi('🧢', 'Capitão', cp ? esc(G.pname(cp)) : '—')]; }
    if (t === 'prep') { var nf = G.nextOppText(c.id), op = nf ? club(nf.h === c.id ? nf.a : nf.h) : null; return [nf ? esc(G.compName(nf)) + ' · ' + G.weekDate(s.season, nf.w) : 'Sem jogo marcado', nxKpi('⚔️', 'Adversário', op ? esc(op.name) : '—', 'gold') + nxKpi('📍', 'Local', nf ? (nf.n ? 'Neutro' : nf.h === c.id ? 'Em casa' : 'Fora') : '—') + nxKpi('🏁', 'Posição', op && op.lg === c.lg ? posIn(op.id) + 'º' : '—')]; }
    if (t === 'coach') return [esc(h.name) + ' · treinador do ' + esc(c.name), nxKpi('⭐', 'Nível', G.coachLv(h), 'gold') + nxKpi('🏁', 'Posição', posIn(c.id) + 'º') + nxKpi('🏆', 'Títulos', (c.hist || []).length)];
    if (t === 'fixtures') return ['Época ' + s.season + '/' + String(s.season + 1).slice(2) + ' · semana ' + s.week, nxKpi('🕘', 'Semana', s.week + '/' + G.SEASON_WEEKS, 'gold') + nxKpi('🔀', 'Mercado', G.WINDOW(s.week) ? 'Aberto' : 'Fechado', G.WINDOW(s.week) ? '' : 'bad') + nxKpi('🏁', 'Posição', posIn(c.id) + 'º')];
    if (t === 'online') { var lvH = G.coachLv(h); return ['Campeonato e taça com outros treinadores · 1 jogo por dia às 21:00', nxKpi('⭐', 'O teu nível', lvH, lvH >= ONL_LV ? 'gold' : 'hot') + nxKpi('⏱️', 'Jogo', '21:00') + nxKpi('🔒', 'Plantel fecha', '20:30')]; }
    if (t === 'trophies') { var tn = trophyCount(h, c); return [esc(h.name) + ' · ' + esc(c.name), nxKpi('🏆', 'Troféus', tn.tot, 'gold') + nxKpi('📡', 'Online', tn.on) + nxKpi('🌙', 'A solo', tn.solo)]; }
    var sub = { tables: 'Classificações e resultados das ligas', cups: 'Taças nacionais, europeias e torneios', stats: 'Os melhores em cada estatística e a corrida aos prémios', browse: 'Plantéis de todos os clubes', family: 'Treinadores do jogo e da carreira', menu: 'Gravar, carregar e definições', help: 'Tutoriais e explicações de cada menu' };
    return [sub[t] || '', ''];
  }
  function nxWrap(m, t, cur) {
    if (!m || m.querySelector('.nx')) return;
    var hd = nxGenHead(t), W = document.createElement('div'), B = document.createElement('div');
    W.className = 'nx nx-gen nx-g-' + t; B.className = 'nx-body';
    W.innerHTML = nxHead(cur[1], cur[2], hd[0], '', hd[1]);
    while (m.firstChild) B.appendChild(m.firstChild);
    B.querySelectorAll('.panel').forEach(function (p, i) { p.classList.add('nx-card', 'nx-old'); p.style.setProperty('--d', Math.min(i, 10)); });
    B.querySelectorAll('.grid2').forEach(function (g) { g.classList.add('nx-cols'); });
    W.appendChild(B); m.appendChild(W);
  }
  // v244: regras e valores de cada menu; só aparecem no popup do «?» (openHelp), nunca como faixa na página.
  function helpRules() {
    var W = G.WIN_S, V = G.WIN_W;
    return {
      home: [['⏭', 'Próximo jogo', 'toca para preparar'], ['🔔', 'Sino no topo', 'o que tens para fazer'], ['▶', 'Avançar', 'até ao próximo jogo']],
      news: [['🔵', 'Importantes', 'param o avanço'], ['➡️', 'Atalho', 'cada mensagem tem um']],
      squad: [['🔎', 'Filtros', 'lesionados, contrato, à venda'], ['🪪', 'Ficha', 'toca num jogador'], ['🔤', 'Mudar nome', G.MM.player + ' moedas Mister']],
      tactics: [['📋', 'Trocar', 'toca num lugar'], ['✨', 'Melhor onze', 'faz tudo por ti'], ['⚔️', 'Ofensivo', 'ataca mais, deixa buracos']],
      fixtures: [['🎨', 'Filtros', 'são a legenda das cores'], ['👆', 'Dia', 'toca para ver o jogo']],
      tables: [['🏆', 'Taças', 'quem perde fica fora']],
      cups: [['🏆', 'Eliminatórias', 'quem perde fica fora']],
      coach: [['⭐', 'Níveis', 'cada um até 10 abre uma função'], ['🎚️', 'Skills', 'mudam só ao fim de ' + G.SK_GAP + ' semanas']],
      transfers: [[G.WINDOW(S().week) ? '🔓' : '🔒', 'Janela', 'verão até sem. ' + W[1] + ', inverno sem. ' + V[0] + '-' + V[1]], ['🆓', 'Livres', 'em qualquer altura'], ['🤝', 'Negociar', 'valor, prestações, bónus, troca']],
      youth: [['🎓', 'Só Juniores', 'sobem; aos 19 sobem ou saem'], ['⚽', 'Futebol', 'Juniores e Juvenis F7, Iniciados F5'], ['🔒', 'Raridade', '5 jogos ou 19 anos']],
      dress: [['🧢', 'Capitão', 'acalma o grupo'], ['💬', 'Promessa', 'cumpre em 10 semanas']],
      prep: [['🕵️', 'Rival', 'lê o relatório'], ['💥', 'Bolas paradas', 'penáltis, livres, cantos']],
      club: [['🎟️', 'Bilhetes', 'preço alto = menos público'], ['🏗️', 'Obras', 'a barra mostra os dias'], ['✏️', 'Nome do clube', '1.ª grátis, depois ' + G.MM.club]],
      acc: [['📒', 'Finanças', 'receita e despesa por semana'], ['📤', 'Emprestados', 'o salário continua a ser teu']],
      board: [['🏛️', 'Confiança', 'resultados + objetivo'], ['👔', 'Contratar', 'vê o salário antes']],
      stats: [['🏅', 'Gala', 'prémios no fim da época']],
      trophies: [['🥇', 'Cada título', '+' + G.MM.title + ' moedas Mister']],
      online: [['🔓', 'Nível', 'abrem no nível ' + ONL_LV], ['⏰', 'Jogos', '1 por dia às 21:00 (Lisboa)'], ['🆓', 'Custo', 'grátis, sem Ouro']],
      menu: [['⚠️', 'Apagar equipa', 'não tem volta']]
    };
  }
  // v277: «Como funciona» de cada menu. O texto explicativo saiu dos menus e fica só aqui (popup do «?»); cada item: [ícone, título, texto HTML fixo].
  function helpHow() {
    var c = myClub(), lv = G.coachLv(H());
    return {
      online: [
        ['🎮', 'Jogo a solo', 'O teu jogo a solo continua <b>livre</b>, ao teu ritmo, e não é alterado. Cada torneio tem o seu calendário em dias reais: <b>1 jogo por dia às 21:00</b> (hora de Lisboa).'],
        ['📸', 'Convocatória', 'Ao inscreveres-te fazes a <b>convocatória</b> (18 a 24 jogadores do teu plantel atual) e essa convocatória fica fixa durante o torneio; depois só ajustas a <b>tática</b> entre os convocados. Podes continuar a jogar a solo à vontade: isso não muda a equipa do torneio.'],
        ['🏆', 'Taça diária', 'Eliminatória de 32 equipas, jogo único, <b>5 dias</b>: 1 ronda por dia às 21:00. Começa <b>2 horas</b> depois de abrir a inscrição. Perdeste, ficas fora.'],
        ['🥇', 'Campeonato paralelo', '8 equipas do mesmo escalão, ida e volta, 14 jogos, <b>1 por dia às 21:00</b>. Começa ao fim de <b>6 horas</b>, ou logo que as 8 vagas sejam de treinadores reais.'],
        ['🆓', 'Custo e limites', 'Grátis, sem Ouro. Máximo: 1 campeonato e 1 taça ao mesmo tempo.'],
        ['✅', 'Depois de te inscreveres', 'O torneio arranca à hora indicada ou quando as vagas reais estiverem todas cheias. Vagas em falta: equipas de IA do mesmo escalão. O primeiro jogo é às 21:00 do dia seguinte.'],
        ['🎲', 'Sorteio', 'Quando o torneio arranca, o servidor sorteia as equipas e os jogos. Vês tudo no cartão do torneio, em «🎲 Sorteio». Quando há novidades (sorteio, jogo novo, resultado), aparece um número vermelho no ícone dos Torneios online.'],
        ['🔁', 'Tática', 'Até às <b>20:30</b> de cada dia de jogo podes ajustar a <b>Tática</b> (formação, onze e suplentes), só com os <b>jogadores convocados</b>. Depois fecha até ao jogo. Se não abrires a app, joga com a equipa atual.'],
        ['🎚️', 'Escalão', 'O <b>escalão</b> vem da força do teu onze, não da divisão do clube.'],
        ['🕘', 'Os jogos', 'O jogo joga-se sozinho no servidor às 21:00, sem lesões, cartões nem dinheiro, e o resultado fica aqui.'],
        ['🎖️', 'Troféus', 'Os troféus ficam aqui e na aba Troféus do Clube.'],
        ['🔐', 'Conta', 'Precisas da conta Google (ou email), só na inscrição.'],
        ['🏆', 'Prémios', 'Troféus e selos. <b>Sem Ouro, sem dinheiro de jogo, sem taxa.</b> O nível só dá acesso, não dá força.'],
        ['⚖️', 'Justiça', 'O servidor confere cada equipa (limites de qualidade, idade e plantel) e joga todos os jogos. O telemóvel nunca manda resultados.']
      ].concat(ONL_LADDER.map(function (r) { return [lv >= r[0] ? r[1] : '🔒', 'Nível ' + r[0] + ': ' + r[2], r[3] + (lv >= r[0] ? '' : '. Só abre quando o primeiro pacote estiver a funcionar bem.')]; })),
      coach: [
        ['⭐', 'O que dá cada nível', coachLevelsTxt(H())],
        ['📈', 'Efeitos do teu nível', (function () { var e = G.lvEff(H()); return 'Moral dos jogadores tende a ser <b>+' + String(e.mor).replace('.', ',') + '</b> mais alta. <b>' + e.req + '%</b> menos pedidos de aumento e de minutos. Contratos aceites com mais facilidade e salários pedidos <b>−' + String(e.wage).replace('.', ',') + '%</b>. Jogadores à experiência com <b>+' + e.stay + '%</b> de vontade de ficar.'; })()],
        ['✨', 'Como ganhar experiência', 'Vitórias (10 XP), empates (5) e derrotas (2); jogos europeus valem mais. Títulos: campeonato ou taça 150, subida de divisão 120, provas europeias 300, torneios de juniores 40. Promover jovens da academia à equipa principal: 25 a 50. Balneário feliz no fim de cada mês: até 15. Responder bem a pedidos e cumprir promessas também conta. Melhorar a academia: 20 ou mais por nível.'],
        ['📝', 'Contrato: pedir aumento', '+15% (ou o salário de mercado). Precisa de 60% de confiança e baixa-a 8%.'],
        ['📝', 'Contrato: abdicar de 20%', 'O clube poupa e a direção ganha 6% de confiança.'],
        ['📝', 'Contrato: renovar', 'Só nas duas últimas épocas do contrato, com 50% de confiança. Pedir aumento e abdicar: só uma destas por época. O salário sai das contas do clube; títulos dão prémio de 3 a 6 semanas de salário.'],
        ['🎁', 'Caixas de prémios', 'Cada caixa mostra 7 cartas viradas e abres só 1.'],
        ['🧭', 'Metas da semana', 'Cumpre as 3 metas para ganhar 1 caixa (há um limite de caixas por época).'],
        ['🔥', 'Dias seguidos a jogar', '7 dias seguidos a jogar = 1 caixa.'],
        ['🏁', 'Metas de carreira', '1 caixa cada, uma só vez.'],
        ['🏆', 'Marcos da carreira', '1 caixa cada: primeira vitória fora de casa, primeiro jovem formado na equipa principal e cada subida de divisão.'],
        ['📅', 'Fim de época', 'Objetivo da direção cumprido = 1 caixa, campeão = +1.'],
        ['🎒', 'Inventário', 'Cada subida de nível dá cartas: escolhes 2 itens. Os bilhetes ficam guardados até os usares.'],
        ['⏱️', 'Relógio da Construção', 'Hat-trick ou 3 assistências de um jogador teu num jogo = Relógio da Construção de 1 dia.']
      ],
      stats: [
        ['🌍', 'Que jogos contam', 'Inclui jogos de todas as competições da época.'],
        ['🔤', 'Legenda', '👕 jogos · ⚽ golos · 🅰 assistências · ⭐ nota média · 👑 homem do jogo · 🟨 🟥 cartões'],
        ['🏆', 'Prémios do top 10', 'Nas listas com 🏆, no fim da época o clube de cada jogador do top 10 recebe um prémio que só depende da posição: o 1.º leva o valor máximo e vai descendo até ao 10.º (um décimo), igual para todos os clubes da divisão.'],
        ['🏅', 'Corrida aos prémios', 'No fim da página vês os candidatos de cada prémio da gala (mundo ou país). Os prémios que um jogador ganha ficam na ficha dele, em Carreira.'],
        ['💰', 'O teu clube nos rankings', 'Golos, assistências, nota média, homens do jogo e guarda-redes de baliza inviolada dão dinheiro ao clube.']
      ],
      fixtures: [
        ['👆', 'Meses', 'Toca num mês para o abrir.'],
        ['🎨', 'Cores', 'mercado aberto, seleções, torneios de juniores.'],
        ['🔴', 'Pontos', 'jogos: verde vitória, amarelo empate, vermelho derrota, branco por jogar.']
      ],
      tables: [['🎨', 'Cores', '<span class="win">▌</span> subida/campeão · <span style="color:var(--blue)">▌</span> Grande Taça Europeia · <span class="loss">▌</span> descida']],
      squad: [
        ['💎', 'Raridades', '<span class="rlg r0">Comum</span> <span class="rlg r1">Raro</span> <span class="rlg r2">Épico</span> <span class="rlg r3">Lendário</span> <span class="rlg r4">Mítico</span> <span class="rlg rq">Por descobrir</span><br>A raridade vem do potencial; nos mais novos descobre-se com jogos ou olheiros.'],
        ['📊', 'Qual. e estrelas', 'Qual. = qualidade atual (0-100), estrelas = potencial estimado pelos olheiros.']
      ],
      youth: [
        ['⬆️', 'Subir à equipa principal', 'Sobem à equipa principal aos 18 (ou a partir dos 16, com penalização). Os escalões mais novos sobem para o seguinte à idade indicada no cartão, com teto de qualidade.'],
        ['🎓', 'Novos jovens', 'Os novos jovens entram no fim da época. Os olheiros encontram-nos mais cedo.'],
        ['⚽', 'Jogos', 'Os juniores jogam todas as semanas de campeonato. Os resultados aparecem na Academia.'],
        ['🔄', 'Empréstimos', 'Escolhe o destino: um jovem evolui mais se jogar. Um clube onde é titular dá minutos; um clube maior dá exigência mas menos jogos. Ele fica até ao fim da época e recebes um relatório todos os meses.'],
        ['📈', 'Como evoluir um jovem', 'Na ficha de um jogador teu usa <b>Treino intensivo</b> (cerca de +1,5 de qualidade, qualquer idade) ou <b>Treino de potencial</b> (cerca de +2,5 de potencial, até aos 23 anos). O potencial é o limite até onde a qualidade pode crescer: o treino de potencial não mexe na qualidade, só abre espaço para ela subir depois. Na equipa principal os pontos vêm só de grandes exibições (nota alta, golos, assistências, balizas a zero, homem do jogo) e valem menos com a idade. Cada treino do mesmo jogador fica 20% mais caro e nenhum passa do teto da raridade.'],
        ['🏆', 'Torneios', 'Os torneios (Sub-18 e Taça do Bairro) são só para os <b>Juniores</b> e jogam-se em <b>futebol de 7</b>; os escalões mais novos ganham pontos nos jogos semanais (Juvenis em futebol de 7, Iniciados e Infantis em futebol de 5), com menos pontos por jogo. A <b>Taça do Bairro</b> (só clubes do teu país) dá mais pontos, um troféu e o prémio de Melhor Jovem do Torneio, que pode subir a raridade.']
      ],
      club: [
        ['🏗️', 'Manutenção', 'Instalações acima da média do clube não mudam os prémios (esses dependem só da divisão), mas custam manutenção (' + G.money(G.upkeep(c)) + '/sem).'],
        ['🎓', 'Academia', 'Nível 10 abre os Juvenis, 20 os Iniciados e 30 os Infantis.']
      ],
      dress: [
        ['🧢', 'Capitão', 'Um bom capitão ajuda a moral do grupo (pouco, e só até aos ' + G.CAP_CEIL + '%) e acalma conflitos no balneário.'],
        ['💬', 'Pedidos', 'Quem for ignorado fica descontente e a moral desce.']
      ],
      acc: [['📤', 'Empréstimos', 'Empresta jovens na ficha do jogador para ganharem rodagem.']],
      transfers: [
        ['🤝', 'Negociações', 'Propostas enviadas e recebidas. Podes responder com trocas de jogadores, prestações, bónus e percentagem de venda futura.'],
        ['📝', 'Como negociar', 'Abre a ficha de um jogador e carrega em Negociar transferência. As propostas que receberes também aparecem aqui.'],
        ['👁', 'Observar', 'Abre a ficha de um jogador e carrega em Observar. Avisamos-te quando ficar livre, for listado ou entrar no último ano de contrato.'],
        ['🔭', 'Relatórios dos olheiros', 'Os relatórios chegam às Mensagens a cada duas semanas. Define onde procurar.']
      ],
      rewards: [
        ['🎁', 'Anúncios', 'Os anúncios são opcionais: só vês um se quiseres a recompensa.'],
        ['📅', 'Limites', 'Os limites contam por dia (hora de Lisboa) e são verificados no servidor.'],
        ['📡', 'Modo Online', 'No Modo Online o dinheiro chega ao clube no próximo dia de jogo e não há bónus de ataque ou defesa. Nas salas online também não há bónus.'],
        ['🪙', 'Ouro Mister', 'Entra com a tua conta Google (Opções) para ganhar também 1 Ouro Mister por dia. Há um limite de Ouro grátis por conta.']
      ],
      trophies: [['📜', 'Épocas passadas', 'Campeões, taças, melhor marcador e galas de prémios, mais abaixo.'], ['💎', 'Raros', 'Só se ganham em torneios online. Não se compram.']],
      menu: [['🔊', 'Sons', 'Sons de estádio: público, apito, golo, defesas, cartões, substituições e contratações. Sem música. Fica guardado neste aparelho.']],
      shop: [['🛍️', 'Itens', 'Gastam Ouro Mister e aplicam-se ao clube que estás a treinar.']]
    };
  }
  function rerender() { var p = $('#page'); U.keepScroll = p ? p.scrollTop : null; render(); }
  // v72: filtros e ordenações ficam guardados (nesta sessão e nas próximas aberturas da app); scroll mantido quando o menu não muda
  var UI_KEEP = ['calF', 'calV', 'filt', 'sqF', 'sqSort', 'sqDir', 'sqView', 'yView', 'yEsc', 'trView', 'msgF', 'fMore', 'thSort', 'awSc', 'stKey'];
  function uiSave() { try { var o = {}; UI_KEEP.forEach(function (k) { if (U[k] != null) o[k] = U[k]; }); var j = JSON.stringify(o); if (j !== U.uiJ) { U.uiJ = j; localStorage.setItem('mister.ui', j); } } catch (e) {} }
  (function () { try { var o = JSON.parse(localStorage.getItem('mister.ui') || '{}') || {}; UI_KEEP.forEach(function (k) { if (o[k] != null) U[k] = o[k]; }); if (!U.filt || typeof U.filt !== 'object') U.filt = {}; } catch (e) {} })();
  var SCR_SEL = '.tbl-wrap, .nx-msgs, .nx-feed, .plist, .nx-tabs, .nx-chips, .nx-seg, .calbar';
  function scrollSnap() {
    var pg = $('#page'); if (!pg) return null;
    var o = { top: pg.scrollTop, wy: window.scrollY || 0, el: [] };
    pg.querySelectorAll(SCR_SEL).forEach(function (e, i) { if (e.scrollTop || e.scrollLeft) o.el.push([i, e.scrollTop, e.scrollLeft]); });
    return o;
  }
  function scrollBack(o) {
    var pg = $('#page'); if (!pg) return;
    var els = pg.querySelectorAll(SCR_SEL);
    o.el.forEach(function (x) { var e = els[x[0]]; if (e) { e.scrollTop = x[1]; e.scrollLeft = x[2]; } });
    pg.scrollTop = o.top; if (o.wy) window.scrollTo(0, o.wy);
    // as imagens e os cartões animados podem mudar a altura logo a seguir: repõe outra vez no próximo frame
    requestAnimationFrame(function () { var p2 = $('#page'); if (p2 === pg && Math.abs(pg.scrollTop - o.top) > 2) pg.scrollTop = o.top; });
  }

  // ---------- clubes (ver qualquer plantel) ----------
  function tabBrowse(m) {
    var lg = U.brLg || myClub().lg, L = S().leagues[lg];
    var cl = S().clubs.filter(function (c) { return c.lg === lg; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    var cid = U.brClub != null && club(U.brClub) && club(U.brClub).lg === lg ? U.brClub : cl[0].id, c = club(cid), yE = U.brEsc != null ? U.brEsc : null, sq = (yE != null ? G.escOpp(cid, yE) : G.squad(cid)).slice().sort(function (a, b) { return POSORD[a.pos] - POSORD[b.pos] || b.ca - a.ca; });
    // v318: nos torneios jovens o adversário é a equipa do escalão (só jogadores da idade certa), não a equipa principal
    var yTog = '<span class="grow"></span><button class="sm' + (yE == null ? ' pri' : '') + '" data-act="bresc" data-e="">Plantel principal</button><button class="sm' + (yE === G.JUN ? ' pri' : '') + '" data-act="bresc" data-e="' + G.JUN + '">Juniores</button>';
    m.innerHTML = '<div class="panel"><div class="row">' + crest(c, 30) + '<select id="brlg">' + leagueOpts(lg) + '</select><select id="brcl">' + cl.map(function (x) { return '<option value="' + x.id + '"' + (x.id === cid ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>' +
      '<span class="dim">' + esc(L.name) + ' · ' + posIn(cid) + 'º · estádio ' + c.cap.toLocaleString('pt-PT') + ' · saldo ' + money(c.bal) + (c.human >= 0 ? ' · treinador: ' + esc(S().humans[c.human].name) : '') + '</span>' + yTog + '</div></div>' +
      (yE != null ? '<div class="panel"><p class="mut">Equipa de <b>' + esc(G.ESC[yE].n) + '</b> do ' + esc(c.name) + ' (' + G.ESC[yE].a0 + '-' + G.ESC[yE].a1 + ' anos): é esta que joga contra ti nos torneios e jogos jovens.' + (sq.length ? '' : ' Este clube ainda não tem jogadores neste escalão; a equipa é criada para cada jogo, com jogadores da idade certa.') + '</p></div>' : '') +
      '<div class="panel"><div class="tbl-wrap"><table><tr><th>Pos</th><th>Nome</th><th class="n">Idade</th><th>Nac</th><th class="n">Qual.</th><th>Potencial</th><th class="n">Valor</th></tr>' +
      sq.map(function (p) { return '<tr class="click" data-act="player" data-p="' + p.id + '"><td>' + posTag(p.pos) + '</td><td><span class="avr">' + avFor(p, 26) + '</span>' + esc(G.fullName(p)) + '</td><td class="n">' + p.age + '</td><td>' + flag(p.nat) + '</td><td class="n q">' + q(p) + '</td><td>' + starStr(G.starsPA(p, H().club)) + '</td><td class="n">' + money(p.val) + '</td></tr>'; }).join('') + '</table></div></div>';
    $('#brlg').onchange = function () { U.brLg = this.value; U.brClub = null; render(); };
    Array.prototype.forEach.call(m.querySelectorAll('[data-act=bresc]'), function (b) { b.onclick = function () { U.brEsc = b.dataset.e === '' ? null : +b.dataset.e; render(); }; });
    $('#brcl').onchange = function () { U.brClub = +this.value; render(); };
  }


  // ---------- painel inicial ----------
  function youthTodo(c, h) { // v242: raridades por descobrir + jovens dos olheiros + torneio de juniores de hoje
    var yAll = [G.JUN, 2, 1, 0].reduce(function (z, e) { return z.concat(G.escList(c.id, e)); }, []), rq = yAll.filter(function (p) { return p.rq; }).length;
    var rep = (h.sreports || [])[0], sc = rep ? rep.items.filter(function (x) { var p = S().players[x.pid]; return p && p.club < 0 && p.pros; }).length : 0;
    var tn = G.featOpen(h, 'youth') && G.ytNow(S().turn, true) ? 1 : 0;
    return { rq: rq, sc: sc, tn: tn, n: rq + sc + tn };
  }
  function tabBadge(t) {
    var c = myClub(), h = H();
    if (t === 'news') return vm(h).filter(function (m) { return !m.read; }).length;
    if (t === 'transfers') return S().offers.filter(function (o) { return (o.to === c.id || o.from === c.id) && o.st === 'pend' && o.by !== (o.from === c.id ? 'from' : 'to'); }).length + (H().loanReqs || []).filter(function (r) { return r.st === 'open'; }).length;
    if (t === 'squad') return G.squad(c.id).filter(function (p) { return p.inj > 0 || p.sus > 0; }).length;
    if (t === 'dress') return (h.reqs || []).filter(function (r) { return r.st === 'open'; }).length; // v242: pedidos de jogadores à espera
    if (t === 'youth') return youthTodo(c, h).n; // v242: o mesmo número dos separadores da Academia
    if (t === 'online') return U.tab === 'online' ? 0 : Object.keys(onlNovos()).length; // v276: sorteio feito, jogo novo, resultado, eliminado, fim
    return 0;
  }
  function lastRes(cid, n) {
    var out = []; S().fx.forEach(function (f) { if (f.done && (f.h === cid || f.a === cid)) out.push(f); });
    out.sort(function (a, b) { return b.w - a.w; });
    return out.slice(0, n).reverse().map(function (f) { var gf = f.h === cid ? f.hg : f.ag, ga = f.h === cid ? f.ag : f.hg; return gf > ga ? 'V' : gf < ga ? 'D' : 'E'; });
  }
  function formDots(cid) { var r = lastRes(cid, 5); return r.length ? r.map(function (x) { return '<span class="res ' + x + '">' + x + '</span>'; }).join('') : '<span class="dim">sem jogos</span>'; }
  // v67: Painel com o estilo nx-* (cabeçalho com números, cartões em grelha, linhas tocáveis)
  function nxLi(ic, html, o) { o = o || {}; return '<div class="nx-li tapc' + (o.cls ? ' ' + o.cls : '') + '"' + (o.act || '') + ' role="button" tabindex="0"><i aria-hidden="true">' + ic + '</i><span class="grow">' + html + '</span>' + (o.r != null ? '<b>' + o.r + '</b>' : '<em aria-hidden="true">›</em>') + '</div>'; }
  function nxMini(L) { return '<div class="nx-mini">' + L.map(function (x) { return '<div><small>' + x[0] + '</small><b class="' + (x[2] || '') + '">' + x[1] + '</b></div>'; }).join('') + '</div>'; }
  function homeTodo() { // v325: a lista do «Para fazer» (Painel e sino do topo)
    var h = H(), c = myClub(), s = S(), sq = G.squad(c.id).filter(function (p) { return !p.yth; }), todo = [], hi = [], hot = 0;
    G.ensureFac(c);
    var unread = vm(h).filter(function (x) { return !x.read; }).length, offs = tabBadge('transfers');
    var hurt = sq.filter(function (p) { return p.inj > 0; }), sus = sq.filter(function (p) { return p.sus > 0; }), exp = sq.filter(function (p) { return p.cy === s.season; });
    function add(ic, t, tab, cls) { (U.mundo && cls ? hi : todo).push(nxLi(ic, t, { act: ' data-act="tab" data-t="' + tab + '"', cls: cls })); } // v162: no Modo Online o que é urgente sobe na lista
    if (U.mundo) { // v161: o que fazer hoje no Modo Online
      var jg = MD.jogosJornada();
      add('⏳', 'Jornada às ' + MD.hh(MD.proxima().h) + (jg.length ? '<small>' + jg.length + (jg.length === 1 ? ' jogo' : ' jogos') + ' nesta jornada: ' + jg.map(function (f) { return esc(G.compName(f)); }).join(' · ') + '. Tática e onze ficam como estão.</small>' : '<small>Sem jogo teu nesta jornada. Tática e onze ficam como estão.</small>'), 'tactics');
    }
    blockers().forEach(function (b) { hot++; add(b.ic, '<b class="loss">Resolver:</b> ' + b.t, b.tab, 'bad'); });
    if (offs) add('🤝', '<b>' + offs + '</b> ' + (offs === 1 ? 'negociação ou proposta' : 'negociações ou propostas') + ' de empréstimo à espera de ti', 'transfers', 'hot');
    if (exp.length) add('📝', '<b>' + exp.length + '</b> contrato' + (exp.length === 1 ? '' : 's') + ' acaba(m) em Junho' + (U.mundo ? '<small>' + exp.slice(0, 3).map(function (p) { return esc(G.pname(p)); }).join(' · ') + (exp.length > 3 ? ' · …' : '') + '</small>' : ''), 'squad');
    if (U.mundo) { // v162: tarefas concretas: obra concluída e lista nova dos olheiros (mensagens por ler)
      var um = vm(h).filter(function (x) { return !x.read; });
      um.filter(function (x) { return /Obras conclu/i.test(x.t || ''); }).slice(0, 1).forEach(function (x) { add('🏗️', '<b>Obra concluída</b>: ' + esc((x.t || '').replace(/^Obras conclu[ií]das:\s*/i, '')) + '<small>Já podes começar outra.</small>', 'club'); });
      if (um.some(function (x) { return /Lista (mensal|trimestral) dos olheiros/i.test(x.t || ''); })) add('🔭', '<b>Olheiros</b>: lista nova de três em três meses<small>Vê os jovens que encontraram.</small>', 'youth');
    }
    if (unread) add('✉️', '<b>' + unread + '</b> mensage' + (unread === 1 ? 'm' : 'ns') + ' por ler', 'news');
    if (hurt.length || sus.length) add('🩹', '<b>' + hurt.length + '</b> lesionado' + (hurt.length === 1 ? '' : 's') + ', <b>' + sus.length + '</b> castigado' + (sus.length === 1 ? '' : 's') + ': rever onze' + (sus.length ? '<small>' + sus.map(function (p) { return '🟥 ' + esc(G.pname(p)) + ' (' + p.sus + ' jogo' + (p.sus > 1 ? 's' : '') + ')'; }).join(' · ') + '</small>' : ''), 'tactics');
    if (G.WINDOW(s.week) && G.featOpen(h, 'transfers')) add('🔀', 'Mercado aberto até à semana ' + G.winEnd(s.week) + ' (' + G.dayDate(s.season, G.winEnd(s.week), 5) + ')', 'transfers');
    (function () { var L = G.cgList(h).filter(function (x) { return !x.done; })[0], Z = G.pzInfo(h); if (L) add('🏁', 'Meta de carreira: ' + esc(L.t) + ' <b>' + L.cur + '/' + L.n + '</b>' + (Z.streak ? '<small>🔥 ' + Z.streak + ' de ' + Z.streakMax + ' dias seguidos a jogar</small>' : ''), 'coach'); })();
    (function () { var Z = G.pzInfo(h); if (Z.goals.length) { var ok = Z.goals.filter(function (x) { return x.s === 'ok'; }).length; add('🧭', 'Objetivos da semana: <b>' + ok + '</b> de ' + Z.goals.length + ' cumpridos<small>' + Z.goals.map(function (x) { return (x.s === 'ok' ? '✅ ' : x.s === "bad" ? '❌ ' : '⬜ ') + esc(x.t); }).join('<br>') + '</small>', 'coach'); } })();
    // v339: o cofre e a missão do evento vivem no calendário 🗓️ (topo, ao lado do sino)
    if (c.bal < 0) add('⚠️', 'Saldo negativo: ' + money(c.bal), 'club', 'bad');
    if (U.mundo) { // v162: 3 a 5 tarefas (a jornada primeiro, depois o urgente); se houver poucas, sugestões
      todo = todo.slice(0, 1).concat(hi, todo.slice(1));
      (function () { // v189: missões de arranque reais (só para quem entrou no nível 4 do arranque): mostra a atual, a seguinte abre quando se cumpre
        var L = G.msList(h); if (!L.length) return; var n = L.filter(function (x) { return x.done; }).length, cur = L.filter(function (x) { return !x.done && x.open; })[0];
        if (cur) todo.splice(Math.min(1, todo.length), 0, nxLi(cur.ic, '<b>Missão ' + (n + 1) + '/' + L.length + '</b>: ' + cur.t + '<small>' + cur.x + ' +' + G.MS_XP + ' XP</small>', { act: ' data-act="tab" data-t="' + cur.tab + '"', cls: '' }));
      })();
      todo = todo.slice(0, 5);
    }
    return { todo: todo, hot: hot };
  }
  function tabHome(m) {
    var h = H(), c = myClub(), s = S(), sq = G.squad(c.id).filter(function (p) { return !p.yth; }), nf = G.nextOppText(c.id), todo = [], hi = [], hot = 0, hasHj = false;
    G.ensureFac(c);
    var T = homeTodo(), todo = T.todo, hot = T.hot;
    var unread = vm(h).filter(function (x) { return !x.read; }).length, offs = tabBadge('transfers');
    var hurt = sq.filter(function (p) { return p.inj > 0; }), sus = sq.filter(function (p) { return p.sus > 0; }), exp = sq.filter(function (p) { return p.cy === s.season; });
    var w = [], wc = [], wl = [], d = 1;
    // próximo jogo
    if (nf) {
      var kp = kitPair(club(nf.h), club(nf.a)), hc = kp[0], ac = kp[1], home = nf.h === c.id;
      var side = function (id) { var cc = club(id); return '<div class="nxt' + (id === c.id ? ' me' : '') + '">' + crest(cc, 52) + '<b class="nxn">' + esc(cc.name) + '</b><span class="nxf">' + formDots(id) + '</span></div>'; };
      w.push('<section class="nx-card nx-wide nx-next nxm h-next" style="--d:' + (d++) + ';--ca:' + hc[0] + ';--cb:' + ac[0] + '"><header class="nx-ch"><h3><i aria-hidden="true">⏭</i>Próximo jogo</h3>' + nxPill(nf.n ? 'Neutro' : home ? '🏠 Em casa' : '✈️ Fora', home ? 'on' : 'info') + '</header><div class="nxg">' + side(nf.h) +
        '<div class="nxc"><span class="nxv">VS</span><span class="nxd">' + G.weekDate(s.season, nf.w) + '</span></div>' + side(nf.a) + '</div>' +
        '<div class="nxi"><span>🏆 ' + esc(G.compName(nf)) + '</span><span>🧭 Objetivo: <b>' + esc((c._obj || G.objective(c)).txt) + '</b></span></div>' +
        '<div class="nx-acts"><button data-act="tab" data-t="tactics">📋 Tática</button>' + (G.featOpen(h, 'prep') ? '<button data-act="tab" data-t="prep">🎯 Preparação</button>' : '') + '</div></section>');
    }
    // para fazer
    if (U.mundo && !U.mundo.replay) { var frc = MD.ferCard(h); if (frc) w.push(frc); } // v234
    if (U.mundo && !U.mundo.replay) { var dlc = MD.dilCard(h); if (dlc) w.push(dlc); } // v233
    if (U.mundo && !U.mundo.replay) w.push(MD.temaCard()); // v232
    if (U.mundo) { var hj = MD.hojeCard(h, c); if (hj) { w.push(hj); hasHj = true; } }
    if (U.mundo && !U.mundo.replay) { var tmc = MD.tmCard(h); if (tmc) w.push(tmc); }
    if (U.mundo && !U.mundo.replay) w.push(projCard(h, c, d++)); // v229
    // v331: «Para fazer» já só existe no sino do topo (homeTodo)
    var onc = onlHomeCard(d); if (onc) { w.push(onc); d++; } // v276: aviso dos Torneios online também no Painel (a barra lateral pode estar rolada)
    if (U.mundo) { var rsm = MD.resumo(); if (rsm.length) w.push(MD.resumoCard(rsm)); else { var vu = MD.verUltimo(); if (vu) w.push(nxCard('<p class="nx-sub" style="margin:0 0 8px">Vê outra vez o relato do teu último jogo, lance a lance.</p><div class="nx-acts"><button class="pri" data-act="mdver" data-id="' + esc(vu.id) + '">▶ Ver o último jogo</button></div>', { t: 'Último jogo', ic: '📺', d: d++, cls: 'h-ver' })); } } // v206: o relato fica sempre à mão (até o servidor o apagar, 8 jornadas)
    if (fastOk()) { hasHj = true; } if (fastOk()) w.push(nxCard('<div class="nx-acts"><button data-act="fsim" data-m="next">⏩ Até ao próximo jogo importante</button><button data-act="fsim" data-m="season">⏭ Simular a época</button></div>', { t: 'Simular rápido', ic: '⏩', d: d++, cls: 'h-fsim' }));
    if (U.mundo) { var tjc = tjCard(h, d++); if (tjc) w.push(tjc); } // v201: Torneio Jovem diário (desde o dia 1)
    if (U.mundo) w.push(trCard(h, d++)); // v190: jogos de treino (3 por dia)
    if (U.mundo) { var oc = oppCard(h, d++); if (oc) w.push(oc); w.push(mtCard(h, d++)); } // v201
    // classificação resumida
    var t = G.standings(c.lg, c.grp), pi = t.findIndex(function (r) { return r.id === c.id; }), a0 = Math.max(0, Math.min(pi - 2, t.length - 6)), rows = t.slice(a0, a0 + 6);
    wl.push(nxCard('<div class="nx-tab6">' + rows.map(function (r, k) { var cc = club(r.id); return '<div class="nx-tr6' + (r.id === c.id ? ' me' : '') + '"><b>' + (a0 + k + 1) + '</b>' + crest(cc, 18) + '<span class="grow">' + esc(cc.name) + '</span><small>' + r.j + 'j</small><small>' + (r.gm - r.gs > 0 ? '+' : '') + (r.gm - r.gs) + '</small><b>' + r.pts + '</b></div>'; }).join('') + '</div>',
      { t: 'Classificação', ic: '📊', d: d++, cls: 'h-tab', r: '<button class="sm" data-act="tab" data-t="tables">Ver tudo</button>' }));
    // plantel
    var avgF = sq.length ? Math.round(sq.reduce(function (a, p) { return a + p.fit; }, 0) / sq.length) : 0, avgM = sq.length ? Math.round(sq.reduce(function (a, p) { return a + p.mor; }, 0) / sq.length) : 0;
    var bestF = sq.filter(function (p) { return p.ap >= 3; }).sort(function (a, b) { return b.rt / b.ap - a.rt / a.ap; }).slice(0, 3);
    wc.push(nxCard(nxMini([['Jogadores', sq.length], ['Forma', avgF + '%'], ['Moral', avgM], ['Lesões', hurt.length, hurt.length ? 'loss' : '']]) +
      (bestF.length ? '<div class="nx-lis">' + bestF.map(function (p) { return nxLi(posTag(p.pos), esc(G.pname(p)), { act: ' data-act="player" data-p="' + p.id + '"', r: '<span class="win">' + (p.rt / p.ap).toFixed(1) + '</span>', cls: 'pl' }); }).join('') + '</div>' : '<p class="nx-sub">As melhores notas aparecem depois dos primeiros jogos.</p>'),
      { t: 'Plantel', ic: '👥', d: d++, cls: 'h-sq', r: '<button class="sm" data-act="tab" data-t="squad">Abrir</button>' }));
    // finanças
    var gp = G.gatePreview(c, c.tix), wk = c.tv - G.wageBill(c.id) - G.upkeep(c);
    wc.push(nxCard(nxMini([['Saldo', money(c.bal), c.bal < 0 ? 'loss' : 'win'], ['Orçamento', money(G.budget(c))], ['Semana', money(wk), wk < 0 ? 'loss' : ''], ['Bilhete', money(gp.price)]]) +
      '<div class="nx-lis">' + nxLi('🏟️', esc(c.stad + (c.city ? ', ' + c.city : '')) + '<small>Lotação prevista ' + Math.round(gp.att / c.cap * 100) + '%</small>', { act: ' data-act="tab" data-t="club"' }) + '</div>', { t: 'Finanças', ic: '💰', d: d++, cls: 'h-fin' }));
    // marcadores
    var ts = G.topScorers(c.lg, 4);
    wl.push(nxCard(ts.length && ts[0].g ? '<div class="nx-lis">' + ts.map(function (p, k) { return nxLi('<b>' + (k + 1) + '</b>', esc(G.pname(p)) + '<small>' + esc(club(p.club).name) + '</small>', { act: ' data-act="player" data-p="' + p.id + '"', r: '⚽ ' + p.g, cls: 'pl' + (p.club === c.id ? ' me' : '') }); }).join('') + '</div>' : nxEmpty('⚽', 'Ainda sem golos', 'Os melhores marcadores da liga aparecem aqui.'), { t: 'Marcadores da liga', ic: '⚽', d: d++, cls: 'h-sc' }));
    // mensagens
    var ml = vm(h).slice(0, 4);
    wl.push(nxCard(ml.length ? '<div class="nx-lis">' + ml.map(function (x) { return nxLi(x.read ? '✉️' : '🔵', esc(x.t) + '<small>' + G.weekDate(x.s, x.w).replace(/ 20\d\d$/, '') + '</small>', { act: ' data-act="hmmsg" data-id="' + x.id + '"', cls: x.read ? '' : 'unr' }); }).join('') + '</div>' : nxEmpty('✉️', 'Sem mensagens', 'As notícias do clube aparecem aqui.'), { t: 'Últimas mensagens', ic: '✉️', n: unread || null, d: d++, cls: 'h-msg', r: '<button class="sm" data-act="tab" data-t="news">Abrir</button>' }));
    // prémios
    var pr = G.prizeRules(c.id);
    wc.push(nxCard('<div class="nx-prz"><span>⚽<b>' + money(pr.goal) + '</b><small>golo</small></span><span>🅰<b>' + money(pr.assist) + '</b><small>assist.</small></span><span>🧤<b>' + money(pr.clean) + '</b><small>sem sofrer</small></span><span>🏆<b>' + money(pr.win) + '</b><small>vitória</small></span><span class="neg">🟨<b>' + money(pr.yel) + '</b><small>amarelo</small></span><span class="neg">🟥<b>' + money(pr.red) + '</b><small>vermelho</small></span></div>', { t: 'Prémios por jogo', ic: '🎁', d: d++, cls: 'h-prz' }));
    var pos = pi + 1, wkInc = s.week, hsub = subTab('hmSub', 'hj', [['hj'], ['cl'], ['lg']]);
    m.innerHTML = ytBanner() + '<div class="nx nx-home">' + nxHead('🏠', 'Painel', esc(c.name) + ' · ' + esc(s.leagues[c.lg].name) + ' · ' + G.weekDate(s.season, wkInc), nxPill('🧭 ' + esc((c._obj || G.objective(c)).txt), 'info'),
        nxKpi('🏁', 'Posição', pos + 'º') + nxKpi('💶', 'Saldo', money(c.bal), c.bal < 0 ? 'bad' : 'gold')) +
      nxTabs('hmsub', hsub, [['hj', 'Hoje', '🔔', 0], ['cl', 'Clube', '🏟️', 0], ['lg', 'Liga', '🏆', unread]]).replace('class="nx-tabs"', 'class="nx-tabs t3"') +
      '<div class="nx-dash tb' + (hsub === 'hj' && hasHj ? ' hj' : '') + '">' + (hsub === 'hj' ? w : hsub === 'cl' ? wc : wl).join('') + '</div></div>';
  }

  // ---------- mensagens ----------
  function msgTarget(x) {
    var t = x.t || '', R = function (r) { return r.test(t); };
    if (/data-act="player"/.test(x.b || '')) return null;
    if (R(/Quer jogar|balneário|Promessa/i)) return ['dress'];
    if (R(/Relatório de empréstimos|Proposta de empréstimo|Regresso de empréstimo|Fim de empréstimo|Empréstimo terminado/i)) return ['transfers', 'loans'];
    if (R(/Observado/i)) return ['transfers', 'watch'];
    if (x.offer || R(/Proposta|Contraproposta|Negócio|Transferência|Venda|Compra agendada|Sem resposta|Cláusula/i)) return ['transfers', 'deals'];
    if (R(/Mercado:|Rumor/i)) return ['transfers', 'search'];
    if (R(/Lista (mensal|trimestral) dos olheiros/i)) return ['youth', 'sct'];
    if (R(/Torneio de espera|Taça do Bairro|Torneio Sub/i)) return ['youth', 'tor'];
    if (R(/Torneio de espera|Juvenis|Juniores|Iniciados|Infantis|escalão|Escalões|Jovem em destaque|Pronto para a equipa|fornada|Camadas jovens/i)) return ['youth'];
    if (R(/Contas do jogo|Obras concluídas/i)) return ['club'];
    if (R(/Prestação|Bónus|bónus/i)) return ['acc'];
    if (R(/Direção|direção|equipa técnica|despedido/i)) return ['board'];
    if (R(/Reforço chegou|experiência|Experiência|Contrato|contrato|Pedido de aumento/i)) return ['squad'];
    return null;
  }
  // v68: Mensagens com o estilo nx-* (lista + leitura; filtro Todas/Por ler; ícone pela secção a que a mensagem leva)
  var MSG_IC = { dress: '🛋️', transfers: '🔀', youth: '🎓', club: '🏟️', acc: '📒', board: '🏛️', squad: '👥' };
  var MSG_TN = { dress: 'Balneário', transfers: 'Mercado', youth: 'Academia', club: 'Clube', acc: 'Finanças', board: 'Direção', squad: 'Plantel' };
  function msgIc(x) { var tg = msgTarget(x); return x.rv != null ? '🔍' : x.offer ? '🤝' : tg ? MSG_IC[tg[0]] || '📰' : '📰'; }
  function tabNews(m) {
    var h = H(), all = vm(h), flt = U.msgF || 'all';
    if (U.msgSel == null && all.length) U.msgSel = all[0].id;
    var cur = all.filter(function (x) { return x.id === U.msgSel; })[0];
    if (cur) cur.read = true;
    var unr = all.filter(function (x) { return !x.read; }).length;
    var msgs = flt === 'new' ? all.filter(function (x) { return !x.read || x === cur; }) : all;
    var c = myClub(), nf = G.nextOppText(c.id), opp = nf ? (nf.h === c.id ? nf.a : nf.h) : null;
    var html = '<div class="nx nx-news">' + nxHead('✉️', 'Mensagens', unr ? unr + ' por ler' : 'Tudo lido', unr ? nxPill('<i></i>' + unr + ' nova' + (unr > 1 ? 's' : ''), 'hot') : nxPill('<i></i>Em dia', 'on'),
      nxKpi('✉️', 'Mensagens', all.length) + nxKpi('🔵', 'Por ler', unr, unr ? 'hot' : '') + nxKpi('🕘', 'Esta semana', all.filter(function (x) { return x.s === S().season && x.w === S().week; }).length, 'gold'));
    if (nf) html += '<section class="nx-card nx-nmini" style="--d:0">' + crest(club(nf.h), 26) + '<span class="grow"><b>' + esc(club(nf.h).name) + ' – ' + esc(club(nf.a).name) + '</b><small>' + esc(G.compName(nf)) + ' · ' + G.weekDate(S().season, nf.w) +
      (nf.comp.length === 4 && G.standings(c.lg, c.grp).some(function (r) { return r.j > 0; }) ? ' · adversário em ' + posIn(opp) + 'º, nós em ' + posIn(c.id) + 'º' : '') + ' · objetivo: ' + esc((c._obj || G.objective(c)).txt) + '</small></span>' + crest(club(nf.a), 26) + '</section>';
    var rhH = function (cl) { return '<div class="nx-rh' + cl + '"><b>' + msgs.length + '</b><span>mensage' + (msgs.length === 1 ? 'm' : 'ns') + '</span><span class="grow"></span>' + nxSeg('msgf', flt, [['all', 'Todas'], ['new', 'Por ler' + (unr ? ' · ' + unr : '')]], 'Mostrar') + '<button class="sm" data-act="readall" aria-label="Ler tudo"' + (unr ? '' : ' disabled') + '>✓<span> Ler tudo</span></button></div>'; };
    html += rhH('');
    var ci = -1; msgs.forEach(function (x, i) { if (x.id === U.msgSel) ci = i; });
    var navH = ci < 0 ? '' : '<div class="nx-mnav"><button data-act="msgsel" data-id="' + (ci > 0 ? msgs[ci - 1].id : '') + '"' + (ci > 0 ? '' : ' disabled') + ' aria-label="Mensagem mais recente">‹</button><span>' + (ci + 1) + '/' + msgs.length + '</span><button data-act="msgsel" data-id="' + (ci < msgs.length - 1 ? msgs[ci + 1].id : '') + '"' + (ci < msgs.length - 1 ? '' : ' disabled') + ' aria-label="Mensagem mais antiga">›</button></div>';
    var list = msgs.length ? '<div class="nx-msgs" role="list">' + msgs.map(function (x, i) {
      return '<div class="nx-msg tapc' + (x.id === U.msgSel ? ' on' : '') + (x.read ? '' : ' new') + '" data-act="msg" data-id="' + x.id + '" role="button" tabindex="0" style="--d:' + Math.min(i, 12) + '"><i aria-hidden="true">' + msgIc(x) + '</i><span><b>' + esc(x.t) + '</b><small>' + G.msgDate(x) + '</small></span>' + (x.read ? '' : '<em aria-label="Por ler"></em>') + '</div>';
    }).join('') + '</div>' : nxEmpty(flt === 'new' ? '✅' : '✉️', flt === 'new' ? 'Nada por ler' : 'Sem mensagens', flt === 'new' ? 'Já leste tudo. Escolhe Todas para veres as antigas.' : 'As notícias do clube aparecem aqui.', flt === 'new' ? '<button data-act="msgf" data-k="all">Ver todas</button>' : '');
    var rd = '';
    if (cur) {
      var tg = msgTarget(cur);
      rd = '<header class="nx-mh"><i aria-hidden="true">' + msgIc(cur) + '</i><div><h3>' + esc(cur.t) + '</h3><small>' + G.msgDate(cur) + '</small></div>' + navH + '</header><div class="nx-mb">' + cur.b + '</div>';
      if (cur.rv != null) { var rp = S().players[cur.rv]; if (rp && rp.rq && rp.club === myClub().id) rd += '<div class="nx-acts"><button class="pri" data-act="rvopen" data-p="' + rp.id + '">🔍 Descobrir raridade</button><button data-act="player" data-p="' + rp.id + '">Ver ficha</button></div>'; else if (rp) rd += '<p class="nx-sub">Raridade já descoberta: <b>' + G.RAR[G.rarOf(rp)].n + '</b>.</p>'; }
      if (cur.offer) { var o = S().offers.filter(function (x) { return x.id === cur.offer; })[0]; rd += o ? '<div class="nx-db">' + offerBlock(o) + '</div>' : ''; }
      if (tg && !cur.offer) rd += '<div class="nx-acts nx-mgo"><button data-act="msg" data-id="' + cur.id + '">' + (MSG_IC[tg[0]] || '') + ' Abrir ' + (MSG_TN[tg[0]] || '') + ' ›</button></div>';
    } else rd = nxEmpty('📭', 'Nenhuma mensagem aberta', 'Toca numa mensagem da lista para a leres.');
    html += '<div class="nx-inbox"><section class="nx-card nx-ml" style="--d:1">' + rhH(' nx-rh-in') + list + '</section><section class="nx-card nx-mr2" id="msgread" style="--d:2">' + rd + '</section></div></div>';
    m.innerHTML = html;
  }
  function posIn(cid) { var c = club(cid); var t = G.standings(c.lg, c.grp); for (var i = 0; i < t.length; i++) if (t[i].id === cid) return i + 1; return '-'; }

  // ---------- plantel ----------
  // raridade: gema colorida (ou ? se ainda não foi descoberta)
  function rarI(p) { var r = G.rarOf(p); return G.rarKnown(p, H() ? H().club : -1) ? r : -1; }
  function gem(p) { return ''; }
  // v64: jovem do meu clube com a raridade ainda escondida e sem botão (o momento ainda não chegou): o que falta
  function rvWait(p) { var h = H(); return !!h && p.club === h.club && p.yth && !p.rq && rarI(p) < 0; }
  function rvNeed(p) {
    var g = (p.ap || 0) + (p.ya || 0), jun = G.escOf(p) === G.JUN;
    if (g >= 5 || p.age >= 19) return { g: Math.min(g, 5), short: 'esta semana', txt: 'Já chegou o momento: o botão Descobrir raridade aparece no fim desta semana' };
    if (!jun) return { g: g, short: 'nos Juniores', txt: 'Descobre-se quando fizer 5 jogos numa época pelos Juniores, ou aos 19 anos' };
    var f = 5 - g;
    return { g: g, short: g + '/5 jogos', txt: 'Falta' + (f > 1 ? 'm ' : ' ') + f + ' jogo' + (f > 1 ? 's' : '') + ' esta época (Juniores ou equipa principal), ou fazer 19 anos' };
  }
  function rvWaitBtn(p) { var n = rvNeed(p); return ' <button class="sm rvw" data-act="rvwhy" data-p="' + p.id + '" title="' + esc(n.txt) + '">🔒 Raridade · ' + n.short + '</button>'; }
  var ROM = ['', 'I', 'II', 'III'];
  function talList(p) { var hid = p.thid || []; return Object.keys(p.tal || {}).filter(function (k) { return hid.indexOf(k) < 0; }); }
  function talIcons(p) { return talList(p).map(function (k) { var T = G.TAL[k]; return '<i class="tali' + (T.r ? ' rare' : '') + '" title="' + T.n + ' ' + ROM[p.tal[k]] + ': ' + T.d + '">' + T.i + '</i>'; }).join(''); }
  function talHtml(p, mine) {
    var a = talList(p).map(function (k) { var T = G.TAL[k], lv = p.tal[k]; return '<span class="talc' + (T.r ? ' rare' : '') + ' l' + lv + '" title="' + esc(T.d) + '">' + T.i + ' ' + T.n + ' <b>' + ROM[lv] + '</b></span>'; });
    if (mine && p.thid && p.thid.length) a.push('<span class="talc hid" title="Joga mais para o descobrir">💎 Talento raro por descobrir</span>');
    return a.length ? '<div class="tals">' + a.join('') + '</div>' : '';
  }
  function playerRow(p, opts) {
    opts = opts || {};
    var st = (p.sus > 0 ? ' <span class="susb" title="' + esc(p.susWhy || 'Suspenso') + ': falta(m) ' + p.sus + ' jogo' + (p.sus === 1 ? '' : 's') + '">🟥 ' + p.sus + '</span>' : '') + (p.inj ? ' <span title="' + esc(p.injT || 'Lesionado') + ' (' + p.inj + ' sem.)">🚑</span>' : '') + (p.rust > 0 ? ' <span title="A recuperar o ritmo (' + p.rust + ' sem.)">🐢</span>' : '') + (p.call === S().week ? ' <span title="Convocado pela seleção">✈️</span>' : '') + (p.sus ? ' <span title="Castigado">🟥</span>' : '') + (p.trial ? ' <span class="chip" title="À experiência">🧪</span>' : '') + (p.listed ? ' <span title="Na lista de transferências" class="acc">✱</span>' : '') + (p.cy <= S().season ? ' <span title="Contrato a terminar" class="loss">✎</span>' : '') + (p.yth ? ' <span class="chip" title="Equipa jovem">J</span>' : '') + (p.own >= 0 ? ' <span class="chip" title="Emprestado">E</span>' : '') + (H().watch && H().watch.indexOf(p.id) >= 0 ? ' <span class="acc" title="Observado">👁</span>' : '');
    var mine = p.club === H().club;
    return '<tr class="click" data-act="player" data-p="' + p.id + '"><td>' + posTag(p.pos) + '</td><td><span class="avr">' + avFor(p, 26) + '</span>' + gem(p) + '<b>' + esc(G.fullName(p)) + '</b>' + talIcons(p) + st + (opts.club ? '<span class="clsub">' + (p.club >= 0 ? esc(club(p.club).name) : 'Livre') + '</span>' : '') + '</td><td class="n">' + p.age + '</td>' + (opts.sq ? '' : '<td>' + flag(p.nat) + '</td>') +
      (opts.club ? '<td>' + cname(p.club) + '</td>' : '') +
      '<td class="n q">' + q(p) + '</td><td>' + starStr(G.starsPA(p, H().club)) + '</td>' +
      (opts.club ? '' : '<td class="n">' + Math.round(p.fit) + '%</td><td class="n">' + Math.round(p.mor) + '</td><td class="n">' + p.ap + '</td><td class="n">' + p.g + '</td>' + (opts.sq ? '<td class="n">' + (p.as || 0) + '</td>' : '') + '<td class="n">' + (p.ap ? (p.rt / p.ap).toFixed(1) : '-') + '</td>') +
      (opts.sq ? '' : '<td class="n">' + money(p.val) + '</td>') + (opts.club || opts.sq ? '' : '<td class="n">' + money(p.wage) + '</td><td class="n">' + (p.cy + 1) + '</td>') + '</tr>';
  }
  // v105: linha da tabela do Plantel no modo Contrato (nacionalidade, valor, salário, contrato, cláusula, estatuto, prémios)
  function sqRowC(p) {
    var left = ctLeft(p), tg = (p.sus > 0 ? ' 🟥' : '') + (p.inj ? ' 🚑' : '') + (p.trial ? ' 🧪' : '') + (p.listed ? ' <span class="acc" title="Na lista de transferências">✱</span>' : '') + (p.own >= 0 ? ' <span class="chip" title="Emprestado">E</span>' : '') + (p.yth ? ' <span class="chip" title="Equipa jovem">J</span>' : '');
    var bon = (p.ab ? money(p.ab) + '/jogo' : '') + (p.ab && p.gb ? ' · ' : '') + (p.gb ? money(p.gb) + '/golo' : '');
    return '<tr class="click" data-act="player" data-p="' + p.id + '"><td>' + posTag(p.pos) + '</td><td><span class="avr">' + avFor(p, 26) + '</span>' + gem(p) + '<b>' + esc(G.fullName(p)) + '</b>' + tg + '</td>' +
      '<td class="n"><b class="gold">' + money(p.wage) + '</b></td>' +
      '<td class="n' + (left && left.warn ? ' loss' : '') + '" title="' + (left ? 'Falta ' + esc(left.txt) : '') + '">' + (p.cy + 1) + (left ? '<small class="dim"> · ' + esc(left.txt) + '</small>' : '') + '</td><td class="n">' + money(p.val) + '</td>' +
      '<td class="nat">' + flagH(p.nat, 1) + '</td><td class="n">' + p.age + '</td><td class="n q">' + q(p) + '</td>' +
      '<td class="n">' + (p.rc ? money(p.rc) : '<span class="dim">—</span>') + '</td><td>' + (p.role ? esc(G.ROLE_PT[p.role] || '') : '<span class="dim">—</span>') + '</td><td>' + (bon || '<span class="dim">—</span>') + '</td></tr>';
  }
  // v67: Plantel com o estilo nx-* (cartões por posição ou tabela; filtros rápidos; ordenar)
  var SQ_MORE = [['pos', 'Posição'], ['name', 'Nome'], ['age', 'Idade'], ['ca', 'Qualidade'], ['pa', 'Potencial'], ['fit', 'Forma'], ['mor', 'Moral'], ['ap', 'Jogos'], ['g', 'Golos'], ['rt', 'Nota'], ['val', 'Valor'], ['wage', 'Salário'], ['cy', 'Contrato'], ['nat', 'Nacionalidade'], ['as', 'Assistências'], ['rc', 'Cláusula']];
  var SQ_CHIP = [['out', 'Indisponíveis', '🚑'], ['exp', 'Fim de contrato', '✎'], ['lst', 'Listados', '✱'], ['yth', 'Jovens', '🎓']];
  var SQ_GRP = [['GK', 'Guarda-redes', '🧤'], ['DEF', 'Defesas', '🧱'], ['MID', 'Médios', '⚖️'], ['ATT', 'Avançados', '⚽']];
  function sqLine(p) { var G4 = { GK: 'GK', DL: 'DEF', DC: 'DEF', DR: 'DEF', HM: 'MID', ML: 'MID', MC: 'MID', MR: 'MID', WL: 'ATT', AM: 'MID', WR: 'ATT', ST: 'ATT' }; return G4[p.pos] || 'MID'; }
  function sqTags(p, xi, sb) {
    var t = [];
    if (xi) t.push(['● Titular', 'free']); else if (sb) t.push(['Banco', '']);
    if (p.inj) t.push(['🚑 ' + esc(p.injT || 'Lesionado') + ' · ' + p.inj + ' sem.', 'bad']);
    if (p.sus > 0) t.push(['🟥 Castigado · ' + p.sus + ' jogo' + (p.sus > 1 ? 's' : ''), 'bad']);
    if (p.rust > 0) t.push(['🐢 Ritmo · ' + p.rust + ' sem.', 'warn']);
    if (p.call === S().week) t.push(['✈️ Seleção', 'watch']);
    if (p.trial) t.push(['🧪 À experiência', '']);
    if (p.listed) t.push(['✱ Listado', 'list']);
    if (p.cy <= S().season) t.push(['✎ Fim de contrato', 'warn']);
    if (p.yth) t.push(['🎓 Jovem', '']);
    if (p.own >= 0) t.push(['🔄 Emprestado', 'watch']);
    var lk = G.sellLock && G.sellLock(p); if (lk > 0) t.push(['🔒 ' + lk + ' sem.', '']);
    return t.map(function (x) { return '<span class="nx-tag ' + x[1] + '">' + x[0] + '</span>'; }).join('');
  }
  function sqCard(p, i, xi, sb) {
    var r = rarI(p), fit = Math.round(p.fit), mor = Math.round(p.mor), nt = p.ap ? (p.rt / p.ap).toFixed(1) : '–';
    return '<div class="nx-pc nx-sq tapc' + (r >= 0 ? ' rr' + r + ' rk' : '') + (p.inj || p.sus > 0 ? ' out' : '') + '" data-act="player" data-p="' + p.id + '" role="button" tabindex="0" style="--d:' + Math.min(i, 12) + '" aria-label="' + esc(G.fullName(p)) + ', ' + G.POS_PT[p.pos] + ', ' + p.age + ' anos, qualidade ' + q(p) + '">' +
      '<span class="nx-av">' + avFor(p, 46) + '</span>' +
      '<span class="nx-pm"><b class="nx-pn">' + esc(G.fullName(p)) + talIcons(p) + '</b>' +
      '<span class="nx-ps">' + posTag(p.pos) + '<span>' + p.age + ' anos</span><span>' + flagH(p.nat, 1) + '</span></span>' +
      '<span class="nx-st"><span class="nx-mt" title="Forma ' + fit + '%"><i style="--v:' + fit + '%" class="' + (fit < 70 ? 'lo' : fit < 85 ? 'md' : '') + '"></i><small>⚡' + fit + '%</small></span><span class="nx-mt" title="Moral ' + mor + '"><i style="--v:' + mor + '%" class="' + (mor < 45 ? 'lo' : mor < 65 ? 'md' : '') + '"></i><small>🙂' + mor + '</small></span></span>' +
      '<span class="nx-tags">' + sqTags(p, xi, sb) + '</span></span>' +
      '<span class="nx-pr"><span class="nx-q"><b>' + q(p) + '</b><small>QUAL.</small></span>' + starStr(G.starsPA(p, H().club)) + '<span class="nx-val">' + money(p.val) + '</span></span>' +
      '<span class="nx-sl"><span><small>J</small><b>' + p.ap + '</b></span><span><small>G</small><b>' + p.g + '</b></span><span><small>A</small><b>' + (p.as || 0) + '</b></span><span><small>Nota</small><b>' + nt + '</b></span><span title="Salário por semana"><small>Sal./sem</small><b>' + money(p.wage) + '</b></span><span title="Contrato até"><small>Até</small><b>' + (p.cy + 1) + '</b></span></span></div>';
  }
  function tabSquad(m) {
    var c = myClub(), all = G.squad(c.id).slice(), key = U.sqSort || 'pos', F = U.sqF || {}, view = U.sqView || 'cards', cols = U.sqCols === 'ct' ? 'ct' : 'game';
    var xiSet = {}, sbSet = {}; c.tac.xi.forEach(function (id) { xiSet[id] = 1; }); (c.tac.subs || []).forEach(function (id) { sbSet[id] = 1; });
    var tst = { out: function (p) { return p.inj > 0 || p.sus > 0; }, exp: function (p) { return p.cy <= S().season; }, lst: function (p) { return !!p.listed; }, yth: function (p) { return !!p.yth; } };
    var sq = all.filter(function (p) { for (var k in tst) if (F[k] && !tst[k](p)) return false; return true; });
    sq.sort(function (a, b) {
      if (key === 'pos') return POSORD[a.pos] - POSORD[b.pos] || b.ca - a.ca;
      if (key === 'name') return a.ln.localeCompare(b.ln);
      if (key === 'rt') return (b.ap ? b.rt / b.ap : 0) - (a.ap ? a.rt / a.ap : 0);
      if (key === 'nat') return String(a.nat).localeCompare(String(b.nat)) || b.ca - a.ca;
      if (key === 'role') return G.ROLE_ORD.indexOf(b.role || '') - G.ROLE_ORD.indexOf(a.role || '');
      return (key === 'age' || key === 'cy' ? a[key] - b[key] : (b[key] || 0) - (a[key] || 0));
    });
    if (U.sqDir) sq.reverse();
    var sqn = { all: sq.length }; SQ_GRP.forEach(function (g) { sqn[g[0]] = sq.filter(function (p) { return sqLine(p) === g[0]; }).length; });
    var psub = subTab('sqSub', 'all', [['all'], ['GK'], ['DEF'], ['MID'], ['ATT']]);
    if (psub !== 'all') sq = sq.filter(function (p) { return sqLine(p) === psub; });
    var out = all.filter(tst.out).length, nf = SQ_CHIP.filter(function (x) { return F[x[0]]; }).length;
    var avgF = all.length ? Math.round(all.reduce(function (a, p) { return a + p.fit; }, 0) / all.length) : 0;
    var html = '<div class="nx nx-sqd">' + nxHead('👥', 'Plantel', esc(c.name) + ' · forma média ' + avgF + '%', out ? nxPill('<i></i>' + out + ' indisponíve' + (out > 1 ? 'is' : 'l'), 'off') : nxPill('<i></i>Todos disponíveis', 'on'),
        nxKpi('👥', 'Jogadores', all.length) + nxKpi('🧾', 'Salários/sem', money(G.wageBill(c.id)), 'gold') + nxKpi('🚑', 'Indisponíveis', out, out ? 'hot' : ''));
    html += '<div class="sqbar"><section class="nx-card nx-tools" style="--d:0"><div class="nx-chips" role="group" aria-label="Filtros rápidos">' + SQ_CHIP.map(function (x) { return nxChip('sqchip', x[0], !!F[x[0]], x[1], x[2]); }).join('') + '</div>' +
      '</section>';
    html += nxTabs('sqsub', psub, [['all', 'Todos', '👥', 0], ['GK', 'GR', '🧤', 0], ['DEF', 'DEF', '🧱', 0], ['MID', 'MED', '⚖️', 0], ['ATT', 'AVA', '⚽', 0]]).replace('class="nx-tabs"', 'class="nx-tabs t5"').replace(/<span>(Todos|GR|DEF|MED|AVA)<\/span>/g, function (x, n) { var k = { Todos: 'all', GR: 'GK', DEF: 'DEF', MED: 'MID', AVA: 'ATT' }[n]; return '<span>' + n + ' · ' + sqn[k] + '</span>'; }) + '</div>';
    html += '<div class="nx-rh"><b>' + sq.length + '</b><span>jogador' + (sq.length === 1 ? '' : 'es') + (nf || psub !== 'all' ? ' de ' + all.length : '') + '</span>' + (nf ? '<button class="nx-clear" data-act="sqclear">✕ Limpar filtros</button>' : '') + '<span class="grow"></span><label class="nx-sort"><span>↕️</span><select id="sqsel" aria-label="Ordenar por">' + SQ_MORE.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === key ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>' + nxSeg('sqview', view, [['cards', '🃏 Cartões'], ['table', '📋 Tabela']], 'Ver como') + (view === 'table' ? nxSeg('sqcols', cols, [['game', '⚽ Jogo'], ['ct', '📄 Contrato']], 'Indicadores da tabela') : '') + '</div>';
    if (!sq.length) html += nxCard(nxEmpty('🔍', 'Nenhum jogador com estes filtros', 'Tira um filtro para veres o resto do plantel.', '<button data-act="sqclear">✕ Limpar filtros</button>'));
    else if (view === 'table') {
      var head = cols === 'ct' ? [['pos', 'Pos'], ['name', 'Nome'], ['wage', 'Sal./sem.'], ['cy', 'Contrato até'], ['val', 'Valor'], ['nat', 'Nac.'], ['age', 'Idade'], ['ca', 'Qual.'], ['rc', 'Cláusula'], ['role', 'Estatuto'], ['', 'Prémios']]
        : [['pos', 'Pos'], ['name', 'Nome'], ['age', 'Idade'], ['ca', 'Qual.'], ['pa', 'Potencial'], ['fit', 'Forma'], ['mor', 'Moral'], ['ap', 'J'], ['g', 'G'], ['as', 'A'], ['rt', 'Nota']];
      html += nxCard('<div class="tbl-wrap"><table><tr>' + head.map(function (h) { return '<th class="s' + (['age', 'ca', 'fit', 'mor', 'ap', 'g', 'as', 'rt', 'val', 'wage', 'cy', 'rc'].indexOf(h[0]) >= 0 ? ' n' : '') + (h[0] && h[0] === key ? ' on' : '') + '" data-act="sqsort" data-k="' + h[0] + '"' + (h[0] && h[0] === key ? ' data-sd="' + (U.sqDir ? 'd' : 'a') + '"' : '') + '>' + h[1] + '</th>'; }).join('') + '</tr>' +
        sq.map(function (p) { return cols === 'ct' ? sqRowC(p) : playerRow(p, { sq: 1 }); }).join('') + '</table></div>', { cls: 'nx-tblc', d: 1 });
    } else if (key === 'pos') {
      var i = 0;
      SQ_GRP.forEach(function (g, gi) { var L = sq.filter(function (p) { return sqLine(p) === g[0]; }); if (!L.length) return;
        html += nxCard('<div class="nx-grid">' + L.map(function (p) { return sqCard(p, i++, xiSet[p.id], sbSet[p.id]); }).join('') + '</div>', { t: g[1], ic: g[2], n: L.length, d: gi + 1, cls: 'nx-grp' }); });
    } else html += '<div class="nx-grid">' + sq.map(function (p, i) { return sqCard(p, i, xiSet[p.id], sbSet[p.id]); }).join('') + '</div>';
    html += '</div>';
    m.innerHTML = html;
    var ss = $('#sqsel'); if (ss) ss.onchange = function () { U.sqSort = ss.value; U.sqDir = 0; render(); };
  }

  // ---------- academia (escalões jovens) ----------
  function scoutPanel() {
    var c = myClub(), h = H(), n = G.scoutSlots(c), regs = G.scoutRegions(); h.scouts = h.scouts || []; h.sreports = h.sreports || [];
    var opts = function (cur) { var out = '<option value="">— escolher cidade —</option>', last = ''; regs.forEach(function (r) { if (r.g !== last) { if (last) out += '</optgroup>'; out += '<optgroup label="' + G.SC_GROUPS[r.g] + '">'; last = r.g; } out += '<option value="' + r.id + '"' + (cur === r.id ? ' selected' : '') + '>' + esc(r.n) + '</option>'; }); return out + '</optgroup>'; };
    var fo = function (cur) { return [['', 'Qualquer posição'], ['GK', 'Guarda-redes'], ['DEF', 'Defesas'], ['MID', 'Médios'], ['ATT', 'Avançados']].map(function (x) { return '<option value="' + x[0] + '"' + (cur === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join(''); };
    var rows = '';
    for (var i = 0; i < n; i++) {
      var s = h.scouts[i], rg = s && G.regionById(s.r);
      rows += '<div class="row scr"><b>Olheiro ' + (i + 1) + '</b>' + (s && rg ? '<span class="grow">🔭 em <b class="acc">' + esc(rg.n) + '</b> · ' + ({ '': 'qualquer posição', GK: 'guarda-redes', DEF: 'defesas', MID: 'médios', ATT: 'avançados' }[s.f || '']) + ' · ' + money(G.scoutCost(c, rg)) + '/mês</span><button class="sm" data-act="screcall" data-i="' + i + '">Chamar de volta</button>' :
        '<select id="scc' + i + '">' + opts('') + '</select><select id="scf' + i + '">' + fo('') + '</select><button class="pri sm" data-act="scsend" data-i="' + i + '">Enviar</button>') + '</div>';
    }
    var rep = h.sreports[0], items = rep ? rep.items.filter(function (x) { var p = S().players[x.pid]; return p && p.club < 0 && p.pros; }) : [];
    var list = rep ? (items.length ? '<div class="tbl-wrap"><table><tr><th>Pos</th><th>Nome</th><th class="n">Idade</th><th>Cidade</th><th>Vem de</th><th class="n">Qual.</th><th>Potencial</th><th class="n">Luvas</th><th></th></tr>' + items.map(function (x) {
      var p = S().players[x.pid];
      return '<tr class="click" data-act="player" data-p="' + p.id + '"><td>' + posTag(p.pos) + '</td><td><span class="avr">' + avFor(p, 26) + '</span><b>' + esc(G.fullName(p)) + '</b></td><td class="n">' + p.age + '</td><td>' + esc(x.city) + '</td><td class="dim">' + esc(x.src) + '</td><td class="n dim" title="A qualidade só se vê depois de contratar">?</td><td>' + starStr(G.stars(p.pros.est)) + '</td><td class="n">' + money(G.prospectFee(p)) + '</td><td class="nw"><button class="pri sm" data-act="prosign" data-p="' + p.id + '">Contratar</button> <button class="sm" data-act="prodis" data-p="' + p.id + '">Dispensar</button></td></tr>';
    }).join('') + '</table></div><p class="dim">Disponíveis até ' + Math.max(0, items.reduce(function (m, x) { return Math.max(m, S().players[x.pid].pros.until); }, 0) - G.nowT()) + ' semana(s). Quem não contratares é apanhado por outros clubes.</p>' : '<p class="dim">Todos os jovens da última lista já foram decididos ou expiraram.</p>') : '<p class="dim">Ainda não chegou nenhuma lista. Envia um olheiro a uma cidade: ele visita clubes e escolas e entrega uma lista de três em três meses (a cada 12 semanas).</p>';
    return '<div class="panel"><div class="row"><h2 class="grow">🔭 Olheiros das camadas jovens · ' + n + ' disponível(eis)</h2><span class="dim">Cada olheiro traz 2 jovens de três em três meses, de um escalão aberto ao acaso. Próximos jogadores em ' + G.scoutRest() + ' semana(s). Melhora a rede de olheiros (Mercado → Olheiros) para teres mais olheiros e jovens melhores</span></div>' + rows + '</div>' +
      '<div class="panel"><div class="row"><h2 class="grow">Lista trimestral' + (rep ? ' · ' + rep.s + ' s.' + rep.w : '') + '</h2></div>' + list + '</div>';
  }
  // ---------- direção e equipa técnica ----------
  function boardView(c, B) { // v103: o que a direção acha que tem de melhorar (mesmos dados que a confiança usa)
    var K = G.boardCalc(c, B), P = B.pres, conf = Math.round(B.conf), L = B.last, f1 = function (x) { return (x > 0 ? '+' : '') + x.toFixed(1).replace('.', ','); }, it = [], st = S();
    var ord = function (n) { return n + 'º'; };
    it.push(K.ok ? ['ok', 'Resultados', 'Estás em ' + ord(K.rank) + ' e o objetivo (' + K.obj.txt.toLowerCase() + ') pede o ' + ord(K.pos) + ' lugar ou melhor. A direção está contente com a posição.']
      : ['bad', 'Resultados', 'Estás em ' + ord(K.rank) + ' e o objetivo (' + K.obj.txt.toLowerCase() + ') pede o ' + ord(K.pos) + ' lugar ou melhor. Tens de subir ' + (K.rank - K.pos) + ' lugar(es) na tabela.']);
    it.push(c.bal < 0 ? ['bad', 'Finanças', 'O saldo está negativo (' + money(c.bal) + '). Este presidente ' + (P.fin >= 12 ? 'é muito rigoroso' : P.fin >= 8 ? 'é exigente' : 'é tolerante') + ' com as contas (rigor ' + P.fin + '): custa ' + f1(-K.dFin).replace('+', '') + '% por semana. Vende, poupa ou pede verba.']
      : K.wr && K.wr.bad ? ['bad', 'Finanças', 'A folha salarial (' + money(K.wr.bill) + '/semana) passa de 85% da receita estimada (' + money(K.wr.rev) + '/semana) e a caixa não chega para um ano de salários: custa ' + f1(-K.dFin).replace('+', '') + '% por semana. Vende, poupa ou renegoceia.']
      : ['ok', 'Finanças', 'O saldo é positivo (' + money(c.bal) + '). Sem penalização.']);
    if (st.week < 5) it.push(['', 'Avaliação semanal', 'A direção só começa a avaliar o teu trabalho a partir da semana 5 da época.']);
    else it.push([K.d >= 0 ? 'ok' : 'bad', 'Esta semana', 'A confiança deve mudar ' + f1(K.d) + '% por semana (resultados ' + f1(K.dRes) + (K.dFin ? ', finanças ' + f1(K.dFin) : '') + ').' + (L && L.s === st.season ? ' Na última semana mudou ' + f1(L.dRes + L.dFin) + '%.' : '')]);
    it.push([K.ok ? 'ok' : 'bad', 'Fim da época', K.ok ? 'Se a época acabasse hoje, o objetivo estaria cumprido: +12% de confiança.' : 'Se a época acabasse hoje, o objetivo estaria falhado: −14% de confiança' + (conf - 14 < 12 ? ' e serias despedido.' : '.')]);
    if (B.askS === st.season) it.push(['', 'Pedidos', 'Já pediste verba esta época: custou 14% de confiança.']);
    var FM = G.fmInfo(c, B);
    if (!FM.open) it.push(['', 'Formação e academia', 'A academia ainda está bloqueada (abre no nível 3 de treinador). Quando abrir, a direção passa a propor objetivos de formação e a confiança também depende deles.']);
    else if (!FM.l.length) it.push(['', 'Formação e academia', 'Este ano a direção não pede nada à formação (sem juniores, sem lugares livres e academia no nível máximo). Não há bónus nem penalização.']);
    else {
      FM.l.forEach(function (x) { it.push([x.d ? 'ok' : x.late ? 'bad' : '', '🎓 ' + x.txt, x.v + '/' + x.n + (x.d ? '. Cumprido: +2% já dado e +2% no fim da época.' : x.v > 0 ? '. Se a época acabasse hoje: ' + f1(x.end) + '% de confiança.' : '. Ainda nada. ' + (x.late ? 'A meio da época já custou 1%; ' : 'Se não fizeres nada a direção tira 1% a meio da época e ') + (x.late ? 'se acabar assim: ' : 'no fim: ') + f1(x.end) + '%.'), Math.min(1, x.v / x.n)]); });
      it.push([FM.end >= 0 ? 'ok' : 'bad', 'Formação no fim da época', 'Se a época acabasse hoje, a formação mudaria a confiança em ' + f1(FM.end) + '%. Esta variação soma-se à dos resultados e das finanças.']);
    }
    var hs = (B.hist || []).slice(-6).reverse();
    var main = conf >= 60 ? 'A direção está satisfeita. Mantém a posição e as contas em ordem.' : K.ok && c.bal >= 0 ? 'A confiança está baixa mas já só pode subir: tens a posição pedida e o saldo positivo. Aguenta o ritmo e ela recupera ' + f1(K.d) + '% por semana.' : !K.ok ? 'O que mais pesa é a posição: estás abaixo do objetivo.' : 'O que mais pesa são as finanças: o saldo está negativo.';
    return '<div class="panel bdv"><h3>🗣️ O que a direção acha</h3><p><b>' + main + '</b></p><ul class="bdl">' + it.map(function (x) { return '<li><span class="' + (x[0] === 'ok' ? 'win' : x[0] === 'bad' ? 'loss' : 'dim') + '">' + (x[0] === 'ok' ? '✔' : x[0] === 'bad' ? '✖' : 'ℹ') + '</span> <b>' + x[1] + ':</b> ' + esc(x[2]) + (x[3] != null ? '<div class="fmb"><i style="width:' + Math.round(x[3] * 100) + '%"></i></div>' : '') + '</li>'; }).join('') + '</ul>' + (hs.length ? '<h4>Últimas variações</h4><ul class="bdl">' + hs.map(function (x) { return '<li><span class="' + (x.d >= 0 ? 'win' : 'loss') + '">' + f1(x.d) + '%</span> ' + esc(x.t) + ' <span class="dim">· época ' + x.s + ', sem. ' + x.w + '</span></li>'; }).join('') + '</ul>' : '') + '</div>';
  }
  function fmLines(c, B) { // v104: objetivos de formação da direção (resumo; o detalhe está em "O que a direção acha")
    var FM = G.fmInfo(c, B); if (!FM.open) return '<p class="dim">🎓 Formação: a academia ainda está bloqueada, por isso a direção não pede nada.</p>'; if (!FM.l.length) return '<p class="dim">🎓 Formação: este ano a direção não pede nada.</p>';
    return '<div class="fmo"><b>🎓 Formação:</b>' + FM.l.map(function (x) { return '<div class="fmr' + (x.d ? ' ok' : x.late ? ' bad' : '') + '"><span>' + (x.d ? '✔ ' : '') + esc(x.txt) + '</span><b>' + x.v + '/' + x.n + '</b></div>'; }).join('') + '</div>';
  }
  function tabBoard(m) {
    var c = myClub(), h = H(); G.ensureBoard(h); var B = h.board, P = B.pres, obj = c._obj || G.objective(c), conf = Math.round(B.conf);
    var cc = conf >= 60 ? 'win' : conf >= 30 ? 'acc' : 'loss', lbl = conf >= 80 ? 'Muito satisfeita' : conf >= 60 ? 'Satisfeita' : conf >= 40 ? 'Neutra' : conf >= 20 ? 'Preocupada' : 'À beira de te despedir';
    var askWhy = B.askS === S().season ? 'Já pediste esta época' : conf < 45 ? 'Precisas de 45% de confiança' : '', amt = Math.round(c.tv * (8 + P.amb * 0.5) / 1e4) * 1e4;
    var roles = G.STAFF_ORDER.map(function (r) {
      var R = G.STAFF_ROLES[r], s = c.staff && c.staff[r];
      return '<tr><td>' + R.ic + '</td><td><b>' + R.n + '</b><div class="dim sm">' + R.d + '</div></td>' +
        (s ? '<td>' + esc(G.stfName(s)) + '<div class="dim sm">' + s.age + ' anos · ' + flag(s.nat) + '</div></td><td><span class="stb"><i class="abar"><u class="' + acls(s.ab) + '" style="width:' + s.ab * 5 + '%"></u></i><b class="' + acls(s.ab) + '">' + s.ab + '</b></span></td><td class="n">' + money(s.w) + '</td>' :
          '<td class="dim">Vago</td><td class="dim">—</td><td class="n dim">—</td>') +
        '<td class="nw"><button class="sm' + (U.stfRole === r ? ' on' : '') + '" data-act="stfrole" data-r="' + r + '">' + (s ? 'Substituir' : 'Procurar') + '</button>' + (s ? ' <button class="sm bad" data-act="stffire" data-r="' + r + '">Despedir</button>' : '') + '</td></tr>';
    }).join('');
    var all = [], filt = U.stfRole || '';
    G.STAFF_ORDER.forEach(function (r) { if (filt && filt !== r) return; (h.stfPool[r] ? h.stfPool[r].l : []).forEach(function (s) { all.push({ r: r, s: s }); }); });
    all.sort(function (a, b) { return b.s.ab - a.s.ab; });
    var cand = '<div class="panel"><div class="row"><h3 class="grow">🔀 Mercado de equipa técnica</h3><select id="stfflt"><option value="">Todos os cargos</option>' + G.STAFF_ORDER.map(function (r) { return '<option value="' + r + '"' + (filt === r ? ' selected' : '') + '>' + G.STAFF_ROLES[r].n + '</option>'; }).join('') + '</select></div>' +
      '<div class="tbl-wrap"><table><tr><th>Cargo</th><th>Nome</th><th class="n">Idade</th><th>Nac</th><th>Nível</th><th>Clube</th><th class="n">Salário/sem.</th><th class="n">Custo total</th><th></th></tr>' +
      all.map(function (x) { var s = x.s, B = G.stfBuy(s, c), R = G.STAFF_ROLES[x.r]; return '<tr><td>' + R.ic + ' ' + R.n + '</td><td><b>' + esc(G.stfName(s)) + '</b></td><td class="n">' + s.age + '</td><td>' + flag(s.nat) + '</td><td><span class="stb"><i class="abar"><u class="' + acls(s.ab) + '" style="width:' + s.ab * 5 + '%"></u></i><b class="' + acls(s.ab) + '">' + s.ab + '</b></span></td><td>' + (s.from >= 0 ? esc(club(s.from).name) : '<span class="dim">Livre</span>') + '</td><td class="n">' + money(B.w) + '</td><td class="n">' + money(B.cost) + '</td><td><button class="pri sm" data-act="stfhire" data-r="' + x.r + '" data-i="' + s.id + '"' + (c.bal < B.cost ? ' disabled' : '') + '>Contratar</button></td></tr>'; }).join('') + '</table></div></div>';
    var bv = boardView(c, B);
    var sub = subTab('bSub', 'dir', [['dir'], ['tec'], ['mkt']]), nvago = G.STAFF_ORDER.filter(function (r) { return !(c.staff && c.staff[r]); }).length;
    var pres = '<div class="panel brd"><div class="row"><div class="pres">🎩</div><div class="grow"><h2>' + esc(G.stfName(P)) + '</h2><div class="dim">Presidente do ' + esc(c.name) + ' · ' + P.age + ' anos · ' + flag(P.nat) + '</div></div></div>' +
      '<div class="confb"><div class="row"><span>Confiança da direção</span><b class="' + cc + ' grow" style="text-align:right">' + conf + '% · ' + lbl + '</b></div><div class="bar"><i style="width:' + conf + '%"></i></div></div>' +
      '<div class="pgrid pgb">' + [['Ambição', P.amb], ['Paciência', P.pat], ['Rigor financeiro', P.fin]].map(function (x) { return '<div class="pq"><span>' + x[0] + '</span><b class="' + acls(x[1]) + '">' + x[1] + '</b></div>'; }).join('') + '</div>' +
      '<p>Objetivo desta época: <b class="acc">' + esc(obj.txt) + '</b></p>' + fmLines(c, B) +
      '<div class="row"><button class="pri" data-act="bask" data-k="cash"' + (askWhy ? ' disabled' : '') + '>Pedir verba para reforços (+' + money(amt) + ')</button></div>' + (askWhy ? '<p class="dim">' + askWhy + '.</p>' : '<p class="dim">Gasta 14% da confiança.</p>') +
      '</div>';
    var tec = '<div class="panel"><h3>Equipa técnica</h3><table class="stf">' + roles + '</table><p class="dim">Custo total da equipa técnica: <b>' + money(G.staffBill(c.id)) + '</b>/semana.</p></div>';
    m.innerHTML = dirBar(sub) + (sub === 'dir' ? '<div class="grid2">' + pres + bv + '</div>' : sub === 'tec' ? tec : cand);
    var sf = $('#stfflt'); if (sf) sf.onchange = function () { U.stfRole = sf.value || null; render(); };
  }
  function ytHist() {
    var L = (S().ythist || []).slice().reverse().slice(0, 14), me = myClub().id;
    if (!L.length) return '<p class="dim">Ainda não terminou nenhum torneio.</p>';
    var won = function (r) { return r.cid === me || (r.co || []).indexOf(me) >= 0; }, mine = (S().ythist || []).filter(won).length;
    return '<p class="dim">Troféus de juniores do clube: <b class="acc">' + mine + '</b></p><div class="tbl-wrap"><table class="nosort"><tr><th>Época</th><th>Torneio</th><th>Campeão</th><th>Melhor Jovem</th><th>Nós</th></tr>' + L.map(function (r) {
      var my = r.r ? r.r[me] : (r.me === me ? r.res : null);
      return '<tr' + (won(r) ? ' class="me"' : '') + '><td>' + r.s + '/' + String(r.s + 1).slice(2) + '</td><td>' + (r.k === 'bai' ? '🏘️ ' : '') + esc(r.n) + '</td><td>' + (won(r) ? '🏆 ' : '') + esc(r.cn) + ' Juniores</td><td>' + (r.mvp ? '<a data-act="player" data-p="' + r.mvp.pid + '">' + esc(r.mvp.n) + '</a> <span class="dim">' + (r.mvp.a ? r.mvp.a + ' anos · ' : '') + esc(r.mvp.cn) + ' Juniores</span>' : '—') + '</td><td class="dim">' + (my ? esc(my) : 'Não jogou') + '</td></tr>';
    }).join('') + '</table></div>';
  }
  function loanPick(pid) {
    var p = S().players[pid]; if (!G.WINDOW(S().week)) { toast('O mercado está fechado. Só podes emprestar com o mercado aberto.', true); return; }
    var o = G.loanOpts(S().turn, pid); if (!o.length) { toast('Nenhum clube quer este jogador por empréstimo neste momento.', true); return; }
    var html = '<div class="ov" data-act="closeov"><div class="modal wide lnm" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h3>Emprestar ' + esc(G.fullName(p)) + '</h3>' +
      '<p class="dim">Escolhe o destino. Fica até ao fim da época.</p>' +
      '<div class="lnl">' + o.map(function (x) { return '<div class="lno"><div class="grow"><b>' + esc(x.n) + '</b><br><span class="dim">' + esc(x.lg) + ' · nível ' + x.lvl + '</span></div><span class="chip r' + x.role + '">' + x.rn + '</span><button class="pri sm" data-act="yloango" data-p="' + pid + '" data-c="' + x.cid + '">Emprestar</button></div>'; }).join('') + '</div></div></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', html);
  }
  // v309: jogos dos escalões à espera de serem vistos ao vivo (Opções > Escalões de formação)
  function lgBanner() {
    if (U.wmode || U.mundo) return '';
    var h = H(); if (!h || !G.featOpen(h, 'youth')) return '';
    var pd = G.ylgPending(h); if (!pd.length) return '';
    return '<div class="ytban"><div class="grow"><b>⚽ Jogos à espera</b> <span class="dim">· se avançares sem os ver, não se jogam</span></div>' + pd.map(function (x) {
      return '<button class="pri sm" data-act="lglive" data-e="' + x.e + '" title="' + esc(x.n + ' contra o ' + x.on + ' · ' + x.t) + '">▶ ' + esc(x.n) + ' vs ' + esc(x.on) + '</button>';
    }).join('') + '</div>';
  }
  function ytBanner() { return lgBanner() + ytBanner0(); }
  function ytBanner0() {
    if (U.wmode) return '';
    if (!G.featOpen(H(), 'youth')) return '';
    var R = G.ytNow(S().turn, true); if (!R) return '';
    return '<div class="ytban"><div class="grow"><b>🏆 ' + esc(R.T.n) + ' · ' + R.rd + '</b> esta semana contra o <b>' + yOpp(club(R.oc), G.JUN) + '</b><br><span class="dim">Futebol de 7 só com juniores. Escolhe os 7 titulares e vê ao vivo, ou simula. A equipa que escolheres joga todo o torneio; se avançares sem jogar, o jogo é simulado com ela.</span></div><button class="pri" data-act="ytplay">▶ Escolher e jogar</button></div>';
  }
  function youthTourPanel() {
    var h = H(), t = h.ytour, s = S().season, w = S().week;
    var next = G.YT.filter(function (T) { return T.w > w; })[0];
    var nxt = next ? next.n + ' · semana ' + next.w : G.YT[0].n + ' · semana ' + G.YT[0].w + ' (próxima época)';
    var cur = t && t.s === s ? '<div class="yt"><b>' + esc(t.n) + '</b>' + (t.champ ? ' <span class="chip win">🏆 Campeões</span>' : t.alive ? ' <span class="chip">em jogo</span>' : ' <span class="chip">eliminados</span>') + '<table>' + t.log.map(function (r) { return '<tr><td class="dim">' + r.rd + '</td><td>' + yOpp(r.opp, G.JUN) + '</td><td class="n"><b class="' + (r.win ? 'win' : 'loss') + '">' + r.gf + '–' + r.ga + (r.pen != null ? (r.pen ? ' (g.p.)' : ' (perd. g.p.)') : '') + '</b></td></tr>'; }).join('') + '</table></div>' : '<p class="dim">Sem torneio em curso.</p>';
    return ytBanner() + '<div class="grid2"><div class="panel"><div class="row"><h3 class="grow">🏆 Torneios de juniores</h3></div><p class="dim">Cada jogo e torneio dá pontos de evolução <b>a cada jogador</b>, conforme as exibições dele (golos, assistências, nota). Gasta-os na ficha do próprio jovem para subir a qualidade ou o potencial. Próximo: ' + esc(nxt) + '.</p>' + cur + '</div>' +
      '<div class="panel"><h3>📜 Histórico dos torneios</h3>' + ytHist() + '</div>' +
      '</div>';
  }
  // ---------- balneário ----------
  function tabDress(m) {
    var c = myClub(), h = H(), cap = G.captainOf(h), sq = G.squad(c.id).filter(function (p) { return !p.yth && (p.own < 0 || p.own === c.id); });
    var cands = sq.slice().sort(function (a, b) { return G.ldrOf(b) - G.ldrOf(a); }).slice(0, 6), capOk = !cap || G.capCanChange(h);
    var avgM = sq.length ? sq.reduce(function (t, p) { return t + p.mor; }, 0) / sq.length : 70;
    var reqs = (h.reqs || []).filter(function (r) { return r.st === 'open'; });
    var natG = {}; sq.forEach(function (p) { (natG[p.nat] = natG[p.nat] || []).push(p); });
    var groups = Object.keys(natG).filter(function (n) { return natG[n].length >= 3; }).map(function (n) { var l = natG[n]; return { n: n, c: l.length, m: l.reduce(function (t, p) { return t + p.mor; }, 0) / l.length, ps: l }; }).sort(function (a, b) { return b.c - a.c; });
    var mood = sq.slice().sort(function (a, b) { return a.mor - b.mor; }).slice(0, 12);
    var mc = function (v) { return v >= 75 ? 'win' : v >= 55 ? 'acc' : 'loss'; };
    m.innerHTML = '<div class="grid2"><div class="panel"><div class="row"><h3 class="grow">🧢 Capitão</h3><span class="chip">Ambiente ' + Math.round(avgM) + '%</span></div>' +
      (cap ? '<p><b><a data-act="player" data-p="' + cap.id + '">' + esc(G.fullName(cap)) + '</a></b> · liderança ' + Math.round(G.ldrOf(cap)) + '.</p>' + (capOk ? '<p class="mut">' + (G.capAbsent(h) ? 'O capitão está ausente: podes nomear outro.' : 'Já podes trocar de capitão.') + '</p>' : '<p class="mut">🔒 Só podes trocar de capitão daqui a ' + G.capWaitLeft(h) + ' semana' + (G.capWaitLeft(h) === 1 ? '' : 's') + ', ou se o capitão ficar ausente (lesionado, castigado ou fora do clube).</p>') : '<p class="dim">Sem capitão.</p>') +
      '<table><tr><th>Candidato</th><th class="n">Liderança</th><th class="n">Moral</th><th></th></tr>' + cands.map(function (p) { return '<tr><td>' + posTag(p.pos) + ' <b>' + esc(G.pname(p)) + '</b> <span class="dim">' + p.age + ' anos</span></td><td class="n">' + Math.round(G.ldrOf(p)) + '</td><td class="n ' + mc(p.mor) + '">' + Math.round(p.mor) + '</td><td>' + (cap && cap.id === p.id ? '<span class="chip">Capitão</span>' : '<button class="sm" data-act="capset" data-p="' + p.id + '"' + (capOk && !(p.inj > 0 || p.sus > 0) ? '' : ' disabled') + '>Nomear</button>') + '</td></tr>'; }).join('') + '</table></div>' +
      '<div class="panel"><h3>📨 Pedidos dos jogadores (' + reqs.length + ')</h3>' + (reqs.length ? reqs.map(function (r) {
        var p = S().players[r.pid], left = Math.max(0, r.due - G.nowT());
        return '<div class="req"><div class="row"><b class="grow"><a data-act="player" data-p="' + p.id + '">' + esc(G.fullName(p)) + '</a></b><span class="dim">' + left + ' sem. para responder</span></div>' +
          (r.t === 'raise' ? '<p>Ganha ' + money(p.wage) + '/sem. e quer <b>' + money(r.want) + '/sem.</b></p><div class="row"><button class="pri sm" data-act="reqr" data-r="' + r.id + '" data-a="yes">Aceitar aumento</button><button class="sm bad" data-act="reqr" data-r="' + r.id + '" data-a="no">Recusar</button></div>' :
            '<p>Joga pouco (' + p.ap + ' jogos) e quer mais minutos.</p><div class="row"><button class="pri sm" data-act="reqr" data-r="' + r.id + '" data-a="yes">Prometer minutos</button><button class="sm" data-act="reqr" data-r="' + r.id + '" data-a="list">Pôr na lista</button><button class="sm bad" data-act="reqr" data-r="' + r.id + '" data-a="no">Recusar</button></div>') + '</div>';
      }).join('') : '<p class="dim">Sem pedidos pendentes.</p>') + '</div>' +
      '<div class="panel"><h3>😟 Jogadores menos motivados</h3><table>' + mood.map(function (p) { return '<tr class="click" data-act="player" data-p="' + p.id + '"><td>' + posTag(p.pos) + '</td><td><b>' + esc(G.pname(p)) + '</b>' + (p.unrest ? ' <span class="chip loss">descontente</span>' : '') + (p.rust > 0 ? ' <span class="chip">sem ritmo</span>' : '') + '</td><td><i class="abar"><u class="' + (p.mor >= 70 ? 'a3' : p.mor >= 50 ? 'a2' : 'a1') + '" style="width:' + Math.round(p.mor) + '%"></u></i></td><td class="n ' + mc(p.mor) + '">' + Math.round(p.mor) + '</td></tr>'; }).join('') + '</table></div>' +
      '<div class="panel"><h3>🌍 Grupos do balneário</h3>' + (groups.length ? groups.map(function (g) { return '<div class="row"><b>' + esc(G.NAT_PT && G.NAT_PT[g.n] || g.n) + '</b><span class="dim grow">' + g.ps.slice(0, 4).map(function (p) { return esc(G.pname(p)); }).join(', ') + (g.c > 4 ? '…' : '') + '</span><span class="' + mc(g.m) + '">' + g.c + ' · ' + Math.round(g.m) + '%</span></div>'; }).join('') : '<p class="dim">Sem grupos grandes por nacionalidade.</p>') + '</div></div>';
  }
  // ---------- preparação do jogo ----------
  function tabPrep(m) {
    var c = myClub(), R = G.oppReport(S().turn), sq = G.squad(c.id).filter(function (p) { return !p.yth; }), sp = c.tac.sp || { pen: -1, fk: -1, cor: -1 }, pi = c.tac.pi || {};
    var rep = '<div class="panel"><h3>📋 Relatório do adversário</h3><p class="dim">Sem jogos marcados.</p></div>';
    if (R) {
      var o = R.opp, fcol = { V: 'win', E: 'acc', D: 'loss' };
      rep = '<div class="panel"><div class="row">' + crest(o, 30) + '<h3 class="grow"><a data-act="goclub" data-c="' + o.id + '">' + esc(o.name) + '</a></h3><span class="chip">' + (R.home ? 'Em casa' : 'Fora') + ' · S' + R.f.w + '</span></div>' +
        '<p>Joga em <b>' + R.form + '</b>, mentalidade <b>' + esc(R.ment) + '</b>. Forma: ' + (R.last.length ? R.last.map(function (x) { return '<b class="' + fcol[x] + '">' + x + '</b>'; }).join(' ') : '—') + '</p>' +
        '<h4>Jogadores-chave</h4>' + R.keys.map(function (k) { return '<div class="ln" data-act="player" data-p="' + k.id + '">' + posTag(k.pos) + ' <span class="grow">' + esc(k.n) + '</span><b>' + (k.ca == null ? '?' : k.ca) + '</b></div>'; }).join('') +
        '<h4>Pontos fortes e fracos</h4>' + R.lines.map(function (l, i) { return '<div class="ab"><span>' + l.n + '</span><i class="abar"><u class="' + (i === 0 ? 'a4' : i === 1 ? 'a3' : 'a2') + '" style="width:' + (l.v ? Math.min(100, l.v) : 30) + '%"></u></i><b>' + (l.v == null ? '?' : l.v) + '</b></div>'; }).join('') +
        '<p class="acc">💡 ' + esc(R.tip) + '</p><p class="dim">Nível do analista: ' + R.ab + (R.det === 2 ? ' (relatório completo).' : R.det === 1 ? ' (valores aproximados).' : ' (sem detalhes: contrata melhor analista).') + '</p></div>';
    }
    var opt = function (key, id, attr) {
      var l = sq.filter(function (p) { return p.inj === 0; }).sort(function (a, b) { return G.dv(b, attr) - G.dv(a, attr); }).slice(0, 12);
      return '<div class="row"><span class="spl">' + { pen: 'Penáltis', fk: 'Livres diretos', cor: 'Cantos' }[key] + '</span><select data-sp="' + key + '"><option value="-1"' + (id < 0 ? ' selected' : '') + '>Automático (o melhor)</option>' + l.map(function (p) { return '<option value="' + p.id + '"' + (id === p.id ? ' selected' : '') + '>' + esc(G.pname(p)) + ' (' + G.dv(p, attr) + ')</option>'; }).join('') + '</select></div>';
    };
    var xi = c.tac.xi.map(function (id) { return S().players[id]; }).filter(Boolean);
    var sets = '<div class="panel"><h3>💥 Bolas paradas</h3>' + opt('pen', sp.pen, 'pen') + opt('fk', sp.fk, 'fk') + opt('cor', sp.cor, 'cor') + '</div>' +
      '<div class="panel"><h3>🧭 Instruções individuais</h3>' + (xi.length ? '<div class="pil">' + xi.map(function (p) { var v = pi[p.id] || 'bal'; return '<div class="pir"><span class="pin">' + posTag(p.pos) + '<b>' + esc(G.pname(p)) + '</b></span><div class="seg">' + [['def', 'Defensivo'], ['bal', 'Normal'], ['att', 'Ofensivo']].map(function (x) { return '<button class="sm ' + (v === x[0] ? 'on' : '') + '" data-act="pins" data-p="' + p.id + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>' : '<p class="dim">Define primeiro o onze na Tática.</p>') + '</div>';
    m.innerHTML = '<div class="grid2">' + rep + '<div>' + sets + '</div></div>';
    m.querySelectorAll('[data-sp]').forEach(function (s) { s.onchange = function () { G.setSP(S().turn, s.dataset.sp, +s.value); autosaveSoon(); toast('Bola parada atualizada.'); }; });
  }
  // ---------- contas do clube ----------
  function tabAcc(m) {
    var c = myClub(), L = c.led || { s: {}, m: {}, hist: [] }, cats = G.LED_CATS;
    var last = L.hist[0] ? L.hist[0].m : {};
    var tr = cats.map(function (x) { var a = L.m[x[0]] || 0, b = last[x[0]] || 0, s = L.s[x[0]] || 0, f = function (v) { return '<td class="n ' + (v > 0 ? 'win' : v < 0 ? 'loss' : 'dim') + '">' + (v ? money(v) : '—') + '</td>'; }; return '<tr><td>' + x[1] + '</td>' + f(a) + f(b) + f(s) + '</tr>'; }).join('');
    var tot = function (o) { var t = cats.reduce(function (z, x) { return z + (o[x[0]] || 0); }, 0); return '<td class="n ' + (t >= 0 ? 'win' : 'loss') + '"><b>' + money(t) + '</b></td>'; };
    var loans = G.loansOut(S().turn);
    var spark = L.hist.slice(0, 8).reverse().map(function (x) { return cats.reduce(function (z, k) { return z + (x.m[k[0]] || 0); }, 0); }), mx = Math.max.apply(null, spark.map(Math.abs).concat([1]));
    m.innerHTML = '<div class="grid2"><div class="panel"><h3>📒 Finanças do clube</h3><table><tr><th>Rubrica</th><th class="n">Mês atual</th><th class="n">Mês anterior</th><th class="n">Época</th></tr>' + tr + '<tr><td><b>Saldo</b></td>' + tot(L.m) + tot(last) + tot(L.s) + '</tr></table>' +
      (spark.length ? '<div class="spark">' + spark.map(function (v) { return '<i class="' + (v >= 0 ? 'up' : 'dn') + '" style="height:' + Math.max(4, Math.abs(v) / mx * 46) + 'px" title="' + money(v) + '"></i>'; }).join('') + '</div><p class="dim">Resultado dos últimos meses (4 semanas cada).</p>' : '<p class="dim">As contas mensais aparecem depois do primeiro mês.</p>') + '</div>' +
      '<div class="panel"><h3>🔄 Jogadores emprestados (' + loans.length + ')</h3>' + (loans.length ? '<div class="tbl-wrap"><table><tr><th>Jogador</th><th>Clube</th><th class="n">Jogos</th><th class="n">G/A</th><th class="n">Pontos</th><th class="n">Nota</th><th class="n">Qual.</th><th>Avaliação</th><th></th></tr>' + loans.map(function (p) { var x = G.loanLine(p); return '<tr><td>' + posTag(p.pos) + ' <a data-act="player" data-p="' + p.id + '">' + esc(G.pname(p)) + '</a> <span class="dim">' + p.age + ' a.</span></td><td>' + esc(club(p.club).name) + '<br><span class="dim">' + x.role + '</span></td><td class="n">' + x.ap + '</td><td class="n">' + x.g + '/' + x.as + '</td><td class="n"><b class="acc">+' + x.pts.toFixed(1) + '</b></td><td class="n">' + (x.ap ? x.rt.toFixed(1) : '—') + '</td><td class="n ' + (x.dq > 0 ? 'win' : x.dq < 0 ? 'loss' : 'dim') + '">' + (x.dq > 0 ? '+' : '') + x.dq + '</td><td class="' + x.v[0] + '">' + x.v[1] + '</td><td><button class="sm" data-act="lrecall" data-p="' + p.id + '">Chamar</button></td></tr>'; }).join('') + '</table></div>' : '<p class="dim">Sem emprestados.</p>') + '</div></div>';
  }
  // v68: Academia com o estilo nx-* (separadores Jovens / Olheiros / Torneios / Academia; jovens em cartões por escalão)
  function nxOld(html) { return html.replace(/class="panel/g, 'class="nx-card nx-old').replace(/<div class="grid2">/g, '<div class="nx-cols">'); }
  function yCard(p, e, bar, i) {
    var c = myClub(), E = G.ESC, jun = e === G.JUN, rd = jun && p.age >= 17 && p.ca >= bar, r = rarI(p);
    var tags = (p.rq ? '<button class="sm rvb pri" data-act="rvopen" data-p="' + p.id + '" title="Chegou o momento de descobrir a raridade">🔍 Descobrir raridade</button>' : rvWait(p) ? rvWaitBtn(p) : '') +
      (rd ? '<span class="nx-tag free">⭐ Perto da equipa principal</span>' : '') + (p.age >= 19 ? '<span class="nx-tag bad" title="Tem de subir ou sair">! Tem de subir ou sair</span>' : '') + (p.own >= 0 ? '<span class="nx-tag watch">🔄 Emprestado</span>' : '') +
      (p.thid && p.thid.length ? '<span class="nx-tag" title="Tem um talento raro por descobrir: joga para o revelar">💎 Talento por descobrir</span>' : '') + (p.inj ? '<span class="nx-tag bad">🚑 ' + p.inj + ' sem.</span>' : '');
    var act = jun ? '<button class="sm ' + (p.age >= 18 ? 'ok' : '') + '" data-act="ypromote" data-p="' + p.id + '" title="' + (p.age >= 18 ? 'Subir à equipa principal' : 'Subida antecipada: menos 25% de pontos até aos 18') + '">⬆ Subir à equipa principal' + (p.age < 18 ? ' ⚠' : '') + '</button>' : '<span class="nx-next2">Sobe para os ' + E[e + 1].n + ' aos ' + E[e + 1].a0 + ' anos</span>';
    return '<div class="nx-pc nx-sq nx-y tapc' + (r >= 0 ? ' rr' + r + ' rk' : '') + (rd ? ' ready' : '') + '" data-act="player" data-p="' + p.id + '" role="button" tabindex="0" style="--d:' + Math.min(i, 12) + '" aria-label="' + esc(G.fullName(p)) + ', ' + G.POS_PT[p.pos] + ', ' + p.age + ' anos, qualidade ' + q(p) + '">' +
      '<span class="nx-av">' + avFor(p, 46) + '</span>' +
      '<span class="nx-pm"><b class="nx-pn">' + esc(G.fullName(p)) + talIcons(p) + '</b><span class="nx-ps">' + posTag(p.pos) + '<span>' + p.age + ' anos</span><span>' + flagH(p.nat, 1) + '</span></span>' + (tags ? '<span class="nx-tags">' + tags + '</span>' : '') + '</span>' +
      '<span class="nx-pr"><span class="nx-q"><b>' + q(p) + '</b><small>QUAL.</small></span>' + starStr(G.starsPA(p, c.id)) + '<span class="nx-pts" title="Pontos de evolução deste jovem">⚡ ' + Math.floor(p.ypt || 0) + ' pts' + (p.ylast ? ' <small>+' + p.ylast + '</small>' : '') + '</span></span>' +
      '<span class="nx-sl"><span><small>J</small><b>' + (p.ya || 0) + '</b></span><span><small>G</small><b>' + (p.yg || 0) + '</b></span><span><small>A</small><b>' + (p.yas || 0) + '</b></span><span><small>Nota</small><b>' + (p.ya ? (p.yrt / p.ya).toFixed(1) : '–') + '</b></span><span title="Salário por semana"><small>Sal./sem</small><b>' + money(p.wage) + '</b></span></span>' +
      '<span class="nx-pa">' + act + '</span></div>';
  }
  // v72: Academia também em tabela (grelha), como o Plantel
  function yRow(p, e, bar) {
    var jun = e === G.JUN, rd = jun && p.age >= 17 && p.ca >= bar, r = rarI(p);
    return '<tr class="click' + (rd ? ' me' : '') + '" data-act="player" data-p="' + p.id + '"><td>' + posTag(p.pos) + '</td><td><span class="avr">' + avFor(p, 24) + '</span>' + esc(G.fullName(p)) + talIcons(p) + (p.rq ? ' 🔍' : '') + (p.age >= 19 ? ' <b class="loss" title="Tem de subir ou sair">!</b>' : '') + (p.inj ? ' 🚑' : '') + '</td>' +
      '<td class="n">' + p.age + '</td><td>' + flag(p.nat) + '</td><td class="n q">' + q(p) + '</td><td data-v="' + G.starsPA(p, H().club) + '">' + starStr(G.starsPA(p, H().club)) + '</td><td>' + (r >= 0 ? '<span class="rarb r' + r + '">' + G.RAR[r].n + '</span>' : '<span class="dim">?</span>') + '</td>' +
      '<td class="n">' + Math.floor(p.ypt || 0) + '</td><td class="n">' + (p.ya || 0) + '</td><td class="n">' + (p.yg || 0) + '</td><td class="n">' + (p.ya ? (p.yrt / p.ya).toFixed(1) : '–') + '</td><td class="n">' + money(p.wage) + '</td>' +
      '<td>' + (jun ? '<button class="sm' + (p.age >= 18 ? ' ok' : '') + '" data-act="ypromote" data-p="' + p.id + '">⬆ Subir' + (p.age < 18 ? ' ⚠' : '') + '</button>' : '') + '</td></tr>';
  }
  function yTable(ys, e, bar) {
    return '<div class="tbl-wrap"><table><tr><th>Pos</th><th>Nome</th><th class="n">Idade</th><th>Nac</th><th class="n">Qual.</th><th>Potencial</th><th>Raridade</th><th class="n">Pts</th><th class="n">J</th><th class="n">G</th><th class="n">Nota</th><th class="n">Salário</th><th></th></tr>' + ys.map(function (p) { return yRow(p, e, bar); }).join('') + '</table></div>';
  }
  function fmStrip(c) { // v104: objetivos de formação da direção, no topo da Academia (toque leva à Direção)
    var h = H(); G.ensureBoard(h); var FM = G.fmInfo(c, h.board); if (!FM.open || !FM.l.length) return '';
    return '<div class="fmst" data-act="tab" data-t="board" role="button" tabindex="0"><span>🎯 <b>Direção pede:</b></span>' + FM.l.map(function (x) { return '<span class="fmi' + (x.d ? ' ok' : x.late ? ' bad' : '') + '">' + (x.d ? '✔ ' : '') + esc(x.txt) + ' <b>' + x.v + '/' + x.n + '</b></span>'; }).join('') + '</div>';
  }
  function tabYouth(m) {
    var c = myClub(), h = H(), cost = G.facCost(c, 'ac'), E = G.ESC, J = G.JUN, lv = c.ac || 1, sub = U.ySub || 'jov';
    var sq = G.squad(c.id).slice().sort(function (a, b) { return b.ca - a.ca; }), bar = sq.length ? sq[Math.min(sq.length - 1, 13)].ca - 4 : 60;
    var yAll = [J, 2, 1, 0].reduce(function (z, e) { return z.concat(G.escList(c.id, e)); }, []), rqL = yAll.filter(function (p) { return p.rq; }), wtL = yAll.filter(rvWait);
    var ready = G.escList(c.id, J).filter(function (p) { return p.age >= 17 && p.ca >= bar; }).length;
    var rep = (h.sreports || [])[0], nRep = rep ? rep.items.filter(function (x) { var p = S().players[x.pid]; return p && p.club < 0 && p.pros; }).length : 0;
    var tNow = G.featOpen(h, 'youth') && G.ytNow(S().turn, true);
    var tabs = [['jov', 'Jovens', '🎓', rqL.length], ['sct', 'Olheiros', '🔭', nRep], ['tor', 'Torneios', '🏆', tNow ? '!' : 0], ['acd', 'Nível', '🏫', 0]];
    var html = (sub !== 'tor' ? ytBanner() : '') + fmStrip(c) + '<div class="nx nx-youth">' + nxHead('🎓', 'Academia', 'Nível ' + lv + '/' + G.AC_MAX + ' · ' + [J, 2, 1, 0].filter(function (e) { return G.escOpen(c, e); }).map(function (e) { return E[e].n; }).join(', '), rqL.length ? nxPill('<i></i>' + rqL.length + ' raridade' + (rqL.length > 1 ? 's' : '') + ' por descobrir', 'hot') : '',
      nxKpi('🏫', 'Nível', lv + '/' + G.AC_MAX, 'gold') + nxKpi('🎓', 'Jovens', yAll.length) + nxKpi('🔋', 'Prontos', ready, ready ? 'hot' : '')) + nxTabs('ysub', sub, tabs).replace('class="nx-tabs"', 'class="nx-tabs t4"') + '<div class="nx-body">';
    if (sub === 'jov') {
      if (U.mundo) html += tjCard(h, 0);
      if (rqL.length) html += nxCard((rqL.length ? '<p><b class="acc">' + rqL.length + '</b> ' + (rqL.length > 1 ? 'jovens prontos' : 'jovem pronto') + ' para descobrir a raridade:</p><div class="nx-acts rvrow">' + rqL.map(function (p) { return '<button class="pri rvbtn" data-act="rvopen" data-p="' + p.id + '">🔍 ' + esc(G.pname(p)) + '</button>'; }).join('') + '</div>' : '') +
        '', { t: 'Raridade dos jovens', ic: '🔍', cls: 'rvinfo' + (rqL.length ? ' hot' : '') });
      var any = 0, k = 0, yv = U.yView || 'cards';
      html += '<div class="nx-rh"><b>' + yAll.length + '</b><span>jove' + (yAll.length === 1 ? 'm' : 'ns') + '</span><span class="grow"></span>' + nxSeg('yview', yv, [['cards', '🃏 Cartões'], ['table', '📋 Tabela']], 'Ver como') + '</div>';
      var ye = U.yEsc != null ? U.yEsc : J; // v253: um botão por escalão; só aparece a equipa do escalão escolhido
      html += '<div class="nx-seg nx-esc" role="group" aria-label="Escalão">' + [J, 2, 1, 0].map(function (e) { var op = G.escOpen(c, e); return '<button class="' + (e === ye ? 'on' : '') + (op ? '' : ' off') + '" data-act="yesc" data-k="' + e + '" aria-pressed="' + (e === ye) + '">' + (op ? ['🧒', '👦', '🧑', '🎓'][e] : '🔒') + ' ' + E[e].n + ' <small>' + G.escList(c.id, e).length + '</small></button>'; }).join('') + '</div>';
      [ye].forEach(function (e, gi) {
        var X = E[e], ys = G.escList(c.id, e).sort(function (a, b) { return b.pa - a.pa || b.ca - a.ca; }), jun = e === J;
        any++;
        if (!G.escOpen(c, e) && !ys.length) { html += nxCard(nxEmpty('🔒', X.n + ' ainda bloqueado', 'Abre quando a academia chegar ao nível ' + X.ac + '. Tens nível ' + lv + '.', '<button data-act="ysub" data-s="acd">🏫 Ver nível</button>'), { t: X.n + ' <small class="nx-age">' + X.a0 + '-' + X.a1 + ' anos</small>', ic: '🔒', cls: 'nx-grp', d: 1 }); return; }
        var rdy = jun ? ys.filter(function (p) { return p.age >= 17 && p.ca >= bar; }).length : 0;
        var note = '⚽ ' + G.escFmt(e).t[0].toUpperCase() + G.escFmt(e).t.slice(1) + ' · ' + (jun ? (rdy ? rdy + ' perto do nível da equipa principal' : 'sobem aos 18') : 'sobem aos ' + E[e + 1].a0 + ' · teto ' + Math.round(X.f * 100) + '%');
        html += nxCard(ys.length ? (yv === 'table' ? yTable(ys, e, bar) : '<div class="nx-grid">' + ys.map(function (p) { return yCard(p, e, bar, k++); }).join('') + '</div>') : nxEmpty('🎓', 'Sem jovens neste escalão', 'Os novos chegam no fim da época ou pelos olheiros.'), { t: X.n + ' <small class="nx-age">' + X.a0 + '-' + X.a1 + ' anos</small>', ic: ['🧒', '👦', '🧑', '🎓'][e] || '🎓', n: ys.length + '/' + X.mx, sub: note, cls: 'nx-grp', d: gi + 1 });
      });
      if (!any) html += nxCard(nxEmpty('🎓', 'Ainda sem jovens', 'Os novos entram no fim da época.', '<button class="pri" data-act="ysub" data-s="sct">🔭 Olheiros</button>'));
    } else if (sub === 'sct') html += nxOld(scoutPanel());
    else if (sub === 'tor') html += nxOld(youthTourPanel());
    else {
      var ladder = [J, 2, 1, 0].map(function (e) { var X = E[e], open = G.escOpen(c, e), n = G.escList(c.id, e).length;
        return '<div class="nx-li' + (open ? '' : ' off') + '"><i aria-hidden="true">' + (open ? ['🧒', '👦', '🧑', '🎓'][e] : '🔒') + '</i><span class="grow"><b>' + X.n + '</b><small>' + X.a0 + '-' + X.a1 + ' anos · ' + G.escFmt(e).t + '</small></span><b>' + (open ? n + '/' + X.mx : '<span class="dim">nível ' + X.ac + '</span>') + '</b></div>'; }).join('');
      html += '<div class="nx-cols">' + nxCard('<div class="nx-lvl"><b>' + lv + '</b><span>/' + G.AC_MAX + '</span><div class="nx-bar"><i style="width:' + lv / G.AC_MAX * 100 + '%"></i></div></div>' +
          '<div class="nx-lis">' + ladder + '</div>' + projBar(c, 'ac', 'Obras na academia: nível ' + lv + ' → ' + (lv + 1)) +
          '<div class="nx-acts" style="margin-top:10px">' + (lv >= G.AC_MAX ? '<span class="nx-sub">Academia no nível máximo.</span>' : G.projOf(c, 'ac') ? '' : '<button class="pri" data-act="fup" data-k="ac"' + (c.bal < cost ? ' disabled' : '') + '>⬆ Melhorar academia · ' + money(cost) + ' · ' + G.facWeeks(c, 'ac') + ' sem.</button>') + '</div>' +
          '', { t: 'Academia', ic: '🏫', d: 1 }) +
        nxCard(h.yres.length ? '<div class="nx-lis">' + h.yres.slice(0, 7).map(function (r) { return '<div class="nx-li nx-res"><i aria-hidden="true" class="' + (r.gf > r.ga ? 'w' : r.gf < r.ga ? 'l' : 'd') + '">' + (r.gf > r.ga ? 'V' : r.gf < r.ga ? 'D' : 'E') + '</i><span class="grow"><b>' + esc(r.opp) + ' Juniores</b><small>' + r.s + ' · semana ' + r.w + (r.sc.length ? ' · ⚽ ' + esc(r.sc.join(', ')) : '') + '</small></span><b>' + r.gf + '-' + r.ga + '</b></div>'; }).join('') + '</div>' : nxEmpty('⚽', 'Ainda sem jogos', 'Os juniores jogam todas as semanas de campeonato. Os resultados aparecem aqui.'), { t: 'Últimos jogos dos juniores', ic: '⚽', d: 2 }) + '</div>';
    }
    m.innerHTML = html + '</div></div>';
  }

  // ---------- ficha do jogador ----------
  function attrBar(l, v) { return '<div class="ab"><span>' + l + '</span><i class="abar"><u class="' + acls(v) + '" style="width:' + Math.round(v / 20 * 100) + '%"></u></i><b class="' + acls(v) + '">' + v + '</b></div>'; }
  function attrGroups(p) {
    var D = G.detail(p);
    return '<div class="agr">' + D.groups.map(function (g) { return '<div class="ag"><h4>' + g.n + '</h4>' + g.items.map(function (x) { return attrBar(x.l, x.v); }).join('') + '</div>'; }).join('') + '</div>' +
      '<div class="pers"><h4>Personalidade</h4><div class="pgrid">' + D.hid.map(function (x) { return '<div class="pq"><span>' + x.l + '</span><b class="' + acls(x.v) + '">' + x.v + '</b></div>'; }).join('') + '</div>' +
      (D.traits.length ? '<div class="trs">' + D.traits.map(function (t) { return '<span class="trait">' + t + '</span>'; }).join('') + '</div>' : '') + '</div>';
  }
  function radarSVG(vals, labels) {
    var n = vals.length, cx = 120, cy = 104, R = 74, pt = function (i, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    var rings = [5, 10, 15, 20].map(function (k) { return '<polygon points="' + vals.map(function (_, i) { return pt(i, R * k / 20).map(function (x) { return x.toFixed(1); }).join(','); }).join(' ') + '" class="rg0"/>'; }).join('');
    var axes = vals.map(function (_, i) { var q = pt(i, R); return '<line x1="' + cx + '" y1="' + cy + '" x2="' + q[0].toFixed(1) + '" y2="' + q[1].toFixed(1) + '" class="rax"/>'; }).join('');
    var poly = vals.map(function (v, i) { return pt(i, R * Math.max(0.05, v / 20)).map(function (x) { return x.toFixed(1); }).join(','); }).join(' ');
    var dots = vals.map(function (v, i) { var q = pt(i, R * Math.max(0.05, v / 20)); return '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="2.6" class="rdt"/>'; }).join('');
    var lab = vals.map(function (v, i) { var q = pt(i, R + 15); return '<text x="' + q[0].toFixed(1) + '" y="' + (q[1] + 3).toFixed(1) + '" text-anchor="middle" class="rlb">' + labels[i] + ' <tspan class="rvl">' + v + '</tspan></text>'; }).join('');
    return '<svg class="radar" viewBox="0 0 240 208">' + rings + axes + '<polygon points="' + poly + '" class="rpo"/>' + dots + lab + '</svg>';
  }
  function ovrRing(v, col) {
    var C = 2 * Math.PI * 27, d = C * (v === '?' ? 0.04 : Math.max(0.04, Math.min(1, v / 100)));
    return '<svg class="ovr" viewBox="0 0 70 70"><circle cx="35" cy="35" r="27" class="ov0"/><circle cx="35" cy="35" r="27" class="ov1" style="stroke:' + col + ';stroke-dasharray:' + d.toFixed(1) + ' ' + C.toFixed(1) + '"/><text x="35" y="35" dy=".35em" text-anchor="middle" class="ovt">' + v + '</text></svg>';
  }
  function gauge(l, v, tone) { return '<div class="gg"><span>' + l + '</span><i class="gbar"><u class="' + tone + '" style="width:' + Math.max(2, Math.min(100, Math.round(v))) + '%"></u></i><b>' + Math.round(v) + '</b></div>'; }
  function openPlayer(pid, tab) {
    var p = S().players[pid]; if (!p) { toast('Este jogador já não existe.', 1); return; } tab = tab || 'sum'; // v163: a poda de livres apaga jogadores; links antigos avisam em vez de não fazer nada
    var h = H(), c = myClub(), mine = p.club === c.id, lout = p.own === c.id && p.club >= 0 && p.club !== c.id, at = G.attrs(p), labels = p.pos === 'GK' ? G.ATTR_GK : G.ATTR_OUT, D = G.detail(p), cl = p.club >= 0 ? club(p.club) : null;
    var shy = !!(p.pros && p.club < 0), ql = q(p), ringCol = shy ? '#8a96a0' : ql >= 75 ? '#7fe39a' : ql >= 55 ? '#d9b865' : ql >= 40 ? '#e0903a' : '#e8705a';
    var tabs = '<div class="ptabs3">' + [['sum', 'Perfil'], ['att', 'Atributos'], ['car', 'Carreira'], ['mgt', 'Gestão']].map(function (t) { return '<button class="' + (tab === t[0] ? 'on' : '') + '" data-act="ptab" data-p="' + pid + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    var chips = (p.sus > 0 ? '<span class="st bad">🟥 ' + esc(p.susWhy || 'Suspenso') + ' · ainda falha ' + p.sus + ' jogo' + (p.sus > 1 ? 's' : '') + '</span>' : '') + (p.inj ? '<span class="st bad">🚑 ' + esc(p.injT || 'Lesionado') + ' · ' + p.inj + ' sem.</span>' : '') + (p.rust > 0 ? '<span class="st">🐢 Sem ritmo ' + p.rust + ' sem.</span>' : '') + (p.call === S().week ? '<span class="st">✈️ Seleção</span>' : '') + (p.unrest ? '<span class="st bad">😠 Descontente</span>' : '') + (function () { var ag = G.agentOf(p); return '<span class="st" title="Agente">🕴 ' + esc(ag.n) + ' · ' + (ag.g >= 15 ? 'exigente' : ag.g >= 8 ? 'razoável' : 'acessível') + '</span>'; })() + (p.sus ? '<span class="st bad">🟥 Castigado</span>' : '') + (p.trial ? '<span class="st">🧪 À experiência</span>' : '') + (p.listed ? '<span class="st">✱ Na lista</span>' : '') + (p.club === c.id && G.sellLock(p) ? '<span class="st" title="Contratado há menos de um ano: ainda não pode ser vendido">🔒 Venda bloqueada ' + G.sellLock(p) + ' sem.</span>' : '') + (p.yth && p.club >= 0 ? '<span class="st" title="' + G.escFmt(G.escOf(p)).t + '">' + G.ESC[G.escOf(p)].n + ' · F' + G.escFmt(G.escOf(p)).n + '</span>' : '') + (p.own >= 0 && p.own !== p.club ? '<span class="st">Emprestado</span>' : '');
    var hist = (p.hist || []).slice(-5).reverse();
    var html = '<div class="ov" data-act="closeov"><div class="modal pc3 rr' + rarI(p) + (p.ca >= 189 && !shy ? ' fire' : '') + '" data-tab="' + tab + '" data-stop="1"><button class="x sm" data-act="closeov">✕</button>' +
      '<header class="pch"><span class="avw">' + avFor(p, 72) + '</span>' + ovrRing(shy ? '?' : ql, ringCol) + '<div class="pid"><div class="pnm"><span class="pnt">' + esc(G.fullName(p)) + '</span>' + (mine || lout ? '<button class="pen" data-act="pname" data-p="' + p.id + '" title="Mudar o nome" aria-label="Mudar o nome de ' + esc(G.fullName(p)) + '">✏️</button>' : '') + '</div><div class="psub">' + posTag(p.pos) + (rarI(p) < 0 ? (p.rq && p.club === H().club && !U.wtRO ? '<button class="rarb rvbtn" data-act="rvopen" data-p="' + p.id + '">🔍 Descobrir raridade</button>' : (rvWait(p) && !U.wtRO ? '<button class="rarb rq rvw" data-act="rvwhy" data-p="' + p.id + '" title="' + esc(rvNeed(p).txt) + '">🔒 Raridade · ' + rvNeed(p).short + '</button>' : '<span class="rarb rq" title="Joga, observa ou espera que cresça para descobrir">Raridade por descobrir</span>')) : '<span class="rarb r' + rarI(p) + '">' + G.RAR[rarI(p)].n + '</span>') + ' <span title="' + esc(G.dobStr(p) ? 'Nasceu a ' + G.dobStr(p) : '') + '">' + p.age + ' anos</span><span>' + flag(p.nat) + '</span>' + (cl ? '<span class="pcl">' + cnC(cl, 16) + '</span>' : '<span class="st">Sem clube</span>') + '</div>' + talHtml(p, mine) + '<div class="chs">' + chips + '</div></div>' +
      '<div class="pkp"><div><small>Potencial</small><div>' + starStr(G.starsPA(p, h.club)) + '</div></div><div><small>Valor</small><div><b>' + (shy ? '?' : money(p.val)) + '</b></div></div></div></header>' + tabs +
      '<div class="pbody">' +
      '<section class="s1"><h4>Perfil de jogo</h4>' + (shy ? '<p class="dim">A qualidade e os atributos só se veem depois de contratar o jovem.</p>' : radarSVG(at, labels)) +
        '<div class="kv3"><div class="wide2 kvn"><small>Nacionalidade</small><b>' + flagH(p.nat) + ' ' + esc((G.NAT_PT && G.NAT_PT[p.nat]) || p.nat) + '</b></div>' + bdayCell(p) + '<div><small>Salário</small><b>' + (shy ? '?' : money(p.wage) + '/sem') + '</b></div><div><small>Contrato</small><b>' + (p.club >= 0 ? 'Jun ' + (p.cy + 1) : '—') + '</b></div>' +
        (p.club >= 0 && !mine ? '<div><small>Preço pedido</small><b>' + (club(p.club).human >= 0 ? 'clube humano' : money(G.askingPrice(p))) + '</b></div>' : '') +
        '<div><small>Pé</small><b>' + D.foot + ' · fraco ' + '★'.repeat(D.wf) + '☆'.repeat(5 - D.wf) + '</b></div>' + (D.sec.length ? '<div class="wide2"><small>Também joga</small><b>' + D.sec.map(function (x) { return G.POS_PT[x]; }).join(', ') + '</b></div>' : '') + '</div>' +
        gauge('Forma física', p.fit, p.fit >= 80 ? 'a4' : p.fit >= 60 ? 'a3' : 'a1') + gauge('Moral', p.mor, p.mor >= 75 ? 'a4' : p.mor >= 50 ? 'a3' : 'a1') + (contractRows(p) ? '<table class="crow">' + contractRows(p) + '</table>' : '') + '</section>' +
      '<section class="s2"><h4>Atributos</h4>' + (shy ? '<p class="dim">Escondidos até contratares o jovem.</p>' : attrGroups(p)) + '</section>' +
      '<section class="s3"><h4>Esta época</h4><div class="tiles"><div><b>' + p.ap + '</b><small>Jogos</small></div><div><b>' + p.g + '</b><small>Golos</small></div><div><b>' + p.as + '</b><small>Assist.</small></div><div><b>' + (p.ap ? (p.rt / p.ap).toFixed(2) : '—') + '</b><small>Nota</small></div></div>' +
        '<div class="tiles t2"><div><b>' + (p.mv || 0) + '</b><small>Homem do jogo</small></div><div><b>' + (p.yc || 0) + '/' + (p.rd || 0) + '</b><small>🟨/🟥</small></div><div><b>' + (p.tg || 0) + '</b><small>Golos carreira</small></div></div>' +
        ((p.aw || []).length ? '<h4 style="margin-top:10px">Prémios</h4><div class="trs">' + p.aw.slice().reverse().map(function (a) { return '<span class="trait">🏆 ' + esc(a.t) + ' ' + a.s + '/' + String(a.s + 1).slice(2) + '</span>'; }).join('') + '</div>' : '') +
        '<h4 style="margin-top:10px">Carreira</h4>' + (hist.length ? '<table class="hs"><tr><th>Época</th><th>Clube</th><th class="n">J</th><th class="n">G</th></tr>' + hist.map(function (x) { return '<tr><td>' + x.s + '/' + String(x.s + 1).slice(2) + '</td><td>' + esc(x.c) + '</td><td class="n">' + x.ap + '</td><td class="n">' + x.g + '</td></tr>'; }).join('') + '</table>' : '<p class="dim">Ainda sem histórico de épocas.</p>') + loanSheet(p, lout) + ((mine || lout) && ((p.ypl || []).length || p.ypt) ? '<h4 style="margin-top:10px">Pontos de evolução · <span class="acc">' + Math.floor(p.ypt || 0) + '</span> disponíveis</h4>' + ((p.ypl || []).length ? '<table class="hs ypl"><tr><th>Quando</th><th>Origem</th><th class="n">Pontos</th></tr>' + p.ypl.slice(0, 12).map(function (x) { return '<tr><td>' + G.weekDate(x.s, x.w) + '</td><td>' + yplSrc(x.t) + '</td><td class="n"><b class="win">+' + x.v.toFixed(1) + '</b></td></tr>'; }).join('') + '</table>' : '') : '') + '</section>' + mgtSection(p, mine, lout) + '</div>' +
      '<footer class="pact" id="pact">' + playerActions(p) + '</footer></div></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', html);
    if (U.wtRO) document.querySelectorAll('.ov .pc3 [data-act]').forEach(function (e) { if (!/^(closeov|ptab)$/.test(e.dataset.act)) { if (e.tagName === 'BUTTON') e.remove(); else e.removeAttribute('data-act'); } }); // v57: ficha só de consulta no torneio de espera (não é a tua vez)
  }
  // v73: empréstimo na ficha: jogos, G/A, nota e pontos de evolução ganhos no clube onde está, últimos jogos e empréstimos anteriores
  function lnGameRow(e) {
    var res = e.gf > e.ga ? 'win' : e.gf < e.ga ? 'loss' : 'dim', ga = (e.g ? '⚽' + (e.g > 1 ? '×' + e.g : '') : '') + (e.a ? ' 🅰' + (e.a > 1 ? '×' + e.a : '') : '') + (e.mvp ? ' 🏅' : '');
    return '<tr><td>' + G.weekDate(e.s, e.w).replace(/ \d{4}$/, '') + '</td><td>' + (e.h ? '' : '@ ') + esc(e.o) + ' <b class="' + res + '">' + e.gf + '-' + e.ga + '</b>' + (ga ? ' <span class="lnga">' + ga + '</span>' : '') + '</td><td class="n">' + e.rt.toFixed(1) + '</td><td class="n">' + (e.v ? '<b class="win">+' + e.v.toFixed(1) + '</b>' : '<span class="dim">0</span>') + '</td></tr>';
  }
  function yplSrc(t) { var m = /^(.+?) \((.+)\)$/.exec(t || ''); return m ? esc(m[1]) + ' <span class="yplc">(' + esc(m[2]) + ')</span>' : esc(t); }
  function loanSheet(p, lout) {
    var o = '';
    if (lout) {
      var x = G.loanLine(p);
      o += '<h4 style="margin-top:10px">🔄 Empréstimo no ' + esc(x.c) + '</h4><div class="tiles lntiles"><div><b>' + x.ap + '</b><small>Jogos</small></div><div><b>' + x.g + '/' + x.as + '</b><small>G/A</small></div><div><b>' + (x.ap ? x.rt.toFixed(1) : '—') + '</b><small>Nota</small></div><div class="lnpt"><b>+' + x.pts.toFixed(1) + '</b><small>Pontos</small></div></div>' +
        '<p class="dim lnnote">Ganha pontos de evolução nos jogos do ' + esc(x.c) + ' pelos mesmos critérios da tua equipa (grandes exibições, golos, assistências, baliza a zero, homem do jogo). Usa-os nos treinos quando ele voltar.</p>' +
        (x.gl.length ? '<table class="hs ypl lngl"><tr><th>Quando</th><th>Jogo</th><th class="n">Nota</th><th class="n">Pontos</th></tr>' + x.gl.slice(0, 8).map(lnGameRow).join('') + '</table>' : '<p class="dim">Ainda não jogou pelo ' + esc(x.c) + '.</p>');
    }
    if ((p.lnh || []).length) o += '<h4 style="margin-top:10px">Empréstimos anteriores</h4><table class="hs"><tr><th>Época</th><th>Clube</th><th class="n">J</th><th class="n">Pontos</th></tr>' + p.lnh.slice().reverse().map(function (e) { return '<tr><td>' + e.s + '/' + String(e.s + 1).slice(2) + '</td><td>' + esc(e.c) + '</td><td class="n">' + e.ap + '</td><td class="n"><b class="win">+' + (+e.pts || 0).toFixed(1) + '</b></td></tr>'; }).join('') + '</table>';
    return o;
  }
  // v81: data de nascimento e próximo aniversário na ficha
  function bdayCell(p) {
    var d = G.dobStr(p); if (!d) return ''; var nb = G.nextBday(p), soon = nb && nb.left <= 6 ? ' 🎉' : '';
    return '<div class="wide2"><small>Nascimento</small><b>🎂 ' + d + '</b>' + (nb ? ' <span class="dim">· faz ' + nb.age + ' a ' + nb.txt.replace(/ \d{4}$/, '') + soon + '</span>' : '') + '</div>';
  }
  // v100: separador Gestão da ficha: nacionalidade, contrato (tempo que falta, salário, cláusulas) e valor
  function mgtSection(p, mine, lout) {
    var shy = !!(p.pros && p.club < 0), NP = G.NAT_PT || {}, cl = p.club >= 0 ? club(p.club) : null, L = ctLeft(p), D = G.detail(p), ag = G.agentOf(p);
    var cell = function (l, v, w) { return '<div' + (w ? ' class="wide2"' : '') + '><small>' + l + '</small><b>' + v + '</b></div>'; };
    var h = '<section class="s4"><h4>Gestão</h4><div class="gst">' +
      cell('Nacionalidade', flagH(p.nat) + ' ' + esc(NP[p.nat] || p.nat), 1) +
      cell('Clube', cl ? crest(cl, 14) + ' ' + esc(cl.name) : 'Sem clube (livre)', 1);
    if (p.club >= 0) {
      h += '<div class="lft wide2' + (L.warn ? ' warn' : '') + '"><small>Contrato até Junho de ' + (p.cy + 1) + '</small><b>' + (L.m === 0 ? 'A terminar' : 'Faltam ' + L.txt) + (L.warn ? ' · ✎ último ano' : '') + '</b></div>' +
        cell('Salário por semana', money(p.wage)) + cell('Por época (52 sem.)', money(p.wage * 52)) +
        cell('Prémio por jogo', p.ab ? money(p.ab) : 'Sem') + cell('Prémio por golo', p.gb ? money(p.gb) : 'Sem') +
        cell('Cláusula de rescisão', p.rc ? money(p.rc) : 'Sem') + cell('Aumento anual', p.raise ? '+' + p.raise + '%' : 'Sem') +
        cell('Promessa', p.role ? G.ROLE_PT[p.role] : 'Sem') + cell('Venda futura', p.so ? p.so.pct + '% para o ' + esc(club(p.so.c).name) : 'Sem');
      if (p.own >= 0 && p.own !== p.club) h += cell('Emprestado por', esc(club(p.own).name) + ' até ao fim da época', 1);
    } else h += '<div class="wide2 dim">Jogador livre: sem contrato. Pede cerca de ' + (shy ? '?' : money(askWage(p))) + '/semana.</div>';
    h += cell('Valor de mercado', shy ? '?' : money(p.val)) + (p.club >= 0 && !mine && !lout ? cell('Preço pedido', club(p.club).human >= 0 ? 'clube humano' : money(G.askingPrice(p))) : '') +
      cell('Agente', '🕴 ' + esc(ag.n) + ' · ' + (ag.g >= 15 ? 'exigente' : ag.g >= 8 ? 'razoável' : 'acessível'), 1) + '</div>' +
      (mine ? '<p class="dim">Para renovar ou pedir aumento usa os botões em baixo.</p>' : '') + '</section>';
    return h;
  }
  function contractRows(p) {
    var r = '';
    if (p.club < 0) return r;
    if (p.role) r += '<tr><td>Promessa</td><td class="n">' + G.ROLE_PT[p.role] + '</td></tr>';
    if (p.ab || p.gb) r += '<tr><td>Prémios</td><td class="n">' + (p.ab ? money(p.ab) + '/jogo ' : '') + (p.gb ? money(p.gb) + '/golo' : '') + '</td></tr>';
    if (p.rc) r += '<tr><td>Cláusula de rescisão</td><td class="n">' + money(p.rc) + '</td></tr>';
    if (p.raise) r += '<tr><td>Aumento anual</td><td class="n">+' + p.raise + '%</td></tr>';
    if (p.so) r += '<tr><td>Venda futura</td><td class="n">' + p.so.pct + '% para o ' + esc(club(p.so.c).name) + '</td></tr>';
    return r;
  }
  function trainRow(p) {
    var cap = G.rarCap(p), r = G.rarOf(p), atQ = p.ca >= Math.min(p.pa, cap, G.escCap(p)), atP = p.pa >= cap;
    // v80: qualidade e potencial em números (na escala 1-100), para se ver o efeito de cada treino
    var qv = Math.round(p.ca / 2), pv = Math.round(p.pa / 2), cv = Math.round(cap / 2), pct = function (v) { return Math.max(0, Math.min(100, v)) + '%'; };
    var bar = '<div class="tqp"><div class="tqb"><u class="tq" style="width:' + pct(qv) + '"></u><u class="tp" style="left:' + pct(qv) + ';width:' + pct(Math.max(0, pv - qv)) + '"></u>' + (rarI(p) < 0 ? '' : '<i class="tc" style="left:' + pct(cv) + '"></i>') + '</div>' +
      '<div class="tql"><span><b class="tqd"></b>Qualidade <b>' + qv + '</b></span><span><b class="tpd"></b>Potencial <b>' + pv + '</b></span>' + (rarI(p) < 0 ? '' : '<span>Teto ' + G.RAR[r].n + ' <b>' + cv + '</b></span>') + '</div>' +
      '<p class="dim tqh">' + (atQ && !atP && p.ca >= p.pa - 0.01 ? 'A qualidade já chegou ao potencial: faz um <b>treino de potencial</b> para ele poder crescer mais.' : 'O <b>treino intensivo</b> sobe a qualidade (até ao potencial). O <b>treino de potencial</b> sobe o limite (até ao teto) e não mexe na qualidade.') + '</p></div>';
    return bar + '<div class="row"><button data-act="ytrain" data-k="q" data-p="' + p.id + '"' + (atQ ? ' disabled' : '') + '>💪 Treino intensivo (' + G.ytrainCost(p, 'q') + ' pts)</button>' + (p.age <= 23 ? '<button data-act="ytrain" data-k="p" data-p="' + p.id + '"' + (atP ? ' disabled' : '') + '>🚀 Treino de potencial (' + G.ytrainCost(p, 'p') + ' pts)</button>' : '') + '<span class="dim">Tem <b class="acc">' + Math.floor(p.ypt || 0) + '</b> pts · ' + (rarI(p) < 0 ? 'teto por descobrir' : 'teto ' + G.RAR[r].n + ': qualidade <b>' + Math.round(cap / 2) + '</b>') + '</span></div>' +
      (atP && r === 2 ? '<p class="dim">Potencial no teto do Épico. Para passar a Lendário precisa da Medalha Lendária (Carteira, ' + G.MM.medal + ' moedas, 1 por época).</p>' : atP && r < 2 && p.age <= 23 ? '<p class="dim">Potencial no teto. Sobe de raridade com um marco até aos 23 anos: prémio de melhor jovem, prémio mundial ou uma grande época (nota média 7,2+ em 15+ jogos). Entre duas subidas passam 2 épocas.</p>' : '');
  }
  function playerActions(p) {
    var c = myClub(), mine = p.club === c.id, h = H(), T = S().turn, w = h.watch.indexOf(p.id) >= 0;
    var wb = '<button data-act="watch" data-p="' + p.id + '">' + (w ? '👁 Deixar de observar' : '👁 Observar') + '</button>';
    if (mine && p.yth) { var ye = G.escOf(p), yj = ye === G.JUN; return trainRow(p) + '<p class="dim">Escalão: <b>' + G.ESC[ye].n + '</b> (' + G.escFmt(ye).t + ')' + (yj ? (p.age < 18 ? ' · pode subir já à equipa principal, mas antes dos 18 ganha menos 25% de pontos de evolução até fazer 18.' : ' · com 18 anos pode subir à equipa principal sem penalização.') : ' · sobe para os ' + G.ESC[ye + 1].n + ' quando fizer ' + G.ESC[ye + 1].a0 + ' anos. Teto de qualidade neste escalão: ' + Math.round(G.escCap(p) / 2) + '.') + '</p><div class="row">' + (yj ? '<button class="pri" data-act="ypromote" data-p="' + p.id + '">Subir à equipa principal</button><button data-act="yloan" data-p="' + p.id + '">Emprestar para ganhar rodagem</button>' : '') + '<button class="bad" data-act="yrelease" data-p="' + p.id + '">Dispensar</button></div>'; }
    if (p.own === c.id && p.club >= 0 && p.club !== c.id) { var lx = G.loanLine(p), lop = G.WINDOW(S().week); return '<div class="trialbox lnbox">🔄 <b>Emprestado ao ' + esc(lx.c) + '</b> até ao fim da época · ' + lx.ap + ' jogo' + (lx.ap === 1 ? '' : 's') + ' · <b class="acc">+' + lx.pts.toFixed(1) + ' pontos de evolução</b> · tem ' + Math.floor(p.ypt || 0) + ' pts</div><div class="row"><button data-act="lrecall" data-p="' + p.id + '"' + (lop ? '' : ' disabled title="Só com o mercado aberto"') + '>↩ Chamar de volta</button>' + wb + '</div>' + (lop ? '' : '<p class="dim">Só podes chamá-lo de volta com o mercado aberto.</p>'); }
    if (mine && p.own >= 0 && p.own !== c.id) return '<p class="dim">Emprestado pelo ' + esc(club(p.own).name) + ' até ao fim da época. Pagas o salário.</p>';
    if (mine && p.trial) { var wl = Math.max(0, p.trial.end - G.nowT()); return '<div class="trialbox">🧪 <b>À experiência</b> · ' + (wl > 0 ? 'faltam ' + wl + ' semana' + (wl === 1 ? '' : 's') + '' : 'experiência terminada: decide!') + '</div>' + (function () { var D = G.trialDemand(S().turn, p.id); return D ? '<div class="trialbox2"><b>Prestação: ' + D.label + '</b> · ' + D.ap + ' jogo' + (D.ap === 1 ? '' : 's') + ', ' + D.g + ' golo' + (D.g === 1 ? '' : 's') + ', ' + D.as + ' assist., nota média ' + (D.ap ? D.rt.toFixed(1) : '—') + '<br>' + (p.trial.no ? '<b class="loss">Já recusou ficar: vai sair no fim da experiência.</b>' : 'Para ficar pede <b>' + money(D.wage) + '/sem.</b> e <b>' + money(D.fee) + '</b> de luvas. Vontade de ficar: <b class="' + (D.stay >= 0.7 ? 'win' : D.stay >= 0.4 ? '' : 'loss') + '">' + Math.round(D.stay * 100) + '%</b>') + '</div>' : ''; })() + '<div class="row"><button class="pri" data-act="trialkeep" data-p="' + p.id + '"' + (p.trial.no ? ' disabled' : '') + '>Ficar com ele (3 anos)</button><button data-act="ctopen" data-p="' + p.id + '" data-mode="renew">Negociar contrato</button><button class="bad" data-act="trialout" data-p="' + p.id + '">Dispensar (sem custos)</button></div>'; }
    if (mine) {
      var lk = p.listed ? 0 : G.sellLock(p);
      return (G.canTrain(p, c.id) ? trainRow(p) : '') + (lk ? '<div class="trialbox lockbox">🔒 <b>Contratado há menos de um ano.</b> Só pode ir para a lista de transferências daqui a <b>' + lk + ' semana' + (lk > 1 ? 's' : '') + '</b>.</div>' : '') + '<div class="row"><button data-act="list" data-p="' + p.id + '"' + (lk ? ' disabled title="Bloqueado: contratado há menos de um ano"' : '') + '>' + (p.listed ? 'Retirar da lista' : lk ? '🔒 Pôr na lista (' + lk + ' sem.)' : 'Pôr na lista de transferências') + '</button>' +
        (p.own >= 0 ? '' : '<button data-act="yloan" data-p="' + p.id + '">Emprestar</button>') +
        (G.featOpen(h, 'youth') && p.age <= G.ESC[G.JUN].a1 && G.youthSendCheck(S().turn, p.id).ok ? '<button data-act="ysend" data-p="' + p.id + '" title="Enviar para a academia">🎓 Enviar para a camada jovem</button>' : '') +
        '<button data-act="ctopen" data-p="' + p.id + '" data-mode="renew">Negociar renovação</button>' + (S().mundo ? '' : (p.pos === 'GK' ? '' : '<button data-act="pchg" data-p="' + p.id + '" title="Mudar para uma posição vizinha">🔀 Mudar posição ' + GCOIN + ' ' + G.MM.pos + '</button>') + (G.wageCutUsed(p) ? '<button disabled title="Já baixaste o salário neste contrato. Volta a poder quando renovares.">✂️ Salário −10% (já usado)</button>' : G.wageCutNew(p) >= p.wage ? '<button disabled title="Já ganha o mínimo">✂️ Salário −10% (no mínimo)</button>' : '<button data-act="pcut" data-p="' + p.id + '" title="Baixa o salário 10%, 1 vez por contrato, máx. ' + G.CUT_MAX + ' por época (restam ' + G.cutsLeft(h) + ')">✂️ Salário −10% ' + GCOIN + ' ' + G.MM.cut + '</button>')) + '<button class="bad" data-act="releaseask" data-p="' + p.id + '">Dispensar</button></div>';
    }
    if (p.club < 0 && p.pros) return '<p class="dim">Jovem do olheiro: contrata-o ou dispensa-o em <b>Academia → Olheiros</b>. Salário e valor só se veem depois de contratar.</p>';
    if (p.club < 0) { var ti = G.trialInfo(T, p.id); return '<div class="row"><button class="pri" data-act="trialsign" data-p="' + p.id + '">🧪 Vir à experiência (3 meses)</button><button data-act="ctopen" data-p="' + p.id + '" data-mode="free">Negociar contrato</button>' + wb + '</div><p class="dim">Experiência: ' + money(ti.wage) + '/semana, sem luvas nem comissão. Probabilidade de aceitar: <b>' + Math.round(ti.odds * 100) + '%</b>' + (ti.odds === 0 ? ' (é bom demais para o clube)' : '') + '. À experiência agora: ' + ti.now + '/' + ti.maxNow + ' · esta época: ' + ti.season + '/' + ti.maxSeason + '. No fim só fica se quiser, e com salário de mercado e luvas.</p>'; }
    if (p.sched) return '<div class="trialbox">📅 <b>Transferência agendada</b> para o ' + esc(club(p.sched.to).name) + ' · concretiza-se na reabertura do mercado.</div><div class="row">' + wb + '</div>';
    if (p.club >= 0 && G.onTrial(p)) return '<div class="trialbox">🧪 <b>À experiência</b> no ' + esc(club(p.trial.c).name) + ' · só pode receber propostas daqui a ' + Math.max(1, p.trial.end - G.nowT()) + ' semana' + (Math.max(1, p.trial.end - G.nowT()) === 1 ? '' : 's') + '.</div><div class="row">' + wb + '</div>';
    var closedNote = G.WINDOW(S().week) ? '' : '<p class="dim">📅 Mercado fechado: podes negociar e fechar o acordo agora, mas a transferência só se concretiza na ' + G.nextOpen().txt + '.</p>';
    var lc = p.yth || club(p.club).human >= 0 ? '' : G.loanCheck(h, p), hint = club(p.club).human < 0 ? G.dealHint(p.id, T) : null;
    return '<div class="row"><button class="pri" data-act="dealopen" data-p="' + p.id + '">Negociar transferência</button>' + (lc ? '' : '<button data-act="loanin" data-p="' + p.id + '">Pedir por empréstimo</button>') + wb + '</div>' +
      closedNote + (hint ? '<p class="dim">Os olheiros estimam que o ' + esc(club(p.club).name) + ' peça entre ' + money(hint.lo) + ' e ' + money(hint.hi) + '. Orçamento: ' + money(G.budget(c)) + ' (saldo ' + money(c.bal) + ').</p>' : '<p class="dim">Clube de ' + esc(S().humans[club(p.club).human].name) + ': a proposta vai para a caixa de mensagens dele.</p>');
  }
  function contractForm(p, fee) {
    var c = myClub(), want = G.wageDemand(p, c.id);
    document.getElementById('pact').innerHTML = '<div class="panel"><h3>Contrato</h3><p>' + esc(G.fullName(p)) + ' pede <b>' + money(want) + '</b> por semana.' + (fee ? ' Custo da transferência: <b>' + money(fee) + '</b>.' : '') + '</p>' +
      (p.age <= 18 ? (function () { var e = G.escPlace(c, p.age); return '<div class="row"><span>Colocar na</span><select id="ydst">' + (e != null ? '<option value="1">Academia · ' + G.ESC[e].n + ' (salário ' + money(G.youthWage(p)) + '/sem.)</option>' : '') + '<option value="0">Equipa principal</option></select></div>'; })() : '') +
      '<div class="row"><span>Salário/sem.</span><input id="wagein" type="number" step="50" value="' + want + '" style="width:130px"><span>Anos</span><select id="yrsin">' + [1, 2, 3, 4, 5].map(function (y) { return '<option' + (y === 3 ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select>' +
      '<button class="pri" data-act="sign" data-p="' + p.id + '" data-fee="' + fee + '">Assinar</button></div></div>';
  }
  // ---------- construtor de propostas entre clubes ----------
  function emptyT(fee) { return { fee: fee, pay: 1, ap: null, gl: null, so: 0, swap: [] }; }
  function openDeal(pid, oid) {
    var p = S().players[pid], me = myClub(), o = oid ? S().offers.filter(function (x) { return x.id === oid; })[0] : null;
    var side = o && o.to === me.id ? 'sell' : 'buy', T;
    if (o) T = G.offerT(o); else { var hn = G.dealHint(pid, S().turn); T = emptyT(Math.round((hn.lo + hn.hi) / 2 / 1e4) * 1e4); }
    U.deal = { pid: pid, oid: o ? o.id : null, side: side, T: T, log: o && o.by === 'to' && side === 'buy' ? ['Contraproposta recebida do ' + club(o.to).name + '. Podes aceitar ou alterar.'] : [] };
    drawDeal();
  }
  function dealFields(T) {
    var D = U.deal, sel = function (id, opts, cur) { return '<select data-dt="' + id + '">' + opts.map(function (x) { return '<option value="' + x[0] + '"' + (String(cur) === String(x[0]) ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>'; };
    var mine = D.side === 'buy' ? myClub() : club(S().offers.filter(function (x) { return x.id === D.oid; })[0].from);
    var cand = G.squad(mine.id).filter(function (q) { return !q.yth && q.id !== D.pid; }).sort(function (a, b) { return b.val - a.val; }).slice(0, 16);
    return '<div class="dgrid"><label>Valor</label><div class="row"><input data-dt="fee" type="number" step="10000" min="0" value="' + T.fee + '" style="width:140px"><button class="sm" data-act="dealfee" data-k="-0.1">−10%</button><button class="sm" data-act="dealfee" data-k="0.1">+10%</button><span class="dim" id="feetxt">' + money(T.fee) + '</span></div>' +
      '<label>Pagamento</label>' + sel('pay', [[1, 'De uma vez'], [2, 'Em 2 prestações anuais'], [3, 'Em 3 prestações anuais']], T.pay) +
      '<label>Bónus por jogos</label><div class="row">' + sel('apn', [[0, 'Sem bónus'], [10, 'aos 10 jogos'], [20, 'aos 20 jogos'], [30, 'aos 30 jogos']], T.ap ? T.ap.n : 0) + '<input data-dt="apa" type="number" step="10000" min="0" value="' + (T.ap ? T.ap.amt : 0) + '" style="width:110px"></div>' +
      '<label>Bónus por golos</label><div class="row">' + sel('gln', [[0, 'Sem bónus'], [5, 'aos 5 golos'], [10, 'aos 10 golos'], [15, 'aos 15 golos']], T.gl ? T.gl.n : 0) + '<input data-dt="gla" type="number" step="10000" min="0" value="' + (T.gl ? T.gl.amt : 0) + '" style="width:110px"></div>' +
      '<label>Venda futura</label>' + sel('so', [[0, 'Sem percentagem'], [10, '10% da próxima venda'], [15, '15%'], [20, '20%'], [30, '30%']], T.so) + '</div>' +
      '<div class="step now"><i>+</i> ' + (D.side === 'buy' ? 'Incluir jogadores teus na troca' : 'Pedir jogadores do ' + esc(mine.name)) + ' <span class="dim">(até 3)</span></div><div class="plist">' +
      cand.map(function (q) { var on = T.swap.indexOf(q.id) >= 0; return '<button class="pc ' + (on ? 'sel inn' : '') + '" data-act="dealsw" data-p="' + q.id + '">' + posTag(q.pos) + '<span class="pn">' + esc(G.pname(q)) + ' <span class="dim">' + q.age + ' anos · ' + money(q.val) + '</span></span><span class="rv rok">' + Math.round(q.ca / 2) + '</span><span class="pf">' + (on ? '✔' : '') + '</span></button>'; }).join('') + '</div>';
  }
  function dealMeterHTML() {
    var D = U.deal, T = D.T; if (D.side === 'sell') {
      var o = S().offers.filter(function (x) { return x.id === D.oid; })[0], p = S().players[D.pid], tot = T.fee + (T.ap ? T.ap.amt : 0) + (T.gl ? T.gl.amt : 0);
      return '<div class="meter"><div class="mt">Valor de mercado: <b>' + money(p.val) + '</b> · Pedido máximo teórico: ' + money(tot) + (T.swap.length ? ' + ' + T.swap.length + ' jogador' + (T.swap.length === 1 ? '' : 'es') + '' : '') + '</div></div>';
    }
    var m = G.dealMeter(D.pid, S().turn, T), pct = m.ok ? 100 : Math.max(4, Math.min(94, Math.round((m.r * 100 - 20) / 0.8))), cls = m.block ? 'rbad' : m.r >= 1 ? 'rg' : m.r >= 0.9 ? 'rok' : m.r >= 0.72 ? 'rmid' : 'rbad'; // v114: barra cheia só quando aceitam mesmo
    return '<div class="meter"><div class="mbar"><i class="' + cls + '" style="width:' + pct + '%"></i></div><div class="mt"><b>' + m.label + '</b>' + (m.block ? ' · ' + esc(m.block) : '') + ' · pagas agora ' + money(m.cashNow) + (m.deferred ? ' · depois ' + money(m.deferred) : '') + (m.addons ? ' · bónus possíveis ' + money(m.addons) : '') + (m.swapIn ? ' · trocas avaliadas em ~' + money(m.swapIn) : '') + (m.so ? ' · ' + m.so + '% venda futura' : '') + '</div></div>';
  }
  function drawDeal() {
    var D = U.deal, p = S().players[D.pid], o = D.oid ? S().offers.filter(function (x) { return x.id === D.oid; })[0] : null, T = D.T, sell = D.side === 'sell', counter = o && o.by === 'to' && !sell && o.st === 'pend';
    var html = '<div class="ov"><div class="modal wide" data-stop="1"><button class="x sm" data-act="closeov">✕</button>' +
      '<div class="row">' + hqBtn('deal') + posTag(p.pos) + '<h2 style="margin:0">' + esc(G.fullName(p)) + '</h2></div>' +
      '<p class="dim">' + p.age + ' anos · qualidade ' + Math.round(p.ca / 2) + ' · valor ' + money(p.val) + ' · ' + (sell ? 'Proposta do ' + esc(club(o.from).name) : 'Negociar com o ' + esc(club(p.club).name)) + '</p>' +
      (D.log.length ? '<div class="nlog">' + D.log.map(function (x) { return '<div>' + x + '</div>'; }).join('') + '</div>' : '') +
      '<div id="dfields">' + dealFields(T) + '</div><div id="dmeter">' + dealMeterHTML() + '</div><div class="row" style="margin-top:12px">' +
      (sell ? '<button class="ok" data-act="dealresp" data-o="' + D.oid + '" data-a="accept">Aceitar a oferta original</button><button class="pri" data-act="dealsend">Enviar contraproposta</button><button class="bad" data-act="dealresp" data-o="' + D.oid + '" data-a="reject">Recusar</button>'
        : (counter ? '<button class="ok" data-act="dealaccc" data-o="' + D.oid + '">Aceitar contraproposta</button>' : '') + (D.nojoin && G.invOf(H()).gold > 0 && !G.goldWhy(p, myClub()) ? '<button class="gold" data-act="dealgold">💎 Usar Contrato Gold</button>' : '') + '<button class="pri" data-act="dealsend">' + (counter ? 'Alterar e enviar' : 'Enviar proposta') + '</button><button data-act="closeov">Cancelar</button>') + '</div></div></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', html);
  }
  function readDeal() {
    var T = U.deal.T, g = function (id) { var e = document.querySelector('[data-dt="' + id + '"]'); return e ? +e.value : 0; };
    T.fee = Math.max(0, g('fee')); T.pay = g('pay') || 1; T.so = g('so');
    T.ap = g('apn') && g('apa') > 0 ? { n: g('apn'), amt: g('apa') } : null; T.gl = g('gln') && g('gla') > 0 ? { n: g('gln'), amt: g('gla') } : null;
  }
  function dealResult(r) {
    var D = U.deal; D.log.push(r.txt); D.nojoin = r.state === 'nojoin';
    if (r.state === 'agreed') { toast(r.txt); var oid = r.oid; closeOv(); return openContract(D.pid, 'transfer', oid); }
    if (r.state === 'sent' || r.state === 'done') { toast(r.txt); closeOv(); return render(); }
    if (r.state === 'counter') { D.T = G.normT(r.counter); D.oid = r.oid || D.oid; return drawDeal(); }
    if (r.state === 'broken') { toast(r.txt, true); closeOv(); return render(); }
    D.oid = r.oid || D.oid; drawDeal();
  }
  function dealCtSend() { ctGo(false); }
  // v162: Ouro por contratação. Só em sala online, com conta e fora do Modo Online (lá a Loja de Ouro está desligada); a solo ou sem conta é grátis.
  function signFeeOn() { return !!(FEATURES.signFee && S() && S().online && !S().mundo && shopRemote() && SHOPAPI.signOk()); }
  var GOLD_EUR = 0.0099; // € por Ouro no pacote mais pequeno (0,99 € por 100): é o equivalente mais alto que o jogador pode ter pago
  // equivalente em dinheiro, só informativo: preço local da Play do pacote mais pequeno (moeda do utilizador) quando existe, senão €; arredondado para cima em cêntimos
  function goldMoney(g) {
    var k = PACKS[0], v, cur = 'EUR';
    if (k.pn && k.cur) { v = k.pn / k.g * g; cur = k.cur; } else v = g * GOLD_EUR;
    v = Math.ceil(v * 100 - 1e-9) / 100;
    try { return new Intl.NumberFormat('pt-PT', { style: 'currency', currency: cur }).format(v); } catch (e) { return eurFmt(v); }
  }
  function ctNeg(gold, pay) { G.setSignFee(signFeeOn(), FEATURES.signFeeHidden); return G.contractNegotiate(S().turn, U.ct.pid, ctC(), U.ct.mode, U.ct.oid, gold, pay); }
  function ctGo(gold) {
    // v191: um livre no Modo Online reserva-se no servidor antes de negociar (primeiro a pedir ganha, máx. 3 por jornada)
    if (U.mundo && !U.mundo.replay && U.ct && U.ct.mode === 'free' && U.ct.resOk !== U.ct.pid) {
      var pid = U.ct.pid; if (U.mundo.busyRes) return; U.mundo.busyRes = 1; toast('A reservar o jogador…');
      MD.api().reservar(pid).then(function () { if (U.mundo) U.mundo.busyRes = 0; if (U.ct && U.ct.pid === pid) { U.ct.resOk = pid; ctGo(gold); } }, function (e) { if (U.mundo) U.mundo.busyRes = 0; toast((e && e.message) || 'Não consegui reservar o jogador. Tenta outra vez.', true); });
      return;
    }
    ctResult(ctNeg(gold, null), gold);
  }
  // pede ao servidor o preço e mostra o aviso antes de gastar; se aceitar, cobra (atómico) e chama again(pay); se a assinatura falhar, devolve (refund)
  function signPayAsk(pr, again, cancel) {
    SHOPAPI.signPrice(pr).then(function (q) {
      if (q.erro) { toast(q.erro, true); return cancel && cancel(); }
      var g = q.cobrar, txt = '<b>' + esc(pr.name) + '</b> ' + (pr.hid ? 'tem <b>raridade por descobrir</b>: preço fixo, igual para qualquer classe, e depois de descobrir não pagas mais. ' : 'é ' + esc(pr.rar) + '. ');
      if (q.tipo === 'emergencia') txt += 'É a tua <b>contratação de emergência</b> (plantel abaixo de ' + G.MIN_SQUAD + '): <b>grátis</b>.';
      else if (q.tipo === 'ficha') txt += 'Gasta 1 das tuas fichas grátis desta época: <b>grátis</b> (restam ' + (q.fichas - 1) + ' de 8).';
      else txt += 'Assinar custa <b>' + GCOIN + ' ' + goldFmt(g) + ' Ouro</b> (cerca de ' + goldMoney(g) + ', ao preço do pacote mais pequeno). Tens ' + goldFmt(q.gold) + '.' + (!pr.hid && pr.cls >= 2 ? ' Contratações pagas de Épicos e Lendários nesta época: ' + (4 - q.caras + 1) + ' de 4.' : '') + (q.gold < g ? ' <b>Não tens Ouro suficiente.</b>' : '');
      if (q.tipo === 'ouro' && q.gold < g) { toast('Não tens Ouro Mister suficiente (' + goldFmt(g) + ').', true); return cancel && cancel(); }
      ask(txt, q.tipo === 'ouro' ? 'Gastar ' + goldFmt(g) + ' Ouro e assinar' : 'Assinar', function () {
        SHOPAPI.signPay(pr).then(function (r) {
          SHOP.bal = r.gold; var res = again({ ref: r.ref });
          if (!res || !res.ok) SHOPAPI.signRefund(r.ref).then(function (d) { SHOP.bal = d.gold; if (d.devolvido) toast('Assinatura não concluída: devolvemos ' + goldFmt(d.devolvido) + ' Ouro.'); render(); }, function () { toast('Assinatura não concluída. Se o Ouro não voltar, fala com o apoio.', true); });
        }, function (e) { toast((e && e.message) || 'Não consegui cobrar agora.', true); cancel && cancel(); });
      });
    }, function (e) { toast((e && e.message) || 'Não consegui obter o preço agora. Tenta outra vez.', true); cancel && cancel(); });
  }
  // ---------- construtor de contratos ----------
  var RC_K = [[0, 'Sem cláusula'], [1.5, '1,5× o valor'], [2, '2× o valor'], [3, '3× o valor'], [5, '5× o valor']];
  function openContract(pid, mode, oid) {
    var p = S().players[pid], pv = G.contractPreview(S().turn, pid, { wage: 100, yrs: 3 }, mode === 'renew' || mode === 'pro' ? mode : 'sign');
    U.ct = { pid: pid, mode: mode, oid: oid || null, C: { wage: Math.round(pv.W0 / 50) * 50, yrs: 3, sign: 0, ab: 0, gb: 0, rcK: 0, raise: 0, role: '' }, log: [] };
    drawContract();
  }
  function ctC() { var C = U.ct.C, p = S().players[U.ct.pid]; return { wage: C.wage, yrs: C.yrs, sign: C.sign, ab: C.ab, gb: C.gb, rc: C.rcK ? Math.round(p.val * C.rcK / 1e4) * 1e4 : 0, raise: C.raise, role: C.role }; }
  function ctMeterHTML() {
    var D = U.ct, pv = G.contractPreview(S().turn, D.pid, ctC(), D.mode === 'renew' || D.mode === 'pro' ? D.mode : 'sign'), cls = pv.U >= 1 ? 'rg' : pv.U >= 0.93 ? 'rok' : pv.U >= 0.75 ? 'rmid' : 'rbad', pct = pv.ok ? 100 : Math.max(4, Math.min(94, Math.round((pv.U - 0.5) / 0.6 * 100))); // v114: barra cheia só quando aceita mesmo
    var p = S().players[D.pid], warn = '';
    if (D.C.role) { var ri = G.ROLE_ORD.indexOf(D.C.role), re = G.ROLE_ORD.indexOf(pv.real); if (ri > re) warn = '<div class="warn">Prometeste "' + G.ROLE_PT[D.C.role].toLowerCase() + '", mas hoje seria ' + G.ROLE_PT[pv.real].toLowerCase() + ' no teu plantel. Se não jogar, ficará descontente e pode pedir para sair.</div>'; }
    return '<div class="meter"><div class="mbar"><i class="' + cls + '" style="width:' + pct + '%"></i></div><div class="mt"><b>' + pv.label + '</b>' + (pv.why.length ? ' · ' + pv.why.join(', ') : '') + '</div></div>' + warn +
      '<table class="kv"><tr><td>Custo semanal efetivo</td><td class="n">' + money(pv.weekly) + '</td></tr><tr><td>Pagas já (luvas + agente ' + money(pv.agent) + ')</td><td class="n">' + money(pv.upfront) + '</td></tr><tr><td>Custo total do contrato</td><td class="n">' + money(pv.total) + '</td></tr><tr><td>Estatuto que ele espera</td><td class="n">' + G.ROLE_PT[pv.want] + '</td></tr></table>';
  }
  function drawContract() {
    var D = U.ct, p = S().players[D.pid], C = D.C, sel = function (id, opts, cur) { return '<select data-ct="' + id + '">' + opts.map(function (x) { return '<option value="' + x[0] + '"' + (String(cur) === String(x[0]) ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>'; };
    var ren = D.mode === 'renew', pro = D.mode === 'pro', pv0 = pro ? G.contractPreview(S().turn, D.pid, { wage: 100, yrs: 3 }, 'pro') : null;
    var html = '<div class="ov"><div class="modal wide" data-stop="1"><button class="x sm" data-act="closeov">✕</button><div class="row">' + hqBtn('contract') + posTag(p.pos) + '<h2 style="margin:0">' + (ren ? 'Renovar ' : pro ? 'Primeiro contrato de ' : 'Contrato de ') + esc(G.fullName(p)) + '</h2></div>' +
      '<p class="dim">' + p.age + ' anos · qualidade ' + Math.round(p.ca / 2) + (ren ? ' · ganha ' + money(p.wage) + '/sem.' : '') + '</p>' + (pro ? '<div class="goldn">🎓 Sobe da academia ao plantel principal: por ser o <b>primeiro contrato profissional</b>, ' + esc(G.pname(p)) + ' pede <b>metade</b> do salário (' + money(pv0.W0) + '/sem. em vez de ' + money(pv0.full) + ').</div>' : '') +
      (D.log.length ? '<div class="nlog">' + D.log.map(function (x) { return '<div>' + x + '</div>'; }).join('') + '</div>' : '') +
      '<div class="dgrid"><label>Salário/semana</label><div class="row"><input data-ct="wage" type="number" step="50" min="50" value="' + C.wage + '" style="width:120px"><span class="dim" id="wagetxt">' + money(C.wage) + '</span></div>' +
      '<label>Duração</label>' + sel('yrs', [1, 2, 3, 4, 5].map(function (y) { return [y, y + (y === 1 ? ' ano' : ' anos')]; }), C.yrs) +
      '<label>Luvas (à assinatura)</label><input data-ct="sign" type="number" step="10000" min="0" value="' + C.sign + '" style="width:140px">' +
      '<label>Prémio por jogo</label><input data-ct="ab" type="number" step="100" min="0" value="' + C.ab + '" style="width:120px">' +
      '<label>Prémio por golo</label><input data-ct="gb" type="number" step="100" min="0" value="' + C.gb + '" style="width:120px">' +
      '<label>Cláusula de rescisão</label>' + sel('rcK', RC_K, C.rcK) + '<label>Aumento anual</label>' + sel('raise', [[0, 'Sem aumento'], [5, '+5% por ano'], [10, '+10% por ano']], C.raise) +
      '<label>Prometer estatuto</label>' + sel('role', [['', 'Sem promessa']].concat(G.ROLE_ORD.slice().reverse().map(function (r) { return [r, G.ROLE_PT[r]]; })), C.role) + '</div>' +
      '<p class="dim" style="font-size:12px">Uma cláusula baixa agrada ao jogador mas qualquer clube que a pague leva-o logo. Promessas de estatuto baixam o salário que pede, mas se não cumprires ele reclama, perde moral e quer sair.</p>' +
      (function () { var gN = G.invOf(H()).gold, o = D.oid ? S().offers.filter(function (x) { return x.id === D.oid; })[0] : null, why = G.goldWhy(p, myClub()); if (ren || pro || !gN) return ''; if (why) return '<div class="goldn dim">🏅 ' + esc(why) + '</div>'; return '<div class="goldn">💎 ' + (o && o.gold ? '<b>Contrato Gold em jogo</b>: ' + esc(G.pname(p)) + ' assina de certeza ao propores o contrato' : 'Tens <b>' + gN + '</b> Contrato' + (gN > 1 ? 's' : '') + ' Gold: com um deles ' + esc(G.pname(p)) + ' aceita de certeza') + ', por metade do salário: <b>' + money(G.goldWage(p, myClub())) + '/sem.</b></div>'; })() +
'<div id="cmeter">' + ctMeterHTML() + '</div><div class="row" style="margin-top:12px"><button class="pri" data-act="ctsend">Propor contrato</button>' + (!ren && !pro && G.invOf(H()).gold > 0 && !G.goldWhy(p, myClub()) && !(D.oid && (S().offers.filter(function (x) { return x.id === D.oid; })[0] || {}).gold) ? '<button class="gold" data-act="ctgold">💎 Usar Contrato Gold</button>' : '') + (D.mode === 'free' ? '<button data-act="trialsign" data-p="' + p.id + '">🧪 Experiência 3 meses</button>' : '') + (D.counter ? '<button class="ok" data-act="ctacc">Aceitar contraproposta</button>' : '') + '<button data-act="closeov">' + (D.mode === 'transfer' ? 'Adiar' : 'Cancelar') + '</button></div></div></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', html);
  }
  function ctResult(r, gold) {
    var D = U.ct;
    if (r.state === 'pay') return signPayAsk(r.pr, function (pay) { var r2 = ctNeg(gold, pay); ctResult(r2, gold); return r2; }, function () { drawContract(); });
    D.log.push(r.txt);
    if (r.state === 'signed') { toast(r.txt); closeOv(); return render(); }
    if (r.state === 'counter') { var c = r.counter; D.C = { wage: c.wage, yrs: c.yrs, sign: c.sign, ab: c.ab, gb: c.gb, rcK: D.C.rcK, raise: c.raise, role: c.role }; D.counter = true; return drawContract(); }
    if (r.state === 'broken' || r.state === 'dead') { toast(r.txt, true); closeOv(); return render(); }
    toast(r.txt, true); drawContract();
  }
  var pendingConfirm = null;
  function ask(text, yes, fn) {
    pendingConfirm = fn; closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov"><div class="modal" style="width:min(460px,94vw)"><p style="font-size:16px">' + text + '</p><div class="row"><span class="grow"></span><button data-act="closeov">Cancelar</button><button class="pri" data-act="confirmyes">' + (yes || 'Sim') + '</button></div></div></div>');
  }
  function closeOv() { if (U.tjv) { tjStop(); U.tjv = null; } if (U.tz || document.querySelector('.tzov')) tzClose(); document.querySelectorAll('.ov').forEach(function (o) { o.remove(); }); }

  // ---------- tática ----------
  var SLOTXY = { GK: [[50, 92]], DL: [[13, 72]], DR: [[87, 72]], DC: [[50, 76]], MC: [[50, 52]], ML: [[13, 45]], MR: [[87, 45]], HM: [[50, 62]], WL: [[13, 24]], WR: [[87, 24]], AM: [[50, 32]], ST: [[50, 12]] };
  function slotPos(slots, i) {
    var t = slots[i], same = []; slots.forEach(function (s, j) { if (s === t) same.push(j); });
    var k = same.indexOf(i), n = same.length, base = SLOTXY[t][0].slice();
    if ((t === 'DL' || t === 'DR') && slots.filter(function (x) { return x === 'DC'; }).length === 3 && slots.filter(function (x) { return x[0] === 'D' && x !== 'DL' && x !== 'DR'; }).length <= 3) base[1] = 58;
    if ((t === 'ML' || t === 'MR') && slots.filter(function (x) { return x === 'DC'; }).length === 3 && slots.indexOf('DL') >= 0) base[1] = 36; // v126: com 5 defesas os alas sobem e os laterais do meio-campo não ficam por cima deles
    if (n === 1) return base;
    var spread = t === 'DC' ? 26 : t === 'MC' ? 26 : t === 'ST' ? 24 : 20;
    return [50 - spread * (n - 1) / 2 + k * spread, base[1]];
  }
  function fitCls(p, slot) {
    if (p.pos === slot) return 'fg';
    var base = p.ca * (0.75 + 0.25 * p.fit / 100) * (0.95 + p.mor / 1000), r = base ? G.eff(p, slot) / base : 0;
    return r >= 0.93 ? 'fy' : r >= 0.78 ? 'fo' : 'fr';
  }
  var FITTXT = { fg: 'Posição natural', fy: 'Joga bem aqui', fo: 'Adaptado', fr: 'Fora de posição' };
  function formOf(p) { return p.ap >= 3 ? p.rt / p.ap : 0; }
  function formArrow(p) { var f = formOf(p); return !f ? '' : f >= 7.2 ? '<b class="win">▲</b>' : f >= 6.6 ? '<b class="win">▴</b>' : f < 6.0 ? '<b class="loss">▼</b>' : ''; }
  function strOf(c, xi) {
    var slots = G.FORMATIONS[c.tac.form], lu = xi.map(function (id, k) { return { p: S().players[id], slot: slots[k] }; }), st = G.teamStrength(lu, c.tac.form, c.tac.ment, c.tac.ins);
    return (st.d + st.m + st.a) / 6;
  }
  function tAt(c, sel) { return sel.t === 'x' ? c.tac.xi[sel.i] : c.tac.subs[sel.i]; }
  function tSwap(c, sel, pid) {
    var xi = c.tac.xi, subs = c.tac.subs.slice(), a = tAt(c, sel), jx = xi.indexOf(pid), js = subs.indexOf(pid);
    if (a === pid) return;
    if (sel.t === 'x') {
      if (jx >= 0) { xi[jx] = a; xi[sel.i] = pid; }
      else if (js >= 0) { subs[js] = a; xi[sel.i] = pid; }
      else { xi[sel.i] = pid; if (a != null && a >= 0 && subs.indexOf(a) < 0 && subs.length < 9) subs.unshift(a); }
    } else {
      if (jx >= 0) { if (a == null) { toast('Escolhe primeiro um suplente para entrar no onze.', true); return; } xi[jx] = a; subs[sel.i] = pid; }
      else if (js >= 0) { subs[js] = a; subs[sel.i] = pid; }
      else subs[sel.i] = pid;
    }
    c.tac.subs = subs.filter(function (x, k) { return x != null && x >= 0 && subs.indexOf(x) === k && xi.indexOf(x) < 0; }).slice(0, 9);
  }
  // v167: nome curto para o relvado: nunca fica só "de/da/do"; sem partículas à frente, e se não couber fica o último apelido (Diogo D1/D8)
  var NPART = /^(de|da|do|dos|das|di|du|van|von|der|den|le|la|el|al|bin|ben|dal|del|della|y|e)$/i;
  function shortLn(ln, max, one) {
    var t = String(ln || '').split(/\s+/).filter(Boolean), sig = t.filter(function (w) { return !NPART.test(w); });
    if (!sig.length) return String(ln || '');
    var full = sig.join(' ');
    if (full.length <= max) return full;
    var last = sig[sig.length - 1]; if (last.length <= (one || max)) return last;
    var first = sig[0]; return (first.length <= max && first.length >= last.length ? first : last.slice(0, max - 1) + '.');
  }
  var FSYM = { fg: '✓', fy: '≈', fo: '!', fr: '✕' }; // v167: a cor da posição leva também um símbolo (daltónicos, Diogo D9)
  function tCard(p, slotName, cls, sel, act, idx, small) {
    if (!p) return '<div class="pcard empty' + (sel ? ' sel' : '') + (small ? ' sm' : '') + '" data-act="tslot" data-t="' + act + '" data-i="' + idx + '"><div class="pq"><b>+</b></div><div class="pn">Vazio</div></div>';
    var f = fitCls(p, slotName || p.pos), qv = slotName ? Math.round(G.eff(p, slotName) / 2) : q(p), warn = p.ylw >= 3 ? '<span class="cd">🟨' + p.ylw + '</span>' : '', gl = p.g ? '<span>⚽' + p.g + '</span>' : '', as = p.as ? '<span>🅰' + p.as + '</span>' : '';
    return '<div class="pcard ' + f + ' rr' + rarI(p) + (p.ca >= 189 ? ' fire' : '') + (sel ? ' sel' : '') + (small ? ' sm' : '') + '" data-act="tslot" data-t="' + act + '" data-i="' + idx + '">' + (slotName ? '<div class="ps">' + G.POS_PT[slotName] + '</div>' : '') +
      '<div class="pq"><b>' + qv + '</b><i class="fsb ' + f + '" aria-hidden="true">' + (FSYM[f] || '') + '</i></div><div class="pn" title="' + esc(G.fullName(p)) + '">' + esc(small || window.innerWidth <= 560 || window.innerHeight <= 520 ? (window.innerHeight <= 520 ? shortLn(p.ln, 9, 11) : shortLn(p.ln, 8, 10)) : shortLn(p.ln, 11)) + ' ' + formArrow(p) + '</div>' +
      '<div class="pb" title="Forma física ' + Math.round(p.fit) + '%"><i style="width:' + Math.round(p.fit) + '%;background:' + (p.fit > 80 ? '#3fae6a' : p.fit > 60 ? '#d9b865' : '#e23a2a') + '"></i></div>' +
      (small ? '' : '<div class="pi">' + (formOf(p) ? '<span>' + formOf(p).toFixed(1) + '</span>' : '') + gl + as + warn + '</div>') + '</div>';
  }
  function tCands(c, sel) {
    var slots = G.FORMATIONS[c.tac.form], slot = sel.t === 'x' ? slots[sel.i] : null, cur = tAt(c, sel), base = sel.t === 'x' ? strOf(c, c.tac.xi) : 0;
    var rows = G.squad(c.id).filter(function (p) { return !p.yth || p.age >= 17; }).map(function (p) {
      var bad = p.inj > 0 || p.sus > 0, sc = slot ? G.eff(p, slot) : p.ca, d = 0;
      if (slot && !bad && p.id !== cur) { var xi2 = c.tac.xi.slice(), jx = xi2.indexOf(p.id); if (jx >= 0) xi2[jx] = cur; xi2[sel.i] = p.id; d = strOf(c, xi2) - base; }
      return { p: p, bad: bad, sc: sc, d: d };
    }).sort(function (a, b) { return (a.bad ? 1 : 0) - (b.bad ? 1 : 0) || b.sc - a.sc; }).slice(0, 40);
    var cp = cur != null && cur >= 0 ? S().players[cur] : null, at = cp ? G.attrs(cp) : null, labels = cp && cp.pos === 'GK' ? G.ATTR_GK : G.ATTR_OUT, tr = cp ? G.detail(cp).traits : [];
    var head = cp ? '<div class="pcur"><div class="row">' + posTag(cp.pos) + '<b class="grow" style="font-size:16px">' + esc(G.fullName(cp)) + '</b><button class="sm" data-act="player" data-p="' + cp.id + '">Ficha</button></div>' +
      '<div class="dim">' + cp.age + ' anos · ' + cp.nat + ' · contrato até ' + (cp.cy + 1) + ' · ' + money(cp.wage) + '/sem · moral ' + Math.round(cp.mor) + (slot ? ' · ' + FITTXT[fitCls(cp, slot)] : '') + '</div>' +
      '<div class="mini">' + labels.map(function (l, k) { return '<div><span class="dim">' + l.slice(0, 4) + '</span><div class="bar"><i style="width:' + at[k] * 5 + '%"></i></div><b class="' + acls(at[k]) + '">' + at[k] + '</b></div>'; }).join('') + '</div>' +
      (tr.length ? '<div>' + tr.map(function (t) { return '<span class="trait">' + t + '</span>'; }).join('') + '</div>' : '') + '</div>' : '<p class="dim">Lugar vazio. Escolhe um jogador.</p>';
    var open = U.tlist || !cp;
    return '<div class="ov tov" data-act="tclear"><div class="modal wide tpop" id="cand" data-stop="1"><button class="x sm" data-act="tclear">✕</button><h3 style="margin:0 30px 4px 0">' + (sel.t === 'x' ? 'Posição: ' + G.POS_LONG[slot] : 'Suplente ' + (sel.i + 1)) + '</h3>' + head +
      (cp ? '<div class="row" style="margin:8px 0 4px"><button class="' + (open ? '' : 'pri') + '" data-act="tlist">' + (open ? '▾ Esconder alternativas' : '🔁 Escolher jogador para esta posição') + '</button></div>' : '') +
      (!open ? '</div></div>' : '<p class="dim" style="margin:4px 0">Ordenados pela qualidade a jogar nesta posição (já conta se é a posição dele). A bola de cor mostra a adequação. O número à direita é a qualidade nesta posição e a variação na força da equipa.</p>' +
      '<div class="cands">' + rows.map(function (r) {
        var p = r.p, ff = slot ? fitCls(p, slot) : '', inxi = c.tac.xi.indexOf(p.id) >= 0, insub = c.tac.subs.indexOf(p.id) >= 0;
        return '<div class="cand ' + (r.bad ? 'bad ' : '') + (p.id === cur ? 'me' : '') + '" ' + (r.bad || p.id === cur ? '' : 'data-act="tpick" data-p="' + p.id + '"') + '>' +
          '<span class="fd ' + ff + '"></span>' + posTag(p.pos) + '<div class="grow">' + gem(p) + '<b>' + esc(G.pname(p)) + '</b> <span class="dim">' + p.age + 'a' + (inxi ? ' · titular' : insub ? ' · banco' : '') + '</span><br><span class="dim">Forma ' + Math.round(p.fit) + '% · moral ' + Math.round(p.mor) + (formOf(p) ? ' · nota ' + formOf(p).toFixed(1) : '') + ' · ⚽' + p.g + ' 🅰' + p.as + (p.inj ? ' · <span class="loss">lesão ' + p.inj + ' sem.</span>' : '') + (p.sus ? ' · <span class="loss">castigado</span>' : '') + '</span></div>' +
          '<div class="cq"><b>' + Math.round(r.sc / 2) + '</b>' + (slot && !r.bad && p.id !== cur ? '<span class="' + (r.d > 0.05 ? 'win' : r.d < -0.05 ? 'loss' : 'dim') + '">' + (r.d > 0.05 ? '+' : '') + r.d.toFixed(1) + '</span>' : '') + '</div></div>';
      }).join('') + '</div></div></div>');
  }
  function tLegend() { return '<div class="legend" role="note"><span><i class="fd fg"></i>Natural</span><span><i class="fd fy"></i>Joga bem</span><span><i class="fd fo"></i>Adaptado</span><span><i class="fd fr"></i>Fora de posição</span></div>'; }
  // v70: Tática com o estilo nx-* (o relvado, as cartas e o banco continuam iguais; sistema, mentalidade e instruções em cartões)
  function tabTactics(m) {
    var c = tacClub(), TOR = !!U.tor, slots = G.FORMATIONS[c.tac.form]; G.validateLineup(c);
    var lineup = G.lineupOf(c), st = G.teamStrength(lineup, c.tac.form, c.tac.ment, c.tac.ins), sel = U.tsel;
    if (sel && sel.t === 'x' && sel.i >= slots.length) sel = U.tsel = null;
    var nb = c.tac.subs.filter(function (id) { return id != null && S().players[id]; }).length;
    var html = '<div class="nx nx-tac">' + nxHead(TOR ? '🏆' : '📋', TOR ? 'Tática do torneio' : 'Tática', esc(c.tac.form) + ' · ' + G.MENT[c.tac.ment].n + (TOR ? ' · só os ' + U.tor.n + ' convocados' : c.tac.auto ? ' · equipa automática' : ''), TOR ? '' : c.tac.auto ? nxPill('<i></i>Automática', 'on') : '',
      nxKpi('🧱', 'Defesa', Math.round(st.d / 2)) + nxKpi('⚖️', 'Meio-campo', Math.round(st.m / 2)) + nxKpi('🔥', 'Ataque', Math.round(st.a / 2)));
    if (TOR) html += '<div class="tor-bar"><span class="grow">🏆 Vale só para os jogos do torneio e não muda a tática do teu jogo a solo.</span><button class="sm" data-act="torcancel">Cancelar</button><button class="pri sm" data-act="torsave">💾 Guardar para o torneio</button></div>';
    html += '<div class="nx-tacg"><section class="nx-card nx-xi" style="--d:1"><header class="nx-ch"><h3><i aria-hidden="true">👕</i>Equipa titular</h3><button class="pri sm" data-act="autoxi">✨ Escolher melhor onze</button></header>' +
      '' + tLegend() + '<div class="pitch">';
    slots.forEach(function (sn, i) { var xy = slotPos(slots, i); html += '<div class="slot2" data-x="' + xy[0] + '" data-y="' + xy[1] + '" style="left:' + xy[0] + '%;top:' + xy[1] + '%">' + tCard(S().players[c.tac.xi[i]], sn, '', sel && sel.t === 'x' && sel.i === i, 'x', i) + '</div>'; });
    html += '</div>' +
      '<header class="nx-ch nx-bh"><h3><i aria-hidden="true">🪑</i>Banco <span class="nx-n">' + nb + '/9</span></h3></header><div class="bench">';
    for (var k = 0; k < 9; k++) html += tCard(S().players[c.tac.subs[k]], null, '', sel && sel.t === 's' && sel.i === k, 's', k, true);
    html += '</div></section>';
    var forms = Object.keys(G.FORMATIONS), groups = [['Linha de 3', function (f) { return f[0] === '3'; }], ['Linha de 4', function (f) { return f[0] === '4'; }], ['Linha de 5', function (f) { return f[0] === '5'; }]];
    var pSys = nxCard(groups.map(function (g) { return '<div class="nx-fg"><small>' + g[0] + '</small><div class="nx-forms">' + forms.filter(g[1]).map(function (f) { return '<button class="nx-form' + (f === c.tac.form ? ' on' : '') + (/Extremos|Falso|Alas|Largo|2-1-3|1-3-2/.test(f) ? ' w' : '') + '" data-act="form" data-f="' + esc(f) + '" aria-pressed="' + (f === c.tac.form) + '">' + esc(f) + '</button>'; }).join('') + '</div></div>'; }).join('') +
      '', { cls: 'nx-sys' });
    var pMent = nxCard(nxSeg('ment', c.tac.ment, Object.keys(G.MENT).map(function (k) { return [k, G.MENT[k].n]; }), 'Mentalidade').replace(/data-k="/g, 'data-m="') +
      '<div class="nx-str">' + ['Defesa', 'Meio-campo', 'Ataque'].map(function (l, i) { var v = [st.d, st.m, st.a][i]; return '<div><span>' + l + '</span><div class="nx-bar"><i style="width:' + Math.min(100, v / 1.8) + '%"></i></div><b>' + Math.round(v / 2) + '</b></div>'; }).join('') + '</div>', { cls: 'nx-tp' });
    var pIns = nxCard('<div class="nx-ins">' + Object.keys(G.INS).map(function (k) { var I = G.INS[k], cur = (c.tac.ins || G.INS_DEF)[k]; return '<div class="nx-fld"><span>' + I.n + '</span>' + nxSeg('ins', cur, I.o.map(function (o, i) { return [i, o]; }), I.n).replace(/data-k="(\d+)"/g, 'data-k="' + k + '" data-v="$1"') + '</div>'; }).join('') + '</div>' +
      '', { cls: 'nx-tp' });
    // v326: Mentalidade, Instruções e Sistema são abas (U.tacSub) na coluna da direita; Opções fica por baixo
    var tsub = subTab('tacSub', 'ment', [['ment'], ['ins'], ['sys']]);
    html += '<div class="nx-tacr">' + subBar('tacsub', tsub, [['ment', 'Mentalidade', '🧠', 0], ['ins', 'Instruções', '📣', 0], ['sys', 'Sistema', '🧩', 0]]) + (tsub === 'ment' ? pMent : tsub === 'ins' ? pIns : pSys);
    if (!TOR) html += nxCard('<label class="nx-sw"><input type="checkbox" id="autochk"' + (c.tac.auto ? ' checked' : '') + '><span class="nx-tg" aria-hidden="true"></span><span>Escolher a equipa automaticamente antes de cada jogo</span></label>' +
      '<label class="nx-sw"><input type="checkbox" id="livechk"' + (H().live ? ' checked' : '') + '><span class="nx-tg" aria-hidden="true"></span><span>Ver os meus jogos ao vivo (com relato)</span></label>', { t: 'Opções', ic: '⚙️', d: 5 });
    html += '</div></div></div>';
    m.innerHTML = html;
    if (!TOR) { $('#autochk').onchange = function () { c.tac.auto = this.checked; }; $('#livechk').onchange = function () { H().live = this.checked; }; }
    document.querySelectorAll('.ov.tov').forEach(function (o) { o.remove(); });
    if (sel) document.body.insertAdjacentHTML('beforeend', tCands(c, sel));
    tacFit(); setTimeout(tacFit, 120);
  }
  // v338: as cartas dos jogadores nunca se sobrepõem no relvado (afasta e, se for preciso, encolhe um pouco) e trocam-se arrastando
  function tacFit() {
    var pitch = document.querySelector('.nx-xi .pitch'); if (!pitch) return;
    var sl = [].slice.call(pitch.querySelectorAll('.slot2')), W = pitch.clientWidth, Hh = pitch.clientHeight; if (!sl.length || !W || !Hh) return;
    var GAP = 3, s, it, i, j, pos, ok;
    sl.forEach(function (e) { e.style.transform = ''; });
    var bw = sl.map(function (e) { return e.offsetWidth; }), bh = sl.map(function (e) { return e.offsetHeight; });
    for (s = 1; s >= 0.7; s -= 0.05) {
      var w = bw.map(function (x) { return x * s; }), h = bh.map(function (x) { return x * s; });
      pos = sl.map(function (e) { return [+e.dataset.x * W / 100, +e.dataset.y * Hh / 100]; });
      for (it = 0; it < 120; it++) {
        var moved = false;
        for (i = 0; i < sl.length; i++) for (j = i + 1; j < sl.length; j++) {
          var dx = pos[j][0] - pos[i][0], dy = pos[j][1] - pos[i][1], ox = (w[i] + w[j]) / 2 + GAP - Math.abs(dx), oy = (h[i] + h[j]) / 2 + GAP - Math.abs(dy);
          if (ox <= 0 || oy <= 0) continue;
          moved = true;
          if (ox <= oy) { var sx = dx === 0 ? (i % 2 ? 1 : -1) : (dx > 0 ? 1 : -1); pos[i][0] -= sx * ox / 2; pos[j][0] += sx * ox / 2; }
          else { var sy = dy === 0 ? 1 : (dy > 0 ? 1 : -1); pos[i][1] -= sy * oy / 2; pos[j][1] += sy * oy / 2; }
        }
        for (i = 0; i < sl.length; i++) { pos[i][0] = Math.max(w[i] / 2, Math.min(W - w[i] / 2, pos[i][0])); pos[i][1] = Math.max(h[i] / 2, Math.min(Hh - h[i] / 2, pos[i][1])); }
        if (!moved) break;
      }
      ok = true;
      for (i = 0; i < sl.length && ok; i++) for (j = i + 1; j < sl.length; j++) if ((w[i] + w[j]) / 2 - Math.abs(pos[j][0] - pos[i][0]) > 0.5 && (h[i] + h[j]) / 2 - Math.abs(pos[j][1] - pos[i][1]) > 0.5) { ok = false; break; }
      if (ok) break;
    }
    s = Math.max(0.7, Math.min(1, s));
    sl.forEach(function (e, k) { e.style.left = (pos[k][0] / W * 100) + '%'; e.style.top = (pos[k][1] / Hh * 100) + '%'; e.style.transform = s < 0.999 ? 'translate(-50%,-50%) scale(' + s.toFixed(2) + ')' : ''; });
  }
  (function () {
    var rt = 0, f = function () { clearTimeout(rt); rt = setTimeout(tacFit, 80); };
    window.addEventListener('resize', f); window.addEventListener('orientationchange', f);
    var dr = null, swallow = 0;
    function tgt(x, y) { var e = document.elementFromPoint(x, y); return e && e.closest ? e.closest('.nx-xi .pcard[data-act="tslot"]') : null; }
    function clean() { document.querySelectorAll('.tdrop').forEach(function (e) { e.classList.remove('tdrop'); }); if (dr) { if (dr.g) dr.g.remove(); dr.card.classList.remove('tdrag-src'); } document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', cn); dr = null; }
    function mv(e) {
      if (!dr || e.pointerId !== dr.id) return;
      if (!dr.g) {
        if (Math.abs(e.clientX - dr.x) + Math.abs(e.clientY - dr.y) < 10) return;
        var r = dr.card.getBoundingClientRect(), g = dr.card.cloneNode(true); g.className += ' tdrag-g'; g.style.width = r.width + 'px'; g.removeAttribute('data-act');
        document.body.appendChild(g); dr.g = g; dr.w = r.width; dr.h = r.height; dr.card.classList.add('tdrag-src');
      }
      e.preventDefault(); dr.g.style.left = (e.clientX - dr.w / 2) + 'px'; dr.g.style.top = (e.clientY - dr.h / 2) + 'px';
      var t = tgt(e.clientX, e.clientY); document.querySelectorAll('.tdrop').forEach(function (x) { if (x !== t) x.classList.remove('tdrop'); }); if (t && t !== dr.card) t.classList.add('tdrop');
    }
    function up(e) {
      if (!dr || e.pointerId !== dr.id) return;
      var d = dr, t = d.g ? tgt(e.clientX, e.clientY) : null, moved = !!d.g; clean();
      if (!moved) return;
      swallow = Date.now() + 400;
      if (!t || t === d.card) return;
      var c = tacClub(), a = { t: d.card.dataset.t, i: +d.card.dataset.i }, b = { t: t.dataset.t, i: +t.dataset.i }, pa = tAt(c, a), pb = tAt(c, b), S_ = S().players;
      var bad = function (id) { var p = id != null && id >= 0 ? S_[id] : null; return p && (p.inj > 0 || p.sus > 0) ? p : null; }, inA = b.t === 'x' ? bad(pa) : null, inB = a.t === 'x' ? bad(pb) : null;
      if (inA || inB) { var q = inA || inB; toast(G.pname(q) + ' não pode jogar (' + (q.inj > 0 ? 'lesionado' : 'castigado') + ').', true); return; }
      if (a.t === 'x' && (pb == null || pb < 0) && b.t === 'x') { toast('Arrasta para cima de um jogador, ou escolhe primeiro um suplente para este lugar.', true); return; }
      tSwap(c, b, pa); U.tsel = null; if (!U.tor) autosaveSoon(); rerender();
    }
    function cn(e) { clean(); }
    document.addEventListener('pointerdown', function (e) {
      if (dr || (e.button || 0) !== 0 || !e.isPrimary) return;
      var card = e.target.closest && e.target.closest('.nx-xi .pcard[data-act="tslot"]'); if (!card || card.classList.contains('empty') || document.querySelector('.ov.tov')) return;
      dr = { card: card, id: e.pointerId, x: e.clientX, y: e.clientY, g: null };
      document.addEventListener('pointermove', mv, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', cn);
    }, true);
    document.addEventListener('click', function (e) { if (Date.now() < swallow) { e.stopPropagation(); e.preventDefault(); swallow = 0; } }, true);
  })();

  // ---------- jogos ----------
  // v63: o calendário mostra também a época por semanas (mercado, pausas para seleções, torneios de juniores) e a data de cada jogo
  function seasonPeriods() {
    var s = S(), h = H(), W = G.WIN_S, V = G.WIN_W, L = G.LEAGUE_LAST, E = G.SEASON_WEEKS;
    var rng = function (a, b) { return G.dayDate(s.season, a, 0) + ' – ' + G.dayDate(s.season, b, 5); };
    var st = function (a, b) { var w = s.week; if (w > b) return '<span class="dim">terminado</span>'; if (w >= a) { var n = b - w; return '<b class="win">' + (n ? 'a decorrer · fecha daqui a ' + n + ' semana' + (n > 1 ? 's' : '') : 'último dia: esta semana') + '</b>'; } var k = a - w; return '<span class="acc">daqui a ' + k + ' semana' + (k > 1 ? 's' : '') + '</span>'; };
    var P = [
      { c: 'pre', ic: '🏃', n: 'Pré-época', a: 1, b: 2 },
      { c: 'mk', ic: '🔀', n: 'Mercado de verão', a: W[0], b: W[1] },
      { c: 'mk', ic: '🔀', n: 'Mercado de inverno', a: V[0], b: V[1] }
    ];
    G.IB.forEach(function (w) { P.push({ c: 'ib', ic: '✈️', n: 'Pausa para as seleções', a: w, b: w }); });
    if (G.featOpen(h, 'youth')) G.YT.forEach(function (t) { P.push({ c: 'yt', ic: '🏆', n: t.n, a: t.w, b: t.w + 2 }); });
    P.push({ c: 'end', ic: '📣', n: 'Última jornada do campeonato', a: L, b: L });
    P.push({ c: 'end', ic: '🎉', n: 'Fim da época', a: E, b: E });
    P.sort(function (x, y) { return x.a - y.a; });
    P.forEach(function (x) { x.d = rng(x.a, x.b); x.st = st(x.a, x.b); });
    return P;
  }
  // lista resumida: pausas e torneios de juniores numa linha cada (com o próximo em destaque)
  // ---------- v82: calendário redesenhado ----------
  // A época tem 50 semanas de 6 dias (Seg-Sáb), a começar a 8 de agosto: o dia i (0..299) é a semana (i/6|0)+1, dia i%6.
  // Vista Mês (grelha com datas reais, um dia escolhido com os detalhes e atalhos), Época (12 meses em miniatura) e Jogos (lista).
  // Filtros (U.calF) que também servem de legenda: jogos, mercado, seleções, torneios de juniores, aniversários.
  var CAL_F = [['jg', '⚽', 'Jogos'], ['mk', '🔀', 'Mercado'], ['ib', '✈️', 'Seleções'], ['yt', '🏆', 'Juniores'], ['bd', '🎂', 'Aniversários']];
  var MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  var DAYL = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  function calDt(i) { var s = S(); return new Date(Date.UTC(s.season, 7, 8 + i)); }
  function calDay(i) { var d = calDt(i); return DAYN[i % 6] + ' ' + d.getUTCDate() + ' ' + MESES[d.getUTCMonth()].slice(0, 3); }
  function calToday() { var s = S(); return Math.min(G.SEASON_WEEKS * 6 - 1, (s.week - 1) * 6 + (U.day || 0)); }
  function calRel(i) { var n = i - calToday(); return n === 0 ? 'hoje' : n === 1 ? 'amanhã' : n === -1 ? 'ontem' : n > 0 ? 'daqui a ' + n + ' dias' : 'há ' + (-n) + ' dias'; }
  function calFilt() { var f = U.calF || {}; var o = {}; CAL_F.forEach(function (x) { o[x[0]] = f[x[0]] !== 0; }); return o; }
  function calRes(f, cid) {
    if (!f.done) return '';
    var gf = f.h === cid ? f.hg : f.ag, ga = f.h === cid ? f.ag : f.hg, r = gf > ga ? 'V' : gf < ga ? 'D' : 'E';
    if (f.ko && gf === ga) r = f.pw === cid ? 'V' : 'D';
    return r;
  }
  // todos os acontecimentos da época, por dia; bandas (períodos) por dia
  function calData() {
    var s = S(), h = H(), c = myClub(), N = G.SEASON_WEEKS * 6, ev = {}, band = [], W = G.WIN_S, V = G.WIN_W, yOn = G.featOpen(h, 'youth');
    var add = function (i, e) { if (i < 0 || i >= N) return; (ev[i] = ev[i] || []).push(e); };
    var ix = function (w, d) { return (w - 1) * 6 + d; };
    for (var i = 0; i < N; i++) band[i] = {};
    var mark = function (a, b, k) { for (var i = ix(a, 0); i <= ix(b, 5) && i < N; i++) band[i][k] = 1; };
    mark(W[0], W[1], 'mk'); mark(V[0], V[1], 'mk'); mark(1, 2, 'pre');
    G.IB.forEach(function (w) { mark(w, w, 'ib'); add(ix(w, 0), { k: 'ib', ic: '✈️', t: 'Pausa para as seleções', s: 'Sem jogos do campeonato nesta semana; os internacionais vão às seleções.' }); });
    if (yOn) G.YT.forEach(function (t) { mark(t.w, t.w + 2, 'yt'); add(ix(t.w, 0), { k: 'yt', ic: '🏆', t: t.n, s: 'Torneio de juniores · semanas ' + t.w + '-' + (t.w + 2), go: 'yt' }); });
    [[W, 'verão'], [V, 'inverno']].forEach(function (x) {
      add(ix(x[0][0], 0), { k: 'mk', ic: '🔓', t: 'Abre o mercado de ' + x[1], s: 'Podes contratar e vender até ' + G.dayDate(s.season, x[0][1], 5) + '.', go: 'mk' });
      add(ix(x[0][1], 5), { k: 'mk', ic: '🔒', t: 'Último dia do mercado de ' + x[1], s: 'Depois de hoje só reabre ' + (x[1] === 'verão' ? 'em ' + G.dayDate(s.season, V[0], 0) : 'na próxima época') + '.', go: 'mk' });
    });
    add(0, { k: 'ss', ic: '🏃', t: 'Início da pré-época', s: 'Semanas 1-2: jogos de preparação e mercado aberto.' });
    add(ix(G.LEAGUE_LAST, 5), { k: 'ss', ic: '📣', t: 'Última jornada do campeonato', s: '' });
    add(ix(G.SEASON_WEEKS, 5), { k: 'ss', ic: '🎉', t: 'Fim da época', s: 'Prémios, subidas e descidas, contratos e juniores que sobem.' });
    var fx = s.fx.filter(function (f) { return f.h === c.id || f.a === c.id; }).sort(function (a, b) { return a.w - b.w; });
    var nf = G.nextOppText(c.id);
    fx.forEach(function (f) { add(ix(f.w, MATCHDAY), { k: 'jg', f: f, next: f === nf }); });
    var d0 = Math.round(Date.UTC(s.season, 7, 8) / 864e5);
    G.squad(c.id).forEach(function (p) {
      if (p.dob == null) return; var b = new Date(p.dob * 864e5);
      [s.season, s.season + 1].forEach(function (yr) {
        var i = Math.round(Date.UTC(yr, b.getUTCMonth(), b.getUTCDate()) / 864e5) - d0, a = yr - b.getUTCFullYear();
        if (i >= 0 && i < N) add(i, { k: 'bd', ic: '🎂', p: p, age: a, jr: p.yth && (a === 18 || a === 19) });
      });
    });
    return { ev: ev, band: band, fx: fx, nf: nf, N: N };
  }
  // meses da época: { y, m, a (1.º dia), b (último dia) }
  function calMonths(N) {
    var L = [];
    for (var i = 0; i < N; i++) { var d = calDt(i), k = d.getUTCFullYear() * 12 + d.getUTCMonth(), l = L[L.length - 1]; if (!l || l.k !== k) L.push({ k: k, y: d.getUTCFullYear(), m: d.getUTCMonth(), a: i, b: i }); else l.b = i; }
    return L;
  }
  function calMonthOf(L, i) { for (var k = 0; k < L.length; k++) if (i >= L[k].a && i <= L[k].b) return k; return 0; }
  function calShow(e, F) { return e.k === 'ss' || F[e.k]; }
  function calOpp(f, c) { return club(f.h === c.id ? f.a : f.h); }
  function calVenue(f, c) { return f.n ? 'N' : f.h === c.id ? 'C' : 'F'; }
  // célula de um dia na grelha do mês
  function calCell(i, D, F, M, today, sel) {
    var c = myClub(), d = calDt(i), out = i < M.a || i > M.b, E = (D.ev[i] || []).filter(function (e) { return calShow(e, F); }), B = D.band[i] || {};
    var cls = 'cd' + (out ? ' out' : '') + (i < today ? ' past' : '') + (i === today ? ' now' : '') + (i === sel ? ' sel' : '') + (i % 6 === MATCHDAY ? ' md' : '');
    var g = E.filter(function (e) { return e.k === 'jg'; }), ic = '';
    var mt = g.map(function (e) {
      var f = e.f, o = calOpp(f, c), r = calRes(f, c.id);
      return '<span class="cdm' + (r ? ' r' + r : '') + (e.next ? ' nx' : '') + '">' + crest(o, 18) + '<span class="cdo">' + esc(o.name) + '</span><em>' + (f.done ? f.hg + '-' + f.ag : calVenue(f, c)) + '</em></span>';
    }).join('');
    var seen = {}; E.forEach(function (e) { if (e.k !== 'jg' && !seen[e.ic]) { seen[e.ic] = 1; ic += '<i>' + e.ic + '</i>'; } });
    var st = ['mk', 'ib', 'yt', 'pre'].filter(function (k) { return B[k] && (k === 'pre' || F[k]); }).map(function (k) { return '<b class="' + k + '"></b>'; }).join('');
    var tl = calDay(i) + (E.length ? ': ' + E.map(function (e) { return e.k === 'jg' ? 'jogo com ' + calOpp(e.f, c).name : e.k === 'bd' ? 'aniversário de ' + G.pname(e.p) : e.t; }).join(', ') : '');
    return '<button class="' + cls + '" data-act="cald" data-i="' + i + '" aria-label="' + esc(tl) + '"' + (i === sel ? ' aria-pressed="true"' : '') + '><span class="cdn">' + d.getUTCDate() + '</span>' + (ic ? '<span class="cdi">' + ic + '</span>' : '') + mt + (st ? '<span class="cds">' + st + '</span>' : '') + '</button>';
  }
  function calMonthGrid(D, F, L, mi, today, sel) {
    var M = L[mi], w0 = (M.a / 6 | 0), w1 = (M.b / 6 | 0), h = '<div class="calg" role="grid" aria-label="' + MESES[M.m] + ' ' + M.y + '"><span class="cgh wk">Sem.</span>' + DAYN.map(function (x, k) { return '<span class="cgh' + (k === MATCHDAY ? ' md' : '') + '">' + x + '</span>'; }).join('');
    for (var w = w0; w <= w1; w++) {
      h += '<span class="cwk' + (w + 1 === S().week ? ' now' : '') + '">' + (w + 1) + '</span>';
      for (var k = 0; k < 6; k++) h += calCell(w * 6 + k, D, F, M, today, sel);
    }
    return h + '</div>';
  }
  // detalhes do dia escolhido, com atalhos
  function calDetail(i, D, F) {
    var s = S(), c = myClub(), d = calDt(i), w = (i / 6 | 0) + 1, B = D.band[i] || {}, E = (D.ev[i] || []).filter(function (e) { return calShow(e, F); }), today = calToday();
    var pills = '';
    pills += B.mk ? nxPill('<i></i>Mercado aberto', 'on') : '<span class="nx-pill">🔒 Mercado fechado</span>';
    if (B.ib) pills += '<span class="nx-pill cib">🌍 Seleções</span>';
    if (B.yt) pills += '<span class="nx-pill cyt">🏆 Torneio de juniores</span>';
    if (B.pre) pills += '<span class="nx-pill">🏃 Pré-época</span>';
    var h = '<div class="cdt-h"><div><b>' + DAYL[i % 6] + ', ' + d.getUTCDate() + ' de ' + MESES[d.getUTCMonth()].toLowerCase() + ' de ' + d.getUTCFullYear() + '</b><small>Semana ' + w + ' · ' + calRel(i) + '</small></div>' + (i !== today ? '<button class="sm" data-act="calgo" data-i="' + today + '">Hoje</button>' : '') + '</div><div class="cdt-p">' + pills + '</div>';
    if (!E.length) h += '<p class="nx-sub" style="margin:8px 0 0">' + (i % 6 === MATCHDAY ? 'Sem jogo teu neste sábado.' : 'Dia de treino, sem nada marcado. Os jogos são ao sábado.') + '</p>';
    E.forEach(function (e) {
      if (e.k === 'jg') {
        var f = e.f, o = calOpp(f, c), r = calRes(f, c.id), v = calVenue(f, c), hm = club(f.h), aw = club(f.a);
        h += '<div class="cdt-m' + (r ? ' r' + r : '') + '"><div class="cdt-mt"><small>' + esc(G.compName(f)) + ' · ' + (v === 'C' ? 'em casa' : v === 'F' ? 'fora' : 'campo neutro') + '</small>' +
          (r ? '<span class="res ' + r + '">' + r + '</span>' : e.next ? nxPill('<i></i>Próximo jogo', 'hot') : '') + '</div>' +
          '<div class="cdt-sc"><span class="t">' + crest(hm, 34) + '<b>' + esc(hm.name) + '</b></span><span class="sc">' + (f.done ? f.hg + ' - ' + f.ag : 'vs') + '</span><span class="t">' + crest(aw, 34) + '<b>' + esc(aw.name) + '</b></span></div>' +
          (f.pt ? '<small class="cdt-pen">Penáltis ' + f.pt + '</small>' : '') +
          '<div class="cdt-a">' + (f.done ? '<button class="sm" data-act="fxdetail" data-w="' + f.w + '" data-h="' + f.h + '">⚽ Marcadores</button>' : '') +
          (e.next ? '<button class="pri sm" data-act="tab" data-t="prep">🎯 Preparar o jogo</button><button class="sm" data-act="tab" data-t="tactics">📋 Tática</button>' : '') +
          '<button class="sm" data-act="calopp" data-c="' + o.id + '">👥 Plantel do ' + esc(o.name) + '</button>' + (S().leagues[f.comp] ? '<button class="sm" data-act="tab" data-t="tables">📊 Tabela</button>' : f.comp !== 'YT' ? '<button class="sm" data-act="tab" data-t="cups">🏆 Taças</button>' : '') + '</div></div>';
      } else if (e.k === 'bd') {
        h += nxLi('🎂', '<b>' + esc(G.pname(e.p)) + '</b> faz ' + e.age + ' anos<small>' + (e.jr ? (e.age === 18 ? 'Júnior: a partir de agora pode subir à equipa principal sem penalização' : 'Júnior: tem de subir ou sair no fim da época') : (e.p.yth ? 'Academia · ' + G.ESC[G.escOf(e.p)].n : G.POS_PT[e.p.pos] + ' do plantel principal')) + '</small>', { act: ' data-act="player" data-p="' + e.p.id + '"', cls: e.jr ? 'cbdj' : '' });
      } else {
        var go = e.go === 'mk' ? ' data-act="tab" data-t="transfers"' : e.go === 'yt' ? ' data-act="calyt"' : '';
        h += nxLi(e.ic, '<b>' + esc(e.t) + '</b>' + (e.s ? '<small>' + esc(e.s) + '</small>' : ''), go ? { act: go } : { r: '' , cls: 'nogo' });
      }
    });
    return h;
  }
  function calNext(D, F, n) {
    var t = calToday(), L = [];
    for (var i = t; i < D.N && L.length < n; i++) (D.ev[i] || []).forEach(function (e) { if (L.length < n && calShow(e, F) && !(e.k === 'jg' && e.f.done)) L.push([i, e]); });
    var c = myClub();
    if (!L.length) return nxEmpty('🎉', 'Nada marcado', 'Até ao fim da época não há mais nada no calendário.');
    return '<div class="cnx">' + L.map(function (x) {
      var i = x[0], e = x[1], t = e.k === 'jg' ? (calVenue(e.f, c) === 'F' ? '✈️ ' : '🏟️ ') + esc(calOpp(e.f, c).name) : e.k === 'bd' ? esc(G.pname(e.p)) + ' faz ' + e.age : esc(e.t);
      return nxLi(e.k === 'jg' ? '⚽' : e.ic, '<b>' + t + '</b><small>' + calDay(i) + (e.k === 'jg' ? ' · ' + esc(G.compName(e.f)) : '') + '</small>', { act: ' data-act="calgo" data-i="' + i + '"', r: '<span class="cnr">' + calRel(i) + '</span>' });
    }).join('') + '</div>';
  }
  function calSeason(D, F, L, today) {
    var c = myClub();
    return '<div class="cyr">' + L.map(function (M, k) {
      var w0 = (M.a / 6 | 0), w1 = (M.b / 6 | 0), g = '', n = 0, rs = { V: 0, E: 0, D: 0 };
      for (var w = w0; w <= w1; w++) for (var j = 0; j < 6; j++) {
        var i = w * 6 + j, B = D.band[i] || {}, E = (D.ev[i] || []).filter(function (e) { return calShow(e, F); }), jg = E.filter(function (e) { return e.k === 'jg'; })[0];
        var bk = ['mk', 'yt', 'ib', 'pre'].filter(function (x) { return B[x] && (x === 'pre' || F[x]); })[0] || '';
        var r = jg ? calRes(jg.f, c.id) : '';
        if (jg && i >= M.a && i <= M.b) { n++; if (r) rs[r]++; }
        g += '<span class="cy ' + bk + (i < M.a || i > M.b ? ' out' : '') + (i === today ? ' now' : '') + '">' + (jg && !(i < M.a || i > M.b) ? '<i class="' + (r ? 'r' + r : 'up') + '"></i>' : E.some(function (e) { return e.k === 'bd'; }) && !(i < M.a || i > M.b) ? '<u></u>' : '') + '</span>';
      }
      var cur = today >= M.a && today <= M.b;
      return '<button class="cym' + (cur ? ' now' : '') + (M.b < today ? ' past' : '') + '" data-act="calmo" data-k="' + k + '" style="--d:' + Math.min(k, 10) + '"><span class="cyt"><b>' + MESES[M.m] + '</b><small>' + M.y + '</small></span><span class="cyg">' + g + '</span><small class="cys">' + (n ? n + ' jogo' + (n > 1 ? 's' : '') + (rs.V + rs.E + rs.D ? ' · ' + rs.V + 'V ' + rs.E + 'E ' + rs.D + 'D' : '') : 'sem jogos') + '</small></button>';
    }).join('') + '</div>';
  }
  function calList(D, L, today) {
    var c = myClub(), by = {};
    D.fx.forEach(function (f) { var i = (f.w - 1) * 6 + MATCHDAY, k = calMonthOf(L, i); (by[k] = by[k] || []).push([i, f]); });
    var ks = Object.keys(by).map(Number).sort(function (a, b) { return a - b; });
    if (!ks.length) return nxEmpty('⚽', 'Sem jogos marcados', 'Os jogos das taças aparecem depois dos sorteios.');
    return ks.map(function (k) {
      return '<div class="cls"><h4>' + MESES[L[k].m] + ' ' + L[k].y + '</h4>' + by[k].map(function (x) {
        var i = x[0], f = x[1], o = calOpp(f, c), r = calRes(f, c.id), v = calVenue(f, c), nx = f === D.nf;
        return '<button class="clr' + (r ? ' r' + r : '') + (nx ? ' nx' : '') + (i < today && !f.done ? ' past' : '') + '" data-act="calgo" data-i="' + i + '"><span class="cld"><b>' + calDt(i).getUTCDate() + '</b><small>' + MESES[calDt(i).getUTCMonth()].slice(0, 3) + '</small></span>' + crest(o, 26) +
          '<span class="clo"><b>' + esc(o.name) + '</b><small>' + esc(G.compName(f)) + ' · ' + (v === 'C' ? 'casa' : v === 'F' ? 'fora' : 'neutro') + '</small></span>' +
          '<span class="clx">' + (f.done ? '<span class="res ' + r + '">' + r + '</span><b>' + f.hg + '-' + f.ag + '</b>' : nx ? nxPill('<i></i>Próximo', 'hot') : '<small>' + calRel(i) + '</small>') + '</span></button>';
      }).join('') + '</div>';
    }).join('');
  }
  function tabFixtures(m) {
    var s = S(), c = myClub(), D = calData(), L = calMonths(D.N), F = calFilt(), today = calToday();
    var key = s.season + '.' + s.week + '.' + (U.day || 0);
    if (U.calK !== key || U.calSel == null || U.calSel >= D.N) { U.calK = key; U.calSel = today; U.calM = calMonthOf(L, today); }
    if (U.calM == null || U.calM < 0 || U.calM >= L.length) U.calM = calMonthOf(L, U.calSel);
    var V = U.calV || 'm', mi = U.calM, M = L[mi], nf = D.nf, op = nf ? calOpp(nf, c) : null, nfi = nf ? (nf.w - 1) * 6 + MATCHDAY : 0;
    var win = G.WINDOW(s.week), we = win ? G.winEnd(s.week) : 0;
    var html = '<div class="nx nx-cal">' + nxHead('📅', 'Calendário', 'Época ' + s.season + '/' + String(s.season + 1).slice(2) + ' · semana ' + s.week + ' de ' + G.SEASON_WEEKS + ' · ' + dayLabel(), win ? nxPill('<i></i>Mercado aberto', 'on') : nxPill('🔒 Mercado fechado', ''),
      '<button class="nx-kpi tapc" data-act="calgo" data-i="' + nfi + '"' + (nf ? '' : ' disabled') + '><i aria-hidden="true">⚽</i><span><small>Próximo jogo</small><b>' + (op ? esc(op.name) : '—') + '</b>' + (nf ? '<em>' + calDay(nfi) + ' · ' + calRel(nfi) + '</em>' : '') + '</span></button>' +
      '<button class="nx-kpi tapc" data-act="calgo" data-i="' + (win ? (we - 1) * 6 + 5 : s.week < G.WIN_W[0] ? (G.WIN_W[0] - 1) * 6 : (G.SEASON_WEEKS - 1) * 6 + 5) + '"><i aria-hidden="true">' + (win ? '🔓' : '🔒') + '</i><span><small>Mercado</small><b>' + (win ? 'Aberto' : 'Fechado') + '</b><em>' + (win ? 'fecha ' + G.dayDate(s.season, we, 5) + ' · ' + calRel((we - 1) * 6 + 5) : s.week < G.WIN_W[0] ? 'abre ' + G.dayDate(s.season, G.WIN_W[0], 0) + ' · ' + calRel((G.WIN_W[0] - 1) * 6) : 'abre na próxima época') + '</em></span></button>' +
      nxKpi('🏁', 'Posição', posIn(c.id) + 'º'));
    html += '<div class="cal-bar">' + nxSeg('calv', V, [['m', '🗓️ Mês'], ['e', '📆 Época'], ['j', '⚽ Jogos']], 'Vista') +
      '<div class="cal-f" role="group" aria-label="Mostrar">' + CAL_F.map(function (x) { if (x[0] === 'yt' && !G.featOpen(H(), 'youth')) return ''; return '<button class="cfc c' + x[0] + (F[x[0]] ? ' on' : '') + '" data-act="calf" data-k="' + x[0] + '" aria-pressed="' + F[x[0]] + '"><b></b>' + x[1] + ' ' + x[2] + '</button>'; }).join('') + '</div></div>';
    if (V === 'e') html += nxCard(calSeason(D, F, L, today), { t: 'Época ' + s.season + '/' + String(s.season + 1).slice(2), ic: '📆', d: 1 });
    else if (V === 'j') html += nxCard(calList(D, L, today), { t: 'Jogos do ' + esc(c.name), ic: '⚽', n: D.fx.length, sub: 'Toca num jogo para ver o dia, o resultado e os atalhos.', d: 1, cls: 'cal-jl' });
    else {
      var nav = '<div class="cal-nav"><button class="sm" data-act="calm" data-d="-1"' + (mi ? '' : ' disabled') + ' aria-label="Mês anterior">‹</button><b>' + MESES[M.m] + ' <small>' + M.y + '</small></b><button class="sm" data-act="calm" data-d="1"' + (mi < L.length - 1 ? '' : ' disabled') + ' aria-label="Mês seguinte">›</button>' + (today < M.a || today > M.b ? '<button class="sm" data-act="calgo" data-i="' + today + '">Hoje</button>' : '') + '</div>';
      html += '<div class="cal-main">' + nxCard(nav + calMonthGrid(D, F, L, mi, today, U.calSel), { cls: 'cal-mo', d: 1 }) +
        '<div class="cal-side">' + nxCard(calDetail(U.calSel, D, F), { cls: 'cal-dt', d: 2 }) + nxCard(calNext(D, F, 6), { t: 'A seguir', ic: '⏭️', d: 3 }) + '</div></div>';
    }
    m.innerHTML = html + '</div>';
  }
  // no telemóvel o detalhe do dia fica por baixo da grelha: mostra-o depois de escolher um dia
  function calFocus(force) {
    var e = $('.cal-dt'); if (!e) return; var r = e.getBoundingClientRect();
    if (force || r.top > innerHeight - 120) e.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function fxWeek(w) {
    var s = S(), r = $('#fxw' + w), P = seasonPeriods().filter(function (x) { return w >= x.a && w <= x.b; });
    var t = 'Semana ' + w + ' · ' + G.dayDate(s.season, w, 0) + ' – ' + G.dayDate(s.season, w, 5) + (P.length ? ' · ' + P.map(function (x) { return x.n; }).join(', ') : '');
    if (r) { r.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); r.classList.remove('flash'); void r.offsetWidth; r.classList.add('flash'); toast(t); }
    else toast(t + ' · sem jogos teus');
  }
  function fxDetail(w, h) {
    var f = S().fx.filter(function (x) { return x.w === w && x.h === h; })[0]; if (!f) return;
    var html = '<div class="ov" data-act="closeov"><div class="modal" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>' + esc(club(f.h).name) + ' ' + f.hg + '-' + f.ag + ' ' + esc(club(f.a).name) + '</h2><p class="dim">' + esc(G.compName(f)) + (f.pt ? ' · penáltis ' + f.pt : '') + '</p>' +
      '<table>' + (f.ev || []).map(function (e) { var p = S().players[e[3]]; return '<tr><td class="dim">' + e[2] + '\'</td><td>' + (e[0] === 'g' ? '⚽' : '🟥') + '</td><td>' + (p ? esc(G.pname(p)) : '?') + '</td><td class="dim">' + esc(club(e[1] ? f.a : f.h).name) + '</td></tr>'; }).join('') + '</table></div></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', html);
  }

  // ---------- classificações ----------
  function leagueOpts(sel) {
    return Object.keys(DATA.countries).map(function (cn) {
      return '<optgroup label="' + DATA.countries[cn].name + '">' + Object.keys(S().leagues).filter(function (k) { return S().leagues[k].c === cn; }).map(function (k) { return '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + esc(S().leagues[k].name) + '</option>'; }).join('') + '</optgroup>';
    }).join('');
  }
  function tableHTML(comp, g, L) {
    var t = G.standings(comp, g), n = t.length;
    var upN = 0, dnN = 0, clN = 0;
    if (L) { upN = L.up ? Math.ceil(L.up / L.groups.length) : 0; dnN = L.downG ? (L.downG[g] || 0) : (L.down || 0); if (L.tier === 1) clN = G.CL_ALLOC[L.c] || 0; }
    if (comp === 'CL' || comp === 'EL' || comp === 'ECL') upN = 2;
    var hum = {}; S().humans.forEach(function (h) { hum[h.club] = h; });
    return '<div class="tbl-wrap"><table class="lt"><tr><th>#</th><th>Clube</th><th class="n">J</th><th class="n">V</th><th class="n">E</th><th class="n">D</th><th class="n">GM</th><th class="n">GS</th><th class="n">DG</th><th class="n">Pts</th><th>Forma</th></tr>' +
      t.map(function (r, i) {
        var cls = r.id === H().club ? 'me' : hum[r.id] ? 'hum' : '';
        if (i < upN) cls += ' zup'; else if (i < clN) cls += ' zcl'; else if (i >= n - dnN) cls += ' zdn';
        return '<tr class="' + cls + '"><td>' + (i + 1) + '</td><td><b class="cn">' + cnC(club(r.id), 16) + '</b>' + (hum[r.id] ? ' <span class="dot" style="background:' + COLORS[hum[r.id].color % 8] + '" title="' + esc(hum[r.id].name) + '"></span>' : '') + (club(r.id).isB ? ' <span class="dim">(B)</span>' : '') + '</td><td class="n">' + r.j + '</td><td class="n">' + r.v + '</td><td class="n">' + r.e + '</td><td class="n">' + r.d + '</td><td class="n">' + r.gm + '</td><td class="n">' + r.gs + '</td><td class="n">' + (r.gm - r.gs) + '</td><td class="n"><b>' + r.pts + '</b></td><td>' + r.form.slice(-5).map(function (x) { return '<span class="res ' + x + '">' + x + '</span>'; }).join(' ') + '</td></tr>';
      }).join('') + '</table></div>';
  }
  function tabTables(m) {
    var c = myClub(); var lg = U.lgSel || c.lg, L = S().leagues[lg];
    var g = U.grpSel != null && U.grpSel < L.groups.length ? U.grpSel : (lg === c.lg ? c.grp : 0);
    var html = '<div class="panel"><div class="row"><select id="lgsel">' + leagueOpts(lg) + '</select>' +
      (L.groups.length > 8 ? '<select id="grpsel">' + L.groupNames.map(function (n, i) { return '<option value="' + i + '"' + (i === g ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>' : L.groups.length > 1 ? '<div class="seg">' + L.groupNames.map(function (n, i) { return '<button class="' + (i === g ? 'on' : '') + '" data-act="grp" data-g="' + i + '">' + n + '</button>'; }).join('') + '</div>' : '') + '</div><br>' +
      tableHTML(lg, g, L) + '</div>';
    // resultados recentes
    var wk = U.resWeek || lastPlayedWeek(lg);
    var res = S().fx.filter(function (f) { return f.comp === lg && f.g === g && f.w === wk; });
    var weeks = {}; S().fx.forEach(function (f) { if (f.comp === lg && f.g === g) weeks[f.w] = 1; });
    var wl = Object.keys(weeks).map(Number).sort(function (a, b) { return a - b; });
    html += '<div class="grid2"><div class="panel"><div class="row"><h3 class="grow">Jornada</h3><select id="wksel">' + wl.map(function (w, i) { return '<option value="' + w + '"' + (w === wk ? ' selected' : '') + '>Jornada ' + (i + 1) + ' (' + G.weekDate(S().season, w) + ')</option>'; }).join('') + '</select></div><table>' +
      res.map(function (f) { return '<tr' + (f.done ? ' class="click" data-act="fxdetail" data-w="' + f.w + '" data-h="' + f.h + '"' : '') + '><td class="n">' + esc(club(f.h).name) + '</td><td style="text-align:center"><b>' + (f.done ? f.hg + ' - ' + f.ag : 'vs') + '</b></td><td>' + esc(club(f.a).name) + '</td></tr>'; }).join('') + '</table></div>' +
      '<div class="panel"><h3>Melhores marcadores</h3><table>' + G.topScorers(lg, 12).map(function (p, i) { return '<tr class="click" data-act="player" data-p="' + p.id + '"><td>' + (i + 1) + '</td><td>' + esc(G.pname(p)) + '</td><td class="dim">' + esc(club(p.club).name) + '</td><td class="n"><b>' + p.g + '</b></td></tr>'; }).join('') + '</table></div></div>';
    m.innerHTML = html;
    $('#lgsel').onchange = function () { U.lgSel = this.value; U.grpSel = 0; U.resWeek = null; render(); };
    $('#wksel').onchange = function () { U.resWeek = +this.value; render(); };
    if ($('#grpsel')) $('#grpsel').onchange = function () { U.grpSel = +this.value; U.resWeek = null; render(); };
  }
  function lastPlayedWeek(lg) { var w = 0, first = 99; S().fx.forEach(function (f) { if (f.comp === lg) { if (f.done && f.w > w) w = f.w; if (f.w < first) first = f.w; } }); return w || first; }

  // ---------- taças e Europa ----------
  function intlHTML(list) {
    return '<table>' + list.map(function (x) { return '<tr><td>' + esc(x.n) + '</td><td><b>' + esc(x.w) + '</b>' + (x.r ? ' <span class="dim">· finalista ' + esc(x.r) + (x.f ? ' (' + x.f + ')' : '') + '</span>' : '') + (x.x ? ' <span class="dim">· ' + esc(x.x) + '</span>' : '') + (x.top ? '<br><span class="dim">Melhor marcador: ' + esc(x.top) + '</span>' : '') + '</td></tr>'; }).join('') + '</table>';
  }
  function tabCups(m) {
    var c = myClub(), sel = U.cupSel || ('CUP_' + c.c), EU = S().eu || {};
    var euOpts = [['CL', 'Grande Taça Europeia']].concat(['EL', 'ECL'].filter(function (k) { return EU[k]; }).map(function (k) { return [k, G.EU_CFG[k].name + '']; })).concat([['INTL', 'Supertaças, FIFA e seleções']]);
    var opts = '<optgroup label="Competições europeias e mundiais">' + euOpts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === sel ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</optgroup><optgroup label="Taças nacionais">' + Object.keys(S().cups).map(function (k) { var cp = S().cups[k]; return '<option value="' + cp.id + '"' + (cp.id === sel ? ' selected' : '') + '>' + esc(cp.name) + ' · ' + DATA.countries[cp.c].name + '</option>'; }).join('') + '</optgroup>' + (Object.keys(S().po || {}).length ? '<optgroup label="Play-offs de subida">' + Object.keys(S().po).map(function (k) { return '<option value="PO_' + k + '"' + ('PO_' + k === sel ? ' selected' : '') + '>' + esc(S().leagues[k].name) + '</option>'; }).join('') + '</optgroup>' : '');
    var html = '<div class="panel"><div class="row"><select id="cupsel">' + opts + '</select></div></div>';
    var eu = sel === 'CL' ? S().cl : EU[sel], cid = null, rds = null, csub = subTab('cupSub', 'jg', [['jg'], ['qd'], ['mc']]), grp = '', win = '';
    if (sel === 'INTL') {
      var yr = S().season + 1, nxt = [];
      nxt.push('Supertaças nacionais e Supertaça Continental: semana 2 de cada época (campeão vs vencedor da taça)');
      nxt.push('Taça Dois Continentes: todos os anos, no fim da época');
      nxt.push(['Campeonato da Europa ' + (yr + (4 - yr % 4) % 4), 'Campeonato do Mundo ' + (yr + ((2 - yr % 4) + 4) % 4), 'Taça Planetária de Clubes ' + (yr + ((1 - yr % 4) + 4) % 4), 'Taça das Nações ' + (yr % 2 === 1 ? yr : yr + 1)].join(' · '));
      html += '<div class="panel"><h3>Calendário internacional</h3>' + nxt.map(function (t) { return '<p class="dim" style="margin:3px 0">' + esc(t) + '</p>'; }).join('') + '</div>';
      var hs = (S().intl || []).slice().reverse();
      if (S().intlCur && S().intlCur.length) html += '<div class="panel"><h3>Esta época</h3>' + intlHTML(S().intlCur) + '</div>';
      html += hs.length ? hs.map(function (x) { return '<div class="panel"><h3>' + x.s + '/' + String(x.s + 1).slice(2) + '</h3>' + intlHTML(x.list) + '</div>'; }).join('') : '<div class="panel"><p class="dim">Os primeiros resultados internacionais aparecem no fim da primeira época.</p></div>';
    } else if (eu) {
      var nm = sel === 'CL' ? 'Grande Taça Europeia' : eu.name;
      if (eu.winner >= 0) win = '<div class="panel"><h2>🏆 Vencedor da ' + esc(nm) + ': ' + esc(club(eu.winner).name) + '</h2></div>';
      cid = sel; rds = eu.ko;
      grp = '<div class="grid2">' + eu.groups.map(function (g, i) { return '<div class="panel"><h3>Grupo ' + 'ABCDEFGH'[i] + '</h3>' + tableHTML(sel, i, null) + '</div>'; }).join('') + '</div>';
    } else if (sel.indexOf('PO_') === 0 && S().po && S().po[sel.slice(3)]) {
      var po = S().po[sel.slice(3)];
      if (po.winner >= 0) win = '<div class="panel"><h2>🏆 Vencedor do play-off: ' + esc(club(po.winner).name) + '</h2></div>';
      cid = sel; rds = po.ko;
    } else if (S().cups[sel.slice(4)]) {
      var cp = S().cups[sel.slice(4)];
      if (cp.winner >= 0) win = '<div class="panel"><h2>🏆 Vencedor: ' + esc(club(cp.winner).name) + '</h2></div>';
      cid = cp.id; rds = cp.rounds;
    } else html += '<div class="panel"><p class="dim">Esta competição ainda não começou (a Taça de Prata Europeia e a Taça de Bronze Europeia arrancam na próxima época).</p></div>';
    if (cid != null) {
      var ctabs = [['jg', 'Jogos', '📅', 0], ['qd', 'Quadro', '🗂️', 0], ['mc', 'Marcadores', '⚽', 0]];
      if (!rds.length && csub === 'jg' && !U.cupSubSet) csub = 'qd'; // sem eliminatórias (fase de grupos): abre no Quadro
      html += subBar('cupsub', csub, ctabs).replace('nx-tabs sb', 'nx-tabs sb minor') + win;
      if (csub === 'jg') html += rds.length ? koHTML(cid, eu ? rds : rds.slice().reverse()) : '<div class="nx">' + nxCard(nxEmpty('📅', 'Ainda sem eliminatórias', 'Quando começarem, os jogos aparecem aqui.')) + '</div>';
      else if (csub === 'qd') html += (grp + (rds.length ? quadroHTML(cid, rds) : '')) || '<div class="nx">' + nxCard(nxEmpty('🗂️', 'Quadro por preencher', 'Aparece quando houver eliminatórias.')) + '</div>';
      else html += cupScorers(cid);
    }
    m.innerHTML = html;
    $('#cupsel').onchange = function () { U.cupSel = this.value; U.cupSubSet = 0; render(); };
  }
  // v313: Quadro (quem passou em cada ronda) e Marcadores (golos da competição, somados dos jogos já feitos)
  function quadroHTML(comp, rounds) {
    var hum = {}; S().humans.forEach(function (h) { hum[h.club] = 1; });
    return rounds.map(function (r) {
      var ties = S().fx.filter(function (f) { return f.comp === comp && f.w === r.w && f.ko; }), done = ties.filter(function (f) { return f.done; }), pend = ties.length - done.length;
      var ws = done.map(function (f) { return G.winnerOf(f); }).filter(function (x) { return x >= 0; });
      ws.sort(function (a, b) { return (hum[b] ? 1 : 0) - (hum[a] ? 1 : 0); });
      return '<div class="panel"><h3>' + esc(r.name) + ' <span class="dim">· ' + ties.length + ' jogo' + (ties.length === 1 ? '' : 's') + (pend ? ' · ' + pend + ' por jogar' : '') + '</span></h3>' + (ws.length ? '<div class="row" style="flex-wrap:wrap;gap:4px">' + ws.slice(0, 40).map(function (id) { return '<span class="chip' + (hum[id] ? ' win' : '') + '">' + esc(club(id).name) + '</span>'; }).join('') + (ws.length > 40 ? '<span class="dim">… +' + (ws.length - 40) + '</span>' : '') + '</div>' : '<p>Ainda sem jogos feitos.</p>') + '</div>';
    }).join('');
  }
  function cupScorers(comp) {
    var gl = {}, ct = {};
    S().fx.forEach(function (f) { if (f.comp !== comp || !f.done) return; (f.ev || []).forEach(function (e) { if (e[0] !== 'g') return; gl[e[3]] = (gl[e[3]] || 0) + 1; ct[e[3]] = e[1] ? f.a : f.h; }); });
    var L = Object.keys(gl).map(function (id) { return { id: id, g: gl[id] }; }).filter(function (x) { return S().players[x.id]; }).sort(function (a, b) { return b.g - a.g; }).slice(0, 15);
    if (!L.length) return '<div class="nx">' + nxCard(nxEmpty('⚽', 'Ainda sem golos', 'Os melhores marcadores desta competição aparecem aqui.')) + '</div>';
    return '<div class="panel"><h3>⚽ Melhores marcadores</h3><table>' + L.map(function (x, i) { var p = S().players[x.id]; return '<tr class="click" data-act="player" data-p="' + p.id + '"><td>' + (i + 1) + '</td><td>' + esc(G.pname(p)) + '</td><td class="dim">' + esc(club(ct[x.id]).name) + '</td><td class="n"><b>' + x.g + '</b></td></tr>'; }).join('') + '</table></div>';
  }
  function koHTML(comp, rounds) {
    var hum = {}; S().humans.forEach(function (h) { hum[h.club] = 1; });
    return rounds.map(function (r) {
      var ties = S().fx.filter(function (f) { return f.comp === comp && f.w === r.w && f.ko; });
      ties.sort(function (a, b) { return (hum[b.h] || hum[b.a] ? 1 : 0) - (hum[a.h] || hum[a.a] ? 1 : 0); });
      var show = ties.slice(0, 64);
      return '<div class="panel"><h3>' + esc(r.name) + ' <span class="dim">· ' + G.weekDate(S().season, r.w) + '</span></h3><div class="tbl-wrap"><table>' + show.map(function (f) {
        var w = f.done ? G.winnerOf(f) : -1;
        return '<tr class="' + (hum[f.h] || hum[f.a] ? 'hum' : '') + '"><td class="n ' + (w === f.h ? 'acc' : '') + '">' + esc(club(f.h).name) + ' <span class="dim">(' + club(f.h).tier + 'ª)</span></td><td style="text-align:center"><b>' + (f.done ? f.hg + ' - ' + f.ag : 'vs') + '</b>' + (f.pt ? '<br><span class="dim">pen. ' + f.pt + '</span>' : '') + '</td><td class="' + (w === f.a ? 'acc' : '') + '">' + esc(club(f.a).name) + ' <span class="dim">(' + club(f.a).tier + 'ª)</span></td></tr>';
      }).join('') + '</table></div>' + (ties.length > show.length ? '<p class="dim">… e mais ' + (ties.length - show.length) + ' jogos.</p>' : '') + '</div>';
    }).join('');
  }

  // ---------- v146: Loja e Ouro Mister (estrutura; ainda sem pagamento real) ----------
  // Ouro Mister = moeda premium da CONTA (distinta do dinheiro do clube em M€). O saldo vive no servidor (Firestore wallets/{uid},
  // só as Cloud Functions escrevem). Sem sessão iniciada não há Ouro: é preciso entrar com a conta Google (compra-se na app Android, com o Google Play).
  // Os pacotes têm de bater com functions/loja.js (e os ids com os produtos da Play Console). Ver play-store/08-compras-na-app.md.
  var PACKS = [
    { id: 'ouro_100', g: 100, eur: 0.99, bonus: '' },
    { id: 'ouro_550', g: 550, eur: 4.99, bonus: '+10%' },
    { id: 'ouro_1200', g: 1200, eur: 9.99, bonus: '+20%' },
    { id: 'ouro_2600', g: 2600, eur: 19.99, bonus: '+30%' }
  ];
  // v148: itens à venda por Ouro Mister (preços provisórios, a confirmar). Os ids e custos têm de bater com ITENS em functions/loja.js.
  var SHOP_ITEMS = [
    { id: 'mestre', k: 'mestre', ic: '👑', n: 'Promoção a Mítico', g: 3000, d: 'Passa um jogador de Lendário a Mítico (teto de qualidade 99). Só serve para um Lendário já com a qualidade máxima (90). Também se consegue a jogar, com a Medalha Mítica (500 moedas, 1 por época).' },
    { id: 'evo_100', k: 'evo', pts: 100, ic: '🚀', n: 'Pack de evolução S', g: 60, d: '100 pontos de evolução para o inventário.' },
    { id: 'evo_300', k: 'evo', pts: 300, ic: '🚀', n: 'Pack de evolução M', g: 150, d: '300 pontos de evolução para o inventário.' },
    { id: 'evo_1000', k: 'evo', pts: 1000, ic: '🚀', n: 'Pack de evolução L', g: 450, d: '1.000 pontos de evolução para o inventário.' },
    { id: 'pk_0', k: 'pk', r: 0, ic: '📦', n: 'Pack Comum', g: 40, d: '3 jogadores. Os 3 são Comuns.' },
    { id: 'pk_1', k: 'pk', r: 1, ic: '📦', n: 'Pack Raro', g: 150, d: '3 jogadores. O 1.º é sempre Raro. Cada um dos outros 2 é Raro com 35% de probabilidade e Comum com 65%.' },
    { id: 'pk_2', k: 'pk', r: 2, ic: '📦', n: 'Pack Épico', g: 500, d: '3 jogadores. O 1.º é sempre Épico. Cada um dos outros 2 é Épico com 35% de probabilidade e Raro com 65%.' },
    { id: 'pk_3', k: 'pk', r: 3, ic: '📦', n: 'Pack Lendário', g: 1800, d: '3 jogadores. O 1.º é sempre Lendário. Cada um dos outros 2 é Lendário com 35% de probabilidade e Épico com 65%.' },
    { id: 'nome_clube', k: 'nome', ic: '🔤', n: 'Mudar nome do clube', g: 150, d: 'Escolhe um novo nome para o teu clube (3 a 28 caracteres). O emblema, as cores e o estádio ficam como estão.' }
  ];
  var SHOP = { bal: null, busy: false, err: '', loaded: false };
  var GCOIN = '<span class="gcoin" aria-hidden="true">M</span>';
  function shopSeen() { try { return !!localStorage.getItem('mfm_shop_seen'); } catch (e) { return true; } }
  // botão sempre visível na barra de cima: moeda verde com brilho; pulsa mais até abrires a Loja pela primeira vez
  function shopBtn() {
    if (!FEATURES.shop) return '';
    bonusRetomar();
    if (!SHOP.loaded && !SHOP.busy) { SHOP.busy = true; SHOPAPI.get().then(function (w) { SHOP.bal = w.gold; }, function () {}).then(function () { SHOP.busy = false; SHOP.loaded = true; var b = document.querySelector('.shopb .sb-n'); if (b && SHOP.bal != null) b.textContent = goldFmt(SHOP.bal); }); }
    return '<button class="shopb' + (shopSeen() ? '' : ' new') + (U.tab === 'shop' ? ' on' : '') + '" data-act="tab" data-t="shop" title="Loja · Ouro Mister" aria-label="Abrir a Loja">' + GCOIN + '<b class="sb-n">' + (SHOP.bal == null ? '' : goldFmt(SHOP.bal)) + '</b></button>';
  }
  // v161: a carta de Ouro das caixas só vale no jogo online, com a conta Google ligada, e para o treinador deste aparelho
  function ouroHookInit() { if (window.G && G.setLoja) G.setLoja(LOJA); if (window.G && G.setOuroHook) G.setOuroHook(function (i) { return !!(LOJA && S() && S().online && !S().mundo && ON.slot === i && shopRemote()); }); }
  function shopRemote() { var A = AUTH(); return !!(A && A.wallet && A.signedIn && A.signedIn()); }
  function goldFmt(n) { return (n || 0).toLocaleString('pt-PT'); }
  var ML_NOME = 150; // Ouro: nome do clube no Modo Online (tem de bater com NOME_CLUBE.PRECO em functions/loja.js)
  function itG(it) { return S() && S().mundo && it.k === 'nome' ? ML_NOME : it.g; }
  function eurOf(g) { return eurFmt(Math.ceil(g * GOLD_EUR * 100 - 1e-9) / 100); }
  function eurFmt(v) { return v.toFixed(2).replace('.', ',') + ' €'; }
  var SHOPAPI = {
    get: function () {
      if (shopRemote()) return AUTH().wallet.get();
      return Promise.resolve({ gold: 0 });
    },
    spend: function (it) { // gasta Ouro num item (o servidor confirma o custo)
      if (S() && S().mundo) return Promise.reject(new Error('A Loja de itens está desligada no Modo Online, para ninguém ter vantagem.'));
      if (shopRemote()) return AUTH().wallet.spend(it.id);
      return Promise.reject(new Error('Entra com a conta Google para usar o Ouro Mister.'));
    },
    signOk: function () { var A = AUTH(); return !!(A && A.wallet && A.wallet.signPay && !(A.anon && A.anon())); },
    signPrice: function (pr) { return AUTH().wallet.signPrice(pr.cls, pr.emerg, pr.hid); },
    signPay: function (pr) { return AUTH().wallet.signPay(pr.cls, pr.emerg, pr.hid); },
    signRefund: function (ref) { return AUTH().wallet.signRefund(ref); },
    delivered: function (w) { if (w && w.ref && shopRemote()) AUTH().wallet.entregue(w.ref).catch(function () {}); }, // marca a compra como entregue no registo
    np: function () { return ADS.pl('NativePurchases'); },
    // compra real com o Google Play: 1) paga no Google Play, 2) o servidor confirma o purchaseToken e credita, 3) só então a compra é consumida (e pode comprar-se outra vez)
    buy: function (p) {
      var NP = SHOPAPI.np();
      if (!shopRemote()) return Promise.reject(new Error('Entra com a conta Google para comprar Ouro Mister.'));
      if (!NP || !FEATURES.ads) return Promise.reject(new Error('As compras só estão disponíveis na app Android.'));
      return AUTH().wallet.acct().then(function (acct) { return NP.purchaseProduct({ productIdentifier: p.id, productType: 'inapp', appAccountToken: acct, autoAcknowledgePurchases: false }); }).then(function (tx) { return SHOPAPI.confirm(p.id, tx); });
    },
    confirm: function (id, tx) {
      var NP = SHOPAPI.np(), tok = tx && tx.purchaseToken; if (!tok) return Promise.reject(new Error('A compra não devolveu o código. Se pagaste, toca em «Recuperar compras».'));
      return AUTH().wallet.confirmGold(id, tok).then(function (r) { return Promise.resolve(NP.consumePurchase({ purchaseToken: tok })).catch(function () {}).then(function () { return r; }); });
    },
    // compras pagas que não chegaram a creditar (rede, app fechada a meio): o servidor não credita duas vezes o mesmo código
    recover: function () {
      var NP = SHOPAPI.np(); if (!NP || !shopRemote() || !FEATURES.ads) return Promise.resolve(0);
      return NP.getPurchases({ productType: 'inapp' }).then(function (r) {
        var list = ((r && r.purchases) || []).filter(function (x) { return x.purchaseToken && PACKS.some(function (p) { return p.id === x.productIdentifier; }); }), n = 0, chain = Promise.resolve();
        list.forEach(function (x) { chain = chain.then(function () { return SHOPAPI.confirm(x.productIdentifier, x).then(function (w) { n++; SHOP.bal = w.gold; }, function () {}); }); });
        return chain.then(function () { return n; });
      });
    },
    // preços do Google Play (na moeda do jogador)
    prices: function () {
      var NP = SHOPAPI.np(); if (!NP || !FEATURES.ads) return Promise.resolve();
      return Promise.all(PACKS.map(function (p) { return NP.getProduct({ productIdentifier: p.id, productType: 'inapp' }).then(function (r) { var x = r && (r.product || r); if (x && x.priceString) p.price = x.priceString; if (x && +x.price > 0 && x.currencyCode) { p.pn = +x.price; p.cur = x.currencyCode; } }, function () {}); }));
    }
  };
  function shopLoad() { SHOPAPI.get().then(function (w) { SHOP.bal = w.gold; SHOP.loaded = true; SHOP.err = ''; if (U.tab === 'shop') render(); }, function (e) { SHOP.loaded = true; SHOP.err = (e && e.message) || 'Não consegui ler o saldo.'; if (U.tab === 'shop') render(); }); }
  function tabShop(m) {
    if (!FEATURES.shop) { U.tab = 'home'; return render(); }
    if (!shopSeen()) { try { localStorage.setItem('mfm_shop_seen', '1'); } catch (e) {} var sb = document.querySelector('.shopb'); if (sb) sb.classList.remove('new'); }
    if (!SHOP.loaded && !SHOP.busy) { SHOP.busy = true; SHOPAPI.get().then(function (w) { SHOP.bal = w.gold; }, function (e) { SHOP.err = (e && e.message) || 'Não consegui ler o saldo.'; }).then(function () { SHOP.busy = false; SHOP.loaded = true; if (U.tab === 'shop') render(); }); }
    var A = AUTH(), remote = shopRemote(), pill = remote ? '' : nxPill('Precisa de conta', 'warn');
    if (!SHOP.priced && FEATURES.ads) { SHOP.priced = true; SHOPAPI.prices().then(function () { if (U.tab === 'shop') render(); }); SHOPAPI.recover().then(function (n) { if (n) { toast('🪙 Recuperámos ' + n + ' compra' + (n > 1 ? 's' : '') + ' que tinha(m) ficado a meio.'); shopLoad(); } }, function () {}); }
    var kp = nxKpi(GCOIN, 'Ouro Mister', SHOP.bal == null ? '…' : goldFmt(SHOP.bal), 'gold') + nxKpi('💶', 'Saldo do clube', money(myClub().bal)) + nxKpi('🛍️', 'Itens', String(SHOP_ITEMS.filter(function (it) { return S() && S().mundo ? it.k === 'nome' : (it.k !== 'nome' && (it.k !== 'pk' || (FEATURES.packs && SHOP.packsOk))); }).length));
    var packs = '<div class="shop-packs">' + PACKS.map(function (p) {
      return '<button class="shop-pack" data-act="shopbuy" data-k="' + p.id + '"' + (SHOP.busy ? ' disabled' : '') + '><span class="sp-ic" aria-hidden="true">' + GCOIN + '</span><b>' + goldFmt(p.g) + '</b><small>Ouro Mister</small>' + (p.bonus ? '<em class="sp-bonus">' + p.bonus + '</em>' : '<em class="sp-bonus none">&nbsp;</em>') + '<span class="sp-price">' + (p.price || eurFmt(p.eur)) + '</span></button>';
    }).join('') + '</div>';
    var note = !remote ? '<p class="nx-sub">Para comprar e usar Ouro Mister entra com a conta Google (menu → Conta). O saldo fica na tua conta.</p>'
      : !FEATURES.ads ? '<p class="nx-sub">As compras de Ouro Mister só estão disponíveis na app Android, pelo Google Play. O teu saldo é o mesmo em todos os aparelhos.</p>'
      : '<p class="nx-sub">Pagas com o Google Play, com o preço local indicado em cada pacote. O Ouro é entregue de imediato e os reembolsos são tratados pelo Google Play. Ao comprar, aceitas a entrega imediata. O Ouro não se transfere entre contas. Para menores de 18 anos, compra só com autorização de um adulto. Gastaste mais de 50 € num mês? Faz uma pausa.</p>';
    if (FEATURES.packs && remote && SHOP.packsOk == null && !SHOP.pkBusy) { SHOP.pkBusy = true; AUTH().wallet.packsOk().then(function (ok) { SHOP.packsOk = ok; }, function () { SHOP.packsOk = false; }).then(function () { SHOP.pkBusy = false; if (U.tab === 'shop') render(); }); }
    var items = '<p class="nx-sub">' + (FEATURES.packs ? 'Nos packs vês as probabilidades antes de comprar.' + (SHOP.packsOk ? '' : ' Os packs aleatórios não estão disponíveis na tua região (ou ainda não fizeste uma compra de Ouro).') : '') + '</p><div class="shop-items">' + SHOP_ITEMS.filter(function (it) { return S() && S().mundo ? it.k === 'nome' : (it.k !== 'nome' && (it.k !== 'pk' || (FEATURES.packs && SHOP.packsOk))); }).map(function (it) {
      return '<button class="shop-it' + (itG(it) > (SHOP.bal || 0) ? ' poor' : '') + '" data-act="shopitem" data-k="' + it.id + '"' + (SHOP.busy ? ' disabled' : '') + '><span class="si-ic" aria-hidden="true">' + it.ic + '</span><span class="si-t"><b>' + it.n + '</b><small>' + it.d + '</small></span><span class="si-p">' + GCOIN + goldFmt(it.g) + '</span></button>';
    }).join('') + '</div>';
    if (remote && !BONUS.tried) bonusVer();
    note = bonusCard() + note;
    m.innerHTML = '<div class="nx">' + nxHead(GCOIN, 'Loja', 'Ouro Mister: a moeda premium da tua conta (não é o dinheiro do clube)', pill, kp) +
      '<div class="nx-cols">' + nxCard(note + packs + (SHOP.err ? '<p class="nx-sub shop-err">' + esc(SHOP.err) + '</p>' : ''), { t: 'Comprar Ouro Mister', ic: '🛍️', d: 1 }) + nxCard(items, { t: 'Itens', ic: '🎁', d: 2 }) + '</div></div>';
  }
  function shopItem(id) {
    var it = SHOP_ITEMS.filter(function (x) { return x.id === id; })[0]; if (!it || SHOP.busy) return;
    var hi = S().turn, cost = '<b>' + goldFmt(itG(it)) + '</b> Ouro Mister (≈ ' + eurOf(itG(it)) + ')';
    if (SHOP.bal != null && SHOP.bal < itG(it)) return toast('Precisas de ' + goldFmt(itG(it)) + ' Ouro Mister (tens ' + goldFmt(SHOP.bal) + '). Compra mais Ouro à esquerda.', true);
    if (it.k === 'mestre') {
      var L = G.shopMestreList(hi);
      closeOv();
      document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="closeov"><div class="modal invm" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>' + it.ic + ' ' + it.n + '</h2><p>' + esc(it.d) + '</p>' + (L.length
        ? '<p class="dim">Escolhe o jogador (custa ' + cost + '). Não se pode desfazer.</p><div class="invb">' + L.map(function (p) { return '<button class="todo2" data-act="shopmestre" data-p="' + p.id + '"><span class="grow"><b>' + esc(G.pname(p)) + '</b> <span class="dim">' + G.POS_PT[p.pos] + ' · ' + p.age + ' anos · qualidade ' + Math.round(p.ca / 2) + '</span></span><span class="dim">›</span></button>'; }).join('') + '</div>'
        : '<p class="dim">Não tens nenhum jogador Lendário com a qualidade máxima (90). Treina-os na ficha até lá chegarem e volta aqui.</p>') + '<div class="row"><span class="grow"></span><button data-act="closeov">' + (L.length ? 'Agora não' : 'Fechar') + '</button></div></div></div>');
      return;
    }
    if (it.k === 'nome') {
      closeOv();
      document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="closeov"><div class="modal invm" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>' + it.ic + ' ' + it.n + '</h2><p>' + esc(it.d) + '</p><p class="dim">Custa ' + cost + '.' + (S().mundo ? ' <b>O nome muda na próxima jornada (09:00 ou 20:00), fica visível a todos e não há reembolso.</b>' : '') + '</p><label class="dim" for="shopnm">Novo nome</label><input id="shopnm" type="text" maxlength="28" autocomplete="off" value="' + esc(myClub().name) + '" style="width:100%"><div class="row"><span class="grow"></span><button data-act="closeov">Agora não</button><button class="pri" data-act="shopnome">Mudar nome</button></div></div></div>');
      return;
    }
    ask('Comprar <b>' + it.n + '</b> por ' + cost + '?', 'Comprar', function () {
      SHOP.busy = true; SHOP.err = ''; render();
      SHOPAPI.spend(it).then(function (w) {
        SHOP.bal = w.gold; SHOP.busy = false;
        var r = it.k === 'evo' ? G.shopEvo(hi, it.pts) : G.shopPack(hi, it.r);
        if (!r.ok) { toast(r.txt, true); render(); return; }
        rwSave(); SHOPAPI.delivered(w);
        if (it.k === 'evo') toast(it.ic + ' ' + r.txt + ' Dá-os a um jogador em Treinador → Inventário.');
        else shopPackShow(it, r.ids);
        render();
      }, function (e) { SHOP.busy = false; SHOP.err = (e && e.message) || 'A compra não correu bem. Tenta outra vez.'; toast(SHOP.err, true); render(); });
    });
  }
  function shopPackShow(it, ids) {
    closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="closeov"><div class="modal invm" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>' + it.ic + ' ' + it.n + '</h2><p class="dim">Os 3 jogadores já estão no clube.</p>' + ids.map(function (id) { return rwFeat(S().players[id]); }).join('') + '<div class="row"><span class="grow"></span><button class="pri" data-act="closeov">Fechar</button></div></div></div>');
  }
  function shopNomeGo() {
    var it = SHOP_ITEMS.filter(function (x) { return x.k === 'nome'; })[0], hi = S().turn, inp = $('#shopnm'), c = G.shopRenameCheck(hi, inp ? inp.value : '');
    if (!c.ok) return toast(c.txt, true);
    if (SHOP.busy) return;
    SHOP.busy = true; SHOP.err = '';
    if (S().mundo) { // Modo Online: o servidor cobra e muda o nome na próxima jornada (09:00 ou 20:00); o nome fica visível a todos
      return AUTH().wallet.mundoNome(c.name).then(function (w) { SHOP.bal = w.gold; SHOP.busy = false; toast('Nome pedido: muda na próxima jornada. Custou ' + goldFmt(ML_NOME) + ' Ouro (sem reembolso).'); closeOv(); render(); }, function (e) { SHOP.busy = false; toast((e && e.message) || 'Não consegui pedir a mudança de nome.', true); });
    }
    SHOPAPI.spend(it).then(function (w) {
      SHOP.bal = w.gold; SHOP.busy = false;
      var r = G.shopRename(hi, c.name); toast(r.txt, !r.ok);
      if (r.ok) { closeOv(); rwSave(); SHOPAPI.delivered(w); render(); }
    }, function (e) { SHOP.busy = false; toast((e && e.message) || 'A compra não correu bem. Tenta outra vez.', true); });
  }
  function shopMestreGo(pid) {
    var it = SHOP_ITEMS[0], hi = S().turn, c = G.shopMestreCheck(hi, pid); if (!c.ok) return toast(c.txt, true);
    if (SHOP.busy) return;
    SHOP.busy = true; SHOP.err = '';
    SHOPAPI.spend(it).then(function (w) {
      SHOP.bal = w.gold; SHOP.busy = false;
      var r = G.shopMestre(hi, pid); toast(r.txt, !r.ok);
      if (r.ok) { closeOv(); rwSave(); SHOPAPI.delivered(w); render(); openPlayer(pid); }
    }, function (e) { SHOP.busy = false; toast((e && e.message) || 'A compra não correu bem. Tenta outra vez.', true); });
  }
  function shopBuy(id) {
    var p = PACKS.filter(function (x) { return x.id === id; })[0]; if (!p || SHOP.busy) return;
    SHOP.busy = true; SHOP.err = ''; render();
    SHOPAPI.buy(p).then(function (w) { SHOP.bal = w.gold; SHOP.busy = false; toast('🪙 +' + goldFmt(p.g) + ' Ouro Mister. Saldo: ' + goldFmt(w.gold)); if (w.gastoMes > 50) toast('Já gastaste ' + eurFmt(w.gastoMes) + ' este mês em Ouro. Faz uma pausa se for demais.', true); render(); }, function (e) { SHOP.busy = false; SHOP.err = (e && e.message) || 'A compra não correu bem. Tenta outra vez.'; toast(SHOP.err, true); render(); });
  }


  // ---------- v153/v162: anúncios recompensados e compra «sem anúncios» (só na app Android; ver app/README.md e functions/anuncios.js) ----------
  // Os anúncios são opcionais: só se veem para ganhar dinheiro do jogo (15% da TV semanal, 500 a 20 000 €), 1 Ouro por dia ou, só a solo, +10% de ataque/defesa no próximo jogo.
  // O servidor conta e credita (dia de Lisboa) e só aceita o vídeo depois da verificação do AdMob (SSV). Quem comprou «sem anúncios» recebe o mesmo sem ver anúncios.
  var ADS = {
    pl: function (n) { try { return window.Capacitor.registerPlugin(n); } catch (e) { return null; } },
    cfg: function () { return (window.MISTER_FIREBASE && window.MISTER_FIREBASE.admob) || {}; },
    prod: function () { return (window.MISTER_FIREBASE && window.MISTER_FIREBASE.noAdsProduct) || 'sem_anuncios'; },
    noAds: (function () { try { return localStorage.getItem('mfm_noads') === '1'; } catch (e) { return false; } })(),
    price: '', can: null, ready: null, busy: false, srv: null,
    setNo: function (v) { ADS.noAds = !!v; try { localStorage.setItem('mfm_noads', v ? '1' : '0'); } catch (e) {} },
    mode: function () { return S() && S().mundo ? 'mundo' : (ON && ON.code ? 'sala' : 'solo'); },
    srvApi: function () { var A = AUTH(); return A && A.ads && A.ads.has() ? A.ads : null; }, // há sessão (mesmo anónima): o servidor é quem conta
    // consentimento UMP (RGPD): pede-se ANTES do primeiro anúncio. Sem consentimento para personalizar, o AdMob serve anúncios não personalizados; se a Google disser que
    // não se pode pedir anúncios (canRequestAds = false), não há anúncios nem recompensa por anúncio.
    consent: function () {
      var A = ADS.pl('AdMob');
      return A.requestConsentInfo({ tagForUnderAgeOfConsent: false })
        .then(function (i) { return i && i.isConsentFormAvailable && i.status === 'REQUIRED' ? A.showConsentForm() : i; })
        .then(function (i) { ADS.can = !i || i.canRequestAds !== false; });
    },
    init: function () {
      if (ADS.ready) return ADS.ready;
      var A = ADS.pl('AdMob'); if (!A) { ADS.can = false; return (ADS.ready = Promise.resolve()); }
      ADS.ready = A.initialize({ initializeForTesting: ADS.cfg().testing !== false }).then(function () { return ADS.consent(); }).catch(function () { ADS.can = false; });
      return ADS.ready;
    },
    privacy: function () { var A = ADS.pl('AdMob'); if (!A) return; ADS.init().then(function () { return A.showPrivacyOptionsForm(); }).then(function () { return ADS.consent(); }).catch(function () { toast('Não foi possível abrir as opções de privacidade agora.', true); }); },
    // resolve true se o jogador viu o anúncio até ao fim; ssv = { userId, customData } liga o vídeo ao pedido no servidor (verificação do AdMob)
    show: function (ssv) {
      var A = ADS.pl('AdMob'); if (!A) return Promise.reject(new Error('Os anúncios só estão disponíveis na app Android.'));
      return ADS.init().then(function () {
        if (!ADS.can) throw new Error('Sem consentimento para anúncios. Podes mudá-lo em Recompensas → Privacidade dos anúncios.');
        var got = false, hd = null, id = ADS.cfg().rewardedId || 'ca-app-pub-3940256099942544/5224354917'; // o 2.º é o bloco de TESTE da Google
        var o = { adId: id, isTesting: ADS.cfg().testing !== false, npa: true }; if (ssv) o.ssv = ssv; /* npa: anúncios não personalizados para todos (v162, Sofia) */
        return A.addListener('onRewardedVideoAdReward', function () { got = true; }).then(function (h) { hd = h; return A.prepareRewardVideoAd(o); })
          .then(function () { return A.showRewardVideoAd(); })
          .then(function (r) { return got || !!r; }, function () { return got; })
          .then(function (ok) { if (hd) hd.remove(); return ok; }, function (e) { if (hd) hd.remove(); throw e; });
      }).catch(function (e) { throw new Error(e && e.message && /consentimento|só estão/.test(e.message) ? e.message : 'Não foi possível mostrar o anúncio agora. Tenta daqui a pouco.'); });
    },
    // sincroniza o estado da compra com o servidor (verdade) e vai buscar o preço
    sync: function () {
      var Au = AUTH(); ADS.init();
      var NP = ADS.pl('NativePurchases');
      if (NP) NP.getProduct({ productIdentifier: ADS.prod(), productType: 'inapp' }).then(function (r) { ADS.price = (r && r.product && r.product.priceString) || ''; if (U.tab === 'rewards') render(); }, function () {});
      if (Au && Au.wallet && Au.signedIn && Au.signedIn()) Au.wallet.get().then(function (w) { if (w && w.noAds && !ADS.noAds) { ADS.setNo(true); if (U.tab === 'rewards') render(); } else if (w && !w.noAds && ADS.noAds) { ADS.setNo(false); if (U.tab === 'rewards') render(); } }, function () {});
    },
    confirm: function (tx) {
      var Au = AUTH(); if (!(Au && Au.wallet && Au.signedIn())) return Promise.reject(new Error('Entra com a conta Google para ligar a compra à tua conta.'));
      return Au.wallet.confirmNoAds(tx.purchaseToken).then(function () { ADS.setNo(true); });
    },
    buy: function () {
      var NP = ADS.pl('NativePurchases'); if (!NP || ADS.busy) return; ADS.busy = true;
      NP.purchaseProduct({ productIdentifier: ADS.prod(), productType: 'inapp' }).then(function (tx) { return ADS.confirm(tx); })
        .then(function () { ADS.busy = false; toast('Obrigado! Já não vês anúncios e as recompensas abrem logo.'); render(); },
          function (e) { ADS.busy = false; toast((e && e.message) || 'A compra não correu bem.', true); render(); });
      render();
    },
    restore: function (say) {
      var NP = ADS.pl('NativePurchases'); if (!NP || ADS.busy) return; ADS.busy = true; render();
      NP.getPurchases({ productType: 'inapp' }).then(function (r) { var t = ((r && r.purchases) || []).filter(function (x) { return x.productIdentifier === ADS.prod() && x.purchaseToken; })[0]; if (!t) throw new Error('Não encontrei nenhuma compra «sem anúncios» nesta conta Google Play.'); return ADS.confirm(t); })
        .then(function () { ADS.busy = false; toast('Compra restaurada.'); render(); }, function (e) { ADS.busy = false; if (say) toast((e && e.message) || 'Não consegui restaurar.', true); render(); });
    }
  };
  if (FEATURES.ads) setTimeout(function () { ADS.sync(); }, 2500);
  // estado dos vídeos de hoje (do servidor, dia de Lisboa); sem sessão usa a contagem do aparelho (engine adLeft)
  function adLeftNow() {
    var m = ADS.mode(), l = G.adLeft(S().turn), sv = ADS.srv;
    if (ADS.srvApi() && sv && sv.modo === m && sv.restam) return { cs: sv.restam.din, bf: m === 'solo' ? sv.restam.buf : 0, ouro: sv.restam.ouro, ouroOk: !!sv.ouroOk, srv: true };
    return { cs: l.cs, bf: l.bf, ouro: 0, ouroOk: false, srv: false };
  }
  function adRefresh() {
    var api = ADS.srvApi(); if (!api || ADS.srvBusy) return; ADS.srvBusy = true; var m = ADS.mode();
    api.estado(m).then(function (r) { ADS.srv = { modo: m, restam: r.restam, ouroOk: r.ouroOk }; ADS.srvBusy = false; if (U.tab === 'rewards' && !ADS.busy) render(); }, function () { ADS.srvBusy = false; });
  }
  function adWait(api, nonce, n) {
    return api.reclamar(nonce).then(function (r) { return r && r.pendente && n > 0 ? new Promise(function (ok) { setTimeout(ok, 1500); }).then(function () { return adWait(api, nonce, n - 1); }) : r; });
  }
  // kind: 'din' (dinheiro do jogo), 'att' ou 'def' (bónus, só a solo). Ordem: pedir ao servidor → ver o anúncio (com SSV) → o servidor confirma e credita → o jogo aplica.
  function adGo(kind) {
    if (ADS.busy || !S()) return; var hi = S().turn, modo = ADS.mode(), tipo = kind === 'din' ? 'din' : 'buf', api = ADS.srvApi(), left = adLeftNow();
    if (tipo === 'buf' && modo !== 'solo') return toast('Os bónus de ataque e defesa só existem no jogo a solo.', true);
    if (!(tipo === 'din' ? left.cs : left.bf)) return toast('Já usaste todos os de hoje. Volta amanhã.', true);
    ADS.busy = true; render();
    var fim = function (e) { ADS.busy = false; ADS.srv = null; toast((e && e.message) || 'Não foi possível mostrar o anúncio.', true); render(); adRefresh(); };
    var aplica = function (r) { // r = resposta do servidor (ou null sem sessão: contagem local)
      var srv = !!r, msg = '', bad = false;
      if (kind === 'din') {
        if (modo === 'mundo') msg = 'Vídeo registado: o dinheiro chega ao clube no próximo dia de jogo (' + G.money(G.adCashAmt(myClub())) + ').';
        else { var c = G.adCash(hi, srv); msg = c.txt; bad = !c.ok; if (c.ok) rwSave(); }
      } else { var b = G.adBuff(hi, kind, srv); msg = b.txt; bad = !b.ok; if (b.ok) rwSave(); }
      if (r && r.ouro) { msg += ' +' + r.ouro + ' Ouro Mister!'; if (typeof SHOP !== 'undefined' && r.gold != null) SHOP.bal = r.gold; }
      ADS.busy = false; ADS.srv = r && r.restam ? { modo: modo, restam: r.restam, ouroOk: ADS.srv ? ADS.srv.ouroOk : false } : ADS.srv; toast(msg, bad); render(); adRefresh();
    };
    var veio = api ? api.pedir(tipo, modo) : Promise.resolve(null);
    veio.then(function (pd) {
      var ssv = pd ? { userId: pd.userId, customData: pd.nonce } : null;
      return (ADS.noAds ? Promise.resolve(true) : ADS.show(ssv)).then(function (ok) {
        if (!ok) { ADS.busy = false; toast('Tens de ver o anúncio até ao fim para receber a recompensa.', true); render(); return; }
        if (!pd) return aplica(null);
        return adWait(api, pd.nonce, 12).then(function (r) {
          if (!r || r.pendente) throw new Error('Ainda não consegui confirmar o anúncio. Tenta outra vez daqui a pouco.');
          aplica(r);
        });
      });
    }).catch(fim);
  }
  function tabRewards(m) {
    var hi = S().turn, C = G.AD_CFG, no = ADS.noAds, c = myClub(), mode = ADS.mode(), left = adLeftNow(), dis = ADS.busy ? ' disabled' : '';
    if (ADS.srvApi() && !(ADS.srv && ADS.srv.modo === mode)) adRefresh();
    var Au = AUTH(), conta = !!(Au && Au.signedIn && Au.signedIn()), maxCs = G.adCashDay(mode === 'mundo');
    var bf = c.buff ? '<p class="nx-sub"><b>Bónus ativo:</b> +' + Math.round(c.buff.v * 100) + '% de ' + (c.buff.k === 'att' ? 'ataque' : 'defesa') + ' no próximo jogo.</p>' : '';
    var lbl = function (t) { return no ? t.replace('Ver anúncio e ', '') : t; };
    var cash = G.adCashAmt(c);
    var ouro = mode === 'sala' ? ''
      : !conta ? 'Entra com a tua conta Google para ganhar Ouro.'
      : left.srv && !left.ouro ? '✅ Já ganhaste o Ouro de hoje.' : '🪙 1.º vídeo do dia: <b>+1 Ouro Mister</b>.';
    var rew = (no ? '<p class="nx-sub">Tens a compra «sem anúncios»: as recompensas abrem sem ver anúncios.</p>' : '') + bf +
      '<div class="shop-items">' +
      '<button class="shop-it" data-act="adcash"' + dis + (left.cs ? '' : ' disabled') + '><span class="si-ic" aria-hidden="true">💶</span><span class="si-t"><b>' + lbl('Ver anúncio e ganhar ' + G.money(cash)) + '</b><small>15% da TV semanal (' + G.money(C.cashMin) + ' a ' + G.money(C.cashMax) + ') · hoje: ' + (maxCs - left.cs) + ' de ' + maxCs + '</small></span></button>' +
      (mode === 'solo' ? '<button class="shop-it" data-act="adbuff" data-k="att"' + dis + (left.bf ? '' : ' disabled') + '><span class="si-ic" aria-hidden="true">⚔️</span><span class="si-t"><b>' + lbl('Ver anúncio e ganhar +10% de ataque') + '</b><small>No próximo jogo · hoje: ' + (C.buffsDay - left.bf) + ' de ' + C.buffsDay + '</small></span></button>' +
      '<button class="shop-it" data-act="adbuff" data-k="def"' + dis + (left.bf ? '' : ' disabled') + '><span class="si-ic" aria-hidden="true">🛡️</span><span class="si-t"><b>' + lbl('Ver anúncio e ganhar +10% de defesa') + '</b><small>No próximo jogo · hoje: ' + (C.buffsDay - left.bf) + ' de ' + C.buffsDay + '</small></span></button>' : '') +
      '</div>' + (ouro ? '<p class="nx-sub">' + ouro + '</p>' : '');
    var pay = no ? '<p class="nx-sub">✅ Compra «sem anúncios» ativa nesta conta.</p><div class="row"><button data-act="noadsrestore"' + dis + '>Restaurar compra</button></div>'
      : '<p class="nx-sub">Uma compra única remove os anúncios para sempre: as recompensas abrem logo, sem ver nada.</p><div class="row"><button class="pri" data-act="noadsbuy"' + dis + '>Jogar sem anúncios' + (ADS.price ? ' · ' + esc(ADS.price) : '') + '</button><button data-act="noadsrestore"' + dis + '>Restaurar compra</button></div>';
    m.innerHTML = '<div class="nx">' + nxHead('🎁', 'Recompensas', 'Opcional: ver um anúncio para ganhar um extra', '', '') +
      '<div class="nx-cols">' + nxCard(rew, { t: 'Recompensas', ic: '🎁', d: 1 }) + nxCard(pay + '<div class="row"><button data-act="privopt">Privacidade dos anúncios</button></div>', { t: 'Sem anúncios', ic: '🚫', d: 2 }) + '</div></div>';
  }

  // ---------- transferências (v66: Mercado redesenhado com os componentes nx-*, reutilizáveis nos outros menus) ----------
  // Componentes: nxHead (título + estado + números), nxTabs (separadores com ícone e contador), nxCard (cartão), nxKpi, nxChip (filtro de ligar/desligar),
  // nxSeg (escolha única), nxEmpty (estado vazio com ação), nxPlayer (cartão de jogador), nxPill (estado).
  // v190: cartão «Jogo de treino» (Modo Online): 3 por dia, só no aparelho; o resultado é só para mostrar (não entra em tabela, calendário nem estatísticas)
  function trCard(h, d) {
    var I = G.treinoInfo(S().turn, MD.dayKey()) || { n: 0, left: 0, xp: false }, R = I.left ? G.treinoRivais(S().turn) : [], dots = '';
    for (var i = 0; i < G.TR.N; i++) dots += i < I.n ? '○' : '●';
    var body = '<p class="nx-sub" style="margin:0 0 8px">Joga <b>ao vivo</b> contra um clube da IA: vês as duas equipas, mudas a tática e fazes substituições. <b>Não conta</b> para a tabela, o calendário nem as estatísticas, e os dias não andam.' + (I.xp ? '' : ' (Já não dás XP aqui: só até ao nível ' + G.TR.XPNV + '.)') + '</p>' +
      '<div class="nx-lis">' + (I.left ? R.map(function (x) { return nxLi('🤝', '<b>' + esc(x.k) + '</b>: ' + esc(x.n) + '<small>Força ' + x.s.toString().replace('.', ',') + '</small>', { act: ' data-act="trplay" data-o="' + x.id + '"', cls: 'nolk' }); }).join('') : nxLi('🌙', 'Já fizeste os ' + G.TR.N + ' de hoje<small>Repõe à meia-noite (hora de Lisboa).</small>')) + '</div>' +
      '<p class="nx-sub" style="margin:8px 0 0">Cada jogo: 🔋 −' + G.TR.FIT + ' de forma nos titulares (não desce de ' + G.TR.FITMIN + '), 😊 +' + G.TR.MOR + ' de moral, ritmo de jogo −' + G.TR.RUST + (I.xp ? ', ⭐ +' + G.TR.XP + ' XP (máx. ' + G.TR.XPDIA + ' por dia)' : '') + '. Sem lesões, moedas nem Ouro.</p>';
    return nxCard(body, { t: 'Jogo de treino', ic: '🤝', d: d, cls: 'h-treino', r: '<span class="nx-pill info" title="Jogos de treino de hoje" aria-label="' + I.left + ' de ' + G.TR.N + ' disponíveis">' + dots + '</span>' });
  }
  // v201: «Relatório do adversário» e «Metas da época» no Painel do Modo Online (só leitura; nada vai para o servidor)
  function oppCard(h, d) {
    var R = G.oppReport(S().turn); if (!R) return '';
    var o = R.opp, fc = { V: 'win', E: 'acc', D: 'loss' }, c = myClub();
    var body = '<div class="row">' + crest(o, 28) + '<span class="grow"><b>' + esc(o.name) + '</b><br><small class="dim">' + (R.home ? 'Em casa' : 'Fora') + ' · joga em ' + R.form + ', ' + esc(R.ment) + '</small></span><span>' + (R.last.length ? R.last.map(function (x) { return '<b class="' + fc[x] + '">' + x + '</b>'; }).join(' ') : '') + '</span></div>' +
      (R.det ? R.lines.map(function (l, i) { return '<div class="ab"><span>' + l.n + '</span><i class="abar"><u class="' + (i === 0 ? 'a4' : i === 1 ? 'a3' : 'a2') + '" style="width:' + Math.min(100, l.v) + '%"></u></i><b>' + l.v + '</b></div>'; }).join('') : '<p class="dim" style="margin:6px 0">Sem detalhes: contrata um analista melhor.</p>') +
      '<p class="acc" style="margin:8px 0 0">💡 ' + esc(R.tip) + '</p><div class="nx-acts"><button data-act="tab" data-t="tactics">📋 Ajustar a tática</button>' + (G.featOpen(h, 'prep') ? '<button data-act="tab" data-t="prep">🎯 Relatório completo</button>' : '') + '</div>';
    return nxCard(body, { t: 'Relatório do adversário', ic: '🔎', d: d, cls: 'h-opp' });
  }
  function mtCard(h, d) {
    var L = G.mtList(h), pos = L[0].pos, lis = L.map(function (x) { return nxLi(x.now ? '✅' : x.ic, esc(x.t) + '<small>' + (x.j ? (x.now ? 'No bom caminho' : 'Ainda por cumprir') : 'A época ainda não começou') + '</small>', { cls: x.now ? 'done' : '' , r: '+' + G.MT_XP + ' XP' }); }).join('');
    return nxCard('<div class="nx-lis">' + lis + '</div><p class="nx-sub" style="margin:8px 0 0">Contam pelo resultado final da época (não por lugares subidos). Cada meta dá +' + G.MT_XP + ' XP e um selo; sem moedas nem Ouro. Agora: ' + (pos ? pos + 'º' : '—') + '.</p>', { t: 'Metas da época', ic: '🏁', d: d, cls: 'h-mt' });
  }
  // v201: Torneio Jovem diário (Modo Online): 4 jogos curtos dos juniores, prémio em pontos de evolução (só o servidor conta de verdade, com os tetos)
  function tjCard(h, d) {
    var I = G.tjInfo(S().turn, MD.dayKey()); if (!I) return '';
    var L = I.last && I.last.d === MD.dayKey() ? I.last : null, body, pill;
    if (L) {
      body = '<div class="nx-lis">' + L.j.map(function (x, i) { return nxLi(x.gf > x.ga ? '✅' : x.gf === x.ga ? '➖' : '❌', 'Jogo ' + (i + 1) + ': <b>' + x.gf + '-' + x.ga + '</b> vs ' + esc(x.o) + (x.sc.length ? '<small>⚽ ' + x.sc.map(esc).join(', ') + '</small>' : ''), { r: '' }); }).join('') + '</div>' +
        '<p class="nx-sub" style="margin:8px 0 0">Ganhaste <b>' + L.tot + ' pontos de evolução</b> para os jovens (' + L.w + ' vitória' + (L.w === 1 ? '' : 's') + '). O próximo torneio abre à meia-noite (Lisboa).</p>' +
        (L.reg.length ? '<details class="nx-sub"><summary>Registo dos pontos</summary>' + L.reg.map(function (x) { return '<div>+' + x.v + ' · ' + esc(x.n) + ' · jogo ' + x.j + '</div>'; }).join('') + '</details>' : '') +
        '<div class="nx-acts"><button data-act="tab" data-t="youth">🎓 Gastar pontos na Academia</button></div>';
      pill = nxPill('Feito', 'on');
    } else if (!I.ok) {
      body = nxEmpty('🎓', 'Sem camada jovem suficiente', 'Precisas de ' + I.need + ' juniores aptos (até aos ' + 19 + ' anos). Tens ' + I.eligible + '. Vê a Academia.', '<button class="pri" data-act="tab" data-t="youth">🎓 Abrir a Academia</button>');
      pill = nxPill('Bloqueado', 'info');
    } else {
      body = '<p class="nx-sub" style="margin:0 0 8px">Os teus jovens jogam todos os dias! <b>' + I.N + ' jogos curtos</b> contra equipas jovens da IA. Cada jovem que joga ganha <b>+1 ponto de evolução</b>, e mais 1 se marcar, assistir ou for o homem do jogo. Limites por dia, semana e mês, nunca acima do potencial. Não conta para a liga. Sem moedas, Ouro nem sorteios.</p><div class="nx-acts"><button class="pri" data-act="tjlive">📺 Jogar ao vivo</button><button data-act="tjplay">⚡ Só simular</button></div>';
      pill = nxPill('Hoje', 'hot');
    }
    return nxCard(body, { t: 'Torneio Jovem', ic: '🎒', d: d, cls: 'h-tj', r: pill });
  }
  // v207: Torneio Jovem AO VIVO. O servidor joga os 4 jogos; aqui só se vê o relato e se mandam decisões (substituição, formação, mentalidade). Sem resposta, o jogo corre sozinho.
  // O resultado e os pontos são só do servidor (somam-se na jornada das 09:00 ou das 20:00); fechar este ecrã não pára o jogo.
  var TJV = { t: null, desde: 0, log: [], res: null, busy: false, ok: false, err: '' };
  // erros técnicos do Firebase («internal», «not-found», sem rede…) não aparecem em bruto: enquanto o servidor ao vivo não estiver publicado, o jogador vê uma frase simples e «Só simular» continua a funcionar
  function tjvErro(e, p) { var m = e && e.message, c = e && e.code; if (!m || /^(internal|not-found|unavailable|unknown|network-request-failed|deadline-exceeded|failed to fetch)$/i.test(String(m).trim()) || c === 'functions/internal' || c === 'functions/not-found' || c === 'functions/unavailable') return 'O jogo ao vivo ainda não está disponível. Podes usar «Só simular».'; return m || p; }
  function tjvStop() { if (TJV.t) { clearTimeout(TJV.t); TJV.t = null; } TJV.ok = false; }
  function tjvOpen() {
    var api = MD.api(); if (!api || !api.tjvIniciar || !U.mundo || U.mundo.replay) return toast('O jogo ao vivo só está disponível no Modo Online.', true);
    tjvStop(); TJV.desde = 0; TJV.log = []; TJV.res = null; TJV.err = ''; TJV.ok = true;
    api.tjvIniciar({}).then(function () { tjvShow(); tjvPoll(); }, function (e) { TJV.ok = false; toast(tjvErro(e, 'Não consegui abrir o jogo ao vivo.'), true); });
  }
  function tjvPoll(dec) {
    var api = MD.api(); if (!TJV.ok || !api) return; if (TJV.t) { clearTimeout(TJV.t); TJV.t = null; }
    api.tjvJogar({ desde: TJV.desde, dec: dec || undefined }).then(function (r) {
      if (!TJV.ok) return; TJV.err = '';
      if (r.fechado && !r.v) { TJV.res = r; tjvDraw(); return; }
      if (r.v && r.v.lances) { if (r.jogo !== TJV.jogo) { TJV.jogo = r.jogo; TJV.log = []; TJV.desde = 0; } r.v.lances.forEach(function (l) { if (l.i >= TJV.desde) { TJV.log.unshift(l); TJV.desde = l.i + 1; } }); }
      TJV.res = r; tjvDraw();
      if (!(r.fim && r.fechado)) TJV.t = setTimeout(function () { tjvPoll(); }, 1300);
    }, function (e) { TJV.err = tjvErro(e, 'Sem ligação.'); tjvDraw(); if (TJV.ok) TJV.t = setTimeout(function () { tjvPoll(); }, 3000); });
  }
  function tjvShow() { closeOv(); document.body.insertAdjacentHTML('beforeend', '<div class="ov" id="tjv" role="dialog" aria-modal="true" aria-label="Torneio Jovem ao vivo"><div class="modal" style="width:min(520px,96vw);max-height:94vh;overflow:auto"></div></div>'); tjvDraw(); }
  function tjvDraw() {
    var box = document.querySelector('#tjv .modal'); if (!box) return;
    var r = TJV.res, v = r && r.v, h = '<h3>🎓 Torneio Jovem ao vivo</h3>';
    if (!r) { box.innerHTML = h + '<p class="dim">A abrir o jogo…</p>'; return; }
    if (r.fechado && !v) { h += '<p><b>O torneio de hoje acabou.</b></p>' + (r.jogos || []).map(function (x, i) { return '<p>Jogo ' + (i + 1) + ': <b>' + x.gf + '-' + x.ga + '</b> vs ' + esc(x.o) + '</p>'; }).join('') + '<p class="dim">Os pontos de evolução somam-se na próxima jornada (09:00 ou 20:00).</p>'; box.innerHTML = h + '<div class="row"><span class="grow"></span><button class="pri" data-act="tjvclose">Fechar</button></div>'; return; }
    h += '<p style="text-align:center;font-size:20px;margin:4px 0"><b>' + esc(v.casa) + ' ' + v.placar[0] + ' – ' + v.placar[1] + ' ' + esc(v.fora) + '</b></p><p class="dim" style="text-align:center;margin:0 0 6px">Jogo ' + (r.jogo + 1) + ' de 4 · ' + (v.feito ? 'Final' : v.min + '\'') + (r.esperaMs > 0 ? ' · próximo jogo em ' + Math.ceil(r.esperaMs / 1000) + ' s' : '') + '</p>';
    if (!v.feito && !r.fim) {
      var on = v.onze.filter(function (x) { return x.id >= 0; }), opt = function (L) { return L.map(function (x) { return '<option value="' + x.id + '">' + esc(x.n) + ' (' + esc(x.pos) + ')</option>'; }).join(''); };
      h += '<div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0"><label>Sai <select id="tjv-out">' + opt(on) + '</select></label><label>Entra <select id="tjv-in">' + opt(v.banco) + '</select></label><button data-act="tjvsub"' + (v.subs > 0 && v.banco.length ? '' : ' disabled') + '>🔁 Substituir (' + v.subs + ')</button></div>' +
        '<div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0"><label>Formação <select id="tjv-form">' + G.fmtForms().map(function (f) { return '<option' + (f === v.form ? ' selected' : '') + '>' + esc(f) + '</option>'; }).join('') + '</select></label><button data-act="tjvform">Mudar</button>' +
        [['def', '🛡 Defender'], ['bal', '⚖ Equilibrar'], ['att', '⚔ Atacar']].map(function (m) { return '<button data-act="tjvment" data-k="' + m[0] + '"' + (v.ment === m[0] ? ' class="on"' : '') + '>' + m[1] + '</button>'; }).join('') + '</div>';
    }
    if (r.anteriores && r.anteriores.length) h += '<p class="dim" style="margin:4px 0">Antes: ' + r.anteriores.map(function (x) { return x.gf + '-' + x.ga + ' vs ' + esc(x.o); }).join(' · ') + '</p>';
    h += '<ul style="margin:6px 0;padding-left:16px;max-height:34vh;overflow:auto;font-size:13px">' + TJV.log.slice(0, 60).map(function (l) { return '<li' + (l.c === 'g' ? ' style="color:var(--acc,#8f8)"' : '') + '><b>' + l.m + '\'</b> ' + esc(l.t) + '</li>'; }).join('') + '</ul>' +
      (TJV.err ? '<p class="dim" role="alert">' + esc(TJV.err) + '</p>' : '') + '<p class="dim" style="margin:6px 0">O jogo corre no servidor: se saíres, a tática continua sozinha e os pontos contam na mesma. Substituições e mudanças de tática têm limites.</p><div class="row"><span class="grow"></span><button data-act="tjvclose">Fechar</button></div>';
    box.innerHTML = h;
  }
  function tjvDec(d) { if (TJV.busy) return; TJV.busy = true; var api = MD.api(); api.tjvJogar({ desde: TJV.desde, dec: d }).then(function (r) { TJV.busy = false; TJV.res = r; if (r.v) r.v.lances.forEach(function (l) { if (l.i >= TJV.desde) { TJV.log.unshift(l); TJV.desde = l.i + 1; } }); tjvDraw(); }, function (e) { TJV.busy = false; toast(tjvErro(e, 'Decisão recusada.'), true); }); }
  function tjPlay() {
    if (!U.mundo || U.mundo.replay) return; MD.dm();
    var r = G.torneioJovem(S().turn, MD.dayKey()); if (!r.ok) return toast(r.txt, true);
    render(); tjView(r.res); // v202: os jogos vêem-se a acontecer (minuto a minuto), em vez de só aparecer o resultado
  }
  // v202: Torneio Jovem ao vivo. O resultado vem do motor (o servidor repete-o e confere os pontos); aqui só se mostra o jogo a decorrer,
  // com os minutos dos golos tirados de uma semente própria (só visual, não mexe no sorteio do jogo).
  var TJV_MIN = 30;
  function tjMins(dia, i, n) { var x = 7, k; for (k = 0; k < dia.length; k++) x = (x * 31 + dia.charCodeAt(k)) % 2147483647; x = (x * 31 + i * 97 + n) % 2147483647 || 1; var o = []; while (n-- > 0) { x = (x * 48271) % 2147483647; o.push(1 + (x % (TJV_MIN - 1))); } return o.sort(function (a, b) { return a - b; }); }
  function tjView(res) {
    if (!res || !res.j || !res.j.length) return; tjStop();
    var ev = res.j.map(function (x, i) { var a = tjMins(res.d, i, x.gf), b = tjMins(res.d, i + 50, x.ga), e = [];
      a.forEach(function (m, k) { e.push({ m: m, me: 1, n: x.sc[k] || 'Golo' }); }); b.forEach(function (m) { e.push({ m: m, me: 0, n: x.o }); });
      return e.sort(function (p, q) { return p.m - q.m; }); });
    U.tjv = { res: res, ev: ev, i: 0, m: 0, spd: 450, t: null };
    tjDraw(); tjGo();
  }
  function tjStop() { if (U.tjv && U.tjv.t) { clearInterval(U.tjv.t); U.tjv.t = null; } }
  function tjGo() { var V = U.tjv; if (!V) return; tjStop(); V.t = setInterval(function () { if (!U.tjv) return tjStop(); if (V.m >= TJV_MIN) { tjStop(); } else V.m++; tjDraw(); }, V.spd); }
  function tjDraw() {
    var V = U.tjv, ov = document.querySelector('.ov.tjv'); if (!V) return;
    var R = V.res, g = R.j[V.i], done = V.m >= TJV_MIN, last = V.i >= R.j.length - 1, E = V.ev[V.i].filter(function (e) { return e.m <= V.m; });
    var a = E.filter(function (e) { return e.me; }).length, b = E.length - a, me = (S() && myClub() && myClub().name) || 'O teu clube';
    var feed = E.slice().reverse().map(function (e) { return '<li>' + e.m + '\' · ' + (e.me ? '⚽ <b>' + esc(e.n) + '</b>' : '<span class="dim">⚽ golo do ' + esc(e.n) + '</span>') + '</li>'; }).join('');
    var html = '<div class="modal" style="width:min(460px,94vw)" data-stop="1"><h3>🎓 Torneio Jovem · jogo ' + (V.i + 1) + '/' + R.j.length + '</h3>' +
      '<p style="font-size:22px;text-align:center;margin:8px 0 2px"><b>' + esc(me) + ' ' + a + ' – ' + b + ' ' + esc(g.o) + '</b></p>' +
      '<p class="dim" style="text-align:center;margin:0 0 8px">' + (done ? 'Fim do jogo' : '⏱ ' + V.m + '\'') + '</p>' +
      '<ul style="margin:0 0 10px;padding-left:18px;min-height:64px;max-height:30vh;overflow:auto">' + (feed || '<li class="dim">À espera do primeiro golo…</li>') + '</ul>' +
      (done && last ? '<p class="dim" style="margin:0 0 10px">Ganhaste <b>' + R.tot + ' pontos de evolução</b> para os jovens (' + R.w + ' vitória' + (R.w === 1 ? '' : 's') + '). Gasta-os na Academia.</p>' : '') +
      '<div class="row"><button data-act="tjskip">' + (done ? '' : '⏩ Ir ao fim do jogo') + '</button><span class="grow"></span>' +
      (done ? '<button class="pri" data-act="' + (last ? 'closeov' : 'tjnext') + '">' + (last ? 'Continuar' : 'Próximo jogo ▶') + '</button>' : '<button data-act="tjall">⏭ Só o resumo</button>') + '</div></div>';
    if (!ov) { document.body.insertAdjacentHTML('beforeend', '<div class="ov tjv" role="dialog" aria-modal="true" aria-label="Torneio Jovem ao vivo">' + html + '</div>'); }
    else ov.innerHTML = html;
    var sk = document.querySelector('.ov.tjv [data-act="tjskip"]'); if (sk && done) sk.remove();
  }
  // v209: o jogo de treino abre o ecrã de jogo ao vivo (equipas em campo, tática, substituições). O prémio (+XP fixo) é dado já no apito inicial por treinoAmigavel; o resultado não vale nada.
  function trPlay(o) {
    var dia = MD.dayKey(), I = G.treinoInfo(S().turn, dia); if (!I || !I.left) return toast('Já fizeste os ' + G.TR.N + ' jogos de treino de hoje.', true);
    var M = G.treinoLive(S().turn, +o); if (!M) return toast('Adversário inválido.', true);
    MD.dm(); var a = G.treinoAmigavel(S().turn, dia); if (!a.ok) return toast(a.txt, true);
    closeOv(); U.trRes = a;
    U.live = { m: M, speed: (U.speed >= 400 ? U.speed : 1000), paused: true, started: false, yt: true, ytm: 'tr' };
    U.screen = 'match'; render();
  }
  function trEnd() {
    var L = U.live, M = L.m, a = U.trRes || { left: 0, xp: 0 }, nm = function (id) { var p = S().players[id]; return p ? G.pname(p) : ''; };
    var gl = M.ev.filter(function (e) { return e.t === 'g'; }).map(function (e) { return '<li>' + e.min + '\' · ' + esc(nm(e.p)) + (e.as != null && nm(e.as) ? ' <span class="dim">(' + esc(nm(e.as)) + ')</span>' : '') + ' <span class="dim">' + esc(M.side[e.side].name) + '</span></li>'; }).join('');
    stopLoop(L); U.live = null; U.trRes = null; U.screen = 'game'; autosaveSoon(); render();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov" role="dialog" aria-modal="true" aria-label="Resultado do jogo de treino"><div class="modal" style="width:min(460px,94vw)"><h3>🤝 Jogo de treino</h3><p style="font-size:20px;text-align:center;margin:6px 0"><b>' + esc(M.side[0].name) + ' ' + M.score[0] + ' – ' + M.score[1] + ' ' + esc(M.side[1].name) + '</b></p>' +
      (gl ? '<ul class="dim" style="margin:0 0 8px;padding-left:18px">' + gl + '</ul>' : '<p class="dim">Sem golos.</p>') +
      '<p class="dim" style="margin:0 0 10px">Só para treinar: não conta para nenhuma tabela. Forma −' + G.TR.FIT + ', moral +' + G.TR.MOR + (a.xp ? ', +' + a.xp + ' XP' : '') + '. Restam ' + a.left + ' hoje. O servidor só aceita ' + G.TR.N + ' por dia.</p><div class="row"><span class="grow"></span><button class="pri" data-act="closeov">Continuar</button></div></div></div>');
  }
  function nxPill(txt, cls) { return '<span class="nx-pill ' + (cls || '') + '">' + txt + '</span>'; }
  function nxKpi(ic, label, val, cls) { return '<div class="nx-kpi ' + (cls || '') + '"><i aria-hidden="true">' + ic + '</i><span><small>' + label + '</small><b>' + val + '</b></span></div>'; }
  function nxCard(body, o) { o = o || {}; return '<section class="nx-card ' + (o.cls || '') + '" style="--d:' + (o.d || 0) + '">' + (o.t ? '<header class="nx-ch"><h3>' + (o.ic ? '<i aria-hidden="true">' + o.ic + '</i>' : '') + o.t + (o.n != null ? ' <span class="nx-n">' + o.n + '</span>' : '') + '</h3>' + (o.r || '') + '</header>' : '') + (o.sub ? '<p class="nx-sub">' + o.sub + '</p>' : '') + body + '</section>'; }
  function nxChip(act, k, on, label, ic) { return '<button class="nx-chip' + (on ? ' on' : '') + '" data-act="' + act + '" data-k="' + k + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + (ic ? '<i aria-hidden="true">' + ic + '</i>' : '') + label + '<span class="nx-tg" aria-hidden="true"></span></button>'; }
  function nxSeg(act, cur, opts, label) { return '<div class="nx-seg" role="group" aria-label="' + esc(label || '') + '">' + opts.map(function (x) { return '<button class="' + (x[0] === cur ? 'on' : '') + '" data-act="' + act + '" data-k="' + x[0] + '" aria-pressed="' + (x[0] === cur) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function nxEmpty(ic, t, txt, btn) { return '<div class="nx-empty"><i aria-hidden="true">' + ic + '</i><b>' + t + '</b><small>' + txt + '</small>' + (btn || '') + '</div>'; }
  // v313: barra de abas (estilo Treinador) com n colunas e aba guardada em U[key]; devolve a aba válida
  function subTab(key, def, L) { var v = U[key] || def; if (!L.some(function (x) { return x[0] === v; })) v = def; return v; }
  function subBar(act, cur, L) { return '<div class="nx">' + nxTabs(act, cur, L).replace('class="nx-tabs"', 'class="nx-tabs sb t' + L.length + '"') + '</div>'; }
  function nxTabs(act, cur, L) { return '<nav class="nx-tabs" aria-label="Secções">' + L.map(function (x, i) { return '<button class="' + (x[0] === cur ? 'on' : '') + '" data-act="' + act + '" data-s="' + x[0] + '" aria-current="' + (x[0] === cur ? 'page' : 'false') + '" style="--d:' + i + '"><i aria-hidden="true">' + x[2] + '</i><span>' + x[1] + '</span>' + (x[3] ? '<em>' + x[3] + '</em>' : '') + '</button>'; }).join('') + '</nav>'; }
  function nxHead(ic, t, sub, pills, kpis) { return '<div class="nx-head"><div class="nx-ht"><i aria-hidden="true">' + ic + '</i><div><h2>' + t + '</h2>' + (sub ? '<small>' + sub + '</small>' : '') + '</div><span class="grow"></span>' + (pills || '') + '</div>' + (kpis ? '<div class="nx-kpis">' + kpis + '</div>' : '') + '</div>'; }
  function nxTags(p) {
    var h = H(), t = [];
    if (p.club < 0) t.push(['🆓 Livre', 'free']);
    if (p.listed) t.push(['✱ Listado', 'list']);
    if (p.own >= 0) t.push(['🔄 Emprestado', '']);
    if (p.cy <= S().season && p.club >= 0) t.push(['✎ Fim de contrato', 'warn']);
    if (h.watch && h.watch.indexOf(p.id) >= 0) t.push(['👁 Observado', 'watch']);
    if (p.inj) t.push(['🚑 Lesionado', 'bad']);
    if (p.trial) t.push(['🧪 À experiência', '']);
    return t.map(function (x) { return '<span class="nx-tag ' + x[1] + '">' + x[0] + '</span>'; }).join('');
  }
  // cartão de jogador: toca para abrir a ficha; o.act = botão extra; o.line = texto extra (ex.: clube de origem)
  function nxPlayer(p, o) {
    o = o || {}; var r = rarI(p), cl = p.club >= 0 ? club(p.club) : null;
    return '<div class="nx-pc tapc' + (r >= 0 ? ' rr' + r + ' rk' : '') + '" data-act="player" data-p="' + p.id + '" role="button" tabindex="0" style="--d:' + (o.i || 0) + '" aria-label="' + esc(G.fullName(p)) + ', ' + G.POS_PT[p.pos] + ', ' + p.age + ' anos, qualidade ' + q(p) + '">' +
      '<span class="nx-av">' + avFor(p, 46) + '</span>' +
      '<span class="nx-pm"><b class="nx-pn">' + esc(G.fullName(p)) + talIcons(p) + '</b>' +
      '<span class="nx-ps">' + posTag(p.pos) + '<span>' + p.age + ' anos</span><span>' + flagH(p.nat, 1) + '</span>' + (p.club >= 0 ? '<span title="Contrato até Junho de ' + (p.cy + 1) + '" class="' + (p.cy <= S().season ? 'loss' : '') + '">📝 ' + (p.cy + 1) + '</span>' : '') + '</span>' +
      '<span class="nx-pcl">' + (o.line || (cl ? crest(cl, 14) + '<span>' + esc(cl.name) + '</span>' : '<span class="dim">Sem clube</span>')) + '</span>' +
      '<span class="nx-tags">' + nxTags(p) + '</span></span>' +
      '<span class="nx-pr"><span class="nx-q"><b>' + q(p) + '</b><small>QUAL.</small></span>' + starStr(G.starsPA(p, H().club)) + '<span class="nx-val">' + money(p.val) + '</span></span>' +
      (o.act ? '<span class="nx-pa">' + o.act + '</span>' : '') + '</div>';
  }
  // v73: Mercado também em tabela (U.trView), como o Plantel e a Academia; o.line vai para a coluna Clube e o.act para a última
  function trViewSeg() { return nxSeg('trview', U.trView || 'cards', [['cards', '🃏 Cartões'], ['table', '📋 Tabela']], 'Ver como'); }
  // salário que o jogador realmente pede na negociação (mesma conta do construtor de contratos)
  function askWage(p, cur) { var hc = H().club; if (cur || p.club === hc || p.own >= 0) return p.wage; /* meu, ou emprestado: paga-se o salário atual */ try { return Math.round(G.contractPreview(S().turn, p.id, { wage: 100, yrs: 3 }, 'sign').W0 / 50) * 50; } catch (e) { return p.wage; } }
  function nxTable(L, o) {
    var hc = H().club;
    return '<div class="tbl-wrap"><table class="nx-ptbl"><tr><th>Pos</th><th>Nome</th><th class="n">Idade</th><th>Nac</th><th class="n">Qual.</th><th>Potencial</th><th>Clube</th><th class="n">Valor</th><th class="n" title="Salário que pede na negociação">Salário pedido</th><th class="n">Contrato</th><th></th></tr>' + L.map(function (p) {
      var x = (o && o(p)) || {}, cl = p.club >= 0 ? club(p.club) : null, r = rarI(p), st = G.starsPA(p, hc);
      return '<tr class="click' + (r >= 0 ? ' rr' + r : '') + '" data-act="player" data-p="' + p.id + '"><td>' + posTag(p.pos) + '</td><td class="ptn"><span class="avr">' + avFor(p, 24) + '</span>' + esc(G.fullName(p)) + talIcons(p) + (p.inj ? ' 🚑' : '') + (p.listed ? ' <span class="nx-tag list">✱</span>' : '') + (p.club < 0 ? ' <span class="nx-tag free">🆓</span>' : '') + '</td>' +
        '<td class="n">' + p.age + '</td><td>' + flag(p.nat) + '</td><td class="n q">' + q(p) + '</td><td data-v="' + st + '">' + starStr(st) + '</td>' +
        '<td class="pcl">' + (x.line || (cl ? crest(cl, 14) + ' ' + esc(cl.name) : '<span class="dim">Sem clube</span>')) + '</td><td class="n" data-v="' + p.val + '">' + money(p.val) + '</td><td class="n" data-v="' + askWage(p, x.cur) + '" title="' + (x.cur || p.club === hc || p.own >= 0 ? 'Salário atual' : 'Salário que pede para assinar') + '">' + money(askWage(p, x.cur)) + '</td><td class="n' + (p.club >= 0 && p.cy <= S().season ? ' loss' : '') + '" data-v="' + (p.club >= 0 ? p.cy : 0) + '">' + (p.club >= 0 ? p.cy + 1 : '—') + '</td><td>' + (x.act || '') + '</td></tr>';
    }).join('') + '</table></div>';
  }
  function nxGrid(L, o) { if (U.tab === 'transfers' && U.trView === 'table') return nxTable(L, o); return '<div class="nx-grid">' + L.map(function (p, i) { return nxPlayer(p, Object.assign({ i: Math.min(i, 12) }, (o && o(p)) || {})); }).join('') + '</div>'; }

  var TRSUB = [['search', 'Procurar', '🔎'], ['deals', 'Negócios', '🤝'], ['watch', 'Observados', '👁'], ['scout', 'Olheiros', '🕵️'], ['loans', 'Empréstimos', '🔄'], ['market', 'Movimentos', '📈']];
  function trOpenTxt() {
    var w = S().week;
    if (G.WINDOW(w)) return '🟢 Aberto até à semana ' + G.winEnd(w) + ' (' + G.dayDate(S().season, G.winEnd(w), 5) + ')';
    return '🔴 Fechado · abre na semana ' + (w < G.WIN_W[0] ? G.WIN_W[0] : G.WIN_S[0] + ' da próxima época') + '. Jogadores livres assinam a qualquer altura';
  }
  function tabTransfers(m) {
    var sub = U.trSub || 'search', c = myClub(), h = H(), open = G.WINDOW(S().week);
    var nDeal = S().offers.filter(function (o) { return (o.to === c.id || o.from === c.id) && o.st === 'pend' && o.by !== (o.from === c.id ? 'from' : 'to'); }).length;
    var nLoan = (h.loanReqs || []).filter(function (r) { return r.st === 'open'; }).length;
    var tabs = TRSUB.map(function (x) { return x.concat([x[0] === 'deals' ? nDeal : x[0] === 'loans' ? nLoan : x[0] === 'watch' ? (h.watch || []).length : 0]); });
    m.innerHTML = '<div class="nx nx-tr">' + nxHead('🔀', 'Mercado', trOpenTxt(), nxPill('<i></i>' + (open ? 'Mercado aberto' : 'Mercado fechado'), open ? 'on' : 'off'),
        nxKpi('💼', 'Orçamento', money(G.budget(c)), 'gold') + nxKpi('💶', 'Saldo', money(c.bal), c.bal < 0 ? 'bad' : '') + nxKpi('⏳', 'À tua espera', nDeal + nLoan, nDeal + nLoan ? 'hot' : '')) +
      nxTabs('trsub', sub, tabs) + '<div id="trbody" class="nx-body"></div></div>';
    ({ search: trSearch, deals: trDeals, watch: trWatch, scout: trScout, loans: trLoans, market: trMarket }[sub] || trSearch)($('#trbody'));
  }
  function trDeals(m) {
    var c = myClub(), L = S().offers.filter(function (o) { return (o.from === c.id || o.to === c.id) && (o.st === 'pend' || o.st === 'agreed' || o.st === 'sched'); }).sort(function (a, b) { return b.id - a.id; });
    var stOf = function (o) { var mine = o.from === c.id; if (o.st === 'sched') return ['⏰ Agendado', 'info']; if (o.st === 'agreed') return mine ? ['✍️ Falta o contrato', 'hot'] : ['🤝 Acordo fechado', 'on']; if ((o.to === c.id && o.by === 'from') || (mine && o.by === 'to')) return ['⚡ À tua espera', 'hot']; return ['⏳ À espera da resposta', '']; };
    m.innerHTML = (L.length ? '<div class="nx-list">' + L.map(function (o, i) {
      var p = S().players[o.pid], buy = o.from === c.id, other = club(buy ? o.to : o.from), s = stOf(o);
      return '<section class="nx-card nx-deal ' + (buy ? 'buy' : 'sell') + '" style="--d:' + Math.min(i, 10) + '"><header class="nx-dh">' + (p ? '<span class="nx-av tapc" data-act="player" data-p="' + p.id + '" role="button" tabindex="0">' + avFor(p, 40) + '</span>' : '') +
        '<span class="nx-pm"><b class="nx-pn">' + (p ? esc(G.fullName(p)) : '-') + '</b><span class="nx-ps">' + (p ? posTag(p.pos) + '<span>' + p.age + ' anos</span>' : '') + '<span class="nx-dir">' + (buy ? '⬇ Compra ao ' : '⬆ Venda ao ') + crest(other, 14) + ' ' + esc(other.name) + '</span></span></span>' + nxPill(s[0], s[1]) + '</header>' +
        '<div class="nx-db">' + offerBlock(o, true) + '</div></section>';
    }).join('') + '</div>' : nxCard(nxEmpty('🤝', 'Sem negociações', 'Nada em curso.', '<button class="pri" data-act="trsub" data-s="search">🔎 Procurar jogadores</button>')));
  }
  function trWatch(m) {
    var h = H(), L = h.watch.map(function (id) { return S().players[id]; }).filter(Boolean);
    m.innerHTML = L.length ? '<div class="nx-rh"><b>' + L.length + '</b><span>observado' + (L.length === 1 ? '' : 's') + '</span><span class="grow"></span>' + trViewSeg() + '</div><p class="nx-hint">Recebes uma mensagem quando um destes ficar livre, for listado ou entrar no último ano de contrato.</p>' + nxGrid(L) :
      nxCard(nxEmpty('👁', 'Ainda não observas ninguém', 'Observa jogadores na ficha deles.', '<button class="pri" data-act="trsub" data-s="search">🔎 Procurar jogadores</button>'));
  }
  function trScout(m) {
    var c = myClub(), h = H(), f = h.scout, cost = G.facCost(c, 'sc'), lv = c.sc || 1, pr = G.projOf(c, 'sc'); // v339: a melhoria dos olheiros passa a ser uma obra com prazo, como nas Instalações, e o botão mostra o tempo
    var sel = function (id, lab, opts, cur) { return '<label class="nx-fld"><span>' + lab + '</span><select id="' + id + '">' + opts.map(function (x) { return '<option value="' + x[0] + '"' + (String(cur || '') === String(x[0]) ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>'; };
    m.innerHTML = '<div class="nx-cols">' + nxCard('<div class="nx-lvl"><b>' + lv + '</b><span>/20</span><div class="nx-bar"><i style="width:' + lv / 20 * 100 + '%"></i></div></div>' +
        (pr ? projBar(c, 'sc') : '') + '<div class="nx-acts">' + (pr ? '' : lv >= 20 ? '<button class="pri" disabled>Nível máximo</button>' : '<button class="pri" data-act="fup" data-k="sc"' + (c.bal < cost ? ' disabled' : '') + '>⬆ Melhorar · ' + money(cost) + ' · ' + G.facWeeks(c, 'sc') + ' sem.</button>') + '<button data-act="scoutnow">📄 Pedir relatório já</button></div>', { t: 'Rede de olheiros', ic: '🕵️' }) +
      nxCard('<div class="nx-fgrid">' + sel('scn', '🌍 País', [['', 'Todo o mundo']].concat(Object.keys(DATA.countries).map(function (k) { return [k, DATA.countries[k].name]; })), f.cn) +
        sel('spos', '👟 Posição', [['', 'Qualquer']].concat(G.POS.map(function (p) { return [p, G.POS_PT[p]]; })), f.pos) +
        sel('sage', '🎂 Idade', [[0, 'Qualquer'], [18, 'Até 18 (promessas)'], [21, 'Até 21 (jovens)'], [25, 'Até 25'], [29, 'Até 29']], +f.maxAge || 0) + '</div>', { t: 'Foco dos olheiros', ic: '🎯', sub: 'Os relatórios chegam às Mensagens a cada duas semanas. Define onde procurar.', d: 1 }) + '</div>';
    ['scn', 'spos', 'sage'].forEach(function (id) { $('#' + id).onchange = function () { h.scout = { cn: $('#scn').value, pos: $('#spos').value, maxAge: +$('#sage').value }; autosaveSoon(); toast('Foco dos olheiros atualizado.'); }; });
  }
  function trLoans(m) {
    var c = myClub(), h = H(), open = G.WINDOW(S().week), inn = [], out = [];
    for (var k in S().players) { var p = S().players[k]; if (p.own < 0) continue; if (p.club === c.id) inn.push(p); else if (p.own === c.id) out.push(p); }
    var cands = open ? G.searchPlayers({ sort: 'pa', exclude: c.id, limit: 400 }).filter(function (p) { return p.club >= 0 && !G.loanCheck(h, p); }).slice(0, 25) : [];
    var lreq = (h.loanReqs || []).filter(function (r) { return r.st === 'open' && S().players[r.pid]; });
    var html = lreq.length ? nxCard(nxGrid(lreq.map(function (r) { return S().players[r.pid]; }), function (p) { var r = lreq.filter(function (x) { return x.pid === p.id; })[0];
        return { line: '<span>Quer-te: <b>' + esc(cname(r.cid)) + '</b></span>', act: '<button class="ok sm" data-act="loanacc" data-i="' + r.id + '">✓ Aceitar</button><button class="sm" data-act="loanrej" data-i="' + r.id + '">Recusar</button>' }; }), { t: 'Propostas recebidas', ic: '📨', n: lreq.length, cls: 'hot', sub: 'O clube que recebe paga o salário todo. O jogador regressa no fim da época.' }) : '';
    html = '<div class="nx-rh"><span>Emprestados e disponíveis</span><span class="grow"></span>' + trViewSeg() + '</div>' + html;
    html += '<div class="nx-cols">' + nxCard(out.length ? nxGrid(out, function (p) { var x = G.loanLine(p); return { line: '<span>Está no ' + crest(club(p.club), 14) + ' <b>' + esc(club(p.club).name) + '</b></span><span class="lnst">' + x.ap + ' J · ' + x.g + '/' + x.as + ' G/A' + (x.ap ? ' · nota ' + x.rt.toFixed(1) : '') + ' · <b class="acc">⚡ +' + x.pts.toFixed(1) + ' pts</b></span>' }; }) : nxEmpty('📤', 'Ninguém emprestado', 'Para emprestar um jogador teu, abre a ficha e escolhe Emprestar. Jovens a jogar evoluem mais depressa.'), { t: 'Emprestados por mim', ic: '📤', n: out.length, sub: out.length ? 'Ganham pontos de evolução nos jogos do clube onde estão, com as regras da tua equipa. Toca num jogador para ver os jogos.' : '', d: 1 }) +
      nxCard(inn.length ? nxGrid(inn, function (p) { return { line: '<span>Vem do ' + crest(club(p.own), 14) + ' <b>' + esc(club(p.own).name) + '</b></span>' }; }) : nxEmpty('📥', 'Ninguém emprestado a ti', 'Pede jogadores emprestados na lista de baixo, com o mercado aberto.'), { t: 'Emprestados a mim', ic: '📥', n: inn.length, d: 2 }) + '</div>';
    html += nxCard(open ? nxGrid(cands, function (p) { return { cur: 1, act: '<button class="pri sm" data-act="loanin" data-p="' + p.id + '">🔄 Pedir emprestado</button>' }; }) : nxEmpty('🔒', 'Mercado fechado', trOpenTxt().replace(/^\S+ /, '') + '.'), { t: 'Disponíveis por empréstimo', ic: '🔄', n: open ? cands.length : null, sub: open ? 'Reservas e jovens que os clubes aceitam emprestar. Pagas o salário até ao fim da época.' : '', d: 3 });
    m.innerHTML = html;
  }
  function trMarket(m) {
    var L = (S().mkt || []).slice().reverse().slice(0, 70), T = { t: ['Transferência', 'tr'], f: ['Livre', 'free'], l: ['Empréstimo', 'loan'] };
    m.innerHTML = L.length ? '<p class="nx-hint">Últimos negócios entre clubes. Toca num movimento para ver o jogador.</p><div class="nx-feed">' + L.map(function (x, i) { var t = T[x.t] || [x.t, ''];
      return '<div class="nx-mv tapc ' + (x.hu ? 'me' : '') + '" data-act="player" data-p="' + x.pid + '" role="button" tabindex="0" style="--d:' + Math.min(i, 14) + '"><span class="nx-wk"><small>SEM.</small><b>' + x.w + '</b></span>' +
        '<span class="nx-pm"><b class="nx-pn">' + posTag(x.pos) + ' ' + esc(x.n) + ' <span class="dim">' + x.age + ' anos</span></b><span class="nx-route"><span>' + esc(x.from) + '</span><i aria-hidden="true">→</i><span>' + esc(x.to) + '</span></span></span>' +
        '<span class="nx-mr">' + nxPill(t[0], t[1]) + '<b>' + (x.fee ? money(x.fee) : '—') + '</b></span></div>'; }).join('') + '</div>' :
      nxCard(nxEmpty('📈', 'Ainda não houve movimentos', 'Os clubes mexem-se quando o mercado abre.'));
  }
  var TR_SORT = [['ca', 'Qualidade'], ['pa', 'Potencial'], ['val', 'Valor'], ['age', 'Mais novos']];
  var TR_CHIP = [['listed', 'Listados', '✱'], ['free', 'Livres', '🆓'], ['loan', 'Empréstimo', '🔄'], ['youth', 'Jovens talentos', '🎓']];
  function trNFilt(F) { return (F.pos ? 1 : 0) + (F.lg ? 1 : 0) + (+F.minAge || +F.maxAge ? 1 : 0) + (+F.maxVal ? 1 : 0); }
  function trSearch(m) {
    var c = myClub(), F = U.filt, nf = trNFilt(F), lim = U.trMax || 20, more = U.fMore != null ? U.fMore : innerWidth >= 900 || nf > 0;
    var res = G.searchPlayers({ name: F.name, pos: F.pos, lg: F.lg, minAge: +F.minAge || 0, maxAge: +F.maxAge || 0, maxVal: +F.maxVal || 0, listed: F.listed, free: F.free, sort: F.sort, youth: F.youth, exclude: c.id, limit: F.loan ? 500 : lim + 1 });
    var hh = H(), open = G.WINDOW(S().week); if (F.loan) res = res.filter(function (p) { return p.club >= 0 && !G.loanCheck(hh, p); });
    var hasMore = res.length > lim; res = res.slice(0, lim);
    var any = nf || F.name || TR_CHIP.some(function (x) { return F[x[0]]; });
    var html = '<section class="nx-card nx-search" style="--d:0"><div class="nx-sbar"><label class="nx-in"><i aria-hidden="true">🔎</i><input id="fname" type="search" enterkeyhint="search" aria-label="Nome ou clube" placeholder="Jogador ou clube" value="' + esc(F.name || '') + '"></label><button class="pri" data-act="search">Procurar</button></div>' +
      '<div class="nx-chips" role="group" aria-label="Filtros rápidos">' + TR_CHIP.map(function (x) { return nxChip('fchip', x[0], !!F[x[0]], x[1], x[2]); }).join('') + '</div>' +
      '<button class="nx-more' + (more ? ' on' : '') + '" data-act="fmore" aria-expanded="' + more + '"><i aria-hidden="true">⚙️</i>Mais filtros' + (nf ? ' <em>' + nf + '</em>' : '') + '<span class="grow"></span><b aria-hidden="true">⌄</b></button>' +
      '<div class="nx-fgrid"' + (more ? '' : ' hidden') + '><label class="nx-fld"><span>👟 Posição</span><select id="fpos"><option value="">Todas as posições</option>' + G.POS.map(function (p) { return '<option value="' + p + '"' + (F.pos === p ? ' selected' : '') + '>' + G.POS_PT[p] + '</option>'; }).join('') + '</select></label>' +
      '<label class="nx-fld"><span>🏆 Liga</span><select id="flg"><option value="">Todas as ligas</option>' + leagueOpts(F.lg) + '</select></label>' +
      '<div class="nx-fld"><span>🎂 Idade</span><span class="nx-pair"><input id="fmin" type="number" inputmode="numeric" aria-label="Idade mínima" value="' + (F.minAge || '') + '" placeholder="de 16"><i aria-hidden="true">–</i><input id="fmax" type="number" inputmode="numeric" aria-label="Idade máxima" value="' + (F.maxAge || '') + '" placeholder="até 40"></span></div>' +
      '<label class="nx-fld"><span>💶 Valor máximo</span><select id="fval"><option value="">Qualquer</option>' + [1e5, 5e5, 1e6, 3e6, 5e6, 10e6, 20e6, 50e6].map(function (v) { return '<option value="' + v + '"' + (+F.maxVal === v ? ' selected' : '') + '>' + money(v) + '</option>'; }).join('') + '</select></label></div></section>';
    html += '<div class="nx-rh"><b>' + res.length + (hasMore ? '+' : '') + '</b><span>jogador' + (res.length === 1 ? '' : 'es') + '</span>' + (any ? '<button class="nx-clear" data-act="fclear">✕ Limpar filtros</button>' : '') + '<span class="grow"></span>' + nxSeg('fsort', F.sort || 'ca', TR_SORT, 'Ordenar por') + trViewSeg() + '</div>';
    if (F.loan) html += '<p class="nx-hint">Jogadores que os clubes aceitam emprestar. Pagas o salário até ao fim da época' + (open ? '.' : ' (mercado fechado: não é possível pedir já).') + '</p>';
    html += res.length ? nxGrid(res, F.loan ? function (p) { return { cur: 1, act: '<button class="pri sm" data-act="loanin" data-p="' + p.id + '"' + (open ? '' : ' disabled') + '>🔄 Pedir emprestado</button>' }; } : null) + (hasMore ? '<div class="row" style="justify-content:center;margin:8px 0"><button class="pri" data-act="trmore">Ver mais</button></div>' : '') :
      nxCard(nxEmpty('🔍', 'Nenhum jogador encontrado', 'Experimenta tirar alguns filtros.', any ? '<button data-act="fclear">✕ Limpar filtros</button>' : ''));
    m.innerHTML = html;
    $('#fname').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); doSearch(); } };
    ['fpos', 'flg', 'fval', 'fmin', 'fmax'].forEach(function (id) { var e = $('#' + id); if (e) e.onchange = doSearch; });
  }
  function doSearch(extra) {
    var F = U.filt || {}, g = function (id, d) { var e = $('#' + id); return e ? e.value : d; };
    if (!extra || !extra.keepMax) U.trMax = 20;
    U.filt = Object.assign({}, F, { name: g('fname', F.name), pos: g('fpos', F.pos), lg: g('flg', F.lg), minAge: g('fmin', F.minAge), maxAge: g('fmax', F.maxAge), maxVal: g('fval', F.maxVal) }, extra || {});
    var y = window.scrollY, pg = document.querySelector('.page2'), py = pg ? pg.scrollTop : 0;
    render();
    var pg2 = document.querySelector('.page2'); if (pg2) pg2.scrollTop = py; window.scrollTo(0, y);
  }

  function offerBlock(o, short) {
    var c = myClub(), p = S().players[o.pid], T = G.offerT(o), seller = o.to === c.id, mine = o.from === c.id, h = '';
    if (o.st === 'sched') return '<p>' + G.describeT(T) + '</p><p><span class="chip">⏰ agendado</span> Acordo fechado. Concretiza-se na reabertura do mercado (' + (o.due % 60 === 1 ? 'início da próxima época' : 'semana ' + (o.due % 60)) + ').</p>';
    h += '<p>' + G.describeT(T) + (o.by === 'to' && mine ? ' <span class="chip">contraproposta</span>' : '') + '</p>';
    if (o.st === 'pend') {
      if (seller && o.by === 'from') h += '<div class="row"><button class="ok" data-act="dealresp" data-o="' + o.id + '" data-a="accept">Aceitar</button><button data-act="dealopen" data-p="' + o.pid + '" data-o="' + o.id + '">Negociar</button><button class="bad" data-act="dealresp" data-o="' + o.id + '" data-a="reject">Recusar</button>' + (p && !short ? '<a data-act="player" data-p="' + p.id + '">Ver jogador</a>' : '') + '</div>';
      else if (mine && o.by === 'to') h += '<div class="row"><button class="ok" data-act="dealaccc" data-o="' + o.id + '">Aceitar contraproposta</button><button data-act="dealopen" data-p="' + o.pid + '" data-o="' + o.id + '">Negociar</button><button class="bad" data-act="dealresp" data-o="' + o.id + '" data-a="withdraw">Retirar</button></div>';
      else h += '<p class="dim">À espera da resposta da outra parte.</p>' + (mine ? '<div class="row"><button class="sm bad" data-act="dealresp" data-o="' + o.id + '" data-a="withdraw">Retirar</button></div>' : '');
    } else if (o.st === 'agreed') {
      h += mine ? '<p class="acc">Clubes de acordo. Falta o contrato do jogador.</p><div class="row"><button class="pri" data-act="ctopen" data-p="' + o.pid + '" data-mode="transfer" data-o="' + o.id + '">Negociar contrato</button><button class="sm bad" data-act="dealresp" data-o="' + o.id + '" data-a="withdraw">Desistir</button></div>' : '<p class="dim">Acordo fechado. O comprador está a tratar do contrato.</p>';
    } else h += '<p class="dim">Esta proposta já foi ' + ({ acc: 'aceite', rej: 'recusada', exp: 'retirada', void: 'anulada', done: 'concluída', broken: 'cortada' }[o.st] || 'fechada') + '.</p>';
    return h;
  }
  // ---------- clube ----------
  function tixPreview(c, v) {
    var P = G.gatePreview(c, v), P1 = G.gatePreview(c, 1), best = G.tixBest(c), notes = [];
    if (v > 1.25) notes.push('<span class="loss">Os adeptos vão protestar: o humor desce a cada jogo em casa.</span>');
    else if (v > 1.1) notes.push('<span class="loss">Preço acima do normal: o humor dos adeptos desce devagar.</span>');
    else if (v < 0.85) notes.push('<span class="win">Preços populares: o humor dos adeptos sobe e o estádio enche.</span>');
    if (P.dm >= 1.03) notes.push('<span class="acc">Lotação esgotada: há margem para subir o preço.</span>');
    else if (P.dm < 0.8) notes.push('<span class="loss">O estádio vai ficar meio vazio: a atmosfera e as receitas de camarotes e merchandising caem.</span>');
    var diff = P.rev - P1.rev;
    return '<div class="kpis"><div><span class="dim">Bilhete</span><b>' + money(P.price) + '</b></div><div><span class="dim">Lotação esperada</span><b>' + Math.round(P.att / c.cap * 100) + '%</b></div><div><span class="dim">Bilheteira / jogo</span><b>' + money(P.rev) + '</b></div><div><span class="dim">Face ao preço normal</span><b class="' + (diff >= 0 ? 'win' : 'loss') + '">' + (diff >= 0 ? '+' : '−') + money(Math.abs(diff)) + '</b></div></div>' +
      '<p class="dim" style="margin:6px 0">' + (notes.join(' ') || 'Preço equilibrado.') + ' Preço que enche o estádio: ×' + best.toFixed(2) + '.</p>';
  }
  // v65: barra de progresso das obras (Clube, Academia) e botão para usar Relógios da Construção
  function clkCount(inv) { return G.CLK_KEYS.reduce(function (a, k) { return a + (inv[k] || 0); }, 0); }
  function clkLeft(ck, left) { var d = Math.round(G.CLK[ck].wk * G.WEEK_DAYS); return d >= left ? 'Acaba a obra já.' : 'Ficam ' + (left - d) + ' dias.'; }
  function projBar(c, k, label) {
    var p = G.projOf(c, k); if (!p) return '';
    var I = G.projInfo(c, p), n = clkCount(G.invOf(H())), pc = Math.round(I.pct * 100);
    return '<div class="pjb"><div class="pjh"><span>🏗️ ' + esc(label || ('Obras para o nível ' + I.to)) + '</span><b>' + (I.left ? 'faltam ' + I.left + ' dia' + (I.left > 1 ? 's' : '') : 'a terminar') + '</b></div>' +
      '<div class="pjbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pc + '"><i style="width:' + pc + '%"></i><span>' + pc + '%</span></div>' +
      '<div class="pjf dim"><span class="grow">' + (I.end ? 'Conclui a ' + I.end : 'Conclui na próxima época') + ' · ' + I.tot + ' dias no total</span>' + (n ? '<button class="sm" data-act="clkopen" data-k="' + k + '">⏱️ Acelerar (' + n + ')</button>' : '') + '</div></div>';
  }
  function clkOpen(k) {
    var c = myClub(), p = G.projOf(c, k), inv = G.invOf(H()); if (!p) return toast('Já não há obras em curso aqui.', true);
    var I = G.projInfo(c, p);
    var html = '<p><b>' + esc(I.n) + '</b>: faltam <b>' + I.left + ' dia' + (I.left === 1 ? '' : 's') + '</b>.</p>' + '<div class="invb">' + G.CLK_KEYS.map(function (ck) {
      var R = G.RW_IT[ck], n = inv[ck] || 0;
      return '<button class="todo2" data-act="clkuse" data-c="' + ck + '" data-k="' + k + '"' + (n ? '' : ' disabled') + '><span class="rwic">' + R.ic + '</span><span class="grow"><b>' + esc(R.n.replace('Relógio da Construção · ', 'Menos ')) + '</b> <span class="dim">tens ' + n + '</span><br><small class="dim">' + (n ? clkLeft(ck, I.left) : 'Ganha-os nas recompensas de nível (e os de 1 dia com hat-tricks ou 3 assistências num jogo).') + '</small></span><span class="dim">›</span></button>';
    }).join('') + '</div><div class="row"><span class="grow"></span><button data-act="closeov">Agora não</button></div>';
    closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="closeov"><div class="modal invm" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>⏱️ Relógios da Construção</h2>' + html + '</div></div>');
  }
  // v69: Clube com o estilo nx-* (separadores Resumo / Estádio / Instalações; obras em curso sempre no topo)
  var FAC_IC = { sl: '💺', tr: '🏋️', ac: '🎓', md: '🩺', sc: '🕵️', mk: '🛍️' };
  function tabClub(m) {
    var c = myClub(), obj = c._obj || G.objective(c), pos = posIn(c.id), clOpen = G.featOpen(H(), 'club'), sub = !clOpen ? 'tro' : (U.clSub || 'res'); G.ensureFac(c);
    var proj = c.proj || [], busyK = function (k) { return proj.filter(function (p) { return p.k === k; })[0]; };
    var hype = c.hype, hl = hype > 1.1 ? 'Em êxtase' : hype > 1.02 ? 'Contentes' : hype > 0.93 ? 'Normais' : hype > 0.82 ? 'Descontentes' : 'Revoltados';
    var gp = G.gatePreview(c, c.tix), wk = c.tv - G.wageBill(c.id) - G.upkeep(c);
    var html = '<div class="nx nx-club' + (sub === 'tro' ? ' tro' : '') + '">' + nxHead('🏟️', 'Clube', esc(c.name) + ' · ' + esc(S().leagues[c.lg].name) + (S().leagues[c.lg].groupNames ? ' · ' + S().leagues[c.lg].groupNames[c.grp] : '') + ' · ' + pos + 'º', proj.length ? nxPill('<i></i>🏗️ ' + proj.length + ' obra' + (proj.length > 1 ? 's' : '') + ' em curso', 'hot') : '',
      nxKpi('✨', 'Reputação', Math.round(c.rep) + '/100', 'gold') + nxKpi('💶', 'Saldo', money(c.bal), c.bal < 0 ? 'bad' : '') + nxKpi('🪑', 'Lotação', Math.round(gp.att / c.cap * 100) + '%')) +
      nxTabs('clsub', sub, [['res', 'Resumo', clOpen ? '📋' : '🔒', 0], ['std', 'Estádio', clOpen ? '🏟️' : '🔒', 0], ['fac', 'Instalações', clOpen ? '🏗️' : '🔒', clOpen ? proj.filter(function (p) { return p.k !== 'cap' && p.k !== 'lic'; }).length : 0], ['tro', 'Troféus', '🏆', 0]]).replace('class="nx-tabs"', 'class="nx-tabs t4"') + '<div class="nx-body">';
    if (sub === 'tro') { html += trophiesHTML(); m.innerHTML = html + '</div></div>'; m.querySelectorAll('.trs .panel').forEach(function (p, i) { p.classList.add('nx-card', 'nx-old'); p.style.setProperty('--d', Math.min(i, 10)); }); awBind(); return; }
    if (sub === 'res' && !U.mundo) html += '<button class="clren" data-act="clren">🔤 Mudar o nome do clube</button> <button class="clren" data-act="emblem">🛡️ Mudar o símbolo do clube</button>';
    if (proj.length) html += nxCard(proj.map(function (p) { return projBar(c, p.k, p.k === 'cap' ? 'Ampliação do estádio: +' + p.seats.toLocaleString('pt-PT') + ' lugares' : p.k === 'lic' ? 'Terreno e licenças' : G.FAC[p.k].n + ' → nível ' + p.to); }).join(''), { t: 'Obras em curso', ic: '🏗️', n: proj.length, cls: 'hot pjsum' });
    if (sub === 'std') {
      var smax = G.stadMax(c), lastSeen = false, capProj = busyK('cap'), lic = c.lic || 0, licProj = busyK('lic'), licC = G.licCost(c);
      var ex = [10, 20, 40].map(function (p) { var E = G.expandPlan(c, p); if (!E || lastSeen) return ''; if (E.last) lastSeen = true; return '<button class="nx-opt" data-act="sexp" data-v="' + p + '"' + (c.bal < E.cost || capProj ? ' disabled' : '') + '><i aria-hidden="true">🪑</i><b>+' + E.seats.toLocaleString('pt-PT') + ' lugares' + (E.last ? ' (até ao limite)' : '') + '</b><small>' + money(E.cost) + ' · ' + E.wk + ' sem.</small></button>'; }).join('');
      if (!ex) ex = '<p class="nx-sub">O estádio chegou ao limite do terreno e das licenças.</p>';
      var nLvl = G.invOf(H()).lvl, LE = nLvl ? G.lvlStadPlan(c) : null;
      if (LE) ex = '<button class="nx-opt lvl" data-act="invuse" data-k="lvl"><i aria-hidden="true">🏗️</i><b>Usar Bilhete de nível: +' + LE.seats.toLocaleString('pt-PT') + ' lugares</b><small>na hora e grátis · tens ' + nLvl + '</small></button>' + ex;
      ex += licProj || lic >= G.LIC_MAX ? '' : '<button class="nx-opt" data-act="slic"' + (c.bal < licC ? ' disabled' : '') + '><i aria-hidden="true">📜</i><b>Comprar terreno e licenças</b><small>limite +25% · ' + money(licC) + ' · ' + G.licWeeks(c) + ' sem.</small></button>';
      html += nxCard('<div class="nx-tix"><span>Barato</span><input type="range" id="tixr" min="50" max="220" step="5" value="' + Math.round(c.tix * 100) + '" aria-label="Preço dos bilhetes"><span>Caro</span><b id="tixv">×' + c.tix.toFixed(2) + '</b></div><div id="tixprev">' + tixPreview(c, c.tix) + '</div>', { t: 'Preço dos bilhetes', ic: '🎟️', d: 1 });
      html += nxCard(nxMini([['Capacidade', c.cap.toLocaleString('pt-PT')], ['Inicial', c.cap0.toLocaleString('pt-PT')], ['Limite', smax.toLocaleString('pt-PT')], ['Licenças', lic + '/' + G.LIC_MAX]]) +
        '<div class="nx-opts">' + ex + '</div>', { t: esc(c.stad + (c.city ? ', ' + c.city : '')), ic: '🏟️', d: 2 });
    } else if (sub === 'fac') {
      html += '<div class="nx-cols nx-facs">' + G.FAC_KEYS.map(function (k, i) {
        var F = G.FAC[k], lv = c[k], mx = k === 'ac' ? G.AC_MAX : 20, base = G.facBase(c, k), pr = busyK(k), cost = G.facCost(c, k);
        return nxCard('<div class="nx-lvl"><b>' + lv + '</b><span>/' + mx + '</span>' + (lv > base ? nxPill('acima da média', 'on') : lv < base ? nxPill('abaixo da média', 'off') : nxPill('na média', '')) + '<div class="nx-bar"><i style="width:' + lv / mx * 100 + '%"></i></div></div><p class="nx-sub">' + F.d + '</p>' +
          (pr ? projBar(c, k) : lv >= mx ? '<p class="nx-sub"><b>Nível máximo.</b></p>' : '<div class="nx-acts"><button class="pri" data-act="fup" data-k="' + k + '"' + (c.bal < cost ? ' disabled' : '') + '>⬆ Melhorar · ' + money(cost) + ' · ' + G.facWeeks(c, k) + ' sem.</button></div>'), { t: F.n, ic: FAC_IC[k] || '🏗️', d: i + 1, cls: pr ? 'hot' : '' });
      }).join('') + '</div>';
    } else {
      html += '<div class="nx-cols">' + nxCard('<div class="nx-kv">' +
          '<div><small>Liga</small><b>' + esc(S().leagues[c.lg].name) + (S().leagues[c.lg].groupNames ? ' · ' + S().leagues[c.lg].groupNames[c.grp] : '') + '</b></div>' +
          '<div><small>Posição atual</small><b>' + pos + 'º</b></div><div><small>Objetivo da direção</small><b class="acc">' + esc(obj.txt) + '</b></div>' +
          '<div title="Quanto mais alta, mais jogadores bons aceitam vir. Sobe com bons resultados, promoções e títulos."><small>Reputação</small><b>' + starStr(G.stars(c.rep * 2)) + ' ' + Math.round(c.rep) + '/100 · ' + G.repLabel(c.rep) + '</b></div>' +
          '<div><small>Estádio</small><b>' + esc(c.stad + (c.city ? ', ' + c.city : '')) + ' · ' + c.cap.toLocaleString('pt-PT') + ' lugares</b></div>' +
          '<div><small>Humor dos adeptos</small><b>' + hl + ' <span class="dim">(×' + hype.toFixed(2) + ')</span></b></div>' +
          (c.isB ? '<div><small>Equipa B de</small><b>' + esc(club(c.parent).name) + '</b></div>' : '') + '</div>', { t: esc(c.name), ic: '🛡️', d: 1 }) +
        nxCard(nxMini([['Saldo', money(c.bal), c.bal < 0 ? 'loss' : 'win'], ['Orçamento', money(G.budget(c))], ['Semana', money(wk), wk < 0 ? 'loss' : ''], ['Prémio/golo', G.moneyX(G.prizeRules(c.id).goal), 'win']]) +
          '<div class="nx-kv">' +
          '<div><small>Receitas de TV e patrocínios</small><b>' + money(c.tv) + '/sem</b></div><div><small>Salários</small><b>' + money(G.wageBill(c.id)) + '/sem</b></div>' +
          '<div><small>Manutenção das instalações</small><b>' + money(G.upkeep(c)) + '/sem</b></div><div><small>Balanço semanal (sem dias de jogo)</small><b class="' + (wk < 0 ? 'loss' : '') + '">' + money(wk) + '</b></div></div>' +
          '', { t: 'Finanças', ic: '💰', d: 2, r: G.featOpen(H(), 'acc') ? '<button class="sm" data-act="tab" data-t="acc">📒 Ver detalhe</button>' : '' }) + '</div>' +
        nxCard(c.hist.length ? '<div class="nx-lis">' + c.hist.slice().reverse().map(function (t) { return '<div class="nx-li nx-res"><i aria-hidden="true">🏆</i><span class="grow"><b>' + esc(t.t) + '</b></span><b>' + t.s + '/' + String(t.s + 1).slice(2) + '</b></div>'; }).join('') + '</div>' : nxEmpty('🏆', 'Ainda sem troféus', 'Os títulos do clube desde 2026 aparecem aqui.'), { t: 'Palmarés', ic: '🏆', n: c.hist.length || null, d: 3 });
    }
    m.innerHTML = html + '</div></div>';
    var tr = $('#tixr'); if (tr) tr.oninput = function () { var v = +this.value / 100; $('#tixv').textContent = '×' + v.toFixed(2); $('#tixprev').innerHTML = tixPreview(c, v); };
    if (tr) tr.onchange = function () { G.setTix(S().turn, +this.value / 100); autosaveSoon(); rerender(); };
  }

  // ---------- estatísticas ----------
  var STSHORT = { g: 'Golos', as: 'Assist.', ga: 'G+A', rt: 'Nota média', mv: 'H. do jogo', cs: 'Bal. inv.', ap: 'Jogos', yc: 'Amarelos', rd: 'Vermelhos', inj: 'Semanas', tg: 'Golos carreira' };
  var XC = [['ap', '👕', 'Jogos', function (p) { return p.ap || 0; }], ['g', '⚽', 'Golos', function (p) { return p.g || 0; }], ['as', '🅰', 'Assistências', function (p) { return p.as || 0; }],
    ['rt', '⭐', 'Nota média', function (p) { return p.ap ? (p.rt / p.ap).toFixed(2) : '—'; }], ['mv', '👑', 'Homem do jogo', function (p) { return p.mv || 0; }],
    ['yc', '🟨', 'Amarelos', function (p) { return p.yc || 0; }], ['rd', '🟥', 'Vermelhos', function (p) { return p.rd || 0; }]];
  function tabStats(m) {
    var me = myClub(), lg = U.stLg || me.lg, world = lg === '*', L = world ? null : S().leagues[lg], key = U.stKey || 'g', D = G.STATS[key];
    var grp = world ? null : (U.stGrp != null && U.stGrpLg === lg ? U.stGrp : (lg === me.lg ? me.grp : 0));
    if (L && grp >= L.groups.length) grp = 0;
    var rows = G.statList(world ? null : lg, grp, key, 25), prized = !world && D.prize > 0;
    var pv = world ? [] : G.awardPreview(me.id), tot = pv.reduce(function (a, x) { return a + x.amt; }, 0);
    var val = function (v) { return D.fmt === 'd' ? v.toFixed(2) : v; };
    m.innerHTML = '<div class="panel"><div class="row"><select id="stlg"><option value="*"' + (world ? ' selected' : '') + '>🌍 Mundo inteiro</option>' + leagueOpts(lg) + '</select>' +
      (L && L.groups.length > 1 ? '<select id="stgrp">' + L.groupNames.map(function (n, i) { return '<option value="' + i + '"' + (i === grp ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select>' : '') +
      '</div>' +
      '<div class="chips stk"><button class="chip2 w" data-act="awgo">🏅 Corrida aos prémios ↓</button>' + G.STAT_ORDER.map(function (k) { var d = G.STATS[k]; return '<button class="chip2 ' + (k === key ? 'on' : '') + (d.prize ? ' w' : '') + '" data-act="stkey" data-k="' + k + '">' + d.n + '</button>'; }).join('') + '</div>' +
      '</div>' +
      '<div class="grid2"><div class="panel"><h3>' + D.n + (world ? ' · mundo' : '') + '</h3>' + (rows.length ? '<div class="tbl-wrap"><table class="sttab"><tr><th>#</th><th>Jogador</th><th>Clube</th><th class="n stv">' + (STSHORT[key] || 'Valor') + '</th>' + (prized ? '<th class="n">Prémio</th>' : '') + '</tr>' +
        rows.map(function (r) { var p = r.p, c = club(p.club), mine = c.id === me.id, hum = c.human >= 0;
          return '<tr class="click ' + (mine ? 'me' : hum ? 'hum' : '') + '" data-act="player" data-p="' + p.id + '"><td>' + r.rank + '</td><td>' + posTag(p.pos) + ' <b>' + esc(G.pname(p)) + '</b><small class="stl"><span class="stc">' + cnC(c, 13) + '</span>' + XC.map(function (x) { return '<span' + (x[0] === key ? ' class="on"' : '') + ' title="' + x[2] + '">' + x[1] + ' <b>' + x[3](p) + '</b></span>'; }).join('') + '</small></td><td class="cn">' + cnC(c, 15) + '</td><td class="n stv"><b>' + val(r.v) + '</b></td>' +
            (prized ? '<td class="n ' + (r.prize ? 'win' : 'dim') + '">' + (r.prize ? '+' + money(r.prize) : '—') + '</td>' : '') + '</tr>'; }).join('') + '</table></div>' : '<p class="dim">Ainda não há dados. Joga algumas jornadas.</p>') + '</div>' +
      '<div class="panel"><h3>O teu clube nos rankings</h3>' + (world ? '<p class="dim">Escolhe a tua liga para ver os prémios.</p>' : pv.length ? '<p>Se a época acabasse hoje, o ' + cnC(me, 16) + ' receberia <b class="win">+' + money(tot) + '</b>:</p><table>' + pv.sort(function (a, b) { return b.amt - a.amt; }).map(function (x) { return '<tr class="click" data-act="player" data-p="' + x.p.id + '"><td>' + x.rank + 'º</td><td>' + esc(G.STATS[x.key].n) + '<br><span class="dim">' + esc(G.pname(x.p)) + '</span></td><td class="n win">+' + money(x.amt) + '</td></tr>'; }).join('') + '</table>'
        : '<p class="dim">Nenhum jogador teu no top 10.</p>') + '</div></div>';
    m.insertAdjacentHTML('beforeend', awRaceHTML()); awBind();
    $('#stlg').onchange = function () { U.stLg = this.value; U.stGrp = null; render(); };
    var sg = $('#stgrp'); if (sg) sg.onchange = function () { U.stGrp = +this.value; U.stGrpLg = lg; render(); };
  }

  // ---------- prémios por país e mundiais (v320: o menu «Prémios» acabou; a corrida está em Estatísticas, as galas em Sala de troféus; os prémios de cada jogador estão na ficha, em Carreira) ----------
  function awScope() { var me = myClub(), cs = G.awCountries(), sc = U.awSc || me.c; if (sc !== '*' && cs.indexOf(sc) < 0) sc = me.c; return sc; }
  function awSelect(id) {
    var cs = G.awCountries(), sc = awScope(), NP = G.NAT_PT || {};
    return '<select id="' + id + '" aria-label="Âmbito dos prémios"><option value="*"' + (sc === '*' ? ' selected' : '') + '>🌍 Mundo</option>' + cs.map(function (c) { return '<option value="' + c + '"' + (c === sc ? ' selected' : '') + '>' + esc(NP[c] || c) + '</option>'; }).join('') + '</select>';
  }
  function awName(c) { return c === '*' ? '🌍 Mundo' : ((G.NAT_PT || {})[c] || c); }
  function awRaceHTML() {
    var me = myClub(), sc = awScope(), w = sc === '*', race = G.awRace(w ? null : sc);
    var card = function (a, list, big) {
      return '<div class="awc' + (big ? ' big' : '') + '"><div class="awh">' + a[1] + ' ' + (w ? a[2] : a[3]) + '</div>' + (list && list.length ? list.map(function (e, i) {
        var p = S().players[e.pid], mine = e.cid === me.id;
        return '<div class="awr' + (mine ? ' me' : '') + '"' + (p ? ' data-act="player" data-p="' + e.pid + '"' : '') + '><span class="awn">' + (i + 1) + '</span><span class="grow"><b>' + esc(e.n) + '</b><br><span class="dim">' + esc(e.cn) + ' · ' + esc(e.v) + '</span></span></div>';
      }).join('') : '<p class="dim">Ainda sem candidatos.</p>') + '</div>';
    };
    return '<div class="panel" id="awrace"><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><div class="grow"><h3 style="margin:0">🏅 Corrida aos prémios · ' + esc(awName(sc)) + '</h3><div class="dim">(se a época acabasse hoje)</div></div>' + awSelect('awsc') + '</div><div class="awg">' + G.AWK.map(function (a, i) { return card(a, race[a[0]], i === 0); }).join('') + '</div></div>';
  }
  function awGalasHTML() {
    var me = myClub(), sc = awScope(), w = sc === '*', hof = (S().hof || []).slice().reverse();
    return '<div class="panel" id="awgala"><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><h3 class="grow" style="margin:0">🏅 Galas anteriores · ' + esc(awName(sc)) + '</h3>' + awSelect('awsc2') + '</div>' + (hof.length ? '<div class="tbl-wrap"><table><tr><th>Época</th>' + G.AWK.map(function (a) { return '<th title="' + esc(w ? a[2] : a[3]) + '">' + a[1] + ' ' + esc(String(w ? a[2] : a[3]).replace(/^Melhor /, '').split(/[ (]/)[0]) + '</th>'; }).join('') + '</tr>' +
      hof.map(function (r) { var R = w ? r.w : (r.n[sc] || {}); return '<tr><td>' + r.s + '/' + String(r.s + 1).slice(2) + '</td>' + G.AWK.map(function (a) { var e = R[a[0]] && R[a[0]][0]; return '<td' + (e && e.cid === me.id ? ' class="win"' : '') + '>' + (e ? '<b' + (S().players[e.pid] ? ' class="click" data-act="player" data-p="' + e.pid + '"' : '') + '>' + esc(e.n) + '</b><br><span class="dim">' + esc(e.cn) + '</span>' : '—') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>'
      : '<p class="dim">A primeira gala é no fim desta época.</p>') + '<p class="dim">Cada vencedor fica com o prémio na ficha, em Carreira.</p></div>';
  }
  function awBind() { ['awsc', 'awsc2'].forEach(function (id) { var e = document.getElementById(id); if (e) e.onchange = function () { U.awSc = this.value; render(); }; }); }

  // ---------- épocas passadas (v320: antigo menu «Histórico», agora na Sala de troféus) ----------
  function histHTML() {
    var hs = S().hist;
    return (hs.length ? hs.slice().reverse().map(function (x, i) {
      return '<div class="panel">' + (i === 0 ? '<h3>📜 Épocas passadas <span class="dim">· campeões, taças e melhor marcador</span></h3>' : '') + '<h2>' + x.s + '/' + String(x.s + 1).slice(2) + '</h2><div class="grid2"><div><h3>Campeões</h3>' + x.champs.map(function (c) { return '<div>' + esc(c.lg) + ': <b>' + esc(c.c) + '</b></div>'; }).join('') + '</div><div><h3>Taças</h3>' + x.cups.map(function (c) { return '<div>' + esc(c.n) + ': <b>' + esc(c.w) + '</b></div>'; }).join('') +
        '<div>Grande Taça Europeia: <b>' + esc(x.cl) + '</b></div>' + (x.intl ? '<h3 style="margin-top:10px">Internacional</h3>' + intlHTML(x.intl) : '') + '<h3 style="margin-top:10px">Melhor marcador</h3><div>' + esc(x.top) + '</div></div></div></div>';
    }).join('') : '<div class="panel"><h3>📜 Épocas passadas</h3><p class="dim">O histórico aparece no fim da primeira época.</p></div>');
  }

  // ---------- v231: Torneios online (ecrã; o servidor dos torneios abre depois, ver FEATURES.torneios) e Sala de troféus ----------
  var ONL_LADDER = [[10, '⚡', 'Relâmpago de fim de semana', '8 equipas, 1 noite'], [15, '🌍', 'Taça da Consolação e Taça do País', 'Só clubes do mesmo país'], [20, '🏛️', 'Liga de Escalão', '12 equipas, ida e volta, sobe e desce'], [30, '🥇', 'Supertaça', 'Só campeões de edições passadas'], [40, '📡', 'Mundial anual', 'Campeões de cada escalão, 1 vez por ano']];
  var ONL_RARE = [['Campeão de 3 escalões', 'Ganha um torneio em três escalões diferentes'], ['Hat-trick de títulos', 'Três edições seguidas no mesmo torneio'], ['Campeão invicto', 'Ganha uma edição sem perder nenhum jogo']];
  function isTM(t) { return t && t.t === 'Taça do Mundo'; }
  function trophyCount(h, c) {
    var on = (h.trophies || []).filter(isTM).length + (h.otr || []).length, all = (h.trophies || []).length;
    return { on: on, solo: all - (h.trophies || []).filter(isTM).length, tot: all + (h.otr || []).length };
  }
  // v245: Torneios online com a equipa do solo. O ecrã só LÊ o plantel do teu clube (nada do solo muda) e manda um «retrato» ao servidor.
  // O servidor valida, congela, fixa o escalão pela força da equipa e joga 1 jogo por dia às 21:00 (hora de Lisboa). Sem Ouro, sem taxa.
  var ONL = { st: null, t: 0, busy: '', err: '', tm: null, cv: null }, CV_MIN = 18, CV_MAX = 24; // v249: convocatória do torneio online (18 a 24 jogadores do plantel do solo)
  var ONL_ESC = [['E1', 115, 'Elite'], ['E2', 90, 'Alto'], ['E3', 65, 'Médio'], ['E4', 0, 'Base']];
  function onlEscDe(media) { for (var i = 0; i < ONL_ESC.length; i++) if (media >= ONL_ESC[i][1]) return ONL_ESC[i]; return ONL_ESC[3]; }
  // retrato da equipa do solo (só leitura): onze (completado sem mexer no jogo), suplentes e plantel até 34
  function onlRetrato(ids, extra) { // ids (opcional): convocatória; só estes jogadores entram no retrato. extra: convocados que já não estão no plantel do solo (vêm do servidor)
    var c = myClub(), sq = G.squad(c.id).slice(), by = {}; if (ids) { var okI = {}; ids.forEach(function (i) { okI[i] = 1; }); sq = sq.filter(function (p) { return okI[p.id]; }); if (extra) { var have = {}; sq.forEach(function (p) { have[p.id] = 1; }); extra.forEach(function (p) { if (okI[p.id] && !have[p.id]) sq.push(p); }); } } sq.forEach(function (p) { by[p.id] = p; });
    var slots = G.FORMATIONS[c.tac.form] || [], used = {}, xi = (c.tac.xi || []).slice(0, slots.length).map(function (id) { if (by[id] && !used[id]) { used[id] = 1; return id; } return -1; });
    while (xi.length < slots.length) xi.push(-1);
    xi = xi.map(function (id, i) { if (id >= 0) return id; var best = null, bv = -1; sq.forEach(function (p) { if (used[p.id]) return; var v = p.ca * G.posFit(p, slots[i]); if (v > bv) { bv = v; best = p; } }); if (best) { used[best.id] = 1; return best.id; } return -1; });
    var subs = (c.tac.subs || []).filter(function (id) { return by[id] && !used[id]; }).slice(0, 9);
    sq.slice().sort(function (a, b) { return b.ca - a.ca; }).forEach(function (p) { if (subs.length < 7 && !used[p.id] && subs.indexOf(p.id) < 0) subs.push(p.id); });
    var pick = {}; xi.concat(subs).forEach(function (id) { if (id >= 0) pick[id] = 1; });
    sq.slice().sort(function (a, b) { return b.ca - a.ca; }).forEach(function (p) { if (Object.keys(pick).length < CV_MAX) pick[p.id] = 1; });
    var jog = sq.filter(function (p) { return pick[p.id]; }).map(function (p) { var o = { id: p.id, fn: p.fn, ln: p.ln, nat: p.nat, pos: p.pos, ca: Math.round(p.ca), pa: Math.round(p.pa || p.ca), age: p.age }; if (p.tal) o.tal = p.tal; return o; });
    var med = xi.reduce(function (t, id) { return t + (by[id] ? by[id].ca : 0); }, 0) / (xi.length || 1);
    return { retrato: { clube: c.name, form: c.tac.form, ment: c.tac.ment || 'bal', ins: c.tac.ins || {}, xi: xi, subs: subs, jogadores: jog }, media: med, esc: onlEscDe(med) };
  }
  // v249: convocatória. Ao inscrever (ou antes de o torneio arrancar) o treinador escolhe 18 a 24 jogadores do plantel do solo; depois fica fixa.
  var CV_ORD = ['GK', 'DL', 'DC', 'DR', 'HM', 'MC', 'ML', 'MR', 'AM', 'WL', 'WR', 'ST'];
  function cvOk() { var sel = ONL.cv.sel, ids = Object.keys(sel), n = ids.length, gk = 0, by = {}; G.squad(myClub().id).forEach(function (p) { by[p.id] = p; }); ids.forEach(function (i) { if (by[i] && by[i].pos === 'GK') gk++; }); return { n: n, gk: gk, ok: n >= CV_MIN && n <= CV_MAX && gk >= 1 }; }
  function cvHtml() {
    var sq = G.squad(myClub().id).slice().sort(function (a, b) { var d = CV_ORD.indexOf(a.pos) - CV_ORD.indexOf(b.pos); return d || b.ca - a.ca; }), v = cvOk(), cv = ONL.cv;
    return '<div class="ov"><div class="modal" style="width:min(560px,96vw);max-height:92vh;display:flex;flex-direction:column"><h3 style="margin:0 0 4px">📋 Convocatória do torneio</h3>' +
      '<p class="onl-t" style="margin:0 0 6px">Escolhe de <b>' + CV_MIN + '</b> a <b>' + CV_MAX + '</b> jogadores do teu plantel. Esta é a equipa do torneio e <b>fica fixa</b> até ao fim: só podes mudar o onze, os suplentes e a tática entre os convocados. O solo não muda.</p>' +
      '<p class="onl-t" id="cvcnt" style="margin:0 0 6px"></p><div style="overflow:auto;flex:1;min-height:80px">' +
      sq.map(function (p) { return '<div class="ln cvr" data-act="convtog" data-id="' + p.id + '" style="cursor:pointer"><span class="cvk">' + (cv.sel[p.id] ? '✅' : '⬜') + '</span><span class="grow"><b>' + esc(p.fn + ' ' + p.ln) + '</b></span><span class="chip">' + p.pos + '</span><span class="chip" title="Qualidade">Qualidade <b>' + q(p) + '</b></span><span class="chip" title="Idade">' + p.age + ' anos</span></div>'; }).join('') +
      '</div><div class="row" style="margin-top:8px"><span class="grow"></span><button data-act="closeov">Cancelar</button><button class="pri" id="cvok" data-act="convok">' + (cv.modo === 'team' ? 'Guardar convocatória' : 'Inscrever') + '</button></div></div></div>';
  }
  function cvRefresh() { var cv0 = G.squad(myClub().id).length, v = cvOk(), c = document.getElementById('cvcnt'), b = document.getElementById('cvok'); if (c) c.innerHTML = 'Convocados: <b>' + v.n + '</b> de ' + CV_MAX + (v.gk < 1 ? ' · <b>falta um guarda-redes</b>' : v.gk < 2 ? ' · só 1 guarda-redes' : '') + (v.n < CV_MIN ? ' · mínimo ' + CV_MIN : '') + (cv0 < CV_MIN ? '<br><b>O teu plantel tem só ' + cv0 + ' jogadores e a convocatória precisa de pelo menos ' + CV_MIN + '. Contrata mais jogadores para te inscreveres.</b>' : ''); if (b) b.disabled = !v.ok; }
  function onlConv(tipo, modo) {
    var R0 = onlRetrato().retrato, def = R0.xi.concat(R0.subs).filter(function (i) { return i >= 0; }), sel = {}, st = ONL.st && ONL.st.tipos && ONL.st.tipos[tipo], by = {};
    var rest = G.squad(myClub().id).slice().sort(function (a, b) { return b.ca - a.ca; });
    rest.forEach(function (p) { by[p.id] = 1; if (def.length < CV_MAX && def.indexOf(p.id) < 0) def.push(p.id); }); def = def.slice(0, CV_MAX); // onze + suplentes primeiro, depois os melhores até CV_MAX
    if (modo === 'team' && st && st.convoc) st.convoc.forEach(function (i) { if (by[i]) sel[i] = 1; }); else def.forEach(function (i) { sel[i] = 1; });
    ONL.cv = { tipo: tipo, modo: modo, sel: sel }; closeOv(); document.body.insertAdjacentHTML('beforeend', cvHtml()); cvRefresh();
  }
  function onlApi() { return MD.api && MD.api(); }
  // v321: cofres de evento ganhos nos torneios online (hat-trick, 3 assistências ou vitória com 6+ golos de diferença). O servidor guarda-os; aqui entram no solo (G.evOnline) e só depois se pede ao servidor para os apagar (se falhar, repete sem duplicar: o id fica no save).
  function onlCofres(r) {
    try { var h = H(), api = onlApi(); if (!r || !h || !api || !api.tojCofresOk || U.mundo || S().mundo) return; // no Mundo Livre o cofre entraria só no aparelho: fica no servidor até jogares a solo
      var perd = r.perd | 0; if (!(r.cofres && r.cofres.length) && !perd) return;
      var R = r.cofres && r.cofres.length ? G.evOnline(S().humans.indexOf(h), r.cofres) : { nv: 0, ack: [] };
      if (perd) toast('🗄 ' + perd + (perd > 1 ? ' cofres dos torneios online perderam-se' : ' cofre dos torneios online perdeu-se') + ': máximo de 2 por dia.', true);
      if (R.nv || R.ack.length) rwSave(); // só avisa pelos cofres realmente novos (se a confirmação falhar, repete sem avisar outra vez)
      if (R.ack.length || perd) api.tojCofresOk(R.ack, perd).then(function () { }, function () { });
      if (R.nv) toast('🗄 ' + (R.nv > 1 ? R.nv + ' cofres do evento ganhos' : 'Cofre do evento ganho') + ' nos torneios online. Abre-' + (R.nv > 1 ? 'os' : 'o') + ' no Painel.');
    } catch (e) { }
  }
  function onlLoad(force) {
    var api = onlApi(); if (!api || !api.tojEstado || ONL.busy) return;
    if (!force && ONL.st && Date.now() - ONL.t < 20000) return;
    if (!force && ONL.errT && Date.now() - ONL.errT < 20000) return; // v280: depois de uma falha espera 20 s (antes cada falha desenhava o ecrã e pedia de novo, em ciclo)
    ONL.t = Date.now(); api.tojEstado(onlRetrato().esc[0]).then(function (r) { ONL.st = r; ONL.err = ''; onlCofres(r); ONL.errT = 0; if (U.tab === 'online') render(); else onlBg(); }, function (e) { ONL.err = (e && e.message) || 'Não deu para ligar ao servidor.'; ONL.errT = Date.now(); if (U.tab === 'online') render(); });
  }
  // v276: aviso nos Torneios online. Guarda-se (neste aparelho) o que já foste ver de cada torneio; se o servidor tiver mais (sorteio feito, jogo novo, eliminado,
  // fim), o ícone ganha um número vermelho e, uma vez, aparece um aviso. O número desaparece ao abrires o separador. O servidor é só lido (tojEstado), de 5 em 5 minutos.
  var ONL_MOT = { sor: ['🎲', 'Sorteio feito'], res: ['⚽', 'Resultado novo'], fim: ['🏁', 'Terminou'], elim: ['❌', 'Foste eliminado'] };
  function onlVisKey() { return 'mister.onl.vis.' + (CLD.uid || 'x'); }
  function onlVisLer() { try { return JSON.parse(localStorage.getItem(onlVisKey()) || 'null') || {}; } catch (e) { return {}; } }
  function onlVisGuardar(v) { try { localStorage.setItem(onlVisKey(), JSON.stringify(v)); } catch (e) { } }
  function onlSig(r) { return r.estado === 'a-decorrer' ? 'd|' + (r.jogadas || []).length + '|' + (r.eliminado ? 1 : 0) + '|' + (r.fim ? 1 : 0) : r.estado === 'espera' ? 'e' : 'l'; }
  function onlNovos() { // { taca: 'sor'|'res'|'fim'|'elim', camp: ... } só dos torneios com novidade por ver
    var out = {}, T = ONL.st && ONL.st.tipos, vis = onlVisLer(); if (!T) return out;
    Object.keys(T).forEach(function (k) {
      var r = T[k], v = vis[k], n = (r.jogadas || []).length; if (r.estado !== 'a-decorrer' || onlSig(r) === v) return;
      var p = typeof v === 'string' && v.charAt(0) === 'd' ? v.split('|') : null;
      if (!p) { if (v == null && n) return; out[k] = n ? 'res' : 'sor'; return; } // v == null com jogos: primeira vez neste aparelho, só se guarda a base
      if (n < +p[1]) out[k] = 'sor'; else if (r.fim && p[3] !== '1') out[k] = 'fim'; else if (r.eliminado && p[2] !== '1') out[k] = 'elim'; else out[k] = 'res';
    });
    return out;
  }
  function onlSync(marcar) { // guarda como visto: sempre o que não dá aviso (à espera, livre, base inicial); com marcar (separador aberto) também o resto
    var T = ONL.st && ONL.st.tipos, vis = onlVisLer(), nv = onlNovos(), ch = false; if (!T) return nv;
    Object.keys(T).forEach(function (k) { var s0 = onlSig(T[k]); if (vis[k] !== s0 && (marcar || !nv[k])) { vis[k] = s0; ch = true; } });
    if (ch) onlVisGuardar(vis); return nv;
  }
  function onlBadgeDom() {
    var nv = U.tab === 'online' ? {} : onlNovos(), n = Object.keys(nv).length, lf = lockedFeat('online');
    document.querySelectorAll('[data-act="tab"][data-t="online"], .bb[data-act="more"]').forEach(function (b) {
      var e = b.querySelector('.badge'), x = b.dataset.act === 'more' ? (n && !(U.tab === 'online') ? n : 0) : n; if (lf) x = 0;
      if (!x) { if (e) e.remove(); } else { if (!e) { e = document.createElement('span'); e.className = 'badge'; b.appendChild(e); } e.textContent = x; }
    });
  }
  function onlHomeCard(d) {
    var nv = onlNovos(), ks = Object.keys(nv); if (!ks.length || U.tab === 'online') return '';
    return nxCard('<div class="nx-lis">' + ks.map(function (k) { var m = ONL_MOT[nv[k]]; return nxLi(m[0], '<b>' + (k === 'taca' ? 'Taça diária' : 'Campeonato paralelo') + '</b><small>' + m[1] + '</small>', { act: ' data-act="tab" data-t="online"', r: 'Ver' }); }).join('') + '</div>', { t: 'Torneios online', ic: '📡', n: ks.length, d: d, cls: 'h-onl' });
  }
  function onlBg() { // chega estado novo e o separador está fechado
    var antes = Object.keys(ONL.nv || {}).length; ONL.fresh = {}; ONL.nv = onlSync(false); onlBadgeDom(); if (U.tab === 'home' && !U.live && !document.querySelector('.ov')) render();
    var ks = Object.keys(ONL.nv); if (ks.length > antes) { var m = ONL_MOT[ONL.nv[ks[ks.length - 1]]]; toast(m[0] + ' Torneios online: ' + m[1].toLowerCase() + '. Toca em «Torneios online».'); }
  }
  function onlWatch() { // arranca uma vez, quando o torneio online está aberto para este treinador
    if (ONL.bg || !FEATURES.torneios) return; var api = onlApi(); if (!api || !api.tojEstado) return;
    ONL.bg = setInterval(function () { try { var h = H(); if (document.hidden || !h || U.tab === 'online' || !G.featOpen(h, 'online')) return; onlLoad(true); } catch (e) { } }, 300000);
    onlLoad();
  }
  function onlHora(ms) { var d = new Date(ms), p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getHours()) + ':' + p(d.getMinutes()); }
  function onlDia(ms) { var d = new Date(ms), p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getDate()) + '/' + p(d.getMonth() + 1) + ' ' + onlHora(ms); }
  function onlRest(ms) { var s = Math.max(0, Math.round((ms - Date.now()) / 60000)), d = Math.floor(s / 1440), h = Math.floor((s % 1440) / 60); return d ? d + ' d ' + h + ' h' : h ? h + ' h ' + (s % 60) + ' min' : s + ' min'; }
  // modo: 'enter' (inscrever), 'leave' (sair antes de arrancar) ou 'team' (atualizar o retrato; depois de arrancar só até 30 min antes do jogo)
  // v282: convocados que já não estão no plantel do solo (vendidos, reformados, jogo novo) voltam da cópia guardada no servidor, para a equipa do torneio não ficar abaixo de 18
  function onlFaltam(st) {
    var live = {}; G.squad(myClub().id).forEach(function (p) { live[p.id] = 1; });
    return ((st && st.convocJog) || []).filter(function (j) { return !live[j.id]; }).map(function (j) { var q = { id: j.id, fn: j.fn, ln: j.ln, nat: j.nat, pos: j.pos, ca: j.ca, pa: j.pa || j.ca, age: j.age, fit: 100, mor: 70, inj: 0, sus: 0, call: -1 }; if (j.tal) q.tal = j.tal; return q; });
  }
  function onlConvAviso(st) { // devolve texto se a convocatória não dá para usar (servidor antigo ou convocados em falta sem cópia)
    if (!st || !st.convoc) return '';
    var n = G.squad(myClub().id).filter(function (p) { return st.convoc.indexOf(p.id) >= 0; }).length + onlFaltam(st).filter(function (p) { return st.convoc.indexOf(p.id) >= 0; }).length;
    return n < CV_MIN ? 'A convocatória do torneio tem ' + st.convoc.length + ' jogadores, mas só ' + n + ' estão no teu plantel (saíram do clube ou o jogo foi reiniciado). Sai do torneio e inscreve-te de novo, se ainda for possível, ou fala com o apoio.' : '';
  }
  function onlAct(tipo, modo, ids, ret) {
    var api = onlApi(); if (!api || ONL.busy) return; var st = ONL.st && ONL.st.tipos && ONL.st.tipos[tipo];
    if (modo === 'team' && !ids && st && st.convoc) ids = st.convoc; // depois de arrancar a convocatória é fixa: só os convocados
    ONL.busy = tipo; ONL.err = ''; render();
    var p = modo === 'leave' ? api.tojSair(tipo) : modo === 'team' ? api.tojEquipa(tipo, ret || onlRetrato(ids, onlFaltam(st)).retrato) : api.tojInscrever(tipo, onlRetrato(ids).retrato);
    p.then(function () { ONL.busy = ''; toast(modo === 'leave' ? 'Saíste do torneio.' : modo === 'team' ? '✅ Tática do torneio guardada.' : '🏆 Inscrição feita!'); onlLoad(true); }, function (e) { ONL.busy = ''; ONL.err = (e && e.message) || 'Não deu para concluir.'; toast(ONL.err, true); render(); });
  }
  // v260: depois da inscrição a convocatória é fixa. O botão «Tática» abre o MESMO ecrã de Tática do solo (tabTactics), mas sobre uma cópia da tática
  // (clube-sombra «tor») e só com os convocados. O solo não é tocado: guarda-se à parte (localStorage) e envia-se ao servidor com tojEquipa.
  function ontKey(tipo) { return 'mister.onl.tat.' + tipo; }
  function tacClub() { return U.tor ? U.tor.c : myClub(); }
  function torEnd() { if (!U.tor) return; U.tor = null; U.tsel = null; try { delete S()._sq.tor; } catch (e) { } }
  function onlTat(tipo) {
    var st = ONL.st && ONL.st.tipos && ONL.st.tipos[tipo]; if (!st || !st.convoc) { toast('Não consegui abrir a tática do torneio. Toca em «Tentar de novo» ou volta daqui a pouco.', true); onlLoad(true); return; } // v281: antes não fazia nada
    var real = myClub(), ok = {}, sv = null; st.convoc.forEach(function (i) { ok[i] = 1; });
    var falt = onlFaltam(st).filter(function (p) { return ok[p.id]; }), av = onlConvAviso(st); if (av) { toast(av, true); return; }
    var sq = G.squad(real.id).filter(function (p) { return ok[p.id]; }).map(function (p) { var q = Object.create(p); q.inj = 0; q.sus = 0; q.call = -1; return q; }).concat(falt); // no torneio não há lesões nem castigos
    S()._sq.tor = sq;
    var base = onlRetrato(st.convoc, falt).retrato;
    try { sv = JSON.parse(localStorage.getItem(ontKey(tipo)) || 'null'); } catch (e) { sv = null; }
    var from = sv && G.FORMATIONS[sv.form] && Array.isArray(sv.xi) ? sv : base;
    var tac = { form: from.form, ment: ['def', 'bal', 'att'].indexOf(from.ment) >= 0 ? from.ment : 'bal', ins: Object.assign({}, G.INS_DEF, from.ins || base.ins || {}), xi: (from.xi || []).slice(), subs: (from.subs || []).slice(), auto: false, sp: { pen: -1, fk: -1, cor: -1 } };
    var c = { id: 'tor', name: real.name, tac: tac }; G.validateLineup(c);
    U.tor = { tipo: tipo, c: c, n: sq.length }; U.tsel = null; closeOv(); gotoTab('tactics');
  }
  function torSave() {
    var T = U.tor; if (!T) return; var c = T.c, n = G.FORMATIONS[c.tac.form].length, u = {}, full = c.tac.xi.length === n && c.tac.xi.every(function (i) { if (i < 0 || u[i]) return false; u[i] = 1; return true; });
    if (!full || T.n < n) { toast(T.n < n ? 'Faltam jogadores convocados no teu plantel para esta formação.' : 'O onze tem de ter 11 jogadores diferentes.', true); return; }
    var st = ONL.st.tipos[T.tipo], r = onlRetrato(st.convoc, onlFaltam(st)).retrato; r.form = c.tac.form; r.ment = c.tac.ment; r.ins = Object.assign({}, c.tac.ins); r.xi = c.tac.xi.slice(); r.subs = c.tac.subs.filter(function (i) { return i >= 0; }).slice(0, 9);
    try { localStorage.setItem(ontKey(T.tipo), JSON.stringify({ form: c.tac.form, ment: c.tac.ment, ins: c.tac.ins, xi: c.tac.xi, subs: c.tac.subs })); } catch (e) { }
    var tipo = T.tipo; torEnd(); U.tab = 'online'; onlAct(tipo, 'team', null, r);
  }
  function onlJogos(r) {
    var rows = [];
    (r.jogadas || []).forEach(function (R, i) { R.jogos.forEach(function (j) { if (j.meu) rows.push('<div class="ln"><span class="chip">R' + (i + 1) + '</span><span class="grow">' + esc(j.c) + ' <b>' + j.g[0] + '–' + j.g[1] + '</b> ' + esc(j.f) + (j.pen ? ' <small class="dim">(pen.)</small>' : '') + '</span></div>'); }); });
    return rows.length ? '<div class="onl-res">' + rows.slice(-6).join('') + '</div>' : '';
  }
  function onlTabela(r) {
    if (!r.tabela) return '';
    return '<div class="tbl-wrap"><table><tr><th>#</th><th>Equipa</th><th class="n">J</th><th class="n">V</th><th class="n">E</th><th class="n">D</th><th class="n">GM-GS</th><th class="n">Pts</th></tr>' + r.tabela.map(function (x, i) { return '<tr class="' + (x.eu ? 'me' : '') + '"><td>' + (i + 1) + '</td><td>' + esc(x.nome) + '</td><td class="n">' + x.j + '</td><td class="n">' + x.v + '</td><td class="n">' + x.em + '</td><td class="n">' + x.d + '</td><td class="n">' + x.gm + '-' + x.gs + '</td><td class="n"><b>' + x.pts + '</b></td></tr>'; }).join('') + '</table></div>';
  }
  // v275: ver o torneio por dentro: resultados de todos os jogos (com «Lances»), classificação ou quadro, e marcadores
  var ONL_RD = { taca: ['16 avos de final', 'Oitavos de final', 'Quartos de final', 'Meias-finais', 'Final'] };
  function onlRdNome(tipo, i, r) { return tipo === 'taca' ? (ONL_RD.taca[i] || 'Ronda ' + (i + 1)) : 'Jornada ' + (i + 1) + ' de ' + (r.rondas || 14); }
  function onlVer(tipo) { return (ONL.ver = ONL.ver || {})[tipo] || (ONL.ver[tipo] = { sec: 'res', rd: -1, jg: -1 }); }
  function onlRelato(j) {
    var h = '<div class="onl-relato"><div class="onl-rh"><b>' + esc(j.c) + ' ' + j.g[0] + '–' + j.g[1] + ' ' + esc(j.f) + '</b>' + (j.pen ? ' <small class="dim">(' + esc(j.pen === 'c' ? j.c : j.f) + ' ganha nos penáltis)</small>' : '') + '</div>';
    if (!j.ev || !j.ev.length) return h + '<p class="onl-t">' + (j.g[0] + j.g[1] ? 'Sem resumo deste jogo.' : 'Jogo sem golos.') + '</p></div>';
    h += '<div class="onl-ev onl-eq"><span class="grow">' + esc(j.c) + '</span><span class="grow" style="text-align:right">' + esc(j.f) + '</span></div>'; // v280: cabeçalho com a equipa de cada lado
    return h + j.ev.map(function (e) {
      var ic = e.t === 'g' ? '⚽' : e.t === 'y' ? '🟨' : '🟥', tx = esc(e.n || '?') + (e.a ? ' <small class="dim">(ass. ' + esc(e.a) + ')</small>' : '');
      return '<div class="onl-ev ' + (e.s ? 'f' : 'c') + '"><span class="dim">' + e.m + '\'</span> ' + ic + ' ' + (e.t === 'g' ? '<b>' + tx + '</b>' : tx) + '</div>';
    }).join('') + '</div>';
  }
  // v276: sorteio. Taça: os jogos da 1.ª ronda. Campeonato: as equipas e o calendário dos teus 14 jogos. Vem do servidor (r.sorteio); se o servidor ainda não o
  // enviar, usa-se o que já foi jogado (a 1.ª ronda ou as jornadas já feitas).
  function onlSorteio(tipo, r) {
    var J = r.jogadas || [], R = r.sorteio && r.sorteio.length ? r.sorteio : (tipo === 'taca' ? J.slice(0, 1).map(function (x) { return x.jogos; }) : J.map(function (x) { return x.jogos; })), h = '';
    function dia(i) { return onlDia(r.primeiraEm + i * 86400000).slice(0, 5); }
    if (!R.length) return '<p class="onl-t">O sorteio completo ainda não está disponível. O teu próximo adversário aparece no cartão em cima' + (r.proxima && r.proxima.adversario ? ': <b>' + esc(r.proxima.adversario) + '</b>' : '') + '.</p>';
    if (tipo === 'taca') {
      h += '<p class="onl-t">🎲 <b>Sorteio da 1.ª ronda</b> (' + ONL_RD.taca[0] + '), feito pelo servidor quando o torneio arrancou. Jogo único, 1 ronda por dia às 21:00, a 1.ª em <b>' + dia(0) + '</b>. As rondas seguintes ficam decididas pelos vencedores.</p>';
      h += R[0].map(function (j, i) { var g = J[0] && J[0].jogos[i]; return '<div class="ln onl-j' + (j.meu ? ' me' : '') + '"><span class="chip">' + (i + 1) + '</span><span class="grow">' + esc(j.c) + '</span>' + (g ? '<b>' + g.g[0] + '–' + g.g[1] + '</b>' : '<span class="dim">vs</span>') + '<span class="grow" style="text-align:right">' + esc(j.f) + '</span></div>'; }).join('');
      return h;
    }
    var eq = {}; R.forEach(function (Rd) { Rd.forEach(function (j) { eq[j.c] = 1; eq[j.f] = 1; }); });
    h += '<p class="onl-t">🎲 <b>Sorteio do campeonato</b>: ' + Object.keys(eq).length + ' equipas, ida e volta, 1 jogo por dia às 21:00 (a 1.ª jornada em <b>' + dia(0) + '</b>). O teu calendário:</p>';
    h += R.map(function (Rd, i) {
      var j = null, ji = -1; Rd.forEach(function (x, n) { if (x.meu) { j = x; ji = n; } }); if (!j) return '';
      var g = J[i] && J[i].jogos[ji];
      return '<div class="ln onl-j me"><span class="chip">J' + (i + 1) + '</span><span class="dim">' + dia(i) + '</span><span class="grow">' + esc(j.c) + '</span>' + (g ? '<b>' + g.g[0] + '–' + g.g[1] + '</b>' : '<span class="dim">vs</span>') + '<span class="grow" style="text-align:right">' + esc(j.f) + '</span></div>';
    }).join('');
    h += '<p class="onl-t" style="margin-top:8px">Equipas: ' + Object.keys(eq).sort().map(esc).join(', ') + '.</p>';
    return h;
  }
  function onlDetalhe(tipo, r) {
    var V = onlVer(tipo), J = r.jogadas || [], k = tipo, h = '';
    if (!J.length) V.sec = 'sor'; else if (V.rd < 0 || V.rd >= J.length) V.rd = J.length - 1;
    var secs = [['sor', '🎲 Sorteio'], ['res', '📅 Resultados'], [tipo === 'camp' ? 'cls' : 'qua', tipo === 'camp' ? '📊 Classificação' : '🗂️ Quadro'], ['mar', '⚽ Marcadores']];
    h += '<div class="onl-sec">' + secs.map(function (x) { return '<button class="sm' + (V.sec === x[0] ? ' pri' : '') + '" data-act="onlsec" data-k="' + k + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    function jogo(j, ri, ji, click) {
      if (click && !(j.ev && j.ev.length)) click = false; // v280: sem lances guardados não há botão
      var on = V.sec === 'res' && V.rd === ri && V.jg === ji;
      return '<div class="ln onl-j' + (j.meu ? ' me' : '') + '"' + (click ? ' data-act="onljogo" data-k="' + k + '" data-r="' + ri + '" data-j="' + ji + '" style="cursor:pointer"' : '') + '><span class="grow">' + esc(j.c) + '</span><b>' + j.g[0] + '–' + j.g[1] + '</b><span class="grow" style="text-align:right">' + esc(j.f) + (j.pen ? ' <small class="dim">(pen.)</small>' : '') + '</span>' + (click ? '<span class="chip">' + (on ? 'Fechar' : '▶ Lances') + '</span>' : '') + '</div>' + (on ? onlRelato(j) : '');
    }
    if (V.sec === 'sor') {
      h += onlSorteio(tipo, r) + (J.length ? '' : '<p class="onl-t">Ainda não houve jogos. Os resultados de todos os jogos aparecem aqui depois das 21:00.</p>');
    } else if (!J.length) {
      h += '<p class="onl-t">Ainda não houve jogos.</p>';
    } else if (V.sec === 'res') {
      h += '<div class="onl-sec">' + J.map(function (R, i) { return '<button class="sm' + (V.rd === i ? ' pri' : '') + '" data-act="onlrd" data-k="' + k + '" data-v="' + i + '">' + (tipo === 'taca' ? ONL_RD.taca[i] || 'R' + (i + 1) : 'J' + (i + 1)) + '</button>'; }).join('') + '</div>';
      h += '<h4 style="margin:8px 0 4px">' + onlRdNome(tipo, V.rd, r) + '</h4>' + J[V.rd].jogos.map(function (j, ji) { return jogo(j, V.rd, ji, true); }).join('');
    } else if (V.sec === 'cls') {
      h += onlTabela(r);
    } else if (V.sec === 'qua') {
      h += J.map(function (R, i) { return '<h4 style="margin:8px 0 4px">' + onlRdNome(tipo, i, r) + '</h4>' + R.jogos.map(function (j) { return jogo(j, i, -1, false); }).join(''); }).join('');
    } else {
      var M = r.marcadores || [];
      h += M.length ? '<div class="tbl-wrap"><table><tr><th>#</th><th>Jogador</th><th>Equipa</th><th class="n">Golos</th><th class="n">Ass.</th></tr>' + M.map(function (x, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(x.n) + '</td><td>' + esc(x.c) + '</td><td class="n"><b>' + x.g + '</b></td><td class="n">' + x.a + '</td></tr>'; }).join('') + '</table></div><p class="onl-t">Só contam os jogos com golos guardados.</p>' : '<p class="onl-t">Ainda não há golos guardados. Aparecem depois do próximo jogo (21:00).</p>';
    }
    return '<div class="onl-det">' + h + '</div>';
  }
  function tabOnline(m) {
    var h = H(), lv = G.coachLv(h), open = G.featOpen(h, 'online'), on = FEATURES.torneios, api = onlApi();
    if (open && ONL.st) { var nv0 = onlSync(true); ONL.fresh = ONL.fresh || {}; Object.keys(nv0).forEach(function (k) { ONL.fresh[k] = nv0[k]; }); ONL.nv = {}; setTimeout(onlBadgeDom, 0); } // v276: abrir o separador conta como ver; fica a marca 🆕 nos cartões
    if (open && api) { onlLoad(); if (!ONL.tm) ONL.tm = setInterval(function () { if (U.tab === 'online') onlLoad(true); else { clearInterval(ONL.tm); ONL.tm = null; } }, 30000); }
    var eq = onlRetrato();
    function btn(lbl, tipo) { // v280: devolve [informação, botões]; os botões ficam sempre no fundo do cartão
      if (!open) return ['', '<button disabled>Nível ' + ONL_LV + '</button>'];
      var r = ONL.st && ONL.st.tipos && ONL.st.tipos[tipo];
      if (ONL.busy === tipo) return ['', '<button disabled>A enviar…</button>'];
      if (!r) return ONL.err ? ['<span class="onl-t">📡 Sem ligação ao servidor. Volto a tentar daqui a pouco.</span>', '<button class="pri" data-act="onlretry">🔄 Tentar de novo</button>'] : ['', '<button disabled>A carregar…</button>'];
      if (r.estado === 'espera') return ['<span class="onl-t">✅ Inscrito · escalão <b>' + esc(r.esc) + '</b> · ' + r.reais + ' de ' + r.n + ' reais<br>Arranca às <b>' + onlHora(r.arrancaEm) + '</b> (daqui a ' + onlRest(r.arrancaEm) + ')</span>', '<button data-act="onltat" data-k="' + tipo + '">🎯 Tática</button> <button data-act="onlleave" data-k="' + tipo + '">Sair</button>'];
      if (r.estado === 'a-decorrer') {
        var px = r.proxima, t = '', bt = '';
        if (r.fim) t = '<span class="onl-t">🏁 <b>Terminou.</b> Os resultados ficam abaixo até te inscreveres de novo.</span>';
        else if (r.eliminado) t = '<span class="onl-t">❌ <b>Foste eliminado.</b> Vê o resto da taça abaixo.</span>';
        else {
          t = '<span class="onl-t">▶️ A decorrer · ronda <b>' + Math.min(r.ronda + 1, r.rondas) + '</b> de ' + r.rondas + ' · escalão <b>' + esc(r.esc) + '</b></span>';
          if (px) {
            var ab = Date.now() < px.fechaEm;
            t += '<span class="onl-t">⚽ Próximo jogo: <b>' + onlDia(px.em) + '</b>' + (px.adversario ? ' contra <b>' + esc(px.adversario) + '</b>' : ' · descansas esta ronda') + '</span>' +
              '<span class="onl-t" title="Se não abrires a app, joga com a equipa atual.">' + (ab ? '🎯 Tática até <b>' + onlHora(px.fechaEm) + '</b>' : '🔒 Equipa fechada até ao jogo') + '</span>';
            if (ab) bt += '<button data-act="onltat" data-k="' + tipo + '">🎯 Tática</button> ';
          }
        }
        bt += '<button class="sm" data-act="onlver" data-k="' + tipo + '">📋 Sorteio, jogos e classificação</button> '; // v282: atalho para o painel que fica por baixo dos cartões
        var mj = null; (r.jogadas || []).forEach(function (R, i) { R.jogos.forEach(function (j, ji) { if (j.meu) mj = { r: i, j: ji, ev: j.ev && j.ev.length }; }); });
        if (mj && mj.ev) bt += '<button class="sm" data-act="onljogo" data-k="' + tipo + '" data-r="' + mj.r + '" data-j="' + mj.j + '" data-open="1">▶ Lances do meu último jogo</button>';
        return [t, bt];
      }
      return [(r.reais ? '<span class="onl-t">' + r.reais + ' já inscritos no escalão ' + eq.esc[0] + ' · arranca às ' + onlHora(r.arrancaEm) + '</span>' : '<span class="onl-t">Um jogo por dia às 21:00. Quem ganha passa à ronda seguinte.</span>'), '<button class="pri" data-act="onlenter" data-k="' + tipo + '">' + lbl + '</button>'];
    }
    var cards = [['🏆', 'Taça diária', '<span class="chip">32 equipas</span> <span class="chip">5 dias</span> <span class="chip">21:00</span> <span class="chip">Grátis</span>', 'Inscrever na taça', 'taca'], ['🥇', 'Campeonato paralelo', '<span class="chip">8 equipas</span> <span class="chip">14 jogos</span> <span class="chip">21:00</span> <span class="chip">Grátis</span>', 'Inscrever no campeonato', 'camp']];
    var bb, prem = ONL.st && ONL.st.premios && ONL.st.premios.length ? '<div class="panel"><h3>📡 Os teus resultados online</h3>' + ONL.st.premios.map(function (x) { return '<div class="ln"><span>' + (x.titulo ? '🏆' : '🎖️') + '</span><span class="grow"><b>' + (x.tipo === 'taca' ? 'Taça diária' : 'Campeonato paralelo') + '</b> · ' + esc(x.clube || '') + '<br><small class="dim">' + (x.titulo ? 'Campeão' : x.lugar ? x.lugar + 'º lugar' : x.eliminadoNa ? 'Eliminado na ronda ' + x.eliminadoNa : 'Concluído') + ' · escalão ' + esc(x.esc) + '</small></span></div>'; }).join('') + '</div>' : '';
    m.innerHTML = (open ? '' : '<div class="panel"><p>🔒 Os torneios online abrem no <b>nível ' + ONL_LV + '</b> de treinador. Estás no nível <b>' + lv + '</b>.</p></div>') +
      '<div class="panel"><p class="onl-t">A tua equipa: <b>' + esc(myClub().name) + '</b> · força <b>' + Math.round(eq.media) + '</b> · escalão <b>' + eq.esc[0] + '</b> (' + eq.esc[2] + ')' + (ONL.err && open ? '<br><b>' + esc(ONL.err) + '</b>' : '') + '</p></div>' +
      (function () { // v324: uma aba por torneio (Taça diária | Campeonato paralelo | Resultados) em vez de tudo empilhado
        var tb = cards.map(function (c) { return [c[4], c[1], c[0], 0]; }); if (prem) tb.push(['res', 'Resultados', '🎖️', 0]);
        var cur = subTab('onlSub', 'taca', tb);
        var body = cur === 'res' ? prem : cards.filter(function (c) { return c[4] === cur; }).map(function (c) {
          var r = ONL.st && ONL.st.tipos && ONL.st.tipos[c[4]];
          return '<div class="panel onl-card"><h3>' + c[0] + ' ' + c[1] + '</h3><p class="onl-t">' + c[2] + '</p>' + (bb = btn(c[3], c[4]))[0] + '<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">' + bb[1] + '</div></div>' +
            (open && r && r.estado === 'a-decorrer' ? '<div class="panel" id="onl-det-' + c[4] + '"><h3>' + c[0] + ' ' + c[1] + (ONL.fresh && ONL.fresh[c[4]] ? ' <span class="chip win">🆕 ' + ONL_MOT[ONL.fresh[c[4]]][1] + '</span>' : '') + '</h3>' + onlDetalhe(c[4], r) + '</div>' : '');
        }).join('');
        U.lateBar = subBar('onlsub', cur, tb); return body;
      })();
  }
  function trophiesHTML() { // v330: conteúdo da aba «Troféus» do Clube (antiga Sala de troféus)
    var h = H(), c = myClub(), tr = (h.trophies || []).slice().reverse(), onl = tr.filter(isTM).map(function (t) { return { t: t.t, c: t.club, s: t.s }; }).concat((h.otr || []).slice().reverse());
    var solo = tr.filter(function (t) { return !isTM(t); });
    function row(x) { return '<div class="ln"><span>🏆</span><span class="grow"><b>' + esc(x.t) + '</b><br><small class="dim">' + esc(x.c || x.club || '') + (x.s != null ? ', ' + x.s + '/' + String(x.s + 1).slice(2) : '') + (x.ed ? ' · ' + esc(x.ed) : '') + '</small></span></div>'; }
    var club = (c.hist || []).slice().reverse().filter(function (x) { return x.t !== 'Taça do Mundo'; });
    return '<div class="trs"><div class="panel"><h3>📡 Torneios online</h3>' + (onl.length ? onl.map(row).join('') : '<p class="onl-t">Ainda sem troféus online. ' + (G.featOpen(h, 'online') ? 'Inscreve-te na aba <a data-act="tab" data-t="online">Torneios online</a>.' : 'Abrem no nível ' + ONL_LV + '.') + '</p>') + '</div>' +
      '<div class="panel"><h3>🏟️ Época individual</h3>' + (solo.length ? solo.map(row).join('') : '<p class="onl-t">Ainda sem troféus. Ganha uma liga ou uma taça.</p>') + '</div>' +
      '<div class="panel"><h3>🏛️ Palmarés do clube</h3>' + (club.length ? club.map(function (x) { return row({ t: x.t, c: c.name, s: x.s }); }).join('') : '<p class="onl-t">O clube ainda não tem títulos.</p>') + '</div>' +
      '<div class="panel"><h3>💎 Raros</h3>' + ONL_RARE.map(function (r) { return '<div class="ln trs-lk"><span>🔒</span><span class="grow"><b>' + r[0] + '</b><br><small class="dim">' + r[1] + '</small></span></div>'; }).join('') + '</div></div>' + awGalasHTML() + histHTML();
  }

  // ---------- treinadores (família) ----------
  // ---------- menu ----------
  function somPanel() { var on = window.MisterSom && MisterSom.on(), v = window.MisterSom ? MisterSom.vol() : 80; return '<div class="panel"><h3>Sons</h3><div class="row"><button data-act="som" aria-pressed="' + !!on + '">' + (on ? '🔊 Sons ligados (desligar)' : '🔇 Sons desligados (ligar)') + '</button></div><div class="row"><label for="somvol">Volume: <b id="somvolv">' + v + '%</b></label> <input id="somvol" type="range" min="0" max="100" step="5" value="' + v + '"' + (on ? '' : ' disabled') + ' aria-label="Volume dos sons"></div></div>'; }
  document.addEventListener('input', function (e) { var t = e.target; if (t && t.id === 'somvol' && window.MisterSom) { MisterSom.setVol(+t.value); var l = document.getElementById('somvolv'); if (l) l.textContent = t.value + '%'; } });
  document.addEventListener('change', function (e) { var t = e.target; if (t && t.id === 'somvol' && window.MisterSom) MisterSom.play('ok'); });
  // v309: por escalão: jogar (simular) os jogos e/ou ver ao vivo
  function escPanel() {
    var h = H(), c = club(h.club); if (!h || U.mundo || !G.featOpen(h, 'youth')) return '';
    var rows = [3, 2, 1, 0].filter(function (e) { return e === G.JUN || (c.ac || 1) >= G.ESC[e].ac; }).map(function (e) {
      var o = G.escOpt(h, e), F = G.escFmt(e);
      return '<div class="escrow"><div class="escn"><b>' + G.ESC[e].n + '</b> <span class="dim">· ' + F.t + '</span></div>' +
        '<label class="nx-sw"><input type="checkbox" data-esc="' + e + '" data-k="sim"' + (o.sim ? ' checked' : '') + '><span class="nx-tg" aria-hidden="true"></span><span>Jogar os jogos (dá pontos de evolução)</span></label>' +
        '<label class="nx-sw"><input type="checkbox" data-esc="' + e + '" data-k="live"' + (o.live ? ' checked' : '') + (o.sim ? '' : ' disabled') + '><span class="nx-tg" aria-hidden="true"></span><span>Ver ao vivo (avisa no Painel)</span></label></div>';
    }).join('');
    return '<div class="panel" id="escpanel"><h3>Escalões de formação</h3><p class="dim">Para cada escalão: se joga ou não, e se queres ver os jogos ao vivo. Desligado, o escalão não joga e não recebes mensagens nem pontos dele. Com «Ver ao vivo», se avançares sem ver o jogo, ele não se joga.</p>' + rows + '</div>';
  }
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || !t.dataset || t.dataset.esc == null || !S()) return;
    var h = H(), en = +t.dataset.esc, k = t.dataset.k; G.setEscOpt(h, en, k, t.checked);
    if (k === 'sim' && !t.checked) { var l = document.querySelector('#escpanel input[data-esc="' + en + '"][data-k="live"]'); if (l) l.disabled = true; } else if (k === 'sim') { var l2 = document.querySelector('#escpanel input[data-esc="' + en + '"][data-k="live"]'); if (l2) l2.disabled = false; }
    autosaveSoon();
  });
  // v239: nas Opções ficam só o som, apagar a equipa (começar de novo) e apagar a conta
  function tabMenu(m) {
    var del = '<div class="panel"><h3>Começar de novo</h3><p class="dim">Apaga esta equipa e o jogo gravado, e volta à escolha do clube. Não dá para desfazer.</p><div class="row"><button class="bad" data-act="delteam">Apagar equipa</button></div></div>';
    if (U.mundo) del = '<div class="panel"><h3>Clube no Modo Online</h3><p class="dim">O jogo grava sozinho, em tempo real. Se largares o clube, ele volta a ficar livre.</p><div class="row"><button data-act="totitle">Os meus jogos</button><button data-act="mdpar" title="Joga o mesmo clube a solo, avançando os dias quando quiseres">🎮 Carreira paralela</button><button class="sm bad" data-act="mdleavegame">Largar clube…</button></div></div>';
    m.innerHTML = '<div class="grid2">' + somPanel() + escPanel() + del + acctPanel() + '</div>';
  }
  function deleteTeam() {
    var id = S() && S().saveId;
    // primeiro parar tudo o que grava, senão o jogo apagado voltava a aparecer
    if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; } if (U.saveT) { clearTimeout(U.saveT); U.saveT = null; }
    if (cloudTimer) { clearTimeout(cloudTimer); cloudTimer = null; } cloudPend = null; cloudWait = []; U.cfl = null; U.live = null;
    U.screen = 'deleting'; $('#app').innerHTML = '<div class="handover"><div><div class="big">Mister</div><p class="dim">A apagar a equipa…</p></div></div>';
    (function wait() {
      if (cloudBusy) return setTimeout(wait, 500); // uma gravação na nuvem a meio tem de acabar antes
      cloudPend = null; if (cloudTimer) { clearTimeout(cloudTimer); cloudTimer = null; }
      (id ? Promise.all([DB.del(id), CLD.del(id)]) : Promise.resolve()).then(function () { if (setup) setup.n = 1; U.world = null; U.tab = 'home'; U.screen = 'setup'; render(); });
    })();
  }

  // ---------- editor ----------
  function clamp(v, a, b) { v = +v; if (isNaN(v)) v = a; return Math.max(a, Math.min(b, v)); }
  function ED() { if (!U.ed) U.ed = { sub: 'players', cid: null, q: '', pid: null, lg: null }; return U.ed; }
  function allClubOpts(sel, withFree) {
    return (withFree ? '<option value="-1"' + (sel === -1 ? ' selected' : '') + '>— Livre (sem clube) —</option>' : '') + Object.keys(DATA.countries).map(function (cn) {
      return '<optgroup label="' + DATA.countries[cn].name + '">' + S().clubs.filter(function (c) { return c.c === cn; }).sort(function (a, b) { return a.lg.localeCompare(b.lg) || a.name.localeCompare(b.name); }).map(function (c) { return '<option value="' + c.id + '"' + (c.id === sel ? ' selected' : '') + '>' + esc(c.name) + ' (' + esc(S().leagues[c.lg].name) + ')</option>'; }).join('') + '</optgroup>';
    }).join('');
  }
  function editorScreen(app) {
    var E = ED(), subs = [['players', 'Jogadores'], ['clubs', 'Clubes'], ['comps', 'Competições'], ['world', 'Mundo']];
    if (!subs.some(function (x) { return x[0] === E.sub; })) E.sub = 'players';
    var side = '<aside class="side"><div class="clock">Editor<br>do mundo<br><span class="t">antes da liga</span></div>' + subs.map(function (x) { return '<button class="sbtn ' + (E.sub === x[0] ? 'on' : '') + '" data-act="edsub" data-s="' + x[0] + '">' + x[1] + '</button>'; }).join('') +
      '<div class="sidefill"></div><button class="sbtn" data-act="edback">Voltar ao menu</button><button class="sbtn go" data-act="edstart">Começar liga</button></aside>';
    var page = '<div class="ptop"><div class="ptitle">Editor do mundo</div><div class="psub">Muda jogadores, clubes e competições. Depois começa a liga com o mundo que criaste.</div></div><div id="edbody"></div>';
    var foot = '<footer class="foot"><div class="ticker">+++ As alterações valem só para este jogo novo. Ao voltar ao menu sem começar, o mundo é descartado. +++</div><button class="pri" data-act="edstart">Começar liga</button></footer>';
    app.innerHTML = '<div class="shell">' + side + '<div class="page" id="page">' + page + '</div>' + foot + '</div>';
    var f = { players: edPlayers, clubs: edClubs, comps: edComps, world: edWorld }[E.sub];
    f($('#edbody'));
  }
  function edPlayers(m) {
    var E = ED(), c0 = S().clubs[0];
    if (E.cid == null) E.cid = c0.id;
    if (E.lg == null) E.lg = c0.lg;
    var cl = S().clubs.filter(function (c) { return c.lg === E.lg; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    var list;
    if (E.cid === -2) list = G.searchPlayers({ name: E.q, limit: 60, sort: 'ca' });
    else if (E.cid === -1) { list = []; for (var k in S().players) { var pp = S().players[k]; if (pp.club < 0 && (!E.q || G.fullName(pp).toLowerCase().indexOf(E.q.toLowerCase()) >= 0)) list.push(pp); } list.sort(function (a, b) { return b.ca - a.ca; }); list = list.slice(0, 80); }
    else list = G.squad(E.cid).slice().sort(function (a, b) { return POSORD[a.pos] - POSORD[b.pos] || b.ca - a.ca; }).filter(function (p) { return !E.q || G.fullName(p).toLowerCase().indexOf(E.q.toLowerCase()) >= 0; });
    var p = E.pid != null ? S().players[E.pid] : null;
    var html = '<div class="edgrid"><div class="panel"><h3>Escolher jogador</h3><div class="row"><select id="edlg">' + leagueOpts(E.lg) + '</select><select id="edcl"><option value="-2"' + (E.cid === -2 ? ' selected' : '') + '>Todos (pesquisar pelo nome)</option><option value="-1"' + (E.cid === -1 ? ' selected' : '') + '>Jogadores livres</option>' + cl.map(function (c) { return '<option value="' + c.id + '"' + (c.id === E.cid ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select>' +
      '<input id="edq" placeholder="Nome" value="' + esc(E.q) + '" style="width:130px">' + (E.cid >= 0 ? '<button class="pri sm" data-act="ednewp">+ Novo jogador</button>' : '') + '</div>' +
      '<div class="edlist tbl-wrap"><table><tr><th>Pos</th><th>Nome</th><th class="n">Id.</th><th class="n">Qual.</th></tr>' + list.map(function (x) { return '<tr class="click' + (x.id === E.pid ? ' me' : '') + '" data-act="edpick" data-p="' + x.id + '"><td>' + posTag(x.pos) + '</td><td>' + esc(G.fullName(x)) + '</td><td class="n">' + x.age + '</td><td class="n q">' + q(x) + '</td></tr>'; }).join('') + '</table></div></div>';
    if (!p) html += '<div class="panel"><p class="dim">Escolhe um jogador à esquerda para o editar.</p></div></div>';
    else {
      var at = G.attrs(p), labels = p.pos === 'GK' ? G.ATTR_GK : G.ATTR_OUT;
      function f(label, key, val, extra) { return '<label>' + label + '</label><input data-edp="' + key + '" value="' + esc(val) + '" ' + (extra || '') + '>'; }
      html += '<div class="panel"><h3>' + esc(G.fullName(p)) + '</h3><div class="edform">' +
        f('Nome', 'fn', p.fn) + f('Apelido', 'ln', p.ln) + f('Nacionalidade', 'nat', p.nat, 'maxlength="3" style="text-transform:uppercase"') +
        f('Idade', 'age', p.age, 'type="number" min="15" max="45"') +
        '<label>Posição</label><select data-edp="pos">' + G.POS.map(function (x) { return '<option value="' + x + '"' + (p.pos === x ? ' selected' : '') + '>' + G.POS_PT[x] + '</option>'; }).join('') + '</select>' +
        f('Qualidade (1-100)', 'q', Math.round(p.ca / 2), 'type="number" min="10" max="100"') + f('Potencial (1-100)', 'pq', Math.round(p.pa / 2), 'type="number" min="10" max="100"') +
        labels.map(function (l, i) { return '<label>' + l + '</label><input type="number" min="1" max="20" data-edp="a' + i + '" value="' + at[i] + '">'; }).join('') +
        '<label>Atributo detalhado</label><select id="edxk">' + G.detailKeys(p).map(function (d) { return '<option value="' + d[0] + '"' + (E.xk === d[0] ? ' selected' : '') + '>' + d[1] + ' (' + G.dv(p, d[0]) + ')</option>'; }).join('') + '</select>' +
        '<label>Novo valor (1-20)</label><input type="number" min="1" max="20" id="edxv" data-edp="xv" value="' + G.dv(p, E.xk || G.detailKeys(p)[0][0]) + '">' +
        '<label>Clube</label><select data-edp="club">' + allClubOpts(p.club, true) + '</select>' +
        f('Salário / semana', 'wage', p.wage, 'type="number" step="50"') + f('Valor de mercado', 'val', p.val, 'type="number" step="10000"') + f('Contrato até (ano)', 'cy', p.cy + 1, 'type="number"') +
        f('Forma física %', 'fit', Math.round(p.fit), 'type="number" min="0" max="100"') + f('Moral (0-100)', 'mor', Math.round(p.mor), 'type="number" min="0" max="100"') +
        f('Lesão (semanas)', 'inj', p.inj, 'type="number" min="0"') + f('Castigo (jogos)', 'sus', p.sus, 'type="number" min="0"') +
        '<label>Na lista de venda</label><input type="checkbox" data-edp="listed"' + (p.listed ? ' checked' : '') + ' style="width:auto">' +
        '</div><div class="row" style="margin-top:10px"><button class="bad" data-act="eddelp" data-p="' + p.id + '">Apagar jogador</button><span class="dim">As alterações aplicam-se ao sair de cada campo.</span></div></div></div>';
    }
    m.innerHTML = html;
    $('#edlg').onchange = function () { E.lg = this.value; var f0 = S().clubs.filter(function (c) { return c.lg === E.lg; }).sort(function (a, b) { return a.name.localeCompare(b.name); })[0]; E.cid = f0.id; E.pid = null; render(); };
    if ($('#edxk')) $('#edxk').onchange = function () { E.xk = this.value; rerender(); };
    $('#edcl').onchange = function () { E.cid = +this.value; E.pid = null; render(); };
    $('#edq').onchange = function () { E.q = this.value; render(); };
  }
  function edApplyP(p, k, v) {
    var S_ = S();
    if (k === 'fn' || k === 'ln') { v = String(v).trim(); if (v) p[k] = v; }
    else if (k === 'nat') { v = String(v).trim().toUpperCase().slice(0, 3); if (v) p.nat = v; }
    else if (k === 'age') { G.setAge(p, Math.round(clamp(v, 15, 45))); p.val = G.valueOf(p); }
    else if (k === 'pos') { p.pos = v; p.val = G.valueOf(p); }
    else if (k === 'q') { p.ca = Math.round(clamp(v, 10, 100) * 2); if (p.pa < p.ca) p.pa = p.ca; p.val = G.valueOf(p); }
    else if (k === 'pq') { p.pa = Math.max(p.ca, Math.round(clamp(v, 10, 100) * 2)); }
    else if (/^a\d$/.test(k)) { var i = +k[1], base = G.attrBase(p); p.pf[i] = Math.round(clamp(v, 1, 20)) - base[i]; }
    else if (k === 'xv') { var xk = ED().xk || G.detailKeys(p)[0][0]; p.x = p.x || {}; p.x[xk] = Math.round(clamp(v, 1, 20)); }
    else if (k === 'club') G.edMovePlayer(p.id, +v);
    else if (k === 'wage') p.wage = Math.max(0, Math.round(+v || 0));
    else if (k === 'val') p.val = Math.max(0, Math.round(+v || 0));
    else if (k === 'cy') p.cy = Math.round(clamp(v, S_.season, S_.season + 12)) - 1;
    else if (k === 'fit') p.fit = clamp(v, 0, 100);
    else if (k === 'mor') p.mor = clamp(v, 0, 100);
    else if (k === 'inj') p.inj = Math.round(clamp(v, 0, 99));
    else if (k === 'sus') p.sus = Math.round(clamp(v, 0, 20));
    else if (k === 'listed') p.listed = !!v;
  }
  function edClubs(m) {
    var E = ED(), c0 = S().clubs[0]; if (E.lg == null) E.lg = c0.lg; if (E.ccid == null) E.ccid = c0.id;
    var cl = S().clubs.filter(function (c) { return c.lg === E.lg; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (!club(E.ccid) || club(E.ccid).lg !== E.lg) E.ccid = cl[0].id;
    var c = club(E.ccid), cc = clubColors(c);
    function f(label, key, val, extra) { return '<label>' + label + '</label><input data-edc="' + key + '" value="' + esc(val) + '" ' + (extra || '') + '>'; }
    m.innerHTML = '<div class="panel"><div class="row"><select id="eclg">' + leagueOpts(E.lg) + '</select><select id="eccl">' + cl.map(function (x) { return '<option value="' + x.id + '"' + (x.id === E.ccid ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="panel"><h3>' + esc(c.name) + '</h3><div class="edform">' + f('Nome', 'name', c.name) + f('Reputação (1-100)', 'rep', c.rep, 'type="number" min="1" max="100"') + f('Estádio (lugares)', 'cap', c.cap, 'type="number" step="500"') +
      f('Saldo', 'bal', Math.round(c.bal), 'type="number" step="100000"') + f('Receitas TV / semana', 'tv', Math.round(c.tv), 'type="number" step="10000"') +
      '<label>Cor principal</label><input type="color" data-edc="c1" value="' + cc[0] + '"><label>Cor secundária</label><input type="color" data-edc="c2" value="' + cc[1] + '"></div>' +
      '<div class="row" style="margin-top:10px"><button data-act="edbal" data-v="10000000">+10 M de saldo</button><button data-act="edbal" data-v="-10000000">-10 M</button><button data-act="edsquad">Subir o plantel ao nível da reputação</button></div>' +
      '<p class="dim">Mudar a reputação não altera os jogadores; usa o botão acima para os reajustar à reputação.</p></div>';
    $('#eclg').onchange = function () { E.lg = this.value; E.ccid = null; render(); };
    $('#eccl').onchange = function () { E.ccid = +this.value; render(); };
  }
  function edComps(m) {
    var rows = Object.keys(S().leagues).map(function (k) { return '<label>' + esc(k) + '</label><input data-edl="L|' + k + '" value="' + esc(S().leagues[k].name) + '">'; }).join('') +
      Object.keys(S().cups).map(function (k) { return '<label>Taça ' + esc(k) + '</label><input data-edl="C|' + k + '" value="' + esc(S().cups[k].name) + '">'; }).join('');
    m.innerHTML = '<div class="panel"><h3>Nomes das competições</h3><div class="edform">' + rows + '</div></div>';
  }
  function edWorld(m) {
    m.innerHTML = '<div class="panel"><h3>Ferramentas rápidas</h3><div class="row"><button data-act="edheal">Curar todos os jogadores</button><button data-act="edrichall">+5 M a todos os clubes</button></div>' +
      '<p class="dim">Para o resto, usa os outros separadores: jogadores (todos os atributos), clubes (finanças, reputação, estádio, cores) e nomes das competições.</p></div>';
  }

  // ---------- fim de vez / jornada ----------
  function endTurn() {
    var s = S(), c = myClub();
    if (!c.tac.auto) { var fixed = G.validateLineup(c); if (fixed.length) toast('Ajustei a equipa: ' + fixed.join(', ') + ' não pode jogar.'); }
    else G.autoLineup(c);
    H().done = true;
    if (s.turn < s.humans.length - 1) { s.turn++; U.screen = 'handover'; U.tab = 'home'; U.msgSel = null; if (ON.code) ON.push(); render(); return; }
    startMatchday();
  }
  function startMatchday() {
    var s = S(); U.holder = s.turn;
    s.humans.forEach(function (h) { var c = club(h.club); if (c.tac.auto) G.autoLineup(c); else G.validateLineup(c); });
    var fx = G.humanFixtures();
    if (ON.code) {
      // online: cada treinador joga o seu jogo ao vivo no seu aparelho, um de cada vez
      var own = {};
      fx.forEach(function (f) { var o = fxOwner(f); if (o < 0 || !s.humans[o].live) G.simFixture(f); else own[o] = 1; });
      var order = s.humans.map(function (h, i) { return i; }).filter(function (i) { return own[i]; });
      if (!order.length) { U.played = fx.slice(); return finishWeek(); }
      s.mday = { w: s.week, o: order, i: 0 }; s.turn = order[0];
      if (order[0] === ON.slot) return playMine();
      U.screen = 'handover'; U.tab = 'home'; U.msgSel = null; ON.push(); render(); return;
    }
    U.queue = fx.filter(function (f) { var a = club(f.h).human, b = club(f.a).human; return (a >= 0 && s.humans[a].live) || (b >= 0 && s.humans[b].live); });
    fx.forEach(function (f) { if (U.queue.indexOf(f) < 0) G.simFixture(f); });
    U.played = fx.slice();
    nextLive();
  }
  // dono de um jogo online: o treinador da casa (se for humano), senão o visitante
  function fxOwner(f) { var a = club(f.h).human, b = club(f.a).human; return a >= 0 ? a : (b >= 0 ? b : -1); }
  function ownedFx(slot) { var s = S(); return s.fx.filter(function (f) { return f.w === s.week && !f.done && fxOwner(f) === slot; }); }
  function playMine() {
    var s = S(), c = club(s.humans[ON.slot].club);
    if (c.tac.auto) G.autoLineup(c); else G.validateLineup(c);
    U.queue = ownedFx(ON.slot);
    if (!U.queue.length) return mdayNext();
    U.played = U.queue.slice(); ON.push();
    toast('⚽ É a tua vez de jogar o jogo ao vivo!');
    nextLive();
  }
  // passa ao treinador seguinte que tem jogo; o último fecha a jornada
  function mdayNext(direct) {
    var s = S(), md = s.mday; U.live = null;
    md.i++;
    while (md.i < md.o.length && !ownedFx(md.o[md.i]).length) md.i++;
    if (md.i < md.o.length) {
      if (md.o[md.i] === ON.slot) { s.turn = ON.slot; return playMine(); }
      if (!direct && s.turn === ON.slot) {
        // o jogo acabou: fica no teu ecrã; a vez só passa com o botão lá em cima
        s.pass = md.o[md.i]; U.screen = 'game'; U.tab = 'home'; U.msgSel = null; saveGame(); render();
        toast('Jogo terminado. Quando quiseres, carrega em "Passar a vez" lá em cima.'); return;
      }
      s.turn = md.o[md.i];
      U.screen = 'handover'; U.tab = 'home'; U.msgSel = null; ON.push(); render(); return;
    }
    delete s.mday;
    U.played = s.fx.filter(function (f) { return f.w === s.week && fxOwner(f) >= 0; });
    finishWeek();
  }
  function passTurn() {
    var s = S(), to = s.pass; delete s.pass; if (to == null || !s.humans[to]) return render();
    s.turn = to; U.screen = 'handover'; U.tab = 'home'; U.msgSel = null;
    if (ON.code) ON.push(); else saveGame();
    render();
  }
  function nextLive() {
    if (U.live) stopLoop(U.live);
    var f = U.queue.shift();
    if (!f) return (ON.code && S().mday) ? mdayNext() : finishWeek();
    var lm = new G.LiveMatch(f); if (ON.code) lm.aiS = [0, 1].map(function (k) { return lm.side[k].human !== ON.slot; });
    U.live = { m: lm, speed: (U.speed >= 400 ? U.speed : 1000), paused: true, started: false };
    U.screen = 'match'; render();
  }
  // v179: se a app for para segundo plano com uma gravação adiada, grava logo
  // v184: jogo só na horizontal: pede ao sistema para bloquear a orientação (app Android e PWA instalada); no browser normal só funciona em ecrã inteiro, por isso há também o aviso #rotov. localStorage mfm_portrait=1 desliga o aviso (só para testes)
  (function () {
    try { if (localStorage.getItem('mfm_portrait') === '1') document.documentElement.classList.add('portok'); } catch (e) {}
    var small = function () { return Math.min(screen.width, screen.height) < 700; };
    var lock = function () { try { var o = screen.orientation; if (o && o.lock && small()) o.lock('landscape').catch(function () {}); } catch (e) {} };
    // v185: ecrã inteiro + horizontal. Só funciona dentro de um toque (regra dos browsers): por isso corre no 1.º toque (ou no «Tocar para jogar» da introdução). Na app Android o sistema já esconde as barras (MainActivity); no iPhone o Safari não permite ecrã inteiro.
    window.misterFull = function () {
      try {
        var d = document, el = d.documentElement, isFs = d.fullscreenElement || d.webkitFullscreenElement;
        // v212: já não pede ecrã inteiro por código: o Chrome mostrava sempre o aviso «nisapt.github.io – Para sair do ecrã inteiro…». O ecrã inteiro vem da app instalada (manifest fullscreen) ou da app Android.
      } catch (e) {}
      lock();
    };
    // o Chrome Android às vezes só aceita no fim do toque (click/touchend): ouve os três e repete até haver ecrã inteiro (ou até 6 tentativas); vale também com movimento reduzido ou ?nointro
    lock(); (function () {
      var n = 0, ev = ['pointerdown', 'pointerup', 'touchend', 'click'], f = function () {
        var d = document; if (d.fullscreenElement || d.webkitFullscreenElement || !small() || ++n > 6) { ev.forEach(function (e) { d.removeEventListener(e, f, true); }); if (d.fullscreenElement || d.webkitFullscreenElement) return; }
        window.misterFull();
      };
      ev.forEach(function (e) { document.addEventListener(e, f, true); });
    })();
  })();
  var flushSave = function () { if (U.saveT) { clearTimeout(U.saveT); U.saveT = null; if (S() && U.screen !== 'editor') { try { saveGame(); } catch (e) {} } } if (MD && U.mundo && MD.ft) MD.flush(); };
  document.addEventListener('visibilitychange', function () { if (document.hidden) flushSave(); });
  window.addEventListener('pagehide', flushSave);
  function finishWeek() {
    U.live = null;
    var w = S().week;
    U.weekRes = { w: w, season: S().season, fx: U.played || [] };
    (function () {
      var keys = {}, hc = {}; (U.played || []).forEach(function (f) { keys[f.comp + '|' + (f.g == null ? '' : f.g)] = 1; }); S().humans.forEach(function (h) { hc[h.club] = 1; });
      U.weekRes.others = G.weekFixtures(w).filter(function (f) { return keys[f.comp + '|' + (f.g == null ? '' : f.g)] && !hc[f.h] && !hc[f.a]; });
    })();
    G.endWeek();
    // semanas sem jogos dos treinadores avançam sozinhas
    var guard = 0;
    var ytDue = function () { return S().humans.some(function (h, i) { return G.featOpen(h, 'youth') && !!G.ytNow(i, true); }); };
    while (S().week !== 1 && G.humanFixtures().length === 0 && !ytDue() && guard++ < 12) G.endWeek();
    U.weekRes.to = S().week;
    U.screen = (U.autoOn && !(U.played || []).length) ? 'game' : 'results'; render();
    // v179: a gravação (serializar o mundo todo, ~100 ms) já não corre no mesmo bloco que o desenho do ecrã; adia-se e junta-se se houver várias semanas seguidas
    if (U.saveT) clearTimeout(U.saveT);
    U.saveT = setTimeout(function () { U.saveT = null; if (S() && U.screen !== 'editor') saveGame().then(function () {}); }, U.autoOn ? 1500 : 0); // v180: gravação logo a seguir ao desenho (0 ms); só a simulação automática de várias semanas junta gravações (1,5 s)
  }

  // ---------- ecrã do jogo ao vivo ----------
  var KIND = { g: ['⚽', 'GOLO!'], ch: ['🔥', 'Oportunidade'], sv: ['🧤', 'Defesa'], ms: ['💨', 'Falhou'], y: ['🟨', 'Cartão amarelo'], r: ['🟥', 'Cartão vermelho'], i: ['🩹', 'Lesão'], sb: ['🔁', 'Substituição'], fl: ['•', ''], x: ['📣', ''] };
  function kitOf(c) { var k = clubColors(c); return k; }
  // v270: duas equipas com a mesma cor (ou muito parecida) não jogam com o mesmo equipamento: a visitante passa para o 2.º equipamento
  // (a sua cor secundária) ou, se esta também chocar, para branco/escuro/amarelo, o que ficar mais longe da cor da casa. Distância «redmean» (0 a 765).
  var KIT_CLASH = 140;
  function colRgb(h) { var m = /^#?([0-9a-f]{6})$/i.exec(String(h || '')); if (!m) return [128, 128, 128]; var v = parseInt(m[1], 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; }
  function colDist(a, b) { var p = colRgb(a), q = colRgb(b), m = (p[0] + q[0]) / 2, dr = p[0] - q[0], dg = p[1] - q[1], db = p[2] - q[2]; return Math.sqrt((2 + m / 256) * dr * dr + 4 * dg * dg + (2 + (255 - m) / 256) * db * db); }
  function kitPair(cH, cA) {
    var h = clubColors(cH).slice(), a = clubColors(cA).slice(), i, best, bd = -1, d, k, zh = evKit(mainC(cH)), za = evKit(mainC(cA));
    if (zh) h[1] = zh.cor; if (za) a[1] = za.cor; // v293: a cor do mês muda o 2.º tom do equipamento (números e debrum)
    if (colDist(h[0], a[0]) >= KIT_CLASH) return [h, a];
    var cand = [a[1], '#ffffff', '#12161d', '#f2c300', '#e8352c', '#2f78d6'];
    for (i = 0; i < cand.length; i++) { d = Math.min(colDist(h[0], cand[i]), colDist(h[1], cand[i]) + 40); if (d >= KIT_CLASH) { bd = d; best = cand[i]; break; } if (d > bd) { bd = d; best = cand[i]; } }
    k = [best, colDist(best, a[0]) >= 60 ? a[0] : (colDist(best, '#ffffff') > 200 ? '#ffffff' : '#12161d')];
    return [h, k];
  }
  function matchKits(M) { return kitPair(M.side[0], M.side[1]); }
  function matchScreen(app) {
    var L = U.live, M = L.m, f = M.f, kk = matchKits(M), kA = kk[0], kB = kk[1];
    var sides = [0, 1].filter(function (s) { return M.side[s].human >= 0 && !(M.aiS && M.aiS[s]); });
    if (!L.tab) L.tab = 'ev';
    var tabs = [['ev', '<i aria-hidden="true">📋</i> Jogo'], ['rt', '<i aria-hidden="true">🔁</i> Substituições'], ['gc', '<i aria-hidden="true">⚽</i> Marcadores'], ['st', '<i aria-hidden="true">📊</i> Estatísticas'], ['ct', '<i aria-hidden="true">⚙️</i> Tática']];
    var spd = L.speed, html = '<div class="mx mx2" id="mx" data-tab="' + L.tab + '" data-open="' + (L.open ? 1 : 0) + '" style="--tt:' + clampN(Math.round(spd * 0.8), 100, 1500) + 'ms;--bt:' + clampN(Math.round(spd * 0.4), 60, 800) + 'ms">' +
      '<div class="mxt" id="sb" style="--ca:' + kA[0] + ';--cb:' + kB[0] + '"><div class="mt h"><span class="nm">' + hdot(M.side[0]) + esc(M.side[0].name) + '</span>' + crest(M.side[0], 30) + '</div>' +
      '<div class="mc"><div class="sc" id="sc"></div><div class="min"><span id="mn"></span><span class="mcomp"> · ' + esc(G.compName(f)) + ' · ' + G.weekDate(S().season, f.w) + '</span></div></div>' +
      '<div class="mt">' + crest(M.side[1], 30) + '<span class="nm">' + esc(M.side[1].name) + hdot(M.side[1]) + '</span></div>' +
      '<div class="mxc"><div class="seg">' + [[1800, 'Lento'], [1000, 'Normal'], [400, 'Rápido']].map(function (s) { return '<button class="' + (L.speed === s[0] ? 'on' : '') + '" data-act="speed" data-s="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div>' +
      '<button class="pri" id="playbtn" data-act="playpause">' + (M.done ? 'Ver resumo ▶' : L.started ? (L.paused ? 'Retomar ▶' : 'Pausa ❚❚') : 'Começar ▶') + '</button>' + (M.done ? '' : '<button data-act="advtog" title="Sugestões do adjunto">' + (L.noadv ? '🧢✕' : '🧢') + '</button>') + '</div>' +
      '<div class="prog"><i id="prog"></i></div></div>' +
      '<div class="mxb"><div class="mxl">' +
      '<div class="mcp" id="mcp" title="Competição"><span aria-hidden="true">' + (f.comp === 'TR' ? '🤝' : f.comp.indexOf('CUP_') === 0 || f.comp === 'SUC' || f.comp.indexOf('SUP_') === 0 ? '🏆' : f.comp === 'CL' || f.comp === 'EL' || f.comp === 'ECL' ? '⭐' : '⚽') + '</span><b>' + esc(G.compName(f)) + '</b></div>' +
      '<div class="ban" id="ban"><div class="bi" id="bi">⏱</div><div class="bt"><div class="bk" id="bk">Pronto</div><div class="bx" id="bx">Carrega em Começar para dar o pontapé de saída.</div></div><div class="cm" id="cm"></div></div>' +
      '<div class="pitchw' + (M.f.yt ? ' f' + G.FORMATIONS[M.form[0]].length : '') + '" id="pitchw">' + lpitchSvg(M.f.yt ? G.FORMATIONS[M.form[0]].length : 11) + '<div class="cc"></div>' + (M.f.yt ? '<span class="pfmt">Futebol de ' + G.FORMATIONS[M.form[0]].length + '</span>' : '') +
      '<div id="dots"><svg class="plines" id="plines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg><i class="blk" id="blk0"></i><i class="blk" id="blk1"></i></div><div class="ball" id="ball"></div>' + boomKeep() + '</div>' +
      '<div class="stb" id="statl"></div></div>' +
      '<div class="mdock"><div class="mtabs">' + tabs.map(function (t) { return '<button class="tb" data-act="mtab" data-t="' + t[0] + '" aria-expanded="' + !!(L.open && L.tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="mxs"><button class="mclose" data-act="mclose" aria-label="Fechar painel">✕</button>' +
      '<div class="mpane" id="p-ev"><div class="feed" id="feed"></div></div>' +
      '<div class="mpane" id="p-rt"><div class="rates" id="rates"></div></div>' +
      '<div class="mpane" id="p-gc"><div class="gcw" id="gcw"></div></div>' +
      '<div class="mpane" id="p-st"><div class="stw" id="stw"></div></div>' +
      '<div class="mpane" id="p-ct"><div id="ctls"></div></div></div></div>' + advHTML(L) + '</div>';
    app.innerHTML = html; setTimeout(tzLive, 500);
    if (!L.script) L.shown = M.log.length; L.dots = {}; L.sel = L.sel || {}; clearTimeout(L.bt);
    sides.forEach(function (s) { if (M.injP && M.side[s].human >= 0 && M.pauseReq !== 'x' && M.injSide === s) L.sel[s] = { out: M.injP.id }; });
    drawCtl(); drawFeed(true);
  }
  function advHTML(L) {
    var a = L.adv; if (!a) return '';
    var M = L.m, c = M.side[a.s], st = c.staff && c.staff.ass, who = st ? st.fn + ' ' + st.ln : 'O treinador adjunto';
    return '<div class="advpop"><div class="advh"><span class="advic">🧢</span><div><b>' + esc(who) + '</b><small>Treinador adjunto · ' + minTxt(M) + '</small></div></div><div class="advt">' + esc(a.title) + '</div><p>' + esc(a.why) + '</p><div class="row"><button class="pri" data-act="advyes">Aplicar</button><button data-act="advno">Recusar</button></div></div>';
  }
  function setTab(t) { var L = U.live, mx = $('#mx'); L.tab = t; L.open = true; if (mx) { mx.dataset.tab = t; mx.dataset.open = '1'; } }
  function closePanel() { var L = U.live, mx = $('#mx'); L.open = false; if (mx) mx.dataset.open = '0'; }
  function ctl(M, s) { return M.side[s].human >= 0 && !(M.aiS && M.aiS[s]); }
  function hdot(c) { return c.human >= 0 ? ' <span class="dot" style="background:' + COLORS[S().humans[c.human].color % 8] + '"></span> ' : ''; }
  function minTxt(M) { if (M.done) return 'Final'; if (M.pauseReq === 'ht') return 'Intervalo'; var m = M.min; if (!M.half && m > 45) return "45+" + (m - 45) + "'"; if (m > 90) return "90+" + (m - 90) + "'"; return m + "'"; }
  function statRow(a, b, n) { var t = (a + b) || 1, pc = n === 'Posse'; return '<div class="sx"><div class="sxh"><b>' + (pc ? Math.round(a / t * 100) + '%' : a) + '</b><span>' + n + '</span><b>' + (pc ? Math.round(b / t * 100) + '%' : b) + '</b></div><div class="sxb"><i style="width:' + (a / t * 100) + '%"></i></div></div>'; }
  function statTxt(M) { return statRow(M.stats.pos[0], M.stats.pos[1], 'Posse') + statRow(M.stats.sh[0], M.stats.sh[1], 'Remates') + statRow(M.stats.on[0], M.stats.on[1], 'À baliza'); }
  function lineOf(sl) { return sl === 'GK' ? 0 : sl[0] === 'D' ? 1 : sl === 'AM' || sl[0] === 'W' ? 3 : sl[0] === 'M' || sl === 'HM' ? 2 : 4; }
  function clampN(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rtCls(v) { return v >= 7.5 ? 'rg' : v >= 6.6 ? 'rok' : v >= 5.8 ? 'rmid' : 'rbad'; }
  function rtOf(M, p) { var v = M.rt[p.id]; return v == null ? 6 : v; }
  // posições (x: 0 = baliza da casa, 1 = baliza visitante)
  function layout(M, poss, focus, calm) {
    var out = {};
    [0, 1].forEach(function (s) {
      var lines = [[], [], [], [], []];
      M.on[s].forEach(function (x) { if (x.p) lines[lineOf(x.slot)].push(x); });
      var push = calm ? 0 : poss === s ? 0.1 : poss === -1 ? 0 : -0.05;
      lines.forEach(function (ln, li) {
        ln.sort(function (a, b) { var r = { L: 0, C: 1, R: 2 }; return (r[a.slot[1]] != null ? r[a.slot[1]] : 1) - (r[b.slot[1]] != null ? r[b.slot[1]] : 1); });
        ln.forEach(function (x, i) {
          var fx = (calm ? [0.05, 0.19, 0.3, 0.38, 0.45] : [0.05, 0.2, 0.36, 0.5, 0.62])[li] + (li === 0 ? push * 0.2 : push * (0.7 + li * 0.15)), fy = (i + 1) / (ln.length + 1);
          if (focus && focus.id === x.p.id) { fx = focus.x; if (focus.y != null) fy = focus.y; }
          if (!calm) { fx += (Math.random() - 0.5) * 0.02; fy = clampN(fy + (Math.random() - 0.5) * 0.04, 0.06, 0.94); }
          out[x.p.id] = { s: s, x: (s ^ flp()) === 0 ? fx : 1 - fx, y: (s ^ flp()) === 0 ? fy : 1 - fy, gk: li === 0, p: x.p, slot: x.slot, ln: li };
        });
      });
    });
    // v26: afastar jogadores que ficavam uns em cima dos outros (nome + nota)
    var ks = Object.keys(out), DX = 0.085, DY = 0.15;
    for (var it = 0; it < 6; it++) {
      var moved = 0;
      for (var i = 0; i < ks.length; i++) for (var j = i + 1; j < ks.length; j++) {
        var A = out[ks[i]], B = out[ks[j]];
        if (Math.abs(A.x - B.x) >= DX || Math.abs(A.y - B.y) >= DY) continue;
        var up = A.y < B.y || (A.y === B.y && A.s < B.s), need = (DY - Math.abs(A.y - B.y)) / 2 + 0.002;
        if (up) { A.y -= need; B.y += need; } else { A.y += need; B.y -= need; }
        A.y = clampN(A.y, 0.06, 0.94); B.y = clampN(B.y, 0.06, 0.94); moved++;
      }
      if (!moved) break;
    }
    return out;
  }
  function surname(p, ini) { var n = p.ln || '', lim = 9; if (ini && p.fn) { n = p.fn.charAt(0) + '. ' + n; lim = 11; } return n.length > lim ? n.slice(0, lim - 1).replace(/\s+$/, '') + '.' : n; }
  // v131: texto da nota legível em qualquer cor de camisola (branco ou preto conforme o fundo)
  function inkOn(hex) { var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '')); if (!m) return '#fff'; var v = parseInt(m[1], 16), c = [v >> 16 & 255, v >> 8 & 255, v & 255].map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); var l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; return l > 0.18 ? '#101418' : '#fff'; }
  // ---------- coreografia contínua (jogadores, bola e relógio) ----------
  // v78: o GR fica sempre na sua baliza (e só ele lá dentro), as linhas sobem e descem com a posse, a mentalidade e as instruções,
  // a bola chega à área e cada lance narrado (remate, golo, defesa, canto, livre, penálti, cruzamento, contra-ataque, falta,
  // lançamento, pontapé de baliza, fora de jogo) é animado no sítio que o comentário diz.
  // Coordenadas de #dots (0-1): linha de golo 0,005/0,995, pequena área até 0,058, grande área até 0,16, marca de penálti 0,109;
  // baliza entre y 0,455 e 0,58 (centro 0,517). progOf dá o avanço do ponto de vista de cada equipa (1 = baliza adversária).
  var FPX = 0.55, GY = 0.517, GP = [0.455, 0.58];
  function flp() { var L = U.live; return L && L.m && L.m.half ? 1 : 0; }
  function dirOf(s) { return (s ^ flp()) === 0 ? 1 : -1; }
  function progOf(s, x) { return (s ^ flp()) === 0 ? x : 1 - x; }
  function absX(s, pg) { return (s ^ flp()) === 0 ? pg : 1 - pg; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function rr(a, b) { return a + Math.random() * (b - a); }
  function okN(v) { return typeof v === 'number' && isFinite(v); }
  function eDist(a, b) { var dx = a.x - b.x, dy = (a.y - b.y) * FPX; return Math.sqrt(dx * dx + dy * dy); }
  function teamEnts(s) { var L = U.live; return Object.keys(L.ents).map(function (k) { return L.ents[k]; }).filter(function (e) { return e.s === s; }); }
  function fieldEnts(s) { return teamEnts(s).filter(function (x) { return !x.gk; }); }
  function keeperE(s) { return teamEnts(s).filter(function (x) { return x.gk; })[0] || null; }
  function nearestTo(list, pt) { var best = null, bd = 9; list.forEach(function (e) { var d = eDist(e, pt); if (d < bd) { bd = d; best = e; } }); return best; }
  function insOf(s, k) { var M = U.live.m, v = M.ins && M.ins[s] ? M.ins[s][k] : 1; return v == null ? 1 : v; }
  function mentOf(s) { var M = U.live.m; return ({ def: -1, bal: 0, att: 1 })[M.ment && M.ment[s]] || 0; }
  // v76: relvado do jogo em direto; no futebol de 7 e de 5 o campo é mais pequeno (áreas e balizas menores)
  var SVG11 = '<defs><pattern id="net" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 0L2 2M2 0L0 2" stroke="#fff" stroke-width=".25" opacity=".55"/></pattern></defs><rect x="6" y="2" width="188" height="106" rx="1" class="pl"/><line x1="100" y1="2" x2="100" y2="108" class="pl"/><rect x="6" y="27" width="29.5" height="56" class="pl"/><rect x="164.5" y="27" width="29.5" height="56" class="pl"/><rect x="6" y="42" width="10" height="26" class="pl"/><rect x="184" y="42" width="10" height="26" class="pl"/><circle cx="25.7" cy="55" r=".9" class="pd"/><circle cx="174.3" cy="55" r=".9" class="pd"/><rect x="1.6" y="49" width="4.4" height="12" class="gl"/><rect x="194" y="49" width="4.4" height="12" class="gl"/><rect x="1.6" y="49" width="4.4" height="12" fill="url(#net)"/><rect x="194" y="49" width="4.4" height="12" fill="url(#net)"/>';
  function lpitchSvg(n) {
    var net = '<defs><pattern id="net" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 0L2 2M2 0L0 2" stroke="#fff" stroke-width=".25" opacity=".55"/></pattern></defs>';
    if (n >= 11) return '<svg class="lpitch" viewBox="0 0 200 110" preserveAspectRatio="none">' + SVG11 + '</svg>';
    var g = n <= 5 ? 9 : 10, y0 = 55 - g / 2, ar = n <= 5
      ? '<path d="M6 33Q32 33 32 55Q32 77 6 77" class="pl"/><path d="M194 33Q168 33 168 55Q168 77 194 77" class="pl"/><circle cx="22" cy="55" r=".9" class="pd"/><circle cx="178" cy="55" r=".9" class="pd"/>'
      : '<rect x="6" y="31" width="22" height="48" class="pl"/><rect x="172" y="31" width="22" height="48" class="pl"/><circle cx="21" cy="55" r=".9" class="pd"/><circle cx="179" cy="55" r=".9" class="pd"/>';
    return '<svg class="lpitch" viewBox="0 0 200 110" preserveAspectRatio="none">' + net + '<rect x="6" y="2" width="188" height="106" rx="1" class="pl"/><line x1="100" y1="2" x2="100" y2="108" class="pl"/>' + ar +
      '<rect x="2.4" y="' + y0 + '" width="3.6" height="' + g + '" class="gl"/><rect x="194" y="' + y0 + '" width="3.6" height="' + g + '" class="gl"/><rect x="2.4" y="' + y0 + '" width="3.6" height="' + g + '" fill="url(#net)"/><rect x="194" y="' + y0 + '" width="3.6" height="' + g + '" fill="url(#net)"/></svg>';
  }
  // v264: número da camisola dentro da bolinha (por posição; quem entra fica com o primeiro livre a partir do 12)
  var SHIRT = { GK: [1, 25], DR: [2, 15], DL: [3, 14], DC: [4, 5, 15, 16], DM: [6, 14, 18], MC: [8, 6, 16, 17], HM: [6, 8], MR: [7, 17], ML: [11, 19], WR: [7, 17], WL: [11, 19], AM: [10, 20], ST: [9, 19, 21], CF: [9] };
  function shirtNo(L, p) {
    var m = L.nums || (L.nums = {}), id = p.p.id; if (m[id]) return m[id].n;
    var used = {}; Object.keys(m).forEach(function (k) { if (m[k].s === p.s) used[m[k].n] = 1; });
    var pref = (SHIRT[p.slot] || []), n = 0; for (var i = 0; i < pref.length && !n; i++) if (!used[pref[i]]) n = pref[i];
    if (!n) { n = 12; while (used[n]) n++; }
    m[id] = { n: n, s: p.s }; return n;
  }
  function drawPitch(M) {
    var L = U.live, d = $('#dots'); if (!d) return;
    var base = layout(M, -1, null, true), kit = matchKits(M); L.kc = [kit[0][0], kit[1][0]];
    L.ents = L.ents || {}; L.dots = L.dots || {};
    L.ball = L.ball || { x: 0.5, y: GY, z: 0, own: null, fl: null, team: 0 };
    Object.keys(L.ents).forEach(function (id) {
      if (base[id]) return; var en = L.ents[id];
      if (L.dots[id]) { var el0 = L.dots[id]; el0.classList.add('out'); setTimeout(function () { el0.remove(); }, 600); delete L.dots[id]; }
      if (L.ball.own === en) { L.ball.own = null; L.ball.fl = null; L.ball.team = en.s; }
      if (L.ball.fetch === en) L.ball.fetch = null;
      delete L.ents[id];
    });
    var human = {}; [0, 1].forEach(function (s) { if (ctl(M, s)) human[s] = 1; });
    // v131: dois jogadores em campo com o mesmo apelido (ou o mesmo nome cortado) ganham a inicial do nome próprio
    var lbl = {}, lblN = {}; Object.keys(base).forEach(function (id) { var t = surname(base[id].p); lbl[id] = t; lblN[t] = (lblN[t] || 0) + 1; });
    Object.keys(base).forEach(function (id) { if (lblN[lbl[id]] > 1) lbl[id] = surname(base[id].p, true); });
    var lbl2 = {}; Object.keys(base).forEach(function (id) { lbl2[lbl[id]] = (lbl2[lbl[id]] || 0) + 1; });
    Object.keys(base).forEach(function (id) { if (lbl2[lbl[id]] > 1) { var q = base[id].p, t = (q.fn || '').slice(0, 3) + '. ' + (q.ln || ''); lbl[id] = t.length > 11 ? t.slice(0, 10).replace(/\s+$/, '') + '.' : t; } });
    var star = {}, capId = {}; // v278: craque = melhor qualidade em campo; capitão = o escolhido no Balneário (só nas equipas com treinador humano)
    [0, 1].forEach(function (s2) {
      var bi = null; Object.keys(base).forEach(function (id) { if (base[id].s === s2 && (bi == null || base[id].p.ca > base[bi].p.ca)) bi = id; }); if (bi != null) star[bi] = 1;
      var hi = M.side[s2].human, hh = hi >= 0 ? S().humans[hi] : null, cp = hh ? G.captainOf(hh) : null; if (cp && base[cp.id]) capId[cp.id] = 1;
    });
    Object.keys(base).forEach(function (id) {
      var p = base[id], en = L.ents[id], el = L.dots[id];
      if (!en) en = L.ents[id] = { id: +id, x: p.x, y: p.y, vx: 0, vy: 0, ph: Math.random() * 6.28 };
      en.s = p.s; en.gk = p.gk; en.ln = p.ln; en.slot = p.slot; en.bx = p.x; en.by = p.y; en.p = p.p;
      if (!el) {
        el = document.createElement('div'); el.className = 'dt mv' + (L.started ? ' new' : ''); el.dataset.id = id;
        el.innerHTML = '<b class="dr"></b><span class="dn"></span>';
        d.appendChild(el); L.dots[id] = el; en.hb = false; en.up = false;
      }
      var k = kit[p.s], dr = el.firstChild;
      // v278: camisola em vez de bolinha. As cores vão em variáveis CSS (corpo --k1, mangas --k2); marca dourada no craque (★) ou no capitão (C); anel pela forma física com que começou o jogo.
      el.style.setProperty('--k1', p.gk ? '#1b1f2b' : k[0]); el.style.setProperty('--k2', p.gk ? '#f0d98f' : k[1]); dr.style.color = p.gk ? '#f0d98f' : inkOn(k[0]);
      dr.dataset.b = star[id] ? '★' : capId[id] ? 'C' : ''; el.dataset.f = p.p.fit < 55 ? '2' : p.p.fit < 75 ? '1' : '0';
      el.title = G.fullName(p.p) + (star[id] ? ' · craque da equipa' : '') + (capId[id] ? ' · capitão' : '') + ' · forma física ' + Math.round(p.p.fit) + '%';
      dr.textContent = shirtNo(L, p); el.lastChild.textContent = lbl[id] + ' ' + rtOf(M, p.p).toFixed(1); if (L.psz) L.psz.n = 0;
      if (human[p.s]) { el.dataset.act = 'subout'; el.dataset.s = p.s; el.dataset.p = id; el.classList.add('tap'); }
      var sel = L.sel && L.sel[p.s] && L.sel[p.s].out === +id; el.classList.toggle('sel', !!sel);
    });
    // v78: na 2.ª parte as equipas trocam de campo; antes os jogadores atravessavam o relvado a andar (e o GR ficava no meio-campo)
    var fl = flp(); if (L.fl == null) L.fl = fl; else if (L.fl !== fl) { L.fl = fl; resetShape(); }
    Object.keys(L.ents).forEach(function (id) { bound(L.ents[id]); });
    if (!L.started) { L.psz = null; for (var it = 0; it < 12; it++) { sepEnts(1); Object.keys(L.ents).forEach(function (k) { var e = L.ents[k]; if (!e.gk) e.x = absX(e.s, Math.min(progOf(e.s, e.x), 0.47)); }); } } // v74: no apito inicial os jogadores já aparecem afastados
    L.pos = L.ents; paintWorld();
  }
  function resetShape() {
    var L = U.live; L.script = null; L.kickUntil = 0;
    Object.keys(L.ents).forEach(function (id) { var e = L.ents[id]; e.x = e.bx; e.y = e.by; e.vx = 0; e.vy = 0; e.ovr = null; });
    var b = L.ball; b.x = 0.5; b.y = GY; b.z = 0; b.own = null; b.fl = null; b.fetch = null;
  }
  // limites: o GR nunca sai da sua área e ninguém mais fica na pequena área (nem colado à baliza adversária)
  function bound(e) {
    if (!okN(e.x) || !okN(e.y)) { e.x = e.bx; e.y = e.by; e.vx = 0; e.vy = 0; e.ovr = null; }
    var pg = progOf(e.s, e.x);
    if (e.gk) { pg = clampN(pg, 0.012, 0.12); e.y = clampN(e.y, 0.3, 0.73); }
    else { var cen = Math.abs(e.y - GY) < 0.17; pg = clampN(pg, cen ? 0.075 : 0.03, cen ? 0.925 : 0.975); e.y = clampN(e.y, 0.02, 0.98); }
    e.x = absX(e.s, pg);
  }
  function setOwner(e, keep) {
    var L = U.live, b = L.ball; if (b.own && b.own !== e && !L.script) b.own.ovr = null;
    b.own = e; b.fl = null; b.team = e.s; b.z = 0; b.fetch = null;
    if (keep) return;
    L.act = { t: 0, dur: L.nextDur || rr(0.5, 1.15) * [1.25, 1, 0.8][insOf(e.s, 'tempo')] }; L.nextDur = 0;
    if (L.script || e.gk) { e.ovr = null; return; }
    // conduzir a bola em frente (até perto da área adversária)
    var pg = progOf(e.s, e.x), np = Math.min(0.88, pg + (pg < 0.6 ? rr(0.1, 0.22) : rr(0.04, 0.1)));
    var ty = pg > 0.7 ? e.y + (GY - e.y) * 0.3 : e.y + rr(-0.1, 0.1);
    // v79: quem está na ala no último terço vai pela linha até perto da linha de fundo para cruzar
    if (Math.abs(e.y - GY) > 0.2 && pg > 0.5) { np = Math.min(0.94, pg + rr(0.1, 0.18)); ty = e.y < GY ? rr(0.04, 0.14) : rr(0.88, 0.97); }
    e.ovr = { x: absX(e.s, np), y: clampN(ty, 0.06, 0.94), sp: 0.17 };
  }
  // v136: vista 2D de cima estilo FM: linhas de passe (cheias) e de corrida (a tracejado) que esmorecem
  function ln2(ax, ay, bx, by, s, cls) {
    var L = U.live, sv = $('#plines'); if (!sv || !okN(ax + ay + bx + by) || Math.abs(ax - bx) + Math.abs(ay - by) < 0.02) return;
    var e = document.createElementNS('http://www.w3.org/2000/svg', 'line'); e.setAttribute('x1', (ax * 100).toFixed(1)); e.setAttribute('y1', (ay * 100).toFixed(1)); e.setAttribute('x2', (bx * 100).toFixed(1)); e.setAttribute('y2', (by * 100).toFixed(1));
    e.setAttribute('class', cls); e.style.stroke = (L.kc && L.kc[s]) || '#fff'; sv.appendChild(e); setTimeout(function () { e.remove(); }, 1300);
    while (sv.childNodes.length > 10) sv.firstChild.remove();
  }
  function launch(to, dur, arc, after) { var L = U.live, b = L.ball; ln2(b.x, b.y, to.x, to.y, b.own ? b.own.s : b.team, 'pln'); if (b.own && !L.script) b.own.ovr = null; b.fl = { ax: b.x, ay: b.y, to: to, t: 0, dur: dur, arc: arc == null ? 0.2 : arc, after: after }; b.own = null; }
  function launchPt(pt, dur, arc, after) { var L = U.live, b = L.ball; ln2(b.x, b.y, pt.x, pt.y, b.own ? b.own.s : b.team, 'pln'); if (b.own && !L.script) b.own.ovr = null; b.fl = { ax: b.x, ay: b.y, to: null, tx: pt.x, ty: pt.y, t: 0, dur: dur, arc: arc == null ? 0.2 : arc, after: after }; b.own = null; }
  function wpickE(list, wf) { var tot = 0, ws = list.map(function (x) { var w = Math.max(0.001, wf(x)); tot += w; return w; }), r = Math.random() * tot; for (var i = 0; i < list.length; i++) { r -= ws[i]; if (r <= 0) return list[i]; } return list[list.length - 1]; }
  function passTo(e, t) { if (!t) return setOwner(e); var dd = eDist(e, t); launch(t, 0.3 + dd * 1.4, dd > 0.35 ? 0.5 : 0.12); U.live.ball.team = e.s; }
  function loseBall(e) {
    var pg = progOf(e.s, e.x), kp = keeperE(1 - e.s);
    if (pg > 0.8 && kp && Math.random() < 0.3) return launch(kp, 0.45, 0.15); // o GR adversário sai à bola dentro da área
    var t = nearestTo(fieldEnts(1 - e.s), e); if (t) launch(t, 0.35, 0.1);
  }
  function crossBall(e) {
    U.live.crosses = (U.live.crosses || 0) + 1;
    var s = e.s, box = fieldEnts(s).filter(function (x) { return x !== e && progOf(s, x.x) > 0.8; }), kp = keeperE(1 - s), r = Math.random();
    if (!box.length) return passTo(e, wpickE(fieldEnts(s).filter(function (x) { return x !== e; }), function (x) { return 1 / (0.1 + eDist(e, x)); }));
    if (r < 0.35) { var dfs = fieldEnts(1 - s).filter(function (x) { return progOf(1 - s, x.x) < 0.25; }); if (dfs.length) return launch(nearestTo(dfs, { x: absX(s, 0.9), y: GY }), 0.85, 1.0); }
    if (r < 0.5 && kp) return launch(kp, 0.85, 1.0);
    launch(box[Math.floor(Math.random() * box.length)], 0.85, 1.0);
  }
  function decide(e) {
    var L = U.live, M = L.m, s = e.s, pg = progOf(s, e.x), sh = s === 0 ? M.share : 1 - M.share, r = Math.random(), pl = clampN(0.09 + (0.5 - sh) * 0.22 + (pg > 0.72 ? 0.1 : 0), 0.04, 0.28) * (pg < 0.5 ? 0.45 : pg < 0.7 ? 0.7 : 1); // v134: menos perdas de bola atrás, a bola chega mais vezes ao ataque
    // v270: não passa a quem está em fora de jogo (à frente do penúltimo adversário e da bola), salvo nas poucas corridas marcadas com off
    var ol = Math.max(offLine(s, L.tsNow), pg) + 0.01, mates = teamEnts(s).filter(function (x) { return x !== e && (x.gk || progOf(s, x.x) <= ol || (x.run && x.run.off)); }), direct = insOf(s, 'pass');
    if (e.gk) return passTo(e, wpickE(mates.filter(function (x) { return !x.gk; }), function (x) { var w = direct === 2 ? [0, 0.6, 1, 1.5, 2][x.ln] : direct === 0 ? [0, 2.2, 1.2, 0.4, 0.2][x.ln] : [0, 2, 1.2, 0.6, 0.4][x.ln]; return w / (0.3 + Math.abs(eDist(e, x) - (direct === 2 ? 0.5 : 0.3))); }));
    if (pg > 0.7 && Math.abs(e.y - GY) > 0.22 && r < (pg > 0.84 ? 0.75 : 0.35)) return crossBall(e); // v79: na linha cruza quase sempre
    // v79: no último terço, pelo meio, abre muitas vezes para a ala (quem lá estiver segue pela linha e cruza)
    if (pg > 0.55 && Math.abs(e.y - GY) <= 0.22 && r < 0.4) { var wg = mates.filter(function (x) { return !x.gk && x.ln >= 2 && progOf(s, x.x) > 0.5 && Math.abs(x.y - GY) > 0.2; }); if (wg.length) return passTo(e, wpickE(wg, function (x) { return progOf(s, x.x) + Math.abs(x.y - GY); })); }
    if (r < pl) return loseBall(e);
    if (r < 0.66) {
      var far = direct === 2 ? 0.6 : direct === 0 ? 0.38 : 0.5, c = mates.filter(function (x) { var dd = eDist(e, x); return dd > 0.07 && dd < far && (!x.gk || (e.ln === 1 && pg < 0.3)); });
      return passTo(e, c.length ? wpickE(c, function (x) { var gf = progOf(s, x.x) - pg, dd = eDist(e, x); return (0.15 + Math.max(-0.05, gf) * 5) * (progOf(s, x.x) > 0.84 ? 0.7 : 1) * (pg > 0.45 && progOf(s, x.x) > 0.55 && Math.abs(x.y - GY) > 0.24 ? 2.6 : 1) * (x.run && x.run.dp > 0 ? 2.4 : 1) * Math.exp(-Math.pow((dd - 0.22) / 0.22, 2)); }) : null); // v79: no meio-campo ofensivo a bola vai mais vezes para as alas (× 2,6)
    }
    setOwner(e);
  }
  function stepBall(pt) {
    var L = U.live, b = L.ball;
    if (b.fl) {
      var f = b.fl; f.t += pt; var k = Math.min(1, f.t / f.dur), ek = k * (1.2 - 0.2 * k); // v138: a bola já não trava no fim do passe (antes parava e arrancava, parecia um soluço)
      var tx = f.to ? f.to.x + dirOf(f.to.s) * 0.01 : f.tx, ty = f.to ? f.to.y : f.ty;
      b.x = lerp(f.ax, tx, ek); b.y = lerp(f.ay, ty, ek); b.z = f.arc * Math.sin(Math.PI * k);
      if (k >= 1) { b.fl = null; b.z = 0; if (f.to) setOwner(f.to, !!L.script); if (f.after) f.after(); }
    } else if (b.own) {
      var o = b.own; b.x = o.x + dirOf(o.s) * 0.011; b.y = o.y + 0.004; b.z = 0;
      if (!L.script && !(L.kickUntil)) { L.act.t += pt; if (L.act.t >= L.act.dur) decide(o); }
    } else if (!L.script && !L.kickUntil) {
      // bola solta ou bola parada: quem a vai buscar (b.fetch pode ser o GR num pontapé de baliza)
      var t = b.fetch && L.ents[b.fetch.id] === b.fetch ? b.fetch : nearestTo(fieldEnts(b.team), b);
      if (t && eDist(t, b) < 0.03) setOwner(t);
      else if (t) t.ovr = { x: b.x - dirOf(t.s) * 0.012, y: b.y, sp: 0.22 };
    }
  }
  // linhas de cada equipa: [recuada, subida] do ponto de vista da equipa, com e sem bola
  // v131: linhas mais espalhadas (antes, com a bola atrás, a equipa toda ficava na metade da bola e o resto do campo vazio)
  var LN_ATT = [null, [0.18, 0.56], [0.36, 0.76], [0.5, 0.88], [0.6, 0.94]], LN_DEF = [null, [0.08, 0.38], [0.2, 0.54], [0.34, 0.64], [0.46, 0.72]]; // v132b: médios e defesas também sobem (antes só os avançados passavam de 0,6)
  // v270: linha de fora de jogo do ponto de vista da equipa s: progresso do penúltimo adversário (o GR conta), calculado uma vez por imagem
  function offLine(s, ts) { var L = U.live, c = L.offC || (L.offC = [{}, {}]); if (c[s].t === ts) return c[s].v; var v = teamEnts(1 - s).map(function (o) { return progOf(s, o.x); }).sort(function (a, b) { return b - a; }); c[s].t = ts; c[s].v = v.length > 1 ? v[1] : 1; return c[s].v; }
  // v270: regra do fora de jogo para quem tem um destino forçado (lances, passes, corridas): não passa do penúltimo adversário nem da bola
  // enquanto outro tem a bola. Livres: o portador, quem recebe um passe a caminho, o marcador com a bola no ar, canto, penálti, recomeços e as corridas marcadas (6%).
  function offBound(e, tg, ts) {
    var L = U.live, b = L.ball, s = e.s, sc = L.script;
    if (e.gk || b.team !== s || e === b.own || (b.fl && (b.fl.to === e || (sc && sc.scorer === e))) || (e.run && e.run.off) || L.pen || L.kickUntil || (L.noOff && performance.now() < L.noOff) || (sc && sc.kind === 'co')) return tg;
    var lim = Math.max(offLine(s, ts), progOf(s, b.x)) - 0.015; if (progOf(s, tg.x) <= lim) return tg;
    return { x: absX(s, lim), y: tg.y, sp: tg.sp };
  }
  function teamTarget(e, ts) {
    var L = U.live, b = L.ball, s = e.s;
    if (L.kickUntil) return { x: absX(s, Math.min(progOf(s, e.bx), 0.46)), y: e.by };
    var inP = b.team === s, bp = progOf(s, b.x), x, y, pg;
    if (e.gk) {
      pg = inP ? lerp(0.035, 0.1, bp) : lerp(0.02, 0.075, bp);
      return { x: absX(s, pg), y: GY + (b.y - GY) * (bp < 0.3 ? 0.4 : 0.18), sp: 0.12 };
    }
    if (!inP && L.press && (L.press[s] === e || L.press2[s] === e)) {
      // v131: quem pressiona vai até à bola mas pára a uma distância em que o seu nome e o círculo não tapam os de quem tem a bola
      var P = L.psz, tx = b.x - dirOf(s) * 0.02, ty = b.y;
      if (P) { var Rx = P.dw * 0.9 / P.w, Ry = (P.r + P.lh + 3) / P.h, ex = (e.x - b.x) / Rx, ey = (e.y - b.y) / Ry, dd = Math.sqrt(ex * ex + ey * ey);
        if (dd <= 1) return { x: e.x, y: e.y, sp: 0.05 }; tx = b.x + ex / dd * Rx; ty = b.y + ey / dd * Ry; }
      return { x: tx, y: ty, sp: 0.19 };
    }
    var R = (inP ? LN_ATT : LN_DEF)[e.ln] || LN_DEF[2], k = clampN((bp - 0.05) / 0.75, 0, 1);
    pg = lerp(R[0], R[1], k) + mentOf(s) * 0.035 + (e.ln === 1 ? (insOf(s, 'line') - 1) * 0.04 : 0);
    var wide = Math.abs(e.by - GY) > 0.3;
    if (inP && e.ln === 1 && wide && bp > 0.45) pg += 0.08; // laterais sobem no ataque
    // v79: com a bola na ala do último terço, avançados e médios ofensivos do meio atacam a área para o cruzamento
    if (inP && bp > 0.68 && Math.abs(b.y - GY) > 0.22 && e.ln >= 3 && !wide) pg = Math.max(pg, e.ln === 4 ? 0.89 : 0.84);
    if (L.pen) pg = Math.min(pg, 0.8); // penálti: todos fora da área
    var wd = [0.85, 1, 1.12][insOf(s, 'width')], yb = GY + (e.by - GY) * (inP ? wd * (bp > 0.5 && e.ln >= 2 && Math.abs(e.by - GY) > 0.15 ? 1.45 : 1.05) : 0.85); // v79: alas abrem no ataque
    y = yb + (b.y - yb) * (inP ? 0.18 : 0.3);
    // v135: corrida sem bola (o jogador sobe/abre num canal e volta) e marcação dos defesas (ficam do lado da baliza do avançado mais perto)
    var rn = e.run;
    if (rn) { var u = (ts - rn.t0) / rn.dur; if (u >= 1) e.run = null; else { var env = Math.sin(Math.PI * u); pg = Math.min(0.95, pg + rn.dp * env); y += rn.dy * env; } }
    // v270: fora de jogo — quem ataca fica ao nível do penúltimo adversário ou atrás dele (ou da bola); só nalgumas corridas (6%) se passa da linha
    if (inP && e !== b.own && !(rn && rn.off) && !(L.noOff && performance.now() < L.noOff)) { var ol = Math.max(offLine(s, ts), bp) - 0.015; if (pg > ol) pg = ol; }
    if (!inP && e.ln === 1 && !L.pen) {
      if (!e.mkT || ts - e.mkT > 0.9) { e.mkT = ts; var bm = null, bd = 9; fieldEnts(1 - s).forEach(function (o) { if (o.ln < 3) return; var dd = Math.abs(o.y - e.by) + Math.abs(progOf(1 - s, o.x) - (1 - pg)) * 0.5; if (dd < bd) { bd = dd; bm = o; } }); e.mk = bm; }
      if (e.mk && L.ents[e.mk.id] === e.mk) { var mg = clampN(1 - progOf(1 - s, e.mk.x) - 0.04, 0.06, 0.72); pg = lerp(pg, mg, 0.55); y = lerp(y, e.mk.y, 0.45); }
    }
    x = absX(s, pg) + Math.sin(ts * 0.8 + e.ph) * 0.02 + Math.sin(ts * 0.37 + e.ph * 2.3) * 0.015; y += Math.cos(ts * 0.6 + e.ph * 1.7) * 0.022; // v132b: deriva contínua, ninguém fica parado
    return { x: clampN(x, 0.02, 0.98), y: clampN(y, 0.05, 0.95) };
  }
  function stepEnts(pt, ts) {
    var L = U.live, b = L.ball; L.press = L.press || {}; L.press2 = L.press2 || {};
    [0, 1].forEach(function (s) {
      var ip = insOf(s, 'press'), bp = progOf(s, b.x), hi = L.hiP && L.hiP.s === s && performance.now() < L.hiP.until;
      var on = b.team !== s && (ip > 0 || bp < 0.55 || hi), fe = on ? fieldEnts(s) : [];
      L.press[s] = on ? nearestTo(fe, b) : null;
      L.press2[s] = on && (ip === 2 || hi) && bp > 0.45 ? nearestTo(fe.filter(function (x) { return x !== L.press[s]; }), b) : null;
    });
    L.tsNow = ts; L.runT = L.runT || [0, 0];
    [0, 1].forEach(function (s) {
      if (b.team !== s || !b.own || L.script || L.kickUntil || ts < L.runT[s]) return;
      L.runT[s] = ts + rr(0.9, 1.9);
      var cs = fieldEnts(s).filter(function (x) { return x !== b.own && x.ln >= 2 && !x.run; }); if (!cs.length) return;
      var r = wpickE(cs, function (x) { return x.ln; }), up = progOf(s, r.x) < 0.85;
      r.run = { off: Math.random() < 0.06, t0: ts, dur: rr(1.6, 2.8), dp: up ? rr(0.1, 0.2) : -rr(0.03, 0.08), dy: (r.y < GY ? -1 : 1) * rr(0.04, 0.16) * (Math.random() < 0.3 ? -1 : 1) };
      if (r.run.dp > 0) ln2(r.x, r.y, absX(s, Math.min(0.95, progOf(s, r.x) + r.run.dp)), r.y + r.run.dy, s, 'rln');
    });
    Object.keys(L.ents).forEach(function (id) {
      var e = L.ents[id], tg = e.ovr ? offBound(e, e.ovr, ts) : teamTarget(e, ts), dx = tg.x - e.x, dy = tg.y - e.y, dm = Math.sqrt(dx * dx + dy * dy * FPX * FPX);
      var vmax = tg.sp || (e.gk ? 0.1 : 0.13), sp = Math.min(vmax, dm * 2.4), vx = 0, vy = 0;
      if (dm > 0.002) { vx = dx / dm * sp; vy = dy / dm * sp / FPX; }
      var k = Math.min(1, pt * 5); e.vx += (vx - e.vx) * k; e.vy += (vy - e.vy) * k;
      if (!okN(e.vx) || !okN(e.vy)) { e.vx = 0; e.vy = 0; e.ovr = null; }
      e.x = clampN(e.x + e.vx * pt, 0.01, 0.99); e.y = clampN(e.y + e.vy * pt, 0.03, 0.97);
    });
    sepEnts(pt);
    Object.keys(L.ents).forEach(function (id) { bound(L.ents[id]); });
  }
  // v60: os jogadores afastam-se uns dos outros enquanto se mexem (a distância conta em píxeis, por isso funciona no relvado baixo da horizontal)
  // v78: o GR não é empurrado (só os outros)
  function sepEnts(pt) {
    var L = U.live, d = $('#dots'); if (!d || !L.ents) return;
    // v131: separação em píxeis com a caixa real de cada jogador (círculo + o seu nome, por baixo ou por cima), a largura do nome de cada um
    // e 3 passagens por imagem; antes usava uma caixa média igual para todos e deixava nomes por cima de círculos vizinhos
    if (!L.psz || L.psz.n-- <= 0) {
      var dr0 = d.querySelector('.dt .dr'), dn0 = d.querySelector('.dt .dn'), lw = {}, mw = 0;
      Object.keys(L.dots).forEach(function (id) { var el = L.dots[id], n = el && el.lastChild; if (n) { lw[id] = n.offsetWidth; if (lw[id] > mw) mw = lw[id]; } });
      L.psz = { w: d.clientWidth || 300, h: d.clientHeight || 160, ox: d.offsetLeft || 0, oy: d.offsetTop || 0, n: 30, dw: Math.max(46, mw + 4), lh: (dn0 && dn0.offsetHeight) || 10, r: (dr0 && dr0.offsetWidth) || 22, lw: lw };
    }
    var P = L.psz, W = P.w, H = P.h, es = Object.keys(L.ents).map(function (k) { return L.ents[k]; }), b = L.ball, k = Math.min(0.7, pt * 24), lh = P.lh + 1, hr = P.r / 2;
    var shw = es.map(function (e) { return e.nm ? 1 : 0; }), hw = es.map(function (e, i) { return Math.max(P.r, shw[i] ? (P.lw[e.id] || 40) : 0) / 2 + 1; });
    for (var it = 0; it < 3; it++) for (var i = 0; i < es.length; i++) for (var j = i + 1; j < es.length; j++) {
      var A = es[i], B = es[j], dx = (B.x - A.x) * W, dy = (B.y - A.y) * H, ox = hw[i] + hw[j] - Math.abs(dx);
      if (ox <= 0) continue;
      var oy = dy >= 0 ? hr + (shw[i] && !A.up ? lh : 0) + hr + (shw[j] && B.up ? lh : 0) - dy : hr + (shw[j] && !B.up ? lh : 0) + hr + (shw[i] && A.up ? lh : 0) + dy;
      if (oy <= 0) continue;
      var wa = A.gk ? 0 : (b && b.own === A) ? 0.15 : 1, wb = B.gk ? 0 : (b && b.own === B) ? 0.15 : 1, wt = wa + wb; if (!wt) continue;
      if (oy <= ox * 1.4) { var my = oy * k / H, sy = dy > 0 || (dy === 0 && A.id < B.id) ? 1 : -1; A.y -= sy * my * wa / wt; B.y += sy * my * wb / wt; }
      else { var mx = ox * k / W, sx = dx > 0 || (dx === 0 && A.id < B.id) ? 1 : -1; A.x -= sx * mx * wa / wt; B.x += sx * mx * wb / wt; }
      A.x = clampN(A.x, 0.01, 0.99); B.x = clampN(B.x, 0.01, 0.99); A.y = clampN(A.y, 0.03, 0.97); B.y = clampN(B.y, 0.03, 0.97);
    }
  }
  // v131: o nome de cada jogador fica por baixo ou por cima do círculo, conforme tape menos (círculos vizinhos pesam 3, outros nomes 1), com histerese para não piscar
  function labelFlip() {
    var L = U.live; if (!L.psz || !L.ents) return; if ((L.lfN = (L.lfN || 0) + 1) % 6) return;
    var P = L.psz, W = P.w, H = P.h, lh = P.lh + 1, hr = P.r / 2, es = Object.keys(L.ents).map(function (k) { return L.ents[k]; });
    function hwOf(e) { return Math.max(P.r, P.lw[e.id] || 40) / 2; }
    function pen(A, up, uf) { // custo de pôr o nome de A em cima (up) ou em baixo
      var ax = A.x * W, ay = A.y * H, y0 = up ? ay - hr - lh : ay + hr, y1 = up ? ay - hr : ay + hr + lh, c = 0, hA = hwOf(A);
      for (var j = 0; j < es.length; j++) {
        var B = es[j]; if (B === A) continue; var bx = B.x * W, by = B.y * H, hB = hwOf(B);
        if (!B.nm) { if (Math.abs(ax - bx) < hA + P.r / 2 && by + hr > y0 && by - hr < y1) c += 3; continue; }
        if (Math.abs(ax - bx) < hA + P.r / 2 && by + hr > y0 && by - hr < y1) c += 3; // tapa o círculo de B
        var ly0 = B.up ? by - hr - lh : by + hr, ly1 = B.up ? by - hr : by + hr + lh;
        if (Math.abs(ax - bx) < hA + hB && ly1 > y0 && ly0 < y1) c += 1; // nome contra nome
      }
      return c;
    }
    var now = performance.now();
    es.forEach(function (e) {
      var el = L.dots[e.id]; if (!el || !e.nm) return; var cur = !!e.up, pc = pen(e, cur), po = pen(e, !cur);
      if (po < pc && (!e.upT || now - e.upT > 700)) { e.up = !cur; e.upT = now; el.classList.toggle('up', e.up); }
    });
  }
  function clockTxt(L) {
    var M = L.m; if (M.done) return 'Final'; if (M.pauseReq === 'ht') return 'Intervalo';
    var vt = Math.max(L.vt || 0, M.min), mm = Math.floor(vt), ss = Math.floor((vt - mm) * 60), s2 = (ss < 10 ? '0' : '') + ss;
    if (!M.half && mm >= 45) return '45+' + (mm - 45) + ':' + s2; if (mm >= 90) return '90+' + (mm - 90) + ':' + s2;
    return mm + ':' + s2;
  }
  function paintWorld() {
    var L = U.live, M = L.m, b = L.ball; if (!L.ents || !b) return;
    var nowT = performance.now();
    var PW = L.psz ? L.psz.w : 0, PH = L.psz ? L.psz.h : 0, PX = L.psz ? L.psz.ox : 0, PY = L.psz ? L.psz.oy : 0; // v131: posições por transform (sem layout em cada imagem); só a composição
    Object.keys(L.ents).forEach(function (id) {
      var e = L.ents[id], el = L.dots[id]; if (!el || !okN(e.x) || !okN(e.y)) return;
      if (PW) el.style.transform = 'translate3d(' + (e.x * PW).toFixed(1) + 'px,' + (e.y * PH).toFixed(1) + 'px,0) translate(-50%,-50%)'; else { el.style.left = (e.x * 100).toFixed(2) + '%'; el.style.top = (e.y * 100).toFixed(2) + '%'; }
      var hb = b.own === e; if (hb !== e.hb) { e.hb = hb; el.classList.toggle('hasb', hb); } if (hb) e.nmU = nowT + 1600; var nm = hb || (e.nmU && nowT < e.nmU) || el.classList.contains('hl'); if (nm !== !!e.nm) { e.nm = nm; el.classList.toggle('nm', nm); }
    });
    labelFlip();
    if (PW && (L.blkN = (L.blkN || 0) + 1) % 3 === 0) [0, 1].forEach(function (s) { // sombra de cada bloco de equipa
      var bk = $('#blk' + s); if (!bk) return; var x0 = 9, x1 = -9, y0 = 9, y1 = -9, n = 0;
      Object.keys(L.ents).forEach(function (id) { var e = L.ents[id]; if (e.s !== s || e.gk) return; n++; if (e.x < x0) x0 = e.x; if (e.x > x1) x1 = e.x; if (e.y < y0) y0 = e.y; if (e.y > y1) y1 = e.y; });
      if (!n) return; var pad = 0.04, w = (x1 - x0 + pad * 2) * PW, h = (y1 - y0 + pad * 2 * 1.6) * PH;
      bk.style.transform = 'translate3d(' + ((x0 - pad) * PW).toFixed(1) + 'px,' + ((y0 - pad * 1.6) * PH).toFixed(1) + 'px,0) scale(' + (w / 100).toFixed(3) + ',' + (h / 100).toFixed(3) + ')';
      var c = (L.kc && L.kc[s]) || '#fff'; if (bk.dataset.c !== c) { bk.dataset.c = c; bk.style.background = 'radial-gradient(ellipse at center,' + c + '2e,' + c + '12 70%,transparent 72%)'; }
    });
    var be = $('#ball'); if (be && okN(b.x) && okN(b.y)) { if (PW) be.style.transform = 'translate3d(' + (PX + b.x * PW).toFixed(1) + 'px,' + (PY + b.y * PH).toFixed(1) + 'px,0) translate(-50%,-50%) translateY(' + (-b.z * 14).toFixed(1) + 'px) scale(' + (1 + b.z * 0.9).toFixed(2) + ')'; else { be.style.left = (b.x * 100).toFixed(2) + '%'; be.style.top = (b.y * 100).toFixed(2) + '%'; be.style.transform = 'translate(-50%,-50%) translateY(' + (-b.z * 14).toFixed(1) + 'px) scale(' + (1 + b.z * 0.9).toFixed(2) + ')'; } }
    var mn = $('#mn'), tx = clockTxt(L), nw = performance.now(); if (mn && mn.textContent !== tx && (!L.ckT || nw - L.ckT > 200 || M.done)) { mn.textContent = tx; L.ckT = nw; } // v132b: o relógio muda no máx. 5×/s (a 60×/s obrigava a recalcular o estilo em cada imagem)
    var pg = $('#prog'); if (pg) { var vt = Math.max(L.vt || 0, M.min); pg.style.transform = 'scaleX(' + (Math.min(100, M.half ? 50 + (vt - 45) / 45 * 50 : vt / 45 * 50) / 100).toFixed(4) + ')'; }
  }
  // ---- lances narrados (fora das oportunidades): bola parada no sítio certo ----
  function restartAt(s, pt, who, hold) {
    var L = U.live, b = L.ball; if (!L.ents || !b || L.script) return;
    if (b.own) b.own.ovr = null; L.kickUntil = 0;
    launchPt({ x: clampN(pt.x, 0.01, 0.99), y: clampN(pt.y, 0.02, 0.98) }, 0.3 + eDist(b, pt) * 0.7, 0.15);
    b.team = s; b.fetch = who || null; L.nextDur = hold || 1.1; L.noOff = performance.now() + ((hold || 1.1) + 1.5) * 1000; // v270: lançamento lateral, pontapé de baliza e recomeços: sem fora de jogo
    if (who) who.ovr = { x: pt.x, y: pt.y, sp: 0.24 };
  }
  function giveTo(s, list, pt) { var L = U.live, b = L.ball, t = nearestTo(list.length ? list : fieldEnts(s), pt || b); if (!t || L.script) return; if (b.own === t) return; launch(t, 0.35 + eDist(b, t) * 1.2, 0.15); b.team = s; }
  function narrate(e) {
    var L = U.live; if (!L.ents || !L.ball || L.script) return;
    var s = e.s, t = e.t || '', b = L.ball, E = L.ents;
    if (s < 0 || s > 1) return;
    if (e.k === 'y' || e.k === 'r') { // falta de quem vê o cartão: livre para a outra equipa nesse sítio
      var fo = E[e.p], pt = fo ? { x: fo.x, y: fo.y } : { x: b.x, y: b.y }, vic = nearestTo(fieldEnts(1 - s), pt);
      if (vic) { vic.ovr = { x: pt.x + dirOf(1 - s) * 0.01, y: pt.y, sp: 0.25 }; }
      return restartAt(1 - s, pt, vic, 1.8);
    }
    if (e.k === 'i') { var ij = E[e.p]; if (ij) restartAt(1 - s, { x: ij.x, y: ij.y < 0.5 ? 0.02 : 0.98 }, null, 1.6); return; }
    if (e.k !== 'fl') return;
    if (/Pontapé de baliza/.test(t)) { var kp = keeperE(s); if (kp) restartAt(s, { x: absX(s, 0.045), y: GY + rr(-0.08, 0.08) }, kp, 0.9); return; }
    if (/Lançamento lateral/.test(t)) { var lp = { x: clampN(b.x, 0.1, 0.9), y: b.y < GY ? 0.02 : 0.98 }; return restartAt(s, lp, nearestTo(fieldEnts(s), lp), 1.3); }
    if (/Fora de jogo/.test(t)) { var op = { x: absX(1 - s, rr(0.2, 0.3)), y: clampN(b.y, 0.2, 0.8) }; return restartAt(1 - s, op, nearestTo(fieldEnts(1 - s).filter(function (x) { return x.ln === 1; }), op), 1.4); }
    if (/Falta no meio-campo/.test(t)) { var fp = { x: absX(s, rr(0.42, 0.56)), y: clampN(b.y, 0.2, 0.8) }; return restartAt(s, fp, nearestTo(fieldEnts(s), fp), 1.5); }
    if (/pressiona alto/.test(t)) { L.hiP = { s: s, until: performance.now() + 6000 }; return giveTo(1 - s, fieldEnts(1 - s).filter(function (x) { return x.ln === 1; }), { x: absX(1 - s, 0.2), y: GY }); }
    if (/meio-campo|pelo meio|mais bola/.test(t)) return giveTo(s, fieldEnts(s).filter(function (x) { return x.ln === 2 || (/pelo meio/.test(t) && x.ln === 1); }), { x: 0.5, y: GY });
  }
  // ---- jogadas construídas a partir dos eventos do motor ----
  function stepScript(pt) {
    var L = U.live, sc = L.script; if (!sc) return;
    sc.total += pt; var st = sc.steps[sc.i];
    if (sc.total > 26 || !st) return endScript();
    if (!st.on) { st.on = true; st.t = 0; if (st.go() === false) return endScript(); }
    st.t += pt; if (st.done()) sc.i++;
  }
  // tipo de lance pelo comentário: penálti, livre, cabeceamento, remate de longe, canto, cruzamento, contra-ataque, isolado, tabela, de costas
  function chKind(ch) {
    var k = ch.h || 'n', t = ch.t || '';
    if (k !== 'n') return k;
    return /Canto/.test(t) ? 'co' : /Livre/.test(t) ? 'fk' : /fora da área/.test(t) ? 'lg' : /Cruzamento/.test(t) ? 'cr' : /Contra-ataque/.test(t) ? 'ca' : /isolado/.test(t) ? 'th' : /tabela/.test(t) ? 'tb' : /de costas/.test(t) ? 'cs' : 'n';
  }
  // como acaba o remate, pelo comentário do resultado
  function outKind(out) {
    var t = out.t || '';
    if (out.k === 'g') return 'g'; if (out.k === 'sv') return 'sv';
    return /Ao poste/.test(t) ? 'post' : /por cima|Por cima/.test(t) ? 'over' : /Remate fraco/.test(t) ? 'weak' : /Cortado/.test(t) ? 'line' : 'wide';
  }
  function startScript(ch, out) {
    var L = U.live, E = L.ents, s = ch.s, sh = E[ch.p]; if (!sh || !L.ball || sh.gk) return false;
    var b = L.ball, kind = chKind(ch), res = out.k, ok2 = outKind(out), as = res === 'g' && out.q != null ? E[out.q] : null, kp = keeperE(1 - s), sid = Math.random() < 0.5 ? 0 : 1;
    var mates = fieldEnts(s).filter(function (x) { return x !== sh; }), defs = fieldEnts(1 - s);
    if (!kp || !mates.length) return false;
    var at = function (prog, y) { return { x: absX(s, prog), y: y }; };
    var mid = nearestTo(mates.filter(function (x) { return x.ln === 2 || x.ln === 3; }), b) || nearestTo(mates, b);
    var wingL = mates.filter(function (x) { return /^(W|M[LR]|D[LR]|AM[LR])/.test(x.slot); });
    var wing = as && as !== sh && as !== mid ? as : (wingL.filter(function (x) { return x !== mid; })[0] || mates.filter(function (x) { return x !== mid; })[0] || mid);
    var others = mates.filter(function (x) { return x !== mid && x !== wing; }).sort(function (a, c) { return c.ln - a.ln; });
    var side = wing.y < GY ? 0.06 : 0.94, steps = [], T = function (o) { steps.push(o); };
    var pass = function (from, to, dur, arc) { T({ go: function () { if (from) from.ovr = null; launch(to, dur, arc); }, done: function () { return !b.fl && b.own === to; } }); };
    var carry = function (e, pt, md) { T({ go: function () { e.ovr = { x: pt.x, y: pt.y, sp: 0.2 }; }, done: function () { return eDist(e, pt) < 0.025 || this.t > md; } }); };
    var wait = function (dur) { T({ go: function () {}, done: function () { return this.t >= dur; } }); };
    var run = function (e, pt, sp) { T({ go: function () { e.ovr = { x: pt.x, y: pt.y, sp: sp || 0.22 }; }, done: function () { return true; } }); };
    var boxRuns = function (n) { others.slice(0, n).forEach(function (o, i) { run(o, at(rr(0.84, 0.9), GY + [-0.14, 0.13, -0.03][i % 3] + rr(-0.03, 0.03)), 0.2); }); };
    // bola parada: a bola vai para o sítio e quem marca vai até lá (se demorar muito, aparece lá) antes de o lance continuar
    var place = function (pt, taker, hold) {
      var spot = { x: pt.x - dirOf(s) * 0.025, y: pt.y };
      T({ go: function () { if (b.own) b.own.ovr = null; launchPt(pt, 0.4 + eDist(b, pt) * 0.5, 0.15); taker.ovr = { x: spot.x, y: spot.y, sp: 0.34 }; }, done: function () { return !b.fl && this.t > hold && (eDist(taker, spot) < 0.03 || this.t > 3.2); } });
      T({ go: function () { if (eDist(taker, spot) > 0.03) { taker.x = spot.x; taker.y = spot.y; taker.vx = 0; taker.vy = 0; } }, done: function () { return true; } });
    };
    var shootAt = function () {
      var ty = ok2 === 'g' ? GY + rr(-0.05, 0.05) : ok2 === 'sv' || ok2 === 'weak' ? GY + rr(-0.05, 0.05) : ok2 === 'post' ? GP[sid] : ok2 === 'over' || ok2 === 'line' ? GY + rr(-0.04, 0.04) : (sid ? GP[1] + rr(0.03, 0.07) : GP[0] - rr(0.03, 0.07));
      T({ go: function () {
        sh.ovr = null; var gl = { x: absX(s, 1), y: ty }, dur = (kind === 'pen' ? 0.4 : 0.26) + eDist(sh, gl) * 0.8;
        kp.ovr = { x: absX(1 - s, 0.02), y: ok2 === 'sv' || ok2 === 'weak' ? ty : clampN(ty + (ty < GY ? 0.09 : -0.09), 0.4, 0.64), sp: 0.5 };
        if (ok2 === 'sv' || ok2 === 'weak') launch(kp, dur, 0.08);
        else if (ok2 === 'line') { var cl = nearestTo(defs, { x: absX(s, 0.97), y: ty }); if (cl) { cl.ovr = { x: absX(s, 0.97), y: ty, sp: 0.5 }; launch(cl, dur, 0.05); } else launch(kp, dur, 0.05); }
        else if (ok2 === 'post') launchPt({ x: absX(s, 0.995), y: ty }, dur, 0.05, function () { launchPt({ x: absX(s, 0.86), y: GY + (ty < GY ? -0.2 : 0.2) }, 0.5, 0.2); });
        else launchPt({ x: absX(s, ok2 === 'g' ? 1.014 : 1.03), y: ty }, dur, ok2 === 'over' ? 0.9 : kind === 'hd' ? 0.25 : 0.05);
      }, done: function () { return !b.fl; } });
    };
    // v79: o remate parte sempre de uma zona realista (área ou pouco fora; remates de longe e livres a ~25 m, nunca do meio-campo).
    // O rematador corre para o sítio do remate desde o início do lance, a bola é entregue nesse sítio (deliver) e, antes de rematar,
    // approach garante que ele está lá com a bola (se ainda estiver longe, conduz até lá; no limite aparece lá).
    var far = kind === 'lg' || kind === 'fk', minPg = far ? 0.72 : kind === 'pen' ? 0.85 : 0.82;
    var spot = kind === 'lg' ? at(rr(0.74, 0.79), GY + rr(-0.14, 0.14)) : kind === 'hd' || kind === 'cr' || kind === 'co' ? at(rr(0.88, 0.92), GY + rr(-0.08, 0.08)) : at(rr(0.85, 0.91), GY + rr(-0.1, 0.1));
    var snapTo = function (e, pt) { e.x = pt.x; e.y = pt.y; e.vx = 0; e.vy = 0; };
    var deliver = function (from, pt, arc, dur) {
      T({ go: function () { if (from) from.ovr = null; launchPt(pt, dur || (0.35 + eDist(b, pt) * 1.1), arc == null ? 0.15 : arc); sh.ovr = { x: pt.x, y: pt.y, sp: 0.3 }; }, done: function () { return !b.fl && (eDist(sh, pt) < 0.035 || this.t > 4.5); } });
      T({ go: function () { if (eDist(sh, pt) > 0.035) snapTo(sh, pt); setOwner(sh, true); }, done: function () { return true; } });
    };
    var approach = function () {
      T({ go: function () { if (b.own !== sh) setOwner(sh, true); if (progOf(s, sh.x) >= minPg && eDist(sh, spot) < 0.12) return; sh.ovr = { x: spot.x, y: spot.y, sp: 0.24 }; }, done: function () { return progOf(s, sh.x) >= minPg && (!sh.ovr || eDist(sh, spot) < 0.03) || this.t > 3; } });
      T({ go: function () { if (progOf(s, sh.x) < minPg) snapTo(sh, spot); sh.ovr = null; L.shots = L.shots || []; L.shots.push({ k: kind, pg: +progOf(s, sh.x).toFixed(3) }); }, done: function () { return true; } });
    };
    // posse inicial para quem vai construir o lance
    var startPos = kind === 'ca' ? at(rr(0.3, 0.4), clampN(mid.y, 0.25, 0.75)) : null;
    if (startPos) T({ go: function () { launchPt(startPos, 0.4, 0.1); mid.ovr = { x: startPos.x, y: startPos.y, sp: 0.35 }; }, done: function () { return !b.fl; } }), T({ go: function () { setOwner(mid, true); }, done: function () { return true; } });
    else if (kind !== 'pen' && kind !== 'fk' && kind !== 'co') T({ go: function () { launch(mid, 0.5, 0.1); }, done: function () { return !b.fl && b.own === mid; } });
    if (kind !== 'pen' && kind !== 'fk') run(sh, kind === 'lg' || kind === 'ca' ? at(Math.max(0.6, progOf(s, sh.x)), sh.y) : spot, 0.24);
    if (kind === 'pen') {
      var sp = at(0.891, GY); spot = { x: sp.x - dirOf(s) * 0.025, y: GY };
      T({ go: function () { L.pen = true; }, done: function () { return true; } });
      place(sp, sh, 1.0); run(kp, { x: absX(1 - s, 0.012), y: GY }, 0.3); wait(0.4);
      T({ go: function () { setOwner(sh, true); }, done: function () { return true; } }); approach(); shootAt();
    } else if (kind === 'fk') {
      var fp = at(rr(0.74, 0.8), rr(0.3, 0.72)), wl = defs.slice().sort(function (a, c) { return eDist(a, fp) - eDist(c, fp); }).slice(0, 3); spot = { x: fp.x - dirOf(s) * 0.025, y: fp.y };
      place(fp, sh, 0.6);
      T({ go: function () { var gx = absX(s, 0.995), k = 0.11 / Math.max(0.05, eDist(fp, { x: gx, y: GY })); wl.forEach(function (w, i) { w.ovr = { x: fp.x + (gx - fp.x) * k, y: fp.y + (GY - fp.y) * k + (i - 1) * 0.045, sp: 0.3 }; }); }, done: function () { return true; } });
      boxRuns(3); wait(0.8); T({ go: function () { setOwner(sh, true); }, done: function () { return true; } }); approach(); shootAt();
    } else if (kind === 'co') {
      var cp = at(0.995, side < 0.5 ? 0.02 : 0.98), tk = wing !== sh ? wing : mid;
      place(cp, tk, 0.4); boxRuns(3); wait(0.7);
      T({ go: function () { setOwner(tk, true); }, done: function () { return true; } });
      deliver(tk, spot, 1.0, 0.9); approach(); shootAt();
    } else if (kind === 'hd' || kind === 'cr') {
      if (wing !== mid) pass(mid, wing, 0.55, 0.15);
      boxRuns(2); carry(wing, at(0.9, side), 3.2); deliver(wing, spot, 1.0, 0.9); approach(); shootAt();
    } else if (kind === 'lg') {
      carry(mid, at(0.6, mid.y), 1.6); deliver(mid, at(0.68, GY + (spot.y - GY) * 0.6), 0.15); approach(); shootAt();
    } else if (kind === 'ca') {
      deliver(mid, at(0.66, GY + rr(-0.15, 0.15)), 0.35); approach(); shootAt();
    } else if (kind === 'th') {
      carry(mid, at(0.55, mid.y + (GY - mid.y) * 0.5), 1.4); deliver(mid, at(0.82, spot.y), 0.15); approach(); shootAt();
    } else if (kind === 'tb') {
      carry(mid, at(0.62, mid.y), 1.4); deliver(mid, at(0.76, GY + (sh.y - GY) * 0.5), 0.12); run(mid, at(0.8, clampN(mid.y, 0.25, 0.8)), 0.26);
      pass(sh, mid, 0.35, 0.08); deliver(mid, spot, 0.08); approach(); shootAt();
    } else if (kind === 'cs') {
      carry(mid, at(0.62, mid.y), 1.4); deliver(mid, spot, 0.15); wait(0.5); approach(); shootAt();
    } else {
      carry(mid, at(0.6, mid.y + (GY - mid.y) * 0.5), 1.8);
      var byl = wing !== mid && Math.random() < 0.5; // v79: metade das jogadas vai à linha e cruza
      if (wing !== mid) { pass(mid, wing, 0.5, 0.12); carry(wing, byl ? at(0.9, side) : at(0.8, GY + (wing.y - GY) * 0.7), byl ? 3.2 : 2.4); }
      boxRuns(byl ? 2 : 1); deliver(wing !== mid ? wing : mid, spot, byl ? 0.9 : 0.15, byl ? 0.85 : null); approach(); shootAt();
    }
    // depois do remate
    if (ok2 === 'wide' || ok2 === 'over') { wait(0.6); T({ go: function () { b.team = 1 - s; b.fetch = kp; launchPt({ x: absX(1 - s, 0.045), y: GY + rr(-0.08, 0.08) }, 0.6, 0.1); }, done: function () { return !b.fl; } }); }
    else if (ok2 === 'sv') { T({ go: function () { var df = nearestTo(defs.filter(function (x) { return x.ln === 1; }), kp) || nearestTo(defs, kp); if (df) launch(df, 0.5, 0.5); }, done: function () { return !b.fl; } }); }
    else if (ok2 === 'line') wait(0.3);
    else if (ok2 === 'post') wait(0.4);
    else if (res === 'g') wait(0.5); else wait(0.3);
    steps.forEach(function (st) { st.t = 0; });
    L.script = { steps: steps, i: 0, total: 0, out: res, scorer: sh, side: s, kind: kind };
    L.kickUntil = 0; b.team = s; b.fetch = null;
    return true;
  }
  function endScript() {
    var L = U.live, sc = L.script; if (!sc) return; L.script = null; L.pen = false;
    Object.keys(L.ents).forEach(function (id) { L.ents[id].ovr = null; });
    var b = L.ball;
    if (!b.fl && !b.own && sc.out !== 'g' && !b.fetch) { var k = keeperE(1 - sc.side); if (k) setOwner(k); }
    if (sc.out === 'g') { b.own = null; b.fl = null; L.kickUntil = performance.now() + 2000; L.kickTeam = 1 - sc.side; var e = sc.scorer; e.ovr = { x: absX(sc.side, 0.9), y: e.y < GY ? 0.06 : 0.94, sp: 0.24 }; L.celeb = e; }
    drawFeed(); drawCtl();
  }
  function endKick() {
    var L = U.live; L.kickUntil = 0; if (L.celeb) L.celeb.ovr = null; L.celeb = null;
    var b = L.ball; b.x = 0.5; b.y = GY; b.fl = null; b.z = 0; b.fetch = null;
    var t = nearestTo(fieldEnts(L.kickTeam == null ? 0 : L.kickTeam).filter(function (x) { return x.ln >= 3; }), { x: 0.5, y: GY }) || nearestTo(fieldEnts(L.kickTeam || 0), { x: 0.5, y: GY }); if (t) { t.x = 0.5 - dirOf(t.s) * 0.012; t.y = GY; setOwner(t); }
  }
  window.misterLive = function () { return U.live; }; // v78: usado pelos testes (tools/v78-jogo.js)
  function kickoffBall(team) {
    var L = U.live, b = L.ball; if (!b || !L.ents) return; b.x = 0.5; b.y = GY; b.fl = null; b.z = 0; b.fetch = null;
    var t = nearestTo(fieldEnts(team).filter(function (x) { return x.ln >= 3; }), { x: 0.5, y: GY }) || nearestTo(fieldEnts(team), { x: 0.5, y: GY }); if (t) { t.x = 0.5 - dirOf(t.s) * 0.012; t.y = GY; setOwner(t); }
  }
  function frame(t) {
    var L = U.live; if (!L || !L.run) return;
    L.raf = requestAnimationFrame(frame);
    var M = L.m, dt = L.lt ? Math.min(0.05, (t - L.lt) / 1000) : 0.016; L.lt = t;
    if (!$('#dots') || !L.ents || !L.ball) return;
    var ts = clampN(Math.sqrt(1000 / L.speed), 0.75, 2.8), pt = dt * ts;
    var P = U.perfOn ? pfBegin(L, t) : null, j1 = 0, j2 = 0, j3 = 0; // v136: diagnóstico de fluidez (toca 5 vezes no relógio do jogo)
    if (L.kickUntil && performance.now() >= L.kickUntil && !L.script) endKick();
    if (!L.script && !L.kickUntil) {
      L.vt = (L.vt == null ? M.min : L.vt) + dt * 1000 / L.speed;
      if (L.vt >= M.min + 1) { tick(); if (!L.run) return; L.vt = Math.min(L.vt, U.live.m.min + 0.999); }
    }
    if (P) j1 = performance.now();
    if (L.script) pt = dt * clampN(ts, 1.3, 1.8); // v135: lances mais vivos (antes 0,9–1,3×) // v78: lances narrados a uma velocidade que se consegue seguir (no Rápido iam a 2,2×)
    stepScript(pt); if (!U.live || !L.run) return;
    if (P) j2 = performance.now();
    stepBall(pt); stepEnts(pt, t / 1000); if (P) j3 = performance.now(); paintWorld();
    if (P) pfEnd(L, P, j1, j2, j3);
  }
  // ---- v136: diagnóstico de fluidez. Toca 5 vezes no relógio do jogo; no fim toca em "Copiar" e envia o texto ----
  function pfBegin(L, t) {
    var P = L.pf = L.pf || { d: [], slow: [], gaps: [], lt: [], j0: 0 }; P.j0 = performance.now();
    if (L.pfT) { var g = t - L.pfT; P.d.length < 30000 && P.d.push(g); if (g > 45 && P.gaps.length < 60) P.gaps.push({ g: Math.round(g), min: L.m.min, sc: !!L.script, kick: !!L.kickUntil, last: Math.round(P.last || 0), seg: P.lastSeg }); }
    L.pfT = t; return P;
  }
  function pfEnd(L, P, j1, j2, j3) {
    var j4 = performance.now(), tot = j4 - P.j0; P.last = tot;
    P.lastSeg = Math.round(j1 - P.j0) + '/' + Math.round(j2 - j1) + '/' + Math.round(j3 - j2) + '/' + Math.round(j4 - j3);
    if (tot > 14 && P.slow.length < 60) P.slow.push({ ms: Math.round(tot), min: L.m.min, sc: !!L.script, seg: P.lastSeg });
    if (!pfOv) pfOverlay();
  }
  var pfOv = null, pfTaps = [];
  function pfText() {
    var L = U.live, P = L && L.pf; if (!P) return 'Sem dados.';
    var d = P.d.slice().sort(function (a, b) { return a - b; }), q = function (p) { return d.length ? d[Math.min(d.length - 1, Math.floor(d.length * p))].toFixed(1) : '-'; }, c = function (x) { return d.filter(function (v) { return v > x; }).length; };
    var nav = navigator, o = ['Mister ' + APP_V + ' · relatório de fluidez', 'Aparelho: ' + nav.userAgent, 'Ecrã ' + screen.width + 'x' + screen.height + ' @' + (window.devicePixelRatio || 1) + ' · CPUs ' + (nav.hardwareConcurrency || '?') + ' · RAM ' + (nav.deviceMemory || '?') + ' GB · jogo ' + L.speed + ' ms/min',
      'Imagens ' + d.length + ' · tempo entre imagens p50/p95/p99 = ' + q(0.5) + '/' + q(0.95) + '/' + q(0.99) + ' ms · >33 ms: ' + c(33.4) + ' · >50 ms: ' + c(50) + ' · >100 ms: ' + c(100) + ' · >250 ms: ' + c(250),
      'Segmentos (ms) = relógio/lance/movimento/desenho'];
    o.push('Imagens com trabalho >14 ms:'); P.slow.slice(0, 25).forEach(function (x) { o.push('  ' + x.ms + ' ms · min ' + x.min + (x.sc ? ' · lance' : '') + ' · ' + x.seg); });
    o.push('Paragens >45 ms:'); P.gaps.slice(0, 30).forEach(function (x) { o.push('  ' + x.g + ' ms · min ' + x.min + (x.sc ? ' · lance' : '') + (x.kick ? ' · recomeço' : '') + ' · imagem anterior ' + x.last + ' ms · ' + x.seg); });
    o.push('Tarefas longas do browser (ms): ' + P.lt.slice(0, 40).join(', ')); return o.join('\n');
  }
  function pfOverlay() {
    pfOv = document.createElement('div'); pfOv.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:99999;background:#000c;color:#fff;font:11px/1.3 monospace;padding:6px 8px;border-radius:8px;max-width:70vw';
    pfOv.innerHTML = '<span id="pfs">a medir…</span> <button id="pfc" style="font:inherit;margin-left:6px">Copiar</button> <button id="pfx" style="font:inherit">✕</button>'; document.body.appendChild(pfOv);
    pfOv.querySelector('#pfc').onclick = function () { var t = pfText(); try { navigator.clipboard.writeText(t).then(function () { toast('Relatório copiado. Cola-o numa mensagem.'); }, function () { prompt('Copia este texto:', t); }); } catch (e) { prompt('Copia este texto:', t); } };
    pfOv.querySelector('#pfx').onclick = function () { U.perfOn = false; pfOv.remove(); pfOv = null; };
    try { new PerformanceObserver(function (l) { var P = U.live && U.live.pf; if (P) l.getEntries().forEach(function (e) { if (P.lt.length < 80) P.lt.push(Math.round(e.duration)); }); }).observe({ entryTypes: ['longtask'] }); } catch (e) { }
    setInterval(function () { var P = U.live && U.live.pf, el = document.getElementById('pfs'); if (!P || !el) return; var d = P.d.slice(-120).sort(function (a, b) { return a - b; }); el.textContent = 'p95 ' + (d.length ? d[Math.floor(d.length * 0.95)].toFixed(0) : '-') + ' ms · paragens ' + P.gaps.length; }, 1000);
  }
  document.addEventListener('click', function (e) {
    var m = e.target.closest && e.target.closest('#mn'); if (!m) return; var n = Date.now(); pfTaps = pfTaps.filter(function (x) { return n - x < 3000; }); pfTaps.push(n);
    if (pfTaps.length >= 5) { pfTaps = []; U.perfOn = !U.perfOn; if (U.live) U.live.pf = null; if (!U.perfOn && pfOv) { pfOv.remove(); pfOv = null; } toast(U.perfOn ? 'Diagnóstico de fluidez ligado. No fim do jogo toca em Copiar.' : 'Diagnóstico desligado.'); }
  });
  // v335: pré-carrega a arte do golo ao abrir o jogo em direto (rede lenta: a arte não aparece depois do nome)
  var goloPre = 0;
  function goloPreload() { if (goloPre) return; goloPre = 1; ['faiscas-camada', 'golo-dourado', 'golo-adversario-prata-vermelho', 'placa-marcador-dourada', 'placa-marcador-adversario', 'placa-assistente', 'icone-bola', 'icone-bota'].forEach(function (f) { try { new Image().src = 'golo/' + f + '.webp'; } catch (e) { } }); }
  function startLoop() {
    goloPreload(); var L = U.live; L.run = true; L.timer = true; L.lt = 0; if (window.MisterSom) MisterSom.crowd(true); if (L.raf) cancelAnimationFrame(L.raf);
    if (L.ball && L.ents && !L.ball.own && !L.ball.fl && !L.script) kickoffBall(L.needKick != null ? L.needKick : 0); L.needKick = null;
    L.raf = requestAnimationFrame(frame);
  }
  function stopLoop(L) { L = L || U.live; if (!L) return; if (window.MisterSom) MisterSom.crowd(false); L.run = false; L.timer = null; if (L.raf) cancelAnimationFrame(L.raf); L.raf = 0; }
  function flagDot(id, cls, badge, ms) {
    var el = U.live.dots && U.live.dots[id]; if (!el) return;
    el.classList.remove('hl'); void el.offsetWidth; el.classList.add('hl');
    if (badge) { el.dataset.b = badge; setTimeout(function () { if (el.dataset.b === badge) delete el.dataset.b; }, ms || 3000); }
    setTimeout(function () { el.classList.remove('hl'); }, 1600);
  }
  function bannerFor(M, e) {
    var k = KIND[e.k] || KIND.x, side = e.s >= 0 ? M.side[e.s].name : '';
    return { cls: 'b-' + e.k, ic: k[0], k: (k[1] ? k[1] + (e.k !== 'sb' && e.k !== 'fl' && side ? ' · ' + side : '') : side), x: e.t };
  }
  function drawFeed(first, upto) {
    var L = U.live, M = L.m, fd = $('#feed'); if (!fd) return;
    var end = upto == null ? M.log.length : upto, news = M.log.slice(L.shown || 0, end); L.shown = end;
    var shownSc = [0, 0]; M.log.slice(0, end).forEach(function (l) { if (l.k === 'g' && l.s >= 0) shownSc[l.s]++; });
    // v134: o comentário acrescenta só as linhas novas (antes reconstruía o registo todo, centenas de linhas com escudos, a cada lance: engasgos que cresciam ao longo do jogo)
    var rowH = function (l) { var mm = l.m > 90 ? '90+' + (l.m - 90) : l.m, k = KIND[l.k] || KIND.x; return '<div class="fe fe-' + l.k + ' ' + l.c + (l.s === 0 ? ' fh' : l.s === 1 ? ' fa' : '') + '"><span class="m">' + mm + '\'</span><span class="fcr">' + (l.s >= 0 ? crest(M.side[l.s], 15) : '') + '</span><span class="ic">' + k[0] + '</span><span class="tx">' + esc(l.t) + '</span></div>'; };
    if (!first && L.feedEl === fd && L.feedEnd != null && end >= L.feedEnd && fd.firstChild) {
      if (end > L.feedEnd) { fd.insertAdjacentHTML('afterbegin', M.log.slice(L.feedEnd, end).reverse().map(rowH).join('')); while (fd.children.length > 240) fd.lastChild.remove(); }
    } else fd.innerHTML = M.log.slice(Math.max(0, end - 240), end).reverse().map(rowH).join('');
    L.feedEl = fd; L.feedEnd = end;
    var sc = $('#sc'); sc.textContent = shownSc[0] + ' – ' + shownSc[1];
    $('#statl').innerHTML = statTxt(M);
    var imp = null, fill = null;
    news.forEach(function (e) { if (e.k === 'fl') fill = e; else imp = e; });
    if (!imp && first) { for (var i = M.log.length - 1; i >= 0; i--) if (M.log[i].k !== 'fl') { imp = M.log[i]; break; } }
    var ev = first ? null : (imp || fill);
    drawPitch(M);
    if (ev) {
      if (ev.k === 'ch' || ev.k === 'g' || ev.k === 'ms') flagDot(ev.p, 'hl', ev.k === 'g' ? '⚽' : '');
      if (ev.k === 'g' && ev.q != null) flagDot(ev.q, 'hl', '🅰');
      if (ev.k === 'sv') { flagDot(ev.q, 'hl', ''); flagDot(ev.p, 'hl', '🧤'); }
      else if (ev.k === 'y' || ev.k === 'r' || ev.k === 'i') flagDot(ev.p, 'hl', ev.k === 'y' ? '🟨' : ev.k === 'r' ? '🟥' : '🩹', 4000);
      else if (ev.k === 'sb') flagDot(ev.p, 'hl', '🔁', 3500);
    }
    drawRates(); drawGc(); drawSt();
    if (!first && window.MisterSom) { // v257: um som por lance (o mais importante primeiro); golo de/contra o clube do utilizador
      var has = function (k) { return news.filter(function (e) { return e.k === k; })[0]; }, ge = has('g');
      if (ge) MisterSom.play('goal', { against: !!(M.side[ge.s] && M.side[ge.s].human < 0 && ge.s >= 0 && M.side[1 - ge.s] && M.side[1 - ge.s].human >= 0) });
      else if (has('r')) MisterSom.play('red'); else if (has('y')) MisterSom.play('yellow'); else if (has('i')) MisterSom.play('inj');
      else if (has('sv')) MisterSom.play('save'); else if (has('ms')) MisterSom.play('miss'); else if (has('ch')) MisterSom.play('chance'); else if (has('sb')) MisterSom.play('sb'); }
    if (!first) news.forEach(function (e) {
      var sd = M.side[e.s]; if (!sd || sd.human < 0 || e.s < 0) return; var R = G.prizeRules(sd.id);
      if (e.k === 'g') { prizePop('⚽', 'Golo!', R.goal, 'win'); if (e.q != null) prizePop('🅰', 'Assistência', R.assist, 'win'); }
      else if (e.k === 'y') prizePop('🟨', 'Multa por amarelo', R.yel, 'loss');
      else if (e.k === 'r') prizePop('🟥', 'Multa por expulsão', R.red, 'loss');
    });
    if (imp) {
      var b = bannerFor(M, imp), ban = $('#ban');
      ban.className = 'ban ' + b.cls; $('#bi').textContent = b.ic; $('#bk').innerHTML = (imp.s >= 0 ? crest(M.side[imp.s], 14) + ' ' : '') + esc(b.k); $('#bx').textContent = b.x;
      if (!first) { void ban.offsetWidth; ban.classList.add('pop'); }
    }
    if (fill) { var cm = $('#cm'); cm.textContent = fill.m + "'  " + fill.t; cm.classList.remove('in'); void cm.offsetWidth; cm.classList.add('in'); }
    if (!first && news.some(function (e) { return e.k === 'g'; })) {
      var bm = $('#boom'), sbd = $('#sb'); goalAnim(M, news.filter(function (e) { return e.k === 'g'; }).pop());
      sbd.classList.remove('flash'); void sbd.offsetWidth; sbd.classList.add('flash');
    }
  }
  // v334: animação de golo sobre o relvado: «GOLO!» dourado com faíscas, marcador (⚽) e assistente (👟, só se houver). Só desenho; dura ~2,6 s, não apanha toques
  function goalAnim(M, e) {
    var bm = $('#boom'); if (!bm || !e) return;
    var P = S() && S().players || {}, nm = function (id) { var p = id != null && P[id]; return p ? esc(G.pname(p)) : ''; };
    var sd = M.side[e.s], against = !!(sd && sd.human < 0 && M.side[1 - e.s] && M.side[1 - e.s].human >= 0), sp = '';
    for (var i = 0; i < 30; i++) sp += '<i style="--a:' + Math.round(i * 360 / 30 + (i % 3) * 5) + 'deg;--d:' + (46 + (i * 37) % 50) + '%;--s:' + (4 + (i * 5) % 7) + 'px;--t:' + (i % 4) * .06 + 's"></i>';
    var a = nm(e.p), b = nm(e.q), ad = against ? 'adversario' : 'dourada';
    var L = U.live; bm.className = 'boom' + (against ? ' ag' : '');
    bm.innerHTML = '<div class="gw"><img class="gsp" src="golo/faiscas-camada.webp" alt="" draggable="false"><img class="gg" src="golo/' + (against ? 'golo-adversario-prata-vermelho' : 'golo-dourado') + '.webp" alt="" draggable="false">' +
      (a ? '<div class="gplk"><img class="pl" src="golo/placa-marcador-' + ad + '.webp" alt="" draggable="false"><img class="bl" src="golo/icone-bola.webp" alt="" draggable="false"><div class="gtx' + (a.length > 20 ? ' g3' : a.length > 14 ? ' g2' : '') + '"><span>' + a + '</span></div></div>' : '') +
      (a && b ? '<div class="gas"><img class="pl" src="golo/placa-assistente.webp" alt="" draggable="false"><img class="bt" src="golo/icone-bota.webp" alt="" draggable="false"><div class="gtx' + (b.length > 22 ? ' g3' : b.length > 16 ? ' g2' : '') + '"><span>' + b + '</span></div></div>' : '') + '</div>';
    void bm.offsetWidth; bm.classList.add('go'); if (L) L.gb = { cls: bm.className, html: bm.innerHTML, t0: Date.now() };
    clearTimeout(goalT); goalT = setTimeout(function () { var x = $('#boom'); if (x) x.classList.remove('go'); if (L) L.gb = null; }, 2600);
  }
  // v334: ao pausar o ecrã redesenha-se; a animação de golo em curso continua de onde ia
  var goalT = 0;
  function boomKeep() {
    var L = U.live, g = L && L.gb, el = Date.now() - (g ? g.t0 : 0);
    if (!g || el >= 2600) return '<div class="boom" id="boom" aria-hidden="true">GOLO!</div>';
    clearTimeout(goalT); goalT = setTimeout(function () { var x = $('#boom'); if (x) x.classList.remove('go'); L.gb = null; }, 2600 - el);
    return '<div class="' + g.cls + '" id="boom" aria-hidden="true" style="animation-delay:-' + (el / 1000).toFixed(2) + 's">' + g.html + '</div>';
  }
  // v72: separador Substituições (antes Notas): toca no nome de quem sai e escolhe na lista dos suplentes quem entra
  function rateRow(M, x, act, s, open) {
    var v = rtOf(M, x.p), inj = M.injP === x.p;
    return '<div class="sbr' + (open ? ' open' : '') + (inj ? ' inj' : '') + '" style="--f:' + Math.round(x.p.fit) + '">' + (act ? '<button class="sbo" data-act="subout" data-s="' + s + '" data-p="' + x.p.id + '" aria-expanded="' + !!open + '">' : '<div class="sbo">') +
      posTag(x.slot) + '<span class="pn">' + esc(G.pname(x.p)) + (inj ? ' 🚑' : '') + '</span><span class="pf" title="Condição física">⚡' + Math.round(x.p.fit) + '%</span><span class="rv ' + rtCls(v) + '">' + v.toFixed(1) + '</span>' + (act ? '<em aria-hidden="true">' + (open ? '▴' : '▾') + '</em></button>' : '</div>') + '</div>';
  }
  function benchList(M, s, outP) {
    var sl = M.on[s].filter(function (x) { return x.p === outP; })[0];
    var b = M.bench[s].slice().sort(function (a, c) { return sl ? G.eff(c, sl.slot) - G.eff(a, sl.slot) : c.ca - a.ca; });
    if (!b.length) return '<div class="sbin"><p class="nx-sub">Não há suplentes disponíveis.</p></div>';
    return '<div class="sbin" role="list"><p class="sbih">Quem entra para o lugar de <b>' + esc(G.pname(outP)) + '</b>' + (sl ? ' (' + sl.slot + ')' : '') + '?</p>' + b.map(function (p, i) {
      var e = sl ? Math.round(G.eff(p, sl.slot) / 2) : q(p);
      return '<button class="sbi" data-act="subin" data-s="' + s + '" data-p="' + p.id + '">' + posTag(p.pos) + '<span class="pn">' + esc(G.pname(p)) + (i === 0 ? ' <em title="Melhor opção">★</em>' : '') + '<small>' + p.age + ' anos · ⚡' + Math.round(p.fit) + '%</small></span><span class="rv rok" title="Qualidade nesta posição">' + e + '</span><b aria-hidden="true">🔁</b></button>';
    }).join('') + '</div>';
  }
  // v264: separador Marcadores (golos, assistências e cartões de cada equipa); a zona de substituições fica só com notas e trocas
  function drawGc(force) {
    var L = U.live, M = L.m, el = $('#gcw'); if (!el) return; if (!force && L.tab !== 'gc') return;
    // v272: Marcadores em linha do tempo: minutos ao centro, equipa da casa à esquerda e visitante à direita
    var P = S().players, nm = function (id) { var p = P[id]; return p ? esc(G.pname(p)) : '?'; };
    var evs = M.ev.filter(function (e) { return e.t === 'g' || e.t === 'y' || e.t === 'r'; }).map(function (e, i) { return { e: e, i: i }; }).sort(function (a, b) { return a.e.min - b.e.min || a.i - b.i; }).map(function (x) { return x.e; });
    var cnt = function (t, s) { return evs.filter(function (e) { return e.t === t && e.side === s; }).length; };
    var chip = function (ic, lb, t) { return '<div class="gcc"><span>' + ic + ' ' + lb + '</span><b>' + cnt(t, 0) + '<em>·</em>' + cnt(t, 1) + '</b></div>'; };
    var html = '<div class="gct"><div class="gtm">' + crest(M.side[0], 24) + '<span>' + esc(M.side[0].name) + '</span></div><div class="gres">' + cnt('g', 0) + '<i>–</i>' + cnt('g', 1) + '</div><div class="gtm a">' + crest(M.side[1], 24) + '<span>' + esc(M.side[1].name) + '</span></div></div>' +
      '<div class="gcchips">' + chip('⚽', 'Golos', 'g') + chip('<i class="gcd y"></i>', 'Amarelos', 'y') + chip('<i class="gcd r"></i>', 'Vermelhos', 'r') + '</div>';
    if (!evs.length) { el.innerHTML = html + '<p class="gcn">Ainda sem golos nem cartões.</p>'; return; }
    html += '<div class="gtl">' + evs.map(function (e) {
      var k = e.t === 'g' ? 'g' : e.t === 'y' ? 'y' : 'r', sub, ic;
      if (e.t === 'g') { ic = '<span class="gic">⚽</span>'; sub = e.how === 'pen' ? 'Penálti' : e.how === 'fk' ? 'Livre direto' : e.as != null ? 'Assist. ' + nm(e.as) : ''; }
      else if (e.t === 'y') { ic = '<span class="gcd y"></span>'; sub = 'Amarelo'; }
      else { ic = '<span class="gcd ' + (e.second ? 'yy' : 'r') + '"></span>'; sub = e.second ? '2.º amarelo · Expulso' : 'Vermelho · Expulso'; }
      var card = '<div class="gcx ' + (e.side === 0 ? 'h' : 'a') + '">' + ic + '<div><b>' + nm(e.p) + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div></div>';
      return '<div class="gev ' + k + '">' + (e.side === 0 ? card : '<span></span>') + '<span class="gmn">' + e.min + '\'</span>' + (e.side === 0 ? '<span></span>' : card) + '</div>';
    }).join('') + '</div>';
    el.innerHTML = html;
  }
  // v322: separador Estatísticas do jogo em direto. Tudo sai do que o motor já regista (M.stats, M.ev, M.log, M.rt, M.subsLeft); nada é gravado nem enviado ao servidor.
  // Por jogador (remates, à baliza, golos esperados, golos, assistências, defesas, nota) conta-se a partir do relato (M.log); funciona em qualquer jogo, também se acabou de terminar.
  function stNum(a, b, n, dec, pct, nohi) { var t = (a + b) || 1, f = function (v) { return pct ? Math.round(v / t * 100) + '%' : dec ? v.toFixed(dec) : v; }, w = nohi || a === b ? '' : a > b ? '0' : '1'; return '<div class="sx"><div class="sxh"><b' + (w === '0' ? ' class="win"' : '') + '>' + f(a) + '</b><span>' + n + '</span><b' + (w === '1' ? ' class="win"' : '') + '>' + f(b) + '</b></div><div class="sxb"><i style="width:' + (a / t * 100) + '%"></i></div></div>'; }
  function stPlayers(M, s) {
    var P = S().players, st = M.stats, px = st.px || {}, c = {};
    var get = function (id) { return c[id] || (c[id] = { sh: 0, on: 0, g: 0, a: 0, sv: 0, y: 0, r: 0 }); };
    M.log.forEach(function (l) {
      if (l.k === 'ch' && l.p != null) get(l.p).sh++;
      else if (l.k === 'g' && l.p != null) { get(l.p).on++; get(l.p).g++; if (l.q != null) get(l.q).a++; }
      else if (l.k === 'sv') { if (l.p != null) get(l.p).sv++; if (l.q != null) get(l.q).on++; }
    });
    M.ev.forEach(function (e) { if (e.t === 'y') get(e.p).y++; else if (e.t === 'r') get(e.p).r++; });
    var ids = Object.keys(M.played[s] || {}).map(Number), cur = {}; M.on[s].forEach(function (x) { if (x.p) cur[x.p.id] = 1; });
    var rows = ids.map(function (id) { var p = P[id]; if (!p) return null; var o = get(id); return { p: p, o: o, xg: px[id] || 0, rt: rtOf(M, p), on: !!cur[id] }; }).filter(Boolean);
    var pl = { GK: 0, DC: 1, DL: 1, DR: 1, HM: 2, MC: 2, ML: 2, MR: 2, AM: 3, WL: 3, WR: 3, ST: 4 };
    rows.sort(function (a, b) { return (b.on - a.on) || ((pl[a.p.pos] != null ? pl[a.p.pos] : 2) - (pl[b.p.pos] != null ? pl[b.p.pos] : 2)) || b.rt - a.rt; });
    return rows;
  }
  function stTable(M, s) {
    var rows = stPlayers(M, s);
    return '<section class="stt"><header class="sbh">' + crest(M.side[s], 20) + '<b class="grow">' + esc(M.side[s].name) + '</b></header>' +
      '<div class="str h"><span class="n">Jogador</span><span title="Remates">Rem</span><span title="Remates à baliza">Bal</span><span title="Golos esperados">xG</span><span title="Golos">G</span><span title="Assistências">A</span><span title="Defesas">Def</span><span title="Nota">Nota</span></div>' +
      rows.map(function (r) {
        var o = r.o, z = function (v, d) { return v ? (d ? v.toFixed(d) : v) : '<i>·</i>'; };
        return '<div class="str' + (r.on ? '' : ' off') + '"><span class="n">' + posTag(r.p.pos) + '<em>' + esc(G.pname(r.p)) + '</em>' + (o.y && !o.r ? '<i class="gcd y"></i>' : '') + (o.r ? '<i class="gcd r"></i>' : '') + (r.on ? '' : '<i class="stx" title="Fora do campo">↩</i>') + '</span><span>' + z(o.sh) + '</span><span>' + z(o.on) + '</span><span>' + z(r.xg, 2) + '</span><span class="' + (o.g ? 'hi' : '') + '">' + z(o.g) + '</span><span>' + z(o.a) + '</span><span>' + (r.p.pos === 'GK' ? z(o.sv) : '<i>·</i>') + '</span><span class="rv ' + rtCls(r.rt) + '">' + r.rt.toFixed(1) + '</span></div>';
      }).join('') + '</section>';
  }
  function drawSt(force) {
    var L = U.live, M = L.m, el = $('#stw'); if (!el) return; if (!force && L.tab !== 'st') return;
    var st = M.stats, xg = st.xg || [0, 0], big = st.big || [0, 0], cnt = function (t, s) { return M.ev.filter(function (e) { return e.t === t && e.side === s; }).length; };
    var sv = [0, 0]; M.log.forEach(function (l) { if (l.k === 'sv' && l.s >= 0) sv[l.s]++; });
    var avg = [0, 1].map(function (s) { var on = M.on[s].filter(function (x) { return x.p; }); return on.length ? on.reduce(function (a, x) { return a + rtOf(M, x.p); }, 0) / on.length : 0; });
    var kk = matchKits(M), mine = [0, 1].filter(function (s) { return ctl(M, s); }), vs = mine.length === 1;
    if (L.stSel == null) L.stSel = mine.length ? mine[0] : 0;
    var sel = L.stSel, btn = function (s) { return '<button class="' + (sel === s ? 'on' : '') + '" data-act="stside" data-s="' + s + '">' + crest(M.side[s], 16) + '<span>' + (vs ? (s === mine[0] ? 'Minha equipa' : 'Adversário') : esc(M.side[s].name)) + '</span></button>'; };
    el.style.setProperty('--ca', kk[0][0]); el.style.setProperty('--cb', kk[1][0]);
    // pares na mesma linha: xG/posse, remates/à baliza, ao lado/defesas, ocasiões/nota, amarelos/vermelhos
    var html = '<div class="stsum">' + stNum(xg[0], xg[1], 'Golos esperados', 2) + stNum(st.pos[0], st.pos[1], 'Posse', 0, true) + stNum(st.sh[0], st.sh[1], 'Remates') + stNum(st.on[0], st.on[1], 'À baliza') + stNum(st.sh[0] - st.on[0], st.sh[1] - st.on[1], 'Ao lado', 0, false, true) + stNum(sv[0], sv[1], 'Defesas') + stNum(big[0], big[1], 'Grandes ocasiões') + stNum(avg[0], avg[1], 'Nota média', 1) +
      stNum(cnt('y', 0), cnt('y', 1), 'Amarelos', 0, false, true) + stNum(cnt('r', 0), cnt('r', 1), 'Vermelhos', 0, false, true) + stNum(M.subsUsed[0].length, M.subsUsed[1].length, 'Substituições', 0, false, true) + '</div>' +
      '<p class="stnote"><b>xG</b> = golos esperados: a probabilidade de golo de cada remate, somada.</p>' +
      '';
    var order = vs ? [mine[0], 1 - mine[0]] : [0, 1];
    html += '<div class="stsw" role="group" aria-label="Equipa">' + btn(order[0]) + btn(order[1]) + '</div>' + stTable(M, sel) + '<p class="stnote">Bal = remates à baliza; Def = defesas do guarda-redes. O 2.º amarelo conta só como vermelho.</p>';
    el.innerHTML = html;
  }
  function drawRates(force) {
    var L = U.live, M = L.m, el = $('#rates'); if (!el) return; if (!force && L.tab !== 'rt') return; // v134: só desenha as notas com o separador aberto
    var mine = [0, 1].filter(function (s) { return ctl(M, s); }), html = '';
    mine.forEach(function (s) {
      var sel = L.sel[s] || {}, left = M.subsLeft[s], can = left > 0 && !M.done;
      var rows = M.on[s].filter(function (x) { return x.p; }).slice().sort(function (a, b) { return lineOf(a.slot) - lineOf(b.slot) || rtOf(M, a.p) - rtOf(M, b.p); });
      html += '<section class="sbw"><header class="sbh">' + crest(M.side[s], 20) + '<b class="grow">' + esc(M.side[s].name) + '</b>' + (M.done ? '<span class="nx-pill">Final</span>' : '<span class="nx-pill ' + (left ? 'on' : 'off') + '"><i></i>' + left + ' substituiç' + (left === 1 ? 'ão' : 'ões') + '</span>') + '</header>' +
        (can ? '<p class="sbtip">Toca no nome do jogador que sai para veres os suplentes.</p>' : !M.done ? '<p class="sbtip">Já usaste as 5 substituições.</p>' : '') +
        rows.map(function (x) { var open = can && sel.out === x.p.id; return rateRow(M, x, can, s, open) + (open ? benchList(M, s, x.p) : ''); }).join('') + '</section>';
    });
    [0, 1].filter(function (s) { return mine.indexOf(s) < 0; }).forEach(function (s) {
      var rows = M.on[s].filter(function (x) { return x.p; }).slice().sort(function (a, b) { return rtOf(M, b.p) - rtOf(M, a.p); });
      html += '<section class="sbw opp"><header class="sbh">' + crest(M.side[s], 20) + '<b class="grow">' + esc(M.side[s].name) + '</b><span class="nx-pill">Notas</span></header>' + rows.map(function (x) { return rateRow(M, x, false, s, false); }).join('') + '</section>';
    });
    el.innerHTML = html;
  }
  function doSub(s) {
    var L = U.live, M = L.m, sel = L.sel[s] || {}, out = S().players[sel.out], inn = S().players[sel.in];
    if (!out || !inn) return;
    if (M.sub(s, out, inn, M.min)) { if (M.injP === out) M.injP = null; L.sel[s] = {}; L.shown = M.log.length - 1; drawCtl(); drawFeed(); drawPitch(M); toast('Substituição feita: entra ' + G.pname(inn) + ', sai ' + G.pname(out) + '.'); }
  }
  function controlHTML(M, s) {
    var L = U.live, c = M.side[s], h = S().humans[c.human], sel = L.sel[s] || {}, col = COLORS[h.color % 8];
    var on = M.on[s].filter(function (x) { return x.p; });
    var outP = sel.out != null ? S().players[sel.out] : null, inP = sel.in != null ? S().players[sel.in] : null;
    var html = '<div class="ctl" style="border-color:' + col + '"><div class="row"><b style="color:' + col + '">' + esc(h.name) + '</b><span class="dim grow">' + esc(c.name) + '</span></div>' +
      '<div class="row" style="margin:6px 0"><select data-lform="' + s + '">' + Object.keys(G.FORMATIONS).filter(function (f) { var pre = M.form[s].split(' ')[0]; return M.f.yt ? f.split(' ')[0] === pre : f.indexOf('Fut') !== 0; }).map(function (f) { return '<option value="' + f + '"' + (f === M.form[s] ? ' selected' : '') + '>' + f.replace(/^Fut\d /, 'GR + ') + '</option>'; }).join('') + '</select>' +
      '<div class="seg wrap">' + Object.keys(G.MENT).map(function (k) { return '<button class="sm ' + (M.ment[s] === k ? 'on' : '') + '" data-act="lment" data-s="' + s + '" data-m="' + k + '">' + G.MENT[k].n + '</button>'; }).join('') + '</div></div>';
    html += '<div class="insl">' + Object.keys(G.INS).map(function (k) { var I = G.INS[k], cur = M.ins[s][k] == null ? 1 : M.ins[s][k]; return '<div class="inr"><span>' + I.n + '</span><div class="seg">' + I.o.map(function (o, v) { return '<button class="sm ' + (cur === v ? 'on' : '') + '" data-act="lins" data-s="' + s + '" data-k="' + k + '" data-v="' + v + '">' + o + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>';
    if (!M.done) html += '<div class="sbgo"><span class="grow">🔁 Substituições: <b>' + M.subsLeft[s] + '</b> restantes</span><button class="sm" data-act="mtab" data-t="rt">Fazer substituição ›</button></div>';
    return html + '</div>';
  }
  function drawCtl() {
    var L = U.live, M = L.m, el = $('#ctls'); if (!el) return;
    el.innerHTML = [0, 1].filter(function (s) { return ctl(M, s); }).map(function (s) { return controlHTML(M, s); }).join('');
  }
  function tick() {
    var L = U.live; if (!L || L.paused) return;
    var M = L.m;
    M.step();
    if (!M.pauseReq && !M.done && !L.script && !L.noadv && !L.adv) {
      for (var qs = 0; qs < 2; qs++) if (ctl(M, qs)) { var ad = M.advice(qs); if (ad) { L.adv = ad; L.advMin = M.min; var mxe = $('#mx'); if (mxe) mxe.insertAdjacentHTML('beforeend', advHTML(L)); break; } }
    }
    if (L.adv && !L.paused && M.min - L.advMin >= 6) { L.m.advNo = L.m.advNo || {}; L.m.advNo[L.adv.s + L.adv.key] = 1; L.adv = null; var ap = $('.advpop'); if (ap) ap.remove(); }
    if (M.pauseReq || M.done) {
      stopLoop(L); L.paused = true; L.vt = M.min;
      var why = M.pauseReq; M.pauseReq = null;
      if (why === 'ht') { L.tab = 'ct'; L.open = true; L.needKick = 1; } if (why === 'inj') { L.tab = 'rt'; L.open = true; }
      render(); if (M.done) autoEnd(L);
      if (window.MisterSom) { if (M.done) MisterSom.play('end'); else if (why === 'ht') MisterSom.play('ht'); }
      if (why === 'ht') toast('Intervalo! Podes mudar a tática e fazer substituições.');
      if (why === 'inj') toast('Jogador lesionado! Faz uma substituição.', true);
      return;
    }
    var news = M.log.slice(L.shown || 0), ci = -1;
    news.forEach(function (e, i) { if (e.k === 'ch' && ci < 0) ci = i; });
    if (ci >= 0 && L.speed > 120 && L.ents && !L.script) {
      var out = news.slice(ci + 1).filter(function (e) { return e.k === 'g' || e.k === 'sv' || e.k === 'ms'; })[0];
      if (out && startScript(news[ci], out)) { drawFeed(false, (L.shown || 0) + ci + 1); return; } // v78: o comentário do lance aparece quando a jogada começa; o resultado só no fim
    }
    news.forEach(function (e) { narrate(e); });
    drawFeed(); if (M.min % 6 === 0) drawCtl();
  }
  function play() { var L = U.live; if (window.MisterSom && (!L.started || L.needKick != null)) MisterSom.play('ko'); if (L.tab === 'ct' || L.needKick != null || L.open) { L.tab = 'ev'; L.open = false; var mx0 = $('#mx'); if (mx0) { mx0.dataset.tab = 'ev'; mx0.dataset.open = '0'; } } L.started = true; L.paused = false; if (!L.script) L.vt = L.m.min; startLoop(); render(); }
  function skipMatch() {
    var L = U.live, M = L.m; stopLoop(L); L.script = null; L.kickUntil = 0;
    var guard = 0;
    while (!M.done && guard++ < 300) { M.step(); if (M.pauseReq === 'inj') { M.forceSub(M.injSide, M.injP, M.min); M.injP = null; } M.pauseReq = null; }
    L.paused = true; L.vt = M.min; render(); autoEnd(L);
  }
  // v129: o resumo do jogo abre sozinho 1,6 s depois do apito final (o botão "Ver resumo" continua a servir se quiseres abrir antes)
  function autoEnd(L) {
    if (!L || L.endAuto || !L.m.done) return; L.endAuto = 1;
    setTimeout(function () { if (U.live === L && U.screen === 'match' && L.m.done && !(L.yt ? L.ytEnded : L.m.f.done) && !document.querySelector('.ov')) { L.ytEnded = 1; endMatch(); } }, 1600);
  }
  function prizePop(ic, t, amt, cls) {
    var box = document.getElementById('pzbox'); if (!box) { box = document.createElement('div'); box.id = 'pzbox'; box.className = 'pzbox'; document.body.appendChild(box); }
    var d = document.createElement('div'); d.className = 'pz ' + cls; d.innerHTML = '<span class="ic">' + ic + '</span><div><b>' + t + '</b><br><span class="amt">' + (amt >= 0 ? '+' : '−') + money(Math.abs(amt)) + '</span></div>';
    box.appendChild(d); setTimeout(function () { d.classList.add('out'); setTimeout(function () { d.remove(); }, 400); }, 2600);
  }
  // v77: animação das contas do fim do jogo (estilo nx-*): linhas a entrar uma a uma, contadores, total corrido com barra de receitas/despesas,
  // fecho do total com brilho e partículas subtis (sem emojis de moedas). Um toque em qualquer sítio salta; prefers-reduced-motion mostra logo tudo.
  var finTimers = [], finGen = 0;
  var FX_IC = { gate: '🎟️', hosp: '🥂', merch: '👕', goal: '⚽', assist: '🤝', mvp: '👑', clean: '🧤', win: '🏆', draw: '🤝', yel: '🟨', red: '🟥', heavy: '📉', dbl: '🎟️' };
  function sgn(v) { return (v >= 0 ? '+' : '−') + G.moneyX(Math.abs(v)); }
  function countTo(el, a, b, ms, fmt) {
    var g = finGen, t0 = null; fmt = fmt || sgn;
    function st(t) { if (g !== finGen) return; if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 4); el.textContent = fmt(Math.round(a + (b - a) * e)); if (k < 1) requestAnimationFrame(st); else el.textContent = fmt(b); }
    requestAnimationFrame(st);
  }
  function finSkip() {
    finTimers.forEach(clearTimeout); finTimers = []; finGen++;
    var box = document.getElementById('fin2'); if (!box) return; box.classList.add('skip'); box.classList.remove('anim');
    box.querySelectorAll('.amt').forEach(function (el) { el.textContent = sgn(+el.dataset.v); });
    box.querySelectorAll('.fx-r, .fx-seg, .fx-late').forEach(function (el) { el.classList.add('in'); });
    box.querySelectorAll('.fx-tot').forEach(function (el) { el.classList.add('in', 'done'); el.classList.remove('lock'); });
    box.querySelectorAll('.fx-bal b').forEach(function (el) { el.textContent = money(+el.dataset.to); });
    box.querySelectorAll('.fx-parts').forEach(function (el) { el.innerHTML = ''; });
    var sk = box.querySelector('.fskip'); if (sk) sk.remove();
  }
  function fxParts(tb, up) {
    var c = tb.querySelector('.fx-parts'); if (!c) return; var s = '';
    for (var i = 0; i < 16; i++) {
      var a = (Math.random() * 140 - 70), dx = (Math.random() * 2 - 1) * 90, dy = up ? -(30 + Math.random() * 60) : (20 + Math.random() * 30);
      s += '<i style="left:' + (50 + a * 0.6).toFixed(1) + '%;--dx:' + dx.toFixed(0) + 'px;--dy:' + dy.toFixed(0) + 'px;--s:' + (0.5 + Math.random() * 0.8).toFixed(2) + ';animation-delay:' + (Math.random() * 0.35).toFixed(2) + 's"></i>';
    }
    c.innerHTML = s; finTimers.push(setTimeout(function () { c.innerHTML = ''; }, 2200));
  }
  function finClk(f, c) {
    var L = f.clk && f.clk[c.id]; if (!L || !L.length) return '';
    return '<div class="finclk">' + L.map(function (x, i) { var p = S().players[x.p]; return '<div class="fck" style="animation-delay:' + (600 + i * 250) + 'ms"><span class="fcki">⏱️</span><span class="grow"><b>Relógio da Construção · 1 dia</b><small>' + esc(p ? G.pname(p) : '') + ' ' + (x.w === 'g' ? (x.n >= 4 ? 'marcou ' + x.n + ' golos' : 'fez um hat-trick') : 'fez ' + x.n + ' assistências') + '</small></span></div>'; }).join('') + '</div>';
  }
  function finPts(f, c) {
    var ep = f.ep || {}, ids = Object.keys(ep).filter(function (id) { var p = S().players[id]; return p && (p.club === c.id || p.own === c.id); }).sort(function (a, b) { return ep[b] - ep[a]; });
    return '<div class="finpts"><div class="fph">📈 Pontos de evolução</div>' + (ids.length ? '<div class="fpl">' + ids.map(function (id) { var p = S().players[id]; return '<div class="fpr">' + posTag(p.pos) + '<span class="grow">' + esc(G.pname(p)) + ' <span class="dim">' + p.age + ' a.</span></span><b class="win">+' + ep[id].toFixed(1) + '</b><span class="dim">' + 'total ' + (p.ypt || 0).toFixed(1) + '</span></div>'; }).join('') + '</div>' : '<div class="dim">Ninguém teve uma grande exibição neste jogo.</div>') + '</div>';
  }
  function financeModal(f, done) {
    var hs = Object.keys(f.fin || {}).map(function (k) { return { c: club(+k), mf: f.fin[k] }; });
    if (!hs.length) { done(); return; }
    var mv = f.mvp && S().players[f.mvp.id];
    var html = '<div class="ov fx-ov"><div class="modal wide fin2 nx-fin anim" id="fin2" data-stop="1"><div class="fh">' + crest(club(f.h), 34) + '<span class="fn">' + esc(club(f.h).name) + '</span><b class="fs">' + f.hg + ' – ' + f.ag + '</b><span class="fn">' + esc(club(f.a).name) + '</span>' + crest(club(f.a), 34) + '</div>' +
      '<div class="fx-sub">Resumo financeiro do jogo</div>' + (function () { var R = G.prizeRules(hs[0].c.id); return '<div class="fx-rule">Prémios da divisão: golo ' + G.moneyX(R.goal) + ' · assistência ' + G.moneyX(R.assist) + ' · vitória ' + G.moneyX(R.win) + ' · igual para todos os clubes da divisão</div>'; })() +
      (mv ? '<div class="mvpb"><span class="medal">👑</span><div><b>Homem do jogo: ' + esc(G.fullName(mv)) + '</b><br><span class="dim">' + cnC(club(mv.club), 14) + ' · nota ' + f.mvp.rt.toFixed(1) + '</span></div></div>' : '') +
      hs.map(function (x, ci) {
        var tot = x.mf.total + x.mf.gate, sum = x.mf.lines.reduce(function (a, l) { return a + Math.abs(l.amt); }, 0) || 1, inc = 0, exp = 0;
        x.mf.lines.forEach(function (l) { if (l.amt >= 0) inc += l.amt; else exp -= l.amt; });
        var rows = x.mf.lines.map(function (l, i) {
          var cls = l.amt >= 0 ? 'fx-pos' : 'fx-neg';
          return '<div class="fx-r ' + cls + (l.k === 'mvp' || l.k === 'dbl' ? ' gold' : '') + '" data-i="' + i + '"><i class="fx-ic">' + (FX_IC[l.k] || (l.amt >= 0 ? '＋' : '−')) + '</i><span class="fx-t">' + esc(String(l.txt).replace(/^(🏅|👑|🎟️)\s*/, '')) + '</span><b class="amt ' + (l.amt >= 0 ? 'win' : 'loss') + '" data-v="' + l.amt + '">' + sgn(0) + '</b></div>';
        }).join('');
        var segs = x.mf.lines.map(function (l, i) { return '<i class="fx-seg k-' + (l.amt < 0 ? 'neg' : l.inc ? 'inc' : l.k === 'mvp' || l.k === 'dbl' ? 'gold' : 'pos') + '" data-i="' + i + '" style="flex-grow:' + (Math.abs(l.amt) / sum * 1000).toFixed(0) + '"></i>'; }).join('');
        return '<div class="panel fin fx-card" data-ci="' + ci + '"><div class="fx-hd"><h3>' + cnC(x.c, 20) + '</h3><span class="fx-tag">' + x.mf.lines.length + ' movimento' + (x.mf.lines.length === 1 ? '' : 's') + '</span></div>' +
          '<div class="fx-rows">' + rows + '</div>' +
          '<div class="fx-tot ' + (tot >= 0 ? 'fx-pos' : 'fx-neg') + '"><div class="fx-tl"><small>Total do jogo</small><b class="amt fx-big ' + (tot >= 0 ? 'win' : 'loss') + '" data-v="' + tot + '" data-tot="1">' + sgn(0) + '</b><span class="fx-parts"></span></div>' +
          '<div class="fx-bar">' + segs + '</div>' +
          '<div class="fx-leg"><span><i class="k-pos"></i>Receitas ' + G.moneyX(inc) + '</span>' + (exp ? '<span><i class="k-neg"></i>Despesas ' + G.moneyX(exp) + '</span>' : '') + '<span class="grow"></span><span class="fx-bal">Saldo <b data-from="' + (x.mf.bal - tot) + '" data-to="' + x.mf.bal + '">' + money(x.mf.bal - tot) + '</b></span></div></div>' +
          '<div class="fx-late">' + finClk(f, x.c) + finPts(f, x.c) + '</div></div>';
      }).join('') + '<div class="row"><button class="fskip" data-act="finskip">Saltar animação</button><span class="grow"></span><button class="pri" data-act="finok">Continuar</button></div></div></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', html);
    var box = document.getElementById('fin2'), reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    finTimers.forEach(clearTimeout); finTimers = []; finGen++;
    if (reduce) { finSkip(); return; }
    // um toque no popup (fora dos botões) salta a animação
    box.addEventListener('pointerdown', function (e) { if (box.classList.contains('anim') && !(e.target.closest && e.target.closest('button'))) finSkip(); });
    var STEP = 420, t = mv ? 900 : 650;
    function at(ms, fn) { finTimers.push(setTimeout(fn, ms)); }
    hs.forEach(function (x, ci) {
      var card = box.querySelector('.fx-card[data-ci="' + ci + '"]'), tb = card.querySelector('.fx-tot'), big = tb.querySelector('.fx-big'), run = 0, tot = x.mf.total + x.mf.gate;
      at(t - 250, function () { tb.classList.add('in'); });
      x.mf.lines.forEach(function (l, i) {
        at(t, function () {
          var r = card.querySelector('.fx-r[data-i="' + i + '"]'), sg = card.querySelector('.fx-seg[data-i="' + i + '"]');
          r.classList.add('in'); if (sg) sg.classList.add('in');
          countTo(r.querySelector('.amt'), 0, l.amt, 560);
          var a = run; run += l.amt; countTo(big, a, run, 520);
          big.classList.remove('tick'); void big.offsetWidth; big.classList.add('tick');
          if (r.scrollIntoView && r.getBoundingClientRect().bottom > box.getBoundingClientRect().bottom - 70) r.scrollIntoView({ block: 'center', behavior: 'smooth' });
        });
        t += STEP;
      });
      t += 250;
      at(t, function () {
        tb.classList.add('lock'); countTo(big, run, tot, 300); if (tb.scrollIntoView && tb.getBoundingClientRect().bottom > box.getBoundingClientRect().bottom - 70) tb.scrollIntoView({ block: 'center', behavior: 'smooth' });
        at(320, function () { tb.classList.add('done'); if (tot > 0) fxParts(tb, true); var b = tb.querySelector('.fx-bal b'); countTo(b, +b.dataset.from, +b.dataset.to, 900, money); });
      });
      t += 1100;
      at(t, function () { var l = card.querySelector('.fx-late'); l.classList.add('in'); });
      t += 400;
    });
    at(t + 200, function () { box.classList.remove('anim'); var sk = box.querySelector('.fskip'); if (sk) sk.remove(); });
  }
  // v278: fim de jogo com emoção primeiro. VITÓRIA / EMPATE / DERROTA com cor e animação curta, golos em destaque,
  // homem do jogo e uma frase do treinador. As contas e os pontos de evolução ficam no botão «Contas e evolução» (financeModal).
  function resPhrase(o, gd, seed) {
    var P = {
      W: ['Grande exibição! A equipa esteve ao seu melhor nível.', 'Foi uma vitória merecida. Os rapazes deram tudo.', 'Três pontos de ouro. Vamos manter este ritmo!'],
      WB: ['Que exibição! Dominámos o jogo do princípio ao fim.', 'Goleada! A equipa jogou com confiança total.', 'Noite perfeita. Os adeptos foram a casa felizes.'],
      D: ['Um ponto que sabe a pouco, mas há que somar.', 'Equilibrado. Podíamos ter ganho, mas não perdemos.', 'Ficou tudo na mesma. Vamos trabalhar para a próxima.'],
      L: ['Não foi o nosso dia. Cabeça levantada e trabalho.', 'Dói perder, mas já estou a pensar no próximo jogo.', 'Falhámos. Vamos corrigir o que não esteve bem.'],
      LB: ['Um resultado duro. Temos de olhar para dentro e reagir.', 'Exibição para esquecer. Vai haver trabalho esta semana.', 'Assumo a responsabilidade. Isto não pode voltar a acontecer.']
    }, k = o === 'W' ? (gd >= 3 ? 'WB' : 'W') : o === 'L' ? (gd >= 3 ? 'LB' : 'L') : 'D';
    return P[k][seed % 3];
  }
  function resultScreen(M, next) {
    var f = M.f, me = [0, 1].filter(function (s) { return ctl(M, s); }), side = me.length === 1 ? me[0] : -1, gf, ga, o, tag, ic, pen = '';
    var g0 = M.score[0], g1 = M.score[1];
    if (side < 0) { o = 'N'; tag = 'FIM DO JOGO'; ic = '🏁'; gf = g0; ga = g1; }
    else {
      gf = M.score[side]; ga = M.score[1 - side]; o = gf > ga ? 'W' : gf < ga ? 'L' : 'D';
      if (o === 'D' && f.pw != null) { o = f.pw === M.side[side].id ? 'W' : 'L'; pen = 'Nos penáltis: ' + f.pt; }
      tag = o === 'W' ? 'VITÓRIA' : o === 'L' ? 'DERROTA' : 'EMPATE'; ic = o === 'W' ? '🏆' : o === 'L' ? '😞' : '🤝';
    }
    var P = S().players, evs = M.ev.filter(function (e) { return e.t === 'g'; }).sort(function (a, b) { return a.min - b.min; });
    var sc = function (s) {
      var by = {}, order = [];
      evs.filter(function (e) { return e.side === s; }).forEach(function (e) { var k = e.p; if (!by[k]) { by[k] = []; order.push(k); } by[k].push(e.min + '\'' + (e.how === 'pen' ? ' (p)' : '')); });
      return order.map(function (k) { var p = P[k]; return '<div class="rs-g"><span>⚽</span><b>' + (p ? esc(G.pname(p)) : '?') + '</b><em>' + by[k].join(' · ') + '</em></div>'; }).join('') || '<div class="rs-g none">—</div>';
    };
    var mv = f.mvp && P[f.mvp.id], cls = o === 'W' ? 'win' : o === 'L' ? 'loss' : o === 'D' ? 'draw' : 'neu';
    var conf = ''; if (o === 'W') { for (var i = 0; i < 24; i++) conf += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;--dx:' + ((Math.random() * 2 - 1) * 60).toFixed(0) + 'px;--d:' + (Math.random() * 0.9).toFixed(2) + 's;--h:' + (Math.random() * 360 | 0) + '"></i>'; }
    var phrase = side < 0 ? '' : resPhrase(o, gf - ga, (g0 * 7 + g1 * 3 + M.min + (f.w || 0)) | 0);
    // v288: dinheiro ganho no jogo (os mesmos valores do resumo financeiro) e pontos de treino (evolução) ganhos pelo teu clube
    var gain = '';
    if (side >= 0) {
      var mid = M.side[side].id, mfin = f.fin && f.fin[mid], ep = f.ep || {}, pts = 0;
      Object.keys(ep).forEach(function (id) { var q = P[id]; if (q && (q.club === mid || q.own === mid)) pts += ep[id]; });
      if (mfin) { var tg = mfin.total + mfin.gate; gain += '<span class="rs-gn ' + (tg > 0 ? 'win' : tg < 0 ? 'loss' : '') + '" title="Dinheiro ganho no jogo"><span aria-hidden="true">💶</span><small>Dinheiro</small><b>' + sgn(tg) + '</b></span>'; }
      gain += '<span class="rs-gn ' + (pts > 0 ? 'win' : '') + '" title="Pontos de treino ganhos no jogo"><span aria-hidden="true">📈</span><small><span class="lg">Treino</span><span class="sh">Trein.</span></small><b>+' + pts.toFixed(1).replace('.', ',') + '</b></span>';
    }
    var html = '<div class="ov res-ov"><div class="modal rsm ' + cls + '" id="rsm" data-stop="1" role="alertdialog" aria-label="' + tag + '">' + (conf ? '<div class="rs-conf" aria-hidden="true">' + conf + '</div>' : '') +
      '<div class="rs-ban"><span class="rs-ic" aria-hidden="true">' + ic + '</span><b>' + tag + '</b></div>' +
      '<div class="rs-score"><span class="rs-t">' + crest(M.side[0], 30) + '<span>' + esc(M.side[0].name) + '</span></span><b class="rs-n">' + g0 + ' – ' + g1 + '</b><span class="rs-t a"><span>' + esc(M.side[1].name) + '</span>' + crest(M.side[1], 30) + '</span></div>' +
      (pen ? '<div class="rs-pen">' + esc(pen) + '</div>' : '') +
      '<div class="rs-goals"><div class="rs-c">' + sc(0) + '</div><div class="rs-c a">' + sc(1) + '</div></div>' +
      '<div class="rs-ft">' + (mv ? '<div class="rs-mvp"><span aria-hidden="true">👑</span><div><small>Homem do jogo</small><b>' + esc(G.fullName(mv)) + '</b><em>nota ' + f.mvp.rt.toFixed(1) + '</em></div></div>' : '') +
      (phrase ? '<div class="rs-say"><span aria-hidden="true">🧑‍💼</span><q>' + phrase + '</q></div>' : '') + '</div>' +
      '<div class="row rs-bt"><button data-act="resfin">💰 Contas e evolução</button><span class="grow">' + gain + '</span><button class="pri" data-act="resok">Continuar</button></div></div></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', html); U.resNext = next;
  }
  function endMatch() {
    var L = U.live, M = L.m, box = document.getElementById('pzbox'); if (box) box.remove();
    if (L.yt) return wtEnd();
    if (M.f.done) return; // v65: um segundo toque em Continuar não volta a aplicar o resultado
    G.applyResult(M.f, M.result());
    if (!Object.keys(M.f.fin || {}).length) return financeModal(M.f, nextLive); // sem contas (ex.: jogos sem treinador humano a pagar): segue como antes
    resultScreen(M, function () { financeModal(M.f, nextLive); });
  }

  // ---------- resultados da semana ----------
  function epLine(f) {
    var ep = f.ep || {}, ids = Object.keys(ep).filter(function (id) { var p = S().players[id]; return p && (club(p.club).human >= 0 || (p.own >= 0 && club(p.own).human >= 0)); }).sort(function (a, b) { return ep[b] - ep[a]; });
    if (!ids.length) return '';
    return '<div class="epl">📈 <b>Pontos de evolução</b> (grandes exibições): ' + ids.map(function (id) { var p = S().players[id]; return '<a data-act="player" data-p="' + id + '">' + esc(G.pname(p)) + '</a> <b class="win">+' + ep[id].toFixed(1) + '</b> <span class="dim">(' + Math.floor(p.ypt || 0) + ')</span>'; }).join(' · ') + '</div>';
  }
  // v72: resultados da semana com o estilo nx-* (cabeçalho, cartões dos jogos, outros jogos, tabelas e botão fixo em baixo)
  function resultsScreen(app) {
    var R = U.weekRes, s = S(), mine = {}; s.humans.forEach(function (h) { mine[h.club] = 1; });
    var W = 0, D = 0, Lo = 0; R.fx.forEach(function (f) { [f.h, f.a].forEach(function (id) { if (!mine[id]) return; var gf = id === f.h ? f.hg : f.ag, ga = id === f.h ? f.ag : f.hg; if (gf > ga) W++; else if (gf < ga) Lo++; else D++; }); });
    var skip = R.to && R.to !== R.w + 1 && s.week !== 1;
    var html = '<div class="nxres"><div class="nx nx-res">' + nxHead('📺', 'Resultados', G.weekDate(R.season, R.w) + (skip ? ' · avançámos até ' + G.weekDate(s.season, s.week) + ' (semanas sem jogos vossos)' : ''), R.fx.length ? nxPill('<i></i>' + R.fx.length + ' jogo' + (R.fx.length > 1 ? 's' : '') + ' vosso' + (R.fx.length > 1 ? 's' : ''), 'on') : nxPill('Sem jogos vossos', 'info'),
      nxKpi('✅', 'Vitórias', W, W ? 'gold' : '') + nxKpi('➖', 'Empates', D) + nxKpi('❌', 'Derrotas', Lo, Lo ? 'bad' : ''));
    if (!R.fx.length) html += nxCard(nxEmpty('🌍', 'Semana sem jogos para os vossos clubes', 'O resto do mundo continuou a jogar!'), { d: 1 });
    R.fx.forEach(function (f, i) {
      var kp = kitPair(club(f.h), club(f.a)), hc = kp[0], ac = kp[1], me = mine[f.h] ? f.h : f.a, gf = me === f.h ? f.hg : f.ag, ga = me === f.h ? f.ag : f.hg, res = gf > ga ? ['Vitória', 'on'] : gf < ga ? ['Derrota', 'off'] : ['Empate', 'info'];
      var side = function (id) { var cc = club(id); return '<div class="nxt' + (mine[id] ? ' me' : '') + '">' + crest(cc, 46) + '<b class="nxn">' + esc(cc.name) + '</b></div>'; };
      var goals = (f.ev || []).filter(function (e) { return e[0] === 'g'; }).map(function (e) { var p = s.players[e[3]]; return '<span>⚽ ' + (p ? esc(G.pname(p)) : '?') + ' ' + e[2] + '\'</span>'; }).join('');
      var mv = f.mvp && s.players[f.mvp.id];
      html += '<section class="nx-card nx-next nx-rg" style="--d:' + (i + 1) + ';--ca:' + hc[0] + ';--cb:' + ac[0] + '"><header class="nx-ch"><h3><i aria-hidden="true">🏆</i>' + esc(G.compName(f)) + '</h3>' + nxPill(res[0], res[1]) + '</header>' +
        '<div class="nxg">' + side(f.h) + '<div class="nxc"><span class="nxv nxsc">' + f.hg + ' – ' + f.ag + '</span>' + (f.pt ? '<span class="nxd">pen. ' + esc(String(f.pt)) + '</span>' : '') + '</div>' + side(f.a) + '</div>' +
        (goals ? '<div class="nx-goals">' + goals + '</div>' : '') +
        (mv ? '<div class="nx-lis">' + nxLi('👑', 'Homem do jogo: <b>' + esc(G.pname(mv)) + '</b><small>' + esc(club(mv.club).name) + ' · nota ' + f.mvp.rt.toFixed(1) + '</small>', { act: ' data-act="player" data-p="' + mv.id + '"', cls: 'me' }) + '</div>' : '') + epLine(f) + '</section>';
    });
    var oth = (R.others || []).filter(function (f) { return f.done; }), og = {}, d = R.fx.length + 1, cards = [];
    oth.forEach(function (f) { var k = f.comp + '|' + (f.g == null ? '' : f.g); (og[k] = og[k] || []).push(f); });
    Object.keys(og).forEach(function (k) {
      var l = og[k], f0 = l[0], L0 = s.leagues[f0.comp], gn = L0 && L0.groupNames && f0.g != null ? ' · ' + L0.groupNames[f0.g] : '';
      cards.push(nxCard('<div class="nx-ogs">' + l.map(function (f) {
        return '<div class="nx-og"><span class="h">' + esc(club(f.h).name) + '</span>' + crest(club(f.h), 16) + '<b>' + f.hg + ' – ' + f.ag + '</b>' + crest(club(f.a), 16) + '<span>' + esc(club(f.a).name) + '</span>' + (f.pt ? '<small>pen. ' + esc(String(f.pt)) + '</small>' : '') + '</div>';
      }).join('') + '</div>', { t: 'Outros jogos · ' + esc(G.compName(f0)) + esc(gn), ic: '⚽', d: d++ }));
    });
    var lgs = {}; s.humans.forEach(function (h) { var c = club(h.club); lgs[c.lg + '|' + c.grp] = 1; });
    Object.keys(lgs).forEach(function (k) {
      var parts = k.split('|'), L = s.leagues[parts[0]];
      cards.push(nxCard(tableHTML(parts[0], +parts[1], L), { t: esc(L.name) + (L.groupNames ? ' · ' + esc(L.groupNames[+parts[1]]) : ''), ic: '📊', d: d++, cls: 'nx-tblc' }));
    });
    if (cards.length) html += '<div class="nx-cols">' + cards.join('') + '</div>';
    if (s.week === 1 && s.hist.length && s.hist[s.hist.length - 1].s === R.season) {
      var hh = s.hist[s.hist.length - 1];
      html += nxCard('<div class="nx-lis">' + hh.champs.filter(function (c, i) { return i < 30; }).map(function (c) { return nxLi('🏆', esc(c.lg) + '<small>' + esc(c.c) + '</small>', {}); }).join('') + nxLi('⭐', 'Grande Taça Europeia<small>' + esc(hh.cl) + '</small>', { cls: 'me' }) + '</div>', { t: 'Fim da época ' + hh.s + '/' + String(hh.s + 1).slice(2), ic: '🏆', d: d++, cls: 'hot' });
    }
    html += '</div><div class="nx-resbar"><button class="pri" data-act="aftres">Continuar ▶</button></div></div>';
    app.innerHTML = html;
  }

  // ---------- ligações automáticas: jogadores, clubes e competições ----------
  var LK = { key: '', clubRe: null, clubMap: null, plMap: null };
  var LK_SKIP = '.msg,A,BUTTON,SELECT,OPTION,TEXTAREA,INPUT,SCRIPT,STYLE,SVG,.lk,#mx,.fin2,.toast,.top2,.rail2,.bnav,.sheet2,.t-id,.nolk,.stb,.pzbox,.ban,h1';
  function lkBuild() {
    var s = S(); if (!s) return false;
    var key = s.season + ':' + s.turn + ':' + s.week + ':' + s.clubs.length + ':' + (s._pn || 0);
    if (LK.key === key && LK.clubRe) return true;
    var names = {}, add = function (n, kind, id) { if (n && n.length > 2 && !names[n]) names[n] = { kind: kind, id: id }; };
    s.clubs.forEach(function (c) { add(c.name, 'c', c.id); });
    Object.keys(s.leagues).forEach(function (k) { add(s.leagues[k].name, 'L', k); });
    Object.keys(s.cups || {}).forEach(function (k) { add(s.cups[k].name, 'C', k); });
    add('Grande Taça Europeia', 'C', 'CL'); ['EL', 'ECL'].forEach(function (k) { if (G.EU_CFG[k]) add(G.EU_CFG[k].name, 'C', k); });
    ['Supertaça Continental', 'Taça Dois Continentes', 'Taça Planetária de Clubes', 'Campeonato do Mundo', 'Campeonato da Europa', 'Taça das Nações'].forEach(function (n) { add(n, 'C', 'INTL'); });
    var list = Object.keys(names).sort(function (a, b) { return b.length - a.length; });
    var esc_ = function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
    try { LK.clubRe = new RegExp('(?<![\\p{L}\\p{N}])(' + list.map(esc_).join('|') + ')(?![\\p{L}\\p{N}])', 'gu'); } catch (e) { LK.clubRe = /$^/g; }
    LK.clubMap = names; LK.plMap = {}; var mineC = s.humans[s.turn] ? s.humans[s.turn].club : -1;
    for (var k in s.players) { var p = s.players[k]; if (p.club < 0 && p.age > 40) continue; [G.fullName(p), G.pname(p)].forEach(function (n) { if (!n || n.indexOf(' ') < 0) return; var o = LK.plMap[n] != null ? s.players[LK.plMap[n]] : null; if (!o || (mineC >= 0 && p.club === mineC && o.club !== mineC) || (o.club !== mineC && p.club >= 0 && o.club < 0)) LK.plMap[n] = p.id; }); }
    LK.key = key; return true;
  }
  function lkPlayers(text) {
    // devolve [{i, len, id}] de nomes de jogadores conhecidos (2 a 5 palavras)
    var out = [], toks = [], re = /[\p{L}][\p{L}'’.\-]*/gu, m;
    while ((m = re.exec(text))) toks.push({ s: m[0], i: m.index });
    for (var i = 0; i < toks.length; i++) {
      if (!/^[\p{Lu}]/u.test(toks[i].s)) continue;
      for (var n = Math.min(5, toks.length - i); n >= 2; n--) {
        var parts = toks.slice(i, i + n), ok = true;
        for (var j = 0; j < n - 1; j++) if (parts[j].i + parts[j].s.length + 1 !== parts[j + 1].i) { ok = false; break; }
        if (!ok) continue;
        var str = parts.map(function (x) { return x.s; }).join(' '), last = parts[n - 1], cand = [str];
        if (/\.$/.test(last.s) && n >= 2) cand.push(str.slice(0, -1));
        for (var c = 0; c < cand.length; c++) { var id = LK.plMap[cand[c]]; if (id != null) { out.push({ i: parts[0].i, len: cand[c].length, id: id }); i += n - 1; n = 0; break; } }
        if (n === 0) break;
      }
    }
    return out;
  }
  function lkNode(node) {
    var text = node.nodeValue; if (!text || text.length < 4 || !/[\p{Lu}]/u.test(text)) return;
    var hits = [], m; LK.clubRe.lastIndex = 0;
    while ((m = LK.clubRe.exec(text))) { var info = LK.clubMap[m[1]]; hits.push({ i: m.index, len: m[1].length, k: info.kind, id: info.id }); }
    var inPl = node.parentElement && node.parentElement.closest('[data-act="player"]');
    (inPl ? [] : lkPlayers(text)).forEach(function (h) { if (!hits.some(function (x) { return h.i < x.i + x.len && x.i < h.i + h.len; })) hits.push({ i: h.i, len: h.len, k: 'p', id: h.id }); });
    if (!hits.length) return;
    hits.sort(function (a, b) { return a.i - b.i; });
    var frag = document.createDocumentFragment(), pos = 0;
    hits.forEach(function (h) {
      if (h.i < pos) return;
      if (h.i > pos) frag.appendChild(document.createTextNode(text.slice(pos, h.i)));
      var a = document.createElement('span'); a.className = 'lk lk-' + h.k;
      var ysuf = h.k === 'c' ? /^ (Juniores|Juvenis|Iniciados|Infantis)(?![\p{L}])/u.exec(text.slice(h.i + h.len)) : null; // v318: «Clube Juniores» liga ao plantel jovem
      if (ysuf) { var ye = ['Infantis', 'Iniciados', 'Juvenis', 'Juniores'].indexOf(ysuf[1]); a.dataset.act = 'goyclub'; a.dataset.c = h.id; a.dataset.e = ye; h.len += ysuf[0].length; } else
      if (h.k === 'p') { a.dataset.act = 'player'; a.dataset.p = h.id; } else if (h.k === 'c') { a.dataset.act = 'goclub'; a.dataset.c = h.id; } else { a.dataset.act = 'gocomp'; a.dataset.k = h.k + ':' + h.id; }
      a.textContent = text.substr(h.i, h.len); a.setAttribute('role', 'link'); a.tabIndex = 0; frag.appendChild(a); pos = h.i + h.len;
    });
    if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
    node.parentNode.replaceChild(frag, node);
  }
  function lkScan(root) {
    if (!S() || !lkBuild()) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentElement; return !p || p.closest(LK_SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } }), nodes = [], n;
    while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(lkNode);
  }
  var lkQ = [], lkT = 0;
  new MutationObserver(function (ms) {
    ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && !(n.classList && n.classList.contains('lk')) && !(n.closest && n.closest('.lk'))) lkQ.push(n); }); });
    if (lkQ.length && !lkT) lkT = setTimeout(function () { lkT = 0; var q = lkQ.splice(0); q.forEach(function (n) { if (document.body.contains(n)) { try { lkScan(n); } catch (e) { } } }); }, 30);
  }).observe(document.body, { childList: true, subtree: true });
  function goClub(id) {
    var c = club(id); if (!c) return; closeOv(); U.screen = 'game';
    if (c.id === myClub().id) return gotoTab('club');
    U.brEsc = null; U.brLg = c.lg; U.brClub = c.id; gotoTab('browse');
  }
  function goYClub(id, e) {
    var c = club(id); if (!c) return; closeOv(); U.screen = 'game';
    U.brEsc = e == null || isNaN(e) ? G.JUN : e; U.brLg = c.lg; U.brClub = c.id; gotoTab('browse');
  }
  // v318: nome do adversário nos torneios jovens: a equipa do escalão (liga ao plantel jovem, não ao principal)
  function yOpp(c, e) { var n = typeof c === 'object' ? c.name : String(c), id = typeof c === 'object' ? c.id : null; return (id != null ? '<a data-act="goyclub" data-c="' + id + '" data-e="' + (e == null ? G.JUN : e) + '">' : '') + esc(n) + ' ' + esc(G.ESC[e == null ? G.JUN : e].n) + (id != null ? '</a>' : ''); }
  function goComp(k) {
    var a = k.split(':'), kind = a[0], id = a.slice(1).join(':'); closeOv(); U.screen = 'game';
    if (kind === 'L') { U.lgSel = id; U.grpSel = null; U.resWeek = null; gotoTab('tables'); }
    else { U.cupSel = id; gotoTab('cups'); }
  }

  // ---------- eventos ----------
  document.addEventListener('input', function (e) {
    if (e.target.dataset && e.target.dataset.skr) { var sk = e.target.dataset.skr, sv = +e.target.value; U.skd = U.skd || {}; var was = Object.keys(U.skd).some(function (k) { return U.skd[k] !== G.skVal(H(), k); }); U.skd[sk] = sv; skLive(sk, sv); var now = Object.keys(U.skd).some(function (k) { return U.skd[k] !== G.skVal(H(), k); }); if (was !== now) rerender(); return; }
    if (e.target.id === 'feein') { var v = +e.target.value; var s = document.getElementById('feeshow'); if (s) s.textContent = money(v); }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.lform != null) { U.live.m.setForm(+t.dataset.lform, t.value); render(); }
  });

  document.addEventListener('change', function (e) {
    var t = e.target, v;
    if (t.dataset.edp != null) { var p = S().players[ED().pid]; if (!p) return; edApplyP(p, t.dataset.edp, t.type === 'checkbox' ? t.checked : t.value); autosaveSoon(); rerender(); }
    else if (t.dataset.edc != null) {
      var c = club(ED().ccid), k = t.dataset.edc; v = t.value;
      if (k === 'name') { v = v.trim(); if (v) c.name = v; } else if (k === 'rep') c.rep = clamp(v, 1, 100); else if (k === 'cap') c.cap = Math.max(500, Math.round(+v || 0));
      else if (k === 'bal') c.bal = Math.round(+v || 0); else if (k === 'tv') c.tv = Math.max(0, Math.round(+v || 0));
      else if (k === 'c1' || k === 'c2') { var cur = clubColors(c).slice(); cur[k === 'c1' ? 0 : 1] = v; c.col = cur; }
      autosaveSoon(); rerender();
    }
    else if (t.dataset.edh != null) {
      var a = t.dataset.edh.split('|'), h = S().humans[+a[0]];
      if (a[1] === 'name') { if (G.badName(t.value)) toast('Esse nome não é permitido. Escolhe outro.', true); else if (t.value.trim()) h.name = t.value.trim(); } else if (a[1] === 'color') h.color = +t.value;
      else if (a[1] === 'club') { if (!G.changeClub(+a[0], +t.value)) toast('Esse clube já tem treinador.', true); }
      autosaveSoon(); rerender();
    }
    else if (t.dataset.edl != null) { var b = t.dataset.edl.split('|'); if (t.value.trim()) { if (b[0] === 'L') S().leagues[b[1]].name = t.value.trim(); else S().cups[b[1]].name = t.value.trim(); } autosaveSoon(); rerender(); }
    else if (t.dataset.edf != null) { var d2 = t.dataset.edf.split('|'), f = S().fx[+d2[0]]; f[d2[1]] = Math.round(clamp(t.value, 0, 30)); autosaveSoon(); rerender(); }
  });
  // ---------- ordenar tabelas ao clicar nos cabeçalhos ----------
  function cellNum(td) {
    var v = td.getAttribute('data-v'); if (v != null && v !== '' && !isNaN(+v)) return +v;
    var s = (td.textContent || '').replace(/ /g, ' ').trim(); if (!s || s === '—' || s === '-') return null;
    var m = s.match(/-?\d+(?:[ .]\d{3})*(?:,\d+)?|-?\d+(?:\.\d+)?/); if (!m) return null;
    var n = parseFloat(m[0].replace(/[ .](?=\d{3})/g, '').replace(',', '.')); if (isNaN(n)) return null;
    if (/M\s?€|\dM\b/.test(s)) n *= 1e6; else if (/mil\s?€|\dk\b/i.test(s)) n *= 1e3;
    return n;
  }
  // v72: a ordenação escolhida fica guardada por menu e por tabela (U.thSort) e volta a ser aplicada quando o menu é desenhado de novo
  function thKey(hr) { return U.tab + '|' + Array.prototype.map.call(hr.cells, function (c) { return (c.textContent || '').replace(/[▲▼]/g, '').trim(); }).join(','); }
  function thRestore(root) {
    var T = U.thSort; if (!T || !root) return;
    root.querySelectorAll('table:not(.nosort)').forEach(function (tb) {
      var hr = tb.querySelector('tr'); if (!hr || !hr.querySelector('th')) return;
      var k = T[thKey(hr)]; if (!k) return;
      var th = hr.cells[k[0]]; if (th && th.tagName === 'TH' && !th.dataset.act) sortTbl(th, k[1]);
    });
  }
  document.addEventListener('click', function (e) {
    var th = e.target.closest && e.target.closest('th'); if (!th || th.closest('.nosort,#mx') || th.dataset.act) return;
    var tb = th.closest('table'); if (!tb) return;
    var dir = th.getAttribute('data-sd') === 'a' ? 'd' : 'a';
    if (sortTbl(th, dir)) {
      var hr = th.parentElement, ci = Array.prototype.indexOf.call(hr.cells, th);
      U.thSort = U.thSort || {}; U.thSort[thKey(hr)] = [ci, dir]; uiSave();
      e.stopPropagation();
    }
  }, true);
  function sortTbl(th, dir) {
    var tb = th.closest('table'); if (!tb) return false;
    var hr = th.parentElement, rows = Array.prototype.filter.call(tb.rows, function (r) { return r !== hr && r.querySelector('td') && !r.querySelector('th') && !r.classList.contains('actrow'); });
    if (rows.length < 2) return false;
    var ci = 0; for (var i = 0; i < hr.cells.length && hr.cells[i] !== th; i++) ci += hr.cells[i].colSpan || 1;
    if (hr.querySelector('th[colspan]') && hr.cells.length !== (rows[0].cells.length)) return false;
    Array.prototype.forEach.call(hr.cells, function (c) { c.removeAttribute('data-sd'); });
    th.setAttribute('data-sd', dir);
    var vals = rows.map(function (r) { var td = r.cells[ci]; return { r: r, n: td ? cellNum(td) : null, t: td ? (td.textContent || '').trim().toLowerCase() : '' }; });
    var numeric = vals.filter(function (x) { return x.n != null; }).length >= vals.length * 0.6;
    vals.forEach(function (x, i) { x.i = i; var ar = x.r.nextElementSibling; x.ar = ar && ar.classList.contains('actrow') ? ar : null; });
    vals.sort(function (a, b) {
      var c;
      if (numeric) { if (a.n == null && b.n == null) c = 0; else if (a.n == null) return 1; else if (b.n == null) return -1; else c = a.n - b.n; }
      else c = a.t.localeCompare(b.t, 'pt');
      if (c === 0) return a.i - b.i;
      return dir === 'a' ? c : -c;
    });
    var parent = rows[0].parentNode; vals.forEach(function (x) { if (x.r.parentNode === parent) { parent.appendChild(x.r); if (x.ar) parent.appendChild(x.ar); } });
    return true;
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t) return;
    if ((t.dataset.act === 'closeov' || t.dataset.act === 'tclear') && e.target.closest('[data-stop]') && !e.target.closest('.x, button')) return;
    var a = t.dataset.act, d = t.dataset;
    if (U.mundo && /^(endturn|autoday|ytplay|wtplay)$/.test(a)) { toast('As jornadas do mundo são às 09:00 e às 20:00. Próxima ' + MD.nextTxt() + '. Até lá podes fazer tudo o resto.', true); return; }
    if (U.wmode) { var wb = wBlocked(a, d); if (wb) { toast(wb === 'hire' ? 'Enquanto esperas podes fazer tudo menos contratar jogadores. Contratações só na tua vez.' : 'Isto só na tua vez: enquanto esperas o calendário não avança.', true); return; } }
    switch (a) {
      case 'wenter': WP.enter(); break;
      case 'wback': WP.leave(); U.screen = 'handover'; render(); break;
      case 'edsub': ED().sub = d.s; rerender(); break;
      case 'edpick': ED().pid = +d.p; rerender(); break;
      case 'ednewp': (function () { var E = ED(), c = club(E.cid), lvl = Math.round(G.teamLevel(c.rep)); var p = G.edCreatePlayer({ pos: 'MC', ca: lvl, age: 22, club: c.id, origin: DATA.countries[c.c].nat }); E.pid = p.id; autosaveSoon(); rerender(); toast('Novo jogador criado. Edita os dados ao lado.'); })(); break;
      case 'eddelp': ask('Apagar ' + esc(G.fullName(S().players[+d.p])) + ' do jogo?', 'Apagar', function () { G.edDeletePlayer(+d.p); ED().pid = null; autosaveSoon(); rerender(); }); break;
      case 'edbal': club(ED().ccid).bal += +d.v; autosaveSoon(); rerender(); break;
      case 'edsquad': (function () { var c = club(ED().ccid), lvl = G.teamLevel(c.rep); var sq = G.squad(c.id).slice().sort(function (a, b) { return b.ca - a.ca; }); sq.forEach(function (p, i) { var target = lvl + 6 - i * 1.2 - Math.max(0, p.age - 31) * 3; p.ca = Math.round(clamp(target, 30, 195)); if (p.pa < p.ca) p.pa = p.ca; p.val = G.valueOf(p); }); autosaveSoon(); rerender(); toast('Plantel do ' + c.name + ' reajustado.'); })(); break;
      case 'edheal': Object.keys(S().players).forEach(function (k) { var p = S().players[k]; p.inj = 0; p.sus = 0; p.fit = 100; }); autosaveSoon(); toast('Todos os jogadores estão curados.'); break;
      case 'edrichall': S().clubs.forEach(function (c) { c.bal += 5e6; }); toast('+5 M a todos os clubes.'); break;
      case 'openeditor': closeOv(); (function () { if (U.world) { U.screen = 'editor'; return render(); } $('#app').innerHTML = '<div class="handover"><div><div class="big">A criar o mundo…</div><p class="dim">Mais de 700 clubes e 20 mil jogadores</p></div></div>'; setTimeout(function () { G.newWorld(); U.world = true; U.ed = null; U.screen = 'editor'; render(); }, 30); })(); break;
      case 'edback': ask('Voltar ao menu e descartar o mundo editado?', 'Descartar', function () { U.world = false; U.screen = 'title'; render(); }); break;
      case 'edstart': U.screen = 'setup'; setup = null; render(); break;
      case 'mdopen': MD.open(); break;
      case 'mdback': U.screen = 'title'; render(); break;
      case 'mdpick': MD.pick(+t.getAttribute('data-n')); break;
      case 'mdtac': MD.saveTac(); break;
      case 'mdnotif': MD.notif(); break;
      case 'mdplay': MD.play(); break;
      case 'mddismiss': MD.dismissResumo(); render(); break;
      case 'mdver': MD.verOpen(t.getAttribute('data-id')); break;
      case 'verclose': MD.verStop(); closeOv(); break;
      case 'verend': MD.verStep(true); break;
      case 'verfast': if (MD.ver) { MD.ver.sp = MD.ver.sp === 1 ? 3 : MD.ver.sp === 3 ? 8 : 1; var vf = $('#verfast'); if (vf) vf.textContent = '⏩ x' + MD.ver.sp; } break;
      case 'mdcont': contGo(); break;
      case 'mdinfo': toast('⏳ A próxima jornada do mundo é ' + MD.nextTxt() + ' (jornadas às 09:00 e às 20:00). Até lá podes fazer tudo o resto.'); break;
      case 'mdgo': MD.go(); break;
      case 'mdcancel': MD.sel = -1; render(); break;
      case 'mdpar': (function () { // v235: carreira paralela a solo (ideia 7): o mesmo clube e o mesmo nome num jogo individual novo, sem afetar o Mundo Livre
        var inG = !!U.mundo, me = inG ? -1 : MD.mine(), cc = inG ? null : (MD.cat || [])[me], cid = inG ? U.mundo.club : (cc && cc.id), cn = inG ? myClub().name : (cc && cc.name), nm = inG ? H().name : ((MD.me && MD.me.nome) || 'Treinador'); if (cid == null) return;
        ask('Começar uma carreira paralela com o ' + cn + '? É um jogo individual novo e separado: avanças os dias quando quiseres e nada do que fizeres lá conta no Modo Online (o teu clube e o mundo ficam como estão). Fica gravado à parte.', 'Começar carreira', function () {
          if (inG) { try { MD.flush(); } catch (e) {} MD.exit(); }
          $('#app').innerHTML = '<div class="handover"><div><div class="big">A criar a tua carreira paralela…</div><p class="dim">Mais de 700 clubes e 20 mil jogadores</p></div></div>';
          setTimeout(function () {
            G.newWorld(); G.assignHumans([{ name: String(nm).slice(0, 24), club: cid, color: 0 }]); newsSeed(); U.world = false; setup = null; U.mundo = null; U.screen = 'handover'; U.tab = 'home';
            saveGame('Carreira paralela: ' + cn).then(function () { render(); });
          }, 30);
        });
      })(); break;
      case 'mdleavegame': ask('Largar o teu clube? Volta a ficar livre (IA), perdes o lugar e só podes escolher outro daqui a 24 horas. Esta ação não se desfaz.', 'Largar clube', function () { MD.leaveGame(); }); break;
      case 'mdleave': ask('Largar o teu clube? Volta a ficar livre (IA) e só podes escolher outro daqui a 24 horas.', 'Largar clube', function () { MD.leave(); }); break;
      case 'mdreport': ask('Denunciar o nome deste clube ou treinador por ser ofensivo?', 'Denunciar', function () { MD.report(+t.getAttribute('data-n')); }); break;
      case 'mdmore': MD.lim += 60; render(); break;
      case 'storynext': if ((U.stI || 0) >= STORY.length - 1) storyDone(); else { U.stI = (U.stI || 0) + 1; render(); } break;
      case 'storyskip': storyDone(); break;
      case 'newgame': if (setup) setup.n = 1; U.screen = 'setup'; render(); break;
      case 'glogin': AUTH().login().then(function () { location.reload(); }, function (e) { toast(authErr(e), true); }); break;
      case 'onclaim': toast('A entrar na sala…'); ON.claim(U.join.code, +d.i).catch(function (e) { toast(e.message || 'Não consegui entrar.', true); if (U.join) ON.join(U.join.code).catch(function () {}); }); break;
      case 'onhome': if (U.wmode) WP.leave(); if (ON.timer) { clearInterval(ON.timer); ON.timer = null; } U.screen = 'title'; U.join = null; render(); break;
      case 'onleave': ask('Sair da sala online? O jogo continua gravado neste dispositivo, mas deixas de sincronizar com os outros.', 'Sair', function () { ON.leave(); U.screen = 'title'; render(); }); break;
      case 'ntask': NT.ask(); break;
      case 'nttest': NT.testing = true; NT.show('Teste do Mister', 'Se estás a ver isto, os avisos funcionam neste aparelho.'); setTimeout(function () { NT.testing = false; }, 3000); break;
      case 'wtplay': U.ytm = null; wtPick(true); break;
      case 'ytplay': U.ytm = 'yt'; U.wtP = null; wtPick(true); break;
      case 'lglive': lgGo(+d.e); break;
      case 'wtquick': wtPlay(); break;
      case 'wtgo': wtGo(); break;
      case 'wtst': wtToggle(+d.p); break;
      case 'wtauto': if (U.wtP) { U.wtP.st = null; wtPick(); } break;
      case 'onskip': ask('Saltar a vez de ' + esc(H().name) + '? A equipa dele joga com escolha automática.', 'Saltar', function () { ON.tick(); var t = H(); if (!t) return; if (S().mday) { ownedFx(S().turn).forEach(function (f) { G.simFixture(f); }); mdayNext(true); toast('Jogo de ' + t.name + ' simulado.'); return; } endTurn(); toast('Vez de ' + t.name + ' saltada.'); }); break;
      case 'import': closeOv(); $('#impf').click(); break;
      case 'hmore': hmMore(); break;
      case 'hmlist': (function () { hmOpen = !hmOpen; var L = $('.hm-list'); if (L) { L.classList.toggle('open', hmOpen); var b = L.querySelector('.hm-tg'); if (b) b.setAttribute('aria-expanded', hmOpen ? 'true' : 'false'); } })(); break;
      case 'load': toast('A carregar o jogo…'); loadSave(d.n, +d.cw > +d.lw + 60000).then(function () { if (!S().saveId) S().saveId = d.n; afterLoad(); }).catch(function (err) { console.error(err); toast('Não consegui abrir este jogo: ' + (err && err.message ? err.message : err), true); }); break;
      case 'delsave': ask('Apagar o jogo <b>' + esc(d.t || d.n) + '</b>? Perdes este jogo neste aparelho e na tua conta. Não dá para desfazer.', 'Apagar', function () { Promise.all([DB.del(d.n), CLD.del(d.n)]).then(render); }); break;
      case 'confirmyes': (function () { var f = pendingConfirm; pendingConfirm = null; closeOv(); if (f) f(); })(); break;
      case 'onswitch': if (U.wmode) WP.leave(); ON.join(ON.code).catch(function (e) { toast(e.message || 'Não consegui abrir a sala.', true); }); break;
      case 'setn': setup.n = +d.n; render(); break;
      case 'rndclub': (function () { var r = setup.rows[+d.i], cl = (suClubs(r.lg)[r.grp || 0] || []).map(function (c) { return c.name; }).filter(function (n) { return !setup.rows.slice(0, setup.n).some(function (x) { return x.club === n; }); }); if (cl.length) r.club = cl[Math.floor(Math.random() * cl.length)]; render(); var on = $('.su-club.on'); if (on) on.scrollIntoView({ block: 'nearest' }); })(); break;
      case 'sucoach': setup.cur = +d.i; render(); break;
      case 'suc': (function () { var r = setup.rows[setup.cur]; r.c = d.v; r.lg = DATA.leagues.filter(function (l) { return l.c === r.c; })[0].id; r.club = ''; render(); })(); break;
      case 'sulg': (function () { var r = setup.rows[setup.cur]; if (r.lg !== d.v) { r.lg = d.v; r.club = ''; } render(); })(); break;
      case 'sugrp': setup.rows[setup.cur].grp = +d.v; render(); break;
      case 'suclub': (function () { var r = setup.rows[setup.cur]; r.club = d.n; render(); })(); break;
      case 'start': startGame(); break;
      case 'totitle': if (U.screen === 'setup') { U.screen = U.world ? 'editor' : 'title'; render(); } else ask('Ir para «Os meus jogos» (trocar, apagar ou começar outro jogo)? O jogo é gravado primeiro.', 'Gravar e ir', function () { if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; } var lp = saveGame(null, true), cp = saveGame.cloud || Promise.resolve(); Promise.all([lp, cp]).then(function () { U.screen = 'title'; render(); }); }); break;
      case 'beginturn': U.screen = 'game'; U.tab = 'home'; U.msgSel = null; entrada(); render(); break;
      case 'entend': entradaFim(); break;
      case 'newsok': closeOv(); render(); break;
      case 'avisojogo': JN.set(!JN.on()); break;
      case 'som': if (window.MisterSom) MisterSom.set(!MisterSom.on()); render(); break;
      case 'menu': U.screen = 'game'; U.tab = 'menu'; render(); break;
      case 'onlenter': onlConv(d.k, 'enter'); break;
      case 'convtog': (function () { if (!ONL.cv) return; var id = d.id; if (ONL.cv.sel[id]) delete ONL.cv.sel[id]; else if (Object.keys(ONL.cv.sel).length < CV_MAX) ONL.cv.sel[id] = 1; else { toast('No máximo ' + CV_MAX + ' convocados.', true); return; } var k = t.querySelector('.cvk'); if (k) k.textContent = ONL.cv.sel[id] ? '✅' : '⬜'; cvRefresh(); })(); break;
      case 'convok': (function () { var cv = ONL.cv; if (!cv || !cvOk().ok) return; ONL.cv = null; closeOv(); onlAct(cv.tipo, cv.modo, Object.keys(cv.sel).map(Number)); })(); break;
      case 'onltat': onlTat(d.k); break;
      case 'torsave': torSave(); break;
      case 'torcancel': torEnd(); U.tab = 'online'; render(); break;
      case 'onlsec': onlVer(d.k).sec = d.v; render(); break;
      case 'onlrd': var V1 = onlVer(d.k); V1.sec = 'res'; V1.rd = +d.v; V1.jg = -1; render(); break;
      case 'onljogo': var V2 = onlVer(d.k), r2 = +d.r, j2 = +d.j; if (d.open) { V2.sec = 'res'; V2.rd = r2; V2.jg = j2; } else { V2.jg = V2.rd === r2 && V2.jg === j2 ? -1 : j2; V2.rd = r2; } render(); if (d.open) setTimeout(function () { var el = document.getElementById('onl-det-' + d.k); if (el) el.scrollIntoView({ block: 'start' }); }, 50); break;
      case 'onlver': { var el = document.getElementById('onl-det-' + d.k); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; }
      case 'onlretry': ONL.err = ''; ONL.errT = 0; onlLoad(true); render(); break;
      case 'onlleave': ask('Sair deste torneio? Perdes o lugar na fila.', 'Sair', function () { onlAct(d.k, 'leave'); }); break;
      case 'tab': gotoTab(d.t); break;
      case 'awgo': (function () { var e = document.getElementById('awrace'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); })(); break;
      case 'trplay': trPlay(d.o); break;
      case 'tjplay': tjPlay(); break;
      case 'tjlive': tjvOpen(); break;
      case 'tjvclose': tjvStop(); closeOv(); render(); break;
      case 'tjvsub': tjvDec({ t: 'sub', out: +document.getElementById('tjv-out').value, in: +document.getElementById('tjv-in').value }); break;
      case 'tjvform': tjvDec({ t: 'form', v: document.getElementById('tjv-form').value }); break;
      case 'tjvment': tjvDec({ t: 'ment', v: d.k }); break;
      case 'tjskip': if (U.tjv) { U.tjv.m = TJV_MIN; tjStop(); tjDraw(); } break;
      case 'tjnext': if (U.tjv) { U.tjv.i++; U.tjv.m = 0; tjDraw(); tjGo(); } break;
      case 'tjall': if (U.tjv) { U.tjv.i = U.tjv.res.j.length - 1; U.tjv.m = TJV_MIN; tjStop(); tjDraw(); } break;
      case 'caltog': if (U.tab === 'fixtures') tabBack(); else gotoTab('fixtures'); break; // v64: o 📅 abre e fecha o calendário
      case 'fxweek': fxWeek(+d.w); break;
      // v82: calendário
      case 'calv': U.calV = d.k; rerender(); break;
      case 'calm': U.calM = (U.calM || 0) + (+d.d); U.keepScroll = null; render(); break;
      case 'cald': U.calSel = +d.i; (function () { var L = calMonths(G.SEASON_WEEKS * 6), k = calMonthOf(L, +d.i); if (k !== U.calM) U.calM = k; })(); rerender(); calFocus(); break;
      case 'calgo': U.calV = 'm'; U.calSel = +d.i; U.calM = calMonthOf(calMonths(G.SEASON_WEEKS * 6), +d.i); rerender(); calFocus(true); break;
      case 'calmo': U.calV = 'm'; U.calM = +d.k; rerender(); break;
      case 'calf': U.calF = U.calF || {}; U.calF[d.k] = U.calF[d.k] === 0 ? 1 : 0; rerender(); break;
      case 'calopp': U.brEsc = null; U.brClub = +d.c; U.brLg = club(+d.c).lg; gotoTab('browse'); break;
      case 'calyt': U.ySub = 'tor'; gotoTab('youth'); break;
      case 'lvinfo': closeOv(); U.more = false; U.tab = 'coach'; render(); break;
      case 'sksave': (function () { var r = G.skSet(H(), U.skd || {}); U.skd = null; toast(r.ch.length ? 'Guardado: ' + r.ch.join(', ') + '. Próxima mudança destas barras daqui a ' + G.SK_GAP + ' semanas.' : 'Nada para guardar.', !r.ch.length); autosaveSoon(); rerender(); })(); break;
      case 'skreset': U.skd = null; rerender(); break;
      case 'ctact': (function () { var r = G.ctAct(S().turn, d.k); toast(r.txt, !r.ok); autosaveSoon(); rerender(); })(); break;
      case 'tut': showTz(d.k, tzOpen(H(), d.k) ? 'review' : 'locked'); break;
      case 'tznext': case 'tzprev': case 'tzskip': case 'tzdone': case 'tzall': tzAct(a); break;
      case 'tzreset': H().tz = {}; H().tzOld = 0; autosaveSoon(); toast('Os tutoriais voltam a abrir quando entrares em cada zona.'); rerender(); break;
      case 'ycpick': ycPickUI(+d.i); break;
      case 'yccont': if (!U.rwBusy && G.ycDone(S().turn)) { rwSave(); closeOv(); render(); } break;
      case 'pzpick': pzPickUI(+d.i); break;
      case 'pzopen': showPz(); break;
      case 'evshow': showEv(); break;
      case 'evcos': { var cr = G.evEquip(S().turn, d.ym); toast(cr.txt, !cr.ok); if (cr.ok) { rwSave(); render(); } break; }
      case 'evcx': showCx(d.ym); break;
      case 'evcxpick': showCxPick(d.ym); break;
      case 'evcxuse': case 'evcxgo': { var xr = G.evEquip(S().turn, d.ym, d.p != null ? +d.p : undefined); if (!xr.ok) toast(xr.txt, true); if (xr.ok) { rwSave(); closeOv(); render(); showCx(d.ym); } break; }
      case 'evuncos': { var ur = G.evUnequip(S().turn, d.ym); if (!ur.ok || !d.close) toast(ur.txt, !ur.ok); if (ur.ok) { rwSave(); var cl = d.close; render(); if (cl) showCx(d.ym); } break; }
      case 'evwopen': { var bt = document.querySelector('.evwin .evv'); if (U.evwBusy) break; U.evwBusy = 1; if (bt) bt.classList.add('open'); var evid = d.id; setTimeout(function () { U.evwBusy = 0; var er2 = G.evOpen(S().turn, evid); if (!er2.ok) { toast(er2.txt, true); } else { rwSave(); U.evRes = er2.txt; U.evCid = er2.cid; } render(); showEv(); }, bt ? 1100 : 0); break; }
      case 'evwinv': closeOv(); rwSave(); toast('🎒 Cofre guardado no Inventário. Abre-o quando quiseres.'); render(); break;
      case 'evclose': closeOv(); break;
      case 'evopen': { var er = G.evOpen(S().turn, d.id); if (!er.ok) { toast(er.txt, true); } else { rwSave(); U.evRes = er.txt; U.evCid = er.cid; } render(); showEv(); break; }
      case 'pzouro': pzOuroPedir(); break;
      case 'pzdone': if (!U.rwBusy) { G.pzDone(S().turn); rwSave(); closeOv(); if (G.pzCur(H())) { showPz(); } else render(); } break;
      case 'pzficha': if (!U.rwBusy) { G.pzDone(S().turn); rwSave(); closeOv(); render(); openPlayer(+d.p); } break;
      case 'rwpick': rwPickUI(+d.i); break;
      case 'rwflip': rwFlipUI(+d.i); break;
      case 'rwnext': showRw(); break;
      case 'rwopen': showRw(); break;
      case 'rvgo': rvGo(+d.p); break;
      case 'rvwhy': (function () { var p = S().players[+d.p]; if (p) toast('🔍 ' + G.pname(p) + ': ' + rvNeed(p).txt + '. Nessa altura aparece o botão Descobrir raridade (aqui e na ficha dele).'); })(); break;
      case 'rvopen': rvGo(+d.p, document.querySelector('.ov .pc3') ? 'ficha' : null); break;
      case 'rvlater': G.rvLater(S().turn, +d.p); autosaveSoon(); closeOv(); toast('Fica para depois: o botão Descobrir raridade está na ficha dele e na Academia.'); agePopups(); break;
      case 'rwdone': G.rwDone(S().turn); rwSave(); closeOv(); if (G.rwCur(H())) { showRw(); } else render(); break;
      case 'rwficha': G.rwDone(S().turn); rwSave(); closeOv(); render(); openPlayer(+d.p); break;
      case 'invuse': invUse(d.k); break;
      case 'invdbl': invDone(G.invDbl(S().turn)); break;
      case 'clkopen': clkOpen(d.k); break;
      case 'dilresp': { var rd = G.dilemaResp(S().turn, +d.id, +d.o); toast(rd.txt, !rd.ok); render(); break; } // v233
      case 'feropen': MD.ferOpen(); break;
      case 'ferstart': { var tck = document.getElementById('fertr'), rf2 = G.feriasLigar(S().turn, +d.n, tck && tck.checked ? 1 : 0); toast(rf2.txt, !rf2.ok); closeOv(); render(); break; } // v234
      case 'ferstop': { var rs = G.feriasParar(S().turn); toast(rs.txt, !rs.ok); render(); break; }
      case 'bkopen': bkOpen(); break;
      case 'bkuse': { var rb = G.bancoDia(S().turn, d.k); toast(rb.txt, !rb.ok); render(); if (rb.ok && G.projOf(myClub(), d.k)) bkOpen(); break; } // v230
      case 'fxopen': fxOpen(); break;
      case 'fxstart': { var rf = G.faixaIniciar(S().turn, d.k); toast(rf.txt, !rf.ok); render(); fxOpen(); break; } // v231
      case 'fxcancel': { var rc = G.faixaCancelar(S().turn, d.i); toast(rc.txt, !rc.ok); render(); fxOpen(); break; }
      case 'clkuse': invDone(G.invClk(S().turn, d.c, d.k)); break;
      case 'invlvl': invDone(d.k === 'cap' ? G.invLvlStad(S().turn) : G.invLvl(S().turn, d.k)); break;
      case 'invpts': invDone(G.invPts(S().turn, +document.getElementById('invp').value, +document.getElementById('invn').value)); break;
      case 'ctgold': (function () { U.ct.counter = false; ctGo(true); })(); break;
      case 'dealgold': (function () { readDeal(); var D = U.deal; dealResult(G.dealPropose(S().turn, D.pid, D.T, D.oid, true)); })(); break;
      case 'lvok': closeOv(); if (H().lvq) { var lv1 = H().lvq.shift(); H().lvd = (H().lvd || []).concat(lv1); } autosaveSoon(); lvPopups(); break;
      case 'lvgo': (function () { var un = document.querySelector('.tzov')&&U.tz&&U.tz.mode==='unlock'; closeOv(); if (un && H().lvq) { var lv2 = H().lvq.shift(); H().lvd = (H().lvd || []).concat(lv2); autosaveSoon(); } gotoTab(d.t); })(); break;
      case 'reload': location.reload(); break;
      case 'agepick': U.ageSel = d.b; render(); break;
      case 'consent': if (U.ageSel === 'u13') { try { localStorage.setItem('mfm_consent', JSON.stringify({ u13: 1, t: Date.now() })); } catch (e) {} } else if (U.ageSel === '13-17' || U.ageSel === '18+') { try { localStorage.setItem('mfm_consent', JSON.stringify({ v: LEGAL_V, t: Date.now(), age: U.ageSel })); } catch (e) {} } render(); break;
      case 'guest': try { localStorage.setItem('mfm_guest', '1'); } catch (e) {} location.reload(); break;
      case 'logout': ask('Terminar sessão neste aparelho? Os jogos ficam guardados na tua conta.', 'Terminar sessão', function () { JN.limpar().then(function () { return AUTH().logout(); }).then(function () { location.reload(); }); }); break;
      case 'delacct': delAcctModal(); break;
      case 'delacctgo': accountDelete(); break;
      case 'elogin': case 'ecreate': (function () { var em = ($('#lem') || {}).value || '', pw = ($('#lpw') || {}).value || ''; if (!em || !pw) return toast('Escreve o email e a palavra-passe.', true); AUTH().loginEmail(em.trim(), pw, a === 'ecreate').then(function () { location.reload(); }, function (e) { toast(authErr(e), true); }); })(); break;
      case 'ereset': (function () { var em = ($('#lem') || {}).value || ''; if (!em) return toast('Escreve primeiro o teu email.', true); AUTH().resetPass(em.trim()).then(function () { toast('Enviámos um email para definires uma nova palavra-passe.'); }, function (e) { toast(authErr(e), true); }); })(); break;
      case 'navback': if (U.ni > 0) { U.ni--; U.tab = U.nav[U.ni]; render(); } break;
      case 'navfwd': if (U.ni < U.nav.length - 1) { U.ni++; U.tab = U.nav[U.ni]; render(); } break;
      case 'readall': (function () { vm(H()).forEach(function (x) { x.read = true; }); autosaveSoon(); render(); })(); break;
      case 'naopen': (function () {
        if (d.t2) return gotoTab(d.t2);
        var id = +d.id, mm = (H().msgs || []).filter(function (x) { return x.id === id; })[0]; if (!mm) return;
        U.more = false; U.tab = 'news'; U.msgSel = id; mm.read = true; render();
        var dp = document.querySelector('#msgread'); if (dp && dp.scrollIntoView) dp.scrollIntoView({ block: 'start' });
      })(); break;
      case 'hmmsg': U.tab = 'news'; // segue para 'msg'
      case 'msg': (function () { var id = +d.id, mm = (H().msgs || []).filter(function (x) { return x.id === id; })[0], tg = mm && msgTarget(mm); U.msgSel = id; if (mm) mm.read = true; if (tg) { if (tg[1]) { if (tg[0] === 'youth') U.ySub = tg[1]; else U.trSub = tg[1]; } gotoTab(tg[0]); } else { render(); var dp = document.querySelector('#msgread'); if (dp && dp.scrollIntoView) dp.scrollIntoView({ block: 'start' }); } })(); break;
      case 'autoday': U.autoOn = !U.autoOn; if (U.autoOn) { var wy = needsAction(); if (wy) { U.autoOn = false; toast('⏸ ' + wy, false, naBtn()); } } autoUI(); autoStart(); break;
      case 'fsim': fastSim(d.m === 'season' ? 'season' : 'next'); break;
      case 'endturn': (function () { if (S().pass != null) return passTurn(); var bl = blockers(); if (bl.length) { U.autoOn = false; U.tab = bl[0].tab; toast('Resolve primeiro: ' + bl[0].t.replace(/<[^>]+>/g, ''), true); render(); return; } U.autoOn = false; U.day = 0; if (U.dt) { clearTimeout(U.dt); U.dt = null; } endTurn(); })(); break;
      case 'sqsort': if (d.k) { U.sqDir = t.tagName === 'TH' && U.sqSort === d.k ? (U.sqDir ? 0 : 1) : 0; U.sqSort = d.k; render(); } break;
      case 'sqview': U.sqView = d.k; render(); break;
      case 'sqcols': U.sqCols = d.k; render(); break;
      case 'yview': U.yView = d.k; render(); break;
      case 'yesc': U.yEsc = +d.k; render(); break;
      case 'trview': U.trView = d.k; render(); break;
      case 'msgsel': if (d.id) { var ms = (H().msgs || []).filter(function (x) { return x.id === +d.id; })[0]; U.msgSel = +d.id; if (ms) ms.read = true; render(); var rr = document.querySelector('.nx-mr2'); if (rr) rr.scrollTop = 0; } break;
      case 'msgf': U.msgF = d.k; render(); break;
      case 'ysub': U.ySub = d.s; render(); break;
      case 'csub': U.cSub = d.s; render(); break;
      case 'onlsub': U.onlSub = d.s; render(); break;
      case 'bsub': if (d.s === 'fin') gotoTab('acc'); else { U.bSub = d.s; if (U.tab === 'acc') gotoTab('board'); else render(); } break;
      case 'sqsub': U.sqSub = d.s; render(); break;
      case 'tacsub': U.tacSub = d.s; render(); break;
      case 'cupsub': U.cupSub = d.s; U.cupSubSet = 1; render(); break;
      case 'hmsub': U.hmSub = d.s; render(); break;
      case 'clsub': if (d.s !== 'tro' && !G.featOpen(H(), 'club')) { var lfc = G.featOf('club'); MD.telLk(lfc.k); showTz(tzOfFeat(lfc.k), 'locked', 'club'); break; } U.clSub = d.s; render(); break;
      case 'sqchip': U.sqF = U.sqF || {}; U.sqF[d.k] = !U.sqF[d.k]; render(); break;
      case 'sqclear': U.sqF = {}; render(); break;
      case 'player': openPlayer(+d.p); break;
      case 'ins': (function () { var c = tacClub(); c.tac.ins = c.tac.ins || {}; c.tac.ins[d.k] = +d.v; render(); })(); break;
      case 'fup': (function () { var r = G.facUpgrade(S().turn, d.k); if (r.err) toast(r.err, true); else toast('Obras começaram: ' + money(r.cost) + ', ' + r.wk + ' semanas.'); autosaveSoon(); rerender(); })(); break;
      case 'slic': (function () { var r = G.buyLic(S().turn); if (r.err) toast(r.err, true); else toast('Pedido de licenciamento entregue: o limite sobe daqui a ' + r.wk + ' semanas.'); autosaveSoon(); rerender(); })(); break;
      case 'sexp': (function () { var r = G.stadExpand(S().turn, +d.v); if (r.err) toast(r.err, true); else toast('Ampliação aprovada: +' + r.seats.toLocaleString('pt-PT') + ' lugares em ' + r.wk + ' semanas.'); autosaveSoon(); rerender(); })(); break;
      case 'tslot': (function () {
        U.tsel = { t: d.t, i: +d.i }; U.tlist = false;
        rerender();
      })(); break;
      case 'tpick': (function () { var c = tacClub(); if (U.tsel) { tSwap(c, U.tsel, +d.p); U.tsel = null; if (!U.tor) autosaveSoon(); } rerender(); })(); break;
      case 'tclear': U.tsel = null; document.querySelectorAll('.ov.tov').forEach(function (o) { o.remove(); }); rerender(); break;
      case 'tlist': U.tlist = !U.tlist; rerender(); break;
      case 'form': (function () { var c = tacClub(); c.tac.form = d.f; G.autoLineup(c); U.tsel = null; if (!U.tor) autosaveSoon(); rerender(); })(); break;
      case 'more': U.more = !U.more; render(); break;
      case 'shopbuy': shopBuy(d.k); break;
      case 'adcash': adGo('din'); break;
      case 'adbuff': adGo(d.k); break;
      case 'noadsbuy': ADS.buy(); break;
      case 'noadsrestore': ADS.restore(true); break;
      case 'privopt': ADS.privacy(); break;
      case 'shopitem': shopItem(d.k); break;
      case 'shopmestre': shopMestreGo(+d.p); break;
      case 'shopnome': shopNomeGo(); break;
      case 'ajuda': openHelp(d.k || U.tab); break;
      case 'ajudax': if (e.target.closest('[data-stop]') && !e.target.closest('.x, button')) break; document.querySelectorAll('.hqov').forEach(function (o) { o.remove(); }); break;
      case 'wallet': openWallet(); break;
      case 'waltab': openWallet(d.k); break;
      case 'walitem': openShopItem(d.i); break;
      case 'bell': openBell(); break;
      case 'calev': openCal(); break;
      case 'medalbuy': medalPick(d.k); break;
      case 'medalgo': medalGo(+d.p, d.k); break;
      case 'clren': openClubName(); break;
      case 'emblem': openEmblem(); break;
      case 'embpick': U.emd.s = +d.i; document.querySelectorAll('#emg .emb-i').forEach(function (b) { b.classList.toggle('on', +b.dataset.i === U.emd.s); }); embRefresh(); break;
      case 'embcol': U.emd[d.k] = d.v; embRefresh(); break;
      case 'embsave': (function () { var r = G.clubEmblem(S().turn, U.emd); if (!r.ok) { $('#emerr').textContent = r.txt; return; } closeOv(); autosaveSoon(); render(); toast(r.txt); })(); break;
      case 'clrensave': (function () { var r = G.clubRename(S().turn, $('#clnm').value); if (!r.ok) { $('#clerr').textContent = r.txt; return; } closeOv(); autosaveSoon(); render(); toast('O clube passou a chamar-se ' + myClub().name + '.'); })(); break;
      case 'agelater': U.agSkip = U.agSkip || {}; U.agSkip[+d.p] = 1; closeOv(); gotoTab('squad'); toast('Faz espaço no plantel principal (máx. 30) ou dispensa o júnior. Ao voltares à Academia, a decisão reaparece.', true); break;
      case 'agedis': (function () { var pp = S().players[+d.p]; if (!pp) return; ask('Dispensar ' + esc(G.fullName(pp)) + ' (' + pp.age + ' anos)? Indemnização de ' + money(G.releaseComp(pp)) + '. Fica livre no mercado.', 'Dispensar', function () { toast(G.releaseYouth(+d.p)); closeOv(); render(); }); })(); break;
      case 'closeov': closeOv(); agePopups(); newsPopups(); U.wtRO = 0; if (U.wtBack) { U.wtBack = 0; if (U.wtP) wtPick(); } break;
      case 'wtpl': U.wtBack = 1; U.wtRO = U.ytm !== 'yt' && !U.wmode; openPlayer(+d.p); break;
      case 'pname': (function () { var p = S().players[+d.p]; if (!p) return; closeOv();
        if (!S().mundo && G.mmOf(H()) < G.MM.player) { toast('Precisas de ' + G.MM.player + ' moedas Mister (tens ' + G.mmOf(H()) + ').', true); return; }
        document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="pnback" data-p="' + p.id + '"><div class="modal pnmod" data-stop="1" style="width:min(420px,94vw)"><h3 style="margin:0 0 4px">✏️ Mudar o nome</h3><p class="dim" style="margin:0 0 8px">O novo nome aparece em todo o jogo (plantel, tática, jogos, mensagens).' + (S().mundo ? '' : ' Custa <b>' + G.MM.player + ' moedas Mister</b> (tens ' + G.mmOf(H()) + ').') + '</p><div class="pnf"><label class="fld"><span>Nome</span><input id="pnfn" maxlength="20" autocomplete="off" value="' + esc(p.fn) + '"></label><label class="fld"><span>Apelido</span><input id="pnln" maxlength="24" autocomplete="off" value="' + esc(p.ln) + '"></label></div><p class="pnerr" id="pnerr" role="alert"></p><div class="row"><span class="grow"></span><button data-act="pnback" data-p="' + p.id + '">Cancelar</button><button class="pri" data-act="pnsave" data-p="' + p.id + '">Guardar nome' + (S().mundo ? '' : ' (' + G.MM.player + ' moedas Mister)') + '</button></div></div></div>');
        var i = $('#pnfn'); if (i) { i.focus(); i.select(); } })(); break;
      case 'pnback': openPlayer(+d.p); break;
      case 'pnsave': (function () { var r = G.renamePlayer(S().turn, +d.p, $('#pnfn').value, $('#pnln').value);
        if (!r.ok) { var er = $('#pnerr'); if (er) er.textContent = r.txt; return; }
        autosaveSoon(); render(); openPlayer(+d.p); toast('✏️ ' + r.txt); })(); break;
      // v269: gastar moedas Mister no jogador: mudar a posição (50) e baixar o salário (25), sempre com confirmação
      case 'pchg': (function () { var p = S().players[+d.p]; if (!p) return; var h = H(), os = G.posOpts(p);
        if (G.mmOf(h) < G.MM.pos) { toast('Precisas de ' + G.MM.pos + ' moedas Mister (tens ' + G.mmOf(h) + ').', true); return; }
        closeOv();
        document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="pnback" data-p="' + p.id + '"><div class="modal pnmod" data-stop="1" style="width:min(440px,94vw)"><h3 style="margin:0 0 4px">🔀 Mudar a posição</h3><p class="dim" style="margin:0 0 8px">' + esc(G.fullName(p)) + ' joga como ' + posTag(p.pos) + ' (qualidade ' + q(p) + '). Escolhe uma posição vizinha: fica natural lá, mas perde um pouco de qualidade. Custa <b>' + G.MM.pos + ' moedas Mister</b> (tens ' + G.mmOf(h) + ').</p><div class="pchg">' + os.map(function (o) { return '<button data-act="pchgsel" data-p="' + p.id + '" data-pos="' + o.pos + '">' + posTag(o.pos) + '<small>qualidade ' + q(p) + ' → <b>' + Math.round(o.ca / 2) + '</b></small></button>'; }).join('') + '</div><div class="row"><span class="grow"></span><button data-act="pnback" data-p="' + p.id + '">Cancelar</button></div></div></div>'); })(); break;
      case 'pchgsel': (function () { var p = S().players[+d.p], pid = +d.p, np = d.pos; if (!p) return; var h = H(), o = G.posOpts(p).filter(function (x) { return x.pos === np; })[0]; if (!o) return;
        ask('Mudar ' + esc(G.fullName(p)) + ' de <b>' + G.POS_PT[p.pos] + '</b> para <b>' + G.POS_PT[np] + '</b>? A qualidade passa de ' + q(p) + ' para ' + Math.round(o.ca / 2) + '. Custa ' + G.MM.pos + ' moedas Mister (tens ' + G.mmOf(h) + ', ficas com ' + (G.mmOf(h) - G.MM.pos) + ').', 'Mudar posição', function () {
          var r = G.changePos(S().turn, pid, np); if (!r.ok) { toast(r.txt, true); return; }
          autosaveSoon(); render(); mmSpendFx(r.cost); openPlayer(pid); toast('🔀 ' + r.txt); }); })(); break;
      case 'pcut': (function () { var p = S().players[+d.p], pid = +d.p; if (!p) return; var h = H();
        if (G.mmOf(h) < G.MM.cut) { toast('Precisas de ' + G.MM.cut + ' moedas Mister (tens ' + G.mmOf(h) + ').', true); return; }
        ask('Baixar o salário de ' + esc(G.fullName(p)) + ' de ' + money(p.wage) + ' para <b>' + money(G.wageCutNew(p)) + '</b> por semana? Só podes fazer isto 1 vez por contrato (volta a ser possível quando renovares) e no máximo ' + G.CUT_MAX + ' vezes por época no clube (restam ' + G.cutsLeft(h) + '). Custa ' + G.MM.cut + ' moedas Mister (tens ' + G.mmOf(h) + ', ficas com ' + (G.mmOf(h) - G.MM.cut) + ').', 'Baixar salário', function () {
          var r = G.wageCut(S().turn, pid); if (!r.ok) { toast(r.txt, true); return; }
          autosaveSoon(); render(); mmSpendFx(r.cost); openPlayer(pid); toast('✂️ ' + r.txt); }); })(); break;
      case 'ptab': openPlayer(+d.p, d.tab); break;
      case 'resok': closeOv(); nextLive(); break;
      case 'resfin': (function () { var fn = U.resNext; U.resNext = null; if (fn) fn(); else nextLive(); })(); break;
      case 'finok': finTimers.forEach(clearTimeout); finTimers = []; finGen++; closeOv(); nextLive(); break;
      case 'fxdetail': fxDetail(+d.w, +d.h); break;
      case 'list': (function () { var p = S().players[+d.p]; if (!p.listed && G.sellLock(p)) return toast(G.sellLockTxt(p), true); p.listed = !p.listed; closeOv(); render(); toast(p.listed ? G.pname(p) + ' está na lista de transferências.' : G.pname(p) + ' saiu da lista.'); })(); break;
      case 'renewform': (function () { var p = S().players[+d.p]; var want = G.renewDemand(p); document.getElementById('pact').innerHTML = '<div class="panel"><h3>Renovar contrato</h3><p>' + esc(G.fullName(p)) + ' pede <b>' + money(want) + '</b> por semana (agora ganha ' + money(p.wage) + ').</p><div class="row"><span>Salário/sem.</span><input id="wagein" type="number" step="50" value="' + want + '" style="width:130px"><span>Anos</span><select id="yrsin">' + [1, 2, 3, 4, 5].map(function (y) { return '<option' + (y === 3 ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select><button class="pri" data-act="renew" data-p="' + p.id + '">Renovar</button></div></div>'; })(); break;
      case 'renew': (function () { var r = G.renew(+d.p, +$('#wagein').value, +$('#yrsin').value); toast(r.txt, !r.ok); if (r.ok) { closeOv(); render(); } })(); break;
      case 'releaseask': (function () { var p = S().players[+d.p]; var comp = Math.round(p.wage * 52 * Math.max(0, p.cy - S().season) / (S().ritmo2 ? 2 : 1) * 0.5); ask('Dispensar ' + esc(G.fullName(p)) + '? Vais pagar ' + money(comp) + ' de indemnização.', 'Dispensar', function () { toast(G.release(p.id)); render(); }); })(); break;
      case 'offer': (function () {
        var fee = Math.max(0, Math.round(+$('#feein').value || 0)), r = G.makeOffer(S().turn, +d.p, fee);
        if (r.accepted) { contractForm(S().players[+d.p], fee); toast(r.txt); return; }
        toast(r.txt, !r.ok);
        if (r.counter) { $('#feein').value = r.counter; $('#feeshow').textContent = money(r.counter); }
        if (r.ok) { closeOv(); render(); }
      })(); break;
      case 'contract': contractForm(S().players[+d.p], +d.fee); break;
      case 'sign': (function () {
        var p = S().players[+d.p], fee = +d.fee, wage = Math.round(+$('#wagein').value), yrs = +$('#yrsin').value, c = myClub(), yth = !!($('#ydst') && $('#ydst').value === '1');
        if (yth && G.youthRoom(c, p)) return toast(G.youthRoom(c, p), true);
        if (fee === 0 && p.club < 0) {
          var doFree = function () { var r = G.signFree(S().turn, p.id, wage, yrs, yth); toast(r.txt, !r.ok); if (r.ok) { if (window.MisterSom) MisterSom.play('buy'); closeOv(); render(); } };
          // v191: no Modo Online os livres de adultos reservam-se no servidor primeiro (primeiro a pedir ganha, máx. 3 por jornada); só depois de aceite se contrata
          if (U.mundo && !yth && !U.mundo.replay) { if (U.mundo.busyRes) return; U.mundo.busyRes = 1; toast('A reservar ' + G.pname(p) + '…'); MD.api().reservar(p.id).then(function () { if (!U.mundo) return; U.mundo.busyRes = 0; doFree(); }, function (e) { if (U.mundo) U.mundo.busyRes = 0; toast((e && e.message) || 'Não consegui reservar o jogador. Tenta outra vez.', true); }); return; }
          return doFree();
        }
        if (c.bal < fee) return toast('Não tens dinheiro suficiente.', true);
        if (!yth && !G.contractOK(p, wage, c.id)) return toast(G.fullName(p) + ' recusa: quer pelo menos ' + money(G.wageDemand(p, c.id)) + '/semana.', true);
        G.completeTransfer(p.id, c.id, fee, yth ? G.youthWage(p) : wage, yrs, yth); if (window.MisterSom) MisterSom.play('buy'); toast('🎉 ' + G.fullName(p) + ' é reforço do ' + c.name + '!'); closeOv(); render();
      })(); break;
      case 'dealopen': openDeal(+d.p, d.o ? +d.o : null); break;
      case 'dealfee': (function () { var e = $('[data-dt=fee]'), v0 = +e.value || 0, un = Math.pow(10, Math.max(2, Math.floor(Math.log10(Math.max(v0, 1000))) - 2)), v = Math.max(0, Math.round(v0 * (1 + +d.k) / un) * un); if (!v0 && +d.k > 0) v = 1000; e.value = v; readDeal(); $('#feetxt').textContent = money(v); $('#dmeter').innerHTML = dealMeterHTML(); })(); break;
      case 'dealsw': (function () { var T = U.deal.T, id = +d.p, i = T.swap.indexOf(id); readDeal(); if (i >= 0) T.swap.splice(i, 1); else if (T.swap.length < 3) T.swap.push(id); else return toast('No máximo 3 jogadores na troca.', true); $('#dfields').innerHTML = dealFields(T); $('#dmeter').innerHTML = dealMeterHTML(); })(); break;
      case 'dealsend': (function () { readDeal(); var D = U.deal; if (D.side === 'sell') return dealResult(G.dealRespond(D.oid, 'counter', D.T)); dealResult(G.dealPropose(S().turn, D.pid, D.T, D.oid)); })(); break;
      case 'dealaccc': (function () { var r = G.dealAcceptCounter(+d.o); if (!r.ok) return toast(r.txt, true); toast(r.txt); closeOv(); openContract(S().offers.filter(function (x) { return x.id === +d.o; })[0].pid, 'transfer', +d.o); })(); break;
      case 'dealresp': (function () { if (d.a === 'withdraw') { toast(G.dealWithdraw(+d.o)); closeOv(); return render(); } var r = G.dealRespond(+d.o, d.a); toast(r.txt, !r.ok); closeOv(); render(); })(); break;
      case 'goclub': goClub(+d.c); break;
      case 'goyclub': goYClub(+d.c, d.e === '' || d.e == null ? null : +d.e); break;
      case 'gocomp': goComp(d.k); break;
      case 'stkey': U.stKey = d.k; render(); break;
      case 'finskip': finSkip(); break;
      case 'trialsign': (function () { var r = G.trialSign(S().turn, +d.p); toast(r.txt, !r.ok); closeOv(); render(); })(); break;
      case 'trialkeep': (function () { var r = G.trialKeep(S().turn, +d.p); toast(r.txt, !r.ok); closeOv(); render(); })(); break;
      case 'trialout': (function () { var p = S().players[+d.p]; ask('Dispensar ' + esc(G.fullName(p)) + '? Sem indemnização, porque ainda está à experiência.', 'Dispensar', function () { toast(G.release(p.id)); render(); }); })(); break;
      case 'ctopen': closeOv(); openContract(+d.p, d.mode, d.o ? +d.o : null); break;
      case 'ctsend': (function () { var D = U.ct; D.counter = false; dealCtSend(); })(); break;
      case 'ctacc': dealCtSend(); break;
      case 'trsub': U.trSub = d.s; U.trMax = 20; render(); break;
      case 'loanacc': case 'loanrej': (function () { var r = G.loanRespond(S().turn, +d.i, a === 'loanacc'); toast(r.txt, !r.ok); autosaveSoon(); render(); })(); break;
      case 'watch': (function () { var h = H(), i = h.watch.indexOf(+d.p); if (i >= 0) h.watch.splice(i, 1); else h.watch.push(+d.p); autosaveSoon(); toast(i >= 0 ? 'Já não observas este jogador.' : 'Jogador adicionado aos observados.'); $('#pact').innerHTML = playerActions(S().players[+d.p]); rerender(); })(); break;
      case 'upg': (function () { var r = G.upgrade(S().turn, d.k); toast(r.txt, !r.ok); render(); })(); break;
      case 'capset': (function () { var r = G.setCaptain(S().turn, +d.p); toast(r.txt, !r.ok); autosaveSoon(); render(); })(); break;
      case 'reqr': (function () { var r = G.reqRespond(S().turn, +d.r, d.a); toast(r.txt, !r.ok); autosaveSoon(); render(); })(); break;
      case 'pins': G.setPI(S().turn, +d.p, d.v); autosaveSoon(); render(); break;
      case 'lrecall': (function () { var r = G.loanRecall(S().turn, +d.p), fc = document.querySelector('.ov .pc3'); toast(r.txt, !r.ok); autosaveSoon(); render(); if (fc && r.ok) openPlayer(+d.p); })(); break;
      case 'stfrole': U.stfRole = d.r || null; U.bSub = 'mkt'; render(); break;
      case 'stfhire': (function () { var r = G.stfHire(S().turn, d.r, +d.i); toast(r.txt, !r.ok); if (r.ok) { U.stfRole = null; autosaveSoon(); } render(); })(); break;
      case 'stffire': ask('Despedir o ' + G.STAFF_ROLES[d.r].n.toLowerCase() + '? Pagas 10 semanas de salário.', 'Despedir', function () { toast(G.stfFire(S().turn, d.r).txt); autosaveSoon(); render(); }); break;
      case 'bask': (function () { var r = G.boardAsk(S().turn, d.k); toast(r.txt, !r.ok); autosaveSoon(); render(); })(); break;
      case 'ytrain': (function () { var r = G.youthTrain(S().turn, +d.p, d.k); toast(r.txt, !r.ok); autosaveSoon(); if (r.ok) { var p = S().players[+d.p]; closeOv(); openPlayer(p.id); render(); } })(); break;
      case 'scsend': (function () { var i = +d.i, r = G.scoutSend(S().turn, i, $('#scc' + i).value, $('#scf' + i).value); if (!$('#scc' + i).value) return toast('Escolhe uma cidade.', true); toast(r.txt, !r.ok); autosaveSoon(); render(); })(); break;
      case 'screcall': (function () { toast(G.scoutRecall(S().turn, +d.i).txt); autosaveSoon(); render(); })(); break;
      case 'prosign': (function () {
        G.setSignFee(signFeeOn(), FEATURES.signFeeHidden); var pid = +d.p, r = G.prospectSign(S().turn, pid);
        if (r.state === 'pay') return signPayAsk(r.pr, function (pay) { G.setSignFee(signFeeOn(), FEATURES.signFeeHidden); var r2 = G.prospectSign(S().turn, pid, pay); toast(r2.txt, !r2.ok); autosaveSoon(); closeOv(); render(); return r2; });
        toast(r.txt, !r.ok); autosaveSoon(); closeOv(); render();
      })(); break;
      case 'prodis': (function () { G.prospectDismiss(S().turn, +d.p); closeOv(); render(); })(); break;
      case 'scoutnow': (function () { var r = G.scoutNow(S().turn); toast(r.txt, !r.ok); render(); })(); break;
      case 'ypromote': (function () { var pp = S().players[+d.p], go = function () { var r = G.promoteCheck(+d.p); if (!r.ok) { toast(r.txt, true); closeOv(); return render(); } if (G.sentContract(pp)) { var r2 = G.promoteYouth(+d.p); toast(r2.txt, !r2.ok); closeOv(); return render(); } openContract(+d.p, 'pro'); }; // v182: enviado da equipa principal volta com o contrato antigo
        if (pp && pp.yth && G.escOf(pp) === G.JUN && pp.age < 18) ask('Subir ' + esc(G.fullName(pp)) + ' à equipa principal com ' + pp.age + ' anos? O normal é subir aos 18. Se subir já, até fazer 18 anos ganha menos 25% de pontos de evolução.', 'Subir já', go); else go(); })(); break;
      case 'ysend': (function () { var pp = S().players[+d.p], ck = G.youthSendCheck(S().turn, +d.p); if (!ck.ok) { toast(ck.txt, true); return render(); } ask('Enviar ' + esc(G.fullName(pp)) + ' para os ' + esc(G.ESC[ck.e].n) + '?', 'Enviar', function () { var r = G.youthSend(S().turn, +d.p); toast(r.txt, !r.ok); closeOv(); render(); }); })(); break;
      case 'yrelease': ask('Dispensar ' + esc(G.fullName(S().players[+d.p])) + ' da academia?', 'Dispensar', function () { toast(G.releaseYouth(+d.p)); render(); }); break;
      case 'yloan': loanPick(+d.p); break;
      case 'yloango': (function () { var r = G.loanOut(S().turn, +d.p, +d.c); toast(r.txt, !r.ok); autosaveSoon(); closeOv(); render(); })(); break;
      case 'loanin': (function () { var r = G.loanIn(S().turn, +d.p); toast(r.txt, !r.ok); if (r.ok) { closeOv(); render(); } })(); break;
      case 'offerresp': toast(G.respondOffer(+d.o, d.a === '1')); render(); break;
      case 'search': doSearch(); break;
      case 'fchip': (function () { var o = {}; o[d.k] = !(U.filt || {})[d.k]; doSearch(o); })(); break;
      case 'fsort': doSearch({ sort: d.k }); break;
      case 'fmore': (function () { var g = document.querySelector('.nx-search .nx-fgrid'), on = g && g.hidden; U.fMore = !!on; if (g) g.hidden = !on; var b = document.querySelector('.nx-more'); if (b) { b.classList.toggle('on', !!on); b.setAttribute('aria-expanded', !!on); } })(); break;
      case 'fclear': U.filt = { sort: (U.filt || {}).sort }; U.trMax = 20; render(); break;
      case 'trmore': U.trMax = (U.trMax || 20) + 20; (function () { var y = window.scrollY, pg = document.querySelector('.page2'), py = pg ? pg.scrollTop : 0; render(); var pg2 = document.querySelector('.page2'); if (pg2) pg2.scrollTop = py; window.scrollTo(0, y); })(); break;
      case 'autoxi': G.autoLineup(tacClub()); render(); break;
      case 'ment': tacClub().tac.ment = d.m; if (!U.tor) autosaveSoon(); render(); break;
      case 'grp': U.grpSel = +d.g; U.resWeek = null; render(); break;
      case 'delteam': ask('Apagar a equipa e começar de novo? Perdes este jogo neste aparelho e na tua conta. Não dá para desfazer.', 'Apagar equipa', deleteTeam); break;
      // jogo ao vivo
      case 'repname': (function () { var i = +d.i, x = ON.meta && ON.meta.slots[i]; if (!x || !AUTH().reportName) return; if (!confirm('Denunciar o nome «' + x.name + '» por ser ofensivo?')) return; AUTH().reportName(ON.code, i).then(function (r) { toast(r && r.trocado ? 'Obrigado. O nome foi trocado.' : 'Denúncia enviada. Obrigado.'); if (r && r.trocado) ON.tick(); }, function (e) { toast((e && e.message) || 'Não consegui denunciar.', true); }); })(); break;
      case 'cflkeep': (function () { var p = U.cfl; closeOv(); if (!p) return; CLD.setRev(p.id, CLD.conflictRev || 0); U.cfl = null; toast('A guardar este jogo na nuvem…'); cloudPush(p.id, p.title, p.label, p.str, true); })(); break;
      case 'cflcloud': (function () { var p = U.cfl; closeOv(); if (!p) return; U.cfl = null; cloudPend = null; toast('A carregar o jogo da nuvem…'); loadSave(p.id, true).then(function () { cloudHash[p.id] = null; afterLoad(); }).catch(function () { toast('Não consegui abrir o jogo da nuvem.', true); }); })(); break;
      case 'speed': if (+d.s === 1800 && U.live && !U.live.m.done) { // v271: saltar o jogo é escondido: 5 toques seguidos em «Lento» (janela de 3 s), sem nenhuma pista
          var nowT = Date.now(), tp = U.lenTaps = (U.lenTaps || []).filter(function (t) { return nowT - t < 3000; }); tp.push(nowT);
          if (tp.length >= 5) { U.lenTaps = []; skipMatch(); break; }
        } else U.lenTaps = [];
        U.speed = U.live.speed = +d.s; document.querySelectorAll('[data-act=speed]').forEach(function (b) { b.classList.toggle('on', +b.dataset.s === U.speed); }); break;
      case 'playpause': (function () { var L = U.live; if (L.m.done) { L.endAuto = 1; return endMatch(); } if (!L.started || L.paused) play(); else { L.paused = true; stopLoop(L); render(); } })(); break;
      case 'advyes': (function () { var L = U.live, ok = L.m.applyAdvice(L.adv); L.adv = null; toast(ok ? 'Sugestão aplicada.' : 'Já não era possível aplicar.', !ok); var ap = $('.advpop'); if (ap) ap.remove(); if (L.paused) { L.shown = L.m.log.length; play(); } })(); break;
      case 'advno': (function () { var L = U.live; if (L.adv) { L.m.advNo = L.m.advNo || {}; L.m.advNo[L.adv.s + L.adv.key] = 1; } L.adv = null; var ap = $('.advpop'); if (ap) ap.remove(); if (L.paused) play(); })(); break;
      case 'advtog': (function () { var L = U.live; L.noadv = !L.noadv; toast(L.noadv ? 'Sugestões do adjunto desligadas.' : 'Sugestões do adjunto ligadas.'); render(); })(); break;
      case 'skip': skipMatch(); break;
      case 'lins': U.live.m.setIns(+d.s, d.k, +d.v); render(); break;
      case 'lment': U.live.m.setMent(+d.s, d.m); render(); break;
      case 'mclose': closePanel(); document.querySelectorAll('.mdock .tb').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); break;
      case 'stside': (function () { var L = U.live; L.stSel = +d.s; drawSt(true); })(); break;
      case 'mtab': (function () { var L = U.live; if (L.open && L.tab === d.t) { closePanel(); document.querySelectorAll('.mdock .tb').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); return; } setTab(d.t); document.querySelectorAll('.mdock .tb').forEach(function (b) { b.setAttribute('aria-expanded', String(b.dataset.t === d.t)); }); if (L.tab === 'rt') drawRates(true); if (L.tab === 'gc') drawGc(true); if (L.tab === 'st') drawSt(true); })(); break;
      case 'subout': (function () { var L = U.live, s = +d.s, cur = L.sel[s] || {}; L.sel[s] = t.classList.contains('sbo') && cur.out === +d.p ? {} : { out: +d.p, in: null }; setTab('rt'); drawRates(); drawPitch(L.m, L.poss, null); var o = document.querySelector('.sbr.open'); if (o && o.scrollIntoView) o.scrollIntoView({ block: 'nearest' }); })(); break;
      case 'subin': (function () { var L = U.live, s = +d.s; if (!L.sel[s] || L.sel[s].out == null) return toast('Escolhe primeiro quem sai.', true); L.sel[s].in = +d.p; doSub(s); })(); break;
      case 'dosub': doSub(+d.s); break;
      case 'aftres': (function () {
        var s = S(); U.tab = 'home'; U.msgSel = null; U.screen = 'game';
        if (s.humans.length > 1) {
          // quem jogou a jornada continua no seu ecrã; a vez só passa com o botão lá em cima
          var me = ON.code ? ON.slot : (U.holder != null ? U.holder : s.humans.length - 1);
          if (me >= 0 && me !== s.turn) { s.pass = s.turn; s.turn = me; toast('Quando quiseres, carrega em "Passar a vez" lá em cima.'); }
          saveGame();
        }
        render();
      })(); break;
    }
  });
  // v238: rede de segurança da gravação automática: qualquer toque num botão do jogo agenda uma gravação (junta toques seguidos em 6 s; a nuvem segue no máximo de 5 em 5 min e só se algo mudou)
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-act]'); if (!t) return;
    if (/^(navback|navfwd|closeov|tclear|delteam|totitle)$/.test(t.dataset.act)) return;
    setTimeout(function () { if (S() && !U.mundo && !U.wmode && /^(game|results|match)$/.test(U.screen)) autosaveSoon(); }, 0);
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.dataset && t.dataset.dt) { readDeal(); if (t.dataset.dt === 'fee') $('#feetxt').textContent = money(U.deal.T.fee); $('#dmeter').innerHTML = dealMeterHTML(); }
    else if (t.dataset && t.dataset.ct) { var C = U.ct.C, k = t.dataset.ct; C[k] = (k === 'role') ? t.value : +t.value; if (k === 'wage') $('#wagetxt').textContent = money(C.wage); $('#cmeter').innerHTML = ctMeterHTML(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && (e.target.id === 'pnfn' || e.target.id === 'pnln')) { e.preventDefault(); var sv = document.querySelector('.pnmod [data-act=pnsave]'); if (sv) sv.click(); return; } if (e.key === 'Escape') { var pb = document.querySelector('.pnmod [data-act=pnback]'); if (pb) { pb.click(); return; } } if (e.key === 'Escape') closeOv(); if ((e.key === 'Enter' || (e.key === ' ' && e.target.classList && e.target.classList.contains('tapc'))) && e.target.classList && (e.target.classList.contains('lk') || e.target.classList.contains('tapc'))) { if (e.key === ' ') e.preventDefault(); e.target.click(); } });

  // ---------- v55: botão voltar do telemóvel (History API) ----------
  // Guardas no histórico (history.state.mg = profundidade). Cada "voltar" consome uma e o jogo
  // retrocede por dentro (popup → separador anterior → Painel). As guardas só são repostas num toque
  // do utilizador, porque o Chrome ignora entradas criadas sem interação (history manipulation intervention).
  var BK = { want: 6, d: 0, skip: 0, armed: 0 };
  function bkDepth() { var st = history.state; return st && st.mg ? +st.mg : 0; }
  function bkFill() {
    if (BK.skip) return;
    try { BK.d = bkDepth(); while (BK.d < BK.want) { BK.d++; history.pushState({ mg: BK.d }, ''); } } catch (e) { }
    BK.armed = 0;
  }
  ['pointerdown', 'keydown'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (ev === 'keydown' && (e.altKey || e.metaKey)) return; bkFill(); }, true); });
  function bkTopOv() { var l = document.querySelectorAll('.ov'); return l.length ? l[l.length - 1] : null; }
  // volta ao separador anterior (o mesmo que o voltar do telemóvel); sem anterior, vai ao Painel
  function tabBack() {
    if (!U.nav) U.nav = [];
    var cur = U.tab;
    while (U.ni > 0) { U.ni--; var t = U.nav[U.ni]; if (t !== cur && !lockedFeat(t)) { U.more = false; U.tab = t; render(); return; } }
    U.more = false; U.tab = 'home'; render();
  }
  function appBack() {
    if (document.querySelector('.sgov')) { sgClose(); return 1; }
    var o = bkTopOv();
    if (o) {
      var b = o.querySelector('button.x[data-act]') || o.querySelector('button[data-act="closeov"],button[data-act="tclear"],button[data-act="lvok"]') || ((o.dataset.act === 'closeov' || o.dataset.act === 'tclear') ? o : null);
      if (b) b.click();
      return 1; // popups sem fecho (cartas de recompensa, fim de jogo): fica, termina-se pelos botões
    }
    if (U.more) { U.more = false; render(); return 1; }
    var sc = U.screen;
    if (sc === 'game') {
      if (U.tsel) { U.tsel = null; rerender(); return 1; }
      if (U.tab !== 'home') { tabBack(); return 1; }
      if (U.wmode) { WP.leave(); U.screen = 'handover'; render(); return 1; }
      return 0;
    }
    if (sc === 'setup') { U.screen = U.world ? 'editor' : 'title'; render(); return 1; }
    if (sc === 'editor') { ask('Voltar ao menu e descartar o mundo editado?', 'Descartar', function () { U.world = false; U.screen = 'title'; render(); }); return 1; }
    if (sc === 'join') { if (ON.timer) { clearInterval(ON.timer); ON.timer = null; } U.screen = 'title'; U.join = null; render(); return 1; }
    if (sc === 'match' || sc === 'match0' || sc === 'results') { toast(sc === 'results' ? 'Usa o botão Continuar para seguir.' : 'Jogo a decorrer: usa os botões do ecrã.'); return 1; }
    return 0; // ecrã inicial, Painel ou ecrã de passar a vez
  }
  window.addEventListener('popstate', function () {
    var nd = bkDepth();
    if (BK.skip) { BK.skip = 0; BK.d = nd; return; }
    if (nd > BK.d) { BK.d = nd; return; } // "avançar" do browser
    BK.d = nd;
    var r = 1; try { r = appBack(); } catch (e) { console.error(e); }
    if (r) return;
    // raiz: grava e deixa o próximo "voltar" sair do jogo
    try { if (S() && U.screen !== 'title' && U.screen !== 'solo' && U.screen !== 'friends' && U.screen !== 'setup') cloudFlush(); } catch (e) { }
    BK.armed = 1;
    toast('Carrega outra vez em voltar para sair do Mister.' + (S() && U.screen !== 'title' && U.screen !== 'solo' && U.screen !== 'friends' ? ' O jogo está gravado.' : ''));
    if (nd > 0) { BK.skip = 1; history.go(-nd); }
  });

  ouroHookInit();
  JN.sync(true);
  DB.open().then(function () { return AUTH() ? AUTH().ready : null; }).then(function () { U.authOk = true; render(); return CLD.init(); }).catch(function () {}).then(function () { U.cldTried = 1; if (U.screen === 'title') render(); });
})();
