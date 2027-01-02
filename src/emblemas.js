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
  CH.crown = function () {
    var o = p('M-15 9 L-17 -9 L-11 -3 L-8.5 -13 L-4.5 -4 L0 -17 L4.5 -4 L8.5 -13 L11 -3 L17 -9 L15 9Z', 'G', 1.9);
    o += p('M-11 -3 V9 M-4.5 -4 V9 M4.5 -4 V9 M11 -3 V9', '', 1.1);
    o += p('M-16 9 H16 V15.5 H-16Z', 'G', 1.9);
    o += c(-17, -10.5, 2.2, 'G', 1.5) + c(-8.5, -14.5, 2, 'G', 1.5) + c(0, -18.5, 2.5, 'G', 1.5) + c(8.5, -14.5, 2, 'G', 1.5) + c(17, -10.5, 2.2, 'G', 1.5);
    o += c(-9, 12.3, 1.5, 'F', 1.2) + c(0, 12.3, 1.9, 'F', 1.2) + c(9, 12.3, 1.5, 'F', 1.2);
    return o;
  };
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
  // v2: cabeça de leão de frente (simétrica, construída por geometria: juba em 2 coroas de madeixas, focinho em F)
  function blade(cx, cy, a, r0, r1, half, curl) {
    function pt(r, ang) { var q = ang * PI / 180; return f1(cx + r * Math.cos(q)) + ' ' + f1(cy + r * Math.sin(q)); }
    return p('M' + pt(r0, a - half) + ' Q' + pt((r0 + r1) * .62, a - half * .2 + curl * .5) + ' ' + pt(r1, a + curl) + ' Q' + pt((r0 + r1) * .58, a + half * 1.05 + curl * .2) + ' ' + pt(r0, a + half) + 'Z', 'G', 1.7);
  }
  function lionHeadV2() {
    var o = '', i, n = 14, st = 360 / n;
    for (i = 0; i < n; i++) o += blade(0, 2, -90 + i * st, 22, 52, st * .8, 10);
    for (i = 0; i < n; i++) o += blade(0, 2, -90 + st / 2 + i * st, 22, 43, st * .72, 8);
    o += grp(-25, -26, 1, 0, function () { return c(0, 0, 8.5, 'G', 1.8) + c(0, 0, 4, 'F', 1.3); });
    o += grp(25, -26, 1, 0, function () { return c(0, 0, 8.5, 'G', 1.8) + c(0, 0, 4, 'F', 1.3); });
    o += p('M0 -32 C16 -32 27 -20 27 -6 C27 6 22 16 17 25 C12 33 6 39 0 39 C-6 39 -12 33 -17 25 C-22 16 -27 6 -27 -6 C-27 -20 -16 -32 0 -32Z', 'G', 2.2);
    o += p('M-22 -13 Q-12 -21 -3 -10', '', 1.7) + p('M22 -13 Q12 -21 3 -10', '', 1.7);
    o += p('M-19 -8 Q-12 -14 -5 -6 Q-12 -3 -19 -8Z', 'L', 1.2) + p('M19 -8 Q12 -14 5 -6 Q12 -3 19 -8Z', 'L', 1.2);
    o += p('M-4 -5 C-5 0 -6 4 -8 8 M4 -5 C5 0 6 4 8 8', '', 1.5);
    o += ell(-8.5, 21, 9.5, 8, 0, 'F', 1.7) + ell(8.5, 21, 9.5, 8, 0, 'F', 1.7);
    o += p('M-9.5 8 Q0 4 9.5 8 Q9 16 0 20 Q-9 16 -9.5 8Z', 'L', 1.4);
    o += p('M0 20 V26 M0 26 Q-6 32 -14 28 M0 26 Q6 32 14 28', '', 1.7);
    o += c(-13, 22, .9, 'L', 1) + c(-9, 25, .9, 'L', 1) + c(13, 22, .9, 'L', 1) + c(9, 25, .9, 'L', 1);
    return o;
  }
  CH.lionh = function () { return grp(0, 0, .44, 0, lionHeadV2); };
  CH.bullh = function () { return grp(0, 1, .44, 0, function () {
    var o = p('M-16 -16 C-34 -12 -47 -22 -47 -42 C-41 -31 -31 -29 -19 -30Z', 'G', 2) + p('M16 -16 C34 -12 47 -22 47 -42 C41 -31 31 -29 19 -30Z', 'G', 2);
    o += ell(-26, -14, 10, 5.5, 22, 'G', 1.8) + ell(26, -14, 10, 5.5, -22, 'G', 1.8);
    o += p('M-18 -34 H18 C23 -20 22 -4 19 8 C17 20 15 30 12 38 H-12 C-15 30 -17 20 -19 8 C-22 -4 -23 -20 -18 -34Z', 'G', 2.2);
    o += p('M-8 -34 Q-4 -26 0 -30 Q4 -26 8 -34', '', 1.4);
    o += p('M-19 -12 Q-11 -19 -3 -10 M19 -12 Q11 -19 3 -10', '', 1.7) + p('M-18 -6 Q-11 -12 -4 -5 Q-11 -2 -18 -6Z', 'L', 1.2) + p('M18 -6 Q11 -12 4 -5 Q11 -2 18 -6Z', 'L', 1.2);
    o += ell(0, 27, 16, 13, 0, 'F', 2) + ell(-6, 24, 2.6, 3.6, 0, 'L', 1) + ell(6, 24, 2.6, 3.6, 0, 'L', 1);
    o += p('M-7 33 Q0 46 7 33', '', 2.6);
    return o; }); };
  CH.bearh = function () { return grp(0, 1, .44, 0, function () {
    var o = c(-24, -26, 11, 'G', 2) + c(24, -26, 11, 'G', 2) + c(-24, -26, 5.5, 'F', 1.4) + c(24, -26, 5.5, 'F', 1.4);
    o += p('M0 -34 C18 -34 31 -22 31 -4 C31 14 18 32 0 32 C-18 32 -31 14 -31 -4 C-31 -22 -18 -34 0 -34Z', 'G', 2.2);
    o += p('M-22 -14 Q-15 -19 -8 -13 M22 -14 Q15 -19 8 -13', '', 1.6) + c(-14, -9, 2.3, 'L', 1) + c(14, -9, 2.3, 'L', 1);
    o += ell(0, 12, 14, 11, 0, 'F', 1.9) + p('M-6 5 H6 Q6 11 0 13 Q-6 11 -6 5Z', 'L', 1.3);
    o += p('M0 13 V19 M0 19 Q-5 24 -10 20 M0 19 Q5 24 10 20', '', 1.6);
    o += p('M-31 0 L-24 2 L-30 6 M31 0 L24 2 L30 6', '', 1.3);
    return o; }); };
  CH.dragon = function () { return grp(0, 1, .44, 0, function () {
    var o = p('M-15 -26 C-22 -36 -34 -42 -44 -52 C-46 -38 -38 -26 -24 -20Z', 'G', 2) + p('M15 -26 C22 -36 34 -42 44 -52 C46 -38 38 -26 24 -20Z', 'G', 2);
    o += p('M-22 -4 L-46 -12 L-30 2 L-44 10 L-28 14 L-38 26 L-19 20Z', 'G', 1.8) + p('M22 -4 L46 -12 L30 2 L44 10 L28 14 L38 26 L19 20Z', 'G', 1.8);
    o += p('M0 -32 C14 -32 24 -20 22 -5 C21 6 16 16 12 26 L8 40 L0 44 L-8 40 L-12 26 C-16 16 -21 6 -22 -5 C-24 -20 -14 -32 0 -32Z', 'G', 2.2);
    o += p('M0 -32 L-4 -44 L0 -40 L4 -44Z', 'G', 1.6) + p('M0 -32 V-12', '', 1.3);
    o += p('M-21 -9 Q-12 -19 -2 -9 Q-12 -4 -21 -9Z', 'L', 1.3) + p('M21 -9 Q12 -19 2 -9 Q12 -4 21 -9Z', 'L', 1.3) + c(-11, -10, 2, 'F', 1) + c(11, -10, 2, 'F', 1);
    o += p('M-22 -17 L-4 -14 M22 -17 L4 -14', '', 1.7);
    o += p('M-8 24 Q0 30 8 24', '', 1.6) + ell(-5, 18, 2, 3, 0, 'L', 1) + ell(5, 18, 2, 3, 0, 'L', 1);
    o += p('M-9 30 L-6 38 L-3 30Z', 'F', 1.3) + p('M9 30 L6 38 L3 30Z', 'F', 1.3);
    return o; }); };
  CH.griffin = function () { return grp(0, 2, .56, 0, function () {
    var o = '<g transform="translate(8 2) scale(-1.5 1.5)">' + wingP() + '</g>';
    o += p('M-6 -30 L4 -52 L12 -28Z', 'G', 1.8) + p('M6 -26 L20 -44 L22 -20Z', 'G', 1.8);
    o += p('M-26 -18 C-26 -40 -6 -42 6 -32 C14 -24 14 -10 8 0 L16 14 L4 12 L0 24 L-8 12 L-20 16 L-14 0 C-24 -4 -26 -10 -26 -18Z', 'G', 2.2);
    o += p('M-8 6 Q0 12 8 6 M-4 16 Q0 20 4 16', '', 1.3);
    o += p('M-24 -24 C-38 -24 -48 -15 -45 1 C-40 -9 -32 -12 -22 -11Z', 'F', 2);
    o += c(-12, -20, 2.3, 'L', 1) + p('M-20 -28 L-6 -20', '', 2.1);
    return o; }); };
  CH.pegasus = function () { return grp(0, 0, 1.15, 0, CH.wolf); }; // cavalo nao ficou ao nivel: usa-se a cabeca de lobo ate haver arte melhor
  CH.lion = function () { return CH.lionh(); };
  CH.lionR = function () { return CH.lionh(); };
  // v2: touro e urso inteiros passam a cabeças
  CH.bull = function () { return CH.bullh(); };
  CH.bear = function () { return CH.bearh(); };

  // ---- águia de asas abertas ----
  function ft(px, py, ang, len, wid, k) { // pena: lâmina afilada com ponta redonda, rodada à volta de (px,py)
    return p('M0 0 C' + f1(wid) + ' ' + f1(-len * .25) + ' ' + f1(wid * .95) + ' ' + f1(-len * .8) + ' 0 ' + f1(-len) + ' C' + f1(-wid * .95) + ' ' + f1(-len * .8) + ' ' + f1(-wid) + ' ' + f1(-len * .25) + ' 0 0Z', 'G', k || 1.5).replace('<path ', '<path transform="translate(' + f1(px) + ' ' + f1(py) + ') rotate(' + f1(ang) + ')" ');
  }
  // asa esquerda: silhueta com bordo de penas recortado (estilo emblema) + linhas das penas
  function wingP() {
    return p('M-3 -7 C-7 -19 -17 -26 -27 -26 L-23 -20 L-29 -15 L-23 -10.5 L-27 -4 L-19.5 -4.5 L-22 3.5 L-14.5 0.5 L-15 9 L-9 4.5 L-8 12.5 L-3 4Z', 'G', 1.8)
      + p('M-23 -20 L-8 -8 M-23 -10.5 L-7 -6 M-19.5 -4.5 L-6 -3.5 M-14.5 0.5 L-5 -0.5 M-9 4.5 L-4 2', '', 1.1);
  }
  CH.eagle = function (hi) { return grp(0, 0, .86, 0, function () { return eagleRaw(hi); }); };
  function eagleRaw(hi) {
    var rot = hi === 1 ? 14 : 0, o = '', i;
    o += '<g transform="rotate(' + (-rot) + ' -3 -6)">' + wingP() + '</g><g transform="scale(-1 1)"><g transform="rotate(' + (-rot) + ' -3 -6)">' + wingP() + '</g></g>';
    // cauda em leque
    for (i = 0; i < 5; i++) o += ft(0, 11, 180 - 24 + i * 12, 15 - Math.abs(i - 2) * 1.2, 3.4, 1.5);
    // garras
    o += thick('M-4 13 L-7 19', 2) + thick('M4 13 L7 19', 2) + p('M-7 19 L-10.5 21 M-7 19 L-7.5 22.5 M-7 19 L-4.5 22', '', 1.3) + p('M7 19 L10.5 21 M7 19 L7.5 22.5 M7 19 L4.5 22', '', 1.3);
    // corpo: peito com escamas de penas
    o += p('M0 -10 C6 -10 8.5 -4 8 3 C7.5 10 4 15 0 18.5 C-4 15 -7.5 10 -8 3 C-8.5 -4 -6 -10 0 -10Z', 'G', 2);
    o += p('M-5 0 Q0 4 5 0 M-5.5 6 Q0 10 5.5 6 M-3.5 11.5 Q0 14.5 3.5 11.5', '', 1.1);
    // cabeça de perfil: testa inclinada e severa, nuca em penas, bico em gancho
    o += p('M5 -8.5 L8.6 -14.4 L4.6 -15.2 L6.4 -19.6 L1.4 -19 C-1 -21 -6 -21 -10.2 -18.2 L-6 -9.8Z', 'G', 1.8);
    o += p('M-9.6 -18.6 C-15.6 -19.2 -19.6 -15.4 -18.4 -9.6 C-16.8 -12.6 -14.2 -13.6 -10.6 -13.6Z', 'F', 1.6);
    o += c(-5.4, -16.2, 1.1, 'L', 1) + p('M-9 -19.8 L-2.6 -16.8', '', 1.7);
    o += p('M-5 -10 Q-2 -7 1 -10 M-2 -8 Q0.5 -5.5 3 -8.5', '', 1);
    return o;
  }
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
    var o = '', side, i, N = 8, k;
    for (side = -1; side <= 1; side += 2) {
      var pts = [];
      for (i = 0; i <= 18; i++) { var ph = (14 + i * 7.6) * PI / 180; pts.push((i ? 'L' : 'M') + f1(cx + side * rx * Math.sin(ph)) + ' ' + f1(cy + ry * Math.cos(ph))); }
      o += p(pts.join(' '), '', 2);
      for (i = 0; i < N; i++) {
        var phi = (22 + i * 17) * PI / 180, x = cx + side * rx * Math.sin(phi), y = cy + ry * Math.cos(phi), tx = side * rx * Math.cos(phi), ty = -ry * Math.sin(phi), ang = Math.atan2(ty, tx) * 180 / PI;
        for (k = -1; k <= 1; k += 2) o += p('M0 0 C3.6 -3.9 9.6 -3.9 13 0 C9.6 3.9 3.6 3.9 0 0Z', 'G', 1.3).replace('<path ', '<path transform="translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + f1(ang + k * 38) + ')" ');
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
      g += '<g clip-path="url(#' + id + ')"><path d="M10 6 H52 L10 76Z" fill="#fff" opacity=".13"/><path d="M90 48 V110 H46Z" fill="#000" opacity=".11"/></g>';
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
    if (has(d, 'cro')) o += grp(50, 14, .6, 0, CH.crown);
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
