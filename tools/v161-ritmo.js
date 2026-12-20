// v161: com S.ritmo2 (Mundo Livre, 2 jornadas por dia) o treino dos juniores e os olheiros andam ~metade por jornada, ou seja, o mesmo por dia real (node tools/v161-ritmo.js)
function run(r2, W) {
  const G = require('../functions/motor/engine.js'); delete require.cache[require.resolve('../functions/motor/engine.js')];
  const E = require('../functions/motor/engine.js'); E.newWorld(); E.mundoAdd('T', 300, 1); const S = E.S; if (r2) S.ritmo2 = 1;
  const h = S.humans[0]; h.scouts = [{ r: 'POR', f: '', t0: 0 }]; h.sreports = h.sreports || [];
  const y0 = Object.values(S.players).filter((p) => p.yth && p.club >= 0).reduce((a, p) => a + p.ca, 0), n0 = (h.sreports || []).length, ms0 = (h.msgs || []).length;
  for (let i = 0; i < W; i++) { try { E.endWeek(); } catch (e) { console.log('erro', e.message); process.exit(1); } }
  const y1 = Object.values(S.players).filter((p) => p.yth && p.club >= 0).reduce((a, p) => a + p.ca, 0);
  return { cresc: y1 - y0, rel: (h.sreports || []).length - n0 };
}
const W = 16, a = run(false, W), b = run(true, W);
console.log('sem ritmo2 (16 jornadas = 16 dias):', JSON.stringify(a), '| ritmo2 (16 jornadas = 8 dias):', JSON.stringify(b));
const half = run(false, W / 2);
console.log('referência 8 dias sem ritmo2:', JSON.stringify(half));
let ok = b.cresc > 0 && Math.abs(b.cresc - half.cresc) < 0.35 * half.cresc + 5 && b.cresc < 0.75 * a.cresc;
// idades: 100 jornadas (2 épocas). Sem ritmo2 = 100 dias; com ritmo2 devem envelhecer como 50 dias (1 ano)
function idades(r2, W) {
  delete require.cache[require.resolve('../functions/motor/engine.js')];
  const E = require('../functions/motor/engine.js'); E.newWorld(); E.mundoAdd('T', 300, 1); const S = E.S; if (r2) { S.rb = E.today(); S.ritmo2 = 1; }
  const ps = Object.values(S.players).filter((p) => p.club >= 0 && !p.yth).slice(0, 400), ids = ps.map((p) => p.id), a0 = ps.reduce((x, p) => x + p.age, 0) / ps.length;
  for (let i = 0; i < W; i++) E.endWeek();
  const vivos = ids.map((i) => S.players[i]).filter((p) => p);
  return { anos: +(vivos.reduce((x, p) => x + p.age, 0) / vivos.length - a0).toFixed(2), epoca: S.season };
}
const i1 = idades(false, 100), i2 = idades(true, 100);
console.log('idades após 100 jornadas: sem ritmo2', JSON.stringify(i1), '| ritmo2', JSON.stringify(i2));
ok = ok && i2.anos > 0 && i2.anos < 0.75 * i1.anos;
// obras: duração dobra
{ delete require.cache[require.resolve('../functions/motor/engine.js')]; const E = require('../functions/motor/engine.js'); E.newWorld(); E.mundoAdd('T', 300, 1); const c = E.S.clubs[300], w1 = E.expandCost(c, 10).wk; E.S.ritmo2 = 1; const w2 = E.expandCost(c, 10).wk; console.log('obra de estádio 10%: semanas', w1, '->', w2); ok = ok && w2 === 2 * w1; }
// contratos: ritmoLigar duplica o que falta; contratos novos duram o dobro das épocas
{ const load = () => { delete require.cache[require.resolve('../functions/motor/engine.js')]; const E = require('../functions/motor/engine.js'); E.newWorld(); E.mundoAdd('T', 300, 1); return E; };
  const rem = (E) => { const S = E.S, l = Object.values(S.players).filter((p) => p.club >= 0 && !p.yth); return l.reduce((x, p) => x + (p.cy - S.season), 0) / l.length; };
  const E1 = load(), r1 = rem(E1), E2 = load(), a2 = rem(E2); E2.ritmoLigar(); const r2 = rem(E2), again = E2.ritmoLigar();
  console.log('contratos: épocas que faltam em média', r1.toFixed(2), '->', r2.toFixed(2), '| segunda ligação ignorada', again === false);
  for (let i = 0; i < 100; i++) { E1.endWeek(); E2.endWeek(); }
  const f1 = rem(E1), f2 = rem(E2); console.log('após 100 jornadas: sem ritmo2', f1.toFixed(2), '| ritmo2', f2.toFixed(2));
  ok = ok && Math.abs(r2 - 2 * a2) < 1e-9 && again === false && f2 > 1.5 * f1; }
console.log(ok ? 'OK' : 'FALHA'); process.exit(ok ? 0 : 1);
