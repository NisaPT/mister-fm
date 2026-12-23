// Configuração da app web do Firebase (pública por desenho; a segurança está nas regras do Firestore).
window.MISTER_FIREBASE = {
  apiKey: "AIzaSyC_RcmJ1SZKlOdDYw6DPiOAUPbvJgIfsSk",
  authDomain: "mister---futebol.firebaseapp.com",
  projectId: "mister---futebol",
  storageBucket: "mister---futebol.firebasestorage.app",
  messagingSenderId: "416865519455",
  // Avisos push completos: cola aqui a "chave do par de chaves Web Push" (Definições do projeto → Cloud Messaging).
  vapidKey: "",
  appId: "1:416865519455:web:8dd78a2da33ede29dc18ea",
  // Entrar com email e palavra-passe (além do Google): ativa "Email/palavra-passe" na consola Firebase e muda para true.
  emailLogin: false,
  // v203: loja: false (por defeito) esconde Loja, Ouro, compras e anúncios no site, na PWA e na app. Para a loja voltar: loja: true (e app/variante.json loja:true). Omitido = desligada.
  loja: false,
  // Anúncios recompensados (só na app Android). IDs de TESTE da Google até haver os reais (ver app/README.md): põe o ID do bloco em rewardedId e testing: false.
  admob: { rewardedId: "", testing: true },
  // Compra única «sem anúncios» (ID do produto na Play Console)
  // App Check (anti-abuso, ver play-store/09-app-check.md). Site (web): chave de site do reCAPTCHA v3; vazia = desligado.
  // App Android (Capacitor): Play Integrity pelo plugin nativo (não precisa de chave; a ativação é na consola Firebase). appCheckPlayIntegrity: false desliga-o.
  // appCheckDebug: true só para desenvolver (nunca em produção).
  appCheckKey: "",
  appCheckPlayIntegrity: true,
  appCheckDebug: false,
  noAdsProduct: "sem_anuncios"
};
