// v317: 2 jovens por olheiro e por trimestre; 2% de Lendários (node tools/v317-olheiros-lendarios.js)
const G = require('../src/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newGame([{ name: 'T', club: 40, color: 0 }]); const S = G.S, h = S.humans[0], c = S.clubs[h.club];
c.ac = 30; c.sc = 30; c.bal = 1e12; const regs = G.scoutRegions(); const slots = G.scoutSlots(c);
h.scouts = []; for (let i = 0; i < slots; i++) h.scouts[i] = { r: regs[i % regs.length].id, f: '', t0: 0 };
let tot = 0, leg = 0, perScout = [];
for (let q = 0; q < 300; q++) {
  S.week = 12; const n0 = (h.sreports || []).length; G.endWeek(); c.bal = 1e12;
  const rep = (h.sreports || [])[0]; if (!rep) continue;
  perScout.push(rep.items.length / slots);
  rep.items.forEach(x => { const p = S.players[x.pid]; if (p) { tot++; if (p.pa >= 161) leg++; } });
}
ok(slots >= 2 && perScout.length > 100 && perScout.every(v => v === 2), 'sempre 2 jovens por olheiro (' + slots + ' olheiros, ' + perScout.length + ' entregas)');
const r = leg / tot; console.log('lendários: ' + leg + '/' + tot + ' = ' + (r * 100).toFixed(2) + '%');
ok(r > 0.008 && r < 0.04, 'taxa de lendários perto de 2%');
process.exit(bad ? 1 : 0);
