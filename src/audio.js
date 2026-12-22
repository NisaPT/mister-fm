/* v193: efeitos sonoros do Mister (MisterSom).
   Licença: todos os sons são CRIADOS POR CÓDIGO (síntese Web Audio: ondas e ruído gerados em tempo real).
   Não há ficheiros de áudio nem amostras de terceiros, por isso não há direitos de terceiros.
   Os parâmetros (frequências, durações) deste ficheiro são dedicados ao domínio público (CC0 1.0).
   Prova guardada em sons/LICENCAS.md. Sem música. Volume baixo. O áudio só arranca depois de um toque do utilizador (a intro só toca se o browser já o permitir). */
(function () {
  var KEY = 'mfm_som', MASTER = 0.16, ctx = null, mg = null, last = {};
  function enabled() { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } }
  function setOn(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} }
  function ensure() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try { ctx = new AC(); mg = ctx.createGain(); mg.gain.value = MASTER; mg.connect(ctx.destination); } catch (e) { ctx = null; }
    return ctx;
  }
  var unlocked = false;
  function unlock() { // só depois de um toque/tecla (regra dos browsers e do utilizador)
    unlocked = true; var c = enabled() ? ensure() : ctx; if (c && c.state === 'suspended') { try { c.resume(); } catch (e) {} }
  }
  ['pointerdown', 'touchend', 'keydown'].forEach(function (ev) { document.addEventListener(ev, unlock, { passive: true, capture: true }); });
  function tone(f, t0, d, o) {
    o = o || {}; var osc = ctx.createOscillator(), g = ctx.createGain(), v = o.v == null ? 0.5 : o.v;
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t0); if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t0 + d);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    osc.connect(g); g.connect(o.out || mg); osc.start(t0); osc.stop(t0 + d + 0.02);
    if (o.vib) { var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = o.vib; lg.gain.value = f * 0.03; l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + d + 0.02); }
  }
  function noise(t0, d, fq, v, out) {
    var n = Math.floor(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), a = b.getChannelData(0); for (var i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = fq; f.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + d * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    s.connect(f); f.connect(g); g.connect(out || mg); s.start(t0);
  }
  function whistle(t0, d) { tone(2900, t0, d, { type: 'sine', v: 0.35, vib: 38 }); tone(3050, t0, d, { type: 'sine', v: 0.2, vib: 42 }); }
  // v194: som da intro (6 s). Alinhado com a animação: swell suave, 7 notas (uma por letra) e brilho final. Corre num barramento próprio para poder parar ao saltar.
  var ib = null;
  function introStop() { try { if (ib && ctx) { ib.gain.cancelScheduledValues(ctx.currentTime); ib.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04); } } catch (e) {} ib = null; }
  function introPlay(getT) { // getT(): segundos desde o início da intro (Infinity se já acabou); só toca se o áudio for permitido
    try {
      if (!enabled()) return; var c = ensure(); if (!c) return;
      var go = function () {
        var el = getT(); if (!(el < 4.5) || c.state !== 'running') return; // acabou, foi saltada ou o browser bloqueou
        var t0 = c.currentTime - el, bus = c.createGain(); bus.gain.value = 1; bus.connect(mg); ib = bus;
        var ev = function (at, fn) { if (at >= el - 0.02) fn(t0 + at); }, o = { out: bus };
        ev(0.5, function (t) { noise(t, 3, 700, 0.05, bus); tone(90, t, 3, { type: 'sine', f2: 160, v: 0.14, out: bus }); }); // bola a rolar
        var N = [392, 440, 494, 587, 659, 784, 880];
        for (var i = 0; i < 7; i++) (function (i) { ev(0.7 + i * 0.4, function (t) { tone(N[i], t, 0.3, { type: 'triangle', v: 0.22, out: bus }); noise(t, 0.05, 4200, 0.04, bus); }); })(i);
        ev(3.93, function (t) { [523, 659, 784].forEach(function (f) { tone(f, t, 1.0, { type: 'triangle', v: 0.2, out: bus }); }); tone(500, t, 0.6, { type: 'sine', f2: 2400, v: 0.08, out: bus }); noise(t, 0.7, 3000, 0.06, bus); });
      };
      if (c.state === 'running') go(); else c.resume().then(go, function () {});
    } catch (e) {}
  }
  var S = {
    tap: function (t) { tone(1500, t, 0.035, { v: 0.12 }); },
    goal: function (t) { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.09, 0.28, { type: 'triangle', v: 0.35 }); }); noise(t, 0.9, 900, 0.18); },
    ko: function (t) { whistle(t, 0.4); },
    ht: function (t) { whistle(t, 0.22); whistle(t + 0.32, 0.22); },
    end: function (t) { whistle(t, 0.22); whistle(t + 0.3, 0.22); whistle(t + 0.6, 0.5); },
    notif: function (t) { tone(880, t, 0.12, { v: 0.3 }); tone(1320, t + 0.11, 0.2, { v: 0.3 }); },
    yellow: function (t) { tone(330, t, 0.12, { type: 'square', v: 0.14 }); },
    red: function (t) { tone(330, t, 0.12, { type: 'square', v: 0.14 }); tone(247, t + 0.15, 0.2, { type: 'square', v: 0.14 }); },
    buy: function (t) { tone(988, t, 0.07, { type: 'square', v: 0.15 }); tone(1319, t + 0.07, 0.25, { type: 'square', v: 0.15 }); }
  };
  var GAP = { tap: 60, notif: 400, yellow: 300, red: 300, buy: 300 };
  function play(name) {
    try {
      if (!unlocked || !enabled() || !S[name]) return;
      var now = Date.now(); if (last[name] && now - last[name] < (GAP[name] || 150)) return; last[name] = now;
      var c = ensure(); if (!c) return; if (c.state === 'suspended') c.resume();
      S[name](c.currentTime + 0.01);
    } catch (e) {}
  }
  // toque discreto nos botões (só em <button> e ligações com data-act, nunca em campos de texto)
  document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('button,[data-act]'); if (b && !b.disabled) play('tap'); }, true);
  window.MisterSom = { play: play, intro: introPlay, introStop: introStop, on: enabled, set: function (v) { setOn(v); if (v) { unlocked = true; play('notif'); } } };
})();
