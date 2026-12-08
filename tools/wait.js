// Testa o modo espera online com dois "aparelhos" (duas páginas) e uma base de dados simulada partilhada
const {chromium}=require('playwright');
const vp=(process.argv[2]||'390x844').split('x').map(Number);
const mock=`(function(){var P='mockdb:';function g(p){var v=localStorage.getItem(P+p);return v==null?undefined:JSON.parse(v)}function s(p,v){localStorage.setItem(P+p,JSON.stringify(v))}
function D(p){return{get:function(){var v=g(p);return Promise.resolve({exists:v!==undefined,data:function(){return v}})},set:function(v){s(p,v);return Promise.resolve()},update:function(v){s(p,Object.assign(g(p)||{},v));return Promise.resolve()},delete:function(){localStorage.removeItem(P+p);return Promise.resolve()},collection:function(c){return C(p+'/'+c)}}}function C(p){return{doc:function(i){return D(p+'/'+i)},get:function(){return Promise.resolve({docs:[],forEach:function(){}})}}}
var uid=(location.hash||'#u1').slice(1);var db={doc:D,collection:C};window.claude={use:function(n){if(n==='db')return Promise.resolve(db);if(n==='user')return Promise.resolve({id:function(){return Promise.resolve(uid)}});return Promise.resolve(null)}};})();`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function btns(pg){return pg.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim()).join(' | '))}
async function clearBlock(pg){ await pg.evaluate(()=>{const e=document.querySelector('[data-t="news"]');e&&e.click()}); await sleep(200); await pg.evaluate(()=>{const b=document.querySelector('[data-act=readall]'); b&&b.click()}); }
async function endTurn(pg,tag){
  for(let k=0;k<6;k++){ await clearBlock(pg); await pg.evaluate(()=>{const b=document.querySelector('[data-act=endturn]'); b&&b.click()}); await sleep(1500);
    const t=await pg.evaluate(()=>document.body.innerText.slice(0,400)); if(!/Concluir a minha vez|Jogar jornada|Avançar semana/.test(await btns(pg))) return t; }
  return 'FAIL '+await btns(pg);
}
(async()=>{
 const b=await chromium.launch(); const mob=vp[0]<900||vp[1]<500;
 const ctx=await b.newContext({viewport:{width:vp[0],height:vp[1]},hasTouch:mob,isMobile:mob}); await ctx.addInitScript(mock);
 const A=await ctx.newPage(), B=await ctx.newPage(); const errs=[]; for(const p of [A,B]) p.on('pageerror',e=>errs.push(String(e)));
 await A.goto('file:///home/claude/fm/index.html#u1'); await sleep(1200);
 await A.click('[data-act=onnew]'); await sleep(300);
 for(const i of [0,1]){ await A.selectOption(`[data-i="${i}"][data-f="lg"]`,'POR1'); await sleep(150); const cl=await A.$eval(`[data-i="${i}"][data-f="club"]`,e=>[...e.options].map(o=>o.text)); await A.selectOption(`[data-i="${i}"][data-f="club"]`,{label:cl[3+i*2]}); }
 await A.click('[data-act=start]'); await A.waitForSelector('.roomcode',{timeout:40000}); const code=await A.$eval('.roomcode',e=>e.textContent); console.log('code',code);
 await A.evaluate(()=>document.querySelector('.ov [data-act=closeov].pri').click()); await sleep(300);
 await A.click('[data-act=beginturn]'); await sleep(500);
 console.log('A end:', (await endTurn(A)).slice(0,80).replace(/\n/g,' / '));
 await sleep(1000); await A.screenshot({path:'/tmp/shots/w_A_wait.png'});
 // B entra
 await B.goto('file:///home/claude/fm/index.html#u2'); await sleep(1500);
 await B.fill('#oncode',code); await B.click('[data-act=onjoin]'); await sleep(800);
 await B.click('[data-act=onclaim][data-i="1"]'); await sleep(2500);
 console.log('B:', (await B.evaluate(()=>document.body.innerText.slice(0,100))).replace(/\n/g,' / '));
 // A entra em modo espera e muda a tática
 await A.click('[data-act=wenter]'); await sleep(600);
 await A.screenshot({path:'/tmp/shots/w_A_wmode_home.png'});
 await A.evaluate(()=>{const e=document.querySelector('[data-t="tactics"]');e&&e.click()}); await sleep(400);
 const before=await A.evaluate(()=>[...document.querySelectorAll('[data-act=form].on, [data-act=form][class*=on]')].map(e=>e.dataset.f));
 await A.evaluate(()=>{const f=[...document.querySelectorAll('[data-act=form]')].find(e=>e.dataset.f==='4-3-3'); f&&f.click()}); await sleep(300);
 await A.evaluate(()=>{const m=document.querySelector('[data-act=ment][data-m="att"]'); m&&m.click()}); await sleep(300);
 const myTac=await A.evaluate(()=>{const h=document.querySelector('[data-act=form].on'); return h?h.dataset.f:null});
 console.log('A form antes',before,'depois',myTac);
 await A.screenshot({path:'/tmp/shots/w_A_wmode_tac.png'});
 // tentar ação bloqueada: avançar não existe; tentar mercado -> oferta
 const endVisible=await A.evaluate(()=>{const b=document.querySelector('[data-act=endturn]'); return b? getComputedStyle(b).display : 'none'});
 console.log('endturn visível em espera?', endVisible);
 // B termina a vez (joga jornada)
 await B.click('[data-act=beginturn]').catch(()=>{}); await sleep(500);
 console.log('B end:', (await endTurn(B)).slice(0,60).replace(/\n/g,' / '));
 for(let k=0;k<10;k++){ const t=await btns(B); if(/⏭/.test(t)){ await B.evaluate(()=>{const s=document.querySelector('[data-act=skip]'); s&&s.click()}); } if(/Continuar/.test(t)){ await B.evaluate(()=>{const s=[...document.querySelectorAll('button')].find(x=>/Continuar/.test(x.textContent)&&x.offsetParent); s&&s.click()}); } await sleep(1500); if(/A aguardar/.test(await B.evaluate(()=>document.body.innerText))) break; }
 console.log('B agora:', (await B.evaluate(()=>document.body.innerText.slice(0,80))).replace(/\n/g,' / '));
 // A deve receber a vez e manter a tática
 for(let k=0;k<12;k++){ await sleep(1500); const t=await A.evaluate(()=>document.body.innerText); if(/É a vez de/.test(t)) break; }
 console.log('A agora:', (await A.evaluate(()=>document.body.innerText.slice(0,80))).replace(/\n/g,' / '));
 await A.click('[data-act=beginturn]').catch(()=>console.log('A sem beginturn')); await sleep(500);
 await A.evaluate(()=>{const e=document.querySelector('[data-t="tactics"]');e&&e.click()}); await sleep(400);
 console.log('A form final', await A.evaluate(()=>{const h=document.querySelector('[data-act=form].on'); return h?h.dataset.f:null}), 'ment', await A.evaluate(()=>{const h=document.querySelector('[data-act=ment].on'); return h?h.dataset.m:null}));
 await A.screenshot({path:'/tmp/shots/w_A_turn.png'});
 console.log('errs',errs); await b.close();
})();
