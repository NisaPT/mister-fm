'use strict';
// Moderação de nomes nas salas online: o jogador denuncia o nome de outro treinador da sala.
// O nome é lido da sala no servidor (não vem do cliente), por isso não se denuncia um nome inventado.
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { badName } = require('./palavras');

const REGION = 'europe-west1';
const MAX_DIA = 10;

exports.denunciarNome = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const a = req.auth;
  if (!a || (a.token && a.token.firebase && a.token.firebase.sign_in_provider === 'anonymous')) throw new HttpsError('unauthenticated', 'Entra na tua conta para denunciar.');
  const uid = a.uid, code = String((req.data || {}).code || '').toUpperCase(), slot = Number((req.data || {}).slot);
  if (!/^[A-Z0-9]{5,8}$/.test(code) || !Number.isInteger(slot) || slot < 0 || slot > 3) throw new HttpsError('invalid-argument', 'Pedido inválido.');
  const db = getFirestore();
  const sala = await db.doc('rooms/' + code).get();
  if (!sala.exists) throw new HttpsError('not-found', 'Sala não encontrada.');
  const d = sala.data();
  if (!(d.uids || []).includes(uid)) throw new HttpsError('permission-denied', 'Só quem está na sala pode denunciar.');
  const s = (d.slots || [])[slot];
  if (!s || !s.uid) throw new HttpsError('not-found', 'Esse treinador não está na sala.');
  if (s.uid === uid) throw new HttpsError('invalid-argument', 'Não podes denunciar o teu próprio nome.');
  const id = code + '_' + slot + '_' + uid;
  const ref = db.collection('denuncias_salas').doc(id);
  if ((await ref.get()).exists) return { ok: true, repetida: true };
  const desde = Date.now() - 24 * 3600 * 1000;
  const hoje = await db.collection('denuncias_salas').where('de', '==', uid).where('emMs', '>', desde).limit(MAX_DIA + 1).get();
  if (hoje.size >= MAX_DIA) throw new HttpsError('resource-exhausted', 'Já enviaste muitas denúncias hoje. Tenta amanhã.');
  const nome = String(s.name || '').slice(0, 40);
  await ref.set({ code, slot, alvo: s.uid, nome, de: uid, em: FieldValue.serverTimestamp(), emMs: Date.now(), filtro: badName(nome), estado: 'nova' });
  // v167 (Sofia M2): o nome só é trocado automaticamente quando o FILTRO do servidor o apanha (não depende de quem denuncia).
  // Denúncias de pessoas, mesmo de 2 contas, não chegam: um atacante com 2 contas na mesma sala apagava o nome de qualquer treinador.
  // Com 2 ou mais denunciantes diferentes (que não são o próprio) o caso fica marcado «para-revisao» para decisão humana.
  if (badName(nome)) {
    await db.runTransaction(async (t) => {
      const r = await t.get(db.doc('rooms/' + code)), x = r.data(), sl = (x.slots || []).slice();
      if (sl[slot] && sl[slot].uid === s.uid && sl[slot].name === s.name) { sl[slot] = Object.assign({}, sl[slot], { name: 'Treinador ' + (slot + 1) }); t.update(r.ref, { slots: sl }); }
    });
    await ref.update({ estado: 'nome-trocado' });
    return { ok: true, trocado: true };
  }
  const todas = await db.collection('denuncias_salas').where('alvo', '==', s.uid).where('code', '==', code).where('slot', '==', slot).get();
  const quem = new Set(todas.docs.map((d) => d.data().de).filter((u) => u && u !== s.uid));
  if (quem.size >= 2) await Promise.all(todas.docs.filter((d) => d.data().estado === 'nova').map((d) => d.ref.update({ estado: 'para-revisao' })));
  return { ok: true };
});
