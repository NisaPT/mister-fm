// ===================== MOTOR DO JOGO =====================
// Sem DOM: pode correr no browser ou em node para testes.
var DATA_ = (typeof DATA !== 'undefined') ? DATA : require('./data.js');

var G = (function () {
  'use strict';
  var S = null; // estado do jogo

  // ---------- utilitários ----------
  // v180: no Modo Online cada ação do dia tem uma semente (conta + jornada + posição): o mesmo pedido dá sempre o mesmo resultado, no aparelho e no servidor (não se repete a jogada até sair bem)
  var RS = null;
  function seedRnd(k) { if (k == null) { RS = null; return; } var h = 1779033703 ^ String(k).length; for (var i = 0; i < String(k).length; i++) { h = Math.imul(h ^ String(k).charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } RS = h >>> 0; }
  function rnd() { if (RS === null) return Math.random(); RS = (RS + 0x6D2B79F5) >>> 0; var t = RS; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function gauss() { var u = 0, v = 0; while (u === 0) u = rnd(); while (v === 0) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function poisson(l) { var L = Math.exp(-l), k = 0, p = 1; do { k++; p *= rnd(); } while (p > L); return k - 1; }
  function wpick(items, weights) { var s = 0, i; for (i = 0; i < weights.length; i++) s += weights[i]; var r = rnd() * s; for (i = 0; i < weights.length; i++) { r -= weights[i]; if (r <= 0) return items[i]; } return items[items.length - 1]; }

  var POS = ['GK', 'DL', 'DC', 'DR', 'HM', 'MC', 'ML', 'MR', 'WL', 'AM', 'WR', 'ST'];
  var POS_PT = { GK: 'GR', DL: 'DE', DC: 'DC', DR: 'DD', MC: 'MC', HM: 'MDC', ML: 'ME', MR: 'MD', WL: 'EE', WR: 'ED', AM: 'MO', ST: 'PL' };
  var POS_LONG = { GK: 'Guarda-redes', DL: 'Defesa esquerdo', DC: 'Defesa central', DR: 'Defesa direito', HM: 'Médio defensivo', MC: 'Médio centro', ML: 'Médio esquerdo', MR: 'Médio direito', WL: 'Extremo esquerdo', WR: 'Extremo direito', AM: 'Médio ofensivo', ST: 'Ponta de lança' };
  var ATTR_OUT = ['Remate', 'Passe', 'Desarme', 'Técnica', 'Velocidade', 'Físico', 'Mental'];
  var ATTR_GK = ['Reflexos', 'Jogo de mãos', 'Saídas', 'Passe', 'Agilidade', 'Físico', 'Mental'];
  var W = {
    GK: [1.15, 1.1, 1.0, 0.75, 0.95, 0.9, 1.0],
    DC: [0.55, 0.85, 1.2, 0.8, 0.9, 1.15, 1.05], DL: [0.6, 0.9, 1.05, 0.9, 1.1, 1.0, 0.95], DR: [0.6, 0.9, 1.05, 0.9, 1.1, 1.0, 0.95],
    MC: [0.8, 1.15, 0.95, 1.1, 0.9, 0.95, 1.1], ML: [0.85, 1.0, 0.7, 1.1, 1.2, 0.9, 0.95], MR: [0.85, 1.0, 0.7, 1.1, 1.2, 0.9, 0.95],
    HM: [0.55, 1.0, 1.25, 0.9, 0.85, 1.1, 1.15], WL: [1.0, 1.0, 0.5, 1.2, 1.3, 0.8, 0.95], WR: [1.0, 1.0, 0.5, 1.2, 1.3, 0.8, 0.95],
    AM: [1.0, 1.15, 0.55, 1.25, 1.0, 0.8, 1.05], ST: [1.25, 0.8, 0.45, 1.05, 1.1, 1.05, 1.0]
  };
  var FORMATIONS = {
    'Fut5 2-2': ['GK', 'DC', 'DC', 'ST', 'ST'],
    'Fut5 1-2-1': ['GK', 'DC', 'ML', 'MR', 'ST'],
    'Fut5 2-1-1': ['GK', 'DC', 'DC', 'MC', 'ST'],
    'Fut5 1-1-2': ['GK', 'DC', 'MC', 'ST', 'ST'],
    // v76: futebol de 7 (Juniores e Juvenis)
    'Fut7 2-3-1': ['GK', 'DC', 'DC', 'ML', 'MC', 'MR', 'ST'],
    'Fut7 3-2-1': ['GK', 'DL', 'DC', 'DR', 'MC', 'MC', 'ST'],
    'Fut7 3-1-2': ['GK', 'DL', 'DC', 'DR', 'MC', 'ST', 'ST'],
    'Fut7 2-2-2': ['GK', 'DC', 'DC', 'MC', 'MC', 'ST', 'ST'],
    '4-4-2': ['GK', 'DL', 'DC', 'DC', 'DR', 'ML', 'MC', 'MC', 'MR', 'ST', 'ST'],
    '4-3-3': ['GK', 'DL', 'DC', 'DC', 'DR', 'MC', 'MC', 'AM', 'ML', 'MR', 'ST'],
    '4-2-3-1': ['GK', 'DL', 'DC', 'DC', 'DR', 'MC', 'MC', 'ML', 'AM', 'MR', 'ST'],
    '3-5-2': ['GK', 'DC', 'DC', 'DC', 'ML', 'MC', 'MC', 'AM', 'MR', 'ST', 'ST'],
    '5-3-2': ['GK', 'DL', 'DC', 'DC', 'DC', 'DR', 'MC', 'MC', 'AM', 'ST', 'ST'],
    '4-5-1': ['GK', 'DL', 'DC', 'DC', 'DR', 'ML', 'MC', 'MC', 'MC', 'MR', 'ST'],
    '4-3-3 Extremos': ['GK', 'DL', 'DC', 'DC', 'DR', 'HM', 'MC', 'MC', 'WL', 'WR', 'ST'],
    '4-2-3-1 Extremos': ['GK', 'DL', 'DC', 'DC', 'DR', 'HM', 'HM', 'WL', 'AM', 'WR', 'ST'],
    '4-1-4-1': ['GK', 'DL', 'DC', 'DC', 'DR', 'HM', 'ML', 'MC', 'MC', 'MR', 'ST'],
    '4-4-2 Losango': ['GK', 'DL', 'DC', 'DC', 'DR', 'HM', 'ML', 'MR', 'AM', 'ST', 'ST'],
    '4-4-1-1': ['GK', 'DL', 'DC', 'DC', 'DR', 'ML', 'MC', 'MC', 'MR', 'AM', 'ST'],
    '4-3-2-1': ['GK', 'DL', 'DC', 'DC', 'DR', 'MC', 'HM', 'MC', 'AM', 'AM', 'ST'],
    '4-2-4': ['GK', 'DL', 'DC', 'DC', 'DR', 'MC', 'MC', 'WL', 'WR', 'ST', 'ST'],
    '3-4-3': ['GK', 'DC', 'DC', 'DC', 'ML', 'MC', 'MC', 'MR', 'WL', 'ST', 'WR'],
    '3-4-1-2': ['GK', 'DC', 'DC', 'DC', 'ML', 'MC', 'MC', 'MR', 'AM', 'ST', 'ST'],
    '3-4-2-1': ['GK', 'DC', 'DC', 'DC', 'ML', 'HM', 'MC', 'MR', 'WL', 'WR', 'ST'],
    '5-4-1': ['GK', 'DL', 'DC', 'DC', 'DC', 'DR', 'ML', 'MC', 'MC', 'MR', 'ST'],
    '5-2-3': ['GK', 'DL', 'DC', 'DC', 'DC', 'DR', 'MC', 'MC', 'WL', 'ST', 'WR'],
    '4-4-2 Extremos': ['GK', 'DL', 'DC', 'DC', 'DR', 'MC', 'MC', 'WL', 'WR', 'ST', 'ST'],
    '4-5-1 Extremos': ['GK', 'DL', 'DC', 'DC', 'DR', 'HM', 'MC', 'MC', 'WL', 'WR', 'ST'],
    '4-2-1-3': ['GK', 'DL', 'DC', 'DC', 'DR', 'HM', 'HM', 'AM', 'WL', 'WR', 'ST'],
    '4-3-3 Falso 9': ['GK', 'DL', 'DC', 'DC', 'DR', 'HM', 'MC', 'MC', 'WL', 'WR', 'AM'],
    '4-2-3-1 Falso 9': ['GK', 'DL', 'DC', 'DC', 'DR', 'HM', 'HM', 'WL', 'AM', 'WR', 'AM'],
    '4-1-3-2': ['GK', 'DL', 'DC', 'DC', 'DR', 'HM', 'ML', 'AM', 'MR', 'ST', 'ST'],
    '3-4-3 Alas': ['GK', 'DC', 'DC', 'DC', 'DL', 'MC', 'MC', 'DR', 'WL', 'ST', 'WR'],
    '3-5-2 Alas': ['GK', 'DC', 'DC', 'DC', 'DL', 'HM', 'MC', 'AM', 'DR', 'ST', 'ST'],
    '4-2-3-1 Largo': ['GK', 'DL', 'DC', 'DC', 'DR', 'MC', 'MC', 'WL', 'AM', 'WR', 'ST'],
    '4-2-3-1 Falso 9 Largo': ['GK', 'DL', 'DC', 'DC', 'DR', 'MC', 'MC', 'WL', 'AM', 'WR', 'AM'],
    '4-3-3 Largo': ['GK', 'DL', 'DC', 'DC', 'DR', 'MC', 'MC', 'MC', 'WL', 'WR', 'ST'],
    '4-2-1-3 Largo': ['GK', 'DL', 'DC', 'DC', 'DR', 'MC', 'MC', 'AM', 'WL', 'WR', 'ST'],
    '5-3-2 Extremos': ['GK', 'DL', 'DC', 'DC', 'DC', 'DR', 'HM', 'MC', 'MC', 'WL', 'WR']
  };
  var INS_DEF = { press: 1, width: 1, tempo: 1, line: 1, pass: 1 };
  var INS = {
    press: { n: 'Pressão', o: ['Baixa', 'Média', 'Alta'], m: [0.97, 1, 1.04], d: [1.03, 1, 0.97], a: [1, 1, 1] },
    width: { n: 'Largura', o: ['Estreita', 'Normal', 'Larga'], m: [1.02, 1, 0.99], d: [1.02, 1, 0.99], a: [0.99, 1, 1.03] },
    tempo: { n: 'Ritmo', o: ['Lento', 'Normal', 'Rápido'], m: [1.02, 1, 0.98], d: [1, 1, 0.99], a: [0.97, 1, 1.03] },
    line: { n: 'Linha defensiva', o: ['Recuada', 'Normal', 'Subida'], m: [0.99, 1, 1.02], d: [1.04, 1, 0.97], a: [0.98, 1, 1.02] },
    pass: { n: 'Passe', o: ['Curto', 'Misto', 'Direto'], m: [1.03, 1, 0.97], d: [1, 1, 1], a: [0.98, 1, 1.03] }
  };
  var MENT = { def: { a: 0.85, d: 1.12, n: 'Defensiva' }, bal: { a: 1, d: 1, n: 'Equilibrada' }, att: { a: 1.15, d: 0.9, n: 'Ofensiva' } };
  // compatibilidade entre posições
  var REL = {
    GK: {}, DL: { DR: .85, DC: .75, ML: .8 }, DR: { DL: .85, DC: .75, MR: .8 }, DC: { DL: .7, DR: .7, MC: .7, HM: .85 },
    MC: { AM: .85, ML: .75, MR: .75, DC: .65, HM: .92 }, ML: { MR: .85, AM: .8, DL: .7, MC: .75, ST: .7, WL: .92, WR: .75 }, MR: { ML: .85, AM: .8, DR: .7, MC: .75, ST: .7, WR: .92, WL: .8 },
    HM: { MC: .92, DC: .8, AM: .7, ML: .65, MR: .65 }, WL: { WR: .85, ML: .92, MR: .75, AM: .85, ST: .8 }, WR: { WL: .85, MR: .92, ML: .75, AM: .85, ST: .8 },
    AM: { MC: .85, ML: .8, MR: .8, ST: .8, WL: .85, WR: .85, HM: .65 }, ST: { AM: .8, ML: .7, MR: .7, WL: .78, WR: .78 }
  };
  function suit(ppos, slot) { if (ppos === slot) return 1; if (ppos === 'GK' || slot === 'GK') return 0.15; return (REL[ppos] && REL[ppos][slot]) || 0.5; }

  // ---------- calendário ----------
  var LEAGUE_FIRST = 3, LEAGUE_LAST = 48, SEASON_WEEKS = 50;
  var CL_GROUP_WEEKS = [7, 10, 14, 17, 21, 24], CL_KO_WEEKS = [30, 35, 40, 49];
  // v63: janelas de mercado mais longas (verão 1-9, antes 1-6; inverno 22-29, antes 22-26, fecha no fim de janeiro)
  var WIN_S = [1, 9], WIN_W = [22, 29], WIN_AI = 11 / 17; // WIN_AI: a IA compra menos por semana, para o total de negócios por época ficar igual
  var WINDOW = function (w) { return (w >= WIN_S[0] && w <= WIN_S[1]) || (w >= WIN_W[0] && w <= WIN_W[1]); };
  function winEnd(w) { return w <= WIN_S[1] ? WIN_S[1] : WIN_W[1]; }
  var MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  function dayDate(season, w, d) { var x = new Date(Date.UTC(season, 7, 8 + (w - 1) * 6 + d)); return x.getUTCDate() + ' ' + MONTHS[x.getUTCMonth()]; }
  function dayDateY(season, w, d) { var x = new Date(Date.UTC(season, 7, 8 + (w - 1) * 6 + (d || 0))); return x.getUTCDate() + ' ' + MONTHS[x.getUTCMonth()] + ' ' + x.getUTCFullYear(); }
  function weekDate(season, w) { var d = new Date(Date.UTC(season, 7, 8 + (w - 1) * 6)); return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }

  // ---------- v81: datas de nascimento ----------
  // p.dob = dia de nascimento (dias desde 1/1/1970, UTC). A idade (p.age) passa a ser a idade no dia do jogo: sobe no aniversário
  // (ageSweep, todas as semanas e em cada dia com 1 treinador) e não no fim da época. p.age continua guardado para o resto do código.
  var DAY_MS = 864e5;
  function gameDay(s, w, d) { return Math.round(Date.UTC(s, 7, 8 + (w - 1) * 6 + (d || 0)) / DAY_MS); }
  function today() { return S._dref != null ? S._dref : gameDay(S.season, S.week, S.humans && S.humans.length === 1 ? (S.dayNow || 0) : 0); }
  function seasonDay0() { return gameDay(S.season, 1, 0); }
  // v161: Modo Online com 2 jornadas por dia (S.ritmo2): o calendário das idades corre a metade da velocidade (S.rb = dia em que começou), obras duram o dobro
  // em semanas de jogo e a evolução anual dos seniores vale metade por época: tudo o que não é jogo anda ao ritmo de antes por dia real.
  function RT() { return S && S.ritmo2 ? 2 : 1; }
  // v161: ao ligar o ritmo duplo num mundo que já existia, os contratos em curso passam a durar o dobro das épocas que faltam (o mesmo tempo real). Corre uma vez (S.rb).
  function ritmoLigar() {
    if (S.ritmo2 && S.rb != null) return false;
    S.rb = today(); S.ritmo2 = 1;
    for (var k in S.players) { var p = S.players[k]; if (p && p.cy > S.season) p.cy = S.season + (p.cy - S.season) * 2; }
    S.humans.forEach(function (h) { if (h.ct && h.ct.cy > S.season) h.ct.cy = S.season + (h.ct.cy - S.season) * 2; });
    return true;
  }
  function adayOf(day) { return S && S.ritmo2 && S.rb != null ? S.rb + Math.floor((day - S.rb) / 2) : day; }
  // v179: sem criar objetos Date (era chamado por todos os jogadores a cada semana e dava soluços): data civil a partir do número do dia (algoritmo de Howard Hinnant)
  function civil(z) {
    z += 719468; var era = Math.floor(z / 146097), doe = z - era * 146097, yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365),
      doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)), mp = Math.floor((5 * doy + 2) / 153), m = mp < 10 ? mp + 3 : mp - 9;
    return { y: yoe + era * 400 + (m <= 2 ? 1 : 0), m: m, d: doy - Math.floor((153 * mp + 2) / 5) + 1 };
  }
  var _ageDay = null, _ageB = null;
  function ageAt(dob, day) {
    day = Math.floor(day); if (day !== _ageDay) { _ageDay = day; _ageB = civil(day); }
    var a = civil(Math.floor(dob)), y = _ageB.y - a.y;
    if (_ageB.m < a.m || (_ageB.m === a.m && _ageB.d < a.d)) y--;
    return y;
  }
  // nasce entre 'age' anos e 'age'+1 anos antes do dia (aniversários espalhados pelo ano todo)
  function dobFor(age, day) {
    day = adayOf(day == null ? today() : day);
    var b = new Date(day * DAY_MS), d = Math.round(Date.UTC(b.getUTCFullYear() - age, b.getUTCMonth(), b.getUTCDate() - ri(0, 363)) / DAY_MS);
    var a = ageAt(d, day); if (a !== age) d += (a - age) * 365;
    return d;
  }
  function dobStr(x) { if (!x || x.dob == null) return ''; var d = new Date(x.dob * DAY_MS); return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  // idade no início da época (para a evolução/declínio anual manter o equilíbrio de antes)
  function sAge(p) { return p.dob != null ? ageAt(p.dob, adayOf(seasonDay0())) : p.age; }
  // próximo aniversário: { day, age, txt }
  function nextBday(x) {
    if (!x || x.dob == null) return null; var t = adayOf(today()), d = new Date(x.dob * DAY_MS), y = new Date(t * DAY_MS).getUTCFullYear(), nd;
    for (var i = 0; i < 2; i++) { nd = Math.round(Date.UTC(y + i, d.getUTCMonth(), d.getUTCDate()) / DAY_MS); if (nd > t) break; }
    var dd = new Date(nd * DAY_MS); return { day: nd, age: ageAt(x.dob, nd), txt: dd.getUTCDate() + ' ' + MONTHS[dd.getUTCMonth()] + ' ' + dd.getUTCFullYear(), left: nd - t };
  }
  function setAge(x, age) { x.dob = dobFor(age); x.age = age; }
  function staffAll(fn) {
    S.clubs.forEach(function (c) { if (c.staff) for (var r in c.staff) if (c.staff[r]) fn(c.staff[r]); });
    (S.humans || []).forEach(function (h) { if (h.board && h.board.pres) fn(h.board.pres); if (h.stfPool) for (var r in h.stfPool) { var L = h.stfPool[r] && h.stfPool[r].l; if (L) L.forEach(fn); } });
  }
  function ageSweep(day) {
    day = adayOf(day == null ? today() : day);
    var bd = [];
    for (var k in S.players) {
      var p = S.players[k]; if (!p) continue;
      if (p.dob == null) { p.dob = dobFor(p.age, day); continue; }
      var a = ageAt(p.dob, day);
      if (a !== p.age) { var a0 = p.age; p.age = a; p.val = valueOf(p); if (a > a0) bd.push(p); }
    }
    staffAll(function (x) { if (x.dob == null) x.dob = dobFor(x.age || 40, day); else x.age = ageAt(x.dob, day); });
    if (S._dref == null) bdayMsgs(bd);
  }
  // avisos de aniversário só quando muda alguma coisa: júnior faz 18 (sobe sem penalização) ou 19 (tem de subir ou sair no fim da época)
  function bdayMsgs(list) {
    list.forEach(function (p) {
      if (!p.yth || p.club < 0 || escOf(p) !== JUN) return; var c = S.clubs[p.club]; if (!c || c.human < 0) return;
      var a = '<a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a>';
      if (p.age === 18) msg(S.humans[c.human], '🎂 ' + pname(p) + ' fez 18 anos', a + ' (' + POS_PT[p.pos] + ', nasceu a ' + dobStr(p) + ') fez 18 anos. Já pode subir à equipa principal sem perder pontos de evolução.');
      else if (p.age === 19) msg(S.humans[c.human], '🎂 ' + pname(p) + ' fez 19 anos', a + ' (' + POS_PT[p.pos] + ', nasceu a ' + dobStr(p) + ') fez 19 anos. Pode acabar a época nos Juniores, mas no fim da época tem de subir à equipa principal ou sair.');
    });
  }

  // ---------- nomes ----------
  function genName(origin) {
    var N = DATA_.names[origin];
    var nat = N.nats ? pick(N.nats) : origin;
    if (origin === 'BRA') nat = 'BRA';
    var fn = pick(N.f), ln = pick(N.l);
    if (origin === 'POR' || origin === 'BRA') { if (rnd() < 0.35) ln = pick(N.l) + ' ' + ln; }
    return { fn: fn, ln: ln, nat: nat };
  }
  function foreignOrigin(c) {
    var o = ['POR', 'ENG', 'ESP', 'ITA', 'GER', 'FRA', 'BRA', 'AFR', 'BAL', 'NOR', 'NED', 'LAT'].filter(function (x) { return x !== c; });
    var w = o.map(function (x) { return x === 'BRA' ? (c === 'POR' ? 5 : 2) : x === 'AFR' ? (c === 'FRA' ? 5 : 2) : x === 'LAT' ? (c === 'ESP' || c === 'ITA' ? 3 : 1.5) : 1; });
    return wpick(o, w);
  }

  // ---------- jogadores ----------
  function valueOf(p) {
    // v124: o valor dos jovens já conta com parte do potencial (antes comprar promessas baratas e vendê-las depois de crescerem rendia ~3x)
    var ce = p.ca;
    if (p.age <= 24 && p.pa > p.ca) ce += (p.pa - p.ca) * (p.age <= 19 ? 0.6 : p.age <= 21 ? 0.5 : p.age <= 23 ? 0.35 : 0.2);
    var v = 2500 * Math.exp(ce * 0.06);
    if (p.age >= 30) v *= Math.max(0.15, 1 - (p.age - 29) * 0.15);
    v *= 0.5 + (S ? Math.min(1, (p.cy - S.season) / (3 * RT())) * 0.5 : 0.5);
    if (rarOf(p) >= 3) v = Math.max(v, p.age <= 24 ? 12e6 : p.age <= 29 ? 8e6 : 4e6); // v148: lendário nunca é barato (nem livre nem à venda)
    if (v > 1e6) return Math.round(v / 1e5) * 1e5;
    if (v > 1e4) return Math.round(v / 1e3) * 1e3;
    return Math.max(1000, Math.round(v / 100) * 100);
  }
  function wageFor(ca, age) { var v = 2500 * Math.exp(ca * 0.06); var w = v * 0.0022; if (age >= 30) w *= 1.15; return Math.max(150, Math.round(w / 50) * 50); }
  function attrs(p) {
    var w = W[p.pos], out = [];
    for (var i = 0; i < 7; i++) out.push(clamp(Math.round(p.ca / 10.5 * w[i] + p.pf[i]), 1, 20));
    return out;
  }
  function idxAdd(p) { var I = p.yth ? S._yq : S._sq; (I[p.club] = I[p.club] || []).push(p); }
  function idxDel(p) { if (p.club < 0) return; var I = p.yth ? S._yq : S._sq, a = I && I[p.club]; if (a) { var i = a.indexOf(p); if (i >= 0) a.splice(i, 1); } }
  // ---------- raridade (pelo potencial) ----------
  var RAR = [{ n: 'Comum', c: '#9aa4b5' }, { n: 'Raro', c: '#4da3ff' }, { n: 'Épico', c: '#b46cff' }, { n: 'Lendário', c: '#ffb02e' }, { n: 'Mítico', c: '#ff3b3b' }];
  function rarFromPa(pa) { return pa >= 161 ? 3 : pa >= 121 ? 2 : pa >= 101 ? 1 : 0; }
  function rarOf(p) { return Math.max(p.rar || 0, rarFromPa(p.pa)); }
  var RCAP = [100, 120, 160, 180, 198];
  function rarCap(p) { return RCAP[rarOf(p)]; }
  // v295 (decisão do Nelson, parecer do Pedro): a subida normal de raridade pára no Épico e há RAR_WAIT épocas de espera entre degraus.
  // Lendário só com a Medalha Lendária (moedas Mister, 1 por época e por clube) e Mítico só com a Promoção a Mítico (Loja, Ouro) ou a Medalha Mítica (moedas). Grandes épocas e prémios já não passam daí.
  var RAR_WAIT = 2, RAR_NORM_MAX = 2;
  function rarWaitOk(p) { return p.rus == null || S.season - p.rus >= RAR_WAIT; }
  function rarUp(p, why) {
    var r = rarOf(p); if (r >= RAR_NORM_MAX || !rarWaitOk(p)) return false;
    p.rar = r + 1; p.rus = S.season; p.pa = Math.min(RCAP[p.rar], Math.max(p.pa, [101, 121, 161, 181][r]) + ri(2, 8)); p.val = valueOf(p);
    var c = p.club >= 0 ? S.clubs[p.club] : null;
    if (c && c.human >= 0) msg(S.humans[c.human], '◆ ' + pname(p) + ' subiu a ' + RAR[p.rar].n, fullName(p) + ' passou de <b>' + RAR[r].n + '</b> a <b>' + RAR[p.rar].n + '</b> (' + why + '). O teto de qualidade dele sobe para <b>' + Math.round(RCAP[p.rar] / 2) + '</b>.');
    return true;
  }
  // v61: num jovem da academia do teu clube, quando chega o momento de saber a raridade (5 jogos, 19 anos, …) ela fica 'por descobrir' (p.rq)
  // até o treinador carregar em Descobrir raridade (rarReveal); p.rvd = já revelada.
  function rarKnown(p, viewerClub) {
    if (p.rq && p.club === viewerClub) return false;
    if (p.rvd && p.club === viewerClub) return true;
    return rarBase(p, viewerClub);
  }
  function rarCheck(quiet) {
    S.humans.forEach(function (h, hi) {
      var c = S.clubs[h.club]; if (!c) return;
      youthOf(c.id).forEach(function (p) {
        if (p.rq || p.rvd || p.rk || !rarBase(p, c.id)) return;
        if (quiet) { p.rvd = 1; return; }
        p.rq = 1; h.rvq = h.rvq || []; if (h.rvq.indexOf(p.id) < 0) h.rvq.push(p.id);
        msg(h, '🔍 Raridade por descobrir: ' + pname(p), fullName(p) + ' (' + ESC[escOf(p)].n + ', ' + p.age + ' anos) já mostrou o que vale. Chegou o momento de descobrir a raridade dele!', { rv: p.id });
      });
    });
  }
  function rarReveal(hIdx, pid) {
    var h = S.humans[hIdx], p = S.players[pid];
    if (!h || !p || !p.rq || p.club !== h.club) return { ok: false, txt: 'Esta raridade já foi descoberta.' };
    delete p.rq; p.rvd = 1; if (h.rvq) h.rvq = h.rvq.filter(function (x) { return x !== pid; }); msgPurge(false);
    return { ok: true, r: rarOf(p) };
  }
  function rvNext(hIdx) { var h = S.humans[hIdx]; if (!h || !h.rvq) return null; h.rvq = h.rvq.filter(function (id) { var p = S.players[id]; return p && p.rq && p.club === h.club; }); return h.rvq.length ? S.players[h.rvq[0]] : null; }
  function rvLater(hIdx, pid) { var h = S.humans[hIdx]; if (h && h.rvq) h.rvq = h.rvq.filter(function (x) { return x !== pid; }); }
  // v252: a raridade que já se viu não volta a esconder-se. Os jogos (ap/tap) zeram a cada época; quem a conheceu por 15 jogos
  // (p.rkn) ou, no teu clube, por 5 jogos (p.rvd) fica conhecido para sempre.
  function rarStick() {
    for (var k in S.players) {
      var p = S.players[k];
      if (!p.rkn && (p.tap || 0) >= 15) p.rkn = 1;
      if (!p.rvd && !p.rq && !p.yth && p.club >= 0) { var c = S.clubs[p.club]; if (c && c.human >= 0 && rarBase(p, c.id)) p.rvd = 1; }
    }
  }
  // saves antigos: recupera o que o histórico prova (15+ jogos numa época, ou subida de raridade); nada é inventado
  function rarRecover() {
    for (var k in S.players) {
      var p = S.players[k], hs = p.hist || [];
      if (!p.rkn && (p.rus != null || hs.some(function (x) { return x.ap >= 15; }))) p.rkn = 1;
      if (!p.rvd && !p.rq && !p.yth && p.club >= 0) { var c = S.clubs[p.club]; if (c && c.human >= 0 && hs.some(function (x) { return x.ap >= 5; })) p.rvd = 1; }
    }
  }
  function rarBase(p, viewerClub) {
    if (p.rkn) return true;
    if (p.rk && p.club === viewerClub) return true;
    if (p.age >= 21 || (p.tap || 0) >= 15) return true;
    var vc = viewerClub >= 0 ? S.clubs[viewerClub] : null;
    if (vc && p.club === viewerClub && ((p.ap || 0) + (p.ya || 0) >= 5 || p.age >= 19)) return true;
    if (vc && vc.human >= 0 && (S.humans[vc.human].watch || []).indexOf(p.id) >= 0) return true;
    if (vc && scoutLvl(vc) >= 15 && p.club !== viewerClub) return true;
    return false;
  }
  // ---------- talentos ----------
  var TAL = {
    fin: { n: 'Finalizador', i: '⚽', d: 'Aparece mais vezes para finalizar.' },
    vis: { n: 'Visão de jogo', i: '🎯', d: 'Faz mais assistências.' },
    mur: { n: 'Muralha', i: '🧱', d: 'Dá mais solidez à defesa.' },
    vel: { n: 'Velocista', i: '⚡', d: 'Dá mais perigo ao ataque.' },
    pul: { n: 'Pulmão', i: '🫁', d: 'Cansa-se menos nos jogos.' },
    fer: { n: 'Físico de ferro', i: '🛡️', d: 'Lesiona-se menos.' },
    dis: { n: 'Disciplinado', i: '🧘', d: 'Vê menos cartões.' },
    gen: { n: 'Génio', i: '✨', r: 1, d: 'Talento raro: melhora o meio-campo e o ataque.' },
    lid: { n: 'Líder nato', i: '👑', r: 1, d: 'Talento raro: puxa por toda a equipa quando joga.' },
    dec: { n: 'Decisivo', i: '💥', r: 1, d: 'Talento raro: cresce nos jogos a eliminar.' },
    gel: { n: 'Gelo nas veias', i: '🧊', r: 1, d: 'Talento raro: marca mais penáltis e ajuda nos desempates.' }
  };
  var TAL_POS = { fin: 'ST AM WL WR ML MR', vis: 'MC AM ML MR WL WR HM', mur: 'DC DL DR HM GK', vel: 'WL WR ML MR DL DR ST AM', pul: 'DL DR ML MR MC HM WL WR AM ST DC', fer: '*', dis: '*' };
  var TAL_R = ['gen', 'lid', 'dec', 'gel'], TAL_XP = [0, 0, 30, 80];
  function tl(p, k) { return p && p.tal ? p.tal[k] || 0 : 0; }
  function genTal(p, academy) {
    var n = wpick([0, 1, 2, 3], [45, 35, 15, 5]), pool = Object.keys(TAL_POS).filter(function (k) { return TAL_POS[k] === '*' || TAL_POS[k].split(' ').indexOf(p.pos) >= 0; }), t = {};
    if (academy && rnd() < 0.1 + acE((S.clubs && S.clubs[p.club]) || null) * 0.008) { var rk = pick(TAL_R); t[rk] = 1; p.thid = [rk]; n = Math.max(0, n - 1); }
    for (var i = 0; i < n && pool.length; i++) { var k = pool.splice(ri(0, pool.length - 1), 1)[0]; t[k] = p.age >= 28 && rnd() < 0.3 ? 3 : p.age >= 23 && rnd() < 0.4 ? 2 : 1; }
    if (Object.keys(t).length) p.tal = t; else delete p.tal;
  }
  function talUse(p, k, xp) {
    if (!tl(p, k)) return; p.txp = p.txp || {}; p.txp[k] = (p.txp[k] || 0) + xp;
    var lv = p.tal[k]; if (lv < 3 && p.txp[k] >= TAL_XP[lv + 1]) { p.tal[k] = lv + 1; var c = S.clubs[p.club]; if (c && c.human >= 0 && !(p.thid && p.thid.indexOf(k) >= 0)) msg(S.humans[c.human], TAL[k].i + ' ' + pname(p) + ': ' + TAL[k].n + ' ' + ['', 'I', 'II', 'III'][lv + 1], fullName(p) + ' evoluiu o talento <b>' + TAL[k].n + '</b> para o nível <b>' + ['', 'I', 'II', 'III'][lv + 1] + '</b>. ' + TAL[k].d); }
  }
  function talMatch(p, o) {
    // o: {g, a, cs, ko}; chamado por cada jogo disputado
    if (!p.tal) return;
    for (var k in p.tal) talUse(p, k, 1);
    if (o.g) { talUse(p, 'fin', 2 * o.g); if (o.ko) talUse(p, 'dec', 3 * o.g); }
    if (o.a) talUse(p, 'vis', 2 * o.a);
    if (o.cs && /DC|DL|DR|GK|HM/.test(p.pos)) talUse(p, 'mur', 2);
    if (p.thid && p.thid.length && rnd() < 0.08) { var k2 = p.thid.shift(); if (!p.thid.length) delete p.thid; var c = S.clubs[p.club]; if (c && c.human >= 0) msg(S.humans[c.human], '💎 Talento raro descoberto: ' + pname(p), 'Nos jogos, ' + fullName(p) + ' revelou um talento raro: <b>' + TAL[k2].i + ' ' + TAL[k2].n + '</b>. ' + TAL[k2].d + ' Vai evoluir à medida que joga.'); }
  }
  var KO_ = false;
  // pontos de evolução com registo por jogador
  function addPts(p, v, src) {
    if (p && p.prec && !p.yth && p.age < 18 && v > 0) v *= EARLY_PM;
    if (p && p.yth && v > 0 && p.club >= 0) v *= 1 + skOfClub(S.clubs[p.club], 'dev', 'L') / 100;
    if (p && !p.yth && v > 0 && p.club >= 0) { var tc = S.clubs[p.club], th = tc && tc.human >= 0 ? S.humans[tc.human] : null; if (th && th.ev && th.ev.fr && th.ev.fr[p.id]) { var tb = evBon(tc).fr[p.id]; if (tb && tb.k === 'tr') v *= 1 + tb.v / 100; } } // v357: moldura «Tecnologia»
    v = Math.round(v * 10) / 10; if (!p || !v) return 0;
    p.ypt = Math.round(((p.ypt || 0) + v) * 10) / 10; p.ylast = v;
    var L = p.ypl || (p.ypl = []), e = L[0];
    if (e && e.s === S.season && e.w === S.week && e.t === src) e.v = Math.round((e.v + v) * 10) / 10; else { L.unshift({ s: S.season, w: S.week, v: v, t: src }); if (L.length > 25) L.pop(); }
    return v;
  }
  var PSRC = 'Jogo dos juniores', NOPTS = false;
  // pontos da equipa principal: só grandes exibições, por posição
  function ageMult(p) { return p.age <= 20 ? 1 : p.age <= 23 ? 0.75 : p.age <= 27 ? 0.5 : p.age <= 30 ? 0.35 : 0.2; }
  function exhPts(p, rt, g, a, cs, win) {
    var v = rt >= 8.5 ? 3 : rt >= 7.8 ? 2 : rt >= 7.2 ? 1 : 0, ps = p.pos;
    if (ps === 'GK') v += cs ? 2 : 0;
    else if (ps === 'DC' || ps === 'DL' || ps === 'DR') v += (cs ? 2 : 0) + g * 1.5 + a;
    else if (ps === 'HM' || ps === 'MC') v += (cs && ps === 'HM' ? 0.75 : 0) + (win && rt >= 6.8 ? 1 : 0) + g * 1.5 + a * 1.25;
    else if (ps === 'ST') v += g + (g >= 2 ? 1 : 0) + a * 0.75;
    else v += g * 1.25 + a * 1.25;
    return v;
  }

  // v73: emprestados ganham pontos pelos mesmos critérios da equipa principal (exhPts × ageMult + homem do jogo);
  // p.lnr guarda o empréstimo em curso: ponto de partida, pontos (pts), jogos com pontos e os últimos jogos (gl)
  function lnrOf(p) {
    if (!p.lnr || p.lnr.c !== p.club) { var o = p.lnr && p.lnr.c == null && p.lnr.s === S.season ? p.lnr : null; p.lnr = o || { s: S.season, w: S.week, ca: p.ca, ap: p.ap || 0, g: p.g || 0, as: p.as || 0, rt: p.rt || 0, role: 2 }; p.lnr.c = p.club; }
    var L = p.lnr; if (L.pts == null) { L.pts = 0; L.n = 0; L.gl = []; } return L;
  }
  function lnrGame(p, f, s, gf, ga, rt, g, a, v) {
    var L = lnrOf(p), sides = [f.h, f.a], oc = S.clubs[sides[1 - s]];
    L.pts = Math.round((L.pts + (v || 0)) * 10) / 10; if (v) L.n++;
    L.gl.unshift({ s: S.season, w: f.w != null ? f.w : S.week, o: oc ? oc.name : '', h: s === 0 ? 1 : 0, gf: gf, ga: ga, rt: Math.round(rt * 10) / 10, g: g, a: a, v: v || 0, cp: f.comp || '' }); if (L.gl.length > 12) L.gl.pop();
  }
  function lnrMvp(p, f, v) {
    var L = lnrOf(p); if (!v) return; L.pts = Math.round((L.pts + v) * 10) / 10; var e = L.gl[0];
    if (e && e.s === S.season && e.w === (f.w != null ? f.w : S.week)) { if (!e.v) L.n++; e.v = Math.round((e.v + v) * 10) / 10; e.mvp = 1; }
  }
  function newPlayer(o) {
    // o: {pos, ca, age, pa?, origin, club}
    if (!o.keepPos) { var rr = rnd(); if (o.pos === 'ML' && rr < 0.5) o.pos = 'WL'; else if (o.pos === 'MR' && rr < 0.5) o.pos = 'WR'; else if (o.pos === 'MC' && rr < 0.28) o.pos = 'HM'; else if (o.pos === 'AM' && rr < 0.15) o.pos = rnd() < 0.5 ? 'WL' : 'WR'; }
    var nm = genName(o.origin);
    var pa = o.pa || clamp(Math.min(158, Math.round(o.ca + Math.max(0, (27 - o.age)) * (2 + rnd() * 4) + gauss() * 8)), o.ca, 200); // v148: potencial gerado nunca chega a Lendário (161+)
    var p = {
      id: S.nextPid++, fn: nm.fn, ln: nm.ln, nat: nm.nat, age: o.age, pos: o.pos, ca: Math.round(clamp(o.ca, 20, 195)), pa: pa,
      pf: [0, 0, 0, 0, 0, 0, 0].map(function () { return Math.round(gauss() * 1.6); }),
      club: o.club, yth: o.yth ? 1 : 0, own: -1, yg: 0, cy: S.season + RT() * ri(1, 4), fit: 100, inj: 0, sus: 0, ylw: 0, mor: 70, listed: false,
      g: 0, as: 0, ap: 0, rt: 0, tg: 0, tap: 0, hist: []
    };
    p.dob = dobFor(o.age);
    if (p.pa < p.ca) p.pa = Math.ceil(p.ca);
    p.rar = rarFromPa(p.pa);
    genTal(p, o.yth && o.club >= 0);
    p.wage = wageFor(p.ca, p.age);
    p.val = valueOf(p);
    S.players[p.id] = p;
    if (S._sq && p.club >= 0) idxAdd(p);
    return p;
  }
  function attrBase(p) { var w = W[p.pos]; return [0, 1, 2, 3, 4, 5, 6].map(function (i) { return Math.round(p.ca / 10.5 * w[i]); }); }

  // ---------- atributos detalhados (derivados dos 7 base + traços fixos por jogador) ----------
  var DET_OUT = {
    tec: [['fin', 'Finalização', [[0, 1]]], ['lng', 'Remates de longe', [[0, 0.8], [1, 0.2]]], ['hed', 'Cabeceamento', [[0, 0.5], [5, 0.5]]], ['pas', 'Passe', [[1, 1]]], ['crs', 'Cruzamento', [[1, 0.8], [4, 0.2]]], ['cor', 'Cantos', [[1, 0.7], [3, 0.3]]], ['fk', 'Livres', [[3, 0.6], [1, 0.4]]], ['pen', 'Penáltis', [[0, 0.5], [6, 0.5]]], ['dri', 'Drible', [[3, 0.7], [4, 0.3]]], ['ft', 'Primeiro toque', [[3, 1]]], ['tec', 'Técnica', [[3, 0.8], [1, 0.2]]], ['tck', 'Desarme', [[2, 1]]], ['mar', 'Marcação', [[2, 0.7], [6, 0.3]]], ['lth', 'Lançamento longo', [[1, 0.6], [5, 0.4]]]],
    men: [['agg', 'Agressividade', [[2, 0.7], [5, 0.3]]], ['ant', 'Antecipação', [[6, 0.6], [2, 0.4]]], ['bra', 'Coragem', [[2, 0.4], [5, 0.3], [6, 0.3]]], ['cmp', 'Compostura', [[6, 1]]], ['cnc', 'Concentração', [[6, 1]]], ['dec', 'Decisões', [[6, 0.8], [1, 0.2]]], ['det', 'Determinação', [[6, 0.7], [5, 0.3]]], ['flr', 'Criatividade', [[3, 0.6], [6, 0.4]]], ['ldr', 'Liderança', [[6, 1]]], ['otb', 'Desmarcação', [[0, 0.4], [6, 0.6]]], ['pos', 'Posicionamento', [[2, 0.5], [6, 0.5]]], ['tmw', 'Trabalho de equipa', [[6, 1]]], ['vis', 'Visão', [[1, 0.6], [6, 0.4]]], ['wrk', 'Esforço', [[5, 0.5], [6, 0.5]]]],
    fis: [['acc', 'Aceleração', [[4, 1]]], ['pac', 'Velocidade', [[4, 1]]], ['agi', 'Agilidade', [[4, 0.8], [3, 0.2]]], ['bal', 'Equilíbrio', [[4, 0.4], [5, 0.6]]], ['jmp', 'Impulsão', [[5, 0.7], [4, 0.3]]], ['nat', 'Forma natural', [[5, 0.6], [6, 0.4]]], ['sta', 'Resistência', [[5, 1]]], ['str', 'Força', [[5, 1]]]]
  };
  var DET_GK = {
    tec: [['ref', 'Reflexos', [[0, 1]]], ['han', 'Jogo de mãos', [[1, 1]]], ['rus', 'Saídas da baliza', [[2, 1]]], ['aer', 'Alcance aéreo', [[2, 0.5], [5, 0.5]]], ['cmd', 'Comando da área', [[2, 0.5], [6, 0.5]]], ['com', 'Comunicação', [[6, 1]]], ['kic', 'Pontapé', [[3, 1]]], ['thr', 'Lançamento com a mão', [[3, 0.7], [1, 0.3]]], ['one', 'Um contra um', [[0, 0.5], [6, 0.5]]], ['gpo', 'Posicionamento', [[1, 0.4], [6, 0.6]]]],
    men: [['ant', 'Antecipação', [[6, 1]]], ['bra', 'Coragem', [[6, 0.6], [5, 0.4]]], ['cmp', 'Compostura', [[6, 1]]], ['cnc', 'Concentração', [[6, 1]]], ['dec', 'Decisões', [[6, 1]]], ['det', 'Determinação', [[6, 0.7], [5, 0.3]]], ['ldr', 'Liderança', [[6, 1]]], ['tmw', 'Trabalho de equipa', [[6, 1]]]],
    fis: [['agi', 'Agilidade', [[4, 1]]], ['bal', 'Equilíbrio', [[4, 0.5], [5, 0.5]]], ['jmp', 'Impulsão', [[5, 0.7], [4, 0.3]]], ['nat', 'Forma natural', [[5, 0.6], [6, 0.4]]], ['sta', 'Resistência', [[5, 1]]], ['str', 'Força', [[5, 1]]]]
  };
  var DET_HID = [['con', 'Consistência'], ['big', 'Grandes jogos'], ['inj', 'Propensão a lesões'], ['pro', 'Profissionalismo'], ['amb', 'Ambição'], ['loy', 'Lealdade'], ['tem', 'Temperamento'], ['ver', 'Versatilidade']];
  var ADJ = { GK: [], DL: ['DR', 'ML'], DR: ['DL', 'MR'], DC: ['MC', 'HM'], HM: ['MC', 'DC'], MC: ['HM', 'AM'], ML: ['MR', 'DL', 'AM', 'WL'], MR: ['ML', 'DR', 'AM', 'WR'], WL: ['ML', 'AM', 'ST'], WR: ['MR', 'AM', 'ST'], AM: ['MC', 'ST', 'WL', 'WR'], ST: ['AM', 'WL', 'WR'] };
  var SECMEMO = {};
  function hsh(id, key) {
    var h = 0; for (var i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
    var x = (id * 374761393 + h * 668265263) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; x ^= x >>> 16; return ((x >>> 0) % 10000) / 10000;
  }
  function dv(p, key) {
    if (p.x && p.x[key] != null) return p.x[key];
    var tabs = p.pos === 'GK' ? DET_GK : DET_OUT, def = null;
    ['tec', 'men', 'fis'].forEach(function (g) { tabs[g].forEach(function (d) { if (d[0] === key) def = d; }); });
    if (def) { var core = attrs(p), sw = 0, sv = 0; def[2].forEach(function (m) { sv += core[m[0]] * m[1]; sw += m[1]; }); return clamp(Math.round(sv / sw + (hsh(p.id, key) - 0.5) * 4.4), 1, 20); }
    var hd = DET_HID.filter(function (d) { return d[0] === key; })[0];
    if (hd) { var v = 1 + (hsh(p.id, key) + hsh(p.id, key + 'b')) / 2 * 19; if (key === 'pro') v += (p.age - 24) / 5; if (key === 'loy') v += (p.age - 24) / 6; if (key === 'ver') v += p.pos === 'GK' ? -8 : 0; return clamp(Math.round(v), 1, 20); }
    return 10;
  }
  function secPos(p) {
    var k = p.id + p.pos; if (SECMEMO[k]) return SECMEMO[k];
    return SECMEMO[k] = (ADJ[p.pos] || []).filter(function (x) { return hsh(p.id, 'sec' + x) < 0.45 + (p.ca > 100 ? 0.15 : 0); });
  }
  function foot(p) { var r = hsh(p.id, 'foot'), left = p.pos === 'DL' || p.pos === 'ML' || p.pos === 'WL'; return (left ? r < 0.35 : r < 0.68) ? 'Direito' : r < (left ? 0.88 : 0.9) ? 'Esquerdo' : 'Ambos'; }
  function weakFoot(p) { return foot(p) === 'Ambos' ? 5 : clamp(Math.round(1.5 + hsh(p.id, 'wf') * 3 + (p.ca - 80) / 70), 1, 5); }
  var TRAITS = [['Cabeceador', 'hed', 15], ['Remate de longe', 'lng', 15], ['Especialista em livres', 'fk', 16], ['Penaltista seguro', 'pen', 16], ['Líder', 'ldr', 15], ['Incansável', 'sta', 16], ['Explosivo', 'acc', 16], ['Driblador', 'dri', 16], ['Passe de rutura', 'vis', 16], ['Duro nos duelos', 'tck', 15], ['Seguro', 'con', 16], ['Decisivo nos grandes jogos', 'big', 16], ['Frágil', 'inj', 16], ['Reflexos felinos', 'ref', 16], ['Dono da área', 'cmd', 15], ['Cabeça quente', 'agg', 17]];
  function traits(p) { var gk = p.pos === 'GK', out = []; TRAITS.forEach(function (t) { var tg = t[1] === 'ref' || t[1] === 'cmd', common = ['con', 'big', 'inj', 'ldr', 'sta'].indexOf(t[1]) >= 0; if ((gk && (tg || common)) || (!gk && !tg)) if (dv(p, t[1]) >= t[2]) out.push(t[0]); }); return out.slice(0, 5); }
  function detailKeys(p) { var T = p.pos === 'GK' ? DET_GK : DET_OUT, o = []; ['tec', 'men', 'fis'].forEach(function (g) { T[g].forEach(function (d) { o.push([d[0], d[1]]); }); }); DET_HID.forEach(function (d) { o.push([d[0], d[1]]); }); return o; }
  function detail(p) {
    var T = p.pos === 'GK' ? DET_GK : DET_OUT, g = function (n, k) { return { n: n, items: T[k].map(function (d) { return { k: d[0], l: d[1], v: dv(p, d[0]) }; }) }; };
    return { groups: [g(p.pos === 'GK' ? 'Guarda-redes' : 'Técnicos', 'tec'), g('Mentais', 'men'), g('Físicos', 'fis')], hid: DET_HID.map(function (d) { return { k: d[0], l: d[1], v: dv(p, d[0]) }; }), foot: foot(p), wf: weakFoot(p), sec: secPos(p), traits: traits(p) };
  }
  function pickBy(lineup, key, slotf) {
    var xs = lineup.filter(function (x) { return x.p && x.slot !== 'GK'; }); if (!xs.length) return null;
    return wpick(xs, xs.map(function (x) { return Math.pow(Math.max(1, dv(x.p, key)), 3) * (slotf ? slotf(x.slot) : 1); })).p;
  }
  function pname(p) { return p.fn.charAt(0) + '. ' + p.ln; }
  function fullName(p) { return p.fn + ' ' + p.ln; }

  // ---------- criação do mundo ----------
  var SQUAD_POS = ['GK', 'GK', 'GK', 'DL', 'DL', 'DR', 'DR', 'DC', 'DC', 'DC', 'DC', 'MC', 'MC', 'MC', 'MC', 'ML', 'ML', 'MR', 'MR', 'AM', 'AM', 'ST', 'ST', 'ST'];
  function teamLevel(rep) { return 28 + rep * 1.27; }
  function buildSquad(club) {
    var lvl = teamLevel(club.rep), cn = DATA_.countries[club.c];
    var RS = DATA_.realSquads && DATA_.realSquads[club.name];
    if (RS) {
      var need = {}, base = { HM: 'MC', WL: 'ML', WR: 'MR' };
      SQUAD_POS.forEach(function (x) { need[x] = (need[x] || 0) + 1; });
      RS.forEach(function (r) {
        var f = r.split('|'), pl = newPlayer({ pos: f[0], ca: +f[5], age: +f[4], origin: 'POR', club: club.id, keepPos: true });
        pl.fn = f[1]; pl.ln = f[2]; pl.nat = f[3]; pl.pa = Math.max(pl.pa, pl.ca);
        var b = base[f[0]] || f[0]; if (need[b]) need[b]--;
      });
      Object.keys(need).forEach(function (k) {
        for (var n = 0; n < need[k]; n++) newPlayer({ pos: k, ca: lvl - 8 + gauss() * 6, age: ri(18, 24), origin: cn.nat, club: club.id });
      });
      makeYouth(club, clamp(Math.round(5 + club.ac / 3), 7, 10), true); // v76: juniores chegam para o futebol de 7
      return;
    }
    var dom = club.isB ? 0.85 : cn.domestic + (club.tier >= 3 ? 0.2 : club.tier === 2 ? 0.1 : 0);
    SQUAD_POS.forEach(function (pos, i) {
      var starter = (i % 2 === 0) || pos === 'ST';
      var age = club.isB ? ri(17, 23) : clamp(Math.round(26 + gauss() * 4), 17, 36);
      var ca = lvl + gauss() * 9 + (starter ? 4 : -6) - (age < 21 ? (21 - age) * 3 : 0) - (age > 31 ? (age - 31) * 3 : 0);
      if (pos === 'GK' && i === 2) { ca -= 12; age = ri(18, 22); }
      var origin = rnd() < dom ? cn.nat : foreignOrigin(club.c);
      newPlayer({ pos: pos, ca: ca, age: age, origin: origin, club: club.id });
    });
    // estrela e jovem promessa ocasional
    if (rnd() < 0.5) newPlayer({ pos: pick(['ST', 'AM', 'ML', 'MR', 'MC']), ca: lvl + 14 + rnd() * 8, age: ri(23, 30), origin: rnd() < 0.5 ? cn.nat : foreignOrigin(club.c), club: club.id });
    makeYouth(club, clamp(Math.round(5 + club.ac / 3), 7, 10), true); // v76: juniores chegam para o futebol de 7
  }
  function buildIndex() { // índice clube -> jogadores (em memória, não gravado)
    S._sq = {}; S._yq = {};
    for (var k in S.players) { var p = S.players[k]; if (p.club >= 0) idxAdd(p); }
  }
  function squad(cid) { return S._sq[cid] || []; }
  function youthOf(cid) { return S._yq[cid] || []; }
  // ---------- escalões da academia ----------
  // ac = nível da academia que desbloqueia; gm = ritmo de crescimento; teto de qualidade (ca) no escalão = mín(cap, f × potencial); pm = pontos por jogo; mx = lugares
  // v76: np = titulares (futebol de 5 nos Infantis e Iniciados, de 7 nos Juvenis e Juniores), nb = suplentes que também jogam
  var ESC = [
    { k: 'inf', n: 'Infantis', a0: 10, a1: 11, ac: 30, gm: 0.3, cap: 76, f: 0.38, pm: 0.3, mx: 10, np: 5, nb: 3 },
    { k: 'ini', n: 'Iniciados', a0: 12, a1: 13, ac: 20, gm: 0.45, cap: 96, f: 0.46, pm: 0.4, mx: 12, np: 5, nb: 3 },
    { k: 'juv', n: 'Juvenis', a0: 14, a1: 15, ac: 10, gm: 0.55, cap: 118, f: 0.56, pm: 0.5, mx: 14, np: 7, nb: 5 },
    { k: 'jun', n: 'Juniores', a0: 16, a1: 18, ac: 0, gm: 1, cap: 999, f: 9, pm: 1, mx: 24, np: 7, nb: 5 }
  ], JUN = 3, AC_MAX = 30, EARLY_PM = 0.75;
  // formato de jogo de um escalão: n titulares (com GR), nb suplentes, prefixo dos sistemas e sistema por omissão
  function escFmt(e) { var E = ESC[e == null ? JUN : e], n = E.np; return { n: n, nb: E.nb, pre: 'Fut' + n, def: n === 5 ? 'Fut5 1-2-1' : 'Fut7 2-3-1', t: 'futebol de ' + n, vs: n + ' contra ' + n }; }
  function fmtForms(e) { var pre = escFmt(e).pre + ' '; return Object.keys(FORMATIONS).filter(function (k) { return k.indexOf(pre) === 0; }); }
  function fmtOk(form, e) { return !!(form && FORMATIONS[form] && form.indexOf(escFmt(e).pre + ' ') === 0); }
  function ytN() { return ESC[JUN].np; }
  function escOf(p) { return p.esc == null ? JUN : p.esc; }
  function escForAge(a) { return a <= 11 ? 0 : a <= 13 ? 1 : a <= 15 ? 2 : JUN; }
  function escOpen(c, e) { return e === JUN || (c && c.human >= 0 && (c.ac || 1) >= ESC[e].ac); }
  function escFirst(c) { for (var e = 0; e < JUN; e++) if (escOpen(c, e)) return e; return JUN; }
  function escList(cid, e) { return youthOf(cid).filter(function (p) { return escOf(p) === e; }); }
  function juniors(cid) { return escList(cid, JUN); }
  // v319: equipa adversária de um escalão: nos clubes do computador só jogadores até à idade máxima do escalão (quem faz 19 anos a meio da época ainda espera pela promoção, mas já não joga contra ti)
  function escOpp(cid, e) { var c = S.clubs[cid], L = escList(cid, e); return c && c.human >= 0 ? L : L.filter(function (p) { return p.age <= ESC[e].a1; }); }
  function escCap(p) { if (!p.yth || p.club < 0) return 999; var E = ESC[escOf(p)]; return Math.max(20, Math.min(E.cap, Math.round(E.f * p.pa))); }
  // efeito da academia: acima do nível 20 conta menos (os níveis 21-30 servem sobretudo para abrir escalões)
  function acE(c) { var a = (c && c.ac) || 5; return a <= 20 ? a : 20 + (a - 20) * 0.4; }
  // escalão onde um jovem entra no clube (null se esse escalão ainda estiver fechado)
  function escPlace(c, age) { var e = escForAge(age); return escOpen(c, e) ? e : null; }
  function moveIdx(p, to, yth) {
    if (p.club >= 0 && p.club !== to && S.clubs[p.club] && S.clubs[p.club].human >= 0) { var oc = S.clubs[p.club]; oc.tac.xi = oc.tac.xi.map(function (x) { return x === p.id ? -1 : x; }); oc.tac.subs = oc.tac.subs.filter(function (x) { return x !== p.id; }); }
    if (to < 0 && p.club >= 0 && S.ritmo2 && S.clubs[p.club] && S.clubs[p.club].human >= 0) p.dispEp = S.season; else if (to >= 0) delete p.dispEp; // v163: o que o treinador dispensa fica protegido da poda (Modo Online)
    if (p.club !== to) { delete p.w0; delete p.cy0; delete p.jn; } // v181: o contrato guardado e a marca de troca só valem no mesmo clube
    idxDel(p); p.club = to; if (to >= 0) p.pros = null;
    if (to < 0) p.yth = 0; else if (yth !== undefined) p.yth = yth ? 1 : 0;
    if (to >= 0) idxAdd(p);
  }

  function newWorld() {
    S = { v: 2, rv: 2, tv: 1, ev: 1, bv: 2, nm: 2, season: 2026, week: 1, nextPid: 1, clubs: [], players: {}, leagues: {}, fx: [], cups: {}, cl: null, humans: [], turn: 0, hist: [], news: [], offers: [], nextOid: 1, records: {}, debts: [], addons: [], neg: {} };
    S.fac1 = 1; // v183: mundos novos: todas as instalações começam no nível 1 em todos os clubes (os saves e o mundo em curso mantêm a base antiga)
    var byName = {};
    DATA_.leagues.forEach(function (L) {
      S.leagues[L.id] = { id: L.id, c: L.c, tier: L.tier, name: L.name, up: L.up || 0, down: L.down || 0, downG: L.downG || null, groupNames: L.groupNames || null, groups: [] };
      L.groups.forEach(function (g, gi) {
        var ids = [];
        g.forEach(function (str) {
          var parts = str.split('|');
          var cap = parts[1] ? +parts[1] : Math.round((L.tier === 1 ? 20000 : L.tier === 2 ? 12000 : L.tier === 3 ? 5000 : L.tier === 4 ? 2000 : L.tier >= 6 ? 600 : 900) * (0.6 + rnd() * 0.8));
          var rep = parts[2] ? +parts[2] : Math.round((L.tier >= 6 ? 9 : L.tier === 5 ? 13 : L.tier === 4 ? 22 : L.tier === 3 ? 31 : 42) + rnd() * 5 - 2);
          var club = { id: S.clubs.length, name: parts[0], c: L.c, lg: L.id, grp: gi, tier: L.tier, rep: rep, cap: cap, human: -1, parent: -1, isB: false,
            tac: { form: '4-4-2', ment: 'bal', ins: { press: 1, width: 1, tempo: 1, line: 1, pass: 1 }, xi: [], subs: [], auto: true }, tv: 0, bal: 0, hist: [] };
          club.ac = 1; club.sc = 1; // v183: todos os clubes começam com Academia e Olheiros no nível 1
          club.bal = Math.round(Math.exp(rep * 0.09) * 25000 / 1000) * 1000;
          S.clubs.push(club); byName[club.name] = club; ids.push(club.id);
        });
        S.leagues[L.id].groups.push(ids);
      });
    });
    Object.keys(DATA_.bTeams).forEach(function (b) { var c = byName[b], p = byName[DATA_.bTeams[b]]; if (c && p) { c.parent = p.id; c.isB = true; } });
    S.clubs.forEach(buildSquad);
    // agentes livres
    for (var i = 0; i < 160; i++) {
      var c = pick(Object.keys(DATA_.countries));
      newPlayer({ pos: pick(POS), ca: 55 + rnd() * 60, age: ri(19, 34), origin: rnd() < 0.6 ? c : foreignOrigin(c), club: -1 });
    }
    buildIndex();
    S.clubs.forEach(function (c) { c.tac.form = pick(['4-4-2', '4-3-3', '4-2-3-1', '4-4-2', '4-3-3', '3-5-2', '4-5-1', '4-3-3 Extremos', '4-2-3-1 Extremos', '4-1-4-1', '4-4-2 Losango', '3-4-3', '5-4-1', '4-4-1-1']); c.tac.ins = { press: pick([0, 1, 1, 2]), width: pick([0, 1, 1, 2]), tempo: pick([0, 1, 1, 2]), line: pick([0, 1, 1, 2]), pass: pick([0, 1, 1, 2]) }; autoLineup(c); });
    startSeason(true);
    S.clubs.forEach(function (c) { c._obj = objective(c); });
    return S;
  }
  // v149 Modo Online: catálogo estático dos clubes (sem aleatoriedade), para o ecrã de escolha. Os ids batem com newWorld (mesma ordem dos dados).
  function worldCatalog() {
    var out = [];
    DATA_.leagues.forEach(function (L) {
      L.groups.forEach(function (g, gi) {
        g.forEach(function (str) {
          var parts = str.split('|'), t = L.tier;
          var rep = parts[1 + 1] ? +parts[2] : (t >= 6 ? 9 : t === 5 ? 13 : t === 4 ? 22 : t === 3 ? 31 : 42);
          var cap = parts[1] ? +parts[1] : (t === 1 ? 20000 : t === 2 ? 12000 : t === 3 ? 5000 : t === 4 ? 2000 : t >= 6 ? 600 : 900);
          out.push({ id: out.length, name: parts[0], c: L.c, lg: L.id, ln: L.name, tier: t, grp: gi, gn: L.groupNames ? L.groupNames[gi] : '', rep: rep, cap: cap, bal: Math.round(Math.exp(rep * 0.09) * 25000 / 1000) * 1000 });
        });
      });
    });
    return out;
  }
  // v150 Modo Online (servidor): juntar e tirar um treinador de um mundo já a andar (assignHumans só serve para o início)
  // v190: jogos de treino (Modo Online, PR C). 3 por dia (dia de Lisboa), sem efeito em tabela, calendário, estatísticas nem clubes da IA.
  // treinoAmigavel é a AÇÃO (entra na lista do servidor): valores fixos, sem aleatoriedade, só nos titulares do teu clube, sem moedas, Ouro nem caixas.
  // treinoJogo/treinoRivais só lêem: o resultado é só para mostrar, simulado numa fotografia das duas táticas que é reposta no fim (o mundo fica igual, byte a byte).
  var TR = { N: 3, XP: 4, XPDIA: 12, XPNV: 10, RUST: 1, MOR: 1, FIT: 4, FITMIN: 65 };
  function trDia(h, dia) { var t = h.tr; return t && t.d === dia ? t : { d: dia, n: 0, xp: 0 }; }
  function treinoInfo(ix, dia) { var h = S.humans[ix]; if (!h) return null; var t = trDia(h, dia); return { n: t.n, left: Math.max(0, TR.N - t.n), xp: coachLv(h) < TR.XPNV }; }
  function treinoAmigavel(hIdx, dia) {
    var h = S.humans[hIdx], c = h && S.clubs[h.club]; if (!c) return { ok: false, txt: 'Sem clube.' };
    if (typeof dia !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dia) || (h.tr && dia < h.tr.d)) return { ok: false, txt: 'Dia inválido.' };
    var t = trDia(h, dia); if (t.n >= TR.N) return { ok: false, txt: 'Só contam ' + TR.N + ' jogos de treino por dia.' };
    t = h.tr = { d: dia, n: t.n + 1, xp: t.xp || 0 };
    (c.tac.xi || []).forEach(function (id) {
      var p = id >= 0 ? S.players[id] : null; if (!p || p.club !== c.id || p.yth) return;
      if (p.rust > 0) p.rust = Math.max(0, p.rust - TR.RUST);
      p.mor = Math.min(100, p.mor + TR.MOR);
      if (p.fit > TR.FITMIN) p.fit = Math.max(TR.FITMIN, p.fit - TR.FIT);
    });
    var xp = 0; if (coachLv(h) < TR.XPNV && t.xp + TR.XP <= TR.XPDIA) { t.xp += TR.XP; xp = TR.XP; coachXp(h, xp, 'Jogo de treino'); }
    msMark(h, 'treino'); dmMark(h, 'tr'); evTreino(h);
    return { ok: true, n: t.n, left: TR.N - t.n, xp: xp };
  }
  function treinoStr(c) { var s = squad(c.id).filter(function (p) { return !p.yth; }).map(function (p) { return p.ca; }).sort(function (a, b) { return b - a; }).slice(0, 11); return s.length ? s.reduce(function (a, b) { return a + b; }, 0) / s.length : 0; }
  function treinoRivais(ix) {
    var h = S.humans[ix], c = h && S.clubs[h.club]; if (!c) return [];
    var me = treinoStr(c), L = S.clubs.filter(function (x) { return x.human < 0 && !x.isB && x.lg === c.lg && x.id !== c.id; }).map(function (x) { return { id: x.id, n: x.name, s: Math.round(treinoStr(x) * 10) / 10 }; });
    var pick = function (f) { return L.filter(f)[0] || null; }, by = function (k) { return function (a, b) { return k(a) - k(b); }; };
    var out = [], weak = L.slice().sort(by(function (x) { return me - x.s; })), strong = L.slice().sort(by(function (x) { return x.s - me; })), near = L.slice().sort(by(function (x) { return Math.abs(x.s - me); }));
    [['Mais fraco', weak.filter(function (x) { return x.s < me - 1; })[0]], ['Parecido', near[0]], ['Mais forte', strong.filter(function (x) { return x.s > me + 1; })[0]]].forEach(function (x) { if (x[1] && !out.some(function (o) { return o.id === x[1].id; })) out.push({ id: x[1].id, n: x[1].n, s: x[1].s, k: x[0] }); });
    return out;
  }
  function treinoJogo(ix, oppId) { // só lê: simula numa fotografia das duas táticas e repõe-nas; nunca mexe em jogadores, calendário, tabelas nem noutros clubes
    var h = S.humans[ix], c = h && S.clubs[h.club], o = S.clubs[oppId]; if (!c || !o || o.human >= 0 || o.isB || o.id === c.id) return null;
    var snap = JSON.stringify([c.tac, o.tac]), ko = KO_, r;
    try { r = quickSim({ h: c.id, a: o.id, n: true, ko: false, tr: true }); } finally { var t = JSON.parse(snap); c.tac = t[0]; o.tac = t[1]; KO_ = ko; }
    var nm = function (id) { var p = S.players[id]; return p ? pname(p) : ''; };
    return { me: c.name, opp: o.name, hg: r.hg, ag: r.ag, gol: r.ev.filter(function (e) { return e.t === 'g'; }).map(function (e) { return { min: e.min, side: e.side, p: nm(e.p), as: e.as != null ? nm(e.as) : '' }; }) };
  }
  // v209: treino AO VIVO. Mesmo ecrã de jogo ao vivo, com cópias das duas táticas (o que mudares no jogo não toca no clube) e sem nada a aplicar no fim: o prémio (XP fixo) já foi dado por treinoAmigavel no apito inicial, por isso o resultado não vale nada e não há segredo a guardar.
  function treinoLive(ix, oppId) {
    var h = S.humans[ix], c = h && S.clubs[h.club], o = S.clubs[oppId]; if (!c || !o || o.human >= 0 || o.isB || o.id === c.id) return null;
    var snap = JSON.stringify([c.tac, o.tac]), ko = KO_, M, cp = function (k) { return Object.assign({}, k, { tac: JSON.parse(JSON.stringify(k.tac)) }); };
    try { validateLineup(c); autoLineup(o); M = new LiveMatch({ h: c.id, a: o.id, comp: 'TR', w: S.week, ko: false, n: true, tr: true, rn: 'Jogo de treino' }, [cp(c), cp(o)]); }
    finally { var t = JSON.parse(snap); c.tac = t[0]; o.tac = t[1]; KO_ = ko; }
    return M;
  }
  // v189: missões de arranque do Modo Online (só para quem entrou abaixo do nível 4, h.ms sem off). Cada uma abre a seguinte; todas «fora do relógio» (não mexem em S.week).
  // (As 20 cartas de juniores deixaram de existir na v123, por isso não há missão «escolher os 7 juniores».) As marcas ficam em h.ms e são postas pelas próprias ações do motor, por isso o servidor repete-as e o resultado é o mesmo no aparelho e no servidor. XP fixo por missão (MS_XP), sem moedas.
  var MS_XP = 4;
  var MS = [
    { k: 'free', ic: '✍️', t: 'Contrata 1 jogador livre', x: 'No Mercado, procura jogadores sem clube. Assinam já, sem esperar pela jornada.', tab: 'transfers' },
    { k: 'scout', ic: '🔭', t: 'Manda 1 olheiro procurar talentos', x: 'Na Academia, escolhe uma cidade para o teu olheiro.', tab: 'youth' },
    { k: 'pi', ic: '🎯', t: 'Dá uma instrução individual a um jogador', x: 'Na Tática, escolhe o papel de um jogador do onze.', tab: 'tactics' },
    { k: 'treino', ic: '🤝', t: 'Joga 1 jogo de treino', x: 'No Painel, escolhe um adversário. Não conta para a tabela e não gasta o relógio.', tab: 'home' },
    { k: 'tac', ic: '📋', t: 'Abre a Tática com o teu novo reforço', x: 'Vê onde o jogador que contrataste entra no onze.', tab: 'tactics', need: 'free' }
  ];
  function msOn(h) { return !!(h && h.ms && !h.ms.off); }
  function msMark(h, k) { if (!msOn(h) || h.ms[k]) return false; h.ms[k] = 1; coachXp(h, MS_XP, 'Missão de arranque'); return true; }
  function msList(h) { return !msOn(h) ? [] : MS.map(function (m) { return { k: m.k, ic: m.ic, t: m.t, x: m.x, tab: m.tab, done: !!h.ms[m.k], open: !m.need || !!h.ms[m.need] }; }); }
  function msTac(hIdx) { var h = S.humans[hIdx]; if (!msOn(h) || !h.ms.free) return { ok: false }; return { ok: msMark(h, 'tac') }; }
  // v201: Torneio Jovem diário (Modo Online, versão mínima). 1 por dia (dia de Lisboa, o servidor impõe o seu), 4 jogos curtos dos teus juniores (≤ 19 anos, aptos) contra equipas jovens da IA, resumido.
  // Prémio: pontos de evolução (a moeda dos jovens, p.ypt; gastam-se em Treinos) e nada mais: sem moedas, Ouro, sorteio nem caixas. Cada jogo dá 1 a quem joga e +1 a quem marca, assiste ou é o homem do jogo.
  // Tetos do Pedro (por jogador: 2 por dia, 6 por semana, 20 por mês; por clube 16 por dia) e nunca acima do potencial. O resultado depende só do dia, do clube e dos jogadores (semente local, o resto do mundo não é tocado):
  // não mexe em S.week, tabelas, calendário nem estatísticas dos jogadores. Fica por fazer: ver os jogos, atributo-foco (não há atributos por jogador, só pontos de evolução) e retorno decrescente.
  var TJ = { N: 4, DIA: 2, SEM: 6, MES: 20, CLUBE: 16 };
  function tjSem(dia) { var a = dia.split('-'); return Math.floor(Date.UTC(+a[0], +a[1] - 1, +a[2]) / 864e5 / 7); }
  function tjElig(c) { return juniors(c.id).filter(function (p) { return p.club === c.id && p.age <= YT_MAXA && !(p.inj > 0) && !p.trial && !(p.own >= 0 && p.own !== c.id); }); }
  function tjCaps(p, dia) {
    var t = p.tjc || (p.tjc = { d: '', dn: 0, w: -1, wn: 0, m: '', mn: 0 }), w = tjSem(dia), m = dia.slice(0, 7);
    if (t.d !== dia) { t.d = dia; t.dn = 0; } if (t.w !== w) { t.w = w; t.wn = 0; } if (t.m !== m) { t.m = m; t.mn = 0; }
    return t;
  }
  function tjInfo(ix, dia) { var h = S.humans[ix], c = h && S.clubs[h.club]; if (!c) return null; var e = tjElig(c).length; return { done: !!(h.tj && h.tj.d === dia), eligible: e, need: ytN(), ok: e >= ytN(), last: h.tj || null, N: TJ.N }; }
  function torneioJovem(hIdx, dia) {
    var h = S.humans[hIdx], c = h && S.clubs[h.club]; if (!c) return { ok: false, txt: 'Sem clube.' };
    if (typeof dia !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dia) || (h.tj && dia < h.tj.d)) return { ok: false, txt: 'Dia inválido.' };
    if (h.tj && h.tj.d === dia) return { ok: false, txt: 'Já jogaste o Torneio Jovem de hoje. O próximo abre à meia-noite (hora de Lisboa).' };
    var el = tjElig(c), N = ytN(); if (el.length < N) return { ok: false, txt: 'Precisas de ' + N + ' juniores aptos (até aos ' + YT_MAXA + ' anos). Tens ' + el.length + '. Abre a Academia.' };
    var rs0 = RS, res = { d: dia, j: [], g: {}, reg: [], tot: 0, w: 0 };
    try {
      seedRnd('tj|' + dia + '|' + c.id);
      var ys = yPickPref(el, null, N), bs = el.filter(function (p) { return ys.indexOf(p) < 0; }).sort(function (a, b) { return b.ca - a.ca; }).slice(0, ESC[JUN].nb || 0), excl = [];
      var avg = function (a) { return a.reduce(function (t, p) { return t + p.ca; }, 0) / a.length; }, mine = avg(ys);
      for (var g = 0; g < TJ.N; g++) {
        var oc = yOppPick(c, excl); if (oc) excl.push(oc.id);
        var oy = oc ? escList(oc.id, JUN).sort(function (a, b) { return b.ca - a.ca; }).slice(0, N) : [];
        var sa = mine + acE(c) * 0.8 + (stfAb(c, 'yth') - 8) * 0.4, sb = (oc && oy.length >= Math.min(7, N) ? avg(oy) : mine * clamp(1 + ((oc ? oc.rep : c.rep) - c.rep) / 120, 0.82, 1.22)) + (oc ? acE(oc) : 5) * 0.8;
        var r = clamp(sa / sb, 0.62, 1.5), gf = Math.min(7, poisson(1.35 * Math.pow(r, 1.7))), ga = Math.min(7, poisson(1.35 * Math.pow(1 / r, 1.7))), sc = [], as = [];
        for (var i = 0; i < gf; i++) {
          var sp = wpick(ys, ys.map(function (x) { return Y_GW[x.pos] || 1; })); sc.push(sp);
          if (rnd() < 0.7) { var rest = ys.filter(function (x) { return x !== sp; }), q = wpick(rest, rest.map(function (x) { return Y_AW[x.pos] || 1; })); if (q) as.push(q); }
        }
        var best = null, bv = -1, play = ys.slice();
        ys.forEach(function (p) {
          var gg = sc.filter(function (x) { return x === p; }).length, aa = as.filter(function (x) { return x === p; }).length;
          p._tjr = clamp(6.1 + (gf - ga) * 0.18 + gg * 0.9 + aa * 0.55 + (rnd() - 0.5) * 1.3 + (p.pos === 'GK' && ga === 0 ? 0.6 : 0), 4.5, 10); p._tjx = gg || aa ? 1 : 0;
          if (p._tjr > bv) { bv = p._tjr; best = p; }
        });
        if (best) best._tjx = 1;
        if (g % 2 === 1) play = play.concat(bs); // os suplentes jogam o 2.º e o 4.º jogo
        play.forEach(function (p) {
          var raw = 1 + (p._tjx || 0), t = tjCaps(p, dia), room = Math.min(TJ.DIA - t.dn, TJ.SEM - t.wn, TJ.MES - t.mn, TJ.CLUBE - res.tot);
          if (p.ca >= Math.min(p.pa, rarCap(p))) room = 0;
          var v = Math.max(0, Math.min(raw, room)); if (v <= 0) return;
          t.dn += v; t.wn += v; t.mn += v; res.tot += v; res.g[p.id] = (res.g[p.id] || 0) + v;
          p.ypt = Math.round(((p.ypt || 0) + v) * 10) / 10; p.ylast = v;
          var L = p.ypl || (p.ypl = []), e = L[0]; if (e && e.s === S.season && e.w === S.week && e.t === 'Torneio Jovem') e.v = Math.round((e.v + v) * 10) / 10; else { L.unshift({ s: S.season, w: S.week, v: v, t: 'Torneio Jovem' }); if (L.length > 25) L.pop(); }
          res.reg.push({ p: p.id, n: pname(p), j: g + 1, v: v });
        });
        ys.forEach(function (p) { delete p._tjr; delete p._tjx; });
        res.j.push({ o: oc ? oc.name : 'Equipa jovem', gf: gf, ga: ga, sc: sc.map(pname) });
      }
    } finally { RS = rs0; }
    res.w = res.j.filter(function (x) { return x.gf > x.ga; }).length; h.tj = res;
    msg(h, '🎓 Torneio Jovem', res.j.map(function (x) { return x.gf + '-' + x.ga + ' vs ' + x.o; }).join(' · ') + '. Os jovens ganharam <b>' + res.tot + ' pontos de evolução</b> (usa-os em Academia → Treinos).');
    return { ok: true, tot: res.tot, res: res };
  }
  // v207: Torneio Jovem AO VIVO. Os 4 jogos são jogados no servidor (functions/torneio-vivo.js: semente secreta, só decisões do treinador) e chegam aqui só como
  // «o que cada jovem fez»: pts[id] = 1 por jogar + 1 se marcou, assistiu ou foi o homem do jogo (máx. 2 por jogo). Aplicam-se os mesmos tetos do Torneio Jovem normal (por jogador, por clube, nunca acima do potencial),
  // por isso jogar ao vivo nunca dá mais pontos do que simular. O dia vem do servidor e conta uma só vez (h.tj).
  function tjAplicarVivo(hIdx, dia, jogos) {
    var h = S.humans[hIdx], c = h && S.clubs[h.club]; if (!c) return { ok: false, txt: 'Sem clube.' };
    if (typeof dia !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dia) || (h.tj && dia < h.tj.d)) return { ok: false, txt: 'Dia inválido.' };
    if (h.tj && h.tj.d === dia) return { ok: false, txt: 'Já jogaste o Torneio Jovem de hoje.' };
    if (!Array.isArray(jogos) || !jogos.length) return { ok: false, txt: 'Sem jogos.' };
    var res = { d: dia, j: [], g: {}, reg: [], tot: 0, w: 0, live: 1 };
    jogos.slice(0, TJ.N).forEach(function (jg, g) {
      Object.keys(jg.pts || {}).forEach(function (id) {
        var p = S.players[id]; if (!p || p.club !== c.id || !p.yth || p.age > YT_MAXA) return;
        var raw = Math.max(0, Math.min(2, Math.floor(Number(jg.pts[id]) || 0))), t = tjCaps(p, dia), room = Math.min(TJ.DIA - t.dn, TJ.SEM - t.wn, TJ.MES - t.mn, TJ.CLUBE - res.tot);
        if (p.ca >= Math.min(p.pa, rarCap(p))) room = 0;
        var v = Math.max(0, Math.min(raw, room)); if (v <= 0) return;
        t.dn += v; t.wn += v; t.mn += v; res.tot += v; res.g[p.id] = (res.g[p.id] || 0) + v;
        p.ypt = Math.round(((p.ypt || 0) + v) * 10) / 10; p.ylast = v;
        var L = p.ypl || (p.ypl = []), e = L[0]; if (e && e.s === S.season && e.w === S.week && e.t === 'Torneio Jovem') e.v = Math.round((e.v + v) * 10) / 10; else { L.unshift({ s: S.season, w: S.week, v: v, t: 'Torneio Jovem' }); if (L.length > 25) L.pop(); }
        res.reg.push({ p: p.id, n: pname(p), j: g + 1, v: v });
      });
      res.j.push({ o: String(jg.o || 'Equipa jovem').slice(0, 40), gf: Math.max(0, Math.min(30, jg.gf | 0)), ga: Math.max(0, Math.min(30, jg.ga | 0)), sc: [] });
    });
    res.w = res.j.filter(function (x) { return x.gf > x.ga; }).length; h.tj = res;
    msg(h, '🎓 Torneio Jovem ao vivo', res.j.map(function (x) { return x.gf + '-' + x.ga + ' vs ' + x.o; }).join(' · ') + '. Os jovens ganharam <b>' + res.tot + ' pontos de evolução</b> (usa-os em Academia → Treinos).');
    return { ok: true, tot: res.tot, res: res };
  }
  // v201 (onda 1 das atividades diárias): missões do dia de «fazer» (no lugar das de «ver»), no Modo Online. Fora do relógio: não mexem em S.week.
  // 3 por dia: sempre «2 jogos de treino» + 2 de 4 que rodam com o dia. Prémio fixo e pequeno em moedas do clube (nunca Ouro, caixas, sorteio ou XP), teto diário
  // (DM_CAP) e cada missão paga uma só vez por dia. As marcas são postas pelas próprias ações do motor (o servidor repete-as) e o dia vem do servidor (ação dmDia).
  // Valores provisórios do Pedro: ≤ 1% do saldo da divisão mais baixa por dia (saldo inicial 56.000 €); o Pedro baixou para 50 € e 150 €/dia (150/450 € dava +80% do ganho semanal de um clube pequeno); falta confirmar com o saldo e o ganho reais.
  var DM_COIN = 50, DM_CAP = 150;
  var DM = [
    { k: 'tr', ic: '🤝', t: 'Joga 2 jogos de treino', n: 2, tab: 'home', x: 'No Painel, cartão «Jogo de treino».' },
    { k: 'scout', ic: '🔭', t: 'Manda 1 olheiro procurar talentos', n: 1, tab: 'youth', x: 'Na Academia, escolhe uma cidade.' },
    { k: 'renew', ic: '📝', t: 'Renova 1 contrato', n: 1, tab: 'squad', x: 'No Plantel, abre um jogador e negoceia a renovação.' },
    { k: 'pi', ic: '🎯', t: 'Dá 1 instrução individual', n: 1, tab: 'tactics', x: 'Na Tática, muda o papel de um jogador do onze.' },
    { k: 'free', ic: '✍️', t: 'Contrata 1 jogador livre', n: 1, tab: 'transfers', x: 'No Mercado, procura jogadores sem clube.' }
  ];
  function dmPick(dia) { var o = ['scout', 'renew', 'pi', 'free'], t = 0, i; for (i = 0; i < dia.length; i++) t += dia.charCodeAt(i); return ['tr', o[t % 4], o[(t + 1 + (Math.floor(t / 4) % 3)) % 4]].filter(function (k, i, a) { return a.indexOf(k) === i; }); }
  function dmDia(hIdx, dia) { // ação: abre o dia das missões (o servidor troca sempre o dia pelo seu)
    var h = S.humans[hIdx]; if (!h) return { ok: false, txt: 'Sem treinador.' };
    if (typeof dia !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dia)) return { ok: false, txt: 'Dia inválido.' };
    if (h.dm && dia <= h.dm.d) return { ok: false, same: true, txt: '' };
    h.dm = { d: dia, l: dmPick(dia), p: {}, ok: {}, c: 0 }; return { ok: true };
  }
  function dmMark(h, k) {
    var D = h && h.dm; if (!D || D.l.indexOf(k) < 0 || D.ok[k]) return false;
    var m = DM.filter(function (x) { return x.k === k; })[0]; D.p[k] = (D.p[k] || 0) + 1; if (D.p[k] < m.n) return true;
    D.ok[k] = 1; var c = S.clubs[h.club], pay = Math.min(DM_COIN, DM_CAP - D.c);
    if (c && pay > 0) { c.bal += pay; D.c += pay; led(c, 'prize', pay); }
    msg(h, 'Missão do dia cumprida', m.t + (pay > 0 ? ': +' + money(pay) + ' para o clube.' : '.')); return true;
  }
  function dmList(h) { var D = h && h.dm; if (!D) return []; return D.l.map(function (k) { var m = DM.filter(function (x) { return x.k === k; })[0]; return { k: k, ic: m.ic, t: m.t, x: m.x, tab: m.tab, n: m.n, p: Math.min(m.n, D.p[k] || 0), done: !!D.ok[k] }; }); }
  // metas de época (resultado absoluto, nunca «subir X lugares»): avaliadas no fim da época com a tabela final. Prémio: XP pequeno e um selo (sem moedas, Ouro nem caixas).
  var MT_XP = 6;
  function mtN(c) { var n = (S.leagues[c.lg].groups[c.grp || 0] || []).length; return Math.max(1, Math.min(8, Math.floor(n / 2))); }
  var MT = [
    { k: 'top', ic: '🧭', t: function (c) { return 'Acabar a liga no top ' + mtN(c); }, f: function (c, r, pos) { return pos <= mtN(c); } },
    { k: 'win', ic: '💪', t: function () { return 'Ganhar mais de metade dos jogos da liga'; }, f: function (c, r) { return r && r.j > 0 && r.v * 2 > r.j; } },
    { k: 'def', ic: '🧱', t: function () { return 'Sofrer menos de 1 golo por jogo na liga'; }, f: function (c, r) { return r && r.j > 0 && r.gs < r.j; } }
  ];
  function mtList(h) { // estado ao vivo (a tabela da liga) + o que já foi pago nesta época
    var c = S.clubs[h.club], t = standings(c.lg, c.grp), pos = t.findIndex(function (r) { return r.id === c.id; }) + 1, r = t[pos - 1], Z = h.mt && h.mt.s === S.season ? h.mt : { ok: {} };
    return MT.map(function (m) { return { k: m.k, ic: m.ic, t: m.t(c), now: !!(r && m.f(c, r, pos)), paid: !!Z.ok[m.k], pos: pos, j: r ? r.j : 0 }; });
  }
  function mtSeasonEnd(h, c, t, pos) {
    var r = t[pos - 1], Z = h.mt = { s: S.season, ok: {} }; h.sel = h.sel || [];
    MT.forEach(function (m) { if (!m.f(c, r, pos)) return; Z.ok[m.k] = 1; h.sel.push({ s: S.season, k: m.k }); if (h.sel.length > 60) h.sel.shift(); coachXp(h, MT_XP, 'Meta de época'); });
    var n = Object.keys(Z.ok).length; if (n) msg(h, '🧭 Metas da época', 'Cumpriste ' + n + ' de ' + MT.length + ' metas da época (+' + n * MT_XP + ' XP e selo' + (n === 1 ? '' : 's') + ').');
  }
  // v203 (onda 2, peça 1): Taça do Mundo, eliminatórias entre os treinadores reais do Mundo Livre (só com S.ritmo2). Corre dentro de endWeek0, nas mesmas jornadas das 09:00/20:00
  // (sem passo extra de servidor): sorteio, 1.ª ronda 2 jornadas depois (1 dia de aviso) e uma ronda de 2 em 2 dias; entre edições 4 dias. Resultado só do jogo (xgPair + prolongamento + penaltis),
  // sem lesões, cartões, cansaço nem estatísticas: a taça nunca mexe nos jogadores. Regra do Pedro (parecer): prémio FIXO por ronda e igual para toda a gente, o maior (final) muito abaixo
  // do prémio de ganhar a liga mais baixa (~9.600 €); quem perde fica só com XP (consolação), nada de Ouro, aleatório com valor, packs ou aceleração paga; o servidor decide tudo (semente por edição e ronda).
  // Valores PROVISÓRIOS, a confirmar pelo Pedro: TM_PZ (por ronda ganha, indexado pelo nº de equipas ainda vivas), TM_XP e TM_XPC.
  var TM_PZ = { 2: 150, 4: 100, 8: 70, 16: 50, 32: 30 }, TM_XP = 2, TM_XPC = 8, TM_MIN = 4, TM_MAX = 32, TM_GAP = 8, TM_RD = 4, TM_NOME = 'Taça do Mundo';
  function tmRn(n) { return n === 2 ? 'Final' : n === 4 ? 'Meias-finais' : n === 8 ? 'Quartos de final' : n === 16 ? 'Oitavos de final' : '16-avos de final'; }
  function tmMatch(a, b, key) { // {a,b,ga,gb,et,pen,w,wo}: a e b são ids de clube
    var A = S.clubs[a], B = S.clubs[b]; seedRnd(key);
    if (A.human < 0 || B.human < 0) return { a: a, b: b, ga: 0, gb: 0, wo: 1, w: A.human >= 0 ? a : B.human >= 0 ? b : (rnd() < 0.5 ? a : b) };
    var ko = KO_; KO_ = true;
    try {
      validateLineup(A); validateLineup(B);
      var xg = xgPair(teamStrength(lineupOf(A), A.tac.form, A.tac.ment, A.tac.ins, { off: true }), teamStrength(lineupOf(B), B.tac.form, B.tac.ment, B.tac.ins, { off: true }), true), ga = poisson(xg[0]), gb = poisson(xg[1]), et = 0, pen = null, w;
      if (ga === gb) { et = 1; ga += poisson(xg[0] * 0.33); gb += poisson(xg[1] * 0.33); }
      if (ga === gb) { var pr = penalties(A, B); pen = pr.txt; w = pr.w; } else w = ga > gb ? a : b;
      return { a: a, b: b, ga: ga, gb: gb, et: et, pen: pen, w: w };
    } finally { KO_ = ko; }
  }
  function tmWeek() {
    if (!S.ritmo2) return;
    var T = S.tm || (S.tm = { ed: 0, j: 0, st: 0, next: 4, pl: {}, hist: [] }); T.j++;
    if (T.j < T.next) return;
    var rs0 = RS;
    try { if (!T.st) tmDraw(T); else tmRound(T); } finally { RS = rs0; }
  }
  function tmDraw(T) {
    var all = S.clubs.filter(function (c) { return c.human >= 0 && !c.isB; }).map(function (c) { return c.id; });
    if (all.length < TM_MIN) { T.next = T.j + TM_RD; return; }
    T.ed++; seedRnd('tm|' + T.ed);
    var n = Math.min(TM_MAX, Math.pow(2, Math.floor(Math.log(all.length) / Math.LN2)));
    all = shuffle(all).sort(function (a, b) { return (T.pl[a] || 0) - (T.pl[b] || 0); }); // quem ficou de fora da edição anterior tem prioridade
    var ent = shuffle(all.slice(0, n)), out = all.slice(n);
    ent.forEach(function (id) { T.pl[id] = T.ed; });
    T.st = 1; T.b = ent; T.res = []; T.next = T.j + 2;
    ent.forEach(function (id, i) { msg(S.humans[S.clubs[id].human], '🏆 ' + TM_NOME + ': sorteio', 'Edição ' + T.ed + ' com ' + n + ' treinadores. Primeira ronda (' + tmRn(n) + ') amanhã: <b>' + S.clubs[id].name + '</b> contra <b>' + S.clubs[ent[i ^ 1]].name + '</b>. Prémio fixo por ronda ganha; quem perde ganha XP. Joga o onze e a tática que tiveres nessa altura.'); });
    out.forEach(function (id) { msg(S.humans[S.clubs[id].human], '🏆 ' + TM_NOME, 'Esta edição tem ' + n + ' lugares e ficaste de fora. Na próxima edição tens prioridade.'); });
  }
  function tmRound(T) {
    var n = T.b.length, nx = [], res = [];
    for (var i = 0; i < n; i += 2) {
      var m = tmMatch(T.b[i], T.b[i + 1], 'tm|' + T.ed + '|' + n + '|' + T.b[i] + '|' + T.b[i + 1]); res.push(m); nx.push(m.w);
      [m.a, m.b].forEach(function (id) {
        var c = S.clubs[id], h = c.human >= 0 ? S.humans[c.human] : null; if (!h) return;
        var won = m.w === id, side = id === m.a, other = S.clubs[side ? m.b : m.a], pz = won && !m.wo ? TM_PZ[n] || 0 : 0;
        var sc = (side ? m.ga + '-' + m.gb : m.gb + '-' + m.ga) + (m.et ? ' (prolongamento)' : '') + (m.pen ? ', penáltis ' + (side ? m.pen : m.pen.split('-').reverse().join('-')) : '');
        if (pz) { c.bal += pz; led(c, 'prize', pz); }
        if (!m.wo) coachXp(h, TM_XP, TM_NOME);
        msg(h, '🏆 ' + TM_NOME + ': ' + tmRn(n), (m.wo ? (won ? other.name + ' já não tem treinador: passas por falta de comparência.' : 'Ficaste sem clube: eliminado.') : (won ? 'Vitória' : 'Derrota') + ' contra <b>' + other.name + '</b> (' + sc + ').') + (pz ? ' Prémio: <b>' + money(pz) + '</b>.' : '') + (m.wo ? '' : ' +' + TM_XP + ' XP.'));
      });
    }
    T.lr = { j: T.j, m: res.filter(function (m) { return !m.wo; }).map(function (m) { return [m.a, m.b]; }) }; // jogos desta jornada (o servidor conta-os como «negócios» entre contas para o anti-farm)
    T.res.push({ n: n, m: res.map(function (m) { return [m.a, m.b, m.ga, m.gb, m.w, m.et ? 1 : 0, m.pen || '']; }) });
    if (nx.length > 1) {
      T.b = nx; T.next = T.j + TM_RD;
      nx.forEach(function (id, k) { var c = S.clubs[id]; if (c.human >= 0) msg(S.humans[c.human], '🏆 ' + TM_NOME + ': próxima ronda', tmRn(nx.length) + ' daqui a 2 dias: <b>' + c.name + '</b> contra <b>' + S.clubs[nx[k ^ 1]].name + '</b>.'); });
      return;
    }
    var ch = S.clubs[nx[0]], fin = res[0], runner = fin.a === ch.id ? fin.b : fin.a;
    ch.hist.push({ s: S.season, t: TM_NOME }); // vitrine do clube, sem trophyXp (150 XP seria como um título de liga)
    if (ch.human >= 0) { var hh = S.humans[ch.human]; hh.trophies.push({ s: S.season, t: TM_NOME, club: ch.name }); coachXp(hh, TM_XPC, TM_NOME + ': campeão'); }
    T.hist.unshift({ ed: T.ed, s: S.season, w: ch.id, f: runner }); if (T.hist.length > 10) T.hist.pop();
    newsAll('🏆 ' + TM_NOME + ': ' + ch.name + ' é campeão!', '<b>' + ch.name + '</b> venceu a edição ' + T.ed + ' da ' + TM_NOME + ' (final contra ' + S.clubs[runner].name + ', ' + fin.ga + '-' + fin.gb + (fin.pen ? ', penáltis ' + fin.pen : '') + ').');
    T.st = 0; T.next = T.j + TM_GAP; T.b = []; T.res = [];
  }
  // dados para o ecrã: a minha ronda (adversário e quando), a edição em curso e os campeões
  function tmInfo(hIdx) {
    var T = S.tm, h = S.humans[hIdx], c = h && S.clubs[h.club]; if (!T || !c || !S.ritmo2) return null;
    var o = { on: !!T.st, ed: T.ed, hist: (T.hist || []).map(function (x) { return { ed: x.ed, s: x.s, w: S.clubs[x.w].name, f: S.clubs[x.f].name }; }), prz: TM_PZ, xp: TM_XP, next: Math.max(0, T.next - T.j) };
    if (T.st) { var i = T.b.indexOf(c.id); o.n = T.b.length; o.rn = tmRn(T.b.length); o.alive = i >= 0; if (i >= 0) o.opp = S.clubs[T.b[i ^ 1]].name; o.pz = TM_PZ[T.b.length] || 0; o.res = (T.res || []).map(function (r) { return { n: tmRn(r.n), m: r.m.map(function (m) { return { a: S.clubs[m[0]].name, b: S.clubs[m[1]].name, ga: m[2], gb: m[3], w: m[4] === m[0] ? 0 : 1, et: m[5], pen: m[6], me: m[0] === c.id || m[1] === c.id }; }) }; }); }
    return o;
  }
  // v188: arranque do Modo Online no nível 4 de treinador (Mercado, Academia e Balneário abertos à entrada; os tutoriais dessas zonas abrem na 1.ª visita).
  // Só sobe o XP até ao mínimo do nível 4: não passa por coachXp, por isso não dispara cartas de recompensa nem mensagens de nível; lvAll fica desligado.
  function mundoArranque(h) { if (!h || h.lvAll || h.ms) return false; var m = lvXp(4); if ((h.xp || 0) >= m) { h.ms = { off: 1 }; return false; } h.xp = m; h.ms = {}; h.tel = h.tel || {}; h.tel.nv4 = 1; return true; } // h.ms = missões de arranque (v189); {off:1} = já tinha nível 4+, não as vê
  function mundoMigrar() { var n = 0; S.humans.forEach(function (h) { if (mundoArranque(h)) n++; }); return n; } // treinadores do Mundo que entraram antes do nível 4 de arranque
  function mundoAdd(name, club, color) {
    var c = S.clubs[club]; if (!c || c.human >= 0 || c.isB) return false;
    c.human = S.humans.length; c.tac.auto = false; autoLineup(c);
    var h = newHuman(name, club, color || 0); S.humans.push(h); mundoArranque(h); ycInit(h); seedEsc(c); c._obj = objective(c); ensureBoard(h);
    msg(h, 'Bem-vindo ao ' + c.name + '!', 'A direção dá-te as boas-vindas. Objetivo para esta época: <b>' + objective(c).txt + '</b>. Orçamento para transferências: <b>' + money(budget(c)) + '</b>. Boa sorte, mister!');
    return true;
  }
  // v153 Modo Online (fase 3): os clientes não recebem os dados privados dos outros treinadores.
  // mundoPublico: estado do mundo com cada treinador real reduzido ao que é público (nome, clube, cor, títulos, épocas).
  // mundoPrivado/mundoSetPrivado: o registo completo de UM treinador (mensagens, vigilância, olheiros, direção, academia...), que só o próprio lê.
  function mundoPublico() {
    var real = S.humans;
    S.humans = real.map(function (h) { var s = newHuman(h.name, h.club, h.color); ensureBoard(s); s.xp = h.xp; s.trophies = h.trophies; s.seasons = h.seasons; return s; });
    try { return serialize(); } finally { S.humans = real; }
  }
  function mundoPrivado(club) { var c = S.clubs[club]; return c && c.human >= 0 ? JSON.stringify(S.humans[c.human]) : null; }
  function mundoSetPrivado(idx, str) { var h = JSON.parse(str); if (!S.humans[idx] || h.club !== S.humans[idx].club) return false; S.humans[idx] = h; ensureBoard(h); lvMigrate(h); return true; }
  function mundoDrop(club) {
    var c = S.clubs[club]; if (!c || c.human < 0) return false;
    var i = c.human; S.humans.splice(i, 1);
    S.clubs.forEach(function (x) { if (x.human > i) x.human--; });
    c.human = -1; c.tac.auto = true; autoLineup(c); S.turn = 0;
    return true;
  }
  function newHuman(name, club, color) { return { xp: 0, tut: {}, name: name, club: club, done: false, live: true, trophies: [], seasons: [], color: color, msgs: [], watch: [], ws: {}, seen: [], scout: { cn: '', pos: '', maxAge: 0 }, yres: [] }; }
  function assignHumans(humans) {
    humans.forEach(function (h, i) {
      var c = S.clubs[h.club]; c.human = i; c.tac.auto = false; autoLineup(c);
      S.humans.push(newHuman(h.name, h.club, h.color || i)); ycInit(S.humans[S.humans.length - 1]); seedEsc(c);
    });
    S.clubs.forEach(function (c) { c._obj = objective(c); });
    S.humans.forEach(function (h) {
      var c = S.clubs[h.club]; ensureBoard(h);
      msg(h, 'Bem-vindo ao ' + c.name + '!', 'A direção dá-te as boas-vindas. Objetivo para esta época: <b>' + objective(c).txt + '</b>. Orçamento para transferências: <b>' + money(budget(c)) + '</b>. Boa sorte, mister!');
    });
    return S;
  }
  function newGame(humans) { newWorld(); assignHumans(humans); rarCheck(true); S.rq61 = 1; S.f7 = 1; S.tzm = 1; return S; }

  // ---------- dinheiro ----------
  function money(v) {
    var s = v < 0 ? '-' : ''; v = Math.abs(v);
    if (v >= 1e6) return s + (v / 1e6).toFixed(v >= 1e8 ? 0 : 1).replace('.', ',') + ' M€';
    if (v >= 1e3) return s + Math.round(v / 1e3) + ' mil €';
    return s + Math.round(v) + ' €';
  }
  // v111: valor exato em euros (sem arredondar a milhares), para as contas do jogo: 5 × 1 350 € = 6 750 € (antes: 5 × 1 mil € = 7 mil €)
  function moneyX(v) {
    var s = v < 0 ? '-' : ''; v = Math.round(Math.abs(v));
    return s + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0€';
  }
  function budget(c) { return Math.max(0, Math.round(c.bal * 0.6 / 1000) * 1000); }
  function costF(c) { return c && c.human >= 0 ? 1 - evBon(c).cost : 1; } // v357: contorno «Asas»: custos do clube (ordenados, equipa técnica e manutenção) até -5%
  function wageBill(cid) { var f = costF(S.clubs[cid]), t = squad(cid).reduce(function (s, p) { return s + p.wage; }, 0) + youthOf(cid).reduce(function (s, p) { return s + p.wage; }, 0); return (f < 1 ? Math.round(t * f) : t) + staffBill(cid); }

  // ---------- mensagens ----------
  // v177: nada sobre a Academia (nem avisos de jovens, escalões ou olheiros) antes de ela estar desbloqueada (nível 3 de treinador)
  var YOUTH_MSG = /academia|Juniores|Juvenis|Iniciados|Infantis|escalõ|olheiro|Torneio de espera|Jovem em destaque|Pronto para a equipa principal|Júnior escolhido|fornada/i;
  function youthMsgBlocked(h, title) { return !!h && YOUTH_MSG.test(title) && !/^Obras concluídas/.test(title) && !featOpen(h, 'youth'); }
  var YOUTH_INTRO = 'Vê o separador <b>Academia</b> para acompanhares os escalões jovens (Juniores e, com a academia nos níveis 10, 20 e 30, Juvenis, Iniciados e Infantis), e em <b>Transferências</b> configura os olheiros, a lista de observação e os empréstimos.';
  function msg(h, title, body, extra) {
    if (youthMsgBlocked(h, title)) return null;
    var m = { id: S.nextOid++, w: S.week, s: S.season, dy: S.humans.length === 1 ? (S.dayNow || 0) : 0, t: title, b: body, read: false };
    if (extra) for (var k in extra) m[k] = extra[k];
    h.msgs = h.msgs || []; h.msgs.unshift(m);
    if (h.msgs.length > 120) h.msgs.length = 120;
    return m;
  }
  // v65: data de uma mensagem (época, semana, dia 0-5). As mensagens do fim da semana ficam com a data do dia em que aparecem
  // (m.k = época×100+semana, m.d = dia); saves antigos tinham a semana anterior em m.w, por isso m.k manda.
  function msgWhen(m) { if (m.k != null) return { s: Math.floor(m.k / 100), w: m.k % 100, d: m.d || 0 }; return { s: m.s, w: m.w, d: m.dy || 0 }; }
  function msgKey(m) { var x = msgWhen(m); return (x.s * 100 + x.w) * 10 + x.d; }
  function msgDate(m) { var x = msgWhen(m); return dayDateY(x.s, x.w, x.d); }
  function msgSort(list) { return list.slice().sort(function (a, b) { return msgKey(b) - msgKey(a) || b.id - a.id; }); }
  // v316: mensagens que mandam fazer uma coisa (descobrir raridade, responder a um pedido, abrir uma caixa…) mas que chegam espalhadas pelos dias
  // (m.k/m.d) e só aparecem depois de a coisa já estar feita. msgStale diz se a ação a que a mensagem aponta já está resolvida; msgPurge tira
  // as que ainda não chegaram (sempre) e, ao carregar um save, também as já chegadas mas por ler. Cada mensagem acionável leva a sua marca: rv, req, dil, pz, evv, ao, ctr, yl, obs, offer.
  function msgStale(h, m) {
    var p, o, i;
    if (m.rv != null) { p = S.players[m.rv]; return !p || !p.rq || p.club !== h.club; }
    if (m.req != null) return !(h.reqs || []).some(function (r) { return r.id === m.req && r.st === 'open'; });
    if (m.dil != null) return !h.dil || h.dil.id !== m.dil;
    if (m.pz != null) return !((h.pz && h.pz.q) || []).some(function (b) { return b.id === m.pz; });
    if (m.evv != null) return !((h.ev && h.ev.v) || []).some(function (v) { return v.id === m.evv; });
    if (m.ao) return !ageOuts(h.club).length;
    if (m.ctr) return !m.ctr.some(function (id) { var q = S.players[id]; return q && q.club === h.club && q.cy <= S.season; });
    if (m.yl) return !h.ylg || !Object.keys(h.ylg).length;
    if (m.obs) { p = S.players[m.obs[0]]; if (!p || p.club === h.club) return true; return m.obs[1] === 'F' ? p.club >= 0 : m.obs[1] === 'L' ? !p.listed : false; }
    if (m.offer != null) { for (i = 0; i < (S.offers || []).length; i++) if (S.offers[i].id === m.offer) { o = S.offers[i]; break; } return !!o && (o.st === 'void' || o.st === 'exp' || o.st === 'rej'); }
    return false;
  }
  function msgPurge(all, from) { // from = último dia já visto (por defeito o de hoje): o que tem m.d acima disso ainda não chegou
    var one = S.humans.length === 1, k = S.season * 100 + S.week, d = from != null ? from : dayNow(), n = 0;
    S.humans.forEach(function (h) {
      if (!h.msgs) return; var len = h.msgs.length;
      h.msgs = h.msgs.filter(function (m) { var unseen = one && m.k === k && m.d > d; if (!unseen && !(all && !m.read)) return true; return !msgStale(h, m); });
      n += len - h.msgs.length;
    });
    return n;
  }
  function msgClub(cid, title, body, extra) { var c = S.clubs[cid]; if (c && c.human >= 0) return msg(S.humans[c.human], title, body, extra); }
  function newsAll(title, body) { S.humans.forEach(function (h) { msg(h, title, body); }); }

  // ---------- objetivos da direção ----------
  function repRank(c) { // posição pela reputação (usada só para definir o objetivo da época)
    var L = S.leagues[c.lg]; var g = L.groups[c.grp].slice().sort(function (a, b) { return S.clubs[b].rep - S.clubs[a].rep; });
    return { rank: g.indexOf(c.id) + 1, n: g.length };
  }
  function leagueRank(c) { // v99: posição real na tabela (a direção avalia resultados, não a reputação)
    var t = standings(c.lg, c.grp), played = t.some(function (x) { return x.j > 0; });
    if (!played) return repRank(c);
    for (var i = 0; i < t.length; i++) if (t[i].id === c.id) return { rank: i + 1, n: t.length };
    return repRank(c);
  }
  // ---------- filtro de nomes (igual a functions/palavras.js) ----------
  var BAD_SHORT = ['puta', 'puto', 'merda', 'foda', 'fodas', 'fode', 'cona', 'cu', 'piroca', 'porra', 'nazi', 'fuck', 'shit', 'cunt', 'slut', 'whore', 'bitch', 'puta', 'mierda', 'joder', 'coño', 'cono', 'polla', 'putain', 'pute', 'merde', 'encule', 'salope', 'scheisse', 'scheiss', 'fotze', 'hure', 'wichser', 'nutte', 'arsch', 'kanake', 'nique'], BAD_LONG = ['caralho', 'paneleiro', 'cabrao', 'filhodaputa', 'filhadaputa', 'vaitefoder', 'hitler', 'nigger', 'nigga', 'faggot', 'motherfucker', 'bastard', 'retard', 'pendejo', 'cabron', 'maricon', 'hijodeputa', 'gilipollas', 'connard', 'enculer', 'bordel', 'arschloch', 'hurensohn', 'schwuchtel', 'heilhitler', 'holocaust', 'terrorist', 'pedofilo', 'pedophile', 'violador', 'estuprador'];
  var BAD_SET = {}; BAD_SHORT.forEach(function (w) { BAD_SET[w] = 1; });
  var BAD_SETC = {}; BAD_SHORT.forEach(function (w) { BAD_SETC[w.replace(/([a-z])\1+/g, '$1')] = 1; });
  var BAD_LONGC = BAD_LONG.map(function (w) { return w.replace(/([a-z])\1+/g, '$1'); }).filter(function (w) { return w.length >= 6; });
  var HOMOG = { 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'х': 'x', 'у': 'y', 'і': 'i', 'ѕ': 's', 'ј': 'j', 'к': 'k', 'м': 'm', 'н': 'h', 'т': 't', 'в': 'b', 'ο': 'o', 'α': 'a', 'ε': 'e', 'ι': 'i', 'κ': 'k', 'ν': 'v', 'ρ': 'p', 'τ': 't', 'υ': 'y', 'χ': 'x' };
  function badName(t) {
    if (/[<>]/.test(String(t == null ? '' : t))) return true; // v167: nada de HTML nos nomes
    var LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', $: 's', '@': 'a', 7: 't', '!': 'i' };
    var s = String(t || '').replace(/(^|[^\p{L}])fodé(?![\p{L}])/giu, '$1 ').toLowerCase().normalize('NFKC').replace(/\p{Cf}/gu, '').replace(/[\u0370-\u03ff\u0400-\u04ff]/g, function (c) { return HOMOG[c] || c; }).normalize('NFD').replace(/\p{M}/gu, '').replace(/[0134 57$@!]/g, function (c) { return LEET[c] || c; });
    var tk = s.split(/[^a-z]+/).filter(Boolean);
    if (tk.some(function (w) { return BAD_SET[w]; })) return true;
    var run = '', j = [];
    tk.forEach(function (w) { if (w.length === 1) run += w; else { if (run) j.push(run); run = ''; } });
    if (run) j.push(run);
    if (j.some(function (w) { return BAD_SET[w]; })) return true;
    var c = s.replace(/[^a-z]/g, '');
    if (BAD_LONG.some(function (p) { return c.indexOf(p) >= 0; })) return true;
    var cs = s.replace(/([a-z])\1+/g, '$1'); // letras repetidas
    if (cs.split(/[^a-z]+/).filter(Boolean).some(function (w) { return BAD_SETC[w]; })) return true;
    var cc = cs.replace(/[^a-z]/g, '');
    return BAD_LONGC.some(function (p) { return cc.indexOf(p) >= 0; });
  }

  function objective(c) {
    var r = repRank(c), L = S.leagues[c.lg], f = r.rank / r.n;
    var upSlots = L.up ? Math.max(1, Math.round(L.up / L.groups.length)) : 0;
    if (c.tier === 1 && r.rank <= 2) return { txt: 'Ser campeão', pos: 1 };
    if (c.tier === 1 && f <= 0.3) return { txt: 'Terminar nos 5 primeiros', pos: 5 };
    if (c.tier > 1 && r.rank <= upSlots + 1 && !c.isB) return { txt: 'Conseguir a subida de divisão', pos: upSlots };
    if (f <= 0.55) return { txt: 'Terminar na primeira metade da tabela', pos: Math.ceil(r.n / 2) };
    if (f <= 0.75) return { txt: 'Uma época tranquila a meio da tabela', pos: Math.ceil(r.n * 0.7) };
    var dnSlots = L.down ? Math.max(1, Math.round(L.down / L.groups.length)) : 0; // v101: 'down' é o total da liga, não por grupo (antes dava posição negativa nas divisões com muitos grupos)
    return { txt: 'Evitar a descida', pos: Math.max(1, r.n - dnSlots) };
  }

  // ---------- escalação ----------
  function avail(p) { return p.inj === 0 && p.sus === 0 && p.call !== S.week; }
  function injType(w) { return w <= 2 ? 'Pancada' : w <= 4 ? 'Entorse' : w <= 8 ? 'Rotura muscular' : w <= 12 ? 'Lesão no joelho' : w <= 24 ? 'Fratura' : 'Rotura de ligamentos'; }
  function eff(p, slot) { var su = suit(p.pos, slot); if (su < 0.94 && p.pos !== slot && p.pos !== 'GK' && slot !== 'GK' && secPos(p).indexOf(slot) >= 0) su = 0.94; return p.ca * su * (0.75 + 0.25 * p.fit / 100) * (0.95 + p.mor / 1000) * (p.rust > 0 ? 1 - p.rust * 0.012 : 1); }
  function posFit(p, slot) { var su = suit(p.pos, slot); if (su < 0.94 && p.pos !== slot && p.pos !== 'GK' && slot !== 'GK' && secPos(p).indexOf(slot) >= 0) su = 0.94; return su; }
  function autoLineup(c) {
    var sq = squad(c.id).filter(avail);
    var slots = FORMATIONS[c.tac.form], used = {}, xi = [];
    // ordem de preenchimento: GR primeiro, depois por escassez
    // escolha por posição: primeiro quem joga na sua posição (ou numa que também faz), o melhor para cada lugar;
    // só depois se completa com jogadores adaptados
    slots.forEach(function (s, i) { xi[i] = -1; });
    var pairs = [];
    slots.forEach(function (sl, i) { sq.forEach(function (p) { var su = posFit(p, sl); pairs.push({ i: i, p: p, su: su, v: eff(p, sl) }); }); });
    var pass = function (min, key) {
      pairs.filter(function (x) { return x.su >= min; }).sort(function (a, b) { return key(b) - key(a); }).forEach(function (x) {
        if (xi[x.i] >= 0 || used[x.p.id]) return; used[x.p.id] = 1; xi[x.i] = x.p.id;
      });
    };
    pass(0.94, function (x) { return x.v; });
    pass(0.75, function (x) { return x.v * x.su * x.su; });
    pass(0, function (x) { return x.v * Math.pow(x.su, 3); });
    var rest = sq.filter(function (p) { return !used[p.id]; }).sort(function (a, b) { return b.ca * (0.6 + 0.4 * b.fit / 100) - a.ca * (0.6 + 0.4 * a.fit / 100); });
    var subs = [], gk = rest.filter(function (p) { return p.pos === 'GK'; })[0];
    if (gk) subs.push(gk.id);
    rest.forEach(function (p) { if (subs.length < 7 && subs.indexOf(p.id) < 0) subs.push(p.id); });
    c.tac.xi = xi; c.tac.subs = subs;
  }
  function validateLineup(c) {
    // garante 11 válidos; devolve lista de jogadores substituídos
    var fixed = [], sq = squad(c.id), ids = {};
    sq.forEach(function (p) { ids[p.id] = p; });
    var xi = (c.tac.xi || []).slice(), slots = FORMATIONS[c.tac.form], used = {}, i;
    for (i = 0; i < slots.length; i++) {
      var p = ids[xi[i]];
      if (p && avail(p) && !used[p.id]) used[p.id] = 1;
      else { if (p && !avail(p)) fixed.push(pname(p) + (p.inj ? ' (lesionado)' : ' (castigado)')); xi[i] = -1; }
    }
    var subs = (c.tac.subs || []).filter(function (id) { return ids[id] && avail(ids[id]) && !used[id]; });
    for (i = 0; i < slots.length; i++) {
      if (xi[i] >= 0) continue;
      var best = null, bv = -1;
      sq.forEach(function (q) { if (used[q.id] || !avail(q)) return; var v = eff(q, slots[i]) * (subs.indexOf(q.id) >= 0 ? 1.05 : 1); if (v > bv) { bv = v; best = q; } });
      if (best) { xi[i] = best.id; used[best.id] = 1; }
    }
    c.tac.xi = xi;
    subs = subs.filter(function (id) { return !used[id]; });
    if (subs.length < 5) sq.filter(function (q) { return avail(q) && !used[q.id] && subs.indexOf(q.id) < 0; })
      .sort(function (a, b) { return b.ca - a.ca; }).forEach(function (q) { if (subs.length < 7) subs.push(q.id); });
    c.tac.subs = subs.slice(0, 9);
    return fixed;
  }

  // ---------- força da equipa ----------
  var ROLE = { HM: [.7, 1, .25], WL: [.2, .6, .9], WR: [.2, .6, .9], GK: [1.6, 0, 0], DL: [1, .3, .15], DR: [1, .3, .15], DC: [1.15, .25, .05], MC: [.45, 1, .4], ML: [.3, .75, .75], MR: [.3, .75, .75], AM: [.15, .8, .95], ST: [.05, .3, 1.15] };
  // v357: cx = { side: 'h' (em casa) | 'a' (fora), off: true } (opcional). Os bónus de contornos, selos e molduras (evBon) só contam aqui se cx.off não estiver ligado.
  function teamStrength(lineup, form, ment, ins, cx) {
    // lineup: array de {p, slot}
    var d = 0, m = 0, a = 0, lid = 0, d0 = 0, m0 = 0, a0 = 0, bn = null, f1 = null;
    lineup.forEach(function (x) { if (!f1 && x.p) f1 = x.p; }); if (f1 && !(cx && cx.off)) bn = evBon(S.clubs[f1.club], cx && cx.side);
    var pcl = null; lineup.forEach(function (x) { if (!x.p) return; var e = eff(x.p, x.slot), r = ROLE[x.slot], ri_ = 1, ra = 1; pcl = pcl || S.clubs[x.p.club];
      var pi = pcl && pcl.tac.pi && pcl.tac.pi[x.p.id]; if (pi === 'att') { ra = 1.1; ri_ = 0.9; } else if (pi === 'def') { ra = 0.9; ri_ = 1.1; }
      var P = x.p, dk = KO_ ? 0.03 * tl(P, 'dec') : 0, lv = tl(P, 'lid'); if (lv > lid) lid = lv;
      var td = e * r[0] * ri_ * (1 + 0.025 * tl(P, 'mur') + dk), tm = e * r[1] * (1 + 0.03 * tl(P, 'gen') + dk), ta = e * r[2] * ra * (1 + 0.025 * tl(P, 'vel') + 0.03 * tl(P, 'gen') + dk), fm = bn && bn.fr[P.id] ? 1 + frBon(bn.fr[P.id], x.slot) : 1;
      d += td * fm; m += tm * fm; a += ta * fm; d0 += td; m0 += tm; a0 += ta; });
    if (bn && (bn.fr_ || bn.zd || bn.za)) { // tetos: no máximo +5% por zona (contorno + selo + molduras somados)
      var zf = function (x, x0, b) { return x0 > 0 ? x0 * (1 + Math.min(BON_CAP.z / 100, x / x0 - 1 + b)) : x; };
      d = zf(d, d0, bn.zd); m = zf(m, m0, 0); a = zf(a, a0, bn.za);
    }
    var lf = 1 + 0.012 * lid; d *= lf; m *= lf; a *= lf;
    var anaF = pcl && pcl.human >= 0 ? 1 + (stfAb(pcl, 'ana') - 8) * 0.0025 : 1; d *= anaF; a *= anaF;
    if (pcl && pcl.human >= 0) { d *= 1 + skOfClub(pcl, 'tac', 'L') / 100; a *= 1 + skOfClub(pcl, 'tac', 'R') / 100; }
    if (pcl && pcl.buff) { if (pcl.buff.k === 'att') a *= 1 + pcl.buff.v; else if (pcl.buff.k === 'def') d *= 1 + pcl.buff.v; } // v153: bónus de anúncio recompensado (+10% ataque ou defesa no próximo jogo)
    var M = MENT[ment] || MENT.bal;
    var im = 1, id = 1, ia = 1; ins = ins || INS_DEF; Object.keys(INS).forEach(function (k) { var v = ins[k] == null ? 1 : ins[k]; im *= INS[k].m[v]; id *= INS[k].d[v]; ia *= INS[k].a[v]; });
    return { d: d / 6.2 * M.d * id, m: m / 4.6 * im, a: a / 4.3 * M.a * ia };
  }
  function lineupOf(c) {
    var slots = FORMATIONS[c.tac.form];
    return c.tac.xi.map(function (id, i) { return { p: S.players[id], slot: slots[i] }; });
  }
  function xgPair(sh, sa, neutral) {
    var ha = neutral ? 1 : 1.1;
    var share = sh.m / (sh.m + sa.m);
    var xh = 1.32 * Math.pow(sh.a / sa.d, 1.9) * Math.pow(2 * share, 0.9) * ha;
    var xa = 1.32 * Math.pow(sa.a / sh.d, 1.9) * Math.pow(2 * (1 - share), 0.9) / ha;
    return [xgSoft(xh), xgSoft(xa)];
  }
  // v290: rendimentos decrescentes. Antes, quem era muito mais forte chegava a 5,5 golos esperados (goleadas de 7-0 seguidas depois de subir de divisão). Agora, acima de ~1,8 golos esperados o ganho abranda e o teto é cerca de 3,6; o mais fraco nunca fica abaixo de 0,25.
  function xgSoft(x) { return x <= XG_KNEE ? Math.max(0.25, x) : XG_KNEE + (XG_MAX - XG_KNEE) * (1 - Math.exp(-(x - XG_KNEE) / (XG_MAX - XG_KNEE))); }
  var XG_KNEE = 1.8, XG_MAX = 3.6;
  // v290: com a vantagem grande a equipa que ganha tira o pé: fator sobre os golos esperados de quem já vai à frente (liga a quickSim e ao jogo ao vivo).
  function leadDamp(lead) { return lead < 3 ? 1 : lead === 3 ? 0.7 : lead === 4 ? 0.45 : 0.25; }

  // ---------- jogo rápido ----------
  function pickScorer(lineup, exclude) {
    var w = lineup.map(function (x) { if (!x.p || x.p === exclude) return 0; var f = { GK: 0.01, DC: .3, DL: .3, DR: .3, HM: .4, MC: .65, ML: .95, MR: .95, WL: 1.25, WR: 1.25, AM: 1.2, ST: 1.75 }[x.slot]; return f * attrs(x.p)[0] * (1 + 0.15 * tl(x.p, 'fin') + (KO_ ? 0.15 * tl(x.p, 'dec') : 0)); });
    return wpick(lineup, w).p;
  }
  function pickAssist(lineup, scorer) {
    if (rnd() < 0.25) return null;
    var w = lineup.map(function (x) { if (!x.p || x.p === scorer) return 0; var f = { GK: 0.02, DC: .2, DL: .6, DR: .6, HM: .7, MC: 1, ML: 1.3, MR: 1.3, WL: 1.7, WR: 1.7, AM: 1.6, ST: 1 }[x.slot]; return f * Math.pow(attrs(x.p)[1], 1.4) * (1 + 0.18 * tl(x.p, 'vis')); });
    return wpick(lineup, w).p;
  }
  function quickSim(f) {
    var H = S.clubs[f.h], A = S.clubs[f.a];
    if (H.human < 0 || !H.tac.xi.length) autoLineup(H); else validateLineup(H);
    if (A.human < 0 || !A.tac.xi.length) autoLineup(A); else validateLineup(A);
    var lh = lineupOf(H), la = lineupOf(A); KO_ = !!f.ko;
    var bo = bonOff(f), xg = xgPair(teamStrength(lh, H.tac.form, H.tac.ment, H.tac.ins, { off: bo, side: f.n ? '' : 'h' }), teamStrength(la, A.tac.form, A.tac.ment, A.tac.ins, { off: bo, side: f.n ? '' : 'a' }), f.n);
    var hasH = lh.some(function (x) { return x.p; }), hasA = la.some(function (x) { return x.p; }); // v125: sem jogadores disponíveis o clube não marca (antes dava erro)
    var gh = hasH ? poisson(xg[0]) : 0, ga = hasA ? poisson(xg[1]) : 0;
    if (Math.abs(gh - ga) >= 3) { // v290: mesma regra do jogo ao vivo, aplicada aos golos por ordem de minuto
      var gl = []; for (var q = 0; q < gh; q++) gl.push([ri(1, 90), 0]); for (q = 0; q < ga; q++) gl.push([ri(1, 90), 1]);
      gl.sort(function (a, b) { return a[0] - b[0]; }); gh = ga = 0;
      gl.forEach(function (g) { var sc = g[1] ? [ga, gh] : [gh, ga]; if (rnd() < leadDamp(sc[0] - sc[1])) { if (g[1]) ga++; else gh++; } });
    }
    var ev = [];
    for (var i = 0; i < gh; i++) { var s = pickScorer(lh); ev.push({ t: 'g', side: 0, min: ri(1, 90), p: s.id, as: (pickAssist(lh, s) || {}).id }); }
    for (i = 0; i < ga; i++) { s = pickScorer(la); ev.push({ t: 'g', side: 1, min: ri(1, 90), p: s.id, as: (pickAssist(la, s) || {}).id }); }
    [lh, la].forEach(function (L, side) {
      L.forEach(function (x) {
        if (!x.p) return;
        var r = rnd(), cf = 1 - 0.25 * tl(x.p, 'dis');
        if (r < 0.11 * cf) ev.push({ t: 'y', side: side, min: ri(5, 90), p: x.p.id });
        else if (r < 0.118 * cf) ev.push({ t: 'r', side: side, min: ri(20, 90), p: x.p.id });
        if (rnd() < 0.012 * (1 - 0.22 * tl(x.p, 'fer'))) ev.push({ t: 'i', side: side, min: ri(1, 90), p: x.p.id });
      });
    });
    ev.sort(function (a, b) { return a.min - b.min; });
    var res = { hg: gh, ag: ga, ev: ev, xi: [lh.map(function (x) { return x.p && x.p.id; }), la.map(function (x) { return x.p && x.p.id; })], subsUsed: [[], []] };
    // substituições simuladas para dar minutos
    [H, A].forEach(function (C, side) { var sb = C.tac.subs.slice(0, 3); sb.forEach(function (id) { if (rnd() < 0.8 && S.players[id] && S.players[id].pos !== 'GK') res.subsUsed[side].push(id); }); });
    return res;
  }

  // ---------- motor ao vivo ----------
  var C_ = {
    chanceH: ['{p} aparece isolado na área...', '{p} remata de fora da área...', 'Cruzamento perigoso para {p}...', '{p} tabela e entra na área...', 'Livre direto. {p} prepara-se...', '{p} recebe de costas, roda e remata...', 'Contra-ataque rápido! {p} corre para a baliza...', 'Canto. A bola sobra para {p}...'],
    goal: ['GOLO! {p} não perdoa!', 'GOOOLO! Que remate de {p}!', 'GOLO! {p} encosta para o fundo da baliza!', 'GOLO! Bola no ângulo, {p} faz a festa!', 'GOLO! {p} desvia de cabeça!'],
    save: ['Grande defesa de {k}!', '{k} voa e tira a bola!', 'Defesa segura de {k}.', '{k} evita o golo com os pés!'],
    miss: ['Ao lado!', 'Por cima da barra!', 'Ao poste!!', 'A bola sai a rasar o poste.', 'Remate fraco, sem perigo.', 'Cortado em cima da linha!'],
    filler: ['A bola circula no meio-campo.', '{t} tenta construir pelo meio.', 'Jogo muito disputado nesta fase.', '{t} tem mais bola.', 'Falta no meio-campo.', 'Pontapé de baliza.', 'O público faz-se ouvir!', '{t} pressiona alto.', 'Lançamento lateral.', 'Fora de jogo assinalado.'],
    yellow: ['Cartão amarelo para {p}.', '{p} vê o amarelo por entrada dura.'],
    red: ['CARTÃO VERMELHO! {p} é expulso!', 'Vermelho direto para {p}!'],
    inj: ['{p} está no chão, parece lesionado...', '{p} sai a coxear.']
  };
  function tpl(s, o) { return s.replace('{p}', o.p || '').replace('{k}', o.k || '').replace('{t}', o.t || ''); }
  function LiveMatch(f, sides) {
    var H = sides ? sides[0] : S.clubs[f.h], A = sides ? sides[1] : S.clubs[f.a];
    if (!sides) {
      if (H.human < 0) autoLineup(H); else validateLineup(H);
      if (A.human < 0) autoLineup(A); else validateLineup(A);
    }
    this.f = f; this.min = 0; this.score = [0, 0]; this.ev = []; this.log = [];
    this.side = [H, A];
    this.on = [lineupOf(H), lineupOf(A)];
    this.bench = [H.tac.subs.map(function (id) { return S.players[id]; }).filter(Boolean), A.tac.subs.map(function (id) { return S.players[id]; }).filter(Boolean)];
    this.ment = [H.tac.ment, A.tac.ment]; this.ins = [Object.assign({}, INS_DEF, H.tac.ins), Object.assign({}, INS_DEF, A.tac.ins)];
    this.form = [H.tac.form, A.tac.form];
    this.subsLeft = [5, 5]; this.subsUsed = [[], []]; this.played = [{}, {}];
    this.on.forEach(function (L, s) { L.forEach(function (x) { if (x.p) this.played[s][x.p.id] = 1; }, this); }, this);
    this.stop = [ri(0, 3), ri(2, 6)]; this.rt = {};
    [0, 1].forEach(function (s) { this.on[s].concat(this.bench[s].map(function (p) { return { p: p, slot: 'B' }; })).forEach(function (x) { if (x.p) this.rt[x.p.id] = 6 + clamp((x.p.ca - 60) / 400, -0.15, 0.25) + gauss() * (21 - dv(x.p, 'con')) / 70 + (this.f.ko || this.f.comp === 'CL' ? (dv(x.p, 'big') - 10) / 60 : 0); }, this); }, this);
    this.done = false; this.half = false; this.yel = {}; this.stats = { sh: [0, 0], on: [0, 0], pos: [0, 0], xg: [0, 0], big: [0, 0], px: {} }; // v322: xg/big/px só contam (nenhum sorteio novo): o resultado dos jogos não muda
    this.recalc();
    this.say(0, 'Apita o árbitro! Começa o ' + H.name + ' – ' + A.name + '.', 'k');
  }
  LiveMatch.prototype.recalc = function () {
    KO_ = !!(this.f && this.f.ko); var bo = bonOff(this.f), sh = teamStrength(this.on[0], this.form[0], this.ment[0], this.ins[0], { off: bo, side: this.f.n ? '' : 'h' }), sa = teamStrength(this.on[1], this.form[1], this.ment[1], this.ins[1], { off: bo, side: this.f.n ? '' : 'a' });
    // jogadores a menos
    var n0 = this.on[0].filter(function (x) { return x.p; }).length, n1 = this.on[1].filter(function (x) { return x.p; }).length;
    var z0 = FORMATIONS[this.form[0]].length, z1 = FORMATIONS[this.form[1]].length; n0 /= z0; n1 /= z1;
    sh.a *= n0; sh.d *= Math.pow(n0, 0.7); sh.m *= n0; sa.a *= n1; sa.d *= Math.pow(n1, 0.7); sa.m *= n1;
    this.xg = xgPair(sh, sa, this.f.n); this.share = sh.m / (sh.m + sa.m);
    if (this.f.yt) { var gm = z0 <= 5 ? 1.8 : z0 <= 7 ? 1.5 : 1; this.xg = [this.xg[0] * gm, this.xg[1] * gm]; } // futebol de 5/7: mais golos
  };
  LiveMatch.prototype.say = function (min, txt, cls, side, kind, p1, p2) { this.log.push({ m: min, t: txt, c: cls || '', s: side == null ? -1 : side, k: kind || 'x', p: p1, q: p2, h: this.curKind || undefined }); };
  LiveMatch.prototype.rate = function (p, d) { if (!p) return; var v = (this.rt[p.id] == null ? 6 : this.rt[p.id]) + d; this.rt[p.id] = Math.max(3, Math.min(10, v)); };
  LiveMatch.prototype.rateTeam = function (s, d, gkOnly) { this.on[s].forEach(function (x) { if (!x.p) return; var l = x.slot === 'GK' ? 1 : x.slot[0] === 'D' ? 0.8 : x.slot[0] === 'M' ? 0.4 : 0.15; this.rate(x.p, d * l); }, this); };
  LiveMatch.prototype.keeper = function (s) { var k = this.on[s].filter(function (x) { return x.slot === 'GK' && x.p; })[0]; return k ? k.p : (this.on[s].filter(function (x) { return x.p; })[0] || {}).p; };
  LiveMatch.prototype.step = function () {
    if (this.done) return;
    this.min++;
    var m = this.min, self = this;
    var end1 = 45 + this.stop[0], end2 = 90 + this.stop[1];
    if (!this.half && m > end1) { this.half = true; this.min = 45; this.say(45, 'Intervalo: ' + this.score[0] + '-' + this.score[1], 'k'); this.pauseReq = 'ht'; return; }
    if (this.half && m > end2) { this.finish(); return; }
    var dm = this.half ? m : m; // minuto mostrado
    for (var q = 0; q < 2; q++) if (this.score[1 - q] === 0) this.rateTeam(q, 0.0035); else if (this.score[q] > this.score[1 - q]) this.rateTeam(q, 0.002);
    var ps = this.share; this.stats.pos[0] += ps; this.stats.pos[1] += 1 - ps;
    // tempo final: equipa a perder arrisca
    for (var s = 0; s < 2; s++) {
      var x = this.xg[s] * (1 + (m > 70 && this.score[s] < this.score[1 - s] ? 0.25 : 0)) * leadDamp(this.score[s] - this.score[1 - s]);
      var pChance = x / 90 * 3.1;
      if (rnd() < pChance) this.chance(s, dm);
    }
    if (rnd() < 0.028) { var s2 = rnd() < 0.5 ? 0 : 1, L = this.on[s2].filter(function (x) { return x.p; }); var pl = wpick(L, L.map(function (x) { return Math.pow(dv(x.p, 'agg'), 1.5) * (1 - 0.25 * tl(x.p, 'dis')); })).p; this.card(s2, pl, dm); }
    if (rnd() < 0.0022) { s2 = rnd() < 0.5 ? 0 : 1; L = this.on[s2].filter(function (x) { return x.p; }); var pj = wpick(L, L.map(function (x) { return (4 + dv(x.p, 'inj')) * (1 - 0.22 * tl(x.p, 'fer')); })).p; this.injury(s2, pj, dm); }
    if (rnd() < 0.09) { var fs = rnd() < ps ? 0 : 1; this.say(dm, tpl(pick(C_.filler), { t: this.side[fs].name }), '', fs, 'fl'); }
    // IA faz substituições
    for (s = 0; s < 2; s++) if (this.side[s].human < 0 || (this.aiS && this.aiS[s])) this.aiSubs(s, dm);
  };
  var KIND_TXT = {
    pen: { pre: 'Penálti para o {t}! {p} dirige-se à marca...', goal: 'GOLO! {p} não falha da marca de penálti!', save: 'Penálti defendido por {k}!', miss: 'Penálti falhado por {p}!' },
    fk: { pre: 'Livre direto perigoso. {p} prepara-se...', goal: 'GOLO! Livre fantástico de {p}!', save: '{k} defende o livre de {p}.', miss: 'O livre de {p} passa por cima da barra.' },
    hd: { pre: 'Cruzamento para a área. {p} sobe mais alto...', goal: 'GOLO! {p} cabeceia para o fundo da baliza!', save: '{k} segura o cabeceamento de {p}.', miss: 'O cabeceamento de {p} vai ao lado.' },
    lg: { pre: '{p} arma o pé de fora da área...', goal: 'GOLO! Bomba de {p} de longe!', save: '{k} estica-se todo e defende o tiro de longe.', miss: 'O remate de longe de {p} passa a rasar o poste.' }
  };
  function takerOn(s, L, k) { var cl = L.length && L[0].p ? S.clubs[L[0].p.club] : null; var id = cl && cl.tac.sp ? cl.tac.sp[k] : -1; if (id == null || id < 0) return null; var x = L.filter(function (y) { return y.p && y.p.id === id; })[0]; return x ? x.p : null; }
  LiveMatch.prototype.chance = function (s, m) {
    var r0 = rnd(), kind = r0 < 0.045 ? 'pen' : r0 < 0.09 ? 'fk' : r0 < 0.23 ? 'hd' : r0 < 0.31 ? 'lg' : 'n', L = this.on[s], att;
    if (kind === 'pen') att = takerOn(s, L, 'pen') || pickBy(L, 'pen', function (sl) { return sl === 'GK' ? 0 : 1; });
    else if (kind === 'fk') att = takerOn(s, L, 'fk') || pickBy(L, 'fk');
    else if (kind === 'hd') att = pickBy(L, 'hed', function (sl) { return { DC: 1.4, ST: 1.3, AM: 0.8, MC: 0.8 }[sl] || 0.5; });
    else if (kind === 'lg') att = pickBy(L, 'lng', function (sl) { return { MC: 1.3, HM: 1.2, AM: 1.3, ML: 1, MR: 1, WL: 0.9, WR: 0.9, ST: 0.7 }[sl] || 0.4; });
    else att = pickScorer(L);
    if (!att) { att = pickScorer(L); kind = 'n'; } if (!att) return;
    this.curKind = kind;
    var k = this.keeper(1 - s), KT = KIND_TXT[kind], tn = this.side[s].name;
    this.stats.sh[s]++;
    this.say(m, KT ? KT.pre.replace('{p}', pname(att)).replace('{t}', tn) : tpl(pick(C_.chanceH), { p: pname(att) }), '', s, 'ch', att.id);
    var fin = attrs(att)[0], kp = k ? attrs(k)[0] : 8, pGoal;
    if (kind === 'pen') pGoal = clamp(0.74 + (dv(att, 'pen') - (k ? dv(k, 'one') : 10)) * 0.012 + 0.04 * tl(att, 'gel'), 0.45, 0.95);
    else if (kind === 'fk') pGoal = clamp(0.1 + (dv(att, 'fk') - (k ? dv(k, 'ref') : 10)) * 0.011, 0.03, 0.35);
    else if (kind === 'hd') pGoal = clamp(0.27 + (dv(att, 'hed') - (k ? dv(k, 'aer') : 10)) * 0.012, 0.08, 0.5);
    else if (kind === 'lg') pGoal = clamp(0.13 + (dv(att, 'lng') - (k ? dv(k, 'ref') : 10)) * 0.011, 0.04, 0.32);
    else pGoal = clamp(0.32 + (fin - kp) * 0.018 + (dv(att, 'cmp') - 10) * 0.004, 0.12, 0.6);
    this.stats.xg[s] += pGoal; this.stats.px[att.id] = (this.stats.px[att.id] || 0) + pGoal; if (pGoal >= 0.3) this.stats.big[s]++; // v322: golos esperados (a probabilidade que o motor já calcula)
    var r = rnd();
    if (r < pGoal) {
      this.stats.on[s]++;
      var as = kind === 'n' || kind === 'hd' ? pickAssist(L, att) : null, as_ = as; if (kind === 'hd') { var ct = takerOn(s, L, 'cor'); if (ct && ct !== att && rnd() < 0.55) as = as_ = ct; }
      this.score[s]++; this.rate(att, 1.0); if (as_) this.rate(as_, 0.6); this.rateTeam(1 - s, -0.3); this.rateTeam(s, 0.15); this.rate(k, -0.25);
      this.ev.push({ t: 'g', side: s, min: m, p: att.id, as: as ? as.id : undefined, how: kind });
      this.say(m, (KT ? KT.goal.replace('{p}', pname(att)) : tpl(pick(C_.goal), { p: pname(att) })) + (as ? ' (assistência de ' + pname(as) + ')' : '') + '  ' + this.side[0].name + ' ' + this.score[0] + '-' + this.score[1] + ' ' + this.side[1].name, 'g', s, 'g', att.id, as ? as.id : undefined);
      this.lastGoal = { side: s, min: m };
    } else if (r < pGoal + 0.38) { this.stats.on[s]++; this.say(m, KT ? KT.save.replace('{k}', k ? pname(k) : 'o guarda-redes').replace('{p}', pname(att)) : tpl(pick(C_.save), { k: k ? pname(k) : 'o guarda-redes' }), 's', 1 - s, 'sv', k ? k.id : undefined, att.id); this.rate(k, 0.35); this.rate(att, 0.05); }
    else { this.say(m, KT ? KT.miss.replace('{p}', pname(att)) : pick(C_.miss), '', s, 'ms', att.id); this.rate(att, -0.2); }
    this.curKind = null;
  };
  LiveMatch.prototype.card = function (s, p, m) {
    var red = rnd() < 0.06 || this.yel[p.id];
    if (!red) { this.yel[p.id] = 1; this.ev.push({ t: 'y', side: s, min: m, p: p.id }); this.say(m, tpl(pick(C_.yellow), { p: pname(p) }), 'y', s, 'y', p.id); this.rate(p, -0.3); return; }
    var second = !!this.yel[p.id], n = second ? 1 : ri(1, 3);
    if (second) this.say(m, 'Segundo amarelo para ' + pname(p) + '!', 'y', s, 'y', p.id);
    this.ev.push({ t: 'r', side: s, min: m, p: p.id, n: n, second: second });
    this.say(m, tpl(pick(C_.red), { p: pname(p) }) + ' Fica suspenso por ' + n + ' jogo' + (n > 1 ? 's' : '') + '.', 'r', s, 'r', p.id); this.rate(p, -1.8);
    var wasGK = false; this.on[s].forEach(function (x) { if (x.p === p) { x.p = null; if (x.slot === 'GK') wasGK = true; } });
    this.recalc();
    // v380: guarda-redes expulso: tem de haver sempre alguém na baliza (suplente GR ou um jogador de campo)
    if (wasGK) { if (this.side[s].human >= 0 && !(this.aiS && this.aiS[s])) { this.pauseReq = 'gk'; this.gkSide = s; } else this.autoGK(s, m); }
  };
  LiveMatch.prototype.gkSlot = function (s) { return this.on[s].filter(function (x) { return x.slot === 'GK'; })[0] || null; };
  LiveMatch.prototype.gkMissing = function (s) { var g = this.gkSlot(s); return !!g && !g.p; };
  // põe o jogador pid na baliza. Em campo: troca de lugar e deixa o lugar dele vazio (jogam um a menos). No banco: gasta uma substituição e sai outfieldId (ou o menos útil).
  LiveMatch.prototype.fillGK = function (s, pid, outId, m) {
    var g = this.gkSlot(s); if (!g || g.p) return false; m = m == null ? this.min : m;
    var inn = S.players[pid]; if (!inn) return false;
    var from = this.on[s].filter(function (x) { return x.p === inn; })[0];
    if (from) { g.p = inn; from.p = null; this.say(m, pname(inn) + ' vai para a baliza do ' + this.side[s].name + '.', 'k', s, 'k'); this.recalc(); return true; }
    if (this.bench[s].indexOf(inn) < 0 || this.subsLeft[s] <= 0) return false;
    var out = outId != null ? S.players[outId] : null, os = out ? this.on[s].filter(function (x) { return x.p === out && x !== g; })[0] : null;
    if (!os) { var w = null, wv = 1e9; this.on[s].forEach(function (x) { if (!x.p || x === g) return; var v = eff(x.p, x.slot); if (v < wv) { wv = v; w = x; } }); os = w; }
    if (!os) return false;
    out = os.p; g.p = inn; os.p = null; this.bench[s] = this.bench[s].filter(function (q) { return q !== inn; });
    this.subsLeft[s]--; this.subsUsed[s].push(inn.id); this.played[s][inn.id] = 1;
    this.say(m, 'Substituição no ' + this.side[s].name + ': sai ' + pname(out) + ', entra ' + pname(inn) + ' para a baliza.', 'k', s, 'sb', inn.id, out.id);
    this.recalc(); return true;
  };
  // escolha automática (computador, ou jogador que retoma o jogo sem escolher): suplente GR se houver e houver substituições; senão o jogador de campo menos útil
  LiveMatch.prototype.autoGK = function (s, m) {
    if (!this.gkMissing(s)) return false;
    var gk = this.bench[s].filter(function (q) { return q.pos === 'GK'; }).sort(function (a, b) { return b.ca - a.ca; })[0];
    if (gk && this.subsLeft[s] > 0 && this.fillGK(s, gk.id, null, m)) return true;
    var w = null, wv = 1e9; this.on[s].forEach(function (x) { if (!x.p || x.slot === 'GK') return; var v = x.p.ca * (x.slot[0] === 'D' ? 1 : x.slot[0] === 'M' ? 0.9 : 0.8); if (v < wv) { wv = v; w = x; } });
    return w ? this.fillGK(s, w.p.id, null, m) : false;
  };
  LiveMatch.prototype.injury = function (s, p, m) {
    this.ev.push({ t: 'i', side: s, min: m, p: p.id });
    this.say(m, tpl(pick(C_.inj), { p: pname(p) }), 'i', s, 'i', p.id);
    if (this.side[s].human >= 0 && !(this.aiS && this.aiS[s])) { this.pauseReq = 'inj'; this.injSide = s; this.injP = p; }
    else this.forceSub(s, p, m);
  };
  LiveMatch.prototype.forceSub = function (s, p, m) {
    var slot = null; this.on[s].forEach(function (x) { if (x.p === p) slot = x; });
    if (!slot) return;
    if (this.subsLeft[s] > 0 && this.bench[s].length) {
      var best = null, bv = -1; this.bench[s].forEach(function (q) { var v = eff(q, slot.slot); if (v > bv) { bv = v; best = q; } });
      this.sub(s, p, best, m);
    }
  };
  LiveMatch.prototype.sub = function (s, out, inn, m) {
    if (this.subsLeft[s] <= 0 || !inn) return false;
    var slot = null; this.on[s].forEach(function (x) { if (x.p === out) slot = x; });
    if (!slot) return false;
    var gs = this.gkSlot(s); if (gs && !gs.p && slot !== gs && inn.pos === 'GK') { gs.p = inn; slot.p = null; } else // v380: suplente GR entra direto para a baliza vazia
    slot.p = inn; this.bench[s] = this.bench[s].filter(function (q) { return q !== inn; });
    this.subsLeft[s]--; this.subsUsed[s].push(inn.id); this.played[s][inn.id] = 1;
    this.say(m, 'Substituição no ' + this.side[s].name + ': sai ' + pname(out) + ', entra ' + pname(inn) + '.', 'k', s, 'sb', inn.id, out.id);
    this.recalc(); return true;
  };
  LiveMatch.prototype.aiSubs = function (s, m) {
    if (this.gkMissing(s)) this.autoGK(s, m);
    if (this.subsLeft[s] <= 0) return;
    if ((m === 60 || m === 70 || m === 80) && rnd() < 0.7) {
      var on = this.on[s].filter(function (x) { return x.p && x.slot !== 'GK'; });
      if (!on.length) return;
      var worst = on.sort(function (a, b) { return eff(a.p, a.slot) - eff(b.p, b.slot); })[0];
      var best = null, bv = -1; this.bench[s].forEach(function (q) { if (q.pos === 'GK') return; var v = eff(q, worst.slot); if (v > bv) { bv = v; best = q; } });
      if (best) this.sub(s, worst.p, best, m);
    }
  };
  LiveMatch.prototype.advice = function (s) {
    var c = this.side[s], m = this.min, A = this.adv = this.adv || [{ last: 0, n: 0 }, { last: 0, n: 0 }], st = A[s], self = this;
    if (m < 22 || m - st.last < 9 || st.n >= 5 || this.half && m >= 45 && m < 47 || this.done) return null;
    var ab = stfAb(c, 'ass'); if (rnd() > 0.3 + ab * 0.03) return null;
    var pitch = this.on[s].filter(function (x) { return x.p; });
    var mk = function (o) { o.key = o.t + (o.k || '') + (o.v != null ? o.v : '') + (o.out || ''); if (self.advNo && self.advNo[s + o.key]) return null; if (o.t !== 'sub' && m > 87) return null; st.last = m; st.n++; o.s = s; o.ab = ab; return o; };
    if (this.subsLeft[s] > 0 && this.bench[s].length && m >= 46) {
      var cands = [];
      pitch.forEach(function (x) {
        var p = x.p, why = null, pr = 0, r = self.rt[p.id] == null ? 6 : self.rt[p.id];
        if (self.yel[p.id] && m >= 50 && x.slot !== 'GK') { why = pname(p) + ' já tem cartão amarelo e arrisca a expulsão.'; pr = 3; }
        else if (r < 5.8 && x.slot !== 'GK') { why = pname(p) + ' está a ter uma exibição fraca (nota ' + r.toFixed(1) + ').'; pr = 2 + (5.8 - r); }
        else if (p.fit < 80 && m >= 58 && x.slot !== 'GK') { why = pname(p) + ' entrou no jogo cansado (forma ' + Math.round(p.fit) + '%) e já se nota.'; pr = 1.5; }
        if (!why) return;
        var best = null, bv = -1; self.bench[s].forEach(function (q) { if (q.pos === 'GK') return; var v = eff(q, x.slot); if (v > bv) { bv = v; best = q; } });
        if (best && bv >= eff(p, x.slot) - 7) cands.push({ pr: pr, out: p, inn: best, why: why });
      });
      if (cands.length) { cands.sort(function (a, b) { return b.pr - a.pr; }); var cd = cands[0]; return mk({ t: 'sub', out: cd.out.id, inn: cd.inn.id, title: 'Substituição: sai ' + pname(cd.out) + ', entra ' + pname(cd.inn), why: cd.why + ' ' + pname(cd.inn) + ' (' + cd.inn.pos + ') é a melhor opção do banco para esta posição.' }); }
    }
    var diff = this.score[s] - this.score[1 - s], ins = this.ins[s], left = Math.max(1, 90 - m), tot = this.stats.pos[0] + this.stats.pos[1] || 1, share = this.stats.pos[s] / tot;
    if (diff < 0 && m >= 58) {
      if (this.ment[s] !== 'att') return mk({ t: 'ment', v: 'att', title: 'Mentalidade ofensiva', why: 'Estamos a perder por ' + (-diff) + ' e faltam cerca de ' + left + ' minutos. Convém arriscar mais para chegar ao empate.' });
      if (ins.press < 2) return mk({ t: 'ins', k: 'press', v: 2, title: 'Pressão alta', why: 'Continuamos atrás no marcador. Pressionar mais alto pode forçar erros e dar-nos a bola mais perto da baliza.' });
      if (ins.tempo < 2) return mk({ t: 'ins', k: 'tempo', v: 2, title: 'Ritmo rápido', why: 'Faltam ' + left + ' minutos e precisamos de mais velocidade na circulação para criar perigo.' });
    }
    if (diff > 0 && m >= 72) {
      if (this.ment[s] !== 'def') return mk({ t: 'ment', v: 'def', title: 'Mentalidade defensiva', why: 'Estamos na frente e faltam ' + left + ' minutos. Vale a pena proteger o resultado e reduzir riscos.' });
      if (ins.tempo > 0) return mk({ t: 'ins', k: 'tempo', v: 0, title: 'Ritmo lento', why: 'Para gerir a vantagem, jogar mais pausado gasta tempo ao adversário.' });
    }
    if (this.stats.on[1 - s] >= this.stats.on[s] + 3 && m >= 30 && ins.line > 0) return mk({ t: 'ins', k: 'line', v: ins.line - 1, title: 'Linha defensiva mais recuada', why: 'O adversário tem ' + this.stats.on[1 - s] + ' remates enquadrados contra ' + this.stats.on[s] + ' nossos. A defesa está exposta nas costas.' });
    if (share < 0.4 && m >= 35 && ins.pass > 0) return mk({ t: 'ins', k: 'pass', v: 0, title: 'Passe curto', why: 'Só temos ' + Math.round(share * 100) + '% de posse. Com passe curto retemos mais a bola e saímos melhor a jogar.' });
    if (diff === 0 && m >= 78 && this.ment[s] === 'bal') return mk({ t: 'ment', v: 'att', title: 'Mentalidade ofensiva', why: 'Empate a poucos minutos do fim. Um pequeno risco pode render os três pontos.' });
    return null;
  };
  LiveMatch.prototype.applyAdvice = function (a) {
    if (!a) return false; var s = a.s;
    if (a.t === 'sub') return this.sub(s, S.players[a.out], S.players[a.inn], this.min);
    if (a.t === 'ment') { this.setMent(s, a.v); return true; }
    if (a.t === 'ins') { this.setIns(s, a.k, a.v); return true; }
    return false;
  };
  LiveMatch.prototype.setIns = function (s, k, v) {
    if (!INS[k] || this.ins[s][k] === v) return; this.ins[s][k] = v; this.recalc();
    this.say(this.min, this.side[s].name + ': ' + INS[k].n.toLowerCase() + ' passa a ' + INS[k].o[v].toLowerCase() + '.', 'k');
  };
  LiveMatch.prototype.setMent = function (s, ment) { this.ment[s] = ment; this.recalc(); this.say(this.min, this.side[s].name + ' muda para mentalidade ' + MENT[ment].n.toLowerCase() + '.', 'k'); };
  LiveMatch.prototype.setForm = function (s, form) {
    var slots = FORMATIONS[form], cur = this.on[s].filter(function (x) { return x.p; }).map(function (x) { return x.p; });
    var used = {}, nl = [];
    slots.forEach(function (sl, i) {
      var best = null, bv = -1; cur.forEach(function (p) { if (used[p.id]) return; var v = eff(p, sl); if (v > bv) { bv = v; best = p; } });
      if (best) used[best.id] = 1; nl.push({ p: best, slot: sl });
    });
    this.on[s] = nl; this.form[s] = form; this.recalc();
    this.say(this.min, this.side[s].name + ' passa a jogar em ' + form + '.', 'k');
  };
  LiveMatch.prototype.finish = function () {
    this.done = true;
    var f = this.f, bm = null;
    [0, 1].forEach(function (s) { this.played[s] && Object.keys(this.played[s]).forEach(function (id) { var v = (this.rt[id] == null ? 6 : this.rt[id]) + (this.score[s] > this.score[1 - s] ? 0.15 : 0); if (!bm || v > bm.v) bm = { id: +id, v: v, s: s }; }, this); }, this);
    this.say(this.min, 'Fim do jogo! ' + this.side[0].name + ' ' + this.score[0] + '-' + this.score[1] + ' ' + this.side[1].name, 'k');
    if (bm && S.players[bm.id]) this.say(this.min, '👑 Homem do jogo: ' + pname(S.players[bm.id]) + ' (' + this.side[bm.s].name + '), nota ' + (this.rt[bm.id] || 6).toFixed(1) + '.', 'k', bm.s, 'x');
    if (f.ko && this.score[0] === this.score[1]) {
      var pw = penalties(this.side[0], this.side[1]);
      this.pens = pw;
      this.say(this.min, 'Desempate por penáltis: ' + pw.txt + '. Passa o ' + (pw.w === this.side[0].id ? this.side[0] : this.side[1]).name + '!', 'g');
    }
  };
  LiveMatch.prototype.result = function () {
    var self = this;
    return { hg: this.score[0], ag: this.score[1], ev: this.ev, pens: this.pens,
      xi: [0, 1].map(function (s) { return Object.keys(self.played[s]).map(Number); }), subsUsed: [[], []], live: true, stats: this.stats, rt: this.rt };
  };
  function penalties(H, A) {
    var a = 0, b = 0, i;
    var gb = function (C) { var t = 0; ((C.tac && C.tac.xi) || []).forEach(function (id) { t += tl(S.players[id], 'gel'); }); return Math.min(0.06, t * 0.015); }, pa = 0.76 + gb(H), pb = 0.76 + gb(A);
    for (i = 0; i < 5; i++) { if (rnd() < pa) a++; if (rnd() < pb) b++; }
    while (a === b) { if (rnd() < pa - 0.01) a++; if (rnd() < pb - 0.01) b++; }
    return { w: a > b ? H.id : A.id, txt: a + '-' + b };
  }

  // ---------- aplicar resultado ----------


  // ---------- estádio, instalações e bilhetes ----------
  var FAC = {
    sl: { n: 'Estádio e conforto', k: 1.5, d: 'Mais hospitalidade e adeptos dispostos a pagar mais.' },
    tr: { n: 'Centro de treino', k: 1.0, d: 'Os jogadores evoluem mais depressa e recuperam melhor.' },
    ac: { n: 'Academia', k: 1.2, d: 'Mais e melhores jovens todos os anos.' },
    md: { n: 'Departamento médico', k: 0.9, d: 'Lesões mais curtas e recuperação mais rápida.' },
    sc: { n: 'Olheiros', k: 0.8, d: 'Relatórios melhores e avaliações mais exatas.' },
    mk: { n: 'Marketing e comercial', k: 1.0, d: 'Mais merchandising e patrocínios por jogo.' }
  };
  var FAC_KEYS = ['sl', 'tr', 'ac', 'md', 'sc', 'mk'];
  function facBase(c, k) { if (S && S.fac1) return 1; return clamp(Math.round(c.rep / (k === 'sc' ? 7 : 6)) + 1, 1, 20); }
  function ensureFac(c) {
    FAC_KEYS.forEach(function (k) { if (c[k] == null) c[k] = facBase(c, k); });
    if (c.hype == null) c.hype = 1; if (c.tix == null) c.tix = 1; if (c.cap0 == null) c.cap0 = c.cap; if (!c.proj) c.proj = [];
    if (!c.city && DATA_.cities && DATA_.cities[c.name]) c.city = DATA_.cities[c.name];
    if (!c.stad) c.stad = (DATA_.stadiums && DATA_.stadiums[c.name]) || ('Estádio ' + (c.isB ? 'Anexo' : 'do ' + c.name));
  }
  function facIndex(c) { var t = 0; FAC_KEYS.forEach(function (k) { t += (c[k] || 1) - facBase(c, k); }); return t / FAC_KEYS.length; }
  function facMult(c) { return clamp(1 + facIndex(c) * 0.04, 0.85, 1.7); }
  function upkeep(c) { var t = 0; FAC_KEYS.forEach(function (k) { t += Math.max(0, c[k] - facBase(c, k)); }); return Math.round(t * c.tv * 0.0035 * costF(c)); }
  // v245: a partir do nível 10 o preço sobe muito mais depressa (×1,25 extra por nível: 10→11 ×1,25; 15→16 ×3,8; 19→20 ×9,3)
  function facCost(c, k) { if (k === 'sc') return upgradeCost(c, 'sc'); /* v339: olheiros mantêm o preço antigo (Pedro) */ return Math.max(20000, Math.round(c.tv * 18 * FAC[k].k * Math.pow(1.17, c[k] - 5) * (c[k] >= 10 ? Math.pow(1.25, c[k] - 9) : 1) / 1000) * 1000); }
  function facWeeks(c, k) { if (k === 'sc') return clamp(Math.round(4 + 0.4 * c.sc), 4, 12) * RT(); /* v339: 4 semanas + 0,4 por nível (4 a 12) */ return (8 + Math.round(c[k] * 0.8)) * RT(); }
  function expandCost(c, pct) { var seats = Math.round(c.cap * pct / 100); return { seats: seats, cost: Math.round(seats * (1100 * DATA_.countries[c.c].coef + 0.06 * c.cap) / 1000) * 1000, wk: (10 + Math.round(pct / 2)) * RT() }; }
  function busy(c, k) { return c.proj.some(function (p) { return p.k === k; }); }
  function facUpgrade(hIdx, k) {
    var c = S.clubs[S.humans[hIdx].club]; ensureFac(c);
    if (!FAC[k] || c[k] >= (k === 'ac' ? AC_MAX : 20)) return { err: 'Já está no nível máximo.' };
    if (busy(c, k)) return { err: 'Já há uma obra em curso nesta área.' };
    var cost = facCost(c, k); if (c.bal < cost) return { err: 'O saldo não chega: custa ' + money(cost) + '.' };
    c.bal -= cost; var wk = facWeeks(c, k); c.proj.push({ k: k, to: c[k] + 1, wl: wk, w0: wk, cost: cost });
    return { ok: 1, cost: cost, wk: wk };
  }
  // v52: o limite do estádio deixa de ser fixo em 2,4× a capacidade inicial. Cresce com a reputação do clube
  // (um clube que sobe de divisão pode ter um estádio à altura) e com a compra de terreno e licenças (até 4 vezes, +25% cada).
  var LIC_MAX = 4;
  function stadMax(c) { ensureFac(c); var base = Math.max(c.cap0 * 2.4, 12 * c.rep * c.rep); return Math.round(base * (1 + 0.25 * (c.lic || 0)) / 100) * 100; }
  function stadRoom(c) { return Math.max(0, stadMax(c) - c.cap); }
  function expandPlan(c, pct) { var E = expandCost(c, pct), room = stadRoom(c); if (E.seats <= room) return E; if (room < 100) return null; var p = room / c.cap * 100; E = expandCost(c, p); E.seats = room; E.pct = p; E.last = 1; return E; }
  function licCost(c) { ensureFac(c); return Math.max(50000, Math.round(c.tv * 40 * Math.pow(1.5, c.lic || 0) / 1000) * 1000); }
  function licWeeks(c) { return (12 + 4 * (c.lic || 0)) * RT(); }
  function stadExpand(hIdx, pct) {
    var c = S.clubs[S.humans[hIdx].club]; ensureFac(c);
    if (busy(c, 'cap')) return { err: 'Já há uma obra no estádio.' };
    var E = expandPlan(c, pct);
    if (!E) return { err: 'O estádio já está no limite do terreno e das licenças (' + stadMax(c).toLocaleString('pt-PT') + ' lugares). Compra mais terreno e licenças ou sobe a reputação do clube.' };
    if (c.bal < E.cost) return { err: 'O saldo não chega: custa ' + money(E.cost) + '.' };
    c.bal -= E.cost; c.proj.push({ k: 'cap', seats: E.seats, wl: E.wk, w0: E.wk, cost: E.cost }); return { ok: 1, cost: E.cost, wk: E.wk, seats: E.seats };
  }
  function buyLic(hIdx) {
    var c = S.clubs[S.humans[hIdx].club]; ensureFac(c);
    if ((c.lic || 0) >= LIC_MAX) return { err: 'Já não há mais terreno disponível à volta do estádio.' };
    if (busy(c, 'lic')) return { err: 'O processo de licenciamento já está em curso.' };
    var cost = licCost(c); if (c.bal < cost) return { err: 'O saldo não chega: custa ' + money(cost) + '.' };
    c.bal -= cost; var wk = licWeeks(c); c.proj.push({ k: 'lic', to: (c.lic || 0) + 1, wl: wk, w0: wk, cost: cost }); return { ok: 1, cost: cost, wk: wk };
  }
  function setTix(hIdx, v) { var c = S.clubs[S.humans[hIdx].club]; ensureFac(c); c.tix = clamp(Math.round(v * 20) / 20, 0.5, 2.2); return c.tix; }
  // v148: bilhete mais barato, e tanto mais quanto maior o clube (rep 20 → ×0,78, rep 60 → ×0,65, rep 100 → ×0,52)
  function gateK(c) { return clamp(0.85 - c.rep / 300, 0.45, 0.8); }
  function basePrice(c, mult) { return Math.round((4 + c.rep * 0.3) * DATA_.countries[c.c].coef * (mult || 1) * gateK(c) * 100) / 100; }
  function demand(c, tix) { ensureFac(c); var f0 = Math.min(1.15, 0.3 + c.rep / 130); return f0 * c.hype * (1 + (c.sl - facBase(c, 'sl')) * 0.012) * Math.pow(tix, -1.6); }
  function gatePreview(c, tix, mult) { var dm = demand(c, tix), att = Math.min(c.cap, Math.round(c.cap * dm)), price = Math.round(basePrice(c, mult) * tix * 100) / 100; return { dm: dm, att: att, price: price, rev: Math.round(att * price), full: dm >= 1 }; }
  function tixBest(c) { var f0 = demand(c, 1); return clamp(Math.round(Math.pow(f0, 1 / 1.6) * 20) / 20, 0.5, 2.2); }
  function projDone(h, c, p) {
    if (p.k === 'lic') { c.lic = p.to; msg(h, 'Terreno e licenças aprovados', 'A câmara aprovou a ampliação do terreno do ' + c.stad + '. O estádio pode agora chegar aos <b>' + stadMax(c).toLocaleString('pt-PT') + ' lugares</b>.'); }
    else if (p.k === 'cap') { c.cap += p.seats; msg(h, 'Obras concluídas: estádio ampliado', 'O ' + c.stad + ' ganhou <b>' + p.seats.toLocaleString('pt-PT') + ' lugares</b> e passa a ter ' + c.cap.toLocaleString('pt-PT') + '.'); }
    else { c[p.k] = p.to; var oe = p.k === 'ac' ? escOpened(c) : null; msg(h, 'Obras concluídas: ' + FAC[p.k].n, FAC[p.k].n + ' sobe para o <b>nível ' + p.to + '</b>. ' + FAC[p.k].d + (oe ? ' Abriu o escalão de <b>' + oe.n + '</b> (' + oe.a0 + '-' + oe.a1 + ' anos) e chegaram os primeiros jovens.' : '')); }
  }
  function projWeek() {
    S.humans.forEach(function (h) {
      var c = S.clubs[h.club]; if (!c.proj) return;
      c.proj = c.proj.filter(function (p) {
        p.wl--; if (p.wl > 1e-6) return true;
        projDone(h, c, p);
        return false;
      });
    });
  }
  // ---------- v65: tempo das obras em dias e Relógios da Construção ----------
  // Uma semana do jogo tem 6 dias (seg-sáb). p.wl = semanas que faltam (pode ter frações depois de um relógio de 1 dia);
  // p.w0 = duração total. Com 1 treinador, os dias avançam (S.dayNow) e uma obra com frações acaba no dia certo (setDay).
  var WEEK_DAYS = 6;
  var CLK = { cd: { wk: 1 / 6, t: '1 dia' }, c5: { wk: 5 / 6, t: '5 dias' }, cw: { wk: 1, t: '1 semana' }, cm: { wk: 4, t: '1 mês (4 semanas)' } }, CLK_KEYS = ['cd', 'c5', 'cw', 'cm'];
  function dayNow() { return S.humans.length === 1 ? (S.dayNow || 0) : 0; }
  function projName(p) { return p.k === 'lic' ? 'Terreno e licenças' : p.k === 'cap' ? 'Ampliação do estádio' : FAC[p.k] ? FAC[p.k].n : p.k; }
  function projTotal(c, p) {
    var t = p.w0;
    if (!(t > 0)) t = FAC[p.k] ? 8 + Math.round((p.to - 1) * 0.8) : p.k === 'lic' ? 12 + 4 * ((p.to || 1) - 1) : 10 + Math.round((p.seats || 0) / Math.max(1, c.cap) * 50);
    return Math.max(t, p.wl);
  }
  function projLeftDays(p) { return Math.max(0, Math.ceil(p.wl * WEEK_DAYS - dayNow() - 1e-6)); }
  function projInfo(c, p) {
    var tot = projTotal(c, p) * WEEK_DAYS, left = projLeftDays(p), abs = (S.week - 1) * WEEK_DAYS + dayNow() + left, endW = Math.floor(abs / WEEK_DAYS) + 1;
    return { k: p.k, n: projName(p), to: p.to, seats: p.seats, left: left, tot: Math.round(tot), pct: clamp(1 - left / Math.max(1, tot), 0, 1), end: endW <= SEASON_WEEKS ? dayDateY(S.season, endW, abs % WEEK_DAYS) : null };
  }
  function projOf(c, k) { ensureFac(c); return c.proj.filter(function (p) { return p.k === k; })[0] || null; }
  function setDay(d) {
    var prevD = S.dayNow || 0; S.dayNow = d || 0; if (S.humans.length !== 1) return;
    msgPurge(false, prevD); // v316: as mensagens que chegam hoje (ou nos dias saltados) só chegam se a coisa ainda estiver por fazer
    ageSweep(); // v81: aniversários no dia certo
    var h = S.humans[0], c = S.clubs[h.club]; if (!c || !c.proj) return;
    c.proj = c.proj.filter(function (p) { if (p.wl * WEEK_DAYS - S.dayNow > 1e-6) return true; projDone(h, c, p); return false; });
  }
  function invClk(hIdx, ck, k) {
    var h = S.humans[hIdx], inv = invOf(h), c = S.clubs[h.club], C = CLK[ck]; ensureFac(c);
    if (!C) return { ok: false, txt: 'Relógio inválido.' };
    if (!(inv[ck] >= 1)) return { ok: false, txt: 'Não tens ' + RW_IT[ck].n + '.' };
    var p = projOf(c, k); if (!p) return { ok: false, txt: 'Não há obras em curso nesse edifício.' };
    inv[ck]--; p.wl = Math.round((p.wl - C.wk * RT()) * 1e6) / 1e6; p.clk = (p.clk || 0) + 1;
    if (p.wl * WEEK_DAYS - dayNow() <= 1e-6) { c.proj = c.proj.filter(function (x) { return x !== p; }); projDone(h, c, p); return { ok: true, done: 1, txt: '⏱️ ' + projName(p) + ': obra concluída!' }; }
    return { ok: true, txt: '⏱️ ' + projName(p) + ': menos ' + C.t + ' de obras. Faltam ' + projLeftDays(p) + ' dia' + (projLeftDays(p) === 1 ? '' : 's') + '.' };
  }

  // ---------- v230: dias bancados (ideia 2 do CALENDARIO-NAO-ABORRECER.md, só Mundo Livre) ----------
  // Cada jornada que passa o treinador ganha 1 «dia bancado» (máx. BANCO.max, h.bk). Gasta-o para adiantar UMA obra do próprio clube em BANCO.day semanas de jogo (1 dia de jogo = 1/6 de semana, ~2 h reais).
  // Nunca mexe na liga nem nos outros treinadores. Não se compra: sem Ouro e sem anúncios. O saldo vive no estado do mundo e as ações repetem-se no servidor, por isso o servidor valida o saldo.
  var BANCO = { max: 4, day: 1 / 6 };
  function bancoWeek() { if (!S.ritmo2) return; S.humans.forEach(function (h) { h.bk = Math.min(BANCO.max, (h.bk || 0) + 1); }); }
  function bancoDia(hIdx, k) {
    var h = S.humans[hIdx], c = h && S.clubs[h.club]; if (!c) return { ok: false, txt: 'Sem clube.' };
    if (!S.ritmo2) return { ok: false, txt: 'Os dias bancados só existem no Mundo Livre.' };
    if (!((h.bk || 0) >= 1)) return { ok: false, txt: 'Não tens dias bancados. Ganhas 1 por jornada (máx. ' + BANCO.max + ').' };
    var p = projOf(c, k); if (!p) return { ok: false, txt: 'Não há obras em curso nesse edifício.' };
    h.bk--; p.wl = Math.round((p.wl - BANCO.day) * 1e6) / 1e6; p.bnk = (p.bnk || 0) + 1;
    if (p.wl * WEEK_DAYS - dayNow() <= 1e-6) { c.proj = c.proj.filter(function (x) { return x !== p; }); projDone(h, c, p); return { ok: true, done: 1, txt: '⏩ ' + projName(p) + ': obra concluída!' }; }
    return { ok: true, txt: '⏩ ' + projName(p) + ': adiantaste 1 dia. Faltam ' + projLeftDays(p) + ' dia' + (projLeftDays(p) === 1 ? '' : 's') + '.' };
  }

  // ---------- v231: faixas em paralelo (ideia 3 do CALENDARIO-NAO-ABORRECER.md, só Mundo Livre) ----------
  // Além das obras, cada treinador tem FX_SLOTS faixas (h.fx) para tarefas curtas que acabam nas jornadas (1 ou 2 jornadas, 12 a 24 h). Escolher o que pôr em cada faixa é a decisão.
  // Grátis, sem Ouro nem aceleração paga. O estado vive no mundo e as ações repetem-se no servidor (1.º parâmetro hIdx).
  var FX_SLOTS = 2, FX = {
    tr: { n: 'Treino de recuperação', ic: '🩹', wk: 2, d: 'Os lesionados do clube recuperam 1 semana e a equipa ganha 6 de condição.' },
    mo: { n: 'Conversa com o balneário', ic: '🗣️', wk: 1, d: 'A moral da equipa sobe um pouco.' },
    ol: { n: 'Missão de olheiros', ic: '🔭', wk: 4, d: 'Os olheiros trazem um relatório extra, nas Mensagens.' }
  };
  function fxList(h) { if (!h.fx) h.fx = []; return h.fx; }
  function faixaIniciar(hIdx, k) {
    var h = S.humans[hIdx]; if (!h) return { ok: false, txt: 'Sem treinador.' };
    if (!S.ritmo2) return { ok: false, txt: 'As faixas só existem no Mundo Livre.' };
    if (typeof k !== 'string' || !Object.prototype.hasOwnProperty.call(FX, k)) return { ok: false, txt: 'Tarefa inválida.' };
    var L = fxList(h); if (L.length >= FX_SLOTS) return { ok: false, txt: 'As ' + FX_SLOTS + ' faixas estão ocupadas.' };
    if (L.some(function (x) { return x.k === k; })) return { ok: false, txt: 'Essa tarefa já está em curso.' };
    L.push({ k: k, wl: FX[k].wk, w0: FX[k].wk }); return { ok: true, txt: FX[k].ic + ' ' + FX[k].n + ' começou: acaba daqui a ' + FX[k].wk + (FX[k].wk === 1 ? ' jornada.' : ' jornadas.') };
  }
  function faixaCancelar(hIdx, i) {
    var h = S.humans[hIdx], L = h && fxList(h); i = Math.floor(Number(i)); if (!L || !(i >= 0 && i < L.length)) return { ok: false, txt: 'Faixa inválida.' };
    L.splice(i, 1); return { ok: true, txt: 'Tarefa cancelada.' };
  }
  function faixaDone(h, c, k) {
    var sq = squad(c.id);
    if (k === 'tr') { sq.forEach(function (p) { if (p.inj > 1) p.inj--; p.fit = Math.min(100, p.fit + 6); }); msg(h, '🩹 Treino de recuperação concluído', 'Os lesionados recuperaram 1 semana e a equipa ganhou condição.'); }
    else if (k === 'mo') { sq.forEach(function (p) { p.mor = Math.min(100, p.mor + 3); }); msg(h, '🗣️ Conversa com o balneário concluída', 'A moral da equipa subiu um pouco.'); }
    else if (k === 'ol') { scoutWeek(S.humans.indexOf(h)); msg(h, '🔭 Missão de olheiros concluída', 'Os olheiros trouxeram um relatório extra (ver acima nas Mensagens).'); }
  }
  function faixaWeek() {
    if (!S.ritmo2) return;
    S.humans.forEach(function (h) {
      var c = S.clubs[h.club]; if (!h.fx || !c) return;
      h.fx = h.fx.filter(function (x) { x.wl--; if (x.wl > 1e-6) return true; faixaDone(h, c, x.k); return false; });
    });
  }

  // ---------- v233: dilemas com prazo (ideia 5 do CALENDARIO-NAO-ABORRECER.md, só Mundo Livre) ----------
  // Até 1 dilema aberto por treinador. Chega numa jornada (60%), dura DIL_WK jornada(s) e, se não responderes, aplica-se o efeito de «ignorar». Só moral e condição, valores pequenos; sem dinheiro, sem Ouro.
  var DIL_WK = 2, DIL_P = 0.6, mor = function (p, v) { p.mor = clamp(p.mor + v, 0, 100); }, DIL = {
    tit: { ic: '🧑‍💼', t: function (n) { return n + ' exige ser titular'; }, x: function (n) { return n + ' diz que merece jogar mais e pede uma resposta.'; },
      o: [{ n: 'Prometer minutos', r: 'moral dele +6, mas −2 ao titular da posição', f: function (p, T) { mor(p, 6); var t = T.filter(function (q) { return q.id !== p.id && q.pos === p.pos; }).sort(function (a, b) { return b.ca - a.ca; })[0]; if (t) mor(t, -2); } }, { n: 'Dizer que tem de ganhar o lugar', r: 'moral dele −2', f: function (p) { mor(p, -2); } }], ig: { r: 'moral dele −3', f: function (p) { mor(p, -3); } } },
    fol: { ic: '🛌', t: function () { return 'Os jogadores pedem folga'; }, x: function () { return 'O plantel pede um dia de descanso.'; },
      o: [{ n: 'Dar folga', r: 'condição +6, moral −1 (perdem o ritmo)', f: function (p) { p.fit = Math.min(100, p.fit + 6); mor(p, -1); } }, { n: 'Manter o treino', r: 'moral +1, condição −3', f: function (p) { mor(p, 1); p.fit = Math.max(0, p.fit - 3); } }], ig: { r: 'moral −1', f: function (p) { mor(p, -1); } }, all: 1 },
    cap: { ic: '🗞️', t: function (n) { return 'Entrevista sobre ' + n; }, x: function (n) { return 'Um jornalista pergunta-te pelo momento de ' + n + '. O que dizes?'; },
      o: [{ n: 'Elogiar', r: 'moral dele +4, mas −1 aos colegas (ciúmes)', f: function (p, T) { mor(p, 4); T.forEach(function (q) { if (q.id !== p.id) mor(q, -1); }); } }, { n: 'Falar com discrição', r: 'moral dele +1', f: function (p) { mor(p, 1); } }], ig: { r: 'sem efeito', f: function () {} } }
  };
  function dilOf(k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(DIL, k) ? DIL[k] : null; }
  function dilApply(h, c, d, o) {
    var P = d.p != null ? S.players[d.p] : null, D = dilOf(d.k), sq = D.all ? squad(c.id) : (P && P.club === c.id ? [P] : []);
    var T = squad(c.id); sq.forEach(function (p) { o.f(p, T); });
  }
  function dilemaWeek() {
    if (!S.ritmo2) return;
    S.humans.forEach(function (h) {
      var c = S.clubs[h.club]; if (!c) return;
      if (h.fer) { h.dil = null; return; } // v234: de férias não há dilemas (nem «ignorar» a penalizar)
      if (h.dil) { h.dil.wl--; if (h.dil.wl <= 0) { var D = dilOf(h.dil.k); if (D) { dilApply(h, c, h.dil, D.ig); msg(h, '⏱️ Dilema sem resposta', 'Não respondeste a tempo (' + D.t(h.dil.n) + '): ' + D.ig.r + '.'); } h.dil = null; } }
      if (!h.dil && rnd() < DIL_P) {
        var sq = squad(c.id); if (!sq.length) return; var p = pick(sq), k = pick(Object.keys(DIL)), nm = pname(p);
        h.dil = { id: S.week * 100 + ri(0, 99), k: k, p: p.id, n: nm, wl: DIL_WK };
        msg(h, DIL[k].ic + ' Dilema: ' + DIL[k].t(nm), DIL[k].x(nm) + ' Responde no Painel (cartão «Dilema»).', { dil: h.dil.id });
      }
    });
  }
  function dilemaResp(hIdx, id, opt) {
    var h = S.humans[hIdx], c = h && S.clubs[h.club], d = h && h.dil; opt = Math.floor(Number(opt));
    if (!c) return { ok: false, txt: 'Sem clube.' };
    if (!d || d.id !== Number(id)) return { ok: false, txt: 'Esse dilema já acabou.' };
    var D = dilOf(d.k); if (!D || !(opt >= 0 && opt < D.o.length)) return { ok: false, txt: 'Opção inválida.' };
    dilApply(h, c, d, D.o[opt]); h.dil = null; return { ok: true, txt: '🗨️ ' + D.o[opt].n + ': ' + D.o[opt].r + '.' };
  }

  // ---------- v234: Modo Férias (ideia 6 do CALENDARIO-NAO-ABORRECER.md, só Mundo Livre) ----------
  // O treinador fica FER.dias fora sem perder o clube: o assistente recusa propostas de compra pelos teus jogadores («não vender») e, se quiseres, repõe o treino de recuperação nas faixas.
  // Padrão seguro: NÃO aceita ofertas, NÃO renova contratos, NÃO gasta dinheiro. Dias contados em jornadas (2 por dia). Só 1 vez por FER.cd jornadas (30 dias). O servidor mantém o clube vivo enquanto h.fer existe (functions/mundo-sim.js publicar).
  var FER = { dias: [3, 7, 14], cd: 60 };
  function feriasLigar(hIdx, dias, treino) {
    var h = S.humans[hIdx]; if (!h || !S.clubs[h.club]) return { ok: false, txt: 'Sem clube.' };
    if (!S.ritmo2) return { ok: false, txt: 'O Modo Férias só existe no Mundo Livre.' };
    dias = Math.floor(Number(dias)); if (FER.dias.indexOf(dias) < 0) return { ok: false, txt: 'Duração inválida.' };
    if (h.fer) return { ok: false, txt: 'Já estás de férias.' };
    if ((h.ferCd || 0) > 0) return { ok: false, txt: 'Só podes pedir férias de 30 em 30 dias (faltam ' + Math.ceil(h.ferCd / 2) + ' dias).' };
    h.fer = { wl: dias * 2, d: dias, tr: treino ? 1 : 0 }; h.ferCd = FER.cd;
    return { ok: true, txt: '🏖️ Modo Férias ligado por ' + dias + ' dias. O clube não fica livre por inatividade e não vendes ninguém.' };
  }
  function feriasParar(hIdx) { var h = S.humans[hIdx]; if (!h || !h.fer) return { ok: false, txt: 'Não estás de férias.' }; h.fer = null; return { ok: true, txt: 'Voltaste das férias.' }; }
  function feriasWeek() {
    if (!S.ritmo2) return;
    S.humans.forEach(function (h, hi) {
      if ((h.ferCd || 0) > 0) h.ferCd--;
      if (!h.fer) return; var c = S.clubs[h.club]; if (!c) { h.fer = null; return; }
      S.offers.forEach(function (o) { if (o.st === 'pend' && o.to === c.id) respondOffer(o.id, false); });
      if (h.fer.tr) { fxList(h); if (h.fx.length < FX_SLOTS && !h.fx.some(function (x) { return x.k === 'tr'; })) faixaIniciar(hi, 'tr'); }
      h.fer.wl--; if (h.fer.wl <= 0) { h.fer = null; msg(h, '🏖️ Fim das férias', 'O Modo Férias acabou. Revê os contratos, as propostas e a equipa.'); }
    });
  }

  // ---------- prémios e multas do clube em cada jogo ----------
  // v112: o prémio por jogo depende só da DIVISÃO (e do país), igual para todos os clubes da mesma divisão; não depende do valor do clube nem das instalações
  // v148: jogo demasiado fácil nas divisões de topo; prémios por jogo cortados (mais nos escalões altos: -58% na 1.ª divisão, -20% nas últimas)
  var PRIZE_DIV = [5000, 3000, 1800, 1000, 600, 400];
  function prizeUnit(c) { return PRIZE_DIV[Math.min(5, Math.max(0, (c.tier || 1) - 1))]; }
  function prizeRules(cid) { var u = prizeUnit(S.clubs[cid]), r = function (v) { return Math.max(50, Math.round(v / 50) * 50); }; return { goal: r(u), assist: r(u * 0.5), clean: r(u * 2), win: r(u * 4), draw: r(u), yel: -r(u * 0.3), red: -r(u * 2), heavy: -r(u * 3) }; }
  function mvpPrize(cid) { return Math.max(150, Math.round(prizeUnit(S.clubs[cid]) * 3 / 50) * 50); }
  function gateOf(f, H, r) {
    ensureFac(H); var cm = f.comp === 'CL' ? 1.5 : f.comp === 'EL' || f.comp === 'SUC' ? 1.2 : f.comp === 'ECL' ? 1.05 : 1;
    var tix = H.human >= 0 ? H.tix : 1, dm = demand(H, tix), att = Math.min(H.cap, Math.round(H.cap * Math.min(1, dm) * (0.95 + rnd() * 0.1)));
    if (f.comp === 'CL') att = Math.min(H.cap, Math.round(att * 1.04));
    var price = Math.round(basePrice(H, cm) * tix * 100) / 100, rev = Math.round(att * price);
    var G_ = { att: att, price: price, rev: rev, cap: H.cap, tix: tix, dm: dm, hosp: Math.round(rev * (0.02 + 0.012 * H.sl) * (1 + skOfClub(H, 'soc', 'R') / 100)), merch: Math.round(rev * (0.015 + 0.01 * H.mk) * H.hype * (1 + skOfClub(H, 'soc', 'R') / 100)) };
    if (H.human >= 0 && !bonOff(f)) { var bg = evBon(H); G_.bx = Math.round(G_.rev * bg.gate + G_.merch * bg.merch); } // v357: bónus de bilheteira e merchandising (contorno e selo em uso)
    return G_;
  }
  function matchFinance(f, r, side, gate) {
    var cid = side === 0 ? f.h : f.a, c = S.clubs[cid], R = prizeRules(cid), gf = side === 0 ? r.hg : r.ag, ga = side === 0 ? r.ag : r.hg, lines = [];
    var ev = r.ev || [], n = function (t) { return ev.filter(function (e) { return e.t === t && e.side === side; }).length; };
    var goals = n('g'), assists = ev.filter(function (e) { return e.t === 'g' && e.side === side && e.as != null; }).length, yel = n('y'), red = n('r');
    if (side === 0 && gate) { lines.push({ k: 'gate', inc: 1, txt: 'Bilheteira: ' + gate.att.toLocaleString('pt-PT') + ' adeptos × ' + String(Math.round(gate.price * 100) / 100).replace('.', ',') + '\u00a0€' + (gate.dm < 0.97 ? ' (estádio a ' + Math.round(gate.att / gate.cap * 100) + '%)' : gate.dm > 1.03 ? ' (lotação esgotada)' : ''), amt: gate.rev }); lines.push({ k: 'hosp', inc: 1, txt: 'Hospitalidade e camarotes', amt: gate.hosp }); lines.push({ k: 'merch', inc: 1, txt: 'Merchandising', amt: gate.merch }); if (gate.bx) lines.push({ k: 'cbon', inc: 1, txt: '🎖️ Bónus dos teus cosméticos (bilheteira e merchandising)', amt: gate.bx }); }
    if (goals) lines.push({ k: 'goal', txt: 'Prémio de golos (' + goals + ' × ' + moneyX(R.goal) + ')', amt: goals * R.goal });
    if (assists) lines.push({ k: 'assist', txt: 'Prémio de assistências (' + assists + ' × ' + moneyX(R.assist) + ')', amt: assists * R.assist });
    if (r.mvp && r.mvp.s === side && S.players[r.mvp.id]) lines.push({ k: 'mvp', txt: '👑 Homem do jogo: ' + pname(S.players[r.mvp.id]) + ' (nota ' + r.mvp.rt.toFixed(1) + ')', amt: mvpPrize(cid) });
    if (ga === 0) lines.push({ k: 'clean', txt: 'Baliza inviolada', amt: R.clean });
    var spb = 1 + 3 * skOfClub(c, 'com', 'L') / 100;
    if (gf > ga) lines.push({ k: 'win', txt: 'Bónus de vitória (patrocinadores)', amt: Math.round(R.win * spb / 50) * 50 }); else if (gf === ga) lines.push({ k: 'draw', txt: 'Bónus de empate', amt: Math.round(R.draw * spb / 50) * 50 });
    if (yel) lines.push({ k: 'yel', txt: 'Multa por amarelos (' + yel + ' × ' + moneyX(-R.yel) + ')', amt: yel * R.yel });
    if (red) lines.push({ k: 'red', txt: 'Multa por expulsão (' + red + ' × ' + moneyX(-R.red) + ')', amt: red * R.red });
    if (ga - gf >= 3) lines.push({ k: 'heavy', txt: 'Penalização dos patrocinadores pela goleada sofrida', amt: R.heavy });
    if (c.human >= 0 && !bonOff(f)) { // v357: bónus de prémios de jogo (contorno «Louros») e de vitória (selo «Campeão»); só os prémios, nunca multas
      var pb = evBon(c), pz = 0; lines.forEach(function (l) { if (!l.inc && l.amt > 0 && { goal: 1, assist: 1, mvp: 1, clean: 1, win: 1, draw: 1 }[l.k]) pz += Math.round(l.amt * Math.min(BON_CAP.rev / 100, pb.prize + (l.k === 'win' ? pb.win : 0))); });
      if (pz) lines.push({ k: 'cbon', txt: '🎖️ Bónus dos teus cosméticos (prémios do jogo)', amt: pz });
    }
    var total = lines.reduce(function (a, l) { return a + (l.inc ? 0 : l.amt); }, 0), inc = lines.reduce(function (a, l) { return a + (l.inc ? l.amt : 0); }, 0);
    return { lines: lines, total: total, gate: inc, gf: gf, ga: ga };
  }
  function applyResult(f, r) {
    f.hg = r.hg; f.ag = r.ag; f.done = true;
    [f.h, f.a].forEach(function (id) { var cc = S.clubs[id]; if (cc && cc.buff) delete cc.buff; }); // o bónus de anúncio vale um jogo
    if (f.ko && r.hg === r.ag) { var pw = r.pens || penalties(S.clubs[f.h], S.clubs[f.a]); f.pw = pw.w; f.pt = pw.txt; }
    matchXp(f); pzMatch(f, r); evMatch(f, r);
    f.ev = r.ev.filter(function (e) { return e.t === 'g' || e.t === 'r'; }).map(function (e) { return [e.t, e.side, e.min, e.p]; });
    var sides = [f.h, f.a], best = null, gb = {};
    if (!r.rt) r.ev.forEach(function (x) { if (x.t === 'g') { gb[x.p] = (gb[x.p] || 0) + 0.6; if (x.as != null) gb[x.as] = (gb[x.as] || 0) + 0.3; } });
    // presenças
    [0, 1].forEach(function (s) {
      var ids = (r.xi[s] || []).concat(r.subsUsed[s] || []);
      var gf = s === 0 ? r.hg : r.ag, ga = s === 0 ? r.ag : r.hg;
      ids.forEach(function (id) {
        var p = S.players[id]; if (!p) return;
        var lo0 = p.own >= 0 && p.own !== p.club && S.clubs[p.own] && S.clubs[p.own].human >= 0 && !p.yth, lg0 = null; // v73: jogo de um emprestado meu (antes de contar o jogo)
        if (lo0) { lg0 = lnrOf(p); }
        p.ap++; p.tap++; p.xa = (p.xa || 0) + 1; if (p.ab > 0 && S.clubs[p.club]) S.clubs[p.club].bal -= p.ab;
        var rating = r.rt && r.rt[id] != null ? r.rt[id] : 6.3 + (gf - ga) * 0.25 + (p.pos === 'GK' || p.pos === 'DC' ? (ga === 0 ? 0.6 : -ga * 0.15) : 0) + gauss() * 0.45;
        p.rt += clamp(rating, 4, 9.5);
        var hc = S.clubs[p.club] && S.clubs[p.club].human >= 0 && !(p.own >= 0 && p.own !== p.club), lo = p.own >= 0 && p.own !== p.club && S.clubs[p.own] && S.clubs[p.own].human >= 0;
        if (!p.yth && (hc || lo)) { var gN = r.ev.filter(function (e) { return e.t === 'g' && e.p === id; }).length, aN = r.ev.filter(function (e) { return e.t === 'g' && e.as === id; }).length;
          var ep = addPts(p, exhPts(p, rating, gN, aN, ga === 0, gf > ga) * ageMult(p), lo ? 'Emprestado (' + S.clubs[p.club].name + ')' : 'Equipa principal'); if (ep) { f.ep = f.ep || {}; f.ep[id] = ep; }
          if (lo && lg0) lnrGame(p, f, s, gf, ga, clamp(rating, 4, 9.5), gN, aN, ep); }
        var sc_ = clamp(rating, 4, 9.5) + (gb[id] || 0) + rnd() * 0.01 + (gf > ga ? 0.15 : 0);
        if (!best || sc_ > best.sc) best = { id: id, sc: sc_, s: s, rt: clamp(rating + (gb[id] || 0), 4, 10) };
        if (p.pos === 'GK' && ga === 0) p.cs = (p.cs || 0) + 1;
        p.fit = Math.max(30, p.fit - Math.round(ri(12, 22) * (1 - 0.15 * tl(p, 'pul'))));
        if (p.tal) talMatch(p, { g: r.ev.filter(function (e) { return e.t === 'g' && e.p === id; }).length, a: r.ev.filter(function (e) { return e.t === 'g' && e.as === id; }).length, cs: ga === 0, ko: f.ko });
        var res = gf > ga ? 6 : gf === ga ? 0 : -6;
        p.mor = clamp(p.mor + res, 10, 100);
      });
      var playedSet = {}; ids.forEach(function (id) { playedSet[id] = 1; });
      squad(sides[s]).forEach(function (p) { if (p.sus > 0 && !playedSet[p.id]) { p.sus--; if (p.sus === 0 && S.clubs[p.club] && S.clubs[p.club].human >= 0) msgClub(p.club, pname(p) + ' já pode jogar', pname(p) + ' cumpriu a suspensão e está novamente disponível.'); else if (p.sus > 0 && S.clubs[p.club] && S.clubs[p.club].human >= 0) p.susLeft = p.sus; } });
    });
    r.ev.forEach(function (e) {
      var p = S.players[e.p]; if (!p) return;
      if (e.t === 'g') { p.g++; p.tg++; p.xg = (p.xg || 0) + 1; if (p.gb > 0 && S.clubs[p.club]) S.clubs[p.club].bal -= p.gb; p.rt += 0.6; var a = S.players[e.as]; if (a) { a.as++; a.rt += 0.3; } }
      else if (e.t === 'y') { p.yc = (p.yc || 0) + 1; p.ylw++; if (p.ylw >= 5) { p.sus = p.yc >= 10 ? 2 : 1; p.susWhy = '5 amarelos'; p.ylw = 0; msgClub(p.club, pname(p) + ' suspenso', pname(p) + ' chegou aos 5 amarelos e falha o próximo jogo.'); } }
      else if (e.t === 'r') { p.rd = (p.rd || 0) + 1; p.sus = e.n || ri(1, 3); p.susWhy = e.second ? 'Dois amarelos' : 'Expulso'; msgClub(p.club, pname(p) + ' expulso', pname(p) + ' foi expulso e está suspenso por <b>' + p.sus + ' jogo' + (p.sus === 1 ? '' : 's') + '</b>. Falha os próximos ' + p.sus + ' jogo' + (p.sus === 1 ? '' : 's') + ' da equipa e volta a poder jogar depois disso.'); }
      else if (e.t === 'i') { p.inj = wpick([1, 2, 3, 4, 6, 8, 12, 20, 32, 44], [28, 22, 14, 9, 9, 6, 4, 3, 1.5, 0.5]); if (S.clubs[p.club] && S.clubs[p.club].md) p.inj = Math.max(1, Math.round(p.inj * clamp(1 - (S.clubs[p.club].md - facBase(S.clubs[p.club], 'md')) * 0.04, 0.55, 1.3))); p.inj = Math.max(1, Math.round(p.inj * clamp(1 - (stfAb(S.clubs[p.club], 'phy') - 8) * 0.03, 0.7, 1.25))); p.injMax = p.inj; p.injT = injType(p.inj); if (p.inj >= 20 && rnd() < 0.4) { p.ca = Math.max(20, p.ca - ri(1, 3)); p.injPerm = 1; } msgClub(p.club, pname(p) + ' lesionado: ' + p.injT, pname(p) + ' sofreu <b>' + p.injT.toLowerCase() + '</b> e vai parar cerca de ' + p.inj + ' semana' + (p.inj === 1 ? '' : 's') + '.' + (p.inj >= 20 ? ' É uma lesão grave: depois de voltar vai precisar de tempo para recuperar o ritmo' + (p.injPerm ? ' e pode ter perdido qualidade' : '') + '.' : '')); }
    });
    // v65: hat-trick ou 3 assistências num jogo de um clube humano = Relógio da Construção de 1 dia
    if (f.comp !== 'YT') [0, 1].forEach(function (sd) {
      var c = S.clubs[sides[sd]]; if (!c || c.human < 0) return;
      var hh = S.humans[c.human], gN = {}, aN = {}, got = [];
      r.ev.forEach(function (e) { if (e.t !== 'g' || e.side !== sd) return; gN[e.p] = (gN[e.p] || 0) + 1; if (e.as != null) aN[e.as] = (aN[e.as] || 0) + 1; });
      Object.keys(gN).forEach(function (id) { if (gN[id] >= 3 && S.players[id]) got.push({ p: +id, w: 'g', n: gN[id] }); });
      Object.keys(aN).forEach(function (id) { if (aN[id] >= 3 && S.players[id]) got.push({ p: +id, w: 'a', n: aN[id] }); });
      if (!got.length) return;
      invOf(hh).cd += got.length; f.clk = f.clk || {}; f.clk[c.id] = got;
      msg(hh, '⏱️ Relógio da Construção ganho', got.map(function (x) { var pp = S.players[x.p]; return '<b>' + fullName(pp) + '</b> ' + (x.w === 'g' ? (x.n >= 4 ? 'marcou ' + x.n + ' golos' : 'fez um hat-trick') : 'fez ' + x.n + ' assistências') + ' contra o ' + S.clubs[sides[1 - sd]].name + '.'; }).join('<br>') + '<br>Ganhaste ' + (got.length > 1 ? got.length + ' Relógios' : 'um Relógio') + ' da Construção de <b>1 dia</b>. Está no inventário (👔 Treinador) e usa-se numa obra em curso, em Clube → Instalações.');
    });
    // homem do jogo
    if (best) { var mp = S.players[best.id]; if (mp && !mp.yth && ((S.clubs[mp.club] && S.clubs[mp.club].human >= 0) || (mp.own >= 0 && S.clubs[mp.own] && S.clubs[mp.own].human >= 0))) { var mvv = addPts(mp, 1.5 * ageMult(mp), mp.own >= 0 && mp.own !== mp.club ? 'Emprestado (' + S.clubs[mp.club].name + ')' : 'Equipa principal'); f.ep = f.ep || {}; f.ep[mp.id] = Math.round(((f.ep[mp.id] || 0) + mvv) * 10) / 10; if (mp.own >= 0 && mp.own !== mp.club) lnrMvp(mp, f, mvv); }
      if (mp) { mp.mv = (mp.mv || 0) + 1; r.mvp = f.mvp = { id: best.id, s: best.s, rt: Math.round(best.rt * 10) / 10 }; var mc = S.clubs[sides[best.s]]; if (mc && mc.human < 0) mc.bal += mvpPrize(mc.id); } }
    // receita de bilheteira
    var H = S.clubs[f.h], gate = gateOf(f, H, r);
    H.bal += gate.rev + gate.hosp + gate.merch + (gate.bx || 0); led(H, 'gate', gate.rev + gate.hosp + gate.merch + (gate.bx || 0));
    var hres = r.hg > r.ag ? 1 : r.hg === r.ag ? 0 : -1; H.hype = clamp(H.hype + hres * (hres > 0 ? 0.015 : 0.02) + (H.human >= 0 ? (gate.tix > 1.25 ? -0.02 : gate.tix > 1.1 ? -0.008 : gate.tix < 0.85 ? 0.012 : 0) : 0) + (1 + skOfClub(H, 'soc', 'L') / 100 - H.hype) * 0.03, 0.7, 1.3);
    [0, 1].forEach(function (sd) {
      var c = S.clubs[sides[sd]]; if (c.human < 0) return;
      var mf = matchFinance(f, r, sd, gate), hh = S.humans[c.human];
      if (hh.dblOn && f.comp !== 'YT') { var dz = mf.lines.reduce(function (a, l) { return a + (!l.inc && l.amt > 0 ? l.amt : 0); }, 0); mf.lines.push({ k: 'dbl', txt: '🎟️ Bilhete Duplo: prémios a dobrar (+' + moneyX(dz) + ')', amt: dz }); mf.total += dz; hh.dblOn = 0; }
      c.bal += mf.total; led(c, 'prize', mf.total); mf.bal = c.bal; mf.opp = S.clubs[sides[1 - sd]].name;
      f.fin = f.fin || {}; f.fin[c.id] = mf;
      msg(S.humans[c.human], 'Contas do jogo: ' + (mf.total + mf.gate >= 0 ? '+' : '−') + moneyX(Math.abs(mf.total + mf.gate)), mf.lines.map(function (l) { return (l.amt >= 0 ? '+' : '−') + moneyX(Math.abs(l.amt)) + ' · ' + l.txt; }).join('<br>'));
    });
    if (f.comp === 'EL' || f.comp === 'ECL') { var cf = EU_CFG[f.comp]; [f.h, f.a].forEach(function (id, s) { var gf = s ? r.ag : r.hg, ga = s ? r.hg : r.ag; S.clubs[id].bal += f.ko ? cf.ko : gf > ga ? cf.w : gf === ga ? cf.d : 0; }); }
    if (f.comp === 'CL') { [f.h, f.a].forEach(function (id, s) { var gf = s ? r.ag : r.hg, ga = s ? r.hg : r.ag; S.clubs[id].bal += gf > ga ? 1.7e6 : gf === ga ? 0.55e6 : 0; }); }
  }

  // ---------- calendário (fixtures) ----------
  function roundRobin(ids) {
    var t = ids.slice(); if (t.length % 2) t.push(-1);
    var n = t.length, rounds = [];
    for (var r = 0; r < n - 1; r++) {
      var pairs = [];
      for (var i = 0; i < n / 2; i++) { var a = t[i], b = t[n - 1 - i]; if (a >= 0 && b >= 0) pairs.push(r % 2 ? [b, a] : [a, b]); }
      rounds.push(pairs);
      t.splice(1, 0, t.pop());
    }
    var second = rounds.map(function (pr) { return pr.map(function (p) { return [p[1], p[0]]; }); });
    return shuffleRounds(rounds).concat(shuffleRounds(second));
  }
  function shuffleRounds(r) { return r; }
  function makeLeagueFixtures(L) {
    L.groups.forEach(function (g, gi) {
      var rounds = roundRobin(shuffle(g.slice()));
      var R = rounds.length, span = LEAGUE_LAST - LEAGUE_FIRST;
      rounds.forEach(function (pairs, k) {
        var w = LEAGUE_FIRST + Math.round(k * span / Math.max(1, R - 1));
        pairs.forEach(function (p) { S.fx.push({ w: w, comp: L.id, g: gi, h: p[0], a: p[1], done: false }); });
      });
    });
  }

  // ---------- taças ----------
  function cupWeeks(R) { var out = []; for (var i = 0; i < R; i++) out.push(Math.round(5 + i * (42 / Math.max(1, R - 1)))); return out; }
  function makeCup(c) {
    var teams = S.clubs.filter(function (x) { return x.c === c && !x.isB; }).sort(function (a, b) { return b.rep - a.rep; }).map(function (x) { return x.id; });
    var n = teams.length, P = 1; while (P < n) P *= 2;
    var R = Math.log(P) / Math.log(2);
    var byes = P - n; // os melhores entram mais tarde
    var cup = { id: 'CUP_' + c, c: c, name: DATA_.cups[c], weeks: cupWeeks(R), round: 0, R: R, alive: teams.slice(byes).concat(), waiting: teams.slice(0, byes), winner: -1, rounds: [] };
    S.cups[c] = cup;
    drawCupRound(cup);
  }
  var ROUND_NAMES = function (left) { return left === 2 ? 'Final' : left === 4 ? 'Meias-finais' : left === 8 ? 'Quartos de final' : left === 16 ? 'Oitavos de final' : 'Eliminatória'; };
  function drawCupRound(cup) {
    var t = shuffle(cup.alive.slice());
    if (cup.round === 1 && cup.waiting.length) { t = shuffle(t.concat(cup.waiting)); cup.waiting = []; }
    else if (cup.round === 0 && cup.waiting.length && t.length === 0) { t = shuffle(cup.waiting); cup.waiting = []; }
    var w = cup.weeks[cup.round], ties = [];
    var name = cup.round === cup.R - 1 ? 'Final' : ROUND_NAMES(t.length + (cup.round === 0 ? cup.waiting.length : 0));
    for (var i = 0; i + 1 < t.length; i += 2) {
      var h = t[i], a = t[i + 1];
      if (S.clubs[a].tier > S.clubs[h].tier && cup.c !== 'ENG') { var x = h; h = a; a = x; } // equipa mais modesta em casa
      var f = { w: w, comp: cup.id, h: h, a: a, done: false, ko: true, rn: name, n: name === 'Final' };
      S.fx.push(f); ties.push(f);
    }
    cup.rounds.push({ name: name, w: w });
    if (cup.round === 0 || true) {
      var hum = S.humans.filter(function (hh) { return ties.some(function (f) { return f.h === hh.club || f.a === hh.club; }); });
      hum.forEach(function (hh) {
        var f = ties.filter(function (f) { return f.h === hh.club || f.a === hh.club; })[0];
        msg(hh, 'Sorteio: ' + cup.name, cup.name + ' – ' + name + ': <b>' + S.clubs[f.h].name + '</b> vs <b>' + S.clubs[f.a].name + '</b> (' + weekDate(S.season, w) + ').');
      });
    }
  }
  function advanceCup(cup) {
    var w = cup.weeks[cup.round];
    var ties = S.fx.filter(function (f) { return f.comp === cup.id && f.w === w; });
    if (!ties.length || ties.some(function (f) { return !f.done; })) return;
    cup.alive = ties.map(winnerOf);
    cup.round++;
    if (cup.round >= cup.R || cup.alive.length + cup.waiting.length <= 1) {
      cup.winner = cup.alive[0];
      var c = S.clubs[cup.winner];
      newsAll(c.name + ' vence a ' + cup.name + '!', 'O <b>' + c.name + '</b> conquistou a ' + cup.name + ' ' + S.season + '/' + String(S.season + 1).slice(2) + '.');
      c.bal += [5e6, 1.5e6, 0.5e6, 0.2e6, 0.05e6][c.tier - 1] || 0.05e6;
      trophy(cup.winner, cup.name);
      return;
    }
    drawCupRound(cup);
  }
  function winnerOf(f) { if (f.hg > f.ag) return f.h; if (f.ag > f.hg) return f.a; return f.pw; }
  // v183: conquistas que dão Ouro único (o servidor paga: functions/ouro-diario.js). Aqui só se regista o que aconteceu, na fila do treinador; o ecrã pede o Ouro.
  function ouroEv(h, id) { if (!h) return; h.ouroEv = h.ouroEv || []; if (h.ouroEv.indexOf(id) < 0 && (h.ouroOk || []).indexOf(id) < 0) h.ouroEv.push(id); }
  function trophy(cid, name) {
    var c = S.clubs[cid]; c.hist.push({ s: S.season, t: name });
    if (c.human >= 0) S.humans[c.human].trophies.push({ s: S.season, t: name, club: c.name });
    trophyXp(c, name);
  }

  // ---------- Grande Taça Europeia ----------
  var CL_ALLOC = { ENG: 6, ESP: 6, ITA: 6, GER: 5, FRA: 5, POR: 4 };
  function makeCL(qual) {
    var teams = qual.slice(0, 32);
    var pots = [0, 1, 2, 3].map(function (i) { return teams.slice().sort(function (a, b) { return S.clubs[b].rep - S.clubs[a].rep; }).slice(i * 8, i * 8 + 8); });
    var groups, tries = 0;
    do {
      groups = [[], [], [], [], [], [], [], []]; var ok = true;
      pots.forEach(function (pot) {
        shuffle(pot.slice()).forEach(function (t) {
          var cand = groups.filter(function (g) { return g.length < pots.indexOf(pot) + 1 && !g.some(function (x) { return S.clubs[x].c === S.clubs[t].c; }); });
          if (!cand.length) cand = groups.filter(function (g) { return g.length < pots.indexOf(pot) + 1; });
          if (!cand.length) { ok = false; return; }
          pick(cand).push(t);
        });
      });
      tries++;
    } while ((!ok || groups.some(function (g) { return g.length !== 4; })) && tries < 50);
    S.cl = { groups: groups, stage: 'groups', ko: [], winner: -1 };
    var md = [[[0, 1], [2, 3]], [[3, 0], [1, 2]], [[0, 2], [1, 3]], [[1, 0], [3, 2]], [[0, 3], [2, 1]], [[2, 0], [3, 1]]];
    groups.forEach(function (g, gi) { md.forEach(function (pairs, k) { pairs.forEach(function (p) { S.fx.push({ w: CL_GROUP_WEEKS[k], comp: 'CL', g: gi, h: g[p[0]], a: g[p[1]], done: false }); }); }); });
    S.humans.forEach(function (h) {
      groups.forEach(function (g, gi) { if (g.indexOf(h.club) >= 0) msg(h, 'Sorteio da Grande Taça Europeia', 'O teu clube ficou no <b>Grupo ' + 'ABCDEFGH'[gi] + '</b>: ' + g.map(function (x) { return S.clubs[x].name; }).join(', ') + '.'); });
    });
  }
  function clQualifiers(firstSeason) {
    var out = [];
    Object.keys(CL_ALLOC).forEach(function (c) {
      var L = S.leagues[c + '1'];
      var order = firstSeason ? L.groups[0].slice().sort(function (a, b) { return S.clubs[b].rep - S.clubs[a].rep; }) : standings(L.id, 0).map(function (r) { return r.id; });
      out = out.concat(order.slice(0, CL_ALLOC[c]));
    });
    return out;
  }
  function advanceCL() {
    var cl = S.cl; if (!cl || cl.winner >= 0) return;
    if (cl.stage === 'groups') {
      var lastW = CL_GROUP_WEEKS[5];
      if (S.week < lastW || S.fx.some(function (f) { return f.comp === 'CL' && !f.done; })) return;
      var win = [], run = [];
      cl.groups.forEach(function (g, gi) { var t = standings('CL', gi); win.push(t[0].id); run.push(t[1].id); });
      var pairs = [], R = shuffle(run.slice());
      win.forEach(function (w, i) { pairs.push([w, R[i]]); });
      cl.stage = 'ko'; cl.round = 0; cl.alive = []; makeCLRound(pairs);
    } else {
      var w = CL_KO_WEEKS[cl.round];
      var ties = S.fx.filter(function (f) { return f.comp === 'CL' && f.w === w && f.ko; });
      if (!ties.length || ties.some(function (f) { return !f.done; })) return;
      var alive = ties.map(winnerOf);
      cl.round++;
      if (alive.length === 1) {
        cl.winner = alive[0]; var c = S.clubs[alive[0]];
        newsAll(c.name + ' é campeão europeu!', 'O <b>' + c.name + '</b> venceu a Grande Taça Europeia!');
        c.bal += 20e6; trophy(c.id, 'Grande Taça Europeia'); return;
      }
      shuffle(alive); var pr = []; for (var i = 0; i < alive.length; i += 2) pr.push([alive[i], alive[i + 1]]);
      makeCLRound(pr);
    }
  }
  function makeCLRound(pairs) {
    var cl = S.cl, w = CL_KO_WEEKS[cl.round];
    var name = pairs.length === 8 ? 'Oitavos de final' : pairs.length === 4 ? 'Quartos de final' : pairs.length === 2 ? 'Meias-finais' : 'Final';
    cl.ko.push({ name: name, w: w });
    pairs.forEach(function (p) { S.fx.push({ w: w, comp: 'CL', h: p[0], a: p[1], ko: true, rn: name, n: name === 'Final', done: false }); });
    S.humans.forEach(function (h) { pairs.forEach(function (p) { if (p[0] === h.club || p[1] === h.club) msg(h, 'Grande Taça Europeia: ' + name, 'Adversário: <b>' + S.clubs[p[0] === h.club ? p[1] : p[0]].name + '</b> (' + weekDate(S.season, w) + ').'); }); });
  }


  // ---------- Taça de Prata Europeia, Taça de Bronze Europeia e Supertaça Continental ----------
  var EU_CFG = {
    EL: { name: 'Taça de Prata Europeia', gw: [8, 12, 15, 19, 22, 25], kw: [31, 36, 46], win: 5e6, w: 0.75e6, d: 0.25e6, ko: 0.5e6 },
    ECL: { name: 'Taça de Bronze Europeia', gw: [9, 13, 16, 20, 23, 26], kw: [32, 37, 47], win: 2.5e6, w: 0.4e6, d: 0.12e6, ko: 0.25e6 }
  };
  var CTRY_ORD = ['ENG', 'ESP', 'ITA', 'GER', 'FRA', 'POR'];
  function euQualifiers(firstSeason) {
    var lists = {};
    CTRY_ORD.forEach(function (c) {
      var L = S.leagues[c + '1'];
      var order = firstSeason ? L.groups[0].slice().sort(function (a, b) { return S.clubs[b].rep - S.clubs[a].rep; }) : standings(L.id, 0).map(function (r) { return r.id; });
      lists[c] = order.slice(CL_ALLOC[c]);
    });
    var out = { EL: [], ECL: [] }, k = 'EL', guard = 0;
    while ((out.EL.length < 16 || out.ECL.length < 16) && guard++ < 40) {
      CTRY_ORD.forEach(function (c) {
        if (!lists[c].length) return; if (out[k].length >= 16) { k = 'ECL'; } if (out[k].length >= 16) return;
        out[k].push(lists[c].shift());
      });
    }
    return out;
  }
  function makeEU(key, teams) {
    var cfg = EU_CFG[key]; teams = teams.slice(0, 16);
    if (teams.length < 16) return;
    var sorted = teams.slice().sort(function (a, b) { return S.clubs[b].rep - S.clubs[a].rep; }), pots = [0, 1, 2, 3].map(function (i) { return sorted.slice(i * 4, i * 4 + 4); });
    var groups = [[], [], [], []];
    pots.forEach(function (pot) { var gs = shuffle([0, 1, 2, 3]); pot.forEach(function (t, i) { groups[gs[i]].push(t); }); });
    var eu = { key: key, name: cfg.name, groups: groups, stage: 'groups', ko: [], winner: -1, round: 0 };
    S.eu = S.eu || {}; S.eu[key] = eu;
    var md = [[[0, 1], [2, 3]], [[3, 0], [1, 2]], [[0, 2], [1, 3]], [[1, 0], [3, 2]], [[0, 3], [2, 1]], [[2, 0], [3, 1]]];
    groups.forEach(function (g, gi) { md.forEach(function (pairs, k) { pairs.forEach(function (p) { S.fx.push({ w: cfg.gw[k], comp: key, g: gi, h: g[p[0]], a: g[p[1]], done: false }); }); }); });
    S.humans.forEach(function (h) { groups.forEach(function (g, gi) { if (g.indexOf(h.club) >= 0) msg(h, 'Sorteio: ' + cfg.name, 'O teu clube está na ' + cfg.name + ', <b>Grupo ' + 'ABCD'[gi] + '</b>: ' + g.map(function (x) { return S.clubs[x].name; }).join(', ') + '.'); }); });
  }
  function advanceEU(key) {
    var eu = S.eu && S.eu[key]; if (!eu || eu.winner >= 0) return; var cfg = EU_CFG[key];
    function round(pairs) {
      var w = cfg.kw[eu.round], name = pairs.length === 4 ? 'Quartos de final' : pairs.length === 2 ? 'Meias-finais' : 'Final';
      eu.ko.push({ name: name, w: w });
      pairs.forEach(function (p) { S.fx.push({ w: w, comp: key, h: p[0], a: p[1], ko: true, rn: name, n: name === 'Final', done: false }); });
      S.humans.forEach(function (h) { pairs.forEach(function (p) { if (p[0] === h.club || p[1] === h.club) msg(h, cfg.name + ': ' + name, 'Adversário: <b>' + S.clubs[p[0] === h.club ? p[1] : p[0]].name + '</b> (' + weekDate(S.season, w) + ').'); }); });
    }
    if (eu.stage === 'groups') {
      if (S.week < cfg.gw[5] || S.fx.some(function (f) { return f.comp === key && !f.done; })) return;
      var win = [], run = [];
      eu.groups.forEach(function (g, gi) { var t = standings(key, gi); win.push(t[0].id); run.push(t[1].id); });
      var R = [run[1], run[0], run[3], run[2]], pairs = win.map(function (w, i) { return [w, R[i]]; });
      eu.stage = 'ko'; eu.round = 0; round(pairs);
    } else {
      var ties = S.fx.filter(function (f) { return f.comp === key && f.w === cfg.kw[eu.round] && f.ko; });
      if (!ties.length || ties.some(function (f) { return !f.done; })) return;
      var alive = ties.map(winnerOf); eu.round++;
      if (alive.length === 1) { eu.winner = alive[0]; var c = S.clubs[alive[0]]; newsAll(c.name + ' vence a ' + cfg.name + '!', 'O <b>' + c.name + '</b> conquistou a ' + cfg.name + '.'); c.bal += cfg.win; trophy(c.id, cfg.name); return; }
      var pr = []; for (var i = 0; i < alive.length; i += 2) pr.push([alive[i], alive[i + 1]]); round(pr);
    }
  }
  function makeSuperCup(a, b) {
    if (a == null || b == null || a < 0 || b < 0) return;
    if (a === b) return;
    S.fx.push({ w: 2, comp: 'SUC', h: a, a: b, ko: true, rn: '', n: true, done: false });
    S.humans.forEach(function (h) { if (h.club === a || h.club === b) msg(h, 'Supertaça Continental', '<b>' + S.clubs[a].name + '</b> (Grande Taça Europeia) defronta <b>' + S.clubs[b].name + '</b> (Taça de Prata Europeia) na Supertaça Continental, semana 2.'); });
  }
  function advanceSUC() {
    S.fx.forEach(function (f) {
      if (f.comp === 'SUC' && f.done && !f.awd) { f.awd = 1; var w = S.clubs[winnerOf(f)]; newsAll(w.name + ' vence a Supertaça Continental!', 'O <b>' + w.name + '</b> venceu a Supertaça Continental.'); w.bal += 2e6; trophy(w.id, 'Supertaça Continental'); (S.intlCur = S.intlCur || []).push({ n: 'Supertaça Continental', w: w.name }); }
      else if (f.comp.indexOf('SUP_') === 0 && f.done && !f.awd) { f.awd = 1; var nm = SUP_NAME[f.comp.slice(4)], w2 = S.clubs[winnerOf(f)]; newsAll(w2.name + ' vence a ' + nm + '!', 'O <b>' + w2.name + '</b> venceu a ' + nm + ' (' + S.clubs[f.h].name + ' ' + f.hg + '-' + f.ag + ' ' + S.clubs[f.a].name + ').'); w2.bal += 0.6e6 * DATA_.countries[w2.c].coef; trophy(w2.id, nm); (S.intlCur = S.intlCur || []).push({ n: nm, w: w2.name }); }
    });
  }

  // ---------- competições FIFA e seleções (simuladas em segundo plano) ----------
  var VIRT_NATS = { UEFA: [['SUI', 'Suíça', 100], ['AUT', 'Áustria', 99], ['POL', 'Polónia', 96], ['TUR', 'Turquia', 101], ['CZE', 'Chéquia', 94], ['SCO', 'Escócia', 93], ['UKR', 'Ucrânia', 97], ['HUN', 'Hungria', 92], ['GRE', 'Grécia', 91], ['ROU', 'Roménia', 90]],
    OTH: [['JPN', 'Japão', 100], ['MAR', 'Marrocos', 102], ['USA', 'EUA', 98], ['MEX', 'México', 99], ['KOR', 'Coreia do Sul', 96], ['EGY', 'Egito', 95], ['ECU', 'Equador', 96], ['AUS', 'Austrália', 91], ['IRN', 'Irão', 90], ['PAR', 'Paraguai', 92]] };
  var NAT_PT = { POR: 'Portugal', ITA: 'Itália', ESP: 'Espanha', ENG: 'Inglaterra', GER: 'Alemanha', FRA: 'França', BRA: 'Brasil', NED: 'Países Baixos', BEL: 'Bélgica', COL: 'Colômbia', ARG: 'Argentina', GHA: 'Gana', CHI: 'Chile', CIV: 'Costa do Marfim', URU: 'Uruguai', SEN: 'Senegal', NGA: 'Nigéria', MLI: 'Mali', SWE: 'Suécia', CMR: 'Camarões', NOR: 'Noruega', DEN: 'Dinamarca', SRB: 'Sérvia', BIH: 'Bósnia', CRO: 'Croácia', SVN: 'Eslovénia', UKR: 'Ucrânia', AUS: 'Austrália', MAR: 'Marrocos', LUX: 'Luxemburgo', POL: 'Polónia', GRE: 'Grécia', KOR: 'Coreia do Sul', MEX: 'México', MOZ: 'Moçambique', GEO: 'Geórgia', ALB: 'Albânia', SUI: 'Suíça', AUT: 'Áustria', TUR: 'Turquia', CZE: 'Chéquia', SCO: 'Escócia', HUN: 'Hungria', ROU: 'Roménia', JPN: 'Japão', USA: 'Estados Unidos', EUA: 'Estados Unidos', EGY: 'Egito', ECU: 'Equador', IRN: 'Irão', PAR: 'Paraguai', GUI: 'Guiné', CPV: 'Cabo Verde', ANG: 'Angola', COD: 'RD Congo', GNB: 'Guiné-Bissau', ISL: 'Islândia', FIN: 'Finlândia', IRL: 'Irlanda', WAL: 'País de Gales', NIR: 'Irlanda do Norte', SVK: 'Eslováquia', BUL: 'Bulgária', MNE: 'Montenegro', MKD: 'Macedónia do Norte', ISR: 'Israel', CAN: 'Canadá', VEN: 'Venezuela', PER: 'Peru', BOL: 'Bolívia', CRC: 'Costa Rica', ALG: 'Argélia', TUN: 'Tunísia', GAB: 'Gabão', BFA: 'Burkina Faso', TOG: 'Togo', BEN: 'Benim', ZAM: 'Zâmbia', ZIM: 'Zimbabué', KEN: 'Quénia', GAM: 'Gâmbia', SLE: 'Serra Leoa', LBR: 'Libéria', JAM: 'Jamaica', NZL: 'Nova Zelândia', UZB: 'Usbequistão', KVX: 'Kosovo', LTU: 'Lituânia', LVA: 'Letónia', EST: 'Estónia', CYP: 'Chipre', ARM: 'Arménia', AZE: 'Azerbaijão', KSA: 'Arábia Saudita', QAT: 'Catar', CGO: 'Congo', TAN: 'Tanzânia', UGA: 'Uganda', ETH: 'Etiópia' };
  var UEFA_NATS = ['POR', 'ITA', 'ESP', 'ENG', 'GER', 'FRA', 'NED', 'BEL', 'SWE', 'NOR', 'DEN', 'SRB', 'BIH', 'CRO', 'SVN'];
  function poisson(l) { var L = Math.exp(-l), k = 0, p = 1; do { k++; p *= rnd(); } while (p > L); return k - 1; }
  function nationPool() {
    var by = {}; Object.keys(S.players).forEach(function (k) { var p = S.players[k]; if (p.club >= 0 && !p.yth) (by[p.nat] = by[p.nat] || []).push(p); });
    var out = {};
    Object.keys(by).forEach(function (n) {
      var ps = by[n].sort(function (a, b) { return b.ca - a.ca; }); if (ps.length < 18) return;
      var top = ps.slice(0, 14), r = top.reduce(function (a, p) { return a + p.ca; }, 0) / top.length;
      out[n] = { id: n, name: NAT_PT[n] || n, r: r * 0.93 + (n === 'POR' ? 0 : 0), ps: ps.slice(0, 23), uefa: UEFA_NATS.indexOf(n) >= 0 };
    });
    VIRT_NATS.UEFA.concat(VIRT_NATS.OTH).forEach(function (v, i) { if (!out[v[0]]) out[v[0]] = { id: v[0], name: v[1], r: v[2] + (rnd() - 0.5) * 6, ps: [], uefa: i < VIRT_NATS.UEFA.length }; });
    return out;
  }
  function natMatch(a, b, ko, sc) {
    var d = (a.r - b.r) / 45, ga = poisson(1.25 * Math.exp(d)), gb = poisson(1.25 * Math.exp(-d)), pw = null;
    if (ko && ga === gb) { var e = poisson(0.35 * Math.exp(d)), e2 = poisson(0.35 * Math.exp(-d)); ga += e; gb += e2; if (ga === gb) pw = rnd() < 0.5 + d * 0.08 ? a : b; }
    function sco(t, n) { if (!t.ps.length) return; for (var i = 0; i < n; i++) { var x = wpick(t.ps, t.ps.map(function (p) { return p.pos === 'GK' ? 0.01 : Math.pow(p.ca / 100, 4) * (p.pos === 'ST' ? 3 : p.pos === 'AM' ? 2 : p.pos === 'DC' ? 0.5 : 1); })); sc[x.id] = (sc[x.id] || 0) + 1; } }
    sco(a, ga); sco(b, gb);
    return { a: a, b: b, ga: ga, gb: gb, w: ga > gb ? a : gb > ga ? b : pw };
  }
  function runNational(name, teams, nG, advance) {
    var sc = {}, groups = [], i; teams = teams.slice().sort(function (a, b) { return b.r - a.r; });
    for (i = 0; i < nG; i++) groups.push([]);
    var per = teams.length / nG;
    for (var pot = 0; pot < per; pot++) { var chunk = shuffle(teams.slice(pot * nG, pot * nG + nG)); chunk.forEach(function (t, j) { groups[j].push(t); }); }
    var tabs = groups.map(function (g) {
      var T = g.map(function (t) { return { t: t, pts: 0, gd: 0, gf: 0 }; });
      for (var x = 0; x < g.length; x++) for (var y = x + 1; y < g.length; y++) { var m = natMatch(g[x], g[y], false, sc); T[x].gf += m.ga; T[y].gf += m.gb; T[x].gd += m.ga - m.gb; T[y].gd += m.gb - m.ga; if (m.ga > m.gb) T[x].pts += 3; else if (m.ga < m.gb) T[y].pts += 3; else { T[x].pts++; T[y].pts++; } }
      return T.sort(function (a, b) { return b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || rnd() - 0.5; });
    });
    var q = []; tabs.forEach(function (T) { q.push(T[0].t, T[1].t); });
    if (advance > nG * 2) { var th = tabs.map(function (T) { return T[2]; }).sort(function (a, b) { return b.pts - a.pts || b.gd - a.gd || b.gf - a.gf; }).slice(0, advance - nG * 2); th.forEach(function (x) { q.push(x.t); }); }
    var alive = shuffle(q), final = null;
    while (alive.length > 1) { var nx = []; for (i = 0; i < alive.length; i += 2) { var m2 = natMatch(alive[i], alive[i + 1], true, sc); nx.push(m2.w); if (alive.length === 2) final = m2; } alive = nx; }
    var top = Object.keys(sc).sort(function (a, b) { return sc[b] - sc[a]; })[0], tp = top ? S.players[top] : null;
    var champ = alive[0], runner = final.a === champ ? final.b : final.a;
    var rec = { n: name, w: champ.name, r: runner.name, f: (final.w === final.a ? final.ga + '-' + final.gb : final.gb + '-' + final.ga), top: tp ? fullName(tp) + ' (' + sc[top] + ')' : '-' };
    // consequências para os jogadores
    champ.ps.forEach(function (p) { p.mor = Math.min(100, p.mor + 10); });
    Object.keys(sc).forEach(function (id) { var p = S.players[id]; if (p && p.club >= 0 && S.clubs[p.club].human >= 0 && sc[id] >= 3) msg(S.humans[S.clubs[p.club].human], p.ln + ' brilhou no ' + name, fullName(p) + ' marcou ' + sc[id] + ' golos no ' + name + ' e valorizou-se.'); if (p && sc[id] >= 3) p.val = Math.round(p.val * 1.08); });
    S.humans.forEach(function (h) { var mine = champ.ps.filter(function (p) { return p.club === h.club; }); if (mine.length) msg(h, name + ': ' + champ.name + ' campeã', mine.slice(0, 4).map(function (p) { return fullName(p); }).join(', ') + ' ' + (mine.length > 1 ? 'são campeões' : 'é campeão') + ' pela seleção e voltam com a moral em alta.'); });
    newsAll(champ.name + ' vence o ' + name + '!', 'Final: <b>' + champ.name + '</b> ' + final.ga + '-' + final.gb + ' <b>' + runner.name + '</b>. Melhor marcador: ' + rec.top + '.');
    return rec;
  }
  var VIRT_CLUBS = { SA: ['Flamengo', 'Palmeiras', 'River Plate', 'Boca Juniors', 'Fluminense', 'Atlético Mineiro', 'Botafogo'], AF: ['Al Ahly', 'Wydad', 'Mamelodi Sundowns', 'Espérance'], AS: ['Al Hilal', 'Al Ittihad', 'Urawa Reds', 'Al Sadd'], NA: ['Monterrey', 'Seattle Sounders', 'León', 'Inter Miami'] };
  function clubR(cid) { var ps = squad(cid).filter(function (p) { return !p.yth; }).sort(function (a, b) { return b.ca - a.ca; }).slice(0, 14); return ps.length ? ps.reduce(function (a, p) { return a + p.ca; }, 0) / ps.length * 0.95 : 70; }
  function clubTeam(cid) { return { id: cid, name: S.clubs[cid].name, r: clubR(cid), ps: [], club: cid }; }
  function virtTeam(n, base) { return { id: n, name: n, r: base + (rnd() - 0.5) * 14, ps: [], club: -1 }; }
  function payClub(t, amt, why) { if (t.club >= 0) { var c = S.clubs[t.club]; c.bal += amt; if (c.human >= 0) msg(S.humans[c.human], why, 'Receita: <b>' + money(amt) + '</b>.'); } }
  function intlSeasonEnd() {
    var yr = S.season + 1, out = S.intlCur || []; S.intlCur = [];
    var cl = S.cl && S.cl.winner, el = S.eu && S.eu.EL && S.eu.EL.winner, ecl = S.eu && S.eu.ECL && S.eu.ECL.winner;
    if (S.cl && S.cl.winner >= 0) out.push({ n: 'Grande Taça Europeia', w: S.clubs[S.cl.winner].name });
    ['EL', 'ECL'].forEach(function (k) { if (S.eu && S.eu[k] && S.eu[k].winner >= 0) out.push({ n: EU_CFG[k].name, w: S.clubs[S.eu[k].winner].name }); });
    // Taça Dois Continentes: campeão europeu vs campeão sul-americano
    if (cl >= 0) {
      var sa = virtTeam(pick(VIRT_CLUBS.SA), 98), eur = clubTeam(cl), m = natMatch(eur, sa, true, {});
      var win = m.w; if (win.club >= 0) { payClub(win, 6e6, 'Taça Dois Continentes'); trophy(win.club, 'Taça Dois Continentes'); }
      out.push({ n: 'Taça Dois Continentes', w: win.name, x: eur.name + ' ' + m.ga + '-' + m.gb + ' ' + sa.name });
      S.humans.forEach(function (h) { if (eur.club === h.club) msg(h, 'Taça Dois Continentes', eur.name + ' ' + m.ga + '-' + m.gb + ' ' + sa.name + (win === eur ? ' — vencemos!' : ' — perdemos.')); });
    }
    // Taça Planetária de Clubes (de 4 em 4 anos)
    if (yr % 4 === 1 && cl >= 0) {
      var eu4 = [cl, el, ecl, S.cl.ko && S.cl.ko.length ? (function () { var fn = S.fx.filter(function (f) { return f.comp === 'CL' && f.n && f.done; })[0]; return fn ? (winnerOf(fn) === fn.h ? fn.a : fn.h) : null; })() : null].filter(function (x, i, a) { return x != null && x >= 0 && a.indexOf(x) === i; });
      var T = eu4.map(clubTeam).concat([virtTeam(pick(VIRT_CLUBS.SA), 97), virtTeam(pick(VIRT_CLUBS.SA.slice(0, 5)), 95), virtTeam(pick(VIRT_CLUBS.AF), 88), virtTeam(pick(VIRT_CLUBS.AS), 90), virtTeam(pick(VIRT_CLUBS.NA), 86)]).slice(0, 8);
      if (T.length === 8) {
        var alive = shuffle(T.slice()), fin = null, prize = [2e6, 4e6, 8e6];
        for (var rr = 0; alive.length > 1; rr++) { var nx = []; for (var i = 0; i < alive.length; i += 2) { var mm = natMatch(alive[i], alive[i + 1], true, {}); nx.push(mm.w); var lo = mm.w === alive[i] ? alive[i + 1] : alive[i]; payClub(lo, prize[rr] * 0.5, 'Taça Planetária de Clubes'); if (alive.length === 2) fin = mm; } alive = nx; }
        var ch = alive[0]; if (ch.club >= 0) { payClub(ch, 25e6, 'Taça Planetária de Clubes'); trophy(ch.club, 'Taça Planetária de Clubes'); }
        out.push({ n: 'Taça Planetária de Clubes', w: ch.name, x: 'Final ' + fin.a.name + ' ' + fin.ga + '-' + fin.gb + ' ' + fin.b.name });
        newsAll(ch.name + ' é campeão do mundo de clubes!', 'O <b>' + ch.name + '</b> venceu o Taça Planetária de Clubes.');
      }
    }
    // seleções
    var pool = nationPool(), all = Object.keys(pool).map(function (k) { return pool[k]; }), uefa = all.filter(function (t) { return t.uefa; });
    if (yr % 4 === 2 && all.length >= 32) out.push(runNational('Campeonato do Mundo ' + yr, all.sort(function (a, b) { return b.r - a.r; }).slice(0, 32), 8, 16));
    else if (yr % 4 === 0 && uefa.length >= 24) out.push(runNational('Campeonato da Europa ' + yr, uefa.sort(function (a, b) { return b.r - a.r; }).slice(0, 24), 6, 16));
    if (yr % 2 === 1 && uefa.length >= 4) {
      var f4 = uefa.sort(function (a, b) { return b.r - a.r; }).slice(0, 4), sc = {}, s1 = natMatch(f4[0], f4[3], true, sc), s2 = natMatch(f4[1], f4[2], true, sc), fn2 = natMatch(s1.w, s2.w, true, sc);
      out.push({ n: 'Taça das Nações ' + yr, w: fn2.w.name, r: (fn2.w === fn2.a ? fn2.b : fn2.a).name, f: fn2.ga + '-' + fn2.gb });
      newsAll(fn2.w.name + ' vence a Taça das Nações!', 'Final: ' + fn2.a.name + ' ' + fn2.ga + '-' + fn2.gb + ' ' + fn2.b.name + '.');
    }
    S.intl = S.intl || []; S.intl.push({ s: S.season, list: out });
    return out;
  }


  // ---------- taças da liga, supertaças e play-offs nacionais ----------
  var KO_EXTRA = [
    { key: 'LC_POR', c: 'POR', name: 'Taça da Liga Lusa', tiers: [1, 2], w0: 9, w1: 44 },
    { key: 'LC_ENG', c: 'ENG', name: 'Taça da Liga Inglesa', tiers: [1, 2, 3], w0: 5, w1: 46 },
    { key: 'TR_ENG', c: 'ENG', name: 'Troféu da Liga Inglesa', tiers: [3], w0: 8, w1: 42 },
    { key: 'CS_ITA', c: 'ITA', name: 'Taça Italiana Série C', tiers: [3], w0: 7, w1: 44 },
    { key: 'CF_ESP', c: 'ESP', name: 'Taça Federação Espanhola', tiers: [3], w0: 7, w1: 44 }
  ];
  var SUP_NAME = { POR: 'Supertaça Lusa', ENG: 'Supertaça Inglesa', ESP: 'Supertaça Espanhola', ITA: 'Supertaça Italiana', GER: 'Supertaça Alemã', FRA: 'Supertaça Francesa' };
  function makeKO(cfg) {
    var teams = S.clubs.filter(function (x) { return x.c === cfg.c && !x.isB && cfg.tiers.indexOf(x.tier) >= 0; }).sort(function (a, b) { return b.rep - a.rep; }).map(function (x) { return x.id; });
    if (teams.length < 8) return;
    var n = teams.length, P = 1; while (P < n) P *= 2; var R = Math.round(Math.log(P) / Math.log(2)), byes = P - n, wk = [];
    for (var i = 0; i < R; i++) wk.push(Math.round(cfg.w0 + i * (cfg.w1 - cfg.w0) / Math.max(1, R - 1)));
    var cup = { id: 'CUP_' + cfg.key, c: cfg.c, name: cfg.name, weeks: wk, round: 0, R: R, alive: teams.slice(byes), waiting: teams.slice(0, byes), winner: -1, rounds: [] };
    S.cups[cfg.key] = cup; drawCupRound(cup);
  }
  function makeSupers() {
    var sp = S._sup; delete S._sup; if (!sp) return;
    Object.keys(sp).forEach(function (cn) {
      var a = sp[cn][0], b = sp[cn][1]; if (a == null || b == null || a === b) return;
      S.fx.push({ w: 2, comp: 'SUP_' + cn, h: a, a: b, ko: true, rn: '', n: true, done: false });
      S.humans.forEach(function (h) { if (h.club === a || h.club === b) msg(h, SUP_NAME[cn], '<b>' + S.clubs[a].name + '</b> defronta <b>' + S.clubs[b].name + '</b> na ' + SUP_NAME[cn] + ' (semana 2).'); });
    });
  }
  function supCandidates() {
    var o = {};
    Object.keys(SUP_NAME).forEach(function (cn) {
      var t = standings(cn + '1', 0), champ = t[0].id, cw = S.cups[cn] && S.cups[cn].winner >= 0 ? S.cups[cn].winner : -1;
      o[cn] = [champ, cw >= 0 && cw !== champ ? cw : t[1].id];
    });
    return o;
  }
  var PO_A = ['ENG2', 'ENG3', 'ESP2', 'ITA2'], PO_B = [['POR1', 'POR2'], ['GER1', 'GER2'], ['FRA1', 'FRA2']];
  function poFix(po, w, h, a, name) {
    S.fx.push({ w: w, comp: 'PO_' + po.id, h: h, a: a, ko: true, rn: name, n: name === 'Final' || po.kind === 'B', done: false });
    S.humans.forEach(function (hu) { if (hu.club === h || hu.club === a) msg(hu, 'Play-off: ' + S.leagues[po.id].name, name + ': <b>' + S.clubs[h].name + '</b> vs <b>' + S.clubs[a].name + '</b> (' + weekDate(S.season, w) + ').'); });
  }
  function advancePO() {
    if (S.week < LEAGUE_LAST) return; S.po = S.po || {};
    PO_A.forEach(function (id) {
      var L = S.leagues[id], po = S.po[id]; if (!L) return;
      if (!po) {
        if (S.fx.some(function (f) { return f.comp === id && !f.done; })) return;
        var t = standings(id, 0).map(function (r) { return r.id; }).slice(L.up - 1).filter(function (x) { return !S.clubs[x].isB; }).slice(0, 4); if (t.length < 4) return;
        po = S.po[id] = { id: id, kind: 'A', ko: [{ name: 'Meias-finais', w: 49 }], winner: -1, st: 0 };
        poFix(po, 49, t[0], t[3], 'Meias-finais'); poFix(po, 49, t[1], t[2], 'Meias-finais'); return;
      }
      if (po.winner >= 0) return;
      var sf = S.fx.filter(function (f) { return f.comp === 'PO_' + id && f.w === 49; });
      if (po.st === 0 && sf.length && sf.every(function (f) { return f.done; })) { var w = sf.map(winnerOf); po.st = 1; po.ko.push({ name: 'Final', w: 50 }); poFix(po, 50, w[0], w[1], 'Final'); }
      var fn = S.fx.filter(function (f) { return f.comp === 'PO_' + id && f.w === 50; });
      if (po.st === 1 && fn.length && fn[0].done) { po.winner = winnerOf(fn[0]); newsAll(S.clubs[po.winner].name + ' vence o play-off', 'O <b>' + S.clubs[po.winner].name + '</b> venceu o play-off da ' + L.name + ' e garante a última vaga de subida.'); }
    });
    PO_B.forEach(function (pr) {
      var U = S.leagues[pr[0]], L = S.leagues[pr[1]], po = S.po[L.id]; if (!U || !L) return;
      if (!po) {
        if (S.fx.some(function (f) { return (f.comp === U.id || f.comp === L.id) && !f.done; })) return;
        var tu = standings(U.id, 0), x = tu[tu.length - U.down].id, tl = standings(L.id, 0), y = null;
        for (var i = 2; i < tl.length && y == null; i++) if (!S.clubs[tl[i].id].isB) y = tl[i].id;
        if (y == null) return;
        po = S.po[L.id] = { id: L.id, kind: 'B', up: U.id, x: x, y: y, ko: [{ name: 'Play-off de subida/descida', w: 50 }], winner: -1 };
        poFix(po, 50, x, y, 'Play-off de subida/descida'); return;
      }
      if (po.winner >= 0) return;
      var fn = S.fx.filter(function (f) { return f.comp === 'PO_' + L.id; });
      if (fn.length && fn[0].done) { po.winner = winnerOf(fn[0]); newsAll(S.clubs[po.winner].name + ' ganha o play-off', po.winner === po.x ? 'O <b>' + S.clubs[po.x].name + '</b> mantém-se na ' + U.name + '.' : 'O <b>' + S.clubs[po.y].name + '</b> sobe à ' + U.name + '.'); }
    });
  }

  // ---------- classificações ----------
  function standings(comp, g) {
    var eg = S.eu && S.eu[comp], ids = comp === 'CL' ? S.cl.groups[g] : eg ? eg.groups[g] : S.leagues[comp].groups[g || 0];
    var T = {}; ids.forEach(function (id) { T[id] = { id: id, j: 0, v: 0, e: 0, d: 0, gm: 0, gs: 0, pts: 0, form: [] }; });
    S.fx.forEach(function (f) {
      if (f.comp !== comp || !f.done || f.ko) return; if (comp === 'CL' || eg ? f.g !== g : f.g !== (g || 0)) return;
      var h = T[f.h], a = T[f.a]; if (!h || !a) return;
      h.j++; a.j++; h.gm += f.hg; h.gs += f.ag; a.gm += f.ag; a.gs += f.hg;
      if (f.hg > f.ag) { h.v++; a.d++; h.pts += 3; h.form.push('V'); a.form.push('D'); }
      else if (f.hg < f.ag) { a.v++; h.d++; a.pts += 3; h.form.push('D'); a.form.push('V'); }
      else { h.e++; a.e++; h.pts++; a.pts++; h.form.push('E'); a.form.push('E'); }
    });
    return ids.map(function (id) { return T[id]; }).sort(function (a, b) { return b.pts - a.pts || (b.gm - b.gs) - (a.gm - a.gs) || b.gm - a.gm || S.clubs[a.id].name.localeCompare(S.clubs[b.id].name); });
  }

  // ---------- início de época ----------
  var TV_K = [0, 663, 624, 648, 727, 2069, 2263];
  // v124: caixa excessiva. No início de cada época, o que passa de um teto (IA: 100 semanas de TV; treinador: 200) perde uma parte (IA 60%, treinador 35%), como reinvestimento em infraestruturas e dividendos
  function cashDrain() {
    S.clubs.forEach(function (c) {
      if (c.isB || !c.tv) return;
      var hum = c.human >= 0, cap = (hum ? 200 : 100) * c.tv, x = c.bal - cap; if (x <= 0) return;
      var d = Math.round(x * (hum ? 0.35 : 0.6) / 1e4) * 1e4; if (d <= 0) return;
      c.bal -= d; led(c, 'div', -d);
      if (hum) msg(S.humans[c.human], 'Reserva de caixa: reinvestimento', 'O saldo estava acima de <b>' + money(cap) + '</b> (200 semanas de TV). Os sócios e a direção reinvestiram <b>' + money(d) + '</b> (35% do excesso) em infraestruturas e dividendos, fora do teu orçamento de transferências.');
    });
  }
  function startSeason(first) {
    rarStick();
    if (!first) cashDrain();
    S.fx = [];
    Object.keys(S.leagues).forEach(function (k) { makeLeagueFixtures(S.leagues[k]); });
    S.cups = {}; S.po = {}; Object.keys(DATA_.countries).forEach(makeCup); KO_EXTRA.forEach(makeKO);
    var prevCL = S.cl && S.cl.winner >= 0 ? S.cl.winner : -1, prevEL = S.eu && S.eu.EL && S.eu.EL.winner >= 0 ? S.eu.EL.winner : -1;
    makeCL(S._clq || clQualifiers(first)); delete S._clq;
    S.eu = {}; var euq = S._euq || euQualifiers(first); delete S._euq; makeEU('EL', euq.EL); makeEU('ECL', euq.ECL);
    if (!first) { makeSuperCup(prevCL, prevEL); makeSupers(); }
    S.clubs.forEach(function (c) {
      ensureFac(c); c.tv = Math.round((TV_K[Math.min(6, Math.max(1, c.tier || 1))] * Math.exp(0.0762 * c.rep) + (c.tier === 1 ? 40000 * DATA_.countries[c.c].coef : 0)) * ((S.winfT && S.winfT[c.tier]) || 1)); // v119: TV fixa por divisão e reputação (antes dependia da folha salarial)
    });
    // v117: índice de preços da época = folha salarial mediana da 1.ª divisão face à da 1.ª época (1 a 4); escala os prémios de classificação
    var w1 = S.clubs.filter(function (c) { return c.tier === 1 && !c.isB; }).map(function (c) { return wageBill(c.id); }).sort(function (a, b) { return a - b; }), wm = w1.length ? w1[Math.floor(w1.length / 2)] : 0;
    if (!S.w0 && wm) S.w0 = wm; S.winf = S.w0 && wm ? clamp(wm / S.w0, 1, 4) : 1;
    // v119: o mesmo índice por divisão (a folha de cada divisão sobe a ritmos diferentes)
    S.w0T = S.w0T || {}; S.winfT = S.winfT || {};
    for (var tt = 1; tt <= 6; tt++) { var wt = S.clubs.filter(function (c) { return c.tier === tt && !c.isB; }).map(function (c) { return wageBill(c.id); }).sort(function (a, b) { return a - b; }), wmt = wt.length ? wt[Math.floor(wt.length / 2)] : 0; if (!S.w0T[tt] && wmt) S.w0T[tt] = wmt; S.winfT[tt] = S.w0T[tt] && wmt ? clamp(wmt / S.w0T[tt], 1, 4) : 1; }
    S.players && Object.keys(S.players).forEach(function (k) { var p = S.players[k]; p.g = 0; p.as = 0; p.ap = 0; p.rt = 0; p.ylw = 0; p.yg = 0; p.ya = 0; p.yas = 0; p.yrt = 0; p.yc = 0; p.rd = 0; p.mv = 0; p.cs = 0; });
  }

  // ---------- semana ----------
  function weekFixtures(w) { return S.fx.filter(function (f) { return f.w === w && !f.done; }); }
  function humanFixtures() { var hc = {}; S.humans.forEach(function (h) { hc[h.club] = 1; }); return weekFixtures(S.week).filter(function (f) { return hc[f.h] || hc[f.a]; }); }
  function simOthers() {
    var hc = {}; S.humans.forEach(function (h) { hc[h.club] = 1; });
    weekFixtures(S.week).forEach(function (f) { if (hc[f.h] || hc[f.a]) return; applyResult(f, quickSim(f)); });
  }
  function simFixture(f) { applyResult(f, quickSim(f)); }
  function endWeek() {
    msgPurge(false); // v316: o que ainda não chegou desta semana e já está resolvido não chega
    var first = S.nextOid; endWeek0();
    if (S.humans.length === 1) { var h = S.humans[0], k = S.season * 100 + S.week, n = 0; (h.msgs || []).slice().sort(function (a, b) { return a.id - b.id; }).forEach(function (m) { if (m.id >= first && m.k == null) { m.k = k; m.d = Math.min(5, Math.floor(n * 0.9 + rnd() * 1.6)); n++; } }); }
    // v65: tudo o que nasce no fim da semana fica com a data da semana nova (antes ficava com a da semana que acabou)
    S.humans.forEach(function (h) { (h.msgs || []).forEach(function (m) { if (m.id >= first) { m.s = S.season; m.w = S.week; m.dy = m.k != null ? m.d : 0; } }); });
    S.dayNow = 0; ageSweep(); // v81: aniversários da semana nova
  }
  // v161: Modo Online com 2 jornadas por dia (S.ritmo2): treino e olheiros mantêm o ritmo de 1 semana por dia real. Só avança numa das duas jornadas.
  function ritmoDia() { return !S.ritmo2 || S.week % 2 === 0; }
  function endWeek0() {
    // depois de todos os jogos da semana
    weekFixtures(S.week).forEach(function (f) { applyResult(f, quickSim(f)); });
    Object.keys(S.cups).forEach(function (k) { advanceCup(S.cups[k]); });
    advanceCL(); advanceEU('EL'); advanceEU('ECL'); advanceSUC(); advancePO();
    tmWeek(); // v203: Taça do Mundo (só Mundo Livre)
    // finanças, recuperação
    S.clubs.forEach(function (c) { var tvb = c.human >= 0 ? Math.round(c.tv * (1 + skOfClub(c, 'com', 'L') / 100)) : c.tv; c.bal += tvb - wageBill(c.id) - (c.human >= 0 ? upkeep(c) : 0); if (c.human >= 0) { led(c, 'tv', tvb); led(c, 'wages', -(wageBill(c.id) - staffBill(c.id))); led(c, 'staff', -staffBill(c.id)); led(c, 'upkeep', -upkeep(c)); } });
    ctWeek(); projWeek(); bancoWeek(); faixaWeek(); dilemaWeek(); feriasWeek();
    for (var k in S.players) {
      var p = S.players[k];
      var pc = p.club >= 0 ? S.clubs[p.club] : null;
      p.fit = Math.min(100, p.fit + ri(18, 26) + (dv(p, 'nat') - 10) * 0.5 + (pc && pc.tr ? (pc.tr - facBase(pc, 'tr')) * 0.5 : 0) + (pc ? (stfAb(pc, 'fit') - 8) * 0.35 + skOfClub(pc, 'man', 'L') : 0));
      if (p.inj > 2 && pc && rnd() < Math.max(0, (stfAb(pc, 'phy') - 8) * 0.03)) p.inj--;
      if (p.inj > 1 && pc && pc.md && rnd() < Math.max(0, (pc.md - facBase(pc, 'md')) * 0.04)) p.inj--;
      if (p.inj > 0) { p.inj--; if (p.inj === 0) { if ((p.injMax || 0) >= 6) { p.rust = Math.min(12, Math.round(p.injMax * 0.35)); p.fit = Math.min(p.fit, 55); } p.injT = null; msgClub(p.club, pname(p) + ' recuperado', pname(p) + ' já está recuperado' + (p.rust ? ', mas precisa de ' + p.rust + ' semana' + (p.rust === 1 ? '' : 's') + ' para recuperar o ritmo' : ' e disponível') + '.'); } }
      if (p.rust > 0 && p.inj === 0) p.rust--;
      p.mor += (70 + (pc ? 8 * lvOfClub(pc) + skOfClub(pc, 'man', 'R') : 0) - p.mor) * 0.05 + (pc ? (stfAb(pc, 'ass') - 8) * 0.04 : 0);
    }
    if (ritmoDia()) youthGrowth(); // v161: no Modo Online (2 jornadas por dia) o treino dos juniores anda 1x por dia, como antes
    if (S.week === 25) develop(0.5);
    if (S.week === 40) S.humans.forEach(function (h) {
      var exp = squad(h.club).filter(function (p) { return p.cy <= S.season; });
      if (exp.length) msg(h, 'Contratos a terminar!', 'Estes jogadores saem a custo zero no fim da época se não renovares: <b>' + exp.map(pname).join(', ') + '</b>. Abre a ficha de cada um e carrega em "Renovar".', { ctr: exp.map(function (p) { return p.id; }) });
    });
    if (WINDOW(S.week)) { processSched(); aiTransfers(); aiBids(); rumours(); if (S.week === WIN_S[1] || S.week === WIN_W[1]) { for (var dd = 0; dd < 3; dd++) { aiTransfers(); aiBids(); } deadlineNews(); } }
    dressWeek(); unrestWeek(); checkPromises(); ledMonth(); loanReport(); ensureKeepers(); if (!WINDOW(S.week) && S.week % 2 === 0) aiBids(true);
    youthWeek(); rarStick(); rarCheck(); scoutMonthly(); scoutWeek(); boardWeek(); watchAlerts();
    expireOffers(); negWeek();
    S.humans.forEach(function (h) { h.done = false; });
    S.turn = 0;
    // resumo para humanos
    S.humans.forEach(function (h) { weekSummary(h); });
    callReturn();
    S.week++;
    if (IB.indexOf(S.week) >= 0) callUps();
    loanOffers();
    if (S.week === WIN_S[1] + 1) newsAll('Mercado fechado', 'O mercado de transferências de verão fechou. Reabre em janeiro.');
    if (S.week === WIN_W[0]) newsAll('Mercado aberto', 'O mercado de inverno abriu. Fecha no final de janeiro.');
    if (S.week === WIN_W[1] + 1) newsAll('Mercado fechado', 'O mercado de inverno fechou.');
    if (S.week > SEASON_WEEKS) endSeason();
    if (WINDOW(S.week)) processSched();
  }
  function weekSummary(h) {
    var c = S.clubs[h.club];
    var played = S.fx.filter(function (f) { return f.w === S.week && f.done && (f.h === c.id || f.a === c.id); });
    played.forEach(function (f) {
      var gf = f.h === c.id ? f.hg : f.ag, ga = f.h === c.id ? f.ag : f.hg;
      var opp = S.clubs[f.h === c.id ? f.a : f.h].name;
      var res = gf > ga ? 'Vitória' : gf < ga ? 'Derrota' : 'Empate';
      if (f.ko && gf === ga) res = (f.pw === c.id ? 'Passámos' : 'Fomos eliminados') + ' nos penáltis (' + f.pt + ')';
      h.lastRes = { res: res };
    });
  }

  // ---------- desenvolvimento ----------
  function develop(mult) {
    mult = mult / RT(); // v161: Modo Online: as idades correm a metade, por isso a evolução por época também
    var mx = {}, k, p;
    for (k in S.players) { p = S.players[k]; if (p.club >= 0 && !p.yth && (p.ap || 0) > (mx[p.club] || 0)) mx[p.club] = p.ap; }
    for (k in S.players) {
      p = S.players[k]; var g = 0, cap = Math.min(p.pa, rarCap(p));
      // minutos: quem joga mais cresce mais (0,75 a 1,25)
      var playF = p.club < 0 ? 0.75 : 0.75 + 0.5 * clamp((p.ap || 0) / Math.max(6, mx[p.club] || 0), 0, 1);
      if (p.yth && p.club >= 0) playF = (0.85 + acE(S.clubs[p.club]) * 0.025) * ESC[escOf(p)].gm * (1 + (stfAb(S.clubs[p.club], 'yth') - 8) * 0.03);
      if (p.pos === 'GK' && p.club >= 0) playF *= 1 + (stfAb(S.clubs[p.club], 'gk') - 8) * 0.03;
      else if (p.club >= 0 && S.clubs[p.club].tr) playF *= 1 + (S.clubs[p.club].tr - facBase(S.clubs[p.club], 'tr')) * 0.012;
      if (p.own >= 0 && p.ap > 8) playF = Math.max(playF, 1.2);
      var age = sAge(p); // v81: idade no início da época (como antes), para a curva de evolução não mudar
      if (age <= 21) g = (cap - p.ca) * (0.22 + rnd() * 0.22) * playF;
      else if (age <= 24) g = (cap - p.ca) * (0.12 + rnd() * 0.18) * playF;
      else if (age <= 27) g = (cap - p.ca) * (0.04 + rnd() * 0.12) * playF + gauss() * 0.8;
      else if (age <= 30) g = gauss() * 2 - 1;
      else if (age <= 32) g = -ri(2, 6);
      else g = -ri(4, 11);
      if (g < 0 && age >= 29 && p.club >= 0 && S.clubs[p.club].human >= 0) g *= 1 - skOfClub(S.clubs[p.club], 'dev', 'R') / 100;
      var ca0 = p.ca; p.ca = clamp(Math.round(p.ca + g * mult), 20, Math.max(cap, p.ca));
      if (p.yth && p.club >= 0 && p.ca > escCap(p)) p.ca = Math.max(escCap(p), ca0);
    }
  }
  // marcos de fim de época que sobem a raridade (até 23 anos)
  function rarMilestones() {
    for (var k in S.players) {
      var p = S.players[k]; if (p.club < 0 || p.age > 23 || (p.ap || 0) < 15) continue;
      if (p.rt / p.ap >= 7.2) rarUp(p, 'grande época: nota média ' + (p.rt / p.ap).toFixed(2) + ' em ' + p.ap + ' jogos');
    }
  }

  // ---------- fim de época ----------
  function endSeason() {
    var season = S.season;
    seasonAwards(); bigAwards(); rarMilestones();
    var summary = [];
    // campeões
    Object.keys(S.leagues).forEach(function (k) {
      var L = S.leagues[k];
      L.groups.forEach(function (g, gi) {
        var t = standings(k, gi), champ = S.clubs[t[0].id];
        var title = L.name + (L.groups.length > 1 ? ' (' + L.groupNames[gi] + ')' : '');
        trophy(champ.id, title);
        summary.push({ lg: title, c: champ.name });
      });
    });
    S.hist.push({ s: season, champs: summary, cups: Object.keys(S.cups).map(function (c) { var cp = S.cups[c]; return { n: cp.name, w: cp.winner >= 0 ? S.clubs[cp.winner].name : '-' }; }), cl: S.cl && S.cl.winner >= 0 ? S.clubs[S.cl.winner].name : '-',
      top: topScorers(null, 1).map(function (p) { return fullName(p) + ' (' + S.clubs[p.club].name + ', ' + p.g + ' golos)'; })[0] || '-' });
    S._clq = clQualifiers(false); S._euq = euQualifiers(false); S._sup = supCandidates();
    var intl = intlSeasonEnd(); S.hist[S.hist.length - 1].intl = intl;
    boardSeasonEnd(); ctSeasonEnd();
    // avaliação dos humanos
    S.humans.forEach(function (h) {
      var c = S.clubs[h.club], L = S.leagues[c.lg], t = standings(c.lg, c.grp);
      var pos = t.findIndex(function (r) { return r.id === c.id; }) + 1;
      var obj = c._obj || objective(c);
      var ok = pos <= obj.pos;
      h.seasons.push({ s: season, club: c.name, lg: L.name, pos: pos });
      // v183: conquistas com Ouro único
      var row = t[pos - 1]; if (pos === 1) ouroEv(h, 'liga'); if (row && row.d === 0 && row.j >= 10) ouroEv(h, 'invicta');
      Object.keys(S.cups).forEach(function (cn) { if (S.cups[cn].winner === c.id) ouroEv(h, 'taca'); });
      if ((S.cl && S.cl.winner === c.id) || (S.eu && ['EL', 'ECL'].some(function (k) { return S.eu[k] && S.eu[k].winner === c.id; }))) ouroEv(h, 'europeu');
      if (h.seasons.length >= 10) ouroEv(h, 'epocas10');
      h._lv0 = L.tier;
      var tit = (pos === 1 ? 1 : 0) + Object.keys(S.cups).filter(function (cn) { return S.cups[cn].winner === c.id; }).length + (S.cl && S.cl.winner === c.id ? 1 : 0) + (S.eu ? ['EL', 'ECL'].filter(function (k) { return S.eu[k] && S.eu[k].winner === c.id; }).length : 0);
      if (tit) h.mm = mmOf(h) + tit * MM.title;
      msg(h, 'Fim de época ' + season + '/' + String(season + 1).slice(2), 'Terminaste a ' + L.name + ' em <b>' + pos + 'º lugar</b>. Objetivo: ' + obj.txt + '. ' + (ok ? 'A direção está <b>muito satisfeita</b> com o teu trabalho!' : 'A direção esperava mais, mas continua a confiar em ti.'));
      pzSeasonEnd(h, c, pos, ok); mtSeasonEnd(h, c, t, pos);
      var okPz = 0.5e6 * DATA_.countries[c.c].coef * (5 - Math.min(4, c.tier)) * ((S.winfT && S.winfT[c.tier]) || 1); c.bal += ok ? okPz : 0; if (ok) led(c, 'prize', okPz);
    });
    // prémios de classificação
    Object.keys(S.leagues).forEach(function (k) {
      var L = S.leagues[k], base = ([7e6, 1.6e6, 0.4e6, 0.11e6, 0.025e6, 0.012e6][L.tier - 1] || 0.012e6) * DATA_.countries[L.c].coef * ((S.winfT && S.winfT[L.tier]) || 1);
      L.groups.forEach(function (g, gi) { standings(k, gi).forEach(function (r, i, arr) { var pz = Math.round(base * (arr.length - i) / arr.length); S.clubs[r.id].bal += pz; led(S.clubs[r.id], 'prize', pz); }); });
    });
    updateReps();
    promoteRelegate();
    S.humans.forEach(function (h) { var c = S.clubs[h.club]; if (h._lv0 && S.leagues[c.lg] && S.leagues[c.lg].tier < h._lv0) ouroEv(h, 'subida'); delete h._lv0; }); // v183: subir de divisão
    negSeason();
    seasonPlayers();
    S.clubs.forEach(function (c) { if (c.led) c.led.s = {}; });
    S.season++; S.week = 1;
    startSeason(false); negDebts();
    S.clubs.forEach(function (c) { c._obj = objective(c); });
    S.humans.forEach(function (h) { var c = S.clubs[h.club]; msg(h, 'Nova época ' + S.season + '/' + String(S.season + 1).slice(2), 'Começa a nova época! Competição: <b>' + S.leagues[c.lg].name + '</b>. Objetivo da direção: <b>' + c._obj.txt + '</b>. Orçamento para transferências: <b>' + money(budget(c)) + '</b>.'); ensureBoard(h);});
  }
  function updateReps() {
    Object.keys(S.leagues).forEach(function (k) {
      var L = S.leagues[k];
      L.groups.forEach(function (g, gi) {
        var t = standings(k, gi), byRep = g.slice().sort(function (a, b) { return S.clubs[b].rep - S.clubs[a].rep; });
        t.forEach(function (r, i) { var c = S.clubs[r.id], exp = byRep.indexOf(r.id); c.rep = clamp(c.rep + (exp - i) * 0.35, 10, 99); });
      });
    });
  }
  function promoteRelegate() {
    Object.keys(DATA_.countries).forEach(function (cn) {
      var tiers = Object.keys(S.leagues).filter(function (k) { return S.leagues[k].c === cn; }).map(function (k) { return S.leagues[k]; }).sort(function (a, b) { return a.tier - b.tier; });
      var moves = []; // {id, from, to}
      for (var i = 0; i < tiers.length - 1; i++) {
        var up = tiers[i], lo = tiers[i + 1];
        var down = [], dper = Math.floor(up.down / up.groups.length), dex = up.down - dper * up.groups.length;
        up.groups.forEach(function (g, gi) { var n = up.downG ? (up.downG[gi] || 0) : dper + (gi < dex ? 1 : 0); if (n > 0) down = down.concat(standings(up.id, gi).slice(-n).map(function (r) { return r.id; })); });
        // promovidos: os melhores elegíveis
        var cands = [];
        var per = Math.floor(lo.up / lo.groups.length), extra = lo.up - per * lo.groups.length;
        var tabs = lo.groups.map(function (g, gi) { return standings(lo.id, gi); });
        var promoted = [], seconds = [];
        tabs.forEach(function (t) {
          var taken = 0;
          for (var j = 0; j < t.length && taken < per; j++) { if (eligibleUp(t[j].id, up.tier, moves)) { promoted.push(t[j].id); taken++; } }
          for (; j < t.length; j++) { if (eligibleUp(t[j].id, up.tier, moves)) { seconds.push(t[j]); break; } }
        });
        seconds.sort(function (a, b) { return b.pts / Math.max(1, b.j) - a.pts / Math.max(1, a.j) || (b.gm - b.gs) - (a.gm - a.gs); });
        for (var e = 0; e < extra && e < seconds.length; e++) promoted.push(seconds[e].id);
        var po = S.po && S.po[lo.id];
        if (po && po.winner >= 0 && lo.groups.length === 1) {
          if (po.kind === 'A') { var auto = [], t0 = tabs[0]; for (var q = 0; q < t0.length && auto.length < lo.up - 1; q++) if (eligibleUp(t0[q].id, up.tier, moves)) auto.push(t0[q].id); if (auto.indexOf(po.winner) < 0 && eligibleUp(po.winner, up.tier, moves)) promoted = auto.concat([po.winner]); }
          else if (po.kind === 'B' && po.up === up.id) {
            if (po.winner === po.x) { down = down.filter(function (x) { return x !== po.x; }); var ix = promoted.indexOf(po.y); if (ix >= 0) promoted.splice(ix, 1); else promoted.pop(); }
            else if (promoted.indexOf(po.y) < 0) { promoted.pop(); promoted.push(po.y); }
          }
        }
        down.forEach(function (id) { moves.push({ id: id, to: lo }); });
        promoted.forEach(function (id) { moves.push({ id: id, to: up }); });
      }
      // aplicar
      moves.forEach(function (mv) {
        var c = S.clubs[mv.id], from = S.leagues[c.lg];
        from.groups[c.grp] = from.groups[c.grp].filter(function (x) { return x !== c.id; });
        c._from = from.id; c._to = mv.to.id;
      });
      moves.forEach(function (mv) {
        var c = S.clubs[mv.id], L = mv.to;
        // grupo com menos equipas
        var gi = 0; L.groups.forEach(function (g, i) { if (g.length < L.groups[gi].length) gi = i; });
        L.groups[gi].push(c.id); c.lg = L.id; c.grp = gi;
        var wentUp = L.tier < c.tier; c.tier = L.tier;
        c.rep = clamp(c.rep + (wentUp ? 3 : -3), 10, 99);
        if (c.human >= 0) msg(S.humans[c.human], wentUp ? 'SUBIDA DE DIVISÃO!' : 'Descida de divisão', wentUp ? 'Parabéns! O ' + c.name + ' vai jogar na <b>' + L.name + '</b> na próxima época!' : 'O ' + c.name + ' desce para a <b>' + L.name + '</b>. É hora de reconstruir.');
        if (wentUp) trophy(c.id, 'Subida à ' + L.name);
        if (wentUp && c.human >= 0) pzMilestone(S.humans[c.human], 'up' + L.tier, '🚀 Subida à ' + L.name, 'O ' + c.name + ' subiu à ' + L.name + '. Um marco da carreira que merece prémio!');
      });
    });
  }
  function eligibleUp(id, toTier, moves) {
    var c = S.clubs[id]; if (!c.isB) return true;
    var par = S.clubs[c.parent]; var ptier = par.tier;
    moves.forEach(function (m) { if (m.id === par.id) ptier = m.to.tier; });
    return toTier > ptier;
  }
  function seasonPlayers() {
    rarStick(); // v252: antes de os jogos da época zerarem
    returnLoans();
    develop(0.5);
    // v81: as idades passam a ser as do primeiro dia da época nova (quem fez anos no verão sobe agora; quem já fez anos durante a época não volta a subir)
    S._dref = gameDay(S.season + 1, 1, 0); ageSweep(S._dref);
    var retired = 0;
    for (var k in S.players) {
      var p = S.players[k];
      p.hist.push({ s: S.season, c: p.lnc || (p.club >= 0 ? S.clubs[p.club].name : '-'), ap: p.ap, g: p.g }); delete p.lnc;
      if (p.hist.length > 12) p.hist.shift();
      p.tap = 0;
      // reformas
      if ((!dispProt(p) || p.age >= 39) && ((p.age >= 35 && rnd() < 0.45) || (p.age >= 33 && p.ca < 70 && rnd() < 0.4) || p.age >= 39 || (p.club < 0 && p.age >= 32 && rnd() < 0.5))) {
        if (p.club >= 0) msgClub(p.club, pname(p) + ' terminou a carreira', fullName(p) + ' (' + p.age + ' anos) anunciou que vai pendurar as chuteiras.');
        moveIdx(p, -1); delete S.players[k]; retired++; continue;
      }
      // contratos
      if (p.yth && p.club >= 0 && p.cy <= S.season) p.cy = S.season + RT() * ri(1, 3);
      else if (p.club >= 0 && p.cy <= S.season) {
        var c = S.clubs[p.club];
        if (c.human >= 0) { msg(S.humans[c.human], 'Contrato terminado: ' + pname(p), fullName(p) + ' saiu do clube a custo zero porque o contrato terminou.'); moveIdx(p, -1); }
        else if (rarOf(p) >= 3 || (rnd() < (p.ca > teamLevel(c.rep) - 5 ? 0.95 : 0.8) && p.ca > teamLevel(c.rep) - 25)) { p.cy = S.season + RT() * ri(1, 3); p.wage = starCap(p, c, wageFor(p.ca, p.age)); }
        else moveIdx(p, -1);
      }
      p.val = valueOf(p);
      if (p.club < 0) { p.listed = false; }
    }
    // camadas jovens: promoção, dispensas e nova fornada
    buildIndex();
    S.clubs.forEach(function (c) {
      var lvl = teamLevel(c.rep), prom = [], rel = [], ups = [], late = [];
      ensureFac(c); if (c.human < 0) { FAC_KEYS.forEach(function (k) { c[k] = facBase(c, k); }); c.tix = 1; }
      youthOf(c.id).slice().forEach(function (p) {
        p.rdy = 0;
        var e = escOf(p);
        if (e < JUN) { if (p.age >= ESC[e + 1].a0) { p.esc = e + 1; ups.push(p); } return; } // sobe só um escalão de cada vez
        var ready = p.ca >= lvl - 26 || p.pa >= lvl + 18, ok = p.ca >= lvl - 30 || p.pa >= lvl + 8;
        if (c.human >= 0) { if (p.age >= 19) late.push(p); return; } // v256: num clube humano, quem faz 19 anos fica à espera de decisão (ageOuts): subir ou dispensar
        if (p.age >= 19 || (p.age >= 18 && ready)) {
          if (ok && squad(c.id).length < (c.human < 0 ? 26 : 30)) { moveIdx(p, c.id, 0); p.wage = wageFor(p.ca, p.age); p.cy = S.season + RT() * ri(2, 4); p.val = valueOf(p); prom.push(p); }
          else { moveIdx(p, -1); p.listed = false; rel.push(p); }
        }
      });
      var e0 = escFirst(c), nk = clamp(Math.round(2 + Math.min(c.ac || 1, 20) / 2) + ri(0, 2), 3, 10);
      if (e0 < JUN) nk = Math.min(nk, Math.max(0, ESC[e0].mx - escList(c.id, e0).length));
      var kids = makeYouth(c, nk, false, e0);
      if (c.human >= 0) {
        var h = S.humans[c.human];
        if (ups.length) msg(h, 'Subidas de escalão na academia', [2, 1, 0].map(function (e) { var L = ups.filter(function (p) { return p.esc === e + 1; }); return L.length ? '<b>' + ESC[e].n + ' → ' + ESC[e + 1].n + ':</b> ' + L.map(function (p) { return '<a data-act="player" data-p="' + p.id + '">' + pname(p) + '</a> (' + p.age + ')'; }).join(', ') : ''; }).filter(Boolean).join('<br>') + '<br><span class="dim">Cada jovem sobe um escalão de cada vez, quando tem idade para isso.</span>');
        if (late.length) { rarCheck(); msg(h, '🎓 Juniores que fizeram 19 anos: decide', 'Chegaram à idade máxima dos Juniores: ' + late.map(function (p) { return '<a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a>'; }).join(', ') + '. Cada um tem de <b>subir à equipa principal</b> ou ser <b>dispensado</b>. Não dá para avançar os dias sem decidir.', { ao: 1 }); }
        if (prom.length || rel.length) msg(h, 'Juniores que fizeram 19 anos', (prom.length ? 'Subiram à equipa principal: ' + prom.map(function (p) { return pname(p) + ' (' + POS_PT[p.pos] + ', qual. ' + Math.round(p.ca / 2) + ')'; }).join(', ') + '. ' : '') + (rel.length ? 'Libertados por não terem nível: ' + rel.map(pname).join(', ') + '. Ficam disponíveis no mercado de jovens.' : ''));
        kids.sort(function (a, b) { return b.pa - a.pa; });
        if (kids.length) msg(h, 'Nova fornada na academia', 'Chegaram ' + kids.length + ' jovens aos ' + ESC[e0].n + ' (academia nível ' + c.ac + '). Os mais promissores: ' + kids.slice(0, 3).map(function (p) { return '<a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a> (' + POS_PT[p.pos] + ', ' + p.age + ', potencial ' + '★'.repeat(Math.floor(starsPA(p, c.id))) + ')'; }).join(', ') + '.');
      }
    });
    buildIndex();
    faMemo = freeAgents(); S.clubs.forEach(aiSquadBalance); faMemo = null; ensureKeepers();
    aiRelief();
    S.humans.forEach(function (h) {
      var c = S.clubs[h.club], sq = squad(c.id), added = [];
      var gks = sq.filter(function (p) { return p.pos === 'GK'; }).length;
      while (sq.length + added.length < 18 || gks < 2) {
        var pos = gks < 2 ? 'GK' : pick(POS.slice(1)); if (pos === 'GK') gks++;
        var yc = juniors(c.id).filter(function (y) { return gks >= 2 || y.pos === 'GK'; }).sort(function (a, b) { return b.ca - a.ca; })[0];
        if (yc) { moveIdx(yc, c.id, 0); yc.wage = wageFor(yc.ca, yc.age); yc.cy = S.season + RT() * 3; added.push(yc); continue; }
        added.push(newPlayer({ pos: pos, ca: teamLevel(c.rep) - 18 - rnd() * 10, age: ri(17, 20), origin: DATA_.countries[c.c].nat, club: c.id }));
      }
      if (added.length) msg(h, 'Juniores promovidos', 'O plantel estava curto, por isso a direção promoveu ' + added.length + ' juniores: ' + added.map(pname).join(', ') + '.');
    });
    // limpar agentes livres em excesso
    var fa = freeAgents().sort(function (a, b) { return b.ca - a.ca; });
    fa.forEach(function (p, i) { if (dispProt(p)) return; if ((i > 450 && p.age > 18) || (p.age >= 31 && rnd() < 0.5) || (p.age <= 18 && p.pa < 90 && rnd() < 0.5) || (p.age < 16 && !p.pros)) delete S.players[p.id]; });
    prunePool();
    S._dref = null;
  }
  // v163: poda de jogadores livres sem valor no fim de cada época (só Modo Online, S.ritmo2). Nunca apaga: quem tem contrato (club >= 0), emprestados,
  // olheiros/experiência, quem tem prémios, raridade >= 3 (lendários, pa >= 161), quem aparece em ofertas, negociações, cláusulas, mercado recente, hall of fame
  // ou vigilância dos treinadores, nem o que um treinador dispensou há menos de PODA.prot épocas (p.dispEp).
  var PODA = { porFaixa: 3, faixa: 10, kids: [165, 75, 60], idadeMax: 32, prot: 3 }; // kids: máximo de juniores livres por classe de raridade (Comum, Raro, Épico): a mistura 55/25/20 fica como no mundo sem poda
  function dispProt(p) { return !!(S.ritmo2 && p.dispEp != null && S.season - p.dispEp < PODA.prot); }
  function poolRefs() {
    var r = {};
    (S.offers || []).concat(S.addons || [], S.mkt || []).forEach(function (o) { if (o && o.pid != null) r[o.pid] = 1; });
    Object.keys(S.neg || {}).forEach(function (k) { var m = /:(\d+)/.exec(k); if (m) r[m[1]] = 1; });
    (S.hof || []).forEach(function (h) { [h.w].concat(Object.keys(h.n || {}).map(function (c) { return h.n[c]; })).forEach(function (rc) { for (var k in (rc || {})) (rc[k] || []).forEach(function (e) { if (e && e.pid != null) r[e.pid] = 1; }); }); });
    S.humans.forEach(function (h) { (h.watch || []).concat(h.seen || []).forEach(function (id) { r[id] = 1; }); Object.keys(h.ws || {}).forEach(function (k) { r[k] = 1; }); });
    return r;
  }
  function prunePool() {
    if (!S.ritmo2) return;
    var ref = poolRefs(), adults = {}, kids = [[], [], []], n = 0, before = 0;
    function del(p) { delete S.players[p.id]; n++; }
    freeAgents().forEach(function (p) {
      before++;
      if (p.pros || p.trial || onTrial(p) || (p.own != null && p.own >= 0) || (p.aw && p.aw.length) || rarOf(p) >= 3 || ref[p.id] || dispProt(p)) return;
      if (p.age <= 18) { var rc = Math.min(2, rarOf(p)); (kids[rc] = kids[rc] || []).push(p); return; }
      if (p.age > PODA.idadeMax) { del(p); return; }
      var key = p.pos + '|' + Math.floor(p.ca / PODA.faixa) + '|' + Math.min(2, rarOf(p)); (adults[key] = adults[key] || []).push(p);
    });
    Object.keys(adults).forEach(function (k) { adults[k].sort(function (a, b) { return b.ca - a.ca; }).slice(PODA.porFaixa).forEach(del); });
    kids.forEach(function (L, rc) { L.sort(function (a, b) { return (b.pa + b.ca * 0.3) - (a.pa + a.ca * 0.3); }).slice(PODA.kids[rc]).forEach(del); }); // os melhores de cada classe
    S._poda = { s: S.season, n: n, antes: before };
  }
  var faMemo = null;
  // v117: um clube da IA em saldo negativo vende o jogador mais bem pago (até 33 anos) a um clube com caixa, por 85% do valor
  function aiRelief() {
    var rich = S.clubs.filter(function (c) { return c.human < 0 && !c.isB && c.bal > 2e6; });
    S.clubs.forEach(function (c) {
      if (c.human >= 0 || c.isB || c.bal >= 0) return;
      var top = squad(c.id).filter(function (p) { return !p.sched && !onTrial(p) && p.age <= 33 && (p.own == null || p.own < 0 || p.own === c.id); }).sort(function (a, b) { return b.wage - a.wage; })[0];
      if (!top || top.wage * 52 < Math.abs(c.bal) * 0.5) return;
      var fee = Math.round(top.val * 0.85 / 1e4) * 1e4, bs = rich.filter(function (b) { return b.id !== c.id && b.bal > fee * 2 && squad(b.id).length < 30 && teamLevel(b.rep) + 30 > top.ca && b.rep >= c.rep - 10; });
      if (!bs.length) return;
      var b = bs[Math.floor(rnd() * bs.length)];
      completeTransfer(top.id, b.id, fee, Math.max(wageDemand(top, b.id), 50), ri(2, 4));
    });
  }
  function aiSquadBalance(c) {
    if (c.human >= 0) return;
    var sq = squad(c.id);
    var need = {}; ['GK', 'DC', 'DL', 'DR', 'HM', 'MC', 'ML', 'MR', 'WL', 'WR', 'AM', 'ST'].forEach(function (p) { need[p] = { GK: 3, DC: 4, DL: 2, DR: 2, HM: 0, MC: 4, ML: 2, MR: 2, WL: 0, WR: 0, AM: 2, ST: 3 }[p]; });
    sq.forEach(function (p) { need[p.pos]--; });
    Object.keys(need).forEach(function (pos) {
      for (var i = 0; i < need[pos]; i++) {
        if (squad(c.id).length >= 25) return; // v125: a IA já não enche o plantel acima de 25 por causa das posições
        var fa = (faMemo || freeAgents()).filter(function (p) { return p.club < 0 && p.pos === pos && p.ca > teamLevel(c.rep) - 25 && p.ca < teamLevel(c.rep) + 10; })[0];
        if (fa) { moveIdx(fa, c.id); fa.cy = S.season + RT() * ri(1, 3); fa.wage = wageFor(fa.ca, fa.age); }
        else newPlayer({ pos: pos, ca: teamLevel(c.rep) - 5 + gauss() * 8, age: ri(19, 30), origin: rnd() < 0.6 ? DATA_.countries[c.c].nat : foreignOrigin(c.c), club: c.id });
      }
    });
    var yy = youthOf(c.id); if (yy.length > 11) yy.slice().sort(function (a, b) { return a.pa - b.pa; }).slice(0, yy.length - 9).forEach(function (p) { moveIdx(p, -1); });
    sq = squad(c.id);
    if (sq.length > 26) sq.sort(function (a, b) { return a.ca - b.ca; }).slice(0, sq.length - 26).forEach(function (p) { moveIdx(p, -1); });
    autoLineup(c);
  }

  // ---------- camadas jovens ----------
  function youthWage(p) { return Math.max(50, Math.round(wageFor(p.ca, p.age) * 0.25 / 50) * 50); }
  function makeYouth(c, n, initial, e) {
    var lvl = teamLevel(c.rep), cn = DATA_.countries[c.c], out = [], ac = acE(c); if (e == null) e = JUN; var E = ESC[e];
    for (var i = 0; i < n; i++) {
      var wonder = rnd() < 0.0004 + ac * 0.00008; // v148: lendário na academia é raríssimo
      var pa = wonder ? ri(161, 185) : clamp(Math.round(lvl - 6 + ac * 0.6 + gauss() * 12), 50, 158);
      var age = initial ? ri(E.a0, E.a1) : e === JUN ? ri(16, 17) : E.a0;
      var ca = clamp(lvl - 32 - rnd() * 14 + (age - 15) * 3, 20, Math.min(120, E.cap, Math.max(20, E.f * pa - 3))); ca = Math.min(ca, pa - 4);
      var p = newPlayer({ pos: pick(POS), ca: ca, age: age, pa: pa, origin: rnd() < 0.9 ? cn.nat : foreignOrigin(c.c), club: c.id, yth: 1 });
      p.esc = e; p.cy = S.season + RT() * ri(1, 3); p.wage = youthWage(p); p.val = valueOf(p); out.push(p);
    }
    return out;
  }
  function freeKids() { var o = []; for (var k in S.players) { var p = S.players[k]; if (p.club < 0 && p.age <= 18) o.push(p); } return o; }
  // v105: subir ao plantel principal exige um contrato profissional (o primeiro): promoteCheck valida, promoteDo muda o jogador, promoteYouth faz as duas com o contrato por defeito
  // v256: juniores com 19 anos ou mais num clube humano: têm de subir à equipa principal ou ser dispensados antes de os dias avançarem.
  // Calculado de cada vez (sem marca guardada), por isso vale também para saves antigos. O mais velho primeiro, depois a melhor qualidade.
  function ageOuts(cid) { var c = S.clubs[cid]; if (!c || c.human < 0) return []; return juniors(cid).filter(function (p) { return p.age >= 19 && p.own < 0; }).sort(function (a, b) { return b.age - a.age || b.ca - a.ca || a.id - b.id; }); }
  function ageOutNext(hIdx) { var h = S.humans[hIdx]; return h ? ageOuts(h.club)[0] || null : null; }
  function ageOutInfo(p) { var ck = promoteCheck(p.id); return { can: ck.ok, why: ck.ok ? '' : ck.txt, wage: sentContract(p) ? p.w0 : Math.round(contractPreview(S.clubs[p.club].human, p.id, { wage: 100, yrs: 3 }, 'pro').W0 / 50) * 50, comp: releaseComp(p), sent: sentContract(p) }; }
  function promoteCheck(pid) {
    var p = S.players[pid], c = p && S.clubs[p.club];
    if (!p || !p.yth) return { ok: false, txt: 'Este jogador não está na academia.' };
    if (escOf(p) < JUN || p.age < 16) return { ok: false, txt: 'Só os Juniores (16 a 18 anos) podem subir à equipa principal. ' + fullName(p) + ' está nos ' + ESC[escOf(p)].n + '.' };
    if (squad(c.id).length >= 30) return { ok: false, txt: 'O plantel principal está cheio (máx. 30).' };
    if (swapWait(p)) return { ok: false, txt: fullName(p) + ' foi enviado para a academia há pouco: espera ' + swapWait(p) + ' semana' + (swapWait(p) > 1 ? 's' : '') + ' para o fazer subir.' };
    return { ok: true };
  }
  function promoteDo(p) {
    var c = S.clubs[p.club], early = p.age < 18; if (early) p.prec = 1;
    moveIdx(p, c.id, 0); p.mor = 85; p.val = valueOf(p); p.jn = nowT();
    if (c.human < 0) autoLineup(c); else if (!p.grad) { p.grad = 1; coachXp(S.humans[c.human], 25 + Math.max(0, Math.min(25, (p.pa - 100) / 4)), 'Jovens promovidos'); fmAdd(c.id, 'up', 1); pzMilestone(S.humans[c.human], 'grad1', '🎓 Primeiro jovem formado na equipa principal', fullName(p) + ' saiu da tua academia e subiu à equipa principal. É o primeiro, e isso merece uma caixa!'); }
    return early;
  }
  function promoteYouth(pid) {
    var ck = promoteCheck(pid); if (!ck.ok) return ck;
    var p = S.players[pid];
    if (sentContract(p)) { p.wage = p.w0; p.cy = p.cy0; } else { p.wage = Math.max(p.wage, wageFor(p.ca, p.age)); p.cy = S.season + RT() * 3; } // v181: quem foi enviado volta com o contrato que tinha (sem renovar)
    delete p.w0; delete p.cy0;
    var early = promoteDo(p);
    return { ok: true, txt: fullName(p) + ' subiu à equipa principal!' + (early ? ' Subiu antes dos 18: até fazer 18 anos ganha menos 25% de pontos de evolução.' : '') };
  }
  // v181: enviar um jogador da equipa principal com idade de camada jovem para a Academia (o contrário de promoteYouth)
  var SQ_MIN = 16, SWAP_WK = 4; // SWAP_WK: semanas mínimas entre enviar e subir (e subir e enviar) — p.jn marca a última troca
  function swapWait(p) { return p.jn == null ? 0 : Math.max(0, SWAP_WK - (nowT() - p.jn)); }
  function sentContract(p) { return p.w0 != null && p.cy0 > S.season; } // contrato de equipa principal guardado ao enviar (ainda válido)
  function youthSendCheck(hIdx, pid) {
    var h = S.humans[hIdx], p = S.players[pid], c = h && S.clubs[h.club];
    if (!p || !c || p.club !== c.id) return { ok: false, txt: 'Jogador inválido.' };
    if (p.yth) return { ok: false, txt: fullName(p) + ' já está na academia.' };
    if (!featOpen(h, 'youth')) return { ok: false, txt: 'A Academia ainda não está desbloqueada.' };
    if (p.age > ESC[JUN].a1) return { ok: false, txt: fullName(p) + ' tem ' + p.age + ' anos: só até aos ' + ESC[JUN].a1 + ' anos pode ir para a academia.' };
    if (p.own >= 0) return { ok: false, txt: 'Os emprestados não podem ir para a academia.' };
    if (p.trial) return { ok: false, txt: 'Um jogador à experiência não pode ir para a academia.' };
    if (p.sched) return { ok: false, txt: 'Tem uma transferência agendada.' };
    if (p.cy - S.season <= RT()) return { ok: false, txt: 'O contrato de ' + fullName(p) + ' acaba nesta época (ou já acabou): renova-o ou decide o futuro dele antes.' };
    if (swapWait(p)) return { ok: false, txt: fullName(p) + ' mudou de equipa há pouco: espera ' + swapWait(p) + ' semana' + (swapWait(p) > 1 ? 's' : '') + '.' };
    var e = escForAge(p.age);
    if (!escOpen(c, e)) return { ok: false, txt: 'O escalão de ' + ESC[e].n + ' (' + ESC[e].a0 + '-' + ESC[e].a1 + ' anos) só abre com a academia no nível ' + ESC[e].ac + '.' };
    if (escList(c.id, e).length >= ESC[e].mx) return { ok: false, txt: 'Os ' + ESC[e].n + ' estão cheios (máx. ' + ESC[e].mx + ').' };
    if (p.sentS === S.season) return { ok: false, txt: fullName(p) + ' já foi enviado para a academia nesta época.' };
    if (c.sentS === S.season && (c.sentN || 0) >= 2) return { ok: false, txt: 'Já enviaste 2 jogadores para a academia nesta época (máximo por época).' };
    if (squad(c.id).length <= SQ_MIN) return { ok: false, txt: 'A equipa principal ficava com menos de ' + SQ_MIN + ' jogadores.' };
    if ((S.offers || []).some(function (o) { return o.pid === pid && o.st === 'pend'; })) return { ok: false, txt: 'Tem uma proposta em curso: responde-lhe primeiro.' };
    return { ok: true, e: e };
  }
  function youthSend(hIdx, pid) {
    var ck = youthSendCheck(hIdx, pid); if (!ck.ok) return ck;
    var p = S.players[pid], c = S.clubs[p.club];
    c.tac.xi = c.tac.xi.map(function (x) { return x === pid ? -1 : x; }); c.tac.subs = c.tac.subs.filter(function (x) { return x !== pid; });
    if (c.sentS !== S.season) { c.sentS = S.season; c.sentN = 0; } c.sentN++; p.sentS = S.season; p.grad = 1; // v181: só a 1.ª subida de cada jogador dá XP/objetivo/marco; nunca depois de um envio
    idxDel(p); p.w0 = p.wage; p.cy0 = p.cy; p.jn = nowT(); p.yth = 1; p.esc = ck.e; p.listed = false; delete p.prec; p.wage = youthWage(p); idxAdd(p); p.val = valueOf(p);
    if (c.tac.auto) autoLineup(c);
    return { ok: true, txt: fullName(p) + ' foi para os ' + ESC[ck.e].n + '. Pode voltar à equipa principal quando for Júnior (16 anos ou mais).' };
  }
  // indemnização de dispensa: na academia 8 semanas de salário; quem foi enviado da equipa principal paga pelo contrato que tinha
  function releaseComp(p) { return sentContract(p) ? Math.round(p.w0 * 52 * Math.max(0, p.cy0 - S.season) / RT() * 0.5) : Math.round(p.wage * 8); }
  function releaseYouth(pid) {
    var p = S.players[pid], c = S.clubs[p.club]; var comp = releaseComp(p);
    c.bal -= comp; moveIdx(p, -1); p.listed = false; delete p.w0; delete p.cy0;
    return 'Dispensaste ' + fullName(p) + ' da academia (indemnização ' + money(comp) + ').';
  }
  function upgradeCost(c, key) { return Math.round(Math.exp(c.rep * 0.045) * 4000 * ((c[key] || 1) + 1) / 1000) * 1000; }
  function upgrade(hIdx, key) {
    var c = S.clubs[S.humans[hIdx].club], cost = upgradeCost(c, key);
    if ((c[key] || 1) >= (key === 'ac' ? AC_MAX : 20)) return { ok: false, txt: 'Já está no nível máximo.' };
    if (key === 'ac' && busy(c, 'ac')) return { ok: false, txt: 'Já há uma obra em curso na academia.' };
    if (c.bal < cost) return { ok: false, txt: 'Não tens dinheiro suficiente (' + money(cost) + ').' };
    c.bal -= cost; c[key] = (c[key] || 1) + 1;
    if (key === 'ac') { coachXp(S.humans[hIdx], 20 + c.ac, 'Evolução da academia'); fmAdd(c.id, 'ac', 1); }
    var op = key === 'ac' ? escOpened(c) : null;
    return { ok: true, txt: (key === 'ac' ? 'Academia' : 'Rede de olheiros') + ' melhorada para o nível ' + c[key] + '.' + (op ? ' Abriu o escalão de ' + op.n + ' (' + op.a0 + '-' + op.a1 + ' anos) e chegaram os primeiros jovens.' : '') };
  }
  function youthGrowth() {
    for (var k in S.players) {
      var p = S.players[k];
      if (p.yth && p.club >= 0 && p.ca < p.pa && p.ca < escCap(p)) {
        var c = S.clubs[p.club], g = (p.pa - p.ca) * (0.002 + 0.0004 * acE(c)) * (0.5 + rnd()) * (p.age <= 17 ? 1.2 : 1) * (1 + (stfAb(c, 'yth') - 8) * 0.04) * ESC[escOf(p)].gm * (1 + skOfClub(c, 'dev', 'L') / 100);
        p.ca = Math.min(escCap(p), Math.round((p.ca + g) * 100) / 100);
      }
    }
  }
  var Y_GW = { GK: 0, DC: 0.3, DL: 0.4, DR: 0.4, HM: 0.6, MC: 1.2, ML: 1.4, MR: 1.4, WL: 2, WR: 2, AM: 2, ST: 3.2 }, Y_AW = { GK: 0.05, DC: 0.4, DL: 1, DR: 1, HM: 0.8, MC: 1.6, ML: 1.8, MR: 1.8, WL: 2.2, WR: 2.2, AM: 2.4, ST: 1.2 };
  // simula um jogo de um escalão jovem (juniores por defeito), atribui estatísticas e pontos de evolução a cada jogador
  function ySim(c, oc, ko, ptsMult, nPl, e, pref) {
    if (e == null) e = JUN;
    var N = nPl || ESC[e].np, ys = yPickPref(escList(c.id, e), pref, N), oy = escOpp(oc.id, e).sort(function (a, b) { return b.ca - a.ca; }).slice(0, N);
    var avg = function (a) { return a.reduce(function (t, p) { return t + p.ca; }, 0) / a.length; }, mine = avg(ys);
    var sa = mine + acE(c) * 0.8 + (stfAb(c, 'yth') - 8) * 0.4, sb = (oy.length >= Math.min(7, N) ? avg(oy) : mine * clamp(1 + (oc.rep - c.rep) / 120, 0.82, 1.22)) + acE(oc) * 0.8;
    var r = clamp(sa / sb, 0.62, 1.5), gf = Math.min(7, poisson(1.35 * Math.pow(r, 1.7))), ga = Math.min(7, poisson(1.35 * Math.pow(1 / r, 1.7))), sc = [], as = [], pen = null;
    for (var i = 0; i < gf; i++) {
      var p = wpick(ys, ys.map(function (x) { return Y_GW[x.pos] || 1; })); p.yg = (p.yg || 0) + 1; sc.push(p);
      if (rnd() < 0.7) { var q = wpick(ys.filter(function (x) { return x !== p; }), ys.filter(function (x) { return x !== p; }).map(function (x) { return Y_AW[x.pos] || 1; })); if (q) { q.yas = (q.yas || 0) + 1; as.push(q); } }
    }
    var win = gf > ga, draw = gf === ga;
    if (ko && draw) { pen = rnd() < clamp(0.5 + (sa - sb) * 0.012, 0.2, 0.8); win = pen === true; }
    ys.forEach(function (p) {
      var g = sc.filter(function (x) { return x === p; }).length, a = as.filter(function (x) { return x === p; }).length;
      var rt = clamp(6.1 + (gf - ga) * 0.18 + g * 0.9 + a * 0.55 + (rnd() - 0.5) * 1.3 + (p.pos === 'GK' && ga === 0 ? 0.6 : 0) + (p.pos === 'DC' && ga === 0 ? 0.3 : 0), 4.5, 10);
      p.ya = (p.ya || 0) + 1; p.yrt = (p.yrt || 0) + rt; if (p.tal) talMatch(p, { g: g, a: a, cs: ga === 0, ko: ko });
      var pts = (1 + (win ? 1 : draw ? 0.5 : 0) + g * 2 + a + (rt >= 7.5 ? 2 : rt >= 6.8 ? 1 : 0) + (p.pos === 'GK' && ga === 0 ? 1.5 : 0)) * (ptsMult || 1);
      if (NOPTS) p.ylast = Math.round(pts * 10) / 10; else addPts(p, pts, PSRC);
    });
    // v76: os suplentes também entram (substituições livres nos escalões de formação) e ganham metade dos pontos
    var NB = N <= 7 ? (ESC[e].nb || 0) : 0, bs = escList(c.id, e).filter(function (p) { return ys.indexOf(p) < 0 && !(p.inj > 0); }).sort(function (a, b) { return b.ca - a.ca; }).slice(0, NB);
    bs.forEach(function (p) {
      var rt = clamp(6 + (gf - ga) * 0.1 + (rnd() - 0.5) * 1, 4.5, 8.5);
      p.ya = (p.ya || 0) + 1; p.yrt = (p.yrt || 0) + rt;
      var pts = 0.5 * (1 + (win ? 1 : draw ? 0.5 : 0) + (rt >= 7.5 ? 2 : rt >= 6.8 ? 1 : 0)) * (ptsMult || 1);
      if (NOPTS) p.ylast = Math.round(pts * 10) / 10; else addPts(p, pts, PSRC + ' (suplente)');
    });
    return { ys: ys, bs: bs, gf: gf, ga: ga, sc: sc, as: as, win: win, draw: draw && !ko, pen: pen, n: N };
  }
  // v56: escolhe os N jogadores, primeiro os da equipa fixa (pref = ids) que estejam aptos, depois os melhores
  function yPickPref(list, pref, N) {
    var srt = list.filter(function (p) { return !(pref && pref.length && p.inj > 0); }).sort(function (a, b) { return b.ca - a.ca; }), out = [];
    if (pref && pref.length) pref.forEach(function (id) { var p = srt.filter(function (x) { return x.id === id; })[0]; if (p && out.length < N) out.push(p); });
    srt.forEach(function (p) { if (out.length < N && out.indexOf(p) < 0) out.push(p); });
    if (out.length < N) list.forEach(function (p) { if (out.length < N && out.indexOf(p) < 0) out.push(p); });
    return out;
  }
  function ptsTable(rows) {
    rows = rows.filter(function (x) { return x[0]; }).sort(function (a, b) { return (a[2] ? 1 : 0) - (b[2] ? 1 : 0) || b[1] - a[1]; });
    return '<table class="nosort ptst"><tr><th>Jogador</th><th class="n">Pontos</th><th class="n">Total</th></tr>' + rows.map(function (x) { return '<tr><td><a data-act="player" data-p="' + x[0].id + '">' + pname(x[0]) + '</a>' + (x[2] ? ' <span class="dim">(suplente)</span>' : '') + '</td><td class="n"><b class="win">+' + (+x[1]).toFixed(1) + '</b></td><td class="n">' + Math.floor(x[0].ypt || 0) + '</td></tr>'; }).join('') + '</table>';
  }
  // linhas da tabela de pontos: titulares e suplentes de um ySim
  function yRows(R) { return R.ys.map(function (p) { return [p, p.ylast || 0]; }).concat((R.bs || []).map(function (p) { return [p, p.ylast || 0, 1]; })); }
  // v309: opções por escalão (Opções): sim = o escalão joga (e ganha pontos); live = o jogo fica à espera para ver ao vivo
  function escOpt(h, e) { var o = h && h.eo && h.eo[e]; return { sim: !o || o.sim !== false, live: !!(o && o.live) }; }
  function setEscOpt(h, e, k, v) { h.eo = h.eo || {}; var o = h.eo[e] = h.eo[e] || {}; o[k] = !!v; if ((k === 'sim' || k === 'live') && !v && h.ylg) { ylgClean(h, e); delete h.ylg[e]; } }
  // jogos à espera de serem vistos ao vivo
  function ylgPending(h) {
    var out = []; if (!h || !h.ylg) return out; var c = S.clubs[h.club];
    for (var e = JUN; e >= 0; e--) { var p = h.ylg[e]; if (p && escOpt(h, e).sim && escOpt(h, e).live && S.clubs[p.oc] && escOpen(c, e)) out.push({ e: e, n: ESC[e].n, oc: p.oc, on: S.clubs[p.oc].name, t: escFmt(e).t }); }
    return out;
  }
  function ylgLive(slot, e) {
    var h = S.humans[slot], p = h && h.ylg && h.ylg[e]; if (!p) return null;
    var c = S.clubs[h.club], o = S.clubs[p.oc]; if (!c || !o || escList(c.id, e).filter(function (x) { return !(x.inj > 0); }).length < escFmt(e).n) return null;
    ylgClean(h, e); var opp = escOpp(o.id, e).filter(function (x) { return !(x.inj > 0); }); if (opp.length < escFmt(e).n) opp = ylgFake(h, c, o, e);
    var f = { h: c.id, a: o.id, comp: 'YT', lgm: 1, w: S.week, ko: false, n: true, yt: true };
    var M = new LiveMatch(f, [ySide(c, slot, null, null, e), ySide(o, -1, null, null, e, opp)]), nb = escFmt(e).nb; M.subsLeft = [nb, nb]; return M;
  }
  // os clubes do computador não têm jogadores nos escalões mais novos: cria-se uma equipa temporária, com força perto da nossa e ajustada pela reputação, que se apaga no fim
  function ylgFake(h, c, o, e) {
    var mine = escList(c.id, e), avg = mine.reduce(function (t, p) { return t + p.ca; }, 0) / Math.max(1, mine.length) || 40, k = clamp(1 + (o.rep - c.rep) / 120, 0.82, 1.22), Fm = escFmt(e), F = FORMATIONS[Fm.def], extra = ['DC', 'MC', 'ST', 'DL', 'DR', 'ML'], out = [], ids = [];
    for (var i = 0; i < Fm.n + Fm.nb; i++) {
      var pos = i < F.length ? F[i] : extra[(i - F.length) % extra.length], ca = avg * k * (0.92 + rnd() * 0.16);
      var p = newPlayer({ pos: pos, ca: ca, age: ESC[e].a0 + ri(0, 1), pa: Math.round(ca + 10), origin: 'POR', club: -1, yth: 1, keepPos: true }); p.tmpy = 1; p.esc = e; S.players[p.id] = p; out.push(p); ids.push(p.id);
    }
    h.ylg[e].tmp = ids; return out;
  }
  function ylgClean(h, e) { var p = h.ylg && h.ylg[e]; if (p && p.tmp) { p.tmp.forEach(function (id) { delete S.players[id]; }); delete p.tmp; } }
  function ylgMsg(h, c, e, oc, gf, ga, rows, sc, ys) {
    var tb = ptsTable(rows);
    if (e !== JUN) { msg(h, 'Escalões de formação: pontos de evolução', '<b>' + ESC[e].n + ' ' + gf + '-' + ga + ' ' + oc.name + ' ' + ESC[e].n + '</b> <span class="dim">· ' + escFmt(e).t + '</span>' + tb); return; }
    msg(h, 'Juniores ' + gf + '-' + ga + ' ' + oc.name + ' Juniores: pontos de evolução', tb + '<br><span class="dim">Futebol de 7. Gasta os pontos na ficha de cada jovem (treino intensivo ou de potencial).</span>');
    var cnt = {}; sc.forEach(function (p) { cnt[p.id] = (cnt[p.id] || 0) + 1; });
    Object.keys(cnt).forEach(function (id) { if (cnt[id] >= 2) { var p = S.players[id]; p.ca = Math.min(p.pa, Math.round((p.ca + 0.6) * 100) / 100); msg(h, 'Jovem em destaque: ' + pname(p), '<a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a> marcou ' + cnt[id] + ' golos nos juniores (' + c.name + ' ' + gf + '-' + ga + ' ' + oc.name + ' Juniores). Está a crescer a olhos vistos!'); } });
    h.yres.unshift({ s: S.season, w: S.week, opp: oc.name, gf: gf, ga: ga, sc: sc.map(pname) }); if (h.yres.length > 14) h.yres.pop();
    ys.forEach(function (p) { if (!p.rdy && p.age <= 18 && p.ca >= teamLevel(c.rep) - 14) { p.rdy = 1; msg(h, 'Pronto para a equipa principal: ' + pname(p), '<a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a> (' + POS_PT[p.pos] + ', ' + p.age + ' anos) já tem nível para treinar com os mais velhos. Vê o separador Academia.'); } });
  }
  // resultado de um jogo de escalão visto ao vivo: res = {gf, ga, det: {id: {g, a, rt}}}
  function ylgApply(slot, e, res) {
    var h = S.humans[slot], p = h && h.ylg && h.ylg[e]; if (!p) return null; var c = S.clubs[h.club], oc = S.clubs[p.oc]; ylgClean(h, e); delete h.ylg[e];
    var win = res.gf > res.ga, draw = res.gf === res.ga, mult = 0.6 * ESC[e].pm, rows = [], sc = [], ys = [];
    PSRC = e === JUN ? 'Liga de juniores' : 'Liga de ' + ESC[e].n.toLowerCase();
    Object.keys(res.det).forEach(function (id) {
      var q = S.players[id]; if (!q || !q.yth) return; var d = res.det[id], rt = d.rt || 6; ys.push(q);
      q.ya = (q.ya || 0) + 1; q.yrt = (q.yrt || 0) + rt; q.yg = (q.yg || 0) + d.g; q.yas = (q.yas || 0) + d.a; if (q.tal) talMatch(q, { g: d.g, a: d.a, cs: res.ga === 0, ko: false });
      for (var i = 0; i < d.g; i++) sc.push(q);
      var v = addPts(q, (1 + (win ? 1 : draw ? 0.5 : 0) + d.g * 2 + d.a + (rt >= 7.5 ? 2 : rt >= 6.8 ? 1 : 0) + (q.pos === 'GK' && res.ga === 0 ? 1.5 : 0)) * mult, PSRC);
      rows.push([q, v]);
    });
    PSRC = 'Jogo dos juniores'; ylgMsg(h, c, e, oc, res.gf, res.ga, rows, sc, ys);
    return { n: ESC[e].n, opp: oc.name, gf: res.gf, ga: res.ga };
  }
  function youthMatch(h) {
    var c = S.clubs[h.club];
    var opps = S.leagues[c.lg].groups[c.grp].filter(function (x) { return x !== c.id; }); if (!opps.length) return;
    h.ylg = h.ylg || {};
    // escalões mais novos: jogos com menos pontos (um só resumo por semana)
    var low = [], lvd = [];
    for (var e = JUN - 1; e >= 0; e--) {
      if (!escOpen(c, e) || escList(c.id, e).length < 5) continue;
      var op = escOpt(h, e); ylgClean(h, e); delete h.ylg[e]; // um jogo que ficou por ver passa a ser simulado já na semana seguinte? Não: apaga-se e joga-se o novo
      if (!op.sim) continue;
      if (op.live) { h.ylg[e] = { oc: pick(opps), s: S.season, w: S.week }; lvd.push(e); continue; }
      PSRC = 'Liga de ' + ESC[e].n.toLowerCase(); var oe = S.clubs[pick(opps)], Re = ySim(c, oe, false, 0.6 * ESC[e].pm, ESC[e].np, e); PSRC = 'Jogo dos juniores';
      low.push('<b>' + ESC[e].n + ' ' + Re.gf + '-' + Re.ga + ' ' + oe.name + ' ' + ESC[e].n + '</b> <span class="dim">· ' + escFmt(e).t + '</span>' + ptsTable(yRows(Re)));
    }
    if (low.length) msg(h, 'Escalões de formação: pontos de evolução', low.join('') + '<span class="dim">Os Juvenis jogam futebol de 7 e os Iniciados e Infantis futebol de 5; os suplentes também entram e ganham metade dos pontos. Nos escalões mais novos os jogos dão menos pontos e os jovens têm um teto de qualidade até subirem de escalão.</span>');
    if (juniors(c.id).length >= 5) {
      var oj = escOpt(h, JUN); ylgClean(h, JUN); delete h.ylg[JUN];
      if (oj.sim && oj.live) { h.ylg[JUN] = { oc: pick(opps), s: S.season, w: S.week }; lvd.push(JUN); }
      else if (oj.sim) {
        PSRC = 'Liga de juniores'; var oc = S.clubs[pick(opps)], R = ySim(c, oc, false, 0.6); PSRC = 'Jogo dos juniores';
        ylgMsg(h, c, JUN, oc, R.gf, R.ga, yRows(R), R.sc, R.ys);
      }
    }
    if (lvd.length) msg(h, 'Jogos dos escalões prontos para ver ao vivo', 'Tens ' + lvd.length + (lvd.length === 1 ? ' jogo' : ' jogos') + ' à espera: ' + lvd.map(function (x) { return ESC[x].n; }).join(', ') + '. Abre o Painel e toca em <b>Ver ao vivo</b>. Se avançares sem ver, o jogo não se joga e não há pontos.', { yl: 1 });
  }

  // ---------- rede de olheiros por cidade (camadas jovens) ----------
  var SC_FOREIGN = { BRA: ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Porto Alegre'], AFR: ['Luanda', 'Bissau', 'Praia', 'Maputo', 'Lagos', 'Acra', 'Dacar', 'Abidjan'], LAT: ['Buenos Aires', 'Montevideu', 'Bogotá', 'Santiago'], ENG: ['Londres', 'Manchester', 'Liverpool', 'Birmingham'], ESP: ['Madrid', 'Barcelona', 'Sevilha', 'Bilbau'], ITA: ['Milão', 'Roma', 'Nápoles', 'Turim'], GER: ['Munique', 'Berlim', 'Hamburgo', 'Dortmund'], FRA: ['Paris', 'Lyon', 'Marselha', 'Lille'], NED: ['Roterdão', 'Bruxelas'], BAL: ['Belgrado', 'Zagreb', 'Sarajevo'], NOR: ['Oslo', 'Estocolmo', 'Copenhaga'] };
  var SC_GROUPS = { POR: 'Portugal', BRA: 'Brasil', AFR: 'África', LAT: 'América Latina', ENG: 'Inglaterra', ESP: 'Espanha', ITA: 'Itália', GER: 'Alemanha', FRA: 'França', NED: 'Países Baixos e Bélgica', BAL: 'Balcãs', NOR: 'Escandinávia' };
  function scoutRegions() {
    var out = [], gn = (S.leagues.POR5 && S.leagues.POR5.groupNames) || [];
    gn.forEach(function (n) { out.push({ id: 'POR:' + n, o: 'POR', n: n, g: 'POR' }); });
    Object.keys(SC_FOREIGN).forEach(function (o) { SC_FOREIGN[o].forEach(function (n) { out.push({ id: o + ':' + n, o: o, n: n, g: o }); }); });
    return out;
  }
  function regionById(id) { return scoutRegions().filter(function (r) { return r.id === id; })[0]; }
  function scoutLvl(c) { return (c.sc || 5) + (c.staff && c.staff.scu ? (c.staff.scu.ab - 8) * 0.4 : 0); }
  // v268: os olheiros entregam jovens de 3 em 3 meses (12 semanas; 24 meias-semanas no Modo Online de 2 jornadas por dia)
  var SCOUT_N = 2, SCOUT_LEG = 0.01; // v317: 2 jovens por olheiro e por trimestre; cada jovem tem 1% de ser Lendário (antes 0,2% + 0,02% por nível do olheiro)
  function scoutPer() { return S.ritmo2 ? 24 : 12; }
  function scoutRest() { var per = scoutPer(), r = (per - S.week % per) % per; return r || 1; }
  function scoutSlots(c) { return clamp(1 + Math.floor(scoutLvl(c) / 5), 1, 5); }
  function scoutCost(c, reg) { return Math.max(300, Math.round(c.tv * 0.012 / 50) * 50) * (reg && reg.o !== 'POR' ? 2 : 1); }
  function scoutSend(hIdx, slot, regId, focus) {
    var h = S.humans[hIdx], c = S.clubs[h.club]; h.scouts = h.scouts || [];
    if (slot < 0 || slot >= scoutSlots(c)) return { ok: false, txt: 'Não tens esse olheiro. Melhora a rede de olheiros do clube para teres mais.' };
    var reg = regionById(regId); if (!reg) return { ok: false, txt: 'Cidade inválida.' };
    h.scouts[slot] = { r: regId, f: focus || '', t0: nowT() }; msMark(h, 'scout'); dmMark(h, 'scout');
    return { ok: true, txt: 'Olheiro enviado para ' + reg.n + '. A primeira lista chega daqui a ' + scoutRest() + ' semana(s), na próxima entrega trimestral (despesas de ' + money(scoutCost(c, reg) * 3) + ' por entrega).' };
  }
  function scoutRecall(hIdx, slot) { var h = S.humans[hIdx]; h.scouts = h.scouts || []; h.scouts[slot] = null; return { ok: true, txt: 'Olheiro chamado de volta.' }; }
  var FOCUS_POS = { GK: ['GK'], DEF: ['DL', 'DC', 'DC', 'DR'], MID: ['HM', 'MC', 'MC', 'AM'], ATT: ['WL', 'WR', 'ST', 'ST'] };
  function srcClub(reg) {
    var cl;
    if (reg.o === 'POR') { var gi = (S.leagues.POR5.groupNames || []).indexOf(reg.n); var g = S.leagues.POR5.groups[gi] || []; cl = g.length ? S.clubs[pick(g)] : null; }
    else { var cs = S.clubs.filter(function (c) { return !c.isB && DATA_.countries[reg.o] && c.c === reg.o; }); cl = cs.length ? pick(cs) : null; }
    return cl ? 'juniores do ' + cl.name : 'escola de futebol de ' + reg.n;
  }
  function genProspect(hIdx, c, reg, focus) {
    var op = [0, 1, 2, JUN].filter(function (e) { return escOpen(c, e); }), E = ESC[pick(op)];
    var sk = scoutLvl(c), wonder = rnd() < SCOUT_LEG, age = ri(E.a0, E.a1);
    var pa = wonder ? ri(161, 185) : clamp(Math.round(52 + rnd() * 66 + (sk - 5) * 0.8 + gauss() * 8), 48, 158);
    var ca = clamp(pa * (0.33 + rnd() * 0.17) + (age - 15) * 3, 18, Math.min(100, E.cap, Math.max(18, E.f * pa - 3))), pos = focus && FOCUS_POS[focus] ? pick(FOCUS_POS[focus]) : pick(POS);
    var p = newPlayer({ pos: pos, ca: ca, age: age, pa: pa, origin: reg.o, club: -1 });
    p.wage = youthWage(p); p.val = valueOf(p);
    p.pros = { h: hIdx, r: reg.id, until: nowT() + scoutPer(), src: srcClub(reg), est: Math.round(clamp(pa + gauss() * Math.max(2, (21 - sk) * 0.9), 40, 195)) };
    return p;
  }
  function scoutMonthly() {
    if (S.week % scoutPer() !== 0 || S.week < 12) return; // v268: a cada 3 meses (antes todos os meses)
    S.humans.forEach(function (h, hi) {
      var c = S.clubs[h.club]; h.scouts = h.scouts || []; h.sreports = h.sreports || [];
      var act = h.scouts.map(function (s, i) { return s ? { s: s, i: i } : null; }).filter(Boolean).slice(0, scoutSlots(c));
      if (!act.length) return;
      var items = [], cost = 0;
      act.forEach(function (a) {
        var reg = regionById(a.s.r); if (!reg) return; cost += scoutCost(c, reg) * 3; // v268: 3 meses de despesas, a mesma por mês que antes
        var n = SCOUT_N; // v317: cada olheiro traz 2 jovens por entrega trimestral (v268 eram 6), de um escalão desbloqueado ao acaso
        for (var k = 0; k < n; k++) { var p = genProspect(hi, c, reg, a.s.f); items.push({ pid: p.id, slot: a.i, city: reg.n, src: p.pros.src }); }
      });
      c.bal -= cost;
      h.sreports.unshift({ s: S.season, w: S.week, items: items, cost: cost }); if (h.sreports.length > 4) h.sreports.pop();
      msg(h, 'Lista trimestral dos olheiros: ' + items.length + ' jovens', 'Os teus olheiros entregaram a lista dos últimos 3 meses (despesas ' + money(cost) + '). Abre <b>Academia → Olheiros</b> para ver os jovens e decidir quem queres contratar. Os talentos ficam disponíveis durante ' + scoutPer() + ' semanas. A próxima lista chega daqui a ' + scoutPer() + ' semanas.<br>' + items.slice(0, 6).map(function (x) { var p = S.players[x.pid]; return '• <a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a> (' + POS_PT[p.pos] + ', ' + p.age + ' anos, ' + x.city + ')'; }).join('<br>') + (items.length > 6 ? '<br>…' : ''));
    });
    // expiram
    for (var k in S.players) { var p = S.players[k]; if (p.pros && p.club < 0 && nowT() > p.pros.until) delete S.players[k]; }
  }
  function prospectDismiss(hIdx, pid) { var p = S.players[pid]; if (p && p.pros && p.club < 0) { if (S.ritmo2) { p.pros = null; p.listed = false; p.dispEp = S.season; return { ok: true, txt: 'Jovem dispensado. Fica nos jogadores livres.' }; } delete S.players[pid]; } return { ok: true, txt: 'Jovem dispensado.' }; }
  // escalão que abre agora com o nível atual da academia (recebe logo os primeiros jovens)
  function escOpened(c) {
    var E = ESC.filter(function (x, e) { return e < JUN && x.ac === c.ac; })[0]; if (!E || c.human < 0) return null;
    var e = ESC.indexOf(E), nE = ESC[e].np; if (escList(c.id, e).length < nE) makeYouth(c, ri(nE, nE + 2) - escList(c.id, e).length, true, e);
    return E;
  }
  // escalões abertos ainda vazios recebem jovens (início de jogo, novo clube, jogos antigos)
  function seedEsc(c) {
    var out = [];
    for (var e = 0; e < JUN; e++) { if (!escOpen(c, e)) continue; var n = escList(c.id, e).length, nE = ESC[e].np; if (n < nE) { makeYouth(c, ri(nE, nE + 2) - n, true, e); out.push(ESC[e].n); } }
    return out;
  }
  // há lugar para este jovem no escalão certo? (null = sim)
  function youthRoom(c, p) {
    var e = escPlace(c, p.age);
    if (e == null) { var E = ESC[escForAge(p.age)]; return 'Com ' + p.age + ' anos iria para os ' + E.n + ', que só abrem com a academia no nível ' + E.ac + '.'; }
    if (escList(c.id, e).length >= ESC[e].mx) return 'Os ' + ESC[e].n + ' estão cheios (máx. ' + ESC[e].mx + '). Dispensa alguém primeiro.';
    return null;
  }
  function prospectFee(p) { return Math.round(youthWage(p) * 6 / 50) * 50; }
  function prospectSign(hIdx, pid, pay) {
    var h = S.humans[hIdx], c = S.clubs[h.club], p = S.players[pid];
    if (!p || p.club >= 0) return { ok: false, txt: 'Este jovem já não está disponível.' };
    var why = youthRoom(c, p); if (why) return { ok: false, txt: why };
    var fee = prospectFee(p); if (c.bal < fee) return { ok: false, txt: 'Não tens dinheiro para as luvas (' + money(fee) + ').' };
    var pr = signPricing(hIdx, pid, 'prospect'); if (pr && !pay) return { ok: false, state: 'pay', pr: pr, txt: 'Falta confirmar o preço em Ouro.' };
    c.bal -= fee; completeTransfer(pid, c.id, 0, youthWage(p), ri(2, 4), true); p.pros = null; fmAdd(c.id, 'rec', 1);
    return { ok: true, txt: fullName(p) + ' assinou pelos ' + ESC[escOf(p)].n + ' do ' + c.name + '! Luvas: ' + money(fee) + '.' };
  }

  // ---------- direção e equipa técnica ----------
  var STAFF_ROLES = {
    ana: { n: 'Analista de Jogo', ic: '📊', d: 'Prepara o adversário: relatório detalhado e pequeno bónus nos jogos.' },
    ass: { n: 'Treinador Adjunto', ic: '🧑‍🏫', d: 'Mantém a moral do plantel alta e a equipa unida.' },
    gk: { n: 'Treinador de Guarda-Redes', ic: '🧤', d: 'Faz evoluir os guarda-redes mais depressa.' },
    fit: { n: 'Preparador Físico', ic: '🏃', d: 'A condição física recupera mais depressa entre jogos.' },
    phy: { n: 'Fisioterapeuta', ic: '🩺', d: 'Reduz o tempo de paragem por lesão.' },
    yth: { n: 'Treinador da Formação', ic: '🎓', d: 'Acelera o crescimento dos jovens da academia.' },
    scu: { n: 'Chefe de Olheiros', ic: '🔭', d: 'Mais olheiros disponíveis e relatórios de jovens melhores.' },
    dof: { n: 'Diretor Desportivo', ic: '📈', d: 'Estimativas de potencial mais fiáveis e melhores negócios.' }
  };
  var STAFF_ORDER = ['ass', 'ana', 'gk', 'fit', 'phy', 'yth', 'scu', 'dof'];
  function defStaffAb(c) { return clamp(Math.round(c.rep / 6 + 2), 3, 16); }
  function stfAb(c, role) { return c && c.staff && c.staff[role] ? c.staff[role].ab : defStaffAb(c || { rep: 30 }); }
  function staffWage(ab, c) { return Math.round((ab * ab * 5 + 100) * clamp(Math.pow(c.rep / 50, 1.2), 0.15, 2.2) / 10) * 10; }
  function staffBill(cid) { var c = S.clubs[cid]; if (!c || !c.staff) return 0; var t = STAFF_ORDER.reduce(function (t, r) { return t + (c.staff[r] ? c.staff[r].w : 0); }, 0); return Math.round(t * (1 - skOfClub(c, 'com', 'R') / 100) * costF(c)); }
  function newStaff(role, c, ab) {
    var nm = genName(rnd() < 0.8 ? c.c : foreignOrigin(c.c)); ab = clamp(Math.round(ab), 1, 20);
    var sa = ri(32, 62); return { id: S.nextStf = (S.nextStf || 1) + 1, fn: nm.fn, ln: nm.ln, nat: nm.nat, age: sa, dob: dobFor(sa), ab: ab, w: staffWage(ab, c) };
  }
  function initStaff(c) {
    if (c.staff) return; c.staff = {}; var b = defStaffAb(c);
    STAFF_ORDER.forEach(function (r) { c.staff[r] = newStaff(r, c, b + ri(-2, 2)); });
  }
  function ensureBoard(h) {
    var c = S.clubs[h.club]; initStaff(c); STAFF_ORDER.forEach(function (r) { if (c.staff[r] === undefined) c.staff[r] = newStaff(r, c, defStaffAb(c) + ri(-2, 2)); });
    if (!h.board || h.board.club !== c.id) {
      var nm = genName(c.c); h.board = { club: c.id, pres: { fn: nm.fn, ln: nm.ln, nat: nm.nat, age: 0, amb: ri(5, 18), pat: ri(4, 18), fin: ri(5, 18) }, conf: 65, low: 0, askS: -1 }; setAge(h.board.pres, ri(48, 74));
    }
    if (!h.board.fm || h.board.fm.s !== S.season) fmGen(h);
    ctEnsure(h); h.stfPool = h.stfPool || {}; if (h.ypts > 0) { var yy = youthOf(h.club); yy.forEach(function (p) { addPts(p, Math.floor(h.ypts / Math.max(1, yy.length)), 'Bónus da direção'); }); } h.ypts = 0;
    var pk = S.season * 2 + (S.week >= WIN_W[0] ? 1 : 0);
    STAFF_ORDER.forEach(function (r) { if (!h.stfPool[r] || h.stfPool[r].s !== pk) { var lst = []; for (var i = 0; i < 10; i++) { var cd = newStaff(r, c, rnd() < 0.15 ? ri(15, 20) : clamp(defStaffAb(c) + ri(-5, 7), 2, 19)); cd.from = -1; if (rnd() < 0.45) { var ems = S.clubs.filter(function (x) { return x.human < 0 && !x.isB && Math.abs(x.rep - c.rep) < 20; }); if (ems.length) { var em = pick(ems); cd.from = em.id; cd.w = staffWage(cd.ab, em); } } lst.push(cd); } h.stfPool[r] = { s: pk, l: lst }; } });
  }
  function stfName(s) { return s.fn + ' ' + s.ln; }
  function stfHire(hIdx, role, id) {
    var h = S.humans[hIdx], c = S.clubs[h.club]; ensureBoard(h); var lst = h.stfPool[role].l, i = lst.map(function (x) { return x.id; }).indexOf(id); if (i < 0) return { ok: false, txt: 'Este candidato já não está disponível.' };
    var cand = lst[i], w = staffWage(cand.ab, c) * (cand.from >= 0 ? 1.15 : 1), cost = w * 8, buy = cand.from >= 0 && S.clubs[cand.from] ? cand.w * 12 : 0; w = Math.round(w / 10) * 10; cost = Math.round(w * 8 * (1 - skOfClub(c, 'com', 'R') / 100)) + buy;
    if (c.bal < cost) return { ok: false, txt: 'Não tens dinheiro para a contratação (' + money(cost) + ').' };
    if (buy) { S.clubs[cand.from].bal += buy; msgClub(cand.from, 'Perdeste um membro da equipa técnica', stfName(cand) + ' foi contratado pelo ' + c.name + ' (indemnização ' + money(buy) + ').'); }
    var old = c.staff[role]; if (old) c.bal -= old.w * 10;
    c.bal -= cost; led(c, 'staff', -cost); cand.w = w; cand.from = -1; c.staff[role] = cand; lst.splice(i, 1);
    return { ok: true, txt: stfName(cand) + ' é o novo ' + STAFF_ROLES[role].n.toLowerCase() + ' (' + money(w) + '/sem.).' };
  }
  function stfFire(hIdx, role) {
    var h = S.humans[hIdx], c = S.clubs[h.club], s = c.staff && c.staff[role]; if (!s) return { ok: false, txt: 'Não há ninguém neste cargo.' };
    var comp = s.w * 10; c.bal -= comp; c.staff[role] = null;
    return { ok: true, txt: stfName(s) + ' foi dispensado (indemnização ' + money(comp) + '). O cargo fica vago.' };
  }
  function boardLog(B, why, d) { // v103: histórico curto das variações da confiança (aparece no painel da Direção)
    if (!d) return; B.hist = (B.hist || []); B.hist.push({ s: S.season, w: S.week, t: why, d: Math.round(d * 10) / 10 }); if (B.hist.length > 12) { var wi = -1; B.hist.forEach(function (x, i) { if (wi < 0 && /^Semana/.test(x.t)) wi = i; }); B.hist.splice(wi < 0 ? 0 : wi, 1); } // v104: as variações semanais saem primeiro, para os eventos (formação, pedidos, fim da época) ficarem no histórico
  }
  // v121: regra de sustentabilidade da direção. Receita semanal estimada = TV + bilheteira/hospitalidade/merchandising dos jogos em casa (23 por época);
  // se a folha for > 85% dessa receita e a caixa não chegar para um ano de salários, a direção penaliza a confiança (quem tem caixa de sobra não é penalizado)
  function wageRule(c) {
    ensureFac(c); var dm = demand(c, c.tix || 1), att = Math.min(c.cap, Math.round(c.cap * Math.min(1, dm))), price = basePrice(c, 1) * (c.tix || 1), gate = att * price;
    var home = gate * (1 + 0.02 + 0.012 * (c.sl || 1) + (0.015 + 0.01 * (c.mk || 1)) * (c.hype || 1)) * 23 / 50, rev = c.tv + home, bill = wageBill(c.id);
    return { rev: rev, bill: bill, ratio: rev > 0 ? bill / rev : 9, bad: bill > rev * 0.85 && c.bal < bill * 52 };
  }
  function boardCalc(c, B) { // v103: o que a direção calcula (usado por boardWeek e pelo painel da Direção, para serem sempre coerentes)
    var obj = c._obj || objective(c), r = leagueRank(c), n = r.n, ok = r.rank <= obj.pos, dRes, dFin = 0;
    dRes = ok ? 0.35 + (obj.pos - r.rank) / n * 1.2 : -(r.rank - obj.pos) / n * (2.2 - B.pres.pat * 0.06);
    var wr = wageRule(c);
    if (c.bal < 0) dFin = -(0.4 + B.pres.fin * 0.04); else if (wr.bad) dFin = -(0.25 + B.pres.fin * 0.02);
    return { wr: wr, obj: obj, rank: r.rank, n: n, pos: obj.pos, ok: ok, dRes: dRes, dFin: dFin, d: dRes + dFin };
  }
  function boardWeek() {
    S.humans.forEach(function (h) {
      var c = S.clubs[h.club]; ensureBoard(h); var B = h.board, obj = c._obj || objective(c);
      fmWeek(h);
      if (S.week < 5) return;
      var K = boardCalc(c, B), d = K.d;
      B.last = { s: S.season, w: S.week, rank: K.rank, n: K.n, pos: K.pos, dRes: K.dRes, dFin: K.dFin };
      var old = B.conf; B.conf = clamp(B.conf + d, 0, 100); boardLog(B, 'Semana (' + K.rank + 'º, objetivo ' + K.pos + 'º' + (K.dFin ? (c.bal < 0 ? ', saldo negativo' : ', folha alta') : '') + ')', B.conf - old);
      if (old >= 30 && B.conf < 30) msg(h, 'A direção está preocupada', 'O presidente ' + stfName(B.pres) + ' mostrou-se desagradado com os resultados. O objetivo era: <b>' + obj.txt + '</b>. Vê o que a direção quer melhorar no separador <b>Direção</b>.');
      if (old >= 12 && B.conf < 12) msg(h, 'Último aviso da direção', 'A confiança da direção está quase no fim. Se a época acabar assim, podes ser despedido.');
      if (old < 85 && B.conf >= 85) msg(h, 'A direção está radiante', 'O presidente ' + stfName(B.pres) + ' elogia publicamente o teu trabalho. Podes pedir-lhe mais verba para reforços.');
    });
  }
  function boardAsk(hIdx, kind) {
    var h = S.humans[hIdx], c = S.clubs[h.club]; ensureBoard(h); var B = h.board;
    if (kind === 'cash') {
      if (B.askS === S.season) return { ok: false, txt: 'Já pediste verba esta época.' };
      if (B.conf < 45) return { ok: false, txt: 'O presidente não confia o suficiente em ti para libertar mais dinheiro (precisas de 45%).' };
      var amt = Math.round(c.tv * (8 + B.pres.amb * 0.5) / 1e4) * 1e4; c.bal += amt; boardLog(B, 'Pediste verba para reforços', -Math.min(14, B.conf)); B.conf = Math.max(0, B.conf - 14); B.askS = S.season;
      return { ok: true, txt: 'O presidente libertou ' + money(amt) + ' para reforços. A confiança desceu um pouco.' };
    }
    return { ok: false, txt: 'Pedido inválido.' };
  }
  // ---------- v104: objetivos de formação da direção ----------
  // Cada época (e quando a academia abre a meio dela) a direção propõe até 2 objetivos de formação: subir jogadores da academia à equipa
  // principal (up), recrutar jovens pelos olheiros (rec) ou melhorar a academia (ac). Guardados em h.board.fm = { s: época, g: semana em que foram propostos, l: [{k, n, v, d, w}] }.
  // Cumprir dá +2% de confiança logo e +2% no fim da época; ficar a meio custa 1,5% e não fazer nada 3,5% (e 1% a meio da época). Saves antigos: gera-se ao abrir (ensureBoard).
  var FM_MID = 26;
  function fmTxt(it) {
    return it.k === 'up' ? 'Subir ' + it.n + ' jogador' + (it.n > 1 ? 'es' : '') + ' da academia à equipa principal' : it.k === 'rec' ? 'Recrutar ' + it.n + (it.n > 1 ? ' jovens' : ' jovem') + ' para a academia (olheiros)' : 'Melhorar a academia (subir ' + (it.n > 1 ? it.n + ' níveis' : '1 nível') + ')';
  }
  function fmGen(h) {
    var c = S.clubs[h.club], B = h.board; if (!B || !featOpen(h, 'youth')) return null;
    var frac = S.week <= 3 ? 1 : clamp((SEASON_WEEKS - S.week) / (SEASON_WEEKS - 3), 0.25, 1), jn = juniors(c.id).length, room = 0, cand = [], pk;
    for (var e = 0; e <= JUN; e++) if (escOpen(c, e)) room += Math.max(0, ESC[e].mx - escList(c.id, e).length);
    if (jn >= 3) { var nu = jn >= 14 ? 3 : jn >= 8 ? 2 : 1; if (c.rep >= 75) nu = Math.max(1, nu - 1); cand.push({ k: 'up', n: Math.max(1, Math.round(nu * frac)) }); }
    if (room >= 2) cand.push({ k: 'rec', n: Math.max(1, Math.round((room >= 6 ? 2 : 1) * frac)) });
    if ((c.ac || 1) < AC_MAX && !busy(c, 'ac')) cand.push({ k: 'ac', n: 1 });
    pk = cand.slice(0, 2); if (cand.length === 3 && S.season % 2 === 1) pk = [cand[0], cand[2]];
    pk.forEach(function (x) { x.v = 0; x.d = 0; x.w = 0; });
    B.fm = { s: S.season, g: S.week, l: pk };
    if (pk.length) msg(h, 'A direção quer apostar na formação', 'O presidente ' + stfName(B.pres) + ' definiu ' + (pk.length > 1 ? 'dois objetivos' : 'um objetivo') + ' para a formação ' + (S.week > 3 ? 'até ao fim desta época' : 'desta época') + ':<br>' + pk.map(function (x) { return '• <b>' + fmTxt(x) + '</b>'; }).join('<br>') + '<br>Cumprir dá confiança (+2% logo e +2% no fim da época); não fazer nada custa confiança no fim. Vê o progresso em <b>Direção</b>.');
    return B.fm;
  }
  function fmBump(B, d, why) { var o = B.conf; B.conf = clamp(B.conf + d, 0, 100); boardLog(B, why, B.conf - o); }
  function fmAdd(cid, k, amt) {
    var c = S.clubs[cid]; if (!c || c.human < 0) return; var h = S.humans[c.human]; ensureBoard(h); var B = h.board, F = B.fm; if (!F || F.s !== S.season) return;
    F.l.forEach(function (it) {
      if (it.k !== k) return; it.v += amt;
      if (!it.d && it.v >= it.n) { it.d = 1; fmBump(B, 2, 'Formação: ' + fmTxt(it).toLowerCase()); msg(h, 'A direção gostou da tua aposta na formação', 'Objetivo cumprido: <b>' + fmTxt(it) + '</b>. A confiança da direção subiu 2% e sobe mais 2% no fim da época.'); }
    });
  }
  function fmWeek(h) {
    var B = h.board, F = B && B.fm; if (!F || F.s !== S.season || S.week !== FM_MID || F.g >= FM_MID) return;
    F.l.forEach(function (it) {
      if (it.d || it.v > 0 || it.w) return; it.w = 1; fmBump(B, -1, 'Formação a meio da época: ainda nada em «' + fmTxt(it).toLowerCase() + '»');
      msg(h, 'A direção quer ver trabalho na formação', 'Estamos a meio da época e ainda não cumpriste: <b>' + fmTxt(it) + '</b>. A confiança desceu 1%. Se continuar assim, perde mais no fim da época.');
    });
  }
  function fmDelta(it) { return it.d ? 2 : it.v > 0 ? -1.5 : -3.5; } // efeito no fim da época (o +2% do cumprimento já foi dado)
  function fmEnd(h) {
    var B = h.board, F = B && B.fm; if (!F || F.s !== S.season || !F.l.length) return;
    var txt = [];
    F.l.forEach(function (it) { var d = fmDelta(it); fmBump(B, d, 'Fim da época, formação: ' + fmTxt(it).toLowerCase() + ' (' + it.v + '/' + it.n + ')'); txt.push('• ' + fmTxt(it) + ': <b>' + it.v + '/' + it.n + '</b> (' + (d > 0 ? '+' : '') + String(d).replace('.', ',') + '%)'); });
    msg(h, 'Formação: balanço da época', 'A direção fez as contas à formação:<br>' + txt.join('<br>'));
  }
  function fmInfo(c, B) {
    var h = S.humans[c.human], open = !!h && featOpen(h, 'youth'), F = B && B.fm && B.fm.s === S.season ? B.fm : null;
    var l = (F ? F.l : []).map(function (it) { return { k: it.k, n: it.n, v: it.v, d: it.d, txt: fmTxt(it), end: fmDelta(it), late: !it.d && it.v === 0 && S.week >= FM_MID }; });
    return { open: open, l: l, end: l.reduce(function (t, x) { return t + x.end; }, 0), mid: FM_MID };
  }
  function boardSeasonEnd() {
    S.humans.forEach(function (h, hi) {
      var c = S.clubs[h.club]; ensureBoard(h); var B = h.board, obj = c._obj || objective(c), pos = leagueRank(c).rank, ok = pos <= obj.pos;
      var oc = B.conf; B.conf = clamp(B.conf + (ok ? 12 : -14), 0, 100); boardLog(B, ok ? 'Fim da época: objetivo cumprido' : 'Fim da época: objetivo falhado', B.conf - oc);
      fmEnd(h);
      if (!ok && B.conf < 12 && S.humans.length >= 1) {
        var cands = S.clubs.filter(function (x) { return x.human < 0 && !x.isB && x.c === c.c && x.tier >= c.tier && x.rep < c.rep - 2 && x.id !== c.id; });
        if (!cands.length) cands = S.clubs.filter(function (x) { return x.human < 0 && !x.isB && x.rep < c.rep - 2; });
        if (cands.length) {
          cands.sort(function (a, b) { return b.rep - a.rep; }); var nc = cands[Math.min(cands.length - 1, ri(0, Math.min(5, cands.length - 1)))], oldName = c.name;
          if (changeClub(hi, nc.id)) { ensureBoard(h); h.board.conf = 55; msg(h, 'Foste despedido!', 'A direção do <b>' + oldName + '</b> despediu-te. Recebeste uma proposta do <b>' + nc.name + '</b> e aceitaste. Nova oportunidade!'); }
        }
      }
    });
  }
  // ---------- torneios de juniores e pontos de evolução ----------
  var YT_MAXA = 19; // idade máxima de um júnior (aos 19 sobe ou sai)
  var YT = [{ k: 'out', n: 'Torneio Sub-18 de Outono', w: 12 }, { k: 'bai', n: 'Taça do Bairro', w: 20, b: 1 }, { k: 'inv', n: 'Taça Sub-18 de Inverno', w: 30 }, { k: 'pri', n: 'Torneio Revelação de Primavera', w: 42 }];
  var YT_RND = ['Quartos-de-final', 'Meias-finais', 'Final'];
  function ygame(c, oc, ko, nPl, pref) { var R = ySim(c, oc, ko, 1, nPl, null, pref); return { gf: R.gf, ga: R.ga, sc: R.sc, as: R.as, win: R.win, draw: R.draw, pen: R.pen, ys: R.ys, bs: R.bs || [] }; }
  function ytourEnd(h, T, t, oc, champ) {
    var c = S.clubs[h.club], best = null, bv = -1;
    Object.keys(t.st || {}).forEach(function (id) { var p = S.players[id]; if (p && p.club === c.id && p.yth && p.age <= YT_MAXA && t.st[id] > bv) { bv = t.st[id]; best = p; } }); // v182: o Melhor Jovem do torneio é sempre um júnior (até 19 anos)
    var wc = champ ? c : (rnd() < 0.5 ? oc : pick(t.pool && t.pool.length ? t.pool.map(function (i) { return S.clubs[i]; }) : [oc]));
    var mvp = null, mine = false;
    if (best && (champ || t.log.length === 3)) { mvp = best; mine = true; }
    else { var oy = escOpp(wc.id, JUN).sort(function (a, b) { return b.ca - a.ca; }); mvp = oy[0] || null; }
    var res = champ ? 'Campeões' : t.log.length ? t.log[t.log.length - 1].rd : '-', mv = mvp ? { pid: mvp.id, n: fullName(mvp), cn: S.clubs[mvp.club] ? S.clubs[mvp.club].name : '', a: mvp.age } : null; // a = idade na altura do torneio
    S.ythist = S.ythist || [];
    var rec = S.ythist.filter(function (x) { return x.s === S.season && x.k === T.k; })[0];
    if (!rec) { rec = { s: S.season, k: T.k, n: T.n, cid: wc.id, cn: wc.name, hc: champ ? 1 : 0, mvp: mv, r: {} }; S.ythist.push(rec); if (S.ythist.length > 80) S.ythist.shift(); }
    else if (champ) { if (rec.hc) { rec.cn += ' e ' + c.name; rec.co = rec.co || []; rec.co.push(c.id); } else { rec.cid = c.id; rec.cn = c.name; rec.hc = 1; if (mine) rec.mvp = mv; } }
    else if (mine && !rec.hc) rec.mvp = mv;
    rec.r[c.id] = res; wc = S.clubs[rec.cid];
    t.champName = wc.name; t.mvp = rec.mvp;
    var txt = '🏆 Campeão: <b>' + wc.name + ' Juniores</b>' + (rec.mvp ? '<br>🌟 Melhor Jovem do Torneio: <b>' + rec.mvp.n + '</b> (' + rec.mvp.cn + ' Juniores)' : '');
    if (mine) {
      mvp.aw = mvp.aw || []; mvp.aw.push({ s: S.season, k: 'ytm', t: 'Melhor Jovem · ' + T.n }); addPts(mvp, T.b ? 12 : 6, 'Melhor Jovem · ' + T.n); mvp.mor = Math.min(100, (mvp.mor || 70) + 6);
      txt += '<br>O teu jovem ganha <b>+' + (T.b ? 12 : 6) + ' pontos</b> extra.';
      if (T.b && rarUp(mvp, 'Melhor Jovem da ' + T.n)) txt += ' E subiu de raridade!';
    }
    msg(h, T.n + ': fim do torneio', txt);
  }
  function ytPool(c, T) {
    var f = function (d) { return S.clubs.filter(function (x) { return !x.isB && x.id !== c.id && (!T.b || x.c === c.c) && Math.abs(x.rep - c.rep) < d && escOpp(x.id, JUN).length >= ytN(); }); };
    var pool = f(12); if (pool.length < 4) pool = f(22);
    return pool.length ? pool : S.clubs.filter(function (x) { return !x.isB && x.id !== c.id; });
  }
  // ronda do torneio desta semana para o treinador (cria o torneio na 1.ª semana)
  function ytNow(hIdx, quiet) {
    var h = S.humans[hIdx], c = h && S.clubs[h.club]; if (!c) return null; var out = null;
    YT.forEach(function (T) {
      var r = S.week - T.w; if (r < 0 || r > 2 || out) return;
      var t = h.ytour;
      if (r === 0 && (!t || t.k !== T.k || t.s !== S.season)) { if (juniors(c.id).length < ytN()) { if (!quiet) { msg(h, T.n, 'Não tens juniores suficientes (' + ytN() + ') para participar no torneio. Os torneios Sub-18 são só para os Juniores e jogam-se em futebol de 7.'); } h.ytour = null; return; } t = h.ytour = { k: T.k, n: T.n, s: S.season, alive: true, log: [], pts: 0, st: {}, b: T.b ? 1 : 0, done: {}, opp: {} }; }
      if (!t || t.k !== T.k || t.s !== S.season || !t.alive) return;
      t.done = t.done || {}; t.opp = t.opp || {}; if (t.done[r]) return;
      if (!t.pool) t.pool = ytPool(c, T).slice(0, 40).map(function (x) { return x.id; });
      if (t.opp[r] == null) { var seen = Object.keys(t.opp).map(function (k) { return t.opp[k]; }), pl = ytPool(c, T), pl2 = pl.filter(function (x) { return seen.indexOf(x.id) < 0; }); t.opp[r] = pick(pl2.length ? pl2 : pl).id; }
      out = { T: T, r: r, rd: YT_RND[r], oc: t.opp[r], t: t };
    });
    return out;
  }
  // aplica o resultado de uma ronda: gp = pontos do jogo já dados a cada jovem
  function ytRound(h, T, r, oc, g, gp) {
    var c = S.clubs[h.club], t = h.ytour, pts = (T.b ? 10 : 8) + (g.win ? (T.b ? 14 : 12) : 0), gain = {};
    t.done = t.done || {}; t.done[r] = 1;
    t.log.push({ rd: YT_RND[r], opp: oc.name, gf: g.gf, ga: g.ga, pen: g.pen, win: g.win }); pts = Math.round(pts / 2.5); t.pts += pts;
    // v76: os suplentes (simulação) ganham metade dos pontos da ronda
    var bs = g.bs || []; g.ys = g.ys.concat(bs.filter(function (p) { return g.ys.indexOf(p) < 0; }));
    g.ys.forEach(function (p) { var v = bs.indexOf(p) >= 0 ? Math.round(pts / 2 * 10) / 10 : pts; addPts(p, v, T.n); gain[p.id] = Math.round(((gp[p.id] || 0) + v) * 10) / 10; t.st[p.id] = (t.st[p.id] || 0) + (gp[p.id] || 0); });
    var tbl = function () { return '<br>' + ptsTable(g.ys.map(function (p) { return [p, gain[p.id]]; })); };
    if (!g.win) { t.alive = false; msg(h, T.n + ': eliminados', 'Os juniores perderam com o ' + oc.name + ' Juniores (' + g.gf + '-' + g.ga + (g.pen === false ? ', nos penáltis' : '') + ') nos ' + YT_RND[r].toLowerCase() + '.' + tbl()); ytourEnd(h, T, t, oc, false); return gain; }
    if (r === 2) { t.alive = false; t.champ = true; var bonus = T.b ? 20 : 16; t.pts += bonus; g.ys.forEach(function (p) { var v = bs.indexOf(p) >= 0 ? bonus / 2 : bonus; addPts(p, v, T.n + ' (título)'); gain[p.id] = Math.round((gain[p.id] + v) * 10) / 10; }); trophy(c.id, T.n); var prize = 0; if (T.b) { prize = Math.round(prizeUnit(c) * 4 / 50) * 50; c.bal += prize; led(c, 'prize', prize); } msg(h, T.n + ': campeões!', 'Os teus juniores venceram o ' + oc.name + ' Juniores (' + g.gf + '-' + g.ga + ') na final!' + (prize ? ' Prémio de ' + money(prize) + '.' : '') + ' O troféu já está no museu do clube.' + tbl()); ytourEnd(h, T, t, oc, true); }
    else msg(h, T.n + ': ' + YT_RND[r], 'Vitória sobre o ' + oc.name + ' Juniores (' + g.gf + '-' + g.ga + (g.pen ? ', nos penáltis' : '') + '). Seguem para ' + YT_RND[r + 1].toLowerCase() + '.' + tbl());
    return gain;
  }
  // jogo simulado (automático no fim da semana ou "só o resultado")
  function ytQuick(hIdx) {
    var h = S.humans[hIdx], c = S.clubs[h.club], R = ytNow(hIdx); if (!R) return null; var oc = S.clubs[R.oc];
    var t = R.t; PSRC = R.T.n; var g = ygame(c, oc, true, ytN(), t.ln && t.ln.st); PSRC = 'Jogo dos juniores';
    if (!t.ln || !fmtOk(t.ln.form)) t.ln = { form: escFmt().def, st: g.ys.map(function (p) { return p.id; }) };
    var gp = {}, det = {}; g.ys.concat(g.bs).forEach(function (p) { gp[p.id] = p.ylast || 0; det[p.id] = { g: g.sc.filter(function (x) { return x === p; }).length, a: (g.as || []).filter(function (x) { return x === p; }).length }; });
    var gain = ytRound(h, R.T, R.r, oc, g, gp);
    return { rd: R.rd, tn: R.T.n, opp: oc.name, gf: g.gf, ga: g.ga, pen: g.pen, win: g.win, gain: gain, det: det };
  }
  // resultado de um jogo ao vivo: det = {id: {g, a, rt}}
  function ytApply(hIdx, res) {
    var h = S.humans[hIdx], R = ytNow(hIdx, true); if (!R) return null; var oc = S.clubs[R.oc], ys = [], gp = {};
    Object.keys(res.det).forEach(function (id) {
      var p = S.players[id]; if (!p || !p.yth) return; var d = res.det[id], rt = d.rt || 6; ys.push(p);
      p.ya = (p.ya || 0) + 1; p.yrt = (p.yrt || 0) + rt; p.yg = (p.yg || 0) + d.g; p.yas = (p.yas || 0) + d.a;
      if (p.tal) talMatch(p, { g: d.g, a: d.a, cs: res.ga === 0, ko: true });
      gp[id] = addPts(p, 1 + (res.win ? 1 : res.gf === res.ga ? 0.5 : 0) + d.g * 2 + d.a + (rt >= 7.5 ? 2 : rt >= 6.8 ? 1 : 0) + (p.pos === 'GK' && res.ga === 0 ? 1.5 : 0), R.T.n);
    });
    var g = { gf: res.gf, ga: res.ga, pen: res.pen, win: res.win, ys: ys };
    var gain = ytRound(h, R.T, R.r, oc, g, gp);
    return { rd: R.rd, tn: R.T.n, opp: oc.name, gf: res.gf, ga: res.ga, pen: res.pen, win: res.win, gain: gain, det: res.det };
  }
  // v56: a equipa escolhida para o torneio fica a mesma em todos os jogos (ao vivo e simulados)
  function ytLineup(hIdx, form, st) {
    var R = ytNow(hIdx, true); if (!R) return null;
    if (st && st.length) R.t.ln = { form: fmtOk(form) ? form : escFmt().def, st: st.slice(0, ytN()) };
    return R.t.ln || null;
  }
  function ytourWeek(h) {
    var hi = S.humans.indexOf(h), R = ytNow(hi); if (!R) return;
    ytQuick(hi);
  }
  // torneio de espera: joga-se enquanto outro treinador está na sua vez; os pontos aplicam-se no início da vez
  // v57: adversário do torneio de espera: um dos ~16 clubes de nível mais próximo com 5 juniores aptos, sem repetir os já defrontados (excl)
  function yOppPick(c, excl) {
    excl = excl || [];
    var ok = function (x) { return !x.isB && x.id !== c.id && escOpp(x.id, JUN).filter(function (p) { return !(p.inj > 0); }).length >= ytN(); };
    var all = S.clubs.filter(ok), pool = all.filter(function (x) { return excl.indexOf(x.id) < 0; }); if (!pool.length) pool = all;
    if (!pool.length) return null;
    pool.sort(function (a, b) { return Math.abs(a.rep - c.rep) - Math.abs(b.rep - c.rep); });
    var near = pool.filter(function (x) { return Math.abs(x.rep - c.rep) < 14; });
    return pick(near.length >= 16 ? near : pool.slice(0, 16));
  }
  function waitMatch(slot, excl) {
    var h = S.humans[slot], c = h && S.clubs[h.club]; if (!c || juniors(c.id).length < ytN()) return null;
    var oc = yOppPick(c, excl); if (!oc) return null;
    NOPTS = true; var g = ygame(c, oc, true, ytN()), perf = {}; NOPTS = false;
    var det = {}; g.ys.concat(g.bs).forEach(function (p) { perf[p.id] = p.ylast || 0; det[p.id] = { g: g.sc.filter(function (x) { return x === p; }).length, a: (g.as || []).filter(function (x) { return x === p; }).length }; });
    return { det: det, opp: oc.name, oid: oc.id, gf: g.gf, ga: g.ga, pen: g.pen, win: g.win, perf: perf, names: g.sc.map(pname), bn: g.bs.map(function (p) { return p.id; }) };
  }
  // equipa jovem como "clube" para um jogo ao vivo do torneio de espera
  function ySide(c, human, form, starters, e, own) {
    if (e == null) e = JUN; var Fm = escFmt(e), ys = (own || escList(c.id, e)).filter(function (p) { return !(p.inj > 0); });
    form = fmtOk(form, e) ? form : Fm.def;
    var F = FORMATIONS[form], chosen = !!(starters && starters.length), pool = chosen ? ys.filter(function (p) { return starters.indexOf(p.id) >= 0; }) : ys, used = {};
    var order = F.map(function (sl, i) { return i; }).sort(function (a, b) { return (F[a] === 'GK' ? 0 : 1) - (F[b] === 'GK' ? 0 : 1); });
    var xi = F.map(function () { return -1; });
    var place = function (cands, minSu) { order.forEach(function (i) { if (xi[i] >= 0) return; var sl = F[i], best = null, bv = -1; cands.forEach(function (p) { if (used[p.id]) return; var su = posFit(p, sl); if (su < minSu) return; var v = p.ca * Math.pow(Math.max(su, 0.05), 4); if (v > bv) { bv = v; best = p; } }); if (best) { used[best.id] = 1; xi[i] = best.id; } }); };
    place(pool, 0.85); place(pool, 0);
    if (!chosen) place(ys, 0);
    var subs = ys.filter(function (p) { return !used[p.id]; }).sort(function (a, b) { return b.ca - a.ca; }).slice(0, Fm.nb).map(function (p) { return p.id; });
    return Object.assign({}, c, { name: c.name + ' ' + ESC[e].n, ytb: c.id, human: human, tac: { form: form, ment: 'bal', ins: {}, xi: xi, subs: subs, auto: false, sp: { pen: -1, fk: -1, cor: -1 } } });
  }
  function waitOpp(slot, excl) {
    var h = S.humans[slot], c = h && S.clubs[h.club]; if (!c || juniors(c.id).length < ytN()) return -1;
    var oc = yOppPick(c, excl); return oc ? oc.id : -1;
  }
  function waitLive(slot, oc, form, starters) {
    var c = S.clubs[S.humans[slot].club], o = S.clubs[oc];
    var f = { h: c.id, a: o.id, comp: 'YT', w: S.week, ko: true, n: true, yt: true };
    var M = new LiveMatch(f, [ySide(c, slot, form, starters), ySide(o, -1, null, null, JUN, escOpp(o.id, JUN))]), nb = escFmt().nb; M.subsLeft = [nb, nb]; return M;
  }
  function waitApply(slot, pts, info) {
    var h = S.humans[slot]; var n = 0; if (!h) return 0;
    Object.keys(pts).forEach(function (id) { var p = S.players[id]; if (p && p.yth && p.club === h.club) {
        if (!p.wts || p.wts.s !== S.season) p.wts = { s: S.season, v: 0 };
        var add = Math.min(pts[id], 12, 40 - p.wts.v); if (add <= 0) return;
        p.wts.v += add; addPts(p, add, 'Torneio de espera'); n++;
      } });
    msg(h, 'Torneio de espera: pontos de evolução', info + ' Aplicados a <b>' + n + '</b> jovens (máx. 12 pontos por jovem de cada vez e 40 por época).');
    return n;
  }
  function ytrainCost(p, kind) { return Math.round((kind === 'q' ? 21 : 38) * (1 + 0.2 * (p.ytr || 0)) * (p.age >= 28 ? 2 : p.age >= 24 ? 1.6 : p.age >= 21 ? 1.3 : p.age >= 18 ? 1.15 : 1)); }
  function canTrain(p, cid) { return p && p.club === cid && !(p.own >= 0 && p.own !== cid) && !p.trial; }
  function youthTrain(hIdx, pid, kind) {
    var h = S.humans[hIdx], c = S.clubs[h.club], p = S.players[pid]; ensureBoard(h);
    if (!canTrain(p, c.id)) return { ok: false, txt: 'Só podes treinar jogadores do teu plantel.' };
    if (kind !== 'q' && p.age > 23) return { ok: false, txt: 'O treino de potencial só funciona até aos 23 anos.' };
    var cost = ytrainCost(p, kind); if ((p.ypt || 0) < cost) return { ok: false, txt: pname(p) + ' precisa de ' + cost + ' pontos (tem ' + Math.floor(p.ypt || 0) + '). Os pontos vêm das exibições dele nos jogos e torneios.' };
    var cap = rarCap(p), rn = RAR[rarOf(p)].n;
    if (kind === 'q' && p.yth && escOf(p) < JUN && p.ca >= escCap(p)) return { ok: false, txt: 'Chegou ao teto dos ' + ESC[escOf(p)].n + ' (qualidade ' + Math.round(escCap(p) / 2) + '). Volta a evoluir quando subir de escalão.' };
    if (kind === 'q' && p.yth && escOf(p) < JUN) cap = Math.min(cap, escCap(p));
    var q0 = Math.round(p.ca / 2), pa0 = Math.round(p.pa / 2); // v80: antes/depois na escala que o jogador vê (1-100)
    if (kind === 'q') { if (p.ca >= Math.min(p.pa, cap)) return { ok: false, txt: p.ca >= cap ? 'Chegou ao teto da raridade ' + rn + ' (qualidade ' + Math.round(cap / 2) + ').' : 'Já chegou ao potencial (' + pa0 + '). Faz primeiro um treino de potencial.' }; p.ca = Math.min(p.pa, cap, Math.round((p.ca + 3) * 100) / 100); }
    else { if (p.pa >= cap) return { ok: false, txt: 'O potencial já está no teto da raridade ' + rn + '. ' + (rarOf(p) >= RAR_NORM_MAX ? (rarOf(p) === 2 ? 'Para passar a Lendário precisa da Medalha Lendária (Carteira).' : 'Este já é o teto do jogo.') : 'Para subir de raridade usa uma Medalha (Carteira ou aba Treino) ou um marco: prémio de melhor jovem ou uma grande época (nota média 7,2+ em 15+ jogos, até aos 23 anos).') }; p.pa = Math.min(cap, p.pa + 5); }
    p.ypt = Math.round((p.ypt - cost) * 10) / 10; p.ytr = (p.ytr || 0) + 1; p.val = valueOf(p);
    var q1 = Math.round(p.ca / 2), pa1 = Math.round(p.pa / 2);
    return { ok: true, txt: fullName(p) + (kind === 'q' ? ': qualidade ' + q0 + ' → ' + q1 + ' (máx. ' + Math.min(pa1, Math.round(cap / 2)) + ').' : ': potencial ' + pa0 + ' → ' + pa1 + ' (teto ' + rn + ' ' + Math.round(cap / 2) + '). A qualidade fica igual: agora pode crescer até ' + pa1 + '.') + ' Gastou ' + cost + ' pontos dele.', q0: q0, q1: q1, p0: pa0, p1: pa1 };
  }
  function ensureKeepers() {
    S.clubs.forEach(function (c) {
      if (c.human >= 0) return; var g = squad(c.id).filter(function (p) { return p.pos === 'GK'; }).length; if (g >= 2) return;
      var fr = Object.keys(S.players).map(function (k) { return S.players[k]; }).filter(function (p) { return p.club < 0 && p.pos === 'GK' && !p.yth && p.age > 18 && !p.pros; }).sort(function (a, b) { return Math.abs(a.ca - (teamLevel(c.rep) - 6)) - Math.abs(b.ca - (teamLevel(c.rep) - 6)); })[0];
      if (fr && g === 0 && fr.ca >= teamLevel(c.rep) - 25) { moveIdx(fr, c.id, 0); fr.wage = wageFor(fr.ca, fr.age); fr.cy = S.season + RT() * 2; }
      else { var k = newPlayer({ pos: 'GK', ca: clamp(teamLevel(c.rep) - 8, 25, 150), age: ri(22, 31), origin: c.c, club: c.id }); }
      autoLineup(c);
    });
  }

  // ---------- balneário: capitão, pedidos, conflitos ----------
  function ldrOf(p) { return dv(p, 'ldr') + (dv(p, 'pro') - 10) * 0.3 + Math.min(5, (S.season - (p.since || S.season)) * 0.5) + Math.min(3, p.age > 27 ? (p.age - 27) * 0.5 : 0); }
  function unrestWeek() { S.humans.forEach(function (h) { squad(h.club).forEach(function (p) { if (p.unrest) { p.mor = Math.max(10, p.mor - 0.4); if (p.mor > 70) p.unrest = 0; } }); }); }
  function captainOf(h) { var c = S.clubs[h.club], sq = squad(c.id); var cap = h.cap != null ? S.players[h.cap] : null; if (cap && cap.club === c.id && !cap.yth) return cap; cap = sq.slice().sort(function (a, b) { return ldrOf(b) - ldrOf(a); })[0] || null; h.cap = cap ? cap.id : null; h.capT = null; return cap; }
  // v84: mudar o nome de um jogador do meu clube (nome e apelido; aparece em todo o jogo porque o nome é calculado de fn/ln)
  var NAME_RE = /^[\p{L}][\p{L}\p{M}'’.\- ]*$/u;
  function cleanName(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  // v220: nos modos sozinho e com amigos, mudar o nome do jogador e o nome do clube é grátis, mas só 1 vez a cada 30 dias (por treinador; h.rnP = jogador, h.rnC = clube; relógio real). No Modo Online (mundo) o clube continua a ser pedido ao servidor.
  var NAME_COOL = 30 * 86400000;
  function nameCool(hIdx, kind) {
    var h = S.humans[hIdx], t = h && h[kind === 'club' ? 'rnC' : 'rnP'] || 0, next = t + NAME_COOL, now = Date.now();
    return { ok: !t || now >= next || t > now + 86400000, next: next };
  }
  function nameCoolTxt(c, what) { return 'Só podes mudar o nome ' + what + ' 1 vez a cada 30 dias. Podes voltar a mudar a ' + new Date(c.next).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }) + '.'; }
  // v241: moedas Mister ganhas a jogar (por treinador, guardadas no jogo): começa com 10, +1 por vitória oficial, +25 por título
  // v288: FONTE ÚNICA dos usos das moedas Mister. Cada uso tem a chave (k), o sentido (d: 'in' ganha, 'out' gasta), o valor (v) e o texto da Carteira ({v} = valor).
  // O motor lê os preços e prémios daqui (MM.<k>) e a Carteira e a ajuda desenham a lista daqui (mmUsosHtml). Novo uso de moedas = nova linha AQUI; tests/moedas-usos.test.js falha se o código mexer nas moedas com uma chave que não esteja nesta tabela.
  var MM_USOS = [
    { k: 'start', d: 'in', v: 10, t: 'Começas com <b>{v}</b> moedas.' },
    { k: 'win', d: 'in', v: 1, t: '<b>+{v}</b> por cada vitória (campeonato ou taça).' },
    { k: 'title', d: 'in', v: 25, t: '<b>+{v}</b> por cada título no fim da época (liga, taça nacional, Liga dos Campeões, Liga Europa ou Liga Conferência).' },
    { k: 'player', d: 'out', v: 3, t: 'Mudar o nome de um jogador: <b>{v}</b> de cada vez.' },
    { k: 'club', d: 'out', v: 50, t: 'Mudar o nome do clube: a 1.ª vez é grátis, depois <b>{v}</b>.' },
    { k: 'pos', d: 'out', v: 50, t: 'Mudar a posição de um jogador para uma posição vizinha: <b>{v}</b> (não no Modo Online).' },
    { k: 'vault', d: 'in', v: 20, t: 'Cofre de evento (prémio raro, 2 %): <b>+{v}</b> de uma só vez, no máximo 20 por mês. Os cofres são grátis e não se compram.' },
    { k: 'tjo', d: 'in', v: 25, t: 'Cofre dos torneios online (só para o 1.º e o 2.º lugar): <b>+{v}</b> de cada vez, no máximo 50 por mês desta fonte. Só se ganha a jogar, nunca se compra.' },
    { k: 'login', d: 'in', v: 15, t: 'Login diário: <b>+{v}</b> ao 7.º dia seguido (nos outros dias o prémio é dinheiro do clube; só a solo).' },
    { k: 'medalr', d: 'out', v: 75, t: 'Medalha Rara: passa um jogador Comum a Raro por <b>{v}</b> moedas ou por 100 pontos de treino do próprio jogador (no máximo 1 por época e por clube; só a solo e com amigos, não no Modo Online). Não se vende nem se troca.' },
    { k: 'medale', d: 'out', v: 100, t: 'Medalha Épica: passa um jogador Raro a Épico por <b>{v}</b> moedas ou por 200 pontos de treino do próprio jogador (no máximo 1 por época e por clube; só a solo e com amigos, não no Modo Online). Não se vende nem se troca.' },
    { k: 'medal', d: 'out', v: 150, t: 'Medalha Lendária: passa um jogador Épico a Lendário por <b>{v}</b> (no máximo 1 por época e por clube; só a solo e com amigos, não no Modo Online). Não se vende nem se troca.' },
    { k: 'medalm', d: 'out', v: 500, t: 'Medalha Mítica: passa um Lendário com a qualidade máxima a Mítico por <b>{v}</b> (no máximo 1 por época e por clube; só a solo e com amigos, não no Modo Online). Não se vende nem se troca.' },
    { k: 'btc', d: 'out', v: 30, t: 'Bola do tempo de cobre (+2 meses de jogo num contorno ou moldura; teto de 36 meses por item): <b>{v}</b> cada, no máximo 6 por época e por clube (só a solo e com amigos, não no Modo Online). Não se vende nem se troca. As outras Bolas só se ganham como prémio.' },
    { k: 'emb', d: 'out', v: 100, t: 'Mudar o símbolo do clube (um dos 80 escudos e as 3 cores: linhas, logo e fundo): <b>{v}</b> de cada vez (só a solo e com amigos, não no Modo Online).' },
    { k: 'cut', d: 'out', v: 40, t: 'Baixar 10% ao salário de um jogador: <b>{v}</b> (1 vez por contrato, no máximo 3 por época; não no Modo Online).' }
  ];
  var MM = {}; MM_USOS.forEach(function (u) { MM[u.k] = u.v; });
  function mmUsosHtml(d) { return MM_USOS.filter(function (u) { return u.d === d; }).map(function (u) { return '<li>' + u.t.replace('{v}', u.v) + '</li>'; }).join(''); }
  function mmOf(h) { if (!(h.mm >= 0)) h.mm = MM.start; return h.mm; }
  function mmClubCost(h) { return h.rnCn ? MM.club : 0; } // a 1.ª mudança do nome do clube é grátis
  function renamePlayer(hIdx, pid, fn, ln) {
    var h = S.humans[hIdx], p = S.players[pid]; if (!h || !p) return { ok: false, txt: 'Jogador inválido.' };
    if (!S.mundo && mmOf(h) < MM.player) return { ok: false, txt: 'Precisas de ' + MM.player + ' moedas Mister (tens ' + mmOf(h) + ').' };
    if (p.club !== h.club && p.own !== h.club) return { ok: false, txt: 'Só podes mudar o nome de jogadores do teu clube.' };
    fn = cleanName(fn); ln = cleanName(ln);
    if (!fn || !ln) return { ok: false, txt: 'Escreve o nome e o apelido.' };
    if (fn.length > 20 || ln.length > 24) return { ok: false, txt: 'Nome até 20 letras e apelido até 24.' };
    if (!NAME_RE.test(fn) || !NAME_RE.test(ln)) return { ok: false, txt: 'Usa só letras, espaços, hífen e apóstrofo.' };
    if (badName(fn + ' ' + ln)) return { ok: false, txt: 'Esse nome não é permitido. Escolhe outro.' }; // v167: mesmo filtro dos treinadores
    if (fn === p.fn && ln === p.ln) return { ok: false, txt: 'O nome é o mesmo.' };
    var old = fullName(p); p.fn = fn; p.ln = ln; if (!S.mundo) h.mm = mmOf(h) - MM.player;
    return { ok: true, txt: old + ' passou a chamar-se ' + fullName(p) + '.' };
  }
  // v269: gastar moedas Mister no plantel (modos sozinho e com amigos; no Modo Online o servidor decide). Só jogadores adultos do teu clube.
  // Mudar a posição (MM.pos): só para posições vizinhas (as que o jogo já considera compatíveis, nunca de/para guarda-redes). O jogador fica natural na nova posição, mas perde qualidade: (1 - compatibilidade) x 25% (de 2% a 9%).
  // Baixar o salário (MM.cut): -10% (arredondado a 10 €), 1 vez por contrato e no máximo 3 por época em todo o clube; o contador repõe-se sozinho quando o contrato muda (renovação, nova assinatura). Nunca abaixo de WAGE_MIN.
  var WAGE_CUT = 0.1, WAGE_MIN = 150, CUT_MAX = 3; // máx. CUT_MAX cortes por época e por clube (h.cutS = [época, n])
  function cutsLeft(h) { return h.cutS && h.cutS[0] === S.season ? Math.max(0, CUT_MAX - h.cutS[1]) : CUT_MAX; }
  function ownPlayerChk(hIdx, pid) {
    var h = S.humans[hIdx], p = S.players[pid]; if (!h || !p) return { err: 'Jogador inválido.' };
    if (S.mundo) return { err: 'Esta opção não está disponível no Modo Online.' };
    if (p.club !== h.club || (p.own >= 0 && p.own !== h.club) || p.yth || p.trial) return { err: 'Só podes usar isto em jogadores do teu plantel principal (não emprestados nem à experiência).' };
    return { h: h, p: p };
  }
  function posOpts(p) {
    if (!p || p.pos === 'GK') return [];
    return Object.keys(REL[p.pos] || {}).map(function (k) { var r = REL[p.pos][k]; return { pos: k, ca: Math.max(20, Math.round(p.ca * (1 - (1 - r) * 0.25))) }; });
  }
  function changePos(hIdx, pid, np) {
    var c = ownPlayerChk(hIdx, pid); if (c.err) return { ok: false, txt: c.err }; var h = c.h, p = c.p;
    if (p.pos === 'GK') return { ok: false, txt: 'Não se muda a posição de um guarda-redes.' };
    var o = posOpts(p).filter(function (x) { return x.pos === np; })[0];
    if (!o) return { ok: false, txt: 'Essa posição não é compatível com ' + p.pos + '.' };
    if (mmOf(h) < MM.pos) return { ok: false, txt: 'Precisas de ' + MM.pos + ' moedas Mister (tens ' + mmOf(h) + ').' };
    var old = p.pos, ca0 = p.ca; p.pos = np; p.ca = o.ca; if (p.pa < p.ca) p.pa = p.ca; p.val = valueOf(p); h.mm = mmOf(h) - MM.pos;
    return { ok: true, cost: MM.pos, txt: fullName(p) + ' passou de ' + old + ' a ' + np + ' (qualidade ' + Math.round(ca0 / 2) + ' → ' + Math.round(p.ca / 2) + ').' };
  }
  // v295: Medalha Lendária (MM.medal moedas Mister): Épico -> Lendário, 1 por época e por clube (h.medL = época). Só com moedas do jogo; nunca com dinheiro real, sem venda nem troca, sem ligação a packs.
  // Não vale no Modo Online nem no Mundo Livre: lá as moedas vivem no aparelho e o servidor não as valida.
  // v296: duas medalhas (MEDAIS): Lendária (Épico -> Lendário, MM.medal) e Mítica (Lendário -> Mítico, MM.medalm). Cada uma: 1 por época e por clube (h.medL / h.medM = época).
  // A Mítica pede um Lendário já com a qualidade máxima (igual à Promoção a Mítico por Ouro).
  // v367: Medalhas Rara (Comum -> Raro, MM.medalr ou 100 pontos do jogador) e Épica (Raro -> Épico, MM.medale ou 200 pontos). Sobem 1 degrau de cada vez; servem também jovens da academia com a raridade já descoberta. 1 por época e por clube de cada tipo, seja qual for a forma de pagar.
  var MEDAIS = { R: { from: 0, to: 1, v: MM.medalr, pts: 100, yth: 1, st: 'medR', nome: 'Medalha Rara' }, E: { from: 1, to: 2, v: MM.medale, pts: 200, yth: 1, st: 'medE', nome: 'Medalha Épica' }, L: { from: 2, to: 3, v: MM.medal, st: 'medL', nome: 'Medalha Lendária' }, M: { from: 3, to: 4, v: MM.medalm, st: 'medM', nome: 'Medalha Mítica' } };
  function medalEpoca(h, kind) { return h[MEDAIS[kind || 'L'].st] === S.season; }
  function medalPlayers(h, M) { var l = squad(h.club); return M.yth ? l.concat(youthOf(h.club)) : l; }
  function medalOk(h, p, kind) { var M = MEDAIS[kind]; return !!p && p.club === h.club && (!p.yth || (!!M.yth && rarKnown(p, h.club))) && !p.trial && !(p.own >= 0 && p.own !== h.club) && rarOf(p) === M.from && (kind !== 'M' || p.ca >= RCAP[3]); }
  function medalList(hIdx, kind) { var h = S.humans[hIdx]; kind = kind || 'L'; return h && !S.online && !S.mundo ? medalPlayers(h, MEDAIS[kind]).filter(function (p) { return medalOk(h, p, kind); }) : []; }
  function medalCheck(hIdx, pid, kind, pay) {
    kind = kind || 'L'; var M = MEDAIS[kind], h = S.humans[hIdx], p = S.players[pid]; if (!h || !p) return { ok: false, txt: 'Jogador inválido.' };
    if (S.online || S.mundo) return { ok: false, txt: 'A ' + M.nome + ' não está disponível no Modo Online.' };
    if (p.club !== h.club || p.trial || (p.own >= 0 && p.own !== h.club) || (p.yth && !M.yth)) return { ok: false, txt: 'Escolhe um jogador do teu plantel' + (M.yth ? '' : ' principal') + ' (não emprestado nem à experiência).' };
    if (p.yth && !rarKnown(p, h.club)) return { ok: false, txt: 'Descobre primeiro a raridade de ' + pname(p) + '.' };
    if (rarOf(p) > M.from) return { ok: false, txt: pname(p) + ' já é ' + RAR[rarOf(p)].n + '.' };
    if (rarOf(p) !== M.from) return { ok: false, txt: pname(p) + ' tem de ser ' + RAR[M.from].n + ' (é ' + RAR[rarOf(p)].n + ').' };
    if (kind === 'M' && p.ca < RCAP[3]) return { ok: false, txt: pname(p) + ' ainda não tem a qualidade máxima de Lendário (' + Math.round(p.ca / 2) + ' de ' + Math.round(RCAP[3] / 2) + ').' };
    if (medalEpoca(h, kind)) return { ok: false, txt: 'Já usaste a ' + M.nome + ' nesta época. Só podes usar 1 por época. Volta na próxima.' };
    if (pay === 'pts') {
      if (!M.pts) return { ok: false, txt: 'A ' + M.nome + ' só se paga com moedas.' };
      if ((p.ypt || 0) < M.pts) return { ok: false, txt: pname(p) + ' precisa de ' + M.pts + ' pontos de treino (tem ' + Math.floor(p.ypt || 0) + ').' };
    } else if (mmOf(h) < M.v) return { ok: false, txt: 'Precisas de ' + M.v + ' moedas Mister (tens ' + mmOf(h) + ').' };
    return { ok: true };
  }
  // pay: 'mm' (moedas, por omissão) ou 'pts' (pontos de treino do próprio jogador, só Rara e Épica)
  function medalUse(hIdx, pid, kind, pay) {
    kind = kind || 'L'; pay = pay === 'pts' ? 'pts' : 'mm'; var c = medalCheck(hIdx, pid, kind, pay); if (!c.ok) return c; var M = MEDAIS[kind], h = S.humans[hIdx], p = S.players[pid], cost = pay === 'pts' ? M.pts : M.v;
    p.rar = M.to; p.rus = S.season; p.pa = Math.min(RCAP[M.to], Math.max(p.pa, [0, 101, 121, 161, 181][M.to]) + ri(2, 8)); h[M.st] = S.season;
    if (pay === 'pts') p.ypt = Math.round(((p.ypt || 0) - cost) * 10) / 10; else h.mm = mmOf(h) - cost;
    p.val = valueOf(p);
    msg(h, ['', '🔷 ', '🟣 ', '🔶 ', '🔴 '][M.to] + pname(p) + ' é agora ' + RAR[M.to].n, fullName(p) + ' passou de <b>' + RAR[M.from].n + '</b> a <b>' + RAR[M.to].n + '</b> com a ' + M.nome + '. O teto de qualidade dele sobe para <b>' + Math.round(RCAP[M.to] / 2) + '</b>.');
    return { ok: true, cost: cost, pay: pay, pid: p.id, to: M.to, nome: M.nome, txt: pname(p) + ' é agora ' + RAR[M.to].n + '! O teto de qualidade subiu para ' + Math.round(RCAP[M.to] / 2) + '.' };
  }
  function wageCutUsed(p) { return !!(p.wcut && p.wcut[0] === p.cy && p.wcut[1] === p.wage); }
  function wageCutNew(p) { return Math.max(WAGE_MIN, Math.round(p.wage * (1 - WAGE_CUT) / 10) * 10); }
  function wageCut(hIdx, pid) {
    var c = ownPlayerChk(hIdx, pid); if (c.err) return { ok: false, txt: c.err }; var h = c.h, p = c.p;
    if (wageCutUsed(p)) return { ok: false, txt: fullName(p) + ' já teve o salário baixado neste contrato. Só voltas a poder quando o contrato for renovado.' };
    var nw = wageCutNew(p); if (nw >= p.wage) return { ok: false, txt: fullName(p) + ' já ganha o mínimo (' + money(WAGE_MIN) + '/sem.).' };
    if (cutsLeft(h) <= 0) return { ok: false, txt: 'Já baixaste ' + CUT_MAX + ' salários nesta época. Podes voltar a fazê-lo na próxima.' };
    if (mmOf(h) < MM.cut) return { ok: false, txt: 'Precisas de ' + MM.cut + ' moedas Mister (tens ' + mmOf(h) + ').' };
    var w0 = p.wage; p.wage = nw; p.wcut = [p.cy, nw]; p.val = valueOf(p); h.mm = mmOf(h) - MM.cut; h.cutS = [S.season, CUT_MAX - cutsLeft(h) + 1];
    return { ok: true, cost: MM.cut, txt: 'Salário de ' + fullName(p) + ': ' + money(w0) + ' → ' + money(nw) + ' por semana.' };
  }
  // v252: regras do capitão (pedido do Nelson). Só se nomeia outro capitão se o atual está ausente (lesionado, castigado, vendido/emprestado, já não está no plantel) ou passadas CAP_COOL semanas desde a nomeação. A moral: +CAP_NOM só ao nomeado (1 vez, sem acumular) e, por semana, o capitão levanta o grupo no máximo +CAP_WK, só até CAP_CEIL (acima disso o grupo não sobe por causa do capitão).
  var CAP_COOL = 20, CAP_NOM = 3, CAP_WK = 0.2, CAP_CEIL = 75;
  function capAbsent(h) { var c = S.clubs[h.club], cap = h.cap != null ? S.players[h.cap] : null; return !cap || cap.club !== c.id || cap.yth || !!(cap.inj > 0) || !!(cap.sus > 0) || (cap.own >= 0 && cap.own !== c.id); }
  function capWaitLeft(h) { return h.capT == null ? 0 : Math.max(0, h.capT + CAP_COOL - nowT()); }
  function capCanChange(h) { return capAbsent(h) || capWaitLeft(h) <= 0; }
  function setCaptain(hIdx, pid) {
    var h = S.humans[hIdx], p = S.players[pid]; if (!p || p.club !== h.club || p.yth) return { ok: false, txt: 'Jogador inválido.' };
    if (h.cap === pid && !capAbsent(h)) return { ok: false, txt: fullName(p) + ' já é o capitão.' };
    if (!capCanChange(h)) { var w = capWaitLeft(h); return { ok: false, txt: 'Só podes trocar de capitão se o atual estiver ausente (lesionado, castigado ou fora do clube) ou passadas ' + CAP_COOL + ' semanas. Faltam ' + w + ' semana' + (w === 1 ? '' : 's') + '.' }; }
    if (p.inj > 0 || p.sus > 0) return { ok: false, txt: 'Não podes nomear um jogador lesionado ou castigado.' };
    h.cap = pid; h.capT = nowT(); p.mor = Math.min(100, p.mor + CAP_NOM); return { ok: true, txt: fullName(p) + ' é o novo capitão.' };
  }
  function dressWeek() {
    S.humans.forEach(function (h) {
      var c = S.clubs[h.club], sq = squad(c.id).filter(function (p) { return p.own < 0 || p.own === c.id; }), cap = captainOf(h); h.reqs = (h.reqs || []).filter(function (r) { var p = S.players[r.pid]; return p && p.club === c.id && r.st === 'open'; });
      if (!sq.length) return;
      if (cap) { var bonus = clamp((ldrOf(cap) - 10) * 0.02, -CAP_WK, CAP_WK); sq.forEach(function (p) { if (bonus < 0 || p.mor < CAP_CEIL) p.mor = clamp(bonus > 0 ? Math.min(CAP_CEIL, p.mor + bonus) : p.mor + bonus, 10, 100); }); }
      dressXp(h, sq.filter(function (p) { return !p.yth; }));
      // expirou o prazo de pedidos
      h.reqs.forEach(function (r) { if (nowT() > r.due) { r.st = 'ign'; var p = S.players[r.pid]; p.mor = Math.max(10, p.mor - 8); p.unrest = 1; p.reqCool = nowT() + 40; msg(h, 'Sem resposta: ' + pname(p), '<a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a> ficou desagradado por ignorares o pedido' + (r.t === 'raise' ? ' de aumento' : ' de minutos de jogo') + '.'); } });
      h.reqs = h.reqs.filter(function (r) { return r.st === 'open'; });
      if (S.week < 10 || S.week % 4 || S.week > 44) return;
      var sorted = sq.slice().sort(function (a, b) { return b.ca - a.ca; }), made = 0;
      sorted.forEach(function (p, i) {
        if (made || p.yth || p.trial || (p.reqCool || 0) > nowT() || h.reqs.some(function (r) { return r.pid === p.id; }) || h.reqs.length >= 2 || !featOpen(h, 'dress') || rnd() > 0.05 * (1 - 0.45 * lvF(h))) return;
        var want = Math.round(wageDemand(p, c.id) * (1 - 0.07 * lvF(h)) / 50) * 50; want = Math.min(want, Math.round(p.wage * 1.3 / 50) * 50);
        if (i < 12 && p.wage < want * 0.88 && p.wage < wageDemand(p, c.id) * 0.75 && p.age < 33) { made = 1; p.reqCool = nowT() + 40; h.reqs.push({ id: S.nextReq = (S.nextReq || 1) + 1, pid: p.id, t: 'raise', want: want, due: nowT() + 10, st: 'open' }); msg(h, 'Pedido de aumento: ' + pname(p), '<a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a> ganha ' + money(p.wage) + '/sem. e quer ' + money(want) + '. Responde no separador <b>Balneário</b>.', { req: h.reqs[h.reqs.length - 1].id }); }
        else if (i >= 14 && S.week >= 14 && p.ap < Math.max(1, (S.week - 8) * 0.08) && p.ca >= teamLevel(c.rep) - 8 && p.age < 30) { made = 1; p.reqCool = nowT() + 40; h.reqs.push({ id: S.nextReq = (S.nextReq || 1) + 1, pid: p.id, t: 'mins', due: nowT() + 10, st: 'open' }); msg(h, 'Quer jogar: ' + pname(p), '<a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a> está descontente com os poucos minutos. Responde no separador <b>Balneário</b>.', { req: h.reqs[h.reqs.length - 1].id }); }
      });
      // conflito de balneário
      if (rnd() < 0.025 && sq.length > 12) {
        var hot = sq.filter(function (p) { return dv(p, 'tem') <= 8 && p.mor < 66; }); if (hot.length >= 1) {
          var a = pick(hot), b = pick(sq.filter(function (p) { return p !== a; })), solve = clamp((cap ? clamp(ldrOf(cap) / 22, 0.1, 0.85) : 0.2) + 0.2 * lvF(h), 0, 0.92);
          if (rnd() < solve) msg(h, 'Discussão no balneário', pname(a) + ' e ' + pname(b) + ' discutiram no treino, mas o capitão ' + (cap ? pname(cap) : '') + ' acalmou os ânimos.');
          else { a.mor = Math.max(10, a.mor - 10); b.mor = Math.max(10, b.mor - 6); sq.forEach(function (p) { p.mor = Math.max(10, p.mor - 1.5); }); msg(h, 'Conflito no balneário!', pname(a) + ' e ' + pname(b) + ' envolveram-se numa discussão feia e o ambiente ressentiu-se. ' + (cap ? '' : 'Sem capitão, ninguém interveio.')); }
        }
      }
    });
  }
  function reqRespond(hIdx, rid, act) {
    var h = S.humans[hIdx], c = S.clubs[h.club], r = (h.reqs || []).filter(function (x) { return x.id === rid; })[0]; if (!r) return { ok: false, txt: 'Pedido já resolvido.' };
    var p = S.players[r.pid]; if (!p || p.club !== c.id) { r.st = 'void'; return { ok: false, txt: 'O jogador já não está no clube.' }; }
    if (act === 'yes') {
      if (r.t === 'raise') { var dif = (r.want - p.wage) * 52; p.wage = r.want; p.cy = Math.max(p.cy, S.season + 2 * RT()); p.mor = Math.min(100, p.mor + 12); p.unrest = 0; r.st = 'done'; coachXp(h, 6, 'Gestão do balneário'); return { ok: true, txt: pname(p) + ' ficou satisfeito com o novo salário (' + money(r.want) + '/sem.).' }; }
      p.mor = Math.min(100, p.mor + 6); p.promise = { until: nowT() + 10, ap: p.ap }; r.st = 'done'; return { ok: true, txt: 'Prometeste dar-lhe mais minutos. Cumpre nas próximas 10 semanas.' };
    }
    if (act === 'list' && sellLock(p)) return { ok: false, txt: sellLockTxt(p) };
    if (act === 'list') { p.listed = true; p.mor = Math.max(10, p.mor - 4); r.st = 'done'; return { ok: true, txt: pname(p) + ' foi colocado na lista de transferências.' }; }
    p.mor = Math.max(10, p.mor - (r.t === 'raise' ? 9 : 6)); p.unrest = 1; r.st = 'done'; return { ok: true, txt: 'Recusaste. ' + pname(p) + ' ficou desagradado.' };
  }
  function checkPromises() { S.humans.forEach(function (h) { squad(h.club).forEach(function (p) { if (p.promise && nowT() >= p.promise.until) { var got = p.ap - p.promise.ap; if (got >= 4) { p.mor = Math.min(100, p.mor + 6); coachXp(h, 10, 'Gestão do balneário'); msg(h, 'Promessa cumprida: ' + pname(p), 'Deste minutos a ' + pname(p) + ' e ele reconhece-o.'); } else { p.mor = Math.max(10, p.mor - 14); p.unrest = 1; msg(h, 'Promessa falhada: ' + pname(p), 'Prometeste mais minutos a ' + pname(p) + ' e ele só jogou ' + got + ' jogo' + (got === 1 ? '' : 's') + '. Está furioso.'); } p.promise = null; } }); }); }
  // ---------- v48: nível de treinador ----------
  // XP por vitórias, títulos, jovens promovidos, bom ambiente no balneário e evolução da academia.
  // Quanto maior o nível, mais felizes os jogadores, menos pedidos, mais vontade de ficar e contratos mais fáceis (efeitos pequenos).
  var LV_MAX = 50, LV_T = [0, 0, 5, 20, 40, 65, 95, 130, 170, 215, 265];
  function lvXp(L) { if (L <= 1) return 0; if (L <= 10) return LV_T[L]; var x = LV_T[10]; for (var i = 11; i <= L; i++) x += 70 + (i - 11) * 12; return x; }
  function coachLv(h) { var x = (h && h.xp) || 0, L = 1; while (L < LV_MAX && x >= lvXp(L + 1)) L++; return L; }
  function lvF(h) { return h ? (coachLv(h) - 1) / (LV_MAX - 1) : 0; }
  function lvOfClub(c) { return c && c.human >= 0 ? lvF(S.humans[c.human]) : 0; }
  // funções do jogo desbloqueadas por nível (as do nível 1 estão sempre abertas)
  var FEAT = [
    { k: 'base', lv: 1, ic: '🏠', n: 'O essencial', tabs: ['home', 'news', 'squad', 'tactics', 'fixtures', 'tables', 'cups', 'trophies', 'menu', 'help', 'coach'] },
    { k: 'transfers', lv: 2, ic: '🔀', n: 'Mercado', tabs: ['transfers'] },
    { k: 'youth', lv: 3, ic: '🎓', n: 'Academia', tabs: ['youth'] },
    { k: 'dress', lv: 4, ic: '🧑‍🤝‍🧑', n: 'Balneário', tabs: ['dress'] },
    { k: 'prep', lv: 5, ic: '🎯', n: 'Preparação do jogo', tabs: ['prep'] },
    { k: 'club', lv: 6, ic: '🏟️', n: 'Clube, estádio e finanças', tabs: ['club'] },
    { k: 'acc', lv: 7, ic: '📒', n: 'Contas e empréstimos', tabs: ['acc'] },
    { k: 'board', lv: 8, ic: '🏛️', n: 'Direção, equipa técnica e Torneios online', tabs: ['board', 'online'] },
    { k: 'stats', lv: 9, ic: '⚽', n: 'Estatísticas e prémios', tabs: ['stats'] },
    { k: 'world', lv: 10, ic: '🌍', n: 'Mundo', tabs: ['browse', 'family'] }
  ];
  function featOf(tab) { for (var i = 0; i < FEAT.length; i++) if (FEAT[i].tabs.indexOf(tab) >= 0) return FEAT[i]; return null; }
  function featOpen(h, k) { if (!h || h.lvAll) return true; var f = FEAT.filter(function (x) { return x.k === k || x.tabs.indexOf(k) >= 0; })[0]; return !f || coachLv(h) >= f.lv; }
  function coachXp(h, v, why) {
    if (!h || !(v > 0)) return 0;
    var L0 = coachLv(h); h.xp = Math.round(((h.xp || 0) + v) * 10) / 10;
    h.xpl = h.xpl || []; var last = h.xpl[0];
    if (last && last.w === nowT() && last.t === why) last.v = Math.round((last.v + v) * 10) / 10; else { h.xpl.unshift({ w: nowT(), t: why, v: v }); if (h.xpl.length > 30) h.xpl.length = 30; }
    var L1 = coachLv(h);
    for (var L = L0 + 1; L <= L1; L++) {
      var f = FEAT.filter(function (x) { return x.lv === L; })[0];
      h.lvq = h.lvq || []; h.lvq.push(L);
      rwAdd(h, L);
      if (f && f.k === 'youth' && !(h.msgs || []).some(function (m) { return m.t === 'Camadas jovens e olheiros'; })) msg(h, 'Camadas jovens e olheiros', YOUTH_INTRO); // só se ainda não a tiveres recebido (saves antigos)
      msg(h, '⭐ Subiste ao nível ' + L + ' de treinador!', f && !h.lvAll ? 'Desbloqueaste: <b>' + f.ic + ' ' + f.n + '</b>. Vê o mini tutorial em <b>Ajuda</b>.' : 'Os jogadores confiam mais em ti: ' + lvEffTxt(h) + '.');
    }
    return v;
  }
  function lvEff(h) { var f = lvF(h); return { mor: Math.round(f * 8 * 10) / 10, req: Math.round(f * 45), con: Math.round(f * 4 * 10) / 10, wage: Math.round(f * 7 * 10) / 10, stay: Math.round(f * 12) }; }
  function lvEffTxt(h) { var e = lvEff(h); return 'moral +' + String(e.mor).replace('.', ',') + ', menos ' + e.req + '% de pedidos, salários pedidos −' + String(e.wage).replace('.', ',') + '%'; }
  function matchXp(f) {
    if (!f || f.comp === 'YT') return;
    [f.h, f.a].forEach(function (cid, s) {
      var c = S.clubs[cid]; if (!c || c.human < 0) return;
      var gf = s ? f.ag : f.hg, ga = s ? f.hg : f.ag, w = f.ko && gf === ga ? (f.pw === cid ? 1 : -1) : gf > ga ? 1 : gf < ga ? -1 : 0;
      var big = f.comp === 'CL' || f.comp === 'EL' || f.comp === 'ECL' || f.comp === 'SUC' ? 1.5 : 1;
      coachXp(S.humans[c.human], (w > 0 ? 10 : w === 0 ? 5 : 2) * big, w > 0 ? 'Vitórias' : w === 0 ? 'Empates' : 'Experiência de jogo');
    });
  }
  function trophyXp(c, name) {
    if (!c || c.human < 0) return;
    var v = /Bairro|juniores|Juniores|Torneio|Sub-18/.test(name) ? 40 : /^Subida/.test(name) ? 120 : /Campeões|Mundial|Intercontinental|Europa|Conferência|Supertaça Continental/.test(name) ? 300 : /Supertaça/.test(name) ? 80 : 150;
    coachXp(S.humans[c.human], v, 'Título: ' + name);
    var h = S.humans[c.human], T = h.ct; if (T && v >= 80) { var bn = T.w * (v >= 300 ? 6 : 3); c.bal -= bn; led(c, 'coach', -bn); T.earn += bn; T.bon = (T.bon || 0) + bn; }
  }
  function dressXp(h, sq) {
    if (S.week % 4 || !sq.length) return;
    var m = sq.reduce(function (a, p) { return a + p.mor; }, 0) / sq.length;
    if (m >= 75) coachXp(h, 15, 'Balneário feliz'); else if (m >= 65) coachXp(h, 6, 'Balneário estável');
  }
  function lvMigrate(h) { // jogos gravados antes da v48: tudo aberto e um nível inicial pela carreira (mínimo 10)
    if (h.xp != null) return;
    h.lvAll = 1; h.tut = {}; h.xp = Math.max(lvXp(10), (h.seasons || []).length * 450 + (h.trophies || []).length * 60);
  }
  // ---------- v50: recompensas ao subir de nível (cartas) ----------
  // Cada subida de nível guarda uma recompensa em h.rwq (fila; sobrevive a fechar a página):
  //  1) 6 cartas de itens viradas para baixo, escolhe-se 2 (it = conteúdo fixo desde a subida, pk = cartas já viradas);
  //  2) 10 cartas de jogador (rc = raridades baralhadas: 5 comuns, 2 raros, 2 épicos, 1 lendário), vira-se só uma (pi); o jogador nasce ao virar (pid).
  // Itens guardáveis ficam em h.inv (pts, lvl, gold, dbl); o dinheiro entra logo no saldo. h.dblOn = Bilhete Duplo ativo para o próximo jogo.
  var RW_IT = {
    pts: { n: '50 pontos de evolução', ic: '💪', d: 'Dá-os a qualquer jogador do plantel ou da academia (entram nos pontos de evolução, para treinos).' },
    cash: { n: 'Dinheiro', ic: '💶', d: 'Entra logo no saldo do clube: 1,5 semanas de TV (mínimo 50.000 €).' },
    lvl: { n: 'Bilhete de nível', ic: '🏗️', d: 'Sobe 1 nível num edifício à escolha ou amplia o estádio em 10%, na hora e sem custos.' },
    gold: { n: 'Contrato Gold', ic: '💎', d: 'Numa contratação, o jogador aceita de certeza e por metade do salário. Só até 20% acima da qualidade média da equipa.' },
    dbl: { n: 'Bilhete Duplo', ic: '🎟️', d: 'No jogo seguinte, os prémios do jogo (golos, vitória, baliza inviolada…) valem a dobrar.' },
    cd: { n: 'Relógio da Construção · 1 dia', ic: '⏱️', d: 'Tira 1 dia a uma obra em curso num edifício.' },
    c5: { n: 'Relógio da Construção · 5 dias', ic: '⏳', d: 'Tira 5 dias a uma obra em curso num edifício.' },
    cw: { n: 'Relógio da Construção · 1 semana', ic: '⏰', d: 'Tira 1 semana a uma obra em curso num edifício.' },
    cm: { n: 'Relógio da Construção · 1 mês', ic: '🕰️', d: 'Tira 1 mês (4 semanas) a uma obra em curso num edifício.' }
  };
  var RW_KEYS = ['pts', 'cash', 'dbl', 'gold', 'lvl', 'cd', 'cw', 'cm'], RW_W = [26, 24, 15, 10, 10, 9, 5, 2], RW_N = 6, RW_PICK = 2, RW_RC = [0, 0, 0, 0, 0, 1, 1, 2, 2, 3];
  var RW_PTS = 50, RW_CASH = 50000;
  // v120: o dinheiro das cartas de nível acompanha o clube (1,5 semanas de TV, mínimo 50 000 €)
  function rwCash(c) { return Math.max(RW_CASH, Math.round((c && c.tv ? c.tv : 0) * 1.5 / 1e4) * 1e4); }
  function rwAdd(h, L) {
    h.rwq = h.rwq || [];
    var it = []; for (var i = 0; i < RW_N; i++) it.push(wpick(RW_KEYS, RW_W));
    h.rwq.push({ L: L, it: it, pk: [], rc: shuffle(RW_RC.slice()), pi: -1, pid: null });
  }
  function invOf(h) { h.inv = h.inv || {}; ['pts', 'lvl', 'gold', 'dbl', 'cd', 'c5', 'cw', 'cm'].forEach(function (k) { if (!(h.inv[k] >= 0)) h.inv[k] = 0; }); var bt = h.inv.bt = h.inv.bt || {}; ['c', 'b', 'p', 'o', 'd'].forEach(function (k) { if (!(bt[k] >= 0)) bt[k] = 0; }); return h.inv; }
  function rwCur(h) { return h && h.rwq && h.rwq.length ? h.rwq[0] : null; }
  function rwPick(hIdx, i) {
    var h = S.humans[hIdx], R = rwCur(h); if (!R) return { ok: false, txt: 'Não há recompensas por abrir.' };
    i = +i; if (!(i >= 0 && i < R.it.length) || R.pk.indexOf(i) >= 0 || R.pk.length >= RW_PICK) return { ok: false, txt: 'Já escolheste as tuas cartas.' };
    R.pk.push(i); var k = R.it[i], inv = invOf(h), c = S.clubs[h.club];
    if (k === 'cash') { var rc = rwCash(c); c.bal += rc; led(c, 'prize', rc); R.cashAmt = rc; }
    else inv[k] += k === 'pts' ? RW_PTS : 1;
    return { ok: true, k: k };
  }
  // idades possíveis: 10-28, mas só as dos escalões da academia que estão abertos
  function rwAges(c) { var a = []; for (var x = 10; x <= 28; x++) if (x > 18 || escOpen(c, escForAge(x))) a.push(x); return a; }
  function rwPlayer(h, r, jun, ageO) {
    var c = S.clubs[h.club], age = ageO ? ageO : jun ? ri(ESC[JUN].a0, ESC[JUN].a1) : pick(rwAges(c)), lvl = teamLevel(c.rep), cn = DATA_.countries[c.c], yth = age <= 18;
    var pa = [ri(80, 100), ri(103, 120), ri(124, 158), ri(163, 180)][r];
    var ca, e = yth ? escForAge(age) : null;
    if (yth) { var E = ESC[e]; ca = clamp(lvl - 30 - rnd() * 10 + (age - 15) * 3 + [0, 4, 8, 14][r], 20, Math.min(120, E.cap, Math.max(20, E.f * pa - 3))); }
    else ca = lvl + [-8, 2, 10, 20][r] + gauss() * 4 + (age - 23) * 1.5;
    ca = clamp(Math.round(ca), 20, pa - (age <= 26 ? 4 : 0));
    var p = newPlayer({ pos: pick(POS), ca: ca, age: age, pa: pa, origin: rnd() < 0.8 ? cn.nat : foreignOrigin(c.c), club: c.id, yth: yth ? 1 : 0 });
    p.rar = Math.max(p.rar || 0, r); p.rk = 1; p.mor = 85;
    if (r >= 3 && !TAL_R.some(function (k) { return tl(p, k); })) { var rk = pick(TAL_R); p.tal = p.tal || {}; p.tal[rk] = 1; }
    if (p.thid) delete p.thid;
    if (yth) { p.esc = e; p.wage = youthWage(p); p.cy = S.season + RT() * ri(2, 3); }
    else { p.wage = wageFor(p.ca, p.age); p.cy = S.season + RT() * 3; }
    p.val = valueOf(p); joinMark(p, c, 1);
    return p;
  }
  function rwFlip(hIdx, i) {
    var h = S.humans[hIdx], R = rwCur(h); if (!R) return { ok: false, txt: 'Não há recompensas por abrir.' };
    if (R.pk.length < RW_PICK) return { ok: false, txt: 'Escolhe primeiro as cartas de itens.' };
    if (R.pi >= 0) return { ok: true, pid: R.pid };
    i = +i; if (!(i >= 0 && i < R.rc.length)) return { ok: false, txt: 'Carta inválida.' };
    R.pi = i; var p = rwPlayer(h, R.rc[i]); R.pid = p.id;
    var dst = p.yth ? 'academia (' + ESC[escOf(p)].n + ')' : 'plantel principal';
    msg(h, '🃏 Carta de jogador: ' + pname(p), 'Na recompensa do nível ' + R.L + ' saiu <b>' + fullName(p) + '</b> (' + RAR[rarOf(p)].n + ', ' + p.age + ' anos). Já está no ' + dst + '.');
    return { ok: true, pid: p.id };
  }
  function rwDone(hIdx) { var h = S.humans[hIdx], R = rwCur(h); if (R && (R.pi >= 0 || R.pk.length >= RW_PICK)) h.rwq.shift(); return !!rwCur(h); } // v123: sem carta de jogador; a recompensa acaba nos 2 itens

  // v87: ao desbloquear a Academia num jogo novo, o treinador escolhe 7 juniores entre 20 cartas (1 lendária, 3 épicas, 5 raras, 11 comuns).
  // h.yc = { cd: raridade de cada carta (baralhada), pk: cartas escolhidas, pid: jogadores criados, done } – guardado com o jogo (sobrevive a recarregar).
  var YC_N = 20, YC_PICK = 7, YC_R = [3, 2, 2, 2, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  function ycInit(h) { if (h && !h.yc) h.yc = { cd: shuffle(YC_R.slice()), pk: [], pid: [], done: 0 }; }
  function ycCur(h) { return null; } // v123: as 20 cartas de juniores deixaram de existir (a academia começa só com os juniores normais)
  function ycPick(hIdx, i) {
    var h = S.humans[hIdx], Y = ycCur(h); if (!Y) return { ok: false, txt: 'Não há cartas de juniores por abrir.' };
    i = +i; if (!(i >= 0 && i < Y.cd.length) || Y.pk.indexOf(i) >= 0) return { ok: false, txt: 'Carta inválida.' };
    if (Y.pk.length >= YC_PICK) return { ok: false, txt: 'Já escolheste os teus 7 juniores.' };
    var c = S.clubs[h.club];
    if (juniors(c.id).length >= ESC[JUN].mx) return { ok: false, txt: 'Os Juniores estão cheios (máx. ' + ESC[JUN].mx + '). Dispensa alguém primeiro.' };
    var p = rwPlayer(h, Y.cd[i], true);
    Y.pk.push(i); Y.pid.push(p.id);
    msg(h, '🃏 Júnior escolhido: ' + pname(p), 'Das 20 cartas da Academia saiu <b>' + fullName(p) + '</b> (' + RAR[rarOf(p)].n + ', ' + p.age + ' anos). Já está nos Juniores.');
    return { ok: true, pid: p.id, r: Y.cd[i], left: YC_PICK - Y.pk.length };
  }
  function ycDone(hIdx) { var h = S.humans[hIdx]; if (h && h.yc && h.yc.pk.length >= YC_PICK) h.yc.done = 1; return !!(h && h.yc && h.yc.done); }

  // ---------- v96: caixas de prémios (7 cartas viradas, abre-se só 1) ----------
  // Fontes (cada uma com o seu teto, para não saturar nem facilitar o jogo):
  //  · objetivos da semana: 3 metas por semana, cumpridas as 3 = 1 caixa (máx. PZ_CAP.wk por época);
  //  · marcos da carreira: 1.ª vitória fora, cada subida de divisão (1 por divisão), 1.º jovem formado na equipa principal (1 vez cada);
  //  · sequência de dias a jogar: 7 dias seguidos = 1 caixa (no máximo 1 a cada 7 dias);
  //  · fim de época: objetivo da direção cumprido = 1 caixa, campeão = +1 (máx. PZ_CAP.se por época).
  // Todas dão a mesma lista fixa de 7 prémios (baralhados ao criar a caixa, e guardados no jogo): h.pz.q[0] = { src, t, d, cd, pi, pid, k }.
  var PZ = {
    m10: { ic: '💶', n: '10.000 €', d: 'Entra logo no saldo do clube.', amt: 10000 },
    m5: { ic: '💶', n: '5.000 €', d: 'Entra logo no saldo do clube.', amt: 5000 },
    m25: { ic: '💰', n: '25.000 €', d: 'Entra logo no saldo do clube.', amt: 25000 },
    clk: { ic: '⏳', n: '5 dias de obras', d: 'Relógio da Construção de 5 dias: tira 5 dias a uma obra. Fica no inventário.' },
    pts: { ic: '💪', n: '20 pontos de atributos', d: 'Ficam no inventário para dares a qualquer jogador (pontos de evolução).' },
    m50: { ic: '💎', n: '50.000 €', d: 'Entra logo no saldo do clube.', amt: 50000 },
    cwk: { ic: '⏰', n: '1 semana de obras', d: 'Relógio da Construção de 1 semana: tira 1 semana a uma obra. Fica no inventário.' },
    // v161: no jogo online com conta, a carta de 5.000 € passa a ser Ouro Mister (5 a 20), sorteado e creditado pelo servidor (functions/bonus.js)
    au: { ic: '🪙', n: '5 a 20 Ouro Mister', d: 'Só no jogo online com conta. Sem conta, o prémio é 5.000 € no clube.', au: 1 },
    pcom: { ic: '💶', n: '25.000 €', d: 'Entra logo no saldo do clube.', amt: 25000 },
    prar: { ic: '⏰', n: '1 semana de obras', d: 'Relógio da Construção de 1 semana: tira 1 semana a uma obra. Fica no inventário.' }
  };
  var PZ_KEYS = ['m10', 'm5', 'm25', 'clk', 'pts', 'm50', 'cwk'], PZ_CAP = { wk: 6, se: 2, st: 7 };
  function pzWk() { return S.ritmo2 ? 3 : PZ_CAP.wk; } // v161: no Modo Online (2 jornadas por dia) o teto de caixas dos objetivos semanais baixa para metade (Pedro)
  var PZ_GOALS = {
    win: { g: 'r', w: 3, m: 1, t: 'Ganhar pelo menos 1 jogo', f: function (s) { return s.w >= 1; } },
    unb: { g: 'r', w: 2, m: 0, t: 'Não perder nenhum jogo', f: function (s) { return s.l === 0; } },
    mar: { g: 'r', w: 2, m: 1, t: 'Ganhar por 2 ou mais golos de diferença', f: function (s) { return s.mar >= 1; } },
    awy: { g: 'r', w: 2, m: 1, t: 'Pontuar num jogo fora de casa', away: 1, f: function (s) { return s.ap >= 1; } },
    cs: { g: 'c', w: 1, m: 1, t: 'Não sofrer golos num jogo', f: function (s) { return s.cs >= 1; } },
    g2: { g: 'g', w: 3, m: 1, t: 'Marcar 2 ou mais golos num jogo', f: function (s) { return s.mg >= 2; } },
    g3: { g: 'g', w: 1, m: 1, t: 'Marcar 3 ou mais golos na semana', f: function (s) { return s.gf >= 3; } },
    nr: { g: 'd', w: 2, m: 0, t: 'Sem cartões vermelhos', f: function (s) { return s.red === 0; } },
    ny: { g: 'd', w: 2, m: 0, t: 'No máximo 2 cartões amarelos', f: function (s) { return s.yel <= 2; } }
  };
  function localYmd() { var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
  function ymdDiff(a, b) { var A = a.split('-'), B = b.split('-'); return Math.round((Date.UTC(+B[0], +B[1] - 1, +B[2]) - Date.UTC(+A[0], +A[1] - 1, +A[2])) / 864e5); }
  function pzEnsure(h) {
    var Z = h.pz = h.pz || { q: [], cnt: { s: 0, wk: 0, se: 0 }, ms: {}, st: { d: '', n: 0, r: '' }, g: null };
    if (Z.cnt.s !== S.season) Z.cnt = { s: S.season, wk: 0, se: 0 };
    Z.q.forEach(function (B) { if (B.pi < 0) B.cd = B.cd.map(function (k) { return k === 'pcom' ? 'm25' : k === 'prar' ? 'cwk' : k === 'au' && !LOJA_ON ? 'm5' : k; }); }); // v123; v182: sem loja de Ouro a carta de Ouro volta a ser 5.000 € (também nas caixas antigas por abrir): caixas antigas por abrir já não têm jogadores
    return Z;
  }
  var LOJA_ON = true; // v182: false na versão sem loja de Ouro (a interface liga-o com setLoja); por defeito fica como estava, para o servidor e para as salas já publicadas
  function pzCur(h) { return h && h.pz && h.pz.q && h.pz.q.length ? h.pz.q[0] : null; }
  function pzGive(h, src, t, d) {
    var Z = pzEnsure(h), keys = PZ_KEYS.map(function (k) { return k === 'm5' && S.online && !S.mundo && LOJA_ON ? 'au' : k; }), B = { src: src, t: t, d: d || '', cd: shuffle(keys), pi: -1, pid: null, k: null, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 12) };
    Z.q.push(B);
    msg(h, '🎁 Caixa de prémios: ' + t, (d ? d + ' ' : '') + 'Vê as 7 cartas viradas e abre <b>uma</b>. Se saíres do jogo, ela fica à tua espera em <b>Treinador → Inventário</b>.', { pz: B.id });
    return B;
  }
  function pzMilestone(h, key, t, d) {
    var Z = pzEnsure(h); if (Z.ms[key]) return null;
    Z.ms[key] = S.season; return pzGive(h, 'ms', t, d);
  }
  // v127: metas de carreira (ids q120/q150 mantidos para os saves antigos; v274: metas 60 e 75 na qualidade mostrada) (longo prazo, sempre visíveis): cada uma dá 1 caixa de prémios, uma só vez
  var CG = [
    { id: 't1', ic: '🏆', t: 'Ganhar o 1.º título', k: 't', n: 1 }, { id: 't3', ic: '🏆', t: 'Ganhar 3 títulos', k: 't', n: 3 }, { id: 't10', ic: '🏆', t: 'Ganhar 10 títulos', k: 't', n: 10 },
    { id: 's3', ic: '📅', t: 'Treinar durante 3 épocas', k: 's', n: 3 }, { id: 's10', ic: '📅', t: 'Treinar durante 10 épocas', k: 's', n: 10 },
    { id: 'l5', ic: '⭐', t: 'Chegar ao nível 5 de treinador', k: 'l', n: 5 }, { id: 'l10', ic: '⭐', t: 'Chegar ao nível 10 de treinador', k: 'l', n: 10 },
    { id: 'q120', ic: '💎', t: 'Ter um jogador com qualidade 60', k: 'q', n: 60 }, { id: 'q150', ic: '💎', t: 'Ter um jogador com qualidade 75', k: 'q', n: 75 }
  ];
  function cgVal(h, k) {
    if (k === 't') return (h.trophies || []).length; if (k === 's') return (h.seasons || []).length; if (k === 'l') return coachLv(h);
    var m = 0; squad(h.club).forEach(function (p) { var q = Math.round(p.ca / 2); if (!p.yth && q > m) m = q; }); return m; // v274: qualidade na escala mostrada (ca/2, 0-100)
  }
  function cgList(h) { var Z = pzEnsure(h); return CG.map(function (g) { var v = cgVal(h, g.k); return { id: g.id, ic: g.ic, t: g.t, cur: Math.min(v, g.n), n: g.n, done: v >= g.n, paid: !!Z.ms['cg_' + g.id] }; }); }
  function cgCheck(h) { cgList(h).forEach(function (g) { if (g.done && !g.paid) pzMilestone(h, 'cg_' + g.id, '🏁 Meta de carreira: ' + g.t, 'Cumpriste a meta "' + g.t + '". Ganhas 1 caixa de prémios!'); }); }
  // v349: trilhos de carreira (pedido do Nelson; Rui, números do Pedro): 3 trilhos (vitórias, golos, assistências). Cada jogo oficial sobe o trilho com o que a equipa faz e baixa-o com o que sofre:
  //  · Vitórias: +3 por vitória, −1 por derrota (empate 0; nas taças conta o desempate por penáltis);
  //  · Golos: +3 por golo marcado, −1 por golo sofrido;
  //  · Assistências: +3 por assistência da equipa, −1 por assistência do adversário. Estimativa por época (vitórias/golos/assistências): clube médio ~25/75/55, fraco ~8/50/50, forte ~40/125/90 (revisão do Pedro).
  // O valor nunca desce de 0. Cada degrau paga UMA só vez (h.tr.X.p = degraus já pagos, por isso descer e voltar a subir não paga outra vez; só se avança para o degrau seguinte depois de o alcançar).
  // Degraus 2 e 4 dão 1 caixa de prémios (máx. 6 na vida do save; sem Ouro direto, só a carta de Ouro que as caixas já têm no online com conta); os degraus 1, 3, 5 e 6 dão XP de treinador (decisão do Pedro). Só jogos oficiais: sem treino (TR), sem escalões jovens (YT) e sem jogos contra outro treinador (combinável entre amigos, regra do cofre da v321; Sofia).
  // Saves antigos começam a zero (h.tr nasce no 1.º jogo).
  var TR_DEF = {
    w: { ic: '🏅', t: 'Vitórias', un: 'vitórias', st: [15, 40, 80, 150, 250, 400] },
    g: { ic: '⚽', t: 'Golos', un: 'golos', st: [60, 180, 400, 800, 1400, 2200] },
    a: { ic: '👟', t: 'Assistências', un: 'assistências', st: [45, 135, 300, 600, 1050, 1650] }
  };
  var TR_UP = 3, TR_DN = 1, TR_XP = [5, 0, 10, 0, 20, 30]; // pontos por cada ponto positivo/negativo; XP por degrau (0 = o degrau dá caixa)
  function trEnsure(h) { var T = h.tr = h.tr || {}; Object.keys(TR_DEF).forEach(function (k) { var x = T[k] = T[k] || { v: 0, p: 0 }; x.v = Math.max(0, Math.floor(+x.v) || 0); x.p = clamp(Math.floor(+x.p) || 0, 0, TR_DEF[k].st.length); x.c = x.c == null ? x.p : clamp(Math.floor(+x.c) || 0, 0, x.p); }); return T; } // v e p sempre inteiros >= 0 e p <= nº de degraus (Sofia) // v360: c = degraus já recebidos (saves antigos: tudo o que já estava pago fica recebido)
  function trList(h) {
    var T = trEnsure(h);
    return Object.keys(TR_DEF).map(function (k) {
      var D = TR_DEF[k], x = T[k], nxt = x.p < D.st.length ? D.st[x.p] : null, prev = x.p > 0 ? D.st[x.p - 1] : 0;
      return { k: k, ic: D.ic, t: D.t, un: D.un, v: x.v, p: x.p, c: x.c, n: D.st.length, st: D.st, next: nxt, prev: prev, box: nxt != null && TR_XP[x.p] === 0, pct: nxt == null ? 1 : clamp((x.v - prev) / (nxt - prev), 0, 1), hi: x.hi || 0, d: x.d || 0 };
    });
  }
  function trMatch(h, f, r, s) {
    if (!h || !f || f.comp === 'YT' || f.comp === 'TR') return;
    var opp = S.clubs[s ? f.h : f.a]; if (!opp || opp.human >= 0) return;
    var cid = s ? f.a : f.h, gf = s ? f.ag : f.hg, ga = s ? f.hg : f.ag, ev = r.ev || [];
    var w = f.ko && gf === ga ? (f.pw === cid ? 1 : -1) : gf > ga ? 1 : gf < ga ? -1 : 0;
    var af = 0, aa = 0; ev.forEach(function (e) { if (e.t === 'g' && e.as != null) { if (e.side === s) af++; else aa++; } });
    var T = trEnsure(h), d = { w: w > 0 ? TR_UP : w < 0 ? -TR_DN : 0, g: gf * TR_UP - ga * TR_DN, a: af * TR_UP - aa * TR_DN };
    Object.keys(TR_DEF).forEach(function (k) {
      var D = TR_DEF[k], x = T[k]; x.v = Math.max(0, x.v + d[k]); x.hi = Math.max(x.hi || 0, x.v); x.d = d[k];
      while (x.p < D.st.length && x.v >= D.st[x.p]) {
        var i = x.p, n = D.st[i]; x.p++;
        msg(h, D.ic + ' Trilho de ' + D.t.toLowerCase() + ': ' + n, 'Chegaste aos ' + n + ' do trilho de ' + D.un + '. Já podes receber o prémio: calendário de eventos (🎁), aba Trilhos.');
      }
    });
  }
  // v360: o prémio de um degrau alcançado recebe-se ao carregar nele (pedido do Nelson). Paga o degrau mais antigo por receber (x.c < x.p); cada degrau só uma vez.
  function trClaim(h, k) {
    var T = trEnsure(h), D = TR_DEF[k], x = T && T[k]; if (!D || !x || x.c >= x.p) return { ok: false };
    var i = x.c, n = D.st[i]; x.c++;
    if (TR_XP[i] === 0) { pzMilestone(h, 'tr_' + k + '_' + i, D.ic + ' Trilho de ' + D.t.toLowerCase() + ': ' + n, 'Chegaste aos ' + n + ' do trilho de ' + D.un + '. Ganhas 1 caixa de prémios!'); return { ok: true, i: i, n: n, box: true }; }
    coachXp(h, TR_XP[i], 'Trilho de ' + D.t.toLowerCase()); return { ok: true, i: i, n: n, xp: TR_XP[i] };
  }
  function pzSeasonEnd(h, c, pos, ok) {
    cgCheck(h);
    var Z = pzEnsure(h), n = (ok ? 1 : 0) + (pos === 1 ? 1 : 0);
    n = Math.min(n, PZ_CAP.se - Z.cnt.se); if (n <= 0) return;
    for (var i = 0; i < n; i++) { Z.cnt.se++; pzGive(h, 'se', i ? 'Campeão da época' : (pos === 1 ? 'Campeão da época' : 'Objetivo da época cumprido'), i ? 'Ganhaste o campeonato!' : 'Terminaste a época em ' + pos + 'º lugar' + (ok ? ', dentro do objetivo da direção.' : '.')); }
  }
  function pzStreak(hIdx, ymd) {
    var h = S.humans[hIdx]; if (!h) return null;
    var Z = pzEnsure(h), st = Z.st; ymd = ymd || localYmd();
    if (st.d === ymd) return null;
    var gap = st.d ? ymdDiff(st.d, ymd) : 99;
    if (gap < 0) return null; // relógio do aparelho andou para trás
    st.n = gap === 1 ? st.n + 1 : 1; st.d = ymd;
    if (st.n >= PZ_CAP.st) {
      st.n = 0;
      if (!st.r || ymdDiff(st.r, ymd) >= PZ_CAP.st) { st.r = ymd; return pzGive(h, 'st', '7 dias seguidos a jogar', 'Entraste no jogo 7 dias seguidos.'); }
    }
    return null;
  }
  // objetivos da semana
  function pzFxLeft(h) { // jogos (não de juniores) deste treinador nesta semana: total e por jogar
    var all = S.fx.filter(function (f) { return f.w === S.week && f.comp !== 'YT' && (f.h === h.club || f.a === h.club); });
    return { n: all.length, left: all.filter(function (f) { return !f.done; }).length, away: all.some(function (f) { return f.a === h.club && !f.n; }) };
  }
  function pzGoals(h) {
    var Z = pzEnsure(h), k = S.season * 100 + S.week;
    if (Z.g && Z.g.k === k) return Z.g;
    var X = pzFxLeft(h), ls = [];
    if (X.n && Z.cnt.wk < pzWk()) {
      var grp = shuffle(['r', 'c', 'g', 'd']).slice(0, 3);
      grp.forEach(function (gp) {
        var ids = Object.keys(PZ_GOALS).filter(function (id) { var d = PZ_GOALS[id]; return d.g === gp && (!d.away || X.away); });
        ls.push(wpick(ids, ids.map(function (id) { return PZ_GOALS[id].w; })));
      });
    }
    Z.g = { k: k, l: ls, st: { n: 0, w: 0, l: 0, gf: 0, mg: 0, cs: 0, mar: 0, ap: 0, red: 0, yel: 0 }, paid: 0 };
    return Z.g;
  }
  function pzGoalState(g, id, left) {
    var d = PZ_GOALS[id], s = g.st, ok = d.f(s);
    if (d.m) return ok ? 'ok' : left === 0 && s.n > 0 ? 'bad' : '';
    return !ok ? 'bad' : left === 0 && s.n > 0 ? 'ok' : '';
  }
  function pzMatch(f, r) {
    if (!f || f.comp === 'YT') return;
    [f.h, f.a].forEach(function (cid, s) {
      var c = S.clubs[cid]; if (!c || c.human < 0) return;
      var h = S.humans[c.human], g = pzGoals(h), st = g.st, ev = r.ev || []; cgCheck(h); trMatch(h, f, r, s);
      var gf = s ? f.ag : f.hg, ga = s ? f.hg : f.ag, w = f.ko && gf === ga ? (f.pw === cid ? 1 : -1) : gf > ga ? 1 : gf < ga ? -1 : 0;
      st.n++; st.gf += gf; st.mg = Math.max(st.mg, gf);
      if (w > 0) { st.w++; h.mm = mmOf(h) + MM.win; } else if (w < 0) st.l++;
      if (ga === 0) st.cs++; if (w > 0 && gf - ga >= 2) st.mar++;
      if (s === 1 && !f.n && w >= 0 && gf >= ga) st.ap++;
      st.red += ev.filter(function (e) { return e.t === 'r' && e.side === s; }).length; st.yel += ev.filter(function (e) { return e.t === 'y' && e.side === s; }).length;
      if (s === 1 && !f.n && gf > ga) pzMilestone(h, 'away1', '🏟️ Primeira vitória fora de casa', 'Ganhaste pela primeira vez num campo adversário!');
      var Z = pzEnsure(h);
      if (!g.paid && g.l.length && pzFxLeft(h).left === 0 && g.l.every(function (id) { return pzGoalState(g, id, 0) === 'ok'; }) && Z.cnt.wk < pzWk()) {
        g.paid = 1; Z.cnt.wk++;
        pzGive(h, 'wk', 'Objetivos da semana cumpridos', 'Cumpriste as 3 metas da semana (' + Z.cnt.wk + ' de ' + PZ_CAP.wk + ' possíveis nesta época).');
      }
    });
  }
  function pzInfo(h) {
    var Z = pzEnsure(h), g = pzGoals(h), X = pzFxLeft(h);
    return { goals: g.l.map(function (id) { return { id: id, t: PZ_GOALS[id].t, s: pzGoalState(g, id, X.left) }; }), paid: g.paid, nofx: !X.n, capWk: Z.cnt.wk, capWkMax: pzWk(), capSe: Z.cnt.se, capSeMax: PZ_CAP.se, streak: Z.st.n, streakMax: PZ_CAP.st, pend: Z.q.length, ms: Z.ms };
  }
  function pzPlayer(h, k) {
    var c = S.clubs[h.club], p;
    if (k === 'prar') p = rwPlayer(h, 1, false, pick(rwAges(c).filter(function (x) { return x <= 19; })));
    else {
      var age = ri(19, 30), ca = ri(72, 88), cn = DATA_.countries[c.c], pa = Math.min(100, ca + (age <= 26 ? ri(4, 12) : ri(0, 3)));
      p = newPlayer({ pos: pick(POS), ca: ca, age: age, pa: pa, origin: rnd() < 0.8 ? cn.nat : foreignOrigin(c.c), club: c.id, yth: 0 });
      p.rar = 0; p.rk = 1; p.mor = 85; if (p.thid) delete p.thid;
      p.wage = wageFor(p.ca, p.age); p.cy = S.season + RT() * 3; p.val = valueOf(p); joinMark(p, c, 1);
    }
    return p;
  }
  function pzOpen(hIdx, i) {
    var h = S.humans[hIdx], B = pzCur(h); if (!B) return { ok: false, txt: 'Não há caixas por abrir.' };
    if (B.pi >= 0) return { ok: true, k: B.k, pid: B.pid };
    i = +i; if (!(i >= 0 && i < B.cd.length)) return { ok: false, txt: 'Carta inválida.' };
    var k = B.cd[i], I = PZ[k], c = S.clubs[h.club], inv = invOf(h), txt = '';
    B.pi = i; B.k = k;
    if (k === 'au') { // Ouro: só o servidor sorteia e credita. Sem conta ligada ao aparelho (ouroHook), a carta vira 5.000 € no clube.
      if (ouroHook && ouroHook(hIdx)) { B.pend = 1; return { ok: true, k: k, pend: 1, id: B.id }; }
      return pzOuroTroca(hIdx, true);
    }
    if (I.amt) { c.bal += I.amt; led(c, 'prize', I.amt); txt = 'Entraram ' + I.n + ' no saldo do clube.'; }
    else if (k === 'pts') { inv.pts += 20; txt = 'Tens +20 pontos de evolução no inventário.'; }
    else if (k === 'clk') { inv.c5++; txt = 'Tens um Relógio da Construção de 5 dias no inventário.'; }
    else if (k === 'cwk' || k === 'prar') { inv.cw++; txt = 'Tens um Relógio da Construção de 1 semana no inventário.'; }
    else { var p = pzPlayer(h, k); B.pid = p.id; txt = fullName(p) + ' (' + RAR[rarOf(p)].n + ', ' + p.age + ' anos, qualidade ' + Math.round(p.ca / 2) + ') já está no ' + (p.yth ? 'clube (academia)' : 'plantel principal') + '.'; }
    msg(h, '🎁 Prémio da caixa: ' + I.n, 'Da caixa «' + B.t + '» saiu: <b>' + I.n + '</b>. ' + txt);
    return { ok: true, k: k, pid: B.pid, txt: txt };
  }
  // v161: carta de Ouro. ouroHook(hIdx) diz se este treinador é a conta ligada neste aparelho (jogo online); o servidor sorteia e credita com id fixo por caixa.
  var ouroHook = null;
  function pzOuro(hIdx, n) { // chamado pela interface depois de o servidor creditar
    var h = S.humans[hIdx], B = pzCur(h); if (!B || B.k !== 'au' || !B.pend) return { ok: false, txt: 'Não há Ouro por receber.' };
    n = Math.round(+n); if (!(n >= 5 && n <= 20)) return { ok: false, txt: 'Valor inválido.' };
    B.pend = 0; B.g = n;
    msg(h, '🎁 Prémio da caixa: ' + n + ' Ouro Mister', 'Da caixa «' + B.t + '» saiu: <b>' + n + ' Ouro Mister</b>, já na tua conta.');
    return { ok: true, g: n };
  }
  function pzOuroTroca(hIdx, auto) { // sem servidor: 5.000 € no clube (sem conta, ou se o servidor não responder e o jogador preferir)
    var h = S.humans[hIdx], B = pzCur(h), c = S.clubs[h.club]; if (!B || B.k !== 'au' || (!auto && !B.pend)) return { ok: false, txt: 'Não há Ouro por receber.' };
    B.pend = 0; B.g = 0; c.bal += 5000; led(c, 'prize', 5000);
    msg(h, '🎁 Prémio da caixa: 5.000 €', 'Da caixa «' + B.t + '» saiu a carta de Ouro, mas sem conta ligada foram <b>5.000 €</b> para o saldo do clube.');
    return { ok: true, k: 'au', swap: 1, txt: 'Entraram 5.000 € no saldo do clube.' };
  }
  function pzDone(hIdx) { var h = S.humans[hIdx], B = pzCur(h); if (B && B.pi >= 0 && !B.pend) h.pz.q.shift(); return !!pzCur(h); }
  // ---------- v291: cofres de evento (3 dias reais, um evento ativo de cada vez) ----------
  // Regras (Nelson + Sofia + Pedro, mister/bruno/CALENDARIO-EVENTOS-ANUAL.md secções 10 a 12): o cofre é GRÁTIS, nunca se compra nem se troca (por Ouro, packs ou dinheiro) e não vale em torneios online, rankings nem Ouro.
  // Evento = dia real UTC ÷ 3 (EV_DIAS). Formato = evento % 8 (EV_FMT). Fontes por evento: 2 jogos oficiais = 1 cofre; missão do formato = 1; hat-trick ou 3 assistências = 1 (máx. 1). Teto EV_MAX = 3 cofres por evento.
  // O prémio é sorteado QUANDO o cofre é ganho e fica selado em h.ev.v[] (id de uso único); abrir só o entrega (evOpen) e uma segunda abertura recusa. Sem Ouro (nem servidor): tudo no save; no Mundo Livre a ação evOpen segue no lote normal.
  // Só contam jogos oficiais já jogados (applyResult), nunca treino de equipa/juniores nem jogos simulados fora do calendário; o relógio do aparelho só diz que evento é, não dá jogos.
  var EV_DIAS = 3, EV_MAX = 3, EV_JOGOS = 2, EV_MAX_X = 5, EV_PISOS_MAX = 20, EV_PISO_X = 250; // v321: EV_MAX_X = cofres extra por evento (1 por hat-trick ou 3 assistências, e os dos torneios online); não contam para o teto EV_MAX
  var EV_FMT = [
    { n: 'Golos', t: 'Marcar 4 golos', k: 'g', m: 4 }, { n: 'Muralha', t: 'Não sofrer golos num jogo', k: 'cs', m: 1 }, { n: 'Vitórias', t: 'Ganhar 2 jogos', k: 'w', m: 2 },
    { n: 'Remontada', t: 'Pontuar depois de perder ao intervalo', k: 'rem', m: 1 }, { n: 'Treino', t: 'Fazer 3 jogos de treino', k: 'tr', m: 3 }, { n: 'Jovens', t: 'Jogar com um jovem vindo da academia', k: 'yth', m: 1 },
    { n: 'Fora', t: 'Pontuar num jogo fora de casa', k: 'away', m: 1 }, { n: 'Festa', t: 'Jogar 1 jogo oficial', k: 'any', m: 1 }
  ];
  var EV_MESES = [ // capa do mês: nome, cor e cosmético (só estética)
    { n: 'Mercado de Inverno', c: '#4aa3ff', cos: 'Selo «Inverno»' }, { n: 'Carnaval dos Golos', c: '#ff5fa2', cos: 'Moldura «Máscara»' }, { n: 'Semana da Defesa', c: '#6fcf97', cos: 'Selo «Muralha»' },
    { n: 'Mês da Taça', c: '#f2c94c', cos: 'Moldura «Taça»' }, { n: 'Festa do Título', c: '#ffb020', cos: 'Selo «Campeão»' }, { n: 'Mini-Mundial de Verão', c: '#2dd4bf', cos: 'Selo «Verão»' },
    { n: 'Estágio de Pré-Época', c: '#a3e635', cos: 'Moldura «Estágio»' }, { n: 'Supertaça e Regresso', c: '#f97316', cos: 'Selo «Supertaça»' }, { n: 'Jovens Talentos', c: '#38bdf8', cos: 'Moldura «Talento»' },
    { n: 'Noite de Terror', c: '#8b5cf6', cos: 'Cor «Noite»' }, { n: 'Derbi do Mês', c: '#ef4444', cos: 'Moldura «Derbi»' }, { n: 'Natal', c: '#22c55e', cos: 'Selo «Natal»' }
  ];
  // prémios: ordem fixa (a carta que passa o limite sai trocada pela seguinte, sem novo sorteio); p = percentagem
  var EV_PREM = [{ k: 'din', p: 43, n: 'Dinheiro do clube', ic: '💶' }, { k: 'pts', p: 28, n: 'Pontos de treino', ic: '💪' }, { k: 'rel', p: 14, n: 'Relógio da Construção de 1 dia', ic: '⏱️' }, { k: 'cos', p: 4, n: 'Cosmético do mês', ic: '🎖️' }, { k: 'cx', p: 9, n: 'Contorno do símbolo ou moldura de jogador', ic: '🛡️' }, { k: 'moe', p: 2, n: 'Moedas Mister (prémio raro)', ic: '🪙' }];
  // v317: 100 cosméticos novos (só estética): 50 contornos para o símbolo do clube (s01 a s50) e 50 molduras para a foto de um jogador (m01 a m50). Ficheiros em cosmeticos/<id>.webp. r = raridade (0 a 4).
  var CX_RAR = [{ n: 'Comum', w: 10, c: '#aab4c8' }, { n: 'Incomum', w: 6, c: '#6fcf97' }, { n: 'Rara', w: 3, c: '#4aa3ff' }, { n: 'Épica', w: 1.5, c: '#b46bff' }, { n: 'Lendária', w: .6, c: '#f2c94c' }]; // w = peso de CADA item: quanto mais rara a raridade, menos hipótese tem cada item (a % da raridade sai do nº de itens × w, ver abaixo)
  var CX_S = ['Ouro com Estrela', 'Prata Rebitada', 'Bronze Duplo', 'Ouro Ornamentado', 'Aço Escuro', 'Néon Azul', 'Néon Verde', 'Cobre Rosado', 'Ferro Rebitado', 'Ouro e Prata',
    'Louros Dourados', 'Louros de Prata', 'Louros Verdes', 'Carvalho e Louro', 'Espigas de Ouro', 'Louros com Estrela', 'Coroa de Espinhos', 'Louros com Laço', 'Louros Alados', 'Louros e Estrelas',
    'Asas Douradas', 'Asas de Prata', 'Cristais Azuis', 'Fénix de Fogo', 'Asas Celestes', 'Asas Militares', 'Asas de Dragão', 'Asas Velozes', 'Auréola de Estrelas', 'Asas de Anjo',
    'Coroa e Fita', 'Louros e Três Estrelas', 'Castelo', 'Fita Dourada', 'Taça Real', 'Fita Superior', 'Coroa Real', 'Estrela de Campeão', 'Cavaleiro', 'Coroa Alada',
    'Chamas', 'Relâmpagos', 'Hexágono Néon', 'Anel Digital', 'Diamante', 'Gelo', 'Blindagem Verde', 'Nó Celta', 'Explosão de Luz', 'Glória Alada'];
  var CX_M = ['Aço', 'Ouro', 'Bronze', 'Carbono', 'Prata Facetada', 'Prata Rebitada', 'Ouro Negro', 'Cobre Rosa', 'Ferro', 'Aço e Ouro',
    'Néon Azul', 'Néon Verde', 'Carbono Azul', 'Aço Verde', 'Néon Laranja', 'Néon Duplo', 'Painel Técnico', 'Radar', 'Néon Ciano', 'Néon Esmeralda',
    'Ouro com Coroa', 'Louros', 'Três Estrelas', 'Asas de Prata', 'Ouro Militar', 'Torre', 'Quatro Estrelas', 'Louros e Fita', 'Asas de Aço', 'Coroa Imperial',
    'Fogo', 'Tempestade', 'Fogo Verde', 'Cristal de Gelo', 'Brasas', 'Fogo e Raio', 'Diamante', 'Reator', 'Brilho Estelar', 'Lava',
    'Tecnologia Azul', 'Ouro Estrelado', 'Circuito Verde', 'Asas Turquesa', 'Ouro Real', 'Carbono Verde', 'Aço Azul', 'Escudo de Aço', 'Energia Turquesa', 'Glória Esmeralda'];
  var CX_RS = '0001011100' + '1111122222' + '2233323233' + '2222323333' + '3333433344', CX_RM = '0000001101' + '1111211211' + '2222222324' + '3333334333' + '2323322234';
  var CX = [], CX_ID = {};
  CX_S.forEach(function (n, i) { var x = { id: 's' + (i < 9 ? '0' : '') + (i + 1), t: 'sy', n: 'Contorno «' + n + '»', r: +CX_RS.charAt(i) }; CX.push(x); CX_ID[x.id] = x; });
  CX_M.forEach(function (n, i) { var x = { id: 'm' + (i < 9 ? '0' : '') + (i + 1), t: 'fr', n: 'Moldura «' + n + '»', r: +CX_RM.charAt(i) }; CX.push(x); CX_ID[x.id] = x; });
  (function () { var t = 0; CX_RAR.forEach(function (r, i) { r.n_ = CX.filter(function (x) { return x.r === i; }).length; t += r.n_ * r.w; }); CX_RAR.forEach(function (r) { r.p = Math.round(1000 * r.n_ * r.w / t) / 10; r.pi = Math.round(1000 * r.w / t) / 10; }); })(); // p = % da raridade; pi = % de cada item dentro do prémio
  function cxRar() { var r = rnd() * 100, ri = 0, acc = 0; for (; ri < CX_RAR.length - 1; ri++) { acc += CX_RAR[ri].p; if (r < acc) break; } return ri; } // raridade selada quando o cofre é ganho
  function cxPick(E, ri) { // ao abrir: um cosmético que ainda não tens dessa raridade; se não houver, o da raridade mais próxima
    var own = E.cx || {}, i, j, c, L;
    for (j = 0; j < CX_RAR.length; j++) {
      c = [ri + j, ri - j]; for (i = 0; i < 2; i++) { if (c[i] < 0 || c[i] >= CX_RAR.length) continue; L = CX.filter(function (x) { return x.r === c[i] && !own[x.id]; }); if (L.length) return L[Math.floor(rnd() * L.length)]; }
    }
    return null;
  }
  var EV_DIN = [[5, 60], [10, 30], [20, 10]], EV_PTS = [[3, 60], [6, 30], [12, 10]], EV_DIN_PISO = 500; // dinheiro em centésimos de semana de TV
  var EV_LIM = { dn: 100, pts: 50, moe: 20, rel: 2 }; // por mês: 1 semana de TV (100 centésimos), 50 pontos, 20 moedas, 2 Relógios
  function evDia() { return Math.floor(Date.now() / 864e5); }
  function evNow() { return Math.floor(evDia() / EV_DIAS); }
  function evYm(ev) { var d = new Date(ev * EV_DIAS * 864e5); return d.getUTCFullYear() + '-' + (d.getUTCMonth() < 9 ? '0' : '') + (d.getUTCMonth() + 1); }
  function evTema(ev) { var d = new Date(ev * EV_DIAS * 864e5), nx = new Date((ev + 1) * EV_DIAS * 864e5), cp = EV_MESES[d.getUTCMonth()], f = EV_FMT[ev % EV_FMT.length]; return { id: ev, ym: evYm(ev), mes: cp.n, cor: cp.c, cos: cp.cos, fmt: ev % EV_FMT.length, fn: f.n, mt: f.t, ult: nx.getUTCMonth() !== d.getUTCMonth(), ini: ev * EV_DIAS * 864e5, fim: (ev + 1) * EV_DIAS * 864e5 }; }
  function evEnsure(h) {
    var E = h.ev = h.ev || { id: -1, g: 0, n: 0, x: 0, p: 0, ht: 0, mi: 0, md: 0, v: [], cos: {}, mo: { ym: '', dn: 0, pts: 0, moe: 0, rel: 0, pisos: 0 }, nid: 0 }, now = evNow();
    if (E.id >= 0 && now < E.id) return E; // relógio do aparelho andou para trás: não se ganha nada até voltar ao evento
    if (E.id !== now) { E.id = now; E.g = 0; E.n = 0; E.x = 0; E.p = 0; E.ht = 0; E.mi = 0; E.md = 0; }
    try { cxMigra(h); } catch (e) { } // v360
    E.v = (E.v || []).filter(function (x) { return x.ev >= now - 1; }); // um cofre expira 3 dias depois do fim do evento em que foi ganho
    var ym = evYm(E.id); if (E.mo.ym !== ym) E.mo = { ym: ym, dn: 0, pts: 0, moe: 0, rel: 0, pisos: 0 };
    return E;
  }
  function evOn(E) { return E.id === evNow(); }
  function evSort(E, c, force, extra, semTeto) { // sorteio selado no momento em que o cofre é ganho
    var T = evTema(E.id), r = rnd() * 100, i = 0, acc = 0, mo = E.mo, ok, x, k, v = 0, tries;
    for (; i < EV_PREM.length - 1; i++) { acc += EV_PREM[i].p; if (r < acc) break; }
    if (force) i = 3;
    var din = wpick(EV_DIN.map(function (a) { return a[0]; }), EV_DIN.map(function (a) { return a[1]; })), pts = wpick(EV_PTS.map(function (a) { return a[0]; }), EV_PTS.map(function (a) { return a[1]; }));
    for (tries = 0; tries < EV_PREM.length; tries++, i = (i + 1) % EV_PREM.length) {
      k = EV_PREM[i].k; ok = true; v = 0;
      if (k === 'din') { ok = mo.dn + din <= EV_LIM.dn; v = Math.max(EV_DIN_PISO, Math.round(c.tv * din / 100 / 100) * 100); }
      else if (k === 'pts') { ok = mo.pts + pts <= EV_LIM.pts; v = pts; }
      else if (k === 'rel') { ok = mo.rel + 1 <= EV_LIM.rel; v = 1; }
      else if (k === 'cos') { ok = !E.cos[T.ym]; v = 1; }
      else if (k === 'cx') { ok = Object.keys(E.cx || {}).length < CX.length; v = ok ? cxRar() : 0; }
      else { ok = mo.moe + MM.vault <= EV_LIM.moe; v = MM.vault; }
      if (ok) break;
    }
    if (!ok) { // tudo no limite: piso (500 €; 250 € nos cofres extra). v321: depois de EV_PISOS_MAX pisos no mês o cofre extra já não se cria
      if (extra && !semTeto && (mo.pisos | 0) >= EV_PISOS_MAX) return null;
      k = 'din'; v = extra ? EV_PISO_X : EV_DIN_PISO; din = 0; mo.pisos = (mo.pisos | 0) + 1; }
    if (k === 'din') mo.dn += din; else if (k === 'pts') mo.pts += pts; else if (k === 'rel') mo.rel++; else if (k === 'moe') mo.moe += MM.vault;
    return { k: k, v: v, d: k === 'din' ? din : 0 };
  }
  function evGive(h, src, why, extra) { // devolve o cofre; null = teto de extras do evento; 0 = limite mensal de pisos (cofre perdido) // extra (v321): cofre de hat-trick/assistências ou de torneio online; tem teto próprio (EV_MAX_X) e não gasta os 3 cofres normais do evento
    var semTeto = src === 'ht'; // v337: cofre de hat-trick/assistências dá SEMPRE (sem teto por evento nem limite de pisos; o excesso vira piso de 250 €, os limites mensais de prémios continuam)
    var E = evEnsure(h); if (!evOn(E) || (!semTeto && (extra ? (E.x | 0) >= EV_MAX_X : E.n >= EV_MAX))) return null;
    var c = S.clubs[h.club], T = evTema(E.id), force = E.n === 2 && !E.cos[T.ym] || (T.ult && E.n === 0 && !E.cos[T.ym]); // 3.º cofre do evento (ou o 1.º do último evento do mês) garante o cosmético do mês
    var pr = evSort(E, c, force, extra, semTeto); if (!pr) return 0; var V = { id: 'ev' + E.id + '_' + (++E.nid), ev: E.id, src: src, why: why, k: pr.k, v: pr.v, d: pr.d, ym: T.ym };
    if (extra) { if (!semTeto) E.x = (E.x | 0) + 1; } else E.n++; E.v.push(V);
    msg(h, '🗄 Cofre do evento ganho', why + ' Ganhaste 1 cofre grátis do evento «' + T.mes + '». Abre-o no <b>Painel</b>, na linha dos cofres do evento (expira 3 dias depois do fim do evento). Os cofres não se compram nem se trocam.', { evv: V.id });
    return V;
  }
  function evTreino(h) { // chamado por treinoAmigavel (Modo Online): conta para o formato «Treino»
    var E = evEnsure(h); if (!evOn(E) || EV_FMT[E.id % EV_FMT.length].k !== 'tr' || E.md) return;
    E.mi++; if (E.mi >= EV_FMT[E.id % EV_FMT.length].m) { E.md = 1; evGive(h, 'mi', 'Missão «' + EV_FMT[E.id % EV_FMT.length].t + '» cumprida.'); }
  }
  function evMatch(f, r) {
    if (!f || f.comp === 'YT' || f.comp === 'TR') return;
    [f.h, f.a].forEach(function (cid, s) {
      var c = S.clubs[cid]; if (!c || c.human < 0) return;
      var h = S.humans[c.human], E = evEnsure(h); try { cxAvisos(h); } catch (e) { } if (!evOn(E)) return;
      var gf = s ? f.ag : f.hg, ga = s ? f.hg : f.ag, ev = r.ev || [], F = EV_FMT[E.id % EV_FMT.length];
      E.g++; if (E.g === EV_JOGOS) evGive(h, 'jg', 'Jogaste ' + EV_JOGOS + ' jogos oficiais.');
      if (!E.md) {
        var hit = 0;
        if (F.k === 'g') { E.mi += gf; hit = E.mi >= F.m; }
        else if (F.k === 'cs') hit = ga === 0;
        else if (F.k === 'w') { if (gf > ga || (f.ko && gf === ga && f.pw === cid)) E.mi++; hit = E.mi >= F.m; }
        else if (F.k === 'rem') { var a = 0, b = 0; ev.forEach(function (e) { if (e.t === 'g' && e.min <= 45) { if (e.side === s) a++; else b++; } }); hit = b > a && gf >= ga; }
        else if (F.k === 'yth') hit = (r.xi && r.xi[s] || []).concat(r.subsUsed && r.subsUsed[s] || []).some(function (id) { return S.players[id] && S.players[id].grad; });
        else if (F.k === 'away') hit = s === 1 && !f.n && gf >= ga;
        else if (F.k === 'any') hit = 1;
        if (hit) { E.md = 1; evGive(h, 'mi', 'Missão «' + F.t + '» cumprida.'); }
      }
      // v321: 1 cofre por hat-trick e 1 por cada jogador com 3 assistências (antes só o 1.º do evento contava e os seguintes perdiam-se)
      var gN = {}, aN = {}, got = []; ev.forEach(function (e) { if (e.t !== 'g' || e.side !== s) return; gN[e.p] = (gN[e.p] || 0) + 1; if (e.as != null) aN[e.as] = (aN[e.as] || 0) + 1; });
      Object.keys(gN).forEach(function (id) { if (gN[id] >= 3) got.push('Hat-trick de um dos teus jogadores.'); }); Object.keys(aN).forEach(function (id) { if (aN[id] >= 3) got.push('3 assistências de um dos teus jogadores.'); });
      var opp = S.clubs[s ? f.h : f.a]; if (opp && opp.human >= 0) got = []; // v321 (Sofia): sem cofre extra quando os dois clubes são de treinadores (combinável entre amigos)
      got.forEach(function (why) { if (evGive(h, 'ht', why, 1)) E.ht = (E.ht | 0) + 1; });
    });
  }
  // v321: cofres dos torneios online. O servidor guarda-os (um por hat-trick, 3 assistências ou vitória com 6 ou mais golos de diferença) e o cliente vai buscá-los: it = [{id, why}]. Devolve os ids entregues (o servidor apaga-os); os que o teto do evento recusa ficam para depois.
  // Devolve { nv: cofres novos entregues agora, ack: ids a confirmar ao servidor, perd: perdidos pelo limite mensal }. Os que o teto do evento recusa ficam por entregar (não entram em ack).
  function evOnline(hIdx, it) {
    var h = S.humans[hIdx], R = { nv: 0, ack: [], perd: 0, cheio: 0 }; if (!h || !it) return R;
    var E = evEnsure(h), seen = E.tj = E.tj || []; if (!evOn(E)) return R;
    it.forEach(function (x) {
      if (!x || !x.id) return; if (seen.indexOf(x.id) >= 0) { R.ack.push(x.id); return; }
      var V = evGive(h, 'tj', String(x.why || 'Torneio online.').slice(0, 120), 1);
      if (V === null) { R.cheio++; return; } seen.push(x.id); R.ack.push(x.id); if (V) R.nv++; else R.perd++;
    });
    if (seen.length > 300) E.tj = seen.slice(-200);
    if (R.perd) msg(h, '🗄 Cofre extra perdido', 'Este mês já recebeste muitos cofres extra e o limite acabou: ' + R.perd + (R.perd > 1 ? ' cofres dos torneios online perderam-se' : ' cofre dos torneios online perdeu-se') + '.');
    if (R.cheio && !E.tjc) { E.tjc = E.id; msg(h, '🗄 Cofres dos torneios online à espera', 'O evento já tem ' + EV_MAX_X + ' cofres extra. Os que faltam ficam guardados (7 dias) e entram quando houver espaço.'); }
    return R;
  }
  // v359: login diário com dinheiro e moedas Mister (pedido do Nelson). O servidor (loginDiario) decide o dia da sequência (1..7, uma vez por dia UTC e conta); aqui só se aplica, UMA vez por dia.
  // h.lgd = último dia (UTC, AAAA-MM-DD) já pago neste save: dias repetidos, anteriores ou com formato errado não pagam (o relógio do aparelho não conta: o dia vem do servidor). A tabela tem de bater com PREMIOS em functions/login-diario-core.js (tests/login/login.test.js).
  var LOGIN_PREM = [{ din: 25000 }, { din: 50000 }, { din: 100000 }, { din: 150000 }, { din: 200000 }, { din: 250000 }, { moe: MM.login }];
  function loginDia(hIdx, dia, seq) {
    var h = S.humans[hIdx], c = h && S.clubs[h.club]; seq = Math.round(+seq);
    if (!c || !(seq >= 1 && seq <= LOGIN_PREM.length) || typeof dia !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dia)) return { ok: false, txt: 'Login diário inválido.' };
    var t = Date.parse(dia + 'T00:00:00Z'); if (!(t > 0)) return { ok: false, txt: 'Login diário inválido.' };
    if (h.lgd && dia <= h.lgd) return { ok: false, ja: true, txt: 'O prémio deste dia já foi recebido.' };
    var P = LOGIN_PREM[seq - 1], txt;
    h.lgd = dia;
    if (P.din) { c.bal += P.din; led(c, 'prize', P.din); txt = 'Entraram ' + money(P.din) + ' no saldo do clube.'; }
    else { h.mm = mmOf(h) + MM.login; txt = MM.login + ' moedas Mister na Carteira.'; }
    msg(h, '🔥 Login diário (dia ' + seq + ' de 7): ' + txt, 'Prémio do login diário, dia ' + seq + ' de 7 seguidos: ' + txt + (seq === 7 ? ' Amanhã recomeça no dia 1.' : ' Volta amanhã para o dia ' + (seq + 1) + '.'));
    return { ok: true, seq: seq, din: P.din || 0, moe: P.moe || 0, txt: txt };
  }
  // v360: molduras com duração e «Bola do tempo» (proposta do Pedro, aprovada pelo Nelson). Os 100 cosméticos de cofre (contornos s01-s50 e molduras m01-m50) passam a ter prazo em TEMPO DE JOGO (não em tempo real): E.ex[id] = dia de jogo (today()) em que acabam.
  // 1 mês = 25 dias de jogo (BT_MES), 1 época = 12 meses = 300 dias = 50 semanas. Ao acabar, o item fica SEMPRE na coleção, «adormecido»: sem bónus e sem aparecer no símbolo/avatar (o cofre continua a só dar itens que ainda não tens). A Bola do tempo acorda-o (conta a partir de hoje) ou soma ao que resta; teto de 36 meses por item.
  // Saves antigos: cada item que já tinham ganha 1 época no 1.º carregamento (cxMigra). No Mundo Livre e no Modo Online não há prazo (as Bolas só se ganham e usam a solo). Bolas: h.inv.bt = {c,b,p,o,d}; guardadas, não expiram, não se trocam nem se vendem.
  var BT_MES = 25, BT_EPOCA = 12, BT_TETO = 36, BT_AVISO = 30; // dias de jogo por mês; meses de um item novo ou de um save antigo; teto em meses; aviso em dias antes de acabar
  var BT = [{ k: 'c', n: 'Cobre', m: 2, p: 40, cor: '#c98a55', img: 'bolas/bola-cobre.webp' }, { k: 'b', n: 'Bronze', m: 3, p: 30, cor: '#e0896a', img: 'bolas/bola-bronze.webp' }, { k: 'p', n: 'Prata', m: 6, p: 18, cor: '#8fd0ff', img: 'bolas/bola-prata.webp' }, { k: 'o', n: 'Ouro', m: 12, p: 9, cor: '#f2c94c', img: 'bolas/bola-ouro.webp' }, { k: 'd', n: 'Diamante', m: 18, p: 3, cor: '#bfe9ff', img: 'bolas/bola-diamante.webp' }];
  var BT_ID = {}; BT.forEach(function (x) { BT_ID[x.k] = x; });
  var TJ_SEM = 5, TJ_MIN = 250000, TJ_MAX = 1000000; // cofre dos torneios online: 5 semanas de TV, entre 250 000 € e 1 M€
  function btOff() { return !!(S.mundo || S.online); }
  function cxEx(E, id) { return E && E.ex && E.ex[id] != null ? E.ex[id] : null; }
  function cxDorm(E, id) { var e = cxEx(E, id); return e != null && !btOff() && e <= today(); }
  function cxMigra(h) { // saves antigos: o que já tinham ganha 1 época a contar de hoje (uma vez por item)
    var E = h && h.ev; if (!E || !E.cx || btOff()) return 0; var t = today(), n = 0; E.ex = E.ex || {};
    Object.keys(E.cx).forEach(function (id) { if (E.cx[id] && CX_ID[id] && E.ex[id] == null) { E.ex[id] = t + BT_EPOCA * BT_MES; n++; } });
    if (n && !E.exm) { E.exm = 1; msg(h, '⏳ Molduras e contornos com duração', 'Os contornos e molduras passam a ter duração, contada em tempo de jogo (1 mês = 25 dias de jogo). Os teus ' + n + ' já têm 1 época (12 meses) a contar de hoje. Quando acabam ficam «adormecidos» na coleção (nunca se perdem) e uma <b>Bola do tempo</b> acorda-os. As Bolas ganham-se no 1.º e 2.º lugar dos torneios online.'); }
    return n;
  }
  function cxAvisos(h) { // mensagens: falta 1 mês de jogo (30 dias) para acabar; acabou (uma vez por data de fim)
    var E = h && h.ev; if (!E || !E.cx || !E.ex || btOff()) return; var t = today(), soon = [], gone = []; E.av = E.av || {};
    Object.keys(E.cx).forEach(function (id) { var e = E.ex[id]; if (!E.cx[id] || !CX_ID[id] || e == null) return;
      if (e <= t) { if (E.av[id] !== -e) { gone.push(CX_ID[id].n); E.av[id] = -e; } } else if (e - t <= BT_AVISO && E.av[id] !== e) { soon.push(CX_ID[id].n + ' (' + (e - t) + ' dias)'); E.av[id] = e; } });
    if (soon.length) msg(h, '⏳ Vão adormecer em breve', 'Falta pouco para acabar: ' + soon.join(', ') + '. Uma Bola do tempo soma meses ao que resta.');
    if (gone.length) msg(h, '💤 Adormeceram', 'Adormeceram (sem bónus e sem aparecer até usares uma Bola do tempo): ' + gone.join(', ') + '. Continuam na tua coleção.');
  }
  function btPick(r) { var acc = 0, i = 0; r = r * 100; for (; i < BT.length - 1; i++) { acc += BT[i].p; if (r < acc) break; } return BT[i].k; } // sorteio 40/30/18/9/3 (o servidor faz este sorteio ao ganhar; aqui só para testes)
  function btInfo(h) { var inv = invOf(h); return BT.map(function (x) { return { k: x.k, n: x.n, m: x.m, p: x.p, cor: x.cor, img: x.img, q: inv.bt[x.k] | 0 }; }); }
  function btPrev(h, tier, id) { // o que aconteceria: dias que restam depois de usar a Bola
    var E = h && h.ev, T = BT_ID[tier]; if (!E || !T || !E.cx || !E.cx[id] || !CX_ID[id]) return null;
    var t = today(), e = cxEx(E, id), ativo = e != null && e > t, base = ativo ? e : t, novo = Math.min(base + T.m * BT_MES, t + BT_TETO * BT_MES), teto = ativo && e >= t + BT_TETO * BT_MES;
    return { de: ativo ? e - t : 0, para: novo - t, ativo: ativo, teto: teto, perde: base + T.m * BT_MES > t + BT_TETO * BT_MES };
  }
  // v369: a Bola do tempo de COBRE (a única) compra-se na Loja por MM.btc moedas Mister (ganhas a jogar, nunca dinheiro real), no máximo BT_LOJA_MAX por época e por clube (h.btL = [época, n]). Só a solo e com amigos. As outras Bolas continuam só como prémio.
  var BT_LOJA_MAX = 6;
  function btLojaQ(h) { return h.btL && h.btL[0] === S.season ? h.btL[1] : 0; }
  function btCompra(hIdx) {
    var h = S.humans[hIdx]; if (!h) return { ok: false, txt: 'Treinador inválido.' };
    if (btOff()) return { ok: false, txt: 'As Bolas do tempo só se compram a solo e com amigos.' };
    if (btLojaQ(h) >= BT_LOJA_MAX) return { ok: false, txt: 'Já compraste ' + BT_LOJA_MAX + ' Bolas de cobre nesta época. Volta na próxima.' };
    if (mmOf(h) < MM.btc) return { ok: false, txt: 'Precisas de ' + MM.btc + ' moedas Mister (tens ' + mmOf(h) + ').' };
    h.mm = mmOf(h) - MM.btc; h.btL = [S.season, btLojaQ(h) + 1]; invOf(h).bt.c++;
    return { ok: true, cost: MM.btc, q: invOf(h).bt.c, left: BT_LOJA_MAX - h.btL[1], txt: 'Bola do tempo de cobre comprada (+2 meses). Tens ' + invOf(h).bt.c + '.' };
  }
  function evBola(hIdx, tier, id) { // usar 1 Bola do tempo num contorno ou moldura que já tens
    var h = S.humans[hIdx], E = h && h.ev, T = BT_ID[tier]; if (!E || !T) return { ok: false, txt: 'Bola inválida.' };
    if (btOff()) return { ok: false, txt: 'As Bolas do tempo só se usam a solo.' };
    var inv = invOf(h); if (!(inv.bt[tier] > 0)) return { ok: false, txt: 'Não tens essa Bola do tempo.' };
    if (!E.cx || !E.cx[id] || !CX_ID[id]) return { ok: false, txt: 'Não tens esse contorno ou moldura.' };
    cxMigra(h); var pv = btPrev(h, tier, id), t = today(); if (pv.teto) return { ok: false, txt: CX_ID[id].n + ' já tem o máximo (' + BT_TETO + ' meses). Guarda a Bola para outro.' };
    inv.bt[tier]--; E.ex = E.ex || {}; E.ex[id] = t + pv.para; if (E.av) delete E.av[id];
    var mes = Math.round(pv.para / BT_MES * 10) / 10, txt = (pv.ativo ? 'Bola ' + T.n + ': +' + T.m + ' meses.' : 'Bola ' + T.n + ': acordou por ' + T.m + ' meses.') + ' ' + CX_ID[id].n + ' fica com ' + String(mes).replace('.', ',') + ' meses de jogo.' + (pv.perde ? ' (O máximo é ' + BT_TETO + ' meses.)' : '');
    msg(h, '⏳ Bola do tempo usada', txt);
    return { ok: true, txt: txt, dias: pv.para, acordou: !pv.ativo, id: id };
  }
  // cofre dos torneios online (1.º e 2.º lugar): o SERVIDOR sorteia a Bola e fixa o prémio quando a edição acaba (functions/torneio-cofre-core.js); aqui só se entrega (evTorneioNovo) e abre (evTorneioOpen). Nunca se compra.
  function evTorneioNovo(hIdx, it) { // it = [{id, lugar, bola, sem, moe, ed}] vindos do servidor; devolve { nv, ack }
    var h = S.humans[hIdx], R = { nv: 0, ack: [] }; if (!h || !it || btOff()) return R;
    var E = evEnsure(h), seen = E.tjs = E.tjs || [], P = E.tp = E.tp || [];
    it.forEach(function (x) {
      if (!x || typeof x.id !== 'string' || !BT_ID[x.bola]) return;
      if (seen.indexOf(x.id) >= 0) { R.ack.push(x.id); return; }
      P.push({ id: x.id, lugar: x.lugar === 1 ? 1 : 2, bola: x.bola, sem: Math.min(TJ_SEM, Math.max(0, Math.round(+x.sem) || 0)), moe: Math.min(MM.tjo, Math.max(0, Math.round(+x.moe) || 0)), ed: String(x.ed || '').slice(0, 40) });
      seen.push(x.id); R.ack.push(x.id); R.nv++;
      msg(h, '🏆 Cofre dos torneios online ganho', 'Ficaste em ' + (x.lugar === 1 ? '1.º' : '2.º') + ' lugar num torneio online. Abre o cofre no <b>Inventário</b>: dinheiro, moedas Mister e uma Bola do tempo. Os cofres não se compram nem se trocam.', { evtp: x.id });
    });
    if (seen.length > 300) E.tjs = seen.slice(-200);
    return R;
  }
  function evTorneioValor(c, sem) { return Math.min(TJ_MAX, Math.max(TJ_MIN, Math.round((c && c.tv || 0) * sem / 1000) * 1000)); }
  function evTorneioOpen(hIdx, id) {
    var h = S.humans[hIdx], E = h && h.ev, c = h && S.clubs[h.club]; if (!E || !c) return { ok: false, txt: 'Sem clube.' };
    var P = E.tp || [], i = -1; P.forEach(function (x, j) { if (x.id === id) i = j; }); if (i < 0) return { ok: false, txt: 'Este cofre já foi aberto.' };
    var V = P.splice(i, 1)[0], inv = invOf(h), din = V.sem > 0 ? evTorneioValor(c, V.sem) : 0, B = BT_ID[V.bola], txt;
    if (din) { c.bal += din; led(c, 'prize', din); }
    if (V.moe) h.mm = mmOf(h) + Math.min(V.moe, MM.tjo); // MM.tjo: 25 por cofre
    inv.bt[V.bola]++;
    txt = (din ? money(din) + ', ' : '') + (V.moe ? V.moe + ' moedas Mister e ' : '') + '1 Bola do tempo ' + B.n + ' (+' + B.m + ' meses).';
    msg(h, '🔓 Cofre do torneio aberto: ' + txt, 'Do cofre do ' + V.lugar + '.º lugar no torneio online saiu: ' + txt);
    return { ok: true, din: din, moe: V.moe, bola: V.bola, txt: txt, lugar: V.lugar };
  }
  // v293: cosméticos do mês à vista. Usa-se sempre o mais recente de cada tipo: Selo/Moldura (emblema do clube) e Cor (equipamento). Só estética, calculado do que o treinador já ganhou (h.ev.cos), sem estado novo.
  // v303: os cosméticos ganhos nos cofres vão para o Inventário e só se vestem quando o treinador carrega neles (evEquip). E.nw = ganhos por usar; E.eq = {emb, kit} escolhido. Saves antigos (sem E.eq) continuam com o mais recente de cada tipo.
  function evFrames(h) { // molduras em uso: só conta o jogador que ainda é do clube; cada moldura só está num jogador
    var E = h && h.ev, o = {}, seen = {}; if (!E || !E.fr || !E.cx) return o;
    Object.keys(E.fr).forEach(function (pid) { var id = E.fr[pid], p = S.players[pid]; if (E.cx[id] && CX_ID[id] && p && p.club === h.club && !seen[id] && !cxDorm(E, id)) { o[pid] = id; seen[id] = pid; } });
    return o;
  }
  function evCosList(h) {
    var E = h && h.ev, L = []; if (!E || !E.cos) return L;
    Object.keys(E.cos).sort().reverse().forEach(function (ym) {
      var m = EV_MESES[+ym.slice(5) - 1]; if (!m || !E.cos[ym]) return;
      var t = m.cos.split(' ')[0]; L.push({ ym: ym, cor: m.c, n: m.cos, t: t, slot: t === 'Cor' ? 'kit' : 'emb', nw: !!(E.nw && E.nw[ym]), b: BON_SEL[m.cos] ? bonTxt(BON_SEL[m.cos]) : '' });
    });
    var eq = E.eq || {}, got = { emb: 0, kit: 0 };
    L.forEach(function (x) { if (eq[x.slot] === x.ym) { x.on = true; got[x.slot] = 1; } });
    L.forEach(function (x) { if (!got[x.slot] && !x.nw && eq[x.slot] === undefined) { x.on = true; got[x.slot] = 1; } }); // sem escolha: o mais recente já usado (retirar guarda '' e acaba com isto)
    var fr = evFrames(h), byId = {}; Object.keys(fr).forEach(function (pid) { byId[fr[pid]] = pid; });
    var N = []; CX.forEach(function (x) {
      if (!E.cx || !E.cx[x.id]) return;
      var y = { ym: x.id, id: x.id, cx: true, n: x.n, t: x.t === 'sy' ? 'Contorno' : 'Moldura', slot: x.t, r: x.r, rn: CX_RAR[x.r].n, cor: CX_RAR[x.r].c, nw: !!(E.nw && E.nw[x.id]), b: bonTxt(cxBon(x)) }, ex = cxEx(E, x.id);
      y.dorm = cxDorm(E, x.id); y.dias = ex == null || S.mundo || S.online ? null : Math.max(0, ex - today()); // v360: duração (dias de jogo que restam; null = sem prazo)
      if (x.t === 'sy') y.on = eq.sy === x.id && !y.dorm; else if (byId[x.id] != null) { y.on = true; y.pid = +byId[x.id]; }
      N.push(y);
    });
    N.sort(function (a, b) { return (b.nw ? 1 : 0) - (a.nw ? 1 : 0) || (a.dorm ? 1 : 0) - (b.dorm ? 1 : 0) || b.r - a.r || (a.id < b.id ? -1 : 1); });
    return N.concat(L);
  }
  function evVisual(h) {
    var o = { emb: null, kit: null, sy: null, fr: {} };
    evCosList(h).forEach(function (x) { if (x.on && !x.cx) o[x.slot] = { ym: x.ym, cor: x.cor, n: x.n, t: x.t }; else if (x.on && x.slot === 'sy') o.sy = x.id; });
    o.fr = evFrames(h); return o;
  }

  // v357: bónus dos contornos, selos do mês e molduras (proposta do Pedro, aprovada pelo Nelson). Tudo se calcula a partir do que já está em uso (E.eq, E.fr, validado em evEquip): sem campos nem regras novas, e os saves antigos ficam atualizados. Grátis, só de cofres. NÃO conta nos torneios online (Taça do Mundo: o servidor fixa a equipa) nem nos jogos de escalões jovens e de treino, e não dá Ouro, moedas nem cofres.
  var BON_P = [1, 1.5, 2.5, 3.5, 5], BON_Q = [0.5, 1, 1.5, 2, 3]; // por raridade: Comum, Incomum, Rara, Épica, Lendária
  var BON_SY = [{ k: 'gate', v: BON_P }, { k: 'prize', v: BON_P }, { k: 'cost', v: BON_P }, { k: 'ha', v: BON_Q }, { k: 'ad', v: BON_Q }]; // cada grupo de 10 contornos: Metal, Louros, Asas, Coroas, Energia
  var BON_FR = [{ k: 'd', v: BON_Q }, { k: 'm', v: BON_Q }, { k: 'a', v: BON_Q }, { k: 'all', v: BON_Q.map(function (x) { return x * 0.7; }) }, { k: 'tr', v: [2, 4, 6, 8, 10] }]; // molduras: Metal (defesas e GR), Neon (médios), Ouro (atacantes), Fogo (todos a 70%), Tecnologia (pontos de treino)
  var BON_SEL = { 'Selo «Inverno»': { k: 'merch', v: 2 }, 'Selo «Natal»': { k: 'merch', v: 3 }, 'Selo «Muralha»': { k: 'def', v: 2 }, 'Selo «Campeão»': { k: 'win', v: 3 }, 'Selo «Verão»': { k: 'gate', v: 2 }, 'Selo «Supertaça»': { k: 'att', v: 2 } };
  var BON_CAP = { z: 5, rev: 8, cost: 5 }; // tetos: +5% por zona da equipa, +8% em cada receita (bilheteira, merchandising), -5% nos custos
  function bonOff(f) { return !!f && (f.comp === 'YT' || f.comp === 'TR' || f.comp === 'TOJ' || !!f.tr); }
  function bonPct(v) { return String(Math.round(v * 100) / 100).replace('.', ','); }
  function cxBon(x) { var g = Math.floor((parseInt(x.id.slice(1), 10) - 1) / 10), B = (x.t === 'sy' ? BON_SY : BON_FR)[g]; return { k: B.k, v: B.v[x.r] }; }
  function bonZone(slot) { return slot === 'GK' || slot === 'DL' || slot === 'DR' || slot === 'DC' ? 'd' : slot === 'AM' || slot === 'WL' || slot === 'WR' || slot === 'ST' ? 'a' : 'm'; }
  function frBon(b, slot) { return b.k === 'tr' ? 0 : b.k === 'all' || b.k === bonZone(slot) ? b.v / 100 : b.v / 200; } // moldura: inteiro no papel do tema, metade nos outros (Fogo: todos a 70%)
  function bonTxt(b, sel) { // descrição para mostrar em cada item
    var v = bonPct(b.v), k = b.k;
    if (k === 'gate') return 'Bilheteira +' + v + '% nos jogos em casa.';
    if (k === 'merch') return 'Merchandising +' + v + '% nos jogos em casa.';
    if (k === 'prize') return 'Prémios de jogo +' + v + '% (golos, assistências, homem do jogo, baliza inviolada, vitória e empate).';
    if (k === 'win') return 'Bónus de vitória +' + v + '%.';
    if (k === 'cost') return 'Custos do clube −' + v + '% (salários, equipa técnica e manutenção).';
    if (k === 'ha') return 'Ataque +' + v + '% nos jogos em casa.';
    if (k === 'ad') return 'Defesa +' + v + '% nos jogos fora.';
    if (k === 'def') return 'Defesa da equipa +' + v + '%.';
    if (k === 'att') return 'Ataque da equipa +' + v + '%.';
    if (k === 'tr') return '+' + v + '% nos pontos de treino deste jogador.';
    var h = bonPct(b.v / 2), n = k === 'd' ? 'defesas e guarda-redes' : k === 'm' ? 'médios' : 'atacantes';
    if (k === 'all') return 'Este jogador vale +' + v + '% no jogo, em qualquer posição.';
    return 'Este jogador vale +' + v + '% no jogo como ' + (k === 'd' ? 'defesa ou guarda-redes' : k === 'm' ? 'médio' : 'atacante') + ' e +' + h + '% nas outras posições. Só conta se jogar.' + (k === 'a' ? ' O médio ofensivo e os alas contam como atacantes.' : '');
  }
  function bonNota(x) { return x.cx ? (x.slot === 'sy' ? 'Conta quando está em uso no símbolo do clube.' : 'Conta quando está num jogador (até 5 molduras por equipa, as mais raras).') : ''; }
  function evBon(c, side) { // bónus em vigor de um clube (só clubes humanos): fração (0,03 = +3%); side 'h' em casa, 'a' fora
    var o = { gate: 0, merch: 0, prize: 0, win: 0, cost: 0, zd: 0, za: 0, fr: {}, fr_: false }, h = c && c.human >= 0 ? S.humans[c.human] : null;
    if (!h || !h.ev || h.club !== c.id || !h.ev.cos) return o;
    var V = evVisual(h);
    if (V.sy && CX_ID[V.sy]) { var b = cxBon(CX_ID[V.sy]), f = b.v / 100;
      if (b.k === 'gate') o.gate += f; else if (b.k === 'prize') o.prize += f; else if (b.k === 'cost') o.cost += f; else if (b.k === 'ha' && side === 'h') o.za += f; else if (b.k === 'ad' && side === 'a') o.zd += f; }
    var sl = V.emb && BON_SEL[V.emb.n]; if (sl) { var q = sl.v / 100;
      if (sl.k === 'merch') o.merch += q; else if (sl.k === 'gate') o.gate += q; else if (sl.k === 'win') o.win += q; else if (sl.k === 'def') o.zd += q; else if (sl.k === 'att') o.za += q; }
    Object.keys(V.fr).sort(function (a, b) { return CX_ID[V.fr[b]].r - CX_ID[V.fr[a]].r || a - b; }).slice(0, 5).forEach(function (pid) { var x = CX_ID[V.fr[pid]]; if (x) { o.fr[pid] = cxBon(x); o.fr_ = true; } }); // só contam 5 molduras por equipa
    o.gate = Math.min(o.gate, BON_CAP.rev / 100); o.merch = Math.min(o.merch, BON_CAP.rev / 100); o.cost = Math.min(o.cost, BON_CAP.cost / 100);
    return o;
  }
  // v360: só leitura, para a ficha do jogador (não mexe em nenhum cálculo). Devolve null se o clube não é humano ou não há bónus.
  // { fr: {n, rn, cor, r, txt, on, f, tr, pos} | null, eq: [{ic, n, txt, z}] }  f = fração no papel em que joga (0,03 = +3%); on = a moldura conta (só as 5 melhores); tr = moldura de pontos de treino
  function plBon(p) {
    var c = p && p.club >= 0 ? S.clubs[p.club] : null, h = c && c.human >= 0 ? S.humans[c.human] : null; if (!h || !h.ev || h.club !== c.id || !h.ev.cos) return null;
    var V = evVisual(h), B = evBon(c), i = c.tac && c.tac.xi ? c.tac.xi.indexOf(p.id) : -1, slot = i >= 0 && FORMATIONS[c.tac.form] ? FORMATIONS[c.tac.form][i] : p.pos, zn = bonZone(slot), o = { fr: null, eq: [], slot: slot, xi: i >= 0 };
    var dias = function (id) { var ex = cxEx(h.ev, id); return ex == null || btOff() ? null : Math.max(0, ex - today()); }; // v367: dias de jogo que restam (null = sem prazo)
    var fid = V.fr[p.id], x = fid ? CX_ID[fid] : null;
    if (x) { var b = cxBon(x); o.fr = { dias: dias(x.id), n: x.n, rn: CX_RAR[x.r].n, cor: CX_RAR[x.r].c, r: x.r, k: b.k, v: b.v, txt: bonTxt(b), on: !p.yth && !!B.fr[p.id], jov: !!p.yth, tr: b.k === 'tr', f: b.k === 'tr' ? 0 : frBon(b, slot) }; }
    if (V.sy && CX_ID[V.sy]) { var y = CX_ID[V.sy], by = cxBon(y); o.eq.push({ ic: '⭕', t: 'sy', dias: dias(y.id), n: y.n + ' (' + CX_RAR[y.r].n + ')', txt: bonTxt(by), z: by.k === 'ha' ? 'a' : by.k === 'ad' ? 'd' : '' }); }
    var sl = V.emb && BON_SEL[V.emb.n]; if (sl) o.eq.push({ ic: '🎖️', t: 'selo', n: V.emb.n, txt: bonTxt(sl), z: sl.k === 'def' ? 'd' : sl.k === 'att' ? 'a' : '' });
    // v367: só leitura: peças adormecidas (o motor já as ignora) aparecem na ficha, sem bónus, para o jogador saber que uma Bola do tempo as acorda
    var Ed = h.ev, dz = function (id) { return !!(Ed.cx && Ed.cx[id] && CX_ID[id] && cxDorm(Ed, id)); };
    if (!o.fr && Ed.fr && Ed.fr[p.id] && dz(Ed.fr[p.id])) { var xd = CX_ID[Ed.fr[p.id]], bd = cxBon(xd); o.fr = { dorm: true, dias: 0, n: xd.n, rn: CX_RAR[xd.r].n, cor: CX_RAR[xd.r].c, r: xd.r, k: bd.k, v: bd.v, txt: bonTxt(bd), on: false, jov: false, tr: bd.k === 'tr', f: 0 }; }
    if (!(V.sy && CX_ID[V.sy]) && Ed.eq && Ed.eq.sy && dz(Ed.eq.sy)) { var yd = CX_ID[Ed.eq.sy], byd = cxBon(yd); o.eq.push({ ic: '⭕', t: 'sy', dorm: true, dias: 0, n: yd.n + ' (' + CX_RAR[yd.r].n + ')', txt: bonTxt(byd), z: '', on: false }); }
    o.eq.forEach(function (e) { if (!e.dorm) e.on = !e.z || e.z === zn; }); // bónus de zona só mexe nos jogadores dessa zona
    o.zn = zn;
    return o.fr || o.eq.length ? o : null;
  }
  function evEquip(hIdx, key, pid) {
    var h = S.humans[hIdx], E = h && h.ev, x = null; if (!E) return { ok: false, txt: 'Não tens cosméticos.' };
    evCosList(h).forEach(function (y) { if (y.ym === key) x = y; });
    if (!x) return { ok: false, txt: 'Não tens esse cosmético.' };
    E.eq = E.eq || {};
    if (x.cx && x.dorm) return { ok: false, txt: x.n + ' está adormecido: usa uma Bola do tempo para o acordar.' };
    if (x.cx && x.slot === 'fr') {
      var p = S.players[pid]; if (!p || p.club !== h.club) return { ok: false, txt: 'Escolhe um jogador do teu plantel.' };
      E.fr = E.fr || {}; Object.keys(E.fr).forEach(function (q) { if (E.fr[q] === x.id || +q === +pid) delete E.fr[q]; }); E.fr[p.id] = x.id; if (E.nw) delete E.nw[x.id];
      return { ok: true, txt: x.n + ' já está em ' + pname(p) + '.' };
    }
    E.eq[x.slot] = x.ym; if (E.nw) delete E.nw[x.ym];
    return { ok: true, txt: x.n + ' ' + (x.slot === 'kit' ? 'já está no equipamento do teu clube.' : x.slot === 'sy' ? 'já está à volta do símbolo do teu clube.' : 'já está no emblema do teu clube.') };
  }
  function evUnequip(hIdx, key) { // retirar: o cosmético volta ao Inventário (nunca se perde)
    var h = S.humans[hIdx], E = h && h.ev, x = null; if (!E) return { ok: false, txt: 'Não tens cosméticos.' };
    evCosList(h).forEach(function (y) { if (y.ym === key) x = y; });
    if (!x || !x.on) return { ok: false, txt: 'Esse cosmético não está em uso.' };
    E.eq = E.eq || {};
    if (x.cx && x.slot === 'fr') { Object.keys(E.fr || {}).forEach(function (q) { if (E.fr[q] === x.id) delete E.fr[q]; }); }
    else if (x.cx) delete E.eq[x.slot];
    else E.eq[x.slot] = '';
    return { ok: true, txt: x.n + ' retirado. Continua no Inventário.' };
  }
  function evInfo(h) {
    var E = evEnsure(h), on = evOn(E), T = evTema(evNow()), F = EV_FMT[T.fmt], din = (S.clubs[h.club] || {}).tv || 0;
    return { on: on, t: T, mt: F.t, mi: on ? Math.min(E.mi, F.m) : 0, mm: F.m, md: on ? E.md : 0, g: on ? E.g : 0, gm: EV_JOGOS, n: on ? E.n : 0, max: EV_MAX, ht: on ? E.ht | 0 : 0, x: on ? E.x | 0 : 0, maxx: EV_MAX_X, v: E.v.slice(), mo: E.mo, lim: EV_LIM, cos: E.cos,
      tab: EV_PREM.map(function (x) { return { k: x.k, p: x.p, n: x.n, ic: x.ic }; }), din: EV_DIN, pts: EV_PTS, piso: EV_DIN_PISO, moe: MM.vault, tv: din,
      txt: 'Grátis. Não se compra nem se troca.' };
  }
  function evOpen(hIdx, id) {
    var h = S.humans[hIdx], E = h && evEnsure(h), c = h && S.clubs[h.club]; if (!E) return { ok: false, txt: 'Sem clube.' };
    var i = -1; E.v.forEach(function (x, j) { if (x.id === id) i = j; });
    if (i < 0) return { ok: false, txt: 'Este cofre já foi aberto ou expirou.' };
    var V = E.v.splice(i, 1)[0], inv = invOf(h), txt = '', T = evTema(V.ev), cid = null;
    if (V.k === 'din') { c.bal += V.v; led(c, 'prize', V.v); txt = 'Entraram ' + money(V.v) + ' no saldo do clube.'; }
    else if (V.k === 'pts') { inv.pts += V.v; txt = V.v + ' pontos de treino no inventário.'; }
    else if (V.k === 'rel') { inv.cd += V.v; txt = 'Tens um Relógio da Construção de 1 dia no inventário.'; }
    else if (V.k === 'cos') { if (!E.cos[V.ym]) { E.cos[V.ym] = 1; E.nw = E.nw || {}; E.nw[V.ym] = 1; } txt = 'Cosmético do mês: ' + EV_MESES[+V.ym.slice(5) - 1].cos + '. Está no Inventário: carrega nele para o usar.'; }
    else if (V.k === 'cx') {
      var X = cxPick(E, V.v || 0); E.cx = E.cx || {};
      if (!X) { inv.pts += 10; txt = 'Já tens todos os cosméticos de contorno e moldura: 10 pontos de treino no inventário.'; V.k = 'pts'; V.v = 10; }
      else { E.cx[X.id] = 1; E.nw = E.nw || {}; E.nw[X.id] = 1; cid = X.id; E.ex = E.ex || {}; E.ex[X.id] = today() + BT_EPOCA * BT_MES; // v360: um cosmético novo dura 1 época (12 meses de jogo)
         txt = X.n + ' (' + CX_RAR[X.r].n + '), válido por 12 meses de jogo. Está no Inventário: ' + (X.t === 'sy' ? 'carrega nele para o pôr no símbolo do clube.' : 'carrega nele para escolher o jogador.'); }
    }
    else { h.mm = mmOf(h) + MM.vault; txt = V.v + ' moedas Mister na Carteira.'; }
    msg(h, '🔓 Cofre aberto: ' + txt, 'Do cofre do evento «' + T.mes + '» saiu: ' + txt);
    return { ok: true, k: V.k, v: V.v, txt: txt, cid: cid };
  }
  // usar itens do inventário
  function invPts(hIdx, pid, n) {
    var h = S.humans[hIdx], inv = invOf(h), p = S.players[pid]; n = Math.round(+n || 0);
    if (!p || p.club !== h.club) return { ok: false, txt: 'Escolhe um jogador teu.' };
    if (n < 1 || n > inv.pts) return { ok: false, txt: 'Não tens pontos suficientes.' };
    inv.pts -= n; var gv = addPts(p, n, 'Recompensa de nível') || n;
    return { ok: true, txt: pname(p) + ' recebeu ' + gv + ' ponto' + (gv === 1 ? '' : 's') + ' de evolução (tem ' + Math.floor(p.ypt || 0) + ').' };
  }
  function invLvl(hIdx, k) {
    var h = S.humans[hIdx], inv = invOf(h), c = S.clubs[h.club]; ensureFac(c);
    if (inv.lvl < 1) return { ok: false, txt: 'Não tens Bilhetes de nível.' };
    if (!FAC[k]) return { ok: false, txt: 'Edifício inválido.' };
    var mx = k === 'ac' ? AC_MAX : 20, pj = c.proj.filter(function (x) { return x.k === k; })[0];
    if (c[k] >= mx || (pj && pj.to >= mx)) return { ok: false, txt: FAC[k].n + ' já está (ou vai ficar) no nível máximo.' };
    inv.lvl--; c[k]++; if (pj) pj.to++;
    var oe = k === 'ac' ? escOpened(c) : null;
    return { ok: true, txt: FAC[k].n + ' subiu para o nível ' + c[k] + '.' + (pj ? ' A obra em curso continua e vai dar mais um nível.' : '') + (oe ? ' Abriu o escalão de ' + oe.n + ' (' + oe.a0 + '-' + oe.a1 + ' anos) e chegaram os primeiros jovens.' : '') };
  }
  // v83: o Bilhete de nível também serve para o estádio. Um "nível" do estádio = a ampliação mais pequena (+10% de lugares),
  // feita na hora e sem custos, como nos edifícios. Respeita o limite do terreno e das licenças (contando os lugares de uma
  // ampliação em curso, que continua e soma os seus lugares no fim).
  var LVL_STAD_PCT = 10;
  function lvlStadPlan(c) {
    ensureFac(c);
    var pend = c.proj.filter(function (p) { return p.k === 'cap'; }).reduce(function (a, p) { return a + (p.seats || 0); }, 0);
    var room = Math.max(0, stadMax(c) - c.cap - pend), seats = Math.round(c.cap * LVL_STAD_PCT / 100);
    if (room < 100) return null;
    var last = seats >= room; if (last) seats = room;
    return { seats: seats, to: c.cap + seats, last: last ? 1 : 0, pend: pend, cost: expandCost(c, LVL_STAD_PCT).cost, wk: expandCost(c, LVL_STAD_PCT).wk };
  }
  function invLvlStad(hIdx) {
    var h = S.humans[hIdx], inv = invOf(h), c = S.clubs[h.club]; ensureFac(c);
    if (inv.lvl < 1) return { ok: false, txt: 'Não tens Bilhetes de nível.' };
    var E = lvlStadPlan(c);
    if (!E) return { ok: false, txt: 'O estádio já está (ou vai ficar) no limite do terreno e das licenças (' + stadMax(c).toLocaleString('pt-PT') + ' lugares). Compra mais terreno e licenças ou sobe a reputação do clube.' };
    inv.lvl--; c.cap += E.seats;
    msg(h, 'Estádio ampliado com Bilhete de nível', 'O ' + c.stad + ' ganhou <b>' + E.seats.toLocaleString('pt-PT') + ' lugares</b> na hora e sem custos, e passa a ter ' + c.cap.toLocaleString('pt-PT') + '.');
    return { ok: true, seats: E.seats, txt: 'Estádio ampliado: +' + E.seats.toLocaleString('pt-PT') + ' lugares (agora ' + c.cap.toLocaleString('pt-PT') + ').' + (E.pend ? ' A obra em curso continua e soma os seus lugares no fim.' : '') };
  }
  function invDbl(hIdx) {
    var h = S.humans[hIdx], inv = invOf(h);
    if (h.dblOn) return { ok: false, txt: 'Já tens um Bilhete Duplo ativo para o próximo jogo.' };
    if (inv.dbl < 1) return { ok: false, txt: 'Não tens Bilhetes Duplos.' };
    inv.dbl--; h.dblOn = 1; return { ok: true, txt: 'Bilhete Duplo ativo: no próximo jogo os prémios valem a dobrar.' };
  }
  // ---------- v148: itens da Loja (Ouro Mister) ----------
  // O pagamento (Ouro) é tratado na interface/servidor; aqui só se valida e se aplica o efeito no jogo.
  // Mítico = a classe acima de Lendário (rar 4; v296: voltou a chamar-se Mítico, antes Mestre). Os ids internos (mestre, shopMestre) ficam.
  function mestreOk(h, p) { return !!p && p.club === h.club && !p.yth && rarOf(p) === 3 && p.ca >= RCAP[3]; }
  function shopMestreList(hIdx) { var h = S.humans[hIdx]; return squad(h.club).filter(function (p) { return mestreOk(h, p); }); }
  function shopMestreCheck(hIdx, pid) {
    var h = S.humans[hIdx], p = S.players[pid];
    if (!p || p.club !== h.club) return { ok: false, txt: 'Escolhe um jogador do teu plantel.' };
    if (rarOf(p) === 4) return { ok: false, txt: pname(p) + ' já é Mítico.' };
    if (rarOf(p) !== 3) return { ok: false, txt: pname(p) + ' tem de ser Lendário.' };
    if (!mestreOk(h, p)) return { ok: false, txt: pname(p) + ' ainda não tem a qualidade máxima de Lendário (' + Math.round(p.ca / 2) + ' de ' + Math.round(RCAP[3] / 2) + ').' };
    return { ok: true };
  }
  function shopMestre(hIdx, pid) {
    var h = S.humans[hIdx], p = S.players[pid], c = shopMestreCheck(hIdx, pid); if (!c.ok) return c;
    p.rar = 4; p.rus = S.season; p.pa = Math.min(RCAP[4], Math.max(p.pa, 181) + ri(2, 8)); p.val = valueOf(p);
    msg(h, '👑 ' + pname(p) + ' é agora Mítico', fullName(p) + ' passou de <b>Lendário</b> a <b>Mítico</b> (Loja). O teto de qualidade dele sobe para <b>' + Math.round(RCAP[4] / 2) + '</b>.');
    return { ok: true, txt: pname(p) + ' é agora Mítico! O teto de qualidade subiu para ' + Math.round(RCAP[4] / 2) + '.', pid: p.id };
  }
  // v159: «Mudar nome do clube» (Loja, 500 Ouro Mister). O emblema e as cores continuam os do nome de origem (c.on), o estádio mantém o nome.
  function clubNameClean(t) { return String(t == null ? '' : t).replace(/\s+/g, ' ').trim(); }
  function shopRenameCheck(hIdx, t) {
    var h = S.humans[hIdx], c = S.clubs[h.club], n = clubNameClean(t);
    if (n.length < 3) return { ok: false, txt: 'O nome tem de ter pelo menos 3 letras.' };
    if (n.length > 28) return { ok: false, txt: 'O nome pode ter no máximo 28 caracteres.' };
    if (!/^[\p{L}\p{N}][\p{L}\p{N} .'&\-]*$/u.test(n) || !/\p{L}/u.test(n)) return { ok: false, txt: 'Usa só letras, números, espaços e . \' & - (começa por uma letra ou número).' };
    if (badName(n)) return { ok: false, txt: 'Esse nome não é permitido. Escolhe outro.' };
    if (n === c.name) return { ok: false, txt: 'Esse já é o nome do teu clube.' };
    var low = n.toLowerCase(); if (S.clubs.some(function (x) { return x.id !== c.id && x.ytb !== c.id && String(x.name).toLowerCase() === low; })) return { ok: false, txt: 'Já existe um clube com esse nome. Escolhe outro.' };
    return { ok: true, name: n };
  }
  // v299: símbolo do clube editável: 1 de 80 desenhos (EMB, src/emblemas.js) + 3 cores (linhas l, logo g, fundo f). Custa MM.emb moedas Mister; só moedas do jogo, nunca dinheiro real. Guarda-se em c.emb (vai no save) e o ecrã desenha-o no lugar do emblema gerado.
  var EMB_N = 80, HEX6 = /^#[0-9a-fA-F]{6}$/;
  function embCheck(e) { return !!e && e.s === Math.floor(e.s) && e.s >= 0 && e.s < EMB_N && HEX6.test(e.l) && HEX6.test(e.g) && HEX6.test(e.f); }
  function embBlocked() { return S.mundo || S.online ? 'No Modo Online e nas salas online o símbolo do clube não se muda (as moedas Mister só se gastam a solo e com amigos no mesmo aparelho).' : ''; } // v299: um só sítio para o bloqueio (motor, editor e Carteira)
  function embSame(e) { return e.l.toLowerCase() === e.g.toLowerCase() && e.g.toLowerCase() === e.f.toLowerCase(); }
  function clubEmblem(hIdx, e) {
    if (embBlocked()) return { ok: false, txt: embBlocked() };
    var h = S.humans[hIdx], c = h && S.clubs[h.club]; if (!c) return { ok: false, txt: 'Clube inválido.' };
    if (!embCheck(e)) return { ok: false, txt: 'Escolhe um símbolo e 3 cores válidas.' };
    if (embSame(e)) return { ok: false, txt: 'Linhas, logo e fundo têm a mesma cor: o símbolo ficava invisível. Muda pelo menos uma.' };
    var n = { s: e.s, l: e.l.toLowerCase(), g: e.g.toLowerCase(), f: e.f.toLowerCase() }, o = c.emb;
    if (o && o.s === n.s && o.l === n.l && o.g === n.g && o.f === n.f) return { ok: false, txt: 'Esse já é o símbolo do teu clube.' };
    if (mmOf(h) < MM.emb) return { ok: false, txt: 'Precisas de ' + MM.emb + ' moedas Mister (tens ' + mmOf(h) + ').' };
    h.mm = mmOf(h) - MM.emb; h.rnEm = (h.rnEm || 0) + 1; c.emb = n;
    msg(h, '🛡️ Novo símbolo do clube', 'O <b>' + c.name + '</b> estreia um símbolo novo (' + MM.emb + ' moedas Mister).');
    return { ok: true, txt: 'Símbolo do clube mudado.' };
  }
  // v220: mudar o nome do clube de graça (Opções), 1 vez a cada 30 dias, só fora do Modo Online
  function clubRename(hIdx, t) {
    if (S.mundo) return { ok: false, txt: 'No Modo Online o nome do clube pede-se na Loja.' };
    var h = S.humans[hIdx], cost = mmClubCost(h); if (mmOf(h) < cost) return { ok: false, txt: 'Precisas de ' + cost + ' moedas Mister (tens ' + mmOf(h) + ').' };
    var r = shopRename(hIdx, t, 'Clube'); if (r.ok) { h.mm = mmOf(h) - cost; h.rnCn = (h.rnCn || 0) + 1; } return r;
  }
  function shopRename(hIdx, t, via) {
    var h = S.humans[hIdx], c = S.clubs[h.club], r = shopRenameCheck(hIdx, t); if (!r.ok) return r;
    var old = c.name; if (!c.on) c.on = old;
    S.clubs.forEach(function (y) { if (y.ytb === c.id && y.name.indexOf(old + ' ') === 0) { if (!y.on) y.on = y.name; y.name = r.name + y.name.slice(old.length); } }); // equipas jovens
    c.name = r.name; if (c.stad === 'Estádio do ' + old) c.stad = 'Estádio do ' + r.name;
    msg(h, '✏️ O clube mudou de nome', 'O <b>' + old + '</b> passa a chamar-se <b>' + r.name + '</b> (' + (via || 'Loja') + ').');
    return { ok: true, txt: 'O clube chama-se agora ' + r.name + '.' };
  }
  function shopEvo(hIdx, n) {
    var h = S.humans[hIdx], inv = invOf(h); n = Math.round(+n || 0); if (n < 1) return { ok: false, txt: 'Pacote inválido.' };
    inv.pts += n; return { ok: true, txt: '+' + n + ' pontos de evolução no inventário.' };
  }
  // pack de 3 jogadores da classe r (0 Comum … 3 Lendário): o 1.º é garantido dessa classe, os outros 2 são dessa classe (35%) ou da anterior
  function shopPack(hIdx, r) {
    var h = S.humans[hIdx]; r = +r; if (!(r >= 0 && r <= 3)) return { ok: false, txt: 'Pack inválido.' };
    var rs = [r]; for (var i = 0; i < 2; i++) rs.push(r > 0 && rnd() >= 0.35 ? r - 1 : r);
    rs = shuffle(rs);
    var ps = rs.map(function (x) { return rwPlayer(h, x); });
    msg(h, '📦 Pack de jogadores ' + RAR[r].n, 'Do pack da Loja saíram: ' + ps.map(function (p) { return '<b>' + fullName(p) + '</b> (' + RAR[rarOf(p)].n + ', ' + p.age + ' anos)'; }).join('; ') + '. Já estão no clube.');
    return { ok: true, ids: ps.map(function (p) { return p.id; }) };
  }
  // ---------- v153/v162: recompensas por anúncio (só na app Android; ver tabRewards em ui.js e functions/anuncios.js) ----------
  // O jogador só vê o anúncio se quiser a recompensa. v162: sem packs. Cada vídeo dá dinheiro do jogo (15% da TV semanal, entre 500 e 20 000 €, até 3 por dia; 2 no Modo Online)
  // ou, só a solo, +10% de ataque/defesa no próximo jogo (até 3 por dia). O Ouro (1 por dia) é creditado só pelo servidor. Contagens e crédito oficiais: servidor (dia de Lisboa);
  // aqui fica só a contagem do aparelho (data local), usada sem conta/ligação. Quem comprou "sem anúncios" recebe o mesmo sem ver anúncios.
  var AD_CFG = { cashPct: 0.15, cashMin: 500, cashMax: 20000, cashDay: 3, cashDayMundo: 2, buffsDay: 3, buff: 0.1, goldDay: 1 };
  function adState(h) { var d = localYmd(); if (!h.ads || h.ads.d !== d) h.ads = { d: d, cs: 0, bf: 0 }; if (h.ads.cs == null) h.ads.cs = 0; if (h.ads.bf == null) h.ads.bf = 0; return h.ads; } // saves da v153 tinham pk: ignora-se
  function adCashDay(mundo) { return mundo ? AD_CFG.cashDayMundo : AD_CFG.cashDay; }
  function adCashAmt(c) { var v = Math.round((c && c.tv ? c.tv : 0) * AD_CFG.cashPct / 100) * 100; return Math.max(AD_CFG.cashMin, Math.min(AD_CFG.cashMax, v)); }
  function adLeft(hIdx) { var a = adState(S.humans[hIdx]); return { cs: Math.max(0, adCashDay(S.mundo) - a.cs), bf: S.mundo ? 0 : Math.max(0, AD_CFG.buffsDay - a.bf) }; }
  // dinheiro: srv = true quando o servidor já contou e autorizou (não conta outra vez no aparelho)
  function adCash(hIdx, srv) {
    var h = S.humans[hIdx], a = adState(h), c = S.clubs[h.club];
    if (!srv && a.cs >= adCashDay(S.mundo)) return { ok: false, txt: 'Já usaste os vídeos de dinheiro de hoje. Volta amanhã.' };
    var v = adCashAmt(c); c.bal += v; led(c, 'prize', v); if (!srv) a.cs++;
    return { ok: true, v: v, txt: 'Recebeste ' + money(v) + ' do vídeo.' };
  }
  // v162: usado pelo servidor do Modo Online (mundo-sim.js) ao aplicar os vídeos do dia; nunca vem do cliente
  function adCashClub(c) { var v = adCashAmt(c); c.bal += v; led(c, 'prize', v); return v; }
  function adBuff(hIdx, k, srv) {
    var h = S.humans[hIdx], a = adState(h); if (k !== 'att' && k !== 'def') return { ok: false, txt: 'Bónus inválido.' };
    if (S.mundo) return { ok: false, txt: 'Os bónus de anúncio não existem no Modo Online.' };
    if (!srv && a.bf >= AD_CFG.buffsDay) return { ok: false, txt: 'Já usaste os bónus de hoje. Volta amanhã.' };
    S.clubs[h.club].buff = { k: k, v: AD_CFG.buff }; if (!srv) a.bf++;
    return { ok: true, txt: 'Bónus ativo: +' + Math.round(AD_CFG.buff * 100) + '% de ' + (k === 'att' ? 'ataque' : 'defesa') + ' no próximo jogo.' };
  }
  // ---------- v49: skills do treinador (barras com dois lados) e contrato ----------
  // Cada barra vai de −100 (tudo no lado esquerdo) a +100 (tudo no direito); no meio fica metade de cada.
  // A força total cresce com o nível (40% no nível 1, 100% no nível 50). Só se pode mudar cada barra uma vez por mês.
  var SK = [
    { k: 'man', n: 'Gestão', ic: '🧠', lv: 1, d: 'Como lidas com o plantel no dia a dia.',
      L: { n: 'Condição física', ic: '🏃', max: 5, f: function (v) { return '+' + f1(v) + ' de condição recuperada por semana'; } },
      R: { n: 'Moral', ic: '😊', max: 6, f: function (v) { return 'moral dos jogadores tende a ser +' + f1(v) + ' mais alta'; } } },
    { k: 'dev', n: 'Formação', ic: '🎓', lv: 3, d: 'Em quem apostas para crescer.',
      L: { n: 'Jovens', ic: '🧒', max: 20, f: function (v) { return 'jovens da academia crescem +' + Math.round(v) + '% e ganham +' + Math.round(v) + '% de pontos'; } },
      R: { n: 'Veteranos', ic: '🧓', max: 35, f: function (v) { return 'jogadores com 29+ anos perdem −' + Math.round(v) + '% de qualidade com a idade'; } } },
    { k: 'tac', n: 'Tática', ic: '📋', lv: 5, d: 'A tua marca dentro do campo.',
      L: { n: 'Organização defensiva', ic: '🛡️', max: 3, f: function (v) { return 'defesa da equipa +' + f1(v) + '%'; } },
      R: { n: 'Futebol de ataque', ic: '⚡', max: 3, f: function (v) { return 'ataque da equipa +' + f1(v) + '%'; } } },
    { k: 'soc', n: 'Social', ic: '🤝', lv: 6, d: 'A relação com os adeptos e com o lado comercial do clube.',
      L: { n: 'Empatia com os adeptos', ic: '📣', max: 12, f: function (v) { return 'entusiasmo dos adeptos tende a +' + Math.round(v) + '% (mais público no estádio)'; } },
      R: { n: 'Receitas comerciais', ic: '💶', max: 25, f: function (v) { return 'camarotes e merchandising +' + Math.round(v) + '%'; } } },
    { k: 'com', n: 'Comunicação', ic: '🎙️', lv: 8, d: 'Como negoceias com patrocinadores e com a tua equipa técnica.',
      L: { n: 'Patrocínios', ic: '🤝', max: 4, f: function (v) { return 'televisão e patrocínios +' + f1(v) + '% e bónus de vitória +' + Math.round(v * 3) + '%'; } },
      R: { n: 'Custos da equipa técnica', ic: '✂️', max: 15, f: function (v) { return 'salários e contratações da equipa técnica −' + Math.round(v) + '%'; } } }
  ];
  var SK_GAP = 4; // semanas entre mudanças da mesma barra
  function f1(v) { return String(Math.round(v * 10) / 10).replace('.', ','); }
  function skDef(k) { return SK.filter(function (x) { return x.k === k; })[0]; }
  function skAmp(h) { return 0.4 + 0.6 * lvF(h); }
  function skOpen(h, k) { var d = skDef(k); return !!h && !!d && (h.lvAll || coachLv(h) >= d.lv); }
  function skVal(h, k) { return h && h.sk && h.sk[k] != null ? h.sk[k] : 0; }
  // valor do efeito de um lado ('L' ou 'R') com a barra em v (por defeito a atual)
  function skSide(h, k, side, v) {
    if (!skOpen(h, k)) return 0; var d = skDef(k); if (v == null) v = skVal(h, k);
    var r = (clamp(v, -100, 100) + 100) / 200; return d[side].max * (side === 'R' ? r : 1 - r) * skAmp(h);
  }
  function skOfClub(c, k, side) { return c && c.human >= 0 && S.humans[c.human] ? skSide(S.humans[c.human], k, side) : 0; }
  function skWait(h, k) { var t = h.skw && h.skw[k]; return t == null ? 0 : Math.max(0, t + SK_GAP - nowT()); }
  function skSet(h, vals) {
    h.sk = h.sk || {}; h.skw = h.skw || {}; var ch = [], bad = [];
    Object.keys(vals).forEach(function (k) {
      var v = clamp(Math.round(+vals[k] / 10) * 10, -100, 100); if (!skDef(k) || v === skVal(h, k)) return;
      if (!skOpen(h, k)) return bad.push(skDef(k).n);
      if (skWait(h, k) > 0) return bad.push(skDef(k).n);
      h.sk[k] = v; h.skw[k] = nowT(); ch.push(skDef(k).n);
    });
    return { ch: ch, bad: bad };
  }
  // contrato do treinador: salário pago pelo clube (cresce com o nível e com a massa salarial)
  function coachBase(h) { var c = S.clubs[h.club]; return Math.max(150, Math.round(wageBill(c.id) * (0.03 + 0.03 * lvF(h)) / 50) * 50); }
  function ctEnsure(h) {
    if (!h.ct || h.ct.club !== h.club) { var w = coachBase(h), old = h.ct; h.ct = { club: h.club, w: w, cy: S.season + RT() * 2, earn: old ? old.earn : 0, since: S.season, act: -1 }; }
    return h.ct;
  }
  function ctAct(hIdx, kind) {
    var h = S.humans[hIdx], c = S.clubs[h.club]; ensureBoard(h); var T = ctEnsure(h), B = h.board, base = coachBase(h);
    if (kind !== 'renew' && T.act === S.season) return { ok: false, txt: 'Já mexeste no salário esta época. Volta a tentar na próxima.' };
    if (kind === 'raise') {
      if (B.conf < 60) return { ok: false, txt: 'O presidente só fala de aumentos com a confiança da direção nos 60% (está nos ' + Math.round(B.conf) + '%).' };
      var nw = Math.round(Math.max(T.w * 1.15, base) / 50) * 50; T.w = nw; T.act = S.season; boardLog(B, 'Pediste aumento de salário', -Math.min(8, B.conf)); B.conf = Math.max(0, B.conf - 8);
      return { ok: true, txt: 'Aumento aceite: passas a ganhar ' + money(nw) + '/sem. A direção ficou um pouco menos satisfeita.' };
    }
    if (kind === 'cut') {
      var cw = Math.max(100, Math.round(T.w * 0.8 / 50) * 50); T.w = cw; T.act = S.season; boardLog(B, 'Abdicaste de parte do salário', Math.min(6, 100 - B.conf)); B.conf = Math.min(100, B.conf + 6);
      return { ok: true, txt: 'Abdicaste de parte do salário: passas a ganhar ' + money(cw) + '/sem. A direção agradece (+6% de confiança).' };
    }
    if (kind === 'renew') {
      if (T.cy - S.season > RT()) return { ok: false, txt: 'O contrato ainda tem tempo. Podes renovar na última época ou na penúltima.' };
      if (B.conf < 50) return { ok: false, txt: 'A direção quer ver mais resultados antes de renovar (confiança ' + Math.round(B.conf) + '%, precisa de 50%).' };
      T.cy = S.season + RT() * 3; T.w = Math.max(T.w, base);
      return { ok: true, txt: 'Contrato renovado até ' + (T.cy + 1) + ', com ' + money(T.w) + '/sem.' };
    }
    return { ok: false, txt: 'Pedido inválido.' };
  }
  function ctWeek() {
    S.humans.forEach(function (h) { var c = S.clubs[h.club], T = ctEnsure(h); c.bal -= T.w; led(c, 'coach', -T.w); T.earn += T.w; });
  }
  function ctSeasonEnd() {
    S.humans.forEach(function (h) {
      var T = ctEnsure(h), B = h.board || { conf: 50 }; if (T.cy > S.season) return;
      if (B.conf >= 30) { T.cy = S.season + RT() * 2; T.w = Math.max(T.w, coachBase(h)); msg(h, 'Contrato de treinador renovado', 'A direção renovou o teu contrato por mais duas épocas, com <b>' + money(T.w) + '/sem.</b>'); }
      else { T.cy = S.season + RT() * 1; msg(h, 'Renovação por um ano', 'O teu contrato acabou e a direção só te deu <b>mais uma época</b>, sem aumento. Tens de convencer o presidente.'); }
    });
  }
  // ---------- paragens para seleções ----------
  var IB = [10, 19, 35, 44];
  function callUps() {
    var by = {}; Object.keys(S.players).forEach(function (k) { var p = S.players[k]; if (p.club >= 0 && !p.yth && p.inj === 0 && p.age >= 18 && p.own < 0) (by[p.nat] = by[p.nat] || []).push(p); });
    var called = [];
    Object.keys(by).forEach(function (n) { var ps = by[n]; if (ps.length < 18) return; ps.sort(function (a, b) { return b.ca - a.ca; }).slice(0, 20).forEach(function (p) { p.call = S.week; called.push(p); }); });
    S.humans.forEach(function (h) { var mine = called.filter(function (p) { return p.club === h.club; }); if (mine.length) msg(h, 'Paragem para seleções', 'Convocados pelas seleções esta semana (falham o jogo): <b>' + mine.map(function (p) { return '<a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a> (' + (NAT_PT[p.nat] || p.nat) + ')'; }).join(', ') + '</b>. Voltam cansados e podem lesionar-se.'); else msg(h, 'Paragem para seleções', 'Esta semana há jogos de seleções, mas nenhum dos teus jogadores foi chamado.'); });
  }
  function callReturn() {
    Object.keys(S.players).forEach(function (k) { var p = S.players[k]; if (p.call === S.week) {
      p.fit = Math.max(40, p.fit - ri(8, 18)); p.mor = Math.min(100, p.mor + 4); p.ca = Math.min(Math.max(p.pa, p.ca), p.ca + (rnd() < 0.15 && p.age < 26 ? 1 : 0));
      if (rnd() < 0.045) { p.inj = ri(1, 5); p.injMax = p.inj; p.injT = injType(p.inj); msgClub(p.club, pname(p) + ' lesionou-se na seleção', pname(p) + ' voltou lesionado da seleção: ' + p.injT.toLowerCase() + ' (' + p.inj + ' sem.).'); }
    } });
  }
  // ---------- preparação: relatório do adversário ----------
  function oppReport(hIdx) {
    var h = S.humans[hIdx], c = S.clubs[h.club], f = S.fx.filter(function (x) { return !x.done && x.w >= S.week && (x.h === c.id || x.a === c.id); }).sort(function (a, b) { return a.w - b.w; })[0];
    if (!f) return null; var oid = f.h === c.id ? f.a : f.h, o = S.clubs[oid], ab = stfAb(c, 'ana'), det = ab >= 11 ? 2 : ab >= 6 ? 1 : 0;
    var sq = squad(oid).filter(function (p) { return avail(p); }).sort(function (a, b) { return b.ca - a.ca; });
    var lines = { 'Defesa': ['DC', 'DL', 'DR'], 'Meio-campo': ['MC', 'HM', 'ML', 'MR', 'AM'], 'Ataque': ['ST', 'WL', 'WR'] }, avg = {};
    Object.keys(lines).forEach(function (k) { var xs = sq.filter(function (p) { return lines[k].indexOf(p.pos) >= 0; }).slice(0, k === 'Ataque' ? 3 : 4); avg[k] = xs.length ? xs.reduce(function (t, p) { return t + p.ca; }, 0) / xs.length : 0; });
    var ks = Object.keys(avg).sort(function (a, b) { return avg[b] - avg[a]; }), noise = function () { return det === 2 ? 0 : (det === 1 ? gauss() * 3 : gauss() * 7); };
    var last = S.fx.filter(function (x) { return x.done && (x.h === oid || x.a === oid); }).sort(function (a, b) { return b.w - a.w; }).slice(0, 5).map(function (x) { var g = x.h === oid ? x.hg - x.ag : x.ag - x.hg; return g > 0 ? 'V' : g < 0 ? 'D' : 'E'; });
    var mine = squad(c.id).filter(function (p) { return avail(p); }).sort(function (a, b) { return b.ca - a.ca; });
    var tip = avg[ks[0]] > avg[ks[2]] + 4 ? 'O ' + o.name + ' é forte no ' + ks[0].toLowerCase() + ' e fraco no ' + ks[2].toLowerCase() + ': ' + (ks[2] === 'Defesa' ? 'ataca com largura e linha subida.' : ks[2] === 'Ataque' ? 'pressão alta e linha defensiva subida podem sufocá-lo.' : 'joga direto e disputa as segundas bolas.') : 'Equipa equilibrada: mantém a tua estrutura.';
    return { f: f, opp: o, home: f.h === c.id, det: det, form: o.tac.form, ment: MENT[o.tac.ment] ? MENT[o.tac.ment].n : '', keys: sq.slice(0, 3).map(function (p) { return { id: p.id, n: fullName(p), pos: p.pos, ca: det ? Math.round(p.ca + noise()) : null }; }), lines: ks.map(function (k) { return { n: k, v: det ? Math.round(avg[k] + noise()) : null }; }), last: last, weak: ks[2], tip: det ? tip : 'Contrata um analista melhor para teres dicas.', gk: (sq.filter(function (p) { return p.pos === 'GK'; })[0] || {}).ca, me: mine.length ? Math.round(teamLevel(c.rep)) : 0, ab: ab };
  }
  function setSP(hIdx, k, pid) { var c = S.clubs[S.humans[hIdx].club]; c.tac.sp = c.tac.sp || { pen: -1, fk: -1, cor: -1 }; c.tac.sp[k] = pid == null ? -1 : pid; return { ok: true }; }
  function setPI(hIdx, pid, v) { var c = S.clubs[S.humans[hIdx].club]; c.tac.pi = c.tac.pi || {}; if (!v || v === 'bal') delete c.tac.pi[pid]; else { c.tac.pi[pid] = v; msMark(S.humans[hIdx], 'pi'); dmMark(S.humans[hIdx], 'pi'); } return { ok: true }; }
  // ---------- contas do clube e empréstimos ----------
  var LED_CATS = [['tv', 'Televisão e patrocínios', 1], ['gate', 'Bilheteira', 1], ['prize', 'Prémios e bónus', 1], ['sales', 'Vendas de jogadores', 1], ['wages', 'Salários', 0], ['staff', 'Equipa técnica', 0], ['coach', 'Salário do treinador', 0], ['upkeep', 'Instalações', 0], ['buys', 'Compras e contratos', 0], ['other', 'Outros', 0]];
  function led(c, cat, amt) { if (!c || c.human < 0 || !amt) return; c.led = c.led || { s: {}, m: {}, hist: [], tot: 0, snap: c.bal }; c.led.s[cat] = (c.led.s[cat] || 0) + amt; c.led.m[cat] = (c.led.m[cat] || 0) + amt; c.led.tot += amt; }
  function ledMonth() {
    S.clubs.forEach(function (c) { if (c.human < 0) return; if (!c.led) c.led = { s: {}, m: {}, hist: [], tot: 0, snap: c.bal }; var un = (c.bal - c.led.snap) - c.led.tot; c.led.tot = 0; c.led.snap = c.bal; if (Math.abs(un) > 1) { c.led.s.other = (c.led.s.other || 0) + un; c.led.m.other = (c.led.m.other || 0) + un; } if (S.week % 4 === 0) { c.led.hist.unshift({ s: S.season, w: S.week, m: c.led.m }); if (c.led.hist.length > 12) c.led.hist.pop(); c.led.m = {}; } });
  }
  function loanRecall(hIdx, pid) {
    var h = S.humans[hIdx], me = S.clubs[h.club], p = S.players[pid]; if (!p || p.own !== me.id || p.club === me.id) return { ok: false, txt: 'Este jogador não está emprestado por ti.' };
    if (!WINDOW(S.week)) return { ok: false, txt: 'Só podes chamar jogadores de volta com o mercado aberto.' };
    var to = S.clubs[p.club]; if (to.human >= 0) return { ok: false, txt: 'Combina diretamente com o outro treinador.' };
    var sum = loanEnd(p, me);
    cleanLineup(to, pid); moveIdx(p, me.id, p.wy ? 1 : 0); p.own = -1; autoLineup(to); logMkt(p, to, me, 0, 'l');
    msgClub(to.id, 'Empréstimo terminado', fullName(p) + ' regressou ao ' + me.name + '.');
    if (sum) msg(h, 'Regresso de empréstimo: ' + pname(p), '<a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a> voltou do ' + to.name + ': ' + sum + ' Os pontos ficam com ele e já os podes usar nos treinos.');
    return { ok: true, txt: fullName(p) + ' regressou ao clube.' };
  }
  function loansOut(hIdx) { var me = S.humans[hIdx].club; return Object.keys(S.players).map(function (k) { return S.players[k]; }).filter(function (p) { return p.own === me && p.club !== me && p.club >= 0; }); }
  function loanLine(p) {
    var L = p.lnr || { ca: p.ca, ap: 0, g: 0, as: 0, rt: 0, role: 2 }, ap = Math.max(0, (p.ap || 0) - L.ap), g = Math.max(0, (p.g || 0) - L.g), as = Math.max(0, (p.as || 0) - L.as), rt = ap ? ((p.rt || 0) - L.rt) / ap : 0, dq = Math.round((p.ca - L.ca) / 2 * 10) / 10;
    var weeks = Math.max(1, (S.season - (L.s || S.season)) * 52 + S.week - (L.w || S.week)), exp = weeks * 0.75, share = Math.min(1, ap / Math.max(1, exp));
    var v = weeks < 4 && ap < 2 ? ['dim', 'Acabou de chegar'] : share >= 0.6 && rt >= 6.8 ? ['win', 'A brilhar: joga sempre e com boas notas'] : share >= 0.6 ? ['acc', 'Titular, a ganhar rodagem'] : share >= 0.3 ? ['acc', 'Joga às vezes'] : ['loss', 'Joga pouco: considera chamá-lo de volta'];
    var pts = L.pts != null ? L.pts : (p.ypl || []).filter(function (e) { return /^Emprestado/.test(e.t) && (e.s > (L.s || 0) || (e.s === L.s && e.w >= (L.w || 0))); }).reduce(function (t, e) { return t + e.v; }, 0);
    return { ap: ap, g: g, as: as, rt: rt, dq: dq, share: share, v: v, role: LROLE[L.role || 0], pts: Math.round(pts * 10) / 10, pg: L.n || 0, gl: L.gl || [], c: p.club >= 0 && S.clubs[p.club] ? S.clubs[p.club].name : '' };
  }
  function loanReport() {
    if (S.week % 4 !== 2) return;
    S.humans.forEach(function (h, hi) { var L = loansOut(hi); if (!L.length) return; msg(h, '📋 Relatório mensal de empréstimos', L.map(function (p) { var x = loanLine(p); return '<b><a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a></b> · ' + S.clubs[p.club].name + ' (prometido: ' + x.role.toLowerCase() + ')<br>' + x.ap + ' jogo' + (x.ap === 1 ? '' : 's') + ', ' + x.g + ' golo' + (x.g === 1 ? '' : 's') + ', ' + x.as + ' assist.' + (x.ap ? ', nota média ' + x.rt.toFixed(1) : '') + ' · qualidade ' + (x.dq >= 0 ? '+' : '') + x.dq + ' desde que saiu' + ' · <b>+' + x.pts.toFixed(1) + ' pontos de evolução</b>' + (x.pg ? ' (em ' + x.pg + ' jogo' + (x.pg > 1 ? 's' : '') + ')' : '') + '<br><span class="' + x.v[0] + '">' + x.v[1] + '</span>'; }).join('<br><br>')); });
  }
  function youthWeek() {
    var kids = freeKids();
    if (kids.length < 60) for (var i = 0; i < 3; i++) {
      var o = pick(Object.keys(DATA_.countries)), age = ri(15, 18), pa = rnd() < 0.003 ? ri(161, 185) : clamp(Math.round(55 + rnd() * 80), 50, 158);
      var p = newPlayer({ pos: pick(POS), ca: clamp(pa * (0.35 + rnd() * 0.2) + (age - 15) * 3, 25, 110), age: age, pa: pa, origin: rnd() < 0.7 ? o : foreignOrigin(o), club: -1 });
      p.wage = youthWage(p); p.val = valueOf(p);
    }
    if (S.week >= LEAGUE_FIRST && S.week <= LEAGUE_LAST && ritmoDia()) S.humans.forEach(youthMatch);
    if (ritmoDia()) S.humans.forEach(ytourWeek);
  }

  // ---------- mercado: registo, empréstimos, olheiros ----------
  function logMkt(p, from, to, fee, type) {
    S.mkt = S.mkt || [];
    S.mkt.push({ s: S.season, w: S.week, pid: p.id, n: fullName(p), pos: p.pos, age: p.age, ca: p.ca, from: from ? from.name : '—', to: to.name, fee: fee, t: type, hu: ((from && from.human >= 0) || to.human >= 0) ? 1 : 0 });
    if (S.mkt.length > 220) S.mkt.shift();
  }
  function cleanLineup(c, id) { c.tac.xi = c.tac.xi.map(function (x) { return x === id ? -1 : x; }); c.tac.subs = c.tac.subs.filter(function (x) { return x !== id; }); }
  function loanRole(p, c) {
    var same = squad(c.id).filter(function (q) { return q.id !== p.id && (q.pos === p.pos || (p.pos !== 'GK' && secPos(q).indexOf(p.pos) >= 0)) && !q.yth; });
    var better = same.filter(function (q) { return q.ca > p.ca; }).length, need = p.pos === 'GK' ? 1 : /DC|MC|ST/.test(p.pos) ? 2 : 1;
    return better < need ? 0 : better < need + 1 ? 1 : better < need + 3 ? 2 : 3;
  }
  var LROLE = ['Titular', 'Rotação', 'Suplente', 'Pouco utilizado'];
  function loanOpts(hIdx, pid) {
    var h = S.humans[hIdx], own = S.clubs[h.club], p = S.players[pid]; if (!p || (p.yth && escOf(p) < JUN)) return [];
    var cands = S.clubs.filter(function (c) { return c.human < 0 && !c.isB && c.id !== own.id && squad(c.id).length < 32 && teamLevel(c.rep) - 26 <= p.ca && teamLevel(c.rep) + 18 >= p.ca; }); if (!cands.length) return [];
    var o = cands.map(function (c) { return { c: c, role: loanRole(p, c), lvl: teamLevel(c.rep) }; });
    var pickOne = function (f, srt) { var l = o.filter(f).sort(srt); return l[0]; }, out = [], seen = {};
    [pickOne(function (x) { return x.role === 0; }, function (a, b) { return b.lvl - a.lvl; }),
     pickOne(function (x) { return x.role <= 1; }, function (a, b) { return Math.abs(a.lvl - p.ca) - Math.abs(b.lvl - p.ca); }),
     pickOne(function () { return true; }, function (a, b) { return b.lvl - a.lvl; }),
     pickOne(function (x) { return x.role === 0; }, function (a, b) { return a.lvl - b.lvl; })].forEach(function (x) { if (x && !seen[x.c.id]) { seen[x.c.id] = 1; out.push(x); } });
    return out.slice(0, 4).map(function (x) { return { cid: x.c.id, n: x.c.name, lg: S.leagues[x.c.lg] ? S.leagues[x.c.lg].name : '', lvl: Math.round(x.lvl / 2), role: x.role, rn: LROLE[x.role] }; });
  }
  function loanStart(p, b, role) { p.lnr = { s: S.season, w: S.week, c: b.id, ca: p.ca, ap: p.ap || 0, g: p.g || 0, as: p.as || 0, rt: p.rt || 0, role: role, pts: 0, n: 0, gl: [] }; }
  // v73: fim de um empréstimo meu: resumo em p.lnh (ficha) e mensagem com jogos e pontos de evolução
  function loanEnd(p, me, why) {
    if (!(me && me.human >= 0) || !p.lnr) { delete p.lnr; return ''; }
    var x = loanLine(p), from = S.clubs[p.club];
    (p.lnh || (p.lnh = [])).push({ s: (p.lnr.s || S.season), c: x.c, ap: x.ap, g: x.g, as: x.as, rt: Math.round(x.rt * 10) / 10, pts: x.pts, dq: x.dq }); if (p.lnh.length > 6) p.lnh.shift();
    delete p.lnr;
    return x.ap + ' jogo' + (x.ap === 1 ? '' : 's') + ', ' + x.g + ' golo' + (x.g === 1 ? '' : 's') + ', ' + x.as + ' assist.' + (x.ap ? ', nota média ' + x.rt.toFixed(1) : '') + ' e <b>+' + x.pts.toFixed(1) + ' pontos de evolução</b>' + (from ? ' no ' + from.name : '') + '.';
  }
  function loanOut(hIdx, pid, cid) {
    var h = S.humans[hIdx], own = S.clubs[h.club], p = S.players[pid];
    if (!p || p.club !== own.id) return { ok: false, txt: 'Jogador inválido.' };
    if (p.own >= 0) return { ok: false, txt: 'Este jogador já está emprestado.' };
    if (p.yth && escOf(p) < JUN) return { ok: false, txt: 'Só os Juniores (16 a 18 anos) podem ser emprestados. ' + fullName(p) + ' está nos ' + ESC[escOf(p)].n + '.' };
    if (!WINDOW(S.week)) return { ok: false, txt: 'O mercado está fechado.' };
    var cands = S.clubs.filter(function (c) { return c.human < 0 && !c.isB && c.id !== own.id && squad(c.id).length < 32 && teamLevel(c.rep) - 26 <= p.ca && teamLevel(c.rep) + 18 >= p.ca; });
    if (!cands.length) return { ok: false, txt: 'Nenhum clube quer este jogador por empréstimo neste momento.' };
    cands.sort(function (a, b) { return Math.abs(teamLevel(a.rep) - p.ca) - Math.abs(teamLevel(b.rep) - p.ca); });
    var b = cid != null && cands.some(function (x) { return x.id === +cid; }) ? S.clubs[+cid] : pick(cands.slice(0, 12)), wy = p.yth;
    var role = loanRole(p, b);
    cleanLineup(own, pid); moveIdx(p, b.id, 0); p.own = own.id; p.wy = wy ? 1 : 0; p.listed = false; p.mor = 80;
    loanStart(p, b, role);
    autoLineup(b); logMkt(p, own, b, 0, 'l');
    return { ok: true, txt: fullName(p) + ' foi emprestado ao ' + b.name + ' até ao fim da época. Ele paga o salário.' };
  }
  // propostas de empréstimo de clubes da IA por jogadores do clube humano
  function loanClubsFor(p, own) {
    return S.clubs.filter(function (c) { return c.human < 0 && !c.isB && c.id !== own.id && squad(c.id).length < 32 && teamLevel(c.rep) - 26 <= p.ca && teamLevel(c.rep) + 18 >= p.ca; })
      .sort(function (a, b) { return Math.abs(teamLevel(a.rep) - p.ca) - Math.abs(teamLevel(b.rep) - p.ca); }).slice(0, 12);
  }
  // v314: a proposta existe desde o dia 0 da semana, mas a mensagem pode chegar mais tarde (m.k/m.d). Se já foi respondida, expirou ou foi cancelada,
  // a mensagem por chegar sai e a já recebida diz o que aconteceu (saves antigos sem m.loan: casa pelo título e pelo jogador).
  function loanMsgOf(m, r) { return m.loan === r.id || (m.loan == null && /^Proposta de empréstimo/.test(m.t) && String(m.b).indexOf('data-p="' + r.pid + '"') >= 0); }
  function loanMsgNote(h, r, txt) {
    var k = S.season * 100 + S.week, d = h === S.humans[0] ? dayNow() : 0;
    h.msgs = (h.msgs || []).filter(function (m) { return !(loanMsgOf(m, r) && S.humans.length === 1 && m.k === k && m.d > d); });
    (h.msgs || []).forEach(function (m) { if (loanMsgOf(m, r) && String(m.b).indexOf('class="lnote"') < 0) m.b += '<br><b class="lnote">' + txt + '</b>'; });
  }
  // saves antigos: mensagens de proposta cuja proposta já não está aberta passam a dizê-lo (corre ao carregar)
  function loanMsgRepair() {
    S.humans.forEach(function (h) { (h.msgs || []).forEach(function (m) {
      if (!/^Proposta de empréstimo/.test(m.t) || String(m.b).indexOf('class="lnote"') >= 0) return;
      var x = /data-p="(\d+)"/.exec(m.b); if (!x) return;
      if (!(h.loanReqs || []).some(function (r) { return r.st === 'open' && r.pid === +x[1] && (m.loan == null || m.loan === r.id); })) m.b += '<br><b class="lnote">Esta proposta já não está ativa: foi respondida, expirou ou o jogador mudou.</b>';
    }); });
  }
  function loanOffers() {
    S.humans.forEach(function (h) {
      var own = S.clubs[h.club]; h.loanReqs = (h.loanReqs || []).filter(function (r) { var p = S.players[r.pid], ok = r.st === 'open' && nowT() <= r.due && p && p.club === own.id && p.own < 0; if (r.st === 'open' && !ok) loanMsgNote(h, r, nowT() > r.due ? 'Esta proposta expirou: não respondeste a tempo.' : 'Esta proposta foi cancelada: o jogador já não está disponível.'); return ok; });
      if (!WINDOW(S.week) || h.loanReqs.length >= 3 || !featOpen(h, 'transfers')) return; // v315: sem Mercado desbloqueado não há propostas (a mensagem mandava ir a um separador com cadeado)
      var sq = squad(own.id).filter(function (p) { return p.own < 0 && !p.trial && !(p.inj > 0) && !h.loanReqs.some(function (r) { return r.pid === p.id; }); }), ranked = sq.slice().sort(function (a, b) { return b.ca - a.ca; });
      var cand = ranked.filter(function (p, i) { return i >= 11 || (p.age <= 22 && p.ap < Math.max(2, (S.week % 22) * 0.2)); });
      var ys = juniors(own.id).filter(function (p) { return p.age >= 17 && p.own < 0 && !h.loanReqs.some(function (r) { return r.pid === p.id; }); });
      cand = cand.concat(ys); if (!cand.length || rnd() > 0.55) return;
      var tries = 2; while (tries--) {
        var p = pick(cand), cl = loanClubsFor(p, own); if (!cl.length) continue;
        var b = pick(cl), rq = { id: S.nextReq = (S.nextReq || 1) + 1, pid: p.id, cid: b.id, st: 'open', due: nowT() + 2 }; h.loanReqs.push(rq);
        msg(h, 'Proposta de empréstimo: ' + pname(p), 'O <b>' + b.name + '</b> (' + S.leagues[b.lg].name + ') quer <a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a> por empréstimo até ao fim da época. Ele paga o salário todo. Responde em <b>Mercado → Empréstimos</b> nas próximas 2 semanas.', { loan: rq.id });
        break;
      }
    });
  }
  function loanRespond(hIdx, rid, accept) {
    var h = S.humans[hIdx], own = S.clubs[h.club], r = (h.loanReqs || []).filter(function (x) { return x.id === rid && x.st === 'open'; })[0];
    if (!r) return { ok: false, txt: 'Esta proposta já não está disponível.' };
    var p = S.players[r.pid], b = S.clubs[r.cid];
    if (!accept) { r.st = 'rej'; loanMsgNote(h, r, 'Recusaste esta proposta.'); h.loanReqs = h.loanReqs.filter(function (x) { return x.st === 'open'; }); return { ok: true, txt: 'Recusaste o pedido do ' + b.name + '.' }; }
    if (!p || p.club !== own.id || p.own >= 0) { r.st = 'void'; loanMsgNote(h, r, 'Esta proposta foi cancelada: o jogador já não está disponível.'); return { ok: false, txt: 'O jogador já não está disponível.' }; }
    if (!WINDOW(S.week)) return { ok: false, txt: 'O mercado está fechado.' };
    if (squad(b.id).length >= 34) { r.st = 'void'; loanMsgNote(h, r, 'Esta proposta foi cancelada: o ' + b.name + ' já não tem espaço no plantel.'); return { ok: false, txt: 'O ' + b.name + ' já não tem espaço no plantel.' }; }
    var wy = p.yth, role = loanRole(p, b); cleanLineup(own, p.id); moveIdx(p, b.id, 0); p.own = own.id; p.wy = wy ? 1 : 0; p.listed = false; p.mor = 80; loanStart(p, b, role); autoLineup(b); logMkt(p, own, b, 0, 'l'); r.st = 'done'; loanMsgNote(h, r, 'Aceitaste: ' + fullName(p) + ' foi emprestado ao ' + b.name + '.');
    h.loanReqs = h.loanReqs.filter(function (x) { return x.st === 'open'; });
    return { ok: true, txt: fullName(p) + ' vai emprestado ao ' + b.name + ' até ao fim da época. Eles pagam o salário.' };
  }
  function loanCheck(h, p) {
    var me = S.clubs[h.club];
    if (!WINDOW(S.week)) return 'O mercado está fechado.';
    if (!p || p.club < 0 || p.yth) return 'Este jogador não está disponível para empréstimo.';
    var o = S.clubs[p.club]; if (o.human >= 0) return 'Combina diretamente com o treinador (proposta de compra).';
    if (o.id === me.id) return 'Este jogador já é teu.';
    if (p.own >= 0) return 'Este jogador já está emprestado.';
    var rank = squad(o.id).slice().sort(function (a, b) { return b.ca - a.ca; }).indexOf(p);
    if (!(rank >= 9 || (p.age <= 21 && rank >= 5))) return 'O ' + o.name + ' não empresta um jogador tão importante.';
    if (p.ca > teamLevel(me.rep) + 14) return fullName(p) + ' prefere um clube de maior estatuto.';
    if (squad(me.id).length >= 30) return 'O plantel está cheio (máx. 30).';
    return '';
  }
  function loanIn(hIdx, pid) {
    var h = S.humans[hIdx], me = S.clubs[h.club], p = S.players[pid];
    var why = loanCheck(h, p); if (why) return { ok: false, txt: why };
    var o = S.clubs[p.club];
    cleanLineup(o, pid); moveIdx(p, me.id, 0); p.own = o.id; p.wy = 0; p.mor = 75; autoLineup(o); logMkt(p, o, me, 0, 'l');
    return { ok: true, txt: fullName(p) + ' chega por empréstimo do ' + o.name + ' até ao fim da época. Pagas o salário (' + money(p.wage) + '/sem.).' };
  }
  function returnLoans() {
    Object.keys(S.players).forEach(function (k) {
      var p = S.players[k]; if (!(p.own >= 0)) return;
      if (p.club < 0) { p.own = -1; return; }
      var from = S.clubs[p.club], to = S.clubs[p.own], sum = loanEnd(p, to);
      if (p.ap) p.lnc = from.name; // v73: a carreira desta época fica com o clube onde jogou emprestado
      cleanLineup(from, p.id); moveIdx(p, to.id, p.wy); p.own = -1;
      if (to.human >= 0) msg(S.humans[to.human], 'Regresso de empréstimo: ' + pname(p), '<a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a> voltou do ' + from.name + ': ' + (sum || p.ap + ' jogos, ' + p.g + ' golos.') + (sum ? ' Os pontos ficam com ele e já os podes usar nos treinos.' : ''));
      if (from.human >= 0) msg(S.humans[from.human], 'Fim de empréstimo: ' + pname(p), fullName(p) + ' regressou ao ' + to.name + '.');
    });
  }
  function scoutWeek(only) {
    S.humans.forEach(function (h, hi) {
      if (only == null ? S.week % (S.ritmo2 ? 4 : 2) : hi !== only) return;
      var c = S.clubs[h.club], f = h.scout || {}, n = 1 + Math.floor((c.sc || 5) / 7), lvl = teamLevel(c.rep), young = f.maxAge && f.maxAge <= 21, cand = [];
      for (var k in S.players) {
        var p = S.players[k];
        if (p.club === c.id || (p.own >= 0 && S.clubs[p.club] && S.clubs[p.club].human >= 0)) continue;
        if (h.seen.indexOf(p.id) >= 0) continue;
        if (f.cn && (p.club >= 0 ? S.clubs[p.club].c !== f.cn : p.nat !== f.cn)) continue;
        if (f.pos && p.pos !== f.pos) continue;
        if (f.maxAge && p.age > f.maxAge) continue;
        if (p.club >= 0 && S.clubs[p.club].human >= 0) continue;
        var sc = young ? starsPA(p, c.id) * 12 + Math.min(10, p.pa - p.ca) / 2 - Math.max(0, p.val - budget(c)) / Math.max(1, budget(c)) * 6 : -Math.abs(p.ca - (lvl + 8)) - Math.max(0, p.val - budget(c) * 1.5) / Math.max(1, budget(c)) * 5;
        if (!young && (p.yth || p.age > 34)) continue;
        cand.push({ p: p, s: sc + rnd() * 5 });
      }
      cand.sort(function (a, b) { return b.s - a.s; });
      var pick3 = cand.slice(0, n + 1).map(function (x) { return x.p; });
      if (!pick3.length) return;
      pick3.forEach(function (p) { h.seen.push(p.id); }); if (h.seen.length > 60) h.seen = h.seen.slice(-60);
      msg(h, 'Relatório dos olheiros (' + pick3.length + ')', 'Os olheiros do <b>' + c.name + '</b> (nível ' + (c.sc || 5) + ') recomendam:<br>' + pick3.map(function (p) {
        return '• <a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a> – ' + POS_PT[p.pos] + ', ' + p.age + ' anos, ' + (p.club >= 0 ? S.clubs[p.club].name : 'livre') + ', qualidade ' + Math.round(p.ca / 2) + ', potencial ' + '★'.repeat(Math.floor(starsPA(p, c.id))) + (starsPA(p, c.id) % 1 ? '½' : '') + ', valor ' + money(p.val);
      }).join('<br>') + '<br><br><span class="dim">Ajusta o foco em Transferências → Olheiros. Melhores olheiros dão relatórios mais certeiros.</span>');
    });
  }
  function scoutNow(hIdx) {
    var c = S.clubs[S.humans[hIdx].club], cost = Math.round(upgradeCost(c, 'sc') * 0.08 / 1000) * 1000;
    if (c.bal < cost) return { ok: false, txt: 'Não tens dinheiro (' + money(cost) + ').' };
    c.bal -= cost; scoutWeek(hIdx); return { ok: true, txt: 'Relatório extra pedido (' + money(cost) + '). Está nas Mensagens.' };
  }
  function watchAlerts() {
    S.humans.forEach(function (h) {
      (h.watch || []).forEach(function (pid) {
        var p = S.players[pid]; if (!p) return;
        var key = (p.club < 0 ? 'F' : '') + (p.listed ? 'L' : '') + (p.club >= 0 && p.cy <= S.season ? 'E' : '');
        if (h.ws[pid] === undefined) { h.ws[pid] = key; return; }
        if (h.ws[pid] === key) return;
        h.ws[pid] = key;
        var lnk = '<a data-act="player" data-p="' + p.id + '">' + fullName(p) + '</a>';
        if (key.indexOf('F') >= 0) msg(h, 'Observado: ' + pname(p) + ' está livre!', lnk + ' ficou sem clube. Podes contratá-lo sem pagar transferência.', { obs: [p.id, 'F'] });
        else if (key.indexOf('L') >= 0) msg(h, 'Observado: ' + pname(p) + ' à venda', lnk + ' foi colocado na lista de transferências do ' + S.clubs[p.club].name + '. O preço desceu.', { obs: [p.id, 'L'] });
        else if (key.indexOf('E') >= 0) msg(h, 'Observado: contrato a terminar', lnk + ' está no último ano de contrato. Pode sair mais barato.', { obs: [p.id, 'E'] });
      });
    });
  }
  function rumours() {
    S.humans.forEach(function (h) {
      if (rnd() > 0.3) return;
      var my = S.clubs[h.club], sq = squad(h.club).slice().sort(function (a, b) { return b.val - a.val; }).slice(0, 6); if (!sq.length) return;
      var p = pick(sq), buyers = S.clubs.filter(function (c) { return c.human < 0 && !c.isB && c.rep >= my.rep && teamLevel(c.rep) - 8 < p.ca; }); if (!buyers.length) return;
      var b = pick(buyers);
      msg(h, 'Rumor: ' + b.name + ' quer ' + pname(p), 'Segundo a imprensa, o <b>' + b.name + '</b> está atento a ' + fullName(p) + '. Pode haver proposta nos próximos dias.');
      p.mor = Math.max(40, p.mor - 4);
      if (rnd() < 0.5 && b.bal > p.val) {
        var T = aiOfferT(p, b), o = newOffer(b.id, h.club, p.id, T, 'from'); o.max = Math.round(costForBuyer(p, b, T) * (1.08 + rnd() * 0.3));
        msg(h, 'Proposta do ' + b.name, 'O <b>' + b.name + '</b> avançou: ' + describeT(T) + ' por ' + fullName(p) + '.', { offer: o.id });
      }
    });
  }
  function deadlineNews() {
    var from = S.week === WIN_S[1] ? WIN_S[0] : WIN_W[0];
    var top = (S.mkt || []).filter(function (m) { return m.s === S.season && m.w >= from && m.t === 't'; }).sort(function (a, b) { return b.fee - a.fee; }).slice(0, 5);
    newsAll('Dia limite do mercado!', 'O mercado fecha hoje. ' + (top.length ? 'Maiores negócios: ' + top.map(function (m) { return '<b>' + m.n + '</b> (' + m.from + ' → ' + m.to + ', ' + money(m.fee) + ')'; }).join('; ') + '.' : 'Foi um mercado calmo.'));
  }
  function freeAgents() { var out = []; for (var k in S.players) if (S.players[k].club < 0) out.push(S.players[k]); return out; }

  // ---------- transferências ----------
  function askingPrice(p) {
    var c = S.clubs[p.club]; if (!c) return 0;
    var sq = squad(c.id).slice().sort(function (a, b) { return b.ca - a.ca; });
    var rank = sq.indexOf(p);
    if (p.yth) rank = 99;
    var f = rank < 5 ? 1.5 : rank < 11 ? 1.25 : rank < 18 ? 1.05 : 0.85;
    if (p.listed) f *= 0.8;
    if (p.cy - S.season <= 0) f *= 0.6;
    return Math.round(p.val * f / 1000) * 1000;
  }
  // v118: uma estrela (15+ pontos acima do nível do clube) de um clube pequeno não pede o salário de mercado na renovação: pede o que o clube aguenta (30% da TV semanal, nunca menos do que o salário atual +5%)
  function starCap(p, c, mkt) { if (!c || p.club !== c.id || p.yth || p.ca < teamLevel(c.rep) + 15) return mkt; return Math.min(mkt, Math.max(Math.round(p.wage * 1.05 / 50) * 50, Math.round(c.tv * 0.3 / 50) * 50)); }
  function wageDemand(p, toClub, yth) {
    if (yth) return youthWage(p);
    var base = wageFor(p.ca, p.age), c = S.clubs[toClub];
    var f = 1.1 + (p.club >= 0 && S.clubs[p.club].rep > c.rep ? (S.clubs[p.club].rep - c.rep) / 40 : 0);
    var ag = 1 + (agentOf(p).g - 10) * 0.012;
    return starCap(p, c, Math.max(p.wage * (p.club >= 0 ? 1.1 : 0.9), Math.round(base * f * ag / 50) * 50));
  }
  function willJoin(p, toClub) {
    var c = S.clubs[toClub], from = p.club >= 0 ? S.clubs[p.club] : null;
    // v114: decisão estável (não sorteada a cada pedido): a barra e a resposta do clube dão sempre o mesmo resultado na mesma semana
    var h1 = ((p.id * 2654435761 + toClub * 40503 + S.season * 977 + S.week * 131) >>> 0) % 1000 / 1000, h2 = ((p.id * 1103515245 + toClub * 12345 + S.season * 31 + S.week * 7 + 99) >>> 0) % 1000 / 1000;
    if (appealGap(p, c) > 14 && h1 < 0.85) return false;
    if (!from) return true;
    if (c.rep >= from.rep - 6) return true;
    return p.ca < teamLevel(c.rep) + 5 || h2 < 0.25;
  }
  function makeOffer(hIdx, pid, fee) {
    // devolve {ok, txt}
    var h = S.humans[hIdx], buyer = S.clubs[h.club], p = S.players[pid];
    if (p.sched) return { ok: false, txt: 'Este jogador já tem uma transferência acordada para a reabertura do mercado.' };
    if (p.pos === 'GK' && p.club >= 0 && S.clubs[p.club].human < 0 && squad(p.club).filter(function (q) { return q.pos === 'GK'; }).length <= 2) return { ok: false, txt: 'O ' + S.clubs[p.club].name + ' precisa dos seus guarda-redes e não vende este.' };
    if (onTrial(p)) return { ok: false, txt: fullName(p) + ' está à experiência e só pode receber propostas depois de ela terminar.' };
    if (p.club === buyer.id) return { ok: false, txt: 'Este jogador já é teu.' };
    if (fee > buyer.bal) return { ok: false, txt: 'Não tens dinheiro suficiente.' };
    if (p.club < 0) return { ok: false, txt: 'Jogador livre: usa "Contratar".' };
    var seller = S.clubs[p.club];
    if (seller.human >= 0) {
      if (S.offers.some(function (o) { return o.pid === pid && o.from === buyer.id && o.st === 'pend'; })) return { ok: false, txt: 'Já tens uma proposta pendente por este jogador.' };
      var o = { id: S.nextOid++, pid: pid, from: buyer.id, to: seller.id, fee: fee, st: 'pend', w: S.week };
      S.offers.push(o);
      msg(S.humans[seller.human], 'Proposta de ' + h.name + ' (' + buyer.name + ')', h.name + ' oferece <b>' + money(fee) + '</b> por ' + fullName(p) + '.', { offer: o.id });
      return { ok: true, txt: 'Proposta enviada a ' + S.humans[seller.human].name + '. Vai ter resposta quando for a vez dele.' };
    }
    if (!willJoin(p, buyer.id)) return { ok: false, txt: fullName(p) + ' não está interessado em mudar-se para o ' + buyer.name + '.' };
    var ask = askingPrice(p);
    if (fee >= ask) return { ok: true, accepted: true, txt: 'O ' + seller.name + ' aceitou a proposta! Agora negocia o contrato.', wage: wageDemand(p, buyer.id) };
    if (fee >= ask * 0.85) return { ok: false, counter: ask, txt: 'O ' + seller.name + ' recusou, mas aceitaria ' + money(ask) + '.' };
    return { ok: false, txt: 'O ' + seller.name + ' recusou a proposta. Está muito abaixo do valor que pedem.' };
  }
  // v54: um jogador contratado não pode ser vendido durante 1 ano (uma época de jogo, SELL_LOCK semanas)
  var SELL_LOCK = SEASON_WEEKS;
  function joinMark(p, to, quiet) {
    if (!to || to.human < 0) { delete p.jn; return; }
    p.jn = { s: S.season, w: S.week, c: to.id };
    if (!quiet) { var h = S.humans[to.human]; h.sgq = h.sgq || []; if (h.sgq.indexOf(p.id) < 0) h.sgq.push(p.id); if (h.sgq.length > 6) h.sgq.shift(); }
  }
  function sellLock(p) {
    if (!p || !p.jn || p.club < 0 || p.jn.c !== p.club || S.clubs[p.club].human < 0) return 0;
    var el = (S.season - p.jn.s) * SEASON_WEEKS + (S.week - p.jn.w);
    return Math.max(0, SELL_LOCK - el);
  }
  function sellLockTxt(p) { var n = sellLock(p); return n ? fullName(p) + ' chegou há menos de um ano e só pode ser vendido daqui a ' + n + ' semana' + (n > 1 ? 's' : '') + '.' : ''; }
  function sgTake(hIdx) { var h = S.humans[hIdx]; if (!h || !h.sgq || !h.sgq.length) return null; var id = h.sgq.shift(); return S.players[id] && S.players[id].club === h.club ? id : sgTake(hIdx); }
  function completeTransfer(pid, toClub, fee, wage, years, yth) {
    var p = S.players[pid], from = p.club >= 0 ? S.clubs[p.club] : null, to = S.clubs[toClub];
    if (from) { led(from, 'sales', fee); from.bal += fee; from.tac.xi = from.tac.xi.map(function (x) { return x === pid ? -1 : x; }); from.tac.subs = from.tac.subs.filter(function (x) { return x !== pid; }); }
    to.bal -= fee; led(to, 'buys', -fee);
    if (p.so && fee > 0 && S.clubs[p.so.c] && p.so.c !== toClub) { var cut = Math.round(fee * p.so.pct / 100), sc_ = S.clubs[p.so.c]; sc_.bal += cut; if (from) from.bal -= cut; msgClub(sc_.id, 'Venda futura: ' + pname(p), 'Recebes ' + money(cut) + ' (' + p.so.pct + '%) da transferência de ' + fullName(p) + ' para o ' + to.name + '.'); }
    p.so = null; if (from) clearContract(p);
    logMkt(p, from, to, fee, fee > 0 ? 't' : 'f');
    moveIdx(p, toClub, yth ? 1 : 0); if (yth) { var pe = escPlace(to, p.age); p.esc = pe == null ? JUN : pe; } else delete p.esc;
    p.trial = null; p.pros = null; p.wage = wage; p.cy = S.season + RT() * years; p.listed = false; p.mor = 80;
    p.val = valueOf(p); joinMark(p, to);
    if (to.human >= 0 && !from && fee === 0 && !yth) { msMark(S.humans[to.human], 'free'); dmMark(S.humans[to.human], 'free'); }
    if (from && from.human >= 0 && fee > 0) msg(S.humans[from.human], pname(p) + ' vendido', fullName(p) + ' foi vendido ao ' + to.name + ' por ' + money(fee) + '.');
    if (from && from.human < 0) autoLineup(from);
    if (fee >= 25e6) newsAll('Transferência milionária!', fullName(p) + ' troca o ' + (from ? from.name : 'desemprego') + ' pelo ' + to.name + ' por ' + money(fee) + '.');
    return p;
  }
  function contractOK(p, wage, toClub) { return wage >= wageDemand(p, toClub) * 0.95; }
  // v298: com 1 treinador, as mensagens do fim da semana chegam espalhadas pelos dias (m.k/m.d), mas a proposta já está nos Negócios desde o dia 0.
  // Se a respondeste antes de a mensagem «chegar», ela deixa de existir (antes aparecia depois, a dizer que já estava recusada).
  function dropUnseenOfferMsgs(oid) {
    if (S.humans.length !== 1) return; var h = S.humans[0], k = S.season * 100 + S.week, d = dayNow();
    if (h.msgs) h.msgs = h.msgs.filter(function (m) { return !(m.offer === oid && m.k === k && m.d > d); });
  }
  function respondOffer(oid, accept) {
    dropUnseenOfferMsgs(oid);
    var o = S.offers.filter(function (x) { return x.id === oid; })[0]; if (!o || o.st !== 'pend') return 'Esta proposta já não está ativa.';
    var p = S.players[o.pid], buyer = S.clubs[o.from];
    if (!p || p.club !== o.to) { o.st = 'void'; return 'O jogador já não está no clube.'; }
    if (!accept) { o.st = 'rej'; if (buyer.human >= 0) msg(S.humans[buyer.human], 'Proposta recusada', 'A tua proposta de ' + money(o.fee) + ' por ' + fullName(p) + ' foi recusada.'); return 'Proposta recusada.'; }
    if (buyer.bal < o.fee) { o.st = 'void'; return 'O comprador já não tem dinheiro para esta proposta.'; }
    if (p.sched) return 'Este jogador já tem uma transferência acordada.';
    if (sellLock(p)) { o.st = 'void'; return sellLockTxt(p); }
    if (!WINDOW(S.week)) { scheduleDeal(o, null, true); return 'Venda acordada! Com o mercado fechado, ' + fullName(p) + ' só sai na ' + nextOpen().txt + '.'; }
    o.st = 'acc';
    completeTransfer(p.id, buyer.id, o.fee, wageDemand(p, buyer.id), ri(2, 4));
    if (buyer.human >= 0) msg(S.humans[buyer.human], 'Proposta aceite!', 'A tua proposta de ' + money(o.fee) + ' foi aceite. ' + fullName(p) + ' é teu jogador!');
    return 'Venda concluída! Recebeste ' + money(o.fee) + '.';
  }
  function expireOffers() {
    var t = nowT();
    S.offers.forEach(function (o) {
      if (o.st === 'pend') { var limit = o.by === 'from' && S.clubs[o.from].human < 0 ? 4 : 3; if (t - (o.t || t) >= limit) o.st = 'exp'; }
      else if (o.st === 'agreed' && t - (o.t || t) >= 3) { o.st = 'exp'; msgClub(o.from, 'Negócio caiu', 'O prazo para fechar o contrato de ' + (S.players[o.pid] ? fullName(S.players[o.pid]) : 'jogador') + ' passou.'); }
    });
    if (S.offers.length > 200) S.offers = S.offers.filter(function (o) { return o.st === 'pend' || o.st === 'agreed' || o.st === 'sched'; });
  }
  function aiBids(closed) {
    S.humans.forEach(function (h) {
      if (!featOpen(h, 'transfers') || rnd() > (closed ? 0.1 : 0.35)) return;
      var sq = squad(h.club).filter(function (p) { return p.age < 31 && !p.sched && !onTrial(p) && !sellLock(p); });
      if (!sq.length) return;
      var p = rnd() < 0.5 ? pick(sq.filter(function (x) { return x.listed; }).concat(sq)) : pick(sq);
      var my = S.clubs[h.club];
      var buyers = S.clubs.filter(function (c) { return c.human < 0 && !c.isB && c.rep >= my.rep - 5 && teamLevel(c.rep) - 10 < p.ca && c.bal > p.val * 0.9; });
      if (!buyers.length) return;
      var b = pick(buyers), T = aiOfferT(p, b);
      if (T.fee / T.pay > b.bal) return;
      var o = newOffer(b.id, h.club, p.id, T, 'from'); o.max = Math.round(costForBuyer(p, b, T) * (1.08 + rnd() * 0.3));
      msg(h, 'Proposta do ' + b.name, 'O <b>' + b.name + '</b> oferece ' + describeT(T) + ' por ' + fullName(p) + ' (' + POS_PT[p.pos] + ', valor ' + money(p.val) + ').', { offer: o.id });
    });
    listedBids(closed);
  }
  // v54: jogadores na lista de transferências recebem mais propostas (cada um tem a sua hipótese por semana)
  var LB_OPEN = 0.25, LB_CLOSED = 0.08, LB_MAX = 3;
  function listedBids(closed) {
    S.humans.forEach(function (h) {
      if (!featOpen(h, 'transfers')) return;
      var my = S.clubs[h.club], n = 0;
      var L = shuffle(squad(h.club).filter(function (p) { return p.listed && !p.yth && p.age < 34 && !p.sched && !onTrial(p) && !sellLock(p); }));
      L.forEach(function (p) {
        if (n >= LB_MAX || rnd() > (closed ? LB_CLOSED : LB_OPEN)) return;
        var pend = S.offers.filter(function (x) { return x.pid === p.id && x.st === 'pend' && x.by === 'from'; });
        if (pend.length >= 2) return;
        var lv = p.ca + (p.age >= 30 ? 8 : 0);
        var buyers = S.clubs.filter(function (c) { return c.human < 0 && !c.isB && c.id !== my.id && c.rep >= my.rep - 15 && teamLevel(c.rep) - 14 < lv && teamLevel(c.rep) + 25 > p.ca && c.bal > p.val * 0.75 && !pend.some(function (x) { return x.from === c.id; }); });
        if (!buyers.length) return;
        var b = pick(buyers), T = aiOfferT(p, b);
        if (p.age >= 30) T.fee = Math.round(T.fee * 0.9 / 1e4) * 1e4;
        if (T.fee <= 0 || T.fee / T.pay > b.bal) return;
        var o = newOffer(b.id, h.club, p.id, T, 'from'); o.max = Math.round(costForBuyer(p, b, T) * (1.05 + rnd() * 0.25)); n++;
        msg(h, 'Proposta do ' + b.name, 'O <b>' + b.name + '</b> viu ' + fullName(p) + ' na lista de transferências e oferece ' + describeT(T) + ' (' + POS_PT[p.pos] + ', valor ' + money(p.val) + ').', { offer: o.id });
      });
    });
  }
  function aiTransfers() {
    var buyers = shuffle(S.clubs.filter(function (c) { return c.human < 0 && !c.isB; })).slice(0, Math.round(22 * WIN_AI));
    var all = Object.keys(S.players).map(function (k) { return S.players[k]; }).filter(function (p) { return !p.sched && !onTrial(p); });
    buyers.forEach(function (c) {
      var sq = squad(c.id); if (sq.length >= 26) return; // v125: plantéis da IA até 26
      var slots = FORMATIONS[c.tac.form];
      // posição mais fraca no onze
      var worst = null, wv = 1e9;
      c.tac.xi.forEach(function (id, i) { var p = S.players[id]; var v = p ? eff(p, slots[i]) : 0; if (v < wv) { wv = v; worst = slots[i]; } });
      if (!worst) return;
      var cands = [];
      for (var i = 0; i < 400; i++) {
        var p = all[Math.floor(rnd() * all.length)];
        if (!p || p.yth || p.own >= 0 || p.pos !== worst || p.club === c.id || p.ca <= wv + 3 || p.age > 31) continue;
        if (p.club >= 0) { var s = S.clubs[p.club]; if (s.human >= 0 || s.rep > c.rep + 4 || s.isB && s.parent === c.id) continue; }
        cands.push(p);
      }
      cands.sort(function (a, b) { return b.ca - a.ca; });
      for (var j = 0; j < cands.length; j++) {
        var q = cands[j], fee = q.club >= 0 ? askingPrice(q) : 0;
        if (fee <= c.bal * 0.5 && q.ca < teamLevel(c.rep) + (q.club < 0 ? 45 : 25) && (q.club >= 0 || wageDemand(q, c.id) * 52 <= c.bal * 0.3)) {
          var from = q.club >= 0 ? S.clubs[q.club] : null;
          completeTransfer(q.id, c.id, fee, wageDemand(q, c.id), ri(2, 4));
          autoLineup(c);
          // humanos interessados no jogador? notícias de transferências relevantes
          if (fee >= 8e6) S.humans.forEach(function (h) { if (S.clubs[h.club].c === c.c) msg(h, 'Mercado: ' + pname(q) + ' no ' + c.name, fullName(q) + ' trocou o ' + (from ? from.name : 'estatuto de livre') + ' pelo ' + c.name + (fee ? ' por ' + money(fee) : '') + '.'); });
          break;
        }
      }
      // vender excedentes
      if (sq.length > 26) { var x = sq.slice().sort(function (a, b) { return a.ca - b.ca; })[0]; moveIdx(x, -1); }
    });
  }
  // v162: cobrança de Ouro por contratação (só em jogo online com conta; o cliente liga com setSignFee e o servidor cobra em wallets/{uid}, ver functions/loja.js)
  // Preço por classe no momento de assinar. Isento: renovações, subida da academia, jogadores à experiência, empréstimos, trocas entre humanos, caixas/prémios, IA.
  var SIGN_GOLD = [5, 40, 80, 200], SIGN_FREE_MAX = 8, SIGN_PAID_MAX = 4, MIN_SQUAD = 16, SIGN_HIDDEN = 15, SIGNFEE = false, SIGNHID = false;
  function setSignFee(on, hid) { SIGNFEE = !!on; SIGNHID = !!hid; } // hid: cobrar também a raridade por descobrir (15 Ouro); desligado até a jurista rever
  // devolve null quando é grátis para sempre (isento) e {cls, gold, emerg, name} quando tem de passar pelo servidor (que decide ficha grátis, teto e emergência)
  function signPricing(hIdx, pid, mode) {
    var h = S.humans[hIdx], p = S.players[pid]; if (!SIGNFEE || !h || !p) return null;
    if (mode !== 'free' && mode !== 'transfer' && mode !== 'prospect') return null;
    if (p.trial || p.own >= 0) return null;
    if (p.club >= 0 && S.clubs[p.club] && S.clubs[p.club].human >= 0) return null; // troca entre humanos
    if (!rarKnown(p, h.club)) { if (!SIGNHID) return null; return { hid: true, cls: null, gold: SIGN_HIDDEN, emerg: false, name: fullName(p), rar: '' }; } // raridade por descobrir: preço fixo, sem ficha, sem revelar a classe
    var cls = Math.min(3, rarOf(p));
    return { cls: cls, gold: SIGN_GOLD[cls], emerg: cls === 0 && squad(h.club).length < MIN_SQUAD, name: fullName(p), rar: RAR[cls].n };
  }
  function signFree(hIdx, pid, wage, years, yth) {
    var h = S.humans[hIdx], c = S.clubs[h.club], p = S.players[pid];
    if (SIGNFEE && signPricing(hIdx, pid, 'free')) return { ok: false, txt: 'Com a cobrança de Ouro ativa, as contratações passam pelo ecrã de contrato.' };
    if (p.club >= 0) return { ok: false, txt: 'Este jogador não está livre.' };
    if (!yth && squad(c.id).length >= 30) return { ok: false, txt: 'O plantel está cheio (máx. 30).' };
    if (yth) { var yw = youthRoom(c, p); if (yw) return { ok: false, txt: yw }; }
    if (!yth && appealGap(p, c) > 30) return { ok: false, txt: fullName(p) + ' é bom demais para o ' + c.name + ' (reputação ' + repOf(c) + ', ' + repLabel(c.rep) + ') e nem quer ouvir a proposta.' };
    if (!yth && appealGap(p, c) > 14 && wage < wageDemand(p, c.id) * 1.6) return { ok: false, txt: fullName(p) + ' acha o ' + c.name + ' pequeno demais para ele (reputação ' + repOf(c) + ', ' + repLabel(c.rep) + '). Só aceitaria um salário muito acima do normal.' };
    if (!yth && !contractOK(p, wage, c.id)) return { ok: false, txt: fullName(p) + ' quer pelo menos ' + money(wageDemand(p, c.id)) + '/semana.' };
    completeTransfer(pid, c.id, 0, yth ? youthWage(p) : wage, years, yth);
    return { ok: true, txt: fullName(p) + ' assinou pelo ' + c.name + '!' };
  }
  function release(pid) {
    var p = S.players[pid], c = S.clubs[p.club];
    var comp = p.trial ? 0 : p.yth ? releaseComp(p) : Math.round(p.wage * 52 * Math.max(0, p.cy - S.season) / RT() * 0.5); p.trial = null;
    c.bal -= comp; c.tac.xi = c.tac.xi.map(function (x) { return x === pid ? -1 : x; }); c.tac.subs = c.tac.subs.filter(function (x) { return x !== pid; });
    delete p.w0; delete p.cy0; moveIdx(p, -1);
    return 'Dispensaste ' + fullName(p) + '. Indemnização paga: ' + money(comp) + '.';
  }
  function renew(pid, wage, years) {
    var p = S.players[pid], c = S.clubs[p.club];
    var want = starCap(p, c, Math.max(p.wage * 1.05, wageFor(p.ca, p.age) * 1.05));
    if (wage < want * 0.95) return { ok: false, txt: fullName(p) + ' quer pelo menos ' + money(Math.round(want / 50) * 50) + '/semana.' };
    p.wage = wage; p.cy = S.season + RT() * years; p.mor = Math.min(100, p.mor + 10); p.val = valueOf(p);
    return { ok: true, txt: fullName(p) + ' renovou até ' + (p.cy + 1) + '.' };
  }
  function renewDemand(p) { return Math.round(starCap(p, S.clubs[p.club], Math.max(p.wage * 1.05, wageFor(p.ca, p.age) * 1.05)) / 50) * 50; }

  // ---------- negociações: clubes e jogadores ----------
  var ROLE_ORD = ['prospect', 'rot', 'first', 'star'], ROLE_PT = { prospect: 'Jovem promessa', rot: 'Rotação', first: 'Titular', star: 'Craque da equipa' };
  var GOALRATE = { GK: 0, DC: 0.03, DL: 0.04, DR: 0.04, HM: 0.04, MC: 0.07, ML: 0.12, MR: 0.12, WL: 0.2, WR: 0.2, AM: 0.2, ST: 0.38 };
  function nowT() { return S.season * 60 + S.week; }
  function roundMoney(v) { return v > 2e6 ? Math.round(v / 1e5) * 1e5 : v > 2e5 ? Math.round(v / 1e4) * 1e4 : v > 2e4 ? Math.round(v / 1e3) * 1e3 : Math.round(v / 100) * 100; }
  function normT(T) {
    T = T || {}; var ad = function (a) { return a && +a.n > 0 && +a.amt > 0 ? { n: Math.round(+a.n), amt: Math.round(+a.amt) } : null; };
    return { fee: Math.max(0, Math.round(+T.fee || 0)), pay: [1, 2, 3].indexOf(+T.pay) >= 0 ? +T.pay : 1, ap: ad(T.ap), gl: ad(T.gl), so: clamp(Math.round(+T.so || 0), 0, 30), swap: (T.swap || []).slice(0, 3).map(Number) };
  }
  function offerT(o) { return normT(o.T || { fee: o.fee }); }
  function pvFee(T) { var v = 0, part = T.fee / T.pay; for (var i = 0; i < T.pay; i++) v += part * Math.pow(0.94, i); return v; }
  function cashNow(T) { return Math.round(T.fee / T.pay); }
  function shareOf(p, club) {
    if (p.yth) return 0.15;
    var sq = squad(club.id).filter(function (x) { return x.id !== p.id; }).concat([p]).sort(function (a, b) { return b.ca - a.ca; }), r = sq.indexOf(p);
    return r < 11 ? 0.85 : r < 16 ? 0.5 : 0.2;
  }
  function addonP(p, buyer, k, kind) {
    var E = 36 * shareOf(p, buyer);
    if (kind === 'ap') return clamp(E / k.n - 0.25, 0.03, 0.95);
    var EG = E * (GOALRATE[p.pos] || 0.05) * clamp(p.ca / teamLevel(buyer.rep), 0.6, 1.5);
    return clamp(EG / k.n - 0.2, 0.03, 0.95);
  }
  function sellOnEV(p, T) { if (!T.so) return 0; var g = p.age <= 23 && p.pa > p.ca + 10 ? 1.7 : p.age <= 27 ? 1.0 : 0.5; return p.val * g * T.so / 100 * 0.55; }
  function addonsEV(p, buyer, T) { return (T.ap ? T.ap.amt * addonP(p, buyer, T.ap, 'ap') * 0.9 : 0) + (T.gl ? T.gl.amt * addonP(p, buyer, T.gl, 'gl') * 0.9 : 0); }
  function swapVal(q, X) { // valor de um jogador para o clube que o recebe
    var sq = squad(X.id).slice().sort(function (a, b) { return b.ca - a.ca; }), r = sq.length ? sq[Math.min(13, sq.length - 1)].ca : 0, top = sq.length ? sq[Math.min(10, sq.length - 1)].ca : 0;
    var f = q.ca >= top ? 1.05 : q.ca >= r ? 0.85 : 0.5; if (q.age >= 32) f *= 0.6; if (q.age <= 20 && q.pa > q.ca + 12) f = Math.max(f, 0.8);
    return Math.max(0, q.val * f - q.wage * 25);
  }
  function swapCost(q, X) { var sq = squad(X.id).slice().sort(function (a, b) { return b.ca - a.ca; }), r = sq.indexOf(q); return q.val * (r < 11 ? 1.15 : r < 18 ? 0.95 : 0.7); }
  function dealAsk(p, buyer) {
    var seller = S.clubs[p.club], D = askingPrice(p), same = squad(seller.id).filter(function (x) { return x.pos === p.pos && x !== p; }).length;
    if (same < 2) D *= 1.15;
    if (seller.lg === buyer.lg) D *= 1.06;
    D *= 1 + (((p.id * 31 + S.season * 17) % 9) - 4) / 100;
    return Math.max(1000, Math.round(D));
  }
  function valueForSeller(p, buyer, T) {
    var seller = S.clubs[p.club], v = pvFee(T) + addonsEV(p, buyer, T) + sellOnEV(p, T);
    T.swap.forEach(function (id) { var q = S.players[id]; if (q && q.club === buyer.id) v += swapVal(q, seller); });
    return v;
  }
  function costForBuyer(p, buyer, T) {
    var v = pvFee(T) + addonsEV(p, buyer, T) + sellOnEV(p, T);
    T.swap.forEach(function (id) { var q = S.players[id]; if (q && q.club === buyer.id) v += swapCost(q, buyer); });
    return v;
  }
  // v114: a MESMA regra da barra e da decisão do clube (dealPropose usa isto): cláusula de rescisão paga, vontade do jogador, plantel mínimo
  function dealVerdict(p, buyer, T, h) {
    var D = dealAsk(p, buyer), V = valueForSeller(p, buyer, T), r = V / D;
    if (p.rc > 0 && T.fee >= p.rc && T.pay === 1) r = Math.max(r, 1);
    var gold = !!(h && invOf(h).gold > 0 && !goldWhy(p, buyer)), block = '', seller = S.clubs[p.club];
    if (squad(seller.id).length - 1 + T.swap.length < 16) block = 'O ' + seller.name + ' não pode ficar com menos de 16 jogadores.';
    else if (seller.human < 0 && !gold && !willJoin(p, buyer.id)) block = fullName(p) + ' não quer mudar-se para o ' + buyer.name + '.';
    return { D: D, V: V, r: r, block: block, gold: gold };
  }
  function dealMeter(pid, hIdx, T0) {
    var p = S.players[pid], buyer = S.clubs[S.humans[hIdx].club], T = normT(T0);
    if (!p || p.club < 0) return null;
    var vd = dealVerdict(p, buyer, T, S.humans[hIdx]), D = vd.D, r = vd.r;
    var swapIn = 0; T.swap.forEach(function (id) { var q = S.players[id]; if (q) swapIn += swapVal(q, S.clubs[p.club]); });
    return { r: r, ok: r >= 1 && !vd.block, block: vd.block, label: vd.block ? 'Não aceitam' : r >= 1 ? 'Aceitam' : r >= 0.9 ? 'Quase lá' : r >= 0.72 ? 'Abaixo do pedido' : 'Insultuoso', cashNow: cashNow(T), deferred: T.fee - cashNow(T), addons: (T.ap ? T.ap.amt : 0) + (T.gl ? T.gl.amt : 0), swapIn: swapIn, so: T.so, unit: D };
  }
  function dealHint(pid, hIdx) {
    var p = S.players[pid], buyer = S.clubs[S.humans[hIdx].club], D = dealAsk(p, buyer), sc = S.clubs[buyer.id].sc || 5, e = (0.28 - sc * 0.012);
    var n = (((p.id * 53 + S.season) % 21) - 10) / 100 * e * 2;
    return { lo: roundMoney(D * (0.9 + n - e / 2)), hi: roundMoney(D * (1.0 + n + e / 2)) };
  }
  function negKey(h, pid) { return h + ':' + pid; }
  function coolOf(key) { S.neg = S.neg || {}; var n = S.neg[key]; return n && n.until > nowT() ? n.until - nowT() : 0; }
  function breakOff(key, weeks) { S.neg = S.neg || {}; S.neg[key] = { until: nowT() + weeks }; }
  function onTrial(p) { return !!(p && p.trial && nowT() < p.trial.end); }
  function dealCheck(p, buyer, T, human) {
    if (!p || p.club < 0) return 'Jogador inválido.';
    if (p.club === buyer.id) return 'Este jogador já é teu.';
    if (p.sched) return 'Este jogador já tem uma transferência acordada para a reabertura do mercado.';
    if (p.pos === 'GK' && S.clubs[p.club].human < 0 && squad(p.club).filter(function (q) { return q.pos === 'GK'; }).length <= 2) return 'O ' + S.clubs[p.club].name + ' precisa dos seus guarda-redes e não vende este.';
    if (sellLock(p)) return sellLockTxt(p);
    if (onTrial(p)) return fullName(p) + ' está à experiência no ' + S.clubs[p.trial.c].name + ' e só pode receber propostas depois de a experiência terminar.';
    var cn = cashNow(T); if (cn > buyer.bal) return 'Não tens dinheiro para pagar ' + money(cn) + ' agora.';
    for (var i = 0; i < T.swap.length; i++) { var q = S.players[T.swap[i]]; if (!q || q.club !== buyer.id || q.yth) return 'Uma das trocas já não é possível.'; if (sellLock(q)) return sellLockTxt(q); }
    if (squad(buyer.id).length + 1 - T.swap.length > 30) return 'O plantel ficaria acima de 30 jogadores.';
    return '';
  }
  function counterForSeller(p, buyer, T, D) {
    var seller = S.clubs[p.club], C = normT(JSON.parse(JSON.stringify(T))), V = valueForSeller(p, buyer, C), short = D * 1.01 - V, note = '', pick_ = rnd();
    if (short <= 0) return { T: C, note: '' };
    var hum = buyer.human >= 0;
    if (pick_ < 0.28 && hum) { // pede um jogador
      var cand = squad(buyer.id).filter(function (q) { return C.swap.indexOf(q.id) < 0 && !q.yth; }).map(function (q) { return { q: q, v: swapVal(q, seller) }; })
        .filter(function (x) { return x.v >= short * 0.5 && x.v <= short * 1.6 + 1e5; }).sort(function (a, b) { return Math.abs(a.v - short) - Math.abs(b.v - short); });
      if (cand.length && C.swap.length < 3) { C.swap.push(cand[0].q.id); note = 'O ' + seller.name + ' quer também ' + fullName(cand[0].q) + ' na troca.'; V = valueForSeller(p, buyer, C); short = D * 1.01 - V; }
    } else if (pick_ < 0.42 && C.so < 20 && p.age <= 26) { C.so = Math.min(30, C.so + 10); note = 'Exigem uma percentagem de venda futura (' + C.so + '%).'; V = valueForSeller(p, buyer, C); short = D * 1.01 - V; }
    if (short > 0) {
      var ratio = pvFee(C) / Math.max(1, C.fee) || 1;
      if (C.pay > 1 && rnd() < 0.5) { C.pay = 1; note += (note ? ' ' : '') + 'Querem o pagamento de uma só vez.'; V = valueForSeller(p, buyer, C); short = D * 1.01 - V; ratio = pvFee(C) / Math.max(1, C.fee) || 1; }
      if (short > 0) { C.fee = roundMoney(C.fee + short / ratio); note += (note ? ' ' : '') + 'Pedem mais dinheiro: ' + money(C.fee) + '.'; }
    }
    return { T: C, note: note };
  }
  function newOffer(from, to, pid, T, by) {
    var o = { id: S.nextOid++, pid: pid, from: from, to: to, T: normT(T), fee: normT(T).fee, st: 'pend', by: by, w: S.week, t: nowT(), pat: 3 };
    S.offers.push(o); return o;
  }
  function setOfferT(o, T, by) { o.T = normT(T); o.fee = o.T.fee; o.by = by; o.t = nowT(); o.w = S.week; }
  // humano -> clube
  function dealPropose(hIdx, pid, T0, oid, gold) {
    var h = S.humans[hIdx], buyer = S.clubs[h.club], p = S.players[pid], T = normT(T0), key = negKey(hIdx, pid);
    var why = dealCheck(p, buyer, T, true); if (why) return { ok: false, state: 'error', txt: why };
    if (T.fee <= 0 && !T.swap.length) return { ok: false, state: 'error', txt: 'Indica um valor ou uma troca.' };
    var cool = coolOf(key); if (cool) return { ok: false, state: 'broken', txt: 'As negociações estão cortadas por mais ' + cool + ' semana' + (cool === 1 ? '' : 's') + '.' };
    var seller = S.clubs[p.club], o = oid ? S.offers.filter(function (x) { return x.id === oid; })[0] : null;
    if (o && (o.st !== 'pend' || o.from !== buyer.id)) o = null;
    if (seller.human >= 0) {
      if (o) setOfferT(o, T, 'from'); else {
        if (S.offers.some(function (x) { return x.pid === pid && x.from === buyer.id && x.st === 'pend'; })) return { ok: false, state: 'error', txt: 'Já tens uma proposta pendente por este jogador.' };
        o = newOffer(buyer.id, seller.id, pid, T, 'from');
      }
      msg(S.humans[seller.human], 'Proposta de ' + h.name + ' (' + buyer.name + ')', h.name + ' propõe ' + describeT(T) + ' por ' + fullName(p) + '.', { offer: o.id });
      return { ok: true, state: 'sent', oid: o.id, txt: 'Proposta enviada a ' + S.humans[seller.human].name + '. A resposta chega quando for a vez dele.' };
    }
    if (gold && goldWhy(p, buyer)) return { ok: false, state: 'error', txt: goldWhy(p, buyer) };
    var g0 = (gold || (o && o.gold)) && invOf(h).gold > 0 && !goldWhy(p, buyer);
    if (!g0 && !willJoin(p, buyer.id)) return { ok: false, state: 'nojoin', txt: fullName(p) + ' não quer mudar-se para o ' + buyer.name + '.' + (invOf(h).gold > 0 ? ' Com um Contrato Gold ele aceita de certeza.' : '') };
    if (!o) o = newOffer(buyer.id, seller.id, pid, T, 'from'); else setOfferT(o, T, 'from');
    if (g0) o.gold = 1;
    var D = dealAsk(p, buyer), r = dealVerdict(p, buyer, T, h).r;
    if (squad(seller.id).length - 1 + T.swap.length < 16) return { ok: false, state: 'reject', oid: o.id, txt: 'O ' + seller.name + ' não pode ficar com menos de 16 jogadores.' };
    if (r >= 1) { o.st = 'agreed'; o.t = nowT(); return { ok: true, state: 'agreed', oid: o.id, txt: 'O ' + seller.name + ' aceitou as condições! Falta acertar o contrato com o jogador.' }; }
    o.pat--;
    if (r < 0.45 || o.pat <= 0) { o.st = 'broken'; breakOff(key, 4); return { ok: false, state: 'broken', oid: o.id, txt: o.pat <= 0 ? 'O ' + seller.name + ' perdeu a paciência e cortou as negociações por 4 semanas.' : 'O ' + seller.name + ' ficou ofendido com a proposta e cortou as negociações por 4 semanas.' }; }
    if (r >= 0.72) {
      var cf = counterForSeller(p, buyer, T, D); setOfferT(o, cf.T, 'to');
      return { ok: false, state: 'counter', oid: o.id, counter: cf.T, pat: o.pat, txt: 'O ' + seller.name + ' fez uma contraproposta. ' + cf.note };
    }
    return { ok: false, state: 'reject', oid: o.id, pat: o.pat, txt: 'O ' + seller.name + ' recusou: está muito abaixo do que pedem. (' + o.pat + ' tentativa' + (o.pat === 1 ? '' : 's') + ' restante(s))' };
  }
  function describeT(T) {
    var a = []; if (T.fee) a.push('<b>' + money(T.fee) + '</b>' + (T.pay > 1 ? ' em ' + T.pay + ' prestações anuais' : ''));
    if (T.ap) a.push('+ ' + money(T.ap.amt) + ' aos ' + T.ap.n + ' jogos'); if (T.gl) a.push('+ ' + money(T.gl.amt) + ' aos ' + T.gl.n + ' golos'); if (T.so) a.push(T.so + '% de venda futura');
    if (T.swap.length) a.push('mais ' + T.swap.map(function (id) { var q = S.players[id]; return q ? pname(q) : '?'; }).join(' e ')); return a.join(', ');
  }
  function dealAcceptCounter(oid) {
    var o = S.offers.filter(function (x) { return x.id === oid; })[0]; if (!o || o.st !== 'pend' || o.by !== 'to') return { ok: false, txt: 'Esta contraproposta já não está ativa.' };
    var buyer = S.clubs[o.from], p = S.players[o.pid], T = offerT(o), why = dealCheck(p, buyer, T, true); if (why) return { ok: false, txt: why };
    o.st = 'agreed'; o.t = nowT(); return { ok: true, oid: o.id, txt: 'Acordo fechado com o ' + S.clubs[o.to].name + '! Falta o contrato do jogador.' };
  }
  function dealWithdraw(oid) { dropUnseenOfferMsgs(oid); var o = S.offers.filter(function (x) { return x.id === oid; })[0]; if (o && (o.st === 'pend' || o.st === 'agreed')) o.st = 'void'; return 'Negociação terminada.'; }
  function autoWage(p, club) { return Math.max(wageDemand(p, club.id), Math.round(p.wage * 1.1 / 50) * 50); }
  function nextOpen() { return S.week < WIN_W[0] ? { t: S.season * 60 + WIN_W[0], txt: 'semana ' + WIN_W[0] + ' (reabertura do mercado)' } : { t: (S.season + 1) * 60 + 1, txt: 'início da próxima época (reabertura do mercado)' }; }
  function scheduleDeal(o, C, simple) {
    var p = S.players[o.pid], buyer = S.clubs[o.from], seller = S.clubs[o.to], no = nextOpen();
    o.st = 'sched'; o.C = C || null; o.simple = simple ? 1 : 0; o.due = no.t; p.sched = { to: buyer.id, due: no.t, oid: o.id };
    S.sched = S.sched || []; S.sched.push(o.id);
    S.offers.forEach(function (x) { if (x !== o && x.pid === p.id && (x.st === 'pend' || x.st === 'agreed')) x.st = 'void'; });
    var txt = 'Negócio fechado: ' + fullName(p) + ' vai do ' + seller.name + ' para o ' + buyer.name + '. Com o mercado fechado, a transferência só se concretiza na ' + no.txt + '. Até lá o jogador continua no ' + seller.name + '.';
    if (seller.human >= 0) msg(S.humans[seller.human], 'Venda agendada: ' + pname(p), txt);
    if (buyer.human >= 0) msg(S.humans[buyer.human], 'Compra agendada: ' + pname(p), txt);
    return { ok: true, txt: txt };
  }
  function processSched() {
    S.sched = S.sched || []; var keep = [];
    S.sched.forEach(function (id) {
      var o = S.offers.filter(function (x) { return x.id === id; })[0]; if (!o || o.st !== 'sched') return;
      if (o.due > nowT()) { keep.push(id); return; }
      var p = S.players[o.pid], buyer = S.clubs[o.from], seller = S.clubs[o.to]; if (p) p.sched = null;
      var fail = function (why) { o.st = 'void'; var t = 'A transferência de ' + (p ? fullName(p) : 'jogador') + ' para o ' + buyer.name + ' falhou: ' + why; msgClub(buyer.id, 'Transferência falhada', t); msgClub(seller.id, 'Transferência falhada', t); };
      if (!p || p.club !== seller.id) return fail('o jogador já não está no ' + seller.name + '.');
      if (o.simple) {
        if (buyer.bal < o.fee) return fail('o comprador já não tem dinheiro.');
        o.st = 'acc'; completeTransfer(p.id, buyer.id, o.fee, wageDemand(p, buyer.id), ri(2, 4));
        msgClub(buyer.id, 'Reforço chegou!', fullName(p) + ' é agora teu jogador.'); msgClub(seller.id, 'Venda concretizada', fullName(p) + ' saiu para o ' + buyer.name + ' por ' + money(o.fee) + '.'); return;
      }
      o.st = 'agreed'; var r = executeDeal(o, o.C, true);
      if (!r.ok) return fail(r.txt); if (buyer.human >= 0 && o.C) msgClub(buyer.id, 'Reforço chegou!', fullName(p) + ' é agora teu jogador.');
    });
    S.sched = keep;
  }
  function executeDeal(o, C, force) {
    var T = offerT(o), p = S.players[o.pid], buyer = S.clubs[o.from], seller = S.clubs[o.to];
    if (!p || p.club !== seller.id) { o.st = 'void'; return { ok: false, txt: 'O jogador já não está no ' + seller.name + '.' }; }
    var cn = cashNow(T), extra = C ? (C.sign || 0) + agentFee(C, 'sign', p) : 0;
    if (buyer.bal < cn + extra) return { ok: false, txt: 'Não tens dinheiro para ' + money(cn + extra) + ' (transferência + luvas + agente).' };
    if (squad(buyer.id).length + 1 - T.swap.length > 30) return { ok: false, txt: 'O plantel ficaria acima de 30 jogadores.' };
    if (!WINDOW(S.week) && !force) return scheduleDeal(o, C, false);
    var swapped = [];
    T.swap.forEach(function (id) {
      var q = S.players[id]; if (!q || q.club !== buyer.id) return;
      cleanLineup(buyer, id); logMkt(q, buyer, seller, 0, 'x'); moveIdx(q, seller.id, 0); q.listed = false; q.mor = 60; clearContract(q); swapped.push(q);
    });
    var wage = C ? C.wage : autoWage(p, buyer), yrs = C ? C.yrs : ri(2, 4);
    completeTransfer(p.id, buyer.id, cn, wage, yrs);
    for (var i = 1; i < T.pay; i++) S.debts.push({ from: buyer.id, to: seller.id, amt: Math.round(T.fee / T.pay), season: S.season + i, n: pname(p) });
    p.xa = 0; p.xg = 0;
    if (T.ap) S.addons.push({ pid: p.id, from: buyer.id, to: seller.id, kind: 'ap', n: T.ap.n, amt: T.ap.amt, exp: S.season + 3 });
    if (T.gl) S.addons.push({ pid: p.id, from: buyer.id, to: seller.id, kind: 'gl', n: T.gl.n, amt: T.gl.amt, exp: S.season + 3 });
    p.so = T.so ? { c: seller.id, pct: T.so } : null;
    if (C) applyContract(p, buyer, C, 'sign');
    if (squad(seller.id).length > 0 && seller.human < 0) autoLineup(seller);
    if (buyer.human < 0) autoLineup(buyer);
    o.st = 'done';
    S.offers.forEach(function (x) { if (x !== o && x.pid === p.id && (x.st === 'pend' || x.st === 'agreed')) x.st = 'void'; });
    if (seller.human >= 0) msg(S.humans[seller.human], pname(p) + ' vendido ao ' + buyer.name, 'Acordo fechado: ' + describeT(T) + '.' + (swapped.length ? ' Chegam ' + swapped.map(fullName).join(' e ') + '.' : '') + (T.pay > 1 ? ' O resto chega nas próximas épocas.' : ''));
    if (buyer.human >= 0 && !C) msg(S.humans[buyer.human], 'Negócio concluído', fullName(p) + ' é teu jogador.');
    return { ok: true, txt: fullName(p) + ' é reforço do ' + buyer.name + '!' };
  }
  // clube -> humano (resposta do vendedor humano)
  function dealRespond(oid, action, T2) {
    dropUnseenOfferMsgs(oid);
    var o = S.offers.filter(function (x) { return x.id === oid; })[0]; if (!o || o.st !== 'pend') return { ok: false, txt: 'Esta proposta já não está ativa.' };
    var p = S.players[o.pid], buyer = S.clubs[o.from], seller = S.clubs[o.to], key = null;
    if (!p || p.club !== seller.id) { o.st = 'void'; return { ok: false, txt: 'O jogador já não está no clube.' }; }
    if (action === 'reject') { o.st = 'rej'; if (buyer.human >= 0) msg(S.humans[buyer.human], 'Proposta recusada', seller.name + ' recusou a proposta por ' + fullName(p) + '.'); return { ok: true, state: 'rej', txt: 'Proposta recusada.' }; }
    if (action === 'accept') {
      var T = offerT(o), why = dealCheckHuman(o, T); if (why) { o.st = 'void'; return { ok: false, txt: why }; }
      if (buyer.human < 0) { var r = executeDeal(o, null); if (!r.ok) { o.st = 'void'; return r; } return { ok: true, state: 'done', txt: 'Venda concluída! ' + describeT(T) + '.' }; }
      o.st = 'agreed'; o.t = nowT(); msg(S.humans[buyer.human], 'Proposta aceite!', seller.name + ' aceitou: ' + describeT(T) + ' por ' + fullName(p) + '. Negoceia o contrato com o jogador (Transferências → Negócios).', { offer: o.id });
      return { ok: true, state: 'agreed', txt: 'Aceitaste. O ' + buyer.name + ' vai tratar do contrato do jogador.' };
    }
    var T3 = normT(T2);
    if (buyer.human >= 0) { setOfferT(o, T3, 'to'); msg(S.humans[buyer.human], 'Contraproposta de ' + seller.name, seller.name + ' responde: ' + describeT(T3) + ' por ' + fullName(p) + '.', { offer: o.id }); return { ok: true, state: 'sent', txt: 'Contraproposta enviada.' }; }
    // comprador IA
    var max = o.max || (o.max = Math.round(costForBuyer(p, buyer, offerT(o)) * 1.12)), cost = costForBuyer(p, buyer, T3), orig = o.T0 || offerT(o);
    if (!o.T0) o.T0 = orig;
    var bad = T3.swap.filter(function (id) { var q = S.players[id]; return !q || q.club !== buyer.id; }); if (bad.length) T3.swap = T3.swap.filter(function (id) { return bad.indexOf(id) < 0; });
    if (T3.fee > buyer.bal) return { ok: false, state: 'reject', txt: 'O ' + buyer.name + ' não tem dinheiro para isso.' };
    if (squad(seller.id).length + T3.swap.length - 1 < 16) return { ok: false, state: 'reject', txt: 'Ficarias com poucos jogadores.' };
    if (cost <= max) { setOfferT(o, T3, 'from'); var rr = executeDeal(o, null); return rr.ok ? { ok: true, state: 'done', txt: 'O ' + buyer.name + ' aceitou! ' + describeT(T3) + '.' } : rr; }
    o.pat--; if (o.pat <= 0 || cost > max * 1.3) { o.st = 'broken'; return { ok: false, state: 'broken', txt: 'O ' + buyer.name + ' retirou a proposta: pedes demais.' }; }
    var C = normT(JSON.parse(JSON.stringify(T3))); C.swap = C.swap.filter(function (id) { return costForBuyer(p, buyer, Object.assign({}, C, { swap: [] })) + swapCost(S.players[id], buyer) <= max; });
    var c2 = costForBuyer(p, buyer, C); if (c2 > max) { var ratio = pvFee(C) / Math.max(1, C.fee) || 1; C.fee = Math.max(0, roundMoney(C.fee - (c2 - max * 0.99) / ratio)); }
    if (C.fee < Math.min(orig.fee, T3.fee) * 0.98) C.fee = Math.min(orig.fee, T3.fee);
    setOfferT(o, C, 'from');
    return { ok: false, state: 'counter', counter: C, pat: o.pat, txt: 'O ' + buyer.name + ' responde: ' + describeT(C) + '.' };
  }
  function dealCheckHuman(o, T) {
    var buyer = S.clubs[o.from], p = S.players[o.pid];
    if (buyer.bal < cashNow(T)) return 'O comprador já não tem dinheiro.';
    for (var i = 0; i < T.swap.length; i++) { var q = S.players[T.swap[i]]; if (!q || q.club !== buyer.id) return 'Um dos jogadores da troca já não está no clube comprador.'; if (sellLock(q)) return sellLockTxt(q); }
    if (sellLock(p)) return sellLockTxt(p);
    if (squad(S.clubs[o.to].id).length - 1 + T.swap.length > 30 && S.clubs[o.to].human >= 0) return 'O teu plantel ficaria acima de 30 jogadores.';
    return '';
  }
  // ---- contratos de jogadores ----
  function clearContract(p) { p.ab = 0; p.gb = 0; p.rc = 0; p.raise = 0; p.role = ''; }
  function agentOf(p) { if (!p.ag) { var nm = genName(DATA_.names[p.nat] ? p.nat : 'POR'); p.ag = { n: nm.fn + ' ' + nm.ln, g: ri(3, 19) }; } return p.ag; }
  function agentFee(C, mode, p) { var gm = p ? 0.6 + agentOf(p).g / 25 : 1; return Math.round((mode === 'renew' || mode === 'pro' ? 0.04 : 0.08) * gm * C.wage * 52 * C.yrs * 0.5 / 1000) * 1000; }
  function normC(C) { C = C || {}; return { wage: Math.max(50, Math.round((+C.wage || 0) / 50) * 50), yrs: clamp(Math.round(+C.yrs || 3), 1, 5), sign: Math.max(0, Math.round(+C.sign || 0)), ab: Math.max(0, Math.round(+C.ab || 0)), gb: Math.max(0, Math.round(+C.gb || 0)), rc: Math.max(0, Math.round(+C.rc || 0)), raise: [0, 5, 10].indexOf(+C.raise) >= 0 ? +C.raise : 0, role: ROLE_ORD.indexOf(C.role) >= 0 ? C.role : '' }; }
  function perceivedRole(p, club) {
    var sq = squad(club.id).filter(function (x) { return x.id !== p.id; }).concat([p]).sort(function (a, b) { return b.ca - a.ca; }), r = sq.indexOf(p);
    return r < 3 ? 'star' : r < 11 ? 'first' : r < 18 ? 'rot' : 'prospect';
  }
  function wantedRole(p, club) { var i = ROLE_ORD.indexOf(perceivedRole(p, club)); if (p.age <= 22 && p.pa >= teamLevel(club.rep) + 10 && i < 3) i++; return ROLE_ORD[i]; }
  function contractEval(p, club, C0, mode) {
    var C = normC(C0), pro = mode === 'pro', renew = mode === 'renew' || pro, lf = lvOfClub(club), W0 = (mode === 'renew' ? renewDemand(p) : wageDemand(p, club.id)) * (0.97 + ((p.id * 13) % 7) / 100) * (1 - 0.07 * lf), W1 = W0; if (pro) W0 = Math.max(50, Math.round(W0 / 2 / 50) * 50); // v105: primeiro contrato profissional: pede metade
    var sh = shareOf(p, club), E = 36 * sh, EG = E * (GOALRATE[p.pos] || 0.05) * clamp(p.ca / teamLevel(club.rep), 0.6, 1.5);
    var real = perceivedRole(p, club), want = wantedRole(p, club), ri_ = ROLE_ORD.indexOf(real), wi = ROLE_ORD.indexOf(want), young = p.age <= 22 ? 1.6 : 1;
    var from = !renew && p.club >= 0 ? S.clubs[p.club] : null;
    function uOf(Cx) {
      var eff = Cx.wage + Cx.sign / (Cx.yrs * 52) + Cx.ab * E / 52 + Cx.gb * EG / 52;
      eff *= 1 + (Cx.raise / 100) * (Cx.yrs - 1) / 2;
      var U = eff / W0, pi = Cx.role ? ROLE_ORD.indexOf(Cx.role) : ri_;
      if (pi > ri_) U += Math.min(0.15, 0.07 * (pi - ri_)) * young;
      if (pi < wi) U -= 0.08 * (wi - pi) * young;
      if (Cx.rc > 0) U += Cx.rc <= p.val * 1.5 ? 0.06 : Cx.rc <= p.val * 3 ? 0.03 : 0;
      if (p.age >= 31) U += Cx.yrs === 1 ? -0.04 : Cx.yrs >= 3 ? 0.03 : 0;
      if (p.age <= 22) U += Cx.yrs >= 4 ? 0.03 : Cx.yrs === 1 ? -0.03 : 0;
      U += clamp((p.mor - 70) / 500, -0.06, 0.06) + 0.04 * lf + (renew ? 0.02 * lf : 0);
      U -= clamp((dv(p, 'amb') - 10) / 120 * (club.rep < 60 ? 1 : 0), 0, 0.08);
      if (renew) U += 0.04 + clamp((dv(p, 'loy') - 10) / 200, -0.03, 0.05); else { if (from) U += clamp((club.rep - from.rep) / 80, -0.08, 0.08); var ag_ = appealGap(p, club); if (ag_ > 6) U -= Math.min(0.7, (ag_ - 6) * 0.025); else if (ag_ < -15) U += 0.03; }
      return U;
    }
    var U = uOf(C), why = [], pi0 = C.role ? ROLE_ORD.indexOf(C.role) : ri_;
    if (pi0 < wi) why.push('quer ser ' + ROLE_PT[want].toLowerCase());
    if (!renew && appealGap(p, club) > 6) why.push('acha o clube pequeno para ele (reputação ' + repOf(club) + ': ' + repLabel(club.rep) + ')');
    var out = { U: U, C: C, W0: W0, why: why, real: real, want: want, full: pro ? W0 * 2 : 0 };
    if (U < 1) {
      var cc = normC(C); if (pi0 < wi) cc.role = want;
      var U2 = uOf(cc), deficit = Math.max(0, 1.0 - U2) * W0 / (1 + (cc.raise / 100) * (cc.yrs - 1) / 2);
      cc.wage = Math.max(50, Math.ceil((cc.wage + deficit) / 50) * 50);
      // v114: a contraproposta tem de ser mesmo aceite (sem arredondar para baixo): sobe de 50 em 50 até a barra chegar ao máximo
      for (var gi = 0; gi < 400 && uOf(cc) < 1; gi++) cc.wage += 50;
      // v114: só abandona a mesa quando a barra está na zona 'Recusa' (< 0,75); nunca com 'Quase lá' ou 'Abaixo do que quer'
      if (U < 0.75 && (cc.wage > C.wage * 1.6 + 200 || (!renew && appealGap(p, club) > 22))) out.hopeless = true;
      out.counter = cc;
    }
    return out;
  }
  // Contrato Gold: o jogador aceita de certeza, mas pelo menos com o salário base que pediria (sem extras por o clube ser pequeno ou pelo estatuto)
  // v51: com o Gold o jogador recebe metade do salário que pediria, e só vale para jogadores até 20% acima da qualidade média da equipa
  var GOLD_MAXQ = 1.2;
  function goldWage(p, club) { return Math.max(50, Math.round(wageDemand(p, club.id) * (1 - 0.07 * lvOfClub(club)) / 2 / 50) * 50); }
  function teamQ(club) { var a = squad(club.id).filter(function (x) { return !x.yth; }).map(function (x) { return x.ca; }).sort(function (a, b) { return b - a; }).slice(0, 11); return a.length ? a.reduce(function (t, v) { return t + v; }, 0) / a.length : 40; }
  function goldMax(club) { return Math.floor(teamQ(club) * GOLD_MAXQ / 2); } // em qualidade mostrada (ca/2)
  function goldWhy(p, club) { var mx = goldMax(club), q = Math.round(p.ca / 2); return q > mx ? 'O Contrato Gold só serve para jogadores até 20% acima da qualidade média da tua equipa (média ' + Math.round(teamQ(club) / 2) + ', máximo ' + mx + '). ' + pname(p) + ' tem qualidade ' + q + '.' : ''; }
  function contractPreview(hIdx, pid, C0, mode) {
    var p = S.players[pid], club = S.clubs[S.humans[hIdx].club], ev = contractEval(p, club, C0, mode), C = ev.C;
    var week = C.wage + C.ab * 36 * shareOf(p, club) / 52 + C.gb * 36 * shareOf(p, club) * (GOALRATE[p.pos] || 0.05) / 52;
    return { full: ev.full, U: ev.U, ok: ev.U >= 1, label: ev.U >= 1 ? 'Aceita' : ev.U >= 0.93 ? 'Quase lá' : ev.U >= 0.75 ? 'Abaixo do que quer' : 'Recusa', why: ev.why, want: ev.want, real: ev.real, W0: ev.W0, weekly: Math.round(week), upfront: C.sign + agentFee(C, mode, p), agent: agentFee(C, mode, p), total: Math.round(C.wage * 52 * C.yrs + C.sign + agentFee(C, mode)), counter: ev.counter };
  }
  function applyContract(p, club, C, mode) {
    p.wage = C.wage; p.cy = S.season + RT() * C.yrs; p.ab = C.ab; p.gb = C.gb; p.rc = C.rc; p.raise = C.raise; p.role = C.role; p.val = valueOf(p);
    p.trial = null; club.bal -= C.sign + agentFee(C, mode, p); led(club, 'buys', -(C.sign + agentFee(C, mode, p))); p.mor = Math.min(100, Math.max(p.mor, 75) + (mode === 'renew' ? 8 : 0)); p.rcx = 0;
  }
  function contractNegotiate(hIdx, pid, C0, mode, oid, gold, pay) {
    var h = S.humans[hIdx], club = S.clubs[h.club], p = S.players[pid], C = normC(C0), key = negKey(hIdx, pid) + mode;
    if (!p) return { ok: false, txt: 'Jogador inválido.' };
    if (mode === 'pro' && p.yth && sentContract(p)) { var rs = promoteYouth(pid); return rs.ok ? { ok: true, state: 'signed', txt: rs.txt } : { ok: false, state: 'error', txt: rs.txt }; } // v181: enviado da equipa principal: volta com o contrato antigo
    var o = null;
    if (mode === 'transfer') { o = S.offers.filter(function (x) { return x.id === oid && x.st === 'agreed'; })[0]; if (!o) return { ok: false, state: 'dead', txt: 'O acordo entre clubes já não está ativo.' }; }
    else if (mode === 'pro') { gold = false; var ck = promoteCheck(pid); if (!ck.ok) return { ok: false, state: 'dead', txt: ck.txt }; if (p.club !== club.id) return { ok: false, state: 'dead', txt: 'Este jogador já não é teu.' }; }
    else if (mode === 'free' && p.club >= 0) return { ok: false, state: 'dead', txt: 'Este jogador já não está livre.' };
    else if (mode === 'renew' && p.club !== club.id) return { ok: false, state: 'dead', txt: 'Este jogador já não é teu.' };
    if (mode === 'renew' && p.trial && p.trial.no) return { ok: false, state: 'dead', txt: fullName(p) + ' já decidiu sair no fim da experiência.' };
    if (gold && mode !== 'renew' && goldWhy(p, club)) return { ok: false, state: 'error', txt: goldWhy(p, club) };
    var useG = mode !== 'renew' && (gold || (o && o.gold)) && invOf(h).gold > 0 && !goldWhy(p, club);
    var cool = useG ? 0 : coolOf(key); if (cool) return { ok: false, state: 'broken', txt: 'O agente cortou as negociações por mais ' + cool + ' semana' + (cool === 1 ? '' : 's') + '.' };
    if (club.bal < C.sign + agentFee(C, mode, p)) return { ok: false, state: 'error', txt: 'Não tens dinheiro para as luvas e a comissão do agente (' + money(C.sign + agentFee(C, mode, p)) + ').' };
    if ((mode === 'free') && squad(club.id).length >= 30) return { ok: false, state: 'error', txt: 'O plantel está cheio (máx. 30).' };
    S.neg = S.neg || {}; var n = S.neg[key] = S.neg[key] || { pat: 3 };
    var ev = contractEval(p, club, C, mode === 'renew' || mode === 'pro' ? mode : 'sign');
    if (useG) { C.wage = goldWage(p, club); ev.U = 1; }
    if (ev.U >= 1) {
      var pr = mode === 'free' || mode === 'transfer' ? signPricing(hIdx, pid, mode) : null; // v162: Ouro por contratação
      if (pr && !pay) return { ok: false, state: 'pay', pr: pr, txt: 'Falta confirmar o preço em Ouro.' };
      if (useG) { invOf(h).gold--; if (o) o.gold = 0; }
      var res;
      if (mode === 'transfer') { res = executeDeal(o, C); if (!res.ok) return { ok: false, state: 'error', txt: res.txt }; }
      else if (mode === 'free') { completeTransfer(p.id, club.id, 0, C.wage, C.yrs); applyContract(p, club, C, 'sign'); p.xa = 0; p.xg = 0; res = { ok: true, txt: fullName(p) + ' assinou pelo ' + club.name + '!' }; }
      else if (mode === 'pro') { applyContract(p, club, C, 'pro'); var early = promoteDo(p); res = { ok: true, txt: fullName(p) + ' assinou o primeiro contrato profissional (' + money(C.wage) + '/semana até ' + (p.cy + 1) + ') e subiu à equipa principal!' + (early ? ' Subiu antes dos 18: até fazer 18 anos ganha menos 25% de pontos de evolução.' : '') }; }
      else { applyContract(p, club, C, 'renew'); dmMark(h, 'renew'); res = { ok: true, txt: fullName(p) + ' renovou até ' + (p.cy + 1) + '.' }; }
      delete S.neg[key]; return { ok: true, state: 'signed', txt: res.txt };
    }
    n.pat--;
    if (ev.hopeless || n.pat <= 0) {
      breakOff(key, 4); if (mode === 'transfer') o.st = 'void';
      return { ok: false, state: 'broken', txt: (ev.hopeless ? 'O agente de ' + fullName(p) + ' achou a oferta ofensiva e abandonou a mesa.' : fullName(p) + ' cansou-se das negociações e desistiu.') + (mode === 'transfer' ? ' O negócio entre os clubes caiu.' : ' Podes tentar de novo daqui a 4 semanas.') };
    }
    return { ok: false, state: 'counter', counter: ev.counter, pat: n.pat, txt: fullName(p) + ' não aceita. ' + (ev.why.length ? 'Diz que ' + ev.why.join(' e ') + '. ' : '') + 'Contraproposta: ' + money(ev.counter.wage) + '/semana' + (ev.counter.role !== C.role && ev.counter.role ? ', como ' + ROLE_PT[ev.counter.role].toLowerCase() : '') + '. (' + n.pat + ' tentativa' + (n.pat === 1 ? '' : 's') + ')' };
  }
  // ---- efeitos ao longo do tempo ----

  // ---- período de experiência (jogadores livres) ----
  var TRIAL_WEEKS = 13;
  function avgWage(cid) { var sq = squad(cid).filter(function (x) { return !x.yth && x.wage > 0; }); if (!sq.length) return 500; return Math.max(50, Math.round(sq.reduce(function (a, x) { return a + x.wage; }, 0) / sq.length / 50) * 50); }
  function repOf(c) { return Math.round(c.rep); }
  function repLabel(r) { return r >= 85 ? 'Mundial' : r >= 70 ? 'Continental' : r >= 50 ? 'Nacional' : r >= 30 ? 'Regional' : r >= 18 ? 'Local' : 'Distrital'; }
  // nível de atração do clube: a reputação define o mínimo, mas um plantel forte também atrai (senão o clube nunca evoluía)
  function appealLevel(club) {
    var key = S.season * 100 + S.week, c = S._al || (S._al = {});
    if (c.k !== key) { c = S._al = { k: key }; }
    if (c[club.id] == null) {
      var cas = squad(club.id).filter(function (x) { return !x.yth; }).map(function (x) { return x.ca; }).sort(function (a, b) { return b - a; }).slice(0, 11);
      var avg = cas.length >= 8 ? cas.reduce(function (t, v) { return t + v; }, 0) / cas.length : 0;
      // o plantel ajuda a atrair, mas no máximo 10 pontos acima do que a reputação justifica
      c[club.id] = Math.max(teamLevel(club.rep), Math.min(avg + 4, teamLevel(club.rep) + 10));
    }
    return c[club.id];
  }
  function appealGap(p, club) { return p.ca - appealLevel(club); }
  var TRIAL_MAX_NOW = 2, TRIAL_MAX_SEASON = 4;
  function trialOdds(p, club) { var d = appealGap(p, club); if (d > 10) return 0; var o = 0.8 - Math.max(0, d) * 0.065; if (p.age <= 20 && p.pa > appealLevel(club) + 15) o -= 0.1; if (d < -10) o += 0.08; return clamp(o, 0.03, 0.9); }
  function trialCount(club) { var now = squad(club.id).filter(function (x) { return x.trial && x.trial.c === club.id; }).length, t = club.trs && club.trs.s === S.season ? club.trs.n : 0; return { now: now, season: t }; }
  function trialWage(p, club) { return Math.max(avgWage(club.id), Math.round(wageDemand(p, club.id) * 0.6 / 50) * 50); }
  function trialInfo(hIdx, pid) { var p = S.players[pid], club = S.clubs[S.humans[hIdx].club], n = trialCount(club); return { wage: trialWage(p, club), odds: trialOdds(p, club), weeks: TRIAL_WEEKS, now: n.now, season: n.season, maxNow: TRIAL_MAX_NOW, maxSeason: TRIAL_MAX_SEASON }; }
  function trialSign(hIdx, pid) {
    var club = S.clubs[S.humans[hIdx].club], p = S.players[pid], key = negKey(hIdx, pid) + 'trial';
    if (!p || p.club >= 0) return { ok: false, txt: 'Este jogador já não está livre.' };
    if (squad(club.id).length >= 30) return { ok: false, txt: 'O plantel está cheio (máx. 30).' };
    var cool = coolOf(key); if (cool) return { ok: false, txt: fullName(p) + ' preferiu outra opção. Podes voltar a tentar daqui a ' + cool + ' semana' + (cool === 1 ? '' : 's') + '.' };
    var tc = trialCount(club);
    if (tc.now >= TRIAL_MAX_NOW) return { ok: false, txt: 'Já tens ' + tc.now + ' jogadores à experiência (máx. ' + TRIAL_MAX_NOW + ' ao mesmo tempo). Decide primeiro sobre esses.' };
    if (tc.season >= TRIAL_MAX_SEASON) return { ok: false, txt: 'Já usaste as ' + TRIAL_MAX_SEASON + ' experiências desta época. Na próxima época há mais.' };
    if (appealGap(p, club) > 10) { breakOff(key, 8); return { ok: false, txt: fullName(p) + ' nem quis ouvir: é bom demais para o clube (reputação ' + repOf(club) + ', ' + repLabel(club.rep) + '). Só aceita um contrato a sério ou um clube maior.' }; }
    var wage = trialWage(p, club);
    club.trs = { s: S.season, n: tc.season + 1 };
    if (rnd() > trialOdds(p, club)) { var big = appealGap(p, club) > 12; breakOff(key, big ? 6 : 2); return { ok: false, txt: fullName(p) + (big ? ' recusou: acha o clube pequeno para o seu nível (reputação ' + repOf(club) + ', ' + repLabel(club.rep) + '). Sobe a reputação do clube para atrair jogadores melhores.' : ' recusou a experiência: acha que merece um contrato logo. Tenta de novo daqui a 2 semanas.') }; }
    completeTransfer(p.id, club.id, 0, wage, 1); p.cy = S.season + RT() * 1; p.xa = 0; p.xg = 0; p.trial = { c: club.id, end: nowT() + TRIAL_WEEKS, due: 0, b: { ap: p.ap || 0, g: p.g || 0, as: p.as || 0, rt: p.rt || 0 } };
    return { ok: true, txt: fullName(p) + ' vem à experiência por 3 meses, com ' + money(wage) + '/semana. Experiências esta época: ' + club.trs.n + '/' + TRIAL_MAX_SEASON + '.' };
  }
  function maxWage(cid) { return squad(cid).filter(function (x) { return !x.yth && x.wage > 0; }).reduce(function (m, x) { return Math.max(m, x.wage); }, 0); }
  function trialDemand(hIdx, pid) {
    var club = S.clubs[S.humans[hIdx].club], p = S.players[pid]; if (!p || !p.trial) return null;
    var b = p.trial.b || { ap: 0, g: 0, as: 0, rt: 0 }; if (p.ap < b.ap) b = { ap: 0, g: 0, as: 0, rt: 0 };
    var ap = p.ap - b.ap, g = p.g - b.g, as = p.as - b.as, rt = p.rt - b.rt, avgRt = ap > 0 ? rt / ap : 0;
    var perf = ap > 0 ? clamp(0.35 + (avgRt - 6.2) * 0.35 + Math.min(ap, 12) / 12 * 0.15 + (g + as) * 0.03, 0, 1) : 0.2;
    // pede o salário de mercado (mais se jogou bem) e luvas; se for melhor que o clube, pode preferir sair
    var avg = avgWage(club.id), mx = Math.max(avg, maxWage(club.id)), mk = wageDemand(p, club.id), w = Math.max(avg, Math.round(mk * (0.85 + perf * 0.35) / 50) * 50);
    var gap = appealGap(p, club), stay = clamp(1 - Math.max(0, gap + 2) * 0.07 - (perf >= 0.6 ? 0.1 : 0) + 0.12 * lvOfClub(club), 0.15, 1);
    return { wage: w, avg: avg, max: mx, fee: w * 10, stay: stay, perf: perf, ap: ap, g: g, as: as, rt: avgRt, label: perf >= 0.75 ? 'Excelente' : perf >= 0.5 ? 'Bom' : perf >= 0.3 ? 'Discreto' : 'Fraco' };
  }
  function trialKeep(hIdx, pid) {
    var club = S.clubs[S.humans[hIdx].club], p = S.players[pid];
    if (!p || !p.trial || p.club !== club.id) return { ok: false, txt: 'Este jogador não está à experiência.' };
    if (p.trial.no) return { ok: false, txt: fullName(p) + ' já disse que não fica. Podes dispensá-lo.' };
    var dm = trialDemand(hIdx, pid); if (club.bal < dm.fee) return { ok: false, txt: 'Não há dinheiro para as luvas (' + money(dm.fee) + ').' };
    if (rnd() > dm.stay) { p.trial.no = 1; return { ok: false, txt: fullName(p) + ' recusou ficar: teve propostas de clubes maiores. Vai sair no fim da experiência.' }; }
    p.trial = null; p.wage = dm.wage; p.cy = S.season + RT() * 3; p.mor = Math.min(100, p.mor + 8); p.val = valueOf(p);
    club.bal -= dm.fee; led(club, 'buys', -dm.fee);
    return { ok: true, txt: fullName(p) + ' ficou: contrato de 3 anos com ' + money(p.wage) + '/semana e ' + money(dm.fee) + ' de luvas.' };
  }
  function trialWeek() {
    S.humans.forEach(function (h) {
      squad(h.club).slice().forEach(function (p) {
        if (!p.trial) return;
        if (nowT() < p.trial.end) return;
        if (p.trial.no) { msgClub(h.club, 'Saiu: ' + pname(p), fullName(p) + ' acabou a experiência e saiu, como tinha avisado.'); p.trial = null; release(p.id); return; }
        if (!p.trial.due) { p.trial.due = nowT(); msgClub(h.club, 'Fim da experiência: ' + pname(p), 'Acabaram os 3 meses de experiência de ' + fullName(p) + '. Abre a ficha dele e decide: manter ou dispensar. Se não decidires em 3 semanas, vai-se embora.'); }
        else if (nowT() - p.trial.due >= 3) { msgClub(h.club, 'Experiência terminada: ' + pname(p), fullName(p) + ' deixou o clube por não teres decidido a tempo.'); p.trial = null; release(p.id); S.clubs[h.club].bal += 0; }
      });
    });
  }
  function negWeek() {
    trialWeek();
    S.debts = S.debts || []; S.addons = S.addons || [];
    S.addons = S.addons.filter(function (a) {
      var p = S.players[a.pid]; if (!p || a.exp < S.season || p.club !== a.from) return false;
      var cnt = a.kind === 'ap' ? (p.xa || 0) : (p.xg || 0);
      if (cnt < a.n) return true;
      var F = S.clubs[a.from], T = S.clubs[a.to]; F.bal -= a.amt; T.bal += a.amt;
      msgClub(a.from, 'Bónus pago: ' + pname(p), 'Foi atingida a meta de ' + a.n + (a.kind === 'ap' ? ' jogos' : ' golos') + ' de ' + fullName(p) + ': pagaste ' + money(a.amt) + ' ao ' + T.name + '.');
      msgClub(a.to, 'Recebeste um bónus: ' + pname(p), fullName(p) + ' atingiu ' + a.n + (a.kind === 'ap' ? ' jogos' : ' golos') + ' no ' + F.name + ': recebes ' + money(a.amt) + '.');
      return false;
    });
    if (WINDOW(S.week)) S.humans.forEach(function (h) {
      var my = S.clubs[h.club]; var cand = squad(h.club).filter(function (p) { return p.rc > 0 && !p.sched && !onTrial(p); }); if (!cand.length) return;
      cand.forEach(function (p) {
        if (p.club !== h.club) return;
        var bs = S.clubs.filter(function (b) { return b.human < 0 && !b.isB && b.bal >= p.rc * 1.1 && teamLevel(b.rep) - 6 <= p.ca && b.rep >= my.rep - 10 && squad(b.id).length < 34; });
        if (!bs.length || rnd() > 0.1) return;
        var b = pick(bs); my.bal += 0; var rc = p.rc; clearContract(p); cleanLineup(my, p.id);
        completeTransfer(p.id, b.id, rc, wageDemand(p, b.id), ri(2, 4)); autoLineup(b);
        msg(h, 'Cláusula de rescisão ativada!', 'O <b>' + b.name + '</b> pagou a cláusula de <b>' + money(rc) + '</b> e levou ' + fullName(p) + '. Não houve negociação possível.');
      });
    });
    if (S.week === 30) S.humans.forEach(function (h) { roleCheck(h, true); });
  }
  function roleCheck(h, warn) {
    var club = S.clubs[h.club], sq = squad(h.club), maxAp = Math.max(1, sq.reduce(function (m, p) { return Math.max(m, p.ap); }, 0)), need = { star: 0.8, first: 0.65, rot: 0.35, prospect: 0.1 };
    sq.forEach(function (p) {
      if (!p.role) return; var f = p.ap / maxAp;
      if (f + (warn ? 0.2 : 0) < need[p.role]) {
        p.mor = Math.max(10, p.mor - (warn ? 8 : 20));
        msg(h, pname(p) + ' reclama de minutos', fullName(p) + ' tinha a promessa de ser <b>' + ROLE_PT[p.role].toLowerCase() + '</b> e só jogou ' + Math.round(f * 100) + '% dos jogos.' + (warn ? ' Está descontente. Dá-lhe mais jogos ou paga as consequências no fim da época.' : ' Quer sair!'), { player: p.id });
        if (!warn) { p.listed = true; }
      } else if (!warn) p.mor = Math.min(100, p.mor + 5);
    });
  }
  function negSeason() { S.humans.forEach(function (h) { roleCheck(h, false); }); for (var k in S.players) { var p = S.players[k]; if (p.raise && p.club >= 0 && p.cy > S.season) p.wage = Math.round(p.wage * (1 + p.raise / 100) / 50) * 50; } }
  function negDebts() {
    S.debts = (S.debts || []).filter(function (d) {
      if (d.season > S.season) return true;
      var F = S.clubs[d.from], T = S.clubs[d.to]; F.bal -= d.amt; T.bal += d.amt;
      msgClub(d.from, 'Prestação paga', 'Pagaste ' + money(d.amt) + ' ao ' + T.name + ' (prestação de ' + d.n + ').'); msgClub(d.to, 'Prestação recebida', 'O ' + F.name + ' pagou ' + money(d.amt) + ' (prestação de ' + d.n + ').');
      return false;
    });
  }
  // IA -> humano: criação de propostas com condições variadas
  function aiOfferT(p, b) {
    var fee = Math.round(p.val * (0.85 + rnd() * 0.5) * (p.listed ? 0.9 : 1) / 1e4) * 1e4, r = rnd(), T = { fee: fee, pay: 1, ap: null, gl: null, so: 0, swap: [] };
    if (r < 0.25) { T.pay = 2; T.fee = Math.round(fee * 1.1 / 1e4) * 1e4; } else if (r < 0.45) { T.ap = { n: 20, amt: Math.round(fee * 0.12 / 1e4) * 1e4 }; T.fee = Math.round(fee * 0.9 / 1e4) * 1e4; } else if (r < 0.58) { T.so = 10; T.fee = Math.round(fee * 0.92 / 1e4) * 1e4; }
    return normT(T);
  }

  // ---------- estatísticas ----------

  // ---------- indicadores e prémios individuais ----------
  var STATS = {
    g: { n: 'Melhores marcadores', v: function (p) { return p.g || 0; }, fmt: 'i', prize: 1.0 },
    as: { n: 'Assistências', v: function (p) { return p.as || 0; }, fmt: 'i', prize: 0.8 },
    ga: { n: 'Golos + assistências', v: function (p) { return (p.g || 0) + (p.as || 0); }, fmt: 'i', prize: 0.7 },
    rt: { n: 'MVP da época (nota média)', v: function (p) { return p.ap ? p.rt / p.ap : 0; }, fmt: 'd', min: 1, prize: 1.2 },
    mv: { n: 'Homem do jogo (vezes)', v: function (p) { return p.mv || 0; }, fmt: 'i', prize: 0.8 },
    cs: { n: 'Balizas invioladas (GR)', v: function (p) { return p.pos === 'GK' ? (p.cs || 0) : 0; }, fmt: 'i', prize: 0.8 },
    ap: { n: 'Mais jogos', v: function (p) { return p.ap || 0; }, fmt: 'i', prize: 0 },
    yc: { n: 'Cartões amarelos', v: function (p) { return p.yc || 0; }, fmt: 'i', prize: 0 },
    rd: { n: 'Cartões vermelhos', v: function (p) { return p.rd || 0; }, fmt: 'i', prize: 0 },
    inj: { n: 'Lesionados agora', v: function (p) { return p.inj || 0; }, fmt: 'i', prize: 0 },
    tg: { n: 'Golos na carreira', v: function (p) { return p.tg || 0; }, fmt: 'i', prize: 0 }
  };
  var STAT_ORDER = ['g', 'as', 'ga', 'rt', 'mv', 'cs', 'ap', 'yc', 'rd', 'tg'];
  function inScope(p, lg, grp) { if (p.club < 0) return false; var c = S.clubs[p.club]; return !lg || (c.lg === lg && (grp == null || c.grp === grp)); }
  var _scopeC = null; // v124: cache por divisão/grupo durante o fim de época (evita varrer todos os jogadores 6x por grupo)
  function statList(lg, grp, key, n) {
    var D = STATS[key], pool = [], maxAp = 0, k, p, sc = _scopeC && _scopeC[lg + '|' + grp];
    if (sc) { pool = sc.pool; maxAp = sc.maxAp; }
    else for (k in S.players) { p = S.players[k]; if (inScope(p, lg, grp)) { pool.push(p); if (p.ap > maxAp) maxAp = p.ap; } }
    var minAp = D.min ? Math.max(3, Math.ceil(maxAp * 0.35)) : 0;
    var rows = pool.filter(function (p) { return (!D.min || p.ap >= minAp) && D.v(p) > 0 && (key !== 'cs' || p.pos === 'GK'); })
      .sort(function (a, b) { return D.v(b) - D.v(a) || (key === 'rt' ? b.ap - a.ap : a.ap - b.ap) || a.id - b.id; }).slice(0, n || 20);
    return rows.map(function (p, i) { return { p: p, v: D.v(p), rank: i + 1, prize: D.prize && i < 10 ? rankPrize(p.club, key, i + 1) : 0 }; });
  }
  // v108: o prémio depende só da posição na lista e da divisão (média das unidades dos clubes da divisão), não da riqueza do clube do jogador
  function lgPrizeUnit(c) { return prizeUnit(c); }
  function rankPrize(cid, key, rank) { var D = STATS[key]; return Math.round(lgPrizeUnit(S.clubs[cid]) * 30 * D.prize * (11 - rank) / 10 / 50) * 50; }
  function awardPreview(cid) {
    var c = S.clubs[cid], out = [];
    ['g', 'as', 'ga', 'rt', 'mv', 'cs'].forEach(function (k) { statList(c.lg, c.grp, k, 10).forEach(function (r) { if (r.p.club === cid) out.push({ key: k, n: STATS[k].n, rank: r.rank, p: r.p, v: r.v, amt: r.prize }); }); });
    return out;
  }
  function seasonAwards() {
    var seen = {}, got = {};
    S.clubs.forEach(function (c) { seen[c.lg + '|' + c.grp] = [c.lg, c.grp]; });
    _scopeC = {};
    Object.keys(seen).forEach(function (k) { _scopeC[k] = { pool: [], maxAp: 0 }; });
    for (var pk in S.players) { var pp = S.players[pk]; if (pp.club < 0) continue; var cc = S.clubs[pp.club], sx = _scopeC[cc.lg + '|' + cc.grp]; if (sx) { sx.pool.push(pp); if (pp.ap > sx.maxAp) sx.maxAp = pp.ap; } }
    Object.keys(seen).forEach(function (k) {
      var lg = seen[k][0], grp = seen[k][1];
      ['g', 'as', 'ga', 'rt', 'mv', 'cs'].forEach(function (key) {
        statList(lg, grp, key, 10).forEach(function (r) {
          var cid = r.p.club; if (!r.prize || cid < 0) return;
          S.clubs[cid].bal += r.prize; (got[cid] = got[cid] || []).push({ key: key, rank: r.rank, p: r.p, amt: r.prize, v: r.v });
        });
      });
    });
    _scopeC = null;
    S.awards = {};
    Object.keys(got).forEach(function (cid) {
      var c = S.clubs[cid], tot = got[cid].reduce(function (a, x) { return a + x.amt; }, 0); S.awards[cid] = got[cid];
      if (c.human >= 0) msg(S.humans[c.human], 'Prémios individuais da época: ' + money(tot), got[cid].sort(function (a, b) { return b.amt - a.amt; }).map(function (x) { return '+' + money(x.amt) + ' · ' + x.rank + 'º em "' + STATS[x.key].n + '": ' + pname(x.p) + ' (' + (STATS[x.key].fmt === 'd' ? x.v.toFixed(2) : x.v) + ')'; }).join('<br>'));
    });
  }
  // ---------- prémios por país e mundiais ----------
  var AWK = [
    ['ball', '🥇', 'Bola Dourada', 'Jogador do Ano'],
    ['young', '🌟', 'Melhor Jovem (até 21)', 'Jovem do Ano (até 21)'],
    ['boot', '👟', 'Bota de Ouro', 'Melhor Marcador'],
    ['ast', '🎯', 'Melhor Assistente', 'Melhor Assistente'],
    ['gk', '🧤', 'Luva de Ouro', 'Guarda-Redes do Ano'],
    ['mvp', '👑', 'MVP (Homem do Jogo)', 'MVP (Homem do Jogo)']
  ];
  function tierF(c) { return [1, 0.8, 0.65, 0.5][c.tier - 1] || 0.4; }
  function awScore(p) {
    var c = S.clubs[p.club], rt = p.rt / p.ap, f = clamp((c.rep + 25) / 100, 0.35, 1.2);
    return ((rt - 6) * 12 * Math.min(1, p.ap / 25) + (p.g || 0) * 0.7 + (p.as || 0) * 0.45 + (p.mv || 0) * 0.8 + (p.pos === 'GK' ? (p.cs || 0) * 0.6 : 0) + p.ca / 12) * f;
  }
  var _awAll = null;
  function awRace(cty) {
    var pool = [], maxAp = 0, k, p, src = _awAll;
    if (!src) { src = []; for (k in S.players) { p = S.players[k]; if (p.club >= 0 && p.ap > 0 && S.clubs[p.club]) src.push(p); } }
    for (var i = 0; i < src.length; i++) { p = src[i]; if (!cty || S.clubs[p.club].c === cty) { pool.push(p); if (p.ap > maxAp) maxAp = p.ap; } }
    var minAp = Math.max(3, Math.ceil(maxAp * 0.4)), el = pool.filter(function (x) { return x.ap >= minAp; }), w = !cty;
    var V = {
      ball: function (x) { return awScore(x); },
      young: function (x) { return x.age <= 21 ? awScore(x) : 0; },
      boot: function (x) { return (x.g || 0) * (w ? tierF(S.clubs[x.club]) : 1); },
      ast: function (x) { return (x.as || 0) * (w ? tierF(S.clubs[x.club]) : 1); },
      gk: function (x) { return x.pos === 'GK' ? ((x.rt / x.ap - 6) * 10 + (x.cs || 0)) * (w ? tierF(S.clubs[x.club]) : 1) : 0; },
      mvp: function (x) { return (x.mv || 0) * (w ? tierF(S.clubs[x.club]) : 1); }
    };
    var out = {};
    AWK.forEach(function (a) {
      var f = V[a[0]], top = el.filter(function (x) { return f(x) > 0; }).sort(function (x, y) { return f(y) - f(x) || y.ca - x.ca; }).slice(0, 3);
      out[a[0]] = top.map(function (x) { var c = S.clubs[x.club]; return { pid: x.id, n: fullName(x), cid: c.id, cn: c.name, v: a[0] === 'boot' ? (x.g || 0) + ' golos' : a[0] === 'ast' ? (x.as || 0) + ' assist.' : a[0] === 'mvp' ? (x.mv || 0) + 'x' : a[0] === 'gk' ? (x.cs || 0) + ' bal. inv., nota ' + (x.rt / x.ap).toFixed(2) : 'nota ' + (x.rt / x.ap).toFixed(2) + ', ' + (x.g || 0) + 'G ' + (x.as || 0) + 'A' }; });
    });
    return out;
  }
  function awCountries() { var m = {}; S.clubs.forEach(function (c) { if (c.tier <= 3) m[c.c] = 1; }); return Object.keys(m); }
  function bigAwards() {
    _awAll = []; for (var ak in S.players) { var ap0 = S.players[ak]; if (ap0.club >= 0 && ap0.ap > 0 && S.clubs[ap0.club]) _awAll.push(ap0); }
    var rec = { s: S.season, w: awRace(null), n: {} };
    awCountries().forEach(function (c) { rec.n[c] = awRace(c); });
    _awAll = null;
    var won = {};
    var give = function (r, scope, k, lbl) {
      var e = r[k] && r[k][0]; if (!e) return; var p = S.players[e.pid], c = S.clubs[e.cid]; if (!p || !c) return;
      p.aw = p.aw || []; p.aw.push({ s: S.season, k: k, t: lbl }); if (p.age <= 23 && (k === 'young' || scope === 'w')) rarUp(p, 'prémio ' + lbl); p.mor = Math.min(100, (p.mor || 70) + (scope === 'w' ? 10 : 5));
      var amt = Math.round(prizeUnit(c) * (scope === 'w' ? 60 : 20) * (k === 'ball' ? 1.5 : 1) / 50) * 50; c.bal += amt; led(c, 'prize', amt);
      (won[c.id] = won[c.id] || []).push({ t: lbl, p: fullName(p), amt: amt });
      if (k === 'ball' && scope === 'w' && c.human >= 0) ouroEv(S.humans[c.human], 'bola'); // v183: Bola de Ouro (mundo) com jogador do teu clube
    };
    AWK.forEach(function (a) { give(rec.w, 'w', a[0], a[2] + ' (mundo)'); });
    Object.keys(rec.n).forEach(function (cty) { AWK.forEach(function (a) { give(rec.n[cty], 'n', a[0], a[3] + ' (' + (NAT_PT[cty] || cty) + ')'); }); });
    S.hof = S.hof || []; S.hof.push(rec); if (S.hof.length > 30) S.hof.shift();
    S.humans.forEach(function (h) {
      var c = S.clubs[h.club], nat = rec.n[c.c] || {}, line = function (a, r) { var e = r[a[0]] && r[a[0]][0]; return e ? a[1] + ' <b>' + (r === rec.w ? a[2] : a[3]) + '</b>: ' + e.n + ' (' + e.cn + ')' + (e.cid === c.id ? ' ⭐' : '') : ''; };
      var mine = won[c.id] || [];
      msg(h, '🏆 Gala de prémios ' + S.season + '/' + String(S.season + 1).slice(2), (mine.length ? '<b>Prémios para o teu clube:</b><br>' + mine.map(function (x) { return x.t + ': ' + x.p + ' (+' + money(x.amt) + ')'; }).join('<br>') + '<br><br>' : '') +
        '<b>Mundo</b><br>' + AWK.map(function (a) { return line(a, rec.w); }).filter(Boolean).join('<br>') + '<br><br><b>' + (NAT_PT[c.c] || c.c) + '</b><br>' + AWK.map(function (a) { return line(a, nat); }).filter(Boolean).join('<br>'));
    });
  }
  function topScorers(lgId, n) {
    var out = [];
    for (var k in S.players) { var p = S.players[k]; if (p.g > 0 && p.club >= 0 && (!lgId || S.clubs[p.club].lg === lgId)) out.push(p); }
    return out.sort(function (a, b) { return b.g - a.g || a.ap - b.ap; }).slice(0, n || 20);
  }
  function searchPlayers(q) {
    var out = [];
    for (var k in S.players) {
      var p = S.players[k];
      if (q.pos && p.pos !== q.pos) continue;
      if (q.maxAge && p.age > q.maxAge) continue;
      if (q.minAge && p.age < q.minAge) continue;
      if (q.maxVal && p.val > q.maxVal) continue;
      if (q.free && p.club >= 0) continue;
      if (q.listed && !p.listed) continue;
      if (q.country && (p.club < 0 || S.clubs[p.club].c !== q.country)) continue;
      if (q.lg && (p.club < 0 || S.clubs[p.club].lg !== q.lg)) continue;
      if (q.name && (fullName(p) + ' ' + (p.club >= 0 ? S.clubs[p.club].name : '')).toLowerCase().indexOf(q.name.toLowerCase()) < 0) continue;
      if (q.exclude && p.club === q.exclude) continue;
      if (q.youth && !(p.yth || (p.club < 0 && p.age <= 18))) continue;
      out.push(p);
    }
    var key = q.sort || 'ca';
    out.sort(function (a, b) { return key === 'val' ? b.val - a.val : key === 'age' ? a.age - b.age : key === 'pa' ? starsPA(b) - starsPA(a) || b.ca - a.ca : b.ca - a.ca; });
    return out.slice(0, q.limit || 100);
  }
  function stars(v) { return clamp(Math.round((v - 30) / 34 * 2) / 2, 0.5, 5); } // 30-200 -> 0.5-5
  function starsPA(p, viewerClub) {
    var vc = viewerClub >= 0 && S.clubs[viewerClub] ? S.clubs[viewerClub] : null, sk = vc ? scoutLvl(vc) + (vc.staff && vc.staff.dof ? (vc.staff.dof.ab - 8) * 0.3 : 0) : 5;
    var noise = (viewerClub === p.club) ? 0 : ((p.id * 7919) % 21 - 10) * Math.max(0.1, 1.25 - sk / 16);
    return stars(clamp(p.pa + noise, p.ca, 200) - 0);
  }

  // ---------- gravação ----------
  // v126: gravação mais pequena. Os jogadores vão sem os campos a zero (ficam repostos ao carregar), a moral com 1 casa decimal e sem os prémios da época (S.awards repetia cópias inteiras dos jogadores)
  var PZ0 = ['yth', 'yg', 'inj', 'sus', 'ylw', 'g', 'as', 'ap', 'rt', 'tg', 'tap', 'ya', 'yas', 'yrt', 'yc', 'rd', 'mv', 'cs', 'xa', 'xg', 'fit'];
  function serialize() {
    var c = S._sq, y = S._yq, al = S._al, P = S.players, aw = S.awards, cp = {}, k, p, q, i;
    for (k in P) { p = P[k]; q = {}; for (var f in p) q[f] = p[f]; for (i = 0; i < PZ0.length; i++) if (q[PZ0[i]] === 0) delete q[PZ0[i]]; if (q.listed === false) delete q.listed; if (q.own === -1) delete q.own; if (typeof q.mor === 'number') q.mor = Math.round(q.mor * 10) / 10; cp[k] = q; }
    delete S._sq; delete S._yq; delete S._al; S.players = cp; delete S.awards;
    var str; try { str = JSON.stringify(S); } finally { S.players = P; if (aw) S.awards = aw; S._sq = c; S._yq = y; if (al) S._al = al; }
    return str;
  }

  // v154: jogos gravados antes da troca de nomes (clubes, estádios, competições): passam aos nomes novos, uma só vez (S.nm).
  // Só muda o que ainda tem exatamente o nome antigo, por isso nomes dados no editor do mundo ficam como estão.
  function migrateNames() {
    S.nm = 1;
    var R = DATA_.renames || {}, SR = DATA_.stadRenames || {}, CR = DATA_.compRenames || {}, any = false, k;
    var oldOf = {};
    S.clubs.forEach(function (c) { if (c.ytb == null && !c.on && R[c.name]) { oldOf[c.id] = c.name; c.name = R[c.name]; any = true; if (c.stad) { if (SR[c.stad]) c.stad = SR[c.stad]; else if (c.stad === 'Estádio do ' + oldOf[c.id]) c.stad = 'Estádio do ' + c.name; } } });
    S.clubs.forEach(function (c) { // equipas jovens: "<clube antigo> Juniores" -> "<clube novo> Juniores"
      if (c.ytb == null) return; var o = oldOf[c.ytb], m = S.clubs[c.ytb]; if (o == null || !m) return;
      if (c.name.indexOf(o + ' ') === 0) c.name = m.name + c.name.slice(o.length);
      if (c.stad && SR[c.stad]) c.stad = SR[c.stad]; else if (c.stad && c.stad === 'Estádio do ' + o) c.stad = 'Estádio do ' + m.name;
    });
    Object.keys(S.leagues || {}).forEach(function (id) { var L = S.leagues[id]; if (L && CR[L.name]) L.name = CR[L.name]; });
    Object.keys(S.cups || {}).forEach(function (id) { var C = S.cups[id]; if (C && CR[C.name]) C.name = CR[C.name]; });
    var keys = Object.keys(R).concat(Object.keys(CR)), re = null;
    function esc(t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
    if (keys.length) re = new RegExp('<b>(' + keys.map(esc).join('|') + ')</b>', 'g');
    function fix(t) { if (typeof t !== 'string') return t; if (R[t]) return R[t]; if (CR[t]) return CR[t]; return re ? t.replace(re, function (m, n) { return '<b>' + (R[n] || CR[n]) + '</b>'; }) : t; }
    function walk(o, d) { if (!o || typeof o !== 'object' || d > 6) return; for (var i in o) { var v = o[i]; if (typeof v === 'string') o[i] = fix(v); else walk(v, d + 1); } }
    walk(S.hist, 0); walk(S.news, 0); walk(S.records, 0);
    S.humans.forEach(function (h) { walk(h.msgs, 0); });
    return any;
  }
  // v155: competições europeias e internacionais renomeadas (DATA.euRenames). Corre uma só vez (S.nm 2) sobre troféus, histórico, notícias e mensagens.
  function migrateEuro() {
    S.nm = 2;
    var ER = DATA_.euRenames || {}, keys = Object.keys(ER).sort(function (a, b) { return b.length - a.length; });
    if (!keys.length) return;
    var re = new RegExp(keys.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'g');
    function fix(t) { return typeof t === 'string' ? t.replace(re, function (m) { return ER[m]; }) : t; }
    function walk(o, d) { if (!o || typeof o !== 'object' || d > 6) return; for (var i in o) { var v = o[i]; if (typeof v === 'string') o[i] = fix(v); else walk(v, d + 1); } }
    ['hist', 'news', 'records', 'intl', 'eu', 'cl', 'po', 'awards'].forEach(function (k) { walk(S[k], 0); });
    S.clubs.forEach(function (c) { walk(c.hist, 0); });
    S.humans.forEach(function (h) { walk(h.msgs, 0); walk(h.trophies, 0); });
  }
  function load(str) {
    S = JSON.parse(str); try { loanMsgRepair(); } catch (e) { } try { msgPurge(true); } catch (e) { } if (!S.nm) migrateNames(); if (S.nm < 2) migrateEuro(); S.awards = S.awards || {}; for (var zk in S.players) { var zp = S.players[zk]; if (!zp) continue; for (var zi = 0; zi < PZ0.length; zi++) if (zp[PZ0[zi]] === undefined) zp[PZ0[zi]] = 0; if (zp.listed === undefined) zp.listed = false; if (zp.own === undefined) zp.own = -1; }
    S.mkt = S.mkt || []; S.debts = S.debts || []; S.addons = S.addons || []; S.neg = S.neg || {}; S.sched = S.sched || []; S.eu = S.eu || {}; S.po = S.po || {}; S.intl = S.intl || []; S.clubs.forEach(ensureFac); S.clubs.forEach(function (c) { if (c.tac && !c.tac.ins) c.tac.ins = { press: 1, width: 1, tempo: 1, line: 1, pass: 1 }; });
    S.clubs.forEach(function (c) { if (c.emb && !embCheck(c.emb)) c.emb = null; }); // v299: um save editado não pode meter símbolo/cores inválidos (vão para o SVG)
    S.clubs.forEach(function (c) { if (c.ac == null) c.ac = clamp(Math.round(c.rep / 6) + 1, 1, 20); if (c.sc == null) c.sc = clamp(Math.round(c.rep / 7) + 1, 1, 20); });
    for (var pk in S.players) { var pp = S.players[pk]; if (pp && (pp.rar == null || !S.rv)) pp.rar = rarFromPa(pp.pa); } S.rv = 2;
    if (!S.tv) { for (var tk in S.players) { var tp = S.players[tk]; if (tp && tp.tal === undefined) genTal(tp, tp.yth && tp.club >= 0); } S.tv = 1; }
    S.humans.forEach(function (h) { h.watch = h.watch || []; h.ws = h.ws || {}; h.seen = h.seen || []; h.scout = h.scout || { cn: '', pos: '', maxAge: 0 }; h.yres = h.yres || []; });
    buildIndex();
    S.humans.forEach(function (h) { ensureBoard(h); lvMigrate(h); });
    // v100: jogos antigos sem nacionalidade: usa a do país do clube (ou Portugal) e põe contrato válido
    Object.keys(S.players).forEach(function (k) { var p = S.players[k]; if (!p) return; if (!p.nat) { var cc = p.club >= 0 && S.clubs[p.club] ? DATA_.countries[S.clubs[p.club].c] : null; p.nat = cc ? cc.nat : 'POR'; } if (p.club >= 0 && p.cy == null) p.cy = S.season + RT() * 1; });
    if (!S.bv) { // v99: a confiança da direção era calculada pela reputação e não pela tabela; reposição única
      S.humans.forEach(function (h) { if (h.board && h.board.conf < 65) { h.board.conf = 65; msg(h, 'A direção reviu a avaliação', 'Havia um erro no cálculo da confiança: a direção olhava para a reputação do clube e não para a classificação real. Foi corrigido e a confiança voltou aos <b>65%</b>.'); } });
      S.bv = 1;
    }
    if (S.bv < 2) { // v101: objetivos "Evitar a descida" com posição impossível (negativa) nas divisões com vários grupos; recalcula e repõe a confiança
      S.clubs.forEach(function (c) { c._obj = objective(c); });
      S.humans.forEach(function (h) { if (h.board && h.board.conf < 65) { h.board.conf = 65; msg(h, 'A direção reviu o objetivo', 'O objetivo da época estava mal calculado e a direção achava que estavas sempre abaixo dele. Foi corrigido e a confiança voltou aos <b>65%</b>.'); } });
      S.bv = 2;
    }
    if (!S.ev) { // v47: os antigos "juvenis" passam a Juniores; abrem-se os escalões que a academia já permite
      S.humans.forEach(function (h) { var c = S.clubs[h.club], op = seedEsc(c); if (op.length) msg(h, 'Novos escalões na academia', 'A academia passa a ter escalões: os teus antigos juvenis são agora os <b>Juniores</b> (16-18 anos). Com a academia no nível ' + c.ac + ' abriram também: <b>' + op.join(', ') + '</b>, e chegaram os primeiros jovens. Vê o separador Academia.'); });
      S.ev = 1;
    }
    if (!S.f7) { // v76: futebol de 7 nos Juniores e Juvenis: cada clube fica com pelo menos 7 juniores (e os escalões abertos com o mínimo do formato)
      S.clubs.forEach(function (c) { if (c.isB) return; var n = juniors(c.id).length; if (n < ytN()) makeYouth(c, ytN() - n, true, JUN); if (c.human >= 0) seedEsc(c); });
      S.f7 = 1; buildIndex();
    }
    if (!S.tzm) { S.humans.forEach(function (h) { if (!h.tz) h.tzOld = 1; }); S.tzm = 1; } // v125: saves antigos não repetem os tutoriais de cada zona
    if (!S.rq61) { rarCheck(true); S.rq61 = 1; }
    if (!S.rq62) { rarRecover(); S.rq62 = 1; } // v252: saves que já perderam raridades ao mudar de época recuperam as que o histórico prova // v61: raridades já conhecidas ao carregar não voltam a ficar por descobrir
    S._dref = null; ageSweep(); S.dob = 1; // v81: saves antigos ganham datas de nascimento coerentes com a idade de hoje
    S.humans.forEach(function (h) { try { cxMigra(h); } catch (e) { } }); // v360: saves antigos: os contornos e molduras que já tinham ganham 1 época
    buildIndex(); return S;
  }

  function nextOppText(cid) {
    var f = S.fx.filter(function (x) { return !x.done && (x.h === cid || x.a === cid); }).sort(function (a, b) { return a.w - b.w; })[0];
    return f;
  }
  function compName(f) {
    if (f.comp === 'YT' && f.lgm) return f.rn || 'Liga de jovens';
    if (f.comp === 'YT') return 'Torneio de espera · juniores' + (f.rn ? ' – ' + f.rn : '');
    if (f.comp === 'TR') return 'Jogo de treino · não conta para a tabela';
    if (f.comp === 'CL') return 'Grande Taça Europeia' + (f.rn ? ' – ' + f.rn : '');
    if (f.comp === 'SUC') return 'Supertaça Continental';
    if (f.comp.indexOf('SUP_') === 0) return SUP_NAME[f.comp.slice(4)];
    if (f.comp.indexOf('PO_') === 0) return 'Play-off · ' + S.leagues[f.comp.slice(3)].name + (f.rn ? ' – ' + f.rn : '');
    if (f.comp === 'EL' || f.comp === 'ECL') return EU_CFG[f.comp].name + (f.rn ? ' – ' + f.rn : '');
    if (f.comp.indexOf('CUP_') === 0) return S.cups[f.comp.slice(4)].name + (f.rn ? ' – ' + f.rn : '');
    var L = S.leagues[f.comp]; return L.name;
  }

  function changeClub(hIdx, cid) {
    var h = S.humans[hIdx], old = S.clubs[h.club], nc = S.clubs[cid];
    if (nc.human >= 0) return false;
    old.human = -1; old.tac.auto = true; autoLineup(old);
    nc.human = hIdx; nc.tac.auto = false; h.club = cid; autoLineup(nc); seedEsc(nc);
    nc._obj = objective(nc); ensureBoard(h);
    msg(h, 'Novo clube: ' + nc.name, 'Assinaste pelo <b>' + nc.name + '</b>. Objetivo: <b>' + nc._obj.txt + '</b>. Orçamento: <b>' + money(budget(nc)) + '</b>.');
    return true;
  }
  function addHuman(name, cid, color) {
    var nc = S.clubs[cid]; if (nc.human >= 0) return false;
    var h = newHuman(name, cid, color); h.msgs = [];
    if (S.season === 2026 && S.week <= 1) ycInit(h);
    S.humans.push(h); nc.human = S.humans.length - 1; nc.tac.auto = false; autoLineup(nc); seedEsc(nc); nc._obj = objective(nc);
    msg(h, 'Bem-vindo ao ' + nc.name + '!', 'Objetivo para esta época: <b>' + nc._obj.txt + '</b>. Orçamento: <b>' + money(budget(nc)) + '</b>.');
    return true;
  }

  // ---------- editor ----------
  function edClean(id) {
    S.clubs.forEach(function (c) { c.tac.xi = c.tac.xi.map(function (x) { return x === id ? -1 : x; }); c.tac.subs = c.tac.subs.filter(function (x) { return x !== id; }); });
  }
  function edFix(cid) { var c = S.clubs[cid]; if (!c) return; try { if (c.tac.auto || c.human < 0) autoLineup(c); else validateLineup(c); } catch (e) {} }
  function edCreatePlayer(o) {
    var p = newPlayer({ pos: o.pos, ca: o.ca, age: o.age, origin: o.origin || 'POR', club: o.club });
    if (o.fn) p.fn = o.fn; if (o.ln) p.ln = o.ln; if (o.nat) p.nat = o.nat;
    edFix(o.club); return p;
  }
  function edDeletePlayer(id) {
    var p = S.players[id]; if (!p) return; var c = p.club;
    moveIdx(p, -1); edClean(id);
    S.offers.forEach(function (o) { if (o.pid === id && o.st === 'pend') o.st = 'void'; });
    delete S.players[id]; edFix(c);
  }
  function edMovePlayer(id, to) {
    var p = S.players[id]; if (!p || p.club === to) return; var from = p.club;
    edClean(id); moveIdx(p, to); p.listed = false;
    if (to >= 0 && p.cy <= S.season) p.cy = S.season + RT() * 2;
    edFix(from); edFix(to);
  }
  return {
    newWorld: newWorld, assignHumans: assignHumans, youthOf: youthOf, ESC: ESC, JUN: JUN, AC_MAX: AC_MAX, escOf: escOf, escCap: escCap, escList: escList, escOpen: escOpen, escForAge: escForAge, juniors: juniors, escOpp: escOpp, youthRoom: youthRoom, escPlace: escPlace, ageOuts: ageOuts, releaseComp: releaseComp, ageOutNext: ageOutNext, ageOutInfo: ageOutInfo, promoteYouth: promoteYouth, promoteCheck: promoteCheck, releaseYouth: releaseYouth, upgrade: upgrade, upgradeCost: upgradeCost, loanOut: loanOut, loanRespond: loanRespond, loanMsgRepair: loanMsgRepair, msgPurge: msgPurge, msgStale: msgStale, loanIn: loanIn, EU_CFG: EU_CFG, SUP_NAME: SUP_NAME, FAC: FAC, FAC_KEYS: FAC_KEYS, facBase: facBase, facCost: facCost, facWeeks: facWeeks, facUpgrade: facUpgrade, expandCost: expandCost, stadExpand: stadExpand, stadMax: stadMax, stadRoom: stadRoom, expandPlan: expandPlan, licCost: licCost, licWeeks: licWeeks, buyLic: buyLic, LIC_MAX: LIC_MAX, setTix: setTix, gatePreview: gatePreview, tixBest: tixBest, basePrice: basePrice, upkeep: upkeep, facMult: facMult, ensureFac: ensureFac, detail: detail, detailKeys: detailKeys, dv: dv, prizeRules: prizeRules, dealMeter: dealMeter, dealHint: dealHint, dealPropose: dealPropose, dealRespond: dealRespond, dealAcceptCounter: dealAcceptCounter, dealWithdraw: dealWithdraw, contractPreview: contractPreview, contractNegotiate: contractNegotiate, setSignFee: setSignFee, signPricing: signPricing, SIGN_GOLD: SIGN_GOLD, MIN_SQUAD: MIN_SQUAD, describeT: describeT, normT: normT, offerT: offerT, swapVal: swapVal, ROLE_ORD: ROLE_ORD, ROLE_PT: ROLE_PT, wantedRole: wantedRole, dealAsk: dealAsk, cashNow: cashNow, loanCheck: loanCheck, scoutNow: scoutNow, youthWage: youthWage, freeKids: freeKids,
    edCreatePlayer: edCreatePlayer, edDeletePlayer: edDeletePlayer, edMovePlayer: edMovePlayer, edFix: edFix, attrBase: attrBase,
    changeClub: changeClub, addHuman: addHuman, mundoMigrar: mundoMigrar, CL_ALLOC: CL_ALLOC,
    get S() { return S; }, set S(v) { S = v; },
    POS: POS, POS_PT: POS_PT, POS_LONG: POS_LONG, ATTR_OUT: ATTR_OUT, ATTR_GK: ATTR_GK, FORMATIONS: FORMATIONS, INS: INS, INS_DEF: INS_DEF, MENT: MENT, WINDOW: WINDOW, WIN_S: WIN_S, WIN_W: WIN_W, winEnd: winEnd, LEAGUE_LAST: LEAGUE_LAST, SEASON_WEEKS: SEASON_WEEKS,
    newGame: newGame, squad: squad, attrs: attrs, pname: pname, fullName: fullName, money: money, moneyX: moneyX, prizeUnit: prizeUnit, budget: budget, wageBill: wageBill,
    objective: objective, badName: badName, autoLineup: autoLineup, validateLineup: validateLineup, lineupOf: lineupOf, teamStrength: teamStrength, eff: eff, suit: suit,
    standings: standings, weekFixtures: weekFixtures, humanFixtures: humanFixtures, simOthers: simOthers, simFixture: simFixture, applyResult: applyResult,
    tjAplicarVivo: tjAplicarVivo, yOppPick: yOppPick, // v207: Torneio Jovem ao vivo (linha própria, para não dar conflito com as outras versões)
    LiveMatch: LiveMatch, endWeek: endWeek, weekDate: weekDate, msg: msg, topScorers: topScorers, searchPlayers: searchPlayers,
    askingPrice: askingPrice, wageDemand: wageDemand, makeOffer: makeOffer, completeTransfer: completeTransfer, contractOK: contractOK,
    respondOffer: respondOffer, signFree: signFree, release: release, renew: renew, renewDemand: renewDemand, starsPA: starsPA, stars: stars,
    escOpt: escOpt, setEscOpt: setEscOpt, ylgPending: ylgPending, ylgLive: ylgLive, ylgApply: ylgApply, swapWait: swapWait, capCanChange: capCanChange, capWaitLeft: capWaitLeft, capAbsent: capAbsent, CAP_COOL: CAP_COOL, CAP_CEIL: CAP_CEIL, sentContract: sentContract, youthSend: youthSend, youthSendCheck: youthSendCheck, seedRnd: seedRnd, nowT: nowT, sellLock: sellLock, sellLockTxt: sellLockTxt, sgTake: sgTake, SELL_LOCK: SELL_LOCK, dayDate: dayDate, dayDateY: dayDateY, dobStr: dobStr, nextBday: nextBday, ageAt: ageAt, today: today, setAge: setAge, ageSweep: ageSweep, newsAll: newsAll, msgWhen: msgWhen, msgDate: msgDate, msgSort: msgSort, setDay: setDay, trialDemand: trialDemand, repLabel: repLabel, appealGap: appealGap, NAT_PT: NAT_PT, injType: injType, agentOf: agentOf, ldrOf: ldrOf, captainOf: captainOf, setCaptain: setCaptain, renamePlayer: renamePlayer, changePos: changePos, posOpts: posOpts, wageCut: wageCut, wageCutUsed: wageCutUsed, cutsLeft: cutsLeft, CUT_MAX: CUT_MAX, wageCutNew: wageCutNew, WAGE_MIN: WAGE_MIN, nameCool: nameCool, clubRename: clubRename, clubEmblem: clubEmblem, embBlocked: embBlocked, embSame: embSame, embCheck: embCheck, EMB_N: EMB_N, MM: MM, MM_USOS: MM_USOS, medalList: medalList, medalCheck: medalCheck, MEDAIS: MEDAIS, medalUse: medalUse, medalEpoca: medalEpoca, RAR_NORM_MAX: RAR_NORM_MAX, RAR_WAIT: RAR_WAIT, mmUsosHtml: mmUsosHtml, mmOf: mmOf, mmClubCost: mmClubCost, reqRespond: reqRespond, IB: IB, oppReport: oppReport, setSP: setSP, setPI: setPI, LED_CATS: LED_CATS, loanRecall: loanRecall, loansOut: loansOut, onTrialX: 0, STAFF_ROLES: STAFF_ROLES, STAFF_ORDER: STAFF_ORDER, stfBuy: function (cd, c) { var w = Math.round(staffWage(cd.ab, c) * (cd.from >= 0 ? 1.15 : 1) / 10) * 10; return { w: w, cost: Math.round(w * 8 * (1 - skOfClub(c, 'com', 'R') / 100)) + (cd.from >= 0 && S.clubs[cd.from] ? cd.w * 12 : 0), buy: cd.from >= 0 && S.clubs[cd.from] ? cd.w * 12 : 0 }; }, stfHire: stfHire, stfFire: stfFire, stfName: stfName, stfAb: stfAb, staffWage: staffWage, staffBill: staffBill, boardAsk: boardAsk, boardCalc: boardCalc, fmInfo: fmInfo, fmTxt: fmTxt, ensureBoard: ensureBoard, youthTrain: youthTrain, ytrainCost: ytrainCost, waitMatch: waitMatch, ySide: ySide, escFmt: escFmt, seedEsc: seedEsc, fmtForms: fmtForms, fmtOk: fmtOk, ytN: ytN, waitOpp: waitOpp, waitLive: waitLive, waitApply: waitApply, YT: YT, ytNow: ytNow, ytLineup: ytLineup, ytQuick: ytQuick, ytApply: ytApply, loanOpts: loanOpts, loanLine: loanLine, nextOpen: nextOpen, onTrial: onTrial, prospectDismiss: prospectDismiss, trialSign: trialSign, scoutRegions: scoutRegions, scoutSlots: scoutSlots, scoutPer: scoutPer, scoutRest: scoutRest, scoutCost: scoutCost, scoutSend: scoutSend, scoutRecall: scoutRecall, prospectSign: prospectSign, prospectFee: prospectFee, SC_GROUPS: SC_GROUPS, regionById: regionById, trialKeep: trialKeep, trialInfo: trialInfo, TRIAL_WEEKS: TRIAL_WEEKS, STATS: STATS, STAT_ORDER: STAT_ORDER, statList: statList, TAL: TAL, tl: tl, RAR: RAR, RCAP: RCAP, rarCap: rarCap, rarUp: rarUp, canTrain: canTrain, rarOf: rarOf, rarKnown: rarKnown, rarReveal: rarReveal, rvNext: rvNext, rvLater: rvLater, rarCheck: rarCheck, posFit: posFit, AWK: AWK, awRace: awRace, awCountries: awCountries, bigAwards: bigAwards, awardPreview: awardPreview, mvpPrize: mvpPrize, adCash: adCash, adCashAmt: adCashAmt, adCashClub: adCashClub, adCashDay: adCashDay, adBuff: adBuff, adLeft: adLeft, AD_CFG: AD_CFG, ritmoLigar: ritmoLigar, serialize: serialize, load: load, nextOppText: nextOppText, compName: compName, winnerOf: winnerOf, freeAgents: freeAgents, prunePool: prunePool, dispProt: dispProt, PODA: PODA, buildIndex: buildIndex,
    SK: SK, SK_GAP: SK_GAP, skAmp: skAmp, skOpen: skOpen, skVal: skVal, skSide: skSide, skWait: skWait, skSet: skSet, coachBase: coachBase, ctEnsure: ctEnsure, ctAct: ctAct, lvF: lvF,
    PZ: PZ, evInfo: evInfo, evOpen: evOpen, evOnline: evOnline, evBola: evBola, btCompra: btCompra, btLojaQ: btLojaQ, BT_LOJA_MAX: BT_LOJA_MAX, evTorneioNovo: evTorneioNovo, evTorneioOpen: evTorneioOpen, evTorneioValor: evTorneioValor, btInfo: btInfo, btPrev: btPrev, btPick: btPick, BT: BT, BT_ID: BT_ID, BT_MES: BT_MES, BT_TETO: BT_TETO, BT_EPOCA: BT_EPOCA, TJ_SEM: TJ_SEM, TJ_MIN: TJ_MIN, TJ_MAX: TJ_MAX, cxMigra: cxMigra, cxAvisos: cxAvisos, loginDia: loginDia, LOGIN_PREM: LOGIN_PREM, evMatch: evMatch, evNow: evNow, evTema: evTema, EV_PREM: EV_PREM, EV_MESES: EV_MESES, evVisual: evVisual, evCosList: evCosList, evEquip: evEquip, evUnequip: evUnequip, evBon: evBon, plBon: plBon, bonTxt: bonTxt, bonNota: bonNota, BON_CAP: BON_CAP, CX: CX, CX_RAR: CX_RAR, CX_ID: CX_ID, EV_MAX: EV_MAX, EV_LIM: EV_LIM, EV_FMT: EV_FMT, cgList: cgList, trList: trList, trClaim: trClaim, trMatch: trMatch, TR_DEF: TR_DEF, TR_BOX: TR_XP.map(function (q) { return q === 0; }), TR_XP: TR_XP, PZ_KEYS: PZ_KEYS, PZ_CAP: PZ_CAP, pzCur: pzCur, pzOpen: pzOpen, pzDone: pzDone, pzOuro: pzOuro, pzOuroTroca: pzOuroTroca, setOuroHook: function (f) { ouroHook = f; }, setLoja: function (on) { LOJA_ON = !!on; }, pzStreak: pzStreak, pzInfo: pzInfo, pzEnsure: pzEnsure, pzGive: pzGive,
    RW_IT: RW_IT, RW_N: RW_N, RW_PICK: RW_PICK, RW_PTS: RW_PTS, rwCur: rwCur, rwPick: rwPick, rwFlip: rwFlip, rwDone: rwDone, ycCur: ycCur, ycPick: ycPick, ycDone: ycDone, YC_N: YC_N, YC_PICK: YC_PICK, rwAges: rwAges, goldWage: goldWage, goldWhy: goldWhy, goldMax: goldMax, teamQ: teamQ, invOf: invOf, invPts: invPts, invLvl: invLvl, invLvlStad: invLvlStad, lvlStadPlan: lvlStadPlan, invClk: invClk, faixaIniciar: faixaIniciar, faixaCancelar: faixaCancelar, dilemaResp: dilemaResp, feriasLigar: feriasLigar, feriasParar: feriasParar, FER: FER, DIL: DIL, FX: FX, FX_SLOTS: FX_SLOTS, bancoDia: bancoDia, BANCO: BANCO, CLK: CLK, CLK_KEYS: CLK_KEYS, projInfo: projInfo, projOf: projOf, projLeftDays: projLeftDays, WEEK_DAYS: WEEK_DAYS, invDbl: invDbl, mestreOk: mestreOk, shopMestreList: shopMestreList, shopMestreCheck: shopMestreCheck, shopMestre: shopMestre, shopRename: shopRename, shopRenameCheck: shopRenameCheck, shopEvo: shopEvo, shopPack: shopPack,
    tmInfo: tmInfo, TM_PZ: TM_PZ, TM_XP: TM_XP, torneioJovem: torneioJovem, tjInfo: tjInfo, TJ: TJ, dmDia: dmDia, dmList: dmList, DM_COIN: DM_COIN, DM_CAP: DM_CAP, mtList: mtList, MT_XP: MT_XP,
    msList: msList, treinoInfo: treinoInfo, treinoAmigavel: treinoAmigavel, treinoRivais: treinoRivais, treinoJogo: treinoJogo, treinoLive: treinoLive, TR: TR, msTac: msTac, MS_XP: MS_XP, LV_MAX: LV_MAX, lvXp: lvXp, coachLv: coachLv, lvEff: lvEff, FEAT: FEAT, featOf: featOf, featOpen: featOpen, coachXp: coachXp,
    rwCash: rwCash, worldCatalog: worldCatalog, mundoAdd: mundoAdd, mundoDrop: mundoDrop, mundoPublico: mundoPublico, mundoPrivado: mundoPrivado, mundoSetPrivado: mundoSetPrivado, valueOf: valueOf, wageFor: wageFor, leagueRank: leagueRank, teamLevel: teamLevel, xgPair: xgPair, penalties: penalties
  };
})();
if (typeof module !== 'undefined') module.exports = G;
