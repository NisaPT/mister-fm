/* Mister – introdução animada (v182). ~5,6 s: excerto de jogo desenhado em canvas (sem imagens, sem vídeo, sem direitos de terceiros)
   e o nome «Nisarts» (criador) em destaque. Saltar: botão, toque no ecrã, Esc/Enter/Espaço. Só em horizontal. Corre uma vez por sessão.
   Não corre em testes automáticos (navigator.webdriver) nem com ?nointro; ?intro=1 força. window.misterIntro.seek(t) mostra o instante t (testes). */
(function () {
  var D = 5.6, FADE0 = 5.15, NAME = 'NISARTS';
  var q = location.search, force = /[?&]intro=1/.test(q);
  if (!force && (/[?&]nointro/.test(q) || navigator.webdriver)) return;
  try { if (!force && sessionStorage.getItem('mister.intro')) return; sessionStorage.setItem('mister.intro', '1'); } catch (e) { }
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
  function title(t) {
    var g = ctx, fs = Math.min(W * .125, H * .27), cx = W / 2, cy = H * .53, i, n = NAME.length, ws = [], tot = 0, sp = fs * .09;
    g.font = '900 ' + fs + 'px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif'; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    for (i = 0; i < n; i++) { ws[i] = g.measureText(NAME[i]).width; tot += ws[i] + (i < n - 1 ? sp : 0); }
    var x0 = cx - tot / 2, sw = ease((t - 4.0) / .9) * 1.6 - .3; // brilho que passa
    var gr = g.createLinearGradient(x0, 0, x0 + tot, 0), a = cl(sw - .12, 0, 1), m = cl(sw, 0, 1), b = cl(sw + .12, 0, 1);
    gr.addColorStop(0, '#d8ffb0'); gr.addColorStop(.5, '#6fe08a'); gr.addColorStop(1, '#e9cf86');
    if (sw > -.1 && sw < 1.3) { var gr2 = g.createLinearGradient(x0, 0, x0 + tot, 0); gr2.addColorStop(0, '#d8ffb0'); gr2.addColorStop(a, '#d8ffb0'); gr2.addColorStop(m, '#ffffff'); gr2.addColorStop(b, '#bff09a'); gr2.addColorStop(1, '#e9cf86'); gr = gr2; }
    var up = ease((t - 3.0) / .5);
    g.save(); g.globalAlpha = up; g.fillStyle = '#9fb8a8'; g.font = '600 ' + Math.max(12, fs * .17) + 'px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif'; g.textAlign = 'center';
    var sub = T[1].toUpperCase().split('').join(String.fromCharCode(8202, 8202)); g.fillText(sub, cx, cy - fs * .98 + (1 - up) * 10); g.restore();
    g.font = '900 ' + fs + 'px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif'; g.textAlign = 'left';
    var x = x0;
    for (i = 0; i < n; i++) {
      var p = outBack((t - 3.1 - i * .07) / .55), al = cl((t - 3.1 - i * .07) / .25, 0, 1);
      if (al > 0) {
        g.save(); g.globalAlpha = al; g.shadowColor = 'rgba(80,220,120,.55)'; g.shadowBlur = fs * .22;
        g.translate(x + ws[i] / 2, cy); g.scale(.8 + .2 * p, .8 + .2 * p); g.translate(-ws[i] / 2, (1 - p) * fs * .45);
        g.fillStyle = gr; g.fillText(NAME[i], 0, 0); g.restore();
      }
      x += ws[i] + sp;
    }
    var ln = ease((t - 3.7) / .7);
    if (ln > 0) { g.save(); g.globalAlpha = Math.min(1, ln * 1.4); g.fillStyle = '#d9b865'; var lw = tot * ln; g.fillRect(cx - lw / 2, cy + fs * .16, lw, Math.max(2, fs * .025)); g.restore(); }
  }
  function draw(t) {
    var g = ctx; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    var bg = g.createRadialGradient(W / 2, H * .4, 0, W / 2, H * .5, Math.max(W, H) * .75); bg.addColorStop(0, '#0e2a1c'); bg.addColorStop(1, '#04070b');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    var zoom = 1 + .1 * cl(t / 3.4, 0, 1), fl = t < 2.75 ? 0 : cl(1 - (t - 2.75) / .45, 0, 1);
    g.save(); g.translate(W / 2 + (1 - zoom) * W * .12, H / 2); g.scale(zoom, zoom); g.translate(-W / 2, -H / 2);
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
