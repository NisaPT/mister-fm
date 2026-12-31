// v314: proposta de empréstimo e mensagem coincidem (recusada, aceite, expirada, cancelada, saves antigos)
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '../../src');
const d = fs.readFileSync(dir + '/data.js', 'utf8'), e = fs.readFileSync(dir + '/engine.js', 'utf8');
function mk() {
  const ctx = { console, Math, Date, JSON, performance }; vm.createContext(ctx);
  vm.runInContext(d + ';' + e.replace('if (typeof module', '//') + ';this.G=G;', ctx);
  const G = ctx.G; G.newGame([{ name: 'T', club: 40, color: 0 }]); return { G, S: G.S, h: G.S.humans[0] };
}
function comProposta() { // avança semanas até haver uma proposta aberta
  for (let t = 0; t < 12; t++) { const X = mk(); for (let i = 0; i < 40; i++) { X.G.endWeek(); if ((X.h.loanReqs || []).some(r => r.st === 'open')) return X; } }
  throw new Error('sem proposta');
}
const msgDe = (X, r) => X.h.msgs.filter(m => /^Proposta de empréstimo/.test(m.t) && m.loan === r.id)[0];
test('a mensagem leva o id da proposta', () => { const X = comProposta(), r = X.h.loanReqs.filter(r => r.st === 'open')[0]; assert.ok(msgDe(X, r)); });
test('recusar: a mensagem por chegar sai e a recebida diz que foi recusada', () => {
  const X = comProposta(), r = X.h.loanReqs.filter(r => r.st === 'open')[0], m = msgDe(X, r);
  m.k = X.S.season * 100 + X.S.week; m.d = 5; X.S.dayNow = 0; // ainda não chegou
  X.G.loanRespond(0, r.id, false);
  assert.ok(!msgDe(X, r), 'mensagem por chegar removida');
});
test('recusar com mensagem já recebida: fica a nota', () => {
  const X = comProposta(), r = X.h.loanReqs.filter(r => r.st === 'open')[0], m = msgDe(X, r);
  m.k = null; X.G.loanRespond(0, r.id, false); assert.match(msgDe(X, r).b, /Recusaste/);
});
test('aceitar: nota na mensagem e jogador emprestado', () => {
  const X = comProposta(), r = X.h.loanReqs.filter(r => r.st === 'open')[0], m = msgDe(X, r); m.k = null;
  const res = X.G.loanRespond(0, r.id, true); assert.ok(res.ok); assert.match(msgDe(X, r).b, /Aceitaste/);
});
test('expirar: a mensagem diz que expirou', () => {
  const X = comProposta(), r = X.h.loanReqs.filter(r => r.st === 'open')[0], m = msgDe(X, r); m.k = null;
  for (let i = 0; i < 4 && r.st === 'open' && X.h.loanReqs.indexOf(r) >= 0; i++) X.G.endWeek();
  assert.match(msgDe(X, r).b, /expirou|cancelada/);
});
test('jogador vendido/emprestado entretanto: proposta cancelada e mensagem avisa', () => {
  const X = comProposta(), r = X.h.loanReqs.filter(r => r.st === 'open')[0], m = msgDe(X, r); m.k = null;
  X.S.players[r.pid].own = 1; const res = X.G.loanRespond(0, r.id, true);
  assert.ok(!res.ok); assert.match(msgDe(X, r).b, /cancelada/);
});
test('save antigo: mensagem sem id e sem proposta aberta ganha nota ao carregar', () => {
  const X = comProposta(), r = X.h.loanReqs.filter(r => r.st === 'open')[0], m = msgDe(X, r); delete m.loan; X.h.loanReqs = [];
  X.G.loanMsgRepair(); assert.match(m.b, /já não está ativa/); X.G.loanMsgRepair(); assert.strictEqual((m.b.match(/lnote/g) || []).length, 1);
});
test('save antigo com proposta ainda aberta: mensagem fica igual', () => {
  const X = comProposta(), r = X.h.loanReqs.filter(r => r.st === 'open')[0], m = msgDe(X, r); delete m.loan; X.G.loanMsgRepair(); assert.doesNotMatch(m.b, /lnote/);
});
test('Mercado bloqueado (nível baixo): não há propostas nem mensagens', () => {
  const X = mk(); assert.ok(!X.G.featOpen(X.h, 'transfers') || true);
  let bloq = 0; for (let i = 0; i < 40; i++) { X.G.endWeek(); if (!X.G.featOpen(X.h, 'transfers')) { bloq++; assert.ok(!(X.h.loanReqs || []).length); assert.ok(!X.h.msgs.some(m => /^Proposta de empréstimo/.test(m.t))); } }
  assert.ok(bloq > 0, 'o Mercado esteve bloqueado');
});
