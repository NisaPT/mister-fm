/* Mister – introdução animada (v182). ~6,6 s: excerto de jogo desenhado em canvas (sem imagens, sem vídeo, sem direitos de terceiros)
   e o nome «Nisarts» (criador) em destaque. Saltar: botão, toque no ecrã, Esc/Enter/Espaço. Só em horizontal. Corre sempre ao abrir.
   Não corre em testes automáticos (navigator.webdriver) nem com ?nointro; ?intro=1 força. window.misterIntro.seek(t) mostra o instante t (testes). */
(function () {
  var D = 6.6, FADE0 = 6.0, NAME = 'NISARTS';
  var q = location.search, force = /[?&]intro=1/.test(q);
  if (!force && (/[?&]nointro/.test(q) || navigator.webdriver)) return;
    if (!force && innerHeight > innerWidth * 1.05) return; // só horizontal: em vertical vai direto para o jogo
  var LG = { pt: ['Saltar', 'um jogo de'], en: ['Skip', 'a game by'], es: ['Saltar', 'un juego de'], fr: ['Passer', 'un jeu de'], de: ['Überspringen', 'ein Spiel von'] }, lg = 'pt';
  try { var sv = localStorage.getItem('mister.lang'); if (sv) lg = sv; else lg = String((navigator.languages && navigator.languages[0]) || navigator.language || 'pt').slice(0, 2).toLowerCase(); } catch (e) { }
  var T = LG[lg] || LG.pt;
  var reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  var root = document.createElement('div');
  root.id = 'nisIntro'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Mister, um jogo de Nisarts');
  root.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;background:#04070b;overflow:hidden;touch-action:manipulation;cursor:pointer;transition:opacity .25s';
  var cv = document.createElement('canvas'); cv.style.cssText = 'display:block;width:100%;height:100%';
  var sk = document.createElement('button'); sk.type = 'button'; sk.textContent = T[0] + ' \u203A';
  sk.style.cssText = 'position:absolute;right:max(14px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));min-height:40px;min-width:84px;padding:0 16px;border-radius:20px;border:1px solid rgba(255,255,255,.28);background:rgba(8,14,20,.55);color:#e8f1ea;font:600 15px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer';
  root.appendChild(cv); root.appendChild(sk);
  (document.body || document.documentElement).appendChild(root);
  var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, pr = null;
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2); W = root.clientWidth || innerWidth; H = root.clientHeight || innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var pw = Math.min(W * 0.84, H * 0.8 * 105 / 68), ph = pw * 68 / 105; pr = { x: (W - pw) / 2, y: (H - ph) / 2 + H * 0.02, w: pw, h: ph };
  }
  size();

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(x) { x = cl(x, 0, 1); return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function outBack(x) { x = cl(x, 0, 1); var c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  // equipas: A (verde) ataca para a direita, B (dourado) defende; posições normalizadas no relvado
  var FA = [[.04, .5], [.2, .2], [.2, .4], [.2, .6], [.2, .8], [.42, .25], [.42, .5], [.42, .75], [.62, .3], [.66, .5], [.62, .7]];
  var FB = [[.96, .5], [.82, .2], [.82, .4], [.82, .6], [.82, .8], [.6, .25], [.6, .5], [.6, .75], [.4, .3], [.36, .5], [.4, .7]];
  var WP = [[0, .36, .56], [.5, .40, .55], [.95, .47, .30], [1.45, .60, .36], [1.95, .68, .52], [2.25, .76, .50], [2.75, 1.01, .46]];
  function ballAt(t) {
    if (t <= WP[0][0]) return [WP[0][1], WP[0][2], 0];
    for (var i = 1; i < WP.length; i++) if (t <= WP[i][0]) {
      var a = WP[i - 1], b = WP[i], k = ease((t - a[0]) / (b[0] - a[0]));
      return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, Math.sin(k * Math.PI) * (i === 3 ? .05 : .02)];
    }
    var l = WP[WP.length - 1]; return [l[1], l[2], 0];
  }
  function player(F, i, t, bx, by, off) {
    var b = F[i], ph = i * 1.7 + off, x = b[0] + (bx - .5) * .22 + Math.sin(t * 2.1 + ph) * .012, y = b[1] + (by - .5) * .1 + Math.cos(t * 1.7 + ph) * .014;
    if (i > 0) { var dx = bx - x, dy = by - y, d = Math.sqrt(dx * dx + dy * dy), k = .16 * Math.exp(-d * 5); x += dx * k; y += dy * k; }
    return [x, y];
  }
  function pitch(t) {
    var p = pr, g = ctx, a = ease(t / .9), i;
    g.save(); g.globalAlpha = a;
    for (i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#1b6b38' : '#17602f'; g.fillRect(p.x + p.w * i / 12, p.y, p.w / 12 + 1, p.h); }
    g.restore();
    var s = ease((t - .1) / .8); // linhas desenham-se
    g.save(); g.strokeStyle = 'rgba(235,255,235,.85)'; g.lineWidth = Math.max(1.5, p.w / 420); g.lineJoin = 'round';
    var L = 2 * (p.w + p.h); g.setLineDash([L, L]); g.lineDashOffset = L * (1 - s);
    g.strokeRect(p.x, p.y, p.w, p.h);
    g.setLineDash([]); g.globalAlpha = s;
    g.beginPath(); g.moveTo(p.x + p.w / 2, p.y); g.lineTo(p.x + p.w / 2, p.y + p.h); g.stroke();
    g.beginPath(); g.arc(p.x + p.w / 2, p.y + p.h / 2, p.h * .135, 0, 7); g.stroke();
    g.strokeRect(p.x, p.y + p.h * .205, p.w * .157, p.h * .59); g.strokeRect(p.x + p.w * (1 - .157), p.y + p.h * .205, p.w * .157, p.h * .59);
    g.strokeRect(p.x, p.y + p.h * .36, p.w * .052, p.h * .28); g.strokeRect(p.x + p.w * (1 - .052), p.y + p.h * .36, p.w * .052, p.h * .28);
    g.restore();
  }
  function goal(t) {
    var g = ctx, p = pr, gh = p.h * .2, gx = p.x + p.w, gy = p.y + p.h * .5 - gh / 2, gd = p.w * .035, e = t - 2.75;
    var bulge = e > 0 ? Math.exp(-e * 3.2) * Math.sin(e * 22) * gd * .7 : 0;
    g.save(); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(gx, gy, gd + bulge, gh);
    g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1;
    for (var i = 1; i < 7; i++) { var yy = gy + gh * i / 7; g.beginPath(); g.moveTo(gx, yy); g.lineTo(gx + gd + bulge, yy + bulge * .2); g.stroke(); }
    for (i = 1; i < 4; i++) { var xx = gx + gd * i / 4 + bulge * i / 4; g.beginPath(); g.moveTo(xx, gy); g.lineTo(xx, gy + gh); g.stroke(); }
    g.strokeStyle = '#f2fff0'; g.lineWidth = Math.max(2, p.w / 300); g.strokeRect(gx, gy, gd + bulge, gh);
    g.restore();
  }
  // logótipo desenhado à mão (traços vetoriais, sem tipo de letra): cada letra desenha-se com brilho, faíscas, clarão e reflexo
  var GL = [
    { w: .8, s: [[[0, 1], [0, 0], [.8, 1], [.8, 0]]] },
    { w: 0, s: [[[0, 0], [0, 1]]] },
    { w: .8, s: [[[.8, .06], [.12, .06], [0, .18], [0, .38], [.12, .5], [.68, .5], [.8, .62], [.8, .82], [.68, .94], [0, .94]]] },
    { w: .8, s: [[[0, 1], [.4, 0], [.8, 1]], [[.16, .66], [.64, .66]]] },
    { w: .8, s: [[[0, 1], [0, 0], [.58, 0], [.8, .12], [.8, .38], [.58, .5], [0, .5]], [[.42, .5], [.8, 1]]] },
    { w: .8, s: [[[0, 0], [.8, 0]], [[.4, 0], [.4, 1]]] },
    { w: .8, s: [[[.8, .06], [.12, .06], [0, .18], [0, .38], [.12, .5], [.68, .5], [.8, .62], [.8, .82], [.68, .94], [0, .94]]] }
  ];
  function hs(a, b) { var x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
  var GAP = .27, SK = .12, GT0 = 3.0, GDUR = .62, GSTEP = .13, GEND = GT0 + GSTEP * 6 + GDUR;
  function pathPts(i, lx, ly, fs) { // pontos do letra i já em píxeis (com inclinação)
    return GL[i].s.map(function (st) { return st.map(function (p) { return [lx + (p[0] + (1 - p[1]) * SK) * fs, ly - (1 - p[1]) * fs + (0) * 0 + 0 * p[0]]; }); });
  }
  function strokeUpTo(g, sts, pr) { // desenha os traços até à fração pr e devolve a ponta
    var tot = 0, L = [], i, j, head = null;
    for (i = 0; i < sts.length; i++) { var l = 0; for (j = 1; j < sts[i].length; j++) l += Math.hypot(sts[i][j][0] - sts[i][j - 1][0], sts[i][j][1] - sts[i][j - 1][1]); L.push(l); tot += l; }
    var rem = pr * tot;
    for (i = 0; i < sts.length && rem > 0; i++) {
      g.beginPath(); g.moveTo(sts[i][0][0], sts[i][0][1]); head = sts[i][0];
      for (j = 1; j < sts[i].length; j++) {
        var a = sts[i][j - 1], b = sts[i][j], sl = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (rem >= sl) { g.lineTo(b[0], b[1]); rem -= sl; head = b; } else { var k = rem / sl; head = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; g.lineTo(head[0], head[1]); rem = 0; break; }
      }
      g.stroke();
    }
    return head;
  }
  function title(t) {
    var g = ctx, fs = Math.min(W * .8 / 6.6, H * .34), cx = W / 2, n = GL.length, i, adv = [], tot = 0;
    for (i = 0; i < n; i++) { adv[i] = (GL[i].w + GAP) * fs; tot += adv[i]; }
    tot -= GAP * fs; var x0 = cx - tot / 2 - SK * fs / 2, base = H * .5 + fs * .5, lw = fs * .17;
    var up = ease((t - GT0) / .5);
    g.save(); g.globalAlpha = up; g.fillStyle = '#9fb8a8'; g.font = '600 ' + Math.max(12, fs * .15) + 'px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.fillText(T[1].toUpperCase().split('').join(String.fromCharCode(8202, 8202)), cx, base - fs - fs * .34 + (1 - up) * 10); g.restore();
    var sw = ease((t - 4.55) / .95) * 1.5 - .25, x = x0, hx = [];
    var gr = g.createLinearGradient(x0, 0, x0 + tot + SK * fs, 0), a = cl(sw - .1, 0, 1), m = cl(sw, 0, 1), b = cl(sw + .1, 0, 1);
    var gv = g.createLinearGradient(0, base - fs, 0, base);
    gr.addColorStop(0, '#e6ffc2'); gr.addColorStop(.55, '#7cf08f'); gr.addColorStop(1, '#f0d88a');
    if (sw > -.15 && sw < 1.3) { var g2 = g.createLinearGradient(x0, 0, x0 + tot + SK * fs, 0); g2.addColorStop(0, '#e6ffc2'); g2.addColorStop(a, '#e6ffc2'); g2.addColorStop(m, '#fff'); g2.addColorStop(b, '#a8f0a0'); g2.addColorStop(1, '#f0d88a'); gr = g2; }
    g.lineCap = 'round'; g.lineJoin = 'round';
    var lx = [], parts = [];
    for (i = 0; i < n; i++) { lx[i] = x; x += adv[i]; }
    // 1) brilho largo, 2) contorno escuro, 3) traço principal, 4) reflexo
    var pass, glowK = 1 + .25 * cl(1 - Math.abs(t - GEND) / .5, 0, 1);
    for (pass = 0; pass < 4; pass++) {
      g.save();
      if (pass === 0) { g.strokeStyle = 'rgba(70,215,110,.55)'; g.lineWidth = lw * 1.9 * glowK; g.shadowColor = 'rgba(70,225,120,.9)'; g.shadowBlur = fs * .35 * glowK; }
      else if (pass === 1) { g.strokeStyle = '#03120a'; g.lineWidth = lw * 1.32; }
      else if (pass === 2) { g.strokeStyle = gr; g.lineWidth = lw; }
      else { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = lw * .2; g.translate(-lw * .17, -lw * .2); }
      for (i = 0; i < n; i++) {
        var pr = ease((t - GT0 - i * GSTEP) / GDUR); if (pr <= 0) continue;
        var h = strokeUpTo(g, pathPts(i, lx[i], base, fs), pr); if (pass === 2) hx[i] = [h, pr];
      }
      g.restore();
    }
    // ponta a brilhar e faíscas
    for (i = 0; i < n; i++) {
      var st = GT0 + i * GSTEP, e = t - st;
      if (e > 0 && e < GDUR + .12 && hx[i] && hx[i][0] && hx[i][1] < 1) { var hp = hx[i][0], rg = g.createRadialGradient(hp[0], hp[1], 0, hp[0], hp[1], lw * 1.6); rg.addColorStop(0, 'rgba(255,255,255,.95)'); rg.addColorStop(1, 'rgba(160,255,170,0)'); g.fillStyle = rg; g.beginPath(); g.arc(hp[0], hp[1], lw * 1.6, 0, 7); g.fill(); }
      for (var j = 0; j < 16; j++) {
        var ts = st + j * (GDUR / 16), age = t - ts; if (age <= 0 || age > .75) continue;
        var pp = pathPts(i, lx[i], base, fs), tsp = ease((ts - st) / GDUR), sts = pp, tl = 0, k2, q, pos = null, rem;
        for (k2 = 0; k2 < sts.length; k2++) for (q = 1; q < sts[k2].length; q++) tl += Math.hypot(sts[k2][q][0] - sts[k2][q - 1][0], sts[k2][q][1] - sts[k2][q - 1][1]);
        rem = tsp * tl;
        for (k2 = 0; k2 < sts.length && !pos; k2++) for (q = 1; q < sts[k2].length; q++) { var A = sts[k2][q - 1], B = sts[k2][q], sl = Math.hypot(B[0] - A[0], B[1] - A[1]); if (rem <= sl) { pos = [A[0] + (B[0] - A[0]) * rem / sl, A[1] + (B[1] - A[1]) * rem / sl]; break; } rem -= sl; }
        if (!pos) continue;
        var ang = hs(i, j) * 6.283, sp = fs * (.25 + hs(j, i) * .6), px = pos[0] + Math.cos(ang) * sp * age, py = pos[1] + Math.sin(ang) * sp * age + fs * .9 * age * age, al = 1 - age / .75;
        g.fillStyle = (j % 3 ? 'rgba(190,255,170,' : 'rgba(245,215,120,') + (al * .95).toFixed(3) + ')'; g.beginPath(); g.arc(px, py, Math.max(1, fs * .02) * (1 + al), 0, 7); g.fill();
      }
    }
    // clarão final: onda, raio horizontal e brilho
    var fe = t - GEND;
    if (fe > 0 && fe < .9) {
      var k = fe / .9, cy = base - fs / 2;
      g.save(); g.globalCompositeOperation = 'lighter';
      g.strokeStyle = 'rgba(160,255,170,' + (.7 * (1 - k)).toFixed(3) + ')'; g.lineWidth = fs * .05 * (1 - k) + 1; g.beginPath(); g.ellipse(cx, cy, tot * (.15 + k * .75), fs * (.3 + k * .9), 0, 0, 7); g.stroke();
      var lg = g.createLinearGradient(cx - tot, 0, cx + tot, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,255,255,' + (.9 * (1 - k)).toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = lg; g.fillRect(cx - tot, cy - fs * .012 * (1 - k) - 1, tot * 2, fs * .024 * (1 - k) + 2);
      var rg2 = g.createRadialGradient(cx, cy, 0, cx, cy, tot * .6); rg2.addColorStop(0, 'rgba(120,255,150,' + (.25 * (1 - k)).toFixed(3) + ')'); rg2.addColorStop(1, 'rgba(120,255,150,0)'); g.fillStyle = rg2; g.fillRect(0, 0, W, H);
      g.restore();
    }
    var ln = ease((t - GEND) / .6);
    if (ln > 0) { g.save(); g.fillStyle = '#d9b865'; var w2 = tot * ln; g.shadowColor = 'rgba(217,184,101,.7)'; g.shadowBlur = 8; g.fillRect(cx - w2 / 2, base + fs * .14, w2, Math.max(2, fs * .022)); g.restore(); }
  }
  function draw(t) {
    var g = ctx; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    var bg = g.createRadialGradient(W / 2, H * .4, 0, W / 2, H * .5, Math.max(W, H) * .75); bg.addColorStop(0, '#0e2a1c'); bg.addColorStop(1, '#04070b');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    var zoom = 1 + .1 * cl(t / 3.4, 0, 1), fl = t < 2.75 ? 0 : cl(1 - (t - 2.75) / .45, 0, 1);
    var sh = t > 2.75 && t < 3.15 ? (3.15 - t) / .4 * 5 : 0; g.save(); g.translate(W / 2 + (1 - zoom) * W * .12 + Math.sin(t * 90) * sh, H / 2 + Math.cos(t * 77) * sh); g.scale(zoom, zoom); g.translate(-W / 2, -H / 2);
    pitch(t); goal(t);
    var bl = ballAt(t), bx = bl[0], by = bl[1], p = pr, i, c;
    var ps = [];
    for (i = 0; i < 11; i++) { ps.push([player(FA, i, t, bx, by, 0), '#46d16c', '#0b3a1c']); ps.push([player(FB, i, t, bx, by, .9), '#e0bf6a', '#4a3a10']); }
    var fa = ease(t / .7);
    g.save(); g.globalAlpha = fa;
    for (i = 0; i < ps.length; i++) {
      var q2 = ps[i][0], px = p.x + q2[0] * p.w, py = p.y + q2[1] * p.h, r = Math.max(4, p.h * .028);
      g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(px + r * .25, py + r * .55, r, r * .55, 0, 0, 7); g.fill();
      g.fillStyle = ps[i][1]; g.strokeStyle = ps[i][2]; g.lineWidth = Math.max(1.2, r * .22); g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.stroke();
    }
    // bola com rasto
    if (t > .2) {
      for (c = 7; c >= 1; c--) { var bb = ballAt(t - c * .028), tx = p.x + bb[0] * p.w, ty = p.y + (bb[1] - bb[2]) * p.h; g.fillStyle = 'rgba(255,255,255,' + (.07 * (8 - c) / 7).toFixed(3) + ')'; g.beginPath(); g.arc(tx, ty, Math.max(2.5, p.h * .014), 0, 7); g.fill(); }
      var bxp = p.x + bx * p.w, byp = p.y + by * p.h, br = Math.max(3.5, p.h * .02);
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(bxp, byp + br * .7, br, br * .5, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.strokeStyle = '#10171c'; g.lineWidth = Math.max(1, br * .3); g.beginPath(); g.arc(bxp, byp - bl[2] * p.h, br, 0, 7); g.fill(); g.stroke();
    }
    g.restore();
    if (fl > 0) { var gx = p.x + p.w, gy = p.y + p.h * .5, rg = g.createRadialGradient(gx, gy, 0, gx, gy, p.h * (.3 + (1 - fl) * .9)); rg.addColorStop(0, 'rgba(255,255,255,' + (.85 * fl).toFixed(3) + ')'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H); }
    g.restore();
    var dk = ease((t - 2.85) / .7) * .8; if (dk > 0) { g.fillStyle = 'rgba(3,8,12,' + dk.toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
    var vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    title(t);
    root.style.opacity = t > FADE0 ? Math.max(0, 1 - (t - FADE0) / (D - FADE0)) : 1;
  }

  var done = 0, raf = 0, t0 = 0;
  function end() {
    if (done) return; done = 1; cancelAnimationFrame(raf); removeEventListener('resize', onr); removeEventListener('keydown', onk, true);
    root.style.opacity = 0; root.style.pointerEvents = 'none'; setTimeout(function () { if (root.parentNode) root.parentNode.removeChild(root); }, 300);
  }
  function onk(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); end(); } }
  function onr() { if (innerHeight > innerWidth * 1.05 && !force) { end(); return; } size(); }
  sk.addEventListener('click', function (e) { e.stopPropagation(); end(); });
  root.addEventListener('click', end);
  addEventListener('resize', onr); addEventListener('keydown', onk, true);
  window.misterIntro = { seek: function (t) { cancelAnimationFrame(raf); draw(t); }, skip: end, D: D };
  if (reduced) { draw(4.6); setTimeout(end, 1800); return; }
  function tick(now) { if (done) return; if (!t0) t0 = now; var t = (now - t0) / 1000; if (t >= D) { end(); return; } draw(t); raf = requestAnimationFrame(tick); }
  draw(0); raf = requestAnimationFrame(tick);
})();
