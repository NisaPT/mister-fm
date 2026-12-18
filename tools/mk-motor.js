// v150: extrai os dados e o motor do index.html (a versão em produção) para functions/motor/, para o servidor do Mundo Livre correr o mesmo jogo.
// Uso: node tools/mk-motor.js   (voltar a correr sempre que o motor mudar e antes de publicar as funções)
const fs = require('fs'), h = fs.readFileSync(__dirname + '/../index.html', 'utf8');
const s = [...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const D = s[0].replace('var DATA = {', 'var DATA = {') + '\nif (typeof module !== "undefined") module.exports = DATA;\n';
if (process.env.CHECK) { // CHECK=1 node tools/mk-motor.js -> falha se functions/motor não corresponder ao index.html
  const ok = fs.readFileSync(__dirname + '/../functions/motor/data.js', 'utf8') === D && fs.readFileSync(__dirname + '/../functions/motor/engine.js', 'utf8') === s[1];
  if (!ok) { console.error('functions/motor NÃO corresponde ao index.html (corre node tools/mk-motor.js)'); process.exit(1); }
  console.log('ok: functions/motor == index.html'); process.exit(0);
}
fs.mkdirSync(__dirname + '/../functions/motor', { recursive: true });
fs.writeFileSync(__dirname + '/../functions/motor/data.js', s[0].replace('var DATA = {', 'var DATA = {') + '\nif (typeof module !== "undefined") module.exports = DATA;\n');
fs.writeFileSync(__dirname + '/../functions/motor/engine.js', s[1]);
console.log('data', s[0].length, 'engine', s[1].length);
