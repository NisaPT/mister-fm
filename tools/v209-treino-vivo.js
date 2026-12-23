// v209: jogo de treino AO VIVO (motor, em node). Uso: node tools/v209-treino-vivo.js
const G = require('../functions/motor/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newWorld(); const S = G.S, cl = S.clubs.filter((c) => c.human < 0 && !c.isB);
G.mundoAdd('Novo', cl[0].id, 0); const h = S.humans[0], me = S.clubs[h.club]; G.autoLineup(me);
const R = G.treinoRivais(0), antes = G.serialize();
const M = G.treinoLive(0, R[0].id);
ok(M && M.side[0].id === me.id && M.side[1].id === R[0].id, 'cria o jogo: ' + M.side[0].name + ' vs ' + M.side[1].name);
ok(M.on[0].filter((x) => x.p).length === 11 && M.on[1].filter((x) => x.p).length === 11, 'duas equipas com 11');
ok(G.serialize() === antes, 'criar o jogo não mexe no mundo');
ok(G.treinoLive(0, me.id) === null && G.treinoLive(0, 99999) === null, 'adversário inválido recusado');
// jogar com decisões: substituição, formação, mentalidade, instrução
const out = M.on[0].find((x) => x.p && x.slot !== 'GK').p, inn = M.bench[0][0];
let n = 0; while (!M.done && n++ < 400) { M.step(); if (M.pauseReq === 'inj') { M.forceSub(M.injSide, M.injP, M.min); M.injP = null; } M.pauseReq = null; if (M.min === 50 && M.on[0].some((x) => x.p === out)) { ok(M.sub(0, out, inn, M.min), 'substituição aceite'); M.setMent(0, 'att'); M.setForm(0, '4-3-3'); } }
ok(M.done && M.score.length === 2, 'jogo acabou ' + M.score.join('-') + ' em ' + n + ' passos');
ok(G.serialize() === antes, 'depois de jogar tudo (sub, mentalidade, formação): mundo igual byte a byte');
ok(JSON.stringify(me.tac) === JSON.stringify(JSON.parse(antes).clubs ? JSON.parse(antes).clubs[me.id].tac : me.tac), 'tática do clube intacta');
process.exit(bad ? 1 : 0);
