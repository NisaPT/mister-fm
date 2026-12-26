// Testes do Torneio Jovem ao vivo (parte pura, sem Firestore). Correr: node --test tests/torneio/vivo.test.js
const test = require('node:test'), assert = require('node:assert');
const C = require('../../functions/torneio-vivo-core.js');
const G = require('../../functions/motor/engine.js'); // mundo «real» (só para a fotografia e para aplicar pontos)
const caminho = require.resolve('../../functions/motor/engine.js'); delete require.cache[caminho];
const B = require('../../functions/motor/engine.js'); // 2.ª instância do motor: a «bancada» onde os jogos se refazem (no servidor também é uma instância à parte)
const DIA = '2026-12-23';
function mundo() {
  G.seedRnd('teste-mundo'); G.newWorld(); G.seedRnd(null);
  const cl = G.S.clubs.filter((c) => !c.isB && c.human < 0).sort((a, b) => G.juniors(b.id).length - G.juniors(a.id).length)[0];
  G.mundoAdd('Ana', cl.id, 1);
  const h = G.S.humans.findIndex((x) => x.club === cl.id);
  const J = G.juniors(cl.id); let nid = 900000; // o mundo novo só tem 7 jovens por clube: juntam-se 5 para haver banco
  for (let i = 0; i < 5; i++) { const q = JSON.parse(JSON.stringify(J[i % J.length])); q.id = nid++; G.S.players[q.id] = q; }
  G.buildIndex();
  return h;
}
let sess, hIdx;
test('fotografia: plantel e adversários vêm do servidor', () => {
  hIdx = mundo();
  if (!G.tjInfo(hIdx, DIA).ok) { // garante jovens suficientes
    assert.fail('o clube de teste não tem jovens aptos: ' + JSON.stringify(G.tjInfo(hIdx, DIA)));
  }
  sess = C.fotografar(G, hIdx, DIA, null, 'semente-secreta-1');
  assert.equal(sess.opp.length, 4); assert.ok(Object.keys(sess.jogadores).length >= 14);
  assert.ok(sess.seeds.every((s) => s.startsWith('semente-secreta-1')));
});
test('o jogo é determinista (mesma semente e decisões = mesmos lances)', () => {
  const a = C.vista(B, sess, 0, 400, 0), b = C.vista(B, sess, 0, 400, 0);
  assert.deepEqual(a.lances, b.lances); assert.ok(a.feito); assert.equal(a.min >= 90, true);
});
test('a vista nunca mostra lances do futuro nem o fim antes do tempo', () => {
  const cedo = C.vista(B, sess, 0, 30, 0), tarde = C.vista(B, sess, 0, 400, 0);
  assert.equal(cedo.feito, false); assert.equal(cedo.gf, undefined); assert.equal(cedo.pens, undefined);
  assert.ok(cedo.min <= 31); assert.ok(cedo.lances.length < tarde.lances.length);
  assert.ok(cedo.lances.every((l, i) => JSON.stringify(l) === JSON.stringify(tarde.lances[i])), 'o início é igual: o futuro não muda o passado');
  assert.ok(!('xg' in cedo) && !('rt' in cedo) && !('stats' in cedo));
});
test('decisão válida é aceite; inválida é recusada', () => {
  const v = C.vista(B, sess, 0, 10, 0), M = C.correr(B, sess, 0, 10).M;
  const out = v.onze.filter((x) => x.pos !== 'GK')[0].id, inn = v.banco[0].id;
  assert.equal(C.aplicar(B, M, { t: 'sub', out, in: inn }), true);
  const M2 = C.correr(B, sess, 0, 10).M;
  assert.equal(C.aplicar(B, M2, { t: 'sub', out: 999999, in: inn }), false, 'jogador que não está em campo');
  assert.equal(C.aplicar(B, M2, { t: 'sub', out, in: 999999 }), false, 'jogador que não está no banco');
  assert.equal(C.aplicar(B, M2, { t: 'form', v: '4-4-2' }), false, 'formação de outro formato');
  assert.equal(C.aplicar(B, M2, { t: 'ment', v: 'xx' }), false);
  assert.equal(C.aplicar(B, M2, { t: 'ins', k: 'press', v: 7 }), false);
  assert.equal(C.aplicar(B, M2, { t: 'sub', out: v.onze[0].id, in: v.onze[1].id }), false, 'entra alguém que já está em campo');
});
test('máximo de substituições do formato', () => {
  const nb = B.escFmt().nb; const M = C.correr(B, sess, 0, 10).M; let ok = 0;
  for (let i = 0; i < nb + 3; i++) { const out = M.on[0].filter((x) => x.p && x.p.pos !== 'GK')[0], inn = M.bench[0][0]; if (!out || !inn) break; if (C.aplicar(B, M, { t: 'sub', out: out.p.id, in: inn.id })) ok++; }
  assert.ok(ok <= nb, 'substituições aceites ' + ok + ' > ' + nb);
});
test('as decisões mudam o jogo daí para a frente (e só daí)', () => {
  const base = C.vista(B, sess, 0, 400, 0);
  const s2 = JSON.parse(JSON.stringify(sess)); s2.dec[0] = [{ k: 40, t: 'ment', v: 'att' }];
  const alt = C.vista(B, s2, 0, 400, 0), n = (v) => v.lances.filter((l) => l.m <= 38);
  assert.deepEqual(n(alt), n(base), 'antes da decisão o jogo é igual');
});
test('resultado: pontos 1 a 2 por jovem, só de jogadores que jogaram', () => {
  const M = C.correr(B, sess, 0, 400).M, r = C.resultado(B, M);
  assert.ok(Object.keys(r.pts).length >= B.escFmt().n); Object.values(r.pts).forEach((v) => assert.ok(v === 1 || v === 2));
  Object.keys(r.pts).forEach((id) => assert.equal(sess.jogadores[id].club, sess.club));
});
test('aplicar no motor: tetos de sempre e uma só vez por dia', () => {
  const jogos = [0, 1, 2, 3].map((g) => { const r = C.resultado(B, C.correr(B, sess, g, 400).M); return r; });
  const r1 = G.tjAplicarVivo(hIdx, DIA, jogos); assert.equal(r1.ok, true, JSON.stringify(r1));
  assert.ok(r1.tot <= G.TJ.CLUBE); Object.values(r1.res.g).forEach((v) => assert.ok(v <= G.TJ.DIA));
  const r2 = G.tjAplicarVivo(hIdx, DIA, jogos); assert.equal(r2.ok, false, 'segunda vez no mesmo dia recusada');
  const falso = [{ o: 'x', gf: 99, ga: 0, pts: { 1: 50, 2: 50 } }];
  G.S.humans[hIdx].tj = null; const r3 = G.tjAplicarVivo(hIdx, '2026-12-24', falso); assert.ok(r3.tot === 0, 'jogadores de outro clube ou pontos a mais não contam');
});
