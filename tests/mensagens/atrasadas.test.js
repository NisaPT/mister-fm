// v316: mensagens acionáveis que chegam espalhadas pelos dias não chegam se a ação já está feita (raridade, pedidos, dilema, caixas, cofres, 19 anos…)
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '../../src');
const d = fs.readFileSync(dir + '/data.js', 'utf8'), e = fs.readFileSync(dir + '/engine.js', 'utf8');
function mk() {
  const ctx = { console, Math, Date, JSON, performance }; vm.createContext(ctx);
  vm.runInContext(d + ';' + e.replace('if (typeof module', '//') + ';this.G=G;', ctx);
  const G = ctx.G; G.newGame([{ name: 'T', club: 40, color: 0 }]); return { G, S: G.S, h: G.S.humans[0] };
}
const K = X => X.S.season * 100 + X.S.week;
function fake(X, extra, d) { // mensagem acionável que só chega no dia d
  const m = { id: X.S.nextOid++, t: 'teste', b: 'x', read: false, s: X.S.season, w: X.S.week, dy: 0, k: K(X), d: d }; Object.assign(m, extra); X.h.msgs.unshift(m); return m;
}
const has = (X, m) => X.h.msgs.indexOf(m) >= 0;
test('raridade: descobrir antes de a mensagem chegar retira a mensagem', () => {
  const X = mk(), pid = X.G.squad(X.h.club)[0].id, p = X.S.players[pid];
  p.rq = 1; X.h.rvq = [pid]; X.S.dayNow = 0; const m = fake(X, { rv: pid }, 4);
  assert.ok(has(X, m)); X.G.rarReveal(0, pid); assert.ok(!has(X, m));
});
test('raridade ainda por descobrir: a mensagem fica e chega', () => {
  const X = mk(), pid = X.G.squad(X.h.club)[0].id; X.S.players[pid].rq = 1; const m = fake(X, { rv: pid }, 3);
  X.G.setDay(1); assert.ok(has(X, m)); X.G.setDay(4); assert.ok(has(X, m));
});
test('raridade já descoberta por outro caminho: não chega ao avançar dias (também com dias saltados)', () => {
  const X = mk(), pid = X.G.squad(X.h.club)[0].id, p = X.S.players[pid]; p.rq = 1; const m = fake(X, { rv: pid }, 2);
  delete p.rq; p.rvd = 1; X.G.setDay(4); assert.ok(!has(X, m));
});
test('save antigo: mensagem órfã por ler sai ao carregar; a lida fica', () => {
  const X = mk(), pid = X.G.squad(X.h.club)[0].id, a = fake(X, { rv: pid }, 0), b = fake(X, { rv: pid, read: true }, 0); a.k = null; b.k = null;
  X.G.load(JSON.stringify(X.S)); const h = X.G.S.humans[0];
  assert.ok(!h.msgs.some(m => m.id === a.id)); assert.ok(h.msgs.some(m => m.id === b.id));
});
test('pedido de jogador, dilema, caixa, cofre: resolvidos antes de chegar não chegam', () => {
  const X = mk(); X.S.dayNow = 0;
  const r = fake(X, { req: 999 }, 3), dl = fake(X, { dil: 5 }, 3), pz = fake(X, { pz: 'zz' }, 3), ev = fake(X, { evv: 'ev1' }, 3);
  X.G.setDay(3); [r, dl, pz, ev].forEach(m => assert.ok(!has(X, m)));
});
test('pedido aberto e caixa existente: chegam', () => {
  const X = mk(); X.S.dayNow = 0; X.h.reqs = [{ id: 7, pid: 1, st: 'open' }]; X.h.pz = { q: [{ id: 'b1' }] };
  const r = fake(X, { req: 7 }, 2), pz = fake(X, { pz: 'b1' }, 2); X.G.setDay(3); assert.ok(has(X, r)); assert.ok(has(X, pz));
});
test('proposta anulada antes de chegar não chega; proposta pendente chega', () => {
  const X = mk(); X.S.dayNow = 0; X.S.offers = [{ id: 501, st: 'void' }, { id: 502, st: 'pend' }];
  const a = fake(X, { offer: 501 }, 2), b = fake(X, { offer: 502 }, 2); X.G.setDay(2); assert.ok(!has(X, a)); assert.ok(has(X, b));
});
test('uma semana inteira a avançar: nenhuma mensagem de raridade sobrevive a uma raridade já descoberta', () => {
  const X = mk();
  for (let i = 0; i < 60; i++) {
    X.G.endWeek();
    (X.h.msgs || []).filter(m => m.rv != null && m.k === K(X)).forEach(m => { const p = X.S.players[m.rv]; X.G.rarReveal(0, p.id); });
    for (let dd = 1; dd <= 5; dd++) { X.G.setDay(dd); }
    X.h.msgs.filter(m => m.rv != null).forEach(m => { const p = X.S.players[m.rv]; if (m.read !== true && !m.old) assert.ok(!p || p.rq, 'mensagem de raridade para jogador já revelado'); m.old = 1; });
  }
});
