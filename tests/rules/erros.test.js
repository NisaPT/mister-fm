// Testes das regras do registo de erros (v371). Correr: cd tests/rules && npm ci && npm test
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const { doc, setDoc, getDoc, updateDoc, deleteDoc, serverTimestamp } = require('firebase/firestore');
const { test, before, after, beforeEach } = require('node:test');
const fs = require('fs'), path = require('path');
let env;
const ctx = (uid) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'google.com' } }).firestore();
const anon = (uid) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const hoje = () => { const d = new Date(); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
const er = (n, extra) => Object.assign({ dia: hoje(), n, m: 'x is undefined', v: 'v371', t: serverTimestamp(), k: 'erro', o: 'index.html:10:5', s: 'pilha', e: 'home', w: '844x390' }, extra || {});
const id = (uid, n, dia) => 'erros/' + uid + '_' + (dia || hoje()) + '_' + n;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-mister', firestore: { rules: fs.readFileSync(path.join(__dirname, '../../firestore.rules'), 'utf8'), host: '127.0.0.1', port: Number((process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':')[1]) } }); });
after(async () => { if (env) await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

test('erros: conta Google cria o seu registo', async () => { await assertSucceeds(setDoc(doc(ctx('u1'), id('u1', 0)), er(0))); });
test('erros: só 5 por conta e dia (n 0 a 4) e um id não se reescreve', async () => {
  const db = ctx('u1');
  for (let n = 0; n < 5; n++) await assertSucceeds(setDoc(doc(db, id('u1', n)), er(n)));
  await assertFails(setDoc(doc(db, id('u1', 5)), er(5)));
  await assertFails(setDoc(doc(db, id('u1', 0)), er(0)));
});
test('erros: o id tem de ser o da própria conta, do dia de hoje e do mesmo n', async () => {
  await assertFails(setDoc(doc(ctx('u1'), id('u2', 0)), er(0)));
  await assertFails(setDoc(doc(ctx('u1'), id('u1', 1)), er(0)));
  await assertFails(setDoc(doc(ctx('u1'), id('u1', 0, 20200101)), er(0, { dia: 20200101 })));
  await assertFails(setDoc(doc(ctx('u1'), 'erros/qualquer'), er(0)));
});
test('erros: sem sessão, anónimo ou sem hora do servidor não escreve', async () => {
  await assertFails(setDoc(doc(env.unauthenticatedContext().firestore(), id('u1', 0)), er(0)));
  await assertFails(setDoc(doc(anon('u1'), id('u1', 0)), er(0)));
  await assertFails(setDoc(doc(ctx('u1'), id('u1', 0)), er(0, { t: new Date() })));
});
test('erros: campos e tamanhos limitados', async () => {
  const db = ctx('u1');
  await assertFails(setDoc(doc(db, id('u1', 0)), er(0, { email: 'a@b.pt' })));
  await assertFails(setDoc(doc(db, id('u1', 0)), er(0, { m: 'x'.repeat(201) })));
  await assertFails(setDoc(doc(db, id('u1', 0)), er(0, { m: '' })));
  await assertFails(setDoc(doc(db, id('u1', 0)), er(0, { s: 'x'.repeat(601) })));
  await assertFails(setDoc(doc(db, id('u1', 0)), er(0, { m: 5 })));
  const x = er(0); delete x.v; await assertFails(setDoc(doc(db, id('u1', 0)), x));
});
test('erros: ninguém lê, altera ou apaga no cliente', async () => {
  await setDoc(doc(ctx('u1'), id('u1', 0)), er(0));
  await assertFails(getDoc(doc(ctx('u1'), id('u1', 0))));
  await assertFails(updateDoc(doc(ctx('u1'), id('u1', 0)), { m: 'outro' }));
  await assertFails(deleteDoc(doc(ctx('u1'), id('u1', 0))));
});
