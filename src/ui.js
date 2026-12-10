// ===================== INTERFACE =====================
(function () {
  'use strict';
  var COLORS = ['#f2c94c', '#56ccf2', '#eb5757', '#6fcf97', '#bb6bd9', '#f2994a', '#2f80ed', '#ff8fab'];
  var U = { screen: 'title', tab: 'home', sqSort: 'pos', sel: null, filt: {}, compSel: null, live: null };
  var $ = function (s) { return document.querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var S = function () { return G.S; };
  function H() { return S().humans[S().turn]; }
  function myClub() { return S().clubs[H().club]; }
  function club(id) { return S().clubs[id]; }
  var POSORD = { GK: 0, DL: 1, DC: 2, DR: 3, HM: 4, ML: 5, MC: 6, MR: 7, WL: 8, AM: 9, WR: 10, ST: 11 };
  function posTag(p) { return '<span class="pos p-' + p + '">' + G.POS_PT[p] + '</span>'; }
  function q(p) { return Math.round(p.ca / 2); }
  function starStr(v) { var f = Math.floor(v), h = v - f >= 0.5; return '<span class="stars">' + '★'.repeat(f) + (h ? '½' : '') + '</span>'; }
  function toast(t, err) { var d = document.createElement('div'); d.className = 'toast' + (err ? ' err' : ''); d.innerHTML = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3800); }
  function cname(id) { return id >= 0 ? esc(club(id).name) : '<span class="dim">Livre</span>'; }
  function money(v) { return G.money(v); }
  function acls(v) { return v >= 16 ? 'a4' : v >= 11 ? 'a3' : v >= 6 ? 'a2' : 'a1'; }
  function initials(n) { return n.replace(/[^A-Za-zÀ-ÿ0-9 ]/g, '').split(' ').filter(function (w) { return w.length > 2 || /\d/.test(w); }).slice(0, 3).map(function (w) { return w[0]; }).join('').toUpperCase() || n.slice(0, 2).toUpperCase(); }
  var CPAL = { r: '#d0102a', b: '#1d4fa0', nb: '#0f2a5c', sk: '#7fc4ec', w: '#ffffff', k: '#15171c', g: '#0b8a3e', y: '#f4c20d', o: '#f08a00', mg: '#7d1f3d', pu: '#6a2f93', pk: '#f2a7c3', gr: '#8a929c', gd: '#d8b04a', br: '#5c3a1e', bg: '#a50044', bb: '#004d98' };
  var CRESTDEF = {}; (function () { 'Amarante:w k s|Chaves:b r s|Feirense:b w s|Penafiel:r k s|Lusitano Évora:g w s|Sanjoanense:w k s|Barakaldo:y k s|Unionistas:w k s|Algeciras:r w s|Antequera:g w s|Sant Andreu:r y s|UD Ourense:b w s|Lumezzane:r b s|Pergolettese:y b s|Renate:b k s|Union Brescia:b w s|Forlì:r w s|Grosseto:r w s|Casarano:r b s|Cavese:b w s|Scafatese:y b s|Amiens:w k s|Académico de Viseu:k w s|Alverca:r y s|Arouca:y b s|Benfica:r w p|Braga:r w p|Casa Pia:k w v|Estoril Praia:y b p|Estrela da Amadora:r g h|Famalicão:b w s|Gil Vicente:r b s|Marítimo:r g v|Moreirense:g w p|Nacional:k w s|Porto:b w s|Rio Ave:g w p|Santa Clara:r w p|Sporting CP:g w h|Vitória de Guimarães:w k p|Académica:k w p|AFS:g w p|Benfica B:r w p|Leixões:r w s|Portimonense:k w s|Porto B:b w s|Sporting CP B:g w h|Tondela:g y s|Torreense:r w p|Vizela:r w s|Farense:k w s|Leça:r w s|Mafra:r w s|Os Belenenses:nb w p|Covilhã:r w p|Varzim:k w s|Vitória SC B:w k p|Oliveirense:r w p|Sp. Braga B:r w p|Beira-Mar:y k s|Salgueiros:r w p|Vitória de Setúbal:g w s|Alverca B:r y s|Santa Clara B:r w p|Sporting de Viana do Alentejo:g w h|Chaves B:b w p|Arsenal:r w p|Aston Villa:mg sk p|Brentford:r w s|Bournemouth:r k s|Brighton:b w s|Chelsea:b w p|Coventry City:sk w p|Crystal Palace:b r s|Everton:b w p|Fulham:w k p|Hull City:o k s|Ipswich Town:b w p|Leeds United:w b p|Liverpool:r y p|Manchester City:sk w p|Manchester United:r w p|Newcastle United:k w s|Nottingham Forest:r w p|Sunderland:r w s|Tottenham Hotspur:w nb p|Birmingham City:b w p|Blackburn Rovers:b w v|Bolton Wanderers:w nb p|Bristol City:r w p|Burnley:mg sk p|Cardiff City:b w p|Charlton Athletic:r w p|Derby County:w k p|Lincoln City:r w s|Middlesbrough:r w p|Millwall:nb w p|Norwich City:y g p|Portsmouth:b w p|Preston North End:w nb p|Queens Park Rangers:b w h|Sheffield United:r w s|Southampton:r w s|Stoke City:r w s|Swansea City:w k p|Watford:y k p|West Bromwich Albion:nb w s|West Ham United:mg sk p|Wolverhampton:o k p|Wrexham:r w p|AFC Wimbledon:b y p|Barnsley:r w p|Blackpool:o w p|Bradford City:mg y s|Bromley:w k p|Burton Albion:y k p|Cambridge United:y k p|Doncaster Rovers:r w h|Huddersfield Town:b w s|Leicester City:b w p|Leyton Orient:r w p|Luton Town:o nb p|Mansfield Town:y b p|MK Dons:w r p|Notts County:k w s|Oxford United:y nb p|Peterborough United:b w p|Plymouth Argyle:g w p|Reading:b w h|Sheffield Wednesday:b w s|Stevenage:r w p|Stockport County:b w p|Wigan Athletic:b w p|Wycombe Wanderers:sk nb p|Alavés:b w s|Athletic Club:r w s|Atlético Madrid:r w s|Barcelona:bg bb s|Celta de Vigo:sk w p|Deportivo de La Coruña:b w s|Elche:w g p|Espanyol:b w s|Getafe:b w p|Levante:bg bb s|Málaga:sk w p|Osasuna:r nb p|Racing Santander:g w p|Rayo Vallecano:w r d|Real Betis:g w s|Real Madrid:w gd p|Real Sociedad:b w s|Sevilla:w r p|Valencia:w k p|Villarreal:y b p|Albacete:w r p|Almería:r w s|Andorra:b y p|Burgos:w k p|Cádiz:y b p|Castellón:k w s|Celta Fortuna:sk w p|Ceuta:w k p|Córdoba:g w s|Eibar:bg bb s|Eldense:b w p|Girona:r w s|Granada:r w s|Las Palmas:y b p|Leganés:b w s|Mallorca:r k p|Real Oviedo:b w p|Real Sociedad B:b w s|Sabadell:b w p|Sporting de Gijón:r w s|Tenerife:w b p|Real Valladolid:w pu p|Real Madrid Castilla:w gd p|Villarreal B:y b p|Bilbao Athletic:r w s|Cartagena:w k s|Huesca:b mg s|Real Zaragoza:w b p|Hércules:b w s|Real Murcia:r w p|Pontevedra:mg w p|Ponferradina:b w s|Mirandés:r k s|Lugo:r w s|Alcorcón:y b s|Gimnàstic:mg w p|Ibiza:sk w p|Racing de Ferrol:g w s|Deportivo Fabril:b w s|Atalanta:b k s|Bologna:r nb s|Cagliari:r nb s|Como:b w p|Fiorentina:pu w p|Frosinone:y b p|Genoa:r nb v|Inter:b k s|Juventus:k w s|Lazio:sk w p|Lecce:y r s|AC Milan:r k s|Monza:r w p|Napoli:sk w p|Parma:w y p|Roma:mg o p|Sassuolo:g k s|Torino:mg w p|Udinese:w k s|Venezia:k g v|Modena:y b s|Palermo:pk k p|Mantova:r w p|Ascoli:w k s|Pisa:b k s|Avellino:g w p|Cesena:w k p|Carrarese:y b s|Benevento:y r s|Cremonese:gr r s|Südtirol:w r p|Hellas Verona:y nb p|Padova:w r p|Sampdoria:b w p|Juve Stabia:y b p|Catanzaro:r y s|Arezzo:mg w p|Virtus Entella:w sk p|Vicenza:r w p|Empoli:b w p|Perugia:r w p|Bari:w r p|Cosenza:b r s|Crotone:r b s|Livorno:mg w p|Pescara:sk w s|Spezia:w k s|Reggiana:mg w p|Catania:r sk s|Salernitana:mg w p|Novara:sk w p|Cittadella:mg w p|Foggia:r k s|Juventus Next Gen:k w s|Inter U23:b k s|Atalanta U23:b k s|Augsburg:r g s|Union Berlin:r w p|Werder Bremen:g w p|Borussia Dortmund:y k p|Elversberg:w k p|Eintracht Frankfurt:r k s|Freiburg:r w p|Hamburger SV:w b p|Hoffenheim:b w p|Köln:w r p|RB Leipzig:w r p|Bayer Leverkusen:r k p|Mainz 05:r w p|Borussia Mönchengladbach:w g p|Bayern München:r w p|Paderborn:b k s|Schalke 04:b w s|VfB Stuttgart:w r p|Hertha BSC:b w s|Arminia Bielefeld:b w s|VfL Bochum:b w p|Eintracht Braunschweig:y b p|Energie Cottbus:r w p|Darmstadt 98:b w p|Dynamo Dresden:y k s|Greuther Fürth:w g p|Hannover 96:r k s|Heidenheim:r b s|Kaiserslautern:r w p|Karlsruher SC:b w p|Holstein Kiel:b w s|Magdeburg:b w s|Nürnberg:r k p|VfL Osnabrück:pu w p|St. Pauli:br w p|VfL Wolfsburg:g w p|Alemannia Aachen:y k s|MSV Duisburg:b w s|Fortuna Düsseldorf:r w p|Rot-Weiss Essen:r w p|Ingolstadt:r k s|Fortuna Köln:r w p|Viktoria Köln:r w p|Waldhof Mannheim:b k s|SV Meppen:b w s|Preußen Münster:g w s|Jahn Regensburg:r w p|Hansa Rostock:b w p|Saarbrücken:b k s|SC Verl:b w p|Wehen Wiesbaden:r w p|Würzburger Kickers:r w p|VfB Stuttgart II:w r p|Hoffenheim II:b w p|Auxerre:w b p|Le Havre:sk nb p|Le Mans:y r s|Lille:r w p|Lorient:o k p|Monaco:r w d|Nice:r k s|Paris Saint-Germain:nb r p|Strasbourg:b w p|Angers:k w s|Brest:r w p|Troyes:b w p|Paris FC:sk nb p|Marseille:w sk p|Toulouse:pu w p|Lens:r y s|Rennes:r k s|Lyon:w r p|Annecy:r w p|Boulogne:r w p|Clermont:r b s|Dijon:r w p|Dunkerque:b w p|Grenoble:b w p|Guingamp:r k s|Laval:o w s|Metz:mg w p|Montpellier:o nb p|Nancy:w r p|Nantes:y g p|Pau:y g p|Red Star:g w p|Reims:r w p|Rodez:r y s|Saint-Étienne:g w p|Sochaux:y b p|Elétrico:g w p|União de Leiria:b w p|Paços de Ferreira:y g p|Olhanense:r k s|Real Avilés:b w p|Cacereño:g w p|Cultural Leonesa:w r p|UD Logroñés:w r p|Mérida:k w s|Real Unión:w b p|Zamora:w k p|Atlético Madrileño:r w s|Europa:w b s|Real Jaén:w g p|AlbinoLeffe:sk nb s|Carpi:w r s|Lecco:sk nb s|Pro Vercelli:w k p|Trento:y b s|Treviso:w sk s|Campobasso:r b s|Gubbio:r b s|Latina:k b s|Ravenna:y r s|Sambenedettese:r b s|Torres:r b s|Vado:r b s|Vis Pesaro:r w p|Altamura:w r p|Audace Cerignola:gr r s|Barletta:w r p|Casertana:r b s|Monopoli:w g s|Picerno:r b s|Potenza:r b s|Savoia:w k s|Bastia:b w p|Quevilly Rouen:r k s|Rouen:r k s|Caen:b r s|Valenciennes:r w p|Cannes:r w p'.split('|').forEach(function (e) { var i = e.lastIndexOf(':'), n = e.slice(0, i), p = e.slice(i + 1).split(' '); CRESTDEF[n] = [CPAL[p[0]], CPAL[p[1]], p[2]]; }); })();
  var KWCOL = [[/^sporting|^sp\. /i, ['g', 'w', 'h']], [/benfica/i, ['r', 'w', 'p']], [/\bporto\b|^fc porto/i, ['b', 'w', 's']], [/acad[ée]mic/i, ['k', 'w', 'p']], [/belenenses/i, ['nb', 'w', 'p']], [/^vit[óo]ria/i, ['w', 'k', 'p']], [/^atl[ée]tico/i, ['r', 'w', 's']], [/^real (madrid|valladolid|mallorca)/i, ['w', 'nb', 'p']]];
  function baseName(n) { return n.replace(/ (B|II|U23|Next Gen)$/, ''); }
  function crestDef(c) {
    var d = CRESTDEF[c.name] || CRESTDEF[baseName(c.name)];
    if (d) return d;
    for (var i = 0; i < KWCOL.length; i++) if (KWCOL[i][0].test(c.name)) { var k = KWCOL[i][1]; return [CPAL[k[0]], CPAL[k[1]], k[2]]; }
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
    if (CLUBCOL[c.name]) return CLUBCOL[c.name];
    var pal = [['#c8102e', '#ffffff'], ['#1d4fa0', '#ffffff'], ['#0a7a3a', '#ffffff'], ['#111111', '#ffffff'], ['#f2c300', '#111111'], ['#5b2a86', '#ffffff'], ['#e86a10', '#111111'], ['#6cabdd', '#111111'], ['#8e1f2f', '#f0bc42'], ['#ffffff', '#c8102e']];
    var h = 0; for (var i = 0; i < c.name.length; i++) h = (h * 31 + c.name.charCodeAt(i)) >>> 0;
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
  function crest(c, px) {
    px = px || 22; c = mainC(c);
    var key = c.name + '|' + (c.col ? c.col.join() : '') + '|' + px;
    if (CRC[key]) return CRC[key];
    var k = clubColors(c), h = hashN(c.name), id = 'cr' + (++CRN), cd = c.col ? null : crestDef(c);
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
      '<g clip-path="url(#' + id + ')">' + body + '</g><path d="' + sh + '" fill="none" stroke="#d9b865" stroke-width="2"/><path d="' + sh + '" fill="none" stroke="#0008" stroke-width=".6"/>' +
      '<text x="20" y="' + (pat === 0 ? 29 : 27) + '" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="' + fs + '" fill="' + tc + '" stroke="' + sc + '" stroke-width="2.2" paint-order="stroke" stroke-linejoin="round">' + esc(txt) + '</text></svg>';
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
    var jawY = [76, 78, 74, 77][jaw];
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
    var lipC = dkc ? '#6a3030' : '#b0605a';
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
  function avFor(p, px) { var c = p.club >= 0 ? S().clubs[p.club] : null; return avatar(p, px, c ? clubColors(c) : null, rarI(p)); }
  function cnC(c, px) { return crest(c, px || 16) + '<span class="cnm">' + esc(c.name) + '</span>'; }
  function flag(n) { return '<span class="dim" style="font-size:11px">' + n + '</span>'; }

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
    put: function (id, title, label, str) {
      if (!CLD.ok) return Promise.resolve(false);
      return CLD.gz(str).then(function (t) {
        var parts = [], i, N = 200000, g = Date.now(); for (i = 0; i < t.length; i += N) parts.push(t.slice(i, i + N));
        var b = CLD.base(), chain = Promise.resolve(), oldM = null;
        parts.forEach(function (p, k) { chain = chain.then(function () { return b.collection('c').doc(id + '_' + g + '_' + k).set({ d: p }); }); });
        return chain.then(function () { return b.collection('m').doc(id).get(); }).then(function (old) {
          oldM = old.exists ? old.data() : null;
          return b.collection('m').doc(id).set({ id: id, title: title, label: label, when: Date.now(), n: parts.length, g: g });
        }).then(function () {
          if (!oldM) return;
          var c2 = Promise.resolve(), k; for (k = 0; k < oldM.n; k++) (function (k) { c2 = c2.then(function () { return b.collection('c').doc(id + '_' + (oldM.g ? oldM.g + '_' : '') + k).delete(); }); })(k);
          return c2.catch(function () {});
        }).then(function () { return true; });
      }).catch(function () { return false; });
    },
    list: function () {
      if (!CLD.ok) return Promise.resolve([]);
      return CLD.base().collection('m').get().then(function (q) { return q.docs.map(function (d) { var x = d.data(); return { name: x.id, title: x.title, label: x.label, when: x.when, cloud: true }; }); }).catch(function () { return []; });
    },
    get: function (id) {
      var b = CLD.base();
      return b.collection('m').doc(id).get().then(function (m) {
        if (!m.exists) return null; var n = m.data().n, out = [], chain = Promise.resolve(), k;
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
      navigator.serviceWorker.ready.then(function (reg) { return firebase.messaging().getToken({ vapidKey: cfg.vapidKey, serviceWorkerRegistration: reg }); })
        .then(function (t) { if (t) return ON.ref().collection('tok').doc(String(ON.slot)).set({ t: t, uid: CLD.uid, upd: Date.now() }); }).catch(function () {});
    }
  };
  var ON = {
    code: null, slot: -1, g: 0, meta: null, busy: false, dirty: false, timer: null, sig: '',
    ref: function (c) { return CLD.db.doc('rooms/' + (c || ON.code)); },
    mk: function () { var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', o = '', i; for (i = 0; i < 5; i++) o += A.charAt(Math.floor(Math.random() * A.length)); return o; },
    store: function () { try { if (ON.code) localStorage.setItem('mfm_online', JSON.stringify({ code: ON.code, slot: ON.slot })); else localStorage.removeItem('mfm_online'); } catch (e) {} },
    saved: function () { try { return JSON.parse(localStorage.getItem('mfm_online') || 'null'); } catch (e) { return null; } },
    putSnap: function () {
      return CLD.gz(G.serialize()).then(function (t) {
        var parts = [], i, N = 200000, g = Date.now(), b = CLD.db.doc('rooms/' + ON.code).collection('c'), chain = Promise.resolve();
        for (i = 0; i < t.length; i += N) parts.push(t.slice(i, i + N));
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
      return ON.putSnap().then(function (r) {
        var slots = st.humans.map(function (h, i) { return { name: h.name, club: h.club, cn: club(h.club).name, uid: i === slot ? CLD.uid : null }; });
        return ON.ref().set({ code: ON.code, host: CLD.uid, g: r.g, n: r.n, turn: st.turn, season: st.season, week: st.week, slots: slots, upd: Date.now(), by: CLD.uid }).then(function () { ON.g = r.g; st.online = ON.code; ON.store(); ON.start(); return true; });
      }).catch(function () { ON.code = null; ON.slot = -1; return false; });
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
          G.waitApply(ON.slot, t.pts, 'Enquanto esperavas, os juniores jogaram ' + (t.ed || 0) + ' torneio(s)' + (t.champ ? ' e foi campeã ' + t.champ + ' vez(es)' : '') + '.');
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
      if (!CLD.ok) return Promise.reject(new Error('Precisas de abrir o jogo dentro do Claude, com a tua conta.'));
      return CLD.db.doc('rooms/' + code).get().then(function (m) { if (!m.exists) throw new Error('Sala não encontrada: ' + code); return m.data(); }).then(function (d) { U.join = { code: code, d: d }; U.screen = 'join'; render(); });
    },
    claim: function (code, i) {
      var r = CLD.db.doc('rooms/' + code);
      return r.get().then(function (m) {
        var d = m.data(), sl = d.slots; if (sl[i].uid && sl[i].uid !== CLD.uid) throw new Error('Esse treinador já foi escolhido por outra pessoa.');
        sl.forEach(function (x, k) { if (k !== i && x.uid === CLD.uid) x.uid = null; });
        sl[i].uid = CLD.uid; return r.update({ slots: sl }).then(function () { return r.get(); });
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
  var WBLOCK = {}; 'offer contract sign dealaccc dealgold ctgold loanin trialsign trialkeep prosign scoutnow rwpick rwflip rwnext rwopen rwdone rwficha'.split(' ').forEach(function (k) { WBLOCK[k] = 'hire'; });
  'endturn autoday onskip chclub addhuman ytplay wtplay wtquick wtgo beginturn aftres finok finskip newgame onnew start totitle load delsave import openeditor edstart edback edbal eddelp edheal ednewp edrichall edsquad'.split(' ').forEach(function (k) { WBLOCK[k] = 'turn'; });
  function wBlocked(a, d) {
    if (WBLOCK[a]) return WBLOCK[a];
    if (a === 'dealopen') { var o = d.o ? S().offers.filter(function (x) { return x.id === +d.o; })[0] : null; if (!o || o.to !== myClub().id) return 'hire'; }
    if (a === 'ctopen' && d.mode !== 'renew') return 'hire';
    if (a === 'ctopen' || a === 'ctsend' || a === 'ctacc') { var pid = a === 'ctopen' ? +d.p : U.ct && U.ct.pid, p = S().players[pid]; if (p && p.trial) return 'hire'; if (a !== 'ctopen' && U.ct && U.ct.mode !== 'renew') return 'hire'; }
    if (a === 'dealsend' && (!U.deal || U.deal.side !== 'sell')) return 'hire';
    if (a === 'invuse' && d.k === 'gold') return 'hire';
    return 0;
  }
  var WJ = { log: [], on: 0 };
  'facUpgrade buyLic stadExpand setTix skSet ctAct invDbl invLvl invPts release renew contractNegotiate dealRespond dealWithdraw respondOffer loanRespond loanRecall loanOut reqRespond stfHire stfFire boardAsk youthTrain scoutSend scoutRecall prospectDismiss promoteYouth releaseYouth upgrade'.split(' ').forEach(function (k) {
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
      if (!quiet && p.j && p.j.length) G.msg(h, 'Feito enquanto esperavas', 'Aplicámos <b>' + p.j.length + '</b> ação(ões) que fizeste enquanto esperavas (vendas, renovações, academia, clube…).' + (fail.length ? ' Algumas já não foram possíveis com o jogo atualizado:<br>• ' + fail.map(esc).join('<br>• ') : ''));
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
  function saveLabel() { var s = S(); if (!s.humans.length) return 'Mundo editado (sem treinadores) · ' + G.weekDate(s.season, s.week); return s.humans.map(function (h) { return h.name + ' (' + club(h.club).name + ')'; }).join(', ') + ' · ' + G.weekDate(s.season, s.week); }
  function cloudChip() {
    var el = $('#cldchip'); if (!el) return;
    var st = U.cloudSt;
    el.innerHTML = !CLD.ok ? '<i>💾</i>Só neste dispositivo' : st === 'busy' ? '<i>☁️</i>A sincronizar…' : st === 'err' ? '<i>⚠️</i>Falhou a sincronização' : U.cloudAt ? '<i>☁️</i>Sincronizado ' + new Date(U.cloudAt).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }) : '<i>☁️</i>Online';
    el.title = !CLD.ok ? 'Sem sessão Claude neste dispositivo: o jogo fica só aqui. Exporta uma cópia pelo menu.' : 'O jogo é gravado na tua conta e abre no telemóvel ou PC.';
  }
  var cloudBusy = false, cloudPend = null, cloudLast = 0, cloudTimer = null;
  function cloudPush(id, title, label, str, force) {
    if (!CLD.ok) { cloudChip(); return; }
    cloudPend = { id: id, title: title, label: label, str: str };
    var wait = force ? 0 : Math.max(0, 60000 - (Date.now() - cloudLast));
    if (cloudTimer) clearTimeout(cloudTimer);
    cloudTimer = setTimeout(cloudRun, wait);
  }
  function cloudRun() {
    cloudTimer = null; if (!cloudPend) return;
    if (cloudBusy) { cloudTimer = setTimeout(cloudRun, 2000); return; }
    var p = cloudPend; cloudPend = null; cloudBusy = true; U.cloudSt = 'busy'; cloudChip();
    CLD.put(p.id, p.title, p.label, p.str).then(function (ok) { cloudBusy = false; cloudLast = Date.now(); U.cloudSt = ok ? 'ok' : 'err'; if (ok) U.cloudAt = Date.now(); U.cloudOK = ok; cloudChip(); });
  }
  function cloudFlush() { if (S() && U.screen !== 'title' && U.screen !== 'setup') { try { saveGame(); } catch (e) {} if (cloudPend) { if (cloudTimer) clearTimeout(cloudTimer); cloudRun(); } } }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') cloudFlush(); else if (U.screen === 'title') render(); });
  window.addEventListener('pagehide', cloudFlush);
  function saveGame(title) {
    if (U.wmode) { WP.put(WP.capture()); return Promise.resolve(true); }
    var s = S();
    if (!s.saveId) s.saveId = 'g' + Date.now().toString(36);
    if (title) s.saveTitle = title;
    if (!s.saveTitle) s.saveTitle = s.humans.length ? 'Jogo de ' + s.humans.map(function (h) { return h.name; }).join(', ') : 'Mundo editado';
    var str = G.serialize(), label = saveLabel();
    cloudPush(s.saveId, s.saveTitle, label, str, !!title);
    return DB.put(s.saveId, label, str, s.saveTitle).then(function (ok) { if (!ok && !CLD.ok) toast('Não foi possível gravar neste browser. Usa "Exportar ficheiro" no menu.', true); return ok; });
  }
  var autoTimer = null;
  function autosaveSoon() { if (U.screen === 'editor') return; if (autoTimer) clearTimeout(autoTimer); autoTimer = setTimeout(function () { autoTimer = null; if (S()) saveGame(); }, 1500); }
  function exportFile() {
    var data = G.serialize(), name = 'mister-' + S().season + '-semana' + S().week + '.json';
    var fallback = function () {
      try { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000); }
      catch (e) { toast('Não foi possível exportar aqui.', true); }
    };
    var use = window.claude && window.claude.use;
    if (!use) return fallback();
    window.claude.use('downloads').then(function (dl) {
      if (!dl) return fallback();
      return dl.save({ filename: name, data: data }).then(function () { toast('Ficheiro exportado: ' + name); }, function () { toast('A transferência foi cancelada.', true); });
    }, fallback);
  }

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
    var COLP = { 'GM': 6, 'GS': 6, 'Nac': 6, 'Contrato': 5, 'Salário/sem': 5, 'Salário': 5, 'Competição': 5, 'V': 4, 'E': 4, 'D': 4, 'Nota': 4, 'G': 4, 'Moral': 4, 'Cidade': 4, 'Liga': 3, 'Vem de': 3, 'Forma': 3, 'J': 2, 'Potencial': 2, 'Valor': 1, 'A': 4, 'HJ': 5, '🟨': 6, '🟥': 6 };
    var ALLC = {};
    function sig(t) { var hr = t.rows[0]; return hr ? hr.textContent.replace(/\s+/g, '') : ''; }
    function fit(t) {
      var w = t.parentElement; if (!w || !w.classList.contains('tbl-wrap')) return;
      var old = t.querySelectorAll('.hc'); for (var i = 0; i < old.length; i++) old[i].classList.remove('hc');
      t.classList.remove('cut', 'hid-comp');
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
          if (hr.cells[cc.i].textContent.trim() === 'Competição') t.classList.add('hid-comp');
        });
      }
      if (hid || ALLC[key]) {
        if (hid) t.classList.add('cut');
        w.insertAdjacentHTML('afterend', '<button class="sm colbtn" type="button" data-key="' + key.replace(/"/g, '') + '">' + (ALLC[key] ? '◂ Menos colunas' : 'Mais colunas ▸') + '</button>');
      }
    }
    function fitAll(force) { var ts = document.querySelectorAll(force ? '.tbl-wrap > table' : '.tbl-wrap > table:not([data-fit])'); for (var i = 0; i < ts.length; i++) fit(ts[i]); }
    var mark0 = mark; mark = function () { mark0(); fitAll(false); };
    var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { fitAll(true); }, 150); });
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.colbtn'); if (!b) return;
      var w = b.previousElementSibling, t = w && w.querySelector('table'); if (!t) return;
      var key = sig(t); if (ALLC[key]) delete ALLC[key]; else ALLC[key] = 1; fit(t);
    });
    if (typeof MutationObserver !== 'undefined') new MutationObserver(function () { if (!q) q = requestAnimationFrame(mark); }).observe(document.body, { childList: true, subtree: true });
  })();
  function render() {
    var app = $('#app');
    if (AUTH() && !U.authOk) { app.innerHTML = '<div class="handover"><div><div class="big">Mister</div><p class="dim">A ligar…</p></div></div>'; return; }
    if (needLogin()) return loginScreen(app);
    if (U.screen === 'title') return titleScreen(app);
    if (U.screen === 'setup') return setupScreen(app);
    if (U.screen === 'editor') return editorScreen(app);
    if (ON.code && S() && S().humans.length > 1 && U.screen === 'game' && S().turn !== ON.slot) U.screen = 'handover';
    if (U.screen === 'join') return joinScreen(app);
    if (U.screen === 'handover' && ON.code && S() && S().turn !== ON.slot) return waitScreen(app);
    if (U.screen === 'handover' && ON.code && S() && S().turn === ON.slot) { if (S().mday) { U.screen = 'match0'; setTimeout(playMine, 0); return; } U.screen = 'game'; U.msgSel = null; }
    if (U.screen === 'handover') return handoverScreen(app);
    if (U.screen === 'match') return matchScreen(app);
    if (U.screen === 'results') return resultsScreen(app);
    gameScreen(app); cloudChip(); autoUI(); if (U.autoOn && !U.dt) autoStart(); lvPopups(); sgPopups();
  }

  // ---------- v48: nível de treinador, funções desbloqueadas e tutoriais ----------
  var TUT = {
    base: { t: 'O essencial do Mister', b: [
      '<b>🏠 Painel</b>: o resumo da semana, com o próximo jogo e a lista do que precisa da tua atenção. Toca numa linha para ir direto ao assunto.',
      '<b>✉️ Mensagens</b>: a direção, os jogadores e os outros clubes falam contigo aqui. As importantes param o avanço automático.',
      '<b>👥 Plantel</b>: toca num jogador para ver a ficha, a evolução, o contrato e renovar. As colunas ordenam a lista.',
      '<b>📋 Tática</b>: escolhe o sistema, a mentalidade e o onze. Toca num lugar do campo para trocar o jogador. "Escolher melhor onze" faz tudo por ti.',
      '<b>📅 Calendário, 📊 Tabelas e 🏆 Taças</b>: os jogos, as classificações e as eliminatórias.',
      '<b>👔 Treinador</b>: o teu nível, o que cada nível abre, o contrato e as <b>skills</b>: barras em que escolhes onde apostar (por exemplo moral ou condição física).',
      '<b>▶ Avançar</b>: passa os dias até ao jogo. No dia do jogo carrega em <b>Jogar jornada</b> e vês o jogo ao vivo, com substituições.'],
      tip: 'Ganhas experiência de treinador com vitórias, títulos, jovens promovidos, bom ambiente no balneário e melhorando a academia. Cada nível até ao 10 abre uma função nova.' },
    transfers: { t: 'Mercado', b: [
      '<b>Procurar</b>: filtra jogadores por posição, idade, qualidade e preço. Toca num para ver a ficha e fazer uma proposta.',
      '<b>Negócios</b>: as propostas que fizeste e as que recebeste pelos teus jogadores. Primeiro acordas com o clube, depois o contrato com o jogador.',
      '<b>Observados</b> e <b>Olheiros</b>: guarda jogadores na lista e manda olheiros a regiões para descobrir talentos.',
      '<b>Empréstimos</b>: cede jogadores para ganharem minutos e recebe um relatório mensal.',
      'O mercado só está aberto no verão (até à semana 6) e em janeiro. Jogadores livres podem ser contratados em qualquer altura.'],
      tip: 'Com nível de treinador mais alto, os jogadores aceitam contratos mais facilmente e pedem salários um pouco mais baixos.' },
    youth: { t: 'Academia', b: [
      'Os teus jovens estão divididos por escalões: <b>Juniores</b> (16-18) e, com a academia nos níveis 10, 20 e 30, Juvenis, Iniciados e Infantis.',
      'Usa os <b>treinos</b> para gastar pontos de evolução na qualidade ou no potencial de cada jovem.',
      'Só os Juniores sobem à equipa principal. Aos 18 sobem normalmente; aos 19 têm de subir ou sair.',
      'Os <b>torneios de juniores</b> (5 contra 5) dão pontos de evolução e troféus. Podes jogá-los ao vivo ou simular.',
      'Melhorar a academia traz jovens melhores e dá experiência de treinador.'],
      tip: 'Cada jovem que promoves à equipa principal dá experiência de treinador, mais ainda se tiver muito potencial.' },
    dress: { t: 'Balneário', b: [
      '<b>Capitão</b>: um bom líder acalma discussões e levanta a moral de todos.',
      '<b>Pedidos</b>: jogadores pedem aumentos ou mais minutos. Responde a tempo: ignorar um pedido deixa-os descontentes.',
      '<b>Promessas</b>: se prometeres minutos, cumpre nas 10 semanas seguintes.',
      '<b>Menos motivados</b> e <b>grupos</b>: vê quem está em baixo antes que o ambiente piore.'],
      tip: 'Um balneário feliz (moral média alta) dá experiência todos os meses. Com nível mais alto, há menos pedidos e a moral tende a ser maior.' },
    prep: { t: 'Preparação do jogo', b: [
      '<b>Relatório do adversário</b>: o sistema, os pontos fortes e os jogadores perigosos do próximo rival.',
      '<b>Bolas paradas</b>: escolhe quem marca penáltis, livres e cantos.',
      '<b>Instruções individuais</b>: diz a cada jogador se deve ser mais defensivo ou ofensivo.'] },
    club: { t: 'Clube, estádio e finanças', b: [
      '<b>Finanças</b>: saldo, receitas e despesas da época.',
      '<b>Bilhetes</b>: preços mais altos dão mais dinheiro mas enchem menos o estádio.',
      '<b>Instalações</b>: melhora o centro de treino, o departamento médico e o estádio. As obras demoram e custam dinheiro.',
      '<b>Palmarés</b>: os troféus do clube.'] },
    acc: { t: 'Contas e empréstimos', b: [
      '<b>Contas do clube</b>: o detalhe de cada receita e despesa, semana a semana.',
      '<b>Jogadores emprestados</b>: onde estão, quantos jogos fizeram e como estão a evoluir.'] },
    board: { t: 'Direção e equipa técnica', b: [
      '<b>Direção</b>: a confiança da direção depende dos resultados e do objetivo da época. Podes pedir dinheiro ou melhorias.',
      '<b>Equipa técnica</b>: contrata adjuntos, preparadores físicos, treinadores de jovens e olheiros. Cada um melhora uma parte do clube.',
      'Os bons técnicos custam caro: vê o salário antes de contratar.'] },
    stats: { t: 'Marcadores e prémios', b: [
      '<b>Marcadores</b>: golos, assistências, notas e homens do jogo de todas as competições, e o teu clube nos rankings.',
      '<b>Prémios</b>: no fim da época há gala com Bola de Ouro, Melhor Jovem, Melhor Marcador e outros. Vê a corrida aos prémios durante a época.'] },
    world: { t: 'Histórico e mundo', b: [
      '<b>Histórico</b>: os campeões, as taças e os melhores marcadores de cada época.',
      '<b>Clubes</b>: espreita o plantel de qualquer clube do mundo.',
      '<b>Treinadores</b>: os troféus e as épocas de cada treinador da casa.'],
      tip: 'A partir daqui tens o jogo todo aberto. Continua a subir de nível: os jogadores ficam cada vez mais felizes contigo.' }
  };
  function featK(k) { return G.FEAT.filter(function (f) { return f.k === k; })[0]; }
  function lockedFeat(tab) { var s = S(), h = s && s.humans && H(); if (!h) return null; var f = G.featOf(tab); return f && !G.featOpen(h, f.k) ? f : null; }
  function tutBody(k) { var T = TUT[k]; return '<ul class="tutl">' + T.b.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' + (T.tip ? '<p class="tutip">💡 ' + T.tip + '</p>' : ''); }
  function showTut(k, mode) {
    var f = featK(k), T = TUT[k], h = H(), go = f.tabs[0], open = G.featOpen(h, k);
    var head = mode === 'unlock' ? '<div class="lvup"><span class="lvst">⭐</span><div><div class="dim">Nível ' + f.lv + ' de treinador</div><h2 style="margin:0">Desbloqueaste: ' + f.ic + ' ' + esc(f.n) + '</h2></div></div>'
      : mode === 'locked' ? '<div class="lvup lkd"><span class="lvst">🔒</span><div><div class="dim">Abre no nível ' + f.lv + ' de treinador (estás no ' + G.coachLv(h) + ')</div><h2 style="margin:0">' + f.ic + ' ' + esc(f.n) + '</h2></div></div>'
      : '<h2>' + f.ic + ' ' + esc(T.t) + '</h2>';
    var btns = mode === 'unlock' ? '<button data-act="lvok">Mais tarde</button><button class="pri" data-act="lvgo" data-t="' + go + '">Abrir ' + esc(f.n) + ' ▶</button>'
      : mode === 'locked' ? '<button data-act="lvinfo">Como subir de nível</button><button class="pri" data-act="closeov">Entendido</button>'
      : (open && k !== 'base' ? '<button class="pri" data-act="lvgo" data-t="' + go + '">Abrir ' + esc(f.n) + ' ▶</button>' : '<button class="pri" data-act="closeov">Fechar</button>');
    closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov"' + (mode === 'unlock' ? '' : ' data-act="closeov"') + '><div class="modal tutm" data-stop="1">' + (mode === 'unlock' ? '' : '<button class="x sm" data-act="closeov">✕</button>') + head +
      (mode === 'locked' ? '<p class="dim">O que vais poder fazer:</p>' : mode === 'unlock' ? '<p class="dim">Mini tutorial: o que dá para fazer aqui.</p>' : '') + tutBody(k) +
      '<div class="row" style="margin-top:10px"><span class="grow"></span>' + btns + '</div></div></div>');
  }
  function lvProg(h) { var L = G.coachLv(h), a = G.lvXp(L), b = G.lvXp(L + 1), x = h.xp || 0; return L >= G.LV_MAX ? { L: L, pct: 100, txt: 'nível máximo' } : { L: L, pct: Math.max(0, Math.min(100, Math.round((x - a) / (b - a) * 100))), txt: Math.floor(x - a) + ' / ' + (b - a) + ' XP' }; }
  function tabHelp(m) {
    var h = H();
    var p = lvProg(h);
    m.innerHTML = '<div class="panel lvpan todo2" data-act="tab" data-t="coach"><span class="lvbig">⭐ ' + p.L + '</span><span class="grow"><b>Nível de treinador</b><div class="lvbar"><i style="width:' + p.pct + '%"></i></div><span class="dim">' + p.txt + ' · abre o menu 👔 Treinador para ver os níveis, as skills e o contrato</span></span><span class="dim">›</span></div>' + '<div class="panel"><h3>Tutoriais</h3><p class="dim" style="margin:0 0 8px">' + (h.lvAll ? 'Neste jogo tens todas as funções abertas. Revê qualquer tutorial quando quiseres.' : 'Cada nível de treinador até ao 10 abre uma função nova. Revê aqui o tutorial de cada uma.') + '</p>' +
      G.FEAT.map(function (f) { var op = G.featOpen(h, f.k); return '<div class="todo2' + (op ? '' : ' lkrow') + '" data-act="tut" data-k="' + f.k + '"><span>' + (op ? f.ic : '🔒') + '</span><span class="grow"><b>' + esc(TUT[f.k].t) + '</b>' + (op ? '' : ' <span class="dim">· abre no nível ' + f.lv + '</span>') + '</span><span class="dim">›</span></div>'; }).join('') + '</div>';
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
  function coachLevels(h) {
    var L = G.coachLv(h), rows = [];
    for (var n = 2; n <= 10; n++) {
      var f = G.FEAT.filter(function (x) { return x.lv === n; })[0], sk = G.SK.filter(function (x) { return x.lv === n; });
      var got = h.lvAll || L >= n, what = (f ? f.ic + ' ' + esc(f.n) : '') + sk.map(function (x) { return (f ? ' + ' : '') + 'barra ' + x.ic + ' ' + esc(x.n); }).join('');
      rows.push('<div class="lvrow' + (got ? ' got' : '') + (L + 1 === n && !h.lvAll ? ' nxt' : '') + '"><b>' + n + '</b><span class="grow">' + what + '</span><span>' + (got ? '✓' : '🔒') + '</span></div>');
    }
    rows.push('<div class="lvrow' + (L >= 11 ? ' got' : '') + '"><b>11–' + G.LV_MAX + '</b><span class="grow">Cada nível aumenta a força das barras e os efeitos do nível (moral, pedidos, salários)</span><span>' + (L >= G.LV_MAX ? '✓' : '') + '</span></div>');
    return rows.join('');
  }
  function tabCoach(m) {
    var h = H(), c = myClub(), p = lvProg(h), e = G.lvEff(h), T = G.ctEnsure(h), B = h.board || { conf: 50 }, s = S();
    var nx = G.FEAT.filter(function (f) { return !G.featOpen(h, f.k); })[0], nsk = G.SK.filter(function (x) { return !G.skOpen(h, x.k); })[0];
    var amp = Math.round(G.skAmp(h) * 100), dirty = U.skd && Object.keys(U.skd).some(function (k) { return U.skd[k] !== G.skVal(h, k); });
    var yrs = T.cy - s.season, base = G.coachBase(h), used = T.act === s.season;
    m.innerHTML =
      '<div class="panel lvpan coachhd"><div class="row"><span class="lvbig">⭐ ' + p.L + '</span><div class="grow"><b>' + esc(h.name) + '</b> <span class="dim">· treinador do ' + esc(c.name) + '</span><div class="lvbar"><i style="width:' + p.pct + '%"></i></div><span class="dim">' + p.txt + (nx ? ' · próxima função: ' + nx.ic + ' ' + esc(nx.n) + ' no nível ' + nx.lv : nsk ? ' · próxima barra: ' + nsk.ic + ' ' + esc(nsk.n) + ' no nível ' + nsk.lv : '') + '</span></div></div>' +
      '<div class="cstats"><span><small>Força das barras</small><b>' + amp + '%</b></span><span><small>Salário</small><b>' + money(T.w) + '/sem.</b></span><span><small>Contrato até</small><b>' + (T.cy + 1) + '</b></span><span><small>Confiança da direção</small><b>' + Math.round(B.conf) + '%</b></span></div></div>' +
      invPanel(h) + '<div class="panel"><div class="row"><h3 class="grow" style="margin:0">Skills do treinador</h3>' + (dirty ? '<button class="sm" data-act="skreset">Desfazer</button><button class="pri sm" data-act="sksave">Guardar</button>' : '') + '</div>' +
      '<p class="dim" style="margin:4px 0 8px">Puxa cada barra para o lado em que queres apostar. No meio ficas com metade de cada efeito; num extremo ganhas tudo de um lado e nada do outro. A força total cresce com o teu nível (agora ' + amp + '%). Depois de guardar, cada barra só volta a mudar ao fim de ' + G.SK_GAP + ' semanas.</p>' +
      G.SK.map(function (d) { return skRow(h, d); }).join('') + '</div>' +
      '<div class="grid2"><div class="panel"><h3>Contrato</h3>' +
      '<div class="ckv"><span>Salário</span><b>' + money(T.w) + '/sem.</b></div><div class="ckv"><span>Termina</span><b>Junho de ' + (T.cy + 1) + (yrs <= 0 ? ' (esta época)' : '') + '</b></div><div class="ckv"><span>No clube desde</span><b>' + T.since + '/' + String(T.since + 1).slice(2) + '</b></div><div class="ckv"><span>Salário de mercado para o teu nível</span><b>' + money(base) + '/sem.</b></div><div class="ckv"><span>Ganhos na carreira</span><b>' + money(T.earn) + '</b></div>' + (T.bon ? '<div class="ckv"><span>dos quais prémios por títulos</span><b>' + money(T.bon) + '</b></div>' : '') +
      '<div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px">' +
      '<button class="sm" data-act="ctact" data-k="raise"' + (used ? ' disabled' : '') + '>Pedir aumento</button>' +
      '<button class="sm" data-act="ctact" data-k="cut"' + (used ? ' disabled' : '') + '>Abdicar de 20%</button>' +
      '<button class="sm" data-act="ctact" data-k="renew"' + (yrs > 1 ? ' disabled' : '') + '>Renovar contrato</button></div>' +
      '<ul class="tutl dim"><li><b>Pedir aumento</b>: +15% (ou o salário de mercado), precisa de 60% de confiança e baixa-a 8%.</li><li><b>Abdicar de 20%</b>: o clube poupa e a direção ganha 6% de confiança.</li><li>Só uma destas por época. Renovar é possível nas duas últimas épocas do contrato, com 50% de confiança.</li><li>O salário sai das contas do clube; títulos dão prémio de 3 a 6 semanas de salário.</li></ul></div>' +
      '<div class="panel"><h3>O que dá cada nível</h3><div class="lvrows">' + coachLevels(h) + '</div>' +
      '<h3 style="margin-top:8px">Efeitos do teu nível</h3><ul class="tutl"><li>Moral dos jogadores tende a ser <b>+' + String(e.mor).replace('.', ',') + '</b> mais alta.</li><li><b>' + e.req + '%</b> menos pedidos de aumento e de minutos.</li><li>Contratos aceites com mais facilidade e salários pedidos <b>−' + String(e.wage).replace('.', ',') + '%</b>.</li><li>Jogadores à experiência com <b>+' + e.stay + '%</b> de vontade de ficar.</li></ul></div></div>' +
      lvXpPanel(h);
  }
  function lvXpPanel(h) {
    var src = (h.xpl || []).slice(0, 8);
    return '<div class="panel"><h3>Como ganhar experiência</h3><ul class="tutl"><li>Vitórias (10 XP), empates (5) e derrotas (2). Jogos europeus valem mais.</li><li>Títulos: campeonato ou taça 150, subida de divisão 120, provas europeias 300, torneios de juniores 40.</li><li>Promover jovens da academia à equipa principal: 25 a 50.</li><li>Balneário feliz no fim de cada mês: até 15. Responder bem a pedidos e cumprir promessas também conta.</li><li>Melhorar a academia: 20 ou mais por nível.</li></ul>' +
      (src.length ? '<h3 style="margin-top:8px">Experiência recente</h3><div class="dim">' + src.map(function (x) { return '+' + String(x.v).replace('.', ',') + ' ' + esc(x.t) + ' <span style="opacity:.7">(' + G.weekDate(Math.floor(x.w / 60), x.w % 60) + ')</span>'; }).join('<br>') + '</div>' : '') + '</div>';
  }
  function skLive(k, v) {
    var h = H(), d = G.SK.filter(function (x) { return x.k === k; })[0], row = document.querySelector('.skrow[data-sk="' + k + '"]'); if (!row || !d) return;
    var r = (v + 100) / 2, sm = row.querySelectorAll('.skbar small'), fx = row.querySelectorAll('.skfx span'), inp = row.querySelector('input');
    sm[0].textContent = (100 - r) + '%'; sm[1].textContent = r + '%'; inp.style.setProperty('--bg', skBg(r));
    fx[0].textContent = '◀ ' + skSideTxt(h, d, 'L', v); fx[1].textContent = skSideTxt(h, d, 'R', v) + ' ▶';
  }
  function lvPopups() {
    var s = S(); if (!s || U.screen !== 'game' || U.wmode || document.querySelector('.ov')) return;
    var h = H(); if (!h) return;
    h.tut = h.tut || {};
    if (!h.lvAll && !h.tut.base) { h.tut.base = 1; return showTut('base', 'help'); }
    while (h.lvq && h.lvq.length) {
      var L = h.lvq[0], f = G.FEAT.filter(function (x) { return x.lv === L; })[0];
      if (f && !h.lvAll) { h.tut[f.k] = 1; return showTut(f.k, 'unlock'); }
      h.lvq.shift(); toast('⭐ Subiste ao nível ' + L + ' de treinador! Os jogadores confiam mais em ti.');
    }
    if (G.rwCur(h)) { return showRw(); }
  }
  // ---------- v54: celebração de contratação (carta animada com faíscas) ----------
  var SGA_OUT = ['REM', 'PAS', 'DES', 'TÉC', 'VEL', 'FÍS'], SGA_GK = ['REF', 'MÃO', 'SAÍ', 'PAS', 'AGI', 'FÍS'];
  var SG_COL = [['#ffffff', '#c9d2e0', '#f0d98f'], ['#bfe0ff', '#3f93ee', '#ffffff'], ['#e7d0ff', '#a05ef2', '#ffd6ff'], ['#fff1bf', '#e9a62a', '#ffffff'], ['#ffd0c2', '#e8352c', '#ffb000']];
  function sgPopups() {
    var s = S(); if (!s || U.screen !== 'game' || U.wmode || document.querySelector('.sgov')) return;
    if (ON.code && s.turn !== ON.slot) return;
    var id = G.sgTake(s.turn); if (id == null) return;
    var p = s.players[id]; autosaveSoon();
    celebrate(p, p.trial ? 'trial' : 'sign');
  }
  function celebrate(p, kind) {
    var old = document.querySelector('.sgov'); if (old) old.remove();
    var c = myClub(), r = G.rarOf(p), known = rarI(p) >= 0, rr = known ? r : 0, at = G.attrs(p), lb = p.pos === 'GK' ? SGA_GK : SGA_OUT;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var hd = kind === 'card' ? '🃏 Carta de jogador' : kind === 'trial' ? '🧪 Chegou à experiência' : '🎉 Novo reforço!';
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
    var stats = lb.map(function (l, i) { return '<span style="--i:' + i + '"><b>' + at[i] + '</b><small>' + l + '</small></span>'; }).join('');
    var html = '<div class="sgov rr' + rr + (rr >= 3 ? ' hot' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(hd.replace(/^\S+\s/, '') + ': ' + G.fullName(p)) + '" tabindex="-1">' +
      '<div class="sgrays"></div>' +
      '<div class="sgwrap"><div class="sghd">' + esc(hd) + '</div>' +
      '<div class="sgcard' + (q(p) >= 95 ? ' fire' : '') + '"><div class="sgshine"></div>' +
      '<div class="sgtop"><span class="sgq"><b>' + q(p) + '</b><small>' + G.POS_PT[p.pos] + '</small></span>' + (known ? '<span class="rarb r' + r + '">' + G.RAR[r].n + '</span>' : '<span class="rarb rq">Raridade ?</span>') + '</div>' +
      '<div class="sgav">' + avatar(p, 120, clubColors(c), known ? r : -1) + '</div>' +
      '<div class="sgnm">' + esc(G.pname(p)) + '</div><div class="sgmeta">' + p.age + ' anos · ' + esc(p.nat) + ' · ' + starStr(G.starsPA(p, c.id)) + '</div>' +
      '<div class="sgat">' + stats + '</div></div>' +
      '<div class="sgsub">' + esc(sub) + '</div><div class="sgtap">Toca para continuar</div></div><div class="sgfx" aria-hidden="true">' + fx + '</div></div>';
    document.body.insertAdjacentHTML('beforeend', html);
    var ov = document.querySelector('.sgov'); if (ov) try { ov.focus({ preventScroll: true }); } catch (e) {}
  }
  function sgClose() { var o = document.querySelector('.sgov'); if (!o) return; o.classList.add('out'); setTimeout(function () { o.remove(); sgPopups(); }, 180); }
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
    var n = h.rwq.length, ph2 = R.pk.length >= G.RW_PICK;
    var hd = '<div class="rwhd"><span class="lvst">⭐</span><div><div class="dim">Nível ' + R.L + ' de treinador' + (n > 1 ? ' · recompensa 1 de ' + n : '') + '</div><h2 style="margin:0">' + (ph2 ? 'Carta de jogador' : 'Recompensa de nível') + '</h2></div></div>', body, foot;
    if (!ph2) {
      var done = R.pk.length >= G.RW_PICK;
      body = '<p class="rwtip">' + (done ? 'Ficaste com estas duas. Agora vem a carta de jogador!' : 'Escolhe <b>' + G.RW_PICK + '</b> cartas. ' + (R.pk.length ? 'Falta 1.' : '')) + '</p><div class="rwgrid rwi">' +
        R.it.map(function (k, i) { var on = R.pk.indexOf(i) >= 0; return rwCard(i, 'rwpick', on || done ? rwItFace(k) : '', on ? 'on nt' : done ? 'on rv nt' : '', 'it'); }).join('') + '</div>';
      foot = '<button class="pri" data-act="rwnext"' + (done ? '' : ' disabled') + '>Cartas de jogador ▶</button>';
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
    if (r.k === 'cash') toast('💶 +' + money(50000) + ' no saldo do clube.');
    if (R.pk.length >= G.RW_PICK) {
      U.rwBusy = 1;
      setTimeout(function () {
        document.querySelectorAll('.rwc:not(.on)').forEach(function (x, j) { setTimeout(function () { x.classList.add('rv'); rwFlipEl(x, rwItFace(R.it[+x.dataset.i])); }, j * 120); });
        var t = document.querySelector('.rwtip'); if (t) t.innerHTML = 'Ficaste com estas duas. Agora vem a carta de jogador!';
        var nb = document.querySelector('[data-act="rwnext"]'); if (nb) nb.disabled = false; U.rwBusy = 0;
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
      U.rwBusy = 0; celebrate(p, 'card');
    }, 1100);
  }
  // inventário (menu Treinador)
  function invPanel(h) {
    var inv = G.invOf(h), R = h.rwq ? h.rwq.length : 0;
    var it = function (k, n, extra) { var I = G.RW_IT[k]; return '<button class="invt' + (n ? '' : ' none') + '" data-act="invuse" data-k="' + k + '"><span class="rwic">' + I.ic + '</span><span class="grow"><b>' + esc(k === 'pts' ? 'Pontos de evolução' : I.n) + '</b><small>' + (extra || esc(I.d)) + '</small></span><b class="invn">' + n + '</b></button>'; };
    return '<div class="panel"><div class="row"><h3 class="grow" style="margin:0">🎒 Inventário</h3>' + (R ? '<button class="pri sm" data-act="rwopen">🃏 Abrir recompensas (' + R + ')</button>' : '') + '</div>' +
      '<p class="dim" style="margin:4px 0 8px">Cada subida de nível dá cartas: escolhes 2 itens e viras 1 carta de jogador. Os bilhetes ficam aqui guardados até os usares.</p><div class="invg">' +
      it('pts', inv.pts) + it('lvl', inv.lvl) + it('gold', inv.gold, 'No ecrã do contrato: aceita de certeza, por metade do salário. Até ' + G.goldMax(myClub()) + ' de qualidade (+20% da média da equipa).') + it('dbl', inv.dbl, h.dblOn ? '<b class="win">Ativo: o próximo jogo dá prémios a dobrar.</b>' : esc(G.RW_IT.dbl.d)) + '</div></div>';
  }
  function invUse(k) {
    var h = H(), inv = G.invOf(h), I = G.RW_IT[k], c = myClub(), html;
    if (k === 'gold') html = '<p>' + esc(I.d) + '</p><p class="dim">Tens <b>' + inv.gold + '</b>. Abre um jogador no Mercado (ou um jogador livre), negocia e, no ecrã do contrato, carrega em <b>🏅 Usar Contrato Gold</b>. Se o jogador nem quiser ouvir a proposta, o botão aparece também na negociação com o clube.</p><p class="dim">Só serve para jogadores até <b>20% acima da qualidade média da tua equipa</b> (média dos 11 melhores do plantel: ' + Math.round(G.teamQ(c) / 2) + ', por isso até qualidade <b>' + G.goldMax(c) + '</b>). O jogador recebe <b>metade do salário</b> que pediria.</p><div class="row"><span class="grow"></span><button class="pri" data-act="closeov">Entendido</button></div>';
    else if (!inv[k]) html = '<p>' + esc(I.d) + '</p><p class="dim">Ainda não tens nenhum. Ganhas mais ao subir de nível de treinador.</p><div class="row"><span class="grow"></span><button class="pri" data-act="closeov">Fechar</button></div>';
    else if (k === 'dbl') html = h.dblOn ? '<p>Já tens um Bilhete Duplo ativo para o próximo jogo.</p><div class="row"><span class="grow"></span><button class="pri" data-act="closeov">Fechar</button></div>'
      : '<p>Queres usar um <b>Bilhete Duplo</b>? No teu próximo jogo, os prémios do jogo (golos, assistências, homem do jogo, baliza inviolada, vitória ou empate) valem a dobrar. A bilheteira e as multas não mudam.</p><p class="dim">Tens ' + inv.dbl + '.</p><div class="row"><span class="grow"></span><button data-act="closeov">Agora não</button><button class="pri" data-act="invdbl">Usar no próximo jogo</button></div>';
    else if (k === 'lvl') html = '<p>Queres usar um <b>Bilhete de nível</b>? Escolhe o edifício que sobe 1 nível já, sem custos nem obras.</p><p class="dim">Tens ' + inv.lvl + '.</p><div class="invb">' +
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
  function invDone(r) { toast(r.txt, !r.ok); if (r.ok) { closeOv(); rwSave(); render(); } }
  // ---------- v48: entrar (obrigatório) e conta ----------
  function AUTH() { return window.MISTER_AUTH || null; }
  function needLogin() {
    var A = AUTH(); if (!A) return false;
    if (A.offline) { try { return !localStorage.getItem('mfm_login'); } catch (e) { return true; } }
    return !A.signedIn();
  }
  var LOGO_SRC = null;
  function logoSrc() { if (LOGO_SRC == null) { var m = /src="(data:image\/png;base64,[^"]+)"/.exec(titleScreen.toString()); LOGO_SRC = m ? m[1] : 'icon-192.png'; } return LOGO_SRC; }
  function loginScreen(app) {
    var A = AUTH(), off = A.offline, old = A.anon && A.anon();
    app.innerHTML = '<div class="title"><div class="card tcard logincard"><div class="tc-l"><div class="logo logoimg"><img alt="Mister – Futebol Manager" src="' + logoSrc() + '"><small>2026/27 · v58</small></div></div><div class="tc-r">' +
      '<h2 style="margin-top:6px">Entra para jogar</h2>' +
      (off ? '<p>Sem ligação à internet. Liga-te para entrares pela primeira vez neste aparelho.</p><div class="row"><button class="pri" data-act="reload">Tentar de novo</button></div>'
        : '<p class="dim">' + (old ? 'Agora é preciso entrar com uma conta. Os jogos que já tens neste aparelho continuam cá e passam a ficar guardados na tua conta.' : 'Os teus jogos ficam guardados na tua conta e abrem no telemóvel e no PC.') + '</p>' +
        '<button class="pri gbtn" data-act="glogin"><span class="gg"><svg viewBox="0 0 48 48" width="18" height="18"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-5 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg></span>Entrar com Google</button>' +
        (A.email ? '<div class="orl"><span>ou com email</span></div><label class="fld"><span>Email</span><input id="lem" type="email" autocomplete="email"></label><label class="fld"><span>Palavra-passe</span><input id="lpw" type="password" autocomplete="current-password"></label>' +
          '<div class="row"><button data-act="elogin">Entrar</button><button data-act="ecreate">Criar conta</button><span class="grow"></span><button class="sm" data-act="ereset">Esqueci-me da palavra-passe</button></div>' : '') +
        '<p class="dim" style="margin-top:14px;font-size:11px">Ao entrar, guardamos o teu identificador, email e jogos gravados para poderes jogar em vários aparelhos. Podes apagar a conta e todos os dados a qualquer momento em Opções → Conta.</p>') +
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
    return 'Não consegui: ' + ((e && e.message) || e);
  }
  function acctPanel() {
    var A = AUTH(), u = A && A.user && A.user(); if (!u || u.anon) return '';
    return '<div class="panel"><h3>👤 Conta</h3><p class="dim" style="margin:0 0 8px">' + (u.prov === 'google' ? 'Google' : 'Email') + ': <b>' + esc(u.email || u.name || 'sem email') + '</b>. Os jogos gravados ficam nesta conta.</p>' +
      '<div class="row"><button data-act="logout">Terminar sessão</button><span class="grow"></span><button class="bad" data-act="delacct">Apagar conta</button></div></div>';
  }
  function delAcctModal() {
    var A = AUTH(), u = A.user(); closeOv();
    document.body.insertAdjacentHTML('beforeend', '<div class="ov"><div class="modal delm" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h2>Apagar conta</h2>' +
      '<p>Vais apagar a conta <b>' + esc(u.email || u.name || '') + '</b> e todos os dados do Mister ligados a ela:</p>' +
      '<ul class="tutl"><li>todos os jogos gravados na tua conta (na nuvem);</li><li>os jogos gravados neste aparelho;</li><li>o teu lugar e os avisos nas salas online (os outros treinadores continuam com o jogo deles);</li><li>a conta de acesso ao Mister.</li></ul>' +
      '<p class="loss"><b>Isto não dá para desfazer.</b> Se quiseres guardar um jogo, usa primeiro "Exportar ficheiro".</p>' +
      (u.prov === 'password' ? '<label class="fld"><span>Palavra-passe</span><input id="delpw" type="password" autocomplete="current-password"></label>' : '<p class="dim">Pode aparecer a janela do Google para confirmares que és tu.</p>') +
      '<label class="fld"><span>Escreve <b>APAGAR</b> para confirmar</span><input id="delok" autocomplete="off" autocapitalize="characters"></label>' +
      '<div class="row" style="margin-top:10px"><span class="grow"></span><button data-act="closeov">Cancelar</button><button class="bad" id="delgo" data-act="delacctgo" disabled>Apagar conta para sempre</button></div></div></div>');
    $('#delok').oninput = function () { $('#delgo').disabled = this.value.trim().toUpperCase() !== 'APAGAR'; };
  }
  function wipeLocal() {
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
    }).catch(function (e) { if (b) { b.disabled = false; b.textContent = 'Apagar conta para sempre'; } toast(authErr(e), true); });
  }
  // ---------- título ----------
  function titleScreen(app) {
    if (ON.code) { if (ON.timer) clearInterval(ON.timer); ON.timer = null; ON.code = null; ON.slot = -1; ON.g = 0; ON.meta = null; }
    app.innerHTML = '<div class="title"><div class="card tcard"><div class="tc-l"><div class="logo logoimg"><img alt="Mister – Futebol Manager" src="data:image/png;base64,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"><small>2026/27 · v58</small></div>' +
      '<p class="dim tdesc">Clubes reais de Portugal (da Liga Portugal aos campeonatos distritais), Inglaterra, Espanha, Itália, Alemanha e França. Jogadores inventados. Vários treinadores no mesmo jogo, à vez.</p></div><div class="tc-r">' +
      '<div id="saves" style="margin:16px 0 10px"><span class="dim">A procurar jogos gravados…</span></div>' +
      '<div class="row"><button class="pri" data-act="newgame">Novo jogo</button><button data-act="openeditor">Editor do mundo</button><span class="grow"></span><button class="sm" data-act="import">Importar cópia de segurança</button></div>' +
      '<div class="panel onp" style="margin-top:12px"><h3>🌐 Jogar online com amigos</h3>' + (AUTH() && AUTH().user && AUTH().user() ? '<div class="row acrow" style="margin-bottom:6px"><span class="dim grow">👤 ' + esc(AUTH().user().email || AUTH().user().name || '') + '</span><button class="sm" data-act="logout">Terminar sessão</button><button class="sm bad" data-act="delacct">Apagar conta</button></div>' : '') + (CLD.ok ? '<p class="dim" style="margin:0 0 6px">Cada um joga no seu telemóvel ou PC, à vez.</p><div class="row" style="margin-bottom:8px"><button class="pri" data-act="onnew">➕ Criar sala nova</button></div><p class="dim" style="margin:0 0 6px">Já tens um código? Escreve-o aqui:</p><div class="row"><input id="oncode" placeholder="Código da sala" maxlength="5" style="text-transform:uppercase;width:130px"><button class="pri" data-act="onjoin">Entrar na sala</button>' + (ON.saved() ? '<button data-act="onresume">Voltar à sala ' + esc(ON.saved().code) + '</button>' : '') + '</div>' : '<p class="dim" style="margin:0">Não foi possível ligar ao servidor online (Firebase). Confirma a internet e volta a abrir o jogo. Enquanto isso, podes jogar com vários treinadores no mesmo aparelho em <b>Novo jogo</b>.</p>') + '</div><input type="file" id="impf" accept=".json,application/json" style="display:none"></div></div></div>';
    allSaves().then(function (l) {
      var el = $('#saves'); if (!el || U.screen !== 'title') return;
      if (!l.length) { el.innerHTML = '<span class="dim">Ainda não há jogos gravados.' + (CLD.ok ? ' Os teus jogos ficam na tua conta e abrem em qualquer dispositivo.' : '') + '</span>'; return; }
      el.innerHTML = '<h3>Jogos gravados · carrega para continuar</h3><p class="dim" style="margin:0 0 8px">' + (CLD.ok ? '☁️ Sincronização ativa: o que jogas aqui continua no telemóvel com a mesma conta.' : '💾 Sem sincronização neste dispositivo: abre o jogo dentro do Claude, com a tua conta, para continuar noutro aparelho.') + '</p>' + l.map(function (m, i) {
        return '<div class="row" style="margin-bottom:6px"><button class="savebig grow ' + (i === 0 ? 'pri' : '') + '" style="width:auto" data-act="load" data-n="' + esc(m.name) + '" data-cw="' + (m.cw || 0) + '" data-lw="' + (m.lw || 0) + '">▶ ' + esc(m.title || m.name) + '<small>' + esc(m.label || '') + ' · gravado ' + new Date(m.when).toLocaleString('pt-PT') + (m.cloud ? ' · na tua conta' : '') + '</small></button><button class="sm bad" data-act="delsave" data-n="' + esc(m.name) + '">Apagar</button></div>';
      }).join('');
    });
    $('#impf').onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      var r = new FileReader(); r.onload = function () { try { G.load(r.result); afterLoad(); } catch (err) { toast('Ficheiro inválido.', true); } }; r.readAsText(f);
    };
  }
  function afterLoad() {
    if (!S().humans || !S().humans.length) { U.world = true; U.screen = 'editor'; render(); return; }
    U.tab = 'home';
    // jogo de uma sala online: volta à sala (estado mais recente) e pergunta quem és, em vez de mostrar a vez de outro treinador
    if (S().online && S().humans.length > 1) {
      var code = S().online;
      if (!CLD.ok) { U.screen = 'title'; render(); toast('Este jogo é da sala online ' + code + ' e não há ligação ao servidor. Tenta de novo daqui a pouco.', true); return; }
      ON.join(code).catch(function (e) { U.screen = 'title'; render(); toast((e && e.message ? e.message : 'Não consegui abrir a sala ' + code) + '.', true); });
      return;
    }
    U.screen = 'handover'; render();
  }

  // ---------- configuração ----------
  var setup = null;
  function lgn(l) { return U.world && S().leagues[l.id] ? S().leagues[l.id].name : l.name; }
  function clubsOf(lg) {
    if (U.world) return S().leagues[lg].groups.reduce(function (a, g) { return a.concat(g); }, []).map(function (id) { return S().clubs[id].name; }).sort();
    return DATA.leagues.filter(function (l) { return l.id === lg; })[0].groups.reduce(function (a, g) { return a.concat(g); }, []).map(function (s) { return s.split('|')[0]; }).sort();
  }
  function setupScreen(app) {
    if (!setup) setup = { n: 4, rows: [] };
    while (setup.rows.length < 4) setup.rows.push({ name: ['Pai', 'Rui', 'Tomás', 'Inês', 'Mãe', 'Avô', 'Tio', 'Primo'][setup.rows.length], c: 'POR', lg: 'POR1', club: '' });
    var html = '<div class="title"><div class="card scard" style="width:min(1000px,96vw)"><h2>' + (U.onNew ? '🌐 Nova sala online' : 'Novo jogo') + '</h2>' + (U.onNew ? '<p class="dim">Cria um treinador por pessoa e escolhe qual deles és tu neste aparelho. Ao carregar em Começar, a sala é criada e aparece o código para dares aos outros.</p>' : '') +
      '<div class="row"><span>Quantos treinadores?</span><div class="seg nseg">' + [1, 2, 3, 4].map(function (n) { return '<button class="' + (setup.n === n ? 'on' : '') + '" data-act="setn" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div></div><div class="mgrid2">';
    for (var i = 0; i < setup.n; i++) {
      var r = setup.rows[i];
      var lgs = DATA.leagues.filter(function (l) { return l.c === r.c; });
      if (!lgs.some(function (l) { return l.id === r.lg; })) r.lg = lgs[0].id;
      var cl = clubsOf(r.lg);
      html += '<div class="mrow mcard" style="--pc:' + COLORS[i] + '"><div class="mhd"><span class="dot" style="background:' + COLORS[i] + '"></span>Treinador ' + (i + 1) + '</div>' +
        '<label class="fld"><span>Nome</span><input data-i="' + i + '" data-f="name" value="' + esc(r.name) + '" placeholder="Nome"></label>' +
        '<label class="fld"><span>País</span><select data-i="' + i + '" data-f="c">' + Object.keys(DATA.countries).map(function (c) { return '<option value="' + c + '"' + (c === r.c ? ' selected' : '') + '>' + DATA.countries[c].name + '</option>'; }).join('') + '</select></label>' +
        '<label class="fld"><span>Liga</span><select data-i="' + i + '" data-f="lg">' + lgs.map(function (l) { return '<option value="' + l.id + '"' + (l.id === r.lg ? ' selected' : '') + '>' + esc(lgn(l)) + '</option>'; }).join('') + '</select></label>' +
        '<label class="fld fclub"><span>Clube</span><span class="fclr"><select data-i="' + i + '" data-f="club"><option value="">Escolhe…</option>' + cl.map(function (n) { return '<option' + (n === r.club ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select>' +
        '<button class="sm" title="Clube ao calhas" aria-label="Clube ao calhas" data-act="rndclub" data-i="' + i + '">🎲</button></span></label></div>';
    }
    if (U.onNew) { if (setup.me == null || setup.me >= setup.n) setup.me = 0; html += '</div><div class="row meme"><b>Neste aparelho eu sou:</b><div class="seg">' + setup.rows.slice(0, setup.n).map(function (r, i) { return '<button class="' + (setup.me === i ? 'on' : '') + '" data-act="setme" data-i="' + i + '"><span class="dot" style="background:' + COLORS[i] + '"></span> ' + esc(r.name || ('Treinador ' + (i + 1))) + '</button>'; }).join('') + '</div></div><div>'; }
    html += '</div><p class="dim">Dica: começar num clube pequeno (por exemplo, num campeonato distrital) e subir de divisão até à Liga é o desafio clássico!</p>' +
      '<div class="row"><button data-act="totitle">Voltar</button><span class="grow"></span><button class="pri" data-act="start">Começar ▶</button></div></div></div>';
    app.innerHTML = html;
    app.querySelectorAll('[data-f]').forEach(function (e) {
      e.onchange = e.oninput = function () {
        var r = setup.rows[+e.dataset.i]; r[e.dataset.f] = e.value;
        if (e.dataset.f === 'c') { r.lg = DATA.leagues.filter(function (l) { return l.c === r.c; })[0].id; r.club = ''; render(); }
        if (e.dataset.f === 'lg') { r.club = ''; render(); }
      };
    });
  }
  function startGame() {
    var rows = setup.rows.slice(0, setup.n), names = {}, err = '';
    rows.forEach(function (r, i) { if (!r.club) err = 'Falta escolher o clube de ' + (r.name || 'treinador ' + (i + 1)) + '.'; if (names[r.club]) err = 'Dois treinadores não podem ter o mesmo clube (' + r.club + ').'; names[r.club] = 1; if (!r.name.trim()) r.name = 'Treinador ' + (i + 1); });
    if (err) return toast(err, true);
    $('#app').innerHTML = '<div class="handover"><div><div class="big">A criar o mundo do futebol…</div><p class="dim">Mais de 700 clubes e 20 mil jogadores</p></div></div>';
    setTimeout(function () {
      if (!U.world) G.newWorld();
      var humans = rows.map(function (r, i) { var c = S().clubs.filter(function (x) { return x.name === r.club; })[0]; return { name: r.name.trim(), club: c.id, color: i }; });
      G.assignHumans(humans);
      var onl = U.onNew, me = Math.min(setup.me || 0, rows.length - 1); U.onNew = false;
      U.world = false; setup = null; U.screen = 'handover'; U.tab = 'home';
      saveGame('Jogo de ' + rows.map(function (r) { return r.name; }).join(', ')).then(function () {
        if (!onl) return render();
        if (!CLD.ok) { render(); return toast('Sem ligação ao servidor online: o jogo ficou só neste aparelho.', true); }
        ON.create(me).then(function (ok) {
          render();
          if (!ok) return toast('Não consegui criar a sala. Tenta em Opções → Jogar online.', true);
          closeOv(); document.body.insertAdjacentHTML('beforeend', '<div class="ov" data-act="closeov"><div class="modal" data-stop="1" style="text-align:center"><h2>Sala criada</h2><p>Dá este código aos outros treinadores:</p><div class="roomcode">' + esc(ON.code) + '</div><p class="dim">Eles abrem o jogo, vão a <b>Jogar online com amigos</b>, escrevem o código e escolhem o seu treinador.</p><button class="pri" data-act="closeov">Continuar</button></div></div>');
        });
      });
    }, 30);
  }

  // ---------- passagem de vez ----------

  function slotList(d, meSlot, turn) {
    return d.slots.map(function (x, i) {
      return '<div class="row" style="margin:4px 0;justify-content:center"><span class="chip ' + (i === turn ? 'win' : '') + '">' + (i === turn ? '⏳ ' : '') + esc(x.name) + '</span><span class="dim">' + esc(x.cn || '') + '</span>' + (i === meSlot ? '<span class="chip">tu</span>' : !x.uid ? '<span class="chip loss">livre</span>' : '<span class="chip">ligado</span>') + '</div>';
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
      '<p class="dim">Torneio de 5 contra 5, só com juniores (precisas de 5 aptos). Escolhe os 5, vê o jogo ao vivo e faz substituições enquanto esperas. Os pontos de evolução vão para os teus jovens assim que for a tua vez.</p>' +
      '<p>Edição ' + Math.max(1, t.ed || 0) + '/3' + (t.champ ? ' · 🏅 ' + t.champ + ' título(s)' : '') + ' · <b>' + Math.round(tot) + '</b> pontos acumulados</p>' +
      (t.log && t.log.length ? '<div class="dim" style="font-size:12px;margin-bottom:6px">' + t.log.slice(-5).reverse().map(function (l) { return esc(l); }).join('<br>') + '</div>' : '') +
      '<div class="row"><button class="pri" data-act="wtplay" ' + (can ? '' : 'disabled') + '>' + lab + '</button></div></div>';
  }
  function wtStart() { var t = U.wt; if (!t.alive) { if ((t.ed || 0) >= 3) return false; t.ed = (t.ed || 0) + 1; t.stage = 0; t.alive = true; t.edLog = 1; t.opps = []; } return true; }
  function wtExcl() { var t = U.wt; return t && t.alive && t.opps ? t.opps : []; }
  function wtRes(r) {
    var t = U.wt, m = WT_MULT[t.ed - 1], base = Math.round((8 + (r.win ? 12 : 0)) / 2.5 * m * 10) / 10, rd = WT_RND[t.stage], gain = {};
    Object.keys(r.perf).forEach(function (id) { var g = Math.round((base + r.perf[id] * 0.6 * m) * 10) / 10; gain[id] = g; t.pts[id] = Math.round(((t.pts[id] || 0) + g) * 10) / 10; });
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
    var res = r.win ? (rd === 'Final' ? '🏅 Campeões!' : '✅ Vitória') : '❌ Eliminados';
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
    if (U.ytm === 'yt') { var P0 = U.wtP; if (P0 && P0.st && P0.st.length === 5) G.ytLineup(S().turn, P0.form, P0.st); var q0 = G.ytQuick(S().turn); closeOv(); if (!q0) { toast('Não há jogo do torneio esta semana.', true); return; } autosaveSoon(); render(); ytPoints(q0); return; }
    var t = U.wt; if (!t || t.loading) return;
    if (!t.alive && (t.ed || 0) >= 3) return;
    var r = G.waitMatch(ON.slot, wtExcl()); if (!r) { toast('Precisas de pelo menos 5 jogadores na equipa jovem.', true); return; }
    wtStart(); (U.wt.opps = U.wt.opps || []).push(r.oid); var rd = WT_RND[U.wt.stage], gain = wtRes(r); render(); wtPoints(r, gain, rd, r.det);
  }
  // escolher os 5 juniores antes do jogo
  function wtPick(fresh) {
    var yt = U.ytm === 'yt', sl = yt ? S().turn : ON.slot, YR = yt ? G.ytNow(sl, true) : null;
    if (yt) { if (!YR) { toast('Não há jogo do torneio de juniores esta semana.', true); return; } }
    else { var t = U.wt; if (!t || t.loading) return; if (!t.alive && (t.ed || 0) >= 3) return; }
    var my = club(S().humans[sl].club), ys = G.juniors(my.id).filter(function (p) { return p.club === my.id && p.yth && !(p.inj > 0); });
    if (ys.length < 5) { toast('O torneio é de 5 contra 5: precisas de pelo menos 5 juniores aptos (tens ' + ys.length + '). Recruta ou espera que subam jovens dos Juvenis.', true); return; }
    var P = U.wtP || (U.wtP = {});
    if (yt) P.opp = YR.oc; else if (fresh || P.opp == null || P.opp < 0) P.opp = G.waitOpp(sl, wtExcl());
    if (P.opp < 0) { toast('Não há adversários disponíveis para o torneio.', true); return; }
    if (!P.form || P.form.indexOf('Fut5') !== 0) P.form = 'Fut5 2-1-1';
    var ids = ys.map(function (p) { return p.id; }), ln = yt && YR.t.ln;
    if (ln && !P.ln0) { // v56: a equipa do torneio mantém-se; só se completa se algum estiver lesionado
      P.ln0 = 1; P.form = ln.form || P.form; P.st = ln.st.filter(function (id) { return ids.indexOf(id) >= 0; });
      if (P.st.length < 5) G.ySide(my, sl, P.form).tac.xi.forEach(function (id) { if (P.st.length < 5 && id >= 0 && P.st.indexOf(id) < 0) P.st.push(id); });
    }
    if (!P.st || !P.st.length) P.st = G.ySide(my, sl, P.form).tac.xi;
    P.st = P.st.filter(function (id) { return ids.indexOf(id) >= 0; });
    var rd = yt ? YR.T.n + ' · ' + YR.rd : WT_RND[t.alive ? t.stage : 0], oc = club(P.opp);
    var rows = ys.slice().sort(function (a, b) { var o = ['GK', 'DL', 'DC', 'DR', 'HM', 'ML', 'MC', 'MR', 'AM', 'WL', 'WR', 'ST']; return (P.st.indexOf(b.id) >= 0) - (P.st.indexOf(a.id) >= 0) || o.indexOf(a.pos) - o.indexOf(b.pos) || b.ca - a.ca; }).map(function (p) {
      var on = P.st.indexOf(p.id) >= 0;
      return '<div class="wtp' + (on ? ' on' : '') + '" data-act="wtst" data-p="' + p.id + '" role="button" tabindex="0">' + posTag(p.pos) + '<span class="grow"><a class="wtn" data-act="wtpl" data-p="' + p.id + '" title="Ver ficha">' + esc(G.pname(p)) + '</a><small class="wti">' + p.age + ' anos · ' + esc(G.ESC[G.escOf(p)].n) + '</small></span><span class="wtq"><small>Qualidade</small><b>' + q(p) + '</b></span><span class="wtk">' + (on ? 'Titular' : 'Suplente') + '</span></div>';
    }).join('');
    var html = '<div class="ov" data-act="closeov"><div class="modal wide wtm" data-stop="1"><button class="x sm" data-act="closeov">✕</button>' +
      '<h3>🏆 ' + rd + ' · juniores 5 contra 5</h3><div class="row" style="align-items:center;gap:8px;margin:4px 0 8px">' + crest(my, 26) + '<b>' + esc(my.name) + '</b><span class="dim">vs</span>' + crest(oc, 26) + '<b>' + esc(oc.name) + '</b></div>' +
      '<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap"><label>Tática <select id="wtform">' + Object.keys(G.FORMATIONS).filter(function (k) { return k.indexOf('Fut5') === 0; }).map(function (k) { return '<option value="' + k + '"' + (k === P.form ? ' selected' : '') + '>' + k.replace('Fut5 ', 'GR + ') + '</option>'; }).join('') + '</select></label>' +
      '<span class="' + (P.st.length === 5 ? 'win' : 'dim') + '">Titulares: <b>' + P.st.length + '/5</b>' + (P.st.length < 5 ? ' · escolhe mais ' + (5 - P.st.length) : '') + '</span><button class="sm" data-act="wtauto">🔄 Melhor onze</button></div>' +
      (yt ? '<p class="dim" style="margin:6px 0">' + (ln ? '👥 Esta é a <b>equipa do torneio</b>: joga todos os jogos, ao vivo ou simulados.' + (ln.st.some(function (id) { return ids.indexOf(id) < 0; }) ? ' <span class="loss">Um titular está lesionado e foi substituído.</span>' : '') : '👥 Os 5 que escolheres ficam como <b>equipa do torneio</b> e jogam todos os jogos, ao vivo ou simulados.') + ' Podes mudá-la aqui antes de cada jogo.</p>' : '') +
      '<p class="dim" style="margin:6px 0">Só aparecem os juniores do ' + esc(my.name) + '. Toca no nome para ver a ficha; toca no resto da linha para o pôr a titular ou no banco. Durante o jogo podes fazer substituições e mudar a tática.</p>' +
      '<div class="wtlist">' + rows + '</div>' +
      '<div class="row wtgo"><button class="pri" data-act="wtgo">▶ Jogar ao vivo</button><button data-act="wtquick">⚡ Só o resultado</button><span class="grow"></span><button class="sm" data-act="closeov">Cancelar</button></div></div></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', html);
    var sel = document.getElementById('wtform'); if (sel) sel.onchange = function () { P.form = sel.value; wtPick(); };
  }
  function wtToggle(id) {
    var P = U.wtP; if (!P) return; var i = P.st.indexOf(id);
    if (i >= 0) P.st.splice(i, 1); else { if (P.st.length >= 5) { toast('Já tens 5 titulares. Tira um primeiro.', true); return; } P.st.push(id); }
    wtPick();
  }
  function wtGo() {
    var t = U.wt, P = U.wtP; if (!P || (U.ytm !== 'yt' && !t)) return;
    if (P.st.length < 5) { toast('Escolhe 5 titulares (é 5 contra 5).', true); return; }
    var yt = U.ytm === 'yt', YR = yt ? G.ytNow(S().turn, true) : null;
    if (yt) { if (!YR) return; G.ytLineup(S().turn, P.form, P.st); } else if (!wtStart()) return;
    if (!yt) (t.opps = t.opps || []).push(P.opp);
    var M = G.waitLive(yt ? S().turn : ON.slot, P.opp, P.form, P.st); M.f.rn = yt ? YR.T.n + ' · ' + YR.rd : WT_RND[t.stage];
    U.wtP.opp = null; closeOv();
    U.live = { m: M, speed: (U.speed >= 400 ? U.speed : 1000), paused: true, started: false, yt: true, ytm: yt ? 'yt' : 'wait' };
    U.screen = 'match'; render();
  }
  function wtEnd() {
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
    app.innerHTML = '<div class="handover"><div><div class="dim">🌐 Sala <b class="acc" style="letter-spacing:.15em">' + esc(ON.code) + '</b> · ' + G.weekDate(st.season, st.week) + ' · Semana ' + st.week + '</div>' +
      (st.humans[ON.slot] ? '<div class="hocrest">' + crest(club(st.humans[ON.slot].club), 64) + '</div><div class="big" style="color:' + COLORS[st.humans[ON.slot].color % 8] + '">' + esc(st.humans[ON.slot].name) + '</div><div style="font-size:18px;margin:2px 0 10px">' + esc(club(st.humans[ON.slot].club).name) + '</div>' : '') +
      (st.mday ? '<div class="wline">⚽ <b>' + esc(w.name) + '</b> está a jogar o jogo ao vivo <span class="dim">(' + esc(club(w.club).name) + ')</span>…</div>' : '<div class="wline">⏳ A aguardar por <b>' + esc(w.name) + '</b> <span class="dim">(' + esc(club(w.club).name) + ')</span>…</div>') +
      '<p class="dim">Assim que acabar a vez, o jogo atualiza aqui e é a tua vez.' + (U.onErr ? ' <span class="loss">Ligação instável, a tentar de novo…</span>' : '') + '</p>' + slotList(d, ON.slot, st.turn) +
      '<div class="row" style="justify-content:center;margin:10px 0"><button class="pri" style="font-size:16px;padding:10px 20px" data-act="wenter">⚙️ Gerir o clube enquanto espero</button></div><p class="dim" style="margin-top:-4px">Podes fazer tudo (plantel, tática, academia, clube, vendas, renovações) menos contratar jogadores. É aplicado quando for a tua vez.</p>' +
      (NT.perm() === 'granted' ? '<p class="dim">🔔 Avisos ativos neste aparelho: quando for a tua vez, o telemóvel avisa enquanto o Mister estiver aberto. Com o ecrã bloqueado ou a app fechada o telemóvel pausa a página e o aviso só chega com os avisos push. <button class="sm" data-act="nttest">Testar aviso</button></p>' : NT.perm() === 'denied' ? '<p class="dim">🔕 Os avisos estão bloqueados neste browser. Ativa-os nas definições do site para seres avisado quando for a tua vez.</p>' : '<div class="row" style="justify-content:center;margin:4px 0"><button data-act="ntask">🔔 Avisar-me quando for a minha vez</button></div>') +
      wtPanel() +
      '<p class="dim">Diz o código <b>' + esc(ON.code) + '</b> aos amigos: no ecrã inicial, em "Jogar online com amigos", escrevem o código.</p>' +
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
    app.innerHTML = '<div class="handover"><div><div class="dim">' + G.weekDate(S().season, S().week) + ' · Semana ' + S().week + ' · ' + (S().humans.length > 1 ? 'Vez ' + (S().turn + 1) + ' de ' + S().humans.length : '') + '</div>' +
      '<div class="big" style="color:' + COLORS[h.color % 8] + '">É a vez de ' + esc(h.name) + '!</div>' +
      '<div class="hocrest">' + crest(c, 64) + '</div><div style="font-size:20px;margin:8px 0">' + esc(c.name) + ' <span class="dim">· ' + esc(S().leagues[c.lg].name) + '</span></div>' +
      (nf ? '<p>Próximo jogo: <b>' + esc(club(nf.h).name) + ' – ' + esc(club(nf.a).name) + '</b> <span class="dim">(' + esc(G.compName(nf)) + ', ' + G.weekDate(S().season, nf.w) + ')</span></p>' : '') +
      (unread ? '<p class="acc">Tens ' + unread + ' mensagem(ns) nova(s).</p>' : '') +
      '<button class="pri" style="font-size:18px;padding:12px 26px" data-act="beginturn">Começar a minha vez ▶</button><br><br>' +
      '<button class="sm" data-act="menu">Menu</button></div></div>';
  }

  // ---------- ecrã principal ----------
  var SECS = [
    ['club', null, [['home', 'Painel'], ['coach', 'Treinador'], ['news', 'Mensagens'], ['squad', 'Plantel'], ['youth', 'Academia'], ['tactics', 'Tática'], ['club', 'Finanças e Estádio'], ['acc', 'Contas e Empréstimos'], ['board', 'Direção e Equipa Técnica'], ['dress', 'Balneário'], ['prep', 'Preparação do Jogo'], ['transfers', 'Mercado']]],
    ['comp', 'Competições', [['fixtures', 'Calendário'], ['tables', 'Classificações'], ['cups', 'Taças e Torneios'], ['stats', 'Marcadores'], ['awards', 'Prémios'], ['history', 'Histórico']]],
    ['world', 'Nações e Clubes', [['browse', 'Ver clubes'], ['family', 'Treinadores']]],
    ['opts', 'Opções do Jogo', [['menu', 'Gravar e opções'], ['help', 'Ajuda e tutoriais']]]
  ];
  var DAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  function secOf(tab) { for (var i = 0; i < SECS.length; i++) for (var j = 0; j < SECS[i][2].length; j++) if (SECS[i][2][j][0] === tab) return SECS[i]; return SECS[0]; }
  function tabLabel(tab) { var sc = secOf(tab); for (var j = 0; j < sc[2].length; j++) if (sc[2][j][0] === tab) return sc[2][j][1]; return ''; }
  function gotoTab(t) { var lf = lockedFeat(t); if (lf) { U.more = false; return showTut(lf.k, 'locked'); } U.more = false; U.tab = t; if (t === 'news') U.msgSel = null; render(); }
  var NAV = [
    ['Clube', [['home', '🏠', 'Painel'], ['coach', '👔', 'Treinador'], ['news', '✉️', 'Mensagens'], ['squad', '👥', 'Plantel'], ['tactics', '📋', 'Tática'], ['youth', '🌱', 'Academia'], ['transfers', '🔁', 'Mercado'], ['club', '🏟️', 'Clube'], ['acc', '📒', 'Contas'], ['board', '🏛️', 'Direção'], ['dress', '🧑‍🤝‍🧑', 'Balneário'], ['prep', '🎯', 'Preparação']]],
    ['Liga', [['fixtures', '📅', 'Calendário'], ['tables', '📊', 'Tabelas'], ['cups', '🏆', 'Taças'], ['stats', '⚽', 'Marcadores'], ['awards', '🏅', 'Prémios'], ['history', '📜', 'Histórico']]],
    ['Mundo', [['browse', '🌍', 'Clubes'], ['family', '🧑‍💼', 'Treinadores'], ['help', '❓', 'Ajuda'], ['menu', '⚙️', 'Opções']]]
  ];
  var BNAV = ['home', 'news', 'squad', 'tactics', 'transfers'];
  function navBtn(t, cls) {
    var lf = lockedFeat(t[0]), bn = lf ? 0 : tabBadge(t[0]);
    return '<button class="' + cls + (U.tab === t[0] ? ' on' : '') + (lf ? ' locked' : '') + '" data-act="tab" data-t="' + t[0] + '" title="' + t[2] + (lf ? ' · abre no nível ' + lf.lv : '') + '"><span class="ni">' + (lf ? '🔒' : t[1]) + '</span><span class="nl">' + t[2] + '</span>' + (bn ? '<span class="badge">' + bn + '</span>' : '') + '</button>';
  }
  function vm(h) { var s = S(), k = s.season * 100 + s.week, d = U.day || 0; return (h.msgs || []).filter(function (m) { return !(m.k === k && m.d > d && s.humans.length === 1); }); }
  var DAYN = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'], MATCHDAY = 5;
  function dayLabel() { var s = S(); return DAYN[U.day] + ' ' + G.dayDate(s.season, s.week, U.day); }
  function blockers() {
    var h = H(), s = S(), out = [];
    var rq = (h.reqs || []).filter(function (r) { return r.st === 'open'; });
    if (rq.length) out.push({ ic: '📨', t: '<b>' + rq.length + '</b> pedido(s) de jogadores à espera de resposta', tab: 'dress' });
    var tr = G.squad(h.club).filter(function (p) { return p.trial && p.trial.c === h.club && p.trial.end <= G.nowT(); });
    tr.forEach(function (p) { out.push({ ic: '🧪', t: 'Experiência de <b>' + esc(G.fullName(p)) + '</b> terminou: decide', tab: 'squad' }); });
    return out;
  }
  function needsAction() {
    var h = H(), s = S(), why = null, rx = /Proposta|Pedido|Quer jogar|experiência|Contrato|contrato|lesion|Convocad|Negócio|Foste|Último aviso|[Dd]ireção|Oferta|oferta|renov|Agente|agente|Transfer|Empréstimo|Torneio/;
    vm(h).some(function (m) { if (!m.read && rx.test(m.t)) { why = 'Mensagem por ler: ' + m.t; return true; } });
    if (!why) { var bl = blockers(); if (bl.length) why = bl[0].t.replace(/<[^>]+>/g, ''); }
    return why;
  }
  function autoUI() {
    var ch = $('#daychip'), b = $('#autobtn');
    if (ch) ch.innerHTML = '<i>📅</i><b>S' + S().week + '</b> ' + dayLabel();
    if (b) { var hm = G.humanFixtures().length > 0; b.innerHTML = U.autoOn ? '⏸ Parar' : (U.day >= MATCHDAY && hm ? 'Dia do jogo' : '▶ Avançar<span class="gx"> dias</span>'); b.disabled = !U.autoOn && U.day >= MATCHDAY && hm; }
  }
  function autoTick() {
    U.dt = null;
    if (!U.autoOn || U.screen !== 'game' || S().humans.length > 1) return;
    var why = needsAction();
    if (why) { U.autoOn = false; autoUI(); toast('⏸ ' + why); return; }
    var hm = G.humanFixtures().length > 0;
    if (U.day >= MATCHDAY) { if (hm) { U.autoOn = false; autoUI(); toast('Dia do jogo! Carrega em Jogar jornada.'); } else endTurn(); return; }
    var nb = vm(H()).length; U.day++; autoUI(); if (vm(H()).length > nb) { render(); toast('📩 Nova mensagem'); }
    if (U.day >= MATCHDAY && hm) { U.autoOn = false; render(); toast('Dia do jogo! Carrega em Jogar jornada.'); return; }
    U.dt = setTimeout(autoTick, 1100);
  }
  function autoStart() { if (U.dt) clearTimeout(U.dt); if (U.autoOn && S().humans.length === 1 && U.screen === 'game') U.dt = setTimeout(autoTick, 700); }
  function gameScreen(app) {
    var h = H(), c = myClub(), s = S();
    var dk = s.season * 100 + s.week; if (U.dayKey !== dk) { U.dayKey = dk; U.day = 0; }
    if (U.tab === 'news' && vm(h).length) { var sel = U.msgSel == null ? vm(h)[0] : vm(h).filter(function (x) { return x.id === U.msgSel; })[0]; if (sel) sel.read = true; }
    var last = s.turn === s.humans.length - 1, hasMatch = G.humanFixtures().length > 0;
    var btn = s.pass != null ? 'Passar a vez a ' + ((s.humans[s.pass] || {}).name || '') : last ? (hasMatch ? 'Jogar jornada' : 'Avançar semana') : 'Concluir a minha vez';
    if (!U.nav) { U.nav = []; U.ni = -1; }
    if (U.nav[U.ni] !== U.tab) { U.nav = U.nav.slice(0, U.ni + 1); U.nav.push(U.tab); if (U.nav.length > 60) U.nav.shift(); U.ni = U.nav.length - 1; }
    if (lockedFeat(U.tab)) U.tab = 'home';
    var all = []; NAV.forEach(function (g) { g[1].forEach(function (t) { all.push(t); }); });
    var cur = all.filter(function (t) { return t[0] === U.tab; })[0] || all[0];
    var cc = clubColors(c), pos = posIn(c.id), win = G.WINDOW(s.week);
    var top = '<header class="top2"><div class="t-id">' + crest(c, 26) + '<div><b class="t-club">' + esc(c.name) + '</b><div class="t-sub">' + esc(s.leagues[c.lg].name) + ' · ' + pos + 'º · <a class="lvlink" data-act="lvinfo" title="Nível de treinador">⭐ Nv ' + G.coachLv(h) + '</a>' + (s.humans.length > 1 ? ' · <span style="color:' + COLORS[h.color % 8] + '">' + esc(h.name) + '</span>' : '') + '</div></div></div>' +
      '<div class="t-chips"><span class="chip3" title="Saldo"><i>💰</i><b class="' + (c.bal < 0 ? 'loss' : '') + '">' + money(c.bal) + '</b></span>' +
      '<span class="chip3" id="daychip" title="Semana e dia"><i>📅</i><b>S' + s.week + '</b> ' + dayLabel() + '</span>' +
      '<span class="chip3" id="cldchip"></span><span class="chip3 ' + (win ? 'ok' : '') + '" title="Mercado de transferências">' + (win ? '🔓 Mercado aberto' : '🔒 Mercado fechado') + '</span></div>' +
      '<div class="t-act"><button class="ib" data-act="navback" title="Ecrã anterior"' + (U.ni > 0 ? '' : ' disabled') + '>◀</button><button class="ib" data-act="navfwd" title="Ecrã seguinte"' + (U.ni < U.nav.length - 1 ? '' : ' disabled') + '>▶</button><button class="ib" data-act="save" title="Gravar">💾</button>' + (s.humans.length === 1 ? '<button class="sm" id="autobtn" data-act="autoday"></button>' : '') + '' + ((s.humans.length > 1 || U.day >= MATCHDAY) ? '<button class="pri go2" data-act="endturn">' + btn + ' ▶</button>' : '') + (U.wmode ? '<button class="go2 wchip" data-act="wback" title="Voltar ao ecrã de espera">⏳ Vez de ' + esc((s.humans[U.wReal] || {}).name || '') + '<span class="gx"> · em espera</span></button>' : '') + '</div></header>';
    var rail = '<nav class="rail2">' + NAV.map(function (g) { return '<div class="rgp"><span class="rcap">' + g[0] + '</span>' + g[1].map(function (t) { return navBtn(t, 'rb'); }).join('') + '</div>'; }).join('') + '<div class="ver">Mister 1.3</div></nav>';
    var more = all.filter(function (t) { return BNAV.indexOf(t[0]) < 0; }), moreOn = more.some(function (t) { return t[0] === U.tab; });
    var bnav = '<nav class="bnav">' + BNAV.map(function (k) { return navBtn(all.filter(function (t) { return t[0] === k; })[0], 'bb'); }).join('') + '<button class="bb' + (moreOn || U.more ? ' on' : '') + '" data-act="more"><span class="ni">☰</span><span class="nl">' + (moreOn ? cur[2] : 'Mais') + '</span></button></nav>';
    var sheet = U.more ? '<div class="sheet2" data-act="more"><div class="sheet-in" data-stop="1">' + more.map(function (t) { return navBtn(t, 'sb2'); }).join('') + '</div></div>' : '';
    app.innerHTML = '<div class="shell2">' + top + rail + '<main class="page2" id="page"><div class="pgh"><a class="lvlink pglv" data-act="lvinfo">⭐ Nível ' + G.coachLv(h) + '</a><b>' + cur[1] + ' ' + tabLabel(U.tab) + '</b></div><div id="main"></div></main>' + bnav + sheet + '</div>';
    var m = $('#main');
    ({ home: tabHome, news: tabNews, squad: tabSquad, tactics: tabTactics, fixtures: tabFixtures, tables: tabTables, cups: tabCups, transfers: tabTransfers, club: tabClub, stats: tabStats, awards: tabAwards, family: tabFamily, history: tabHistory, menu: tabMenu, browse: tabBrowse, youth: tabYouth, board: tabBoard, dress: tabDress, prep: tabPrep, acc: tabAcc, help: tabHelp, coach: tabCoach }[U.tab] || tabHome)(m);
    if (U.keepScroll != null) { $('#page').scrollTop = U.keepScroll; U.keepScroll = null; }
  }
  function rerender() { var p = $('#page'); U.keepScroll = p ? p.scrollTop : null; render(); }

  // ---------- clubes (ver qualquer plantel) ----------
  function tabBrowse(m) {
    var lg = U.brLg || myClub().lg, L = S().leagues[lg];
    var cl = S().clubs.filter(function (c) { return c.lg === lg; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    var cid = U.brClub != null && club(U.brClub) && club(U.brClub).lg === lg ? U.brClub : cl[0].id, c = club(cid), sq = G.squad(cid).slice().sort(function (a, b) { return POSORD[a.pos] - POSORD[b.pos] || b.ca - a.ca; });
    m.innerHTML = '<div class="panel"><div class="row">' + crest(c, 30) + '<select id="brlg">' + leagueOpts(lg) + '</select><select id="brcl">' + cl.map(function (x) { return '<option value="' + x.id + '"' + (x.id === cid ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>' +
      '<span class="dim">' + esc(L.name) + ' · ' + posIn(cid) + 'º · estádio ' + c.cap.toLocaleString('pt-PT') + ' · saldo ' + money(c.bal) + (c.human >= 0 ? ' · treinador: ' + esc(S().humans[c.human].name) : '') + '</span></div></div>' +
      '<div class="panel"><div class="tbl-wrap"><table><tr><th>Pos</th><th>Nome</th><th class="n">Idade</th><th>Nac</th><th class="n">Qual.</th><th>Potencial</th><th class="n">Valor</th></tr>' +
      sq.map(function (p) { return '<tr class="click" data-act="player" data-p="' + p.id + '"><td>' + posTag(p.pos) + '</td><td><span class="avr">' + avFor(p, 26) + '</span>' + esc(G.fullName(p)) + '</td><td class="n">' + p.age + '</td><td>' + flag(p.nat) + '</td><td class="n q">' + q(p) + '</td><td>' + starStr(G.starsPA(p, H().club)) + '</td><td class="n">' + money(p.val) + '</td></tr>'; }).join('') + '</table></div></div>';
    $('#brlg').onchange = function () { U.brLg = this.value; U.brClub = null; render(); };
    $('#brcl').onchange = function () { U.brClub = +this.value; render(); };
  }


  // ---------- painel inicial ----------
  function tabBadge(t) {
    var c = myClub(), h = H();
    if (t === 'news') return vm(h).filter(function (m) { return !m.read; }).length;
    if (t === 'transfers') return S().offers.filter(function (o) { return (o.to === c.id || o.from === c.id) && o.st === 'pend' && o.by !== (o.from === c.id ? 'from' : 'to'); }).length + (H().loanReqs || []).filter(function (r) { return r.st === 'open'; }).length;
    if (t === 'squad') return G.squad(c.id).filter(function (p) { return p.inj > 0 || p.sus > 0; }).length;
    return 0;
  }
  function lastRes(cid, n) {
    var out = []; S().fx.forEach(function (f) { if (f.done && (f.h === cid || f.a === cid)) out.push(f); });
    out.sort(function (a, b) { return b.w - a.w; });
    return out.slice(0, n).reverse().map(function (f) { var gf = f.h === cid ? f.hg : f.ag, ga = f.h === cid ? f.ag : f.hg; return gf > ga ? 'V' : gf < ga ? 'D' : 'E'; });
  }
  function formDots(cid) { var r = lastRes(cid, 5); return r.length ? r.map(function (x) { return '<span class="res ' + x + '">' + x + '</span>'; }).join('') : '<span class="dim">sem jogos</span>'; }
  function tabHome(m) {
    var h = H(), c = myClub(), s = S(), sq = G.squad(c.id).filter(function (p) { return !p.yth; }), nf = G.nextOppText(c.id), todo = [];
    G.ensureFac(c);
    var unread = vm(h).filter(function (x) { return !x.read; }).length, offs = tabBadge('transfers');
    var hurt = sq.filter(function (p) { return p.inj > 0; }), sus = sq.filter(function (p) { return p.sus > 0; }), exp = sq.filter(function (p) { return p.cy === s.season; });
    function add(ic, t, tab) { todo.push('<div class="todo2" data-act="tab" data-t="' + tab + '"><span>' + ic + '</span><span class="grow">' + t + '</span><span class="dim">›</span></div>'); }
    blockers().forEach(function (b) { add('🔴 ' + b.ic, b.t, b.tab); });
    if (offs) add('🤝', '<b>' + offs + '</b> negociação(ões) ou proposta(s) de empréstimo à espera de ti', 'transfers');
    if (unread) add('✉️', '<b>' + unread + '</b> mensagem(ns) por ler', 'news');
    if (hurt.length || sus.length) add('🩹', '<b>' + hurt.length + '</b> lesionado(s), <b>' + sus.length + '</b> castigado(s): rever onze' + (sus.length ? '<br><span class="dim">' + sus.map(function (p) { return '🟥 ' + esc(G.pname(p)) + ' (' + p.sus + ' jogo' + (p.sus > 1 ? 's' : '') + ')'; }).join(' · ') + '</span>' : ''), 'tactics');
    if (exp.length) add('📝', '<b>' + exp.length + '</b> contrato(s) acaba(m) em Junho', 'squad');
    if (G.WINDOW(s.week) && G.featOpen(h, 'transfers')) add('🔁', 'Mercado aberto até à semana ' + (s.week <= 6 ? 6 : 26), 'transfers');
    if (c.bal < 0) add('⚠️', 'Saldo negativo: ' + money(c.bal), 'club');
    if (!todo.length) todo.push('<div class="dim" style="padding:4px">Tudo em ordem. Carrega em Avançar quando estiveres pronto.</div>');
    var w = [];
    // próximo jogo
    if (nf) {
      var opp = nf.h === c.id ? nf.a : nf.h;
      var hc = clubColors(club(nf.h)), ac = clubColors(club(nf.a)), home = nf.h === c.id;
      var side = function (id) { var cc = club(id); return '<div class="nxt' + (id === c.id ? ' me' : '') + '">' + crest(cc, 52) + '<b class="nxn">' + esc(cc.name) + '</b><span class="nxf">' + formDots(id) + '</span></div>'; };
      w.push('<div class="w w2 nxm" style="--ca:' + hc[0] + ';--cb:' + ac[0] + '"><h4>⏭ Próximo jogo</h4><div class="nxg">' + side(nf.h) +
        '<div class="nxc"><span class="nxv">VS</span><span class="nxd">' + G.weekDate(s.season, nf.w) + '</span><span class="chip ' + (home ? 'win' : '') + '">' + (nf.n ? 'Neutro' : home ? 'Em casa' : 'Fora') + '</span></div>' + side(nf.a) + '</div>' +
        '<div class="nxi"><span>' + esc(G.compName(nf)) + '</span><span>Objetivo: <b>' + esc((c._obj || G.objective(c)).txt) + '</b></span></div></div>');
    }
    // classificação resumida
    var t = G.standings(c.lg, c.grp), pi = t.findIndex(function (r) { return r.id === c.id; }), a0 = Math.max(0, Math.min(pi - 2, t.length - 6)), rows = t.slice(a0, a0 + 6);
    w.push('<div class="w"><h4>📊 Classificação</h4><table class="mt">' + rows.map(function (r, k) { return '<tr class="' + (r.id === c.id ? 'me' : '') + '"><td>' + (a0 + k + 1) + '</td><td>' + esc(club(r.id).name) + '</td><td class="n">' + r.j + 'j</td><td class="n">' + (r.gm - r.gs > 0 ? '+' : '') + (r.gm - r.gs) + '</td><td class="n"><b>' + r.pts + '</b></td></tr>'; }).join('') + '</table></div>');
    // atenção
    w.push('<div class="w"><h4>🔔 Para fazer</h4>' + todo.join('') + '</div>');
    // plantel
    var avgF = sq.length ? Math.round(sq.reduce(function (a, p) { return a + p.fit; }, 0) / sq.length) : 0, avgM = sq.length ? Math.round(sq.reduce(function (a, p) { return a + p.mor; }, 0) / sq.length) : 0;
    var bestF = sq.filter(function (p) { return p.ap >= 3; }).sort(function (a, b) { return b.rt / b.ap - a.rt / a.ap; }).slice(0, 3);
    w.push('<div class="w"><h4>👥 Plantel</h4><div class="kp"><div><span class="dim">Jogadores</span><b>' + sq.length + '</b></div><div><span class="dim">Forma média</span><b>' + avgF + '%</b></div><div><span class="dim">Moral</span><b>' + avgM + '</b></div><div><span class="dim">Lesões</span><b class="' + (hurt.length ? 'loss' : '') + '">' + hurt.length + '</b></div></div>' +
      (bestF.length ? bestF.map(function (p) { return '<div class="ln" data-act="player" data-p="' + p.id + '">' + posTag(p.pos) + ' <span class="grow">' + esc(G.pname(p)) + '</span><b class="win">' + (p.rt / p.ap).toFixed(1) + '</b></div>'; }).join('') : '<div class="dim">As notas aparecem depois dos primeiros jogos.</div>') + '</div>');
    // finanças
    var gp = G.gatePreview(c, c.tix);
    w.push('<div class="w"><h4>💰 Finanças</h4><div class="kp"><div><span class="dim">Saldo</span><b class="' + (c.bal < 0 ? 'loss' : 'win') + '">' + money(c.bal) + '</b></div><div><span class="dim">Orçamento</span><b>' + money(G.budget(c)) + '</b></div><div><span class="dim">Semana</span><b>' + money(c.tv - G.wageBill(c.id) - G.upkeep(c)) + '</b></div><div><span class="dim">Bilhete</span><b>' + money(gp.price) + '</b></div></div>' +
      '<div class="ln" data-act="tab" data-t="club"><span class="grow dim">' + esc(c.stad + (c.city ? ', ' + c.city : '')) + ' · lotação ' + Math.round(gp.att / c.cap * 100) + '%</span><span class="dim">›</span></div></div>');
    // marcadores
    var ts = G.topScorers(c.lg, 4);
    w.push('<div class="w"><h4>⚽ Marcadores da liga</h4>' + (ts.length && ts[0].g ? ts.map(function (p, k) { return '<div class="ln" data-act="player" data-p="' + p.id + '"><span class="dim">' + (k + 1) + '</span> <span class="grow">' + esc(G.pname(p)) + ' <span class="dim">' + esc(club(p.club).name.slice(0, 12)) + '</span></span><b>' + p.g + '</b></div>'; }).join('') : '<div class="dim">Ainda sem golos.</div>') + '</div>');
    // mensagens
    w.push('<div class="w"><h4>✉️ Últimas mensagens</h4>' + (vm(h).slice(0, 4).map(function (x) { return '<div class="ln ' + (x.read ? '' : 'unr') + '" data-act="tab" data-t="news"><span class="grow">' + esc(x.t) + '</span><span class="dim">' + G.weekDate(x.s, x.w).replace(/ 20\d\d$/, '') + '</span></div>'; }).join('') || '<div class="dim">Sem mensagens.</div>') + '</div>');
    // prémios
    var pr = G.prizeRules(c.id);
    w.push('<div class="w"><h4>🎁 Prémios por jogo</h4><div class="prl2"><span>⚽ ' + money(pr.goal) + '</span><span>🅰 ' + money(pr.assist) + '</span><span>🧤 ' + money(pr.clean) + '</span><span>🏆 ' + money(pr.win) + '</span><span class="loss">🟨 ' + money(pr.yel) + '</span><span class="loss">🟥 ' + money(pr.red) + '</span></div><div class="dim">Instalações ×' + G.facMult(c).toFixed(2) + ' · melhora-as em Clube</div></div>');
    m.innerHTML = ytBanner() + '<div class="dash">' + w.join('') + '</div>';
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
    if (R(/Torneio de espera|Juvenis|Juniores|Iniciados|Infantis|escalão|Escalões|Jovem em destaque|Pronto para a equipa|fornada|Camadas jovens/i)) return ['youth'];
    if (R(/Contas do jogo|Obras concluídas/i)) return ['club'];
    if (R(/Prestação|Bónus|bónus/i)) return ['acc'];
    if (R(/Direção|direção|equipa técnica|despedido/i)) return ['board'];
    if (R(/Reforço chegou|experiência|Experiência|Contrato|contrato|Pedido de aumento/i)) return ['squad'];
    return null;
  }
  function tabNews(m) {
    var h = H(), msgs = vm(h);
    if (U.msgSel == null && msgs.length) U.msgSel = msgs[0].id;
    var cur = msgs.filter(function (x) { return x.id === U.msgSel; })[0];
    if (cur) cur.read = true;
    var c = myClub(), nf = G.nextOppText(c.id);
    var html = ''; var unr = msgs.filter(function (x) { return !x.read; }).length;
    html += '<div class="row" style="margin-bottom:6px"><span class="dim grow">' + msgs.length + ' mensagem(ns) · ' + unr + ' por ler</span><button class="sm" data-act="readall"' + (unr ? '' : ' disabled') + '>✓ Ler tudo</button></div>';
    if (nf) {
      var opp = nf.h === c.id ? nf.a : nf.h;
      html += '<div class="panel row"><div class="grow"><span class="dim">Próximo jogo</span><br><b style="font-size:17px">' + esc(club(nf.h).name) + ' – ' + esc(club(nf.a).name) + '</b><br><span class="dim">' + esc(G.compName(nf)) + ' · ' + G.weekDate(S().season, nf.w) + '</span></div>' +
        '<div class="dim" style="text-align:right">' + (nf.comp.length === 4 && G.standings(c.lg, c.grp).some(function (r) { return r.j > 0; }) ? 'Adversário em ' + posIn(opp) + 'º · nós em ' + posIn(c.id) + 'º' : '') + '<br>Objetivo: ' + esc((c._obj || G.objective(c)).txt) + '</div></div>';
    }
    html += '<div class="inbox"><div class="panel msgl" style="padding:0">' + (msgs.length ? msgs.map(function (x) {
      return '<div class="msg ' + (x.id === U.msgSel ? 'on ' : '') + (x.read ? '' : 'new') + '" data-act="msg" data-id="' + x.id + '"><div class="t">' + esc(x.t) + '</div><div class="w">' + G.weekDate(x.s, x.w) + '</div></div>';
    }).join('') : '<p class="dim" style="padding:10px">Sem mensagens.</p>') + '</div><div class="panel">';
    if (cur) {
      html += '<h2>' + esc(cur.t) + '</h2><div class="dim">' + G.weekDate(cur.s, cur.w) + '</div><p>' + cur.b + '</p>';
      if (cur.offer) {
        var o = S().offers.filter(function (x) { return x.id === cur.offer; })[0];
        html += o ? offerBlock(o) : '';
      }
    }
    html += '</div></div>';
    m.innerHTML = html;
  }
  function posIn(cid) { var c = club(cid); var t = G.standings(c.lg, c.grp); for (var i = 0; i < t.length; i++) if (t[i].id === cid) return i + 1; return '-'; }

  // ---------- plantel ----------
  // raridade: gema colorida (ou ? se ainda não foi descoberta)
  function rarI(p) { var r = G.rarOf(p); return G.rarKnown(p, H() ? H().club : -1) ? r : -1; }
  function gem(p) { return ''; }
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
    var st = (p.sus > 0 ? ' <span class="susb" title="' + esc(p.susWhy || 'Suspenso') + ': falta(m) ' + p.sus + ' jogo(s)">🟥 ' + p.sus + '</span>' : '') + (p.inj ? ' <span title="' + esc(p.injT || 'Lesionado') + ' (' + p.inj + ' sem.)">🚑</span>' : '') + (p.rust > 0 ? ' <span title="A recuperar o ritmo (' + p.rust + ' sem.)">🐢</span>' : '') + (p.call === S().week ? ' <span title="Convocado pela seleção">🌍</span>' : '') + (p.sus ? ' <span title="Castigado">🟥</span>' : '') + (p.trial ? ' <span class="chip" title="À experiência">🧪</span>' : '') + (p.listed ? ' <span title="Na lista de transferências" class="acc">✱</span>' : '') + (p.cy <= S().season ? ' <span title="Contrato a terminar" class="loss">✎</span>' : '') + (p.yth ? ' <span class="chip" title="Equipa jovem">J</span>' : '') + (p.own >= 0 ? ' <span class="chip" title="Emprestado">E</span>' : '') + (H().watch && H().watch.indexOf(p.id) >= 0 ? ' <span class="acc" title="Observado">👁</span>' : '');
    var mine = p.club === H().club;
    return '<tr class="click" data-act="player" data-p="' + p.id + '"><td>' + posTag(p.pos) + '</td><td><span class="avr">' + avFor(p, 26) + '</span>' + gem(p) + '<b>' + esc(G.fullName(p)) + '</b>' + talIcons(p) + st + '</td><td class="n">' + p.age + '</td><td>' + flag(p.nat) + '</td>' +
      (opts.club ? '<td>' + cname(p.club) + '</td>' : '') +
      '<td class="n q">' + q(p) + '</td><td>' + starStr(G.starsPA(p, H().club)) + '</td>' +
      (opts.club ? '' : '<td class="n">' + Math.round(p.fit) + '%</td><td class="n">' + Math.round(p.mor) + '</td><td class="n">' + p.ap + '</td><td class="n">' + p.g + '</td><td class="n">' + (p.ap ? (p.rt / p.ap).toFixed(1) : '-') + '</td>') +
      '<td class="n">' + money(p.val) + '</td>' + (opts.club ? '' : '<td class="n">' + money(p.wage) + '</td><td class="n">' + (p.cy + 1) + '</td>') + '</tr>';
  }
  function tabSquad(m) {
    var c = myClub(), sq = G.squad(c.id).slice(), key = U.sqSort;
    var xiSet = {}; c.tac.xi.forEach(function (id) { xiSet[id] = 1; });
    sq.sort(function (a, b) {
      if (key === 'pos') return POSORD[a.pos] - POSORD[b.pos] || b.ca - a.ca;
      if (key === 'name') return a.ln.localeCompare(b.ln);
      return (key === 'age' ? a.age - b.age : (b[key] || 0) - (a[key] || 0));
    });
    var head = [['pos', 'Pos'], ['name', 'Nome'], ['age', 'Idade'], ['', 'Nac'], ['ca', 'Qual.'], ['pa', 'Potencial'], ['fit', 'Forma'], ['mor', 'Moral'], ['ap', 'J'], ['g', 'G'], ['rt', 'Nota'], ['val', 'Valor'], ['wage', 'Salário/sem'], ['cy', 'Contrato']];
    m.innerHTML = '<div class="panel"><div class="row"><h2 class="grow">Plantel · ' + sq.length + ' jogadores</h2><span class="dim">Salários: ' + money(G.wageBill(c.id)) + '/semana</span></div>' +
      '<p class="dim">Qual. = qualidade atual (0-100). Potencial = estrelas estimadas pelos olheiros. Clica num jogador para ver a ficha.</p>' +
      '<div class="rlegend"><span class="rlg r0">Comum</span><span class="rlg r1">Raro</span><span class="rlg r2">Épico</span><span class="rlg r3">Lendário</span><span class="rlg r4">Mítico</span><span class="rlg rq">Por descobrir</span><span>· a raridade vem do potencial; nos mais novos descobre-se com jogos ou olheiros</span></div>' +
      '<div class="tbl-wrap"><table><tr>' + head.map(function (h) { return '<th class="s' + (['age', 'ca', 'fit', 'mor', 'ap', 'g', 'rt', 'val', 'wage', 'cy'].indexOf(h[0]) >= 0 ? ' n' : '') + '" data-act="sqsort" data-k="' + h[0] + '">' + h[1] + '</th>'; }).join('') + '</tr>' +
      sq.map(function (p) { return playerRow(p); }).join('') + '</table></div></div>';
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
      return '<tr class="click" data-act="player" data-p="' + p.id + '"><td>' + posTag(p.pos) + '</td><td><span class="avr">' + avFor(p, 26) + '</span><b>' + esc(G.fullName(p)) + '</b></td><td class="n">' + p.age + '</td><td>' + esc(x.city) + '</td><td class="dim">' + esc(x.src) + '</td><td class="n">' + p.ca + '</td><td>' + starStr(G.stars(p.pros.est)) + '</td><td class="n">' + money(G.prospectFee(p)) + '</td><td class="nw"><button class="pri sm" data-act="prosign" data-p="' + p.id + '">Contratar</button> <button class="sm" data-act="prodis" data-p="' + p.id + '">Dispensar</button></td></tr>';
    }).join('') + '</table></div><p class="dim">Disponíveis até ' + Math.max(0, items.reduce(function (m, x) { return Math.max(m, S().players[x.pid].pros.until); }, 0) - G.nowT()) + ' semana(s). Quem não contratares é apanhado por outros clubes.</p>' : '<p class="dim">Todos os jovens da última lista já foram decididos ou expiraram.</p>') : '<p class="dim">Ainda não chegou nenhuma lista. Envia um olheiro a uma cidade: ele visita clubes e escolas e entrega uma lista mensal (a cada 4 semanas).</p>';
    return '<div class="panel"><div class="row"><h2 class="grow">🔭 Olheiros das camadas jovens · ' + n + ' disponível(eis)</h2><span class="dim">Cada olheiro traz 2 jovens por mês, de um escalão aberto ao acaso. Melhora a rede de olheiros (Mercado → Olheiros) para teres mais olheiros e jovens melhores</span></div>' + rows + '</div>' +
      '<div class="panel"><div class="row"><h2 class="grow">Lista mensal' + (rep ? ' · ' + rep.s + ' s.' + rep.w : '') + '</h2></div>' + list + '</div>';
  }
  // ---------- direção e equipa técnica ----------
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
    var cand = '<div class="panel"><div class="row"><h3 class="grow">🔁 Mercado de equipa técnica</h3><select id="stfflt"><option value="">Todos os cargos</option>' + G.STAFF_ORDER.map(function (r) { return '<option value="' + r + '"' + (filt === r ? ' selected' : '') + '>' + G.STAFF_ROLES[r].n + '</option>'; }).join('') + '</select></div>' +
      '<p class="dim">Treinadores livres e profissionais ao serviço de outros clubes (pagas uma indemnização ao clube de origem). A lista renova-se em cada janela de transferências.</p><div class="tbl-wrap"><table><tr><th>Cargo</th><th>Nome</th><th class="n">Idade</th><th>Nac</th><th>Nível</th><th>Clube</th><th class="n">Salário/sem.</th><th class="n">Custo total</th><th></th></tr>' +
      all.map(function (x) { var s = x.s, B = G.stfBuy(s, c), R = G.STAFF_ROLES[x.r]; return '<tr><td>' + R.ic + ' ' + R.n + '</td><td><b>' + esc(G.stfName(s)) + '</b></td><td class="n">' + s.age + '</td><td>' + flag(s.nat) + '</td><td><span class="stb"><i class="abar"><u class="' + acls(s.ab) + '" style="width:' + s.ab * 5 + '%"></u></i><b class="' + acls(s.ab) + '">' + s.ab + '</b></span></td><td>' + (s.from >= 0 ? esc(club(s.from).name) : '<span class="dim">Livre</span>') + '</td><td class="n">' + money(B.w) + '</td><td class="n">' + money(B.cost) + '</td><td><button class="pri sm" data-act="stfhire" data-r="' + x.r + '" data-i="' + s.id + '"' + (c.bal < B.cost ? ' disabled' : '') + '>Contratar</button></td></tr>'; }).join('') + '</table></div><p class="dim">Ao substituir alguém pagas 10 semanas de salário ao atual.</p></div>';
    m.innerHTML = '<div class="grid2"><div class="panel brd"><div class="row"><div class="pres">🎩</div><div class="grow"><h2>' + esc(G.stfName(P)) + '</h2><div class="dim">Presidente do ' + esc(c.name) + ' · ' + P.age + ' anos · ' + flag(P.nat) + '</div></div></div>' +
      '<div class="confb"><div class="row"><span>Confiança da direção</span><b class="' + cc + ' grow" style="text-align:right">' + conf + '% · ' + lbl + '</b></div><div class="bar"><i style="width:' + conf + '%"></i></div></div>' +
      '<div class="pgrid">' + [['Ambição', P.amb], ['Paciência', P.pat], ['Rigor financeiro', P.fin]].map(function (x) { return '<div class="pq"><span>' + x[0] + '</span><b class="' + acls(x[1]) + '">' + x[1] + '</b></div>'; }).join('') + '</div>' +
      '<p>Objetivo desta época: <b class="acc">' + esc(obj.txt) + '</b></p>' +
      '<div class="row"><button class="pri" data-act="bask" data-k="cash"' + (askWhy ? ' disabled' : '') + '>Pedir verba para reforços (+' + money(amt) + ')</button></div>' + (askWhy ? '<p class="dim">' + askWhy + '.</p>' : '<p class="dim">Gasta 14% da confiança.</p>') +
      '<p class="dim">Bons resultados e finanças saudáveis aumentam a confiança. Se acabares a época abaixo do objetivo com a confiança no fim, o presidente despede-te.</p></div>' +
      '<div class="panel"><h3>Equipa técnica</h3><table class="stf">' + roles + '</table><p class="dim">Custo total da equipa técnica: <b>' + money(G.staffBill(c.id)) + '</b>/semana. O efeito depende do nível (1-20); 8 é a média.</p></div></div>' + cand;
    var sf = $('#stfflt'); if (sf) sf.onchange = function () { U.stfRole = sf.value || null; render(); };
  }
  function ytHist() {
    var L = (S().ythist || []).slice().reverse().slice(0, 14), me = myClub().id;
    if (!L.length) return '<p class="dim">Ainda não terminou nenhum torneio.</p>';
    var won = function (r) { return r.cid === me || (r.co || []).indexOf(me) >= 0; }, mine = (S().ythist || []).filter(won).length;
    return '<p class="dim">Troféus de juniores do clube: <b class="acc">' + mine + '</b></p><div class="tbl-wrap"><table class="nosort"><tr><th>Época</th><th>Torneio</th><th>Campeão</th><th>Melhor Jovem</th><th>Nós</th></tr>' + L.map(function (r) {
      var my = r.r ? r.r[me] : (r.me === me ? r.res : null);
      return '<tr' + (won(r) ? ' class="me"' : '') + '><td>' + r.s + '/' + String(r.s + 1).slice(2) + '</td><td>' + (r.k === 'bai' ? '🏘️ ' : '') + esc(r.n) + '</td><td>' + (won(r) ? '🏆 ' : '') + esc(r.cn) + '</td><td>' + (r.mvp ? '<a data-act="player" data-p="' + r.mvp.pid + '">' + esc(r.mvp.n) + '</a> <span class="dim">' + esc(r.mvp.cn) + '</span>' : '—') + '</td><td class="dim">' + (my ? esc(my) : 'Não jogou') + '</td></tr>';
    }).join('') + '</table></div>';
  }
  function loanPick(pid) {
    var p = S().players[pid]; if (!G.WINDOW(S().week)) { toast('O mercado está fechado. Só podes emprestar com o mercado aberto.', true); return; }
    var o = G.loanOpts(S().turn, pid); if (!o.length) { toast('Nenhum clube quer este jogador por empréstimo neste momento.', true); return; }
    var html = '<div class="ov" data-act="closeov"><div class="modal wide lnm" data-stop="1"><button class="x sm" data-act="closeov">✕</button><h3>Emprestar ' + esc(G.fullName(p)) + '</h3>' +
      '<p class="dim">Escolhe o destino. Um jovem evolui mais se jogar: um clube onde é titular dá minutos; um clube maior dá exigência mas menos jogos. Ele fica até ao fim da época e recebes um relatório todos os meses.</p>' +
      '<div class="lnl">' + o.map(function (x) { return '<div class="lno"><div class="grow"><b>' + esc(x.n) + '</b><br><span class="dim">' + esc(x.lg) + ' · nível ' + x.lvl + '</span></div><span class="chip r' + x.role + '">' + x.rn + '</span><button class="pri sm" data-act="yloango" data-p="' + pid + '" data-c="' + x.cid + '">Emprestar</button></div>'; }).join('') + '</div></div></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', html);
  }
  function ytBanner() {
    if (U.wmode) return '';
    if (!G.featOpen(H(), 'youth')) return '';
    var R = G.ytNow(S().turn, true); if (!R) return '';
    return '<div class="ytban"><div class="grow"><b>🏆 ' + esc(R.T.n) + ' · ' + R.rd + '</b> esta semana contra o <b>' + esc(club(R.oc).name) + '</b><br><span class="dim">5 contra 5 só com juniores. Escolhe os 5 e vê ao vivo, ou simula. A equipa que escolheres joga todo o torneio; se avançares sem jogar, o jogo é simulado com ela.</span></div><button class="pri" data-act="ytplay">▶ Escolher e jogar</button></div>';
  }
  function youthTourPanel() {
    var h = H(), t = h.ytour, s = S().season, w = S().week;
    var next = G.YT.filter(function (T) { return T.w > w; })[0];
    var nxt = next ? next.n + ' · semana ' + next.w : G.YT[0].n + ' · semana ' + G.YT[0].w + ' (próxima época)';
    var cur = t && t.s === s ? '<div class="yt"><b>' + esc(t.n) + '</b>' + (t.champ ? ' <span class="chip win">🏆 Campeões</span>' : t.alive ? ' <span class="chip">em jogo</span>' : ' <span class="chip">eliminados</span>') + '<table>' + t.log.map(function (r) { return '<tr><td class="dim">' + r.rd + '</td><td>' + esc(r.opp) + '</td><td class="n"><b class="' + (r.win ? 'win' : 'loss') + '">' + r.gf + '–' + r.ga + (r.pen != null ? (r.pen ? ' (g.p.)' : ' (perd. g.p.)') : '') + '</b></td></tr>'; }).join('') + '</table></div>' : '<p class="dim">Sem torneio em curso.</p>';
    return ytBanner() + '<div class="grid2"><div class="panel"><div class="row"><h3 class="grow">🏆 Torneios de juniores</h3></div><p class="dim">Cada jogo e torneio dá pontos de evolução <b>a cada jogador</b>, conforme as exibições dele (golos, assistências, nota). Gasta-os na ficha do próprio jovem para subir a qualidade ou o potencial. Próximo: ' + esc(nxt) + '.</p>' + cur + '</div>' +
      '<div class="panel"><h3>📜 Histórico dos torneios</h3>' + ytHist() + '</div>' +
      '<div class="panel"><h3>Como evoluir um jovem</h3><p class="dim">Abre a ficha de um jogador teu e usa <b>Treino intensivo</b> (+3 qualidade, qualquer idade) ou <b>Treino de potencial</b> (+5 potencial, até aos 23 anos). Na equipa principal os pontos vêm só de grandes exibições (nota alta, golos, assistências, balizas a zero, homem do jogo) e valem menos com a idade. Cada treino do mesmo jogador fica 20% mais caro e nenhum passa do teto da raridade. Os torneios (Sub-18 e Taça do Bairro) são só para os <b>Juniores</b>; os escalões mais novos ganham pontos nos jogos semanais, com menos pontos por jogo. A <b>Taça do Bairro</b> (5 contra 5, só clubes do teu país) dá mais pontos, um troféu e o prémio de Melhor Jovem do Torneio, que pode subir a raridade.</p></div></div>';
  }
  // ---------- balneário ----------
  function tabDress(m) {
    var c = myClub(), h = H(), cap = G.captainOf(h), sq = G.squad(c.id).filter(function (p) { return !p.yth && (p.own < 0 || p.own === c.id); });
    var cands = sq.slice().sort(function (a, b) { return G.ldrOf(b) - G.ldrOf(a); }).slice(0, 6);
    var avgM = sq.length ? sq.reduce(function (t, p) { return t + p.mor; }, 0) / sq.length : 70;
    var reqs = (h.reqs || []).filter(function (r) { return r.st === 'open'; });
    var natG = {}; sq.forEach(function (p) { (natG[p.nat] = natG[p.nat] || []).push(p); });
    var groups = Object.keys(natG).filter(function (n) { return natG[n].length >= 3; }).map(function (n) { var l = natG[n]; return { n: n, c: l.length, m: l.reduce(function (t, p) { return t + p.mor; }, 0) / l.length, ps: l }; }).sort(function (a, b) { return b.c - a.c; });
    var mood = sq.slice().sort(function (a, b) { return a.mor - b.mor; }).slice(0, 12);
    var mc = function (v) { return v >= 75 ? 'win' : v >= 55 ? 'acc' : 'loss'; };
    m.innerHTML = '<div class="grid2"><div class="panel"><div class="row"><h3 class="grow">🎖️ Capitão</h3><span class="chip">Ambiente ' + Math.round(avgM) + '%</span></div>' +
      (cap ? '<p><b><a data-act="player" data-p="' + cap.id + '">' + esc(G.fullName(cap)) + '</a></b> · liderança ' + Math.round(G.ldrOf(cap)) + '. Um bom capitão sobe a moral do grupo e acalma conflitos no balneário.</p>' : '<p class="dim">Sem capitão.</p>') +
      '<table><tr><th>Candidato</th><th class="n">Liderança</th><th class="n">Moral</th><th></th></tr>' + cands.map(function (p) { return '<tr><td>' + posTag(p.pos) + ' <b>' + esc(G.pname(p)) + '</b> <span class="dim">' + p.age + ' anos</span></td><td class="n">' + Math.round(G.ldrOf(p)) + '</td><td class="n ' + mc(p.mor) + '">' + Math.round(p.mor) + '</td><td>' + (cap && cap.id === p.id ? '<span class="chip">Capitão</span>' : '<button class="sm" data-act="capset" data-p="' + p.id + '">Nomear</button>') + '</td></tr>'; }).join('') + '</table></div>' +
      '<div class="panel"><h3>📨 Pedidos dos jogadores (' + reqs.length + ')</h3>' + (reqs.length ? reqs.map(function (r) {
        var p = S().players[r.pid], left = Math.max(0, r.due - G.nowT());
        return '<div class="req"><div class="row"><b class="grow"><a data-act="player" data-p="' + p.id + '">' + esc(G.fullName(p)) + '</a></b><span class="dim">' + left + ' sem. para responder</span></div>' +
          (r.t === 'raise' ? '<p>Ganha ' + money(p.wage) + '/sem. e quer <b>' + money(r.want) + '/sem.</b></p><div class="row"><button class="pri sm" data-act="reqr" data-r="' + r.id + '" data-a="yes">Aceitar aumento</button><button class="sm bad" data-act="reqr" data-r="' + r.id + '" data-a="no">Recusar</button></div>' :
            '<p>Joga pouco (' + p.ap + ' jogos) e quer mais minutos.</p><div class="row"><button class="pri sm" data-act="reqr" data-r="' + r.id + '" data-a="yes">Prometer minutos</button><button class="sm" data-act="reqr" data-r="' + r.id + '" data-a="list">Pôr na lista</button><button class="sm bad" data-act="reqr" data-r="' + r.id + '" data-a="no">Recusar</button></div>') + '</div>';
      }).join('') : '<p class="dim">Nenhum pedido pendente. Quem for ignorado fica descontente e a moral desce.</p>') + '</div>' +
      '<div class="panel"><h3>😟 Jogadores menos motivados</h3><table>' + mood.map(function (p) { return '<tr class="click" data-act="player" data-p="' + p.id + '"><td>' + posTag(p.pos) + '</td><td><b>' + esc(G.pname(p)) + '</b>' + (p.unrest ? ' <span class="chip loss">descontente</span>' : '') + (p.rust > 0 ? ' <span class="chip">sem ritmo</span>' : '') + '</td><td><i class="abar"><u class="' + (p.mor >= 70 ? 'a3' : p.mor >= 50 ? 'a2' : 'a1') + '" style="width:' + Math.round(p.mor) + '%"></u></i></td><td class="n ' + mc(p.mor) + '">' + Math.round(p.mor) + '</td></tr>'; }).join('') + '</table></div>' +
      '<div class="panel"><h3>🌍 Grupos do balneário</h3>' + (groups.length ? groups.map(function (g) { return '<div class="row"><b>' + esc(G.NAT_PT && G.NAT_PT[g.n] || g.n) + '</b><span class="dim grow">' + g.ps.slice(0, 4).map(function (p) { return esc(G.pname(p)); }).join(', ') + (g.c > 4 ? '…' : '') + '</span><span class="' + mc(g.m) + '">' + g.c + ' · ' + Math.round(g.m) + '%</span></div>'; }).join('') : '<p class="dim">Sem grupos grandes por nacionalidade.</p>') + '<p class="dim">Grupos descontentes arrastam-se uns aos outros: cuida do capitão e das promessas.</p></div></div>';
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
      return '<div class="row"><span style="min-width:150px">' + { pen: 'Penáltis', fk: 'Livres diretos', cor: 'Cantos' }[key] + '</span><select data-sp="' + key + '"><option value="-1"' + (id < 0 ? ' selected' : '') + '>Automático (o melhor)</option>' + l.map(function (p) { return '<option value="' + p.id + '"' + (id === p.id ? ' selected' : '') + '>' + esc(G.pname(p)) + ' (' + G.dv(p, attr) + ')</option>'; }).join('') + '</select></div>';
    };
    var xi = c.tac.xi.map(function (id) { return S().players[id]; }).filter(Boolean);
    var sets = '<div class="panel"><h3>🎯 Bolas paradas</h3>' + opt('pen', sp.pen, 'pen') + opt('fk', sp.fk, 'fk') + opt('cor', sp.cor, 'cor') + '<p class="dim">O marcador escolhido só bate se estiver em campo. O número entre parêntesis é a qualidade na especialidade.</p></div>' +
      '<div class="panel"><h3>🧭 Instruções individuais</h3>' + (xi.length ? '<table>' + xi.map(function (p) { var v = pi[p.id] || 'bal'; return '<tr><td>' + posTag(p.pos) + '</td><td><b>' + esc(G.pname(p)) + '</b></td><td><div class="seg">' + [['def', 'Defensivo'], ['bal', 'Normal'], ['att', 'Ofensivo']].map(function (x) { return '<button class="sm ' + (v === x[0] ? 'on' : '') + '" data-act="pins" data-p="' + p.id + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></td></tr>'; }).join('') + '</table><p class="dim">Ofensivo ajuda no ataque mas deixa buracos atrás; defensivo faz o contrário.</p>' : '<p class="dim">Define primeiro o onze na Tática.</p>') + '</div>';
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
    m.innerHTML = '<div class="grid2"><div class="panel"><h3>📒 Contas do clube</h3><table><tr><th>Rubrica</th><th class="n">Mês atual</th><th class="n">Mês anterior</th><th class="n">Época</th></tr>' + tr + '<tr><td><b>Saldo</b></td>' + tot(L.m) + tot(last) + tot(L.s) + '</tr></table>' +
      (spark.length ? '<div class="spark">' + spark.map(function (v) { return '<i class="' + (v >= 0 ? 'up' : 'dn') + '" style="height:' + Math.max(4, Math.abs(v) / mx * 46) + 'px" title="' + money(v) + '"></i>'; }).join('') + '</div><p class="dim">Resultado dos últimos meses (4 semanas cada).</p>' : '<p class="dim">As contas mensais aparecem depois do primeiro mês.</p>') + '</div>' +
      '<div class="panel"><h3>🔄 Jogadores emprestados (' + loans.length + ')</h3>' + (loans.length ? '<div class="tbl-wrap"><table><tr><th>Jogador</th><th>Clube</th><th class="n">Jogos</th><th class="n">G/A</th><th class="n">Nota</th><th class="n">Qual.</th><th>Avaliação</th><th></th></tr>' + loans.map(function (p) { var x = G.loanLine(p); return '<tr><td>' + posTag(p.pos) + ' <a data-act="player" data-p="' + p.id + '">' + esc(G.pname(p)) + '</a> <span class="dim">' + p.age + ' a.</span></td><td>' + esc(club(p.club).name) + '<br><span class="dim">' + x.role + '</span></td><td class="n">' + x.ap + '</td><td class="n">' + x.g + '/' + x.as + '</td><td class="n">' + (x.ap ? x.rt.toFixed(1) : '—') + '</td><td class="n ' + (x.dq > 0 ? 'win' : x.dq < 0 ? 'loss' : 'dim') + '">' + (x.dq > 0 ? '+' : '') + x.dq + '</td><td class="' + x.v[0] + '">' + x.v[1] + '</td><td><button class="sm" data-act="lrecall" data-p="' + p.id + '">Chamar</button></td></tr>'; }).join('') + '</table></div><p class="dim">Recebes um relatório todos os meses. Só podes chamar jogadores de volta com o mercado aberto.</p>' : '<p class="dim">Não tens ninguém emprestado. Empresta jovens na ficha do jogador para ganharem rodagem.</p>') + '</div></div>';
  }
  function tabYouth(m) {
    var c = myClub(), h = H(), cost = G.upgradeCost(c, 'ac'), E = G.ESC, J = G.JUN, lv = c.ac || 1;
    var sq = G.squad(c.id).slice().sort(function (a, b) { return b.ca - a.ca; }), bar = sq.length ? sq[Math.min(sq.length - 1, 13)].ca - 4 : 60;
    var ladder = [J, 2, 1, 0].map(function (e) {
      var X = E[e], open = G.escOpen(c, e), n = G.escList(c.id, e).length;
      return '<div class="esc' + (open ? '' : ' off') + '"><b>' + (open ? '' : '🔒 ') + X.n + '</b><span class="dim">' + X.a0 + '-' + X.a1 + ' anos</span><span class="grow"></span>' + (open ? '<span>' + n + '/' + X.mx + '</span>' : '<span class="dim">academia nível ' + X.ac + '</span>') + '</div>';
    }).join('');
    var tbl = function (e) {
      var X = E[e], ys = G.escList(c.id, e).sort(function (a, b) { return b.pa - a.pa || b.ca - a.ca; }), jun = e === J;
      if (!G.escOpen(c, e) && !ys.length) return '';
      var ready = jun ? ys.filter(function (p) { return p.age >= 17 && p.ca >= bar; }).length : 0;
      var note = jun ? (ready ? '<span class="win">' + ready + ' perto do nível da equipa principal</span>' : 'Sobem à equipa principal aos 18 (ou a partir dos 16, com penalização)') : 'Sobem para os ' + E[e + 1].n + ' aos ' + E[e + 1].a0 + ' anos · teto de qualidade: ' + Math.round(X.f * 100) + '% do potencial';
      return '<div class="panel"><div class="row"><h2 class="grow">' + X.n + ' · ' + X.a0 + '-' + X.a1 + ' anos · ' + ys.length + '/' + X.mx + '</h2><span class="dim">' + note + '</span></div>' +
        (ys.length ? '<div class="tbl-wrap"><table><tr><th>Pos</th><th>Nome</th><th class="n">Idade</th><th>Nac</th><th class="n">Qual.</th><th>Potencial</th><th class="n" title="Jogos">J</th><th class="n" title="Golos">G</th><th class="n" title="Assistências">A</th><th class="n" title="Nota média">Nota</th><th class="n" title="Pontos de evolução deste jovem">Pts</th><th class="n">Salário</th><th></th></tr>' + ys.map(function (p) {
          var rd = jun && p.age >= 17 && p.ca >= bar;
          return '<tr class="click ' + (rd ? 'me' : '') + '" data-act="player" data-p="' + p.id + '"><td>' + posTag(p.pos) + '</td><td><span class="avr">' + avFor(p, 26) + '</span>' + gem(p) + '<b>' + esc(G.fullName(p)) + '</b>' + talIcons(p) + (p.thid && p.thid.length ? '<i class="tali hid" title="Tem um talento raro por descobrir: joga para o revelar">💎</i>' : '') + (p.own >= 0 ? ' <span class="chip">E</span>' : '') + (p.age >= 19 ? ' <span class="loss" title="Tem de subir ou sair">!</span>' : '') + '</td><td class="n">' + p.age + '</td><td>' + flag(p.nat) + '</td><td class="n q">' + q(p) + '</td><td>' + starStr(G.starsPA(p, c.id)) + '</td><td class="n">' + (p.ya || 0) + '</td><td class="n">' + (p.yg || 0) + '</td><td class="n">' + (p.yas || 0) + '</td><td class="n">' + (p.ya ? (p.yrt / p.ya).toFixed(1) : '—') + '</td><td class="n" data-v="' + (p.ypt || 0) + '"><b class="acc">' + Math.floor(p.ypt || 0) + '</b>' + (p.ylast ? ' <span class="dim">+' + p.ylast + '</span>' : '') + '</td><td class="n">' + money(p.wage) + '</td><td>' + (jun ? '<button class="' + (p.age >= 18 ? 'ok' : '') + ' sm" data-act="ypromote" data-p="' + p.id + '" title="' + (p.age >= 18 ? 'Subir à equipa principal' : 'Subida antecipada: menos 25% de pontos até aos 18') + '">Subir' + (p.age < 18 ? ' ⚠' : '') + '</button>' : '<span class="dim nw">' + E[e + 1].n + ' aos ' + E[e + 1].a0 + '</span>') + '</td></tr>'; }).join('') + '</table></div>' : '<p class="dim">Sem jovens neste escalão. Os novos chegam no fim da época ou pelos olheiros.</p>') + '</div>';
    };
    m.innerHTML = scoutPanel() + youthTourPanel() + '<div class="grid2"><div class="panel"><h3>Academia</h3><p>Nível <b class="acc">' + lv + '</b>/' + G.AC_MAX + '. Uma academia melhor produz mais e melhores talentos todos os anos e abre escalões mais novos: os jovens ficam mais tempo na formação, mas evoluem devagar e com teto de qualidade até chegarem aos Juniores.</p>' +
      '<div class="escl">' + ladder + '</div>' +
      '<div class="row">' + (lv >= G.AC_MAX ? '<span class="dim">Academia no nível máximo.</span>' : '<button class="pri" data-act="upg" data-k="ac">Melhorar academia (' + money(cost) + ')</button>') + '</div>' +
      '<p class="dim">Os novos jovens entram no fim da época no escalão mais novo que tiveres aberto, e cada um sobe um escalão de cada vez quando faz a idade. Aos 18 sobem à equipa principal (podes subir um Júnior a partir dos 16, com menos 25% de pontos de evolução até fazer 18). Aos 19 têm de subir ou sair. Só os Juniores jogam os torneios e podem ser emprestados.</p></div>' +
      '<div class="panel"><h3>Últimos jogos dos juniores</h3>' + (h.yres.length ? '<table>' + h.yres.slice(0, 7).map(function (r) { return '<tr><td class="dim">' + r.s + ' s.' + r.w + '</td><td>' + esc(r.opp) + '</td><td class="n"><b class="' + (r.gf > r.ga ? 'win' : r.gf < r.ga ? 'loss' : '') + '">' + r.gf + '-' + r.ga + '</b></td><td class="dim">' + (r.sc.length ? esc(r.sc.join(', ')) : '') + '</td></tr>'; }).join('') + '</table>' : '<p class="dim">Os juniores jogam todas as semanas de campeonato. Os resultados aparecem aqui.</p>') + '</div></div>' +
      [J, 2, 1, 0].map(tbl).join('');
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
    var C = 2 * Math.PI * 27, d = C * Math.max(0.04, Math.min(1, v / 100));
    return '<svg class="ovr" viewBox="0 0 70 70"><circle cx="35" cy="35" r="27" class="ov0"/><circle cx="35" cy="35" r="27" class="ov1" style="stroke:' + col + ';stroke-dasharray:' + d.toFixed(1) + ' ' + C.toFixed(1) + '"/><text x="35" y="41" text-anchor="middle" class="ovt">' + v + '</text></svg>';
  }
  function gauge(l, v, tone) { return '<div class="gg"><span>' + l + '</span><i class="gbar"><u class="' + tone + '" style="width:' + Math.max(2, Math.min(100, Math.round(v))) + '%"></u></i><b>' + Math.round(v) + '</b></div>'; }
  function openPlayer(pid, tab) {
    var p = S().players[pid]; if (!p) return; tab = tab || 'sum';
    var h = H(), c = myClub(), mine = p.club === c.id, at = G.attrs(p), labels = p.pos === 'GK' ? G.ATTR_GK : G.ATTR_OUT, D = G.detail(p), cl = p.club >= 0 ? club(p.club) : null;
    var ql = q(p), ringCol = ql >= 75 ? '#7fe39a' : ql >= 55 ? '#d9b865' : ql >= 40 ? '#e0903a' : '#e8705a';
    var tabs = '<div class="ptabs3">' + [['sum', 'Perfil'], ['att', 'Atributos'], ['car', 'Época e carreira']].map(function (t) { return '<button class="' + (tab === t[0] ? 'on' : '') + '" data-act="ptab" data-p="' + pid + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    var chips = (p.sus > 0 ? '<span class="st bad">🟥 ' + esc(p.susWhy || 'Suspenso') + ' · ainda falha ' + p.sus + ' jogo' + (p.sus > 1 ? 's' : '') + '</span>' : '') + (p.inj ? '<span class="st bad">🚑 ' + esc(p.injT || 'Lesionado') + ' · ' + p.inj + ' sem.</span>' : '') + (p.rust > 0 ? '<span class="st">🐢 Sem ritmo ' + p.rust + ' sem.</span>' : '') + (p.call === S().week ? '<span class="st">🌍 Seleção</span>' : '') + (p.unrest ? '<span class="st bad">😠 Descontente</span>' : '') + (function () { var ag = G.agentOf(p); return '<span class="st" title="Agente">🕴 ' + esc(ag.n) + ' · ' + (ag.g >= 15 ? 'exigente' : ag.g >= 8 ? 'razoável' : 'acessível') + '</span>'; })() + (p.sus ? '<span class="st bad">🟥 Castigado</span>' : '') + (p.trial ? '<span class="st">🧪 À experiência</span>' : '') + (p.listed ? '<span class="st">✱ Na lista</span>' : '') + (p.club === c.id && G.sellLock(p) ? '<span class="st" title="Contratado há menos de um ano: ainda não pode ser vendido">🔒 Venda bloqueada ' + G.sellLock(p) + ' sem.</span>' : '') + (p.yth && p.club >= 0 ? '<span class="st">' + G.ESC[G.escOf(p)].n + '</span>' : '') + (p.own >= 0 && p.own !== p.club ? '<span class="st">Emprestado</span>' : '');
    var hist = (p.hist || []).slice(-5).reverse();
    var html = '<div class="ov" data-act="closeov"><div class="modal pc3 rr' + rarI(p) + (p.ca >= 189 ? ' fire' : '') + '" data-tab="' + tab + '" data-stop="1"><button class="x sm" data-act="closeov">✕</button>' +
      '<header class="pch"><span class="avw">' + avFor(p, 72) + '</span>' + ovrRing(ql, ringCol) + '<div class="pid"><div class="pnm">' + esc(G.fullName(p)) + '</div><div class="psub">' + posTag(p.pos) + (rarI(p) < 0 ? '<span class="rarb rq" title="Joga, observa ou espera que cresça para descobrir">Raridade por descobrir</span>' : '<span class="rarb r' + rarI(p) + '">' + G.RAR[rarI(p)].n + '</span>') + ' <span>' + p.age + ' anos</span><span>' + flag(p.nat) + '</span>' + (cl ? '<span class="pcl">' + cnC(cl, 16) + '</span>' : '<span class="st">Sem clube</span>') + '</div>' + talHtml(p, mine) + '<div class="chs">' + chips + '</div></div>' +
      '<div class="pkp"><div><small>Potencial</small><div>' + starStr(G.starsPA(p, h.club)) + '</div></div><div><small>Valor</small><div><b>' + money(p.val) + '</b></div></div></div></header>' + tabs +
      '<div class="pbody">' +
      '<section class="s1"><h4>Perfil de jogo</h4>' + radarSVG(at, labels) +
        '<div class="kv3"><div><small>Salário</small><b>' + money(p.wage) + '/sem</b></div><div><small>Contrato</small><b>' + (p.club >= 0 ? 'Jun ' + (p.cy + 1) : '—') + '</b></div>' +
        (p.club >= 0 && !mine ? '<div><small>Preço pedido</small><b>' + (club(p.club).human >= 0 ? 'clube humano' : money(G.askingPrice(p))) + '</b></div>' : '') +
        '<div><small>Pé</small><b>' + D.foot + ' · fraco ' + '★'.repeat(D.wf) + '☆'.repeat(5 - D.wf) + '</b></div>' + (D.sec.length ? '<div class="wide2"><small>Também joga</small><b>' + D.sec.map(function (x) { return G.POS_PT[x]; }).join(', ') + '</b></div>' : '') + '</div>' +
        gauge('Forma física', p.fit, p.fit >= 80 ? 'a4' : p.fit >= 60 ? 'a3' : 'a1') + gauge('Moral', p.mor, p.mor >= 75 ? 'a4' : p.mor >= 50 ? 'a3' : 'a1') + (contractRows(p) ? '<table class="crow">' + contractRows(p) + '</table>' : '') + '</section>' +
      '<section class="s2"><h4>Atributos</h4>' + attrGroups(p) + '</section>' +
      '<section class="s3"><h4>Esta época</h4><div class="tiles"><div><b>' + p.ap + '</b><small>Jogos</small></div><div><b>' + p.g + '</b><small>Golos</small></div><div><b>' + p.as + '</b><small>Assist.</small></div><div><b>' + (p.ap ? (p.rt / p.ap).toFixed(2) : '—') + '</b><small>Nota</small></div></div>' +
        '<div class="tiles t2"><div><b>' + (p.mv || 0) + '</b><small>Homem do jogo</small></div><div><b>' + (p.yc || 0) + '/' + (p.rd || 0) + '</b><small>🟨/🟥</small></div><div><b>' + (p.tg || 0) + '</b><small>Golos carreira</small></div></div>' +
        ((p.aw || []).length ? '<h4 style="margin-top:10px">Prémios</h4><div class="trs">' + p.aw.slice().reverse().map(function (a) { return '<span class="trait">🏆 ' + esc(a.t) + ' ' + a.s + '/' + String(a.s + 1).slice(2) + '</span>'; }).join('') + '</div>' : '') +
        '<h4 style="margin-top:10px">Carreira</h4>' + (hist.length ? '<table class="hs"><tr><th>Época</th><th>Clube</th><th class="n">J</th><th class="n">G</th></tr>' + hist.map(function (x) { return '<tr><td>' + x.s + '/' + String(x.s + 1).slice(2) + '</td><td>' + esc(x.c) + '</td><td class="n">' + x.ap + '</td><td class="n">' + x.g + '</td></tr>'; }).join('') + '</table>' : '<p class="dim">Ainda sem histórico de épocas.</p>') + (mine && ((p.ypl || []).length || p.ypt) ? '<h4 style="margin-top:10px">Pontos de evolução · <span class="acc">' + Math.floor(p.ypt || 0) + '</span> disponíveis</h4>' + ((p.ypl || []).length ? '<table class="hs ypl"><tr><th>Quando</th><th>Origem</th><th class="n">Pontos</th></tr>' + p.ypl.slice(0, 12).map(function (x) { return '<tr><td>' + G.weekDate(x.s, x.w) + '</td><td>' + esc(x.t) + '</td><td class="n"><b class="win">+' + x.v.toFixed(1) + '</b></td></tr>'; }).join('') + '</table>' : '') : '') + '</section></div>' +
      '<footer class="pact" id="pact">' + playerActions(p) + '</footer></div></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', html);
    if (U.wtRO) document.querySelectorAll('.ov .pc3 [data-act]').forEach(function (e) { if (!/^(closeov|ptab)$/.test(e.dataset.act)) { if (e.tagName === 'BUTTON') e.remove(); else e.removeAttribute('data-act'); } }); // v57: ficha só de consulta no torneio de espera (não é a tua vez)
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
    return '<div class="row"><button data-act="ytrain" data-k="q" data-p="' + p.id + '"' + (atQ ? ' disabled' : '') + '>💪 Treino intensivo (' + G.ytrainCost(p, 'q') + ' pts)</button>' + (p.age <= 23 ? '<button data-act="ytrain" data-k="p" data-p="' + p.id + '"' + (atP ? ' disabled' : '') + '>🚀 Treino de potencial (' + G.ytrainCost(p, 'p') + ' pts)</button>' : '') + '<span class="dim">Tem <b class="acc">' + Math.floor(p.ypt || 0) + '</b> pts · ' + (rarI(p) < 0 ? 'teto por descobrir' : 'teto ' + G.RAR[r].n + ': qualidade <b>' + Math.round(cap / 2) + '</b>') + '</span></div>' +
      (atP && r < 4 && p.age <= 23 ? '<p class="dim">Potencial no teto. Sobe de raridade com um marco até aos 23 anos: prémio de melhor jovem, prémio mundial ou uma grande época (nota média 7,2+ em 15+ jogos).</p>' : '');
  }
  function playerActions(p) {
    var c = myClub(), mine = p.club === c.id, h = H(), T = S().turn, w = h.watch.indexOf(p.id) >= 0;
    var wb = '<button data-act="watch" data-p="' + p.id + '">' + (w ? '👁 Deixar de observar' : '👁 Observar') + '</button>';
    if (mine && p.yth) { var ye = G.escOf(p), yj = ye === G.JUN; return trainRow(p) + '<p class="dim">Escalão: <b>' + G.ESC[ye].n + '</b>' + (yj ? (p.age < 18 ? ' · pode subir já à equipa principal, mas antes dos 18 ganha menos 25% de pontos de evolução até fazer 18.' : ' · com 18 anos pode subir à equipa principal sem penalização.') : ' · sobe para os ' + G.ESC[ye + 1].n + ' quando fizer ' + G.ESC[ye + 1].a0 + ' anos. Teto de qualidade neste escalão: ' + Math.round(G.escCap(p) / 2) + '.') + '</p><div class="row">' + (yj ? '<button class="pri" data-act="ypromote" data-p="' + p.id + '">Subir à equipa principal</button><button data-act="yloan" data-p="' + p.id + '">Emprestar para ganhar rodagem</button>' : '') + '<button class="bad" data-act="yrelease" data-p="' + p.id + '">Dispensar</button></div>'; }
    if (mine && p.own >= 0 && p.own !== c.id) return '<p class="dim">Emprestado pelo ' + esc(club(p.own).name) + ' até ao fim da época. Pagas o salário.</p>';
    if (mine && p.trial) { var wl = Math.max(0, p.trial.end - G.nowT()); return '<div class="trialbox">🧪 <b>À experiência</b> · ' + (wl > 0 ? 'faltam ' + wl + ' semana(s)' : 'experiência terminada: decide!') + '</div>' + (function () { var D = G.trialDemand(S().turn, p.id); return D ? '<div class="trialbox2"><b>Prestação: ' + D.label + '</b> · ' + D.ap + ' jogo(s), ' + D.g + ' golo(s), ' + D.as + ' assist., nota média ' + (D.ap ? D.rt.toFixed(1) : '—') + '<br>' + (p.trial.no ? '<b class="loss">Já recusou ficar: vai sair no fim da experiência.</b>' : 'Para ficar pede <b>' + money(D.wage) + '/sem.</b> e <b>' + money(D.fee) + '</b> de luvas. Vontade de ficar: <b class="' + (D.stay >= 0.7 ? 'win' : D.stay >= 0.4 ? '' : 'loss') + '">' + Math.round(D.stay * 100) + '%</b>') + '</div>' : ''; })() + '<div class="row"><button class="pri" data-act="trialkeep" data-p="' + p.id + '"' + (p.trial.no ? ' disabled' : '') + '>Ficar com ele (3 anos)</button><button data-act="ctopen" data-p="' + p.id + '" data-mode="renew">Negociar contrato</button><button class="bad" data-act="trialout" data-p="' + p.id + '">Dispensar (sem custos)</button></div>'; }
    if (mine) {
      var lk = p.listed ? 0 : G.sellLock(p);
      return (G.canTrain(p, c.id) ? trainRow(p) : '') + (lk ? '<div class="trialbox lockbox">🔒 <b>Contratado há menos de um ano.</b> Só pode ir para a lista de transferências daqui a <b>' + lk + ' semana' + (lk > 1 ? 's' : '') + '</b>.</div>' : '') + '<div class="row"><button data-act="list" data-p="' + p.id + '"' + (lk ? ' disabled title="Bloqueado: contratado há menos de um ano"' : '') + '>' + (p.listed ? 'Retirar da lista' : lk ? '🔒 Pôr na lista (' + lk + ' sem.)' : 'Pôr na lista de transferências') + '</button>' +
        (p.own >= 0 ? '' : '<button data-act="yloan" data-p="' + p.id + '">Emprestar</button>') +
        '<button data-act="ctopen" data-p="' + p.id + '" data-mode="renew">Negociar renovação</button><button class="bad" data-act="releaseask" data-p="' + p.id + '">Dispensar</button></div>';
    }
    if (p.club < 0) { var ti = G.trialInfo(T, p.id); return '<div class="row"><button class="pri" data-act="trialsign" data-p="' + p.id + '">🧪 Vir à experiência (3 meses)</button><button data-act="ctopen" data-p="' + p.id + '" data-mode="free">Negociar contrato</button>' + wb + '</div><p class="dim">Experiência: ' + money(ti.wage) + '/semana, sem luvas nem comissão. Probabilidade de aceitar: <b>' + Math.round(ti.odds * 100) + '%</b>' + (ti.odds === 0 ? ' (é bom demais para o clube)' : '') + '. À experiência agora: ' + ti.now + '/' + ti.maxNow + ' · esta época: ' + ti.season + '/' + ti.maxSeason + '. No fim só fica se quiser, e com salário de mercado e luvas.</p>'; }
    if (p.sched) return '<div class="trialbox">📅 <b>Transferência agendada</b> para o ' + esc(club(p.sched.to).name) + ' · concretiza-se na reabertura do mercado.</div><div class="row">' + wb + '</div>';
    if (p.club >= 0 && G.onTrial(p)) return '<div class="trialbox">🧪 <b>À experiência</b> no ' + esc(club(p.trial.c).name) + ' · só pode receber propostas daqui a ' + Math.max(1, p.trial.end - G.nowT()) + ' semana(s).</div><div class="row">' + wb + '</div>';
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
      return '<div class="meter"><div class="mt">Valor de mercado: <b>' + money(p.val) + '</b> · Pedido máximo teórico: ' + money(tot) + (T.swap.length ? ' + ' + T.swap.length + ' jogador(es)' : '') + '</div></div>';
    }
    var m = G.dealMeter(D.pid, S().turn, T), pct = Math.max(4, Math.min(100, Math.round(m.r * 100 - 20) / 0.8)), cls = m.r >= 1 ? 'rg' : m.r >= 0.9 ? 'rok' : m.r >= 0.72 ? 'rmid' : 'rbad';
    return '<div class="meter"><div class="mbar"><i class="' + cls + '" style="width:' + pct + '%"></i></div><div class="mt"><b>' + m.label + '</b> · pagas agora ' + money(m.cashNow) + (m.deferred ? ' · depois ' + money(m.deferred) : '') + (m.addons ? ' · bónus possíveis ' + money(m.addons) : '') + (m.swapIn ? ' · trocas avaliadas em ~' + money(m.swapIn) : '') + (m.so ? ' · ' + m.so + '% venda futura' : '') + '</div></div>';
  }
  function drawDeal() {
    var D = U.deal, p = S().players[D.pid], o = D.oid ? S().offers.filter(function (x) { return x.id === D.oid; })[0] : null, T = D.T, sell = D.side === 'sell', counter = o && o.by === 'to' && !sell && o.st === 'pend';
    var html = '<div class="ov"><div class="modal wide" data-stop="1"><button class="x sm" data-act="closeov">✕</button>' +
      '<div class="row">' + posTag(p.pos) + '<h2 style="margin:0">' + esc(G.fullName(p)) + '</h2></div>' +
      '<p class="dim">' + p.age + ' anos · qualidade ' + Math.round(p.ca / 2) + ' · valor ' + money(p.val) + ' · ' + (sell ? 'Proposta do ' + esc(club(o.from).name) : 'Negociar com o ' + esc(club(p.club).name)) + '</p>' +
      (D.log.length ? '<div class="nlog">' + D.log.map(function (x) { return '<div>' + x + '</div>'; }).join('') + '</div>' : '') +
      '<div id="dfields">' + dealFields(T) + '</div><div id="dmeter">' + dealMeterHTML() + '</div><div class="row" style="margin-top:12px">' +
      (sell ? '<button class="ok" data-act="dealresp" data-o="' + D.oid + '" data-a="accept">Aceitar a oferta original</button><button class="pri" data-act="dealsend">Enviar contraproposta</button><button class="bad" data-act="dealresp" data-o="' + D.oid + '" data-a="reject">Recusar</button>'
        : (counter ? '<button class="ok" data-act="dealaccc" data-o="' + D.oid + '">Aceitar contraproposta</button>' : '') + (D.nojoin && G.invOf(H()).gold > 0 && !G.goldWhy(p, myClub()) ? '<button class="gold" data-act="dealgold">🏅 Usar Contrato Gold</button>' : '') + '<button class="pri" data-act="dealsend">' + (counter ? 'Alterar e enviar' : 'Enviar proposta') + '</button><button data-act="closeov">Cancelar</button>') + '</div></div></div>';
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
  function dealCtSend() { var D = U.ct; ctResult(G.contractNegotiate(S().turn, D.pid, ctC(), D.mode, D.oid)); }
  // ---------- construtor de contratos ----------
  var RC_K = [[0, 'Sem cláusula'], [1.5, '1,5× o valor'], [2, '2× o valor'], [3, '3× o valor'], [5, '5× o valor']];
  function openContract(pid, mode, oid) {
    var p = S().players[pid], pv = G.contractPreview(S().turn, pid, { wage: 100, yrs: 3 }, mode === 'renew' ? 'renew' : 'sign');
    U.ct = { pid: pid, mode: mode, oid: oid || null, C: { wage: Math.round(pv.W0 / 50) * 50, yrs: 3, sign: 0, ab: 0, gb: 0, rcK: 0, raise: 0, role: '' }, log: [] };
    drawContract();
  }
  function ctC() { var C = U.ct.C, p = S().players[U.ct.pid]; return { wage: C.wage, yrs: C.yrs, sign: C.sign, ab: C.ab, gb: C.gb, rc: C.rcK ? Math.round(p.val * C.rcK / 1e4) * 1e4 : 0, raise: C.raise, role: C.role }; }
  function ctMeterHTML() {
    var D = U.ct, pv = G.contractPreview(S().turn, D.pid, ctC(), D.mode === 'renew' ? 'renew' : 'sign'), cls = pv.U >= 1 ? 'rg' : pv.U >= 0.93 ? 'rok' : pv.U >= 0.75 ? 'rmid' : 'rbad', pct = Math.max(4, Math.min(100, Math.round((pv.U - 0.5) / 0.6 * 100)));
    var p = S().players[D.pid], warn = '';
    if (D.C.role) { var ri = G.ROLE_ORD.indexOf(D.C.role), re = G.ROLE_ORD.indexOf(pv.real); if (ri > re) warn = '<div class="warn">Prometeste "' + G.ROLE_PT[D.C.role].toLowerCase() + '", mas hoje seria ' + G.ROLE_PT[pv.real].toLowerCase() + ' no teu plantel. Se não jogar, ficará descontente e pode pedir para sair.</div>'; }
    return '<div class="meter"><div class="mbar"><i class="' + cls + '" style="width:' + pct + '%"></i></div><div class="mt"><b>' + pv.label + '</b>' + (pv.why.length ? ' · ' + pv.why.join(', ') : '') + '</div></div>' + warn +
      '<table class="kv"><tr><td>Custo semanal efetivo</td><td class="n">' + money(pv.weekly) + '</td></tr><tr><td>Pagas já (luvas + agente ' + money(pv.agent) + ')</td><td class="n">' + money(pv.upfront) + '</td></tr><tr><td>Custo total do contrato</td><td class="n">' + money(pv.total) + '</td></tr><tr><td>Estatuto que ele espera</td><td class="n">' + G.ROLE_PT[pv.want] + '</td></tr></table>';
  }
  function drawContract() {
    var D = U.ct, p = S().players[D.pid], C = D.C, sel = function (id, opts, cur) { return '<select data-ct="' + id + '">' + opts.map(function (x) { return '<option value="' + x[0] + '"' + (String(cur) === String(x[0]) ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>'; };
    var ren = D.mode === 'renew';
    var html = '<div class="ov"><div class="modal wide" data-stop="1"><button class="x sm" data-act="closeov">✕</button><div class="row">' + posTag(p.pos) + '<h2 style="margin:0">' + (ren ? 'Renovar ' : 'Contrato de ') + esc(G.fullName(p)) + '</h2></div>' +
      '<p class="dim">' + p.age + ' anos · qualidade ' + Math.round(p.ca / 2) + (ren ? ' · ganha ' + money(p.wage) + '/sem.' : '') + '</p>' +
      (D.log.length ? '<div class="nlog">' + D.log.map(function (x) { return '<div>' + x + '</div>'; }).join('') + '</div>' : '') +
      '<div class="dgrid"><label>Salário/semana</label><div class="row"><input data-ct="wage" type="number" step="50" min="50" value="' + C.wage + '" style="width:120px"><span class="dim" id="wagetxt">' + money(C.wage) + '</span></div>' +
      '<label>Duração</label>' + sel('yrs', [1, 2, 3, 4, 5].map(function (y) { return [y, y + (y === 1 ? ' ano' : ' anos')]; }), C.yrs) +
      '<label>Luvas (à assinatura)</label><input data-ct="sign" type="number" step="10000" min="0" value="' + C.sign + '" style="width:140px">' +
      '<label>Prémio por jogo</label><input data-ct="ab" type="number" step="100" min="0" value="' + C.ab + '" style="width:120px">' +
      '<label>Prémio por golo</label><input data-ct="gb" type="number" step="100" min="0" value="' + C.gb + '" style="width:120px">' +
      '<label>Cláusula de rescisão</label>' + sel('rcK', RC_K, C.rcK) + '<label>Aumento anual</label>' + sel('raise', [[0, 'Sem aumento'], [5, '+5% por ano'], [10, '+10% por ano']], C.raise) +
      '<label>Prometer estatuto</label>' + sel('role', [['', 'Sem promessa']].concat(G.ROLE_ORD.slice().reverse().map(function (r) { return [r, G.ROLE_PT[r]]; })), C.role) + '</div>' +
      '<p class="dim" style="font-size:12px">Uma cláusula baixa agrada ao jogador mas qualquer clube que a pague leva-o logo. Promessas de estatuto baixam o salário que pede, mas se não cumprires ele reclama, perde moral e quer sair.</p>' +
      (function () { var gN = G.invOf(H()).gold, o = D.oid ? S().offers.filter(function (x) { return x.id === D.oid; })[0] : null, why = G.goldWhy(p, myClub()); if (ren || !gN) return ''; if (why) return '<div class="goldn dim">🏅 ' + esc(why) + '</div>'; return '<div class="goldn">🏅 ' + (o && o.gold ? '<b>Contrato Gold em jogo</b>: ' + esc(G.pname(p)) + ' assina de certeza ao propores o contrato' : 'Tens <b>' + gN + '</b> Contrato' + (gN > 1 ? 's' : '') + ' Gold: com um deles ' + esc(G.pname(p)) + ' aceita de certeza') + ', por metade do salário: <b>' + money(G.goldWage(p, myClub())) + '/sem.</b></div>'; })() +
'<div id="cmeter">' + ctMeterHTML() + '</div><div class="row" style="margin-top:12px"><button class="pri" data-act="ctsend">Propor contrato</button>' + (!ren && G.invOf(H()).gold > 0 && !G.goldWhy(p, myClub()) && !(D.oid && (S().offers.filter(function (x) { return x.id === D.oid; })[0] || {}).gold) ? '<button class="gold" data-act="ctgold">🏅 Usar Contrato Gold</button>' : '') + (D.mode === 'free' ? '<button data-act="trialsign" data-p="' + p.id + '">🧪 Experiência 3 meses</button>' : '') + (D.counter ? '<button class="ok" data-act="ctacc">Aceitar contraproposta</button>' : '') + '<button data-act="closeov">' + (D.mode === 'transfer' ? 'Adiar' : 'Cancelar') + '</button></div></div></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', html);
  }
  function ctResult(r) {
    var D = U.ct; D.log.push(r.txt);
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
  function closeOv() { document.querySelectorAll('.ov').forEach(function (o) { o.remove(); }); }

  // ---------- tática ----------
  var SLOTXY = { GK: [[50, 92]], DL: [[13, 72]], DR: [[87, 72]], DC: [[50, 76]], MC: [[50, 52]], ML: [[13, 45]], MR: [[87, 45]], HM: [[50, 62]], WL: [[13, 24]], WR: [[87, 24]], AM: [[50, 32]], ST: [[50, 12]] };
  function slotPos(slots, i) {
    var t = slots[i], same = []; slots.forEach(function (s, j) { if (s === t) same.push(j); });
    var k = same.indexOf(i), n = same.length, base = SLOTXY[t][0].slice();
    if ((t === 'DL' || t === 'DR') && slots.filter(function (x) { return x === 'DC'; }).length <= 3 && slots.filter(function (x) { return x[0] === 'D' && x !== 'DL' && x !== 'DR'; }).length <= 3) base[1] = 58;
    if (n === 1) return base;
    var spread = t === 'DC' ? 26 : t === 'MC' ? 26 : t === 'ST' ? 24 : 20;
    return [50 - spread * (n - 1) / 2 + k * spread, base[1]];
  }
  function fitCls(p, slot) {
    if (p.pos === slot) return 'fg';
    var base = p.ca * (0.75 + 0.25 * p.fit / 100) * (0.95 + p.mor / 1000), r = base ? G.eff(p, slot) / base : 0;
    return r >= 0.93 ? 'fy' : r >= 0.78 ? 'fo' : 'fr';
  }
  var FITORD = { fg: 0, fy: 1, fo: 2, fr: 3 };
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
  function tCard(p, slotName, cls, sel, act, idx, small) {
    if (!p) return '<div class="pcard empty' + (sel ? ' sel' : '') + (small ? ' sm' : '') + '" data-act="tslot" data-t="' + act + '" data-i="' + idx + '"><div class="pq">+</div><div class="pn">Vazio</div></div>';
    var f = fitCls(p, slotName || p.pos), qv = slotName ? Math.round(G.eff(p, slotName) / 2) : q(p), warn = p.ylw >= 3 ? '<span class="cd">🟨' + p.ylw + '</span>' : '', gl = p.g ? '<span>⚽' + p.g + '</span>' : '', as = p.as ? '<span>🅰' + p.as + '</span>' : '';
    return '<div class="pcard ' + f + ' rr' + rarI(p) + (p.ca >= 189 ? ' fire' : '') + (sel ? ' sel' : '') + (small ? ' sm' : '') + '" data-act="tslot" data-t="' + act + '" data-i="' + idx + '">' + (slotName ? '<div class="ps">' + G.POS_PT[slotName] + '</div>' : '') +
      '<div class="pq">' + qv + '</div><div class="pn">' + esc(p.ln.length > 11 ? p.ln.slice(0, 10) + '.' : p.ln) + ' ' + formArrow(p) + '</div>' +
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
  function tabTactics(m) {
    var c = myClub(), slots = G.FORMATIONS[c.tac.form]; G.validateLineup(c);
    var lineup = G.lineupOf(c), st = G.teamStrength(lineup, c.tac.form, c.tac.ment, c.tac.ins), sel = U.tsel;
    if (sel && sel.t === 'x' && sel.i >= slots.length) sel = U.tsel = null;
    var html = '<div class="grid2"><div><div class="panel"><div class="row"><h2 class="grow">Equipa titular</h2><button data-act="autoxi">Escolher melhor onze</button></div>' +
      '<p class="dim" style="margin:2px 0 6px">Toca num jogador para ver os dados dele e escolher outro para essa posição. A cor mostra se joga na posição certa.</p><div class="pitch">';
    slots.forEach(function (sn, i) { var xy = slotPos(slots, i); html += '<div class="slot2" style="left:' + xy[0] + '%;top:' + xy[1] + '%">' + tCard(S().players[c.tac.xi[i]], sn, '', sel && sel.t === 'x' && sel.i === i, 'x', i) + '</div>'; });
    html += '</div><div class="legend"><span><i class="fd fg"></i>Natural</span><span><i class="fd fy"></i>Joga bem</span><span><i class="fd fo"></i>Adaptado</span><span><i class="fd fr"></i>Fora de posição</span></div>' +
      '<h4 style="margin:10px 0 4px">Banco (até 9)</h4><div class="bench">';
    for (var k = 0; k < 9; k++) html += tCard(S().players[c.tac.subs[k]], null, '', sel && sel.t === 's' && sel.i === k, 's', k, true);
    html += '</div></div></div>';
    var forms = Object.keys(G.FORMATIONS), groups = [['Linha de 3', function (f) { return f[0] === '3'; }], ['Linha de 4', function (f) { return f[0] === '4'; }], ['Linha de 5', function (f) { return f[0] === '5'; }]];
    html += '<div><div class="panel"><h3>Sistema</h3>' + groups.map(function (g) { return '<div class="fgrp"><span class="dim">' + g[0] + '</span><div class="chips">' + forms.filter(g[1]).map(function (f) { return '<button class="chip2' + (f === c.tac.form ? ' on' : '') + (/Extremos|Falso|Alas|Largo|2-1-3|1-3-2/.test(f) ? ' w' : '') + '" data-act="form" data-f="' + esc(f) + '">' + esc(f) + '</button>'; }).join('') + '</div></div>'; }).join('') +
      '<p class="dim">Os sistemas a dourado usam extremos, alas ou falso 9.</p><h3 style="margin-top:10px">Mentalidade</h3><div class="seg wrap">' + Object.keys(G.MENT).map(function (k) { return '<button class="' + (c.tac.ment === k ? 'on' : '') + '" data-act="ment" data-m="' + k + '">' + G.MENT[k].n + '</button>'; }).join('') + '</div><br>' +
      ['Defesa', 'Meio-campo', 'Ataque'].map(function (l, i) { var v = [st.d, st.m, st.a][i]; return '<div class="attr"><span>' + l + '</span><div class="bar"><i style="width:' + Math.min(100, v / 1.8) + '%"></i></div><b>' + Math.round(v / 2) + '</b></div>'; }).join('') +
      '<h4 style="margin:10px 0 4px">Instruções de equipa</h4><div class="insg">' + Object.keys(G.INS).map(function (k) { var I = G.INS[k], cur = (c.tac.ins || G.INS_DEF)[k]; return '<div><span class="dim">' + I.n + '</span><div class="seg wrap">' + I.o.map(function (o, i) { return '<button class="' + (cur === i ? 'on' : '') + '" data-act="ins" data-k="' + k + '" data-v="' + i + '">' + o + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>' +
      '<p class="dim">Pressão alta ganha a bola mais cedo mas deixa espaço atrás; linha subida ajuda o ataque e expõe os centrais.</p>' +
      '<label class="row" style="margin-top:8px"><input type="checkbox" id="autochk"' + (c.tac.auto ? ' checked' : '') + '> Escolher a equipa automaticamente antes de cada jogo</label></div>' +
      '<div class="panel"><label class="row"><input type="checkbox" id="livechk"' + (H().live ? ' checked' : '') + '> Ver os meus jogos ao vivo (com relato)</label></div></div></div>';
    m.innerHTML = html;
    $('#autochk').onchange = function () { c.tac.auto = this.checked; };
    $('#livechk').onchange = function () { H().live = this.checked; };
    document.querySelectorAll('.ov.tov').forEach(function (o) { o.remove(); });
    if (sel) document.body.insertAdjacentHTML('beforeend', tCands(c, sel));
  }

  // ---------- jogos ----------
  function resultCell(f, cid) {
    if (!f.done) return '<span class="dim">' + G.weekDate(S().season, f.w) + '</span>';
    var gf = f.h === cid ? f.hg : f.ag, ga = f.h === cid ? f.ag : f.hg;
    var r = gf > ga ? 'V' : gf < ga ? 'D' : 'E';
    if (f.ko && gf === ga) r = f.pw === cid ? 'V' : 'D';
    return '<span class="res ' + r + '">' + r + '</span> ' + f.hg + '-' + f.ag + (f.pt ? ' <span class="dim">(pen. ' + f.pt + ')</span>' : '');
  }
  function tabFixtures(m) {
    var c = myClub();
    var fx = S().fx.filter(function (f) { return f.h === c.id || f.a === c.id; }).sort(function (a, b) { return a.w - b.w; });
    m.innerHTML = '<div class="panel"><h2>Calendário do ' + esc(c.name) + ' · ' + S().season + '/' + String(S().season + 1).slice(2) + '</h2><div class="tbl-wrap"><table class="fxt"><tr><th>Sem.</th><th>Competição</th><th></th><th>Adversário</th><th>Resultado</th></tr>' +
      fx.map(function (f) {
        var home = f.h === c.id, opp = home ? f.a : f.h;
        return '<tr class="' + (f.w === S().week ? 'me' : '') + (f.done ? ' click' : '') + '"' + (f.done ? ' data-act="fxdetail" data-w="' + f.w + '" data-h="' + f.h + '"' : '') + '><td>' + f.w + '</td><td>' + esc(G.compName(f)) + '</td><td class="dim">' + (f.n ? 'N' : home ? 'C' : 'F') + '</td><td><b>' + esc(club(opp).name) + '</b><small class="fxsub">' + esc(G.compName(f)) + '</small></td><td>' + resultCell(f, c.id) + '</td></tr>';
      }).join('') + '</table></div><p class="dim">C = em casa, F = fora, N = campo neutro. Clica num jogo já realizado para ver os marcadores.</p></div>';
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
      tableHTML(lg, g, L) + '<p class="dim"><span class="win">▌</span> subida/campeão &nbsp; <span style="color:var(--blue)">▌</span> Liga dos Campeões &nbsp; <span class="loss">▌</span> descida</p></div>';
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
    var euOpts = [['CL', 'Liga dos Campeões (UEFA)']].concat(['EL', 'ECL'].filter(function (k) { return EU[k]; }).map(function (k) { return [k, G.EU_CFG[k].name + ' (UEFA)']; })).concat([['INTL', 'Supertaças, FIFA e seleções']]);
    var opts = '<optgroup label="Competições europeias e mundiais">' + euOpts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === sel ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</optgroup><optgroup label="Taças nacionais">' + Object.keys(S().cups).map(function (k) { var cp = S().cups[k]; return '<option value="' + cp.id + '"' + (cp.id === sel ? ' selected' : '') + '>' + esc(cp.name) + ' · ' + DATA.countries[cp.c].name + '</option>'; }).join('') + '</optgroup>' + (Object.keys(S().po || {}).length ? '<optgroup label="Play-offs de subida">' + Object.keys(S().po).map(function (k) { return '<option value="PO_' + k + '"' + ('PO_' + k === sel ? ' selected' : '') + '>' + esc(S().leagues[k].name) + '</option>'; }).join('') + '</optgroup>' : '');
    var html = '<div class="panel"><div class="row"><select id="cupsel">' + opts + '</select></div></div>';
    var eu = sel === 'CL' ? S().cl : EU[sel];
    if (sel === 'INTL') {
      var yr = S().season + 1, nxt = [];
      nxt.push('Supertaças nacionais e Supertaça Europeia: semana 2 de cada época (campeão vs vencedor da taça)');
      nxt.push('Taça Intercontinental FIFA: todos os anos, no fim da época');
      nxt.push(['Campeonato da Europa UEFA ' + (yr + (4 - yr % 4) % 4), 'Campeonato do Mundo FIFA ' + (yr + ((2 - yr % 4) + 4) % 4), 'Mundial de Clubes FIFA ' + (yr + ((1 - yr % 4) + 4) % 4), 'Liga das Nações UEFA ' + (yr % 2 === 1 ? yr : yr + 1)].join(' · '));
      html += '<div class="panel"><h3>Calendário internacional</h3>' + nxt.map(function (t) { return '<p class="dim" style="margin:3px 0">' + esc(t) + '</p>'; }).join('') + '<p class="dim">As seleções e o Mundial de Clubes são simulados em segundo plano no fim de cada época; os teus jogadores voltam com a moral em alta se forem campeões e os clubes recebem os prémios.</p></div>';
      var hs = (S().intl || []).slice().reverse();
      if (S().intlCur && S().intlCur.length) html += '<div class="panel"><h3>Esta época</h3>' + intlHTML(S().intlCur) + '</div>';
      html += hs.length ? hs.map(function (x) { return '<div class="panel"><h3>' + x.s + '/' + String(x.s + 1).slice(2) + '</h3>' + intlHTML(x.list) + '</div>'; }).join('') : '<div class="panel"><p class="dim">Os primeiros resultados internacionais aparecem no fim da primeira época.</p></div>';
    } else if (eu) {
      var nm = sel === 'CL' ? 'Liga dos Campeões' : eu.name;
      if (eu.winner >= 0) html += '<div class="panel"><h2>🏆 Vencedor da ' + esc(nm) + ': ' + esc(club(eu.winner).name) + '</h2></div>';
      if (eu.ko.length) html += koHTML(sel, eu.ko);
      html += '<div class="grid2">' + eu.groups.map(function (g, i) { return '<div class="panel"><h3>Grupo ' + 'ABCDEFGH'[i] + '</h3>' + tableHTML(sel, i, null) + '</div>'; }).join('') + '</div>';
    } else if (sel.indexOf('PO_') === 0 && S().po && S().po[sel.slice(3)]) {
      var po = S().po[sel.slice(3)];
      if (po.winner >= 0) html += '<div class="panel"><h2>🏆 Vencedor do play-off: ' + esc(club(po.winner).name) + '</h2></div>';
      html += koHTML(sel, po.ko.slice().reverse());
    } else if (S().cups[sel.slice(4)]) {
      var cp = S().cups[sel.slice(4)];
      if (cp.winner >= 0) html += '<div class="panel"><h2>🏆 Vencedor: ' + esc(club(cp.winner).name) + '</h2></div>';
      html += koHTML(cp.id, cp.rounds.slice().reverse());
    } else html += '<div class="panel"><p class="dim">Esta competição ainda não começou (a Liga Europa e a Liga Conferência arrancam na próxima época).</p></div>';
    m.innerHTML = html;
    $('#cupsel').onchange = function () { U.cupSel = this.value; render(); };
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

  // ---------- transferências ----------
  var TRSUB = [['search', 'Procurar'], ['deals', 'Negócios'], ['watch', 'Observados'], ['scout', 'Olheiros'], ['loans', 'Empréstimos'], ['market', 'Mercado']];
  function tabTransfers(m) {
    var sub = U.trSub || 'search', c = myClub();
    var nav = '<div class="panel"><div class="row"><div class="seg">' + TRSUB.map(function (x) { return '<button class="' + (x[0] === sub ? 'on' : '') + '" data-act="trsub" data-s="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><span class="grow"></span>' +
      (G.WINDOW(S().week) ? '<span class="chip win">Mercado aberto</span>' : '<span class="chip loss">Mercado fechado</span>') + '<span>Orçamento <b>' + money(G.budget(c)) + '</b></span></div></div><div id="trbody"></div>';
    m.innerHTML = nav;
    ({ search: trSearch, deals: trDeals, watch: trWatch, scout: trScout, loans: trLoans, market: trMarket }[sub] || trSearch)($('#trbody'));
  }
  function trDeals(m) {
    var c = myClub(), L = S().offers.filter(function (o) { return (o.from === c.id || o.to === c.id) && (o.st === 'pend' || o.st === 'agreed' || o.st === 'sched'); }).sort(function (a, b) { return b.id - a.id; });
    m.innerHTML = '<div class="panel"><h3>Negociações em curso (' + L.length + ')</h3><p class="dim">Propostas enviadas e recebidas. Podes responder com trocas de jogadores, pagamentos em prestações, bónus e percentagem de venda futura.</p></div>' +
      (L.length ? L.map(function (o) { var p = S().players[o.pid]; return '<div class="panel"><div class="row"><b class="grow">' + (p ? esc(G.fullName(p)) : '-') + '</b><span class="dim">' + (o.from === c.id ? 'Compra ao ' + esc(club(o.to).name) : 'Venda ao ' + esc(club(o.from).name)) + '</span></div>' + offerBlock(o, true) + '</div>'; }).join('') : '<div class="panel"><p class="dim">Sem negociações. Abre a ficha de um jogador e carrega em Negociar transferência.</p></div>');
  }
  function offerBlock(o, short) {
    var c = myClub(), p = S().players[o.pid], T = G.offerT(o), seller = o.to === c.id, mine = o.from === c.id, h = '';
    if (o.st === 'sched') return '<p>' + G.describeT(T) + '</p><p><span class="chip">📅 agendado</span> Acordo fechado. Concretiza-se na reabertura do mercado (' + (o.due % 60 === 1 ? 'início da próxima época' : 'semana ' + (o.due % 60)) + ').</p>';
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
  function trWatch(m) {
    var h = H(), L = h.watch.map(function (id) { return S().players[id]; }).filter(Boolean);
    m.innerHTML = '<div class="panel"><h3>Jogadores observados (' + L.length + ')</h3><p class="dim">Abre a ficha de um jogador e carrega em Observar. Recebes uma mensagem quando ficar livre, for listado ou entrar no último ano de contrato.</p>' +
      (L.length ? '<div class="tbl-wrap"><table><tr><th>Pos</th><th>Nome</th><th class="n">Idade</th><th>Nac</th><th>Clube</th><th class="n">Qual.</th><th>Potencial</th><th class="n">Valor</th></tr>' + L.map(function (p) { return playerRow(p, { club: true }); }).join('') + '</table></div>' : '<p class="dim">Ainda não observas ninguém. Procura jogadores e marca os que te interessam.</p>') + '</div>';
  }
  function trScout(m) {
    var c = myClub(), h = H(), f = h.scout, cost = G.upgradeCost(c, 'sc');
    var lvl = function (v) { return '<b class="acc">' + (v || 1) + '</b>/20'; };
    m.innerHTML = '<div class="grid2"><div class="panel"><h3>Rede de olheiros</h3><p>Nível ' + lvl(c.sc) + '. Mais olheiros dão relatórios mais frequentes e estrelas de potencial mais fiáveis.</p>' +
      '<div class="row"><button class="pri" data-act="upg" data-k="sc">Melhorar (' + money(cost) + ')</button><button data-act="scoutnow">Pedir relatório já</button></div></div>' +
      '<div class="panel"><h3>Foco dos olheiros</h3><p class="dim">Os relatórios chegam às Mensagens a cada duas semanas. Define onde procurar.</p>' +
      '<div class="row"><span>País</span><select id="scn"><option value="">Todo o mundo</option>' + Object.keys(DATA.countries).map(function (k) { return '<option value="' + k + '"' + (f.cn === k ? ' selected' : '') + '>' + DATA.countries[k].name + '</option>'; }).join('') + '</select></div>' +
      '<div class="row"><span>Posição</span><select id="spos"><option value="">Qualquer</option>' + G.POS.map(function (p) { return '<option value="' + p + '"' + (f.pos === p ? ' selected' : '') + '>' + G.POS_PT[p] + '</option>'; }).join('') + '</select></div>' +
      '<div class="row"><span>Idade</span><select id="sage">' + [[0, 'Qualquer'], [18, 'Até 18 (promessas)'], [21, 'Até 21 (jovens)'], [25, 'Até 25'], [29, 'Até 29']].map(function (x) { return '<option value="' + x[0] + '"' + (+f.maxAge === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div></div></div>';
    ['scn', 'spos', 'sage'].forEach(function (id) { $('#' + id).onchange = function () { h.scout = { cn: $('#scn').value, pos: $('#spos').value, maxAge: +$('#sage').value }; autosaveSoon(); toast('Foco dos olheiros atualizado.'); }; });
  }
  function trLoans(m) {
    var c = myClub(), h = H(), open = G.WINDOW(S().week), inn = [], out = [];
    for (var k in S().players) { var p = S().players[k]; if (p.own < 0) continue; if (p.club === c.id) inn.push(p); else if (p.own === c.id) out.push(p); }
    var cands = open ? G.searchPlayers({ sort: 'pa', exclude: c.id, limit: 400 }).filter(function (p) { return p.club >= 0 && !G.loanCheck(h, p); }).slice(0, 25) : [];
    var tb = function (L, ow) { return L.length ? '<table>' + L.map(function (p) { return '<tr class="click" data-act="player" data-p="' + p.id + '"><td>' + posTag(p.pos) + '</td><td><span class="avr">' + avFor(p, 26) + '</span><b>' + esc(G.fullName(p)) + '</b></td><td class="n">' + p.age + '</td><td>' + esc(ow ? cname(p.club) : cname(p.own)) + '</td><td class="n q">' + q(p) + '</td></tr>'; }).join('') + '</table>' : '<p class="dim">Ninguém.</p>'; };
    var lreq = (h.loanReqs || []).filter(function (r) { return r.st === 'open' && S().players[r.pid]; }), lreqHtml = lreq.length ? '<div class="panel"><h3>Propostas de empréstimo recebidas</h3><table>' + lreq.map(function (r) { var p = S().players[r.pid]; return '<tr><td>' + posTag(p.pos) + '</td><td class="click" data-act="player" data-p="' + p.id + '"><b>' + esc(G.fullName(p)) + '</b></td><td class="n">' + p.age + '</td><td class="n q">' + q(p) + '</td><td>quer-te: <b>' + esc(cname(r.cid)) + '</b></td><td><button class="ok sm" data-act="loanacc" data-i="' + r.id + '">Aceitar</button> <button class="sm" data-act="loanrej" data-i="' + r.id + '">Recusar</button></td></tr>'; }).join('') + '</table><p class="dim">O clube que recebe paga o salário todo. O jogador regressa no fim da época.</p></div>' : '';
    m.innerHTML = lreqHtml + '<div class="grid2"><div class="panel"><h3>Emprestados por mim</h3>' + tb(out, true) + '<p class="dim">Para emprestar um jogador teu, abre a ficha e escolhe Emprestar. Jovens a jogar evoluem mais depressa.</p></div><div class="panel"><h3>Emprestados a mim</h3>' + tb(inn, false) + '</div></div>' +
      '<div class="panel"><h3>Disponíveis por empréstimo</h3>' + (open ? '<p class="dim">Reservas e jovens que os clubes aceitam emprestar. Pagas o salário até ao fim da época.</p><div class="tbl-wrap"><table><tr><th>Pos</th><th>Nome</th><th class="n">Idade</th><th>Nac</th><th>Clube</th><th class="n">Qual.</th><th>Potencial</th><th class="n">Valor</th></tr>' + cands.map(function (p) { return playerRow(p, { club: true }); }).join('') + '</table></div>' : '<p class="dim">O mercado está fechado.</p>') + '</div>';
  }
  function trMarket(m) {
    var L = (S().mkt || []).slice().reverse().slice(0, 70), T = { t: 'Transferência', f: 'Livre', l: 'Empréstimo' };
    m.innerHTML = '<div class="panel"><h3>Movimentos do mercado</h3>' + (L.length ? '<div class="tbl-wrap"><table><tr><th>Sem.</th><th>Jogador</th><th class="n">Idade</th><th>De</th><th>Para</th><th>Tipo</th><th class="n">Valor</th></tr>' + L.map(function (x) {
      return '<tr class="click ' + (x.hu ? 'me' : '') + '" data-act="player" data-p="' + x.pid + '"><td class="n">' + x.w + '</td><td>' + posTag(x.pos) + ' <b>' + esc(x.n) + '</b></td><td class="n">' + x.age + '</td><td>' + esc(x.from) + '</td><td>' + esc(x.to) + '</td><td>' + (T[x.t] || x.t) + '</td><td class="n">' + (x.fee ? money(x.fee) : '-') + '</td></tr>'; }).join('') + '</table></div>' : '<p class="dim">Ainda não houve movimentos. Os clubes mexem-se quando o mercado abre.</p>') + '</div>';
  }
  function trSearch(m) {
    var c = myClub(), F = U.filt;
    var html = '<div class="panel"><div class="row"><h2 class="grow">Procurar jogadores</h2></div>' + (G.WINDOW(S().week) ? '<span class="chip win">Aberto</span>' : '<span class="chip loss">Fechado</span> <span class="dim">Abre nas semanas 1-6 e 22-26. Jogadores livres podem assinar a qualquer altura.</span>') + '</div>' +
      '<p>Saldo: ' + money(c.bal) + '</p>' +
      '<div class="fgrid"><label class="fld"><span>Nome ou clube</span><input id="fname" placeholder="Ex.: Silva" value="' + esc(F.name || '') + '"></label>' +
      '<label class="fld"><span>Posição</span><select id="fpos"><option value="">Todas as posições</option>' + G.POS.map(function (p) { return '<option value="' + p + '"' + (F.pos === p ? ' selected' : '') + '>' + G.POS_PT[p] + '</option>'; }).join('') + '</select></label>' +
      '<label class="fld"><span>Liga</span><select id="flg"><option value="">Todas as ligas</option>' + leagueOpts(F.lg) + '</select></label>' +
      '<div class="fld"><span>Idade (de / até)</span><span class="fpair"><input id="fmin" type="number" inputmode="numeric" aria-label="Idade mínima" value="' + (F.minAge || '') + '" placeholder="16"><input id="fmax" type="number" inputmode="numeric" aria-label="Idade máxima" value="' + (F.maxAge || '') + '" placeholder="40"></span></div>' +
      '<label class="fld"><span>Valor máximo</span><select id="fval"><option value="">Qualquer</option>' + [1e5, 5e5, 1e6, 3e6, 5e6, 10e6, 20e6, 50e6].map(function (v) { return '<option value="' + v + '"' + (+F.maxVal === v ? ' selected' : '') + '>' + money(v) + '</option>'; }).join('') + '</select></label>' +
      '<label class="fld"><span>Ordenar por</span><select id="fsort"><option value="ca"' + (F.sort === 'ca' ? ' selected' : '') + '>Qualidade</option><option value="pa"' + (F.sort === 'pa' ? ' selected' : '') + '>Potencial</option><option value="val"' + (F.sort === 'val' ? ' selected' : '') + '>Valor</option><option value="age"' + (F.sort === 'age' ? ' selected' : '') + '>Mais novos</option></select></label></div>' +
      '<div class="row fchk"><label><input type="checkbox" id="flisted"' + (F.listed ? ' checked' : '') + '> Só listados</label><label><input type="checkbox" id="ffree"' + (F.free ? ' checked' : '') + '> Só livres</label><label><input type="checkbox" id="floan"' + (F.loan ? ' checked' : '') + '> Só por empréstimo</label><label><input type="checkbox" id="fyouth"' + (F.youth ? ' checked' : '') + '> Só jovens talentos</label>' +
      '<button class="pri" data-act="search">Procurar</button></div></div>';
    var res = G.searchPlayers({ name: F.name, pos: F.pos, lg: F.lg, minAge: +F.minAge || 0, maxAge: +F.maxAge || 0, maxVal: +F.maxVal || 0, listed: F.listed, free: F.free, sort: F.sort, youth: F.youth, exclude: c.id, limit: F.loan ? 500 : 80 });
    var hh = H(); if (F.loan) res = res.filter(function (p) { return p.club >= 0 && !G.loanCheck(hh, p); }).slice(0, 80);
    html += '<div class="panel">' + (F.loan ? '<p class="dim">Jogadores que os clubes aceitam emprestar. Pagas o salário até ao fim da época' + (G.WINDOW(S().week) ? '.' : ' (mercado fechado: não é possível pedir já).') + '</p>' : '') + '<div class="tbl-wrap"><table><tr><th>Pos</th><th>Nome</th><th class="n">Idade</th><th>Nac</th><th>Clube</th><th class="n">Qual.</th><th>Potencial</th><th class="n">Valor</th>' + (F.loan ? '<th></th>' : '') + '</tr>' + res.map(function (p) { var r = playerRow(p, { club: true }); return F.loan ? r.replace(/<\/tr>\s*$/, '<td><button class="pri sm" data-act="loanin" data-p="' + p.id + '">Pedir</button></td></tr>') : r; }).join('') + '</table></div>' + (res.length === 80 ? '<p class="dim">A mostrar os 80 primeiros. Usa os filtros para afinar.</p>' : '') + '</div>';
    m.innerHTML = html;
    $('#fname').onkeydown = function (e) { if (e.key === 'Enter') doSearch(); };
  }
  function doSearch() {
    U.filt = { name: $('#fname').value, pos: $('#fpos').value, lg: $('#flg').value, minAge: $('#fmin').value, maxAge: $('#fmax').value, maxVal: $('#fval').value, sort: $('#fsort').value, listed: $('#flisted').checked, free: $('#ffree').checked, youth: $('#fyouth').checked, loan: $('#floan').checked };
    render();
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
  function tabClub(m) {
    var c = myClub(), obj = c._obj || G.objective(c), pos = posIn(c.id); G.ensureFac(c);
    var proj = c.proj || [], busyK = function (k) { return proj.filter(function (p) { return p.k === k; })[0]; };
    var hype = c.hype, hl = hype > 1.1 ? 'Em êxtase' : hype > 1.02 ? 'Contentes' : hype > 0.93 ? 'Normais' : hype > 0.82 ? 'Descontentes' : 'Revoltados';
    var fac = G.FAC_KEYS.map(function (k) {
      var F = G.FAC[k], lv = c[k], base = G.facBase(c, k), pr = busyK(k), cost = G.facCost(c, k);
      return '<div class="fac"><div class="grow"><b>' + F.n + '</b> <span class="dim">nível ' + lv + '/' + (k === 'ac' ? G.AC_MAX : 20) + (lv > base ? ' · acima da média' : lv < base ? ' · abaixo da média' : '') + '</span><div class="bar"><i style="width:' + lv / (k === 'ac' ? G.AC_MAX : 20) * 100 + '%"></i></div><span class="dim">' + F.d + (k === 'ac' ? ' Nível 10 abre os Juvenis, 20 os Iniciados e 30 os Infantis.' : '') + '</span></div>' +
        (pr ? '<span class="chip">Obras: ' + pr.wl + ' sem.</span>' : lv >= (k === 'ac' ? G.AC_MAX : 20) ? '<span class="dim">Máximo</span>' : '<button data-act="fup" data-k="' + k + '"' + (c.bal < cost ? ' disabled' : '') + '>Melhorar<br><span class="dim">' + money(cost) + ' · ' + G.facWeeks(c, k) + ' sem.</span></button>') + '</div>';
    }).join('');
    var smax = G.stadMax(c), lastSeen = false;
    var ex = [10, 20, 40].map(function (p) { var E = G.expandPlan(c, p); if (!E || lastSeen) return ''; if (E.last) lastSeen = true; return '<button data-act="sexp" data-v="' + p + '"' + (c.bal < E.cost || busyK('cap') ? ' disabled' : '') + '>+' + E.seats.toLocaleString('pt-PT') + ' lugares' + (E.last ? ' (até ao limite)' : '') + '<br><span class="dim">' + money(E.cost) + ' · ' + E.wk + ' sem.</span></button>'; }).join('');
    if (!ex) ex = '<span class="dim">O estádio chegou ao limite do terreno e das licenças.</span>';
    var lic = c.lic || 0, licProj = busyK('lic'), licC = G.licCost(c);
    ex += licProj ? '<span class="chip">Licenças: ' + licProj.wl + ' sem.</span>' : lic >= G.LIC_MAX ? '' : '<button data-act="slic"' + (c.bal < licC ? ' disabled' : '') + '>Comprar terreno e licenças<br><span class="dim">limite +25% · ' + money(licC) + ' · ' + G.licWeeks(c) + ' sem.</span></button>';
    var capProj = busyK('cap');
    m.innerHTML = '<div class="grid2"><div class="panel"><h2>' + esc(c.name) + '</h2><table>' +
      '<tr><td>Liga</td><td class="n">' + esc(S().leagues[c.lg].name) + (S().leagues[c.lg].groupNames ? ' · ' + S().leagues[c.lg].groupNames[c.grp] : '') + '</td></tr>' +
      '<tr><td>Posição atual</td><td class="n">' + pos + 'º</td></tr><tr><td>Objetivo da direção</td><td class="n acc">' + esc(obj.txt) + '</td></tr>' +
      '<tr><td title="Quanto mais alta, mais jogadores bons aceitam vir. Sobe com bons resultados, promoções e títulos.">Reputação</td><td class="n">' + starStr(G.stars(c.rep * 2)) + '<br><b>' + Math.round(c.rep) + '/100</b> · ' + G.repLabel(c.rep) + '</td></tr><tr><td>Estádio</td><td class="n">' + esc(c.stad + (c.city ? ', ' + c.city : '')) + '<br>' + c.cap.toLocaleString('pt-PT') + ' lugares</td></tr>' +
      '<tr><td>Humor dos adeptos</td><td class="n">' + hl + ' <span class="dim">(×' + hype.toFixed(2) + ')</span></td></tr>' +
      (c.isB ? '<tr><td>Equipa B de</td><td class="n">' + esc(club(c.parent).name) + '</td></tr>' : '') + '</table></div>' +
      '<div class="panel"><h3>Finanças</h3><table><tr><td>Saldo</td><td class="n ' + (c.bal < 0 ? 'loss' : 'win') + '"><b>' + money(c.bal) + '</b></td></tr><tr><td>Orçamento de transferências</td><td class="n">' + money(G.budget(c)) + '</td></tr>' +
      '<tr><td>Receitas de TV e patrocínios</td><td class="n">' + money(c.tv) + '/sem</td></tr><tr><td>Salários</td><td class="n">' + money(G.wageBill(c.id)) + '/sem</td></tr>' +
      '<tr><td>Manutenção das instalações</td><td class="n">' + money(G.upkeep(c)) + '/sem</td></tr>' +
      '<tr><td>Balanço semanal (sem dias de jogo)</td><td class="n">' + money(c.tv - G.wageBill(c.id) - G.upkeep(c)) + '</td></tr>' +
      '<tr><td>Bónus de prémios por instalações</td><td class="n ' + (G.facMult(c) >= 1 ? 'win' : 'loss') + '">×' + G.facMult(c).toFixed(2) + '</td></tr></table><p class="dim">Instalações acima da média do clube aumentam os prémios de golos, vitórias e baliza inviolada, mas custam manutenção.</p></div></div>' +
      '<div class="panel"><h3>Preço dos bilhetes</h3><div class="row"><span class="dim">Barato</span><input type="range" id="tixr" min="50" max="220" step="5" value="' + Math.round(c.tix * 100) + '" class="grow"><span class="dim">Caro</span><b id="tixv">×' + c.tix.toFixed(2) + '</b></div><div id="tixprev">' + tixPreview(c, c.tix) + '</div></div>' +
      '<div class="panel"><h3>Estádio: ' + esc(c.stad + (c.city ? ', ' + c.city : '')) + '</h3><p class="dim">Capacidade ' + c.cap.toLocaleString('pt-PT') + (c.cap > c.cap0 ? ' (inicial ' + c.cap0.toLocaleString('pt-PT') + ')' : '') + '. Limite do terreno e das licenças: <b>' + smax.toLocaleString('pt-PT') + '</b> lugares (sobe com a reputação do clube e com a compra de terreno, ' + lic + '/' + G.LIC_MAX + ' compras feitas). ' + (capProj ? 'Obras em curso: +' + capProj.seats.toLocaleString('pt-PT') + ' lugares daqui a ' + capProj.wl + ' semanas.' : 'Ampliar só vale a pena se o estádio já esgota.') + '</p><div class="row">' + ex + '</div></div>' +
      '<div class="panel"><h3>Instalações</h3>' + fac + '</div>' +
      '<div class="panel"><h3>Palmarés (desde 2026)</h3>' + (c.hist.length ? c.hist.slice().reverse().map(function (t) { return '<div>🏆 ' + esc(t.t) + ' <span class="dim">' + t.s + '/' + String(t.s + 1).slice(2) + '</span></div>'; }).join('') : '<p class="dim">Ainda sem troféus.</p>') + '</div>';
    var tr = $('#tixr'); if (tr) tr.oninput = function () { var v = +this.value / 100; $('#tixv').textContent = '×' + v.toFixed(2); $('#tixprev').innerHTML = tixPreview(c, v); };
    if (tr) tr.onchange = function () { G.setTix(S().turn, +this.value / 100); autosaveSoon(); rerender(); };
  }

  // ---------- estatísticas ----------
  var STSHORT = { g: 'Golos', as: 'Assist.', ga: 'G+A', rt: 'Nota média', mv: 'H. do jogo', cs: 'Bal. inv.', ap: 'Jogos', yc: 'Amarelos', rd: 'Vermelhos', inj: 'Semanas', tg: 'Golos carreira' };
  var XC = [['ap', '👕', 'Jogos', function (p) { return p.ap || 0; }], ['g', '⚽', 'Golos', function (p) { return p.g || 0; }], ['as', '🅰', 'Assistências', function (p) { return p.as || 0; }],
    ['rt', '⭐', 'Nota média', function (p) { return p.ap ? (p.rt / p.ap).toFixed(2) : '—'; }], ['mv', '🏅', 'Homem do jogo', function (p) { return p.mv || 0; }],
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
      '<span class="dim">Inclui jogos de todas as competições da época.</span></div>' +
      '<div class="chips stk">' + G.STAT_ORDER.map(function (k) { var d = G.STATS[k]; return '<button class="chip2 ' + (k === key ? 'on' : '') + (d.prize ? ' w' : '') + '" data-act="stkey" data-k="' + k + '">' + d.n + '</button>'; }).join('') + '</div>' +
      '<p class="dim" style="margin:6px 0 0">' + (D.prize ? '🏆 No fim da época, o clube de cada jogador do top 10 desta lista recebe um prémio: o 1.º leva o valor máximo e vai descendo até ao 10.º (um décimo).' : 'Indicador sem prémio.') + '</p></div>' +
      '<div class="grid2"><div class="panel"><h3>' + D.n + (world ? ' · mundo' : '') + '</h3>' + '<p class="dim" style="margin:0 0 4px;font-size:11px">👕 jogos · ⚽ golos · 🅰 assistências · ⭐ nota média · 🏅 homem do jogo · 🟨 🟥 cartões</p>' + (rows.length ? '<div class="tbl-wrap"><table class="sttab"><tr><th>#</th><th>Jogador</th><th>Clube</th><th class="n stv">' + (STSHORT[key] || 'Valor') + '</th>' + (prized ? '<th class="n">Prémio</th>' : '') + '</tr>' +
        rows.map(function (r) { var p = r.p, c = club(p.club), mine = c.id === me.id, hum = c.human >= 0;
          return '<tr class="click ' + (mine ? 'me' : hum ? 'hum' : '') + '" data-act="player" data-p="' + p.id + '"><td>' + r.rank + '</td><td>' + posTag(p.pos) + ' <b>' + esc(G.pname(p)) + '</b><small class="stl"><span class="stc">' + cnC(c, 13) + '</span>' + XC.map(function (x) { return '<span' + (x[0] === key ? ' class="on"' : '') + ' title="' + x[2] + '">' + x[1] + ' <b>' + x[3](p) + '</b></span>'; }).join('') + '</small></td><td class="cn">' + cnC(c, 15) + '</td><td class="n stv"><b>' + val(r.v) + '</b></td>' +
            (prized ? '<td class="n ' + (r.prize ? 'win' : 'dim') + '">' + (r.prize ? '+' + money(r.prize) : '—') + '</td>' : '') + '</tr>'; }).join('') + '</table></div>' : '<p class="dim">Ainda não há dados. Joga algumas jornadas.</p>') + '</div>' +
      '<div class="panel"><h3>O teu clube nos rankings</h3>' + (world ? '<p class="dim">Escolhe a tua liga para ver os prémios.</p>' : pv.length ? '<p>Se a época acabasse hoje, o ' + cnC(me, 16) + ' receberia <b class="win">+' + money(tot) + '</b>:</p><table>' + pv.sort(function (a, b) { return b.amt - a.amt; }).map(function (x) { return '<tr class="click" data-act="player" data-p="' + x.p.id + '"><td>' + x.rank + 'º</td><td>' + esc(G.STATS[x.key].n) + '<br><span class="dim">' + esc(G.pname(x.p)) + '</span></td><td class="n win">+' + money(x.amt) + '</td></tr>'; }).join('') + '</table>'
        : '<p class="dim">Nenhum jogador teu está no top 10 de uma lista com prémio. Marcadores, assistências, nota média, homens do jogo e guarda-redes de baliza inviolada dão dinheiro ao clube.</p>') + '</div></div>';
    $('#stlg').onchange = function () { U.stLg = this.value; U.stGrp = null; render(); };
    var sg = $('#stgrp'); if (sg) sg.onchange = function () { U.stGrp = +this.value; U.stGrpLg = lg; render(); };
  }

  // ---------- prémios por país e mundiais ----------
  function tabAwards(m) {
    var me = myClub(), cs = G.awCountries(), sc = U.awSc || me.c, NP = G.NAT_PT || {};
    if (sc !== '*' && cs.indexOf(sc) < 0) sc = me.c;
    var nm = function (c) { return c === '*' ? '🌍 Mundo' : (NP[c] || c); }, w = sc === '*';
    var race = G.awRace(w ? null : sc), hof = (S().hof || []).slice().reverse();
    var card = function (a, list, big) {
      return '<div class="awc' + (big ? ' big' : '') + '"><div class="awh">' + a[1] + ' ' + (w ? a[2] : a[3]) + '</div>' + (list && list.length ? list.map(function (e, i) {
        var p = S().players[e.pid], mine = e.cid === me.id;
        return '<div class="awr' + (mine ? ' me' : '') + '"' + (p ? ' data-act="player" data-p="' + e.pid + '"' : '') + '><span class="awn">' + (i + 1) + '</span><span class="grow"><b>' + esc(e.n) + '</b><br><span class="dim">' + esc(e.cn) + ' · ' + esc(e.v) + '</span></span></div>';
      }).join('') : '<p class="dim">Ainda sem candidatos.</p>') + '</div>';
    };
    m.innerHTML = '<div class="panel"><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><select id="awsc"><option value="*"' + (w ? ' selected' : '') + '>🌍 Mundo</option>' +
      cs.map(function (c) { return '<option value="' + c + '"' + (c === sc ? ' selected' : '') + '>' + esc(nm(c)) + '</option>'; }).join('') + '</select>' +
      '<span class="dim">Entregues na gala do fim da época. Cada vencedor dá dinheiro ao clube (mais nos prémios mundiais) e moral ao jogador.</span></div></div>' +
      '<div class="panel"><h3>Corrida aos prémios · ' + esc(nm(sc)) + ' <span class="dim">(se a época acabasse hoje)</span></h3><div class="awg">' + G.AWK.map(function (a, i) { return card(a, race[a[0]], i === 0); }).join('') + '</div></div>' +
      '<div class="panel"><h3>Galas anteriores · ' + esc(nm(sc)) + '</h3>' + (hof.length ? '<div class="tbl-wrap"><table><tr><th>Época</th>' + G.AWK.map(function (a) { return '<th>' + a[1] + ' ' + esc(w ? a[2] : a[3]) + '</th>'; }).join('') + '</tr>' +
        hof.map(function (r) { var R = w ? r.w : (r.n[sc] || {}); return '<tr><td>' + r.s + '/' + String(r.s + 1).slice(2) + '</td>' + G.AWK.map(function (a) { var e = R[a[0]] && R[a[0]][0]; return '<td' + (e && e.cid === me.id ? ' class="win"' : '') + '>' + (e ? '<b>' + esc(e.n) + '</b><br><span class="dim">' + esc(e.cn) + '</span>' : '—') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>'
        : '<p class="dim">A primeira gala é no fim desta época.</p>') + '</div>';
    $('#awsc').onchange = function () { U.awSc = this.value; render(); };
  }

  // ---------- treinadores (família) ----------
  function tabFamily(m) {
    var hs = S().humans;
    m.innerHTML = '<div class="panel"><h2>Os treinadores da casa</h2><div class="tbl-wrap"><table><tr><th></th><th>Treinador</th><th>Clube</th><th>Liga</th><th class="n">Posição</th><th class="n">Troféus</th><th class="n">Saldo</th></tr>' +
      hs.map(function (h) { var c = club(h.club); return '<tr class="' + (h === H() ? 'me' : '') + '"><td><span class="dot" style="background:' + COLORS[h.color % 8] + '"></span></td><td><b>' + esc(h.name) + '</b></td><td>' + esc(c.name) + '</td><td>' + esc(S().leagues[c.lg].name) + '</td><td class="n">' + posIn(c.id) + 'º</td><td class="n">' + h.trophies.length + '</td><td class="n">' + money(c.bal) + '</td></tr>'; }).join('') +
      '</table></div></div><div class="grid2">' + hs.map(function (h) {
        return '<div class="panel"><h3 style="color:' + COLORS[h.color % 8] + '">' + esc(h.name) + '</h3>' + (h.trophies.length ? h.trophies.slice().reverse().map(function (t) { return '<div>🏆 ' + esc(t.t) + ' <span class="dim">' + esc(t.club) + ', ' + t.s + '/' + String(t.s + 1).slice(2) + '</span></div>'; }).join('') : '<p class="dim">Ainda sem troféus.</p>') +
          (h.seasons.length ? '<p class="dim">' + h.seasons.map(function (x) { return x.s + ': ' + x.club + ' ' + x.pos + 'º (' + x.lg + ')'; }).join('<br>') + '</p>' : '') + '</div>';
      }).join('') + '</div>';
  }

  // ---------- histórico ----------
  function tabHistory(m) {
    var hs = S().hist;
    m.innerHTML = hs.length ? hs.slice().reverse().map(function (x) {
      return '<div class="panel"><h2>' + x.s + '/' + String(x.s + 1).slice(2) + '</h2><div class="grid2"><div><h3>Campeões</h3>' + x.champs.map(function (c) { return '<div>' + esc(c.lg) + ': <b>' + esc(c.c) + '</b></div>'; }).join('') + '</div><div><h3>Taças</h3>' + x.cups.map(function (c) { return '<div>' + esc(c.n) + ': <b>' + esc(c.w) + '</b></div>'; }).join('') +
        '<div>Liga dos Campeões: <b>' + esc(x.cl) + '</b></div>' + (x.intl ? '<h3 style="margin-top:10px">Internacional</h3>' + intlHTML(x.intl) : '') + '<h3 style="margin-top:10px">Melhor marcador</h3><div>' + esc(x.top) + '</div></div></div></div>';
    }).join('') : '<div class="panel"><p class="dim">O histórico aparece no fim da primeira época.</p></div>';
  }

  // ---------- menu ----------
  function onlinePanel() {
    var st = S(), h;
    if (ON.code) {
      var d = ON.meta || { slots: st.humans.map(function (x) { return { name: x.name, cn: club(x.club).name, uid: 1 }; }) };
      return '<div class="panel"><h3>🌐 Sala online <span class="acc" style="letter-spacing:.15em">' + esc(ON.code) + '</span></h3><p class="dim">Os amigos entram no ecrã inicial, em Jogar online com amigos, com este código. Quando acabas a tua vez, o jogo passa ao próximo no aparelho dele.</p>' + slotList(d, ON.slot, st.turn) + '<div class="row"><button class="sm" data-act="onswitch">🔄 Trocar de treinador</button><button class="sm bad" data-act="onleave">Sair da sala</button></div></div>';
    }
    if (st.humans.length < 2) return '<div class="panel"><h3>🌐 Jogar online</h3><p class="dim">Para jogar online cria um jogo novo com 2 a 4 treinadores (um por pessoa) e volta a este menu para criar a sala.</p></div>';
    if (!CLD.ok) return '<div class="panel"><h3>🌐 Jogar online</h3><p class="dim">Não foi possível ligar ao servidor online (Firebase). Confirma a internet e volta a abrir o jogo.</p></div>';
    return '<div class="panel"><h3>🌐 Jogar online</h3><p class="dim">Cria uma sala e dá o código aos outros treinadores. Cada um joga no seu dispositivo, à vez.</p><div class="row"><label class="dim">O meu treinador</label><select id="onslot">' + st.humans.map(function (x, i) { return '<option value="' + i + '">' + esc(x.name) + ' · ' + esc(club(x.club).name) + '</option>'; }).join('') + '</select><button class="pri" data-act="oncreate">Criar sala</button></div></div>';
  }
  function tabMenu(m) {
    tabMenu0(m);
    var g = m.querySelector('.grid2'); if (!g) return;
    g.insertAdjacentHTML('afterbegin', onlinePanel());
    var ap = acctPanel(); if (ap) g.insertAdjacentHTML('beforeend', ap);
    if (ON.code) [].slice.call(g.querySelectorAll('.panel')).forEach(function (pn) { var t = pn.querySelector('h3'); if (t && /Mudar de clube|Juntar mais um/.test(t.textContent)) pn.remove(); });
  }
  function tabMenu0(m) {
    var free = S().clubs.filter(function (c) { return c.human < 0; });
    m.innerHTML = '<div class="grid2"><div class="panel"><h3>Gravar</h3><p class="dim">O jogo grava automaticamente no fim de cada semana, neste browser. Para guardar uma cópia segura ou passar para outro computador, exporta o ficheiro.</p>' +
      '<div class="row"><button class="pri" data-act="save">Gravar agora</button><button data-act="export">Exportar ficheiro</button><button data-act="totitle">Sair para o menu inicial</button></div></div>' +
      '<div class="panel"><h3>Mudar de clube</h3><p class="dim">Deixas o ' + esc(myClub().name) + ' e assinas por outro clube sem treinador humano.</p><div class="row"><select id="lgch">' + leagueOpts(U.chLg || myClub().lg) + '</select><select id="clch">' +
      free.filter(function (c) { return c.lg === (U.chLg || myClub().lg); }).sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('') + '</select><button data-act="chclub">Mudar</button></div></div>' +
      (S().humans.length >= 4 ? '' : '<div class="panel"><h3>Juntar mais um treinador</h3><p class="dim">Alguém quer entrar no jogo? Escolhe o nome e o clube.</p><div class="row"><input id="nhname" placeholder="Nome"><select id="nhlg">' + leagueOpts(U.nhLg || 'POR1') + '</select><select id="nhcl">' +
      free.filter(function (c) { return c.lg === (U.nhLg || 'POR1'); }).sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join('') + '</select><button data-act="addhuman">Adicionar</button></div></div>') +
      '<div class="panel"><h3>Como se joga</h3><p>Cada treinador faz a sua vez: vê as mensagens, escolhe a equipa na <b>Tática</b> e faz contratações nas <b>Transferências</b>. Depois carrega em <b>Concluir a minha vez</b> e passa ao próximo. Quando todos jogaram, a jornada é disputada e cada um vê o seu jogo ao vivo, podendo fazer substituições e mudar a tática.</p></div></div>';
    $('#lgch').onchange = function () { U.chLg = this.value; render(); };
    if ($('#nhlg')) $('#nhlg').onchange = function () { U.nhLg = this.value; render(); };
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
    else if (k === 'age') { p.age = Math.round(clamp(v, 15, 45)); p.val = G.valueOf(p); }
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
    saveGame().then(function () {});
  }

  // ---------- ecrã do jogo ao vivo ----------
  var KIND = { g: ['⚽', 'GOLO!'], ch: ['🔥', 'Oportunidade'], sv: ['🧤', 'Defesa'], ms: ['💨', 'Falhou'], y: ['🟨', 'Cartão amarelo'], r: ['🟥', 'Cartão vermelho'], i: ['🩹', 'Lesão'], sb: ['🔁', 'Substituição'], fl: ['•', ''], x: ['📣', ''] };
  function kitOf(c) { var k = clubColors(c); return k; }
  function matchScreen(app) {
    var L = U.live, M = L.m, f = M.f, kA = kitOf(M.side[0]), kB = kitOf(M.side[1]);
    var sides = [0, 1].filter(function (s) { return M.side[s].human >= 0 && !(M.aiS && M.aiS[s]); });
    if (!L.tab) L.tab = 'ev';
    var tabs = [['ev', '📋 Jogo'], ['rt', '⭐ Notas'], ['ct', '🔁 Gerir']];
    var spd = L.speed, html = '<div class="mx" id="mx" data-tab="' + L.tab + '" style="--tt:' + clampN(Math.round(spd * 0.8), 100, 1500) + 'ms;--bt:' + clampN(Math.round(spd * 0.4), 60, 800) + 'ms">' +
      '<div class="mxt" id="sb"><div class="mt h"><span class="nm">' + hdot(M.side[0]) + esc(M.side[0].name) + '</span>' + crest(M.side[0], 30) + '</div>' +
      '<div class="mc"><div class="sc" id="sc"></div><div class="min"><span id="mn"></span><span class="mcomp"> · ' + esc(G.compName(f)) + ' · ' + G.weekDate(S().season, f.w) + '</span></div></div>' +
      '<div class="mt">' + crest(M.side[1], 30) + '<span class="nm">' + esc(M.side[1].name) + hdot(M.side[1]) + '</span></div>' +
      '<div class="mxc"><div class="seg">' + [[1800, 'Lento'], [1000, 'Normal'], [400, 'Rápido']].map(function (s) { return '<button class="' + (L.speed === s[0] ? 'on' : '') + '" data-act="speed" data-s="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div>' +
      '<button class="pri" id="playbtn" data-act="playpause">' + (M.done ? 'Continuar ▶' : L.started ? (L.paused ? 'Retomar ▶' : 'Pausa ❚❚') : 'Começar ▶') + '</button>' + (M.done ? '' : '<button data-act="advtog" title="Sugestões do adjunto">' + (L.noadv ? '🧢✕' : '🧢') + '</button><button data-act="skip" title="Saltar para o final">⏭</button>') + '</div>' +
      '<div class="prog"><i id="prog"></i></div></div>' +
      '<div class="mxb"><div class="mxl">' +
      '<div class="ban" id="ban"><div class="bi" id="bi">⏱</div><div class="bt"><div class="bk" id="bk">Pronto</div><div class="bx" id="bx">Carrega em Começar para dar o pontapé de saída.</div></div><div class="cm" id="cm"></div></div>' +
      '<div class="pitchw" id="pitchw"><svg class="lpitch" viewBox="0 0 200 110" preserveAspectRatio="none"><defs><pattern id="net" width="2" height="2" patternUnits="userSpaceOnUse"><path d="M0 0L2 2M2 0L0 2" stroke="#fff" stroke-width=".25" opacity=".55"/></pattern></defs><rect x="6" y="2" width="188" height="106" rx="1" class="pl"/><line x1="100" y1="2" x2="100" y2="108" class="pl"/><rect x="6" y="27" width="29.5" height="56" class="pl"/><rect x="164.5" y="27" width="29.5" height="56" class="pl"/><rect x="6" y="42" width="10" height="26" class="pl"/><rect x="184" y="42" width="10" height="26" class="pl"/><circle cx="25.7" cy="55" r=".9" class="pd"/><circle cx="174.3" cy="55" r=".9" class="pd"/><rect x="1.6" y="49" width="4.4" height="12" class="gl"/><rect x="194" y="49" width="4.4" height="12" class="gl"/><rect x="1.6" y="49" width="4.4" height="12" fill="url(#net)"/><rect x="194" y="49" width="4.4" height="12" fill="url(#net)"/></svg><div class="cc"></div>' +
      '<div id="dots"></div><div class="ball" id="ball"></div><div class="boom" id="boom">GOLO!</div></div>' +
      '<div class="stb" id="statl"></div></div>' +
      '<div class="mxs"><div class="mtabs">' + tabs.map(function (t) { return '<button class="tb" data-act="mtab" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div class="mpane" id="p-ev"><div class="feed" id="feed"></div></div>' +
      '<div class="mpane" id="p-rt"><div class="rates" id="rates"></div></div>' +
      '<div class="mpane" id="p-ct"><div id="ctls"></div></div></div></div>' + advHTML(L) + '</div>';
    app.innerHTML = html;
    if (!L.script) L.shown = M.log.length; L.dots = {}; L.sel = L.sel || {}; clearTimeout(L.bt);
    sides.forEach(function (s) { if (M.injP && M.side[s].human >= 0 && M.pauseReq !== 'x' && M.injSide === s) L.sel[s] = { out: M.injP.id }; });
    drawCtl(); drawFeed(true);
  }
  function advHTML(L) {
    var a = L.adv; if (!a) return '';
    var M = L.m, c = M.side[a.s], st = c.staff && c.staff.ass, who = st ? st.fn + ' ' + st.ln : 'O treinador adjunto';
    return '<div class="advpop"><div class="advh"><span class="advic">🧢</span><div><b>' + esc(who) + '</b><small>Treinador adjunto · ' + minTxt(M) + '</small></div></div><div class="advt">' + esc(a.title) + '</div><p>' + esc(a.why) + '</p><div class="row"><button class="pri" data-act="advyes">Aplicar</button><button data-act="advno">Recusar</button></div></div>';
  }
  function setTab(t) { var L = U.live, mx = $('#mx'); L.tab = t; if (mx) mx.dataset.tab = t; }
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
          var fx = [0.05, 0.2, 0.36, 0.5, 0.62][li] + (li === 0 ? push * 0.2 : push * (0.7 + li * 0.15)), fy = (i + 1) / (ln.length + 1);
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
  function surname(p) { var n = p.ln || ''; return n.length > 9 ? n.slice(0, 8) + '.' : n; }
  // ---------- coreografia contínua (jogadores, bola e relógio) ----------
  var FPX = 0.55;
  function flp() { var L = U.live; return L && L.m && L.m.half ? 1 : 0; }
  function dirOf(s) { return (s ^ flp()) === 0 ? 1 : -1; }
  function progOf(s, x) { return (s ^ flp()) === 0 ? x : 1 - x; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function rr(a, b) { return a + Math.random() * (b - a); }
  function eDist(a, b) { var dx = a.x - b.x, dy = (a.y - b.y) * FPX; return Math.sqrt(dx * dx + dy * dy); }
  function teamEnts(s) { var L = U.live; return Object.keys(L.ents).map(function (k) { return L.ents[k]; }).filter(function (e) { return e.s === s; }); }
  function nearestTo(list, pt) { var best = null, bd = 9; list.forEach(function (e) { var d = eDist(e, pt); if (d < bd) { bd = d; best = e; } }); return best; }
  function drawPitch(M) {
    var L = U.live, d = $('#dots'); if (!d) return;
    var base = layout(M, -1, null, true), kit = [kitOf(M.side[0]), kitOf(M.side[1])];
    L.ents = L.ents || {}; L.dots = L.dots || {};
    L.ball = L.ball || { x: 0.5, y: 0.5, z: 0, own: null, fl: null, team: 0 };
    Object.keys(L.ents).forEach(function (id) {
      if (base[id]) return; var en = L.ents[id];
      if (L.dots[id]) { var el0 = L.dots[id]; el0.classList.add('out'); setTimeout(function () { el0.remove(); }, 600); delete L.dots[id]; }
      if (L.ball.own === en) { L.ball.own = null; L.ball.fl = null; L.ball.team = en.s; }
      delete L.ents[id];
    });
    var human = {}; [0, 1].forEach(function (s) { if (ctl(M, s)) human[s] = 1; });
    Object.keys(base).forEach(function (id) {
      var p = base[id], en = L.ents[id], el = L.dots[id];
      if (!en) en = L.ents[id] = { id: +id, x: p.x, y: p.y, vx: 0, vy: 0, ph: Math.random() * 6.28 };
      en.s = p.s; en.gk = p.gk; en.ln = p.ln; en.slot = p.slot; en.bx = p.x; en.by = p.y; en.p = p.p;
      if (!el) {
        el = document.createElement('div'); el.className = 'dt mv' + (L.started ? ' new' : ''); el.dataset.id = id;
        el.innerHTML = '<b class="dr"></b><span class="dn"></span>';
        d.appendChild(el); L.dots[id] = el; en.hb = false;
      }
      var k = kit[p.s], dr = el.firstChild;
      dr.style.background = p.gk ? '#1b1f2b' : k[0]; dr.style.borderColor = p.gk ? '#f0d98f' : k[1]; dr.style.color = p.gk ? '#f0d98f' : k[1];
      dr.textContent = rtOf(M, p.p).toFixed(1); el.lastChild.textContent = surname(p.p);
      if (human[p.s]) { el.dataset.act = 'subout'; el.dataset.s = p.s; el.dataset.p = id; el.classList.add('tap'); }
      var sel = L.sel && L.sel[p.s] && L.sel[p.s].out === +id; el.classList.toggle('sel', !!sel);
    });
    L.pos = L.ents; paintWorld();
  }
  function setOwner(e, keep) {
    var L = U.live, b = L.ball; if (b.own && b.own !== e && !L.script) b.own.ovr = null;
    b.own = e; b.fl = null; b.team = e.s; b.z = 0;
    if (!keep) { var d = dirOf(e.s), adv = e.gk ? 0 : rr(0.05, 0.15), prog = progOf(e.s, e.x), ty = prog > 0.8 ? e.y + (0.5 - e.y) * 0.4 : e.y + rr(-0.12, 0.12);
      L.act = { t: 0, dur: rr(0.7, 1.7) }; if (!L.script && !e.gk) var nx = e.x + d * adv; if (progOf(e.s, nx) > 0.82) nx = (e.s ^ flp()) === 0 ? 0.82 : 0.18; e.ovr = { x: clampN(nx, 0.03, 0.97), y: clampN(ty, 0.06, 0.94), sp: 0.17 }; }
  }
  function launch(to, dur, arc, after) { var L = U.live, b = L.ball; if (b.own && !L.script) b.own.ovr = null; b.fl = { ax: b.x, ay: b.y, to: to, t: 0, dur: dur, arc: arc == null ? 0.2 : arc, after: after }; b.own = null; }
  function launchPt(pt, dur, arc, after) { var L = U.live, b = L.ball; b.fl = { ax: b.x, ay: b.y, to: null, tx: pt.x, ty: pt.y, t: 0, dur: dur, arc: arc == null ? 0.2 : arc, after: after }; b.own = null; }
  function wpickE(list, wf) { var tot = 0, ws = list.map(function (x) { var w = Math.max(0.001, wf(x)); tot += w; return w; }), r = Math.random() * tot; for (var i = 0; i < list.length; i++) { r -= ws[i]; if (r <= 0) return list[i]; } return list[list.length - 1]; }
  function passTo(e, t) { if (!t) return setOwner(e); var dd = eDist(e, t); launch(t, 0.3 + dd * 1.4, dd > 0.35 ? 0.5 : 0.12); U.live.ball.team = e.s; }
  function loseBall(e) { var opp = teamEnts(1 - e.s).filter(function (x) { return !x.gk; }), t = nearestTo(opp, e); if (t) launch(t, 0.35, 0.1); }
  function crossBall(e) {
    var s = e.s, box = teamEnts(s).filter(function (x) { return !x.gk && x !== e && progOf(s, x.x) > 0.74; });
    if (!box.length) return passTo(e, wpickE(teamEnts(s).filter(function (x) { return x !== e && !x.gk; }), function (x) { return 1 / (0.1 + eDist(e, x)); }));
    if (Math.random() < 0.4) { var dfs = teamEnts(1 - s).filter(function (x) { return x.ln === 1 && progOf(1 - s, x.x) < 0.4; }); if (dfs.length) return launch(nearestTo(dfs, { x: (s ^ flp()) === 0 ? 0.9 : 0.1, y: 0.5 }), 0.85, 1.0); }
    launch(box[Math.floor(Math.random() * box.length)], 0.85, 1.0);
  }
  function decide(e) {
    var L = U.live, M = L.m, s = e.s, prog = progOf(s, e.x), sh = s === 0 ? M.share : 1 - M.share, r = Math.random(), pl = clampN(0.10 + (0.5 - sh) * 0.22, 0.04, 0.2);
    var mates = teamEnts(s).filter(function (x) { return x !== e; });
    if (e.gk) return passTo(e, wpickE(mates.filter(function (x) { return !x.gk; }), function (x) { return (x.ln === 1 ? 2 : x.ln === 2 ? 1.2 : 0.4) / (0.3 + Math.abs(eDist(e, x) - 0.3)); }));
    if (prog > 0.72 && Math.abs(e.y - 0.5) > 0.26 && r < 0.4) return crossBall(e);
    if (r < pl) return loseBall(e);
    if (r < 0.64) {
      var c = mates.filter(function (x) { var dd = eDist(e, x); return dd > 0.07 && dd < 0.5 && (!x.gk || (e.ln === 1 && prog < 0.3)); });
      return passTo(e, c.length ? wpickE(c, function (x) { var gf = progOf(s, x.x) - prog, dd = eDist(e, x); return (0.25 + Math.max(-0.1, gf) * 3.5) * (progOf(s, x.x) > 0.86 ? 0.25 : 1) * Math.exp(-Math.pow((dd - 0.22) / 0.2, 2)); }) : null);
    }
    setOwner(e);
  }
  function stepBall(pt) {
    var L = U.live, b = L.ball;
    if (b.fl) {
      var f = b.fl; f.t += pt; var k = Math.min(1, f.t / f.dur), ek = 1 - Math.pow(1 - k, 1.7);
      var tx = f.to ? f.to.x + dirOf(f.to.s) * 0.01 : f.tx, ty = f.to ? f.to.y : f.ty;
      b.x = lerp(f.ax, tx, ek); b.y = lerp(f.ay, ty, ek); b.z = f.arc * Math.sin(Math.PI * k);
      if (k >= 1) { b.fl = null; b.z = 0; if (f.to) setOwner(f.to, !!L.script); if (f.after) f.after(); }
    } else if (b.own) {
      var o = b.own; b.x = o.x + dirOf(o.s) * 0.011; b.y = o.y + 0.004; b.z = 0;
      if (!L.script && !(L.kickUntil)) { L.act.t += pt; if (L.act.t >= L.act.dur) decide(o); }
    } else if (!L.script && !L.kickUntil) {
      var t = nearestTo(teamEnts(b.team).filter(function (x) { return !x.gk; }), b); if (t && eDist(t, b) < 0.06) setOwner(t);
      else if (t && !t.ovr) t.ovr = { x: b.x, y: b.y, sp: 0.2 };
    }
  }
  function teamTarget(e, ts) {
    var L = U.live, b = L.ball;
    if (L.kickUntil) return { x: e.bx, y: e.by };
    var d = dirOf(e.s), inP = b.team === e.s, bp = progOf(e.s, b.x), kx = [0.08, 0.3, 0.4, 0.44, 0.44][e.ln];
    var x = e.bx + d * ((bp - 0.5) * kx + (inP ? [0, 0.03, 0.07, 0.1, 0.12][e.ln] : [0, -0.03, -0.04, -0.03, -0.02][e.ln]));
    var y = e.gk ? 0.5 + (b.y - 0.5) * 0.22 : e.by + (b.y - e.by) * (inP ? 0.2 : 0.32);
    if (!inP && L.press && L.press[e.s] === e) return { x: b.x - d * 0.02, y: b.y, sp: 0.19 };
    x += Math.sin(ts * 0.8 + e.ph) * 0.012; y += Math.cos(ts * 0.6 + e.ph * 1.7) * 0.014;
    return { x: clampN(x, 0.02, 0.98), y: clampN(y, 0.05, 0.95) };
  }
  function stepEnts(pt, ts) {
    var L = U.live, b = L.ball; L.press = L.press || {};
    [0, 1].forEach(function (s) { L.press[s] = b.team !== s ? nearestTo(teamEnts(s).filter(function (x) { return !x.gk; }), b) : null; });
    Object.keys(L.ents).forEach(function (id) {
      var e = L.ents[id], tg = e.ovr || teamTarget(e, ts), dx = tg.x - e.x, dy = tg.y - e.y, dm = Math.sqrt(dx * dx + dy * dy * FPX * FPX);
      var vmax = tg.sp || (e.gk ? 0.1 : 0.13), sp = Math.min(vmax, dm * 2.4), vx = 0, vy = 0;
      if (dm > 0.002) { vx = dx / dm * sp; vy = dy / dm * sp / FPX; }
      var k = Math.min(1, pt * 5); e.vx += (vx - e.vx) * k; e.vy += (vy - e.vy) * k;
      e.x = clampN(e.x + e.vx * pt, 0.01, 0.99); e.y = clampN(e.y + e.vy * pt, 0.03, 0.97);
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
    Object.keys(L.ents).forEach(function (id) {
      var e = L.ents[id], el = L.dots[id]; if (!el) return;
      el.style.left = (e.x * 100).toFixed(2) + '%'; el.style.top = (e.y * 100).toFixed(2) + '%';
      var hb = b.own === e; if (hb !== e.hb) { e.hb = hb; el.classList.toggle('hasb', hb); }
    });
    var be = $('#ball'); if (be) { be.style.left = (b.x * 100).toFixed(2) + '%'; be.style.top = (b.y * 100).toFixed(2) + '%'; be.style.transform = 'translate(-50%,-50%) translateY(' + (-b.z * 14).toFixed(1) + 'px) scale(' + (1 + b.z * 0.9).toFixed(2) + ')'; }
    var mn = $('#mn'), tx = clockTxt(L); if (mn && mn.textContent !== tx) mn.textContent = tx;
    var pg = $('#prog'); if (pg) { var vt = Math.max(L.vt || 0, M.min); pg.style.width = Math.min(100, M.half ? 50 + (vt - 45) / 45 * 50 : vt / 45 * 50).toFixed(1) + '%'; }
  }
  // ---- jogadas construídas a partir dos eventos do motor ----
  function stepScript(pt) {
    var L = U.live, sc = L.script; if (!sc) return;
    sc.total += pt; var st = sc.steps[sc.i];
    if (sc.total > 16 || !st) return endScript();
    if (!st.on) { st.on = true; st.t = 0; if (st.go() === false) return endScript(); }
    st.t += pt; if (st.done()) sc.i++;
  }
  function startScript(ch, out) {
    var L = U.live, E = L.ents, s = ch.s, sh = E[ch.p]; if (!sh || !L.ball) return false;
    var d = dirOf(s), b = L.ball, kind = ch.h || 'n', res = out.k, as = res === 'g' && out.q != null ? E[out.q] : null, kp = teamEnts(1 - s).filter(function (x) { return x.gk; })[0];
    var gx = (s ^ flp()) === 0 ? 0.972 : 0.028, mates = teamEnts(s).filter(function (x) { return !x.gk && x !== sh; });
    if (!kp || !mates.length) return false;
    var at = function (prog, y) { return { x: (s ^ flp()) === 0 ? prog : 1 - prog, y: y }; };
    var mid = nearestTo(mates.filter(function (x) { return x.ln === 2 || x.ln === 3; }).concat(mates.slice(0, 1)), b) || mates[0];
    var wing = as && as !== sh ? as : (mates.filter(function (x) { return /^(W|M[LR]|D[LR])/.test(x.slot); })[0] || mates[Math.floor(Math.random() * mates.length)]);
    var steps = [], T = function (o) { steps.push(o); };
    var pass = function (from, to, dur, arc) { T({ go: function () { if (from) from.ovr = null; launch(to, dur, arc); }, done: function () { return !b.fl && b.own === to; } }); };
    var carry = function (e, pt, md) { T({ go: function () { e.ovr = { x: pt.x, y: pt.y, sp: 0.2 }; }, done: function () { return eDist(e, pt) < 0.025 || this.t > md; } }); };
    var wait = function (dur) { T({ go: function () {}, done: function () { return this.t >= dur; } }); };
    var run = function (e, pt) { T({ go: function () { e.ovr = { x: pt.x, y: pt.y, sp: 0.22 }; }, done: function () { return true; } }); };
    var shootAt = function () {
      var ty = res === 'g' ? 0.5 + rr(-0.09, 0.09) : res === 'sv' ? 0.5 + rr(-0.12, 0.12) : (Math.random() < 0.5 ? 0.33 - rr(0, 0.05) : 0.67 + rr(0, 0.05));
      T({ go: function () {
        sh.ovr = null; var dur = (kind === 'pen' ? 0.4 : 0.28) + eDist(sh, { x: gx, y: ty }) * 0.8;
        kp.ovr = { x: kp.x, y: res === 'sv' ? ty : clampN(ty + (ty < 0.5 ? 0.14 : -0.14), 0.3, 0.7), sp: 0.5 };
        if (res === 'sv') launch(kp, dur, 0.1, function () { var df = nearestTo(teamEnts(1 - s).filter(function (x) { return x.ln === 1; }), kp); if (df) launch(df, 0.5, 0.5); }); else launchPt({ x: res === 'ms' ? gx + d * 0.028 : gx + d * 0.014, y: ty }, dur, res === 'ms' && kind === 'lg' ? 0.8 : 0.05);
      }, done: function () { return !b.fl; } });
    };
    // posse inicial
    T({ go: function () { launch(mid, 0.5, 0.1); }, done: function () { return !b.fl && b.own === mid; } });
    if (kind === 'pen') {
      var sp = at(0.87, 0.5);
      T({ go: function () { b.own = null; b.fl = null; b.x = sp.x; b.y = sp.y; sh.ovr = { x: sp.x - d * 0.03, y: 0.5, sp: 0.2 }; kp.ovr = { x: gx - d * 0.012, y: 0.5, sp: 0.2 }; }, done: function () { return this.t > 1.4; } }); shootAt();
    } else if (kind === 'fk') {
      var fp = at(0.76, rr(0.3, 0.7));
      T({ go: function () { launchPt(fp, 0.5, 0.2); sh.ovr = { x: fp.x - d * 0.04, y: fp.y, sp: 0.22 }; }, done: function () { return !b.fl && this.t > 1.5; } }); shootAt();
    } else if (kind === 'hd') {
      var side = wing.y < 0.5 ? 0.09 : 0.91;
      pass(mid, wing, 0.55, 0.15); run(sh, at(0.9, 0.5 + rr(-0.07, 0.07)));
      carry(wing, at(0.86, side), 3.2); T({ go: function () { wing.ovr = null; launch(sh, 0.9, 1.0); }, done: function () { return !b.fl && b.own === sh; } }); shootAt();
    } else if (kind === 'lg') {
      carry(mid, at(0.6, mid.y), 1.6); pass(mid, sh, 0.5, 0.15); carry(sh, at(0.74, 0.5 + rr(-0.1, 0.1)), 1.8); shootAt();
    } else {
      carry(mid, at(0.58, mid.y + (0.5 - mid.y) * 0.5), 1.8);
      if (wing && wing !== mid) { pass(mid, wing, 0.5, 0.12); carry(wing, at(0.8, 0.5 + (wing.y - 0.5) * 0.7), 2.4); }
      run(sh, at(0.87, 0.5 + rr(-0.1, 0.1)));
      pass(wing && wing !== mid ? wing : mid, sh, 0.5, 0.15); shootAt();
    }
    if (res === 'ms') { wait(0.5); T({ go: function () { launch(kp, 0.9, 0.3); }, done: function () { return !b.fl; } }); } else if (res === 'g') wait(0.4); else wait(0.2);
    steps.forEach(function (st) { st.t = 0; });
    L.script = { steps: steps, i: 0, total: 0, out: res, scorer: sh, side: s };
    L.ball.team = s;
    return true;
  }
  function endScript() {
    var L = U.live, sc = L.script; if (!sc) return; L.script = null;
    Object.keys(L.ents).forEach(function (id) { L.ents[id].ovr = null; });
    var b = L.ball;
    if (!b.fl && !b.own && sc.out !== 'g') { var k = teamEnts(1 - sc.side).filter(function (x) { return x.gk; })[0]; if (k) setOwner(k); }
    if (sc.out === 'g') { L.kickUntil = performance.now() + 2000; L.kickTeam = 1 - sc.side; var d = dirOf(sc.side), e = sc.scorer; e.ovr = { x: clampN(e.x + d * 0.06, 0.05, 0.95), y: e.y < 0.5 ? 0.08 : 0.92, sp: 0.24 }; L.celeb = e; }
    drawFeed(); drawCtl();
  }
  function endKick() {
    var L = U.live; L.kickUntil = 0; if (L.celeb) L.celeb.ovr = null; L.celeb = null;
    var b = L.ball; b.x = 0.5; b.y = 0.5; b.fl = null; b.z = 0;
    var t = nearestTo(teamEnts(L.kickTeam == null ? 0 : L.kickTeam).filter(function (x) { return x.ln >= 3; }), { x: 0.5, y: 0.5 }); if (t) setOwner(t);
  }
  function kickoffBall(team) {
    var L = U.live, b = L.ball; if (!b || !L.ents) return; b.x = 0.5; b.y = 0.5; b.fl = null; b.z = 0;
    var t = nearestTo(teamEnts(team).filter(function (x) { return x.ln >= 3; }), { x: 0.5, y: 0.5 }) || nearestTo(teamEnts(team), { x: 0.5, y: 0.5 }); if (t) setOwner(t);
  }
  function frame(t) {
    var L = U.live; if (!L || !L.run) return;
    L.raf = requestAnimationFrame(frame);
    var M = L.m, dt = L.lt ? Math.min(0.05, (t - L.lt) / 1000) : 0.016; L.lt = t;
    if (!$('#dots') || !L.ents || !L.ball) return;
    var ts = clampN(Math.sqrt(1000 / L.speed), 0.75, 2.8), pt = dt * ts;
    if (L.kickUntil && performance.now() >= L.kickUntil && !L.script) endKick();
    if (!L.script && !L.kickUntil) {
      L.vt = (L.vt == null ? M.min : L.vt) + dt * 1000 / L.speed;
      if (L.vt >= M.min + 1) { tick(); if (!L.run) return; L.vt = Math.min(L.vt, U.live.m.min + 0.999); }
    }
    if (L.script) pt *= 1.4;
    stepScript(pt); if (!U.live || !L.run) return;
    stepBall(pt); stepEnts(pt, t / 1000); paintWorld();
  }
  function startLoop() {
    var L = U.live; L.run = true; L.timer = true; L.lt = 0; if (L.raf) cancelAnimationFrame(L.raf);
    if (L.ball && L.ents && !L.ball.own && !L.ball.fl && !L.script) kickoffBall(L.needKick != null ? L.needKick : 0); L.needKick = null;
    L.raf = requestAnimationFrame(frame);
  }
  function stopLoop(L) { L = L || U.live; if (!L) return; L.run = false; L.timer = null; if (L.raf) cancelAnimationFrame(L.raf); L.raf = 0; }
  function flagDot(id, cls, badge, ms) {
    var el = U.live.dots && U.live.dots[id]; if (!el) return;
    el.classList.remove('hl'); void el.offsetWidth; el.classList.add('hl');
    if (badge) { el.dataset.b = badge; setTimeout(function () { if (el.dataset.b === badge) delete el.dataset.b; }, ms || 3000); }
    setTimeout(function () { el.classList.remove('hl'); }, 1600);
  }
  function posOf(id) { var p = U.live.pos && U.live.pos[id]; return p ? { x: p.x, y: p.y } : { x: 0.5, y: 0.5 }; }
  function bannerFor(M, e) {
    var k = KIND[e.k] || KIND.x, side = e.s >= 0 ? M.side[e.s].name : '';
    return { cls: 'b-' + e.k, ic: k[0], k: (k[1] ? k[1] + (e.k !== 'sb' && e.k !== 'fl' && side ? ' · ' + side : '') : side), x: e.t };
  }
  function drawFeed(first) {
    var L = U.live, M = L.m, fd = $('#feed'); if (!fd) return;
    var news = M.log.slice(L.shown || 0); L.shown = M.log.length;
    fd.innerHTML = M.log.slice().reverse().map(function (l) { var mm = l.m > 90 ? '90+' + (l.m - 90) : l.m, k = KIND[l.k] || KIND.x; return '<div class="fe fe-' + l.k + ' ' + l.c + (l.s === 0 ? ' fh' : l.s === 1 ? ' fa' : '') + '"><span class="m">' + mm + '\'</span><span class="fcr">' + (l.s >= 0 ? crest(M.side[l.s], 15) : '') + '</span><span class="ic">' + k[0] + '</span><span class="tx">' + esc(l.t) + '</span></div>'; }).join('');
    var sc = $('#sc'); sc.textContent = M.score[0] + ' – ' + M.score[1];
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
    drawRates();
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
      var bm = $('#boom'), sbd = $('#sb'); bm.classList.remove('go'); void bm.offsetWidth; bm.classList.add('go');
      sbd.classList.remove('flash'); void sbd.offsetWidth; sbd.classList.add('flash');
    }
  }
  function evIcons(M, p) {
    var o = ''; M.ev.forEach(function (e) { if (e.p === p.id) o += e.t === 'g' ? '⚽' : e.t === 'y' ? '🟨' : e.t === 'r' ? '🟥' : e.t === 'i' ? '🩹' : ''; });
    if (M.subsUsed[0].indexOf(p.id) >= 0 || M.subsUsed[1].indexOf(p.id) >= 0) o += '🔁'; return o;
  }
  function drawRates() {
    var L = U.live, M = L.m, el = $('#rates'); if (!el) return;
    el.innerHTML = [0, 1].map(function (s) {
      var rows = M.on[s].filter(function (x) { return x.p; }).slice().sort(function (a, b) { return rtOf(M, b.p) - rtOf(M, a.p); });
      return '<div class="rt"><div class="rth">' + esc(M.side[s].name) + '</div>' + rows.map(function (x) { var v = rtOf(M, x.p); return '<div class="rr"><span class="rv ' + rtCls(v) + '">' + v.toFixed(1) + '</span><span class="rn">' + esc(G.pname(x.p)) + '</span><span class="ri">' + evIcons(M, x.p) + '</span></div>'; }).join('') + '</div>';
    }).join('');
  }
  function controlHTML(M, s) {
    var L = U.live, c = M.side[s], h = S().humans[c.human], sel = L.sel[s] || {}, col = COLORS[h.color % 8];
    var on = M.on[s].filter(function (x) { return x.p; });
    var outP = sel.out != null ? S().players[sel.out] : null, inP = sel.in != null ? S().players[sel.in] : null;
    var html = '<div class="ctl" style="border-color:' + col + '"><div class="row"><b style="color:' + col + '">' + esc(h.name) + '</b><span class="dim grow">' + esc(c.name) + '</span></div>' +
      '<div class="row" style="margin:6px 0"><select data-lform="' + s + '">' + Object.keys(G.FORMATIONS).filter(function (f) { return (f.indexOf('Fut5') === 0) === !!M.f.yt; }).map(function (f) { return '<option' + (f === M.form[s] ? ' selected' : '') + '>' + f + '</option>'; }).join('') + '</select>' +
      '<div class="seg wrap">' + Object.keys(G.MENT).map(function (k) { return '<button class="sm ' + (M.ment[s] === k ? 'on' : '') + '" data-act="lment" data-s="' + s + '" data-m="' + k + '">' + G.MENT[k].n + '</button>'; }).join('') + '</div></div>';
    html += '<div class="insl">' + Object.keys(G.INS).map(function (k) { var I = G.INS[k], cur = M.ins[s][k] == null ? 1 : M.ins[s][k]; return '<div class="inr"><span>' + I.n + '</span><div class="seg">' + I.o.map(function (o, v) { return '<button class="sm ' + (cur === v ? 'on' : '') + '" data-act="lins" data-s="' + s + '" data-k="' + k + '" data-v="' + v + '">' + o + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>';
    if (M.subsLeft[s] <= 0 || M.done) return html + '<p class="dim">' + (M.done ? '' : 'Já usaste as 5 substituições.') + '</p></div>';
    html += '<div class="subh"><b>Substituições <span class="chip">' + M.subsLeft[s] + ' restantes</span></b>' +
      (outP && inP ? '<button class="pri" data-act="dosub" data-s="' + s + '">🔁 Confirmar</button>' : '<span class="dim">' + (outP ? 'Agora escolhe quem entra' : 'Escolhe quem sai') + '</span>') + '</div>' +
      '<div class="sbs"><div><div class="step ' + (outP ? 'done' : 'now') + '"><i>1</i> Sai' + (outP ? ' · <span class="acc">' + esc(G.pname(outP)) + '</span>' : '') + '</div><div class="plist">' +
      on.slice().sort(function (a, b) { return rtOf(M, a.p) - rtOf(M, b.p); }).map(function (x) {
        var v = rtOf(M, x.p), isSel = outP === x.p;
        return '<button class="pc ' + (isSel ? 'sel out' : '') + '" data-act="subout" data-s="' + s + '" data-p="' + x.p.id + '">' + posTag(x.slot) + '<span class="pn">' + esc(G.pname(x.p)) + (M.injP === x.p ? ' 🚑' : '') + '</span><span class="rv ' + rtCls(v) + '">' + v.toFixed(1) + '</span><span class="pf">' + Math.round(x.p.fit) + '%</span></button>';
      }).join('') + '</div></div>' +
      '<div><div class="step ' + (inP ? 'done' : outP ? 'now' : '') + '"><i>2</i> Entra' + (inP ? ' · <span class="acc">' + esc(G.pname(inP)) + '</span>' : '') + '</div><div class="plist' + (outP ? '' : ' off') + '">' +
      M.bench[s].slice().sort(function (a, b) { var sl = outP ? M.on[s].filter(function (x) { return x.p === outP; })[0] : null; return sl ? G.eff(b, sl.slot) - G.eff(a, sl.slot) : b.ca - a.ca; }).map(function (p, i) {
        return '<button class="pc ' + (inP === p ? 'sel inn' : '') + '" data-act="subin" data-s="' + s + '" data-p="' + p.id + '">' + posTag(p.pos) + '<span class="pn">' + esc(G.pname(p)) + (outP && i === 0 ? ' <em>★</em>' : '') + '</span><span class="rv rok">' + q(p) + '</span><span class="pf">' + Math.round(p.fit) + '%</span></button>';
      }).join('') + '</div></div></div></div>';
    return html;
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
      for (var qs = 0; qs < 2; qs++) if (ctl(M, qs)) { var ad = M.advice(qs); if (ad) { stopLoop(L); L.paused = true; L.vt = M.min; L.adv = ad; render(); return; } }
    }
    if (M.pauseReq || M.done) {
      stopLoop(L); L.paused = true; L.vt = M.min;
      var why = M.pauseReq; M.pauseReq = null;
      if (why === 'ht') { L.tab = 'ct'; L.needKick = 1; }
      render();
      if (why === 'ht') toast('Intervalo! Podes mudar a tática e fazer substituições.');
      if (why === 'inj') toast('Jogador lesionado! Faz uma substituição.', true);
      return;
    }
    var news = M.log.slice(L.shown || 0), ci = -1;
    news.forEach(function (e, i) { if (e.k === 'ch' && ci < 0) ci = i; });
    if (ci >= 0 && L.speed > 120 && L.ents && !L.script) {
      var out = news.slice(ci + 1).filter(function (e) { return e.k === 'g' || e.k === 'sv' || e.k === 'ms'; })[0];
      if (out && startScript(news[ci], out)) return;
    }
    drawFeed(); if (M.min % 6 === 0) drawCtl();
  }
  function play() { var L = U.live; if (L.tab === 'ct') L.tab = 'ev'; L.started = true; L.paused = false; if (!L.script) L.vt = L.m.min; startLoop(); render(); }
  function skipMatch() {
    var L = U.live, M = L.m; stopLoop(L); L.script = null; L.kickUntil = 0;
    var guard = 0;
    while (!M.done && guard++ < 300) { M.step(); if (M.pauseReq === 'inj') { M.forceSub(M.injSide, M.injP, M.min); M.injP = null; } M.pauseReq = null; }
    L.paused = true; L.vt = M.min; render();
  }
  function prizePop(ic, t, amt, cls) {
    var box = document.getElementById('pzbox'); if (!box) { box = document.createElement('div'); box.id = 'pzbox'; box.className = 'pzbox'; document.body.appendChild(box); }
    var d = document.createElement('div'); d.className = 'pz ' + cls; d.innerHTML = '<span class="ic">' + ic + '</span><div><b>' + t + '</b><br><span class="amt">' + (amt >= 0 ? '+' : '−') + money(Math.abs(amt)) + '</span></div>';
    box.appendChild(d); setTimeout(function () { d.classList.add('out'); setTimeout(function () { d.remove(); }, 400); }, 2600);
  }
  var finTimers = [];
  function sgn(v) { return (v >= 0 ? '+' : '−') + money(Math.abs(v)); }
  function countUp(el, v, ms) {
    var t0 = null; function st(t) { if (t0 == null) t0 = t; var k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = sgn(Math.round(v * e)); if (k < 1) requestAnimationFrame(st); else el.textContent = sgn(v); }
    requestAnimationFrame(st);
  }
  function finSkip() {
    finTimers.forEach(clearTimeout); finTimers = [];
    var box = document.getElementById('fin2'); if (!box) return; box.classList.add('skip');
    box.querySelectorAll('.amt').forEach(function (el) { el.textContent = sgn(+el.dataset.v); });
    var sk = box.querySelector('.fskip'); if (sk) sk.remove();
  }
  function coinBurst(box, up) {
    var c = document.createElement('div'); c.className = 'coins'; var s = '';
    for (var i = 0; i < 22; i++) s += '<span class="' + (up ? 'cu' : 'cd') + '" style="left:' + (Math.random() * 96) + '%;animation-delay:' + (Math.random() * 0.9).toFixed(2) + 's;font-size:' + (16 + Math.random() * 16).toFixed(0) + 'px">' + (up ? (Math.random() < 0.8 ? '🪙' : '💶') : '💸') + '</span>';
    c.innerHTML = s; box.appendChild(c); setTimeout(function () { c.remove(); }, 3200);
  }
  function finPts(f, c) {
    var ep = f.ep || {}, ids = Object.keys(ep).filter(function (id) { var p = S().players[id]; return p && (p.club === c.id || p.own === c.id); }).sort(function (a, b) { return ep[b] - ep[a]; });
    return '<div class="finpts"><div class="fph">📈 Pontos de evolução</div>' + (ids.length ? '<div class="fpl">' + ids.map(function (id) { var p = S().players[id]; return '<div class="fpr">' + posTag(p.pos) + '<span class="grow">' + esc(G.pname(p)) + ' <span class="dim">' + p.age + ' a.</span></span><b class="win">+' + ep[id].toFixed(1) + '</b><span class="dim">' + 'total ' + (p.ypt || 0).toFixed(1) + '</span></div>'; }).join('') + '</div>' : '<div class="dim">Ninguém teve uma grande exibição neste jogo.</div>') + '</div>';
  }
  function financeModal(f, done) {
    var hs = Object.keys(f.fin || {}).map(function (k) { return { c: club(+k), mf: f.fin[k] }; });
    if (!hs.length) { done(); return; }
    var mv = f.mvp && S().players[f.mvp.id], STEP = 380, t = 500, grand = 0;
    var html = '<div class="ov"><div class="modal wide fin2" id="fin2" data-stop="1"><div class="fh">' + crest(club(f.h), 34) + '<span class="fn">' + esc(club(f.h).name) + '</span><b class="fs">' + f.hg + ' – ' + f.ag + '</b><span class="fn">' + esc(club(f.a).name) + '</span>' + crest(club(f.a), 34) + '</div>' +
      '<div class="dim" style="text-align:center;margin-bottom:6px">Resumo financeiro do jogo</div>' +
      (mv ? '<div class="mvpb"><span class="medal">🏅</span><div><b>Homem do jogo: ' + esc(G.fullName(mv)) + '</b><br><span class="dim">' + cnC(club(mv.club), 14) + ' · nota ' + f.mvp.rt.toFixed(1) + '</span></div></div>' : '') +
      hs.map(function (x) {
        var tot = x.mf.total + x.mf.gate; grand += tot;
        var rows = x.mf.lines.map(function (l) { var d = t; t += STEP; return '<tr class="fl' + (l.k === 'mvp' ? ' mvp' : '') + '" style="animation-delay:' + d + 'ms"><td>' + esc(l.txt) + '</td><td class="n amt ' + (l.amt >= 0 ? 'win' : 'loss') + '" data-v="' + l.amt + '" data-d="' + d + '">' + sgn(0) + '</td></tr>'; }).join('');
        var dT = t; t += STEP + 300;
        return '<div class="panel fin"><h3>' + cnC(x.c, 20) + '</h3><table>' + rows + '<tr class="tot fl" style="animation-delay:' + dT + 'ms"><td><b>Total</b></td><td class="n amt big ' + (tot >= 0 ? 'win' : 'loss') + '" data-v="' + tot + '" data-d="' + dT + '" data-tot="1">' + sgn(0) + '</td></tr></table>' + finPts(f, x.c) + '<p class="dim fl" style="animation-delay:' + (dT + 400) + 'ms">Saldo do clube: ' + money(x.mf.bal) + '</p></div>';
      }).join('') + '<div class="row"><button class="fskip" data-act="finskip">Saltar animação</button><span class="grow"></span><button class="pri" data-act="finok">Continuar</button></div></div></div>';
    closeOv(); document.body.insertAdjacentHTML('beforeend', html);
    var box = document.getElementById('fin2'), reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    finTimers = [];
    box.querySelectorAll('.amt').forEach(function (el) {
      var v = +el.dataset.v, d = +el.dataset.d;
      if (reduce) { el.textContent = sgn(v); return; }
      finTimers.push(setTimeout(function () { countUp(el, v, el.dataset.tot ? 900 : 600); if (el.dataset.tot) finTimers.push(setTimeout(function () { coinBurst(box, v >= 0); el.classList.add('pop'); }, 700)); }, d));
    });
    if (!reduce) finTimers.push(setTimeout(function () { var sk = box.querySelector('.fskip'); if (sk) sk.remove(); }, t + 600));
  }
  function endMatch() {
    var L = U.live, M = L.m, box = document.getElementById('pzbox'); if (box) box.remove();
    if (L.yt) return wtEnd();
    G.applyResult(M.f, M.result());
    financeModal(M.f, nextLive);
  }

  // ---------- resultados da semana ----------
  function epLine(f) {
    var ep = f.ep || {}, ids = Object.keys(ep).filter(function (id) { var p = S().players[id]; return p && (club(p.club).human >= 0 || (p.own >= 0 && club(p.own).human >= 0)); }).sort(function (a, b) { return ep[b] - ep[a]; });
    if (!ids.length) return '';
    return '<div class="epl">📈 <b>Pontos de evolução</b> (grandes exibições): ' + ids.map(function (id) { var p = S().players[id]; return '<a data-act="player" data-p="' + id + '">' + esc(G.pname(p)) + '</a> <b class="win">+' + ep[id].toFixed(1) + '</b> <span class="dim">(' + Math.floor(p.ypt || 0) + ')</span>'; }).join(' · ') + '</div>';
  }
  function resultsScreen(app) {
    var R = U.weekRes, s = S();
    var html = '<div style="padding:16px;max-width:1000px;margin:auto"><h2>Resultados · ' + G.weekDate(R.season, R.w) + '</h2>' +
      (R.to && R.to !== R.w + 1 && s.week !== 1 ? '<p class="dim">Avançámos até ' + G.weekDate(s.season, s.week) + ' (semanas sem jogos vossos).</p>' : '');
    if (!R.fx.length) html += '<div class="panel"><p class="dim">Semana sem jogos para os vossos clubes. O resto do mundo continuou a jogar!</p></div>';
    R.fx.forEach(function (f) {
      var hum = [club(f.h), club(f.a)].filter(function (c) { return c.human >= 0; });
      html += '<div class="panel"><div class="dim">' + esc(G.compName(f)) + '</div><div style="font-size:22px;font-weight:800;display:flex;align-items:center;gap:8px;flex-wrap:wrap">' + cnC(club(f.h), 26) + ' <span class="acc">' + f.hg + ' - ' + f.ag + '</span> ' + cnC(club(f.a), 26) + (f.pt ? ' <span class="dim" style="font-size:14px">(pen. ' + f.pt + ')</span>' : '') + '</div>' +
        (f.mvp && S().players[f.mvp.id] ? '<div class="dim">🏅 Homem do jogo: <b>' + esc(G.pname(S().players[f.mvp.id])) + '</b> (' + esc(club(S().players[f.mvp.id].club).name) + '), nota ' + f.mvp.rt.toFixed(1) + '</div>' : '') + '<div class="dim">' + (f.ev || []).filter(function (e) { return e[0] === 'g'; }).map(function (e) { var p = s.players[e[3]]; return '⚽ ' + (p ? esc(G.pname(p)) : '?') + ' ' + e[2] + '\''; }).join(' · ') + '</div>' + epLine(f) + '</div>';
    });
    // resultados dos outros jogos das mesmas competições
    var oth = (R.others || []).filter(function (f) { return f.done; }), og = {};
    oth.forEach(function (f) { var k = f.comp + '|' + (f.g == null ? '' : f.g); (og[k] = og[k] || []).push(f); });
    Object.keys(og).forEach(function (k) {
      var l = og[k], f0 = l[0], L0 = s.leagues[f0.comp], gn = L0 && L0.groupNames && f0.g != null ? ' · ' + L0.groupNames[f0.g] : '';
      html += '<div class="panel"><h3>Outros jogos · ' + esc(G.compName(f0)) + esc(gn) + '</h3><div class="tbl-wrap"><table class="nosort">' + l.map(function (f) {
        return '<tr><td style="text-align:right;width:42%">' + esc(club(f.h).name) + '</td><td class="n" style="width:16%;text-align:center"><b class="acc">' + f.hg + ' - ' + f.ag + '</b>' + (f.pt ? ' <span class="dim">(pen. ' + esc(String(f.pt)) + ')</span>' : '') + '</td><td>' + esc(club(f.a).name) + '</td></tr>';
      }).join('') + '</table></div></div>';
    });
    // tabelas dos humanos
    var lgs = {}; s.humans.forEach(function (h) { var c = club(h.club); lgs[c.lg + '|' + c.grp] = 1; });
    Object.keys(lgs).forEach(function (k) {
      var parts = k.split('|'), L = s.leagues[parts[0]];
      html += '<div class="panel"><h3>' + esc(L.name) + (L.groupNames ? ' · ' + L.groupNames[+parts[1]] : '') + '</h3>' + tableHTML(parts[0], +parts[1], L) + '</div>';
    });
    if (s.week === 1 && s.hist.length && s.hist[s.hist.length - 1].s === R.season) {
      var hh = s.hist[s.hist.length - 1];
      html += '<div class="panel"><h2>🏆 Fim da época ' + hh.s + '/' + String(hh.s + 1).slice(2) + '</h2>' + hh.champs.filter(function (c, i) { return i < 30; }).map(function (c) { return '<div>' + esc(c.lg) + ': <b>' + esc(c.c) + '</b></div>'; }).join('') + '<div>Liga dos Campeões: <b>' + esc(hh.cl) + '</b></div></div>';
    }
    html += '<div class="row"><span class="grow"></span><button class="pri" data-act="aftres">Continuar ▶</button></div></div>';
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
    add('Liga dos Campeões', 'C', 'CL'); ['EL', 'ECL'].forEach(function (k) { if (G.EU_CFG[k]) add(G.EU_CFG[k].name, 'C', k); });
    ['Supertaça Europeia', 'Taça Intercontinental', 'Mundial de Clubes', 'Campeonato do Mundo', 'Campeonato da Europa', 'Liga das Nações'].forEach(function (n) { add(n, 'C', 'INTL'); });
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
      var a = document.createElement('span'); a.className = 'lk lk-' + h.k; a.textContent = text.substr(h.i, h.len);
      if (h.k === 'p') { a.dataset.act = 'player'; a.dataset.p = h.id; } else if (h.k === 'c') { a.dataset.act = 'goclub'; a.dataset.c = h.id; } else { a.dataset.act = 'gocomp'; a.dataset.k = h.k + ':' + h.id; }
      a.setAttribute('role', 'link'); a.tabIndex = 0; frag.appendChild(a); pos = h.i + h.len;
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
    U.brLg = c.lg; U.brClub = c.id; gotoTab('browse');
  }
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
      if (a[1] === 'name') { if (t.value.trim()) h.name = t.value.trim(); } else if (a[1] === 'color') h.color = +t.value;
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
  document.addEventListener('click', function (e) {
    var th = e.target.closest && e.target.closest('th'); if (!th || th.closest('.nosort,#mx')) return;
    var tb = th.closest('table'); if (!tb) return;
    var hr = th.parentElement, rows = Array.prototype.filter.call(tb.rows, function (r) { return r !== hr && r.querySelector('td') && !r.querySelector('th'); });
    if (rows.length < 2) return;
    var ci = 0; for (var i = 0; i < hr.cells.length && hr.cells[i] !== th; i++) ci += hr.cells[i].colSpan || 1;
    if (hr.querySelector('th[colspan]') && hr.cells.length !== (rows[0].cells.length)) return;
    var dir = th.getAttribute('data-sd') === 'a' ? 'd' : 'a';
    Array.prototype.forEach.call(hr.cells, function (c) { c.removeAttribute('data-sd'); });
    th.setAttribute('data-sd', dir);
    var vals = rows.map(function (r) { var td = r.cells[ci]; return { r: r, n: td ? cellNum(td) : null, t: td ? (td.textContent || '').trim().toLowerCase() : '' }; });
    var numeric = vals.filter(function (x) { return x.n != null; }).length >= vals.length * 0.6;
    vals.forEach(function (x, i) { x.i = i; });
    vals.sort(function (a, b) {
      var c;
      if (numeric) { if (a.n == null && b.n == null) c = 0; else if (a.n == null) return 1; else if (b.n == null) return -1; else c = a.n - b.n; }
      else c = a.t.localeCompare(b.t, 'pt');
      if (c === 0) return a.i - b.i;
      return dir === 'a' ? c : -c;
    });
    var parent = rows[0].parentNode; vals.forEach(function (x) { if (x.r.parentNode === parent) parent.appendChild(x.r); });
    e.stopPropagation();
  }, true);
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t) return;
    if ((t.dataset.act === 'closeov' || t.dataset.act === 'tclear') && e.target.closest('[data-stop]') && !e.target.closest('.x, button')) return;
    var a = t.dataset.act, d = t.dataset;
    if (U.wmode) { var wb = wBlocked(a, d); if (wb) { toast(wb === 'hire' ? 'Enquanto esperas podes fazer tudo menos contratar jogadores. Contratações só na tua vez.' : 'Isto só na tua vez: enquanto esperas o calendário não avança.', true); return; } }
    switch (a) {
      case 'wenter': WP.enter(); break;
      case 'wback': WP.leave(); U.screen = 'handover'; render(); break;
      case 'edsub': ED().sub = d.s; rerender(); break;
      case 'edpick': ED().pid = +d.p; rerender(); break;
      case 'ednewp': (function () { var E = ED(), c = club(E.cid), lvl = Math.round(G.teamLevel(c.rep)); var p = G.edCreatePlayer({ pos: 'MC', ca: lvl, age: 22, club: c.id, origin: DATA.countries[c.c].nat }); E.pid = p.id; autosaveSoon(); rerender(); toast('Novo jogador criado. Edita os dados ao lado.'); })(); break;
      case 'eddelp': ask('Apagar ' + esc(G.fullName(S().players[+d.p])) + ' do jogo?', 'Apagar', function () { G.edDeletePlayer(+d.p); ED().pid = null; autosaveSoon(); rerender(); }); break;
      case 'edbal': club(ED().ccid).bal += +d.v; autosaveSoon(); rerender(); break;
      case 'edsquad': (function () { var c = club(ED().ccid), lvl = G.teamLevel(c.rep); var sq = G.squad(c.id).slice().sort(function (a, b) { return b.ca - a.ca; }); sq.forEach(function (p, i) { var target = lvl + 6 - i * 1.2 - Math.max(0, p.age - 31) * 3; p.ca = Math.round(clamp(target, 30, 195)); if (p.pa < p.ca) p.pa = p.ca; p.val = G.valueOf(p); }); autosaveSoon(); rerender(); toast('Plantel do ' + esc(c.name) + ' reajustado.'); })(); break;
      case 'edheal': Object.keys(S().players).forEach(function (k) { var p = S().players[k]; p.inj = 0; p.sus = 0; p.fit = 100; }); autosaveSoon(); toast('Todos os jogadores estão curados.'); break;
      case 'edrichall': S().clubs.forEach(function (c) { c.bal += 5e6; }); toast('+5 M a todos os clubes.'); break;
      case 'openeditor': (function () { if (U.world) { U.screen = 'editor'; return render(); } $('#app').innerHTML = '<div class="handover"><div><div class="big">A criar o mundo…</div><p class="dim">Mais de 700 clubes e 20 mil jogadores</p></div></div>'; setTimeout(function () { G.newWorld(); U.world = true; U.ed = null; U.screen = 'editor'; render(); }, 30); })(); break;
      case 'edback': ask('Voltar ao menu e descartar o mundo editado?', 'Descartar', function () { U.world = false; U.screen = 'title'; render(); }); break;
      case 'edstart': U.screen = 'setup'; setup = null; render(); break;
      case 'newgame': U.onNew = false; U.screen = 'setup'; render(); break;
      case 'onnew': U.onNew = true; if (!setup) setup = { n: 2, rows: [] }; if (setup.n < 2) setup.n = 2; U.screen = 'setup'; render(); break;
      case 'glogin': AUTH().login().then(function () { location.reload(); }, function (e) { toast(authErr(e), true); }); break;
      case 'onjoin': (function () { var v = ($('#oncode') || {}).value; ON.join(v).catch(function (e) { toast(e.message || 'Não consegui entrar.', true); }); })(); break;
      case 'onresume': (function () { var sv = ON.saved(); if (!sv) return; ON.join(sv.code).catch(function (e) { toast(e.message || 'Não consegui entrar.', true); }); })(); break;
      case 'onclaim': toast('A entrar na sala…'); ON.claim(U.join.code, +d.i).catch(function (e) { toast(e.message || 'Não consegui entrar.', true); if (U.join) ON.join(U.join.code).catch(function () {}); }); break;
      case 'onhome': if (U.wmode) WP.leave(); if (ON.timer) { clearInterval(ON.timer); ON.timer = null; } U.screen = 'title'; U.join = null; render(); break;
      case 'oncreate': (function () { var sl = +($('#onslot') || {}).value || 0; toast('A criar a sala…'); ON.create(sl).then(function (ok) { if (!ok) return toast('Não consegui criar a sala. Confirma a ligação à internet.', true); toast('Sala criada: ' + ON.code); render(); }); })(); break;
      case 'onleave': ask('Sair da sala online? O jogo continua gravado neste dispositivo, mas deixas de sincronizar com os outros.', 'Sair', function () { ON.leave(); U.screen = 'title'; render(); }); break;
      case 'ntask': NT.ask(); break;
      case 'nttest': NT.testing = true; NT.show('Teste do Mister', 'Se estás a ver isto, os avisos funcionam neste aparelho.'); setTimeout(function () { NT.testing = false; }, 3000); break;
      case 'wtplay': U.ytm = null; wtPick(true); break;
      case 'ytplay': U.ytm = 'yt'; U.wtP = null; wtPick(true); break;
      case 'wtquick': wtPlay(); break;
      case 'wtgo': wtGo(); break;
      case 'wtst': wtToggle(+d.p); break;
      case 'wtauto': if (U.wtP) { U.wtP.st = null; wtPick(); } break;
      case 'onskip': ask('Saltar a vez de ' + H().name + '? A equipa dele joga com escolha automática.', 'Saltar', function () { ON.tick(); var t = H(); if (!t) return; if (S().mday) { ownedFx(S().turn).forEach(function (f) { G.simFixture(f); }); mdayNext(true); toast('Jogo de ' + t.name + ' simulado.'); return; } endTurn(); toast('Vez de ' + t.name + ' saltada.'); }); break;
      case 'import': $('#impf').click(); break;
      case 'load': toast('A carregar o jogo…'); loadSave(d.n, +d.cw > +d.lw + 60000).then(function () { if (!S().saveId) S().saveId = d.n; afterLoad(); }).catch(function (err) { console.error(err); toast('Não consegui abrir este jogo: ' + (err && err.message ? err.message : err), true); }); break;
      case 'delsave': ask('Apagar o jogo "' + esc(d.n) + '"? Não dá para desfazer.', 'Apagar', function () { Promise.all([DB.del(d.n), CLD.del(d.n)]).then(render); }); break;
      case 'confirmyes': (function () { var f = pendingConfirm; pendingConfirm = null; closeOv(); if (f) f(); })(); break;
      case 'setme': setup.me = +d.i; render(); break;
      case 'onswitch': if (U.wmode) WP.leave(); ON.join(ON.code).catch(function (e) { toast(e.message || 'Não consegui abrir a sala.', true); }); break;
      case 'setn': setup.n = U.onNew ? Math.max(2, +d.n) : +d.n; render(); break;
      case 'rndclub': (function () { var r = setup.rows[+d.i]; var cl = clubsOf(r.lg); r.club = cl[Math.floor(Math.random() * cl.length)]; render(); })(); break;
      case 'start': startGame(); break;
      case 'totitle': if (U.screen === 'setup') { U.screen = U.world ? 'editor' : 'title'; render(); } else ask('Sair para o menu inicial? O jogo é gravado primeiro.', 'Gravar e sair', function () { saveGame().then(function () { U.screen = 'title'; render(); }); }); break;
      case 'beginturn': U.screen = 'game'; U.tab = 'home'; U.msgSel = null; render(); break;
      case 'menu': U.screen = 'game'; U.tab = 'menu'; render(); break;
      case 'tab': gotoTab(d.t); break;
      case 'lvinfo': closeOv(); U.more = false; U.tab = 'coach'; render(); break;
      case 'sksave': (function () { var r = G.skSet(H(), U.skd || {}); U.skd = null; toast(r.ch.length ? 'Guardado: ' + r.ch.join(', ') + '. Próxima mudança destas barras daqui a ' + G.SK_GAP + ' semanas.' : 'Nada para guardar.', !r.ch.length); autosaveSoon(); rerender(); })(); break;
      case 'skreset': U.skd = null; rerender(); break;
      case 'ctact': (function () { var r = G.ctAct(S().turn, d.k); toast(r.txt, !r.ok); autosaveSoon(); rerender(); })(); break;
      case 'tut': showTut(d.k, G.featOpen(H(), d.k) ? 'help' : 'locked'); break;
      case 'rwpick': rwPickUI(+d.i); break;
      case 'rwflip': rwFlipUI(+d.i); break;
      case 'rwnext': showRw(); break;
      case 'rwopen': showRw(); break;
      case 'rwdone': G.rwDone(S().turn); rwSave(); closeOv(); if (G.rwCur(H())) { showRw(); } else render(); break;
      case 'rwficha': G.rwDone(S().turn); rwSave(); closeOv(); render(); openPlayer(+d.p); break;
      case 'invuse': invUse(d.k); break;
      case 'invdbl': invDone(G.invDbl(S().turn)); break;
      case 'invlvl': invDone(G.invLvl(S().turn, d.k)); break;
      case 'invpts': invDone(G.invPts(S().turn, +document.getElementById('invp').value, +document.getElementById('invn').value)); break;
      case 'ctgold': (function () { var D = U.ct; D.counter = false; ctResult(G.contractNegotiate(S().turn, D.pid, ctC(), D.mode, D.oid, true)); })(); break;
      case 'dealgold': (function () { readDeal(); var D = U.deal; dealResult(G.dealPropose(S().turn, D.pid, D.T, D.oid, true)); })(); break;
      case 'lvok': closeOv(); if (H().lvq) H().lvq.shift(); autosaveSoon(); lvPopups(); break;
      case 'lvgo': (function () { var un = document.querySelector('.tutm .lvup:not(.lkd)'); closeOv(); if (un && H().lvq) { H().lvq.shift(); autosaveSoon(); } gotoTab(d.t); })(); break;
      case 'reload': location.reload(); break;
      case 'logout': ask('Terminar sessão neste aparelho? Os jogos ficam guardados na tua conta.', 'Terminar sessão', function () { AUTH().logout().then(function () { location.reload(); }); }); break;
      case 'delacct': delAcctModal(); break;
      case 'delacctgo': accountDelete(); break;
      case 'elogin': case 'ecreate': (function () { var em = ($('#lem') || {}).value || '', pw = ($('#lpw') || {}).value || ''; if (!em || !pw) return toast('Escreve o email e a palavra-passe.', true); AUTH().loginEmail(em.trim(), pw, a === 'ecreate').then(function () { location.reload(); }, function (e) { toast(authErr(e), true); }); })(); break;
      case 'ereset': (function () { var em = ($('#lem') || {}).value || ''; if (!em) return toast('Escreve primeiro o teu email.', true); AUTH().resetPass(em.trim()).then(function () { toast('Enviámos um email para definires uma nova palavra-passe.'); }, function (e) { toast(authErr(e), true); }); })(); break;
      case 'navback': if (U.ni > 0) { U.ni--; U.tab = U.nav[U.ni]; render(); } break;
      case 'navfwd': if (U.ni < U.nav.length - 1) { U.ni++; U.tab = U.nav[U.ni]; render(); } break;
      case 'readall': (function () { vm(H()).forEach(function (x) { x.read = true; }); autosaveSoon(); render(); })(); break;
      case 'msg': (function () { var id = +d.id, mm = (H().msgs || []).filter(function (x) { return x.id === id; })[0], tg = mm && msgTarget(mm); U.msgSel = id; if (mm) mm.read = true; if (tg) { if (tg[1]) U.trSub = tg[1]; gotoTab(tg[0]); } else { render(); var dp = document.querySelector('.inbox > .panel:last-child'); if (dp && dp.scrollIntoView) dp.scrollIntoView({ block: 'start' }); } })(); break;
      case 'autoday': U.autoOn = !U.autoOn; if (U.autoOn) { var wy = needsAction(); if (wy) { U.autoOn = false; toast('⏸ ' + wy); } } autoUI(); autoStart(); break;
      case 'endturn': (function () { if (S().pass != null) return passTurn(); var bl = blockers(); if (bl.length) { U.autoOn = false; U.tab = bl[0].tab; toast('Resolve primeiro: ' + bl[0].t.replace(/<[^>]+>/g, ''), true); render(); return; } U.autoOn = false; U.day = 0; if (U.dt) { clearTimeout(U.dt); U.dt = null; } endTurn(); })(); break;
      case 'sqsort': if (d.k) { U.sqSort = d.k; render(); } break;
      case 'player': openPlayer(+d.p); break;
      case 'ins': (function () { var c = myClub(); c.tac.ins = c.tac.ins || {}; c.tac.ins[d.k] = +d.v; render(); })(); break;
      case 'fup': (function () { var r = G.facUpgrade(S().turn, d.k); if (r.err) toast(r.err, true); else toast('Obras começaram: ' + money(r.cost) + ', ' + r.wk + ' semanas.'); autosaveSoon(); rerender(); })(); break;
      case 'slic': (function () { var r = G.buyLic(S().turn); if (r.err) toast(r.err, true); else toast('Pedido de licenciamento entregue: o limite sobe daqui a ' + r.wk + ' semanas.'); autosaveSoon(); rerender(); })(); break;
      case 'sexp': (function () { var r = G.stadExpand(S().turn, +d.v); if (r.err) toast(r.err, true); else toast('Ampliação aprovada: +' + r.seats.toLocaleString('pt-PT') + ' lugares em ' + r.wk + ' semanas.'); autosaveSoon(); rerender(); })(); break;
      case 'tslot': (function () {
        U.tsel = { t: d.t, i: +d.i }; U.tlist = false;
        rerender();
      })(); break;
      case 'tpick': (function () { var c = myClub(); if (U.tsel) { tSwap(c, U.tsel, +d.p); U.tsel = null; autosaveSoon(); } rerender(); })(); break;
      case 'tclear': U.tsel = null; document.querySelectorAll('.ov.tov').forEach(function (o) { o.remove(); }); rerender(); break;
      case 'tlist': U.tlist = !U.tlist; rerender(); break;
      case 'form': (function () { var c = myClub(); c.tac.form = d.f; G.autoLineup(c); U.tsel = null; autosaveSoon(); rerender(); })(); break;
      case 'more': U.more = !U.more; render(); break;
      case 'closeov': closeOv(); U.wtRO = 0; if (U.wtBack) { U.wtBack = 0; if (U.wtP) wtPick(); } break;
      case 'wtpl': U.wtBack = 1; U.wtRO = U.ytm !== 'yt' && !U.wmode; openPlayer(+d.p); break;
      case 'ptab': openPlayer(+d.p, d.tab); break;
      case 'finok': closeOv(); nextLive(); break;
      case 'fxdetail': fxDetail(+d.w, +d.h); break;
      case 'list': (function () { var p = S().players[+d.p]; if (!p.listed && G.sellLock(p)) return toast(G.sellLockTxt(p), true); p.listed = !p.listed; closeOv(); render(); toast(p.listed ? G.pname(p) + ' está na lista de transferências.' : G.pname(p) + ' saiu da lista.'); })(); break;
      case 'renewform': (function () { var p = S().players[+d.p]; var want = G.renewDemand(p); document.getElementById('pact').innerHTML = '<div class="panel"><h3>Renovar contrato</h3><p>' + esc(G.fullName(p)) + ' pede <b>' + money(want) + '</b> por semana (agora ganha ' + money(p.wage) + ').</p><div class="row"><span>Salário/sem.</span><input id="wagein" type="number" step="50" value="' + want + '" style="width:130px"><span>Anos</span><select id="yrsin">' + [1, 2, 3, 4, 5].map(function (y) { return '<option' + (y === 3 ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select><button class="pri" data-act="renew" data-p="' + p.id + '">Renovar</button></div></div>'; })(); break;
      case 'renew': (function () { var r = G.renew(+d.p, +$('#wagein').value, +$('#yrsin').value); toast(r.txt, !r.ok); if (r.ok) { closeOv(); render(); } })(); break;
      case 'releaseask': (function () { var p = S().players[+d.p]; var comp = Math.round(p.wage * 52 * Math.max(0, p.cy - S().season) * 0.5); ask('Dispensar ' + esc(G.fullName(p)) + '? Vais pagar ' + money(comp) + ' de indemnização.', 'Dispensar', function () { toast(G.release(p.id)); render(); }); })(); break;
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
        if (fee === 0 && p.club < 0) { var r = G.signFree(S().turn, p.id, wage, yrs, yth); toast(r.txt, !r.ok); if (r.ok) { closeOv(); render(); } return; }
        if (c.bal < fee) return toast('Não tens dinheiro suficiente.', true);
        if (!yth && !G.contractOK(p, wage, c.id)) return toast(G.fullName(p) + ' recusa: quer pelo menos ' + money(G.wageDemand(p, c.id)) + '/semana.', true);
        G.completeTransfer(p.id, c.id, fee, yth ? G.youthWage(p) : wage, yrs, yth); toast('🎉 ' + G.fullName(p) + ' é reforço do ' + esc(c.name) + '!'); closeOv(); render();
      })(); break;
      case 'dealopen': openDeal(+d.p, d.o ? +d.o : null); break;
      case 'dealfee': (function () { var e = $('[data-dt=fee]'), v = Math.round(+e.value * (1 + +d.k) / 1e4) * 1e4; e.value = v; readDeal(); $('#feetxt').textContent = money(v); $('#dmeter').innerHTML = dealMeterHTML(); })(); break;
      case 'dealsw': (function () { var T = U.deal.T, id = +d.p, i = T.swap.indexOf(id); readDeal(); if (i >= 0) T.swap.splice(i, 1); else if (T.swap.length < 3) T.swap.push(id); else return toast('No máximo 3 jogadores na troca.', true); $('#dfields').innerHTML = dealFields(T); $('#dmeter').innerHTML = dealMeterHTML(); })(); break;
      case 'dealsend': (function () { readDeal(); var D = U.deal; if (D.side === 'sell') return dealResult(G.dealRespond(D.oid, 'counter', D.T)); dealResult(G.dealPropose(S().turn, D.pid, D.T, D.oid)); })(); break;
      case 'dealaccc': (function () { var r = G.dealAcceptCounter(+d.o); if (!r.ok) return toast(r.txt, true); toast(r.txt); closeOv(); openContract(S().offers.filter(function (x) { return x.id === +d.o; })[0].pid, 'transfer', +d.o); })(); break;
      case 'dealresp': (function () { if (d.a === 'withdraw') { toast(G.dealWithdraw(+d.o)); closeOv(); return render(); } var r = G.dealRespond(+d.o, d.a); toast(r.txt, !r.ok); closeOv(); render(); })(); break;
      case 'goclub': goClub(+d.c); break;
      case 'gocomp': goComp(d.k); break;
      case 'stkey': U.stKey = d.k; render(); break;
      case 'finskip': finSkip(); break;
      case 'trialsign': (function () { var r = G.trialSign(S().turn, +d.p); toast(r.txt, !r.ok); closeOv(); render(); })(); break;
      case 'trialkeep': (function () { var r = G.trialKeep(S().turn, +d.p); toast(r.txt, !r.ok); closeOv(); render(); })(); break;
      case 'trialout': (function () { var p = S().players[+d.p]; ask('Dispensar ' + esc(G.fullName(p)) + '? Sem indemnização, porque ainda está à experiência.', 'Dispensar', function () { toast(G.release(p.id)); render(); }); })(); break;
      case 'ctopen': closeOv(); openContract(+d.p, d.mode, d.o ? +d.o : null); break;
      case 'ctsend': (function () { var D = U.ct; D.counter = false; dealCtSend(); })(); break;
      case 'ctacc': dealCtSend(); break;
      case 'trsub': U.trSub = d.s; render(); break;
      case 'loanacc': case 'loanrej': (function () { var r = G.loanRespond(S().turn, +d.i, a === 'loanacc'); toast(r.txt, !r.ok); autosaveSoon(); render(); })(); break;
      case 'watch': (function () { var h = H(), i = h.watch.indexOf(+d.p); if (i >= 0) h.watch.splice(i, 1); else h.watch.push(+d.p); autosaveSoon(); toast(i >= 0 ? 'Já não observas este jogador.' : 'Jogador adicionado aos observados.'); $('#pact').innerHTML = playerActions(S().players[+d.p]); rerender(); })(); break;
      case 'upg': (function () { var r = G.upgrade(S().turn, d.k); toast(r.txt, !r.ok); render(); })(); break;
      case 'capset': (function () { var r = G.setCaptain(S().turn, +d.p); toast(r.txt, !r.ok); autosaveSoon(); render(); })(); break;
      case 'reqr': (function () { var r = G.reqRespond(S().turn, +d.r, d.a); toast(r.txt, !r.ok); autosaveSoon(); render(); })(); break;
      case 'pins': G.setPI(S().turn, +d.p, d.v); autosaveSoon(); render(); break;
      case 'lrecall': (function () { var r = G.loanRecall(S().turn, +d.p); toast(r.txt, !r.ok); autosaveSoon(); render(); })(); break;
      case 'stfrole': U.stfRole = d.r || null; render(); break;
      case 'stfhire': (function () { var r = G.stfHire(S().turn, d.r, +d.i); toast(r.txt, !r.ok); if (r.ok) { U.stfRole = null; autosaveSoon(); } render(); })(); break;
      case 'stffire': ask('Despedir o ' + G.STAFF_ROLES[d.r].n.toLowerCase() + '? Pagas 10 semanas de salário.', 'Despedir', function () { toast(G.stfFire(S().turn, d.r).txt); autosaveSoon(); render(); }); break;
      case 'bask': (function () { var r = G.boardAsk(S().turn, d.k); toast(r.txt, !r.ok); autosaveSoon(); render(); })(); break;
      case 'ytrain': (function () { var r = G.youthTrain(S().turn, +d.p, d.k); toast(r.txt, !r.ok); autosaveSoon(); if (r.ok) { var p = S().players[+d.p]; closeOv(); openPlayer(p.id); render(); } })(); break;
      case 'scsend': (function () { var i = +d.i, r = G.scoutSend(S().turn, i, $('#scc' + i).value, $('#scf' + i).value); if (!$('#scc' + i).value) return toast('Escolhe uma cidade.', true); toast(r.txt, !r.ok); autosaveSoon(); render(); })(); break;
      case 'screcall': (function () { toast(G.scoutRecall(S().turn, +d.i).txt); autosaveSoon(); render(); })(); break;
      case 'prosign': (function () { var r = G.prospectSign(S().turn, +d.p); toast(r.txt, !r.ok); autosaveSoon(); closeOv(); render(); })(); break;
      case 'prodis': (function () { G.prospectDismiss(S().turn, +d.p); closeOv(); render(); })(); break;
      case 'scoutnow': (function () { var r = G.scoutNow(S().turn); toast(r.txt, !r.ok); render(); })(); break;
      case 'ypromote': (function () { var pp = S().players[+d.p], go = function () { var r = G.promoteYouth(+d.p); toast(r.txt, !r.ok); closeOv(); render(); };
        if (pp && pp.yth && G.escOf(pp) === G.JUN && pp.age < 18) ask('Subir ' + esc(G.fullName(pp)) + ' à equipa principal com ' + pp.age + ' anos? O normal é subir aos 18. Se subir já, até fazer 18 anos ganha menos 25% de pontos de evolução.', 'Subir já', go); else go(); })(); break;
      case 'yrelease': ask('Dispensar ' + esc(G.fullName(S().players[+d.p])) + ' da academia?', 'Dispensar', function () { toast(G.releaseYouth(+d.p)); render(); }); break;
      case 'yloan': loanPick(+d.p); break;
      case 'yloango': (function () { var r = G.loanOut(S().turn, +d.p, +d.c); toast(r.txt, !r.ok); autosaveSoon(); closeOv(); render(); })(); break;
      case 'loanin': (function () { var r = G.loanIn(S().turn, +d.p); toast(r.txt, !r.ok); if (r.ok) { closeOv(); render(); } })(); break;
      case 'offerresp': toast(G.respondOffer(+d.o, d.a === '1')); render(); break;
      case 'search': doSearch(); break;
      case 'autoxi': G.autoLineup(myClub()); render(); break;
      case 'ment': myClub().tac.ment = d.m; render(); break;
      case 'grp': U.grpSel = +d.g; U.resWeek = null; render(); break;
      case 'save': saveGame().then(function (ok) { if (ok) toast('Jogo gravado.'); }); break;
      case 'export': exportFile(); break;
      case 'chclub': (function () { var id = +$('#clch').value; if (isNaN(id)) return; ask('Mudar para o ' + esc(club(id).name) + '?', 'Mudar de clube', function () { G.changeClub(S().turn, id); U.tab = 'home'; U.msgSel = null; render(); }); })(); break;
      case 'addhuman': (function () { if (S().humans.length >= 4) return toast('O máximo são 4 treinadores.', true); var n = $('#nhname').value.trim(), id = +$('#nhcl').value; if (!n || isNaN(id)) return toast('Escreve o nome e escolhe o clube.', true); G.addHuman(n, id, S().humans.length % 8); toast(n + ' entrou no jogo! Joga na próxima volta.'); render(); })(); break;
      // jogo ao vivo
      case 'speed': U.speed = U.live.speed = +d.s; document.querySelectorAll('[data-act=speed]').forEach(function (b) { b.classList.toggle('on', +b.dataset.s === U.speed); }); break;
      case 'playpause': (function () { var L = U.live; if (L.m.done) return endMatch(); if (!L.started || L.paused) play(); else { L.paused = true; stopLoop(L); render(); } })(); break;
      case 'advyes': (function () { var L = U.live, ok = L.m.applyAdvice(L.adv); L.adv = null; toast(ok ? 'Sugestão aplicada.' : 'Já não era possível aplicar.', !ok); L.shown = L.m.log.length; play(); })(); break;
      case 'advno': (function () { var L = U.live; if (L.adv) { L.m.advNo = L.m.advNo || {}; L.m.advNo[L.adv.s + L.adv.key] = 1; } L.adv = null; play(); })(); break;
      case 'advtog': (function () { var L = U.live; L.noadv = !L.noadv; toast(L.noadv ? 'Sugestões do adjunto desligadas.' : 'Sugestões do adjunto ligadas.'); render(); })(); break;
      case 'skip': skipMatch(); break;
      case 'lins': U.live.m.setIns(+d.s, d.k, +d.v); render(); break;
      case 'lment': U.live.m.setMent(+d.s, d.m); render(); break;
      case 'mtab': (function () { var L = U.live; setTab(d.t === 'ct' && L.tab === 'ct' ? 'ev' : d.t); })(); break;
      case 'subout': (function () { var L = U.live, s = +d.s; L.sel[s] = { out: +d.p, in: null }; setTab('ct'); drawCtl(); drawPitch(L.m, L.poss, null); })(); break;
      case 'subin': (function () { var L = U.live, s = +d.s; if (!L.sel[s] || L.sel[s].out == null) return toast('Escolhe primeiro quem sai.', true); L.sel[s].in = +d.p; drawCtl(); })(); break;
      case 'dosub': (function () { var L = U.live, s = +d.s, M = L.m, sel = L.sel[s] || {}; var out = S().players[sel.out], inn = S().players[sel.in]; if (M.sub(s, out, inn, M.min)) { if (M.injP === out) M.injP = null; L.sel[s] = {}; L.shown = M.log.length - 1; drawCtl(); drawFeed(); toast('Substituição feita: entra ' + G.pname(inn) + '.'); } })(); break;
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
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.dataset && t.dataset.dt) { readDeal(); if (t.dataset.dt === 'fee') $('#feetxt').textContent = money(U.deal.T.fee); $('#dmeter').innerHTML = dealMeterHTML(); }
    else if (t.dataset && t.dataset.ct) { var C = U.ct.C, k = t.dataset.ct; C[k] = (k === 'role') ? t.value : +t.value; if (k === 'wage') $('#wagetxt').textContent = money(C.wage); $('#cmeter').innerHTML = ctMeterHTML(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeOv(); if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('lk')) e.target.click(); });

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
      if (U.tab !== 'home') {
        if (!U.nav) U.nav = [];
        while (U.ni > 0) { U.ni--; var t = U.nav[U.ni]; if (t !== U.tab && !lockedFeat(t)) { U.tab = t; render(); return 1; } }
        U.more = false; U.tab = 'home'; render(); return 1;
      }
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
    try { if (S() && U.screen !== 'title' && U.screen !== 'setup') cloudFlush(); } catch (e) { }
    BK.armed = 1;
    toast('Carrega outra vez em voltar para sair do Mister.' + (S() && U.screen !== 'title' ? ' O jogo está gravado.' : ''));
    if (nd > 0) { BK.skip = 1; history.go(-nd); }
  });

  DB.open().then(function () { return AUTH() ? AUTH().ready : null; }).then(function () { U.authOk = true; render(); return CLD.init(); }).then(function () { if (U.screen === 'title') render(); });
})();
