// Mister – Ouro Mister (moeda premium da conta) e loja. Estrutura em modo de teste: NÃO há pagamento real ligado.
// O saldo vive em wallets/{uid} ({gold}) e só estas funções escrevem (as regras do Firestore bloqueiam o cliente).
// Cada alteração fica em wallets/{uid}/ledger. Os pacotes têm de bater com PACKS em src/ui.js.
// Play Billing (futuro): a função de verificação entra aqui, confirma a compra na Google Play Developer API,
// reconhece-a (acknowledge) e credita com o mesmo creditar(); ver play-store/08-compras-na-app.md.
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
if (!getApps().length) initializeApp();

const REGION = 'europe-west1';
// preços provisórios (€) só informativos; o servidor só usa o ouro de cada pacote
const PACOTES = { ouro_100: 100, ouro_550: 550, ouro_1200: 1200, ouro_2600: 2600 };
// itens à venda (id → custo em ouro), preços provisórios
// v148: ids e custos (Ouro) têm de bater com SHOP_ITEMS em src/ui.js. O efeito no jogo (jogador Mestre, pontos, packs) é aplicado no cliente,
// porque o jogo vive no save do utilizador; aqui só se cobra de forma atómica.
const ITENS = { mestre: 3000, evo_100: 60, evo_300: 150, evo_1000: 450, pk_0: 40, pk_1: 150, pk_2: 500, pk_3: 1800 };

function uidDe(req) {
  const a = req.auth;
  if (!a) throw new HttpsError('unauthenticated', 'Entra na tua conta para usar a loja.');
  if (a.token && a.token.firebase && a.token.firebase.sign_in_provider === 'anonymous') throw new HttpsError('permission-denied', 'Entra com a conta Google para usar a loja.');
  return a.uid;
}

// altera o saldo de forma atómica; delta negativo só se houver saldo
async function mexer(uid, delta, motivo, extra) {
  const db = getFirestore(), ref = db.doc('wallets/' + uid);
  return db.runTransaction(async (tx) => {
    const d = await tx.get(ref), atual = d.exists ? (d.data().gold || 0) : 0, novo = atual + delta;
    if (novo < 0) throw new HttpsError('failed-precondition', 'Não tens Ouro Mister suficiente.');
    tx.set(ref, { gold: novo, updated: FieldValue.serverTimestamp() }, { merge: true });
    tx.set(ref.collection('ledger').doc(), Object.assign({ delta, motivo, saldo: novo, at: FieldValue.serverTimestamp() }, extra || {}));
    return novo;
  });
}

// Compra de TESTE: só funciona com a variável de ambiente LOJA_MODO_TESTE=1 (ou no emulador). Em produção fica desligada.
exports.comprarOuroTeste = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req);
  if (process.env.LOJA_MODO_TESTE !== '1' && !process.env.FUNCTIONS_EMULATOR) throw new HttpsError('failed-precondition', 'Modo de teste desligado.');
  const g = PACOTES[req.data && req.data.pack];
  if (!g) throw new HttpsError('invalid-argument', 'Pacote desconhecido.');
  return { gold: await mexer(uid, g, 'compra-teste', { pack: req.data.pack }) };
});

// Gastar Ouro num item do catálogo (o custo vem do servidor, nunca do cliente).
exports.gastarOuro = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = uidDe(req), id = req.data && req.data.item;
  if (!Object.prototype.hasOwnProperty.call(ITENS, id)) throw new HttpsError('not-found', 'Esse item não existe.');
  return { gold: await mexer(uid, -ITENS[id], 'compra-item', { item: id }) };
});

// Apagar conta: apaga também a carteira (pedido da Play Store).
exports.apagarCarteira = onCall({ region: REGION, enforceAppCheck: require('./appcheck').ENF }, async (req) => {
  const uid = req.auth && req.auth.uid; if (!uid) throw new HttpsError('unauthenticated', 'Sem sessão.');
  await getFirestore().recursiveDelete(getFirestore().doc('wallets/' + uid));
  return { ok: true };
});
