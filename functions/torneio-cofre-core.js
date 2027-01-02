// Mister – cofre dos torneios online (v360), parte pura: sem Firestore. Testada em tests/bolas/servidor.test.js.
// Regras (proposta do Pedro, aprovada pelo Nelson; revisão da Sofia): só o 1.º e o 2.º lugar (campeão e finalista da taça; 1.º e 2.º do campeonato), só quando o prémio de fim já conta
// (as mesmas regras de torneio-rank-core.js: contas reais suficientes, 24 h de conta, rondas jogadas). Conteúdo: 5 semanas de TV (o cliente calcula, mín. 250 000 €, máx. 1 M€),
// 25 moedas Mister e 1 Bola do tempo sorteada AQUI, na hora (o jogador não pode repetir o sorteio). Nunca se compra.
// Tetos próprios (à parte dos cofres de evento): 1 por edição e conta, 1 por dia (UTC), 4 por mês; moedas desta fonte no máximo 50 por mês (o 3.º e o 4.º do mês vêm sem moedas).
const BOLAS = [['c', 40], ['b', 30], ['p', 18], ['o', 9], ['d', 3]]; // cobre +2, bronze +3, prata +6, ouro +12, diamante +18 meses (o motor tem a tabela de meses)
const MIN_ANTIGAS = { taca: 8, camp: 8 }, IDADE_MS = 7 * 86400e3; // v360 (Sofia): para o cofre (não para os pontos) contam só contas com 7 dias; a taça precisa de 8 dessas e o campeonato das 8 vagas inteiras
const SEM = 5, MOE = 25, MOE_MES = 50, POR_DIA = 1, POR_MES = 4, VALE_DIAS = 30, RECENTES = 40;

function sortearBola(r) { // r em [0, 1)
  let acc = 0, x = r * 100; for (let i = 0; i < BOLAS.length - 1; i++) { acc += BOLAS[i][1]; if (x < acc) return BOLAS[i][0]; } return BOLAS[BOLAS.length - 1][0];
}
const lugarDe = (campos) => (campos || []).indexOf('tit') >= 0 ? 1 : (campos || []).indexOf('fin') >= 0 ? 2 : 0;
const diaDe = (ms) => new Date(ms).toISOString().slice(0, 10);

// D = documento atual da conta (ou {}); devolve { D (novo), cofre (ou null), perdido ('dia' | 'mes' | null) }. Nunca dá duas vezes pela mesma edição.
function dar(D, ed, lugar, em, r) {
  D = Object.assign({ pend: [], dia: '', nd: 0, ym: '', nm: 0, moe: 0, ed: [], perd: 0 }, D || {});
  D.pend = (D.pend || []).filter((x) => x.em >= em - VALE_DIAS * 86400e3); D.ed = (D.ed || []).slice(-RECENTES);
  const id = 'c_' + ed;
  if ((lugar !== 1 && lugar !== 2) || typeof ed !== 'string' || !ed) return { D, cofre: null, perdido: null };
  if (D.ed.indexOf(ed) >= 0 || D.pend.some((x) => x.id === id)) return { D, cofre: null, perdido: null };
  const dia = diaDe(em), ym = dia.slice(0, 7);
  if (D.ym !== ym) { D.ym = ym; D.nm = 0; D.moe = 0; }
  if (D.dia !== dia) { D.dia = dia; D.nd = 0; }
  D.ed.push(ed);
  if (D.nd >= POR_DIA) { D.perd = (D.perd | 0) + 1; return { D, cofre: null, perdido: 'dia' }; }
  if (D.nm >= POR_MES) { D.perd = (D.perd | 0) + 1; return { D, cofre: null, perdido: 'mes' }; }
  const moe = D.moe + MOE <= MOE_MES ? MOE : 0;
  const cofre = { id, ed, lugar, bola: sortearBola(r), sem: SEM, moe, em };
  D.nd++; D.nm++; D.moe += moe; D.pend.push(cofre);
  return { D, cofre, perdido: null };
}
// o que se mostra ao cliente (nunca mais do que isto)
const paraCliente = (D, agora) => ((D && D.pend) || []).filter((x) => x.em >= agora - VALE_DIAS * 86400e3).slice(0, 10).map((x) => ({ id: x.id, lugar: x.lugar, bola: x.bola, sem: x.sem, moe: x.moe, ed: x.ed }));

// a conta pode levar o cofre? antigas7 = {uid: 1} das contas reais com 7 dias quando o torneio arrancou
function elegivel(E, uid, antigas7) { return !!(E && antigas7 && antigas7[uid] && E.reais.filter((m) => antigas7[m.uid]).length >= (MIN_ANTIGAS[E.tipo] || 99)); }

module.exports = { MIN_ANTIGAS, IDADE_MS, elegivel, BOLAS, SEM, MOE, MOE_MES, POR_DIA, POR_MES, VALE_DIAS, sortearBola, lugarDe, dar, paraCliente, diaDe };
