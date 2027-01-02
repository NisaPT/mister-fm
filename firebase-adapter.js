// Liga o jogo ao Firebase (Firestore + login). Se a configuração não estiver preenchida, o jogo funciona só neste dispositivo.
// v48: entrar é obrigatório (Google preferencial; email opcional com MISTER_FIREBASE.emailLogin) e há "Apagar conta".
(function () {
  var cfg = window.MISTER_FIREBASE, conf = cfg && cfg.apiKey && cfg.apiKey.indexOf('COLA_') !== 0;
  if (!conf) return;
  // Firebase configurado mas sem bibliotecas (sem internet na primeira abertura): o jogo pede ligação para entrar
  if (!window.firebase) { window.MISTER_AUTH = { offline: true, ready: Promise.resolve(null), user: function () { return null; }, email: !!cfg.emailLogin }; return; }
  var app, auth, db, ready, redirErr = null;
  try {
    app = firebase.initializeApp(cfg);
    // v153: App Check (só se houver chave): prova ao Firebase que os pedidos vêm da app verdadeira
    // v167: na app Android (Capacitor) o reCAPTCHA v3 não serve (WebView): usa Play Integrity pelo plugin nativo @capacitor-firebase/app-check e entrega o token ao SDK web
    // como fornecedor personalizado. No site (web) continua o reCAPTCHA v3, se houver chave. cfg.appCheckPlayIntegrity: false desliga o ramo Android.
    var CAP0 = window.Capacitor, nativo = !!(CAP0 && CAP0.isNativePlatform && CAP0.isNativePlatform());
    if (nativo && cfg.appCheckPlayIntegrity !== false && firebase.appCheck && firebase.appCheck.CustomProvider) {
      try {
        var AC = CAP0.registerPlugin('FirebaseAppCheck');
        var acPronto = AC.initialize({ debugToken: !!cfg.appCheckDebug, isTokenAutoRefreshEnabled: true }).catch(function () {});
        firebase.appCheck().activate(new firebase.appCheck.CustomProvider({ getToken: function () {
          return acPronto.then(function () { return AC.getToken({ forceRefresh: false }); }).then(function (r) { return { token: r.token, expireTimeMillis: r.expireTimeMillis || (Date.now() + 30 * 60 * 1000) }; });
        } }), true);
      } catch (e) {}
    } else if (cfg.appCheckKey && firebase.appCheck) { try { if (cfg.appCheckDebug) self.FIREBASE_APPCHECK_DEBUG_TOKEN = true; firebase.appCheck().activate(cfg.appCheckKey, true); } catch (e) {} }
    auth = firebase.auth(); db = firebase.firestore();
    try { db.settings({ ignoreUndefinedProperties: true, experimentalAutoDetectLongPolling: true }); } catch (e) {}
    // resultado de um login por redirecionamento (quando o browser bloqueia popups)
    var redir = auth.getRedirectResult().catch(function (e) { redirErr = e; });
    ready = redir.then(function () {
      return new Promise(function (res) { var off = auth.onAuthStateChanged(function (u) { off(); if (u && !u.isAnonymous) mark(); res(u || null); }); });
    });
  } catch (e) { return; }
  var G_PROV = function () { var p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return p; };
  var POPUP_FAIL = /popup-blocked|operation-not-supported-in-this-environment|popup-closed-by-user|cancelled-popup-request|web-storage-unsupported/;
  function mark() { try { localStorage.setItem('mfm_login', '1'); } catch (e) {} }
  function info(u) {
    if (!u) return null;
    var g = (u.providerData || []).filter(function (p) { return p.providerId === 'google.com'; })[0];
    return { uid: u.uid, anon: !!u.isAnonymous, name: u.displayName || (g && g.displayName) || '', email: u.email || (g && g.email) || '', photo: u.photoURL || '', prov: g ? 'google' : (u.providerData || []).some(function (p) { return p.providerId === 'password'; }) ? 'password' : u.isAnonymous ? 'anon' : 'other' };
  }
  function popupOrRedirect(popup, redirect) {
    return popup().catch(function (e) {
      if (e && e.code === 'auth/popup-closed-by-user') throw e;
      if (e && POPUP_FAIL.test(e.code || '')) return redirect().then(function () { return new Promise(function () {}); });
      throw e;
    });
  }
  // apaga todos os documentos de uma coleção (em lotes)
  function wipe(col) {
    return col.limit(300).get().then(function (q) {
      if (q.empty) return;
      var b = db.batch(); q.docs.forEach(function (d) { b.delete(d.ref); });
      return b.commit().then(function () { return q.size >= 300 ? wipe(col) : null; });
    });
  }
  window.MISTER_AUTH = {
    ready: ready,
    email: !!cfg.emailLogin,
    redirectError: function () { return redirErr; },
    user: function () { return info(auth.currentUser); },
    anon: function () { return !!(auth.currentUser && auth.currentUser.isAnonymous); },
    signedIn: function () { return !!(auth.currentUser && !auth.currentUser.isAnonymous); },
    // v370: registo mínimo de erros (ver firestore.rules, «erros»): 1 documento por erro, no máximo 5 por conta e dia (o id leva o número). Falha em silêncio.
    logErro: function (o, n) {
      try {
        var u = auth.currentUser; if (!u || u.isAnonymous || !db) return Promise.resolve(false);
        var d = new Date(), dia = d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
        var x = { dia: dia, n: n, m: o.m, v: o.v, t: firebase.firestore.FieldValue.serverTimestamp() };
        ['k', 'o', 's', 'e', 'w'].forEach(function (k) { if (o[k]) x[k] = o[k]; });
        return db.collection('erros').doc(u.uid + '_' + dia + '_' + n).set(x).then(function () { return true; }, function () { return false; });
      } catch (e) { return Promise.resolve(false); }
    },
    // v373: relato do jogador (bug ou sugestão), coleção «feedback»; 1 documento por relato, no máximo 3 por conta e dia (o id leva o número). Devolve uma promessa com true/false.
    logFeedback: function (o, n) {
      try {
        var u = auth.currentUser; if (!u || u.isAnonymous || !db) return Promise.resolve(false);
        var d = new Date(), dia = d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
        var x = { dia: dia, n: n, k: o.k, m: o.m, t: firebase.firestore.FieldValue.serverTimestamp() };
        ['v', 'e', 'w'].forEach(function (k) { if (o[k]) x[k] = o[k]; });
        return db.collection('feedback').doc(u.uid + '_' + dia + '_' + n).set(x).then(function () { return true; }, function () { return false; });
      } catch (e) { return Promise.resolve(false); }
    },
    // Google: se havia sessão anónima (jogadores antigos), liga-a à conta Google para não perder os jogos na nuvem
    login: function () {
      var u = auth.currentUser;
      // v153: na app Android (Capacitor) o popup do Google é bloqueado: usa o plugin nativo e entra com o idToken
      var CAP = window.Capacitor;
      if (CAP && CAP.isNativePlatform && CAP.isNativePlatform()) {
        var FA = CAP.registerPlugin('FirebaseAuthentication');
        return FA.signInWithGoogle({ skipNativeAuth: true }).then(function (r) {
          var idt = r && r.credential && r.credential.idToken; if (!idt) throw new Error('A entrada com Google foi cancelada.');
          var cred = firebase.auth.GoogleAuthProvider.credential(idt);
          var p = u && u.isAnonymous ? u.linkWithCredential(cred).catch(function (e) { if (e && e.code === 'auth/credential-already-in-use') return auth.signInWithCredential(cred); throw e; }) : auth.signInWithCredential(cred);
          return p.then(function (x) { mark(); return x; });
        });
      }
      var p = u && u.isAnonymous
        ? popupOrRedirect(function () { return u.linkWithPopup(G_PROV()); }, function () { return u.linkWithRedirect(G_PROV()); })
          .catch(function (e) { if (e && e.code === 'auth/credential-already-in-use') return auth.signInWithPopup(G_PROV()); throw e; })
        : popupOrRedirect(function () { return auth.signInWithPopup(G_PROV()); }, function () { return auth.signInWithRedirect(G_PROV()); });
      return p.then(function (r) { mark(); return r; });
    },
    loginEmail: function (email, pass, create) {
      var u = auth.currentUser, cred = firebase.auth.EmailAuthProvider.credential(email, pass);
      var p = create ? (u && u.isAnonymous ? u.linkWithCredential(cred) : auth.createUserWithEmailAndPassword(email, pass)) : auth.signInWithEmailAndPassword(email, pass);
      return p.then(function (r) { mark(); return r; });
    },
    resetPass: function (email) { return auth.sendPasswordResetEmail(email); },
    logout: function () { try { localStorage.removeItem('mfm_login'); } catch (e) {} var CAP = window.Capacitor; if (CAP && CAP.isNativePlatform && CAP.isNativePlatform()) { try { CAP.registerPlugin('FirebaseAuthentication').signOut(); } catch (e) {} } return auth.signOut(); },
    // confirmar a identidade antes de apagar (a Firebase exige um login recente)
    reauth: function (pass) {
      var u = auth.currentUser; if (!u) return Promise.reject(new Error('Sem sessão.'));
      var last = Date.parse(u.metadata && u.metadata.lastSignInTime || '') || 0;
      if (Date.now() - last < 4 * 60 * 1000) return Promise.resolve();
      if (info(u).prov === 'password') return u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, pass || ''));
      return popupOrRedirect(function () { return u.reauthenticateWithPopup(G_PROV()); }, function () { return u.reauthenticateWithRedirect(G_PROV()); });
    },
    // apaga os dados da conta no servidor (jogos gravados, lugares e avisos nas salas) e depois a própria conta
    reportName: function (code, slot) { return fnCall('denunciarNome', { code: code, slot: slot }); },
    deleteAccount: function (rooms) {
      var u = auth.currentUser; if (!u) return Promise.reject(new Error('Sem sessão.'));
      // v153: primeiro tenta o apagamento completo no servidor (inclui o Mundo Livre); se não estiver disponível, faz o apagamento antigo no aparelho
      var viaServer = fnCall('apagarConta', { rooms: rooms || [] }).then(function () { try { localStorage.removeItem('mfm_login'); } catch (e) {} return auth.signOut().catch(function () {}); }, function (e) { if (e && e.code === 'functions/not-found') return null; throw e; });
      return viaServer.then(function (done) { if (done !== null) return; return deleteLocalWay(rooms); });
    }
  };
  function deleteLocalWay(rooms) {
      var u = auth.currentUser; if (!u) return Promise.reject(new Error('Sem sessão.'));
      var uid = u.uid, base = db.doc('data/users/' + uid + '/saves');
      var chain = wipe(base.collection('m')).then(function () { return wipe(base.collection('c')); }).then(function () { return base.delete(); });
      (rooms || []).forEach(function (code) {
        chain = chain.then(function () {
          var r = db.doc('rooms/' + code);
          return r.get().then(function (d) {
            if (!d.exists) return;
            var x = d.data(), sl = (x.slots || []).map(function (s) { if (s && s.uid === uid) s.uid = null; return s; }), ops = [r.update({ slots: sl, host: x.host === uid ? null : x.host })];
            sl.forEach(function (s, i) { ops.push(r.collection('tok').doc(String(i)).get().then(function (t) { if (t.exists && t.data().uid === uid) return t.ref.delete(); }).catch(function () {})); });
            return Promise.all(ops);
          }).catch(function () {});
        });
      });
      // v280: a carteira já não se apaga por uma função solta (apagarCarteira repunha saldo e limites sem apagar a conta); só o apagarConta/apagarTudo a apaga
      return chain.then(function () { return u.delete(); }).then(function () { try { localStorage.removeItem('mfm_login'); } catch (e) {} });
  }
  // v146: carteira do Ouro Mister. Só se lê aqui; quem escreve é o servidor (functions/loja.js, regras: wallets/{uid} só leitura).
  var fnCall = function (name, data) { try { return firebase.app().functions('europe-west1').httpsCallable(name)(data || {}).then(function (r) { return r.data; }); } catch (e) { return Promise.reject(e); } };
  window.MISTER_AUTH.wallet = {
    get: function () { var u = auth.currentUser; if (!u) return Promise.reject(new Error('Sem sessão.')); return db.doc('wallets/' + u.uid).get().then(function (d) { return { gold: d.exists ? (d.data().gold || 0) : 0, noAds: !!(d.exists && d.data().semAnuncios) }; }); },
    // v153: confirma no servidor a compra «sem anúncios» (purchaseToken do Play Billing)
    confirmNoAds: function (token) { return fnCall('confirmarSemAnuncios', { token: token }); },
    confirmGold: function (produto, token) { return fnCall('confirmarOuro', { produto: produto, token: token }); },
    spend: function (itemId) { return fnCall('gastarOuro', { item: itemId }); },
    entregue: function (ref) { return fnCall('confirmarEntrega', { ref: ref }); },
    // id ofuscado da conta (hash do uid) que vai na compra do Google Play; o servidor confere-o
    acct: function () { var u = auth.currentUser; if (!u) return Promise.reject(new Error('Sem sessão.')); return crypto.subtle.digest('SHA-256', new TextEncoder().encode('mister:' + u.uid)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').slice(0, 32); }); },
    mundoNome: function (nome) { return fnCall('mundoNomeClube', { nome: nome }); },
    packsOk: function () { return fnCall('packsDisponiveis').then(function (r) { return !!(r && r.ok); }); },
    // v162: Ouro por contratação (functions/loja.js): preço sem cobrar, cobrar (atómico) e devolver se a assinatura falhar
    signPrice: function (cls, emerg, hid) { return fnCall('precoContratacao', { cls: cls, emerg: !!emerg, oculta: !!hid }); },
    signPay: function (cls, emerg, hid) { return fnCall('cobrarContratacao', { cls: cls, emerg: !!emerg, oculta: !!hid }); },
    signRefund: function (ref) { return fnCall('devolverContratacao', { ref: ref }); }
  };
  // v162: vídeos recompensados. O servidor conta por dia (Lisboa) e credita; o jogo só pede (functions/anuncios.js).
  window.MISTER_AUTH.ads = {
    has: function () { return !!auth.currentUser; },
    estado: function (modo) { return fnCall('anuncioEstado', { modo: modo }); },
    pedir: function (tipo, modo) { return fnCall('anuncioPedir', { tipo: tipo, modo: modo }); },
    reclamar: function (nonce) { return fnCall('anuncioReclamar', { nonce: nonce }); }
  };
  // v161: bónus de boas-vindas (tutorial) e Ouro das caixas. O Firebase installation id vai ao servidor só para ele guardar o hash (limite de 2 contas por instalação).
  window.MISTER_AUTH.bonus = {
    fid: function () { try { return firebase.installations().getId(); } catch (e) { return Promise.resolve(''); } },
    tutorial: function (parte) { return window.MISTER_AUTH.bonus.fid().then(function (f) { return fnCall('bonusTutorial', { parte: parte, fid: parte === 'a' ? f : '' }); }); },
    caixa: function (id) { return fnCall('sortearOuroCaixa', { id: id }); },
    // v183: login diário com sequência e Ouro das conquistas (functions/ouro-diario.js; o servidor usa a hora dele)
    // v359: o login diário já não paga Ouro nem depende da loja: loginDiario (functions/login-diario.js) decide o dia da sequência; o dinheiro e as moedas são aplicados pelo motor (G.loginDia)
    loginDiario: function (soEstado) { return fnCall('loginDiario', { estado: !!soEstado }); },
    conquista: function (id) { return fnCall('ouroConquista', { id: id }); }
  };
  // v149: Mundo Livre. Só se lê no cliente; escolher/largar/denunciar passam pelas funções (functions/mundo.js).
  window.MISTER_AUTH.mundo = {
    clubes: function () { return db.collection('mundo/w1/clubes').get().then(function (q) { var o = {}; q.forEach(function (d) { o[d.id] = d.data(); }); return o; }); },
    eu: function () { var u = auth.currentUser; if (!u) return Promise.reject(new Error('Sem sessão.')); return db.doc('mundo/w1/treinadores/' + u.uid).get().then(function (d) { return d.exists ? d.data() : null; }); },
    escolher: function (club, nome) { return fnCall('mundoEscolher', { club: club, nome: nome }); },
    largar: function () { return fnCall('mundoLargar'); },
    presenca: function (tel) { return fnCall('mundoPresenca', tel ? { tel: tel } : undefined); },
    meta: function () { return db.doc('mundo/w1/publico/meta').get().then(function (d) { return d.exists ? d.data() : null; }); },
    estado: function (meta) {
      var out = [], chain = Promise.resolve(), k;
      for (k = 0; k < meta.n; k++) (function (k) { chain = chain.then(function () { return db.doc('mundo/w1/publico/p_' + meta.g + '_' + k).get(); }).then(function (x) { if (!x.exists) throw new Error('parte em falta'); var b = x.data().d; out.push(b.toUint8Array ? b.toUint8Array() : b); }); })(k);
      return chain.then(function () { return out; });
    },
    privado: function () { var u = auth.currentUser; if (!u) return Promise.resolve(null); return db.doc('mundo/w1/privado/' + u.uid).get().then(function (d) { if (!d.exists) return null; var x = d.data(), b = x.d; return { g: x.g, club: x.club, d: b.toUint8Array ? b.toUint8Array() : b }; }); },
    jogo: function (id) { return db.doc('mundo/w1/jogos/' + id).get().then(function (d) { return d.exists ? d.data() : null; }); },
    acoesLer: function () { var u = auth.currentUser; if (!u) return Promise.resolve(null); return db.doc('mundo/w1/acoes/' + u.uid).get().then(function (d) { return d.exists ? d.data() : null; }); }, // v210
    acoes: function (lote, tac, ui) { return fnCall('mundoAcoes', { lote: lote, tac: tac, ui: ui }); },
    classificacao: function (key) { return db.doc('mundo/w1/classificacao/' + key).get().then(function (d) { return d.exists ? d.data() : null; }); },
    historico: function () { return db.collection('mundo/w1/historico').get().then(function (q) { var o = []; q.forEach(function (d) { o.push(d.data()); }); return o.sort(function (x, y) { return y.epoca - x.epoca; }); }); },
    tatica: function (t) { return fnCall('mundoTatica', t); },
    reservar: function (pid) { return fnCall('mundoReservar', { pid: pid }); }, // v191: reserva de um livre antes de o contratar (primeiro a pedir ganha)
    proposta: function (pid, fee) { return fnCall('mundoProposta', { pid: pid, fee: fee }); },
    tjvIniciar: function (o) { return fnCall('tjvIniciar', o || {}); }, // v207: Torneio Jovem ao vivo (o servidor joga; o telemóvel só decide)
    tjvJogar: function (o) { return fnCall('tjvJogar', o || {}); },
    tojEstado: function (esc) { return fnCall('tojEstado', { esc: esc }); }, // v242/v245: Torneios online (inscrição, espera, arranque e jogos no servidor)
    tojRank: function (lista) { return fnCall('tojRank', { lista: lista }); }, // v345: rank de pontos dos torneios online (só leitura)
    tojInscrever: function (tipo, retrato) { return fnCall('tojInscrever', { tipo: tipo, retrato: retrato }); }, // v245: retrato da equipa do solo (só leitura)
    tojEquipa: function (tipo, retrato) { return fnCall('tojEquipa', { tipo: tipo, retrato: retrato }); },
    tojSair: function (tipo) { return fnCall('tojSair', { tipo: tipo }); },
    tojCofresOk: function (ids, perd, tj, perdTj) { return fnCall('tojCofresOk', { ids: ids, perd: perd | 0, tj: tj || [], perdTj: perdTj | 0 }); }, // v360: tj = cofres do 1.º e 2.º lugar já recebidos, // v321: o solo já recebeu estes cofres de evento dos torneios online
    token: function (t) { return fnCall('mundoToken', { token: t }); },
    denunciar: function (club, motivo) { return fnCall('mundoDenunciar', { club: club, motivo: motivo }); }
  };
  var dbApi = { doc: function (p) { return db.doc(p); }, collection: function (p) { return db.collection(p); }, runTransaction: function (f) { return db.runTransaction(f); } };
  // os dados na nuvem só ficam disponíveis com sessão iniciada (Google ou email); sessões anónimas antigas só servem para ligar à conta
  window.claude = { use: function (name) {
    var ok = function (u) { return u && !u.isAnonymous ? u : null; };
    if (name === 'db') return ready.then(function (u) { return ok(u) ? dbApi : null; });
    if (name === 'user') return ready.then(function (u) { return ok(u) ? { id: function () { return Promise.resolve(u.uid); } } : null; });
    return Promise.resolve(null);
  } };
})();
