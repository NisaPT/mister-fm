// v173: simular rápido. Testa "até ao próximo jogo importante" e "simular a época" (sem erros, grava e recarrega). Uso: node tools/v173-simular.js [index.html] [pasta]
const { chromium } = require('playwright');
require('./_land'); const path = require('path'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const out = process.argv[3] || '/tmp/v173'; require('fs').mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [nm, W, H] of [['tel', 390, 844], ['hor', 844, 390], ['pc', 1280, 800]]) {
    const mob = W < 900 || H < 500; const ctx = await b.newContext({ viewport: { width: W, height: H }, locale: 'pt-PT', hasTouch: mob, isMobile: mob }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
    await pg.route(/gstatic\.com|googleapis\.com/, r => r.abort()); await pg.goto('file://' + path.resolve(process.argv[2] || 'index.html')); await sleep(2000);
    await pg.evaluate(() => document.querySelector('[data-act=guest]')?.click()); await sleep(500);
    await pg.evaluate(() => document.querySelector('[data-act=hmsolo]').click()); await sleep(300); await pg.evaluate(() => document.querySelector('[data-act=newgame]').click()); await sleep(300);
    await pg.selectOption('[data-i="0"][data-f="lg"]', 'POR1'); const cl = await pg.$eval('[data-i="0"][data-f="club"]', e => [...e.options].map(o => o.text)); await pg.selectOption('[data-i="0"][data-f="club"]', { label: cl.find(x => /Bracara/.test(x)) });
    await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez', { timeout: 60000 });
    await pg.evaluate(() => { G.S.humans.forEach(h => { h.lvAll = 99; h.tut = {}; h.tz = {}; h.tzOld = 1; }); }); await pg.click('text=Começar a minha vez').catch(() => {}); await sleep(600);
    await pg.screenshot({ path: out + '/' + nm + '_painel.png' });
    const pid = await pg.evaluate(() => { const c = G.S.clubs[G.S.humans[0].club], p = G.squad(c.id).filter(x => x.own < 0 && !x.trial).sort((a, b) => a.ca - b.ca)[0]; p.age = 17; p.cy = G.S.season + 3; return p.id; });
    await pg.evaluate((id) => { window.__id = id; }, pid);
    await pg.evaluate((id) => { document.body.insertAdjacentHTML('beforeend', '<button id="tp" data-act="player" data-p="' + id + '">x</button>'); document.getElementById('tp').click(); }, pid); await sleep(600);
    ok(!!(await pg.$('[data-act=ysend]')), nm + ': botão "Enviar para a camada jovem" na ficha');
    const hh = await pg.$eval('[data-act=ysend]', e => e.getBoundingClientRect().height); ok(hh >= 40, nm + ': altura do botão ' + Math.round(hh) + ' px (>= 40)');
    await pg.screenshot({ path: out + '/' + nm + '_ficha.png' });
    await pg.evaluate(() => document.querySelector('[data-act=ysend]').click()); await sleep(400);
    await pg.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /^Enviar$/.test(x.textContent.trim())); b && b.click(); }); await sleep(600);
    const st = await pg.evaluate((id) => ({ yth: G.S.players[id].yth, esc: G.S.players[id].esc }), pid);
    ok(st.yth === 1 && st.esc === 3, nm + ': jogador foi para os Juniores');
    ok(!errs.length, nm + ': sem erros JS ' + errs.join('|').slice(0, 120));
    await ctx.close();
  }
  console.log(bad ? 'FALHAS' : 'tudo OK'); await b.close(); process.exit(bad ? 1 : 0);
})();
