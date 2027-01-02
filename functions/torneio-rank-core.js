// Mister – Rank de pontos dos Torneios online (v346), parte pura: sem Firestore nem motor. Testada em tests/torneio/rank.test.js.
// Só contas reais ('u:<uid>') pontuam. Valores do Nelson: V3 E1 D0, hat-trick 2, 3 assistências 2, taça 50/20, campeonato 100/50/25, melhor marcador/MVP/assistente 10.
// Anti-abuso (Sofia + Pedro): prémios de fim só com MIN_HUMANOS contas reais distintas; teto diário (jogos contra IA e total); teto por adversário e mês;
// melhor X só com mínimo MIN_MELHOR; só aparece no rank com MIN_JOGOS jogos e 24 h de conta no rank.
const PTS = { v: 3, e: 1, d: 0, ht: 2, ha: 2, tacaCamp: 50, tacaFin: 20, camp: [100, 50, 25], melhor: 10 };
const MIN_HUMANOS = { taca: 5, camp: 8 }; // prémios de fim: mínimo de contas reais que contam (já visíveis no rank e com metade das rondas jogadas)
const PREMIOS_MES = 300;        // teto de pontos de prémios de fim por conta e por mês (Sofia)
const MIN_RONDAS = { taca: 1, camp: 0.5 }; // uma conta só conta para o mínimo se jogou pelo menos 1 ronda (taça) ou metade das rondas (campeonato) (Pedro)
const TETO_DIA_IA = 30;         // pontos por dia (UTC) vindos de jogos contra IA (resultado + hat-tricks)
const TETO_DIA = 60;            // pontos por dia (UTC), todos os jogos (não conta os prémios de fim)
const TETO_PAR_MES = 4;         // jogos por mês que pontuam contra o mesmo adversário real
const MIN_MELHOR = { taca: 2, camp: 4 }; // golos / assistências / «homem do jogo» mínimos para o prémio de melhor do torneio
const MIN_JOGOS = 5, MIN_IDADE_MS = 24 * 3600e3;
const TOP_N = 50;

const real = (k) => typeof k === 'string' && k.startsWith('u:');
const mesDe = (ms) => new Date(ms).toISOString().slice(0, 7);
const diaDe = (ms) => new Date(ms).toISOString().slice(0, 10);

// Uma ronda. pares = [[casa, fora]], res[i] = { g: [c, f], pen, ht: [c, f], ha: [c, f] }, ko = taça (sem empates).
// Devolve lista de { uid, v, e, d, ht, ha, ia (bool), opp (uid real do adversário ou null), pts (antes dos tetos), ptsHat } por equipa real.
function pontosRonda(pares, res, ko, vencedorFn) {
  const out = [];
  pares.forEach((p, i) => [0, 1].forEach((s) => {
    const k = p[s]; if (!real(k)) return;
    const o = p[1 - s], g = res[i].g, r = { uid: k.slice(2), v: 0, e: 0, d: 0, ht: 0, ha: 0, ia: !real(o), opp: real(o) ? o.slice(2) : null };
    const w = ko ? vencedorFn(p, res[i]) : (g[s] > g[1 - s] ? k : g[s] < g[1 - s] ? o : null);
    if (w === k) r.v = 1; else if (w === o) r.d = 1; else r.e = 1;
    r.ht = Math.min(3, (res[i].ht || [0, 0])[s] | 0); r.ha = Math.min(3, (res[i].ha || [0, 0])[s] | 0);
    r.pts = r.v * PTS.v + r.e * PTS.e; r.ptsHat = r.ht * PTS.ht + r.ha * PTS.ha;
    out.push(r);
  }));
  return out;
}

// Aplica os tetos a um registo de ronda e devolve os pontos concedidos. D = documento do rank (lido dentro da transação), agora = ms.
// Muda D (cópia devolvida). Tetos: por dia (IA e total) e por adversário real e mês.
function aplicar(D, r, agora) {
  D = Object.assign({ pts: 0, j: 0, v: 0, e: 0, d: 0, ht: 0, ha: 0, tit: 0, fin: 0, mar: 0, mvp: 0, ass: 0, ptsM: 0, mes: '', dia: '', dIA: 0, dTot: 0, par: {}, desde: agora }, D);
  const dia = diaDe(agora), mes = mesDe(agora);
  if (D.dia !== dia) { D.dia = dia; D.dIA = 0; D.dTot = 0; }
  if (D.mes !== mes) { D.mes = mes; D.ptsM = 0; D.par = {}; D.prM = 0; }
  D.par = Object.assign({}, D.par);
  D.j++; D.v += r.v; D.e += r.e; D.d += r.d; D.ht += r.ht; D.ha += r.ha;
  let quer = r.pts + r.ptsHat;
  if (r.opp) { const n = D.par[r.opp] | 0; if (n >= TETO_PAR_MES) quer = 0; else D.par[r.opp] = n + 1; }
  let dado = quer;
  if (r.ia) dado = Math.min(dado, Math.max(0, TETO_DIA_IA - D.dIA));
  dado = Math.min(dado, Math.max(0, TETO_DIA - D.dTot));
  if (r.ia) D.dIA += dado; D.dTot += dado;
  D.pts += dado; D.ptsM += dado;
  return { D, dado };
}
// prémio de fim (sem tetos diários): pts ganhos e contadores
function premio(D, agora, pts, campo) {
  D = Object.assign({ pts: 0, ptsM: 0, mes: '', par: {}, desde: agora, prM: 0 }, D);
  const mes = mesDe(agora); if (D.mes !== mes) { D.mes = mes; D.ptsM = 0; D.par = {}; D.prM = 0; }
  const dado = Math.max(0, Math.min(pts, PREMIOS_MES - (D.prM | 0)));
  D.pts += dado; D.ptsM += dado; D.prM = (D.prM | 0) + dado; if (campo) D[campo] = (D[campo] | 0) + 1; // o troféu conta mesmo que o teto mensal corte os pontos
  return D;
}

// Premiação do fim de uma edição. E = { tipo, reais: [{uid}] , equipas, nomes? }, lugar = { chave: posição } (campeonato), campeao (chave), elim = { chave: ronda eliminada } (taça),
// jogadas = [{ j: [{c, f, ev, mv}] }]. Devolve { uid: { pts, campos: [campo...] } }; vazio se não há MIN_HUMANOS contas reais.
function premiosFim(E, campeao, lugar, elim, jogadas, visiveis, nRondas) {
  const out = {}; if (!E || !E.reais) return out;
  const jog = {}; (jogadas || []).forEach((R) => R.j.forEach((x) => [x.c, x.f].forEach((k) => { if (real(k)) jog[k.slice(2)] = (jog[k.slice(2)] || 0) + 1; })));
  const contam = E.reais.filter((m) => visiveis && visiveis[m.uid] && (jog[m.uid] || 0) >= (E.tipo === 'taca' ? MIN_RONDAS.taca : Math.ceil((nRondas || 1) * MIN_RONDAS.camp))).length;
  if (contam < (MIN_HUMANOS[E.tipo] || 99)) return out;
  const da = (uid, pts, campo) => { const o = out[uid] || (out[uid] = { pts: 0, campos: [] }); o.pts += pts; if (campo) o.campos.push(campo); };
  if (E.tipo === 'taca') {
    const ult = Math.max.apply(null, Object.keys(elim || {}).map((k) => elim[k]).concat([-1]));
    if (real(campeao)) da(campeao.slice(2), PTS.tacaCamp, 'tit');
    Object.keys(elim || {}).forEach((k) => { if (real(k) && elim[k] === ult && k !== campeao) da(k.slice(2), PTS.tacaFin, 'fin'); }); // finalista vencido = eliminado na última ronda
  } else {
    Object.keys(lugar || {}).forEach((k) => { const l = lugar[k]; if (real(k) && l >= 1 && l <= 3) da(k.slice(2), PTS.camp[l - 1], l === 1 ? 'tit' : l === 2 ? 'fin' : null); });
  }
  // melhor marcador / assistente / homem do jogo: por (equipa, nome); só contas reais; empatados no topo levam todos; mínimo MIN_MELHOR
  const G = {}, A = {}, M = {}, inc = (o, k, f) => { o[k] = (o[k] || 0) + 1; return o[k]; };
  (jogadas || []).forEach((R) => R.j.forEach((x) => {
    (x.ev || []).forEach((v) => { if (v.t !== 'g' || !v.n) return; const eq = v.s ? x.f : x.c; inc(G, eq + '|' + v.n); if (v.a) inc(A, eq + '|' + v.a); });
    if (x.mv && x.mv.n) inc(M, (x.mv.s ? x.f : x.c) + '|' + x.mv.n);
  }));
  const melhor = (T, campo) => {
    const ks = Object.keys(T).filter((k) => T[k] >= (MIN_MELHOR[E.tipo] || 99)); if (!ks.length) return;
    const val = (k) => T[k], max = Math.max.apply(null, ks.map(val)), gan = {};
    ks.filter((k) => val(k) === max).forEach((k) => { const eq = k.split('|')[0]; if (real(eq)) gan[eq.slice(2)] = 1; }); // vários jogadores da mesma conta = 1 só prémio
    Object.keys(gan).forEach((u) => da(u, PTS.melhor, campo));
  };
  melhor(G, 'mar'); melhor(A, 'ass'); melhor(M, 'mvp');
  return out;
}

// elegibilidade e ordenação
const visivel = (D, agora) => (D.j | 0) >= MIN_JOGOS && agora - (+D.desde || agora) >= MIN_IDADE_MS;

module.exports = { PTS, MIN_HUMANOS, TETO_DIA_IA, TETO_DIA, TETO_PAR_MES, MIN_MELHOR, MIN_JOGOS, MIN_IDADE_MS, TOP_N, pontosRonda, aplicar, premio, premiosFim, visivel, mesDe, diaDe };
