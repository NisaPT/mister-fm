'use strict';
// Filtro de nomes (pt, en, es, fr, de). Mesmo critério que G.badName em src/engine.js: manter as duas listas iguais.
// Palavras curtas só contam como palavra inteira ("Computador" não é apanhado); as longas contam mesmo coladas a outras.
const CURTAS = ['puta', 'puto', 'merda', 'foda', 'fodas', 'fode', 'cona', 'cu', 'piroca', 'porra', 'nazi', 'fuck', 'shit', 'cunt', 'slut', 'whore', 'bitch', 'puta', 'mierda', 'joder', 'coño', 'cono', 'polla', 'putain', 'pute', 'merde', 'encule', 'salope', 'scheisse', 'scheiss', 'fotze', 'hure', 'wichser', 'nutte', 'arsch', 'kanake', 'nique'];
const LONGAS = ['caralho', 'paneleiro', 'cabrao', 'filhodaputa', 'filhadaputa', 'vaitefoder', 'hitler', 'nigger', 'nigga', 'faggot', 'motherfucker', 'bastard', 'retard', 'pendejo', 'cabron', 'maricon', 'hijodeputa', 'gilipollas', 'connard', 'enculer', 'bordel', 'arschloch', 'hurensohn', 'schwuchtel', 'heilhitler', 'holocaust', 'terrorist', 'pedofilo', 'pedophile', 'violador', 'estuprador'];
const SET = new Set(CURTAS);
const SETC = new Set(CURTAS.map((w) => w.replace(/([a-z])\1+/g, '$1')));
const LONGAS_C = LONGAS.map((w) => w.replace(/([a-z])\1+/g, '$1')).filter((w) => w.length >= 6); // as curtas, colapsadas, dariam falsos positivos
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', $: 's', '@': 'a', 7: 't', '!': 'i' };
// v280: caracteres invisíveis saem e letras do cirílico/grego iguais às latinas passam a latinas antes de comparar
const HOMOG = { 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'х': 'x', 'у': 'y', 'і': 'i', 'ѕ': 's', 'ј': 'j', 'к': 'k', 'м': 'm', 'н': 'h', 'т': 't', 'в': 'b', 'ο': 'o', 'α': 'a', 'ε': 'e', 'ι': 'i', 'κ': 'k', 'ν': 'v', 'ρ': 'p', 'τ': 't', 'υ': 'y', 'χ': 'x' };
const colapsa = (x) => x.replace(/([a-z])\1+/g, '$1'); // «puuuta» = «puta»
function limpo(t) {
  return String(t || '').toLowerCase().replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g, '').replace(/[\u0370-\u03ff\u0400-\u04ff]/g, (c) => HOMOG[c] || c).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[0134 57$@!]/g, (c) => LEET[c] || c);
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
  if (LONGAS.some((p) => colado.includes(p))) return true;
  const cs = colapsa(s); // letras repetidas
  if (cs.split(/[^a-z]+/).filter(Boolean).some((w) => SETC.has(w))) return true;
  const cc = cs.replace(/[^a-z]/g, '');
  return LONGAS_C.some((p) => cc.includes(p));
}
module.exports = { badName, CURTAS, LONGAS };
