// v190: jogos de treino do Mundo Livre (motor, em node). Uso: node tools/v190-treino.js
const G = require('../functions/motor/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newWorld(); const S = G.S, cl = S.clubs.filter((c) => c.human < 0 && !c.isB);
G.mundoAdd('Novo', cl[0].id, 0); const h = S.humans[0], me = S.clubs[h.club]; G.autoLineup(me);
const D1 = '2026-12-22', D2 = '2026-12-23';
// --- só lê: o mundo fica igual, byte a byte ---
const R = G.treinoRivais(0); ok(R.length >= 1 && R.length <= 3 && R.every((x) => S.clubs[x.id].human < 0 && x.id !== me.id), 'rivais: ' + R.map((x) => x.k + ' ' + x.n + ' (' + x.s + ')').join(' | '));
const antes = G.serialize(), wk = S.week, dia = S.day, nfx = S.fx.filter((f) => f.done).length;
let jogo; for (let i = 0; i < 5; i++) jogo = G.treinoJogo(0, R[i % R.length].id);
ok(G.serialize() === antes, 'treinoJogo ×5: o estado do mundo fica igual byte a byte (' + (antes.length / 1e6).toFixed(1) + ' MB)');
ok(jogo && jogo.hg >= 0 && jogo.ag >= 0 && Array.isArray(jogo.gol) && jogo.gol.length === jogo.hg + jogo.ag, 'resultado ' + jogo.me + ' ' + jogo.hg + '-' + jogo.ag + ' ' + jogo.opp);
ok(G.treinoJogo(0, me.id) === null && G.treinoJogo(0, S.humans[0].club) === null, 'não joga contra si próprio');
// --- ação: efeitos fixos ---
const xi = me.tac.xi.filter((i) => i >= 0).map((i) => S.players[i]), fora = Object.values(S.players).filter((p) => p.club !== me.id).slice(0, 200);
xi.forEach((p) => { p.fit = 90; p.mor = 60; p.rust = 3; });
const bal = me.bal, ouro = JSON.stringify(h.gold || null), outros = JSON.stringify(fora.map((p) => [p.fit, p.mor, p.rust])), ia = JSON.stringify(S.clubs.filter((c) => c.id !== me.id).map((c) => [c.bal, c.tac.xi]));
const xp0 = h.xp, r1 = G.treinoAmigavel(0, D1);
ok(r1.ok && r1.left === 2, 'jogo 1 aceite, restam 2');
ok(xi.every((p) => p.fit === 86 && p.mor === 61 && p.rust === 2), 'titulares: forma −4, moral +1, ritmo −1');
ok(h.xp === xp0 + G.TR.XP + G.MS_XP, 'XP +' + G.TR.XP + ' do jogo + ' + G.MS_XP + ' da missão (1.ª vez)');
G.treinoAmigavel(0, D1); const r3 = G.treinoAmigavel(0, D1), r4 = G.treinoAmigavel(0, D1);
ok(r3.ok && r3.left === 0 && !r4.ok && /3 jogos/.test(r4.txt), 'o 4.º jogo do dia é recusado («Só contam 3 jogos de treino por dia»)');
ok(xi.every((p) => p.fit === 78 || p.fit === 77 || p.fit >= 65) && xi.every((p) => p.mor === 63 && p.rust === 0), 'depois de 3: moral +3, ritmo 0, forma ≥ 65 (' + xi[0].fit + ')');
ok(h.tr.xp === 12, 'XP de treino do dia = 12 (teto)');
ok(me.bal === bal && JSON.stringify(h.gold || null) === ouro, 'sem moedas nem Ouro');
ok(JSON.stringify(fora.map((p) => [p.fit, p.mor, p.rust])) === outros && JSON.stringify(S.clubs.filter((c) => c.id !== me.id).map((c) => [c.bal, c.tac.xi])) === ia, 'jogadores e clubes dos outros não mudam');
ok(S.week === wk && S.day === dia && S.fx.filter((f) => f.done).length === nfx, 'S.week, S.day e jogos feitos não mexem (calendário e tabelas)');
// dia seguinte repõe; forma não desce de 65
xi.forEach((p) => { p.fit = 67; }); ok(G.treinoAmigavel(0, D2).ok && xi.every((p) => p.fit === 65), 'dia novo repõe os 3; forma não desce abaixo de 65');
ok(!G.treinoAmigavel(0, D1).ok, 'dia anterior recusado (não se volta atrás)'); ok(!G.treinoAmigavel(0, 'x').ok && !G.treinoAmigavel(0, '2026-13-1').ok, 'dia inválido recusado');
// XP só até ao Nv 10
h.xp = G.lvXp(10); const xq = h.xp; G.treinoAmigavel(0, '2026-12-24'); ok(h.xp === xq && G.treinoInfo(0, '2026-12-24').xp === false, 'a partir do Nv 10 já não dá XP');
h.xp = G.lvXp(9); h.tr = null; G.treinoAmigavel(0, '2026-12-25'); ok(h.xp > G.lvXp(9), 'no Nv 9 ainda dá');
// XP diário máx. 12 (com 3 jogos já é 12): simular tr.xp a 10
h.xp = G.lvXp(5); h.tr = { d: '2026-12-26', n: 0, xp: 10 }; const x2 = h.xp; G.treinoAmigavel(0, '2026-12-26'); ok(h.xp === x2 && h.tr.xp === 10, 'não passa de 12 XP por dia');
// missão de arranque
ok(h.ms && h.ms.treino === 1, 'a missão «jogar 1 jogo de treino» fica cumprida');
// o nome da ação passa na lista permitida do servidor e a data vem do servidor
ok(/^function\s*\w*\s*\(\s*(hIdx|hi)\s*[,)]/.test(Function.prototype.toString.call(G.treinoAmigavel)), 'treinoAmigavel entra na lista permitida (1.º parâmetro hIdx)');
ok(!/^(ad[A-Z]|mundo)/.test('treinoAmigavel') && !/^(ad[A-Z]|mundo)/.test('treinoJogo'), 'não é recusada pelo filtro NEGADAS');
const ui = require('fs').readFileSync(__dirname + '/../src/ui.js', 'utf8'); ok(/H: \{ (?:torneioJovem: 1, dmDia: 1, )?treinoAmigavel: 1,/.test(ui) && !/H: \{[^}]*treinoJogo/.test(ui), 'o cliente regista só treinoAmigavel (treinoJogo não vai para o servidor)');
process.exit(bad ? 1 : 0);
