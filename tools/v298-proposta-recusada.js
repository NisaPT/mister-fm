// v298: proposta recusada antes de a mensagem «chegar» (dias da semana) não aparece depois nas Mensagens. Uso: node tools/v298-proposta-recusada.js
const G = require('../src/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
let achou = 0;
for (let tent = 0; tent < 6 && achou < 3; tent++) {
  G.newGame([{ name: 'T', club: 40, color: 0 }]); const S = G.S, h = S.humans[0];
  for (let i = 0; i < 40 && achou < 3; i++) {
    G.endWeek(); const k = S.season * 100 + S.week;
    const fut = (h.msgs || []).filter(m => m.offer && m.k === k && m.d > 0 && S.offers.some(o => o.id === m.offer && o.st === 'pend' && o.to === h.club && o.by === 'from'));
    if (!fut.length) continue;
    const m = fut[0], oid = m.offer; achou++;
    const r = G.dealRespond(oid, 'reject'); G.setDay(0);
    ok(!h.msgs.some(x => x.offer === oid), 'dia 0: recusei a proposta ' + oid + ' (' + r.txt + ') e a mensagem futura foi retirada');
    G.setDay(5); ok(!h.msgs.some(x => x.offer === oid), 'dia 5: a mensagem não chegou depois');
  }
}
ok(achou > 0, 'encontrei propostas com mensagem futura (' + achou + ')');
process.exit(bad ? 1 : 0);
