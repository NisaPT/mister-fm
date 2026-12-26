/* Mister – introdução animada (v182, v186). 6 s: campo de futebol em estilo HUD (radar, círculos de jogadores, moldura) desenhado em canvas (sem imagens, vídeo nem fontes)
   e o nome «Mister» com «by Nisarts» por baixo em letras finas (serifa) que saltam de cima, balançam e têm uma bola a rolar por baixo (v194). Saltar: toque/clique em qualquer ponto do ecrã, Esc/Enter/Espaço (sem botão, v212). Corre sempre ao abrir (também em vertical). v185: em telemóvel fora de ecrã inteiro mostra primeiro «Tocar para jogar»: esse toque pede ecrã inteiro + horizontal (os browsers só o permitem num toque).
   v194: som da intro (gerado por código, volume baixo, respeita Opções → Sons): toca no «Tocar para jogar» ou, se o browser já permitir áudio, ao abrir; nunca atrasa nem parte a animação.
   Não corre em testes automáticos (navigator.webdriver) nem com ?nointro; ?intro=1 força. window.misterIntro.seek(t) mostra o instante t (testes). */
(function () {
  var D = 6.8, FADE0 = 6.2, NAME = 'MISTER', SERIF = '"Palatino Linotype",Palatino,"Book Antiqua","Iowan Old Style",Georgia,"Noto Serif",serif';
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
  root.appendChild(cv);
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
  var GEND = 4.4; // instante (tempo da animação) do clarão final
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
    var g = ctx, cx = W / 2, k = ease((t - .6) / 1.1), x1 = cx - tot / 2 - fs * .55 - (1 - k) * W * .3, x2 = cx + tot / 2 + fs * .55 + (1 - k) * W * .3, y1 = base - fs - fs * .3, y2 = base + fs * .3, ch = fs * .22, ln = fs * .55, i, s;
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
  // v194: letras que saltam de cima (pop) e depois balançam, com uma bola a rolar por baixo (opção 4 do Diogo). Tempos em segundos reais r = t / SPEED.
  function title(t) {
    var g = ctx, r = t / SPEED, fs = Math.min(W * (W < H ? .52 : .34) / 6.6, H * .16), cx = W / 2, n = NAME.length, i, adv = [], tot = 0, em = fs * 1.39;
    g.save(); g.font = '400 ' + em + 'px ' + SERIF;
    for (i = 0; i < n; i++) { adv[i] = g.measureText(NAME[i]).width + em * .1; tot += adv[i]; } tot -= em * .1; g.restore();
    var x = cx - tot / 2, base = H * .46 + fs * .5, lx = [];
    for (i = 0; i < n; i++) { lx[i] = x; x += adv[i]; }
    var dk = ease((t - .4) / 1); // v194: escurece suavemente o fundo atrás do nome (jogadores/círculos não ficam por baixo do texto)
    if (dk > 0) { var dcy = base + fs * .1, dg = g.createRadialGradient(cx, dcy, 0, cx, dcy, tot * .75); dg.addColorStop(0, 'rgba(2,10,14,' + (.78 * dk).toFixed(3) + ')'); dg.addColorStop(.6, 'rgba(2,10,14,' + (.55 * dk).toFixed(3) + ')'); dg.addColorStop(1, 'rgba(2,10,14,0)'); g.save(); g.translate(cx, dcy); g.scale(1, Math.max(.3, fs * 1.9 / (tot * .75))); g.translate(-cx, -dcy); g.fillStyle = dg; g.beginPath(); g.arc(cx, dcy, tot * .75, 0, 7); g.fill(); g.restore(); }
    frame(t, fs, base, tot);
    var up = ease((t - 2.4) / .6); // «by Nisarts» por baixo do título
    g.save(); g.globalAlpha = up; g.fillStyle = '#eef6fc'; g.shadowColor = 'rgba(2,10,16,.9)'; g.shadowBlur = SB(fs * .12); g.font = 'italic 400 ' + Math.max(15, fs * .48) + 'px ' + SERIF; g.textAlign = 'center';
    g.fillText('by Nisarts', cx, base + fs * .3 + fs * .62 - (1 - up) * 8); g.restore();
    // v194: halo suave atrás do nome (cresce com as letras que aterram)
    var landed = cl((r - .6) / 2.4, 0, 1), cyT = base - fs * .5;
    if (landed > 0) { g.save(); g.globalCompositeOperation = 'lighter'; var hr = tot * .62, hg = g.createRadialGradient(cx, cyT, 0, cx, cyT, hr); var pul = .85 + .15 * Math.sin(r * 2.2); hg.addColorStop(0, 'rgba(170,215,245,' + (.2 * landed * pul).toFixed(3) + ')'); hg.addColorStop(1, 'rgba(170,215,245,0)'); g.fillStyle = hg; g.save(); g.translate(cx, cyT); g.scale(1, .5); g.translate(-cx, -cyT); g.beginPath(); g.arc(cx, cyT, hr, 0, 7); g.fill(); g.restore(); g.restore(); }
    // bola a rolar da esquerda para a direita por baixo do nome (r = .5 .. 3.5 s)
    var bu = cl((r - .5) / 3, 0, 1);
    if (bu > 0 && bu < 1) {
      var br = Math.max(7, fs * .17), bx = -W * .1 + bu * W * 1.2, by = base + fs * 1.15 + br * .2;
      g.save(); g.translate(bx, by); g.rotate(bu * 6.2832 * 3); g.shadowColor = 'rgba(200,235,255,.7)'; g.shadowBlur = SB(br);
      g.fillStyle = '#eef8ff'; g.beginPath(); g.arc(0, 0, br, 0, 7); g.fill(); g.shadowBlur = 0; g.fillStyle = '#5d7488';
      g.beginPath(); g.arc(0, 0, br * .38, 0, 7); g.fill(); for (i = 0; i < 5; i++) { g.beginPath(); g.arc(Math.cos(i * 1.2566) * br * .85, Math.sin(i * 1.2566) * br * .85, br * .2, 0, 7); g.fill(); } g.restore();
    }
    g.save(); g.font = '400 ' + em + 'px ' + SERIF; g.textBaseline = 'alphabetic'; g.fillStyle = '#f4f9fd'; g.shadowColor = 'rgba(190,225,250,.6)'; g.shadowBlur = SB(fs * .2);
    for (i = 0; i < n; i++) {
      var u = (r - (.6 + i * .4)) / .7; if (u <= 0) continue; u = cl(u, 0, 1);
      var p = 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2), bob = 0, ph = (r - 3.2 - i * .15) / 2;
      if (ph > 0) bob = -em * .08 * (.5 - .5 * Math.cos(6.2832 * ph));
      g.save(); g.globalAlpha = Math.min(1, u * 3); g.translate(lx[i] + adv[i] / 2, base - fs * .5 + bob - (1 - p) * em * 1.2); g.rotate(-.35 * (1 - p)); g.scale(.4 + .6 * p, .4 + .6 * p);
      g.textAlign = 'center'; g.fillText(NAME[i], 0, fs * .5); g.restore();
    }
    g.restore();
    function star(x, y, sz, a) { g.fillStyle = 'rgba(235,246,255,' + a.toFixed(3) + ')'; g.beginPath(); g.moveTo(x, y - sz); g.quadraticCurveTo(x, y, x + sz * .28, y); g.quadraticCurveTo(x, y, x, y + sz); g.quadraticCurveTo(x, y, x - sz * .28, y); g.quadraticCurveTo(x, y, x, y - sz); g.fill(); g.beginPath(); g.moveTo(x - sz * .7, y); g.quadraticCurveTo(x, y, x, y + sz * .2); g.quadraticCurveTo(x, y, x + sz * .7, y); g.quadraticCurveTo(x, y, x, y - sz * .2); g.quadraticCurveTo(x, y, x - sz * .7, y); g.fill(); }
    g.save(); g.globalCompositeOperation = 'lighter';
    for (i = 0; i < n; i++) { // faíscas de luz quando cada letra aterra
      var ag = r - (.6 + i * .4 + .45); if (ag <= 0 || ag > .9) continue;
      for (var k = 0; k < 6; k++) { var an = hs(i, k) * 6.2832 - 1.5, dd = fs * (.25 + hs(k, i) * .6) * ag / .9; star(lx[i] + adv[i] / 2 + Math.cos(an) * dd, base - fs * .5 + Math.sin(an) * dd * .8, fs * (.05 + .08 * hs(i, k + 9)), (1 - ag / .9) * .9); }
    }
    var mo = ease((r - 2.2) / .8); // luzinhas a orbitar suavemente à volta do nome
    if (mo > 0) for (i = 0; i < (lite ? 8 : 20); i++) {
      var ph2 = i / 20 * 6.2832 + r * (.35 + hs(i, 5) * .25) * (i % 2 ? 1 : -1), tw2 = .4 + .6 * Math.abs(Math.sin(r * 2.6 + i * 1.7));
      star(cx + Math.cos(ph2) * tot * (.56 + hs(i, 2) * .08), cyT + Math.sin(ph2) * fs * (.85 + hs(i, 3) * .3), fs * (.04 + .07 * hs(i, 7)), mo * tw2 * .8);
    }
    g.restore();
    var fe = t - GEND, cy = base - fs / 2;
    if (fe > 0 && fe < .9) { // clarão final
      var kk = fe / .9; g.save(); g.globalCompositeOperation = 'lighter';
      g.strokeStyle = 'rgba(150,255,210,' + (.6 * (1 - kk)).toFixed(3) + ')'; g.lineWidth = fs * .04 * (1 - kk) + 1; g.beginPath(); g.ellipse(cx, cy, tot * (.15 + kk * .8), fs * (.3 + kk * 1.1), 0, 0, 7); g.stroke();
      var lg = g.createLinearGradient(cx - tot, 0, cx + tot, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,255,255,' + (.85 * (1 - kk)).toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = lg; g.fillRect(cx - tot, cy - fs * .01 * (1 - kk) - 1, tot * 2, fs * .02 * (1 - kk) + 2); g.restore();
    }
  }
  function draw(t) {
    var g = ctx; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    var bg = g.createRadialGradient(W / 2, H * .5, 0, W / 2, H * .5, Math.max(W, H) * .7); bg.addColorStop(0, '#0b2a26'); bg.addColorStop(1, '#030a10');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    pitch(t); radar(t); players(t); particles(t, cl((t - 3) / 1.5, 0, 1));
    var vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .4, W / 2, H / 2, Math.max(W, H) * .78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    title(t);
    root.style.opacity = t > FADE0 ? Math.max(0, 1 - (t - FADE0) / (D - FADE0)) : 1;
  }

  var done = 0, raf = 0, t0 = 0;
  function end() {
    if (done) return; done = 1; cancelAnimationFrame(raf); try { vdone = 1; clearTimeout(vtimer); if (vid) { vid.pause(); if (vid.parentNode) vid.parentNode.removeChild(vid); vid = null; } } catch (e) { } try { if (window.MisterSom && MisterSom.introStop) MisterSom.introStop(); } catch (e) {} removeEventListener('resize', onr); removeEventListener('keydown', onk, true);
    root.style.opacity = 0; root.style.pointerEvents = 'none'; setTimeout(function () { if (root.parentNode) root.parentNode.removeChild(root); }, 300);
  }
  function onk(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (vid && !vdone) vend(); else end(); } }
  function onr() { size(); if (done) return; if (gate) draw(0); else if (reduced) draw(5.6); }
  // v185: «Tocar para jogar» (só em telemóvel/tablet de toque, fora de ecrã inteiro, da app instalada e da app Android): o toque pede ecrã inteiro + horizontal e só então começa a animação
  var fsOn = !!(document.fullscreenElement || document.webkitFullscreenElement), standalone = (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true,
    native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()),
    touchSmall = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) && Math.min(screen.width, screen.height) < 700,
    gate = 0, gb = null; // v212: sem «Tocar para jogar» (já não se pede ecrã inteiro)
  // v223: som novo e contínuo (audio.js, introPlay). base 0 = acompanha o vídeo (tempo = vídeo); base 10 = só a animação do nome (vídeo falhou ou foi saltado)
  function snd(base) { try { if (window.MisterSom && MisterSom.intro) MisterSom.intro(function () { return done || reduced ? Infinity : base ? (!t0 ? 0 : (performance.now() - t0) / 1000) : (vid && !vdone ? vid.currentTime : 10 + (!t0 ? 0 : (performance.now() - t0) / 1000)); }, base); } catch (e) {} }
  function sndAnim() { try { if (window.MisterSom && MisterSom.live && MisterSom.live()) return; } catch (e) {} snd(10); }
  function begin() { gate = 0; if (gb && gb.parentNode) gb.parentNode.removeChild(gb); try { window.misterFull(); } catch (e) {} setTimeout(size, 350); t0 = 0; lastN = 0; raf = requestAnimationFrame(tick); sndAnim(); }
  function press(e) { if (e) e.stopPropagation(); if (vid && !vdone) vend(); else if (gate) begin(); else end(); }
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
  function startAnim() {
  if (done) return;
  draw(0);
  if (gate) {
    gb = document.createElement('div'); gb.textContent = T[2];
    gb.style.cssText = 'position:absolute;left:50%;bottom:14%;white-space:nowrap;transform:translateX(-50%);padding:14px 30px;border-radius:30px;background:#19c37d;color:#04110b;font:700 20px system-ui,sans-serif;letter-spacing:.02em;box-shadow:0 0 28px rgba(25,195,125,.55);pointer-events:none;animation:nisgate 1.4s ease-in-out infinite';
    var st = document.createElement('style'); st.textContent = '@keyframes nisgate{50%{transform:translateX(-50%) scale(1.06)}}@media (prefers-reduced-motion:reduce){#nisIntro div{animation:none!important}}'; root.appendChild(st); root.appendChild(gb);
  } else { raf = requestAnimationFrame(tick); if (document.readyState === 'complete') sndAnim(); else addEventListener('load', sndAnim); } // o audio.js carrega depois deste ficheiro: espera pelo load
  }
  // v221: vídeo de abertura da marca (intro.mp4, 720p, ~1,9 MB) ANTES do nome e do logo. Falha em silêncio (sem ficheiro, erro, autoplay bloqueado, arranque > 3 s) e passa logo à animação.
  // O vídeo não tem áudio (v222: sem a voz; os efeitos do original não se separam dela), por isso o autoplay não é bloqueado. Tocar no ecrã salta só o vídeo.
  var vid = null, vdone = 0, vtimer = 0, vsnd = 0;
  function vend(ev) {
    if (vdone) return; vdone = 1; clearTimeout(vtimer);
    var natural = !!(ev && ev.type === 'ended'), v = vid; vid = null;
    if (!natural) { try { if (window.MisterSom && MisterSom.introStop) MisterSom.introStop(); } catch (e) { } } // saltado/falhou: o som do vídeo pára e só toca o do nome
    if (v) { try { v.pause(); } catch (e) { } if (natural) { v.style.transition = 'opacity .4s'; v.style.opacity = 0; setTimeout(function () { if (v.parentNode) v.parentNode.removeChild(v); }, 450); } else if (v.parentNode) v.parentNode.removeChild(v); }
    cv.style.visibility = ''; if (!done) startAnim();
  }
  function vstart() {
    var v;
    try { v = document.createElement('video'); } catch (e) { return false; }
    if (!v || !v.canPlayType || !v.canPlayType('video/mp4')) return false;
    vid = v; v.src = 'intro.mp4'; v.preload = 'auto'; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.controls = false; v.disablePictureInPicture = true;
    v.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;background:#000';
    v.muted = true;
    cv.style.visibility = 'hidden'; root.insertBefore(v, cv);
    v.addEventListener('ended', vend); v.addEventListener('error', vend);
    v.addEventListener('playing', function () { if (!vsnd) { vsnd = 1; snd(0); } clearTimeout(vtimer); vtimer = setTimeout(vend, ((v.duration || 10) + 2) * 1000); }); // rede de segurança se o vídeo encravar a meio
    vtimer = setTimeout(vend, 3000); // não arrancou em 3 s: segue para o nome e logo
    var pp = v.play();
    if (pp && pp.catch) pp.catch(function () { if (vdone || !vid) return; if (!v.muted) { v.muted = true; var p2 = v.play(); if (p2 && p2.catch) p2.catch(vend); } else vend(); });
    return true;
  }
  if (reduced || !vstart()) startAnim();
})();
