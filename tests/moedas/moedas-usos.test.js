// v288: as moedas Mister têm UMA tabela de usos (MM_USOS em src/engine.js). Estes testes falham se o código mexer nas moedas fora dela.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const src = fs.readFileSync(path.join(root, 'src/engine.js'), 'utf8');
const tab = src.match(/var MM_USOS = \[([\s\S]*?)\n  \];/)[1];
const keys = [...tab.matchAll(/k: '(\w+)'/g)].map(m => m[1]);
const usedKeys = new Set([...src.matchAll(/\bMM\.(\w+)/g)].map(m => m[1]));

test('tabela de usos tem chaves únicas, sentido e texto com {v}', () => {
  assert.ok(keys.length >= 7);
  assert.strictEqual(new Set(keys).size, keys.length);
  for (const m of tab.split('\n').filter(l => l.includes('k:'))) {
    assert.match(m, /k: '\w+', d: '(in|out)', v: \d+, t: '[^']*\{v\}[^']*'/, 'linha inválida: ' + m);
  }
});
test('todo o MM.<chave> usado no motor existe na tabela, e toda a chave da tabela é usada', () => {
  for (const k of usedKeys) assert.ok(keys.includes(k), 'MM.' + k + ' não está na tabela MM_USOS');
  for (const k of keys) assert.ok(usedKeys.has(k), 'a chave ' + k + ' está na tabela mas nunca é usada');
});
test('toda a escrita em h.mm usa uma chave da tabela (ou o custo vindo dela)', () => {
  const lines = src.split('\n').filter(l => /\.mm\s*[-+]?=[^=]/.test(l) && !/function mmOf/.test(l));
  assert.ok(lines.length >= 5);
  for (const l of lines) assert.ok(/\bMM\.\w+/.test(l) || /\bcost\b/.test(l), 'uso de moedas fora da tabela: ' + l.trim());
});
test('nenhum outro ficheiro do jogo ou do servidor mexe nas moedas por conta própria', () => {
  for (const f of ['src/ui.js', ...fs.readdirSync(path.join(root, 'functions')).filter(f => f.endsWith('.js')).map(f => 'functions/' + f)]) {
    const t = fs.readFileSync(path.join(root, f), 'utf8');
    assert.ok(!/\bh(?:umans\[[^\]]*\])?\.mm\s*[-+]?=[^=]/.test(t), f + ' altera h.mm fora do motor');
  }
});
test('a Carteira desenha todos os usos a partir da tabela, com os valores reais', () => {
  const G = require(path.join(root, 'functions/motor/engine.js'));
  assert.ok(G.MM_USOS && G.mmUsosHtml, 'motor sem MM_USOS');
  const html = G.mmUsosHtml('in') + G.mmUsosHtml('out');
  for (const u of G.MM_USOS) { assert.strictEqual(G.MM[u.k], u.v); assert.ok(html.includes('<b>' + (u.d === 'in' && u.k !== 'start' ? '+' : '') + u.v + '</b>'), 'falta ' + u.k + ' na Carteira'); }
  assert.strictEqual((html.match(/<li>/g) || []).length, G.MM_USOS.length);
  const ui = fs.readFileSync(path.join(root, 'src/ui.js'), 'utf8');
  assert.ok(/mmUsosHtml\('in'\)/.test(ui) && /mmUsosHtml\('out'\)/.test(ui), 'ui.js não usa a tabela');
});
