// v189: missões de arranque do Mundo Livre (motor, em node). Uso: node tools/v189-missoes.js
const G = require('../functions/motor/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newWorld(); const S = G.S, cl = S.clubs.filter((c) => c.human < 0 && !c.isB);
G.mundoAdd('Novo', cl[0].id, 0); G.mundoAdd('Velho', cl[1].id, 1); S.humans[1].xp = 500; delete S.humans[1].ms; G.mundoMigrar();
const h = S.humans[0], me = S.clubs[h.club], wk = S.week, day = S.day;
const st = () => G.msList(h).map((m) => m.k + (m.done ? '✓' : m.open ? '' : '🔒')).join(' ');
ok(G.msList(S.humans[1]).length === 0, 'quem já tinha nível 4+ não vê missões');
ok(G.msList(h).length === 5 && !G.msList(h)[4].open, 'o novo vê 5 missões; a última só abre depois de contratar (' + st() + ')');
const xp0 = h.xp;
// 2. livre
me.bal = 1e9; const livre = Object.values(S.players).filter((p) => p.club < 0 && !p.yth && p.ca < 90).sort((a, b) => a.ca - b.ca)[0];
const r = G.signFree(0, livre.id, 3000, 2, false);
ok(r.ok && h.ms.free === 1, 'contratar um livre cumpre a missão: ' + (r.txt || '').slice(0, 50));
ok(G.msList(h)[4].open, 'a missão «abrir a Tática» abre');
// 3. olheiro
const reg = G.scoutRegions()[0]; ok(G.scoutSend(0, 0, reg.id, '').ok && h.ms.scout === 1, 'mandar 1 olheiro cumpre a missão');
// 4. instrução individual (sem efeito se for «bal» = apagar)
const pid = G.squad(me.id)[0].id; G.setPI(0, pid, 'bal'); ok(!h.ms.pi, 'voltar ao normal não conta');
G.setPI(0, pid, 'att'); ok(h.ms.pi === 1 || Object.keys(me.tac.pi || {}).length === 0, 'instrução individual cumpre a missão');
// 5. jogo de treino (PR C)
G.treinoAmigavel(0, '2026-12-22'); ok(h.ms.treino === 1, 'jogar 1 jogo de treino cumpre a missão');
const xpT = h.xp - xp0 - G.TR.XP; // o jogo dá +4 XP próprios
// 6. tática
ok(G.msTac(0).ok && h.ms.tac === 1, 'abrir a Tática com o reforço cumpre a missão');
ok(G.msTac(0).ok === false, 'repetir não conta');
ok(G.msList(h).every((m) => m.done), 'todas cumpridas; XP das missões ' + xpT + ' (= ' + G.MS_XP * 4 + ' até aqui)');
ok(h.xp - xp0 === G.MS_XP * 5 + G.TR.XP && !(h.lvAll), 'XP fixo, sem lvAll');
ok(S.week === wk && S.day === day, 'o relógio (S.week/S.day) não mexeu');
// mundoMigrar depois não volta a dar missões nem XP
const x = h.xp; G.mundoMigrar(); ok(h.xp === x, 'migrar de novo não mexe');
process.exit(bad ? 1 : 0);
