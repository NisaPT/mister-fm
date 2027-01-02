// Mister – regras puras do login diário (sem Firebase; testes em tests/login/login.test.js). Ver login-diario.js.
const CICLO = 7;
const PREMIOS = [{ din: 25000 }, { din: 50000 }, { din: 100000 }, { din: 150000 }, { din: 200000 }, { din: 250000 }, { moe: 15 }];
const diaUTC = (ms) => new Date(ms).toISOString().slice(0, 10);
const ontemUTC = (ms) => diaUTC(ms - 86400e3);
const premioDia = (seq) => PREMIOS[((Math.max(1, seq | 0) - 1) % CICLO)];
// sequência de hoje a partir do que está gravado: continua se o último dia foi ontem e o ciclo ainda não acabou; senão recomeça no dia 1
function seqHoje(ld, agora) { return ld && ld.dia === ontemUTC(agora) && (ld.seq || 0) >= 1 && (ld.seq || 0) < CICLO ? ld.seq + 1 : 1; }
// sequência «viva» para mostrar no ecrã (0 = a próxima entrada paga o dia 1)
function seqViva(ld, agora) { if (!ld) return 0; if (ld.dia === diaUTC(agora)) return Math.min(CICLO, ld.seq || 0); return ld.dia === ontemUTC(agora) && (ld.seq || 0) < CICLO ? ld.seq || 0 : 0; }
module.exports = { CICLO, PREMIOS, diaUTC, ontemUTC, premioDia, seqHoje, seqViva };
