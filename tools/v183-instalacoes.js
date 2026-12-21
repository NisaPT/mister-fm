// v183: mundo novo com todas as instalações a nível 1; saves antigos não mudam (node tools/v183-instalacoes.js)
const G = require('../src/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newGame([{ name: 'T', club: 40, color: 0 }]); const S = G.S, K = ['sl', 'tr', 'ac', 'md', 'sc', 'mk'];
ok(S.fac1 === 1, 'mundo novo marcado (fac1)');
ok(S.clubs.every((c) => c.ac === 1 && c.sc === 1), 'todos os ' + S.clubs.length + ' clubes com Academia e Olheiros a 1');
S.clubs.forEach((c) => G.facUpgrade && 0);
const h = S.humans[0], c = S.clubs[h.club];
let all1 = true; S.clubs.forEach((x) => K.forEach((k) => { if ((x[k] == null ? 1 : x[k]) !== 1) all1 = false; }));
ok(all1, 'nenhuma instalação acima de 1 (as ainda não criadas valem 1)');
G.facUpgrade(0, 'tr'); c.bal = 1e9; const r = G.facUpgrade(0, 'sl'); ok(r.ok, 'melhorar continua a funcionar'); 
for (let w = 0; w < 30; w++) G.endWeek();
let ai = true; S.clubs.forEach((x) => { if (x.human < 0) { G.facIndex ? 0 : 0; K.forEach((k) => { if ((x[k] || 1) !== 1) ai = false; }); } });
ok(ai, 'clubes IA continuam a 1 passadas 30 semanas');
const txt = G.serialize(); G.load(txt); ok(G.S.fac1 === 1 && G.S.clubs[40].ac === 1, 'grava e carrega mantém a marca');
// save antigo: sem marca, as instalações guardadas ficam como estão
const old = JSON.parse(txt); delete old.fac1; old.clubs.forEach((x) => { x.ac = 9; }); G.load(JSON.stringify(old));
ok(G.S.fac1 == null && G.S.clubs[40].ac === 9, 'save antigo sem marca: academia guardada (9) não é mexida');
console.log(bad ? 'FALHAS' : 'tudo OK'); process.exit(bad ? 1 : 0);
