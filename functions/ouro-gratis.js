// Mister – teto global de Ouro grátis (v161, parecer do Pedro): no máximo TETO Ouro por JANELA_DIAS dias reais, por conta.
// Soma TODAS as fontes grátis (cartas de Ouro das caixas, prémios de campeão, vídeos recompensados, ...). O bónus do tutorial (bonus.js) fica de fora.
// Uso, dentro de uma transação que já leu bonus/{uid} (b) e wallets/{uid} (w):
//   const r = gratis.creditar(tx, db, uid, { b, w, id: 'caixa_x', delta: 15, motivo: 'caixa-ouro', fonte: 'caixa' });  // r = { gold, g, usado, restante }
// Se o teto estiver cheio, g = 0 e nada é escrito; se só couber parte, credita só o que cabe. Cada fonte nova (outros PRs) chama esta função e não conta Ouro por conta própria.
// Estado: bonus/{uid}.gratis = [{ t: ms, g, f: fonte }] (só as entradas da janela; no máx. TETO/5 entradas).
const { FieldValue, Timestamp } = require('firebase-admin/firestore');
const TETO = 1000, JANELA_DIAS = 50, RETENCAO_MESES = 12;
// TTL de privacidade: todo o documento bonus/{uid} tem de ter `expira` (a política do Firestore apaga-o ao fim de 12 meses); se o creditar o criar, põe-no; se já existir, mantém-no.
const expira = () => { const d = new Date(); d.setMonth(d.getMonth() + RETENCAO_MESES); return Timestamp.fromDate(d); };

function janela(bData, agora) {
  const corte = agora - JANELA_DIAS * 86400e3, lista = ((bData && bData.gratis) || []).filter((x) => x && x.t > corte);
  const usado = lista.reduce((s, x) => s + (x.g || 0), 0);
  return { lista, usado, restante: Math.max(0, TETO - usado) };
}
function creditar(tx, db, uid, o) {
  const agora = Date.now(), bData = o.b && o.b.exists ? o.b.data() : {}, j = janela(bData, agora), g = Math.min(Math.max(0, Math.round(o.delta)), j.restante);
  const atual = o.w && o.w.exists ? (o.w.data().gold || 0) : 0;
  if (g <= 0) return { gold: atual, g: 0, usado: j.usado, restante: j.restante };
  const wRef = db.doc('wallets/' + uid), novo = atual + g;
  tx.set(wRef, { gold: novo, updated: FieldValue.serverTimestamp() }, { merge: true });
  tx.set(wRef.collection('ledger').doc(o.id), Object.assign({ delta: g, motivo: o.motivo, saldo: novo, gratis: true, at: FieldValue.serverTimestamp() }, o.extra || {}));
  tx.set(db.doc('bonus/' + uid), { gratis: j.lista.concat({ t: agora, g, f: o.fonte || o.motivo }), expira: bData.expira || expira() }, { merge: true });
  return { gold: novo, g, usado: j.usado + g, restante: j.restante - g };
}
module.exports = { creditar, janela, TETO, JANELA_DIAS };
