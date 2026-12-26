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
  // v194: som da intro (6 s). Alinhado com a animação: swell suave, 6 notas (uma por letra) e brilho final. Corre num barramento próprio para poder parar ao saltar.
  var ib = null;
  var introLive = false;
  function introStop() { introLive = false; try { if (ib && ctx) { ib.gain.cancelScheduledValues(ctx.currentTime); ib.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04); } } catch (e) {} ib = null; }
  // v223: som NOVO e contínuo da abertura (vídeo 10 s + nome e logo ~6 s), criado por código, futurista e explosivo: drone grave, subidas (risers), batimentos de impacto, relâmpagos, pad e rajadas de brilho.
  // Sincronizado com o vídeo (1.º pico às 4,4 s, explosão às 6,0 s). getT(): segundos desde o início (0 = início do vídeo); base = 10 quando só há a animação do nome (vídeo falhou ou foi saltado). Devolve true se agendou.
  var INTRO_END = 16.5;
  function introPlay(getT, base) {
    base = base || 0;
    try {
      if (!enabled()) return false; var c = ensure(); if (!c) return false;
      var go = function () {
        var el = getT() + base; if (!(el < INTRO_END - 0.5) || c.state !== 'running') return false;
        var t0 = c.currentTime - el, bus = c.createGain(), cp = c.createDynamicsCompressor(); bus.gain.value = 2.2; cp.threshold.value = -9; cp.ratio.value = 6; cp.knee.value = 8; cp.attack.value = 0.003; cp.release.value = 0.25;
        bus.connect(cp); cp.connect(mg); ib = bus;
        var ev = function (at, fn) { if (at >= el - 0.02) fn(Math.max(t0 + at, c.currentTime)); };
        function nz(t, d, o) { // ruído filtrado com varrimento de frequência f1→f2 e envolvente (ataque a, volume v)
          var n = Math.floor(c.sampleRate * d), bf = c.createBuffer(1, n, c.sampleRate), ar = bf.getChannelData(0); for (var i = 0; i < n; i++) ar[i] = Math.random() * 2 - 1;
          var sr = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); sr.buffer = bf; f.type = o.type || 'bandpass'; f.Q.value = o.q || 1;
          f.frequency.setValueAtTime(o.f1, t); f.frequency.exponentialRampToValueAtTime(o.f2 || o.f1, t + d);
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v, t + (o.a == null ? 0.01 : o.a)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
          sr.connect(f); f.connect(g); g.connect(bus); sr.start(t); sr.stop(t + d + 0.02);
        }
        function sw(t, d, o) { // oscilador com varrimento de tom f1→f2, filtro passa-baixo opcional e envolvente
          var os = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(); os.type = o.type || 'sawtooth'; os.detune.value = o.det || 0;
          os.frequency.setValueAtTime(o.f1, t); os.frequency.exponentialRampToValueAtTime(o.f2, t + d);
          f.type = 'lowpass'; f.Q.value = o.q || 2; f.frequency.setValueAtTime(o.c1 || 6000, t); if (o.c2) f.frequency.exponentialRampToValueAtTime(o.c2, t + d);
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v, t + (o.a == null ? 0.01 : o.a)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
          os.connect(f); f.connect(g); g.connect(bus); os.start(t); os.stop(t + d + 0.02);
        }
        function boom(t, k) { // explosão: sub grave a descer + estrondo de ruído + varrimento descendente
          sw(t, 1.6, { type: 'sine', f1: 140 * 1, f2: 28, v: 1.3 * k, a: 0.004, c1: 400 });
          sw(t, 0.5, { type: 'sine', f1: 70, f2: 40, v: 0.5 * k, a: 0.004 });
          nz(t, 1.3, { type: 'lowpass', f1: 5000, f2: 200, v: 1.1 * k, a: 0.004, q: 0.5 });
          nz(t, 0.35, { type: 'highpass', f1: 2500, f2: 2500, v: 0.35 * k, a: 0.002 });
          sw(t, 0.9, { type: 'sawtooth', f1: 1800, f2: 60, v: 0.18 * k, a: 0.005, c1: 5000, c2: 150 });
        }
        function ping(t, f, v) { sw(t, 0.45, { type: 'triangle', f1: f, f2: f * 0.99, v: v, a: 0.004, c1: 8000 }); sw(t, 0.25, { type: 'sine', f1: f * 2, f2: f * 2, v: v * 0.4, a: 0.004 }); }
        function zap(t, f, d) { sw(t, d, { type: 'square', f1: f, f2: f / 5, v: 0.1, a: 0.003, c1: 6000, c2: 600 }); nz(t, d, { type: 'highpass', f1: 3000, f2: 3000, v: 0.12, a: 0.002 }); }
        // --- vídeo (0 a 10 s) ---
        ev(0.0, function (t) { sw(t, 6.0, { type: 'sine', f1: 46, f2: 52, v: 0.25, a: 3.5, c1: 300 }); sw(t, 6.0, { type: 'sawtooth', f1: 46, f2: 52, v: 0.09, a: 4, c1: 140, c2: 500, det: 6 }); }); // drone grave que cresce
        ev(0.2, function (t) { nz(t, 4.2, { f1: 300, f2: 3600, v: 0.14, a: 3.8, q: 1.2 }); }); // subida de ruído
        [[0.3, 1760], [0.9, 2093], [1.7, 1568], [2.8, 2349], [3.7, 1976]].forEach(function (x) { ev(x[0], function (t) { ping(t, x[1], 0.16); zap(t, 4200, 0.12); }); }); // brilhos nos primeiros lampejos
        ev(4.4, function (t) { boom(t, 0.45); zap(t, 3000, 0.3); }); // 1.º pico
        ev(4.7, function (t) { sw(t, 1.2, { type: 'sawtooth', f1: 160, f2: 1900, v: 0.2, a: 1.1, c1: 400, c2: 7000 }); sw(t, 1.2, { type: 'sawtooth', f1: 163, f2: 1930, v: 0.16, a: 1.1, c1: 400, c2: 7000, det: 9 }); nz(t, 1.25, { f1: 500, f2: 9000, v: 0.3, a: 1.15, q: 2 }); }); // subida final
        ev(6.0, function (t) { boom(t, 1); zap(t, 5200, 0.5); }); // explosão principal
        for (var i = 0; i < 14; i++) (function (i) { ev(6.05 + i * 0.065 + (i % 3) * 0.02, function (t) { nz(t, 0.05 + (i % 4) * 0.025, { type: 'highpass', f1: 2500 + (i * 977) % 4000, f2: 1500 + (i * 331) % 3000, v: 0.3 - i * 0.015, a: 0.002 }); }); })(i); // relâmpagos a estalar
        ev(6.2, function (t) { sw(t, 1.6, { type: 'sawtooth', f1: 3200, f2: 120, v: 0.14, a: 0.01, c1: 9000, c2: 300 }); });
        ev(6.8, function (t) { [110, 165, 220, 330].forEach(function (f, k) { sw(t, 3.4, { type: 'sawtooth', f1: f, f2: f, v: 0.09, a: 0.6, c1: 500, c2: 1800, det: k * 4 - 6 }); }); }); // pad futurista
        [[7.4, 1319], [8.0, 1568], [8.6, 1976], [9.2, 2637]].forEach(function (x) { ev(x[0], function (t) { ping(t, x[1], 0.12); }); });
        // --- nome e logo (10 a 16 s) ---
        ev(9.85, function (t) { nz(t, 0.9, { f1: 400, f2: 7000, v: 0.3, a: 0.8, q: 1.5 }); });
        var N = [220, 277, 330, 440, 554, 659];
        for (var j = 0; j < 6; j++) (function (j) { ev(10.53 + j * 0.35, function (t) { sw(t, 0.4, { type: 'sawtooth', f1: N[j] * 2, f2: N[j] * 2, v: 0.2, a: 0.004, c1: 5000, c2: 700 }); sw(t, 0.5, { type: 'sine', f1: N[j] / 2, f2: N[j] / 2, v: 0.25, a: 0.004 }); nz(t, 0.08, { type: 'highpass', f1: 5000, f2: 5000, v: 0.2, a: 0.002 }); zap(t, 2600 + j * 300, 0.1); }); })(j);
        ev(12.9, function (t) { sw(t, 0.9, { type: 'sawtooth', f1: 200, f2: 2400, v: 0.18, a: 0.85, c1: 500, c2: 7000 }); nz(t, 0.95, { f1: 500, f2: 9000, v: 0.25, a: 0.9, q: 2 }); }); // subida para o clarão
        ev(13.9, function (t) { boom(t, 0.85); [220, 330, 440, 659, 880].forEach(function (f, k) { sw(t, 2.4, { type: 'triangle', f1: f, f2: f, v: 0.14, a: 0.02, c1: 7000 }); }); zap(t, 5000, 0.5); ping(t + 0.15, 2637, 0.14); ping(t + 0.3, 3136, 0.12); }); // clarão final
        introLive = true; return true;
      };
      if (c.state === 'running') return go(); c.resume().then(go, function () {}); return false;
    } catch (e) { try { console.error("introPlay", e); } catch (x) {} return false; }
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
  window.MisterSom = { play: play, intro: introPlay, introStop: introStop, live: function () { return introLive; }, on: enabled, set: function (v) { setOn(v); if (v) { unlocked = true; play('notif'); } } };
})();
