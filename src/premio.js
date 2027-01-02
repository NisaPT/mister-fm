/* v355: PremioFx. Uma só animação para abrir cofres, cumprir missões e sair prémios de eventos.
   PremioFx.show({ kind:'cofre'|'missao'|'premio', titulo, sub, itens:[{ic|img, nome, val, rar(0-3), tag}], cofre:'<svg…>' (evVault), onend, sfx(nome) }) */
var PremioFx = (function () {
  var RN = ['Comum', 'Raro', 'Épico', 'Lendário', 'Mítico'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function seal(kind) { // selo dourado (missão) ou estrela roxa (prémio)
    var c1 = kind === 'missao' ? '#fff1bf' : '#ecd9ff', c2 = kind === 'missao' ? '#e9a62a' : '#a05ef2', c3 = kind === 'missao' ? '#7a4d0a' : '#3b1a6b';
    var star = []; for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8, r = i % 2 ? 40 : 50; star.push((60 + Math.cos(a) * r).toFixed(1) + ',' + (60 + Math.sin(a) * r).toFixed(1)); }
    return '<svg class="pfx-seal" viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="pfxg" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="' + c1 + '"/><stop offset=".55" stop-color="' + c2 + '"/><stop offset="1" stop-color="' + c3 + '"/></radialGradient></defs>' +
      '<polygon points="' + star.join(' ') + '" fill="url(#pfxg)" stroke="#0b1015" stroke-width="3" stroke-linejoin="round"/><circle cx="60" cy="60" r="33" fill="none" stroke="' + c1 + '" stroke-opacity=".7" stroke-width="2.5"/>' +
      (kind === 'missao' ? '<path d="M42 61l13 13 24-28" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="M60 36l7 17 18 1-14 12 5 18-16-10-16 10 5-18-14-12 18-1z" fill="#fff" stroke="' + c3 + '" stroke-width="2.5" stroke-linejoin="round"/>') + '</svg>';
  }
  function still() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function show(o) {
    var old = document.querySelector('.pfx'); if (old) old.remove();
    var its = o.itens || [], best = 0; its.forEach(function (x) { if ((x.rar | 0) > best) best = x.rar | 0; });
    var kind = o.kind || 'cofre', reduce = still(), low = Math.min(innerWidth, innerHeight) < 500, T = [], done = false;
    var el = document.createElement('div'); el.className = 'pfx k-' + kind + ' r' + best + (o.cls ? ' ' + o.cls : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-live', 'polite'); el.tabIndex = -1;
    el.setAttribute('aria-label', (o.titulo || 'Prémio') + (its.length ? ': ' + its.map(function (x) { return (x.val ? x.val + ' ' : '') + x.nome; }).join(', ') : ''));
    el.innerHTML = '<div class="pfx-rays"></div><div class="pfx-glow"></div><div class="pfx-ring"></div><div class="pfx-ring b"></div><div class="pfx-flash"></div>' +
      '<button class="pfx-skip" type="button">Saltar</button>' +
      '<div class="pfx-hero">' + (kind === 'cofre' && o.cofre ? o.cofre : o.heroImg ? '<img class="pfx-seal pfx-medal" alt="" src="' + esc(o.heroImg) + '">' : seal(kind)) + '</div>' +
      '<h2 class="pfx-t">' + esc(o.titulo || 'Prémio!') + '</h2>' + (o.sub ? '<p class="pfx-s">' + esc(o.sub) + '</p>' : '') +
      '<div class="pfx-its">' + its.map(function (x, i) {
        var r = x.rar | 0, vis = x.img ? '<img src="' + esc(x.img) + '" alt="">' : esc(x.ic || '🎁');
        return '<div class="pfx-it rr' + r + '"' + (r ? '' : '') + '>' + (r ? '<i>' + RN[r] + '</i>' : '') + '<div class="ii">' + vis + '</div>' + (x.val ? '<b>' + esc(x.val) + '</b>' : '') + '<span>' + esc(x.nome) + '</span></div>';
      }).join('') + '</div><button class="btn pri pfx-go" type="button">Continuar</button>';
    document.body.appendChild(el);
    var svg = el.querySelector('.evv'), itEls = [].slice.call(el.querySelectorAll('.pfx-it')), sfx = o.sfx || function () { };
    function at(ms, f) { T.push(setTimeout(f, ms)); }
    function finish() { if (done) return; done = true; T.forEach(clearTimeout); el.classList.add('go', 'done'); if (svg) svg.classList.add('open'); itEls.forEach(function (n) { n.classList.add('on'); n.style.animationDuration = '.01s'; n.style.opacity = 1; n.style.transform = 'none'; }); var g = el.querySelector('.pfx-go'); if (g) g.focus(); }
    function sparks(n, cl) {
      if (reduce) return; var pv = el.querySelector('.pfx-hero').getBoundingClientRect(), ox = pv.left + pv.width / 2 - innerWidth / 2, oy = pv.top + pv.height * (kind === 'cofre' ? .3 : .5) - innerHeight * .42;
      for (var i = 0; i < n; i++) {
        var s = document.createElement('div'), a = Math.random() * Math.PI * 2, d = (.18 + Math.random() * .34) * Math.max(innerWidth, innerHeight) * (low ? .8 : 1), sz = 4 + Math.random() * 7;
        s.className = 'pfx-sp'; s.style.width = s.style.height = sz + 'px'; if (cl) s.style.background = cl; el.appendChild(s);
        var an = s.animate([{ transform: 'translate(' + ox + 'px,' + oy + 'px) scale(1)', opacity: 1 }, { transform: 'translate(' + (ox + Math.cos(a) * d) + 'px,' + (oy + Math.sin(a) * d + d * .35) + 'px) scale(.2)', opacity: 0 }], { duration: 800 + Math.random() * 700, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' });
        an.onfinish = (function (q) { return function () { q.remove(); }; })(s);
      }
    }
    function confetti(n) {
      if (reduce) return; var cols = ['#ffd45a', '#fff1bf', '#ff6b6b', '#4ff5e6', '#b78cff'];
      for (var i = 0; i < n; i++) { var c = document.createElement('div'), x = Math.random() * innerWidth; c.className = 'pfx-cf'; c.style.left = x + 'px'; c.style.background = cols[i % cols.length]; el.appendChild(c);
        var an = c.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + ((Math.random() - .5) * 160) + 'px,' + (innerHeight + 40) + 'px) rotate(' + (360 + Math.random() * 540) + 'deg)', opacity: 1 }], { duration: 1800 + Math.random() * 1600, delay: Math.random() * 500, easing: 'cubic-bezier(.3,.2,.6,1)', fill: 'forwards' }); an.onfinish = (function (q) { return function () { q.remove(); }; })(c); }
    }
    function buzz(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } }
    function close() { T.forEach(clearTimeout); el.remove(); document.removeEventListener('keydown', key); if (o.onend) o.onend(); }
    function key(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); done ? close() : finish(); } }
    document.addEventListener('keydown', key);
    el.querySelector('.pfx-go').onclick = close;
    el.querySelector('.pfx-skip').onclick = function (e) { e.stopPropagation(); finish(); };
    el.addEventListener('click', function (e) { if (!done && !e.target.closest('.pfx-go')) finish(); });
    if (reduce) { finish(); return { close: close }; }
    // linha do tempo
    var t0 = kind === 'cofre' ? 700 : 350;
    if (kind === 'cofre') { el.classList.add('shake'); sfx('tremer'); buzz(30); }
    at(t0, function () { el.classList.add('go'); if (svg) svg.classList.add('open'); sfx('abrir'); buzz([40, 30, 80]); sparks(low ? 16 : 28); });
    var t = t0 + 1100;
    itEls.forEach(function (n, i) {
      var r = +(n.className.match(/rr(\d)/) || [0, 0])[1]; if (r >= 2) t += 250;
      at(t, function () { n.classList.add('on'); sfx(r >= 3 ? 'lendario' : r >= 2 ? 'epico' : 'item'); if (r >= 1) sparks(r >= 3 ? 26 : r >= 2 ? 16 : 8, r >= 3 ? '#ffd45a' : null); if (r >= 2) { el.classList.remove('shk'); void el.offsetWidth; el.classList.add('shk'); buzz(60); } if (r >= 3) confetti(low ? 28 : 46); });
      t += 480;
    });
    at(t + 200, function () { done = true; el.classList.add('done'); var g = el.querySelector('.pfx-go'); g.focus(); });
    return { close: close };
  }
  return { show: show };
})();
