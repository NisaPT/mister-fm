// v359: login diário com dinheiro e moedas Mister. Servidor simulado com as regras reais (functions/login-diario-core.js).
// Uso: node tools/v359-login-diario.js [pasta-das-capturas]   (844x390 e 1280x720)
const { chromium } = require('playwright'), core = require('../functions/login-diario-core.js'), fs = require('fs');
const out = process.argv[2] || '/tmp/v359'; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript((C) => {
      try { localStorage.setItem('mfm_story', '1'); } catch (e) {}
      const RD = Date; let fake = null; // relógio do aparelho que se pode andar para a frente (new Date() e Date.now())
      window.__setNow = (ms) => { fake = ms - RD.now(); };
      window.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(RD.now() + (fake || 0)); } static now() { return RD.now() + (fake || 0); } };
      window.__SRV = { ld: null, agora: Date.parse('2027-03-10T12:00:00Z'), calls: 0 };
      // servidor simulado com as mesmas regras do login-diario.js
      const dia = (ms) => new Date(ms).toISOString().slice(0, 10), ont = (ms) => dia(ms - 86400e3);
      const seqHoje = (ld, a) => ld && ld.dia === ont(a) && ld.seq >= 1 && ld.seq < 7 ? ld.seq + 1 : 1;
      const viva = (ld, a) => !ld ? 0 : ld.dia === dia(a) ? ld.seq : ld.dia === ont(a) && ld.seq < 7 ? ld.seq : 0;
      window.__install = () => { window.MISTER_AUTH = { signedIn: () => true, user: () => ({ uid: 'u1', name: 'Teste', anon: false }), onChange: () => {}, bonus: {
        loginDiario: (so) => { const S = window.__SRV, a = S.agora; S.calls++; const ld = S.ld, hoje = dia(a); const P = C.PREMIOS;
          if (ld && ld.dia === hoje) return Promise.resolve({ estado: 'ja', dia: hoje, seq: ld.seq, hoje: true, premio: P[ld.seq - 1] });
          const seq = seqHoje(ld, a); if (so) return Promise.resolve({ estado: 'pronto', dia: hoje, seq: viva(ld, a), hoje: false, premio: P[seq - 1] });
          S.ld = { dia: hoje, seq }; return Promise.resolve({ estado: 'creditado', dia: hoje, seq, hoje: true, premio: P[seq - 1] }); } } }; };
    }, { PREMIOS: core.PREMIOS });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    const clear = () => p.evaluate(() => { document.querySelectorAll('.entov,.ov,.hqov,.tzov,.pzov').forEach(o => o.remove()); });
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; h.xp = 1e6; }); await clear();
    // dia real de hoje (UTC) no servidor simulado: o jogo compara com a data do aparelho
    const st = () => p.evaluate(() => { const h = G.S.humans[0]; return { bal: G.S.clubs[h.club].bal, mm: G.mmOf(h), lgd: h.lgd || '' }; });
    const s0 = await st();
    await p.evaluate(() => { window.__SRV.agora = Date.now(); window.__install(); window.render && window.render(); });
    // força o ciclo de desenho
    await p.click('.rail2 [data-act=tab][data-t=news]'); await p.waitForTimeout(1500); await p.click('.rail2 [data-act=tab][data-t=home]'); await p.waitForTimeout(1500);
    let s1 = await st(); ok(s1.bal - s0.bal === 25000, w + ': dia 1 pagou 25 000 € (' + (s1.bal - s0.bal) + ')');
    await p.click('.rail2 [data-act=tab][data-t=news]'); await p.waitForTimeout(500); await p.click('.rail2 [data-act=tab][data-t=home]'); await p.waitForTimeout(800);
    const s2 = await st(); ok(s2.bal === s1.bal, w + ': o mesmo dia não paga outra vez');
    // dia 2 a 7: avança o relógio do servidor e do aparelho
    for (let d = 2; d <= 7; d++) {
      await p.evaluate(() => { window.__SRV.agora += 86400e3; window.__setNow(window.__SRV.agora); }); // mesmo dia no aparelho e no servidor
      await p.evaluate(() => { const T = window.__T; });
      const a = await st(); await p.evaluate(() => { window.__lt = 0; });
      // o relógio do jogo (intervalo de 10 min) é saltado pondo LG.ts atrás: reabre o ecrã
      await p.evaluate(() => { try { LG.ts = 0; } catch (e) {} });
      await clear(); await p.click('.rail2 [data-act=tab][data-t=news]'); await p.waitForTimeout(400); await clear(); await p.click('.rail2 [data-act=tab][data-t=home]'); await p.waitForTimeout(900);
      const z = await st(), exp = d === 7 ? [0, 15] : [[25000, 50000, 100000, 150000, 200000, 250000][d - 1], 0];
      ok(d === 7 ? z.mm - a.mm === 15 : z.bal - a.bal === exp[0], w + ': dia ' + d + ' pagou ' + (d === 7 ? '15 moedas Mister' : exp[0] + ' €'));
    }
    await clear(); await p.click('[data-act=calev]'); await p.waitForTimeout(400); await p.click('[data-act=caltab][data-k=login]'); await p.waitForTimeout(500);
    await p.screenshot({ path: out + '/login-' + w + '.png' });
    const txt = await p.$eval('.calw', e => e.innerText); ok(/775 000/.test(txt) && /15 moedas Mister/.test(txt) && !/Ouro|loja/i.test(txt), w + ': textos do login (sem Ouro nem loja)');
    const ov = await p.$eval('.calm', e => e.scrollWidth <= e.clientWidth + 1); ok(ov, w + ': sem deslizar na horizontal');
    await p.click('[data-act=caltab][data-k=ev]'); await p.waitForTimeout(400); await p.screenshot({ path: out + '/eventos-' + w + '.png' });
    ok(errs.length === 0, w + ': sem erros na consola ' + errs.join(' | ')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
