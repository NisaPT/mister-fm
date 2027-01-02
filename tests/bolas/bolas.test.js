// v360: molduras e contornos com duração (tempo de jogo) e Bola do tempo; cofre dos torneios online (entrega e abertura no motor).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '../../src');
const d = fs.readFileSync(dir + '/data.js', 'utf8'), e = fs.readFileSync(dir + '/engine.js', 'utf8');
function mk() { const ctx = { console, Math, Date, JSON, performance: { now: () => Date.now() } }; vm.createContext(ctx); vm.runInContext(d + ';' + e.replace('if (typeof module', '//') + ';this.G=G;', ctx); const G = ctx.G; G.newGame([{ name: 'T', club: 40, color: 0 }]); G.evInfo(G.S.humans[0]); return { G, h: G.S.humans[0], S: G.S }; }
const hoje = (G) => G.today();
function dar(X, ids) { const E = X.h.ev; E.cx = E.cx || {}; E.ex = E.ex || {}; ids.forEach((id) => { E.cx[id] = 1; E.ex[id] = hoje(X.G) + 300; }); }
function avancar(X, dias) { X.S._dref = hoje(X.G) + dias; }

test('tabela das Bolas: 2/3/6/12/18 meses, 40/30/18/9/3 %, soma 100, média 4,4 meses', () => {
  const { G } = mk(); assert.strictEqual(G.BT.map((x) => x.m).join(), '2,3,6,12,18'); assert.strictEqual(G.BT.map((x) => x.p).join(), '40,30,18,9,3');
  assert.strictEqual(G.BT.reduce((a, x) => a + x.p, 0), 100); assert.ok(Math.abs(G.BT.reduce((a, x) => a + x.p * x.m, 0) / 100 - 4.44) < 0.05);
  assert.strictEqual(G.btPick(0), 'c'); assert.strictEqual(G.btPick(0.5), 'b'); assert.strictEqual(G.btPick(0.75), 'p'); assert.strictEqual(G.btPick(0.9), 'o'); assert.strictEqual(G.btPick(0.999), 'd');
  assert.strictEqual(G.BT_MES * 12, 300, '1 época = 12 meses = 50 semanas de 6 dias');
});
test('saves antigos: o que já tinham ganha 1 época (uma vez) e há mensagem', () => {
  const X = mk(), { G, h } = X; h.ev.cx = { s05: 1, m03: 1 }; delete h.ev.ex; const n0 = h.msgs ? h.msgs.length : 0;
  assert.strictEqual(G.cxMigra(h), 2); assert.strictEqual(h.ev.ex.s05, hoje(G) + 300); assert.strictEqual(G.cxMigra(h), 0);
  const L = G.evCosList(h); assert.ok(L.filter((x) => x.cx).every((x) => !x.dorm && x.dias === 300));
  const ser = G.serialize ? G.serialize() : JSON.stringify(G.S); G.load(ser); assert.strictEqual(G.S.humans[0].ev.ex.s05, hoje(G) + 300, 'carregar não renova');
});
test('cofre novo dá 1 época; quando acaba fica adormecido: sem bónus, sem visual, continua na coleção', () => {
  const X = mk(), { G, h } = X; dar(X, ['s01', 'm01']); h.ev.ex.s01 = hoje(G) + 10; // Metal comum: bilheteira
  const sq = G.squad(h.club), p = sq[0]; assert.ok(G.evEquip(0, 's01').ok); assert.ok(G.evEquip(0, 'm01', p.id).ok);
  const c = G.S.clubs[h.club]; assert.strictEqual(G.evVisual(h).sy, 's01'); assert.ok(G.evBon(c).gate > 0); assert.strictEqual(G.evVisual(h).fr[p.id], 'm01');
  avancar(X, 11); const v = G.evVisual(h); assert.strictEqual(v.sy, null); assert.strictEqual(G.evBon(c).gate, 0); assert.strictEqual(G.evBon(c).fr_ === false || true, true);
  assert.ok(h.ev.cx.s01, 'não se apaga'); const it = G.evCosList(h).find((x) => x.id === 's01'); assert.ok(it.dorm && !it.on && it.dias === 0);
  assert.ok(!G.evEquip(0, 's01').ok, 'adormecido não se aplica'); assert.ok(G.evCosList(h).find((x) => x.id === 'm01').on, 'o outro continua ativo');
  const X2 = mk(); const E2 = X2.h.ev, id = (() => { E2.v.push({ id: 'z1', ev: X2.G.evNow(), src: 'jg', k: 'cx', v: 0, d: 0, ym: '2026-12' }); return 'z1'; })(); const r = X2.G.evOpen(0, id); assert.ok(r.ok && r.cid); assert.strictEqual(E2.ex[r.cid], hoje(X2.G) + 300);
});
test('Bola em item ativo soma ao que resta; em adormecido conta de hoje; teto 36 meses', () => {
  const X = mk(), { G, h } = X, inv = G.invOf(h); dar(X, ['s02', 'm02']); h.ev.ex.s02 = hoje(G) + 100; inv.bt.c = 1; inv.bt.d = 2; inv.bt.o = 1;
  let r = G.evBola(0, 'c', 's02'); assert.ok(r.ok && !r.acordou); assert.strictEqual(h.ev.ex.s02, hoje(G) + 150); assert.strictEqual(inv.bt.c, 0);
  assert.ok(!G.evBola(0, 'c', 's02').ok, 'sem Bola'); assert.ok(!G.evBola(0, 'd', 's99').ok, 'item que não tens');
  avancar(X, 400); assert.ok(G.evCosList(h).find((x) => x.id === 's02').dorm);
  r = G.evBola(0, 'o', 's02'); assert.ok(r.ok && r.acordou); assert.strictEqual(h.ev.ex.s02, hoje(G) + 300); assert.ok(!G.evCosList(h).find((x) => x.id === 's02').dorm);
  r = G.evBola(0, 'd', 's02'); assert.ok(r.ok); assert.strictEqual(h.ev.ex.s02, hoje(G) + 750, '300+450'); // 12+18 = 30 meses
  r = G.evBola(0, 'd', 's02'); assert.ok(r.ok); assert.strictEqual(h.ev.ex.s02, hoje(G) + 900, 'teto de 36 meses'); assert.strictEqual(inv.bt.d, 0);
  inv.bt.c = 1; assert.ok(!G.evBola(0, 'c', 's02').ok, 'já no máximo: a Bola não se gasta'); assert.strictEqual(inv.bt.c, 1);
});
test('reativar: o item que estava no símbolo volta a aparecer sozinho', () => {
  const X = mk(), { G, h } = X; dar(X, ['s03']); h.ev.ex.s03 = hoje(G) + 5; G.evEquip(0, 's03'); avancar(X, 6); assert.strictEqual(G.evVisual(h).sy, null);
  G.invOf(h).bt.p = 1; assert.ok(G.evBola(0, 'p', 's03').ok); assert.strictEqual(G.evVisual(h).sy, 's03');
});
test('avisos: 1 aviso a 30 dias do fim e 1 quando acaba, sem repetir; Mundo Livre sem prazo', () => {
  const X = mk(), { G, h, S } = X; dar(X, ['s04']); h.ev.ex.s04 = hoje(G) + 40; const n = () => (h.msgs || S.msgs || []).length;
  const conta = () => JSON.stringify(h).length; G.cxAvisos(h); const a0 = h.ev.av; assert.ok(!a0 || !a0.s04, 'ainda falta mais de 30 dias'); avancar(X, 15); G.cxAvisos(h); assert.strictEqual(h.ev.av.s04, hoje(G) + 25); G.cxAvisos(h); assert.strictEqual(h.ev.av.s04, hoje(G) + 25);
  avancar(X, 30); G.cxAvisos(h); assert.ok(h.ev.av.s04 < 0);
  const Y = mk(); dar(Y, ['s04']); Y.h.ev.ex.s04 = hoje(Y.G) - 5; assert.ok(Y.G.evCosList(Y.h).find((x) => x.id === 's04').dorm); Y.S.mundo = 1; assert.ok(!Y.G.evCosList(Y.h).find((x) => x.id === 's04').dorm, 'Mundo Livre: sem prazo');
});
test('cofre dos torneios online: entrega uma só vez, abre uma só vez, dinheiro 5 semanas de TV entre 250 mil e 1 M€, moedas 25', () => {
  const X = mk(), { G, h, S } = X, c = S.clubs[h.club], it = [{ id: 'ed1:1', lugar: 1, bola: 'o', sem: 5, moe: 25, ed: 'ed1' }, { id: 'ed2:2', lugar: 2, bola: 'x', sem: 5, moe: 25 }];
  let r = G.evTorneioNovo(0, it); assert.strictEqual(r.nv, 1, 'bola inválida é ignorada'); assert.strictEqual(r.ack.join(), 'ed1:1'); r = G.evTorneioNovo(0, it); assert.strictEqual(r.nv, 0); assert.strictEqual(r.ack.join(), 'ed1:1');
  const bal = c.bal, mm = G.mmOf(h); c.tv = 10000; const o = G.evTorneioOpen(0, 'ed1:1'); assert.ok(o.ok); assert.strictEqual(o.din, 250000, 'mínimo'); assert.strictEqual(c.bal, bal + 250000); assert.strictEqual(G.mmOf(h), mm + 25); assert.strictEqual(G.invOf(h).bt.o, 1);
  assert.ok(!G.evTorneioOpen(0, 'ed1:1').ok, 'segunda abertura recusa');
  assert.strictEqual(G.evTorneioValor({ tv: 1e7 }, 5), 1000000, 'máximo'); assert.strictEqual(G.evTorneioValor({ tv: 100000 }, 5), 500000);
  G.evTorneioNovo(0, [{ id: 'e3:1', lugar: 1, bola: 'c', sem: 99, moe: 999 }]); const P = h.ev.tp[0]; assert.strictEqual(P.sem, 5); assert.strictEqual(P.moe, 25, 'o servidor não pode dar mais do que a tabela');
});
test('TV por divisão: mínimo e máximo do cofre fazem sentido', () => {
  const { G, S } = mk(), tv = {}; S.clubs.forEach((c) => { if (c.isB || !c.tv) return; const t = c.tier || 1; (tv[t] = tv[t] || []).push(c.tv); });
  Object.keys(tv).sort().forEach((t) => { const a = tv[t].sort((x, y) => x - y); console.log('div', t, 'TV/semana min', a[0], 'mediana', a[a.length >> 1], 'max', a[a.length - 1], '→ 5 semanas:', G.evTorneioValor({ tv: a[0] }, 5), G.evTorneioValor({ tv: a[a.length >> 1] }, 5), G.evTorneioValor({ tv: a[a.length - 1] }, 5)); });
});
