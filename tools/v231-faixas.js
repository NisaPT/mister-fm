// v231: faixas em paralelo (motor). node tools/v231-faixas.js
const G = require('../functions/motor/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newWorld(); G.mundoAdd('Ana', 300, 1); const S = G.S, hi = S.humans.length - 1, h = S.humans[hi];
ok(!G.faixaIniciar(hi, 'tr').ok, 'fora do Mundo Livre recusa'); S.ritmo2 = 1;
ok(!G.faixaIniciar(hi, 'xx').ok, 'tarefa inválida recusa');
ok(G.faixaIniciar(hi, 'tr').ok && !G.faixaIniciar(hi, 'tr').ok, 'não repete a mesma tarefa');
ok(G.faixaIniciar(hi, 'ol').ok && !G.faixaIniciar(hi, 'mo').ok && h.fx.length === 2, 'máx. 2 faixas');
ok(G.faixaCancelar(hi, 1).ok && h.fx.length === 1 && !G.faixaCancelar(hi, 5).ok, 'cancelar');
G.faixaIniciar(hi, 'ol'); const m0 = h.msgs.length; S.week = 1; G.endWeek();
ok(h.fx.length === 1 && h.fx[0].k === 'ol' && h.fx[0].wl === 1, '1 jornada: treino acaba, olheiros faltam 1');
G.endWeek(); ok(h.fx.length === 0 && h.msgs.length > m0, 'olheiros acabam e há mensagem');
console.log(bad ? 'FALHOU' : 'PASSOU'); process.exit(bad ? 1 : 0);
