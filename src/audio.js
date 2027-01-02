/* v193 (v257: som de estádio): efeitos sonoros do Mister (MisterSom).
   Licença: sons criados por código (síntese Web Audio) + 4 ficheiros CC0 em sons/ (v265, sem atribuição obrigatória; fonte em sons/LICENCAS-SONS.md).
   Os parâmetros (frequências, durações) deste ficheiro são dedicados ao domínio público (CC0 1.0).
   Fontes e licenças dos 4 mp3 em sons/LICENCAS-SONS.md. Sem música. Volume baixo. O áudio só arranca depois de um toque do utilizador (a intro só toca se o browser já o permitir). */
(function () {
  var KEY = 'mfm_som', KEYV = 'mfm_vol', MASTER = 0.16, ctx = null, mg = null, sfx = null, last = {};
  function enabled() { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } }
  function setOn(v) { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} }
  function ensure() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try { ctx = new AC(); mg = ctx.createGain(); mg.gain.value = MASTER * vol() / 100; mg.connect(ctx.destination); sfx = ctx.createGain(); sfx.gain.value = 3.4; var cm = ctx.createDynamicsCompressor(); cm.threshold.value = -14; cm.ratio.value = 4; cm.knee.value = 10; cm.attack.value = 0.003; cm.release.value = 0.25; sfx.connect(cm); cm.connect(mg); } catch (e) { ctx = null; }
    if (ctx) loadSmp();
    return ctx;
  }
  // v265: sons gravados (CC0, ver sons/LICENCAS-SONS.md): festa do golo com «goooolo» em pt-PT, cânticos, palmas e vaias. v267: sem «ooh» nem suspiro nas oportunidades e falhas (ficavam mal sem golo). Pré-carregados ao desbloquear o áudio; se faltarem (offline, erro) fica o som sintetizado de antes.
  var SMP = {}, SMPF = { goal: 'sons/golo-festa.mp3', boo: 'sons/vaia.mp3' }, smpTried = false;
  function loadSmp() {
    if (smpTried || !ctx || !window.fetch) return; smpTried = true;
    Object.keys(SMPF).forEach(function (k) {
      try { fetch(SMPF[k]).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (ab) { return new Promise(function (ok, no) { var p = ctx.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); }); }).then(function (b) { SMP[k] = b; }).catch(function () {}); } catch (e) {}
    });
  }
  function smp(k, t, v) { // toca o som gravado k; devolve false se ainda não está pronto
    var b = SMP[k]; if (!b) return false; var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = v == null ? 1 : v; s.connect(g); g.connect(sfx); s.start(t); return true;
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
    osc.connect(g); g.connect(o.out || sfx); osc.start(t0); osc.stop(t0 + d + 0.02);
    if (o.vib) { var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = o.vib; lg.gain.value = f * 0.03; l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + d + 0.02); }
  }
  function noise(t0, d, fq, v, out) {
    var n = Math.floor(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), a = b.getChannelData(0); for (var i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = fq; f.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + d * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    s.connect(f); f.connect(g); g.connect(out || sfx); s.start(t0);
  }
  // v194: som da intro (6 s). Alinhado com a animação: swell suave, 6 notas (uma por letra) e brilho final. Corre num barramento próprio para poder parar ao saltar.
  var ib = null;
  var introLive = false;
  // v260: o silêncio é cortado à saída (ib = ganho final, depois do reverb) e o nó é desligado: no iPhone/Safari o fade só no barramento deixava o reverb (e o resto agendado) a tocar depois de saltar.
  function introStop() { introLive = false; var o = ib; ib = null; if (!o) return; try { var n = ctx.currentTime; o.gain.cancelScheduledValues(n); o.gain.setValueAtTime(0, n); } catch (e) {} try { o.gain.value = 0; } catch (e) {} try { o.disconnect(); } catch (e) {} setTimeout(function () { try { o.disconnect(); } catch (e) {} }, 80); }
  // v225: som da abertura realista, só agudos (sem sintetizador): foguetes de fogo de artifício feitos de ruído filtrado + envolventes + reverberação.
  // Lançamento (silvo + sopro), rebentamento (estalo seco + corpo + ar), chuva de estalidos (crackle) e eco do espaço (convolução). Nada abaixo de ~700 Hz.
  // Sincronizado com o vídeo (explosão às 6,0 s) e com o nome (cada letra = um foguete que rebenta; finale às 13,9 s). getT(): segundos desde o início (0 = início do vídeo); base = 10 quando só há a animação do nome. Devolve true se agendou.
  var INTRO_END = 14.1; // v380: nome mais curto (3,8 s)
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
        for (var j = 0; j < 6; j++) (function (j) { ev(10.45 + j * 0.25, function (t) { burst(t, 0.4, PN[j], 10); }); })(j); // uma letra, um rebentamento
        ev(11.75, function (t) { nz(t, 0.95, { type: 'bandpass', f1: 1200, f2: 8000, q: 1.5, v: 0.3, a: 0.9, w: 0.3 }); nz(t, 0.95, { type: 'bandpass', f1: 1800, f2: 6800, q: 30, v: 0.2, a: 0.9, w: 0.3 }); }); // silvo para o finale
        ev(12.74, function (t) { drum(t, 1.4); burst(t, 1, 0, 60); }); ev(12.89, function (t) { burst(t, 0.7, -0.6, 30); }); ev(12.99, function (t) { burst(t, 0.7, 0.6, 30); }); // finale
        introLive = true; return true;
      };
      if (c.state === 'running') return go(); c.resume().then(go, function () {}); return false;
    } catch (e) { try { console.error('introPlay', e); } catch (x) {} return false; }
  }
  // v257: sons de estádio mais envolventes (tudo criado por código, sem ficheiros): apito de árbitro com bolinha, chuto, rede, trave, luvas, público (murmúrio contínuo + «ooh», «aah», rugido de golo, vaias), cartões, substituição, caixa registadora e cliques suaves.
  var NB = null, crowd = null, vis = true;
  function nbuf() { if (!NB) { var n = ctx.sampleRate * 4; NB = ctx.createBuffer(1, n, ctx.sampleRate); var a = NB.getChannelData(0); for (var i = 0; i < n; i++) a[i] = Math.random() * 2 - 1; } return NB; }
  function bn(t, d, o) { // ruído filtrado com envolvente (ataque a, pico v, queda exponencial), de f1 para f2; o.type, o.q
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nbuf(); f.type = o.type || 'bandpass'; f.Q.value = o.q || 0.8;
    f.frequency.setValueAtTime(o.f1, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + d);
    var a = o.a == null ? 0.005 : o.a; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v, t + a); if (o.h) g.gain.setValueAtTime(o.v, t + a + o.h); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f); f.connect(g); var out = g; if (o.pan && ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p); out = p; }
    out.connect(o.out || sfx); s.start(t, Math.random() * 2, d + 0.05); return g;
  }
  function thump(t, f1, f2, d, v) { tone(f1, t, d, { f2: f2, v: v }); }
  function kick(t, v) { v = v || 1; thump(t, 160, 55, 0.12, 0.9 * v); bn(t, 0.05, { f1: 1400, q: 0.9, v: 0.5 * v, a: 0.001 }); }
  function whistle(t, d, o) { // apito: duas frequências próximas (bolinha) + tremolo rápido + sopro
    o = o || {}; var f = o.f || 2850, v = o.v == null ? 0.5 : o.v, tr = o.tr == null ? 26 : o.tr;
    [f, f * 1.045].forEach(function (fq, i) {
      var osc = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(), mod = ctx.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(fq * 0.97, t); osc.frequency.linearRampToValueAtTime(fq, t + 0.03); osc.frequency.linearRampToValueAtTime(fq * 0.985, t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * (i ? 0.6 : 1), t + 0.012); g.gain.setValueAtTime(v * (i ? 0.6 : 1), t + Math.max(0.02, d - 0.04)); g.gain.linearRampToValueAtTime(0.0001, t + d);
      l.frequency.value = tr; lg.gain.value = 0.35; mod.gain.value = 0.65; l.connect(lg); lg.connect(mod.gain); osc.connect(mod); mod.connect(g); g.connect(sfx); osc.start(t); osc.stop(t + d + 0.03); l.start(t); l.stop(t + d + 0.03);
    });
    bn(t, d, { type: 'highpass', f1: 3500, v: 0.07 * v, a: 0.01 });
  }
  function formant(t, d, f1, f2, v, o) { // «voz» do público: ruído em dois formantes (vogal), muda de f1 para f2
    o = o || {}; bn(t, d, { f1: f1, f2: f2, q: 3, v: v, a: o.a == null ? d * 0.35 : o.a, pan: o.pan, out: o.out }); bn(t, d, { f1: f1 * 2.4, f2: f2 * 2.2, q: 4, v: v * 0.6, a: o.a == null ? d * 0.35 : o.a, pan: o.pan, out: o.out });
  }
  function roar(t, k) { // v263: rugido de golo em duas ondas (explosão + segunda vaga), palmas, bombo de claque e «goooolo» do público (≈5 s)
    formant(t, 3.8, 520, 700, 0.6 * k, { a: 0.18, pan: -0.3 }); formant(t + 0.05, 3.6, 640, 880, 0.5 * k, { a: 0.22, pan: 0.3 });
    bn(t, 4, { f1: 1700, q: 0.5, v: 0.55 * k, a: 0.25 }); bn(t + 0.3, 2.8, { type: 'highpass', f1: 4200, v: 0.18 * k, a: 0.4 }); // palmas/assobios
    thump(t, 110, 45, 0.5, 0.9 * k); bn(t, 0.35, { type: 'lowpass', f1: 400, v: 0.5 * k, a: 0.01 }); // impacto grave da explosão
    formant(t + 1.1, 2.8, 600, 820, 0.45 * k, { a: 0.3, pan: -0.5 }); formant(t + 1.2, 2.6, 700, 950, 0.4 * k, { a: 0.3, pan: 0.5 }); // segunda vaga
    for (var i = 0; i < Math.round(40 * k); i++) bn(t + 0.3 + Math.random() * 3.2, 0.03, { f1: 1500 + Math.random() * 2500, q: 1.2, v: 0.25 * k * (0.4 + Math.random() * 0.6), a: 0.001, pan: (Math.random() - 0.5) * 1.4 }); // palmas soltas
    [1.6, 2.0, 2.4, 2.8].forEach(function (d, j) { thump(t + d, 120, 60, 0.18, 0.5 * k); if (j % 2 === 0) thump(t + d + 0.2, 120, 60, 0.18, 0.4 * k); }); // bombo da claque
    crowdSwell(0.85 * k, 0.25, 2.2, 2.6);
  }
  function fireworks(t) { // v267: fogo de artifício (síntese): assobio a subir + estoiro grave + estalidos agudos, 7 vezes em ≈5 s
    for (var i = 0; i < 7; i++) {
      var ti = t + i * 0.62 + Math.random() * 0.25, pan = (Math.random() - 0.5) * 1.6;
      tone(500 + Math.random() * 300, ti, 0.45, { f2: 1700 + Math.random() * 600, v: 0.05, type: 'triangle' });
      var tb = ti + 0.45; bn(tb, 0.35, { type: 'lowpass', f1: 700, v: 0.45, a: 0.004, pan: pan }); thump(tb, 100, 40, 0.3, 0.5);
      for (var k = 0; k < 7; k++) bn(tb + 0.05 + Math.random() * 0.55, 0.04, { type: 'highpass', f1: 3000 + Math.random() * 3000, v: 0.16, a: 0.001, pan: pan + (Math.random() - 0.5) * 0.6 });
    }
  }
  function goloVoice(t, k) { // «gooolo»: voz do público (sintetizada, vogal «o» a subir) + voz do navegador em pt-PT quando existe
    formant(t, 1.5, 450, 560, 0.5 * k, { a: 0.12 }); formant(t + 0.55, 1.1, 420, 700, 0.5 * k, { a: 0.1, pan: 0.3 }); formant(t + 0.05, 1.4, 500, 620, 0.4 * k, { a: 0.12, pan: -0.3 });
    try {
      var ss = window.speechSynthesis; if (!ss || !window.SpeechSynthesisUtterance || k < 0.6) return;
      var u = new SpeechSynthesisUtterance('Goooolo!'), vs = ss.getVoices ? ss.getVoices() : [], v = null;
      for (var i = 0; i < vs.length; i++) if (/^pt[-_]PT/i.test(vs[i].lang)) { v = vs[i]; break; }
      for (i = 0; !v && i < vs.length; i++) if (/^pt/i.test(vs[i].lang)) v = vs[i];
      if (!v) return; /* sem voz portuguesa: fica só o «gooolo» sintetizado (nunca uma voz estrangeira) */ u.lang = v.lang; u.voice = v; u.rate = 0.95; u.pitch = 1.25; u.volume = Math.min(1, 0.9 * vol() / 100);
      ss.cancel(); setTimeout(function () { try { ss.speak(u); } catch (e) {} }, Math.max(0, (t - ctx.currentTime) * 1000));
    } catch (e) {}
  }
  function crowdSwell(peak, a, h, r) { // levanta o murmúrio de fundo durante um momento
    if (!crowd) return; var g = crowd.lv.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(crowd.base + peak, t + a); g.setValueAtTime(crowd.base + peak, t + a + h); g.linearRampToValueAtTime(crowd.base, t + a + h + r);
  }
  function crowdOn() { // murmúrio contínuo do estádio: 3 camadas de ruído filtrado com ondulação lenta (sem corte no ciclo)
    var c = ensure(); if (!c || crowd || !enabled()) return;
    var lv = c.createGain(), out = c.createGain(); lv.gain.value = 0.0001; out.gain.value = 1.2; lv.connect(out); out.connect(sfx);
    var src = [], lfos = [];
    [[420, 0.9, 0.9, 0.16], [900, 1.2, 0.55, 0.23], [180, 0.6, 0.8, 0.11]].forEach(function (L, i) {
      var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), l2 = c.createOscillator(), lg2 = c.createGain();
      s.buffer = nbuf(); s.loop = true; s.loopStart = 0; s.loopEnd = 4; f.type = i === 2 ? 'lowpass' : 'bandpass'; f.frequency.value = L[0]; f.Q.value = L[1]; g.gain.value = L[2] * 0.5;
      l.frequency.value = L[3]; lg.gain.value = L[0] * 0.25; l.connect(lg); lg.connect(f.frequency); l2.frequency.value = L[3] * 1.7; lg2.gain.value = L[2] * 0.22; l2.connect(lg2); lg2.connect(g.gain);
      s.connect(f); f.connect(g); g.connect(lv); s.start(0, Math.random() * 3); l.start(); l2.start(); src.push(s); lfos.push(l, l2);
    });
    crowd = { lv: lv, out: out, src: src, lfos: lfos, base: 0.1 }; lv.gain.setTargetAtTime(crowd.base, c.currentTime, 0.6);
  }
  function crowdOff() {
    if (!crowd) return; var c = ctx, cr = crowd; crowd = null;
    try { cr.lv.gain.cancelScheduledValues(c.currentTime); cr.lv.gain.setTargetAtTime(0.0001, c.currentTime, 0.25); } catch (e) {}
    setTimeout(function () { try { cr.src.forEach(function (s) { s.stop(); }); cr.lfos.forEach(function (l) { l.stop(); }); cr.out.disconnect(); } catch (e) {} }, 1500);
  }
  document.addEventListener('visibilitychange', function () { vis = !document.hidden; if (!ctx) return; try { if (!vis && crowd) ctx.suspend(); else if (vis && ctx.state === 'suspended' && unlocked) ctx.resume(); } catch (e) {} });
  var S = {
    tap: function (t) { bn(t, 0.03, { f1: 2400, q: 1.4, v: 0.35, a: 0.001 }); tone(900, t, 0.03, { f2: 600, v: 0.2 }); },
    notif: function (t) { [[880, 0], [1320, 0.11]].forEach(function (n) { tone(n[0], t + n[1], 0.5, { v: 0.28 }); tone(n[0] * 2.76, t + n[1], 0.18, { v: 0.07 }); }); },
    ok: function (t) { tone(660, t, 0.1, { v: 0.2 }); tone(990, t + 0.08, 0.22, { v: 0.2 }); },
    err: function (t) { tone(220, t, 0.16, { type: 'triangle', v: 0.3 }); tone(165, t + 0.13, 0.26, { type: 'triangle', v: 0.3 }); },
    ko: function (t) { whistle(t, 0.75); roarSoft(t + 0.5); },
    ht: function (t) { whistle(t, 0.22); whistle(t + 0.3, 0.22); whistle(t + 0.6, 0.7); },
    end: function (t) { whistle(t, 0.22); whistle(t + 0.3, 0.22); whistle(t + 0.6, 0.9); formant(t + 0.9, 2.2, 520, 640, 0.4, { a: 0.4 }); bn(t + 0.9, 2.2, { type: 'highpass', f1: 3800, v: 0.1, a: 0.3 }); },
    chance: function (t) { kick(t, 0.8); crowdSwell(0.1, 0.3, 0.3, 0.8); }, // v267: só o chuto e o público a subir um pouco (sem «ooh»)
    save: function (t) { kick(t, 0.7); bn(t + 0.18, 0.09, { f1: 2600, q: 1, v: 0.55, a: 0.001 }); thump(t + 0.18, 130, 70, 0.1, 0.5); formant(t + 0.3, 1.0, 700, 420, 0.3, { a: 0.15 }); }, // luvas + «aaah»
    miss: function (t) { kick(t, 0.9); crowdSwell(0.05, 0.2, 0.2, 0.8); }, // v267: sem suspiro nem «uuuh»
    goal: function (t) { kick(t, 1); bn(t + 0.2, 0.5, { type: 'highpass', f1: 2200, v: 0.3, a: 0.05 }); whistle(t + 0.5, 0.35, { v: 0.35 }); fireworks(t + 0.9); if (smp('goal', t + 0.3, 1)) crowdSwell(0.8, 0.3, 7, 4); else { roar(t + 0.25, 1); goloVoice(t + 0.35, 1); } }, // v267: rede + apito + rugido + «golo» + cânticos + palmas + fogo de artifício (≈14 s)
    goalAg: function (t) { kick(t, 1); bn(t + 0.2, 0.5, { type: 'highpass', f1: 2200, v: 0.25, a: 0.05 }); whistle(t + 0.5, 0.3, { v: 0.3 }); if (smp('boo', t + 0.5, 0.8)) crowdSwell(0.05, 0.3, 0.5, 1.2); else { formant(t + 0.4, 1.8, 600, 280, 0.35, { a: 0.3 }); roar(t + 0.6, 0.3); } },
    yellow: function (t) { whistle(t, 0.35, { f: 2700 }); bn(t + 0.5, 0.08, { f1: 1800, q: 0.7, v: 0.3, a: 0.002 }); formant(t + 0.4, 0.9, 380, 300, 0.2, { a: 0.1 }); },
    red: function (t) { whistle(t, 0.28); whistle(t + 0.34, 0.5, { f: 2600 }); bn(t + 0.9, 0.09, { f1: 1800, q: 0.7, v: 0.35, a: 0.002 }); formant(t + 0.9, 2.2, 260, 200, 0.5, { a: 0.4 }); formant(t + 0.95, 2.0, 330, 240, 0.35, { a: 0.4, pan: 0.4 }); }, // vaias
    inj: function (t) { whistle(t, 0.18); whistle(t + 0.25, 0.18); thump(t + 0.5, 90, 60, 0.3, 0.3); },
    sb: function (t) { tone(520, t, 0.12, { type: 'triangle', v: 0.25 }); tone(780, t + 0.12, 0.2, { type: 'triangle', v: 0.25 }); bn(t + 0.35, 0.18, { f1: 1000, q: 0.5, v: 0.12, a: 0.06 }); },
    buy: function (t) { bn(t, 0.04, { f1: 1500, q: 1, v: 0.3, a: 0.001 }); tone(2637, t + 0.05, 0.6, { v: 0.2 }); tone(3951, t + 0.05, 0.3, { v: 0.08 }); [0, 0.05, 0.1].forEach(function (d, i) { tone(5200 + i * 700, t + 0.2 + d, 0.08, { v: 0.05 }); }); }
  };
  function roarSoft(t) { formant(t, 1.6, 480, 600, 0.3, { a: 0.5 }); bn(t, 1.6, { type: 'highpass', f1: 4000, v: 0.08, a: 0.4 }); }
  var GAP = { tap: 60, notif: 400, ok: 300, err: 400, yellow: 300, red: 300, buy: 300, chance: 700, save: 500, miss: 500, sb: 500, inj: 800, goal: 7000, goalAg: 3000 };
  function play(name, opt) {
    try {
      if (name === 'goal' && opt && opt.against) name = 'goalAg';
      if (!unlocked || !enabled() || !S[name] || !vis) return;
      var now = Date.now(); if (last[name] && now - last[name] < (GAP[name] || 150)) return; last[name] = now;
      var c = ensure(); if (!c) return; if (c.state === 'suspended') c.resume();
      S[name](c.currentTime + 0.01);
    } catch (e) { try { console.error('som', name, e); } catch (x) {} }
  }
  document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('button,[data-act]'); if (b && !b.disabled) play('tap'); }, true);
  try { addEventListener('pagehide', introStop); } catch (e) {}
  function vol() { var v = NaN; try { v = parseInt(localStorage.getItem(KEYV), 10); } catch (e) {} return isNaN(v) ? 80 : Math.max(0, Math.min(100, v)); }
  function setVol(v) { v = Math.max(0, Math.min(100, Math.round(v))); try { localStorage.setItem(KEYV, String(v)); } catch (e) {} if (ctx && mg) mg.gain.value = MASTER * v / 100; }
  window.MisterSom = { play: play, intro: introPlay, introStop: introStop, live: function () { return introLive; }, on: enabled, vol: vol, setVol: setVol,
    crowd: function (on) { try { if (on && unlocked && enabled()) crowdOn(); else crowdOff(); } catch (e) {} },
    set: function (v) { setOn(v); if (v) { unlocked = true; play('ok'); } else crowdOff(); } };
})();
