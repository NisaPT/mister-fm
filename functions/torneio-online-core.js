// Mister – Torneios online (v242), parte pura: sem Firestore. Testada em tests/torneio/online.test.js.
// Regras (Nelson): abertos a quem tem nível >= NIVEL_MIN; a taça arranca 2 h depois de abrir a inscrição (ou logo que esteja cheia de reais);
// o campeonato arranca ao fim de 6 h (ou logo que as 8 vagas sejam de treinadores reais, se for antes). No arranque, as vagas reais em falta
// são preenchidas com clubes de IA do mesmo escalão (ou o mais próximo). O servidor decide tudo: o telemóvel só pede «inscrever» ou «sair».
const NIVEL_MIN = 8;
const TIPOS = {
  taca: { n: 32, espera: 2 * 3600e3, nome: 'Taça diária' },
  camp: { n: 8, espera: 6 * 3600e3, nome: 'Campeonato paralelo' },
};
const MAX_POR_TIPO = 1; // 1 campeonato e 1 taça ao mesmo tempo, por conta

const idLobby = (tipo, lg) => tipo + '_' + lg;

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

// escolhe `n` clubes de IA. clubes = [{ id, lg, tier, human }], alvo = { lg, tier }. Primeiro o mesmo escalão (lg), depois o tier mais próximo.
function escolherIA(clubes, alvo, excluir, n, sem) {
  const r = rng(sem), fora = new Set(excluir);
  const livres = clubes.filter((c) => c.human < 0 && !fora.has(c.id));
  const grupos = {};
  baralhar(livres, r).forEach((c) => { const d = c.lg === alvo.lg ? 0 : 1 + Math.abs(c.tier - alvo.tier); (grupos[d] = grupos[d] || []).push(c.id); });
  const out = [];
  Object.keys(grupos).map(Number).sort((a, b) => a - b).forEach((d) => { grupos[d].forEach((id) => { if (out.length < n) out.push(id); }); });
  return out;
}

// campeonato: ida e volta, método do círculo (n par): n-1 rondas de ida + n-1 de volta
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
// primeira ronda às 21:00 de Lisboa do dia seguinte ao arranque (o jogo às 21:00 é feito noutro passo)
function primeiraRondaMs(arrancouMs) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit' });
  const dia = (ms) => f.format(new Date(ms)), alvo = dia(arrancouMs + 86400e3);
  for (let h = 19; h <= 23; h++) for (let m = 0; m < 60; m += 30) {
    const ms = Date.parse(alvo + 'T' + String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':00Z');
    const hh = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ms));
    if (hh === '21:00' && dia(ms) === alvo) return ms;
  }
  return Date.parse(alvo + 'T21:00:00Z');
}
// monta a edição que arranca. membros = [{ uid, club, nome }]. clubes = todos os clubes do mundo (para a IA).
function arrancar(tipo, lg, tier, membros, clubes, agora, sem) {
  const T = TIPOS[tipo], reais = membros.slice(0, T.n);
  const ia = escolherIA(clubes, { lg, tier }, reais.map((m) => m.club), T.n - reais.length, sem + '|ia');
  const ids = baralhar(reais.map((m) => m.club).concat(ia), rng(sem + '|ordem'));
  const rondas = tipo === 'camp' ? calendarioLiga(ids) : chaveTaca(ids, sem);
  return { tipo, lg, equipas: ids, ia, reais: reais.map((m) => ({ uid: m.uid, club: m.club, nome: m.nome })), rondas, ronda: 0, primeiraEm: primeiraRondaMs(agora), arrancouEm: agora };
}

module.exports = { NIVEL_MIN, TIPOS, MAX_POR_TIPO, idLobby, decidir, escolherIA, calendarioLiga, chaveTaca, primeiraRondaMs, arrancar, rng };
