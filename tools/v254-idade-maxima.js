// v254: Juniores com 19 anos num clube humano ficam por decidir (subir ou dispensar). Uso: node tools/v254-idade-maxima.js
const G = require('../src/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newGame([{ name: 'T', club: 40, color: 0 }]); const S = G.S, h = S.humans[0], cid = h.club;
const jr = G.juniors(cid); ok(jr.length >= 3, 'há ' + jr.length + ' juniores');
ok(G.ageOuts(cid).length === 0 && G.ageOutNext(0) === null, 'sem 19 anos: ninguém por decidir');
// saves antigos / vários ao mesmo tempo: 3 juniores com 19 anos
const A = jr.slice(0, 3); A.forEach((p, i) => { p.age = 19; p.ca = 60 + i * 10; });
ok(G.ageOuts(cid).length === 3, 'fila com 3');
ok(G.ageOuts(cid)[0] === A[2], 'a fila começa pelo de melhor qualidade (mesma idade)');
// um júnior de 18 e um emprestado não entram
jr[3].age = 18; ok(G.ageOuts(cid).indexOf(jr[3]) < 0, '18 anos não entra');
// subir
const r1 = G.promoteYouth(A[2].id); ok(r1.ok && A[2].club === cid && !A[2].yth, 'subir passa para a equipa principal');
ok(G.ageOuts(cid).length === 2, 'fila a 2');
// dispensar
const bal = S.clubs[cid].bal, t = G.releaseYouth(A[1].id); ok(A[1].club === -1 && S.clubs[cid].bal < bal, 'dispensar liberta e cobra indemnização: ' + t);
ok(G.ageOuts(cid).length === 1 && G.ageOutNext(0) === A[0], 'fila a 1');
// plantel cheio: não dá para subir, mas o popup recebe o motivo
const sq = G.squad(cid); while (G.squad(cid).length < 30) { const f = Object.values(S.players).find(p => !p.yth && p.club >= 0 && p.club !== cid && !G.squad(cid).includes(p)); if (!f) break; G.moveIdx ? G.moveIdx(f, cid, 0) : (f.club = cid); }
const I = G.ageOutInfo(A[0]); console.log('info plantel', G.squad(cid).length, JSON.stringify(I).slice(0, 160));
// fim de época: os 19 anos NÃO saem sozinhos no clube humano
const B = G.juniors(cid).filter(p => p !== A[0]); if (B[0]) { B[0].age = 18; }
const s0 = S.season; let g = 0; while (S.season === s0 && g++ < 200) G.endWeek();
const left = G.ageOuts(cid); ok(left.indexOf(A[0]) >= 0 && A[0].yth && A[0].club === cid, 'quem tinha 19 anos continua à espera depois de mudar de época');
ok(left.length >= 1 && left.every(p => p.age >= 19 && G.escOf(p) === G.JUN), 'fila só com juniores >= 19 (' + left.length + ')');
ok(h.msgs.some(m => /19 anos: decide/.test(m.t)), 'mensagem a avisar');
// save/load mantém a fila
const L = JSON.parse(JSON.stringify(S)); G.load(JSON.stringify(L)); ok(G.ageOuts(G.S.humans[0].club).length === left.length, 'save/load: mesma fila');
// clubes da IA continuam automáticos
const ai = G.S.clubs.filter(c => c.human < 0).every(c => G.juniors(c.id).every(p => p.age < 19)); ok(ai, 'IA: nenhum júnior com 19+ parado');
process.exit(bad ? 1 : 0);
