// v181: enviar jogador da equipa principal para a camada jovem (node tools/v181-camada.js)
const G = require('../src/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newGame([{ name: 'T', club: 40, color: 0 }]); const S = G.S, h = S.humans[0], c = S.clubs[h.club];
const sq = () => G.squad(c.id).slice();
const mk = (age) => { const p = sq().filter((x) => !x.trial && x.own < 0).sort((a, b) => a.ca - b.ca)[0]; p.age = age; p.cy = S.season + 3; p.wage = 4000; return p; };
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
// contrato guardado, espera mínima e indemnização
ok(p.w0 === 4000 && p.cy0 === S.season + 3, 'guarda o contrato da equipa principal (w0, cy0)');
p.age = 17; const w1 = G.promoteCheck(pid); ok(!w1.ok && /espera/.test(w1.txt), 'subir logo a seguir: recusa (' + w1.txt + ')');
const sq16 = G.squad(c.id).length; p.jn -= 5; // passaram 5 semanas
const up = G.promoteCheck(pid); ok(up.ok, 'passadas 4 semanas pode voltar a subir como Júnior');
const bal0 = c.bal; const clone = JSON.parse(JSON.stringify({ w0: p.w0, cy0: p.cy0 }));
const exp = Math.round(4000 * 52 * Math.max(0, p.cy0 - S.season) / 1 * 0.5);
const pr = G.promoteYouth(pid); ok(pr.ok && p.wage === 4000 && p.cy === clone.cy0 && p.w0 == null, 'sobe com o mesmo salário e contrato (sem renovar): ' + p.wage + ' até ' + p.cy);
const sw = G.youthSendCheck(0, pid); ok(!sw.ok && /espera|menos de/.test(sw.txt), 'enviar logo a seguir a subir: recusa (' + sw.txt + ')');
// dispensa de um enviado paga pelo contrato antigo
const z = sq().filter((x) => x.id !== pid && !x.trial && x.own < 0)[0]; z.age = 17; z.cy = S.season + 3; z.wage = 6000; c.ac = 10;
const sentR = G.squad(c.id).length > 16; 
if (sentR) { const rz = G.youthSend(0, z.id); const b1 = c.bal; G.releaseYouth(z.id); ok(rz.ok && Math.abs((b1 - c.bal) - Math.round(6000 * 52 * 3 / (G.RT ? G.RT() : 1) * 0.5)) < 2 || rz.ok && (b1 - c.bal) > 6000 * 8, 'dispensa de um enviado: indemnização pelo contrato antigo (' + rz.txt + ' ' + (b1 - c.bal) + ' > ' + 6000 * 8 + ')'); }
else console.log('(plantel pequeno: teste de dispensa saltado)');
// contrato a acabar: recusa
const y = mk(17); y.cy = S.season + 0.5; ok(!G.youthSendCheck(0, y.id).ok && /acaba nesta época/.test(G.youthSendCheck(0, y.id).txt), 'contrato a acabar: recusa');
// 20 ciclos enviar/subir: nível, XP, objetivo e folha salarial não mudam
{
  G.newGame([{ name: 'T', club: 40, color: 0 }]); const S2 = G.S, h2 = S2.humans[0], c2 = S2.clubs[h2.club]; h2.lvAll = true; c2.ac = 10;
  const q = G.squad(c2.id).filter((x) => !x.trial && x.own < 0)[0]; q.age = 17; q.cy = S2.season + 40; q.wage = 5000; q.grad = 1; q.jn = null; q.listed = true; q.inj = 3;
  const lv0 = G.coachLv ? G.coachLv(h2) : 0, xp0 = h2.xp, wb0 = G.wageBill(c2), inv0 = JSON.stringify(h2.inv || {}), up0 = JSON.stringify(c2.fm || {}), tp = G.S.players[q.id];
  let falhou = null;
  for (let i = 0; i < 20; i++) {
    S2.season += 1; S2.week = 10; q.cy = S2.season + 30; q.age = 17;
    const a = G.youthSend(0, q.id); if (!a.ok) { falhou = 'envio ' + i + ': ' + a.txt; break; }
    S2.week = 20; const b = G.promoteYouth(q.id); if (!b.ok) { falhou = 'subida ' + i + ': ' + b.txt; break; }
    q.wage = 5000;
  }
  ok(!falhou, '20 ciclos enviar/subir sem erros ' + (falhou || ''));
  ok(h2.xp === xp0 && (G.coachLv ? G.coachLv(h2) : 0) === lv0, 'XP e nível do treinador iguais (' + xp0 + ' -> ' + h2.xp + ')');
  ok(G.wageBill(c2) === wb0, 'folha salarial igual (' + wb0 + ' -> ' + G.wageBill(c2) + ')');
  ok(JSON.stringify(h2.inv || {}) === inv0 && JSON.stringify(c2.fm || {}) === up0, 'caixas e objetivo de formação iguais');
  ok(!q.listed && q.inj === 3, 'saiu da lista de transferências; lesão mantém-se');
  // limites por época
  S2.season += 1; S2.week = 5; const s3 = G.squad(c2.id).filter((x) => !x.trial && x.own < 0 && x.id !== q.id).slice(0, 3); s3.forEach((x) => { x.age = 17; x.cy = S2.season + 5; x.jn = null; x.sentS = null; });
  const r3 = s3.map((x) => G.youthSend(0, x.id).ok); ok(r3[0] && r3[1] && !r3[2], 'máximo 2 envios por época: ' + r3.join(','));
  ok(!G.youthSend(0, s3[0].id).ok, 'o mesmo jogador não volta a ser enviado');
}
console.log(bad ? 'FALHAS' : 'tudo OK'); process.exit(bad ? 1 : 0);
