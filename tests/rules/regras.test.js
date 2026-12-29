// Testes das regras do Firestore (firestore.rules) no emulador. Correr: cd tests/rules && npm ci && npm test
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const { doc, setDoc, getDoc, updateDoc, deleteDoc, collection, getDocs } = require('firebase/firestore');
const { test, before, after, beforeEach } = require('node:test');
const fs = require('fs'), path = require('path');

let env;
const G = { firebase: { sign_in_provider: 'google.com' } };
const ctx = (uid) => env.authenticatedContext(uid, G).firestore();
const anon = (uid) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const sala = (host, extra) => Object.assign({ code: 'ABCDE', host, uids: [host], g: 1700000000000, n: 1, slots: [{ name: 'A', uid: host }, { name: 'B', uid: null }], upd: 1, by: host }, extra || {});
const parte = { d: 'x'.repeat(100) };

before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-mister', firestore: { rules: fs.readFileSync(path.join(__dirname, '../../firestore.rules'), 'utf8'), host: '127.0.0.1', port: Number((process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':')[1]) } });
});
after(async () => { if (env) await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

// ---------- salas ----------
test('A3: partes não se gravam em sala inexistente', async () => {
  await assertFails(setDoc(doc(ctx('u1'), 'rooms/ZZZZZ/c/1700000000000_0'), parte));
  await assertFails(setDoc(doc(ctx('u1'), 'rooms/ZZZZZ/c/lixo'), parte));
});
test('A3: anfitrião cria a sala e depois as partes', async () => {
  const db = ctx('host');
  await assertSucceeds(setDoc(doc(db, 'rooms/ABCDE'), sala('host')));
  await assertSucceeds(setDoc(doc(db, 'rooms/ABCDE/c/1700000000000_0'), parte));
});
test('A3: ids das partes têm de ter o formato {g}_{k} e só o campo d', async () => {
  const db = ctx('host'); await setDoc(doc(db, 'rooms/ABCDE'), sala('host'));
  await assertFails(setDoc(doc(db, 'rooms/ABCDE/c/qualquer-coisa'), parte));
  await assertFails(setDoc(doc(db, 'rooms/ABCDE/c/1700000000000_0'), { d: 'x', extra: 1 }));
  await assertFails(setDoc(doc(db, 'rooms/ABCDE/c/1700000000000_0'), { d: 'x'.repeat(250001) }));
});
test('A3: quem não é membro não escreve partes', async () => {
  await env.withSecurityRulesDisabled(async (c) => setDoc(doc(c.firestore(), 'rooms/ABCDE'), sala('host')));
  await assertFails(setDoc(doc(ctx('intruso'), 'rooms/ABCDE/c/1700000000000_0'), parte));
  await assertFails(deleteDoc(doc(ctx('intruso'), 'rooms/ABCDE/c/1700000000000_0')));
});
test('A3: o código da sala tem de ser A-Z/0-9 com 5 a 8 caracteres', async () => {
  const db = ctx('host');
  await assertFails(setDoc(doc(db, 'rooms/abc'), sala('host')));
  await assertFails(setDoc(doc(db, 'rooms/AB'), sala('host')));
  await assertFails(setDoc(doc(db, 'rooms/ABCDEFGHI'), sala('host')));
  await assertSucceeds(setDoc(doc(db, 'rooms/ABCDEF'), sala('host')));
});
test('salas: sem sessão ou anónimo não cria; listar é proibido; não se cria sala em nome de outro', async () => {
  await assertFails(setDoc(doc(env.unauthenticatedContext().firestore(), 'rooms/ABCDE'), sala('host')));
  await assertFails(setDoc(doc(anon('host'), 'rooms/ABCDE'), sala('host')));
  await assertFails(setDoc(doc(ctx('outro'), 'rooms/ABCDE'), sala('host')));
  await assertFails(getDocs(collection(ctx('host'), 'rooms')));
  await assertFails(getDocs(collection(ctx('host'), 'rooms/ABCDE/c')));
});
test('salas: só membros alteram; quem se junta só acrescenta o próprio uid', async () => {
  await env.withSecurityRulesDisabled(async (c) => setDoc(doc(c.firestore(), 'rooms/ABCDE'), sala('host')));
  await assertFails(updateDoc(doc(ctx('intruso'), 'rooms/ABCDE'), { uids: ['host', 'intruso', 'outro'] }));
  await assertSucceeds(updateDoc(doc(ctx('novo'), 'rooms/ABCDE'), { uids: ['host', 'novo'] }));
  await assertFails(deleteDoc(doc(ctx('novo'), 'rooms/ABCDE')));
  await assertSucceeds(deleteDoc(doc(ctx('host'), 'rooms/ABCDE')));
});
test('salas: avisos (tok) e torneio (w) só de membros, e tok só com o próprio uid', async () => {
  await env.withSecurityRulesDisabled(async (c) => setDoc(doc(c.firestore(), 'rooms/ABCDE'), sala('host')));
  await assertSucceeds(setDoc(doc(ctx('host'), 'rooms/ABCDE/tok/0'), { t: 'x', uid: 'host', upd: 1 }));
  await assertFails(setDoc(doc(ctx('host'), 'rooms/ABCDE/tok/1'), { t: 'x', uid: 'outro', upd: 1 }));
  await assertFails(setDoc(doc(ctx('intruso'), 'rooms/ABCDE/tok/2'), { t: 'x', uid: 'intruso', upd: 1 }));
  await assertSucceeds(setDoc(doc(ctx('host'), 'rooms/ABCDE/w/0'), { pts: {} }));
  await assertFails(setDoc(doc(ctx('intruso'), 'rooms/ABCDE/w/0'), { pts: {} }));
  await assertFails(setDoc(doc(ctx('host'), 'rooms/ABCDE/w/qualquer'), { pts: {} })); // M6: id é o lugar (0 a 3)
  await assertFails(setDoc(doc(ctx('host'), 'rooms/NAOEXI/w/0'), { pts: {} }));
});

// ---------- gravações pessoais ----------
test('A3: gravações só em data/users/{uid}/saves/m|c/{id}', async () => {
  const db = ctx('u1');
  await assertSucceeds(setDoc(doc(db, 'data/users/u1/saves/m/jogo1'), { id: 'jogo1', n: 1, g: 1 }));
  await assertSucceeds(setDoc(doc(db, 'data/users/u1/saves/c/jogo1_1700000000000_0'), parte));
  await assertSucceeds(getDoc(doc(db, 'data/users/u1/saves/m/jogo1')));
  await assertSucceeds(setDoc(doc(db, 'data/users/u1/saves/m/jogo2'), { id: 'jogo2', title: 'Ana', label: 'Época 3', when: 1, n: 2, g: 1700000000000, rev: 4, dev: 'abc' }));
  await assertFails(setDoc(doc(db, 'data/users/u1/saves/m/jogo3'), { id: 'jogo3', lixo: 'x'.repeat(900000) })); // M6: campo desconhecido
  await assertFails(setDoc(doc(db, 'data/users/u1/saves/m/jogo3'), { id: 'jogo3', title: 'x'.repeat(301) }));
  await assertFails(setDoc(doc(db, 'data/users/u1/qualquer'), { a: 1 }));
  await assertFails(setDoc(doc(db, 'data/users/u1/saves/x/y'), { a: 1 }));
  await assertFails(setDoc(doc(db, 'data/users/u1/saves/c/' + 'a'.repeat(121)), parte));
  await assertFails(setDoc(doc(db, 'data/users/u1/saves/c/ok'), { d: 'x'.repeat(250001) }));
  await assertFails(setDoc(doc(db, 'data/users/u1/saves/c/ok'), { d: 'x', outro: 'y' }));
});
test('gravações pessoais: nunca de outra conta nem sem sessão a sério', async () => {
  await assertFails(setDoc(doc(ctx('u2'), 'data/users/u1/saves/m/jogo1'), { id: 'jogo1' }));
  await assertFails(getDoc(doc(ctx('u2'), 'data/users/u1/saves/m/jogo1')));
  await assertFails(setDoc(doc(anon('u1'), 'data/users/u1/saves/m/jogo1'), { id: 'jogo1' }));
  await assertFails(setDoc(doc(env.unauthenticatedContext().firestore(), 'data/users/u1/saves/m/jogo1'), { id: 'jogo1' }));
});

// ---------- só servidor ----------
test('Ouro, bónus, denúncias e Mundo Livre: o cliente nunca escreve', async () => {
  const db = ctx('u1');
  for (const p of ['wallets/u1', 'wallets/u1/ledger/a', 'bonus/u1', 'bonus_aparelhos/h', 'bonus_revisao/u1', 'mundo/w1', 'mundo/w1/clubes/1', 'mundo/w1/treinadores/u1', 'mundo/w1/estado/a', 'mundo/w1/publico/a', 'mundo/w1/privado/u1', 'mundo/w1/classificacao/a', 'mundo/w1/historico/1', 'mundo/w1/denuncias/a', 'mundo/w1/reservas/1', 'mundo/w1/jogos/u1_1_0', 'denuncias_salas/a', 'compras/a', 'anuncios/u1'])
    await assertFails(setDoc(doc(db, p), { gold: 99999 }));
});
test('Ouro: o dono lê a carteira, os outros não', async () => {
  await env.withSecurityRulesDisabled(async (c) => setDoc(doc(c.firestore(), 'wallets/u1'), { gold: 5 }));
  await assertSucceeds(getDoc(doc(ctx('u1'), 'wallets/u1')));
  await assertFails(getDoc(doc(ctx('u2'), 'wallets/u1')));
});
test('denúncias de nomes e estado do mundo: nem leitura pelo cliente', async () => {
  await assertFails(getDoc(doc(ctx('u1'), 'denuncias_salas/a')));
  await assertFails(getDoc(doc(ctx('u1'), 'mundo/w1/estado/a')));
  await assertFails(getDoc(doc(ctx('u1'), 'mundo/w1/reservas/1')));
  await assertFails(getDoc(doc(ctx('u1'), 'mundo/w1/privado/outro')));
});

test('v199: relato do jogo só o dono lê, um a um, e ninguém lista', async () => {
  await env.withSecurityRulesDisabled(async (c) => setDoc(doc(c.firestore(), 'mundo/w1/jogos/u1_1_0'), { uid: 'u1', tick: 1, l: [] }));
  await assertSucceeds(getDoc(doc(ctx('u1'), 'mundo/w1/jogos/u1_1_0')));
  await assertFails(getDoc(doc(ctx('u2'), 'mundo/w1/jogos/u1_1_0')));
  await assertFails(getDocs(collection(ctx('u1'), 'mundo/w1/jogos')));
});

test('M3: quem se junta só mexe em uids e slots, não noutros campos da sala', async () => {
  await env.withSecurityRulesDisabled(async (c) => setDoc(doc(c.firestore(), 'rooms/ABCDEF'), sala('host')));
  await assertFails(updateDoc(doc(ctx('novo'), 'rooms/ABCDEF'), { uids: ['host', 'novo'], g: 5 }));
  await assertFails(updateDoc(doc(ctx('novo'), 'rooms/ABCDEF'), { uids: ['host', 'novo'], n: 99, turn: 3 }));
  await assertFails(updateDoc(doc(ctx('novo'), 'rooms/ABCDEF'), { uids: ['host', 'novo'], slots: [{ name: 'x', uid: 'novo' }] }));
  await assertSucceeds(updateDoc(doc(ctx('novo'), 'rooms/ABCDEF'), { uids: ['host', 'novo'], slots: [{ name: 'A', uid: 'host' }, { name: 'B', uid: 'novo' }] }));
});
