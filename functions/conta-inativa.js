// Mister – apagar contas inativas há 24 meses (RGPD: limitação da conservação; prometido em privacidade.html / termos.html).
// Ignora contas com compras e as de INATIVAS_EXCECOES. Corre todos os dias às 03:30. SIMULAÇÃO LIGADA POR DEFEITO: só regista quem seria apagado. Para apagar de verdade, definir
// INATIVAS_APAGAR=sim (ex.: functions/.env.<projeto> ou variável do deploy) e fazer deploy. Ver DEPLOY no PR.
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');
const { apagarTudo } = require('./conta-nucleo');
if (!getApps().length) initializeApp();

const REGION = 'europe-west1';
const MESES = 24, MAX_POR_CORRIDA = 200, MAX_PAGINAS = 50;
// Contas de teste/administração que nunca são apagadas: uids separados por vírgulas em INATIVAS_EXCECOES (ex.: functions/.env.<projeto>).
const excecoes = () => new Set(String(process.env.INATIVAS_EXCECOES || '').split(',').map((x) => x.trim()).filter(Boolean));
// Conta com qualquer compra real (Ouro ou «sem anúncios») não é apagada: o dinheiro/obrigação fiscal precisa de revisão humana.
async function temCompra(db, uid) { return !(await db.collection('compras').where('uid', '==', uid).limit(1).get()).empty; }

// Última atividade da conta: o mais recente entre entrada, renovação da sessão e criação (nunca apaga uma conta sem data).
function ultimaAtividadeMs(u) {
  const m = u.metadata || {}, ts = [m.lastSignInTime, m.lastRefreshTime, m.creationTime].map((x) => (x ? Date.parse(x) : NaN)).filter((n) => Number.isFinite(n));
  return ts.length ? Math.max(...ts) : null;
}
function limiteMs(agora) { const d = new Date(agora); d.setUTCMonth(d.getUTCMonth() - MESES); return d.getTime(); }

// Percorre as contas e apaga (ou, em simulação, só regista) as inativas. Devolve contagens. `opts` serve para testes.
async function limparInativas(opts) {
  const o = Object.assign({ agora: Date.now(), simular: process.env.INATIVAS_APAGAR !== 'sim', max: MAX_POR_CORRIDA, auth: getAuth(), db: getFirestore(), apagar: apagarTudo, excecoes: excecoes(), temCompra }, opts || {});
  const lim = limiteMs(o.agora);
  let token, paginas = 0, vistas = 0, candidatas = 0, apagadas = 0, falhas = 0, excecoesN = 0, comCompra = 0, cheio = false;
  console.log('INATIVAS_INICIO modo=' + (o.simular ? 'SIMULACAO (nada é apagado)' : 'REAL') + ' limite=' + new Date(lim).toISOString());
  do {
    const r = await o.auth.listUsers(1000, token); token = r.pageToken; paginas++;
    for (const u of r.users) {
      vistas++;
      const ult = ultimaAtividadeMs(u);
      if (ult == null || ult >= lim) continue;
      const info = 'uid=' + u.uid + ' ultimaAtividade=' + new Date(ult).toISOString();
      if (o.excecoes.has(u.uid)) { excecoesN++; console.log('INATIVAS_EXCECAO ignorada: ' + info); continue; }
      try { if (await o.temCompra(o.db, u.uid)) { comCompra++; console.log('INATIVAS_COM_COMPRA ignorada (rever à mão): ' + info); continue; } }
      catch (e) { falhas++; console.error('INATIVAS_ALERTA não deu para ver compras, ignorada ' + info, e && e.message); continue; } // na dúvida, não apaga
      if (o.simular) { candidatas++; console.log('INATIVAS_SIMULACAO seria apagada: ' + info); if (candidatas >= o.max) { cheio = true; break; } continue; }
      try { await o.apagar(o.db, u.uid); apagadas++; candidatas++; console.log('INATIVAS_APAGADA ' + info); }
      catch (e) { falhas++; console.error('INATIVAS_ALERTA falhou ' + info, e && e.message); }
      if (apagadas >= o.max) { cheio = true; break; } // o limite conta só as apagadas com sucesso; o resto fica para amanhã
    }
    if (cheio) break;
  } while (token && paginas < MAX_PAGINAS);
  if (token && !cheio && paginas >= MAX_PAGINAS) console.error('INATIVAS_ALERTA atingido o teto de ' + MAX_PAGINAS + ' páginas (' + vistas + ' contas vistas); há contas por analisar');
  console.log('INATIVAS_FIM modo=' + (o.simular ? 'simulacao' : 'real') + ' vistas=' + vistas + ' candidatas=' + candidatas + ' apagadas=' + apagadas + ' falhas=' + falhas + ' excecoes=' + excecoesN + ' comCompra=' + comCompra);
  return { vistas, candidatas, apagadas, falhas, excecoes: excecoesN, comCompra, simular: o.simular };
}

exports.contasInativasLimpar = onSchedule({ region: REGION, schedule: 'every day 03:30', timeZone: 'Europe/Lisbon', timeoutSeconds: 540, retryCount: 0 }, async () => { await limparInativas(); });
// Só para testes (a função da nuvem acima é a única exportada para o Firebase).
Object.defineProperty(exports, '_limparInativas', { value: limparInativas, enumerable: false });
Object.defineProperty(exports, '_ultimaAtividadeMs', { value: ultimaAtividadeMs, enumerable: false });
