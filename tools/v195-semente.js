// v195: o servidor TEM de pôr a semente do sorteio em cada ação (igual à do cliente, src/ui.js MD.seed). node tools/v195-semente.js
const fs = require('fs'), s = fs.readFileSync(__dirname + '/../functions/mundo-sim.js', 'utf8');
const lin = s.split('\n'), i = lin.findIndex((l) => /for \(const cmd of \(x\.lote/.test(l));
let bad = 0; const T = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
const corpo = lin.slice(i + 1, i + 12).join('\n'), p = corpo.indexOf("G.seedRnd(uid + '|' + tick + '|' + idx)");
T(p >= 0, 'o ciclo das ações põe G.seedRnd(uid|tick|idx)');
T(p >= 0 && (corpo.indexOf('break') < 0 || p < corpo.indexOf('break')), 'a semente é posta antes de qualquer ação ou saída do ciclo');
T(/seed: function \(i\) \{ return \(CLD\.uid \|\| ''\) \+ '\|' \+ U\.mundo\.tick \+ '\|' \+ i; \}/.test(fs.readFileSync(__dirname + '/../src/ui.js', 'utf8')), 'o cliente usa a mesma fórmula (uid|tick|índice)');
process.exit(bad ? 1 : 0);
