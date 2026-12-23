// Gera uma pré-visualização do jogo (1 ficheiro HTML) com um «servidor de brincar» no próprio aparelho, para testar o Mundo Livre sem APK nem deploy.
// Uso: node tools/pre-visualizacao.js [saida.html]   (parte de index.html; nada vai para produção)
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const G = require('../functions/motor/engine.js');
G.newWorld(); G.mundoAdd('Treinador Teste', 300, 1); G.mundoAdd('Rival', 50, 2);
const priv = G.mundoPrivado(300), pub = G.mundoPublico();
const livres = Object.values(G.S.players).filter((p) => p.club < 0 && !p.yth && p.ca < 85).slice(0, 12).map((p) => p.id);
const b64 = (s) => zlib.gzipSync(Buffer.from(s)).toString('base64');
let html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
html = html.replace(/<script src="https:\/\/www\.gstatic\.com[^>]*><\/script>/g, '').replace(/<script src="firebase-config\.js"><\/script>/, '').replace(/<script src="firebase-adapter\.js"><\/script>/, '');
html = html.replace(/<script>if\("serviceWorker"[\s\S]*?<\/script>/, '');
const mock = `<script>(function(){
var ok=function(v){return Promise.resolve(v)},B=${JSON.stringify(b64(pub))},P=${JSON.stringify(b64(priv))},RIVAL=${livres[0]},res={},last=0,tel=[];res[RIVAL]='rival';
function gz(b){var u=Uint8Array.from(atob(b),function(c){return c.charCodeAt(0)});return u}
function err(code,msg){var e=new Error(msg);e.code='functions/'+code;return e}
window.MISTER_PREVIEW={reservas:res,telemetria:tel,rival:RIVAL};
window.MISTER_AUTH={ready:ok({uid:'u1'}),user:function(){return{uid:'u1',name:'Treinador Teste',anon:false}},signedIn:function(){return true},anon:function(){return false},logout:function(){},email:false,redirectError:function(){return null},
 mundo:{clubes:function(){return ok({300:{uid:'u1',nome:'Treinador Teste'},50:{uid:'u2',nome:'Rival'}})},eu:function(){return ok({club:300,nome:'Treinador Teste'})},presenca:function(t){if(t)tel.push(t);return ok({})},classificacao:function(){return ok(null)},historico:function(){return ok([])},largar:function(){return ok({})},denunciar:function(){return ok({})},tatica:function(){return ok({})},token:function(){return ok({})},
  meta:function(){return ok({g:1,n:1,tick:5})},estado:function(){return ok([gz(B)])},privado:function(){return ok({g:1,club:300,d:gz(P)})},acoes:function(){return ok({})},
  reservar:function(pid){var n=Date.now();if(n-last<2000)return Promise.reject(err('resource-exhausted','Calma: tenta outra vez daqui a um instante.'));
   if(res[pid]&&res[pid]!=='eu')return Promise.reject(err('already-exists','Outro treinador já o contratou ou reservou.'));
   var mine=Object.keys(res).filter(function(k){return res[k]==='eu'}).length;if(res[pid]!=='eu'&&mine>=3)return Promise.reject(err('resource-exhausted','Já tens 3 livres reservados para esta jornada. Volta depois das 09:00 ou das 20:00.'));
   res[pid]='eu';last=n;return ok({ok:true})}}};
var db={doc:function(){return{get:function(){return ok({exists:false})},collection:function(){return{doc:function(){return{get:function(){return ok({exists:false})},set:function(){return ok()}}},get:function(){return ok({empty:true,docs:[]})}}}}},collection:function(){return{get:function(){return ok({empty:true,docs:[],forEach:function(){}})}}}};
window.claude={use:function(n){return ok(n==='db'?db:{id:function(){return ok('u1')}})}};
function entrar(){var a=document.querySelector('[data-act=mdopen]'),b=document.querySelector('[data-act=mdplay]');if(b){b.click();return}if(a&&!document.querySelector('.mdw'))a.click()}
function dentro(){return !!document.querySelector('[data-act=mdinfo],.h-treino,.nx-home')}
function botao(){var d=document.createElement('button');d.textContent='▶ Abrir Mundo Livre (teste)';d.style.cssText='position:fixed;left:8px;bottom:8px;z-index:2147483647;padding:12px 16px;font:700 16px sans-serif;background:#2fbf71;color:#04210f;border:0;border-radius:10px';d.onclick=function(){entrar();setTimeout(entrar,1200);setTimeout(entrar,2600)};document.body.appendChild(d);setInterval(function(){d.style.display=dentro()?'none':'block'},700)}
function arranque(){botao();var t=0,iv=setInterval(function(){t++;if(dentro()||t>120){clearInterval(iv);return}entrar()},1000)}
if(document.readyState==='complete')arranque();else window.addEventListener('load',arranque);
})();</script>`;
html = html.replace('<head>', '<head>' + mock);
html = html.replace(/(<title>[^<]*<\/title>)/, '$1<meta name="claude:search" content="Pré-visualização de teste de um jogo de futebol manager (Mister) no modo Mundo Livre. Joga-se no ecrã com um servidor simulado no próprio aparelho: Painel, mercado de livres, missões e jogos de treino. Aspeto de aplicação de jogo escura.">');
const out = process.argv[2] || '/mnt/project-files/mister/preview/mister-previsao.html';
fs.writeFileSync(out, html); console.log(out, (html.length / 1e6).toFixed(1) + ' MB', 'rival reservou o jogador', livres[0], G.S.players[livres[0]].fn, G.S.players[livres[0]].ln);
