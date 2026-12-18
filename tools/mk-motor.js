// v150: extrai os dados e o motor do index.html (a versão em produção) para functions/motor/, para o servidor do Mundo Livre correr o mesmo jogo.
// Uso: node tools/mk-motor.js   (voltar a correr sempre que o motor mudar e antes de publicar as funções)
const fs = require('fs'), h = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const s = [...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
fs.mkdirSync(__dirname + '/../functions/motor', { recursive: true });
fs.writeFileSync(__dirname + '/../functions/motor/data.js', s[0].replace('var DATA = {', 'var DATA = {') + '\nif (typeof module !== "undefined") module.exports = DATA;\n');
fs.writeFileSync(__dirname + '/../functions/motor/engine.js', s[1]);
console.log('data', s[0].length, 'engine', s[1].length);
