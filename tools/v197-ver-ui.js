// v197: testa o ecrã «Ver o jogo» (relato guardado pelo servidor) sem servidor: node tools/v197-ver-ui.js
// Usa uma cópia temporária do index.html que expõe o objeto MD (só para o teste; o jogo real não o expõe).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os');
require('./_land');
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ver-')), src = path.join(__dirname, '..');
  let h = fs.readFileSync(path.join(src, 'index.html'), 'utf8'); if (!h.includes('  var MD = {')) throw new Error('MD não encontrado');
  h = h.replace('  var MD = {', '  var MD = window.__MD = {'); fs.writeFileSync(path.join(dir, 'index.html'), h);
  const b = await chromium.launch(); let ok = true; const chk = (c, m) => { console.log(c ? 'OK ' : 'FALHOU ', m); if (!c) ok = false; };
  for (const vp of [{ width: 390, height: 844 }, { width: 760, height: 330 }, { width: 1280, height: 720 }]) {
    const p = await b.newPage({ viewport: vp, locale: 'pt-PT' }), errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/firebase-adapter.js', (r) => r.fulfill({ body: '' })); await p.route('**/gstatic.com/**', (r) => r.fulfill({ body: '' }));
    await p.goto('file://' + dir + '/index.html'); await p.waitForTimeout(1200);
    const l = [[0, 'Apita o árbitro! Começa o A – B.', -1, 'x', 'k']]; for (let i = 1; i <= 30; i++) l.push([i * 3, i % 7 === 0 ? 'GOLO! Fulano <b>marca</b>' : 'Lance ' + i, i % 2, i % 7 === 0 ? 'g' : 'ch', '']);
    l.push([93, 'Fim do jogo! A 4-4 B', -1, 'x', 'k']);
    const gols = l.filter((x) => x[3] === 'g'), d = { comp: 'Liga', h: 'Clube A', a: 'Clube B', hg: gols.filter((x) => x[2] === 0).length, ag: gols.filter((x) => x[2] === 1).length, l };
    await p.evaluate((d) => { window.__MD.verShow(d); }, d);
    await p.waitForSelector('#verov'); await p.waitForTimeout(1500);
    const n1 = await p.$$eval('#verlog .vl', (e) => e.length); chk(n1 >= 1 && n1 < 31, vp.width + 'x' + vp.height + ': relato a correr (' + n1 + ' linhas)');
    chk(!(await p.$eval('#verlog', (e) => e.innerHTML.includes('<b>marca'))), 'texto do relato escapado (sem HTML injetado)');
    await p.click('[data-act=verfast]'); chk((await p.textContent('#verfast')).includes('x3'), 'botão de velocidade');
    const box = await p.$eval('.verm', (e) => { const r = e.getBoundingClientRect(); return [r.top, r.bottom, r.left, r.right]; }); chk(box[0] >= 0 && box[1] <= vp.height + 1 && box[2] >= 0 && box[3] <= vp.width + 1, 'cabe no ecrã ' + JSON.stringify(box.map(Math.round)));
    await p.click('[data-act=verend]'); await p.waitForTimeout(200);
    chk((await p.$$eval('#verlog .vl', (e) => e.length)) === l.length, 'ir para o resultado mostra tudo');
    chk((await p.textContent('#versc')).trim() === d.hg + ' - ' + d.ag, 'resultado final ' + (await p.textContent('#versc')));
    await p.screenshot({ path: '/tmp/ver-' + vp.width + '.png' });
    await p.click('button.pri[data-act=verclose]'); chk(!(await p.$('#verov')), 'fechar'); chk(errs.length === 0, 'sem erros: ' + errs.join('|')); await p.close();
  }
  await b.close(); process.exit(ok ? 0 : 1);
})();
