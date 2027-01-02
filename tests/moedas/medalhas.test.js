// v367: Medalhas Rara (Comum→Raro, 75 moedas ou 100 pts) e Épica (Raro→Épico, 100 moedas ou 200 pts).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '../../src');
const d = fs.readFileSync(dir + '/data.js', 'utf8'), e = fs.readFileSync(dir + '/engine.js', 'utf8');
function mk() { const ctx = { console, Math, Date, JSON, performance: { now: () => Date.now() } }; vm.createContext(ctx); vm.runInContext(d + ';' + e.replace('if (typeof module', '//') + ';this.G=G;', ctx); const G = ctx.G; G.newGame([{ name: 'T', club: 40, color: 0 }]); const h = G.S.humans[0]; const sq = G.squad(h.club).filter(p => !p.yth); return { G, h, sq }; }
function set(p, rar, pa) { p.rar = rar; p.pa = pa; delete p.rus; p.ca = Math.min(p.ca, pa); }
test('preços e pontos', () => { const { G } = mk(); assert.strictEqual(G.MM.medalr, 75); assert.strictEqual(G.MM.medale, 100); assert.strictEqual(G.MEDAIS.R.pts, 100); assert.strictEqual(G.MEDAIS.E.pts, 200); });
test('Rara com moedas: Comum→Raro, potencial ≥101, 1 por época', () => {
  const { G, h, sq } = mk(), [a, b] = sq; set(a, 0, 90); set(b, 0, 90); h.mm = 200;
  const r = G.medalUse(0, a.id, 'R'); assert.ok(r.ok, r.txt); assert.strictEqual(G.rarOf(a), 1); assert.ok(a.pa >= 103 && a.pa <= 109); assert.strictEqual(G.mmOf(h), 125);
  assert.ok(!G.medalCheck(0, b.id, 'R').ok, '2.ª na mesma época'); assert.ok(!G.medalCheck(0, b.id, 'R', 'pts').ok, 'pontos também contam no limite');
  G.S.season++; assert.ok(G.medalCheck(0, b.id, 'R').ok);
});
test('Rara com pontos: gasta 100 pts do jogador e nenhuma moeda', () => {
  const { G, h, sq } = mk(), a = sq[0]; set(a, 0, 90); h.mm = 0; a.ypt = 99;
  assert.ok(!G.medalCheck(0, a.id, 'R', 'pts').ok); a.ypt = 130.5;
  const r = G.medalUse(0, a.id, 'R', 'pts'); assert.ok(r.ok, r.txt); assert.strictEqual(a.ypt, 30.5); assert.strictEqual(G.mmOf(h), 0); assert.strictEqual(G.rarOf(a), 1);
});
test('Épica: só de Raro, um degrau; 200 pts ou 100 moedas; potencial ≥121', () => {
  const { G, h, sq } = mk(), [a, b, c] = sq; set(a, 0, 90); set(b, 1, 110); set(c, 1, 110); h.mm = 99; b.ypt = 199; c.ypt = 250;
  assert.ok(!G.medalCheck(0, a.id, 'E').ok, 'Comum não salta a Épico');
  assert.ok(!G.medalCheck(0, b.id, 'E', 'pts').ok && !G.medalCheck(0, b.id, 'E', 'mm').ok);
  const r = G.medalUse(0, c.id, 'E', 'pts'); assert.ok(r.ok, r.txt); assert.strictEqual(G.rarOf(c), 2); assert.ok(c.pa >= 123 && c.pa <= 129); assert.strictEqual(c.ypt, 50);
  h.mm = 100; G.S.season++; const r2 = G.medalUse(0, b.id, 'E'); assert.ok(r2.ok, r2.txt); assert.strictEqual(G.mmOf(h), 0);
});
test('Rara e Épica não se pagam com pontos se for Lendária; Online recusa', () => {
  const { G, h, sq } = mk(), a = sq[0]; set(a, 2, 130); a.ypt = 999; h.mm = 999;
  assert.ok(!G.medalCheck(0, a.id, 'L', 'pts').ok, 'Lendária só com moedas');
  set(a, 0, 90); G.S.online = 1; assert.ok(!G.medalCheck(0, a.id, 'R').ok); G.S.online = 0; G.S.mundo = 1; assert.ok(!G.medalCheck(0, a.id, 'R', 'pts').ok);
});
test('jovens da academia: só com a raridade descoberta; Lendária continua sem jovens', () => {
  const { G, h } = mk(), y = G.youthOf(h.club)[0]; assert.ok(y, 'sem jovens'); h.mm = 500; set(y, 0, 90); y.rar = 0;
  y.rq = 1; y.rvd = 0; assert.ok(!G.medalCheck(0, y.id, 'R').ok, 'raridade por descobrir');
  y.rq = 0; y.rvd = 1; assert.ok(G.medalList(0, 'R').some(p => p.id === y.id)); assert.ok(G.medalUse(0, y.id, 'R').ok); assert.strictEqual(G.rarOf(y), 1);
  set(y, 2, 130); assert.ok(!G.medalCheck(0, y.id, 'L').ok, 'Lendária não serve jovens');
});
