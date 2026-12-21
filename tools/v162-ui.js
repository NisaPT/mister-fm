// v162: teste do ecrã Recompensas com a app Android simulada (AdMob e servidor falsos). Uso: node tools/v162-ui.js [index.html] [pasta de capturas]
const { chromium } = require('playwright');
require('./_land'); const path = require('path');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const file = 'file://' + path.resolve(process.argv[2] || 'index.html'), out = process.argv[3] || '/tmp/v162';
require('fs').mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [nm, W, H] of [['tel', 390, 844], ['hor', 844, 390], ['pc', 1280, 800]]) {
    const mob = W < 900 || H < 500; const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, locale: 'pt-PT', hasTouch: mob, isMobile: mob });
    const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
    await pg.addInitScript(() => {
      window.__log = []; window.__consent = 0; window.__ssv = null;
      const AdMob = { initialize: async () => {}, requestConsentInfo: async () => ({ status: 'REQUIRED', isConsentFormAvailable: true, canRequestAds: false }), showConsentForm: async () => { window.__consent++; return { status: 'OBTAINED', canRequestAds: true }; },
        showPrivacyOptionsForm: async () => {}, addListener: async (ev, cb) => { window.__cb = cb; return { remove() {} }; }, prepareRewardVideoAd: async o => { window.__ssv = o.ssv; window.__log.push('prepare'); }, showRewardVideoAd: async () => { window.__log.push('show'); window.__cb && window.__cb(); return {}; } };
      window.Capacitor = { isNativePlatform: () => true, registerPlugin: n => n === 'AdMob' ? AdMob : null, getPlatform: () => 'android' };
    });
    await pg.route(/gstatic\.com|googleapis\.com/, r => r.abort()); await pg.goto(file); await sleep(2000);
    await pg.evaluate(() => { const g = document.querySelector('[data-act=guest]'); g && g.click(); }); await sleep(500);
    await pg.evaluate(() => {
      window.__srv = { din: 3, buf: 3, ouro: 1, p: 0, last: 'din' };
      window.MISTER_AUTH = Object.assign(window.MISTER_AUTH || {}, { signedIn: () => true, anon: () => false, ads: { has: () => true,
        estado: m => Promise.resolve({ restam: { din: m === 'mundo' ? 2 : __srv.din, buf: __srv.buf, ouro: __srv.ouro }, ouroOk: true }),
        pedir: (t, m) => { __srv.last = t; return Promise.resolve({ nonce: 'a'.repeat(32), userId: 'u1', restam: { din: __srv.din, buf: __srv.buf, ouro: __srv.ouro } }); },
        reclamar: n => { if (!__srv.p) { __srv.p = 1; return Promise.resolve({ pendente: true }); } __srv.p = 0; if (__srv.last === 'din') __srv.din--; else __srv.buf--; const o = __srv.ouro; __srv.ouro = 0; return Promise.resolve({ ok: true, tipo: __srv.last, modo: 'solo', ouro: o, gold: 5, restam: { din: __srv.din, buf: __srv.buf, ouro: 0 } }); } } });
    });
    await pg.evaluate(() => document.querySelector('[data-act=hmsolo]').click()); await sleep(300); await pg.evaluate(() => document.querySelector('[data-act=newgame]').click()); await sleep(300);
    await pg.selectOption('[data-i="0"][data-f="lg"]', 'POR1'); await sleep(150);
    const cl = await pg.$eval('[data-i="0"][data-f="club"]', e => [...e.options].map(o => o.text)); await pg.selectOption('[data-i="0"][data-f="club"]', { label: cl.find(x => /Bracara/.test(x)) });
    await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez', { timeout: 60000 });
    await pg.evaluate(() => { G.S.humans.forEach(h => { h.lvAll = 1; h.tut = {}; }); });
    await pg.click('text=Começar a minha vez'); await sleep(500);
    await pg.evaluate(() => { document.querySelectorAll('.ov').forEach(e => e.remove()); });
    await pg.evaluate(() => { const c = G.S.clubs[G.S.humans[0].club]; c.tv = 80000; window.__b0 = c.bal; });
    for (let i = 0; i < 3 && !await pg.$('[data-act=adcash]'); i++) { await pg.evaluate(() => { const t = document.querySelector('[data-act=tab][data-t=rewards]'); if (t) t.click(); else { const o = document.querySelector('[data-act=tab][data-t=opts]'); o && o.click(); } }); await sleep(600); }
    ok(!!await pg.$('[data-act=adcash]'), nm + ': botão de dinheiro existe');
    ok(!await pg.$('[data-act=adpack]'), nm + ': sem botão de pack');
    ok((await pg.$$('[data-act=adbuff]')).length === 2, nm + ': 2 bónus a solo');
    const txt = await pg.evaluate(() => document.querySelector('.nx').innerText); ok(/12 mil/.test(txt), nm + ': mostra 12 mil € (' + (txt.match(/ganhar [^\n]*/) || [''])[0] + ')'); ok(!/pack/i.test(txt), nm + ': sem a palavra pack');
    await pg.screenshot({ path: out + '/' + nm + '_recompensas.png' });
    await pg.click('[data-act=adcash]'); await sleep(5000);
    const r = await pg.evaluate(() => ({ b: G.S.clubs[G.S.humans[0].club].bal - window.__b0, log: window.__log.join(','), ssv: window.__ssv, consent: window.__consent, din: __srv.din, toast: (document.querySelector('.toast') || {}).innerText }));
    ok(r.b === 12000, nm + ': +12 000 € no clube (' + r.b + ')'); ok(r.consent === 1, nm + ': formulário UMP mostrado antes do 1.º anúncio'); ok(r.ssv && r.ssv.userId === 'u1' && r.ssv.customData === 'a'.repeat(32), nm + ': SSV com userId e nonce ' + JSON.stringify(r.ssv)); ok(r.din === 2, nm + ': servidor contou 1 (' + r.din + ')'); ok(/Ouro/.test(r.toast || ''), nm + ': mensagem com Ouro: ' + r.toast);
    await pg.click('[data-act=adbuff][data-k=att]'); await sleep(5000);
    ok(await pg.evaluate(() => { const c = G.S.clubs[G.S.humans[0].club]; return !!c.buff && c.buff.k === 'att'; }), nm + ': bónus de ataque ativo');
    ok(errs.length === 0, nm + ': sem erros JS ' + errs.join(';'));
    await ctx.close();
  }
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'Tudo OK'); process.exit(bad ? 1 : 0);
})();
