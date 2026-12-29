// Mister – bónus de boas-vindas (tutorial) com anti-farm, e Ouro das caixas de prémios (v161).
// Regras (parecer da Sofia, revisto pelo Pedro):
//  · 100 Ouro por conta: 40 ao acabar o tutorial (parte A) e 60 só depois de 7 dias reais e 10 jornadas no Mundo Livre (parte B);
//  · o Ouro só é creditado aqui, no servidor, uma única vez por conta: ledger com id fixo (tutorial_a_{uid}, tutorial_b_{uid}), dentro de uma transação;
//  · no máximo 2 contas recebem bónus por instalação (hash do Firebase installation id; só se guarda o hash, durante 12 meses);
//  · a 2.ª conta do mesmo aparelho recebe a parte A mas a parte B fica retida para revisão humana; a 3.ª não recebe nada;
//  · a parte B exige ainda ≥3 dias distintos com presença no Mundo Livre e um mínimo de ações aceites (feitas no servidor);
//  · padrões suspeitos retêm a parte B para revisão humana, SEM banimento automático: ≥3 negócios executados com o mesmo treinador real, ou com treinadores do mesmo aparelho/retidos; ações recusadas em massa são só um sinal fraco (retêm apenas junto de negócios entre humanos);
//  · sem App Check válido não se paga bónus (ver play-store/09-app-check.md);
//  · cartas de Ouro das caixas (5 a 20): as caixas do jogo online vivem no aparelho (não no servidor), por isso o id da caixa NÃO é de confiança. O servidor limita a torneira: só com parte A feita e conta sem retenção, máx. CAIXAS_DIA por dia, CAIXAS_SEMANA por 7 dias, CAIXAS_VIDA_OURO de Ouro no total por conta e por aparelho, e o teto global de Ouro grátis (ouro-gratis.js).
// Dados: bonus/{uid} (estado, só servidor), bonus_aparelhos/{hash} (contas do aparelho, só hashes), bonus_revisao/{uid} (fila para revisão humana).
// Revisão humana: na consola do Firebase, em bonus/{uid} pôr decisao = "libertar" (paga os 60 Ouro) ou "recusar"; a função bonusRevisao aplica às 06:00.
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue, Timestamp } = require('firebase-admin/firestore');
const crypto = require('crypto');
const gratis = require('./ouro-gratis');
if (!getApps().length) initializeApp();

const REGION = 'europe-west1', MUNDO = 'w1';
const OURO_A = 40, OURO_B = 60, DIAS_B = 7, JORNADAS_B = 10, MAX_CONTAS = 2, RETENCAO_MESES = 12;
const MIN_ACOES = 20, MAX_REC = 0.5, MAX_NEG_HUM = 3;      // sinais (MAX_REC só é sinal fraco)
const DIAS_PRESENCA_B = 3, ACEITES_MIN_B = 20;            // parte B: dias distintos com presença e ações aceites (tot - rej) no servidor
const CAIXAS_DIA = 2, CAIXAS_SEMANA = 6, CAIXAS_VIDA_OURO = 300, APARELHO_CAIXAS_DIA = 3; // cartas de Ouro: por conta/dia, por conta/7 dias, Ouro vitalício por conta e por aparelho, e por aparelho/dia
const CAIXA_PESOS = [[5, 40], [10, 30], [15, 20], [20, 10]]; // [Ouro, % de probabilidade]; tem de bater com o texto em src/ui.js (pzPanel)
const PEPPER = process.env.BONUS_PEPPER || '';            // opcional: segredo extra para o hash do aparelho (functions/.env)

const enf = () => ({ region: REGION, enforceAppCheck: require('./appcheck').ENF });
function uidDe(req) {
  const a = req.auth;
  if (!a) throw new HttpsError('unauthenticated', 'Entra na tua conta para receber o bónus.');
  if (a.token && a.token.firebase && a.token.firebase.sign_in_provider === 'anonymous') throw new HttpsError('permission-denied', 'Entra com a conta Google para receber o bónus.');
  if (!req.app && process.env.BONUS_SEM_APPCHECK !== '1') throw new HttpsError('failed-precondition', 'Não consegui confirmar que esta é a app oficial. Atualiza a app e tenta outra vez.');
  return a.uid;
}
const sha = (t) => crypto.createHash('sha256').update(PEPPER + t).digest('hex');
const expira = () => { const d = new Date(); d.setMonth(d.getMonth() + RETENCAO_MESES); return Timestamp.fromDate(d); };
const dia = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const refs = (db, uid) => ({ b: db.doc('bonus/' + uid), w: db.doc('wallets/' + uid), t: db.doc('mundo/' + MUNDO + '/treinadores/' + uid) });

// avaliação da parte B a partir do que o servidor sabe (só ele escreve estes contadores, em mundo-sim.js e mundo.js).
// negPar = { uid do parceiro: nº de negócios executados com ele }; mau = nº de negócios com parceiros do mesmo aparelho ou retidos (calculado por quem chama)
function avaliarB(b, t, agora, mau) {
  const dias = b.a ? Math.floor((agora - b.a.toMillis()) / 86400e3) : 0, jornadas = (t && t.jornadas) || 0, presenca = ((t && t.diasPres) || []).length;
  const acoes = (t && t.acoes) || 0, rec = (t && t.acoesRec) || 0, aceites = Math.max(0, acoes - rec), parc = (t && t.negPar) || {};
  const neg = Object.keys(parc).reduce((n, k) => n + (parc[k] || 0), 0), mesmo = Object.keys(parc).reduce((n, k) => Math.max(n, parc[k] || 0), 0);
  let suspeito = b.retido || null;
  if (!suspeito && mesmo >= MAX_NEG_HUM) suspeito = 'negocios-mesmo-parceiro';
  if (!suspeito && (mau || 0) >= MAX_NEG_HUM) suspeito = 'negocios-mesmo-aparelho-ou-retido';
  if (!suspeito && neg >= 1 && acoes >= MIN_ACOES && rec / acoes > MAX_REC) suspeito = 'acoes-recusadas+negocios'; // sinal fraco: só junto de outro
  return { dias, jornadas, presenca, aceites, pronto: dias >= DIAS_B && jornadas >= JORNADAS_B && presenca >= DIAS_PRESENCA_B && aceites >= ACEITES_MIN_B, suspeito };
}
function creditar(tx, db, uid, w, id, delta, motivo, extra) {
  const wRef = db.doc('wallets/' + uid), novo = (w.exists ? (w.data().gold || 0) : 0) + delta;
  tx.set(wRef, { gold: novo, updated: FieldValue.serverTimestamp() }, { merge: true });
  tx.set(wRef.collection('ledger').doc(id), Object.assign({ delta, motivo, saldo: novo, at: FieldValue.serverTimestamp() }, extra || {}));
  return novo;
}

// parte 'a' (acabou o tutorial), 'b' (tenta receber a segunda parte) ou 'estado' (só consulta)
exports.bonusTutorial = onCall(enf(), async (req) => {
  require('./loja-flag').exigirLoja(); // v205: sem loja o servidor recusa
  const uid = uidDe(req), parte = String((req.data && req.data.parte) || 'estado'), fid = String((req.data && req.data.fid) || '');
  if (['a', 'b', 'estado'].indexOf(parte) < 0) throw new HttpsError('invalid-argument', 'Pedido inválido.');
  const db = getFirestore(), R = refs(db, uid), idA = 'tutorial_a_' + uid, idB = 'tutorial_b_' + uid;
  const lA = R.w.collection('ledger').doc(idA), lB = R.w.collection('ledger').doc(idB);

  if (parte === 'a') {
    if (!/^[A-Za-z0-9_-]{10,64}$/.test(fid)) throw new HttpsError('failed-precondition', 'Não consegui identificar o aparelho. Atualiza a app e tenta outra vez.');
    const hash = sha(fid), dRef = db.doc('bonus_aparelhos/' + hash), uh = sha('uid:' + uid);
    return db.runTransaction(async (tx) => {
      const [b, d, w, l] = await Promise.all([tx.get(R.b), tx.get(dRef), tx.get(R.w), tx.get(lA)]);
      if (l.exists) return { estado: 'ja', ouro: OURO_A, gold: w.exists ? (w.data().gold || 0) : 0 };
      const contas = d.exists ? (d.data().contas || []) : [];
      if (contas.indexOf(uh) < 0 && contas.length >= MAX_CONTAS) return { estado: 'negado', motivo: 'aparelho' }; // 3.ª conta: nada
      const novas = contas.indexOf(uh) < 0 ? contas.concat(uh) : contas, retido = novas.length >= 2 ? 'mesmo-aparelho' : null;
      const gold = creditar(tx, db, uid, w, idA, OURO_A, 'bonus-tutorial-a');
      tx.set(dRef, { contas: novas, em: d.exists ? d.data().em : FieldValue.serverTimestamp(), expira: expira() });
      tx.set(R.b, { a: Timestamp.now(), hash, retido: retido || (b.exists ? b.data().retido || null : null), expira: expira() }, { merge: true });
      if (retido) tx.set(db.doc('bonus_revisao/' + uid), { motivo: retido, em: FieldValue.serverTimestamp(), expira: expira() }, { merge: true });
      return { estado: 'creditado', ouro: OURO_A, gold };
    });
  }

  // 'estado' e 'b'
  const [b, t, l, lb] = await Promise.all([R.b.get(), R.t.get(), lA.get(), lB.get()]);
  if (!l.exists) return { estado: 'sem-a' };
  if (lb.exists) return { estado: 'ja', a: true, b: true };
  const bd = b.exists ? b.data() : {}, td = t.exists ? t.data() : null;
  let mau = 0; // negócios com parceiros do mesmo aparelho ou retidos
  for (const pu of Object.keys((td && td.negPar) || {}).slice(0, 20)) {
    const pb = await db.doc('bonus/' + pu).get(); if (pb.exists && ((bd.hash && pb.data().hash === bd.hash) || pb.data().retido)) mau += td.negPar[pu] || 0;
  }
  const ev = avaliarB(bd, td, Date.now(), mau);
  const base = { a: true, b: false, dias: ev.dias, diasMax: DIAS_B, presenca: Math.min(ev.presenca, DIAS_PRESENCA_B), presencaMax: DIAS_PRESENCA_B, jornadas: Math.min(ev.jornadas, JORNADAS_B), jornadasMax: JORNADAS_B };
  if (bd.recusado) return Object.assign(base, { estado: 'recusado' });
  if (ev.suspeito) {
    if (!bd.retido || parte === 'b') await Promise.all([R.b.set({ retido: ev.suspeito, expira: expira() }, { merge: true }), db.doc('bonus_revisao/' + uid).set({ motivo: ev.suspeito, jornadas: ev.jornadas, em: FieldValue.serverTimestamp(), expira: expira() }, { merge: true })]);
    return Object.assign(base, { estado: 'retido' }); // sem acusar: a conta fica à espera de revisão
  }
  if (!ev.pronto || parte === 'estado') return Object.assign(base, { estado: ev.pronto ? 'pronto' : 'cedo' });
  return db.runTransaction(async (tx) => {
    const [w, l2] = await Promise.all([tx.get(R.w), tx.get(lB)]);
    if (l2.exists) return { estado: 'ja', a: true, b: true };
    const gold = creditar(tx, db, uid, w, idB, OURO_B, 'bonus-tutorial-b');
    tx.set(R.b, { b: Timestamp.now() }, { merge: true });
    return { estado: 'creditado', ouro: OURO_B, gold };
  });
});

// Carta de Ouro das caixas: sorteio e crédito no servidor, uma só vez por caixa. Repetir o pedido devolve o mesmo valor (serve para recuperar de falhas de rede).
exports.sortearOuroCaixa = onCall(enf(), async (req) => {
  require('./loja-flag').exigirLoja(); // v205: sem loja o servidor recusa
  const uid = uidDe(req), id = String((req.data && req.data.id) || '');
  if (!/^[a-z0-9]{8,24}$/.test(id)) throw new HttpsError('invalid-argument', 'Caixa inválida.');
  const db = getFirestore(), R = refs(db, uid), lRef = R.w.collection('ledger').doc('caixa_' + uid + '_' + id), lA = R.w.collection('ledger').doc('tutorial_a_' + uid), hoje = dia(), agora = Date.now();
  const sem = 'Podes receber 5.000 € no clube em vez disso.';
  return db.runTransaction(async (tx) => {
    const [b, w, l, la] = await Promise.all([tx.get(R.b), tx.get(R.w), tx.get(lRef), tx.get(lA)]);
    if (l.exists) return { g: l.data().delta, gold: w.exists ? (w.data().gold || 0) : 0, repetido: true };
    const bd = b.exists ? b.data() : {};
    // as caixas vivem no aparelho: o id é do cliente e não prova nada. Por isso só contas «a sério» e com limites duros por conta e por aparelho.
    if (!la.exists) throw new HttpsError('failed-precondition', 'O Ouro das caixas só chega depois de acabares o tutorial com a conta. ' + sem);
    if (bd.retido || bd.recusado) throw new HttpsError('failed-precondition', 'A tua conta está em revisão. ' + sem);
    const dRef = bd.hash ? db.doc('bonus_aparelhos/' + bd.hash) : null, d = dRef ? await tx.get(dRef) : null, dd = d && d.exists ? d.data() : {};
    const cx = bd.caixas && bd.caixas.dia === hoje ? bd.caixas.n : 0, lista = (bd.cxs || []).filter((t) => t > agora - 7 * 86400e3), dcx = dd.cxDia === hoje ? dd.cxN : 0;
    if (cx >= CAIXAS_DIA) throw new HttpsError('resource-exhausted', 'Já recebeste o Ouro de ' + CAIXAS_DIA + ' caixas hoje. ' + sem);
    if (lista.length >= CAIXAS_SEMANA) throw new HttpsError('resource-exhausted', 'Já recebeste o Ouro de ' + CAIXAS_SEMANA + ' caixas nesta semana. ' + sem);
    if ((bd.caixasOuro || 0) >= CAIXAS_VIDA_OURO || (dd.caixasOuro || 0) >= CAIXAS_VIDA_OURO) throw new HttpsError('resource-exhausted', 'Chegaste ao limite de Ouro das caixas. ' + sem);
    if (dcx >= APARELHO_CAIXAS_DIA) throw new HttpsError('resource-exhausted', 'Este aparelho já recebeu Ouro de caixas a mais hoje. ' + sem);
    let r = crypto.randomInt(100), g = CAIXA_PESOS[CAIXA_PESOS.length - 1][0];
    for (const [v, p] of CAIXA_PESOS) { if (r < p) { g = v; break; } r -= p; }
    // teto global de Ouro grátis (ouro-gratis.js): se já está cheio, a carta não paga e o jogador fica com os 5.000 € no clube
    const c = gratis.creditar(tx, db, uid, { b, w, id: 'caixa_' + uid + '_' + id, delta: g, motivo: 'caixa-ouro', fonte: 'caixa', extra: { caixa: id } });
    if (c.g <= 0) throw new HttpsError('resource-exhausted', 'Atingiste o limite de Ouro grátis (' + gratis.TETO + ' em ' + gratis.JANELA_DIAS + ' dias). ' + sem);
    tx.set(R.b, { caixas: { dia: hoje, n: cx + 1 }, cxs: lista.concat(agora), caixasOuro: (bd.caixasOuro || 0) + c.g, expira: bd.expira || expira() }, { merge: true });
    if (dRef && d.exists) tx.set(dRef, { cxDia: hoje, cxN: dcx + 1, caixasOuro: (dd.caixasOuro || 0) + c.g }, { merge: true });
    return { g: c.g, gold: c.gold };
  });
});

// Revisão humana: todos os dias às 06:00 aplica as decisões marcadas na consola (bonus/{uid}.decisao = "libertar" | "recusar").
exports.bonusRevisao = onSchedule({ region: REGION, schedule: 'every day 06:00', timeZone: 'Europe/Lisbon' }, async () => {
  const db = getFirestore(), q = await db.collection('bonus').where('decisao', 'in', ['libertar', 'recusar']).limit(200).get();
  let n = 0;
  for (const d of q.docs) {
    const uid = d.id, R = refs(db, uid);
    if (d.data().decisao === 'recusar') { await d.ref.set({ recusado: true, decisao: FieldValue.delete() }, { merge: true }); await db.doc('bonus_revisao/' + uid).delete().catch(() => {}); continue; }
    await db.runTransaction(async (tx) => {
      const [w, lb, la] = await Promise.all([tx.get(R.w), tx.get(R.w.collection('ledger').doc('tutorial_b_' + uid)), tx.get(R.w.collection('ledger').doc('tutorial_a_' + uid))]);
      if (!lb.exists && la.exists) { creditar(tx, db, uid, w, 'tutorial_b_' + uid, OURO_B, 'bonus-tutorial-b', { revisao: true }); n++; }
      tx.set(d.ref, { b: Timestamp.now(), retido: null, decisao: FieldValue.delete() }, { merge: true });
    });
    await db.doc('bonus_revisao/' + uid).delete().catch(() => {});
  }
  console.log('Bónus: revisões aplicadas:', q.size, '· pagas:', n);
});
