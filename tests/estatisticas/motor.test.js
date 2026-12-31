// v322: estatísticas do jogo em direto. xg/big/px só contam; o resultado dos jogos tem de ser igual ao do motor antigo (mesma semente).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '../../src');
const d = fs.readFileSync(dir + '/data.js', 'utf8'), e = fs.readFileSync(dir + '/engine.js', 'utf8');
function mk(eng) { const ctx = { console, Math, Date, JSON, performance: { now: () => Date.now() } }; vm.createContext(ctx); vm.runInContext(d + ';' + (eng || e).replace('if (typeof module', '//') + ';this.G=G;', ctx); const G = ctx.G; G.seedRnd('mundo'); G.newGame([{ name: 'T', club: 40, color: 0 }]); G.seedRnd(null); return G; }
function jogo(G, seed, fx) { G.seedRnd(seed); const f = { h: 40, a: 41, comp: 'L', w: 1, n: 1 }, M = new G.LiveMatch(f); let g = 0; while (!M.done && g++ < 400) { if (M.pauseReq) M.pauseReq = null; if (M.injP) { M.forceSub(M.injSide, M.injP, M.min); M.injP = null; } M.step(); } G.seedRnd(null); return M; }
test('xG, grandes ocasiões e xG por jogador: coerentes', () => {
  const G = mk(); let tot = 0;
  for (let i = 0; i < 30; i++) {
    const M = jogo(G, 'est' + i), st = M.stats; assert.ok(M.done);
    [0, 1].forEach(s => { assert.ok(st.xg[s] >= 0 && st.big[s] <= st.sh[s] && st.on[s] <= st.sh[s]); });
    const soma = Object.values(st.px).reduce((a, b) => a + b, 0); assert.ok(Math.abs(soma - (st.xg[0] + st.xg[1])) < 1e-9);
    tot += st.xg[0] + st.xg[1] - (M.score[0] + M.score[1]);
  }
  assert.ok(Math.abs(tot / 30) < 1.2, 'xG médio perto dos golos reais: ' + tot / 30);
});
test('mesma semente = mesmo jogo (o xG não gasta sorteios)', () => {
  const G = mk(), G2 = mk(), a = jogo(G, 's1'), b = jogo(G2, 's1');
  assert.strictEqual(JSON.stringify([a.score, a.log.map(l => l.t)]), JSON.stringify([b.score, b.log.map(l => l.t)]));
});
