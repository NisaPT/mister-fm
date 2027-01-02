// v361/v362: receber prémios dos Trilhos e estado de cada marco. Uso: node tools/v361-trilhos-receber.js [pasta]  (844x390 e 1280x720)
const { chromium } = require('playwright'), fs = require('fs');
const out = process.argv[2] || '/tmp/v360'; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [w, h] of [[844, 390], [1280, 720]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForSelector('.su');
    await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
    await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
    const n = (s) => p.$$eval(s, e => e.length), txt = () => p.$eval('.trsv', e => e.textContent);
    const claim = async () => { await p.evaluate(() => { let e = document.querySelector('.trnode.cl'); while (e && !e.classList.contains('trhit')) e = e.nextElementSibling; e.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); await p.waitForSelector('.pfx', { timeout: 3000 }); await p.waitForTimeout(1300); };
    const endFx = async () => { await p.evaluate(() => { const o = document.querySelector('.pfx'); if (o) o.remove(); }); await p.waitForTimeout(300); };
    await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; h.tr = { w: { v: 16, p: 1, c: 0, hi: 16 }, g: { v: 200, p: 2, c: 0, hi: 200 }, a: { v: 50, p: 1 } }; document.querySelectorAll('.entov,.ov,.hqov,.tzov,.pzov').forEach(o => o.remove()); });
    await p.click('[data-act=calev]'); await p.waitForTimeout(400); await p.click('[data-act=caltab][data-k=tr]'); await p.waitForTimeout(600);
    ok(await n('.trnode.cl') === 1 && /RECEBER/.test(await txt()), w + ': marco por receber brilha com «RECEBER»');
    await p.screenshot({ path: out + '/tr-pendente-' + w + '.png' });
    const xp0 = await p.evaluate(() => G.S.humans[0].xp || 0);
    await claim(); await p.screenshot({ path: out + '/tr-animacao-' + w + '.png' }); await endFx();
    ok(await p.evaluate(() => G.S.humans[0].xp) - xp0 === 5, w + ': +5 XP recebido');
    ok(await n('.trnode.cl') === 0 && await n('.trok') === 1 && /RECEBIDO/.test(await txt()), w + ': marco recebido com visto e «RECEBIDO»');
    await p.screenshot({ path: out + '/tr-recebido-' + w + '.png' });
    await p.evaluate(() => { const r = document.querySelector('.trok'); let e = r; while (e && !(e.classList && e.classList.contains('trhit'))) e = e.nextElementSibling; e.dispatchEvent(new MouseEvent('click', { bubbles: true })); }); await p.waitForTimeout(300);
    ok(/Já recebeste/.test(await p.evaluate(() => document.body.innerText)), w + ': tocar num recebido dá aviso');
    await p.click('[data-act=trk][data-k=a]'); await p.waitForTimeout(400);
    ok(await n('.trok') === 1 && await n('.trnode.cl') === 0, w + ': save antigo (sem c): marco já pago aparece como recebido');
    await p.click('[data-act=trk][data-k=g]'); await p.waitForTimeout(400);
    ok(await n('.trnode.cl') === 2, w + ': golos com 2 marcos por receber');
    await claim(); await endFx(); await claim(); await p.screenshot({ path: out + '/tr-caixa-' + w + '.png' }); await endFx();
    ok(await p.evaluate(() => G.S.humans[0].pz.q.length) === 1 && await n('.trok') === 2, w + ': caixa no inventário, 2 marcos recebidos');
    ok(errs.length === 0, w + ': sem erros na consola ' + errs.join(' | ')); await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
