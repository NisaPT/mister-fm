// v208: testa os avisos locais 10 min antes da jornada (app Android simulada com um Capacitor falso). Uso: node tools/v208-avisos.js
const { chromium } = require('playwright'); const path = require('path');
const url = 'file://' + path.join(__dirname, '..', 'index.html');
let falhas = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA ') + m); if (!c) falhas++; };
(async () => {
  const b = await chromium.launch();
  async function corre(agora, ls, perm, nativo) {
    const ctx = await b.newContext({ viewport: { width: 900, height: 420 } }); const pg = await ctx.newPage();
    await pg.clock.install({ time: new Date(agora) });
    await pg.addInitScript(([ls, perm, nativo]) => {
      for (const k in ls) localStorage.setItem(k, ls[k]);
      window.__ln = { sched: [], cancelled: [], pend: [{ id: 71003 }, { id: 5 }], asked: 0, ch: [] };
      if (nativo) window.Capacitor = { isNativePlatform: () => true, registerPlugin: () => ({
        checkPermissions: async () => ({ display: window.__perm || perm }),
        requestPermissions: async () => { window.__ln.asked++; window.__perm = 'granted'; return { display: 'granted' }; },
        getPending: async () => ({ notifications: window.__ln.pend }), cancel: async (o) => { window.__ln.cancelled.push(...o.notifications.map((n) => n.id)); },
        createChannel: async (c) => { window.__ln.ch.push(c); }, schedule: async (o) => { window.__ln.sched = o.notifications; } }) };
    }, [ls, perm, nativo]);
    await pg.goto(url); await pg.clock.runFor(1500); return pg;
  }
  // 1) Inverno (UTC = Lisboa): 2026-12-23 12:00 → próximos avisos 19:50 hoje, 08:50 e 19:50 amanhã…
  let pg = await corre('2026-12-23T12:00:00Z', { mfm_mundoclube: '1' }, 'granted', true);
  let l = await pg.evaluate(() => window.__ln);
  ok(l.sched.length === 28, '28 avisos agendados (14 dias × 2): ' + l.sched.length);
  ok(l.sched[0] && new Date(l.sched[0].schedule.at).toISOString() === '2026-12-23T19:50:00.000Z', 'primeiro aviso 19:50 de hoje (Lisboa = UTC no inverno): ' + (l.sched[0] && new Date(l.sched[0].schedule.at).toISOString()));
  ok(l.sched[1] && new Date(l.sched[1].schedule.at).toISOString() === '2026-12-24T08:50:00.000Z', 'segundo aviso 08:50 do dia seguinte');
  ok(l.sched[0] && /10 minutos/.test(l.sched[0].title) && l.sched[0].channelId === 'jogo', 'texto e canal');
  ok(l.cancelled.includes(71003) && !l.cancelled.includes(5), 'cancela só os avisos antigos do Mister (71003) e não os de outros ids');
  ok(l.sched.every((x) => x.isExactNotification === false), 'avisos inexatos (sem alarme exato)');
  ok(new Set(l.sched.map((x) => x.id)).size === 28, 'ids únicos');
  // 2) Verão (Lisboa = UTC+1): 2026-07-10
  pg = await corre('2026-07-10T05:00:00Z', { mfm_mundoclube: '1' }, 'granted', true);
  l = await pg.evaluate(() => window.__ln);
  ok(new Date(l.sched[0].schedule.at).toISOString() === '2026-07-10T07:50:00.000Z', 'verão: 08:50 Lisboa = 07:50 UTC: ' + new Date(l.sched[0].schedule.at).toISOString());
  // 3) Sem clube no Mundo Livre: nada agendado nem pedido
  pg = await corre('2026-12-23T12:00:00Z', {}, 'prompt', true); l = await pg.evaluate(() => window.__ln);
  ok(l.sched.length === 0 && l.asked === 0, 'sem clube no Mundo Livre: não agenda nem pede permissão');
  // 4) Interruptor desligado
  pg = await corre('2026-12-23T12:00:00Z', { mfm_mundoclube: '1', mfm_avisojogo: '0' }, 'granted', true); l = await pg.evaluate(() => window.__ln);
  ok(l.sched.length === 0 && l.cancelled.length > 0, 'desligado: cancela e não agenda');
  // 5) Permissão pedida uma vez (Android 13+)
  pg = await corre('2026-12-23T12:00:00Z', { mfm_mundoclube: '1' }, 'prompt', true); l = await pg.evaluate(() => window.__ln);
  ok(l.asked === 1 && l.sched.length === 28, 'pede a permissão e agenda depois de aceite');
  pg = await corre('2026-12-23T12:00:00Z', { mfm_mundoclube: '1' }, 'denied', true); l = await pg.evaluate(() => window.__ln);
  ok(l.sched.length === 0 && l.asked === 0, 'permissão recusada: não agenda e não insiste');
  await b.close(); console.log(falhas ? falhas + ' FALHAS' : 'tudo OK'); process.exit(falhas ? 1 : 0);
})();
