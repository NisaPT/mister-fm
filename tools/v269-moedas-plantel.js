// v269: mudar a posição (50 moedas Mister) e baixar o salário 10% (25, 1 vez por contrato) (node tools/v269-moedas-plantel.js)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h, tag] of [[844, 390, "hor"], [667, 375, "hor2"], [1280, 720, "pc"]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    const ev = (f, a) => p.evaluate(f, a);
    // escolhe um MC e um GK do plantel principal
    const ids = await ev(() => { const sq = G.squad(G.S.humans[0].club).filter(x => !x.yth); return { mc: sq.filter(x => x.pos === 'MC' || x.pos === 'DC')[0].id, gk: sq.filter(x => x.pos === 'GK')[0].id, o: sq[1].id }; });
    // --- sem moedas ---
    await ev(() => { G.S.humans[0].mm = 10; });
    let r = await ev(i => { const q = G.S.players[i.mc]; return { r: G.changePos(0, i.mc, G.posOpts(q)[0].pos), pos: q.pos, ca: q.ca, mm: G.S.humans[0].mm }; }, ids);
    ok(!r.r.ok && /50 moedas/.test(r.r.txt) && r.mm === 10, tag + ': posição sem moedas recusa e não cobra');
    await ev(i => { const q = G.S.players[i.mc]; q.wage = 1000; q.cy = G.S.season + 2; delete q.wcut; }, ids);
    r = await ev(i => ({ r: G.wageCut(0, i.mc), w: G.S.players[i.mc].wage }), ids); ok(!r.r.ok && r.w === 1000 && /40 moedas/.test(r.r.txt), tag + ': salário sem moedas recusa');
    // --- posição ---
    await ev(() => { G.S.humans[0].mm = 120; });
    const b0 = await ev(i => { const q = G.S.players[i.mc]; return { pos: q.pos, ca: q.ca, opts: G.posOpts(q) }; }, ids);
    r = await ev(i => { const q = G.S.players[i.mc]; return { r: G.changePos(0, i.mc, 'GK'), q: q.pos }; }, ids); ok(!r.r.ok && r.q === b0.pos, tag + ': não se muda para guarda-redes');
    r = await ev(i => ({ r: G.changePos(0, i.gk, 'DC') }), ids); ok(!r.r.ok, tag + ': não se muda um guarda-redes');
    r = await ev(i => ({ r: G.changePos(0, i.mc, 'ZZ') }), ids); ok(!r.r.ok, tag + ': posição inválida recusada');
    const o0 = b0.opts[0]; r = await ev(a => { const q = G.S.players[a.id]; const x = G.changePos(0, a.id, a.pos); return { x, pos: q.pos, ca: q.ca, mm: G.S.humans[0].mm }; }, { id: ids.mc, pos: o0.pos });
    ok(r.x.ok && r.pos === o0.pos && r.ca === o0.ca && r.ca <= b0.ca && r.ca >= b0.ca * 0.9 && r.mm === 70, tag + ': mudou ' + b0.pos + '→' + r.pos + ', qualidade ' + b0.ca + '→' + r.ca + ', cobrou 50 (120→' + r.mm + ')');
    // --- salário ---
    await ev(i => { const q = G.S.players[i.o]; q.wage = 1000; q.cy = G.S.season + 2; delete q.wcut; G.S.humans[0].mm = 200; delete G.S.humans[0].cutS; }, ids);
    r = await ev(i => { const q = G.S.players[i.o]; const x = G.wageCut(0, i.o); return { x, w: q.wage, mm: G.S.humans[0].mm }; }, ids);
    ok(r.x.ok && r.w === 900 && r.mm === 160, tag + ': 1000→900 e cobrou 40 (200→' + r.mm + ')');
    r = await ev(i => ({ x: G.wageCut(0, i.o), w: G.S.players[i.o].wage, mm: G.S.humans[0].mm }), ids);
    ok(!r.x.ok && r.w === 900 && r.mm === 160 && /renovado/.test(r.x.txt), tag + ': 2.ª baixa no mesmo contrato recusada');
    r = await ev(i => { const q = G.S.players[i.o]; const x = G.renew(i.o, G.renewDemand(q) + 50, 3); return { x, used: G.wageCutUsed(q), w: q.wage }; }, ids);
    ok(r.x.ok && !r.used, tag + ': renovar repõe a possibilidade (salário ' + r.w + ')');
    r = await ev(i => { const q = G.S.players[i.o]; const w0 = q.wage; const x = G.wageCut(0, i.o); return { x, w0, w: q.wage, mm: G.S.humans[0].mm }; }, ids);
    ok(r.x.ok && r.w === Math.max(150, Math.round(r.w0 * 0.9 / 10) * 10) && r.mm === 120, tag + ': nova baixa depois da renovação (' + r.w0 + '→' + r.w + ')');
    // máximo de 3 cortes por época (já foram 2: 1.º e depois da renovação)
    await ev(i => { const q = G.S.players[i.o]; G.renew(i.o, G.renewDemand(q) + 50, 3); }, ids);
    r = await ev(i => ({ x: G.wageCut(0, i.o) }), ids); ok(r.x.ok, tag + ': 3.º corte da época');
    await ev(i => { const q = G.S.players[i.o]; G.renew(i.o, G.renewDemand(q) + 50, 3); }, ids);
    r = await ev(i => ({ x: G.wageCut(0, i.o), mm: G.S.humans[0].mm, left: G.cutsLeft(G.S.humans[0]) }), ids); ok(!r.x.ok && /3 salários/.test(r.x.txt) && r.mm === 80 && r.left === 0, tag + ': 4.º corte da época recusado');
    r = await ev(i => { G.S.season++; const l = G.cutsLeft(G.S.humans[0]); const x = G.wageCut(0, i.o); G.S.season--; return { l, x }; }, ids); ok(r.l === 3 && r.x.ok, tag + ': na época seguinte repõe-se');
    await ev(() => { G.S.humans[0].cutS = [G.S.season, 0]; });
    // mínimo
    await ev(i => { const q = G.S.players[i.o]; q.wage = 150; q.cy = G.S.season + 1; delete q.wcut; G.S.humans[0].mm = 100; }, ids);
    r = await ev(i => ({ x: G.wageCut(0, i.o), mm: G.S.humans[0].mm, w: G.S.players[i.o].wage }), ids); ok(!r.x.ok && r.w === 150 && r.mm === 100, tag + ': no salário mínimo recusa e não cobra');
    await ev(i => { const q = G.S.players[i.o]; q.wage = 160; delete q.wcut; }, ids);
    r = await ev(i => ({ x: G.wageCut(0, i.o), w: G.S.players[i.o].wage }), ids); ok(r.x.ok && r.w === 150, tag + ': 160 nunca desce de 150');
    // save antigo (sem p.wcut) e jogador de outro clube
    r = await ev(() => { const q = Object.values(G.S.players).filter(x => x.club >= 0 && x.club !== G.S.humans[0].club)[0]; return { x: G.wageCut(0, q.id), y: G.changePos(0, q.id, 'DC') }; });
    ok(!r.x.ok && !r.y.ok, tag + ': jogador de outro clube recusado');
    // --- ecrã: botões, confirmação, animação ---
    await ev(i => { G.S.humans[0].mm = 100; const q = G.S.players[i.mc]; q.pos = 'MC'; q.wage = 2000; q.cy = G.S.season + 2; delete q.wcut; document.querySelectorAll('.ov,.entov,.hqov').forEach(o => o.remove()); }, ids);
    await ev(i => { UI_open(i.mc); function UI_open(id) { const e = document.createElement('div'); e.setAttribute('data-act', 'player'); e.setAttribute('data-p', id); document.body.appendChild(e); e.click(); e.remove(); } }, ids);
    await p.waitForSelector('[data-act=pchg]'); ok(await p.isVisible('[data-act=pcut]'), tag + ': ficha mostra os 2 botões');
    await p.click('[data-act=pchg]'); await p.waitForSelector('[data-act=pchgsel]'); await p.screenshot({ path: '/tmp/v269-pos-' + tag + '.png' });
    ok(/50 moedas Mister/.test(await p.textContent('.pnmod')), tag + ': mostra custo 50');
    await p.click('[data-act=pchgsel]'); await p.waitForSelector('[data-act=confirmyes]'); ok(/50 moedas Mister \(tens 100, ficas com 50\)/.test(await p.textContent('.modal')), tag + ': confirmação mostra custo e saldo');
    await p.screenshot({ path: '/tmp/v269-conf-' + tag + '.png' });
    await p.click('[data-act=confirmyes]'); await p.waitForTimeout(250);
    ok(await ev(() => !!document.querySelector('.mmspend')), tag + ': animação disparada');
    ok((await ev(() => G.S.humans[0].mm)) === 50, tag + ': cobrou 50 pelo ecrã');
    await p.waitForSelector('[data-act=pcut]'); await p.click('[data-act=pcut]'); await p.waitForSelector('[data-act=confirmyes]'); ok(/de .* para .*1\.800|1 800|1800/.test(await p.textContent('.modal')) || /por semana/.test(await p.textContent('.modal')), tag + ': confirmação do salário');
    await p.click('[data-act=confirmyes]'); await p.waitForTimeout(250);
    ok((await ev(() => G.S.humans[0].mm)) === 10 && (await ev(i => G.wageCutUsed(G.S.players[i.mc]), ids)), tag + ': baixou pelo ecrã (moedas 25)');
    ok(await p.isDisabled('text=/Salário −10% \\(já usado\\)/'), tag + ': botão fica desativado depois de usado');
    ok(await ev(() => document.documentElement.scrollWidth <= innerWidth), tag + ': cabe na largura');
    // gravar e carregar mantém o contador
    r = await ev(i => { const s = G.serialize(); G.load(s); return { used: G.wageCutUsed(G.S.players[i.mc]) }; }, ids); ok(r.used, tag + ': gravar/carregar mantém o contador');
    ok(!errs.length, tag + ': sem erros JS ' + errs.join('|')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
