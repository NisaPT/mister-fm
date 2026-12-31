// v299: 80 símbolos de clube desenhados em código (originais, em contorno), com 3 cores editáveis: linhas (l), logo (g) e fundo (f).
// Tudo SVG leve (sem imagens): cada símbolo é uma "receita" em EMB.SPEC (escudo, campo, figura, enfeites) e o desenho sai de EMB.svg(i, cores).
// Área de desenho: viewBox 0 0 100 115 (a mesma proporção do emblema antigo, 40x46).
var EMB = (function () {
  var L, G, F, CUR = 1, UID = 0, PI = Math.PI;
  function f1(n) { return Math.round(n * 10) / 10; }
  function w(k) { return f1((k || 2.2) / CUR); }
  function col(x) { return x === 'G' ? G : x === 'F' ? F : x === 'L' ? L : 'none'; }
  function p(d, fill, k, ex) { return '<path d="' + d + '" fill="' + col(fill) + '" stroke="' + L + '" stroke-width="' + w(k) + '" stroke-linejoin="round" stroke-linecap="round"' + (ex || '') + '/>'; }
  function c(cx, cy, r, fill, k) { return '<circle cx="' + f1(cx) + '" cy="' + f1(cy) + '" r="' + f1(r) + '" fill="' + col(fill) + '" stroke="' + L + '" stroke-width="' + w(k) + '"/>'; }
  function ell(cx, cy, rx, ry, rot, fill, k) { return '<ellipse cx="' + f1(cx) + '" cy="' + f1(cy) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" transform="rotate(' + (rot || 0) + ' ' + f1(cx) + ' ' + f1(cy) + ')" fill="' + col(fill) + '" stroke="' + L + '" stroke-width="' + w(k) + '"/>'; }
  // linha grossa com contorno: traço de linhas por baixo e traço do logo por cima
  function thick(d, wd) { var bw = 2.2 / CUR; return '<path d="' + d + '" fill="none" stroke="' + L + '" stroke-width="' + f1(wd + 2 * bw) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + G + '" stroke-width="' + f1(wd) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function grp(tx, ty, s, rot, fn) { CUR *= s; var o = '<g transform="translate(' + f1(tx) + ' ' + f1(ty) + ')' + (rot ? ' rotate(' + rot + ')' : '') + ' scale(' + s + ')">' + fn() + '</g>'; CUR /= s; return o; }
  function mir(fn) { return '<g transform="scale(-1 1)">' + fn() + '</g>'; }
  function poly(pts) { return 'M' + pts.map(function (q) { return f1(q[0]) + ' ' + f1(q[1]); }).join(' L') + ' Z'; }
  function starPts(r, ri, n) { var a = [], i; n = n || 5; for (i = 0; i < n * 2; i++) { var rr = i % 2 ? ri : r, an = -PI / 2 + i * PI / n; a.push([rr * Math.cos(an), rr * Math.sin(an)]); } return a; }

  // ---- penas / asas (leque de penas) ----
  function fan(cx, cy, n, len, a0, a1, wid, short) {
    var o = '', i, ang, ln;
    for (i = 0; i < n; i++) {
      ang = a0 + (a1 - a0) * (n > 1 ? i / (n - 1) : 0); ln = len * (1 - (short || 0) * Math.abs(i - (n - 1) / 2) / Math.max(1, (n - 1) / 2));
      o += p('M0 0 Q' + f1(wid) + ' ' + f1(-ln * .5) + ' 0 ' + f1(-ln) + ' Q' + f1(-wid) + ' ' + f1(-ln * .5) + ' 0 0Z', 'G', 1.7).replace('<path ', '<path transform="translate(' + f1(cx) + ' ' + f1(cy) + ') rotate(' + f1(ang) + ')" ');
    }
    return o;
  }

  // ---- figuras (coordenadas locais, caixa de -20 a 20) ----
  var CH = {};
  CH.ball = function () {
    var id = 'eb' + (++UID), o = '<clipPath id="' + id + '"><circle r="18"/></clipPath>' + c(0, 0, 18, 'F', 2) + '<g clip-path="url(#' + id + ')">', i, j, a, pts;
    for (i = 0; i < 5; i++) {
      a = (-90 + 72 * i) * PI / 180; pts = [];
      for (j = 0; j < 5; j++) { var b = a + PI + j * 72 * PI / 180; pts.push([17 * Math.cos(a) + 6.6 * Math.cos(b), 17 * Math.sin(a) + 6.6 * Math.sin(b)]); }
      o += p(poly(pts), 'G', 1.6);
      o += p('M' + f1(6.6 * Math.cos(a)) + ' ' + f1(6.6 * Math.sin(a)) + ' L' + f1(10.4 * Math.cos(a)) + ' ' + f1(10.4 * Math.sin(a)), '', 1.6);
    }
    pts = []; for (j = 0; j < 5; j++) { var d = (-90 + 72 * j) * PI / 180; pts.push([6.6 * Math.cos(d), 6.6 * Math.sin(d)]); }
    return o + '</g>' + p(poly(pts), 'G', 1.6) + c(0, 0, 18, '', 2.2);
  };
  CH.star = function () { return p(poly(starPts(19, 7.6)), 'G'); };
  CH.sstar = function () { var o = p(poly(starPts(15, 6.2)), 'G'), i; for (i = 0; i < 5; i++) { var a = (-90 + 72 * i) * PI / 180; o += c(18.5 * Math.cos(a), 18.5 * Math.sin(a), 2.2, 'G', 1.6); } return o; };
  CH.star2 = function () { return grp(-9, -1, 1, 0, function () { return p(poly(starPts(9, 3.6)), 'G'); }) + grp(9, -1, 1, 0, function () { return p(poly(starPts(9, 3.6)), 'G'); }); };
  CH.star2ball = function () { return grp(-9, -12, 1, 0, function () { return p(poly(starPts(7.5, 3)), 'G'); }) + grp(9, -12, 1, 0, function () { return p(poly(starPts(7.5, 3)), 'G'); }) + grp(0, 8, .62, 0, CH.ball); };
  CH.crown = function () { return p('M-15 9 L-17 -9 L-8.5 -1 L0 -13 L8.5 -1 L17 -9 L15 9Z', 'G') + p('M-15 9 H15 V14 H-15Z', 'G') + c(-17, -10, 2.2, 'G', 1.6) + c(0, -14, 2.2, 'G', 1.6) + c(17, -10, 2.2, 'G', 1.6); };
  CH.tower = function () { return p('M-9 17 V-3 H-12 V-15 H-7 V-10 H-2.5 V-15 H2.5 V-10 H7 V-15 H12 V-3 H9 V17Z', 'G') + p('M-3.5 17 V9 Q0 4 3.5 9 V17', 'F', 1.7) + p('M-9 -3 H9', '', 1.5); };
  CH.anchor = function () { return c(0, -14.5, 3.4, '', 2.4) + thick('M0 -10 V15', 3) + thick('M-7 -6 H7', 2.6) + thick('M-14 4 Q-12 15.5 0 16 Q12 15.5 14 4', 2.6) + p('M-15 7 L-19.5 3 L-13 1Z', 'G', 1.7) + p('M15 7 L19.5 3 L13 1Z', 'G', 1.7); };
  function sword() { return p('M0 -21 L3.2 -15 V6 H-3.2 V-15Z', 'G') + p('M-8 6 H8 V9.5 H-8Z', 'G') + p('M-1.7 9.5 H1.7 V17 H-1.7Z', 'G') + c(0, 19.2, 2.4, 'G', 1.7); }
  CH.sword1 = sword;
  CH.swords = function () { return grp(0, 0, .96, 42, sword) + grp(0, 0, .96, -42, sword); };
  function sabre() { return p('M0 -21 Q8 -8 3 6 H-3 Q1 -8 0 -21Z', 'G') + p('M-8 6 H8 V9.5 H-8Z', 'G') + p('M-1.7 9.5 H1.7 V17 H-1.7Z', 'G') + c(0, 19.2, 2.4, 'G', 1.7); }
  CH.sabres = function () { return grp(0, 0, .96, 40, sabre) + grp(0, 0, .96, -40, function () { return mir(sabre); }); };
  function axe() { return thick('M0 -15 V19', 3) + p('M1.5 -19 Q16 -16 15 -2 Q9 -6 1.5 -6Z', 'G') + p('M-1.5 -17 L-6 -17 L-1.5 -10Z', 'G', 1.7); }
  CH.axesw = function () { return grp(0, 0, .96, -40, axe) + grp(0, 0, .96, 42, sword); };
  function key() { return c(0, -14, 5.4, 'G') + c(0, -14, 2, 'F', 1.6) + p('M-1.8 -8.6 H1.8 V16 H-1.8Z', 'G', 1.8) + p('M1.8 8 H7.5 V12 H1.8Z', 'G', 1.7) + p('M1.8 13.5 H5.2 V16.5 H1.8Z', 'G', 1.7); }
  CH.keys = function () { return grp(0, 1, .95, 42, key) + grp(0, 1, .95, -42, key); };
  CH.keysstar = function () { return CH.keys() + grp(0, -16, .4, 0, CH.star); };
  CH.key1 = function () { return grp(0, 1, 1, -35, key); };
  CH.torch = function () { return p('M-4.5 -1 H4.5 L2.8 19 H-2.8Z', 'G') + p('M0 -22 Q10 -12 5 -4 Q0 0 -5 -4 Q-10 -12 0 -22Z', 'G') + p('M0 -14 Q4 -8 0 -4 Q-3 -8 0 -14Z', 'F', 1.5) + p('M-6 -1 H6', '', 2); };
  CH.trident = function () { return thick('M0 -4 V19', 3) + thick('M-10 -13 V-6 Q-10 2.5 0 3 Q10 2.5 10 -6 V-13', 2.6) + p('M0 -21 L4.4 -12 H1.6 V-3 H-1.6 V-12 H-4.4Z', 'G', 1.8) + p('M-10 -20 L-13.5 -12.5 H-6.5Z', 'G', 1.7) + p('M10 -20 L13.5 -12.5 H6.5Z', 'G', 1.7); };
  CH.fleur = function () {
    var half = function () { return p('M-2.5 3 Q-10 -14 -16 -4 Q-19 5 -8 6.5 L-3 5Z', 'G', 1.9); };
    return p('M0 -21 Q9 -11 3.6 3 L0 5 L-3.6 3 Q-9 -11 0 -21Z', 'G', 1.9) + half() + mir(half) + p('M-9 8 H9 V11.5 H-9Z', 'G', 1.8) + p('M-3 11.5 Q-3.5 16 -7 18.5 Q0 16.5 7 18.5 Q3.5 16 3 11.5Z', 'G', 1.8);
  };
  CH.compass = function () {
    var pts = [], i, an, rr; for (i = 0; i < 16; i++) { an = -PI / 2 + i * PI / 8; rr = i % 4 === 0 ? 20 : i % 2 === 0 ? 12.5 : 4.6; pts.push([rr * Math.cos(an), rr * Math.sin(an)]); }
    return p(poly(pts), 'G', 1.8) + c(0, 0, 3, 'F', 1.6);
  };
  CH.gear = function () {
    var pts = [], i, a; for (i = 0; i < 10; i++) { a = i * 36; [[-12, 14.6], [-7, 18.4], [7, 18.4], [12, 14.6]].forEach(function (q) { var an = (a + q[0]) * PI / 180; pts.push([q[1] * Math.cos(an), q[1] * Math.sin(an)]); }); }
    return p(poly(pts), 'G', 1.9) + c(0, 0, 6.5, 'F', 1.8);
  };
  CH.volley = function () {
    var o = c(0, 0, 17.5, 'F', 2), i; for (i = 0; i < 3; i++) o += p('M-1 -17.5 C-9 -9 -8 -1 0 1 C6 2.5 12 6 13.5 11', '', 1.7).replace('<path ', '<path transform="rotate(' + (120 * i) + ')" ');
    return o + c(0, 0, 17.5, '', 2.2);
  };
  CH.gearvolley = function () { return grp(0, 0, 1.15, 0, CH.gear).replace(/<circle[^>]*r="6.5"[^>]*\/>/, '') + grp(0, 0, .62, 0, CH.volley); };
  CH.gearball = function () { return grp(0, 0, 1.15, 0, CH.gear).replace(/<circle[^>]*r="6.5"[^>]*\/>/, '') + grp(0, 0, .62, 0, CH.ball); };
  CH.swordsball = function () { return grp(0, 0, 1.15, 0, CH.swords) + grp(0, 3, .55, 0, CH.ball); };
  CH.A = function () { return thick('M-12 17 L0 -17 L12 17', 3.4) + thick('M-6 6 H6', 2.4) + grp(0, 12.5, .26, 0, CH.star) + p('M0 -17 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0', 'G', 1.7); };
  CH.xstars = function () { return thick('M-15 -15 L15 15 M15 -15 L-15 15', 2.2) + grp(0, -15, .36, 0, CH.star) + grp(0, 15, .36, 0, CH.star) + grp(-15, 0, .36, 0, CH.star) + grp(15, 0, .36, 0, CH.star); };

  // ---- cabeças ----
  CH.wolf = function () {
    var half = function () { return p('M0 -12 L6 -13.5 L11.5 -21.5 L14 -8 Q15.5 2 10.5 8 L4.5 14.5 L0 16.5Z', 'G', 2) + p('M8.5 -11 L11.2 -17.5 L12 -10Z', 'F', 1.3) + p('M3.5 -4 L9 -5.5 L7 -1.8Z', 'F', 1.4); };
    return half() + mir(half) + p('M-3.2 13 L3.2 13 L0 16.8Z', 'L', 1.2) + p('M0 -12 V9', '', 1.2) + p('M-4 3 Q0 6.5 4 3', '', 1.2);
  };
  CH.lionh = function () {
    var o = '', i; for (i = 0; i < 12; i++) { var a = i * PI / 6; o += c(14.3 * Math.cos(a), 14.3 * Math.sin(a), 5, 'G', 1.8); }
    return o + c(0, 0, 13.5, 'G', 1.8) + c(0, 2, 8.8, 'F', 1.8) + c(-3.6, -1.5, 1.2, 'L', 1) + c(3.6, -1.5, 1.2, 'L', 1) + p('M-2.8 3 L2.8 3 L0 6.4Z', 'L', 1.2) + p('M0 6.4 V9 M-4 9.5 Q0 12 4 9.5', '', 1.3);
  };
  CH.bullh = function () {
    var horn = function () { return p('M-6.5 -8 Q-18 -6 -19 -19 Q-14 -10 -6 -11Z', 'G', 1.9); };
    return horn() + mir(horn) + ell(-11.5, -5, 4.4, 2.2, 20, 'G', 1.7) + ell(11.5, -5, 4.4, 2.2, -20, 'G', 1.7) + p('M-8 -10 H8 L10 3 Q9 10 5.5 16 H-5.5 Q-9 10 -10 3Z', 'G', 2) + ell(0, 11.2, 6.8, 4.6, 0, 'F', 1.7) + c(-2.5, 11.4, 1, 'L', 1) + c(2.5, 11.4, 1, 'L', 1) + c(-4, -2, 1.3, 'L', 1) + c(4, -2, 1.3, 'L', 1) + p('M-3 17.5 a3 3 0 1 0 6 0', '', 1.5);
  };
  CH.bearh = function () { return c(-9.5, -9.5, 4.8, 'G', 1.9) + c(9.5, -9.5, 4.8, 'G', 1.9) + c(-9.5, -9.5, 2, 'F', 1.3) + c(9.5, -9.5, 2, 'F', 1.3) + c(0, 1, 13, 'G', 2) + ell(0, 6, 6, 4.6, 0, 'F', 1.7) + p('M-2.6 3.6 H2.6 L0 6.6Z', 'L', 1.2) + c(-5, -2.5, 1.3, 'L', 1) + c(5, -2.5, 1.3, 'L', 1) + p('M0 6.6 V9 M-3 10 Q0 12 3 10', '', 1.2); };

  // ---- animais (tipo desenho animado em peças, a olhar para a esquerda) ----
  function lionBody(maneN) {
    var o = thick('M9 5 Q19 2 16 -8 Q15 -12 19 -14', 1.8) + c(19.5, -15, 2.3, 'G', 1.6);
    o += thick('M4 5 L9 17', 4.4) + thick('M-1 8 L0 18.5', 4.2) + ell(10, 18, 3.6, 1.7, 0, 'G', 1.5) + ell(1, 19, 3.4, 1.7, 0, 'G', 1.5);
    o += ell(2.5, -1, 6.4, 11, -18, 'G', 2);
    o += thick('M-3 -5 L-11 -9.5 L-16.5 -5', 3.2) + thick('M-3 0 L-11 -2 L-17 3', 3.2);
    return o;
  }
  CH.lion = function () {
    var o = lionBody(), i; for (i = 0; i < 9; i++) { var a = (i * 40 + 20) * PI / 180; o += c(-6 + 6.6 * Math.cos(a), -14 + 6.6 * Math.sin(a), 2.6, 'G', 1.5); }
    return o + c(-6, -14, 6, 'G', 1.9) + ell(-11, -12.2, 3.4, 2.4, 10, 'F', 1.5) + c(-8.4, -15, 0.9, 'L', 1) + c(-13.4, -12.6, .9, 'L', 1);
  };
  CH.lionR = function () { return mir(CH.lion); };
  CH.griffin = function () {
    var o = lionBody() + fan(3, -6, 5, 22, 5, 75, 4.4, .3);
    return o + c(-6, -14, 6.2, 'G', 1.9) + p('M-10 -15 L-19 -12 L-10 -9Z', 'F', 1.6) + c(-7.5, -15.5, 1, 'L', 1) + p('M-5 -19 L-3 -24 L-1 -18Z', 'G', 1.5);
  };
  CH.dragon = function () {
    var o = thick('M9 5 Q20 4 17 -6 Q16 -10 20 -12', 2.2) + p('M18.5 -9 L23 -13.5 L22 -8Z', 'G', 1.5);
    o += p('M2 -6 L10 -21 L11 -12 L17 -15 L13 -4 L16 0 L4 0Z', 'G', 1.8) + p('M10 -21 L11 -12 M17 -15 L13 -4', '', 1.2);
    o += thick('M4 5 L9 17', 4.4) + thick('M-1 8 L0 18.5', 4.2) + ell(2.5, -1, 6.4, 11, -18, 'G', 2);
    o += thick('M-3 -5 L-11 -9.5 L-16.5 -5', 3.2) + thick('M-3 0 L-11 -2 L-17 3', 3.2);
    return o + c(-6, -14, 5.6, 'G', 1.9) + ell(-11.5, -12.5, 4, 2.2, 10, 'G', 1.6) + p('M-5 -19 L-7 -25 L-2 -19Z', 'G', 1.5) + p('M-1 -18 L1 -23 L2 -16Z', 'G', 1.5) + c(-8, -15, 1, 'L', 1) + p('M-8 -9 L-6 -6 L-4 -9', '', 1.2);
  };
  CH.pegasus = function () {
    var o = thick('M8 3 Q19 3 18 -6 Q17 -10 20 -14', 2.4) + fan(1, -3, 5, 21, 8, 78, 4.2, .3);
    o += thick('M3 6 L7 18', 3.4) + thick('M-3 7 L-3 19', 3.4) + thick('M-7 3 L-14 6 L-15 12', 3.2) + thick('M-3 2 L-8 7 L-9 13', 3.2);
    o += ell(0, 1, 11, 6.2, -10, 'G', 2) + thick('M-7 -1 L-11.5 -11', 6.4) + ell(-14.5, -14, 5.3, 2.8, -32, 'G', 1.8) + p('M-11 -17 L-10 -22 L-8 -16Z', 'G', 1.5) + c(-14, -15, .9, 'L', 1);
    return o + p('M-8.5 -10 Q-4 -13 -4 -6', '', 1.6);
  };
  CH.bull = function () {
    var o = thick('M12 -1 Q19 2 17 12', 1.6) + thick('M7 5 V17', 3.2) + thick('M3 5 V17', 3.2) + thick('M-7 5 V17', 3.2) + thick('M-11 4 V17', 3.2);
    o += p('M-10 -3 Q-3 -9 5 -6 Q14 -5 14 2 Q13 9 4 9 H-9 Q-13 5 -10 -3Z', 'G', 2) + p('M-4 -7 Q-1 -12 5 -6', 'G', 1.8);
    o += ell(-14, -1, 5.4, 4.2, 22, 'G', 1.9) + p('M-15 -4.5 Q-21 -5 -20 -13 Q-16 -9 -13 -5Z', 'G', 1.5) + p('M-13 -5.5 Q-12 -11 -8.5 -11 Q-9 -7 -10 -4Z', 'G', 1.5) + c(-15.5, -1.5, .9, 'L', 1) + c(-17.5, 2, 1, 'L', 1);
    return o;
  };
  CH.bear = function () {
    var o = thick('M8 5 V17', 5) + thick('M2 6 V17', 5) + thick('M-7 6 V17', 5) + thick('M-12 4 V17', 5) + ell(10.5, 1, 2.5, 2.5, 0, 'G', 1.5);
    o += ell(-0.5, 0, 13.5, 8.2, 0, 'G', 2) + c(-13, -1.5, 5.8, 'G', 1.9) + c(-13.5, -6.8, 2.1, 'G', 1.5) + ell(-17.5, 0.5, 3, 2.3, 10, 'F', 1.5) + c(-20, -0.4, 1, 'L', 1) + c(-14.5, -2.5, .9, 'L', 1);
    return o;
  };

  // ---- águia de asas abertas ----
  function wingP() { return p('M-3 -6 Q-10 -19 -23 -17 L-20 -11 L-25 -8 L-20 -4 L-24 1 L-17 2 L-19 8 L-11 5 L-9 11 L-4 7Z', 'G', 1.9) + p('M-6 -4 L-20 -9 M-6 0 L-19 -1 M-6 4 L-15 6', '', 1.1); }
  CH.eagle = function (hi) {
    var rot = hi === 1 ? 16 : 0, o = '';
    o += '<g transform="rotate(' + (-rot) + ' -3 -6)">' + wingP() + '</g><g transform="scale(-1 1)"><g transform="rotate(' + (-rot) + ' -3 -6)">' + wingP() + '</g></g>';
    o += fan(0, 9, 3, 12, 160, 200, 3.2, 0);
    o += p('M0 -9 Q7 -5 6 6 Q5 14 0 18 Q-5 14 -6 6 Q-7 -5 0 -9Z', 'G', 2) + c(0, -12, 4.4, 'G', 1.9) + p('M-2.3 -11 H2.3 L0 -6.3Z', 'F', 1.4) + c(-2, -13, .8, 'L', 1) + c(2, -13, .8, 'L', 1);
    o += thick('M-3 14 L-5.5 19.5', 1.4) + thick('M3 14 L5.5 19.5', 1.4);
    return o;
  };
  CH.eagle2 = function () { return CH.eagle(1); };
  CH.none = function () { return ''; };

  // ---- escudos (caixa x 12..88, y 8..108) ----
  var SH = {
    a: 'M13 14 Q50 5 87 14 V58 C87 84 66 99 50 107 C34 99 13 84 13 58Z',
    b: 'M13 10 H87 V58 C87 82 68 98 50 107 C32 98 13 82 13 58Z',
    c: 'M13 9 L50 16 L87 9 V56 C87 82 68 98 50 107 C32 98 13 82 13 56Z',
    d: 'M50 8 L88 28 V74 L50 107 L12 74 V28Z',
    e: 'M22 9 H78 L88 21 V58 C88 84 66 98 50 107 C34 98 12 84 12 58 V21Z',
    f: 'M13 8 H30 V16 H41 V8 H59 V16 H70 V8 H87 V60 C87 84 66 98 50 107 C34 98 13 84 13 60Z',
    h: 'M14 10 H86 V62 Q86 90 50 107 Q14 90 14 62Z'
  };
  // ---- campos (linhas dentro do escudo) ----
  var FLD = {
    q: function () { return p('M50 8 V108 M12 58 H88', '', 1.7); },
    vs: function () { return p('M12 62 H88 M24 62 V108 M37 62 V108 M50 62 V108 M63 62 V108 M76 62 V108', '', 1.6); },
    chev: function () { return p('M12 62 L50 86 L88 62 V78 L50 102 L12 78Z', 'G', 1.8); },
    chev2: function () { return p('M12 56 L50 80 L88 56 V66 L50 90 L12 66Z', '', 1.7) + p('M12 72 L50 96 L88 72 V82 L50 106 L12 82Z', '', 1.7); },
    bend: function () { return p('M12 8 H38 L88 68 V96Z', 'G', 1.8); },
    rays: function () { var o = '', i; for (i = 0; i < 8; i++) { var a = i * PI / 4 + PI / 8; o += p('M50 58 L' + f1(50 + 70 * Math.cos(a)) + ' ' + f1(58 + 70 * Math.sin(a)), '', 1.3); } return o; },
    dsplit: function () { return p('M88 8 L12 108', '', 1.8) + p('M76 62 V108 M64 80 V108 M52 98 V108', '', 1.5).replace('<path ', '<path transform="translate(26 0)" '); },
    qs: function () { return p('M50 8 V108 M12 58 H88', '', 1.7) + p('M62 58 V108 M75 58 V108', '', 1.5) + p('M12 108 L50 58', '', 1.6); }
  };
  var FLD_OFF = { vs: [34, .85], chev: [34, .85], chev2: [34, .8], bend: [52, .8], dsplit: [40, .85] };

  // ---- enfeites ----
  function laurel(cx, cy, rx, ry) {
    var o = '', side, i, N = 9, k;
    for (side = -1; side <= 1; side += 2) {
      var pts = [];
      for (i = 0; i <= 18; i++) { var ph = (14 + i * 7.6) * PI / 180; pts.push((i ? 'L' : 'M') + f1(cx + side * rx * Math.sin(ph)) + ' ' + f1(cy + ry * Math.cos(ph))); }
      o += p(pts.join(' '), '', 1.7);
      for (i = 0; i < N; i++) {
        var phi = (20 + i * 15) * PI / 180, x = cx + side * rx * Math.sin(phi), y = cy + ry * Math.cos(phi), tx = side * rx * Math.cos(phi), ty = -ry * Math.sin(phi), ang = Math.atan2(ty, tx) * 180 / PI;
        for (k = -1; k <= 1; k += 2) o += p('M0 0 Q3.2 ' + f1(-2.9 * k) + ' 8.4 0 Q3.2 ' + f1(2.9 * k) + ' 0 0Z', 'G', 1.2).replace('<path ', '<path transform="translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + f1(ang + k * 38) + ')" ');
      }
    }
    return o;
  }
  function ribbon() {
    var tail = function () { return p('M15 86 L3 83 L9 91 L3 100 L18 99Z', 'F', 1.9); };
    return tail() + '<g transform="translate(100 0) scale(-1 1)">' + tail() + '</g>' + p('M14 85 Q50 97 86 85 V99 Q50 111 14 99Z', 'F', 2);
  }
  function wings() { return '<g transform="translate(15 46) scale(1.05)">' + wingP() + '</g><g transform="translate(85 46) scale(-1.05 1.05)">' + wingP() + '</g>'; }
  function flame1() { return p('M0 0 Q-7 -10 0 -24 Q3 -16 8 -14 Q8 -6 0 0Z', 'G', 1.7); }
  function flames() { return '<g transform="translate(8 88) scale(1.6)">' + flame1() + '</g><g transform="translate(92 88) scale(-1.6 1.6)">' + flame1() + '</g><g transform="translate(2 62) scale(1.1)">' + flame1() + '</g><g transform="translate(98 62) scale(-1.1 1.1)">' + flame1() + '</g>'; }
  function burst() { var pts = [], i; for (i = 0; i < 16; i++) { var a = -PI / 2 + i * PI / 8, r = i % 2 ? 40 : 54; pts.push([50 + r * Math.cos(a), 58 + r * Math.sin(a)]); } return p(poly(pts), 'F', 2); }
  function mantling() {
    var side = function () { return thick('M16 32 Q-2 30 3 12 Q9 10 11 18', 3) + thick('M16 52 Q-6 50 -1 30', 3) + thick('M16 74 Q-4 72 2 54', 3) + p('M14 84 Q0 86 4 70 Q10 76 16 76Z', 'G', 1.7); };
    return side() + '<g transform="translate(100 0) scale(-1 1)">' + side() + '</g>';
  }

  // ---- as 80 receitas: [escudo, campo, figura(:escala:dy), enfeites...] ----
  var SPEC = [
    ['a', 'q', 'star'], ['n', '', 'eagle'], ['b', '', 'lion'], ['a', '', 'ball', 'lau'], ['e', '', 'wolf'], ['a', '', 'compass'], ['b', 'vs', 'none', 'lau', 'st3'], ['a', 'q', 'ball'], ['n', '', 'eagle2'], ['n', '', 'swords', 'lau', 'st1'],
    ['a', '', 'fleur'], ['b', 'chev', 'star2'], ['e', '', 'lion'], ['b', '', 'ball', 'bur'], ['a', '', 'axesw'], ['c', '', 'ball', 'rib'], ['n', '', 'eagle2:.95', 'cro'], ['a', '', 'sstar', 'rib'], ['c', '', 'lionR'], ['b', 'q', 'star2ball'],
    ['n', '', 'eagle:.95'], ['a', '', 'ball', 'win'], ['a', '', 'dragon', 'rib'], ['a', '', 'crown', 'rib'], ['b', 'vs', 'star'], ['a', '', 'lion', 'rib'], ['a', '', 'griffin', 'cro'], ['n', '', 'xstars', 'lau'], ['b', 'vs', 'tower', 'rib'], ['b', 'vs', 'crown'],
    ['n', '', 'ball:1.25', 'lau'], ['c', 'vs', 'star'], ['b', '', 'none', 'lau'], ['a', '', 'eagle:1.7'], ['d', '', 'anchor'], ['e', '', 'none', 'lau', 'cro'], ['a', '', 'pegasus'], ['b', '', 'none', 'fla', 'cro', 'rib'], ['c', '', 'crown', 'rib'], ['a', 'bend', 'ball:.9:-4'],
    ['a', '', 'swords'], ['a', '', 'bull'], ['d', 'rays', 'star'], ['a', 'q', 'sabres'], ['b', '', 'none', 'cro', 'rib'], ['a', 'bend', 'none'], ['a', '', 'keysstar'], ['h', '', 'lion:.8', 'cro'], ['a', 'vs', 'torch'], ['e', '', 'torch', 'rib'],
    ['b', 'q', 'volley'], ['b', '', 'bear', 'rib'], ['c', '', 'lion'], ['a', '', 'trident', 'rib'], ['f', '', 'star'], ['b', 'q', 'none', 'win', 'cro'], ['a', '', 'bullh', 'lau'], ['h', '', 'ball', 'rib'], ['a', '', 'A', 'rib'], ['h', '', 'none', 'lau', 'cro'],
    ['a', '', 'none', 'win', 'st3'], ['a', 'chev', 'none', 'rib'], ['a', '', 'lionh', 'rib'], ['n', '', 'swordsball'], ['b', '', 'lionR', 'rib'], ['b', '', 'gearvolley'], ['h', '', 'tower', 'rib'], ['c', '', 'none', 'lau'], ['b', '', 'star', 'man'], ['a', '', 'star', 'win'],
    ['b', '', 'bearh', 'cro'], ['n', '', 'gearball', 'lau', 'cro'], ['e', '', 'lionR'], ['a', '', 'key1', 'cro'], ['a', 'chev2', 'none'], ['e', '', 'ball', 'rib'], ['h', '', 'crown', 'lau', 'st3'], ['a', 'dsplit', 'griffin:.8'], ['h', '', 'ball', 'cro', 'rib'], ['a', 'qs', 'none']
  ];

  function has(d, k) { return d.indexOf(k) >= 0; }
  function build(sp, vz) {
    var sh = sp[0], fl = sp[1], cs = sp[2].split(':'), cn = cs[0], cs1 = cs[1] ? +cs[1] : 0, cdy = cs[2] ? +cs[2] : 0, d = sp.slice(3), o = '', id = 'es' + (++UID), lau = has(d, 'lau'), top = has(d, 'cro') || has(d, 'st3') || has(d, 'st1'), outL = vz && vz.t === 'Moldura' ? vz.cor : null;
    CUR = 1;
    var K = has(d, 'win') || has(d, 'fla') || has(d, 'man') ? .74 : has(d, 'bur') ? .74 : 1;
    // laurel e enfeites por trás
    var Lsave = L; if (outL && sh === 'n') L = outL;
    var inner = '';
    if (K !== 1) { CUR = K; }
    if (has(d, 'bur')) inner += burst();
    if (has(d, 'win')) inner += wings();
    if (has(d, 'fla')) inner += flames();
    if (has(d, 'man')) inner += mantling();
    if (lau) inner += grp(0, 0, 1, 0, function () { return laurel(50, 62, 41, 44); });
    // escudo
    var s0 = lau ? .6 : top ? .86 : 1, ox = 50, oy = lau ? 60 : 108;
    if (sh !== 'n') {
      var sc = s0; CUR *= sc;
      var tr = lau ? 'translate(50 60) scale(' + sc + ') translate(-50 -58)' : top ? 'translate(50 108) scale(' + sc + ') translate(-50 -108)' : '';
      var ribOn = has(d, 'rib'), off = FLD_OFF[fl];
      var sw = outL ? 4.4 : 3.4, Lo = outL || L;
      var g = '<clipPath id="' + id + '"><path d="' + SH[sh] + '"/></clipPath><path d="' + SH[sh] + '" fill="' + F + '"/>';
      if (fl) g += '<g clip-path="url(#' + id + ')">' + FLD[fl]() + '</g>';
      // charge dentro do escudo
      var cy = off ? off[0] : ribOn ? 47 : 54, sz = (off ? off[1] : 1) * (ribOn ? .92 : 1) * (sh === 'd' ? .9 : 1) * 1.4;
      if (cn === 'star' && off) { sz *= .6; }
      if (cs1) sz = cs1 * (cn.indexOf('eagle') === 0 && cs1 > 1.3 ? 1 : 1) * (off ? off[1] : 1);
      cy += cdy;
      if (cn === 'eagle' && cs1 > 1.5) { g += '<g clip-path="url(#' + id + ')">' + grp(50, 56, 2.1, 0, CH.eagle) + '</g>'; }
      else if (cn !== 'none') g += grp(50, cy, sz, 0, function () { return CH[cn](); });
      g += '<path d="' + SH[sh] + '" fill="none" stroke="' + Lo + '" stroke-width="' + w(sw) + '" stroke-linejoin="round"/>';
      g += '<path d="' + SH[sh] + '" fill="none" stroke="' + L + '" stroke-width="' + w(1.1) + '" stroke-linejoin="round" transform="translate(50 58) scale(.88) translate(-50 -58)"/>';
      if (ribOn) { g += ribbon(); }
      inner += '<g' + (tr ? ' transform="' + tr + '"' : '') + '>' + g + '</g>';
      CUR /= sc;
    } else {
      var sz2 = (cs1 || 1) * 1.9 * (lau ? .78 : 1) * (cn === 'swords' || cn === 'swordsball' ? .85 : 1); if (cn === 'eagle2' && cs1) sz2 = cs1 * 1.9; if (cn === 'eagle' && cs1) sz2 = cs1 * 1.9;
      inner += grp(50, lau ? 60 : (top ? 66 : 58), sz2, 0, CH[cn]);
    }
    CUR = 1;
    o += (K !== 1 ? '<g transform="translate(50 58) scale(' + K + ') translate(-50 -58)">' : '') + inner + (K !== 1 ? '</g>' : '');
    // por cima: coroa / estrelas
    if (has(d, 'cro')) o += grp(50, 7.5, .6, 0, CH.crown);
    if (has(d, 'st3')) o += grp(33, 11, .26, 0, CH.star) + grp(50, 6.5, .3, 0, CH.star) + grp(67, 11, .26, 0, CH.star);
    if (has(d, 'st1')) o += grp(50, 8, .32, 0, CH.star);
    L = Lsave;
    return o;
  }
  var CACHE = {};
  // devolve o conteúdo SVG (viewBox 0 0 100 115) do símbolo i com as cores {l,g,f}; vz = cosmético do mês (Moldura) opcional
  function svg(i, cl, vz) {
    i = (i | 0); if (i < 0 || i >= SPEC.length) i = 0;
    var key = i + cl.l + cl.g + cl.f + (vz && vz.t === 'Moldura' ? vz.cor : '');
    if (CACHE[key]) return CACHE[key];
    L = cl.l; G = cl.g; F = cl.f;
    var s = build(SPEC[i], vz);
    if (Object.keys(CACHE).length > 600) CACHE = {};
    return (CACHE[key] = s);
  }
  return { N: SPEC.length, SPEC: SPEC, svg: svg };
})();
