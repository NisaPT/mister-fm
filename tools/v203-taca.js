// v203: Taça do Mundo (onda 2, peça 1). Uso: node tools/v203-taca.js
const G = require('../src/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
function mundo(nh) {
  G.seedRnd('mundo-teste'); G.newWorld(); G.rarCheck(true); const S = G.S; S.rq61 = 1; S.f7 = 1; S.tzm = 1; G.seedRnd('mundo-teste2'); S.ritmo2 = 1; S.rb = 0;
  const livres = S.clubs.filter((c) => c.human < 0 && !c.isB && c.tier >= 4).slice(0, nh); livres.forEach((c, i) => G.mundoAdd('T' + i, c.id, i % 8)); return S;
}
function passo(S, n) { for (let i = 0; i < n; i++) { G.endWeek(); } }
const dinheiro = (S) => S.clubs.filter((c) => c.human >= 0).map((c) => c.bal);
// 1) 6 treinadores: 4 entram (potência de 2), 2 ficam de fora e têm prioridade na edição seguinte
let S = mundo(6); passo(S, 4);
ok(S.tm && S.tm.st === 1 && S.tm.b.length === 4, 'sorteio com 6 treinadores: 4 lugares (' + (S.tm && S.tm.b.length) + ')');
const entra1 = S.tm.b.slice(), fora1 = S.clubs.filter((c) => c.human >= 0 && entra1.indexOf(c.id) < 0).map((c) => c.id);
const b0 = dinheiro(S).reduce((a, b) => a + b, 0);
ok(fora1.length === 2 && fora1.every((id) => S.humans[S.clubs[id].human].msgs.some((m) => /ficaste de fora/.test(m.b || m.body || m.t || JSON.stringify(m)))), 'os 2 de fora foram avisados');
passo(S, 2); // 1.ª ronda
ok(S.tm.st === 1 && S.tm.b.length === 2 && S.tm.res.length === 1 && S.tm.res[0].m.length === 2, '1.ª ronda jogada: 2 meias-finais, ficam 2');
passo(S, 4); // final
ok(S.tm.st === 0 && S.tm.hist.length === 1, 'final jogada, campeão registado: ' + JSON.stringify(S.tm.hist[0]));
const campeao = S.clubs[S.tm.hist[0].w]; ok(campeao.hist.some((x) => x.t === 'Taça do Mundo') && S.humans[campeao.human].trophies.some((x) => x.t === 'Taça do Mundo'), 'troféu na vitrine do clube e do treinador');
// 2) prémios: só moedas fixas e pequenas, nunca Ouro, e o total de uma edição de 4 é 100 + 100 + 150 (meias 2 vencedores + final)
const prem = S.humans.map((h) => h.msgs.filter((m) => /Taça do Mundo/.test(m.t)).map((m) => { const x = /Prémio: <b>([\d\s.,]+)/.exec(m.b || ''); return x ? parseInt(x[1].replace(/\D/g, ''), 10) : 0; }).reduce((a, b) => a + b, 0));
ok(Math.max(...prem) > 0 && Math.max(...prem) <= 100 + 150, 'prémio máximo de um clube na edição ≤ 250 € (' + Math.max(...prem) + ')');
ok(JSON.stringify(S.tm).indexOf('gold') < 0 && S.humans.every((h) => !h.gold), 'sem Ouro');
// 3) quem ficou de fora entra na edição 2
passo(S, 8); ok(S.tm.ed === 2 && fora1.every((id) => S.tm.b.indexOf(id) >= 0), 'edição 2: os 2 que ficaram de fora entram (' + S.tm.b.length + ' lugares)');
// 4) determinismo: dois mundos iguais dão o mesmo campeão
function corre() { const s = mundo(8); passo(s, 4 + 2 + 4 + 4); return JSON.stringify(s.tm.hist) + JSON.stringify(s.tm.res); }
const r1 = corre(), r2 = corre(); ok(r1 === r2, 'determinista: mesma semente, mesmo resultado');
// 5) os jogadores não são tocados (lesões, forma, estatísticas)
S = mundo(4); passo(S, 4); const snap = (s) => JSON.stringify(s.clubs.filter((c) => c.human >= 0).map((c) => Object.values(s.players).filter((p) => p.club === c.id).map((p) => [p.id, p.inj, p.yc, p.ap, p.g])));
const antes = snap(S); const tm0 = JSON.stringify(S.tm); const rs = S.week; // a ronda 1 corre numa jornada normal; comparar com um mundo sem taça
const S2 = mundo(4); S2.tm = { ed: 99, j: 0, st: 0, next: 9999, pl: {}, hist: [] }; passo(S2, 4);
ok(antes === snap(S2), 'a taça não mexe em lesões, cartões, jogos nem golos');
// 6) Modo individual e poucos treinadores: nada acontece
G.newWorld(); const S3 = G.S; passo(S3, 12); ok(!S3.tm, 'sem Mundo Livre (ritmo2): sem taça');
S = mundo(3); passo(S, 12); ok(!S.tm.st && S.tm.ed === 0, 'com 3 treinadores (< 4): à espera');
// 7) treinador que larga o clube a meio: falta de comparência, sem pagar prémio
S = mundo(4); passo(S, 4); const vivos = S.tm.b.slice(); const sai = vivos[0]; G.mundoDrop(sai); const bal0 = S.clubs[vivos[1]].bal; passo(S, 2);
ok(S.tm.b.length === 2 && S.tm.b.indexOf(vivos[1]) >= 0 && S.tm.res[0].m[0][4] === vivos[1], 'o adversário que ficou passa por falta de comparência (' + JSON.stringify(S.tm.res[0].m[0]) + ')');
// 8) tmInfo para o ecrã
S = mundo(4); passo(S, 4); const i0 = G.tmInfo(0); ok(i0 && i0.on && i0.n === 4 && i0.opp && i0.pz === 100, 'tmInfo: ronda ' + (i0 && i0.rn) + ', adversário ' + (i0 && i0.opp) + ', prémio ' + (i0 && i0.pz));
// 9) serialização
const str = G.serialize(); G.load(str); ok(G.S.tm && G.S.tm.st === 1, 'grava e carrega (S.tm)');
// 10) anti-farm (Sofia): jogos da taça entre contas contam em E.hum/E.par; mesma conta ou falta de comparência não contam
{ S = mundo(4); passo(S, 6); const lr = S.tm.lr; ok(lr && lr.j === S.tm.j && lr.m.length === 2, 'T.lr guarda os 2 jogos da ronda');
  const Module = require('module'), ld = Module._load; Module._load = function (r, ...a) { if (r === 'firebase-admin/firestore') return { getFirestore() {}, FieldValue: {}, Timestamp: {} }; if (r === 'firebase-admin/app') return { initializeApp() {}, getApps: () => [1] }; if (r === 'firebase-admin/messaging') return { getMessaging() {} }; if (r.startsWith('firebase-functions')) return { onSchedule: (o, f) => f, onCall: (o, f) => f, HttpsError: class extends Error {} }; return ld.call(this, r, ...a); };
  const sim = require('../functions/mundo-sim.js'); Module._load = ld;
  const dono = {}; S.clubs.filter((c) => c.human >= 0).forEach((c, i) => { dono[c.id] = { uid: 'u' + i }; }); const [x, y] = lr.m[0]; dono[y] = { uid: dono[x].uid }; // mesma conta nos dois lados: não conta
  const est = {}; sim._tacaPares(S.tm && { S: S, tm: 0 } && { S }, dono, est);
  const ids = lr.m[1]; ok(est[dono[ids[0]].uid] && est[dono[ids[0]].uid].par[dono[ids[1]].uid] === 1 && est[dono[ids[1]].uid].par[dono[ids[0]].uid] === 1, 'jogo entre 2 contas: E.hum e E.par contados nos dois lados');
  ok(!est[dono[x].uid] || !est[dono[x].uid].par[dono[x].uid], 'jogo da mesma conta não conta'); }
console.log(bad ? 'FALHOU ' + bad : 'TUDO OK'); process.exit(bad ? 1 : 0);
