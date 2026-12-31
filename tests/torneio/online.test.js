// Testes dos Torneios online (v246). Correr: node --test tests/torneio/online.test.js
const test = require('node:test'), assert = require('node:assert');
const C = require('../../functions/torneio-online-core.js');
const J = require('../../functions/torneio-online-jogo.js');
const G = require('../../functions/motor/engine.js');
const H = 3600e3, t0 = Date.parse('2026-12-27T10:00:00Z');
const hora = (ms) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ms));
const OPC = { formacoes: G.FORMATIONS, talentos: G.TAL };
const pool = J.poolIA(G);
const retrato = (id) => J.retratoIA(G, id);
const clone = (o) => JSON.parse(JSON.stringify(o));

test('taça: espera 2 h; arranca às 2 h ou quando está cheia', () => {
  assert.equal(C.decidir({ tipo: 'taca', abreEm: t0, reais: 1 }, t0 + 119 * 60e3).acao, 'esperar');
  assert.equal(C.decidir({ tipo: 'taca', abreEm: t0, reais: 1 }, t0 + 2 * H).porque, 'tempo');
  assert.equal(C.decidir({ tipo: 'taca', abreEm: t0, reais: 32 }, t0 + 1).porque, 'cheio');
});
test('campeonato: espera 6 h; arranca logo com 8 reais', () => {
  assert.equal(C.decidir({ tipo: 'camp', abreEm: t0, reais: 5 }, t0 + 5.9 * H).acao, 'esperar');
  assert.equal(C.decidir({ tipo: 'camp', abreEm: t0, reais: 5 }, t0 + 6 * H).acao, 'arrancar');
  assert.equal(C.decidir({ tipo: 'camp', abreEm: t0, reais: 8 }, t0 + 60e3).porque, 'cheio');
});

test('escalão vem da força da equipa', () => {
  assert.equal(C.escalaoDe(150), 'E1'); assert.equal(C.escalaoDe(100), 'E2'); assert.equal(C.escalaoDe(70), 'E3'); assert.equal(C.escalaoDe(40), 'E4');
});

test('validar: aceita equipas reais do motor, em todos os escalões', () => {
  ['E1', 'E2', 'E3', 'E4'].forEach((e) => {
    const c = pool.filter((p) => p.esc === e)[0], v = C.validar(retrato(c.id), OPC);
    assert.ok(v.ok, e + ': ' + v.erro); assert.equal(v.escalao, e); assert.equal(v.retrato.xi.length, 11);
  });
});
test('validar: recusa batota e lixo', () => {
  const base = retrato(pool.filter((p) => p.esc === 'E2')[0].id), mut = (f) => { const r = clone(base); f(r); return C.validar(r, OPC); };
  assert.ok(C.validar(base, OPC).ok);
  assert.ok(!C.validar(null, OPC).ok);
  assert.ok(!mut((r) => { r.jogadores.forEach((j) => { j.ca = 190; }); }).ok, 'média alta demais');
  assert.ok(!mut((r) => { r.jogadores[0].ca = 250; }).ok, 'ca fora do limite');
  assert.ok(!mut((r) => { r.jogadores[0].ca = '99'; }).ok, 'ca não numérica');
  assert.ok(!mut((r) => { r.jogadores[1].id = r.jogadores[0].id; }).ok, 'id repetido');
  assert.ok(!mut((r) => { r.jogadores[0].pos = 'XX'; }).ok, 'posição inventada');
  assert.ok(!mut((r) => { r.jogadores[0].age = 5; }).ok, 'idade impossível');
  assert.ok(!mut((r) => { r.jogadores.length = 5; }).ok, 'plantel curto');
  assert.ok(!mut((r) => { r.form = 'x-y-z'; }).ok, 'formação inventada');
  assert.ok(!mut((r) => { r.xi = r.xi.slice(0, 10); }).ok, 'onze incompleto');
  assert.ok(!mut((r) => { r.xi[1] = r.xi[0]; }).ok, 'jogador duas vezes no onze');
  assert.ok(!mut((r) => { r.xi[0] = 999999; }).ok, 'jogador fora do plantel no onze');
  const gk = mut((r) => { const slots = G.FORMATIONS[r.form], i = slots.indexOf('GK'); r.xi[i] = r.xi[(i + 1) % 11]; r.xi[(i + 1) % 11] = r.xi[i]; });
  assert.ok(!gk.ok);
});
test('validar: limpa texto, ignora fit/moral/talentos inventados e marca equipas no limite', () => {
  const base = retrato(pool.filter((p) => p.esc === 'E1')[0].id), r = clone(base);
  r.clube = '<b>X</b>\u0000' + 'y'.repeat(60); r.jogadores[0].fit = 5; r.jogadores[0].mor = 1; r.jogadores[0].tal = { naoexiste: 3, dec: 9 };
  const v = C.validar(r, OPC); assert.ok(v.ok);
  assert.ok(!/[<>\u0000]/.test(v.retrato.clube) && v.retrato.clube.length <= 24);
  assert.equal(v.retrato.jogadores[0].fit, 100); assert.equal(v.retrato.jogadores[0].mor, 70);
  assert.ok(!v.retrato.jogadores[0].tal || !('naoexiste' in v.retrato.jogadores[0].tal));
  const forte = clone(base); forte.jogadores.forEach((j) => { j.ca = Math.max(j.ca, 160); j.pa = 170; });
  const w = C.validar(forte, OPC); assert.ok(w.ok && w.revisao, 'média ≥ 158 fica para revisão');
});
test('trocas: convocatória fixa (0 jogadores novos) e sem saltos de qualidade', () => {
  const a = C.validar(retrato(pool.filter((p) => p.esc === 'E3')[0].id), OPC).retrato;
  const novo = (n, sobe) => { const r = clone(a); for (let i = 0; i < n; i++) r.jogadores[20 + i] = Object.assign({}, r.jogadores[20 + i], { id: 800000 + i }); if (sobe) r.jogadores[0].ca += sobe; return r; };
  assert.ok(C.trocaOk(a, novo(0, 0)).ok);
  assert.ok(!C.trocaOk(a, novo(1, 0)).ok);
  assert.ok(!C.trocaOk(a, novo(2, 0)).ok);
  assert.ok(C.trocaOk(a, novo(0, 4)).ok);
  assert.ok(!C.trocaOk(a, novo(0, 5)).ok);
});

test('IA: preenche as vagas sem repetir, do mesmo escalão primeiro e de forma determinística', () => {
  const ia = C.escolherIA(pool, 'E1', 30, 's');
  assert.equal(ia.length, 30); assert.equal(new Set(ia).size, 30);
  const esc = new Map(pool.map((p) => [p.id, p.esc]));
  assert.ok(ia.every((id) => esc.get(id) === 'E1'), 'há 90+ clubes E1, por isso são todos E1');
  assert.deepEqual(ia, C.escolherIA(pool, 'E1', 30, 's'));
  const raro = C.escolherIA([{ id: 1, esc: 'E1' }, { id: 2, esc: 'E2' }, { id: 3, esc: 'E4' }], 'E1', 3, 's'); assert.deepEqual(raro, [1, 2, 3]); // vai alargando ao escalão mais próximo
});

test('calendário: 1 ronda por dia às 21:00 de Lisboa, também na mudança de hora', () => {
  const p = C.primeiraRondaMs(t0); assert.equal(hora(p), '21:00'); assert.ok(p > t0 + 10 * H && p < t0 + 36 * H);
  const v = C.primeiraRondaMs(Date.parse('2027-03-25T12:00:00Z')); // a hora de Lisboa muda a 28 mar 2027
  for (let r = 0; r < 14; r++) { assert.equal(hora(C.rondaEm(v, r)), '21:00', 'ronda ' + r); if (r) { const d = C.rondaEm(v, r) - C.rondaEm(v, r - 1); assert.ok(d >= 23 * H && d <= 25 * H); } }
  assert.equal(C.fechaEm(v, 0), C.rondaEm(v, 0) - 30 * 60e3); assert.equal(hora(C.fechaEm(v, 0)), '20:30');
});
test('campeonato: 14 rondas, cada par joga em casa e fora; tabela', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], r = C.calendarioLiga(ids);
  assert.equal(r.length, 14); r.forEach((j) => { assert.equal(j.length, 4); assert.equal(new Set(j.flat()).size, 8); });
  assert.equal(new Set(r.flat().map((p) => p[0] + '>' + p[1])).size, 56);
  const t = C.tabela(ids, [{ jogos: [['a', 'b']], res: [{ g: [2, 0] }] }, { jogos: [['b', 'c']], res: [{ g: [1, 1] }] }]);
  assert.equal(t[0].e, 'a'); assert.equal(t[0].pts, 3); assert.equal(t.find((x) => x.e === 'b').pts, 1);
});
test('arrancar: reais + IA nas vagas em falta; nada de listas dentro de listas ao gravar', () => {
  const m = (n) => Array.from({ length: n }, (_, i) => ({ uid: 'u' + i, nome: 'T' + i, clube: 'Clube ' + i }));
  const camp = C.arrancar('camp', 'E2', m(1), pool, t0, 'x');
  assert.equal(camp.equipas.length, 8); assert.equal(camp.ia.length, 7); assert.ok(camp.equipas.includes('u:u0')); assert.equal(camp.rondas.length, 14);
  const taca = C.arrancar('taca', 'E3', m(3), pool, t0, 'y');
  assert.equal(taca.equipas.length, 32); assert.equal(taca.ia.length, 29); assert.equal(taca.rondas[0].length, 16);
  const arm = taca.rondas.map(C.dePares); assert.ok(arm.every((R) => Array.isArray(R.j) && R.j.every((x) => typeof x.c === 'string')));
  assert.deepEqual(C.aPares(arm[0]), taca.rondas[0]);
});

// ---- torneio inteiro com o motor (sem Firestore) ----
function edicao(tipo, esc, reais) {
  const ed = C.arrancar(tipo, esc, reais.map((r) => ({ uid: r.uid, nome: r.uid, clube: r.v.retrato.clube })), pool, t0, 'ed_' + tipo);
  const eq = {}; reais.forEach((r) => { eq['u:' + r.uid] = { retrato: r.v.retrato }; });
  ed.ia.forEach((k) => { eq[k] = { retrato: retrato(+k.slice(2)) }; });
  return { E: Object.assign({}, ed, { rondas: ed.rondas.map(C.dePares), jogadas: [], fim: false, elim: {} }), eq };
}
test('taça completa: 5 rondas, 1 campeão, a seguinte só tem vencedores', () => {
  const p = pool.filter((x) => x.esc === 'E2'), reais = [0, 1, 2].map((i) => ({ uid: 'r' + i, v: C.validar(retrato(p[i].id), OPC) }));
  let { E, eq } = edicao('taca', 'E2', reais), fim = false, n = 0;
  while (!fim) {
    const antes = C.aPares(E.rondas[E.ronda]).length, r = J.resolverRonda(G, 'ed', E, eq); n++;
    assert.equal(r.up.jogadas.length, E.ronda + 1);
    E = Object.assign({}, E, r.up); fim = r.fim;
    if (!fim) assert.equal(C.aPares(E.rondas[E.ronda]).length, antes / 2);
    else assert.ok(E.equipas.includes(r.campeao));
  }
  assert.equal(n, 5); assert.equal(Object.keys(E.elim).length, 31);
});
test('campeonato completo: 14 rondas e tabela com 8 equipas', () => {
  const p = pool.filter((x) => x.esc === 'E3'), reais = [0, 1].map((i) => ({ uid: 'r' + i, v: C.validar(retrato(p[i].id), OPC) }));
  let { E, eq } = edicao('camp', 'E3', reais), fim = false, n = 0;
  while (!fim) { const r = J.resolverRonda(G, 'ed', E, eq); n++; assert.ok(Array.isArray(r.cofres) && r.cofres.every((x) => x.uid && x.id && x.why), 'v321: cofres da ronda'); E = Object.assign({}, E, r.up); fim = r.fim; if (fim) assert.equal(r.lugar[r.campeao], 1); }
  assert.equal(n, 14);
  const t = C.tabela(E.equipas, E.jogadas.map(C.aJogada)); assert.equal(t.length, 8); t.forEach((x) => assert.equal(x.j, 14));
});
test('jogo: determinístico; mais forte ganha quase sempre; knockout nunca fica empatado', () => {
  const a = C.validar(retrato(pool.filter((x) => x.esc === 'E1')[0].id), OPC).retrato, b = C.validar(retrato(pool.filter((x) => x.esc === 'E4')[0].id), OPC).retrato;
  assert.deepEqual(J.jogar(G, a, b, 's', false), J.jogar(G, a, b, 's', false));
  let ganhou = 0; for (let i = 0; i < 20; i++) { const r = J.jogar(G, a, b, 'k' + i, true); if (C.vencedor(['a', 'b'], r) === 'a') ganhou++; }
  assert.ok(ganhou >= 18, 'E1 contra E4: ' + ganhou + '/20');
  const a2 = C.validar(retrato(pool.filter((x) => x.esc === 'E1')[1].id), OPC).retrato;
  for (let i = 0; i < 20; i++) assert.ok(C.vencedor(['a', 'b'], J.jogar(G, a, a2, 'e' + i, true)) !== null);
});
test('o motor do servidor não ficou sujo depois de jogar (jogadores de bancada removidos)', () => {
  const antes = Object.keys(G.S.players).length, a = C.validar(retrato(pool.filter((x) => x.esc === 'E2')[0].id), OPC).retrato;
  J.jogar(G, a, a, 'z', false); assert.equal(Object.keys(G.S.players).length, antes);
});

test('teto do escalão: depois de arrancar não se fica mais forte do que a edição (v245 Sofia)', () => {
  assert.ok(C.acimaDoEscalao('E4', 120));   // Elite numa edição Base: recusado
  assert.ok(C.acimaDoEscalao('E3', 95));    // Alto numa edição Médio: recusado
  assert.ok(!C.acimaDoEscalao('E4', 60));   // dentro do escalão
  assert.ok(!C.acimaDoEscalao('E3', 40));   // mais fraco é sempre permitido
  assert.ok(!C.acimaDoEscalao('E1', 172));
});

test('v275: o jogo guarda os golos (quem, minuto) e batem com o resultado', () => {
  const a = retrato(pool[0].id), b = retrato(pool[1].id); let vistos = 0;
  for (let i = 0; i < 6; i++) {
    const r = J.jogar(G, a, b, 'ev' + i, false), g = (r.ev || []).filter((e) => e.t === 'g');
    assert.equal(g.length, r.g[0] + r.g[1]); g.forEach((e) => { assert.ok(e.n && e.m >= 1); vistos++; });
    const j = C.aJogada(C.deJogada([['a', 'b']], [r])); assert.deepEqual(j.res[0].ev, r.ev);
  }
  assert.ok(vistos > 0);
});

test('retratoIA nunca devolve undefined (o Firestore recusa) e o jogo aceita jogadores sem talento', () => {
  const J = require('../../functions/torneio-online-jogo'), G = require('../../functions/motor/engine.js');
  const semUndef = (o, p) => { if (o === undefined) throw new Error('undefined em ' + p); if (o && typeof o === 'object') Object.keys(o).forEach((k) => semUndef(o[k], p + '.' + k)); };
  const pool = J.poolIA(G); let semTal = 0;
  pool.forEach((c) => { const r = J.retratoIA(G, c.id); semUndef(r, 'retrato'); r.jogadores.forEach((j) => { if (!j.tal) semTal++; }); });
  assert.ok(semTal > 0, 'a bancada tem jogadores sem talento');
});

test('v321: cofres da ronda: hat-trick/assistências, goleada só contra IA, só contas reais', () => {
  const C = require('../../functions/torneio-online-core');
  const pares = [['u:A', 'i:1'], ['u:B', 'u:C'], ['i:2', 'u:D'], ['u:E', 'u:F']];
  const res = [{ g: [7, 0], cf: [1, 0] }, { g: [8, 0], cf: [0, 0] }, { g: [0, 6], cf: [0, 2] }, { g: [1, 0], cf: [2, 2] }];
  const o = C.cofresDaRonda(pares, res, 'ed', 0), por = (u) => o.filter((x) => x.uid === u).length;
  assert.strictEqual(por('A'), 2, 'hat-trick + goleada à IA'); assert.strictEqual(por('B'), 0, 'goleada contra conta real não conta'); assert.strictEqual(por('E') + por('F'), 0, 'hat-trick contra conta real não conta (Sofia S1)'); assert.strictEqual(por('D'), 3, '2 hat-tricks + goleada');
  assert.strictEqual(new Set(o.map((x) => x.id)).size, o.length, 'ids únicos');
  assert.strictEqual(C.MAX_TOTAL, 3); assert.strictEqual(C.CF_DIA_MAX, 2); assert.strictEqual(C.GOLEADA, 6);
});
