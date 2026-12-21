// Testa o modo espera online com dois "aparelhos" (duas páginas) e uma base de dados simulada partilhada
const {chromium}=require('playwright');
require('./_land');
const vp=(process.argv[2]||'390x844').split('x').map(Number);
const mock=`(function(){function D(p){return{get:function(){return window.mdb('g',p).then(function(v){v=v==null?undefined:JSON.parse(v);return{exists:v!==undefined,data:function(){return v}}})},set:function(v){return window.mdb('s',p,JSON.stringify(v))},update:function(v){return window.mdb('u',p,JSON.stringify(v))},delete:function(){return window.mdb('d',p)},collection:function(c){return C(p+'/'+c)}}}function C(p){return{doc:function(i){return D(p+'/'+i)},get:function(){return Promise.resolve({docs:[],forEach:function(){}})}}}
var uid=(location.hash||'#u1').slice(1);var db={doc:D,collection:C};window.claude={use:function(n){if(n==='db')return Promise.resolve(db);if(n==='user')return Promise.resolve({id:function(){return Promise.resolve(uid)}});return Promise.resolve(null)}};})();`;
const DB=new Map();
async function mdb(op,p,v){ if(op==='g') return DB.has(p)?DB.get(p):null; if(op==='s'){DB.set(p,v);return null} if(op==='u'){DB.set(p,JSON.stringify(Object.assign(DB.has(p)?JSON.parse(DB.get(p)):{},JSON.parse(v))));return null} if(op==='d'){DB.delete(p);return null} }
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
 const ctx=await b.newContext({viewport:{width:vp[0],height:vp[1]},hasTouch:mob,isMobile:mob}); await ctx.exposeFunction('mdb',mdb); await ctx.addInitScript(mock);
 const A=await ctx.newPage(), B=await ctx.newPage(); const errs=[]; for(const p of [A,B]){ p.on('pageerror',e=>errs.push(String(e))); p.on('console',m=>{ if(/PUSHERR/.test(m.text())) errs.push(m.text().slice(0,400)); }); }
 await A.goto('file:///home/claude/fm/index.html#u1'); await sleep(1200);
 await A.click('[data-act=onnew]'); await sleep(300);
 for(const i of [0,1]){ await A.selectOption(`[data-i="${i}"][data-f="lg"]`,'POR1'); await sleep(150); const cl=await A.$eval(`[data-i="${i}"][data-f="club"]`,e=>[...e.options].map(o=>o.text)); await A.selectOption(`[data-i="${i}"][data-f="club"]`,{label:cl[3+i*2]}); }
 await A.click('[data-act=start]'); await A.waitForSelector('.roomcode',{timeout:40000}); const code=await A.$eval('.roomcode',e=>e.textContent); console.log('code',code);
 await A.evaluate(()=>document.querySelector('.ov [data-act=closeov].pri').click()); await sleep(800);
 console.log('A end:', (await endTurn(A)).slice(0,80).replace(/\n/g,' / '));
 const tag=vp.join('x');
 await A.evaluate(()=>document.querySelector('[data-act=wtplay]').click()); await sleep(600);
 await A.screenshot({path:`/tmp/shots/yt_pick_${tag}.png`});
 console.log('pick:', (await A.evaluate(()=>document.querySelector('.wtm')?.innerText.slice(0,160)))?.replace(/\n/g,' / '));
 // tirar um titular e repor
 await A.evaluate(()=>document.querySelector('.wtp.on').click()); await sleep(300);
 console.log('after toggle', await A.evaluate(()=>document.querySelectorAll('.wtp.on').length));
 await A.evaluate(()=>document.querySelector('[data-act=wtauto]').click()); await sleep(300);
 await A.selectOption('#wtform','Fut5 2-2'); await sleep(300);
 console.log('form', await A.$eval('#wtform',e=>e.value), 'on', await A.evaluate(()=>document.querySelectorAll('.wtp.on').length));
 await A.evaluate(()=>document.querySelector('[data-act=wtgo]').click()); await sleep(800);
 await A.evaluate(()=>{const b=document.querySelector('#playbtn'); b&&b.click()}); await sleep(4000);
 await A.screenshot({path:`/tmp/shots/yt_live_${tag}.png`});
 console.log('live:', (await A.evaluate(()=>document.body.innerText.slice(0,120))).replace(/\n/g,' / '));
 await A.evaluate(()=>{const e=[...document.querySelectorAll('[data-act=mtab]')].find(x=>x.dataset.t==='ct'); e&&e.click()}); await sleep(600);
 await A.screenshot({path:`/tmp/shots/yt_ctl_${tag}.png`});
 console.log('ctl:', await A.evaluate(()=>document.querySelectorAll('[data-act=dosub], [data-lform], [data-act=lment]').length));
 for(let k=0;k<12;k++){ const r=await A.evaluate(()=>{const s=document.querySelector('[data-act=skip]'); if(s){s.click(); return 'skip'} const pb=document.querySelector('#playbtn'); if(pb&&/Continuar/.test(pb.textContent)){pb.click(); return 'pb'} const c=[...document.querySelectorAll('.ov button')].find(x=>/Retomar|Continuar|OK/.test(x.textContent)); if(c){c.click(); return 'ov'} return ''}); await sleep(1000); if(await A.evaluate(()=>!!document.querySelector('[data-act=wtplay]'))) break; }
 await sleep(500); await A.screenshot({path:`/tmp/shots/yt_after_${tag}.png`});
 console.log('popup:', (await A.evaluate(()=>document.querySelector('.ov .wtm')?.innerText.slice(0,300)||'nenhum')).replace(/\n/g,' / '));
 await A.evaluate(()=>{const b=document.querySelector('.ov [data-act=closeov].pri'); b&&b.click()}); await sleep(300);
 // rápido
 await A.evaluate(()=>document.querySelector('[data-act=wtplay]')?.click()); await sleep(400); await A.evaluate(()=>document.querySelector('[data-act=wtquick]')?.click()); await sleep(500);
 console.log('popup rápido:', (await A.evaluate(()=>document.querySelector('.ov .wtm')?.innerText.slice(0,200)||'nenhum')).replace(/\n/g,' / '));
 await A.screenshot({path:`/tmp/shots/yt_pts_${tag}.png`});
 console.log('after:', (await A.evaluate(()=>(document.querySelector('.panel h3')?.parentElement||document.body).innerText.slice(0,300))).replace(/\n/g,' / '));
 console.log('errs',errs); await b.close();
})();
