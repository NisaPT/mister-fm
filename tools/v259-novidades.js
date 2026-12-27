// v259: popup «Novidades». Uso: node tools/v259-novidades.js  (capturas em /tmp/v259-*.png)
const { chromium } = require('playwright');
(async () => {
 let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
 for (const [nm, W, H] of [['hor844', 844, 390], ['hor667', 667, 375], ['hor740x330', 740, 330], ['pc1280', 1280, 800]]) {
  const ctx = await chromium.launchPersistentContext('/tmp/v259-' + nm + process.pid, { viewport: { width: W, height: H }, locale: 'pt-PT' }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
  await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
  const url = 'file://' + process.cwd() + '/index.html';
  await p.goto(url); await p.waitForTimeout(1500);
  // A) jogador novo: cria o jogo, não vê o popup e fica marcado na versão atual
  await p.selectOption('[data-i="0"][data-f="lg"]', 'POR1'); await p.waitForTimeout(150);
  const cl = await p.$eval('[data-i="0"][data-f="club"]', e => [...e.options].map(o => o.text)); await p.selectOption('[data-i="0"][data-f="club"]', { label: cl[1] }); await p.fill('[data-i="0"][data-f="name"]', 'Teste');
  await p.click('[data-act=start]'); await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(2500);
  ok(!await p.$('.newsov'), nm + ': jogador novo não vê o popup');
  const cur = await p.evaluate(() => +APP_V.slice(1)); const k1 = await p.evaluate(() => localStorage.getItem('mister.news')); ok(+k1 === cur, nm + ': jogador novo marcado na v' + cur + ' (' + k1 + ')');
  await p.evaluate(() => { G.S.humans.forEach(h => { h.lvAll = 99; h.tut = {}; h.ent = 1; }); document.querySelectorAll('.ov,.tzov,.entov').forEach(o => o.remove()); });
  await p.waitForTimeout(800);
  // B) jogador antigo (viu até à v250): reabre e vê só o que veio depois, uma vez
  await p.evaluate(() => localStorage.setItem('mister.news', '250')); await p.goto(url); await p.waitForSelector('.newsov', { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(500);
  ok(!!await p.$('.newsov'), nm + ': jogador antigo vê o popup');
  const lis = await p.$$eval('.newslist li', l => l.map(x => x.textContent)); ok(lis.length > 3, nm + ': junta várias versões (' + lis.length + ' itens)');
  ok(!lis.some(t => /Torneios online\s*Uma taça/.test(t)), nm + ': não repete o que já viu (v231)');
  await p.screenshot({ path: '/tmp/v259-' + nm + '-1.png' });
  const box = await p.$eval('.newsask', e => { const r = e.getBoundingClientRect(); return [r.top >= 0, r.bottom <= innerHeight, r.width <= innerWidth]; }); ok(box.every(Boolean), nm + ': cabe no ecrã ' + box);
  const bv = await p.$eval('.newsask [data-act=newsok]', b => { const r = b.getBoundingClientRect(); return r.bottom <= innerHeight && r.right <= innerWidth && r.top >= 0; }); ok(bv, nm + ': botão Continuar visível');
  ok(+await p.evaluate(() => localStorage.getItem('mister.news')) === cur, nm + ': guardou a versão vista');
  await p.click('[data-act=newsok]'); await p.waitForTimeout(500); ok(!await p.$('.newsov'), nm + ': fecha com Continuar');
  await p.goto(url); await p.waitForSelector('.t-act', { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(1500);
  ok(!await p.$('.newsov'), nm + ': não volta a aparecer na mesma versão');
  // C) sem marca (já jogava antes desta função): vê tudo desde a v231
  await p.evaluate(() => localStorage.removeItem('mister.news')); await p.goto(url); await p.waitForSelector('.newsov', { timeout: 30000 }).catch(() => {}); await p.waitForTimeout(500);
  const all = await p.$$eval('.newslist li', l => l.length); ok(all >= 15, nm + ': sem marca mostra o histórico (' + all + ')');
  await p.screenshot({ path: '/tmp/v259-' + nm + '-2.png' });
  // D) não abre por cima de outro popup: com um popup aberto fica à espera
  await p.click('[data-act=newsok]'); await p.waitForTimeout(300);
  await p.evaluate(() => localStorage.setItem('mister.news', '250'));
  await p.evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<div class="ov"><div class="modal">outro</div></div>'); document.querySelector('[data-act=tab][data-t=youth]').click(); }); await p.waitForTimeout(400);
  ok(!await p.$('.newsov'), nm + ': espera por outros popups');
  await p.evaluate(() => { document.querySelectorAll('.ov').forEach(o => o.remove()); document.querySelector('[data-act=tab][data-t=news]').click(); }); await p.waitForTimeout(400);
  ok(!!await p.$('.newsov'), nm + ': aparece depois de os outros fecharem');
  ok(!errs.length, nm + ': sem erros ' + errs.join('|'));
  await ctx.close();
 }
 process.exit(bad ? 1 : 0);
})();
