// v181: enviar jogador da equipa principal para a camada jovem (node tools/v181-camada.js)
const G = require('../src/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newGame([{ name: 'T', club: 40, color: 0 }]); const S = G.S, h = S.humans[0], c = S.clubs[h.club];
const sq = () => G.squad(c.id).slice();
const mk = (age) => { const p = sq().filter((x) => !x.trial && x.own < 0).sort((a, b) => a.ca - b.ca)[0]; p.age = age; return p; };
let p = mk(17), pid = p.id; const w0 = p.wage;
h.lvAll = false; h.xp = 0;
ok(!G.youthSendCheck(0, pid).ok && /desbloqueada/.test(G.youthSendCheck(0, pid).txt), 'bloqueado antes de desbloquear a Academia: ' + G.youthSendCheck(0, pid).txt);
h.lvAll = true;
const n0 = sq().length, y0 = G.juniors(c.id).length;
c.tac.xi[0] = pid; c.tac.subs = [pid];
const r = G.youthSend(0, pid);
ok(r.ok, 'enviado: ' + r.txt);
ok(sq().length === n0 - 1 && G.juniors(c.id).length === y0 + 1, 'saiu do plantel e entrou nos Juniores');
ok(p.yth === 1 && p.esc === 3 && !c.tac.xi.includes(pid) && !c.tac.subs.includes(pid), 'jovem, escalão Juniores, fora da formação');
ok(p.wage <= w0, 'salário de camada jovem (' + p.wage + ')');
ok(!G.youthSend(0, pid).ok, 'já está na academia: recusa');
const q = mk(25); ok(/só até aos/.test(G.youthSendCheck(0, q.id).txt), 'com 25 anos: recusa');
const q2 = mk(14); const rr = G.youthSendCheck(0, q2.id); ok(c.ac < 10 ? !rr.ok && /nível 10/.test(rr.txt) : rr.ok, 'com 14 anos: Juvenis só com academia nível 10 (ac ' + c.ac + '): ' + (rr.txt || 'ok'));
c.ac = 10; ok(G.youthSendCheck(0, q2.id).ok, 'academia nível 10: Juvenis abertos');
// plantel mínimo
const rest = sq(); while (G.squad(c.id).length > 16) { const x = G.squad(c.id)[0]; if (x.id === q2.id) { G.squad(c.id).push(G.squad(c.id).shift()); continue; } G.release(x.id); }
ok(!G.youthSendCheck(0, q2.id).ok && /menos de 16/.test(G.youthSendCheck(0, q2.id).txt), 'plantel de 16: recusa');
// volta a subir
S.week = 1; p.age = 17; const up = G.promoteCheck(pid); ok(up.ok, 'pode voltar a subir como Júnior');
console.log(bad ? 'FALHAS' : 'tudo OK'); process.exit(bad ? 1 : 0);
