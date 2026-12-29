// v278: redesign, 1.ª ronda. Verifica (1) cabeçalho compacto em horizontal, (2) Tática a caber, (3) fim de jogo com emoção (vitória/empate/derrota/penáltis),
// (4) camisolas no jogo em direto. Uso: node tools/v278-redesign.js  (capturas em /tmp/v278-*.png). Só horizontal (844x390, 760x330) e PC (1280x720).
const { chromium } = require('playwright'); const path = require('path'); const file = 'file://' + path.resolve(process.env.MISTER_HTML || 'index.html');
const sleep = ms => new Promise(r => setTimeout(r, ms)); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
async function novo(b, w, h) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route('**/firebase-adapter.js', r => r.fulfill({ body: '' })); await p.route(/gstatic|googleapis/, r => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem('mfm_story', '1'); } catch (e) {} });
  await p.goto(file); await p.waitForSelector('.su');
  await p.click('[data-act=sulg][data-v=POR6]'); await p.click('[data-act=suclub][data-n="Juventude de Aguiar"]'); await p.click('[data-act=start]');
  await p.waitForSelector('.t-act', { timeout: 90000 }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const h = G.S.humans[0]; h.lvAll = true; h.tzOld = true; h.xp = 1e6; h.tut = {}; document.querySelectorAll('.entov,.hqov,.ov').forEach(o => o.remove()); });
  return { ctx, p, errs };
}
async function paraJogo(p) { // «Jogar jornada» até abrir o jogo em direto
  for (let k = 0; k < 120 && !(await p.$('#playbtn')); k++) {
    await p.evaluate(() => { const dis = document.querySelector('.ageov [data-act=agedis]'); if (dis) { dis.click(); const cf = [...document.querySelectorAll('.ov button')].find(x => /Dispensar|Confirmar|Sim/.test(x.textContent) && x !== dis); cf && cf.click(); } else document.querySelectorAll('.ov [data-act=closeov], .ov .pri').forEach(e => e.click()); const b = document.querySelector('[data-act=endturn]'); if (b && /Jogar|Concluir|Avançar/.test(b.textContent)) b.click(); else { const a = document.querySelector('#autobtn'); a && !a.disabled && !/Parar/.test(a.textContent) && a.click(); } const t = document.querySelector('#toasts button'); t && t.click(); });
    await sleep(700);
  }
  if (!(await p.$('#playbtn'))) { const d = await p.evaluate(() => ({ ov: [...document.querySelectorAll('.ov')].map(o => o.innerText.slice(0, 160)), er: document.querySelector('[data-act=endturn]') && document.querySelector('[data-act=endturn]').textContent })); throw new Error('sem jogo ao vivo ' + JSON.stringify(d)); }
}
(async () => {
  const b = await chromium.launch();
  // 1 + 2: cabeçalho e Tática em horizontal
  for (const [w, h] of (process.env.SO_JOGO ? [] : [[844, 390], [760, 330]])) {
    const { ctx, p, errs } = await novo(b, w, h);
    for (const t of ['home', 'squad', 'fixtures', 'club', 'tactics']) {
      await p.click(`.rail2 [data-act=tab][data-t=${t}]`); await p.waitForTimeout(400);
      const r = await p.evaluate(() => { const hd = document.querySelector('.nx-head'), n = hd && hd.nextElementSibling, g = e => e && Math.round(e.getBoundingClientRect().height); return { head: g(hd), start: n ? Math.round(n.getBoundingClientRect().top) : 0 }; });
      ok(r.head <= 30 && r.start <= 80, `${w}x${h} «${t}»: cabeçalho ${r.head}px, conteúdo começa a ${r.start}px (antes 96)`);
    }
    for (const f of ['4-4-2', '4-3-3', '4-2-3-1', '3-5-2', '5-3-2']) {
      await p.click(`[data-act=form][data-f="${f}"]`); await p.evaluate(() => { document.querySelector('#page').scrollTop = 0; }); await p.waitForTimeout(250);
      const r = await p.evaluate(() => { const pt = document.querySelector('.nx-xi .pitch').getBoundingClientRect(), cs = [...document.querySelectorAll('.nx-xi .pitch .pcard')].map(c => c.getBoundingClientRect()); let ov = 0; for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) { const a = cs[i], c = cs[j]; if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 2 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 2) ov++; } return { bot: Math.round(pt.bottom), vh: innerHeight, n: cs.length, ov, fora: cs.filter(c => c.bottom > innerHeight + 1).length }; });
      ok(r.n === 11 && r.fora === 0 && r.bot <= r.vh, `${w}x${h} Tática ${f}: relvado acaba a ${r.bot}/${r.vh}, ${r.n} jogadores visíveis`);
      if (w === 844 && f === '4-4-2') { ok(r.ov === 0, '844x390 4-4-2 sem cartas sobrepostas'); await p.screenshot({ path: '/tmp/v278-tatica-844.png' }); }
    }
    ok(errs.length === 0, `${w}x${h} sem erros: ${errs.join('|')}`); await ctx.close();
  }
  // 3 + 4: jogo em direto, camisolas e fim de jogo
  for (const [w, h] of (process.env.SO_JOGO ? [process.env.SO_JOGO.split('x').map(Number)] : [[844, 390], [1280, 720]])) {
    for (const want of ['W', 'L', 'D', 'P']) {
      let R; for (let tent = 0; tent < 4 && !R; tent++) { const x = await novo(b, w, h); try { await paraJogo(x.p); R = x; } catch (e) { console.log('   (tentativa ' + (tent + 1) + ' sem jogo: ' + String(e.message).slice(0, 90) + ')'); await x.ctx.close(); } } if (!R) throw new Error('sem jogo ao vivo'); const { ctx, p, errs } = R;
      await p.evaluate(() => { misterLive().noadv = true; document.querySelector('[data-act=speed][data-s="400"]').click(); document.querySelector('#playbtn').click(); document.querySelectorAll('.ov').forEach(o => o.remove()); }); await sleep(2500);
      if (want === 'W') {
        const j = await p.evaluate(() => { const ds = [...document.querySelectorAll('#dots .dt')], cs = getComputedStyle(ds[0].querySelector('.dr'), '::before'); return { n: ds.length, clip: cs.clipPath, star: ds.filter(d => d.querySelector('.dr').dataset.b === '★').length, forma: ds.filter(d => d.dataset.f != null).length, k1: ds[1].style.getPropertyValue('--k1') }; });
        ok(j.n >= 22 && j.clip !== 'none' && j.star >= 2 && j.forma === j.n && !!j.k1, `${w}x${h} camisolas: ${j.n} jogadores, forma de camisola, ${j.star} craques ★, cor ${j.k1}`);
        await p.screenshot({ path: `/tmp/v278-direto-${w}.png` });
      }
      const exp = await p.evaluate(want => { const M = misterLive().m, me = [0, 1].find(s => M.side[s].human >= 0), t = [0, 0]; if (want === 'W') { t[me] = 3; t[1 - me] = 1; } if (want === 'L') { t[me] = 0; t[1 - me] = 4; } if (want === 'D') { t[0] = 1; t[1] = 1; } if (want === 'P') { t[0] = 2; t[1] = 2; M.f.ko = true; }
        M.score = t; M.ev = M.ev.filter(e => e.t !== 'g'); const sq = [0, 1].map(s => Object.keys(M.played[s] || {}).map(Number)); [0, 1].forEach(s => { for (let i = 0; i < t[s]; i++) M.ev.push({ t: 'g', side: s, min: 10 + i * 17 + s * 5, p: sq[s][1 + (i % 5)], as: sq[s][2] }); });
        M.finish(); return { want, me, pens: M.pens && M.pens.w, meId: M.side[me].id }; }, want);
      await sleep(1500); await p.evaluate(() => { const b = document.querySelector('[data-act=playpause]'); b && b.click(); });
      for (let i = 0; i < 20 && !(await p.$('.res-ov')); i++) await sleep(400);
      const tx = await p.evaluate(() => { const e = document.querySelector('#rsm'); return e ? { t: e.innerText, cls: e.className, sh: e.scrollHeight, ch: e.clientHeight, bt: Math.round(e.querySelector('[data-act=resok]').getBoundingClientRect().bottom), vh: innerHeight } : null; });
      ok(!!tx, `${w}x${h} ${want}: abre o ecrã de fim de jogo`);
      if (tx) {
        const esperado = want === 'W' ? 'VITÓRIA' : want === 'L' ? 'DERROTA' : want === 'D' ? 'EMPATE' : (exp.pens === exp.meId ? 'VITÓRIA' : 'DERROTA');
        ok(tx.t.includes(esperado), `${w}x${h} ${want}: mostra ${esperado}`);
        ok(!/Resumo financeiro/.test(tx.t) && tx.t.includes('Contas e evolução'), `${w}x${h} ${want}: contas só atrás do botão`);
        ok(want !== 'P' || /penáltis/.test(tx.t), `${w}x${h} ${want}: desempate por penáltis ${want === 'P' ? 'aparece' : 'n/a'}`);
        ok(tx.bt <= tx.vh && tx.sh <= tx.ch + 2, `${w}x${h} ${want}: cabe no ecrã (botão a ${tx.bt}/${tx.vh})`);
        if (want !== 'P') await p.screenshot({ path: `/tmp/v278-fim-${want}-${w}.png` });
        await p.click('[data-act=resfin]'); await sleep(500); ok(!!(await p.$('#fin2')), `${w}x${h} ${want}: «Contas e evolução» abre o resumo financeiro`);
        await p.click('[data-act=finok]'); await sleep(800); ok(!(await p.$('.res-ov')) && !(await p.$('#fin2')), `${w}x${h} ${want}: Continuar sai do fim de jogo`);
      }
      ok(errs.length === 0, `${w}x${h} ${want}: sem erros ${errs.join('|')}`); await ctx.close();
    }
  }
  await b.close(); console.log(bad ? bad + ' FALHAS' : 'tudo OK'); process.exit(bad ? 1 : 0);
})();
