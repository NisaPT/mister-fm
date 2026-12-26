// v233: dilemas com prazo (motor). node tools/v233-dilemas.js
const G = require('../functions/motor/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newWorld(); G.mundoAdd('Ana', 300, 1); const S = G.S, hi = S.humans.length - 1, h = S.humans[hi];
ok(!G.dilemaResp(hi, 1, 0).ok, 'sem dilema recusa'); S.week = 1;
let n = 0; for (let i = 0; i < 40 && !h.dil; i++) { S.ritmo2 = 1; G.endWeek(); n++; }
ok(!!h.dil, 'a solo não cria; no Mundo Livre cria dilema ao fim de ' + n + ' jornadas');
const d = h.dil, id = d.id; ok(!G.dilemaResp(hi, id + 1, 0).ok, 'id errado recusa'); ok(!G.dilemaResp(hi, id, 2).ok && !G.dilemaResp(hi, id, 'x').ok && !G.dilemaResp(hi, id, -1).ok, 'opção inválida recusa');
const r = G.dilemaResp(hi, id, 0); ok(r.ok && !h.dil, 'responder fecha o dilema'); ok(!G.dilemaResp(hi, id, 0).ok, 'não responde duas vezes');
h.dil = { id: 7, k: 'tit', p: -5, n: 'X', wl: 1 }; const m0 = h.msgs.length; G.endWeek(); ok(!h.dil || h.dil.id !== 7, 'dilema sem resposta expira'); ok(h.msgs.length > m0, 'há mensagem');
h.dil = { id: 8, k: 'constructor', p: null, n: 'X', wl: 1 }; let thr = false; try { G.endWeek(); } catch (e) { thr = true; } ok(!thr, 'estado estranho não rebenta');
console.log(bad ? 'FALHOU' : 'PASSOU'); process.exit(bad ? 1 : 0);
