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
  // v260: o silêncio é cortado à saída (ib = ganho final, depois do reverb) e o nó é desligado: no iPhone/Safari o fade só no barramento deixava o reverb (e o resto agendado) a tocar depois de saltar.
  function introStop() { introLive = false; var o = ib; ib = null; if (!o) return; try { var n = ctx.currentTime; o.gain.cancelScheduledValues(n); o.gain.setValueAtTime(0, n); } catch (e) {} try { o.gain.value = 0; } catch (e) {} try { o.disconnect(); } catch (e) {} setTimeout(function () { try { o.disconnect(); } catch (e) {} }, 80); }
  // v225: som da abertura realista, só agudos (sem sintetizador): foguetes de fogo de artifício feitos de ruído filtrado + envolventes + reverberação.
  // Lançamento (silvo + sopro), rebentamento (estalo seco + corpo + ar), chuva de estalidos (crackle) e eco do espaço (convolução). Nada abaixo de ~700 Hz.
  // Sincronizado com o vídeo (explosão às 6,0 s) e com o nome (cada letra = um foguete que rebenta; finale às 13,9 s). getT(): segundos desde o início (0 = início do vídeo); base = 10 quando só há a animação do nome. Devolve true se agendou.
  var INTRO_END = 16.5;
  function introPlay(getT, base) {
    base = base || 0;
    try {
      if (!enabled()) return false; var c = ensure(); if (!c) return false;
      var go = function () {
        var el = getT() + base; if (!(el < INTRO_END - 0.5) || c.state !== 'running') return false;
        var t0 = c.currentTime - el, bus = c.createGain(), cp = c.createDynamicsCompressor(), rv = c.createConvolver(), wet = c.createGain();
        bus.gain.value = 2.6; cp.threshold.value = -10; cp.ratio.value = 5; cp.knee.value = 8; cp.attack.value = 0.002; cp.release.value = 0.2;
        // reverberação: resposta ao impulso de ruído brilhante a decair (2,4 s, estéreo)
        var rl = Math.floor(c.sampleRate * 2.4), ir = c.createBuffer(2, rl, c.sampleRate);
        for (var ch = 0; ch < 2; ch++) { var d = ir.getChannelData(ch), pv = 0; for (var i = 0; i < rl; i++) { var w = Math.random() * 2 - 1; d[i] = (w - pv * 0.6) * Math.pow(1 - i / rl, 2.6) * 0.5; pv = w; } }
        rv.buffer = ir; wet.gain.value = 0.55; rv.connect(wet); wet.connect(cp); bus.connect(cp); var fin = c.createGain(); cp.connect(fin); fin.connect(mg); ib = fin;
        var nl = c.sampleRate * 3, nb = c.createBuffer(1, nl, c.sampleRate), nd = nb.getChannelData(0); for (var k0 = 0; k0 < nl; k0++) nd[k0] = Math.random() * 2 - 1; // ruído partilhado
        var ev = function (at, fn) { if (at >= el - 0.02) fn(Math.max(t0 + at, c.currentTime)); };
        function nz(t, d, o) { // ruído filtrado: f1→f2, Q, ataque a, volume v, reverb o.w, posição o.pan
          var sr = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), out = g; sr.buffer = nb; f.type = o.type || 'bandpass'; f.Q.value = o.q || 0.8;
          f.frequency.setValueAtTime(Math.max(o.f1, 700), t); f.frequency.exponentialRampToValueAtTime(Math.max(o.f2 || o.f1, 700), t + d);
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v, t + (o.a == null ? 0.004 : o.a)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
          sr.connect(f); f.connect(g);
          if (o.pan && c.createStereoPanner) { var pn = c.createStereoPanner(); pn.pan.value = o.pan; g.connect(pn); out = pn; }
          out.connect(bus); var sd = c.createGain(); sd.gain.value = o.w == null ? 0.5 : o.w; out.connect(sd); sd.connect(rv);
          sr.start(t, Math.random() * 2, d + 0.05);
        }
        function launch(t, d, pan) { // foguete a subir: sopro de ar + silvo agudo a subir
          nz(t, d, { type: 'bandpass', f1: 1400, f2: 6000, q: 1.2, v: 0.22, a: d * 0.85, pan: pan, w: 0.3 });
          nz(t, d, { type: 'bandpass', f1: 2200, f2: 5200, q: 28, v: 0.14, a: d * 0.8, pan: pan, w: 0.3 });
        }
        function crackle(t, dur, n, v, pan) { // chuva de estalidos de faíscas a morrer
          for (var q = 0; q < n; q++) { var u = Math.pow(Math.random(), 1.6), at = t + u * dur, vv = v * (1 - u * 0.8) * (0.4 + Math.random() * 0.6); nz(at, 0.012 + Math.random() * 0.03, { type: 'bandpass', f1: 2500 + Math.random() * 5500, f2: 2000 + Math.random() * 3000, q: 0.9, v: vv, a: 0.001, pan: pan ? pan + (Math.random() - 0.5) * 0.5 : (Math.random() - 0.5) * 1.2, w: 0.35 }); }
        }
        function burst(t, k, pan, n) { // rebentamento: estalo seco + corpo de ruído + ar + faíscas
          nz(t, 0.07, { type: 'highpass', f1: 2800, f2: 2800, v: 1.0 * k, a: 0.0008, pan: pan, w: 0.7 });
          nz(t, 0.5, { type: 'bandpass', f1: 2400, f2: 800, q: 0.5, v: 0.8 * k, a: 0.002, pan: pan, w: 0.8 });
          nz(t, 1.3, { type: 'highpass', f1: 1800, f2: 1800, v: 0.22 * k, a: 0.015, pan: pan, w: 0.9 });
          crackle(t + 0.1, 0.9 + k, Math.round((n || 28) * k), 0.5 * k, pan);
        }
        function drum(t, k) { // tambor seco com corpo (tom que desce 230→120 Hz, ~0,25 s) + ataque de pele e estalo
          var os = c.createOscillator(), og = c.createGain(); os.type = 'sine'; os.frequency.setValueAtTime(230, t); os.frequency.exponentialRampToValueAtTime(120, t + 0.14);
          og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(0.9 * k, t + 0.004); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
          os.connect(og); og.connect(bus); var sd = c.createGain(); sd.gain.value = 0.25; og.connect(sd); sd.connect(rv); os.start(t); os.stop(t + 0.3);
          nz(t, 0.12, { type: 'bandpass', f1: 1700, f2: 800, q: 1, v: 0.6 * k, a: 0.002, w: 0.4 });
          nz(t, 0.03, { type: 'highpass', f1: 3500, f2: 3500, v: 0.35 * k, a: 0.001, w: 0.3 });
        }
        function roll(t, v) { // toque curto do rufo
          var os = c.createOscillator(), og = c.createGain(); os.type = 'sine'; os.frequency.setValueAtTime(210, t); os.frequency.exponentialRampToValueAtTime(150, t + 0.06);
          og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(0.5 * v, t + 0.003); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.1); os.connect(og); og.connect(bus); os.start(t); os.stop(t + 0.12);
          nz(t, 0.07, { type: 'bandpass', f1: 2000, f2: 1200, q: 1, v: 0.5 * v, a: 0.001, w: 0.3 });
        }
        // --- vídeo (0 a 10 s): poucos sons, só nos momentos fortes ---
        ev(4.08, function (t) { crackle(t, 0.5, 16, 0.4, 0); nz(t, 0.5, { type: 'highpass', f1: 3000, f2: 3000, v: 0.12, a: 0.05, w: 0.3 }); }); // faíscas elétricas à volta do logo (4,1–4,6 s)
        ev(4.15, function (t) { drum(t, 0.6); }); ev(4.3, function (t) { drum(t, 0.7); }); ev(4.45, function (t) { drum(t, 1.0); }); // 3 batidas no pico da energia
        ev(5.2, function (t) { nz(t, 0.95, { type: 'bandpass', f1: 1200, f2: 7500, q: 1.5, v: 0.28, a: 0.9, w: 0.3 }); nz(t, 0.95, { type: 'bandpass', f1: 1800, f2: 6500, q: 30, v: 0.16, a: 0.9, w: 0.3 }); }); // silvo a subir
        var rt = 5.2, gp = 0.16; while (rt < 6.08) { (function (x, v) { ev(x, function (t) { roll(t, v); }); })(rt, 0.2 + 0.8 * (rt - 5.2) / 0.9); rt += gp; gp = Math.max(0.035, gp * 0.88); } // rufo de tambor a acelerar até ao clarão
        ev(6.15, function (t) { drum(t, 1.4); burst(t, 1, 0, 45); }); // clarão: tambor + estalo + estalidos
        // --- nome e logo (10 a 16 s): foguetes ---
        ev(9.95, function (t) { launch(t, 0.6, 0); });
        var PN = [-0.8, -0.45, -0.15, 0.15, 0.45, 0.8];
        for (var j = 0; j < 6; j++) (function (j) { ev(10.53 + j * 0.35, function (t) { burst(t, 0.4, PN[j], 10); }); })(j); // uma letra, um rebentamento
        ev(12.95, function (t) { nz(t, 0.95, { type: 'bandpass', f1: 1200, f2: 8000, q: 1.5, v: 0.3, a: 0.9, w: 0.3 }); nz(t, 0.95, { type: 'bandpass', f1: 1800, f2: 6800, q: 30, v: 0.2, a: 0.9, w: 0.3 }); }); // silvo para o finale
        ev(13.9, function (t) { drum(t, 1.4); burst(t, 1, 0, 60); }); ev(14.05, function (t) { burst(t, 0.7, -0.6, 30); }); ev(14.15, function (t) { burst(t, 0.7, 0.6, 30); }); // finale
        introLive = true; return true;
      };
      if (c.state === 'running') return go(); c.resume().then(go, function () {}); return false;
    } catch (e) { try { console.error('introPlay', e); } catch (x) {} return false; }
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
  try { addEventListener('pagehide', introStop); } catch (e) {}
  window.MisterSom = { play: play, intro: introPlay, introStop: introStop, live: function () { return introLive; }, on: enabled, set: function (v) { setOn(v); if (v) { unlocked = true; play('notif'); } } };
})();
