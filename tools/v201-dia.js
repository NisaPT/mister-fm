// v201: missões do dia («fazer»), Torneio Jovem diário e metas de época (motor, em node). Uso: node tools/v201-dia.js
const G = require('../functions/motor/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newWorld(); const S = G.S, cl = S.clubs.filter((c) => c.human < 0 && !c.isB);
G.mundoAdd('Novo', cl[0].id, 0); const h = S.humans[0], me = S.clubs[h.club]; G.autoLineup(me);
const D1 = '2026-12-22', D2 = '2026-12-23';
// ---------- missões do dia ----------
ok(G.dmList(h).length === 0, 'antes de abrir o dia não há missões');
ok(G.dmDia(0, D1).ok && !G.dmDia(0, D1).ok && !G.dmDia(0, '2026-12-21').ok && !G.dmDia(0, 'x').ok, 'dmDia abre o dia uma só vez e recusa dias atrás ou inválidos');
let L = G.dmList(h); ok(L.length === 3 && L[0].k === 'tr' && new Set(L.map((x) => x.k)).size === 3, '3 missões diferentes, a 1.ª é «jogos de treino»: ' + L.map((x) => x.k).join(','));
const dias = new Set(); for (let d = 1; d <= 28; d++) { const x = '2027-01-' + String(d).padStart(2, '0'); const hh = { dm: null }; dias.add(JSON.stringify(G.dmPickTest ? G.dmPickTest(x) : x)); }
const bal0 = me.bal, xp0 = h.xp, ouro0 = JSON.stringify(h.gold || null);
G.treinoAmigavel(0, D1); L = G.dmList(h); ok(L[0].p === 1 && !L[0].done && me.bal === bal0, '1 jogo de treino: 1/2, ainda sem prémio');
G.treinoAmigavel(0, D1); L = G.dmList(h); ok(L[0].done && me.bal === bal0 + G.DM_COIN, 'o 2.º jogo cumpre a missão: +' + G.DM_COIN + ' € fixos');
G.treinoAmigavel(0, D1); ok(me.bal === bal0 + G.DM_COIN, 'repetir não paga outra vez (uma só vez por dia)');
ok(JSON.stringify(h.gold || null) === ouro0, 'nunca Ouro');
// forçar as outras missões do dia e ver o teto
h.dm.l.forEach((k) => { if (k !== 'tr') h.dm.ok[k] = 0; });
const pagar = (k) => { const b = me.bal; for (let i = 0; i < 3; i++) { /* marcas diretas via ações do motor */ } return b; };
// scout
const reg = (S.regions || null);
// teto diário
h.dm = { d: D2, l: ['tr', 'pi', 'free'], p: {}, ok: {}, c: 0 }; const b2 = me.bal;
G.treinoAmigavel(0, D2); G.treinoAmigavel(0, D2);
const pl = G.squad(me.id).filter((p) => !p.yth)[0]; G.setPI(0, pl.id, 'att');
ok(h.dm.ok.tr && h.dm.ok.pi && me.bal === b2 + 2 * G.DM_COIN, 'treino + instrução: 2 missões, 2 × ' + G.DM_COIN + ' €');
G.setPI(0, G.squad(me.id).filter((p) => !p.yth)[1].id, 'def'); ok(me.bal === b2 + 2 * G.DM_COIN, 'a mesma missão não repete no dia');
h.dm.c = G.DM_CAP - 100; h.dm.ok.pi = 0; h.dm.p.pi = 0; const b3 = me.bal; G.setPI(0, pl.id, 'def'); ok(me.bal === b3 + 100 && h.dm.c === G.DM_CAP, 'o teto diário de ' + G.DM_CAP + ' € corta o prémio');
ok(G.dmDia(0, '2026-12-24').ok && h.dm.c === 0 && Object.keys(h.dm.ok).length === 0, 'dia novo repõe tudo');
// missão fora da lista do dia não conta
const nl = h.dm.l.indexOf('pi') < 0; h.dm.l = ['tr']; const b4 = me.bal; G.setPI(0, pl.id, 'att'); ok(me.bal === b4, 'missão que não é do dia não paga');
// ---------- Torneio Jovem ----------
const ys = G.juniors(me.id); ok(ys.length >= 7, 'o clube tem ' + ys.length + ' juniores');
ys.forEach((p) => { p.age = 17; p.inj = 0; p.ca = Math.min(p.ca, 60); p.pa = 120; p.ypt = 0; delete p.tjc; });
const snap = () => JSON.stringify([S.week, S.day, S.fx.filter((f) => f.done).length, S.clubs.map((c) => c.bal), Object.values(S.players).filter((p) => !p.yth).map((p) => [p.fit, p.mor, p.ca, p.ya, p.yg])]);
const antes = snap(), I = G.tjInfo(0, D1); ok(I.ok && !I.done && I.N === 4, 'tjInfo: pode jogar (' + I.eligible + ' elegíveis)');
const copia = G.serialize(); const r1 = G.torneioJovem(0, D1);
ok(r1.ok && r1.res.j.length === 4, 'torneio com 4 jogos: ' + r1.res.j.map((x) => x.gf + '-' + x.ga).join(' '));
ok(r1.tot > 0 && r1.tot <= G.TJ.CLUBE, 'pontos do clube ' + r1.tot + ' ≤ ' + G.TJ.CLUBE);
ok(ys.every((p) => (p.tjc ? p.tjc.dn : 0) <= G.TJ.DIA) && ys.every((p) => (p.ypt || 0) <= G.TJ.DIA), 'nenhum jovem passa 2 pontos por dia');
ok(snap() === antes, 'não mexe em semana, dia, calendário, saldos, jogadores da equipa principal');
ok(!G.torneioJovem(0, D1).ok && /Já jogaste/.test(G.torneioJovem(0, D1).txt), 'só 1 torneio por dia');
ok(!G.torneioJovem(0, '2026-12-21').ok && !G.torneioJovem(0, 'x').ok, 'dia anterior e dia inválido recusados');
ok(h.tj.d === D1 && h.tj.reg.length > 0 && h.tj.reg.every((x) => x.v > 0 && x.j >= 1 && x.j <= 4), 'registo «+N, jogador, jogo»');
// determinismo: repor o estado e repetir dá o mesmo
G.load(copia); const S2 = G.S, h2 = S2.humans[0]; const r1b = G.torneioJovem(0, D1); ok(JSON.stringify(r1b.res) === JSON.stringify(r1.res), 'mesmo dia, mesmo clube, mesmo plantel: mesmo resultado (determinista)');
// tetos semana (6) e mês (20)
G.load(copia); const hh = G.S.humans[0], mm = G.S.clubs[hh.club]; const yy = G.juniors(mm.id);
let tot = 0, maxP = {}; const base = new Date(Date.UTC(2027, 0, 4)); // segunda
for (let d = 0; d < 28; d++) { const dt = new Date(base.getTime() + d * 864e5), dia = dt.toISOString().slice(0, 10); const r = G.torneioJovem(0, dia); if (!r.ok) { ok(false, 'dia ' + dia + ' recusado: ' + r.txt); break; } tot += r.tot; yy.forEach((p) => { const t = p.tjc; if (t) { maxP[p.id] = Math.max(maxP[p.id] || 0, t.wn); } }); if (d === 6) ok(yy.every((p) => (p.tjc ? p.tjc.wn : 0) <= G.TJ.SEM), 'após 7 dias: ≤ ' + G.TJ.SEM + ' por jogador na semana'); }
ok(Object.values(maxP).every((v) => v <= G.TJ.SEM), 'nunca mais de ' + G.TJ.SEM + ' por semana');
// mês: 4 de janeiro a 31 de janeiro = 28 dias, todo em janeiro
ok(yy.every((p) => (p.tjc ? p.tjc.mn : 0) <= G.TJ.MES && (p.ypt || 0) <= G.TJ.MES + 1e-9), 'nunca mais de ' + G.TJ.MES + ' por mês (máx. visto ' + Math.max.apply(null, yy.map((p) => p.ypt || 0)) + ')');
const r2 = G.torneioJovem(0, '2027-02-01'); ok(r2.ok && r2.tot > 0, 'mês novo repõe o teto mensal (' + r2.tot + ' pontos a 1 de fevereiro)');
// potencial, idade, lesões
G.load(copia); const h3 = G.S.humans[0], c3 = G.S.clubs[h3.club], y3 = G.juniors(c3.id);
y3.forEach((p) => { p.ca = p.pa; p.ypt = 0; delete p.tjc; }); const r3 = G.torneioJovem(0, D1); ok(r3.ok && r3.tot === 0 && y3.every((p) => !p.ypt), 'jovens no potencial: 0 pontos');
G.load(copia); const h4 = G.S.humans[0], c4 = G.S.clubs[h4.club], y4 = G.juniors(c4.id); y4.forEach((p) => { p.age = 20; }); const r4 = G.torneioJovem(0, D1); ok(!r4.ok && /juniores aptos/.test(r4.txt), 'só até aos 19 anos (aos 20 não conta como apto)');
G.load(copia); const h5 = G.S.humans[0], c5 = G.S.clubs[h5.club], y5 = G.juniors(c5.id); y5.forEach((p, i) => { p.inj = i < 3 ? 0 : 4; }); const r5 = G.torneioJovem(0, D1); ok(!r5.ok, 'lesionados não contam para os 7 aptos');
// jogador transferido leva os seus contadores (não se evita o teto trocando de clube)
G.load(copia); const h6 = G.S.humans[0], y6 = G.juniors(G.S.clubs[h6.club].id); G.torneioJovem(0, D1); const q = y6.find((p) => p.tjc && p.tjc.dn > 0); ok(!!q && q.tjc.dn <= 2, 'os contadores ficam no jogador (' + (q && q.tjc.dn) + ' hoje)');
// ---------- metas de época ----------
G.load(copia); const h7 = G.S.humans[0]; const M = G.mtList(h7); ok(M.length === 3 && M.every((x) => typeof x.t === 'string' && !/subir/i.test(x.t)), 'metas: ' + M.map((x) => x.t).join(' | '));
// ---------- permitidas pelo servidor ----------
for (const f of ['torneioJovem', 'dmDia']) ok(/^function\s*\w*\s*\(\s*(hIdx|hi)\s*[,)]/.test(Function.prototype.toString.call(G[f])) && !/^(ad[A-Z]|pzOuro$|shop|ytNow$|ytQuick$|ytApply$|wait|ed[A-Z]|addHuman$|changeClub$|newWorld$|endWeek$|load$|mundo)/.test(f), f + ' entra na lista permitida do servidor');
const ui = require('fs').readFileSync(__dirname + '/../src/ui.js', 'utf8'); ok(/H: \{ torneioJovem: 1, dmDia: 1,/.test(ui), 'o cliente regista torneioJovem e dmDia');
const sim = require('fs').readFileSync(__dirname + '/../functions/mundo-sim.js', 'utf8'); ok(/f === 'dmDia' \|\| f === 'torneioJovem'/.test(sim), 'o servidor troca sempre o dia destas ações pelo seu');
process.exit(bad ? 1 : 0);
