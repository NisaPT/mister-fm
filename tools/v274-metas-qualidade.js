// v274: metas «Ter um jogador com qualidade 60/75» na escala mostrada (ca/2, 0-100). Uso: node tools/v274-metas-qualidade.js
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert'), dir = path.join(__dirname, '../src');
const d = fs.readFileSync(dir + '/data.js', 'utf8'), e = fs.readFileSync(dir + '/engine.js', 'utf8');
function mk() { const ctx = { console, Math, Date, JSON, performance: { now: () => Date.now() } }; vm.createContext(ctx); vm.runInContext(d + ';' + e.replace('if (typeof module', '//') + ';this.G=G;', ctx); return ctx.G; }
let tot = { clubes: 0, a120: 0, a150: 0, d60: 0, d75: 0, ganha60: 0, ganha75: 0, perde: 0, maxMostrado: 0, jog60: 0, jog75: 0 };
for (let w = 0; w < 4; w++) {
  const G = mk(); G.newGame([{ name: 'T', club: 40 + w, color: 0 }]); const S = G.S, h = S.humans[0];
  const best = {}; Object.values(S.players).forEach(p => { if (!p || p.yth || p.club < 0) return; best[p.club] = Math.max(best[p.club] || 0, p.ca); if (Math.round(p.ca / 2) >= 60) tot.jog60++; if (Math.round(p.ca / 2) >= 75) tot.jog75++; });
  Object.values(best).forEach(ca => { tot.clubes++; const a1 = Math.round(ca) >= 120, a2 = Math.round(ca) >= 150, d1 = Math.round(ca / 2) >= 60, d2 = Math.round(ca / 2) >= 75;
    tot.a120 += a1; tot.a150 += a2; tot.d60 += d1; tot.d75 += d2; tot.ganha60 += (!a1 && d1); tot.ganha75 += (!a2 && d2); tot.perde += ((a1 && !d1) || (a2 && !d2)); tot.maxMostrado = Math.max(tot.maxMostrado, Math.round(ca / 2)); });
  // o ecrã mostra cur/n na mesma escala da ficha do jogador
  const L = G.cgList(h).filter(x => /qualidade/.test(x.t)); assert.strictEqual(JSON.stringify(L.map(x => x.n)), '[60,75]'); assert.ok(L.every(x => x.cur <= 100));
  const top = G.squad(h.club).filter(p => !p.yth).reduce((m, p) => Math.max(m, Math.round(p.ca / 2)), 0); assert.strictEqual(L[0].cur, Math.min(top, 60));
  // save antigo: meta já paga (ids q120/q150 iguais) continua paga e não gera outra caixa
  const pz = G.pzEnsure ? G.pzEnsure(h) : null; if (pz) { pz.ms.cg_q120 = 3; assert.ok(G.cgList(h).find(x => x.id === 'q120').paid); }
  // cumpre: sobe um titular a qualidade 120 guardada (=60 mostrada) e vê a meta
  const p = G.squad(h.club).filter(p => !p.yth)[0]; p.ca = 119; assert.strictEqual(G.cgList(h).find(x => x.id === 'q120').done, true); p.ca = 118; const t2 = G.squad(h.club).filter(q => !q.yth).reduce((m, q) => Math.max(m, Math.round(q.ca / 2)), 0); assert.strictEqual(G.cgList(h).find(x => x.id === 'q120').done, t2 >= 60);
}
console.log(JSON.stringify(tot)); assert.ok(tot.maxMostrado <= 100); assert.ok(tot.jog60 > 0 && tot.jog75 > 0, 'metas alcançáveis'); console.log('OK');
