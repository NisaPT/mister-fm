// v162: teste dos vídeos recompensados. Uso: node tools/v162-videos.js
// 1) motor: dinheiro 10% da TV (mín. 5 000, máx. 25 000), limites 3/dia (2 no Mundo Livre), sem packs, bónus só a solo, saves antigos (pk).
// 2) servidor: teto de Ouro grátis (1000 em 50 dias) e janelas.
const vm = require('vm'), fs = require('fs'), path = require('path'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
const R = p => path.join(__dirname, '..', p);
const ctx = { console, Math, Date, JSON, performance: { now: () => Date.now() } }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(R('src/data.js'), 'utf8') + ';' + fs.readFileSync(R('src/engine.js'), 'utf8').replace('if (typeof module', '//') + ';this.G=G;', ctx);
const G = ctx.G; let s = 7; Math.random = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
G.newWorld(); G.assignHumans([{ name: 'a', club: 0, color: 0 }]); const S = G.S, c = S.clubs[S.humans[0].club];
ok(G.adPack === undefined && G.AD_CFG.packsDay === undefined, 'adPack removido');
c.tv = 10e6; ok(G.adCashAmt(c) === 20000, 'TV 10M → teto 20 000 (' + G.adCashAmt(c) + ')');
c.tv = 2000; ok(G.adCashAmt(c) === 500, 'TV 2k → mínimo 500 (' + G.adCashAmt(c) + ')');
c.tv = 80000; ok(G.adCashAmt(c) === 12000, 'TV 80k → 12 000 (' + G.adCashAmt(c) + ')');
const b0 = c.bal; let r = G.adCash(0); ok(r.ok && c.bal === b0 + 12000, 'dinheiro creditado');
G.adCash(0); G.adCash(0); r = G.adCash(0); ok(!r.ok && c.bal === b0 + 36000, '4.º vídeo do dia recusado (3 por dia)');
S.humans[0].ads.d = '2000-01-01'; ok(G.adLeft(0).cs === 3, 'novo dia: 3 outra vez');
S.mundo = 1; S.humans[0].ads = undefined; G.adCash(0); G.adCash(0); ok(!G.adCash(0).ok, 'Mundo Livre: 2 por dia'); ok(!G.adBuff(0, 'att').ok && G.adLeft(0).bf === 0, 'Mundo Livre: sem bónus'); S.mundo = 0;
S.humans[0].ads = undefined; ok(G.adBuff(0, 'att').ok && c.buff && c.buff.k === 'att' && c.buff.v === 0.1, 'solo: bónus +10% ataque');
S.humans[0].ads = { d: S.humans[0].ads.d, pk: 2, bf: 1 }; ok(G.adLeft(0).cs === 3 && G.adLeft(0).bf === 2, 'save v153 (pk) lido sem erro');
const bc = c.bal; r = G.adCash(0, true); ok(r.ok && c.bal > bc && S.humans[0].ads.cs === 0, 'com OK do servidor (srv) não conta no aparelho');
const G2 = require(R('functions/ouro-gratis.js'));
let g = G2.gratisAplicar({}, '2026-12-20', 1); ok(g.pode === 1 && g.gratis.n === 1 && g.gratis.ini === '2026-12-20', 'Ouro grátis: 1.º');
g = G2.gratisAplicar({ gratis: { ini: '2026-12-20', n: 1000 } }, '2027-01-01', 1); ok(g.pode === 0, 'Ouro grátis: teto 1000 na janela');
g = G2.gratisAplicar({ gratis: { ini: '2026-12-20', n: 999 } }, '2026-12-25', 5); ok(g.pode === 1 && g.gratis.n === 1000, 'Ouro grátis: só cabe o que falta');
g = G2.gratisAplicar({ gratis: { ini: '2026-12-20', n: 1000 } }, '2027-02-08', 1); ok(g.pode === 1 && g.gratis.n === 1 && g.gratis.ini === '2027-02-08', 'Ouro grátis: janela nova ao fim de 50 dias');
g = G2.gratisAplicar({ gratis: { ini: '2026-12-20', n: 1000 } }, '2027-02-07', 1); ok(g.pode === 0, 'Ouro grátis: dia 49 ainda na janela');
console.log(bad ? bad + ' FALHAS' : 'Tudo OK'); process.exit(bad ? 1 : 0);
