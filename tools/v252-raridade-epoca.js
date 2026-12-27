// v252: a raridade já descoberta não se perde ao passar de época. Uso: node tools/v252-raridade-epoca.js
const G = require('../src/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newGame([{ name: 'T', club: 40, color: 0 }]); const S = G.S, h = S.humans[0];
const known = () => Object.values(S.players).filter(p => G.rarKnown(p, h.club) && !(p.rq)).map(p => p.id);
const s0 = S.season; let guard = 0;
while (S.season === s0 && guard++ < 120) { G.endWeek(); }
const before = known();
// último estado antes da mudança: repete e compara na semana de viragem
const S2 = S.season;
console.log('época', s0, '->', S.season, 'conhecidas depois:', before.length);
// jogadores que já eram conhecidos pelo critério «15 jogos» (hist) e continuam desconhecidos
const lost = Object.values(S.players).filter(p => p.age < 21 && (p.hist || []).some(x => x.ap >= 15) && !G.rarKnown(p, h.club) && p.club >= 0);
console.log('perdidos (15+ jogos numa época anterior, <21 anos, desconhecidos):', lost.length);
ok(lost.length === 0, 'quem teve 15+ jogos continua com a raridade conhecida na época nova');
// o que está por descobrir continua por descobrir
const rq = Object.values(S.players).filter(p => p.rq).length; console.log('por descobrir (rq):', rq);
// save antigo (de antes desta correção): sem rkn/rq62, as raridades perdidas voltam pelo histórico
const old = JSON.parse(JSON.stringify(S)); Object.values(old.players).forEach(p => { delete p.rkn; }); delete old.rq62;
const rvq = Object.values(old.players).filter(p => p.rq).map(p => p.id);
const antes = Object.values(old.players).filter(p => p.age < 21 && (p.hist || []).some(x => x.ap >= 15) && p.club >= 0 && p.club !== h.club).length;
G.load(JSON.stringify(old)); const S3 = G.S, h3 = S3.humans[0];
const lost2 = Object.values(S3.players).filter(p => p.age < 21 && (p.hist || []).some(x => x.ap >= 15) && !G.rarKnown(p, h3.club) && p.club >= 0 && !p.rq);
ok(lost2.length === 0, 'save antigo: recupera ' + antes + ' raridades pelo histórico (15+ jogos), sem inventar nenhuma');
ok(Object.values(S3.players).filter(p => p.rq).length === rvq.length, 'o que está por descobrir (rq) continua por descobrir: ' + rvq.length);
const semHist = Object.values(S3.players).filter(p => p.rkn && p.rus == null && !(p.hist || []).some(x => x.ap >= 15) && (p.tap || 0) < 15);
ok(semHist.length === 0, 'nenhum jogador ficou conhecido sem prova no histórico');
process.exit(bad ? 1 : 0);
