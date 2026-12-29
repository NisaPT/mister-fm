// M9: painel de moderação (só admin). Usa o emulador Firestore.
process.env.GCLOUD_PROJECT = 'demo-mister';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const fr = require('module').createRequire(path.join(__dirname, '../../functions/package.json'));
const { initializeApp, getApps } = fr('firebase-admin/app');
const { getFirestore } = fr('firebase-admin/firestore');
if (!getApps().length) initializeApp({ projectId: 'demo-mister' });
const db = getFirestore(), M = require('../../functions/moderacao-admin.js'), m = db.doc('mundo/w1');
const adm = { auth: { uid: 'adm', token: { admin: true } } }, normal = { auth: { uid: 'x', token: {} } };

test('M9: quem não é admin não lista nem decide', async () => {
  await assert.rejects(() => M.modLista.run({ ...normal, data: {} }), /Sem permissão/);
  await assert.rejects(() => M.modRever.run({ ...normal, data: { tipo: 'clube', club: 1, acao: 'libertar' } }), /Sem permissão/);
  await assert.rejects(() => M.modLista.run({ data: {} }), /Sem sessão/);
});
test('M9: lista, liberta e bane (banir liberta o clube e fecha as denúncias)', async () => {
  await m.collection('clubes').doc('7').set({ uid: 'uT', nome: 'Mau', oculto: true });
  await m.collection('clubes').doc('8').set({ uid: 'uS', nome: 'Bom', oculto: true });
  for (const de of ['a', 'b', 'c']) { await m.collection('denuncias').add({ de, club: 7, estado: 'nova' }); await m.collection('denuncias').add({ de, club: 8, estado: 'nova' }); }
  await m.collection('tjorevisao').doc('uR').set({ estado: 'pendente', media: 170, escalao: 'E1', clube: 'X', motivo: 'inscricao' });
  const l = await M.modLista.run({ ...adm, data: {} });
  assert.deepEqual(l.clubesOcultos.map((c) => c.club).sort(), [7, 8]); assert.equal(l.denunciasNovas, 6); assert.equal(l.equipasParaRever.length, 1);
  await M.modRever.run({ ...adm, data: { tipo: 'clube', club: 8, acao: 'libertar' } });
  assert.equal((await m.collection('clubes').doc('8').get()).data().oculto, false);
  await M.modRever.run({ ...adm, data: { tipo: 'clube', club: 7, acao: 'banir' } });
  assert.equal((await m.collection('clubes').doc('7').get()).exists, false);
  const t = (await m.collection('treinadores').doc('uT').get()).data(); assert.equal(t.banido, true); assert.equal(t.club, -1);
  assert.equal((await m.collection('denuncias').where('estado', '==', 'nova').get()).size, 0);
  await M.modRever.run({ ...adm, data: { tipo: 'equipa', uid: 'uR', acao: 'recusar' } });
  assert.equal((await m.collection('tjorevisao').doc('uR').get()).data().estado, 'recusada');
  assert.equal((await m.collection('treinadores').doc('uR').get()).data().banido, true);
  await assert.rejects(() => M.modRever.run({ ...adm, data: { tipo: 'clube', club: 8, acao: 'apagar' } }), /Ação inválida/);
});

test('M9: modRever recusa clube em falta, texto ou fora do intervalo (nunca assume o clube 0)', async () => {
  await m.collection('clubes').doc('0').set({ uid: 'uZero', nome: 'Zero' });
  for (const club of [undefined, '', '0', null, -1, 730, 1.5]) {
    await assert.rejects(() => M.modRever.run({ ...adm, data: { tipo: 'clube', club, acao: 'banir' } }), /Clube inválido/, String(club));
  }
  assert.equal((await m.collection('clubes').doc('0').get()).exists, true);
  assert.equal((await m.collection('treinadores').doc('uZero').get()).exists, false);
});

test('M9: denúncias: uma por conta e clube; só contas com mais de 3 dias escondem o clube; alerta uma vez', async () => {
  const fr2 = require('module').createRequire(path.join(__dirname, '../../functions/package.json'));
  const { getAuth } = fr2('firebase-admin/auth'), Mu = require('../../functions/mundo.js');
  const velho = new Date(Date.now() - 10 * 86400e3).toUTCString();
  await getAuth().importUsers(['d1', 'd2', 'd3'].map((uid) => ({ uid, metadata: { creationTime: velho, lastSignInTime: velho } })));
  await getAuth().importUsers(['n1', 'n2', 'n3'].map((uid) => ({ uid })));
  await m.collection('clubes').doc('50').set({ uid: 'alvo50', nome: 'Alvo' }); await m.collection('clubes').doc('51').set({ uid: 'alvo51', nome: 'Alvo2' });
  const G = { firebase: { sign_in_provider: 'google.com' } }, den = (uid, club) => Mu.mundoDenunciar.run({ auth: { uid, token: G }, data: { club, motivo: 'nome' } });
  for (const u of ['n1', 'n2', 'n3']) await den(u, 50);
  assert.equal((await m.collection('clubes').doc('50').get()).data().oculto, undefined, '3 contas novas não escondem');
  assert.equal((await den('n1', 50)).repetida, true, 'a mesma conta não repete');
  for (const u of ['d1', 'd2']) await den(u, 51);
  assert.equal((await m.collection('clubes').doc('51').get()).data().oculto, undefined);
  await den('d3', 51);
  const c51 = (await m.collection('clubes').doc('51').get()).data(); assert.equal(c51.oculto, true); assert.equal(c51.alertado, true);
});
