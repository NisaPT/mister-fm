// Mister – apagar conta no servidor (RGPD: direito ao apagamento). Chamada por "Opções → Conta → Apagar conta" e por apagar-conta.html.
// Apaga tudo o que está ligado ao uid, incluindo o Mundo Livre, e por fim a própria conta de acesso. Corre com o Admin SDK, por isso
// não fica a meio se a ligação do telemóvel falhar.
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { apagarTudo } = require('./conta-nucleo');
if (!getApps().length) initializeApp();

const REGION = 'europe-west1';
const RECENTE_S = 10 * 60; // a conta tem de ter entrado há menos de 10 minutos (o jogo pede para confirmar a identidade)

exports.apagarConta = onCall({ region: REGION, timeoutSeconds: 300 }, async (req) => {
  const a = req.auth; if (!a) throw new HttpsError('unauthenticated', 'Sem sessão.');
  const uid = a.uid, db = getFirestore();
  if (!a.token || !a.token.auth_time || Date.now() / 1000 - a.token.auth_time > RECENTE_S) throw new HttpsError('failed-precondition', 'Confirma a tua identidade (entra outra vez) e repete.');
  const rooms = ((req.data && req.data.rooms) || []).filter((c) => typeof c === 'string' && /^[A-Z0-9]{3,12}$/.test(c)).slice(0, 20);
  return apagarTudo(db, uid, rooms);
});
