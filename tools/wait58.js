// v58: modo espera online permite tudo menos contratar. Dois "aparelhos" com base de dados simulada.
// A espera: obra no clube, preço dos bilhetes, dispensa um júnior, lista um jogador; tenta contratar (tem de ser bloqueado).
// Depois B passa a vez e confirmamos que tudo foi aplicado no jogo verdadeiro de A.
const {chromium}=require('playwright');
require('./_land');
const vp=(process.argv[2]||'390x844').split('x').map(Number), tag=process.argv[3]||'tel';
const mock=`(function(){var P='mockdb:';function g(p){var v=localStorage.getItem(P+p);return v==null?undefined:JSON.parse(v)}function s(p,v){localStorage.setItem(P+p,JSON.stringify(v))}
function D(p){return{get:function(){var v=g(p);return Promise.resolve({exists:v!==undefined,data:function(){return v}})},set:function(v){s(p,v);return Promise.resolve()},update:function(v){s(p,Object.assign(g(p)||{},v));return Promise.resolve()},delete:function(){localStorage.removeItem(P+p);return Promise.resolve()},collection:function(c){return C(p+'/'+c)}}}function C(p){return{doc:function(i){return D(p+'/'+i)},get:function(){return Promise.resolve({docs:[],forEach:function(){}})}}}
var uid=(location.hash||'#u1').slice(1);var db={doc:D,collection:C};window.claude={use:function(n){if(n==='db')return Promise.resolve(db);if(n==='user')return Promise.resolve({id:function(){return Promise.resolve(uid)}});return Promise.resolve(null)}};})();`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const act=(pg,o)=>pg.evaluate(o=>{const b=document.createElement('button');b.dataset.act=o.act;Object.keys(o).forEach(k=>{if(k!=='act')b.dataset[k]=o[k]});document.body.appendChild(b);b.click();b.remove();const t=[...document.querySelectorAll('.toast,#toast')].map(e=>e.textContent).join(' | ');return t;},o);
async function btns(pg){return pg.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim()).join(' | '))}
async function clearBlock(pg){ await pg.evaluate(()=>{const b=document.querySelector('[data-act=readall]'); b&&b.click()}); }
async function endTurn(pg){
  for(let k=0;k<6;k++){ await clearBlock(pg); await pg.evaluate(()=>{const b=document.querySelector('[data-act=endturn]'); b&&b.click()}); await sleep(1500);
    if(!/Concluir a minha vez|Jogar jornada|Avançar semana/.test(await btns(pg))) return; }
}
const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c) process.exitCode=1;};
(async()=>{
 const b=await chromium.launch(); const mob=vp[0]<900||vp[1]<500;
 const ctx=await b.newContext({viewport:{width:vp[0],height:vp[1]},hasTouch:mob,isMobile:mob,deviceScaleFactor:2}); await ctx.addInitScript(mock);
 const A=await ctx.newPage(), B=await ctx.newPage(); const errs=[]; for(const p of [A,B]) p.on('pageerror',e=>errs.push(String(e.stack).slice(0,600)));
 await A.goto('file:///home/claude/fm/index.html#u1'); await sleep(1200);
 await A.click('[data-act=onnew]'); await sleep(300);
 for(const i of [0,1]){ await A.selectOption(`[data-i="${i}"][data-f="lg"]`,'POR1'); await sleep(150); const cl=await A.$eval(`[data-i="${i}"][data-f="club"]`,e=>[...e.options].map(o=>o.text)); await A.selectOption(`[data-i="${i}"][data-f="club"]`,{label:cl[3+i*2]}); }
 await A.click('[data-act=start]'); await A.waitForSelector('.roomcode',{timeout:40000}); const code=await A.$eval('.roomcode',e=>e.textContent);
 await A.evaluate(()=>document.querySelector('.ov [data-act=closeov].pri').click()); await sleep(300);
 await A.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;}); G.S.clubs[G.S.humans[0].club].bal+=2e7;}); // todas as funções abertas e dinheiro para obras
 await endTurn(A); await sleep(1000);
 await B.goto('file:///home/claude/fm/index.html#u2'); await sleep(1500);
 await B.fill('#oncode',code); await B.click('[data-act=onjoin]'); await sleep(800);
 await B.click('[data-act=onclaim][data-i="1"]'); await sleep(2500);
 await A.screenshot({path:`/tmp/shots/${tag}_1espera.png`});
 // ---- A em modo espera ----
 await A.click('[data-act=wenter]'); await sleep(600);
 const before=await A.evaluate(()=>{const S=G.S,c=S.clubs[S.humans[0].club],y=G.youthOf?G.youthOf(c.id):[];const sq=G.squad(c.id).filter(p=>!p.yth);return {proj:c.proj.length,tix:c.tix,y:Object.values(S.players).filter(p=>p.club===c.id&&p.yth).map(p=>p.id),pl:sq[sq.length-1].id};});
 let t=await act(A,{act:'fup',k:'tr'}); ok(/Obras/.test(t),'obra no clube em espera: '+t.slice(0,80));
 await A.evaluate(()=>G.setTix(G.S.turn,1.3));
 await act(A,{act:'list',p:String(before.pl)}); await sleep(200);
 const yid=before.y[0]; console.log('júnior', yid, 'de', before.y.length); await act(A,{act:'yrelease',p:String(yid)}); await sleep(200); await A.evaluate(()=>{const b=document.querySelector('[data-act=confirmyes]'); b&&b.click()}); await sleep(300);
 ok(await A.evaluate(id=>!G.S.players[id]||G.S.players[id].club!==G.S.clubs[G.S.humans[0].club].id,yid),'júnior dispensado na cópia local');
 // contratar tem de estar bloqueado
 const other=await A.evaluate(()=>{const S=G.S,me=S.humans[0].club;return G.squad(S.humans[1].club===0?1:3).concat(G.squad(10))[0].id;});
 t=await act(A,{act:'offer',p:String(other)}); ok(/menos contratar/.test(t),'oferta bloqueada: '+t.slice(-90));
 t=await act(A,{act:'trialsign',p:String(other)}); ok(/menos contratar/.test(t),'experiência bloqueada');
 t=await act(A,{act:'ctopen',p:String(other),mode:'free'}); ok(/menos contratar/.test(t),'contrato livre bloqueado');
 t=await act(A,{act:'dealopen',p:String(other)}); ok(/menos contratar/.test(t),'proposta de compra bloqueada');
 await act(A,{act:'tab',t:'club'}); await sleep(400); await A.screenshot({path:`/tmp/shots/${tag}_2clube_espera.png`});
 await act(A,{act:'tab',t:'transfers'}); await sleep(400); await A.evaluate(()=>{const b=document.querySelector('[data-act=search]'); b&&b.click()}); await sleep(500);
 const op=await A.evaluate(()=>{const r=document.querySelector('[data-act=player]'); return r?r.dataset.p:null}); if(op){ await act(A,{act:'player',p:op}); await sleep(500); await A.evaluate(()=>{const b=document.querySelector('.ov [data-act=offer], .ov [data-act=dealopen]'); b&&b.click()}); await sleep(300); await A.screenshot({path:`/tmp/shots/${tag}_3contratar_bloqueado.png`}); await act(A,{act:'closeov'}); }
 // ---- B joga e passa a vez ----
 await B.click('[data-act=beginturn]').catch(()=>{}); await sleep(500); await endTurn(B);
 for(let k=0;k<12;k++){ const bt=await btns(B); if(/⏭/.test(bt)) await B.evaluate(()=>{const s=document.querySelector('[data-act=skip]'); s&&s.click()});
   if(/Continuar/.test(bt)) await B.evaluate(()=>{const s=[...document.querySelectorAll('button')].find(x=>/Continuar/.test(x.textContent)&&x.offsetParent); s&&s.click()});
   if(/Passar a vez/.test(bt)) await B.evaluate(()=>{const s=document.querySelector('[data-act=endturn]'); s&&s.click()});
   await sleep(1500); if(/A aguardar/.test(await B.evaluate(()=>document.body.innerText))) break; }
 for(let k=0;k<15;k++){ await sleep(1500); if(await A.evaluate(()=>!document.body.classList.contains('wmode')&&G.S.turn===0&&/Painel|vez/.test(document.body.innerText))) break; }
 await A.evaluate(()=>{const b=document.querySelector('[data-act=beginturn]'); b&&b.click()}); await sleep(600);
 const after=await A.evaluate(id=>{const S=G.S,c=S.clubs[S.humans[0].club],h=S.humans[0];return {turn:S.turn,proj:c.proj.map(x=>x.k),tix:c.tix,yGone:!S.players[id]||S.players[id].club!==c.id,msg:(h.msgs||[]).filter(m=>/enquanto esperavas/i.test(m.t||m.title||'')).map(m=>m.b||m.body||'')};},yid);
 const listed=await A.evaluate(id=>G.S.players[id].listed,before.pl);
 ok(after.turn===0,'A recebeu a vez'); ok(after.proj.indexOf('tr')>=0,'obra aplicada no jogo verdadeiro'); ok(Math.abs(after.tix-1.3)<1e-6,'preço dos bilhetes aplicado'); ok(after.yGone,'dispensa do júnior aplicada'); ok(listed,'jogador na lista de transferências'); ok(after.msg.length>0,'mensagem "Feito enquanto esperavas"');
 await act(A,{act:'tab',t:'news'}); await sleep(300); await A.evaluate(()=>{const m=[...document.querySelectorAll('[data-act=msg]')].find(e=>/enquanto esperavas/i.test(e.textContent)); m&&m.click()}); await sleep(400);
 await A.screenshot({path:`/tmp/shots/${tag}_4aplicado.png`});
 ok(errs.length===0,'sem erros JS '+errs.join(';')); await b.close();
})();
