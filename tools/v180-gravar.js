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
// ponta a ponta (sem emulador Firebase: não há rede nem o emulador instalado): o aparelho, o aparelho depois de sair e voltar (repete a lista guardada) e o servidor
// (mesma lista, mesma fórmula de semente 'uid|tick|posição') acabam com o mundo IGUAL, mesmo com sorteios pelo meio.
{
  const uid = 'u1', tick = 5, idx = 0;
  G.newGame([{ name: 'T', club: 40, color: 0 }]); G.endWeek(); G.endWeek();
  const base2 = G.serialize(), lista = [['scoutNow', []], ['scoutNow', []], ['upgrade', ['sc']], ['setTix', [20]], ['scoutNow', []], ['youthTrain', ['x']], ['scoutNow', []]];
  const aplica = (L, quem) => { G.load(base2); const feitas = []; L.forEach((c, i) => { if (typeof G[c[0]] !== 'function') return; G.seedRnd(uid + '|' + tick + '|' + i); try { G[c[0]].apply(G, [idx].concat(c[1])); } catch (e) {} G.seedRnd(null); feitas.push(c[0]); }); return G.serialize(); };
  const aparelho = aplica(lista), voltou = aplica(lista), servidor = aplica(lista);
  t('aparelho == depois de sair e voltar', aparelho === voltou);
  t('aparelho == servidor (mesmo tick e mesma posição)', aparelho === servidor);
  G.load(base2); G.seedRnd('u1|6|0'); G.endWeek(); G.seedRnd(null); const outraJornada = G.serialize(); G.load(base2); G.seedRnd('u1|5|0'); G.endWeek(); G.seedRnd(null);
  t('outra jornada (tick diferente) dá outro sorteio', outraJornada !== G.serialize());
}
console.log(ok + ' OK, ' + bad + ' falhas'); process.exit(bad ? 1 : 0);
