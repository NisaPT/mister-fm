// Mister – núcleo de apagar uma conta (RGPD). Partilhado por apagarConta (pedido do utilizador) e por contasInativasLimpar (inatividade de 24 meses).
// Não exporta funções da nuvem: só é usado por conta.js e conta-inativa.js.
const { getAuth } = require('firebase-admin/auth');
const { FieldValue } = require('firebase-admin/firestore');
const MUNDOS = ['w1'];

// Apaga tudo o que está ligado ao uid e, por fim, a conta de acesso. `salasConhecidas`: códigos já sabidos (opcional).
async function apagarTudo(db, uid, salasConhecidas) {
  const rooms = new Set(salasConhecidas || []);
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
    try { const js = await m.collection('jogos').where('uid', '==', uid).get(); await Promise.all(js.docs.map((d) => d.ref.delete())); } catch (e) { console.error('MUNDO_ALERTA apagar relatos de ' + uid, e && e.message); } // v199: relatos dos jogos («Ver o jogo»)
    if (club != null && club >= 0) {
      const hist = await m.collection('historico').get();
      await Promise.all(hist.docs.map((h) => {
        const tr = h.data().treinadores; if (!Array.isArray(tr) || !tr.some((x) => x && x.club === club)) return null;
        return h.ref.update({ treinadores: tr.map((x) => (x && x.club === club ? Object.assign({}, x, { nome: 'Treinador' }) : x)) });
      }));
    }
    await Promise.all([m.collection('treinadores').doc(uid).delete(), m.collection('acoes').doc(uid).delete(), m.collection('tok').doc(uid).delete(), m.collection('videos').doc(uid).delete()]);
    // v280: Torneios online: inscrição, equipa guardada, fila de revisão e troféus da conta; sai também dos lobbies ainda abertos (as edições em curso ficam: o clube aparece só como nome de equipa)
    await Promise.all(['tjoequipa', 'tjoinsc', 'tjorevisao', 'tjopremios', 'tjocofres', 'tjocofretj'].map((c) => m.collection(c).doc(uid).delete().catch(() => {})));
    // v347: rank dos torneios online: apaga a conta do rank (e os marcadores) e deixa uma marca sem dados pessoais para as edições em curso não a recriarem
    try { const rk = m.collection('tjorank').doc(uid); const evs = await rk.collection('ev').listDocuments(); await Promise.all(evs.map((d) => d.delete())); await rk.set({ apagada: true }); } catch (e) { console.error('MUNDO_ALERTA apagar rank de ' + uid, e && e.message); }
    try { // uma transação por lobby (quem se inscreve ao mesmo tempo não se perde); lobby sem membros apaga-se, como o tojSair
      const lobs = await m.collection('tjolobby').get();
      for (const d of lobs.docs) {
        if (!(d.data().membros && d.data().membros[uid])) continue;
        await db.runTransaction(async (tx) => {
          const l = await tx.get(d.ref); if (!l.exists) return;
          const L = l.data(), mb = Object.assign({}, L.membros || {}); delete mb[uid];
          if (Object.keys(mb).length) tx.update(d.ref, { membros: mb }); else tx.delete(d.ref);
        });
      }
    } catch (e) { console.error('TJO_ALERTA apagar lobby de ' + uid, e && e.message); }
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
  // 3a. registo de erros do jogo (v370): os ids são «{uid}_{dia}_{n}»
  try { const er = await db.collection('erros').where(require('firebase-admin/firestore').FieldPath.documentId(), '>=', uid + '_').where(require('firebase-admin/firestore').FieldPath.documentId(), '<', uid + '`').get(); await Promise.all(er.docs.map((d) => d.ref.delete())); } catch (e) { console.warn('erros da conta', String(e && e.message || e)); }
  // 3a2. relatos de bugs e sugestões (v373): mesmos ids «{uid}_{dia}_{n}»
  try { const fb = await db.collection('feedback').where(require('firebase-admin/firestore').FieldPath.documentId(), '>=', uid + '_').where(require('firebase-admin/firestore').FieldPath.documentId(), '<', uid + '`').get(); await Promise.all(fb.docs.map((d) => d.ref.delete())); } catch (e) { console.warn('feedback da conta', String(e && e.message || e)); }
  // 3b. estado do bónus de boas-vindas (o aparelho só guarda o hash da conta, para o limite de 2 contas por instalação continuar a valer)
  await db.doc('bonus/' + uid).delete().catch(() => {}); await db.doc('bonus_revisao/' + uid).delete().catch(() => {});
  // 4. a conta de acesso
  await getAuth().deleteUser(uid);
  return { ok: true };
}
module.exports = { apagarTudo };
