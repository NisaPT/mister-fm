// v238: sem botão Gravar; grava sozinho (VW=844 VH=390 node tools/v238-autogravar.js [2]  -> 2 = dois treinadores)
const { chromium } = require('playwright');
(async () => {
  const N = process.argv[2] === '2' ? 2 : 1, dir = '/tmp/v238-prof-' + N + '-' + process.pid;
  const ctx = await chromium.launchPersistentContext(dir, { viewport: { width: +(process.env.VW || 844), height: +(process.env.VH || 390) }, locale: 'pt-PT' }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
  let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  const meta = () => p.evaluate(() => new Promise(res => { const r = indexedDB.open('mister-fm'); r.onsuccess = () => { const q = r.result.transaction('meta').objectStore('meta').getAll(); q.onsuccess = () => res(q.result.map(x => x.when).sort().pop() || 0); }; r.onerror = () => res(-1); }));
  await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
  await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForTimeout(1500);
  await p.click('[data-act=setn][data-n="' + N + '"]').catch(() => {});
  for (let i = 0; i < N; i++) { await p.selectOption(`[data-i="${i}"][data-f="lg"]`, 'POR1'); await p.waitForTimeout(150); const cl = await p.$eval(`[data-i="${i}"][data-f="club"]`, e => [...e.options].map(o => o.text)); await p.selectOption(`[data-i="${i}"][data-f="club"]`, { label: cl[1 + i * 3] }); await p.fill(`[data-i="${i}"][data-f="name"]`, 'Teste' + i); }
  await p.click('[data-act=start]'); await p.waitForSelector('.t-act', { timeout: 90000 }).catch(() => {}); await p.waitForTimeout(3000); if (!(await p.$('.t-act'))) { console.log((await p.evaluate(() => document.body.innerText)).slice(0, 300)); }
  for (let k = 0; k < 6 && await p.$('[data-act=beginturn]'); k++) { await p.click('[data-act=beginturn]'); await p.waitForTimeout(600); }
  await p.evaluate(() => { const e = document.querySelector('.entov'); e && e.click(); }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelectorAll('.ov,.tzov,.entov').forEach(o => o.remove()));
  ok(!(await p.$('[data-act=save]')), 'sem botão Gravar no topo');
  ok(!!(await p.$('.t-act')), 'barra do topo presente');
  const t0 = await meta(); ok(t0 > 0, 'jogo já gravado ao começar (' + t0 + ')');
  // ação relevante: mudar mentalidade/tática -> grava sozinho em ~6 s
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=tactics]').click()); await p.waitForTimeout(500);
  const ment = await p.$('[data-act=ment]:not(.on)'); if (ment) await ment.evaluate(e => e.click()); else console.log('(sem botão de mentalidade)');
  await p.waitForTimeout(7500); const t1 = await meta(); ok(t1 > t0, 'ação de tática gravada sozinha');
  // ação sem autosaveSoon próprio: avançar dia + rede de segurança
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=home]').click()); await p.waitForTimeout(300);
  const wk = () => p.evaluate(() => G.S.week + '/' + G.S.season);
  await p.evaluate(() => { const b = document.querySelector('[data-act=endturn],#autobtn,[data-act=autoday]'); b && b.click(); }); await p.waitForTimeout(2500);
  // esconder a página força gravação imediata
  const w1 = await wk(); await p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pagehide')); }); await p.waitForTimeout(800);
  const t2 = await meta(); ok(t2 >= t1, 'meta lida após sair (' + w1 + ')');
  // recarregar a meio e ver que retoma no mesmo ponto
  const before = await p.evaluate(() => JSON.stringify([G.S.week, G.S.season, G.S.day]));
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(1200);
  await p.reload(); await p.waitForTimeout(5000);
  const after = await p.evaluate(() => typeof G !== 'undefined' && G.S ? JSON.stringify([G.S.week, G.S.season, G.S.day]) : 'sem jogo');
  ok(after === before, 'recarregar retoma no mesmo ponto ' + before + ' vs ' + after);
  ok(!(await p.$('[data-act=save]')), 'ainda sem botão Gravar depois de recarregar');
  for (let k = 0; k < 3 && await p.$('[data-act=beginturn]'); k++) { await p.click('[data-act=beginturn]'); await p.waitForTimeout(800); } await p.evaluate(() => document.querySelectorAll('.ov,.tzov,.entov').forEach(o => o.remove()));
  await p.evaluate(() => { const b = document.querySelector('[data-act=tab][data-t=menu]'); b && b.click(); }); await p.waitForTimeout(500);
  ok(!!(await p.$('[data-act=export]')), 'Exportar ficheiro continua nas Opções'); ok(!(await p.$('.panel [data-act=save]')), 'sem «Gravar agora» nas Opções');
  await p.screenshot({ path: '/tmp/v238-' + N + '.png' });
  ok(errs.length === 0, 'sem erros de JS ' + errs.join(' | '));
  await ctx.close(); console.log(bad ? 'FALHOU' : 'PASSOU'); process.exit(bad ? 1 : 0);
})();
