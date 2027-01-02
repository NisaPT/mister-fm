// Mister – aviso push quando chega a vez de um treinador numa sala online.
// Precisa do plano Blaze do Firebase. Ver AVISOS.md na raiz do projeto.
const { onDocumentUpdated } = require('firebase-functions/v2/firestore');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
const { setGlobalOptions } = require('firebase-functions/v2');
initializeApp();
// v280 (M5): teto de instâncias por função (as que já têm o seu, como tjv* e admobSSV, mantêm-no). Limita o custo se um ciclo de pedidos fugir ao controlo.
setGlobalOptions({ maxInstances: 10 });

exports.avisarVez = onDocumentUpdated({ document: 'rooms/{code}', region: 'europe-west1' }, async (ev) => {
  const a = ev.data.before.data() || {}, b = ev.data.after.data() || {};
  if (a.turn === b.turn && a.week === b.week) return; // só quando muda a vez
  const slot = b.turn, s = (b.slots || [])[slot];
  if (!s || !s.uid) return;
  const tok = await getFirestore().doc(`rooms/${ev.params.code}/tok/${slot}`).get();
  if (!tok.exists || tok.data().uid !== s.uid) return;
  try {
    await getMessaging().send({
      token: tok.data().t,
      data: { title: 'É a tua vez, ' + (s.name || 'treinador') + '!', body: 'Sala ' + ev.params.code + (s.cn ? ' · ' + s.cn : '') },
      webpush: { headers: { Urgency: 'high', TTL: '86400' } }
    });
  } catch (e) {
    if (e.code === 'messaging/registration-token-not-registered') await tok.ref.delete();
  }
});

// v146: loja e Ouro Mister (ver loja.js)
Object.assign(exports, require('./loja'));

// v149: Mundo Livre (ver mundo.js)
Object.assign(exports, require('./mundo'));
Object.assign(exports, require('./moderacao'));
Object.assign(exports, require('./moderacao-admin')); // v280 (M9): painel de moderação (só admin)

// v150: simulação diária do Mundo Livre (ver mundo-sim.js)
Object.assign(exports, require('./mundo-sim'));

// compra única «sem anúncios» (ver anuncios.js)
Object.assign(exports, require('./anuncios'));

// apagar conta no servidor (ver conta.js)
Object.assign(exports, require('./conta'));

// v161: bónus de boas-vindas com anti-farm e Ouro das caixas de prémios (ver bonus.js)
Object.assign(exports, require('./bonus'));

// v183: Ouro por login diário com sequência e por conquistas (ver ouro-diario.js)
Object.assign(exports, require('./ouro-diario'));

// v359: login diário com dinheiro e moedas Mister (não depende da Loja; ver login-diario.js)
const _ld = require('./login-diario'); exports.loginDiario = _ld.loginDiario;

// apagar contas inativas há 24 meses, em simulação por defeito (ver conta-inativa.js)
Object.assign(exports, require('./conta-inativa'));

// v207: Torneio Jovem ao vivo (o servidor joga, o telemóvel só decide)
Object.assign(exports, require('./torneio-vivo'));

// v242: Torneios online abertos desde o nível 8 (ver torneio-online.js)
Object.assign(exports, require('./torneio-online'));

// v370: limpeza diária do registo de erros do jogo, 30 dias (ver erros.js)
exports.errosLimpar = require('./erros').errosLimpar;
exports.feedbackLimpar = require('./erros').feedbackLimpar; // v373: limpeza dos relatos de jogadores, 90 dias
