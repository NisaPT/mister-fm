// v188: arranque do Mundo Livre no nível 4 (motor, em node). Uso: node tools/v188-arranque.js
const G = require('../functions/motor/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newWorld(); const S = G.S, cl = S.clubs.filter((c) => c.human < 0 && !c.isB);
ok(G.mundoAdd('Novo', cl[0].id, 0), 'mundoAdd junta o treinador'); let h = S.humans[0];
ok(G.coachLv(h) === 4 && h.xp === G.lvXp(4), 'entra no nível 4 (xp ' + h.xp + ')');
ok(!h.lvAll && !(h.tz && Object.keys(h.tz).length), 'sem lvAll e sem tutoriais marcados como vistos');
ok(['transfers', 'youth', 'dress'].every((k) => G.featOpen(h, k)) && !G.featOpen(h, 'prep'), 'Mercado, Academia e Balneário abertos; Preparação (Nv 5) fechada');
ok(!(h.lvq && h.lvq.length) && !(h.rwq && h.rwq.length), 'sem cartas de recompensa nem popups de nível');
// migração: abaixo do 4 sobe, acima fica, lvAll fica
G.mundoAdd('Velho', cl[1].id, 1); G.mundoAdd('Forte', cl[2].id, 2); G.mundoAdd('Todos', cl[3].id, 3);
S.humans.slice(1).forEach((x) => delete x.ms); // como quem entrou antes do arranque (sem h.ms)
S.humans[1].xp = 3; S.humans[2].xp = 500; S.humans[3].xp = 0; S.humans[3].lvAll = 1;
const wk = S.week, n = G.mundoMigrar();
ok(n === 1 && G.coachLv(S.humans[1]) === 4, 'migração sobe quem estava abaixo (' + n + ')');
ok(S.humans[2].xp === 500 && S.humans[3].xp === 0, 'não desce nem mexe em quem já tem mais ou lvAll');
ok(G.mundoMigrar() === 0 && S.week === wk, 'repetir não faz nada e o relógio não mexe');
process.exit(bad ? 1 : 0);
