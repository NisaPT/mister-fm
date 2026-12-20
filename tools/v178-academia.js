// v178: sem mensagens da Academia antes do nível 3 de treinador; a introdução chega ao desbloquear. Uso: node tools/v177-academia.js
const G = require('../src/engine.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALHA ') + m); if (!c) bad++; };
G.newGame([{ name: 'T', club: 40, color: 0 }]); const S = G.S, h = S.humans[0];
const youth = /academia|Juniores|Juvenis|Iniciados|Infantis|escalõ|olheiro|fornada|Torneio de espera|Jovem em destaque|Pronto para a equipa/i;
const bad1 = () => (h.msgs || []).filter(m => youth.test(m.t) && !/^Obras/.test(m.t)).map(m => m.t);
ok(G.coachLv(h) === 1 && !G.featOpen(h, 'youth'), 'nível 1, Academia bloqueada');
ok(bad1().length === 0, 'início: sem mensagens da Academia ' + JSON.stringify(bad1()));
let antes = []; for (let i = 0; i < 45; i++) { const lv0 = G.coachLv(h); try { G.endWeek(); } catch (e) { console.log('erro', e.message); bad++; break; } if (G.coachLv(h) >= 3) break; antes = bad1(); }
console.log('nível', G.coachLv(h), 'semana', S.week);
ok(antes.length === 0, 'semanas com nível < 3: sem mensagens da Academia ' + JSON.stringify(antes));
G.coachXp(h, 100000, 'teste'); ok(G.featOpen(h, 'youth'), 'Academia desbloqueada');
ok((h.msgs || []).some(m => m.t === 'Camadas jovens e olheiros'), 'a introdução chega ao desbloquear');
// save antigo: quem já tem a introdução (do arranque) não a recebe outra vez ao desbloquear
{ G.newGame([{ name: 'T', club: 40, color: 0 }]); const h2 = G.S.humans[0]; h2.msgs.unshift({ id: 999999, t: 'Camadas jovens e olheiros', b: 'antiga', read: false, w: 1, s: 2026 }); G.coachXp(h2, 100000, 'teste');
  ok((h2.msgs || []).filter(m => m.t === 'Camadas jovens e olheiros').length === 1, 'save antigo: introdução não duplicada'); }
process.exit(bad ? 1 : 0);
