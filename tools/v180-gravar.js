// v180: com a mesma semente a mesma ação dá o mesmo resultado; sem semente varia (Mundo Livre: não se repete a jogada)
const mk = () => { delete require.cache[require.resolve('../functions/motor/data.js')]; delete require.cache[require.resolve('../functions/motor/engine.js')]; return require('../functions/motor/engine.js'); };
let ok = 0, bad = 0; const t = (n, c) => { c ? ok++ : bad++; console.log((c ? 'OK  ' : 'FALHA ') + n); };
const G = mk(); G.newGame([{ name: 'T', club: 40, color: 0 }]);
const base = G.serialize();
const run = (seed) => { G.load(base); if (seed) G.seedRnd(seed); const r = G.endWeek(); G.seedRnd(null); const h = G.S.humans[0]; return JSON.stringify([r, h.msgs.slice(0, 3).map((m) => m.t + m.b), G.S.clubs.slice(0, 60).map((c) => c.bal)]); };
t('seedRnd existe', typeof G.seedRnd === 'function');
const a = run('u|3|0'), b = run('u|3|0'), c = run('u|3|1');
t('mesma semente, mesmo resultado', a === b);
let varia = false; for (let i = 0; i < 6 && !varia; i++) if (run() !== run()) varia = true;
t('sem semente o resultado varia', varia);
t('semente limpa depois (Math.random volta)', run() !== undefined && Math.random() !== Math.random());
console.log(ok + ' OK, ' + bad + ' falhas'); process.exit(bad ? 1 : 0);
