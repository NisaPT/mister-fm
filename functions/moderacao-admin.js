// Mister – painel de moderação (v280, M9). Só contas com a permissão `admin: true` (custom claim definida com o Admin SDK pelo Hugo; ver NOTAS.md).
// modLista: o que está à espera de revisão. modRever: decide (libertar/banir clubes escondidos; aprovar/recusar equipas de torneio).
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
if (!getApps().length) initializeApp();
const REGION = 'europe-west1', MUNDO = 'w1', N_CLUBES = 730; // tem de bater com mundo.js
const dbm = () => getFirestore().doc('mundo/' + MUNDO);
function admin(req) {
  const a = req.auth;
  if (!a) throw new HttpsError('unauthenticated', 'Sem sessão.');
  if (!a.token || a.token.admin !== true) throw new HttpsError('permission-denied', 'Sem permissão.');
  return a.uid;
}

exports.modLista = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  admin(req);
  const m = dbm(), db = getFirestore();
  const [ocultos, den, tor, bon, ban] = await Promise.all([
    m.collection('clubes').where('oculto', '==', true).limit(100).get(),
    m.collection('denuncias').where('estado', '==', 'nova').limit(200).get(),
    m.collection('tjorevisao').where('estado', '==', 'pendente').limit(100).get(),
    db.collection('bonus_revisao').limit(100).get(),
    m.collection('treinadores').where('banido', '==', true).limit(100).get(),
  ]);
  const porClube = {}; den.forEach((d) => { const c = d.data().club; porClube[c] = (porClube[c] || 0) + 1; });
  return {
    clubesOcultos: ocultos.docs.map((d) => ({ club: +d.id, nome: d.data().nome || null, denuncias: porClube[d.id] || 0 })),
    denunciasNovas: den.size,
    equipasParaRever: tor.docs.map((d) => ({ uid: d.id, media: d.data().media, escalao: d.data().escalao, clube: d.data().clube, motivo: d.data().motivo })),
    bonusRetidos: bon.size,
    banidos: ban.size,
  };
});

exports.modRever = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const quem = admin(req), d = req.data || {}, m = dbm();
  if (d.tipo === 'clube') {
    const club = d.club; if (typeof club !== 'number' || !Number.isInteger(club) || club < 0 || club >= N_CLUBES) throw new HttpsError('invalid-argument', 'Clube inválido.');
    const cRef = m.collection('clubes').doc(String(club)), c = await cRef.get();
    const dens = await m.collection('denuncias').where('club', '==', club).where('estado', '==', 'nova').get();
    if (d.acao === 'libertar') {
      if (c.exists) await cRef.set({ oculto: false }, { merge: true });
    } else if (d.acao === 'banir') {
      // banir também liberta o clube (sem isto o treinador banido continuava a jogar e a segurar o clube); numa transação, para o clube e o treinador não ficarem a meio
      await getFirestore().runTransaction(async (tx) => {
        const cs = await tx.get(cRef), uid = cs.exists ? cs.data().uid : null;
        if (!uid) throw new HttpsError('failed-precondition', 'Este clube não tem treinador.');
        tx.set(m.collection('treinadores').doc(uid), { banido: true, banidoEm: FieldValue.serverTimestamp(), club: -1 }, { merge: true });
        tx.delete(cRef);
      });
    } else throw new HttpsError('invalid-argument', 'Ação inválida.');
    await Promise.all(dens.docs.map((x) => x.ref.update({ estado: 'revista', decisao: d.acao, por: quem })));
    console.log('MOD clube', club, d.acao, 'por', quem);
    return { ok: true, denuncias: dens.size };
  }
  if (d.tipo === 'equipa') {
    const uid = String(d.uid || ''); if (!uid) throw new HttpsError('invalid-argument', 'Conta inválida.');
    if (d.acao !== 'aprovar' && d.acao !== 'recusar') throw new HttpsError('invalid-argument', 'Ação inválida.');
    const rRef = m.collection('tjorevisao').doc(uid);
    await rRef.set({ estado: d.acao === 'aprovar' ? 'aprovada' : 'recusada', por: quem, revistoEm: Date.now() }, { merge: true });
    if (d.acao === 'recusar') await m.collection('treinadores').doc(uid).set({ banido: true, banidoEm: FieldValue.serverTimestamp() }, { merge: true }); // «banido» também fecha os torneios (naoBanido)
    console.log('MOD equipa', uid, d.acao, 'por', quem);
    return { ok: true };
  }
  throw new HttpsError('invalid-argument', 'Tipo inválido.');
});
