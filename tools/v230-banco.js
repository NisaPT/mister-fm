// v230: dias bancados (motor). node tools/v230-banco.js
const G = require('../functions/motor/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newWorld(); G.mundoAdd('Ana', 300, 1); const S = G.S; const h = S.humans[S.humans.length - 1], c = S.clubs[h.club], hi = S.humans.indexOf(h);
const K = G.FAC_KEYS.filter(k => c[k] < 10)[0];
ok(!G.bancoDia(hi, K).ok, 'fora do Mundo Livre recusa');
S.ritmo2 = 1; h.bk = 0; ok(!G.bancoDia(hi, K).ok, 'sem saldo recusa');
h.bk = 4; ok(!G.bancoDia(hi, K).ok && h.bk === 4, 'sem obra recusa e não gasta');
c.bal = 1e9; const r0 = G.facUpgrade(hi, K); const p = G.projOf(c, K); ok(!!p, 'obra criada ' + JSON.stringify(r0).slice(0, 60));
if (p) { const w0 = p.wl; const r = G.bancoDia(hi, K); ok(r.ok && h.bk === 3 && Math.abs(w0 - p.wl - 1 / 6) < 1e-6, 'adianta 1/6 de semana, saldo 3'); p.wl = 0.1; const r2 = G.bancoDia(hi, K||'st'); ok(r2.ok && r2.done && !G.projOf(c, 'st'), 'obra acabada'); }
h.bk = 4; S.week = 1; G.endWeek(); ok(h.bk === 4, 'teto 4'); h.bk = 1; G.endWeek(); ok(h.bk === 2, '+1 por jornada');
console.log(bad ? 'FALHOU' : 'PASSOU'); process.exit(bad ? 1 : 0);
