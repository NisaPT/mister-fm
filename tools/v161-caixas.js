// v161: teste do motor: carta de Ouro nas caixas (online com conta), troca por 5.000 € e regras de não duplicar. Uso: node tools/v161-caixas.js
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert'), dir = path.join(__dirname, '../src');
const d = fs.readFileSync(dir + '/data.js', 'utf8'), e = fs.readFileSync(dir + '/engine.js', 'utf8');
function mk() { const ctx = { console, Math, Date, JSON, performance: { now: () => Date.now() } }; vm.createContext(ctx); vm.runInContext(d + ';' + e.replace('if (typeof module', '//') + ';this.G=G;', ctx); return ctx.G; }
let G = mk(); G.newGame([{ name: 'Teste', club: 5, color: 0 }]);
const h = G.S.humans[0], c = G.S.clubs[h.club];
// 1) offline/hotseat: a carta de 5.000 € mantém-se
let B = G.pzGive(h, 'ms', 'Teste', ''); assert.ok(B.cd.includes('m5') && !B.cd.includes('au') && B.id.length >= 8);
G.pzDone(0); h.pz.q.length = 0;
// 2) online, sem ligação à conta (hook falso): abre a carta de Ouro → 5.000 € no clube, sem pendência
G.S.online = 'ABCDE'; G.setOuroHook(() => false);
B = G.pzGive(h, 'ms', 'Teste', ''); assert.ok(B.cd.includes('au') && !B.cd.includes('m5'));
let bal = c.bal, r = G.pzOpen(0, B.cd.indexOf('au')); assert.ok(r.ok && r.swap && !B.pend); assert.strictEqual(c.bal, bal + 5000); assert.strictEqual(G.pzDone(0), false);
// 3) online com a conta deste aparelho: fica pendente até o servidor creditar; não se fecha a caixa
G.setOuroHook((i) => i === 0);
B = G.pzGive(h, 'ms', 'Teste', ''); bal = c.bal; r = G.pzOpen(0, B.cd.indexOf('au')); assert.ok(r.pend && B.pend && r.id === B.id); assert.strictEqual(c.bal, bal, 'o Ouro não entra no saldo do clube');
G.pzDone(0); assert.ok(G.pzCur(h), 'caixa com Ouro pendente não fecha');
assert.strictEqual(G.pzOuro(0, 99).ok, false); assert.strictEqual(G.pzOuro(0, 5).ok, true);
assert.strictEqual(B.g, 5); assert.ok(!B.pend); assert.strictEqual(G.pzOuro(0, 5).ok, false, 'não credita duas vezes no jogo');
G.pzDone(0); assert.ok(!G.pzCur(h));
// 4) o servidor falhou: pode trocar por 5.000 € (uma vez)
B = G.pzGive(h, 'ms', 'Teste', ''); G.pzOpen(0, B.cd.indexOf('au')); bal = c.bal; r = G.pzOuroTroca(0); assert.ok(r.ok); assert.strictEqual(c.bal, bal + 5000); assert.strictEqual(G.pzOuroTroca(0).ok, false);
// 5) Mundo Livre: nunca há carta de Ouro
G.pzDone(0); G.S.mundo = 1; B = G.pzGive(h, 'ms', 'Teste', ''); assert.ok(!B.cd.includes('au') && B.cd.includes('m5'));
console.log('v161-caixas: OK');
