// M3: duas execuções sobrepostas do tojJogar não podem jogar/gravar a mesma ronda duas vezes nem duplicar troféus. Usa o emulador Firestore.
process.env.GCLOUD_PROJECT = 'demo-mister';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const fr = require('module').createRequire(path.join(__dirname, '../../functions/package.json'));
const { initializeApp, getApps } = fr('firebase-admin/app');
const { getFirestore } = fr('firebase-admin/firestore');
if (!getApps().length) initializeApp({ projectId: 'demo-mister' });
const db = getFirestore();
const C = require('../../functions/torneio-online-core.js');
const J = require('../../functions/torneio-online-jogo.js');
const G = require('../../functions/motor/engine.js');
const T = require('../../functions/torneio-online.js');
const col = (n) => db.doc('mundo/w1').collection(n);
const OPC = { formacoes: G.FORMATIONS, talentos: G.TAL };

test('ronda jogada por duas execuções ao mesmo tempo: uma só gravação por ronda e 1 troféu', async () => {
  const pool = J.poolIA(G), p = pool.filter((x) => x.esc === 'E2');
  const v = C.validar(J.retratoIA(G, p[0].id), OPC), t0 = Date.parse('2026-01-05T10:00:00Z');
  const ed = C.arrancar('taca', 'E2', [{ uid: 'rU', nome: 'rU', clube: v.retrato.clube }], pool, t0, 'ed_x');
  const id = 'ed_x', eRef = col('tjo').doc(id);
  await eRef.set(Object.assign({}, ed, { rondas: ed.rondas.map(C.dePares), jogadas: [], fim: false, elim: {}, nomes: {} }));
  await eRef.collection('equipas').doc('u:rU').set({ retrato: v.retrato, base: v.retrato });
  for (const k of ed.ia) { const r = J.retratoIA(G, +k.slice(2)); await eRef.collection('equipas').doc(k).set({ retrato: r, base: r }); }
  const futuro = Date.now() + 40 * 86400e3;
  await Promise.all([T._jogarEdicao(G, J, id, futuro), T._jogarEdicao(G, J, id, futuro + 777)]);
  const E = (await eRef.get()).data();
  assert.equal(E.fim, true); assert.equal(E.jogadas.length, 5, 'cada ronda gravada uma só vez');
  const pr = (await col('tjopremios').doc('rU').get()).data();
  assert.equal(pr.lista.length, 1, 'troféu não duplicado');
  assert.equal(pr.lista[0].em, C.rondaEm(ed.primeiraEm, 4), 'hora do troféu é determinista');
});

test('M2/M7: revisão de equipa fica numa fila; nomes de jogadores com palavras proibidas são apanhados', async () => {
  const v = { media: 165.2, escalao: 'E1', retrato: { clube: 'Teste' } };
  await T._marcarRevisao('uRev', v, 'inscricao');
  const d = (await col('tjorevisao').doc('uRev').get()).data();
  assert.equal(d.estado, 'pendente'); assert.equal(d.media, 165.2); assert.equal(d.motivo, 'inscricao');
  assert.equal(T._nomeMau({ jogadores: [{ fn: 'João', ln: 'Silva' }] }), false);
  assert.equal(T._nomeMau({ jogadores: [{ fn: 'João', ln: '<b>x</b>' }] }), true);
});

test('M4: passado o tempo total, as ações das contas que faltam não são apagadas (ficam para a jornada seguinte)', async () => {
  const M = require('../../functions/mundo-sim.js');
  await col('acoes').doc('uA').set({ lote: [{ f: 'upgrade', a: [] }] });
  await col('acoes').doc('uB').set({ lote: [{ f: 'upgrade', a: [] }] });
  process.env.MUNDO_ORC_TOTAL_MS = '-1'; // prazo já esgotado (só vale com o emulador ligado)
  await db.doc('mundo/w1/reservas/123').set({ uid: 'uA' });
  const apagar = []; const Gf = { S: { clubs: [], players: [] }, seedRnd() {}, dmDia() {} };
  try { await M._aplicarAcoes(Gf, {}, {}, {}, apagar, 1); } finally { delete process.env.MUNDO_ORC_TOTAL_MS; }
  assert.equal(apagar.filter((r) => r.path.includes('/acoes/')).length, 0, 'nenhum doc de ações marcado para apagar');
  assert.equal(apagar.filter((r) => r.path.includes('/reservas/')).length, 0, 'a reserva da conta adiada mantém-se');
});

test('M4: conta cortada a meio guarda só as ações que faltam; e a conta mais antiga vai primeiro', async () => {
  const M = require('../../functions/mundo-sim.js');
  const { Timestamp } = fr('firebase-admin/firestore');
  for (const n of ['acoes', 'reservas']) for (const d of (await col(n).get()).docs) await d.ref.delete(); // limpa o que o teste anterior deixou
  const lote = [{ f: 'upgrade', a: [] }, { f: 'upgrade', a: [] }, { f: 'upgrade', a: [] }];
  await col('acoes').doc('uNova').set({ lote, em: Timestamp.fromMillis(2000) });
  await col('acoes').doc('uVelha').set({ lote, em: Timestamp.fromMillis(1000) });
  process.env.MUNDO_ORC_CONTA_MS = '-1'; process.env.MUNDO_ORC_TOTAL_MS = '1000000';
  const ordem = []; const apagar = [], resultados = {};
  const Gf = { S: { clubs: [{ id: 0, human: 0 }, { id: 1, human: 0 }], players: [] }, seedRnd(k) { if (k) ordem.push(k.split('|')[0]); }, dmDia() {} };
  try { await M._aplicarAcoes(Gf, { 0: { uid: 'uNova' }, 1: { uid: 'uVelha' } }, resultados, {}, apagar, 1); } finally { delete process.env.MUNDO_ORC_CONTA_MS; delete process.env.MUNDO_ORC_TOTAL_MS; }
  assert.equal(ordem[0], 'uVelha', 'a conta mais antiga é a primeira');
  const a = apagar.filter((r) => r.path.includes('/acoes/'));
  assert.equal(a.length, 2);
  for (const r of a) await r.delete();
  const d = (await col('acoes').doc('uVelha').get());
  assert.ok(d.exists, 'o doc não foi apagado'); assert.equal(d.data().lote.length, 3, 'as ações que faltam mantêm-se');
});
