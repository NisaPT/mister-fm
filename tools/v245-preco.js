// v245: preço das obras sobe mais depressa a partir do nível 10 (node tools/v245-preco.js)
const G = require('../functions/motor/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
const c = { tv: 60000 }, old = (L, k) => Math.max(20000, Math.round(c.tv * 18 * G.FAC[k].k * Math.pow(1.17, L - 5) / 1000) * 1000);
for (const k of G.FAC_KEYS) {
  for (let L = 1; L <= 9; L++) { c[k] = L; ok(G.facCost(c, k) === old(L, k), k + ' nível ' + L + ' igual ao antigo'); }
  let prev = 0; for (let L = 10; L <= 19; L++) { c[k] = L; const n = G.facCost(c, k), r = n / old(L, k); ok(n > prev && Math.abs(r - Math.pow(1.25, L - 9)) < 0.01, k + ' ' + L + '→' + (L + 1) + ': ' + n + ' (×' + r.toFixed(2) + ' do antigo)'); prev = n; }
}
c.sl = 19; ok(G.facCost(c, 'sl') > 5e7, 'estádio 19→20 custa mais de 50 M com tv 60000');
process.exit(bad ? 1 : 0);
