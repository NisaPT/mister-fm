// Mister – Mundo Livre, fase 2: o mundo único corre no servidor. Um passo = uma jornada = uma semana de jogo; v161: duas jornadas por dia, às 09:00 e às 20:00 (ver MUNDO-LIVRE.md).
// O motor é o do jogo (functions/motor/, gerado por tools/mk-motor.js). O estado do mundo fica em mundo/w1/estado (meta + partes comprimidas).
// Os treinadores decidem a tática (mundo/w1/taticas/{clube}) e fazem propostas (mundo/w1/pedidos); o passo diário aplica tudo, joga a semana e publica
// classificações, histórico e avisos. Os onzes são automáticos (autoLineup).
const zlib = require('zlib');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue, Timestamp } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');
if (!getApps().length) initializeApp();

const MUNDO = 'w1', REGION = 'europe-west1', PARTE = 900000; // bytes por documento (limite do Firestore: 1 MiB)
const MAX_PROPOSTAS_SEMANA = 2, BANDA = [0.8, 3];
const MAX_LIVRES = 3; // v191: livres contratados (signFree de adultos) por treinador e jornada; tem de bater com MAX_RESERVAS em functions/mundo.js
const FORMACOES = ['4-4-2', '4-3-3', '4-2-3-1', '3-5-2', '4-5-1', '4-3-3 Extremos', '4-2-3-1 Extremos', '4-1-4-1', '4-4-2 Losango', '3-4-3', '5-4-1', '4-4-1-1'];

// Acções que o treinador pode fazer durante o dia (o cliente regista-as; o servidor repete-as à hora do jogo).
// v280: LISTA BRANCA escrita à mão (antes era calculada sozinha e deixava passar tjAplicarVivo, que é só do servidor).
// Uma função nova do motor NÃO fica aceite até alguém a acrescentar aqui; tests/torneio/mundo-acoes.test.js falha se aparecer uma função com hIdx que não esteja nesta lista nem em RECUSADAS.
const ACOES_OK = ['ageOutNext', 'upgrade', 'loanOut', 'loanRespond', 'loanIn', 'facUpgrade', 'stadExpand', 'buyLic', 'setTix', 'dealPropose', 'contractPreview', 'contractNegotiate', 'signPricing', 'scoutNow', 'makeOffer', 'signFree', 'youthSend', 'youthSendCheck', 'sgTake', 'trialDemand', 'setCaptain', 'renamePlayer', 'changePos', 'wageCut', 'nameCool', 'clubRename', 'reqRespond', 'oppReport', 'setSP', 'setPI', 'loanRecall', 'loansOut', 'stfHire', 'stfFire', 'boardAsk', 'youthTrain', 'ytLineup', 'loanOpts', 'prospectDismiss', 'trialSign', 'scoutSend', 'scoutRecall', 'prospectSign', 'trialKeep', 'trialInfo', 'rarReveal', 'rvNext', 'rvLater', 'ctAct', 'pzOpen', 'evOpen', 'evEquip', 'evUnequip', 'pzDone', 'pzOuroTroca', 'pzStreak', 'rwPick', 'rwFlip', 'rwDone', 'ycPick', 'ycDone', 'invPts', 'invLvl', 'invLvlStad', 'invClk', 'faixaIniciar', 'faixaCancelar', 'dilemaResp', 'feriasLigar', 'feriasParar', 'bancoDia', 'invDbl', 'tmInfo', 'torneioJovem', 'dmDia', 'treinoAmigavel', 'msTac'];
// funções com hIdx que o servidor NUNCA aceita do cliente (tjAplicarVivo dá pontos de evolução: só torneio-vivo.js a chama)
const RECUSADAS = ['tjAplicarVivo', 'medalList', 'medalCheck', 'medalUse', 'clubEmblem', 'evOnline', 'loginDia', 'evTorneioNovo', 'evTorneioOpen', 'evBola', 'btCompra']; // v359: loginDia (login diário com dinheiro e moedas) só a solo, o servidor nunca a aceita; // v321: evOnline (cofres dos torneios online) só a solo, o servidor nunca a aceita; // v295: a Medalha Lendária gasta moedas do aparelho: o servidor nunca a aceita; v299: o símbolo do clube também (moedas Mister, só a solo e com amigos)
const NEGADAS = /^(ad[A-Z]|pzOuro$|shop|ytNow$|ytQuick$|ytApply$|wait|ed[A-Z]|addHuman$|changeClub$|newWorld$|endWeek$|load$|mundo)/;
function permitidas(G) {
  const o = {};
  ACOES_OK.forEach((n) => { if (typeof G[n] === 'function') o[n] = 'h'; });
  return o;
}
// ids que o treinador mexe sem hIdx: o servidor confirma que são do clube dele
const EXTRA = {
  release: (G, c, a) => { const p = G.S.players[a[0]]; return !!p && p.club === c.id; },
  respondOffer: (G, c, a) => { const o = G.S.offers.filter((x) => x.id === a[0])[0]; return !!o && o.to === c.id; },
  dealRespond: (G, c, a) => { const o = G.S.offers.filter((x) => x.id === a[0])[0]; return !!o && (o.to === c.id || o.from === c.id); },
};
const primitivo = (v) => v === null || ['number', 'string', 'boolean'].indexOf(typeof v) >= 0 || (Array.isArray(v) && v.length < 40 && v.every(primitivo)) || (v && typeof v === 'object' && Object.keys(v).length < 20 && Object.keys(v).every((k) => primitivo(v[k])));

const dbm = () => getFirestore().doc('mundo/' + MUNDO);
const estado = () => dbm().collection('estado');
const publico = () => dbm().collection('publico');
const privado = () => dbm().collection('privado');

function motor() { delete require.cache[require.resolve('./motor/engine.js')]; return require('./motor/engine.js'); } // motor limpo em cada passo

async function carregar(G, meta) {
  if (!meta) { G.newWorld(); G.rarCheck(true); const S = G.S; S.rq61 = 1; S.f7 = 1; S.tzm = 1; return false; }
  const partes = await Promise.all(Array.from({ length: meta.n }, (_, k) => estado().doc('p_' + meta.g + '_' + k).get()));
  const buf = Buffer.concat(partes.map((d) => { if (!d.exists) throw new Error('parte em falta ' + d.id); return Buffer.from(d.data().d.toUint8Array ? d.data().d.toUint8Array() : d.data().d); }));
  G.load(zlib.gunzipSync(buf).toString('utf8'));
  return true;
}
async function gravar(G, antigo, tick, dono, slot) {
  // estado completo: só o servidor lê (firestore.rules). Os clientes recebem a cópia pública e o seu registo privado.
  const buf = zlib.gzipSync(Buffer.from(G.serialize(), 'utf8')), g = Date.now(), n = Math.ceil(buf.length / PARTE);
  for (let k = 0; k < n; k++) await estado().doc('p_' + g + '_' + k).set({ d: buf.subarray(k * PARTE, (k + 1) * PARTE) });
  const pub = zlib.gzipSync(Buffer.from(G.mundoPublico(), 'utf8')), np = Math.ceil(pub.length / PARTE);
  for (let k = 0; k < np; k++) await publico().doc('p_' + g + '_' + k).set({ d: pub.subarray(k * PARTE, (k + 1) * PARTE) });
  // registo privado de cada treinador real (só o dono lê): escrito antes de o meta público apontar para esta versão
  for (const c of Object.keys(dono || {})) {
    const str = G.mundoPrivado(+c); if (!str) continue;
    await privado().doc(dono[c].uid).set({ g, club: +c, d: zlib.gzipSync(Buffer.from(str, 'utf8')) });
  }
  // quem já não tem clube (largou, ficou inativo ou apagou a conta) perde o registo privado
  const vivos = new Set(Object.keys(dono || {}).map((c) => dono[c].uid));
  const antigos = await privado().get();
  await Promise.all(antigos.docs.filter((d) => !vivos.has(d.id)).map((d) => d.ref.delete().catch(() => {})));
  const humanos = G.S.humans.map((h) => h.club).sort((a, b) => a - b);
  await publico().doc('meta').set({ g, n: np, semana: G.S.week, epoca: G.S.season, tick, humanos, quando: FieldValue.serverTimestamp() });
  await estado().doc('meta').set({ g, n, np, semana: G.S.week, epoca: G.S.season, tick, humanos, quando: FieldValue.serverTimestamp(), ocupado: null, erro: null, ...(slot ? { slot } : {}) }, { merge: true });
  if (antigo) {
    await Promise.all(Array.from({ length: antigo.n }, (_, k) => estado().doc('p_' + antigo.g + '_' + k).delete().catch(() => {}))); // só depois de a nova estar completa
    await Promise.all(Array.from({ length: antigo.np || 4 }, (_, k) => publico().doc('p_' + antigo.g + '_' + k).delete().catch(() => {})));
  }
  return { g, n, bytes: buf.length };
}

// sincroniza treinadores reais com o estado do mundo; devolve mapa clube -> uid
async function sincronizar(G, avisos) {
  const S = G.S, snap = await dbm().collection('clubes').get(), dono = {};
  snap.forEach((d) => { if (d.data().uid) dono[+d.id] = { uid: d.data().uid, nome: d.data().nome || 'Treinador' }; });
  Object.keys(dono).forEach((c, i) => { if (S.clubs[c] && S.clubs[c].human < 0) { if (!G.mundoAdd(dono[c].nome, +c, i % 8)) avisos.push('não deu para juntar ' + dono[c].nome + ' ao clube ' + c); } });
  S.clubs.forEach((c) => { if (c.human >= 0 && !dono[c.id]) G.mundoDrop(c.id); });
  const n4 = G.mundoMigrar(); if (n4) avisos.push('arranque no nível 4: ' + n4 + ' treinador(es)'); // v188: quem entrou antes do arranque no nível 4 sobe ao nível 4 (nunca desce)
  return dono;
}

async function aplicarTaticas(G, dono) {
  const S = G.S, snap = await dbm().collection('taticas').get();
  snap.forEach((d) => {
    const t = d.data(), c = S.clubs[+d.id], o = dono[+d.id];
    if (!c || !o || o.uid !== t.uid || c.human < 0) return;
    if (FORMACOES.indexOf(t.form) >= 0) c.tac.form = t.form;
    if (t.ment === 'def' || t.ment === 'bal' || t.ment === 'att') c.tac.ment = t.ment;
    ['press', 'width', 'tempo', 'line', 'pass'].forEach((k) => { const v = t.ins && t.ins[k]; if (v === 0 || v === 1 || v === 2) c.tac.ins[k] = v; });
  });
  // onzes: automáticos para quem não os escolheu à mão (a tática completa vem em acoes)
}


// Acções do dia de cada treinador (mundo/w1/acoes/{uid}): repete as chamadas ao motor, uma a uma, e aplica a tática completa se for válida.
function hojeLisboa() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }

// Contratações no Mundo Livre: liga a cobrança no motor; se o motor pedir o preço, o servidor cobra (classe real) e repete a ação com a prova de pagamento.
const COM_PRECO = { contractNegotiate: 5, prospectSign: 1 }; // posição do argumento «pay» (sem o hIdx)
// v183: MUNDO_SEM_OURO=1 (functions/.env) = variante «v1 sem loja»: as contratações no Mundo Livre são grátis (o motor, com a cobrança desligada, não pede preço). Sem a variável tudo fica como estava.
const MUNDO_SEM_OURO = process.env.MUNDO_SEM_OURO === '1';
async function comCobranca(G, f, hIdx, a, uid, lid) {
  if (MUNDO_SEM_OURO) { G.setSignFee(false); return G[f].apply(G, [hIdx].concat(a)); }
  if (f === 'signFree') { G.setSignFee(true); try { return G[f].apply(G, [hIdx].concat(a)); } finally { G.setSignFee(false); } } // com cobrança ativa o motor recusa contratar jogadores com preço por aqui
  if (!(f in COM_PRECO)) return G[f].apply(G, [hIdx].concat(a));
  const L = require('./loja'), pos = COM_PRECO[f], args = a.slice(); while (args.length <= pos) args.push(undefined); args[pos] = undefined;
  G.setSignFee(true);
  try {
    let r = G[f].apply(G, [hIdx].concat(args));
    if (r && r.state === 'pay') {
      const c = await L.cobrarNoMundo(uid, r.pr, lid, G.S.season);
      if (!c.ok) return { ok: false, state: 'error', txt: c.erro };
      args[pos] = { ref: c.ref }; r = G[f].apply(G, [hIdx].concat(args));
      if (!r || r.state === 'pay' || r.ok === false || r.state === 'error' || r.state === 'broken' || r.state === 'dead') { if (c.cobrado && !c.repetido) await L.devolverNoMundo(uid, lid, c.cobrado); return r && r.ok === false ? r : { ok: false, txt: 'Contratação não concluída: Ouro devolvido.' }; }
    }
    return r;
  } finally { G.setSignFee(false); }
}
// Nome do clube comprado (functions/loja.js mundoNomeClube): aplica no motor; se o nome já não for válido devolve o Ouro. A limpeza do pedido só depois de gravar.
async function aplicarNomes(G, resultados, pos) {
  const snap = await dbm().collection('clubes').get();
  for (const d of snap.docs) {
    const x = d.data(), c = G.S.clubs[+d.id]; if (!x.nomePedido || !x.uid) continue;
    if (!c || c.human < 0) { pos.push(async () => { await require('./loja').devolverNomeClube(x.uid, x.nomeRef); await d.ref.update({ nomePedido: FieldValue.delete(), nomeRef: FieldValue.delete() }); }); continue; }
    const r = G.shopRename(c.human, x.nomePedido);
    (resultados[x.uid] = resultados[x.uid] || []).push(r.ok ? 'Nome do clube mudado para ' + x.nomePedido + '.' : 'Nome do clube não mudou (' + String(r.txt).replace(/<[^>]+>/g, '').slice(0, 100) + '): Ouro devolvido.');
    pos.push(async () => { if (!r.ok) await require('./loja').devolverNomeClube(x.uid, x.nomeRef); await d.ref.update(Object.assign({ nomePedido: FieldValue.delete(), nomeRef: FieldValue.delete() }, r.ok ? { nome2: x.nomePedido } : {})); });
  }
}
// v203: jogos da Taça do Mundo entre contas contam como «negócio entre treinadores reais» (E.hum e E.par, os mesmos contadores do anti-farm do bónus): duas contas do mesmo dono
// a combinarem um onze fraco ficam com muitos jogos contra o mesmo parceiro e vão para revisão humana (sem banimento automático).
function taçaPares(G, dono, estat) {
  const T = G.S.tm; if (!T || !T.lr || T.lr.j !== T.j) return;
  T.lr.m.forEach(([a, b]) => {
    const A = dono[a], B = dono[b]; if (!A || !B || A.uid === B.uid) return;
    [[A.uid, B.uid], [B.uid, A.uid]].forEach(([u, v]) => { const E = estat[u] = estat[u] || { tot: 0, rej: 0, hum: 0, par: {} }; E.hum++; E.par[v] = (E.par[v] || 0) + 1; });
  });
}
async function aplicarAcoes(G, dono, resultados, estat, apagar, tick) {
  try { await aplicarAcoes1(G, dono, resultados, estat, apagar, tick); } finally { G.seedRnd(null); } // v180: a semente nunca fica ligada ao resto da simulação, mesmo com erro
}
const ORC_CONTA_MS = () => (process.env.FIRESTORE_EMULATOR_HOST && process.env.MUNDO_ORC_CONTA_MS !== undefined ? +process.env.MUNDO_ORC_CONTA_MS : 2000), ORC_TOTAL_MS = () => (process.env.FIRESTORE_EMULATOR_HOST && process.env.MUNDO_ORC_TOTAL_MS !== undefined ? +process.env.MUNDO_ORC_TOTAL_MS : 400000); // v195: ~2 s por conta e 400 s para todas (a função tem 540 s)
async function aplicarAcoes1(G, dono, resultados, estat, apagar, tick) {
  const prazo = Date.now() + ORC_TOTAL_MS(); let adiadas = 0; const adiadasUids = new Set();
  const S = G.S, snap = await dbm().collection('acoes').get(), perm = permitidas(G), livres = {};
  // v191: reservas de livres (functions/mundo.js mundoReservar): ficam até ao fim do passo e libertam-se depois de o mundo ser gravado (aplicadas ou falhadas)
  const reservas = {}, reservasRef = []; (await dbm().collection('reservas').get()).forEach((d) => { reservas[d.id] = d.data().uid; reservasRef.push({ ref: d.ref, uid: d.data().uid }); });
  // v280 (M4): da conta com a gravação mais antiga para a mais recente; as adiadas ficam à frente na jornada seguinte (a gravação não muda até lá)
  const emMs = (d) => { const e = d.data().em; return e && e.toMillis ? e.toMillis() : 0; };
  const docs = snap.docs.slice().sort((a, b) => emMs(a) - emMs(b));
  for (const d of docs) {
    // v280 (M4): passado o tempo total, as contas que faltam NÃO perdem as ações: ficam por apagar e aplicam-se na jornada seguinte (antes eram apagadas sem serem aplicadas)
    if (Date.now() > prazo) { adiadas++; adiadasUids.add(d.id); continue; }
    const x = d.data(), uid = d.id, clube = Object.keys(dono).filter((c) => dono[c].uid === uid)[0];
    if (clube == null) { apagar.push(d.ref); continue; }
    const c = S.clubs[+clube], hIdx = c.human, falhas = [];
    if (hIdx < 0) { apagar.push(d.ref); continue; }
    let feitas = 0; const E = estat[uid] = estat[uid] || { tot: 0, rej: 0, hum: 0, par: {} }; // v161: contadores do anti-farm do bónus (functions/bonus.js)
    // v201: o dia das missões é sempre o do servidor: abre-se aqui antes de repetir as ações (os marcos «missão + dia» ficam em h.dm e no registo do treinador)
    try { S.turn = hIdx; G.dmDia(hIdx, hojeLisboa()); } catch (e) {}
    let idx = -1, resto = null; const ini = Date.now();
    for (const cmd of (x.lote || []).slice(0, 1000)) {
      idx++; G.seedRnd(uid + '|' + tick + '|' + idx); // v180: mesma semente que o cliente usa (src/ui.js MD.seed)
      // v195: orçamento de tempo por conta e global, para uma conta com muitas ações caras nunca derrubar a jornada de todos
      // v280: o prazo total só se verifica entre contas (uma conta nunca fica a meio)
      if (Date.now() - ini > ORC_CONTA_MS()) { falhas.push('Tempo esgotado: as ações que faltam ficam para a próxima jornada.'); E.rej += (x.lote.length - idx > 0 ? 1 : 0); resto = x.lote.slice(idx); break; } // v281: as que faltam não se perdem
      const f = cmd && cmd.f, a = Array.isArray(cmd && cmd.a) ? cmd.a : [];
      try {
        E.tot++;
        if (!primitivo(a)) { falhas.push('Ação inválida.'); E.rej++; continue; }
        // a data do prémio diário é sempre a do servidor (Lisboa), nunca a que o aparelho mandou
        if (f === 'pzStreak' || f === 'treinoAmigavel' || f === 'dmDia' || f === 'torneioJovem') a.splice(0, a.length, hojeLisboa()); // v190: o dia do jogo de treino também é sempre o do servidor
        S.turn = hIdx; let r;
        // v191: livres de adultos: quem reservou primeiro ganha; no máximo MAX_LIVRES por jornada (assim um novo não «limpa» o mercado de livres)
        const pidL = Number(a[0]), pL = (f === 'signFree' || f === 'contractNegotiate') ? S.players[pidL] : null; // o ID é sempre numérico; «livre de adulto» decide-se pelo estado do servidor, nunca pelo yth que vem do cliente
        const livre = !!pL && pL.club < 0 && !pL.yth && (f === 'signFree' || (f === 'contractNegotiate' && a[2] === 'free')); // signFree (v1 sem Ouro) e a negociação de contrato de um livre (com Ouro)
        if (livre) {
          if (reservas[String(pidL)] && reservas[String(pidL)] !== uid) { falhas.push('Outro treinador reservou esse jogador primeiro.'); E.rej++; continue; }
          if ((livres[uid] || 0) >= MAX_LIVRES) { falhas.push('Só podes contratar ' + MAX_LIVRES + ' livres por jornada.'); E.rej++; continue; }
        }
        if (Object.prototype.hasOwnProperty.call(perm, f) && perm[f]) r = await comCobranca(G, f, hIdx, a, uid, 'contr_' + uid.slice(0, 12) + '_' + tick + '_' + idx);
        else if (Object.prototype.hasOwnProperty.call(EXTRA, f) && typeof G[f] === 'function') {
          if (!EXTRA[f](G, c, a)) { falhas.push('Ação recusada (' + f + ').'); E.rej++; continue; }
          const o = (f === 'dealRespond' || f === 'respondOffer') ? S.offers.filter((x) => x.id === a[0])[0] : null, outro = o ? S.clubs[o.to === c.id ? o.from : o.to] : null;
          S.turn = hIdx; r = G[f].apply(G, a);
          // v161: só conta negócio EXECUTADO com sucesso e com treinador real (guarda quem é o parceiro)
          if (outro && outro.human >= 0 && !(r && r.ok === false) && dono[outro.id] && dono[outro.id].uid !== uid) { E.hum++; E.par[dono[outro.id].uid] = (E.par[dono[outro.id].uid] || 0) + 1; }
        }
        else { falhas.push('Ação não permitida (' + String(f).slice(0, 30) + ').'); E.rej++; continue; }
        feitas++; if (livre && !(r && (r.ok === false || r.state === 'error' || r.state === 'broken' || r.state === 'dead' || r.state === 'pay'))) livres[uid] = (livres[uid] || 0) + 1;
        if (r && r.ok === false && r.txt) falhas.push(String(r.txt).replace(/<[^>]+>/g, '').slice(0, 140));
      } catch (e) { falhas.push('Falhou: ' + String(f).slice(0, 30)); E.rej++; }
    }
    G.seedRnd(null); S.turn = 0;
    if (x.tac) aplicarTacCompleta(G, c, x.tac);
    (resultados[uid] = resultados[uid] || []).push('Ações do dia: ' + feitas + ' feita(s)' + (falhas.length ? ', ' + falhas.length + ' recusada(s).' : '.'));
    falhas.length = Math.min(falhas.length, 20); falhas.slice(0, 5).forEach((t) => resultados[uid].push(t));
    // v281: conta cortada a meio: depois de o mundo ser gravado o doc fica só com as ações que faltam (as feitas não se repetem)
    if (resto && resto.length) apagar.push({ path: d.ref.path, delete: () => d.ref.update({ lote: resto, tac: FieldValue.delete() }) });
    else apagar.push(d.ref); // só se apaga depois de o mundo ser gravado (se o passo falhar, as ações repetem-se e o ledger com id fixo não cobra duas vezes)
  }
  reservasRef.forEach((r) => { if (!adiadasUids.has(r.uid)) apagar.push(r.ref); }); // as reservas das contas adiadas mantêm-se até as suas ações se aplicarem
  if (adiadas) console.error('MUNDO_ALERTA ' + adiadas + ' conta(s) com ações adiadas para a jornada seguinte (tempo esgotado)');
}
// v162: vídeos recompensados do Mundo Livre. O servidor (functions/anuncios.js) conta e confirma cada vídeo e deixa um registo mundo/w1/videos/{uid} = { n };
// aqui o dinheiro (15% da TV semanal, 500 a 20 000 €) é creditado ao clube do treinador com a função do motor, nunca por ação do cliente (adCash* está em NEGADAS).
async function aplicarVideos(G, dono, resultados, apagar) {
  const snap = await dbm().collection('videos').get();
  for (const d of snap.docs) {
    const uid = d.id, n = Math.min(3, Math.max(0, Math.floor(Number(d.data().n) || 0))), clube = Object.keys(dono).filter((c) => dono[c].uid === uid)[0];
    if (clube != null && n > 0) {
      const c = G.S.clubs[+clube]; let tot = 0;
      if (c && c.human >= 0) { for (let i = 0; i < n; i++) tot += G.adCashClub(c); (resultados[uid] = resultados[uid] || []).push('Vídeos recompensados: ' + n + ' → ' + G.money(tot) + ' para o clube.'); }
    }
    apagar.push(d.ref); // só se apaga depois de o mundo ficar gravado (se o passo falhar, o dinheiro não se perde)
  }
}
// tática completa enviada pelo cliente: formação, mentalidade, instruções, onze e suplentes (só se forem jogadores do clube)
function aplicarTacCompleta(G, c, t) {
  const S = G.S, ok = (id) => id === -1 || (S.players[id] && S.players[id].club === c.id && !S.players[id].yth);
  if (FORMACOES.indexOf(t.form) >= 0) c.tac.form = t.form;
  if (['def', 'bal', 'att'].indexOf(t.ment) >= 0) c.tac.ment = t.ment;
  ['press', 'width', 'tempo', 'line', 'pass'].forEach((k) => { const v = t.ins && t.ins[k]; if (v === 0 || v === 1 || v === 2) c.tac.ins[k] = v; });
  const xi = Array.isArray(t.xi) && t.xi.length >= 7 && t.xi.length <= 11 && t.xi.every(ok) && new Set(t.xi.filter((i) => i >= 0)).size === t.xi.filter((i) => i >= 0).length;
  if (xi) { c.tac.xi = t.xi.slice(); if (Array.isArray(t.subs) && t.subs.length <= 12 && t.subs.every(ok)) c.tac.subs = t.subs.filter((i) => i >= 0 && c.tac.xi.indexOf(i) < 0); c.tac.auto = !!t.auto; }
  if (t.sp && typeof t.sp === 'object') { c.tac.sp = c.tac.sp || { pen: -1, fk: -1, cor: -1 }; ['pen', 'fk', 'cor'].forEach((k) => { if (Number.isInteger(t.sp[k]) && ok(t.sp[k])) c.tac.sp[k] = t.sp[k]; }); }
}

// onzes: automáticos para quem os deixou em automático; a quem os escolheu à mão, só se trocam os indisponíveis
function garantirOnzes(G) {
  G.S.clubs.forEach((c) => { if (c.human < 0) return; try { if (c.tac.auto || !(c.tac.xi || []).some((i) => i >= 0)) G.autoLineup(c); else G.validateLineup(c); } catch (e) { G.autoLineup(c); } });
}

// propostas: só a jogadores de clubes da IA ou livres, preço dentro da banda, no máximo MAX_PROPOSTAS_SEMANA por treinador e semana
async function aplicarPropostas(G, dono, resultados) {
  const S = G.S, snap = await dbm().collection('pedidos').orderBy('em').limit(500).get(), usados = {};
  for (const d of snap.docs) {
    const r = d.data(), o = dono[r.club], c = S.clubs[r.club], p = S.players[r.pid];
    let txt = null;
    if (!o || o.uid !== r.uid || !c || c.human < 0) txt = 'O clube já não é teu.';
    else if (!p) txt = 'Esse jogador já não existe.';
    else if (p.club >= 0 && S.clubs[p.club] && S.clubs[p.club].human >= 0) txt = 'Jogadores de treinadores reais não podem ser comprados por proposta (evita trocas combinadas entre contas).';
    else if (!(r.fee >= Math.round(p.val * BANDA[0]) && r.fee <= Math.round(p.val * BANDA[1]))) txt = 'Valor fora do intervalo permitido (80% a 300% do valor de mercado).';
    else if ((usados[r.uid] = (usados[r.uid] || 0) + 1) > MAX_PROPOSTAS_SEMANA) txt = 'Já fizeste ' + MAX_PROPOSTAS_SEMANA + ' propostas esta semana.';
    else { try { const x = G.makeOffer(c.human, r.pid, r.fee); txt = x && x.txt ? x.txt : (x && x.ok ? 'Proposta enviada.' : 'Proposta recusada.'); } catch (e) { txt = 'Proposta inválida.'; } }
    (resultados[r.uid] = resultados[r.uid] || []).push(txt);
    await d.ref.delete();
  }
}

// todos os jogos do clube numa semana (liga + taças): v161, com 2 jornadas por dia pode haver até 4 jogos num dia
function resumo(G, c, semana, vmap) {
  const S = G.S, fs = S.fx.filter((x) => x.w === semana && x.done && (x.h === c.id || x.a === c.id));
  const jogos = fs.map((f) => {
    const casa = f.h === c.id, gf = casa ? f.hg : f.ag, ga = casa ? f.ag : f.hg, adv = S.clubs[casa ? f.a : f.h].name;
    let comp = ''; try { comp = G.compName(f); } catch (e) {}
    const ver = vmap && vmap.get(f) && vmap.get(f)[c.id];
    return { comp, ...(ver ? { ver } : {}), r: gf > ga ? 'V' : gf < ga ? 'D' : 'E', txt: (gf > ga ? 'Vitória ' : gf < ga ? 'Derrota ' : 'Empate ') + gf + '-' + ga + ' ' + (casa ? 'em casa com ' : 'fora com ') + adv + '.' };
  });
  const jogo = jogos.length ? jogos.map((j) => j.txt).join(' ') : 'Sem jogo esta semana.';
  const t = G.standings(c.lg, c.grp), pos = t.findIndex((r) => r.id === c.id) + 1;
  return { jogo, jogos, pos, de: t.length, pts: (t[pos - 1] || {}).pts || 0 };
}
// v199: «Ver o jogo». Os jogos dos treinadores reais jogam-se com o motor do jogo ao vivo (LiveMatch, ambos os lados com substituições automáticas) em vez da simulação rápida, e o relato fica guardado para o treinador ver ao voltar. Os outros jogos continuam na simulação rápida.
const VER_ORC_MS = 150000; // v199: orçamento de tempo para os relatos; passado este prazo os jogos que faltam vão pela simulação rápida
const VER_MAX_LINHAS = 220, VER_GUARDAR_TICKS = 8;
function jogarComRelato(G, dono, tick) {
  const S = G.S, vmap = new Map(), docs = [];
  const fs = G.weekFixtures(S.week).filter((f) => !f.yt && (dono[f.h] || dono[f.a]));
  const t0 = Date.now(); let lentos = 0;
  for (const f of fs) {
    if (Date.now() - t0 > VER_ORC_MS) { lentos++; try { G.simFixture(f); } catch (e) {} continue; }
    try {
      const m = new G.LiveMatch(f); m.aiS = [true, true];
      let n = 0; while (!m.done && n++ < 400) m.step();
      if (!m.done) m.finish();
      G.applyResult(f, m.result());
      let comp = ''; try { comp = G.compName(f); } catch (e) {}
      const log = m.log.filter((x) => x.k !== 'fl').slice(0, VER_MAX_LINHAS).map((x) => [x.m, String(x.t).slice(0, 160), x.s, x.k, x.c]);
      const base = { tick, semana: S.week, epoca: S.season, comp, h: S.clubs[f.h].name, a: S.clubs[f.a].name, hid: f.h, aid: f.a, hg: f.hg, ag: f.ag, pen: f.pt || null, st: m.stats ? { sh: m.stats.sh, on: m.stats.on, pos: m.stats.pos.map((x) => Math.round(x)) } : null, l: log };
      const ids = {};
      [f.h, f.a].forEach((cid) => { if (dono[cid] && !ids[dono[cid].uid]) { ids[dono[cid].uid] = 1; const id = dono[cid].uid + '_' + tick + '_' + docs.length; docs.push({ id, d: { ...base, uid: dono[cid].uid, club: +cid } }); const o = vmap.get(f) || {}; o[cid] = id; vmap.set(f, o); } });
    } catch (e) {
      console.error('MUNDO_ALERTA relato do jogo', e && e.message);
      if (!f.done) { try { G.simFixture(f); } catch (e2) {} } // o jogo nunca fica por jogar por causa do relato
    }
  }
  console.log('MUNDO_RELATOS jogos=' + fs.length + ' ms=' + (Date.now() - t0) + ' porSimulacaoRapida=' + lentos);
  return { vmap, docs };
}
async function gravarRelatos(docs, tick) {
  const col = dbm().collection('jogos'), db = getFirestore();
  for (let i = 0; i < docs.length; i += 400) { const b = db.batch(); docs.slice(i, i + 400).forEach((x) => b.set(col.doc(x.id), { ...x.d, em: FieldValue.serverTimestamp() })); await b.commit(); }
  try { // só os últimos jogos ficam guardados: repete até esgotar (máx. 20 voltas de 400)
    for (let i = 0; i < 20; i++) {
      const velhos = await col.where('tick', '<', tick - VER_GUARDAR_TICKS + 1).limit(400).get();
      if (velhos.empty) break;
      const b = db.batch(); velhos.forEach((d) => b.delete(d.ref)); await b.commit();
      if (velhos.size < 400) break;
    }
  } catch (e) { console.error('MUNDO_ALERTA limpar relatos', e && e.message); }
}
// hora da jornada em Lisboa: "09:00" ou "20:00" (a função arranca às horas certas; antes das 15:00 é a da manhã)
function horaJornada() { try { const h = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: 'numeric', hour12: false }).format(new Date()) % 24; return h < 15 ? '09:00' : '20:00'; } catch (e) { return '20:00'; } }

async function publicar(G, antes, dono, resultados, tick, estat, vmap) {
  const S = G.S, db = getFirestore(), semanaJogada = antes.week, grupos = {}, b = db.batch();
  const vistos = {};
  const hora = horaJornada(), antigos = {};
  // últimas jornadas de cada treinador (ecrã "Desde a tua última visita"): lê-se o registo atual para juntar a nova
  await Promise.all(Object.keys(dono).map(async (id) => { const d = await dbm().collection('treinadores').doc(dono[id].uid).get(); antigos[dono[id].uid] = (d.exists && d.data().recentes) || []; }));
  S.humans.forEach((h) => {
    const c = S.clubs[h.club], o = dono[c.id]; if (!o) return;
    const k = c.lg + '_' + c.grp;
    if (!grupos[k]) {
      grupos[k] = 1;
      const L = S.leagues[c.lg], rows = G.standings(c.lg, c.grp).map((r) => ({ id: r.id, n: S.clubs[r.id].name, j: r.j, v: r.v, e: r.e, d: r.d, gm: r.gm, gs: r.gs, pts: r.pts, h: S.clubs[r.id].human >= 0 ? 1 : 0 }));
      b.set(dbm().collection('classificacao').doc(k), { lg: c.lg, grp: c.grp, nome: L.name + (L.groups.length > 1 && L.groupNames ? ' (' + L.groupNames[c.grp] + ')' : ''), rows, semana: S.week, epoca: S.season });
    }
    const r = resumo(G, c, semanaJogada, vmap);
    const ultimo = { tick, hora, semana: semanaJogada, epoca: antes.season, jogo: r.jogo, jogos: r.jogos, pos: r.pos, de: r.de, pts: r.pts, propostas: resultados[o.uid] || [], em: Date.now() };
    const recentes = [ultimo].concat(antigos[o.uid] || []).filter((x, i, a) => a.findIndex((y) => y.tick === x.tick) === i).slice(0, 8);
    vistos[o.uid] = { c, r, h, hora };
    if (h.fer) b.set(dbm().collection('clubes').doc(String(c.id)), { visto: FieldValue.serverTimestamp(), avisado: false }, { merge: true }); // v234: Modo Férias: o clube não fica livre por inatividade enquanto durar (máx. 14 dias, 1 vez por 30; engine feriasLigar)
    const E = estat[o.uid] || {};
    b.set(dbm().collection('treinadores').doc(o.uid), { titulos: (h.trophies || []).length, nivel: G.coachLv(h), lg: c.lg, tier: (S.leagues[c.lg] || {}).tier || 0, ultimo, recentes, jogoEm: FieldValue.serverTimestamp(),
      // v201: registo «missão + dia» (só o servidor escreve): missões feitas e moedas pagas por dia
      ...(h.dm && h.dm.d ? { missoes: { [h.dm.d]: { feitas: Object.keys(h.dm.ok || {}), moedas: h.dm.c || 0 } } } : {}),
      // v201: registo do Torneio Jovem (pontos de evolução pagos por dia; os tetos por jogador estão no motor)
      ...(h.tj && h.tj.d ? { torneioJovem: { [h.tj.d]: { pontos: h.tj.tot || 0, vitorias: h.tj.w || 0 } } } : {}),
      // v162: contadores do anti-farm do bónus de boas-vindas (functions/bonus.js): jornadas jogadas, ações tentadas/recusadas e negócios executados com outros treinadores reais (por parceiro)
      jornadas: FieldValue.increment(1), acoes: FieldValue.increment(E.tot || 0), acoesRec: FieldValue.increment(E.rej || 0), negHum: FieldValue.increment(E.hum || 0), negPar: Object.fromEntries(Object.entries(E.par || {}).map(([k, n]) => [k, FieldValue.increment(n)])) }, { merge: true });
  });
  if (S.season > antes.season) { // acabou a época: histórico de campeões e contagem de épocas
    const hs = S.hist[S.hist.length - 1];
    if (hs) b.set(dbm().collection('historico').doc(String(hs.s)), { epoca: hs.s, campeoes: hs.champs, taças: hs.cups || [], treinadores: Object.keys(dono).map((id) => ({ club: +id, nome: dono[id].nome, club_nome: S.clubs[+id].name })) });
    Object.keys(dono).forEach((id) => b.set(dbm().collection('treinadores').doc(dono[id].uid), { epocas: FieldValue.increment(1) }, { merge: true }));
  }
  await b.commit();
  // notificações push (se a pessoa ativou)
  await Promise.all(Object.keys(vistos).map(async (uid) => {
    const tk = await dbm().collection('tok').doc(uid).get(); if (!tk.exists) return;
    const v = vistos[uid];
    try { await getMessaging().send({ token: tk.data().t, data: { title: v.c.name + ' · jornada das ' + v.hora + ': ' + v.r.jogo, body: v.r.pos + 'º em ' + v.r.de + ' · ' + v.r.pts + ' pontos' }, webpush: { headers: { Urgency: 'normal', TTL: '86400' } } }); }
    catch (e) { if (e.code === 'messaging/registration-token-not-registered') await tk.ref.delete(); }
  }));
}

// um passo do mundo. Devolve um relatório (usado no registo e nos testes).
async function passo(opc) {
  const jogar = !opc || opc.jogar !== false, slot = opc && opc.slot;
  const mref = estado().doc('meta'), db = getFirestore();
  const meta = await db.runTransaction(async (tx) => {
    const m = await tx.get(mref), d = m.exists ? m.data() : null;
    if (d && d.ocupado && d.ocupado.toMillis() > Date.now() - 9 * 60e3) return 'ocupado';
    if (jogar && slot && d && d.slot === slot) return 'jogado'; // a jornada deste horário já foi jogada (o agendador pode disparar duas vezes)
    if (d && d.ocupado) { // trava presa: um passo anterior morreu sem a libertar
      console.error('MUNDO_ALERTA trava ocupado presa desde ' + new Date(d.ocupado.toMillis()).toISOString() + ' (assumida por um novo passo)');
      tx.set(mref, { erro: 'trava presa desde ' + new Date(d.ocupado.toMillis()).toISOString(), erroEm: Timestamp.now() }, { merge: true });
    }
    tx.set(mref, { ocupado: Timestamp.now() }, { merge: true });
    return d || null;
  });
  if (meta === 'jogado') return { ok: true, ignorado: true, motivo: 'jornada ' + slot + ' já jogada' };
  if (meta === 'ocupado') return { ok: false, motivo: 'já está a correr' };
  const t0 = Date.now(), G = motor(), avisos = [], resultados = {}, estat = {};
  try {
    const existia = await carregar(G, meta);
    G.ritmoLigar(); // v161: 2 jornadas por dia: treino/olheiros/obras/idades/contratos ao ritmo de antes por dia real (ver RT, adayOf e ritmoDia no motor). Só migra uma vez.
    const dono = await sincronizar(G, avisos), t1 = Date.now();
    let relatos = null; const antes = { week: G.S.week, season: G.S.season }, videosApagar = [], acoesApagar = [], posGravar = [];
    if (jogar) {
      await aplicarTaticas(G, dono); await aplicarPropostas(G, dono, resultados); await aplicarVideos(G, dono, resultados, videosApagar); try { await require('./torneio-vivo')._aplicarVivos(G, dono, resultados, videosApagar); } catch (e) { console.error('MUNDO_ALERTA torneio vivo', e && e.message); } await aplicarNomes(G, resultados, posGravar); await aplicarAcoes(G, dono, resultados, estat, acoesApagar, ((meta && meta.tick) || 0) + 1); garantirOnzes(G);
      if (existia) { const tk = ((meta && meta.tick) || 0) + 1; try { relatos = jogarComRelato(G, dono, tk); } catch (e) { console.error('MUNDO_ALERTA relatos', e && e.message); } finally { G.seedRnd(null); } G.endWeek(); taçaPares(G, dono, estat); } // se o mundo ainda não existia, só se cria
    }
    const t2 = Date.now();
    if (jogar) { const tkp = ((meta && meta.tick) || 0) + (existia ? 1 : 0); await publicar(G, antes, dono, resultados, tkp, estat, relatos && relatos.vmap); if (relatos && relatos.docs.length) { try { await gravarRelatos(relatos.docs, tkp); } catch (e) { console.error('MUNDO_ALERTA gravar relatos', e && e.message); } } }
    const w = await gravar(G, meta, ((meta && meta.tick) || 0) + (jogar && existia ? 1 : 0), dono, jogar && slot ? slot : null);
    for (const f of posGravar) { try { await f(); } catch (e) { console.error('MUNDO_ALERTA pós-gravação', e && e.message); } }
    for (const r of acoesApagar.concat(videosApagar)) { try { await r.delete(); } catch (e) { console.error('MUNDO_ALERTA vídeos por apagar', e && e.message); } }
    return { ok: true, novo: !existia, semana: G.S.week, epoca: G.S.season, treinadores: G.S.humans.length, ...w, ms: { total: Date.now() - t0, carregar: t1 - t0, simular: t2 - t1 }, avisos };
  } catch (e) {
    console.error('MUNDO_ALERTA o passo falhou: ' + String(e && e.message || e).slice(0, 300));
    await mref.set({ ocupado: null, erro: String(e && e.message || e).slice(0, 300), erroEm: Timestamp.now() }, { merge: true }); throw e;
  }
}
exports._permitidas = permitidas; exports._ACOES_OK = ACOES_OK; exports._RECUSADAS = RECUSADAS; exports._NEGADAS = NEGADAS; exports._carregar = carregar; exports._motor = motor; exports._passo = passo; exports._tacaPares = taçaPares;

// A cada 15 minutos: quem escolheu clube entra no mundo (e quem saiu, sai) sem esperar pela jornada (09:00 ou 20:00), para poder jogar logo durante o dia.
// Só trabalha de verdade quando há diferenças (a verificação é uma leitura barata).
// v280 (M4): não corre na janela das jornadas (08:55-09:10 e 19:55-20:10 em Lisboa): era a mesma hora do mundoPasso e podia apanhar a trava primeiro
const naJanelaJornada = (agora) => {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(agora || new Date()).reduce((o, x) => { o[x.type] = x.value; return o; }, {});
  const m = (+p.hour % 24) * 60 + +p.minute;
  return [9, 20].some((h) => m >= h * 60 - 5 && m <= h * 60 + 10);
};
exports._naJanelaJornada = naJanelaJornada; exports._aplicarAcoes = aplicarAcoes;
exports.mundoJuntar = onSchedule({ region: REGION, schedule: 'every 15 minutes', timeZone: 'Europe/Lisbon', memory: '2GiB', timeoutSeconds: 540, retryCount: 0 }, async () => {
  if (naJanelaJornada()) return;
  const m = await estado().doc('meta').get(), snap = await dbm().collection('clubes').get(), want = [];
  snap.forEach((d) => { if (d.data().uid) want.push(+d.id); });
  want.sort((a, b) => a - b);
  const tem = m.exists ? (m.data().humanos || []) : null;
  if (tem && tem.join(',') === want.join(',')) return;
  if (!tem && !want.length) return; // ninguém no mundo e o mundo ainda nem existe: espera pelo primeiro treinador
  const r = await passo({ jogar: false }); console.log('Mundo Livre juntar:', JSON.stringify(r));
});

// v161: todos os dias às 09:00 e às 20:00 (Lisboa): 1 jornada = 1 semana de jogo (até 4 jogos por dia com as taças). Joga-se com ou sem o treinador ligado.
// Precisa de memória: o mundo tem ~10 MB em texto.
exports.mundoPasso = onSchedule({ region: REGION, schedule: '0 9,20 * * *', timeZone: 'Europe/Lisbon', memory: '2GiB', timeoutSeconds: 540, retryCount: 0 }, async () => {
  const slot = hojeLisboa() + 'T' + horaJornada().slice(0, 2); // ex. 2026-12-20T09: cada horário joga no máximo uma vez
  let r = await passo({ slot });
  for (let i = 0; i < 6 && r && r.ok === false; i++) { await new Promise((ok) => setTimeout(ok, 30000)); r = await passo({ slot }); } // v280: 6 tentativas (3 min), para sobrar tempo à função; depois o mundoRecuperar volta a tentar // o "juntar" pode estar a correr: tenta outra vez
  if (!r || r.ok === false) console.error('MUNDO_ALERTA jornada ' + slot + ' não foi jogada: ' + JSON.stringify(r));
  console.log('Mundo Livre passo:', JSON.stringify(r));
});

// v280 (M4): recuperação da jornada. Se o mundoPasso falhou (trava ocupada, erro, instância perdida), volta a tentar a jornada do horário às 09:20 e às 20:20 e outra vez 20 minutos depois.
// O `slot` garante que uma jornada já jogada nunca se joga duas vezes (passo devolve «jogado»).
exports.mundoRecuperar = onSchedule({ region: REGION, schedule: '20,40 9,20 * * *', timeZone: 'Europe/Lisbon', memory: '2GiB', timeoutSeconds: 540, retryCount: 0 }, async () => {
  const slot = hojeLisboa() + 'T' + horaJornada().slice(0, 2);
  const r = await passo({ slot });
  if (r && r.ok === true && !r.ignorado) console.error('MUNDO_ALERTA jornada ' + slot + ' recuperada pelo mundoRecuperar (o mundoPasso não a jogou)');
  else if (!r || r.ok === false) console.error('MUNDO_ALERTA jornada ' + slot + ' continua por jogar: ' + JSON.stringify(r));
});
