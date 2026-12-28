// v268: olheiros da Academia entregam de 3 em 3 meses (node tools/v268-olheiros.js)
const G = require('../src/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newGame([{ name: 'T', club: 40, color: 0 }]); const S = G.S, h = S.humans[0], c = S.clubs[h.club];
c.ac = 12; c.sc = 12; c.bal = 1e9; h.scouts = [{ r: G.scoutRegions()[0].id, f: '', t0: 0 }];
const regs = G.scoutRegions(); h.scouts[0].r = regs[0].id;
const got = []; let guard = 0, bal0 = c.bal;
while (S.week < 50 && guard++ < 60) { const n0 = (h.sreports || []).length; const w = S.week; G.endWeek(); if ((h.sreports || []).length > n0) got.push({ w, n: h.sreports[0].items.length, cost: h.sreports[0].cost }); }
ok(got.length >= 3 && got.map(x => x.w).slice(0, 3).join() === '12,24,36', 'entregas nas semanas 12, 24, 36: ' + got.map(x => x.w));
ok(got.every(x => x.n === 4 * 1), 'cada olheiro traz 4 jovens por entrega: ' + got.map(x => x.n));
ok(got.every(x => x.cost === G.scoutCost(c, regs[0]) * 3), 'despesa = 3 meses de uma vez');
S.week = 1; ok(G.scoutRest() === 11, 'contador scoutRest: ' + G.scoutRest());
S.week = 12; ok(G.scoutRest() === 1, 'semana 12 entrega no fim desta semana (resto ' + G.scoutRest() + ')');
S.ritmo2 = 1; ok(G.scoutPer() === 24, 'Online (2 jornadas/dia): 24');
process.exit(bad ? 1 : 0);
