// v234: Modo Férias (motor). node tools/v234-ferias.js
const G = require('../functions/motor/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newWorld(); G.mundoAdd('Ana', 300, 1); const S = G.S, hi = S.humans.length - 1, h = S.humans[hi], c = S.clubs[h.club];
ok(!G.feriasLigar(hi, 3, 1).ok, 'fora do Mundo Livre recusa'); S.ritmo2 = 1; S.week = 1;
ok(!G.feriasLigar(hi, 5, 1).ok && !G.feriasLigar(hi, '7; x', 1).ok && !h.fer, 'duração inválida recusa');
ok(G.feriasLigar(hi, 3, 1).ok && h.fer.wl === 6, '3 dias = 6 jornadas');
ok(!G.feriasLigar(hi, 3, 1).ok, 'não liga duas vezes');
const b = S.clubs.find(x => x.human < 0 && x.id !== c.id), pl = G.squad(c.id)[0];
S.offers.push({ id: 99001, pid: pl.id, from: b.id, to: c.id, fee: 1e6, st: 'pend', t: 0 }); const bal = c.bal;
G.endWeek(); const o = S.offers.find(x => x.id === 99001);
ok(o && o.st === 'rej' && pl.club === c.id, 'proposta recusada, jogador fica'); ok(h.fx && h.fx.some(x => x.k === 'tr'), 'treino de recuperação posto nas faixas');
for (let i = 0; i < 5; i++) G.endWeek(); ok(!h.fer, 'acaba ao fim de 6 jornadas'); ok(h.msgs.some(m => /Fim das férias/.test(m.t)), 'mensagem de fim');
ok(!G.feriasLigar(hi, 3, 0).ok && h.ferCd > 0, 'cooldown de 30 dias'); for (let i = 0; i < 60; i++) G.endWeek();
ok(G.feriasLigar(hi, 7, 0).ok, 'volta a poder ligar'); ok(G.feriasParar(hi).ok && !h.fer && !G.feriasParar(hi).ok, 'parar');
h.dil = null; G.feriasLigar(hi, 3, 0) || 0; h.ferCd = 0; G.feriasLigar(hi, 3, 0); h.dil = { id: 5, k: 'tit', p: null, n: 'X', wl: 1 }; G.endWeek(); ok(!h.dil, 'de férias não há dilemas');
console.log(bad ? 'FALHOU' : 'PASSOU'); process.exit(bad ? 1 : 0);
