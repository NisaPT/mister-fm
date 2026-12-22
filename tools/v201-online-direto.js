// v198: no Modo Online a tática (formação e mentalidade) sobrevive a fechar e reabrir o jogo (VW=390 VH=844 node tools/v198-tatica.js)
const { chromium } = require('playwright'), zlib = require('zlib');
require('./_land');
const G = require('../functions/motor/engine.js');
G.newWorld(); G.mundoAdd('Ana', 300, 1); G.mundoAdd('Rui', 50, 2);
G.S.humans[1].msgs.push({ t: 'SEGREDO-DO-RUI' });
const priv = G.mundoPrivado(300), pub = G.mundoPublico();
if (pub.includes('SEGREDO-DO-RUI')) { console.log('FALHA: o estado público leva dados privados'); process.exit(1); }
const buf = zlib.gzipSync(Buffer.from(pub)), b64 = buf.toString('base64'), pb64 = zlib.gzipSync(Buffer.from(priv)).toString('base64');
(async () => {
  const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  for (const [nome, w, h] of [['tel', 390, 844], ['hor', 844, 390], ['pc', 1366, 768]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, locale: 'pt-PT' }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
    await p.addInitScript(([b64, pb64]) => {
    const ok = (v) => Promise.resolve(v); window.__acoes = [];
    window.MISTER_AUTH = { ready: ok({ uid: 'u1' }), user: () => ({ uid: 'u1', name: 'Ana Silva', anon: false }), signedIn: () => true, anon: () => false, logout() {}, email: false, redirectError: () => null,
      mundo: { clubes: () => ok({ 300: { uid: 'u1', nome: 'Ana' } }), eu: () => ok(window.__me ? null : { club: 300, nome: 'Ana', recentes: [{ tick: 4, em: Date.now() - 3600e3, hora: '20:00', jogo: 'Derrota 0-2 fora.', pos: 9, de: 11, pts: 0 }] }), presenca: () => ok({}), classificacao: () => ok(null), historico: () => ok([]), largar: () => { window.__me = 1; window.__largou = 1; return ok({}); }, denunciar: () => ok({}), tatica: () => ok({}), token: () => ok({}),
        meta: () => ok({ g: 1, n: 1, tick: 5 }), estado: () => ok([Uint8Array.from(atob(b64), c => c.charCodeAt(0))]), privado: () => ok({ g: 1, club: 300, d: Uint8Array.from(atob(pb64), c => c.charCodeAt(0)) }), acoes: (l, t) => { window.__acoes.push({ l, t }); return ok({}); } } };
    const db = { doc: () => ({ get: () => ok({ exists: false }), collection: () => ({ doc: () => ({ get: () => ok({ exists: false }), set: () => ok() }), get: () => ok({ empty: true, docs: [] }) }) }), collection: () => ({ get: () => ok({ empty: true, docs: [], forEach() {} }) }) };
    window.claude = { use: (n) => ok(n === 'db' ? db : { id: () => ok('u1') }) };
  }, [b64, pb64]);
    await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForTimeout(1500);
    const t0 = Date.now(); await p.click('[data-act=mdopen]'); await p.waitForSelector('.t-act', { timeout: 8000 }); console.log(nome + ': abertura', Date.now() - t0, 'ms (servidor simulado)'); await p.waitForTimeout(800); for (let i = 0; i < 3; i++) { const z = await p.$('[data-act=tzall]'); if (z) { await z.click(); await p.waitForTimeout(300); } }
    ok(!(await p.$('[data-act=mdplay]')) && !(await p.$('[data-act=mdleave]')), nome + ': entra logo no jogo (sem menu intermédio)');
    ok(!(await p.$('[data-act=navback]')) && !(await p.$('[data-act=navfwd]')) && !(await p.$('.t-act [data-act=save]')), nome + ': sem 💾 nem setas na barra');
    ok(!!(await p.$('[data-act=mddismiss]')), nome + ': resumo «Desde a tua última visita» dentro do jogo, dispensável');
    await p.screenshot({ path: '/tmp/v201-' + nome + '-casa.png' });
    const ov = await p.evaluate(() => { const t = document.querySelector('.t-act'), r = t.getBoundingClientRect(); return t.scrollWidth > t.clientWidth + 1 || r.right > innerWidth + 1; }); ok(!ov, nome + ': barra superior sem cortes');
    await p.click('[data-act=mddismiss]'); ok(!(await p.$('[data-act=mddismiss]')), nome + ': dispensar funciona');
    let lg = null; for (const sel of ['[data-act=tab][data-t=menu]', '[data-act=more]', '[data-act=menu]']) { if (lg) break; const e = await p.$(sel); if (e && await e.isVisible()) { await e.click(); await p.waitForTimeout(500); const m = await p.$('.sb2:has-text("Opções")'); if (m && await m.isVisible()) { await m.click(); await p.waitForTimeout(500); } lg = await p.$('[data-act=mdleavegame]'); } }
    if (!lg) await p.screenshot({ path: '/tmp/v201-dbg-' + nome + '.png' });
    ok(!!lg, nome + ': «Largar clube» está nas Opções');
    if (lg) { const txt = await p.evaluate(() => [...document.querySelectorAll('.panel h3')].map(h => h.textContent.trim()).join('|')); ok(!/Jogar online|Mudar de clube|Juntar mais|Como se joga|^Gravar\||\|Gravar\|/.test(txt), nome + ': painéis sem sentido escondidos (' + txt + ')'); ok(!!(await p.$('[data-act=totitle]')), nome + ': há «Sair para o menu inicial»'); await lg.scrollIntoViewIfNeeded(); await p.screenshot({ path: '/tmp/v201-' + nome + '-opcoes.png' }); await lg.click(); await p.waitForTimeout(300); ok(!(await p.evaluate(() => window.__largou)), nome + ': pede confirmação antes de largar'); await p.screenshot({ path: '/tmp/v201-' + nome + '-confirmar.png' }); }
    console.log('erros', errs); if (errs.length) bad++; await p.close();
  }
  await b.close(); console.log(bad ? 'FALHAS ' + bad : 'TUDO OK'); process.exit(bad ? 1 : 0);
})();
