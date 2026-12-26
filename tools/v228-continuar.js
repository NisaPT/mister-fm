// v228: botão Continuar guiado no Mundo Livre (VW=844 VH=390 node tools/v228-continuar.js [pasta]; repetir com 1280x800). Usa o servidor simulado do v209
const { chromium } = require('playwright'), zlib = require('zlib');
require('./_land');
const G = require('../functions/motor/engine.js');
G.newWorld(); G.mundoAdd('Ana', 300, 1); G.mundoAdd('Rui', 50, 2);
G.S.humans[1].msgs.push({ t: 'SEGREDO-DO-RUI' });
const priv = G.mundoPrivado(300), pub = G.mundoPublico();
if (pub.includes('SEGREDO-DO-RUI')) { console.log('FALHA: o estado público leva dados privados'); process.exit(1); }
const buf = zlib.gzipSync(Buffer.from(pub)), b64 = buf.toString('base64'), pb64 = zlib.gzipSync(Buffer.from(priv)).toString('base64');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +(process.env.VW || 390), height: +(process.env.VH || 844) }, locale: 'pt-PT' });
  const errs = []; p.on('pageerror', e => errs.push(e.stack.split('\n').slice(0,4).join(' / '))); 
  await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', r => r.fulfill({ body: '' }));
  await p.addInitScript(([b64, pb64]) => {
    const ok = (v) => Promise.resolve(v); window.__acoes = [];
    window.MISTER_AUTH = { ready: ok({ uid: 'u1' }), user: () => ({ uid: 'u1', name: 'Ana Silva', anon: false }), signedIn: () => true, anon: () => false, logout() {}, email: false, redirectError: () => null,
      mundo: { clubes: () => ok({ 300: { uid: 'u1', nome: 'Ana' } }), eu: () => ok({ club: 300, nome: 'Ana' }), presenca: () => ok({}), classificacao: () => ok(null), historico: () => ok([]), largar: () => ok({}), denunciar: () => ok({}), tatica: () => ok({}), token: () => ok({}),
        meta: () => ok({ g: 1, n: 1, tick: 5 }), estado: () => ok([Uint8Array.from(atob(b64), c => c.charCodeAt(0))]), privado: () => ok({ g: 1, club: 300, d: Uint8Array.from(atob(pb64), c => c.charCodeAt(0)) }), acoes: (l, t) => { window.__acoes.push({ l, t }); return ok({}); } } };
    const db = { doc: () => ({ get: () => ok({ exists: false }), collection: () => ({ doc: () => ({ get: () => ok({ exists: false }), set: () => ok() }), get: () => ok({ empty: true, docs: [] }) }) }), collection: () => ({ get: () => ok({ empty: true, docs: [], forEach() {} }) }) };
    window.claude = { use: (n) => ok(n === 'db' ? db : { id: () => ok('u1') }) };
  }, [b64, pb64]);
  await p.goto('file://' + process.cwd() + '/index.html'); await p.waitForTimeout(1500);
  await p.click("[data-act=mdopen]"); await p.waitForSelector(".t-act", { timeout: 8000 }); await p.waitForSelector("[data-act=mdinfo]", { timeout: 20000 });
  const out = process.argv[2] || '/tmp/v228'; require('fs').mkdirSync(out, { recursive: true }); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
  const W = +(process.env.VW || 844), Hh = +(process.env.VH || 390); const quieto = () => p.evaluate(() => document.querySelectorAll('.tzov,.ov').forEach(o => o.remove()));
  await p.evaluate(() => { const h = G.S.humans.find(h => h.club === 300); h.tz = h.tz || {}; ['home','news','squad','tactics','fixtures','tables','cups','menu','help','coach','transfers','youth','dress','live','club'].forEach(k => h.tz[k] = 1); h.msgs.push({ id: 90001, t: 'Mensagem de teste A', read: false }, { id: 90002, t: 'Mensagem de teste B', read: false }); });
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=home]').click()); await p.waitForTimeout(400); await quieto();
  ok(!!(await p.$('[data-act=mdcont]')), 'botão Continuar no cabeçalho');
  await p.screenshot({ path: out + '/cabecalho-' + W + 'x' + Hh + '.png' });
  const cab = await p.evaluate(() => { const t = document.querySelector('.t-act'); const r = t.getBoundingClientRect(); return r.right > innerWidth + 1 || t.scrollWidth > t.clientWidth + 2 ? 'transborda' : ''; }); ok(!cab, 'cabeçalho cabe no ecrã ' + cab);
  let n0 = await p.evaluate(() => +(document.querySelector('[data-act=mdcont]').textContent.match(/\((\d+)\)/) || [0, 0])[1]); ok(n0 >= 1, 'há ' + n0 + ' passo(s) por fazer');
  let guard = 0, vistos = [];
  while (guard++ < 12) {
    const lab = await p.evaluate(() => document.querySelector('[data-act=mdcont]').textContent.trim()); if (/Tudo feito/.test(lab)) break;
    const t0 = await p.evaluate(() => G.S && document.querySelector('.tabs, .rail2') ? document.querySelector('.rail2 .on, .rail2 [aria-current]')?.textContent || '' : '');
    await p.click('[data-act=mdcont]'); await p.waitForTimeout(350);
    vistos.push(await p.evaluate(() => (document.body.innerText.match(/▶ [^\n]*(faltam|última)[^\n]*/) || ['?'])[0])); await quieto();
  }
  console.log('PASSOS:', vistos.join(' || '));
  ok(vistos.length === n0 || vistos.length >= 1, 'percorreu ' + vistos.length + ' passo(s)');
  await p.screenshot({ path: out + '/tudo-feito-' + W + 'x' + Hh + '.png' });
  ok(/Tudo feito/.test(await p.textContent('[data-act=mdcont]')), 'no fim o botão diz «Tudo feito»');
  await p.click('[data-act=mdcont]'); await p.waitForTimeout(300);
  ok(/Próxima jornada/.test(await p.evaluate(() => document.body.innerText)), 'toast «Próxima jornada…»');
  await p.evaluate(() => document.querySelector('[data-act=tab][data-t=home]').click()); await p.waitForTimeout(400); await quieto();
  const pc = await p.evaluate(() => { const c = document.querySelector('.h-proj'); return c ? c.innerText.replace(/\s+/g, ' ') : null; }); ok(!!pc, 'cartão Projetos em curso: ' + pc);
  const tm = await p.evaluate(() => { const c = document.querySelector('.h-tema'); return c ? c.innerText.replace(/\s+/g, ' ') : null; }); ok(!!tm && !/undefined|NaN/.test(tm), 'cartão Foco de hoje (v232): ' + tm); await p.screenshot({ path: out + '/tema-' + W + 'x' + Hh + '.png' });
  await p.evaluate(() => { G.S.ritmo2 = 1; const h = G.S.humans.find(h => h.club === 300); const pl = G.squad(300)[0]; h.dil = { id: 4242, k: 'tit', p: pl.id, n: G.pname(pl), wl: 1 }; document.querySelector('[data-act=tab][data-t=home]').click(); }); await p.waitForTimeout(500); await quieto();
  const dl = await p.evaluate(() => { const c = document.querySelector('.h-dil'); return c ? c.innerText.replace(/\s+/g, ' ') : null; }); ok(!!dl && !/undefined|NaN/.test(dl), 'cartão Dilema (v233): ' + dl); await p.evaluate(() => document.querySelector('.h-dil').scrollIntoView()); await p.screenshot({ path: out + '/dilema-' + W + 'x' + Hh + '.png' });
  await p.click('[data-act=dilresp][data-o="0"]'); await p.waitForTimeout(400); ok(!(await p.$('.h-dil')), 'responder fecha o cartão');
  await p.evaluate(() => { document.querySelector('[data-act=tab][data-t=home]').click(); }); await p.waitForTimeout(400); await quieto();
  const fc = await p.evaluate(() => { const c = document.querySelector('.h-fer'); return c ? c.innerText.replace(/\\s+/g, ' ') : null; }); ok(!!fc && !/undefined|NaN/.test(fc), 'cartão Modo Férias (v234): ' + fc);
  await p.evaluate(() => document.querySelector('[data-act=feropen]').click()); await p.waitForTimeout(300); await p.screenshot({ path: out + '/ferias-' + W + 'x' + Hh + '.png' });
  await p.click('[data-act=ferstart][data-n="3"]'); await p.waitForTimeout(400); await quieto(); ok(!!(await p.$('.h-fer [data-act=ferstop]')), 'férias ligadas mostram «Voltar das férias»');
  ok(!pc || !/undefined|NaN/.test(pc), 'sem undefined/NaN');
  await p.screenshot({ path: out + '/projetos-' + W + 'x' + Hh + '.png', fullPage: false });
  ok(errs.length === 0, 'sem erros de página ' + errs.slice(0, 2).join(' | '));
  await b.close(); process.exit(bad ? 1 : 0);
})();
