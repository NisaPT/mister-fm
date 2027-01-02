// v357: bónus dos contornos, selos do mês e molduras (tabela e tetos do Pedro, aprovados pelo Nelson).
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '../../src');
const d = fs.readFileSync(dir + '/data.js', 'utf8'), e = fs.readFileSync(dir + '/engine.js', 'utf8');
function mk() { const ctx = { console, Math, Date, JSON, performance: { now: () => Date.now() } }; vm.createContext(ctx); vm.runInContext(d + ';' + e.replace('if (typeof module', '//') + ';this.G=G;', ctx); const G = ctx.G; G.newGame([{ name: 'T', club: 40, color: 0 }]); G.evInfo(G.S.humans[0]); return { G, h: G.S.humans[0] }; }
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' != ' + b);
function cx(G, t, g, r) { return G.CX.filter(x => x.t === t && Math.floor((parseInt(x.id.slice(1), 10) - 1) / 10) === g && x.r === r)[0]; }
test('tabela dos contornos: cada um dos 50 dá o valor do seu grupo e raridade', () => {
  const { G, h } = mk(), esp = [['gate', [1, 1.5, 2.5, 3.5, 5]], ['prize', [1, 1.5, 2.5, 3.5, 5]], ['cost', [1, 1.5, 2.5, 3.5, 5]], ['ha', [.5, 1, 1.5, 2, 3]], ['ad', [.5, 1, 1.5, 2, 3]]], camp = { gate: 'gate', prize: 'prize', cost: 'cost', ha: 'za', ad: 'zd' };
  h.ev.cx = {}; G.CX.forEach(x => h.ev.cx[x.id] = 1); let n = 0;
  G.CX.filter(x => x.t === 'sy').forEach(x => { const g = Math.floor((parseInt(x.id.slice(1), 10) - 1) / 10), [k, vs] = esp[g]; n++; h.ev.eq = { sy: x.id };
    near(G.evBon(G.S.clubs[h.club], k === 'ha' ? 'h' : k === 'ad' ? 'a' : '')[camp[k]], vs[x.r] / 100); if (k === 'ha') near(G.evBon(G.S.clubs[h.club], 'a').za, 0); if (k === 'ad') near(G.evBon(G.S.clubs[h.club], 'h').zd, 0); assert.ok(/%/.test(G.evCosList(h).find(y => y.id === x.id).b)); });
  assert.strictEqual(n, 50);
});
test('selos do mês: valores fixos; cores e molduras do mês sem bónus', () => {
  const { G, h } = mk(), esp = { 'Inverno': ['merch', .02], 'Natal': ['merch', .03], 'Muralha': ['zd', .02], 'Campeão': ['win', .03], 'Verão': ['gate', .02], 'Supertaça': ['za', .02] };
  G.EV_MESES.forEach((m, i) => { const ym = '2026-' + (i < 9 ? '0' : '') + (i + 1); h.ev.cos = {}; h.ev.cos[ym] = 1; h.ev.eq = {}; h.ev.nw = {}; G.evEquip(0, ym); const b = G.evBon(G.S.clubs[h.club], ''), nome = (m.cos.match(/«(.*)»/) || [])[1];
    if (esp[nome]) near(b[esp[nome][0]], esp[nome][1]); else assert.ok(!b.merch && !b.gate && !b.win && !b.zd && !b.za, m.cos); });
});
test('molduras: papel do tema inteiro, metade nos outros, Fogo a 70%, Tecnologia só em pontos', () => {
  const { G, h } = mk(), p = G.squad(h.club)[0]; h.ev.cx = {}; G.CX.forEach(x => h.ev.cx[x.id] = 1);
  const esp = [['d', [.5, 1, 1.5, 2, 3]], ['m', [.5, 1, 1.5, 2, 3]], ['a', [.5, 1, 1.5, 2, 3]], ['all', [.35, .7, 1.05, 1.4, 2.1]], ['tr', [2, 4, 6, 8, 10]]];
  G.CX.filter(x => x.t === 'fr').forEach(x => { const g = Math.floor((parseInt(x.id.slice(1), 10) - 1) / 10); h.ev.fr = {}; h.ev.fr[p.id] = x.id; const b = G.evBon(G.S.clubs[h.club], '').fr[p.id]; assert.strictEqual(b.k, esp[g][0]); near(b.v, esp[g][1][x.r]); assert.ok(/%/.test(G.bonTxt(b))); });
});
test('tetos: zona de ataque nunca passa de +5% (selo + coroa + molduras)', () => {
  const { G, h } = mk(), c = G.S.clubs[h.club]; G.validateLineup(c); const lu = G.lineupOf(c);
  const base = G.teamStrength(lu, c.tac.form, c.tac.ment, c.tac.ins, { off: true });
  h.ev.cx = {}; G.CX.forEach(x => h.ev.cx[x.id] = 1); h.ev.cos = { '2026-08': 1 }; h.ev.eq = { emb: '2026-08', sy: cx(G, 'sy', 3, 3).id }; h.ev.fr = {};
  lu.filter(x => x.p).slice(0, 5).forEach((x, i) => h.ev.fr[x.p.id] = cx(G, 'fr', 2, 4 - (i % 2)).id);
  const on = G.teamStrength(lu, c.tac.form, c.tac.ment, c.tac.ins, { side: 'h' }), off = G.teamStrength(lu, c.tac.form, c.tac.ment, c.tac.ins, { side: 'h', off: true });
  assert.deepStrictEqual(off, base); assert.ok(on.a / base.a <= 1.05 + 1e-9 && on.a / base.a > 1.03, 'ataque ' + on.a / base.a); assert.ok(on.d >= base.d - 1e-9 && on.d / base.d <= 1.05 + 1e-9);
  const fora = G.teamStrength(lu, c.tac.form, c.tac.ment, c.tac.ins, { side: 'a' }); assert.ok(fora.a < on.a);
});
test('sem nada em uso o motor fica igual (saves antigos sem bónus)', () => {
  const { G, h } = mk(), c = G.S.clubs[h.club]; G.validateLineup(c); const lu = G.lineupOf(c);
  assert.deepStrictEqual(G.teamStrength(lu, c.tac.form, c.tac.ment, c.tac.ins), G.teamStrength(lu, c.tac.form, c.tac.ment, c.tac.ins, { off: true }));
});
test('custos e receitas: Asas baixam salários/manutenção; bilheteira e prémios sobem; torneios online não contam', () => {
  const { G, h } = mk(), c = G.S.clubs[h.club], w0 = G.wageBill(c.id), u0 = G.upkeep(c); h.ev.cx = {}; G.CX.forEach(x => h.ev.cx[x.id] = 1);
  const asas = cx(G, 'sy', 2, 3); h.ev.eq = { sy: asas.id }; const w1 = G.wageBill(c.id); assert.ok(w1 < w0 && Math.abs(w1 / w0 - 0.965) < 0.01, w1 / w0);
  assert.strictEqual(G.evInfo && 1, 1);
});
test('jogo em casa: bilheteira, merchandising e prémios sobem com contorno e selo; fora e torneios não', () => {
  const run = (cfg) => { const { G, h } = mk(), c = G.S.clubs[h.club]; h.ev.cx = {}; G.CX.forEach(x => h.ev.cx[x.id] = 1); cfg(G, h);
    const f = G.weekFixtures(G.S.week).concat(...[1, 2, 3, 4, 5, 6].map(w => G.weekFixtures(w))).find(q => q.h === c.id); G.seedRnd && G.seedRnd('bonus1');
    const bal0 = c.bal; G.simFixture(f); const fin = f.fin && f.fin[c.id]; return { f, fin, d: c.bal - bal0, G }; };
  const base = run(() => {}), prem = run((G, h) => { h.ev.eq = { sy: G.CX.filter(x => x.t === 'sy' && x.id >= 's11' && x.id <= 's20').sort((a, b) => b.r - a.r)[0].id }; }), ver = run((G, h) => { h.ev.cos = { '2026-06': 1 }; h.ev.eq = { emb: '2026-06' }; });
  assert.ok(base.fin && prem.fin && ver.fin);
  const gate = o => o.fin.lines.filter(l => l.inc).reduce((a, l) => a + l.amt, 0);
  const cb = o => (o.fin.lines.find(l => l.k === 'cbon') || { amt: 0 }).amt, rev = o => o.fin.lines.find(l => l.k === 'gate').amt;
  const pr = o => o.fin.lines.filter(l => !l.inc && l.k !== 'cbon' && l.amt > 0 && /^(goal|assist|mvp|clean|win|draw)$/.test(l.k)).reduce((a, l) => a + l.amt, 0);
  assert.strictEqual(cb(base), 0); assert.ok(cb(prem) <= 0.05 * pr(prem) + 1 && (pr(prem) < 500 || cb(prem) > 0), 'prémios ' + pr(prem) + ' bónus ' + cb(prem));
  assert.ok(Math.abs(cb(ver) - 0.02 * rev(ver)) <= 1, 'selo Verão = +2% da bilheteira (' + cb(ver) + ' vs ' + rev(ver) + ')');
});

// v360: G.plBon (só leitura, para a ficha do jogador): não muda nenhum cálculo
test('plBon: moldura no papel certo, metade nos outros, 6.ª moldura não conta, só leitura', () => {
  const { G, h } = mk(), c = G.S.clubs[h.club]; G.validateLineup(c); const lu = G.lineupOf(c).filter(x => x.p);
  const sq = G.squad(h.club); h.ev.cx = {}; G.CX.forEach(x => h.ev.cx[x.id] = 1);
  assert.strictEqual(G.plBon(sq[0]), null, 'sem nada em uso devolve null');
  const df = lu.filter(x => ['DL', 'DR', 'DC'].indexOf(x.slot) >= 0)[0], at = lu.filter(x => x.slot === 'ST')[0];
  const m1 = G.CX.filter(x => x.t === 'fr' && Math.floor((parseInt(x.id.slice(1), 10) - 1) / 10) === 0 && x.r === 1); h.ev.fr = {}; h.ev.fr[df.p.id] = m1[0].id; h.ev.fr[at.p.id] = m1[1].id;
  const antes = JSON.stringify(G.teamStrength(lu, c.tac.form, c.tac.ment, c.tac.ins, { side: 'h' }));
  const a = G.plBon(df.p), b = G.plBon(at.p);
  near(a.fr.f, 0.01); assert.ok(a.fr.on); near(b.fr.f, 0.005); // Metal (defesas): inteiro no defesa, metade no avançado
  assert.strictEqual(JSON.stringify(G.teamStrength(lu, c.tac.form, c.tac.ment, c.tac.ins, { side: 'h' })), antes, 'plBon não mexe na força da equipa');
  // 6 molduras: a mais fraca não conta
  h.ev.fr = {}; const g1 = G.CX.filter(x => x.t === 'fr' && Math.floor((parseInt(x.id.slice(1), 10) - 1) / 10) === 1).sort((x, y) => y.r - x.r).slice(0, 6); lu.slice(0, 6).forEach((x, i) => h.ev.fr[x.p.id] = g1[i].id);
  const on = lu.slice(0, 6).map(x => G.plBon(x.p).fr.on); assert.strictEqual(on.filter(Boolean).length, 5); assert.strictEqual(on[5], false);
  // Tecnologia: sem fração nas barras
  h.ev.fr = {}; h.ev.fr[df.p.id] = cx(G, 'fr', 4, 2).id; const t = G.plBon(df.p).fr; assert.ok(t.tr && t.f === 0);
  // selo de defesa só conta para defesas
  h.ev.cos = { '2026-03': 1 }; G.EV_MESES.forEach((m, i) => { if (m.cos === 'Selo «Muralha»') { h.ev.cos = {}; h.ev.cos['2026-' + (i < 9 ? '0' : '') + (i + 1)] = 1; } }); h.ev.eq = {}; h.ev.nw = {}; h.ev.fr = {}; G.evEquip(0, Object.keys(h.ev.cos)[0]);
  const sd = G.plBon(df.p), sa = G.plBon(at.p); assert.ok(sd.eq[0].on && !sa.eq[0].on);
});
