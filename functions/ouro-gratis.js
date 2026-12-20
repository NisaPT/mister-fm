// Mister – teto global de Ouro grátis (v162). TODO o Ouro que não se compra (vídeos, e no futuro prémios, missões…) passa por aqui:
// no máximo TETO por conta em cada janela de JANELA_DIAS dias (1000 em 50 dias). A janela abre no 1.º Ouro grátis e fecha ao fim de 50 dias.
// Estado em wallets/{uid}.gratis = { ini: 'AAAA-MM-DD' (Lisboa), n: Ouro grátis já dado na janela }. Só estas funções escrevem (regras: wallets só leitura).
// Não é uma Cloud Function: é um módulo de apoio (não é exportado em index.js).
const TETO = 1000, JANELA_DIAS = 50;

function hojeLisboa() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
function diasEntre(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5); }

// Dado o documento da carteira (dados) e o Ouro que se quer dar, devolve quanto cabe no teto e o novo estado da janela. Chamar DENTRO de uma transação.
function gratisAplicar(w, hoje, quer) {
  let g = w && w.gratis;
  if (!g || !g.ini || diasEntre(g.ini, hoje) >= JANELA_DIAS || diasEntre(g.ini, hoje) < 0) g = { ini: hoje, n: 0 };
  const pode = Math.max(0, Math.min(Math.floor(quer), TETO - (g.n || 0)));
  return { pode, gratis: { ini: g.ini, n: (g.n || 0) + pode } };
}
module.exports = { TETO, JANELA_DIAS, hojeLisboa, diasEntre, gratisAplicar };
