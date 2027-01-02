// Mister – Torneios online (v246), parte pura: sem Firestore nem motor. Testada em tests/torneio/online.test.js.
// Regras (Nelson): cada jogador leva a equipa que tem no modo solo. O solo não muda nada: o jogo só LÊ o plantel e manda um «retrato».
// Cada torneio tem o seu calendário próprio, em dias reais: 1 jogo por dia às 21:00 (Lisboa). Sem Ouro, sem taxa.
// A taça arranca 2 h depois de abrir a inscrição (ou logo que esteja cheia de reais); o campeonato ao fim de 6 h (ou logo que as 8 vagas sejam reais).
// As vagas em falta são preenchidas com equipas de IA do mesmo escalão (ou o mais próximo).
// O escalão vem da FORÇA do retrato (média dos 11), nunca do que o telemóvel diz. O servidor decide tudo; o telemóvel só pede «inscrever», «sair» e «trocas».
const TIPOS = {
  taca: { n: 32, espera: 2 * 3600e3, nome: 'Taça diária', rondas: 5 },
  camp: { n: 8, espera: 6 * 3600e3, nome: 'Campeonato paralelo', rondas: 14 },
};
const MAX_POR_TIPO = 1;           // 1 campeonato e 1 taça ao mesmo tempo, por conta
const MAX_TOTAL = 3;              // v321 (Nelson): no máximo 3 torneios online ao mesmo tempo, por conta (hoje os tipos só dão 2: 1 taça + 1 campeonato)
const CF_DIA_MAX = 2;             // v321: cofres de evento vindos dos torneios online, no máximo por conta e por dia (UTC; Pedro: 3 → 2): trava o abuso e o volume
const GOLEADA = 6;                // v321: «vitória acima de 5 golos de diferença» = 6 ou mais
const CF_VALE_DIAS = 7;           // um cofre por entregar caduca ao fim de 7 dias
const FECHO_MS = 30 * 60e3;       // plantel e tática fecham 30 min antes do jogo (20:30)
const MAX_TROCAS = 0;             // jogadores novos por ronda: 0 = a convocatória feita na inscrição fica fixa durante o torneio
const MAX_SUBIDA_CA = 4;          // quanto pode subir a qualidade de um jogador entre rondas (treino no solo)
const ESCALOES = [{ id: 'E1', min: 115, nome: 'Elite' }, { id: 'E2', min: 90, nome: 'Alto' }, { id: 'E3', min: 65, nome: 'Médio' }, { id: 'E4', min: 0, nome: 'Base' }];
const LIM = { pmin: 18, pmax: 24, ca: 190, mediaMax: 172, revisao: 158, idadeMin: 15, idadeMax: 42, subs: 9 };
const POS = ['GK', 'DL', 'DR', 'DC', 'HM', 'MC', 'ML', 'MR', 'WL', 'WR', 'AM', 'ST'];
const MENT = ['def', 'bal', 'att'];

const idLobby = (tipo, esc) => tipo + '_' + esc;
const escalaoDe = (media) => (ESCALOES.find((e) => media >= e.min) || ESCALOES[ESCALOES.length - 1]).id;
const escIdx = (id) => Math.max(0, ESCALOES.findIndex((e) => e.id === id));

// «esperar» ou «arrancar» (e porquê). lobby = { tipo, abreEm (ms), reais: n }
function decidir(lobby, agora) {
  const T = TIPOS[lobby.tipo]; if (!T) return { acao: 'erro' };
  const reais = lobby.reais | 0, arrancaEm = lobby.abreEm + T.espera;
  if (reais >= T.n) return { acao: 'arrancar', porque: 'cheio', arrancaEm };
  if (agora >= arrancaEm) return { acao: 'arrancar', porque: 'tempo', arrancaEm };
  return { acao: 'esperar', arrancaEm, faltam: T.n - reais };
}

// PRNG determinístico (mulberry32) a partir de uma semente em texto
function rng(sem) {
  let h = 1779033703 ^ String(sem).length;
  for (let i = 0; i < sem.length; i++) { h = Math.imul(h ^ sem.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function baralhar(arr, r) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

// ---- retrato da equipa (vem do telemóvel, por isso nada é de confiança) ----
const num = (x) => typeof x === 'number' && isFinite(x);
const int = (x) => Number.isInteger(x);
const txt = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
// opts: { formacoes: { nome: [slots] }, talentos: { chave: ... } }. Devolve { ok, erro } ou { ok, retrato (limpo), media, escalao, revisao }.
function validar(r, opts) {
  const F = (opts && opts.formacoes) || {}, TAL = (opts && opts.talentos) || null;
  const no = (erro) => ({ ok: false, erro });
  if (!r || typeof r !== 'object') return no('Equipa inválida.');
  if (!Array.isArray(r.jogadores) || r.jogadores.length < LIM.pmin || r.jogadores.length > LIM.pmax) return no('O plantel precisa de ' + LIM.pmin + ' a ' + LIM.pmax + ' jogadores.');
  if (typeof r.form !== 'string' || !Array.isArray(F[r.form])) return no('Formação inválida.');
  const ment = MENT.indexOf(r.ment) >= 0 ? r.ment : 'bal';
  const ps = {}, jogadores = [];
  for (const j of r.jogadores) {
    if (!j || !int(j.id) || j.id < 0 || ps[j.id]) return no('Jogador repetido ou inválido.');
    if (POS.indexOf(j.pos) < 0) return no('Posição inválida.');
    if (!num(j.ca) || j.ca < 20 || j.ca > LIM.ca) return no('Qualidade fora do possível.');
    if (!num(j.age) || j.age < LIM.idadeMin || j.age > LIM.idadeMax) return no('Idade fora do possível.');
    const pa = num(j.pa) ? Math.max(j.ca, Math.min(200, j.pa)) : j.ca;
    const tal = {}; let nt = 0;
    if (j.tal && typeof j.tal === 'object') for (const k of Object.keys(j.tal)) { if (TAL && !(k in TAL)) continue; const v = j.tal[k] | 0; if (v >= 1 && v <= 3 && nt < 3) { tal[k] = v; nt++; } }
    const o = { id: j.id, fn: txt(j.fn, 20) || '?', ln: txt(j.ln, 24) || '?', nat: txt(j.nat, 4), pos: j.pos, ca: Math.round(j.ca), pa: Math.round(pa), age: Math.round(j.age), fit: 100, mor: 70 };
    if (nt) o.tal = tal;
    ps[j.id] = o; jogadores.push(o);
  }
  const slots = F[r.form];
  if (!Array.isArray(r.xi) || r.xi.length !== slots.length) return no('O onze tem de ter ' + slots.length + ' jogadores.');
  const usado = {};
  for (const id of r.xi) { if (!ps[id] || usado[id]) return no('Onze inválido.'); usado[id] = 1; }
  if (!jogadores.some((j) => j.pos === 'GK')) return no('A convocatória precisa de pelo menos um guarda-redes.');
  const gks = r.xi.filter((id, i) => slots[i] === 'GK').length;
  if (gks !== 1) return no('O onze precisa de um guarda-redes.');
  const subs = (Array.isArray(r.subs) ? r.subs : []).filter((id) => ps[id] && !usado[id]).filter((id, i, a) => a.indexOf(id) === i).slice(0, LIM.subs);
  const media = r.xi.reduce((s, id) => s + ps[id].ca, 0) / r.xi.length;
  if (media > LIM.mediaMax) return no('A equipa é forte demais para ser verdade (média ' + Math.round(media) + ').');
  const INS = {}; if (r.ins && typeof r.ins === 'object') Object.keys(r.ins).slice(0, 8).forEach((k) => { if (/^[a-z]{2,8}$/.test(k) && [0, 1, 2].indexOf(r.ins[k]) >= 0) INS[k] = r.ins[k]; });
  const out = { clube: txt(r.clube, 24) || 'Equipa', form: r.form, ment, ins: INS, xi: r.xi.slice(), subs, jogadores };
  return { ok: true, retrato: out, media: Math.round(media * 10) / 10, escalao: escalaoDe(media), revisao: media >= LIM.revisao };
}
// trocas entre rondas: sem jogadores novos (MAX_TROCAS = 0, a convocatória é fixa; só muda onze, suplentes e tática)  e ninguém sobe mais de MAX_SUBIDA_CA. antigo/novo = retratos já limpos.
function trocaOk(antigo, novo) {
  const velho = {}; antigo.jogadores.forEach((j) => { velho[j.id] = j; });
  let novos = 0;
  for (const j of novo.jogadores) { const o = velho[j.id]; if (!o) novos++; else if (j.ca > o.ca + MAX_SUBIDA_CA || j.pa > o.pa + MAX_SUBIDA_CA) return { ok: false, erro: 'A qualidade de um jogador subiu demais desde a última ronda.' }; }
  if (novos > MAX_TROCAS) return { ok: false, erro: 'A convocatória é fixa durante o torneio: só podes usar os jogadores convocados na inscrição.' };
  return { ok: true };
}

// ---- IA: pool = [{ id, esc }]; primeiro o mesmo escalão, depois o mais próximo ----
function escolherIA(pool, esc, n, sem) {
  const r = rng(sem), grupos = {};
  baralhar(pool, r).forEach((c) => { const d = Math.abs(escIdx(c.esc) - escIdx(esc)); (grupos[d] = grupos[d] || []).push(c.id); });
  const out = [];
  Object.keys(grupos).map(Number).sort((a, b) => a - b).forEach((d) => { grupos[d].forEach((id) => { if (out.length < n) out.push(id); }); });
  return out;
}

// ---- calendário em dias reais ----
const FMT_DIA = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit' });
const FMT_HORA = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit', hour12: false });
const diaLx = (ms) => FMT_DIA.format(new Date(ms));
// as 21:00 de Lisboa de um dia «AAAA-MM-DD» (ms). Procura o instante em que Lisboa marca 21:00 (verão/inverno).
function as21(dia) {
  for (const h of [20, 21, 22]) { const ms = Date.parse(dia + 'T' + String(h).padStart(2, '0') + ':00:00Z'); if (diaLx(ms) === dia && FMT_HORA.format(new Date(ms)) === '21:00') return ms; }
  return Date.parse(dia + 'T21:00:00Z');
}
const somaDias = (dia, n) => { const d = new Date(dia + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
// primeira ronda: 21:00 do dia seguinte ao arranque
const primeiraRondaMs = (arrancouMs) => as21(somaDias(diaLx(arrancouMs), 1));
// ronda r (a partir de 0): 21:00 do dia da primeira + r
const rondaEm = (primeiraEm, r) => as21(somaDias(diaLx(primeiraEm), r));
const fechaEm = (primeiraEm, r) => rondaEm(primeiraEm, r) - FECHO_MS;

// campeonato: ida e volta, método do círculo (n par)
function calendarioLiga(ids) {
  const n = ids.length, rondas = [], a = ids.slice();
  for (let r = 0; r < n - 1; r++) {
    const jogos = [];
    for (let i = 0; i < n / 2; i++) { const x = a[i], y = a[n - 1 - i]; jogos.push(r % 2 ? [y, x] : [x, y]); }
    rondas.push(jogos); a.splice(1, 0, a.pop());
  }
  return rondas.concat(rondas.map((j) => j.map((p) => [p[1], p[0]])));
}
// taça: 1.ª ronda sorteada; as seguintes só se preenchem quando houver vencedores
function chaveTaca(ids, sem) {
  const s = baralhar(ids, rng(sem + '|chave')), r1 = [];
  for (let i = 0; i < s.length; i += 2) r1.push([s[i], s[i + 1]]);
  return [r1];
}
// equipas: 'u:<uid>' (real) ou 'i:<n>' (IA). membros = [{ uid, nome, clube }]; poolIA = [{ id, esc }]
function arrancar(tipo, esc, membros, poolIA, agora, sem) {
  const T = TIPOS[tipo], reais = membros.slice(0, T.n);
  const ia = escolherIA(poolIA, esc, T.n - reais.length, sem + '|ia');
  const ids = baralhar(reais.map((m) => 'u:' + m.uid).concat(ia.map((i) => 'i:' + i)), rng(sem + '|ordem'));
  const rondas = tipo === 'camp' ? calendarioLiga(ids) : chaveTaca(ids, sem);
  return { tipo, esc, equipas: ids, ia: ia.map((i) => 'i:' + i), reais: reais.map((m) => ({ uid: m.uid, nome: m.nome, clube: m.clube })), rondas, ronda: 0, primeiraEm: primeiraRondaMs(agora), arrancouEm: agora };
}

// resultado de um jogo: { g: [golos casa, golos fora], pen: 'c'|'f'|null }. Devolve o id vencedor ou null (empate no campeonato).
function vencedor(par, res) { if (res.g[0] > res.g[1]) return par[0]; if (res.g[1] > res.g[0]) return par[1]; return res.pen === 'c' ? par[0] : res.pen === 'f' ? par[1] : null; }
// taça: a ronda seguinte com os vencedores da anterior (em ordem). Devolve null quando só resta um (campeão).
function proximaTaca(par, resultados) {
  const v = par.map((p, i) => vencedor(p, resultados[i])); if (v.length < 2) return null;
  const out = []; for (let i = 0; i < v.length; i += 2) out.push([v[i], v[i + 1]]);
  return out;
}
// tabela do campeonato: rondas jogadas = [{ jogos: [[c,f]], res: [{g}] }]
function tabela(equipas, jogadas) {
  const t = {}; equipas.forEach((e) => { t[e] = { e, j: 0, v: 0, em: 0, d: 0, gm: 0, gs: 0, pts: 0 }; });
  jogadas.forEach((R) => R.jogos.forEach((p, i) => { const g = R.res[i].g, a = t[p[0]], b = t[p[1]]; a.j++; b.j++; a.gm += g[0]; a.gs += g[1]; b.gm += g[1]; b.gs += g[0]; if (g[0] > g[1]) { a.v++; a.pts += 3; b.d++; } else if (g[0] < g[1]) { b.v++; b.pts += 3; a.d++; } else { a.em++; b.em++; a.pts++; b.pts++; } }));
  return Object.keys(t).map((k) => t[k]).sort((x, y) => y.pts - x.pts || (y.gm - y.gs) - (x.gm - x.gs) || y.gm - x.gm || (x.e < y.e ? -1 : 1));
}

// Firestore não aceita listas dentro de listas: as rondas guardam-se como { j: [{ c, f }] } e as jogadas como { j: [{ c, f, g, pen }] }
const dePares = (pares) => ({ j: pares.map((p) => ({ c: p[0], f: p[1] })) });
const aPares = (R) => R.j.map((x) => [x.c, x.f]);
// v321: cofres ganhos numa ronda pelas contas reais. res[i].cf = [n casa, n fora] (hat-tricks + jogadores com 3 assistências, vindo do motor). Hat-trick, assistências e goleada (6+ golos) só contam contra uma equipa de IA (contra outra conta real seria combinável entre amigos: Sofia S1).
const cofresDaRonda = (pares, res, id, r) => { const out = [];
  pares.forEach((p, i) => [0, 1].forEach((s) => {
    const k = p[s]; if (typeof k !== 'string' || !k.startsWith('u:')) return;
    const g = res[i].g, cf = (res[i].cf || [0, 0])[s] | 0, n = (id || '') + '|' + r + '|' + i + '|' + s;
    if (String(p[1 - s]).startsWith('i:')) for (let j = 0; j < Math.min(cf, 3); j++) out.push({ uid: k.slice(2), id: n + '|h' + j, why: 'Hat-trick ou 3 assistências de um dos teus jogadores no torneio online.' });
    if (g[s] - g[1 - s] >= GOLEADA && String(p[1 - s]).startsWith('i:')) out.push({ uid: k.slice(2), id: n + '|g', why: 'Vitória por ' + (g[s] - g[1 - s]) + ' golos de diferença no torneio online.' });
  }));
  return out; };
const deJogada = (pares, res) => ({ j: pares.map((p, i) => Object.assign({ c: p[0], f: p[1], g: res[i].g, pen: res[i].pen || null }, res[i].ev ? { ev: res[i].ev } : {}, res[i].mv ? { mv: res[i].mv } : {})) });
const aJogada = (R) => ({ jogos: R.j.map((x) => [x.c, x.f]), res: R.j.map((x) => ({ g: x.g, pen: x.pen, ev: x.ev })) });

// teto do escalão: depois de arrancar, a equipa nunca pode ficar mais forte do que o escalão da edição (E1 é o mais forte)
const acimaDoEscalao = (escEdicao, media) => escIdx(escalaoDe(media)) < escIdx(escEdicao);

module.exports = { cofresDaRonda, MAX_TOTAL, CF_DIA_MAX, GOLEADA, CF_VALE_DIAS, acimaDoEscalao, dePares, aPares, deJogada, aJogada, TIPOS, MAX_POR_TIPO, FECHO_MS, MAX_TROCAS, MAX_SUBIDA_CA, ESCALOES, LIM, idLobby, escalaoDe, decidir, rng, validar, trocaOk, escolherIA, as21, diaLx, primeiraRondaMs, rondaEm, fechaEm, calendarioLiga, chaveTaca, arrancar, vencedor, proximaTaca, tabela };
