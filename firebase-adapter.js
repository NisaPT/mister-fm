// Liga o jogo ao Firebase (Firestore + login). Se a configuração não estiver preenchida, o jogo funciona só neste dispositivo.
(function () {
  var cfg = window.MISTER_FIREBASE, ok = cfg && cfg.apiKey && cfg.apiKey.indexOf('COLA_') !== 0 && window.firebase;
  if (!ok) return;
  var app, auth, db, ready;
  try {
    app = firebase.initializeApp(cfg); auth = firebase.auth(); db = firebase.firestore();
    try { db.settings({ ignoreUndefinedProperties: true, experimentalAutoDetectLongPolling: true }); } catch (e) {}
    ready = new Promise(function (res) {
      var off = auth.onAuthStateChanged(function (u) {
        if (u) { off(); res(u); } else if (!ready._started) { ready._started = true; auth.signInAnonymously().catch(function () { res(null); }); }
      });
    });
  } catch (e) { return; }
  window.MISTER_AUTH = {
    anon: function () { return !!(auth.currentUser && auth.currentUser.isAnonymous); },
    login: function () {
      var pr = new firebase.auth.GoogleAuthProvider();
      return auth.currentUser && auth.currentUser.isAnonymous
        ? auth.currentUser.linkWithPopup(pr).catch(function (e) { if (e && e.code === 'auth/credential-already-in-use') return auth.signInWithPopup(pr); throw e; })
        : auth.signInWithPopup(pr);
    }
  };
  var dbApi = { doc: function (p) { return db.doc(p); }, collection: function (p) { return db.collection(p); } };
  window.claude = { use: function (name) {
    if (name === 'db') return ready.then(function (u) { return u ? dbApi : null; });
    if (name === 'user') return ready.then(function (u) { return u ? { id: function () { return Promise.resolve(u.uid); } } : null; });
    return Promise.resolve(null);
  } };
})();
