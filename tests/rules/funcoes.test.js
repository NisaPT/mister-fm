// Testes das Cloud Functions de apagar conta e de denúncias de nomes, contra os emuladores Firestore + Auth.
// Correr: cd tests/rules && npm ci && npm test   (o emulador é arrancado por "firebase emulators:exec")
process.env.GCLOUD_PROJECT = 'demo-mister';
const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const fn = (p) => require(path.join(__dirname, '../../functions', p));
const fr = require('module').createRequire(path.join(__dirname, '../../functions/package.json'));
const { initializeApp, getApps } = fr('firebase-admin/app');
const { getFirestore } = fr('firebase-admin/firestore');
const { getAuth } = fr('firebase-admin/auth');
if (!getApps().length) initializeApp({ projectId: 'demo-mister' });
const db = getFirestore(), G = { firebase: { sign_in_provider: 'google.com' } };
const agora = () => Math.floor(Date.now() / 1000);
const sala = (extra) => Object.assign({ host: 'u1', uids: ['u1', 'u2', 'u3'], slots: [{ name: 'Ana', uid: 'u1' }, { name: 'Bruno', uid: 'u2' }, { name: 'Carla', uid: 'u3' }], by: 'u1' }, extra || {});
const limpar = async () => { for (const c of ['rooms', 'denuncias_salas', 'data', 'mundo', 'wallets']) await db.recursiveDelete(db.collection(c)); };

test('M5: apagarConta limpa denúncias, privado, histórico, outros caminhos e anonimiza as salas', async () => {
  await limpar();
  await getAuth().createUser({ uid: 'u2' });
  await db.doc('rooms/SALA1').set(sala());
  await db.doc('rooms/SALA1/tok/1').set({ uid: 'u2', t: 'x' });
  await db.doc('rooms/SALA2').set(sala({ host: 'u1', by: 'u2' })); // o aparelho não a conhece: é encontrada por uids
  await db.doc('denuncias_salas/a').set({ de: 'u2', alvo: 'u3', nome: 'x' });
  await db.doc('denuncias_salas/b').set({ de: 'u3', alvo: 'u2', nome: 'Bruno' });
  await db.doc('denuncias_salas/c').set({ de: 'u3', alvo: 'u1', nome: 'Ana' });
  await db.doc('mundo/w1/treinadores/u2').set({ club: 7, nome: 'Bruno' });
  await db.doc('mundo/w1/clubes/7').set({ uid: 'u2', nome: 'Bruno' });
  await db.doc('mundo/w1/privado/u2').set({ club: 7 });
  await db.doc('mundo/w1/historico/1').set({ epoca: 1, treinadores: [{ club: 7, nome: 'Bruno', club_nome: 'X' }, { club: 8, nome: 'Outro', club_nome: 'Y' }] });
  await db.doc('data/users/u2/saves/m/j1').set({ id: 'j1' });
  await db.doc('data/users/u2/outro').set({ a: 1 });
  await fn('conta').apagarConta.run({ auth: { uid: 'u2', token: { auth_time: agora(), ...G } }, data: { rooms: ['SALA1'] } });
  for (const c of ['SALA1', 'SALA2']) {
    const r = (await db.doc('rooms/' + c).get()).data();
    assert.deepEqual(r.uids, ['u1', 'u3']); assert.equal(r.slots[1].name, 'Treinador 2'); assert.equal(r.slots[1].uid, null); assert.equal(r.slots[0].name, 'Ana');
  }
  assert.equal((await db.doc('rooms/SALA2').get()).data().by, null);
  assert.equal((await db.doc('rooms/SALA1/tok/1').get()).exists, false);
  assert.equal((await db.doc('denuncias_salas/a').get()).exists, false);
  assert.equal((await db.doc('denuncias_salas/b').get()).exists, false);
  assert.equal((await db.doc('denuncias_salas/c').get()).exists, true); // não é desta conta
  assert.equal((await db.doc('mundo/w1/privado/u2').get()).exists, false);
  assert.equal((await db.doc('mundo/w1/clubes/7').get()).exists, false);
  const h = (await db.doc('mundo/w1/historico/1').get()).data().treinadores;
  assert.equal(h[0].nome, 'Treinador'); assert.equal(h[1].nome, 'Outro');
  assert.equal((await db.doc('data/users/u2/saves/m/j1').get()).exists, false);
  assert.equal((await db.doc('data/users/u2/outro').get()).exists, false);
  await assert.rejects(getAuth().getUser('u2'));
});

const den = (uid, slot) => fn('moderacao').denunciarNome.run({ auth: { uid, token: G }, data: { code: 'SALA9', slot } });
test('M2: 2 contas não chegam para trocar o nome; o filtro do servidor sim', async () => {
  await limpar();
  await db.doc('rooms/SALA9').set(sala({ uids: ['u1', 'u2', 'u3', 'u4'], slots: [{ name: 'Ana', uid: 'u1' }, { name: 'Bruno', uid: 'u2' }, { name: 'Carla', uid: 'u3' }, { name: 'Dani', uid: 'u4' }] }));
  assert.equal((await den('u2', 0)).trocado, undefined);
  assert.equal((await den('u3', 0)).trocado, undefined); // 2.ª conta: não troca
  assert.equal((await db.doc('rooms/SALA9').get()).data().slots[0].name, 'Ana');
  const e = (await db.collection('denuncias_salas').get()).docs.map((d) => d.data().estado);
  assert.deepEqual(e, ['para-revisao', 'para-revisao']);
  const { badName } = fn('palavras'); // procura um nome que o filtro apanhe
  const feio = ['merda', 'puta', 'foder', 'caralho', 'fuck', 'shit'].find((w) => badName(w));
  assert.ok(feio, 'o filtro devia apanhar pelo menos uma palavra de teste');
  await db.doc('rooms/SALA9').update({ 'slots': [{ name: feio, uid: 'u1' }, { name: 'Bruno', uid: 'u2' }, { name: 'Carla', uid: 'u3' }, { name: 'Dani', uid: 'u4' }] });
  assert.equal((await den('u4', 0)).trocado, true);
  assert.equal((await db.doc('rooms/SALA9').get()).data().slots[0].name, 'Treinador 1');
});
