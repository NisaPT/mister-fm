// v167: Tática (auditoria Diogo D1/D2/D8/D4/D9). Capturas + verificações em 3 tamanhos. Uso: node tools/v167-tatica.js [index.html] [pasta]
const { chromium } = require('playwright');
require('./_land'); const path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const file = 'file://' + path.resolve(process.argv[2] || 'index.html'), out = process.argv[3] || '/tmp/v167';
require('fs').mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [nm, W, H] of [['tel', 390, 844], ['se', 360, 640], ['hor', 844, 390], ['pc', 1280, 800]]) {
    const mob = W < 900 || H < 500; const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, locale: 'pt-PT', hasTouch: mob, isMobile: mob });
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
    await pg.route(/gstatic\.com|googleapis\.com/, r => r.abort()); await pg.goto(file); await sleep(2000);
    await pg.evaluate(() => { const g = document.querySelector('[data-act=guest]'); g && g.click(); }); await sleep(500);
    await pg.evaluate(() => document.querySelector('[data-act=hmsolo]').click()); await sleep(300); await pg.evaluate(() => document.querySelector('[data-act=newgame]').click()); await sleep(300);
    await pg.selectOption('[data-i="0"][data-f="lg"]', 'POR1'); await sleep(150);
    const cl = await pg.$eval('[data-i="0"][data-f="club"]', e => [...e.options].map(o => o.text)); await pg.selectOption('[data-i="0"][data-f="club"]', { label: cl.find(x => /Bracara/.test(x)) });
    await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez', { timeout: 60000 });
    await pg.evaluate(() => { G.S.humans.forEach(h => { h.lvAll = 1; h.tut = {}; }); });
    await pg.click('text=Começar a minha vez').catch(() => {}); await sleep(500);
    await pg.evaluate(() => { document.querySelectorAll('.tut,.tutc,[data-act=tutskip]').forEach(e => e.dataset.act === 'tutskip' && e.click()); });
    await pg.evaluate(() => { const t = document.querySelector('[data-act=tab][data-t=tactics],[data-tab=tactics],[data-k=tactics]'); t && t.click(); }); await sleep(600);
    const r = await pg.evaluate(() => {
      const names = [...document.querySelectorAll('.pitch .pn')].map(e => ({ t: e.textContent.trim(), cut: e.scrollWidth > e.clientWidth + 1 }));
      const lg = document.querySelector('.nx-xi .legend'), nav = document.querySelector('.nx-bar, nav, .bnav, #nav');
      const lr = lg && lg.getBoundingClientRect(); const small = [...document.querySelectorAll('.nx-tac *')].filter(e => e.children.length === 0 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 10.5 && e.getBoundingClientRect().width > 0).length;
      return { names, leg: lr && [Math.round(lr.top), Math.round(lr.bottom)], vh: innerHeight, small, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, pc: document.querySelector('.pitch') && document.querySelector('.pitch').getBoundingClientRect().height };
    });
    console.log(nm, JSON.stringify(r.names.map(n => n.t + (n.cut ? '…' : ''))), 'legenda', r.leg, 'vh', r.vh, 'pitchH', r.pc, 'pequenos<10.5', r.small);
    ok(!r.names.some(n => /^(de|da|do|dos|das|di|van|von|le|la|el|al)\.?$/i.test(n.t.replace(/…/g, ''))), nm + ': nenhum nome reduzido a partícula');
    ok(r.sw <= r.cw, nm + ': sem scroll horizontal'); ok(!errs.length, nm + ': sem erros JS ' + errs.join('|'));
    await pg.screenshot({ path: out + '/' + nm + '_tactics_topo.png' });
    await pg.evaluate(() => { const l = document.querySelector('.nx-xi .legend'); l && l.scrollIntoView({ block: 'center' }); }); await sleep(300);
    await pg.screenshot({ path: out + '/' + nm + '_tactics_legenda.png' });
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
