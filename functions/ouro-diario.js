// Mister – Ouro grátis por login diário com sequência e por conquistas (v183, proposta do Pedro aprovada pelo Nelson).
// Regras:
//  · login diário: 1 Ouro por dia; 6 Ouro ao 7.º dia seguido (7, 14, 21, 28); +20 Ouro ao 30.º dia seguido (1 + 20). Ao 30.º o ciclo recomeça no dia 1.
//    Se falhar um dia (UTC) a sequência reinicia no dia 1. Um crédito por dia UTC por conta (ledger login_{uid}_{dia}), idempotente.
//  · conquistas (Ouro único por conta): liga 25, taça 15, subida 20, época invicta 30, Bola de Ouro com jogador teu 30, 10 épocas 40, título europeu 100.
//  · teto de 40 Ouro por 7 dias (janela deslizante) para login + conquistas juntos. Uma conquista que não cabe fica «em dívida» e é paga nos dias seguintes
//    (bonus/{uid}.conq[id] = Ouro já pago), por isso um clique repetido nunca paga duas vezes.
//  · TODO o Ouro passa também pelo teto global de ouro-gratis.js (1000 por 50 dias).
//  · o servidor usa a SUA hora; só contas Google com App Check, tutorial acabado (parte A paga), sem retenção/recusa; limites por aparelho (hash do bónus).
//  · as conquistas vivem no save do aparelho (como as caixas): o servidor não as prova, por isso limita a torneira (ids fixos, teto semanal, teto vitalício por aparelho).
// Não depende da Loja: o Ouro fica na carteira (wallets/{uid}) mesmo com a Loja escondida.
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const gratis = require('./ouro-gratis');
if (!getApps().length) initializeApp();

const REGION = 'europe-west1';
const LOGIN_BASE = 1, LOGIN_7 = 6, LOGIN_30 = 20, CICLO = 30;
const CONQ = { liga: 25, taca: 15, subida: 20, invicta: 30, bola: 30, epocas10: 40, europeu: 100 };
const TETO_SEMANA = 40, JANELA_MS = 7 * 86400e3, APARELHO_LOGIN_DIA = 2, APARELHO_CONQ_VIDA = 300;

const enf = () => ({ region: REGION, enforceAppCheck: require('./appcheck').ENF });
function uidDe(req) {
  const a = req.auth;
  if (!a) throw new HttpsError('unauthenticated', 'Entra na tua conta para receber Ouro.');
  if (a.token && a.token.firebase && a.token.firebase.sign_in_provider === 'anonymous') throw new HttpsError('permission-denied', 'Entra com a conta Google para receber Ouro.');
  if (!req.app && process.env.BONUS_SEM_APPCHECK !== '1') throw new HttpsError('failed-precondition', 'Não consegui confirmar que esta é a app oficial. Atualiza a app e tenta outra vez.');
  return a.uid;
}
const diaUTC = (ms) => new Date(ms).toISOString().slice(0, 10);
const ontemUTC = (ms) => diaUTC(ms - 86400e3);

// Ouro do dia consoante a posição na sequência (1..30)
function premioDia(seq) { return seq === CICLO ? LOGIN_BASE + LOGIN_30 : seq % 7 === 0 ? LOGIN_7 : LOGIN_BASE; }
// próximo dia especial a partir de uma sequência já feita (para o ecrã)
function proximoEspecial(seq) { const n = seq >= CICLO ? 1 : seq + 1; let d = n; while (d < CICLO && d % 7 !== 0) d++; return { dia: d, ouro: premioDia(d), faltam: d - n + 1 }; }
function semana(bd, agora) {
  const lista = (bd.sem || []).filter((x) => x && x.t > agora - JANELA_MS), usado = lista.reduce((s, x) => s + (x.g || 0), 0);
  return { lista, usado, restante: Math.max(0, TETO_SEMANA - usado), livreEm: lista.length ? lista[0].t + JANELA_MS : 0 };
}
// condições comuns: tutorial acabado (parte A paga), conta sem retenção/recusa
function elegivel(bd, la) { return !!(la && la.exists && bd.hash && !bd.retido && !bd.recusado); }

// Login diário. data.estado = true só consulta (não credita).
exports.ouroLogin = onCall(enf(), async (req) => {
  require('./loja-flag').exigirLoja(); // v205: sem loja o servidor recusa
  const uid = uidDe(req), soEstado = !!(req.data && req.data.estado), db = getFirestore();
  const bRef = db.doc('bonus/' + uid), wRef = db.doc('wallets/' + uid), lA = wRef.collection('ledger').doc('tutorial_a_' + uid);
  return db.runTransaction(async (tx) => {
    const agora = Date.now(), hoje = diaUTC(agora);
    const [b, w, la] = await Promise.all([tx.get(bRef), tx.get(wRef), tx.get(lA)]);
    const bd = b.exists ? b.data() : {}, gold = w.exists ? (w.data().gold || 0) : 0, lg = bd.login || { dia: '', seq: 0 };
    if (!elegivel(bd, la)) return { estado: 'sem-a', gold };
    const sem = semana(bd, agora), feito = lg.dia === hoje;
    const vivo = feito || (lg.dia === ontemUTC(agora) && (lg.seq || 0) < CICLO); // v344: sequência partida (ou ciclo de 30 acabado) mostra 0, como o servidor vai pagar (dia 1)
    const base = { gold, seq: vivo ? lg.seq || 0 : 0, hoje: feito, semRestante: sem.restante, proximo: proximoEspecial(feito || lg.dia === ontemUTC(agora) ? lg.seq || 0 : 0) };
    if (feito) return Object.assign(base, { estado: 'ja' });
    if (soEstado) return Object.assign(base, { estado: 'pronto' });
    const seq = lg.dia === ontemUTC(agora) && (lg.seq || 0) < CICLO ? (lg.seq || 0) + 1 : 1, want = premioDia(seq);
    const dRef = db.doc('bonus_aparelhos/' + bd.hash), d = await tx.get(dRef), dd = d.exists ? d.data() : {};
    const dn = dd.loginDia === hoje ? dd.loginN || 0 : 0;
    if (dn >= APARELHO_LOGIN_DIA) return Object.assign(base, { estado: 'aparelho' }); // este aparelho já recebeu o login de hoje em 2 contas
    const g0 = Math.min(want, sem.restante);
    let c = { g: 0, gold };
    if (g0 > 0) c = gratis.creditar(tx, db, uid, { b, w, id: 'login_' + uid + '_' + hoje, delta: g0, motivo: 'login-diario', fonte: 'login', extra: { dia: hoje, seq } });
    // o dia conta mesmo que o teto semanal/global tenha cortado o Ouro (a sequência não se perde por causa dos tetos)
    tx.set(bRef, { login: { dia: hoje, seq }, sem: sem.lista.concat(c.g > 0 ? [{ t: agora, g: c.g }] : []) }, { merge: true });
    if (d.exists) tx.set(dRef, { loginDia: hoje, loginN: dn + 1 }, { merge: true });
    return Object.assign(base, { estado: c.g > 0 ? 'creditado' : 'sem-ouro', g: c.g, queria: want, seq, gold: c.gold, hoje: true, semRestante: Math.max(0, sem.restante - c.g), proximo: proximoEspecial(seq) });
  });
});

// Conquista (Ouro único por conta). Repetir o pedido nunca paga duas vezes; se o teto semanal só deixar pagar parte, o resto fica em dívida.
exports.ouroConquista = onCall(enf(), async (req) => {
  require('./loja-flag').exigirLoja(); // v205: sem loja o servidor recusa
  const uid = uidDe(req), id = String((req.data && req.data.id) || '');
  if (!Object.prototype.hasOwnProperty.call(CONQ, id)) throw new HttpsError('invalid-argument', 'Conquista inválida.');
  const valor = CONQ[id], db = getFirestore(), bRef = db.doc('bonus/' + uid), wRef = db.doc('wallets/' + uid), lA = wRef.collection('ledger').doc('tutorial_a_' + uid);
  return db.runTransaction(async (tx) => {
    const agora = Date.now(), [b, w, la] = await Promise.all([tx.get(bRef), tx.get(wRef), tx.get(lA)]);
    const bd = b.exists ? b.data() : {}, gold = w.exists ? (w.data().gold || 0) : 0;
    if (!elegivel(bd, la)) return { estado: 'sem-a', gold, valor };
    const conq = bd.conq || {}, pago = Math.min(valor, Math.max(0, Math.round(conq[id] || 0)));
    if (pago >= valor) return { estado: 'ja', completo: true, pago, valor, gold };
    const sem = semana(bd, agora), dRef = db.doc('bonus_aparelhos/' + bd.hash), d = await tx.get(dRef), dd = d.exists ? d.data() : {};
    const restAp = Math.max(0, APARELHO_CONQ_VIDA - (dd.conqOuro || 0));
    const g0 = Math.min(valor - pago, sem.restante, restAp);
    if (g0 <= 0) return { estado: restAp <= 0 ? 'aparelho' : 'adiado', completo: false, pago, valor, gold, livreEm: restAp <= 0 ? 0 : sem.livreEm };
    const c = gratis.creditar(tx, db, uid, { b, w, id: 'conq_' + id + '_' + pago, delta: g0, motivo: 'conquista-' + id, fonte: 'conquista', extra: { conquista: id } });
    if (c.g <= 0) return { estado: 'adiado', completo: false, pago, valor, gold, livreEm: agora + 86400e3 }; // teto global cheio: tenta amanhã
    const novo = {}; novo[id] = pago + c.g;
    tx.set(bRef, { conq: Object.assign({}, conq, novo), sem: sem.lista.concat([{ t: agora, g: c.g }]) }, { merge: true });
    if (d.exists) tx.set(dRef, { conqOuro: (dd.conqOuro || 0) + c.g }, { merge: true });
    return { estado: pago + c.g >= valor ? 'creditado' : 'parcial', completo: pago + c.g >= valor, g: c.g, pago: pago + c.g, valor, gold: c.gold, semRestante: Math.max(0, sem.restante - c.g) };
  });
});
