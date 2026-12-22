// Mister – apagar conta no servidor (RGPD: direito ao apagamento). Chamada por "Opções → Conta → Apagar conta" e por apagar-conta.html.
// Apaga tudo o que está ligado ao uid, incluindo o Mundo Livre, e por fim a própria conta de acesso. Corre com o Admin SDK, por isso
// não fica a meio se a ligação do telemóvel falhar.
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
if (!getApps().length) initializeApp();

const REGION = 'europe-west1', MUNDOS = ['w1'];
const RECENTE_S = 10 * 60; // a conta tem de ter entrado há menos de 10 minutos (o jogo pede para confirmar a identidade)

exports.apagarConta = onCall({ region: REGION, timeoutSeconds: 300 }, async (req) => {
  const a = req.auth; if (!a) throw new HttpsError('unauthenticated', 'Sem sessão.');
  const uid = a.uid, db = getFirestore();
  if (!a.token || !a.token.auth_time || Date.now() / 1000 - a.token.auth_time > RECENTE_S) throw new HttpsError('failed-precondition', 'Confirma a tua identidade (entra outra vez) e repete.');
  const rooms = new Set(((req.data && req.data.rooms) || []).filter((c) => typeof c === 'string' && /^[A-Z0-9]{3,12}$/.test(c)).slice(0, 20));
  // v167: além das salas que o aparelho diz, apanha todas as salas onde a conta é membro (o aparelho pode ter perdido a lista)
  try { (await db.collection('rooms').where('uids', 'array-contains', uid).limit(100).get()).forEach((d) => rooms.add(d.id)); } catch (e) { console.warn('salas da conta', String(e && e.message || e)); }

  // 1. salas: tira o lugar, o token de aviso e o nome (anonimizado: «Treinador n»); as salas continuam para os outros treinadores
  for (const code of rooms) {
    try {
      const ref = db.doc('rooms/' + code);
      await db.runTransaction(async (tx) => {
        const d = await tx.get(ref); if (!d.exists) return;
        const x = d.data(), slots = (x.slots || []).map((s, i) => (s && s.uid === uid ? Object.assign({}, s, { uid: null, name: 'Treinador ' + (i + 1) }) : s));
        const up = { slots };
        if (Array.isArray(x.uids)) up.uids = x.uids.filter((u) => u !== uid);
        if (x.host === uid) up.host = null;
        if (x.by === uid) up.by = null;
        tx.update(ref, up);
      });
      const toks = await ref.collection('tok').where('uid', '==', uid).get();
      await Promise.all(toks.docs.map((t) => t.ref.delete()));
    } catch (e) { console.warn('sala', code, String(e && e.message || e)); }
  }
  // 1b. denúncias de nomes nas salas (feitas pela conta ou contra ela): trazem uids e nomes
  for (const campo of ['de', 'alvo']) {
    const q = await db.collection('denuncias_salas').where(campo, '==', uid).get();
    await Promise.all(q.docs.map((d) => d.ref.delete()));
  }
  // 2. Mundo Livre: liberta o clube e apaga o que é da conta (táticas, ações, propostas, token de avisos, denúncias feitas, registo do treinador)
  for (const w of MUNDOS) {
    const m = db.doc('mundo/' + w), t = await m.collection('treinadores').doc(uid).get();
    const club = t.exists ? t.data().club : null;
    if (club != null && club >= 0) {
      const c = await m.collection('clubes').doc(String(club)).get();
      if (c.exists && c.data().uid === uid) await c.ref.delete();
      await m.collection('taticas').doc(String(club)).delete().catch(() => {});
    }
    // v167: registo privado do treinador e nome nos históricos de épocas (o nome fica «Treinador»; os campeões e os clubes mantêm-se)
    await m.collection('privado').doc(uid).delete().catch(() => {});
    try { const js = await m.collection('jogos').where('uid', '==', uid).get(); await Promise.all(js.docs.map((d) => d.ref.delete())); } catch (e) { console.error('MUNDO_ALERTA apagar relatos de ' + uid, e && e.message); } // v197: relatos dos jogos («Ver o jogo»)
    if (club != null && club >= 0) {
      const hist = await m.collection('historico').get();
      await Promise.all(hist.docs.map((h) => {
        const tr = h.data().treinadores; if (!Array.isArray(tr) || !tr.some((x) => x && x.club === club)) return null;
        return h.ref.update({ treinadores: tr.map((x) => (x && x.club === club ? Object.assign({}, x, { nome: 'Treinador' }) : x)) });
      }));
    }
    await Promise.all([m.collection('treinadores').doc(uid).delete(), m.collection('acoes').doc(uid).delete(), m.collection('tok').doc(uid).delete(), m.collection('videos').doc(uid).delete()]);
    const nn = await m.collection('nomes').where('uid', '==', uid).get(); await Promise.all(nn.docs.map((d) => d.ref.delete())); // índice de nomes de clube comprados
    for (const [col, campo] of [['pedidos', 'uid'], ['denuncias', 'de']]) {
      const q = await m.collection(col).where(campo, '==', uid).get();
      await Promise.all(q.docs.map((d) => d.ref.delete()));
    }
  }
  // 2b. ligações de compras «sem anúncios» a esta conta (a compra continua na Google Play e pode ser restaurada noutra conta)
  const compras = await db.collection('compras').where('uid', '==', uid).get();
  // compras de Ouro: guarda-se só o registo mínimo anonimizado (orderId, produto, data, país, preço, hash do uid) pelo prazo legal; o uid sai
  await Promise.all(compras.docs.map((d) => /^ouro_/.test(String(d.data().produto || '')) ? d.ref.set({ uid: FieldValue.delete(), anonimizada: true, anonimizadaEm: FieldValue.serverTimestamp() }, { merge: true }) : d.ref.delete()));
  // 2c. contagem diária e pedidos de vídeos recompensados (v162)
  await db.doc('anuncios/' + uid).delete().catch(() => {});
  const pend = await db.collection('anuncios_pend').where('uid', '==', uid).get();
  await Promise.all(pend.docs.map((d) => d.ref.delete()));
  const ssv = await db.collection('anuncios_ssv').where('uid', '==', uid).get();
  await Promise.all(ssv.docs.map((d) => d.ref.delete()));
  // 3. jogos gravados e carteira (com o histórico de movimentos; se houver compras reais, guardar o registo fiscal à parte antes de ligar a loja)
  await db.recursiveDelete(db.collection('data/users/' + uid)); // v167: tudo o que está sob o uid (antes só …/saves)
  await db.recursiveDelete(db.doc('wallets/' + uid));
  // 3b. estado do bónus de boas-vindas (o aparelho só guarda o hash da conta, para o limite de 2 contas por instalação continuar a valer)
  await db.doc('bonus/' + uid).delete().catch(() => {}); await db.doc('bonus_revisao/' + uid).delete().catch(() => {});
  // 4. a conta de acesso
  await getAuth().deleteUser(uid);
  return { ok: true };
});
