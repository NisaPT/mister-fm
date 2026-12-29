'use strict';
// Filtro de nomes (pt, en, es, fr, de). Mesmo critério que G.badName em src/engine.js: manter as duas listas iguais.
// Palavras curtas só contam como palavra inteira ("Computador" não é apanhado); as longas contam mesmo coladas a outras.
const CURTAS = ['puta', 'puto', 'merda', 'foda', 'fodas', 'fode', 'cona', 'cu', 'piroca', 'porra', 'nazi', 'fuck', 'shit', 'cunt', 'slut', 'whore', 'bitch', 'puta', 'mierda', 'joder', 'coño', 'cono', 'polla', 'putain', 'pute', 'merde', 'encule', 'salope', 'scheisse', 'scheiss', 'fotze', 'hure', 'wichser', 'nutte', 'arsch', 'kanake', 'nique'];
const LONGAS = ['caralho', 'paneleiro', 'cabrao', 'filhodaputa', 'filhadaputa', 'vaitefoder', 'hitler', 'nigger', 'nigga', 'faggot', 'motherfucker', 'bastard', 'retard', 'pendejo', 'cabron', 'maricon', 'hijodeputa', 'gilipollas', 'connard', 'enculer', 'bordel', 'arschloch', 'hurensohn', 'schwuchtel', 'heilhitler', 'holocaust', 'terrorist', 'pedofilo', 'pedophile', 'violador', 'estuprador'];
const SET = new Set(CURTAS);
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', $: 's', '@': 'a', 7: 't', '!': 'i' };
function limpo(t) {
  return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[0134 57$@!]/g, (c) => LEET[c] || c);
}
const FODE_NOME = /(^|[^\p{L}])fodé(?![\p{L}])/giu; // v280: sem acento continua proibido
function badName(t) {
  if (/[<>]/.test(String(t == null ? '' : t))) return true; // v167: nada de HTML nos nomes (igual a G.badName)
  const s = limpo(String(t || '').replace(FODE_NOME, '$1 ')); // «Fodé» (nome próprio, com acento) não é «fode»
  const tokens = s.split(/[^a-z]+/).filter(Boolean);
  if (tokens.some((w) => SET.has(w))) return true;
  // "p u t a": letras soltas juntam-se
  const juntas = [];
  let run = '';
  tokens.forEach((w) => { if (w.length === 1) run += w; else { if (run) juntas.push(run); run = ''; } });
  if (run) juntas.push(run);
  if (juntas.some((w) => SET.has(w))) return true;
  const colado = s.replace(/[^a-z]/g, '');
  return LONGAS.some((p) => colado.includes(p));
}
module.exports = { badName, CURTAS, LONGAS };
