// Testes das regras do registo de erros (v372). Correr: cd tests/rules && npm ci && npm test
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const { doc, setDoc, getDoc, updateDoc, deleteDoc, serverTimestamp } = require('firebase/firestore');
const { test, before, after, beforeEach } = require('node:test');
const fs = require('fs'), path = require('path');
let env;
const ctx = (uid) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'google.com' } }).firestore();
const anon = (uid) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const hoje = () => { const d = new Date(); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
const fb = (n, extra) => Object.assign({ dia: hoje(), n, k: 'bug', m: 'O botão não responde', t: serverTimestamp(), v: 'v372', e: 'home', w: '844x390' }, extra || {});
const id = (uid, n, dia) => 'feedback/' + uid + '_' + (dia || hoje()) + '_' + n;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-mister', firestore: { rules: fs.readFileSync(path.join(__dirname, '../../firestore.rules'), 'utf8'), host: '127.0.0.1', port: Number((process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':')[1]) } }); });
after(async () => { if (env) await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

test('feedback: conta Google cria bug e sugestão, com ou sem versão anexada', async () => {
  await assertSucceeds(setDoc(doc(ctx('u1'), id('u1', 0)), fb(0)));
  await assertSucceeds(setDoc(doc(ctx('u1'), id('u1', 1)), fb(1, { k: 'sugestao' })));
  const x = fb(2); delete x.v; delete x.e; delete x.w; await assertSucceeds(setDoc(doc(ctx('u1'), id('u1', 2)), x));
});
test('feedback: só 3 por conta e dia e um id não se reescreve', async () => {
  const db = ctx('u1');
  for (let n = 0; n < 3; n++) await assertSucceeds(setDoc(doc(db, id('u1', n)), fb(n)));
  await assertFails(setDoc(doc(db, id('u1', 3)), fb(3)));
  await assertFails(setDoc(doc(db, id('u1', 0)), fb(0)));
});
test('feedback: o id é o da própria conta, de hoje e do mesmo n', async () => {
  await assertFails(setDoc(doc(ctx('u1'), id('u2', 0)), fb(0)));
  await assertFails(setDoc(doc(ctx('u1'), id('u1', 1)), fb(0)));
  await assertFails(setDoc(doc(ctx('u1'), id('u1', 0, 20200101)), fb(0, { dia: 20200101 })));
  await assertFails(setDoc(doc(ctx('u1'), 'feedback/qualquer'), fb(0)));
});
test('feedback: sem sessão, anónimo ou sem hora do servidor não escreve', async () => {
  await assertFails(setDoc(doc(env.unauthenticatedContext().firestore(), id('u1', 0)), fb(0)));
  await assertFails(setDoc(doc(anon('u1'), id('u1', 0)), fb(0)));
  await assertFails(setDoc(doc(ctx('u1'), id('u1', 0)), fb(0, { t: new Date() })));
});
test('feedback: campos, tipo e tamanhos limitados', async () => {
  const db = ctx('u1');
  await assertFails(setDoc(doc(db, id('u1', 0)), fb(0, { email: 'a@b.pt' })));
  await assertFails(setDoc(doc(db, id('u1', 0)), fb(0, { k: 'outro' })));
  await assertFails(setDoc(doc(db, id('u1', 0)), fb(0, { m: 'x'.repeat(501) })));
  await assertFails(setDoc(doc(db, id('u1', 0)), fb(0, { m: 'abc' })));
  await assertFails(setDoc(doc(db, id('u1', 0)), fb(0, { m: 5 })));
  await assertSucceeds(setDoc(doc(db, id('u1', 0)), fb(0, { m: 'x'.repeat(500) })));
});
test('feedback: ninguém lê, altera ou apaga no cliente', async () => {
  await setDoc(doc(ctx('u1'), id('u1', 0)), fb(0));
  await assertFails(getDoc(doc(ctx('u1'), id('u1', 0))));
  await assertFails(updateDoc(doc(ctx('u1'), id('u1', 0)), { m: 'outro texto' }));
  await assertFails(deleteDoc(doc(ctx('u1'), id('u1', 0))));
});
