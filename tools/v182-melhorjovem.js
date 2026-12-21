// v182: o Melhor Jovem do torneio Sub-18 é sempre júnior com idade <= 19, e o histórico guarda a idade (node tools/v182-melhorjovem.js)
const G = require('../src/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newGame([{ name: 'T', club: 40, color: 0 }]); const S = G.S, h = S.humans[0], c = S.clubs[h.club]; h.lvAll = true;
// um jogador de 26 anos marcado como júnior (save antigo) com as melhores notas
const jun = G.juniors(c.id); const velho = jun[0]; velho.age = 26; velho.ca = 200;
let n = 0, ages = [], maxA = 0, hist = 0;
for (let w = 0; w < 52 * 2 && n < 6; w++) {
  if (G.ytNow(0, true)) { velho.yg = 9; G.ytQuick(0); }
  (S.ythist || []).slice(hist).forEach((r) => { if (r.mvp) { n++; const p = S.players[r.mvp.pid]; ages.push(r.mvp.a); maxA = Math.max(maxA, r.mvp.a); ok(r.mvp.a <= 19 && (p.id !== velho.id || velho.age <= 19), r.n + ': ' + r.mvp.n + ' (' + r.mvp.a + ' anos)'); } }); hist = (S.ythist || []).length;
  G.endWeek();
}
ok(n >= 3, 'torneios verificados: ' + n); ok(ages.every((a) => a >= 10 && a <= 19), 'idades guardadas no histórico: ' + ages.join(','));
console.log(bad ? 'FALHAS' : 'tudo OK'); process.exit(bad ? 1 : 0);
