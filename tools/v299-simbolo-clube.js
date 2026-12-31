// v299: símbolo do clube por 100 moedas. Uso: node tools/v299-simbolo-clube.js
const G = require('../src/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newGame([{ name: 'T', club: 40, color: 0 }]); const S = G.S, h = S.humans[0], c = S.clubs[h.club];
const e = { s: 12, l: '#111111', g: '#ffcc00', f: '#0044AA' };
h.mm = 99; let r = G.clubEmblem(0, e); ok(!r.ok && h.mm === 99 && !c.emb, 'com 99 moedas não deixa comprar');
h.mm = 250; r = G.clubEmblem(0, e); ok(r.ok && h.mm === 150 && c.emb.s === 12 && c.emb.f === '#0044aa', 'com 250 moedas: gasta 100, guarda o símbolo e as cores');
r = G.clubEmblem(0, e); ok(!r.ok && h.mm === 150, 'o mesmo símbolo e cores não cobra outra vez');
for (const bd of [{ s: 80 }, { s: -1 }, { s: 1.5 }, { s: 3, l: 'red', g: '#000000', f: '#ffffff' }, { s: 3, l: '#000000', g: '#00000', f: '#ffffff' }, null, { s: '3', l: '#000000', g: '#000000', f: '#ffffff' }]) { const x = Object.assign({ l: '#000000', g: '#000000', f: '#ffffff' }, bd || {}); const y = bd === null ? null : (bd.l || bd.g || bd.f ? bd : x); const q = G.clubEmblem(0, y); ok(!q.ok && h.mm === 150, 'recusa dados inválidos ' + JSON.stringify(y)); }
r = G.clubEmblem(0, { s: 79, l: '#ffffff', g: '#000000', f: '#ff0000' }); ok(r.ok && h.mm === 50, 'o símbolo 80 (índice 79) também serve');
const str = G.serialize(); G.load(str); ok(G.S.clubs[G.S.humans[0].club].emb.s === 79, 'o símbolo sobrevive ao guardar e carregar');
G.S.mundo = true; G.S.humans[0].mm = 500; r = G.clubEmblem(0, e); ok(!r.ok && G.S.humans[0].mm === 500, 'no Modo Online não se compra');
G.S.mundo = false; { const s = JSON.parse(G.serialize()); const cc = s.clubs[s.humans[0].club];
  const maus = [{ s: 5, l: '#000" onload="x', g: '#000000', f: '#ffffff' }, { s: 999, l: '#000000', g: '#000000', f: '#ffffff' }, { s: 2, l: '#000000', g: 'red', f: '#ffffff' }, 'texto'];
  for (const m of maus) { cc.emb = m; G.load(JSON.stringify(s)); ok(!G.S.clubs[G.S.humans[0].club].emb, 'save editado com símbolo inválido é limpo ao carregar: ' + JSON.stringify(m)); }
  cc.emb = { s: 7, l: '#112233', g: '#445566', f: '#778899' }; G.load(JSON.stringify(s)); ok(G.S.clubs[G.S.humans[0].club].emb.s === 7, 'símbolo válido mantém-se ao carregar'); }
G.S.mundo = false; G.S.humans[0].mm = 500; r = G.clubEmblem(0, { s: 4, l: '#123456', g: '#123456', f: '#123456' }); ok(!r.ok && G.S.humans[0].mm === 500, 'as 3 cores iguais não se aceitam');
r = G.clubEmblem(0, { s: 4, l: '#123456', g: '#123456', f: '#ffffff' }); ok(r.ok, 'duas cores iguais ainda servem');
G.S.online = 'ABCD'; G.S.humans[0].mm = 500; r = G.clubEmblem(0, { s: 6, l: '#000000', g: '#ffffff', f: '#ff0000' }); ok(!r.ok && G.embBlocked() && G.S.humans[0].mm === 500, 'nas salas online também não se compra');
process.exit(bad ? 1 : 0);
