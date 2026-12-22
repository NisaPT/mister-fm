/* Mister – introdução animada (v182, v186). 6 s: campo de futebol em estilo HUD (radar, círculos de jogadores, moldura) desenhado em canvas (sem imagens, vídeo nem fontes)
   e o nome «Nisarts» (criador) em letras de néon desenhadas à mão. Saltar: botão, toque no ecrã, Esc/Enter/Espaço. Corre sempre ao abrir (também em vertical). v185: em telemóvel fora de ecrã inteiro mostra primeiro «Tocar para jogar»: esse toque pede ecrã inteiro + horizontal (os browsers só o permitem num toque).
   v194: som da intro (gerado por código, volume baixo, respeita Opções → Sons): toca no «Tocar para jogar» ou, se o browser já permitir áudio, ao abrir; nunca atrasa nem parte a animação.
   Não corre em testes automáticos (navigator.webdriver) nem com ?nointro; ?intro=1 força. window.misterIntro.seek(t) mostra o instante t (testes). */
(function () {
  var D = 6.8, FADE0 = 6.2, NAME = 'NISARTS';
  var q = location.search, force = /[?&]intro=1/.test(q);
  if (!force && (/[?&]nointro/.test(q) || navigator.webdriver)) return;
  var LG = { pt: ['Saltar', 'um jogo de', 'Tocar para jogar'], en: ['Skip', 'a game by', 'Tap to play'], es: ['Saltar', 'un juego de', 'Toca para jugar'], fr: ['Passer', 'un jeu de', 'Touchez pour jouer'], de: ['Überspringen', 'ein Spiel von', 'Zum Spielen tippen'] }, lg = 'pt';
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
    var pw = Math.min(W * 0.9, H * 0.9 * 105 / 68), ph = pw * 68 / 105; pr = { x: (W - pw) / 2, y: (H - ph) / 2, w: pw, h: ph };
  }
  size();

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(x) { x = cl(x, 0, 1); return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function hs(a, b) { var x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
  var lite = false, SB = function (v) { return lite ? 0 : v; }, SPEED = 6.8 / 6, REAL = 6;
  var FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
  // jogadores: [x, y, equipa] normalizados no relvado
  var PL = [[.12, .5, 0], [.27, .22, 0], [.3, .75, 0], [.42, .38, 0], [.58, .62, 0], [.7, .25, 1], [.78, .72, 1], [.88, .5, 1], [.5, .85, 1], [.36, .12, 1], [.64, .9, 0], [.93, .2, 1]];
  var GL = [
    { w: .8, s: [[[0, 1], [0, 0], [.8, 1], [.8, 0]]] },
    { w: 0, s: [[[0, 0], [0, 1]]] },
    { w: .8, s: [[[.8, .06], [.12, .06], [0, .18], [0, .38], [.12, .5], [.68, .5], [.8, .62], [.8, .82], [.68, .94], [0, .94]]] },
    { w: .8, s: [[[0, 1], [.4, 0], [.8, 1]], [[.16, .66], [.64, .66]]] },
    { w: .8, s: [[[0, 1], [0, 0], [.58, 0], [.8, .12], [.8, .38], [.58, .5], [0, .5]], [[.42, .5], [.8, 1]]] },
    { w: .8, s: [[[0, 0], [.8, 0]], [[.4, 0], [.4, 1]]] },
    { w: .8, s: [[[.8, .06], [.12, .06], [0, .18], [0, .38], [.12, .5], [.68, .5], [.8, .62], [.8, .82], [.68, .94], [0, .94]]] }
  ];
  var COL = [['#a9c4d6', '#f3f9ff'], ['#a9c4d6', '#f3f9ff'], ['#a9c4d6', '#f3f9ff'], ['#a9c4d6', '#f3f9ff'], ['#a9c4d6', '#f3f9ff'], ['#a9c4d6', '#f3f9ff'], ['#a9c4d6', '#f3f9ff']]; // v194: prata gelo sóbrio (antes arco-íris néon)
  var GAP = .27, SK = .12, GT0 = 3.0, GDUR = .62, GSTEP = .14, GEND = GT0 + GSTEP * 6 + GDUR;
  function pathPts(i, lx, ly, fs) {
    return GL[i].s.map(function (st) { return st.map(function (p) { return [lx + (p[0] + (1 - p[1]) * SK) * fs, ly - (1 - p[1]) * fs]; }); });
  }
  function plen(sts) { var tot = 0, i, j; for (i = 0; i < sts.length; i++) for (j = 1; j < sts[i].length; j++) tot += Math.hypot(sts[i][j][0] - sts[i][j - 1][0], sts[i][j][1] - sts[i][j - 1][1]); return tot; }
  function strokeUpTo(g, sts, pr, nodraw) { // desenha os traços até à fração pr e devolve a ponta
    var tot = plen(sts), i, j, head = null, rem = pr * tot;
    for (i = 0; i < sts.length && rem > 0; i++) {
      if (!nodraw) { g.beginPath(); g.moveTo(sts[i][0][0], sts[i][0][1]); } head = sts[i][0];
      for (j = 1; j < sts[i].length; j++) {
        var a = sts[i][j - 1], b = sts[i][j], sl = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (rem >= sl) { if (!nodraw) g.lineTo(b[0], b[1]); rem -= sl; head = b; } else { var k = rem / sl; head = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; if (!nodraw) g.lineTo(head[0], head[1]); rem = 0; break; }
      }
      if (!nodraw) g.stroke();
    }
    return head;
  }
  function pitch(t) {
    var p = pr, g = ctx, i, a = ease(t / .8);
    g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(14,70,45,.35)'; g.fillRect(p.x, p.y, p.w, p.h);
    g.strokeStyle = 'rgba(80,220,150,.07)'; g.lineWidth = 1; g.beginPath(); // grelha técnica
    var st = p.w / 42; for (i = 0; i <= 42; i++) { g.moveTo(p.x + i * st, p.y); g.lineTo(p.x + i * st, p.y + p.h); } for (i = 0; i * st <= p.h; i++) { g.moveTo(p.x, p.y + i * st); g.lineTo(p.x + p.w, p.y + i * st); } g.stroke(); g.restore();
    var s = ease((t - .15) / 1.1); // linhas desenham-se
    g.save(); g.strokeStyle = 'rgba(110,235,170,.62)'; g.lineWidth = Math.max(1.2, p.w / 560); g.lineJoin = 'round';
    var L = 2 * (p.w + p.h); g.setLineDash([L, L]); g.lineDashOffset = L * (1 - s); g.strokeRect(p.x, p.y, p.w, p.h);
    g.setLineDash([]); g.globalAlpha = s;
    g.beginPath(); g.moveTo(p.x + p.w / 2, p.y); g.lineTo(p.x + p.w / 2, p.y + p.h); g.stroke();
    g.beginPath(); g.arc(p.x + p.w / 2, p.y + p.h / 2, p.h * .135, 0, 7); g.stroke();
    g.strokeRect(p.x, p.y + p.h * .205, p.w * .157, p.h * .59); g.strokeRect(p.x + p.w * (1 - .157), p.y + p.h * .205, p.w * .157, p.h * .59);
    g.strokeRect(p.x, p.y + p.h * .36, p.w * .052, p.h * .28); g.strokeRect(p.x + p.w * (1 - .052), p.y + p.h * .36, p.w * .052, p.h * .28);
    g.restore();
  }
  function radar(t) {
    var g = ctx, p = pr, cx = W / 2, cy = H / 2, i, a = ease((t - .5) / 1);
    g.save(); g.lineWidth = 1.5;
    for (i = 0; i < 4; i++) { var f = (t * .22 + i / 4) % 1; g.strokeStyle = 'rgba(90,230,170,' + (a * .22 * (1 - f)).toFixed(3) + ')'; g.beginPath(); g.arc(cx, cy, p.h * (.12 + f * .62), 0, 7); g.stroke(); }
    g.strokeStyle = 'rgba(90,230,170,' + (a * .1).toFixed(3) + ')'; for (i = 1; i < 4; i++) { g.beginPath(); g.arc(cx, cy, p.h * .2 * i, 0, 7); g.stroke(); }
    var ang = t * 1.4, sw = g.createConicGradient ? g.createConicGradient(ang - 1.1, cx, cy) : null; // varrimento do radar
    if (sw && !lite) { sw.addColorStop(0, 'rgba(90,255,170,0)'); sw.addColorStop(.17, 'rgba(90,255,170,' + (a * .08).toFixed(3) + ')'); sw.addColorStop(.1751, 'rgba(90,255,170,0)'); g.fillStyle = sw; g.beginPath(); g.arc(cx, cy, p.h * .8, 0, 7); g.fill(); }
    // arcos laterais do HUD
    var ar = ease((t - 1.2) / 1.2); g.strokeStyle = 'rgba(90,230,200,' + (.55 * ar).toFixed(3) + ')'; g.lineWidth = 2;
    g.beginPath(); g.arc(W * .5 - W * .475 + H * .5, cy, H * .5, Math.PI - .7 * ar, Math.PI + .7 * ar); g.stroke();
    g.beginPath(); g.arc(W * .5 + W * .475 - H * .5, cy, H * .5, -.7 * ar, .7 * ar); g.stroke();
    g.restore();
  }
  function players(t) {
    var g = ctx, p = pr, a = ease((t - .8) / .9), i, pos = [];
    for (i = 0; i < PL.length; i++) pos.push([PL[i][0] + Math.sin(t * .9 + i * 1.9) * .022, PL[i][1] + Math.cos(t * .8 + i * 1.3) * .03]);
    g.save(); g.globalAlpha = a;
    for (i = 0; i < PL.length; i++) {
      var px = p.x + pos[i][0] * p.w, py = p.y + pos[i][1] * p.h, r = p.h * .034, gold = PL[i][2];
      g.fillStyle = gold ? 'rgba(230,170,50,.55)' : 'rgba(60,200,100,.5)'; g.strokeStyle = gold ? 'rgba(255,205,100,.95)' : 'rgba(120,255,160,.9)'; g.lineWidth = Math.max(1.5, r * .16);
      g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.stroke();
    }
    // bola a passar entre os círculos verdes (com rasto)
    var gr = [], k; for (i = 0; i < PL.length; i++) if (!PL[i][2]) gr.push(i);
    function bp(tt) { var u = Math.max(0, tt - .9) / .75, n = Math.floor(u), f = ease(u - n), A = pos[gr[n % gr.length]], B = pos[gr[(n + 1) % gr.length]]; return [p.x + (A[0] + (B[0] - A[0]) * f) * p.w, p.y + (A[1] + (B[1] - A[1]) * f) * p.h]; }
    for (k = 6; k >= 1; k--) { var q = bp(t - k * .03); g.fillStyle = 'rgba(255,255,255,' + (.05 * (7 - k)).toFixed(3) + ')'; g.beginPath(); g.arc(q[0], q[1], p.h * .011, 0, 7); g.fill(); }
    var b = bp(t); g.fillStyle = '#fff'; g.shadowColor = '#bfffd8'; g.shadowBlur = SB(10); g.beginPath(); g.arc(b[0], b[1], p.h * .014, 0, 7); g.fill();
    g.restore();
  }
  function particles(t, boost) {
    var g = ctx, n = 70, i;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (i = 0; i < n; i++) {
      var sp = .01 + hs(i, 3) * .03, x = hs(i, 1) * W + Math.sin(t * .6 + i) * W * .01, y = ((hs(i, 2) - t * sp) % 1 + 1) % 1 * H, tw = .35 + .65 * Math.abs(Math.sin(t * 1.5 + i * 2.3)), vis = i < n * (.45 + .55 * boost) ? 1 : 0;
      if (!vis) continue; g.fillStyle = (i % 3 ? 'rgba(130,255,170,' : 'rgba(255,190,80,') + (tw * .7 * ease(t / 1)).toFixed(3) + ')'; g.beginPath(); g.arc(x, y, Math.max(1, H * .0035 * (.6 + hs(i, 4))), 0, 7); g.fill();
    }
    g.restore();
  }
  function frame(t, fs, base, tot) { // moldura tecnológica: cantos dourados que fecham, linhas e miras
    var g = ctx, cx = W / 2, k = ease((t - 1.9) / 1.1), x1 = cx - tot / 2 - fs * .55 - (1 - k) * W * .3, x2 = cx + tot / 2 + fs * .55 + (1 - k) * W * .3, y1 = base - fs - fs * .3, y2 = base + fs * .3, ch = fs * .22, ln = fs * .55, i, s;
    if (k <= 0) return;
    g.save(); g.globalAlpha = k; g.lineJoin = 'round'; g.lineCap = 'round';
    for (s = -1; s <= 1; s += 2) {
      var xe = s < 0 ? x1 : x2, xi = xe - s * ln;
      g.shadowColor = 'rgba(170,210,235,.9)'; g.shadowBlur = SB(10); g.strokeStyle = '#bcd3e0'; g.lineWidth = Math.max(2, fs * .03);
      g.beginPath(); g.moveTo(xi, y1); g.lineTo(xe + s * ch, y1); g.lineTo(xe, y1 + ch); g.lineTo(xe, y2 - ch); g.lineTo(xe + s * ch, y2); g.lineTo(xi, y2); g.stroke();
      g.shadowBlur = SB(6); g.shadowColor = 'rgba(80,240,200,.9)'; g.strokeStyle = 'rgba(100,240,210,.8)'; g.lineWidth = Math.max(1.5, fs * .016);
      for (i = 0; i < 2; i++) { var yy = i ? y2 : y1, dy = i ? 1 : -1; g.beginPath(); g.moveTo(xe + s * (-ln - fs * .1), yy + dy * fs * .08); g.lineTo(cx + s * -fs * 1.25 * -1 * -1, yy + dy * fs * .08); g.stroke(); }
    }
    g.shadowBlur = SB(0); g.strokeStyle = 'rgba(140,255,220,.85)'; g.lineWidth = 1.5; var m = fs * .07;
    [[cx, y1 - fs * .08], [cx, y2 + fs * .08], [x1 + ln * .6, (y1 + y2) / 2], [x2 - ln * .6, (y1 + y2) / 2]].forEach(function (c) { g.beginPath(); g.moveTo(c[0] - m, c[1]); g.lineTo(c[0] + m, c[1]); g.moveTo(c[0], c[1] - m); g.lineTo(c[0], c[1] + m); g.stroke(); });
    g.restore();
  }
  function title(t) {
    var g = ctx, fs = Math.min(W * (W < H ? .4 : .34) / 6.6, H * .16), cx = W / 2, n = GL.length, i, adv = [], tot = 0;
    for (i = 0; i < n; i++) { adv[i] = (GL[i].w + GAP) * fs; tot += adv[i]; }
    tot -= GAP * fs; var x0 = cx - tot / 2 - SK * fs / 2, base = H * .54 + fs * .5, lw = fs * .17, x = x0, lx = [];
    frame(t, fs, base, tot + SK * fs);
    var up = ease((t - 2.5) / .5);
    g.save(); g.globalAlpha = up; g.fillStyle = '#d8fff0'; g.shadowColor = 'rgba(100,255,190,.8)'; g.shadowBlur = SB(fs * .12); g.font = '700 ' + Math.max(13, Math.min(H * .035, fs * .26)) + 'px ' + FONT; g.textAlign = 'center';
    g.fillText(T[1].toUpperCase().split('').join(String.fromCharCode(8202, 8202, 8202)), cx, base - fs - fs * .62 + (1 - up) * 10); g.restore();
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (i = 0; i < n; i++) { lx[i] = x; x += adv[i]; }
    var pass, hx = [];
    for (pass = lite ? 1 : 0; pass < 4; pass++) for (i = 0; i < n; i++) {
      var st = GT0 + i * GSTEP, pr2 = ease((t - st) / GDUR); if (pr2 <= 0) continue;
      var fl = t - st - GDUR; fl = fl < 0 ? 1 : (fl < .3 ? (hs(i, Math.floor(t * 30)) > .35 ? 1 : .4) : 1); // acende com tremeluzir
      var pts = pathPts(i, lx[i], base, fs);
      g.save(); g.globalAlpha = fl;
      if (pass === 0) { g.strokeStyle = COL[i][0]; g.globalAlpha = fl * .32; g.lineWidth = lw * 1.8; g.shadowColor = COL[i][0]; g.shadowBlur = SB(fs * .3); }
      else if (pass === 1) { g.strokeStyle = '#02100c'; g.lineWidth = lw * 1.3; }
      else if (pass === 2) { g.strokeStyle = COL[i][0]; g.lineWidth = lw * .85; g.shadowColor = COL[i][0]; g.shadowBlur = SB(fs * .08); }
      else { g.strokeStyle = COL[i][1]; g.lineWidth = lw * .3; }
      var h = strokeUpTo(g, pts, pr2); if (pass === 2) hx[i] = [h, pr2];
      g.restore();
    }
    for (i = 0; i < n; i++) {
      var s0 = GT0 + i * GSTEP, e = t - s0;
      if (e > 0 && e < GDUR + .1 && hx[i] && hx[i][0] && hx[i][1] < 1) { var hp = hx[i][0], rg = g.createRadialGradient(hp[0], hp[1], 0, hp[0], hp[1], lw * 1.6); rg.addColorStop(0, 'rgba(255,255,255,.95)'); rg.addColorStop(1, 'rgba(160,255,200,0)'); g.fillStyle = rg; g.beginPath(); g.arc(hp[0], hp[1], lw * 1.6, 0, 7); g.fill(); }
      var pp = pathPts(i, lx[i], base, fs);
      for (var j = 0; j < (lite ? 5 : 14); j++) {
        var ts = s0 + j * (GDUR / 14), age = t - ts; if (age <= 0 || age > .8) continue;
        var pos = strokeUpTo(g, pp, ease((ts - s0) / GDUR), 1); if (!pos) continue;
        var ang = hs(i, j) * 6.283, sp = fs * (.2 + hs(j, i) * .6), al = 1 - age / .8;
        g.fillStyle = (j % 3 ? 'rgba(180,255,200,' : 'rgba(215,235,250,') + (al * .95).toFixed(3) + ')'; g.beginPath(); g.arc(pos[0] + Math.cos(ang) * sp * age, pos[1] + Math.sin(ang) * sp * age + fs * .8 * age * age, Math.max(1, fs * .02) * (1 + al), 0, 7); g.fill();
      }
    }
    var fe = t - GEND;
    if (fe > 0 && fe < .9) { // clarão final
      var kk = fe / .9, cy = base - fs / 2; g.save(); g.globalCompositeOperation = 'lighter';
      g.strokeStyle = 'rgba(150,255,210,' + (.6 * (1 - kk)).toFixed(3) + ')'; g.lineWidth = fs * .04 * (1 - kk) + 1; g.beginPath(); g.ellipse(cx, cy, tot * (.15 + kk * .8), fs * (.3 + kk * 1.1), 0, 0, 7); g.stroke();
      var lg = g.createLinearGradient(cx - tot, 0, cx + tot, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,255,255,' + (.85 * (1 - kk)).toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = lg; g.fillRect(cx - tot, cy - fs * .01 * (1 - kk) - 1, tot * 2, fs * .02 * (1 - kk) + 2); g.restore();
    }
  }
  function draw(t) {
    var g = ctx; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    var bg = g.createRadialGradient(W / 2, H * .5, 0, W / 2, H * .5, Math.max(W, H) * .7); bg.addColorStop(0, '#0b2a26'); bg.addColorStop(1, '#030a10');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    pitch(t); radar(t); players(t); particles(t, cl((t - GT0) / 1.5, 0, 1));
    var vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .4, W / 2, H / 2, Math.max(W, H) * .78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    title(t);
    root.style.opacity = t > FADE0 ? Math.max(0, 1 - (t - FADE0) / (D - FADE0)) : 1;
  }

  var done = 0, raf = 0, t0 = 0;
  function end() {
    if (done) return; done = 1; cancelAnimationFrame(raf); try { if (window.MisterSom && MisterSom.introStop) MisterSom.introStop(); } catch (e) {} removeEventListener('resize', onr); removeEventListener('keydown', onk, true);
    root.style.opacity = 0; root.style.pointerEvents = 'none'; setTimeout(function () { if (root.parentNode) root.parentNode.removeChild(root); }, 300);
  }
  function onk(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); end(); } }
  function onr() { size(); if (done) return; if (gate) draw(0); else if (reduced) draw(5.6); }
  // v185: «Tocar para jogar» (só em telemóvel/tablet de toque, fora de ecrã inteiro, da app instalada e da app Android): o toque pede ecrã inteiro + horizontal e só então começa a animação
  var fsOn = !!(document.fullscreenElement || document.webkitFullscreenElement), standalone = (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true,
    native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()),
    touchSmall = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) && Math.min(screen.width, screen.height) < 700,
    gate = touchSmall && !fsOn && !standalone && !native && !reduced, gb = null;
  function snd() { try { if (window.MisterSom && MisterSom.intro) MisterSom.intro(function () { return done || reduced ? Infinity : !t0 ? 0 : (performance.now() - t0) / 1000; }); } catch (e) {} }
  function begin() { gate = 0; if (gb && gb.parentNode) gb.parentNode.removeChild(gb); try { window.misterFull(); } catch (e) {} setTimeout(size, 350); t0 = 0; lastN = 0; raf = requestAnimationFrame(tick); snd(); }
  function press(e) { if (e) e.stopPropagation(); if (gate) begin(); else end(); }
  sk.addEventListener('click', function (e) { e.stopPropagation(); if (gate) { try { window.misterFull(); } catch (x) {} } end(); });
  root.addEventListener('click', press);
  addEventListener('resize', onr); addEventListener('keydown', onk, true);
  window.misterIntro = { seek: function (t) { cancelAnimationFrame(raf); draw(t); }, skip: end, D: D };
  if (reduced) { draw(5.6); setTimeout(end, 1800); return; }
  var lastN = 0, slow = 0;
  function tick(now) {
    if (done) return; if (!t0) t0 = now;
    if (lastN) { var dt = now - lastN; slow = dt > 40 ? slow + 1 : Math.max(0, slow - 1); if (slow >= 6) lite = true; } lastN = now; // aparelho lento: sem brilhos nem partículas a mais
    var r = (now - t0) / 1000; if (r >= REAL) { end(); return; } draw(r * SPEED); raf = requestAnimationFrame(tick);
  }
  draw(0);
  if (gate) {
    gb = document.createElement('div'); gb.textContent = T[2];
    gb.style.cssText = 'position:absolute;left:50%;bottom:14%;white-space:nowrap;transform:translateX(-50%);padding:14px 30px;border-radius:30px;background:#19c37d;color:#04110b;font:700 20px system-ui,sans-serif;letter-spacing:.02em;box-shadow:0 0 28px rgba(25,195,125,.55);pointer-events:none;animation:nisgate 1.4s ease-in-out infinite';
    var st = document.createElement('style'); st.textContent = '@keyframes nisgate{50%{transform:translateX(-50%) scale(1.06)}}@media (prefers-reduced-motion:reduce){#nisIntro div{animation:none!important}}'; root.appendChild(st); root.appendChild(gb);
  } else { raf = requestAnimationFrame(tick); snd(); }
})();
