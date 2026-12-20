// v163: poda de jogadores livres no fim de época (só Mundo Livre, S.ritmo2) + proteção 3 épocas do que o treinador dispensa.
// Uso: node tools/v163-poda.js [jornadas=150]   (mede livres/jogadores/JSON/gzip antes e depois no mesmo mundo simulado e testa as proteções)
const G = require('../functions/motor/engine.js'), zlib = require('zlib');
const N = +process.argv[2] || 150; let falhas = 0;
const ok = (c, t) => { console.log((c ? 'OK    ' : 'FALHA ') + t); if (!c) falhas++; };
const S0 = () => G.S;
function mist(S, f) { const m = [0, 0, 0]; for (const k in S.players) { const p = S.players[k]; if (p.club < 0 && f(p)) m[Math.min(2, G.rarOf(p))]++; } const t = m[0] + m[1] + m[2] || 1; return m.map((x) => Math.round(100 * x / t)).join('/') + ' (' + m.join('/') + ')'; }
function medir(tag) { const S = S0(), str = G.serialize(); let l = 0; for (const k in S.players) if (S.players[k].club < 0) l++;
  console.log(' '.repeat(14), 'mistura Comum/Raro/Épico: jovens ≤18', mist(S, (p) => p.age <= 18), '| adultos', mist(S, (p) => p.age > 18));
  const r = { livres: l, jog: Object.keys(S.players).length, mb: str.length / 1e6, gz: zlib.gzipSync(Buffer.from(str)).length / 1e6 };
  console.log(tag.padEnd(14), 'livres', r.livres, '| jogadores', r.jog, '| JSON', r.mb.toFixed(2), 'MB | gzip', r.gz.toFixed(2), 'MB'); return r; }
function mundo(poda) { G.newWorld(); G.rarCheck(true); G.ritmoLigar(); if (!poda) G.S.ritmo2 = 0; return G.S; }
// 1) antes/depois: sem ritmo2 (comportamento antigo) vs com
let S = mundo(false); for (let i = 0; i < N; i++) G.endWeek(); const A = medir('sem poda');
S = mundo(true); for (let i = 0; i < N; i++) G.endWeek(); const B = medir('com poda');
ok(!S.players || B.livres < A.livres / 3, 'livres com poda < 1/3 dos de sem poda (' + B.livres + ' vs ' + A.livres + ')');
ok(B.jog < A.jog, 'menos jogadores no mundo');
{ const f = (p) => p.club < 0 && p.age <= 18, m = (S) => { const o = [0, 0, 0]; for (const k in S.players) if (f(S.players[k])) o[Math.min(2, G.rarOf(S.players[k]))]++; const t = o[0] + o[1] + o[2]; return o.map((x) => x / t); };
  const mb = m(S), ok2 = Math.abs(mb[0] - 0.55) < 0.1 && Math.abs(mb[1] - 0.25) < 0.1 && Math.abs(mb[2] - 0.2) < 0.1; ok(ok2, 'mistura dos jovens livres com poda perto de 55/25/20 (' + mb.map((x) => Math.round(x * 100)).join('/') + ')'); }
// 2) proteções e dispensa, num mundo novo logo no fim da época
S = mundo(true); const cid = 5; G.mundoAdd('T', cid, 0);
const sq = Object.values(S.players).filter((x) => x.club === cid && !x.yth);
const dis = sq[0], ve = sq[1], pr = sq[2], pa = sq[3], of = sq[4], dispJ = sq[5];
G.release(dis.id); ok(dis.club < 0 && dis.dispEp === S.season, 'dispensar um jogador marca dispEp');
[ve, pr, pa, of].forEach((p) => { p.club = -1; });
ve.age = 36; ve.ca = 30; ve.pa = 30; ve.dob = null;               // velho e fraco: apaga
pr.pros = { h: 0, r: 1, until: 1e9, src: 'x', est: 60 }; pr.age = 17; pr.pa = 40; // de olheiro
pa.aw = [{ s: 2026, k: 'ball', t: 'x' }]; pa.age = 36; pa.ca = 30;   // com prémio
of.age = 36; of.ca = 30; S.offers.push({ id: 9999, pid: of.id, from: 1, to: cid, fee: 1, st: 'pend', w: 1 }); // com oferta
dis.age = 36; dis.ca = 30; dis.pa = 30;                               // dispensado velho e fraco: protegido 3 épocas
const fx = Object.values(S.players).filter((x) => x.club >= 0 && x.pa >= 150)[0]; // lendário
if (fx) { fx.club = -1; fx.age = 25; }
G.prunePool();
ok(!S.players[ve.id], 'livre velho e fraco, sem proteção, é apagado');
ok(!!S.players[pr.id] && !!S.players[pa.id] && !!S.players[of.id], 'olheiro, prémio e oferta ficam');
ok(!!S.players[dis.id], 'dispensado há 0 épocas fica (' + dis.dispEp + ')');
if (fx) ok(!!S.players[fx.id], 'lendário livre fica');
const ant = S.season; S.season = ant + 2; G.prunePool(); ok(!!S.players[dis.id], 'dispensado há 2 épocas ainda fica');
S.season = ant + 3; G.prunePool(); ok(!S.players[dis.id], 'dispensado há 3 épocas entra na poda normal');
// 3) reformas por idade: 10 dispensados e 10 livres da IA, todos com 37 anos, até ao fim da época; os dispensados ficam todos
S = mundo(true); G.mundoAdd('T', 7, 0);
const todos = Object.values(S.players).filter((x) => x.club === 7 && !x.yth).slice(0, 8), outros = Object.values(S.players).filter((x) => x.club === 8 && !x.yth).slice(0, 8);
todos.forEach((p) => G.release(p.id)); outros.forEach((p) => G.release(p.id));
[...todos, ...outros].forEach((p) => { G.setAge(p, 37); p.ca = 90; p.pa = 90; });
const e0 = S.season; for (let i = 0; i < 60 && S.season === e0; i++) G.endWeek();
const vivos = (L) => L.filter((p) => S.players[p.id]).length;
ok(S.season === e0 + 1 && vivos(todos) === 8, 'fim de época: os 8 dispensados com 37 anos não se reformam nem são podados (' + vivos(todos) + '/8)');
console.log('      (controlo: dos 8 livres da IA com 37 anos ficam ' + vivos(outros) + '/8)');
ok(vivos(outros) < 8, 'controlo: os livres sem proteção saem');
// 4) sem ritmo2 nada muda (jogo individual)
S = mundo(false); const z = Object.values(S.players).filter((x) => x.club === 7 && !x.yth)[0]; G.mundoAdd('T', 7, 0); G.release(z.id);
ok(z.dispEp == null && !G.dispProt(z), 'jogo individual: sem marca e sem proteção');
const nA = Object.keys(S.players).length; G.prunePool(); ok(Object.keys(S.players).length === nA, 'jogo individual: prunePool não apaga');
console.log(falhas ? 'FALHA: ' + falhas : 'OK'); process.exit(falhas ? 1 : 0);
