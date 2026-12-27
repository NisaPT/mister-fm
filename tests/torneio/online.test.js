// Testes dos Torneios online (parte pura). Correr: node --test tests/torneio/online.test.js
const test = require('node:test'), assert = require('node:assert');
const C = require('../../functions/torneio-online-core.js');
const H = 3600e3, t0 = Date.parse('2026-12-27T10:00:00Z');
const clubes = []; for (let i = 0; i < 60; i++) clubes.push({ id: i, lg: i < 20 ? 'POR1' : 'POR2', tier: i < 20 ? 1 : 2, human: i === 3 ? 0 : -1 });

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
test('IA: preenche as vagas, sem repetir nem usar humanos, do mesmo escalão primeiro', () => {
  const ia = C.escolherIA(clubes, { lg: 'POR1', tier: 1 }, [5], 25, 's');
  assert.equal(ia.length, 25); assert.equal(new Set(ia).size, 25);
  assert.ok(!ia.includes(5) && !ia.includes(3));
  assert.equal(ia.filter((id) => id < 20).length, 18); // POR1 tem 20 clubes: -1 excluído, -1 humano
  assert.deepEqual(ia, C.escolherIA(clubes, { lg: 'POR1', tier: 1 }, [5], 25, 's')); // determinístico
});
test('campeonato: 14 rondas, cada par joga em casa e fora', () => {
  const ids = [10, 11, 12, 13, 14, 15, 16, 17], r = C.calendarioLiga(ids);
  assert.equal(r.length, 14); r.forEach((j) => { assert.equal(j.length, 4); assert.equal(new Set(j.flat()).size, 8); });
  const vistos = new Set(); r.flat().forEach((p) => vistos.add(p[0] + '>' + p[1])); assert.equal(vistos.size, 56);
});
test('arrancar: 1 real + 7 IA no campeonato; 3 reais + 29 IA na taça', () => {
  const camp = C.arrancar('camp', 'POR1', 1, [{ uid: 'u', club: 3, nome: 'Ana' }], clubes, t0, 'x');
  assert.equal(camp.equipas.length, 8); assert.equal(camp.ia.length, 7); assert.ok(camp.equipas.includes(3)); assert.equal(camp.rondas.length, 14);
  const taca = C.arrancar('taca', 'POR1', 1, [3, 4, 5].map((c) => ({ uid: 'u' + c, club: c, nome: 'T' + c })), clubes, t0, 'y');
  assert.equal(taca.equipas.length, 32); assert.equal(taca.ia.length, 29); assert.equal(taca.rondas[0].length, 16);
});
test('primeira ronda: 21:00 de Lisboa do dia seguinte', () => {
  const ms = C.primeiraRondaMs(t0);
  assert.equal(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ms)), '21:00');
  assert.ok(ms > t0 + 10 * H && ms < t0 + 36 * H);
});
