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
 await B.goto('file:///home/claude/fm/index.html#u2'); await sleep(1500);
 await B.fill('#oncode',code); await B.click('[data-act=onjoin]'); await sleep(800);
 await B.click('[data-act=onclaim][data-i="1"]'); await sleep(2500);
 await B.click('[data-act=beginturn]').catch(()=>{}); await sleep(500);
 // semanas sem jogo podem passar; jogamos até haver jogo ao vivo
 const txt=pg=>pg.evaluate(()=>document.body.innerText);
 const live=async pg=>pg.evaluate(()=>!!document.querySelector('#playbtn, .mxl, [data-act=skip]'));
 async function playOut(pg,tag){
   for(let k=0;k<30;k++){ const t=await btns(pg);
     if(/⏭/.test(t)) await pg.evaluate(()=>{const s=document.querySelector('[data-act=skip]'); s&&s.click()});
     const c=await pg.evaluate(()=>{const pb=document.querySelector('#playbtn'); if(pb&&/Continuar/.test(pb.textContent)&&!document.querySelector('.ov')){pb.click(); return 'pb'}
     const s=document.querySelector('[data-act=finskip]')||document.querySelector('[data-act=finok]')||[...document.querySelectorAll('.ov button')].find(x=>/Continuar|^OK$|Fechar/.test(x.textContent.trim())&&x.offsetParent); if(s){s.click(); return s.textContent} return ''});
     await sleep(1200); if(!(await live(pg)) && !/Resultados|resultados/.test(await txt(pg))) return 'out after '+k+' '+c;
   } return 'stuck '+await btns(pg);
 }
 for(let round=0; round<2; round++){
  console.log('--- ronda',round);
  console.log('B end:', (await endTurn(B)).slice(0,90).replace(/\n/g,' / '));
  await sleep(1000);
  const bt=await txt(B); console.log('B vê:', bt.match(/(está a jogar[^\n]*|A aguardar[^\n]*)/)?.[0], 'live?', await live(B));
  await B.screenshot({path:`/tmp/shots/l_B_${round}.png`});
  // A deve ir ao jogo ao vivo
  let ok=false; for(let k=0;k<10;k++){ await sleep(1500); if(await live(A)){ok=true;break;} }
  console.log('A ao vivo?', ok); await A.screenshot({path:`/tmp/shots/l_A_live_${round}.png`});
  const ctlA=await A.evaluate(()=>document.querySelectorAll('.mctl, [data-act=subsel], .ctl').length); console.log('A controls', ctlA);
  if(ok) console.log('A:', await playOut(A));
  await sleep(500); console.log('A depois:', (await txt(A)).slice(0,90).replace(/\n/g,' / '));
  console.log('A botão:', (await btns(A)).match(/Passar a vez[^|]*/)?.[0]); await A.evaluate(()=>{const b=document.querySelector('[data-act=endturn]'); b&&/Passar/.test(b.textContent)&&b.click()}); await sleep(800); console.log('A após passar:', (await txt(A)).slice(0,90).replace(/\n/g,' / '));
  ok=false; for(let k=0;k<10;k++){ await sleep(1500); if(await live(B)){ok=true;break;} }
  console.log('B ao vivo?', ok); await B.screenshot({path:`/tmp/shots/l_B_live_${round}.png`});
  if(ok) console.log('B:', await playOut(B));
  await sleep(800); console.log('B depois:', (await txt(B)).slice(0,120).replace(/\n/g,' / '));
  await B.evaluate(()=>{const s=document.querySelector('[data-act=aftres]'); s&&s.click()}); await sleep(1500);
  console.log('B após continuar:', (await txt(B)).slice(0,70).replace(/\n/g,' / '), '|', (await btns(B)).match(/Passar a vez[^|]*/)?.[0]); await B.evaluate(()=>{const b=document.querySelector('[data-act=endturn]'); b&&/Passar/.test(b.textContent)&&b.click()}); await sleep(1000);
  for(let k=0;k<8;k++){ await sleep(1500); if(/Concluir a minha vez|Jogar jornada|Avançar semana/.test(await btns(A))) break; }
  console.log('A vez?', /Concluir a minha vez|Jogar jornada|Avançar semana/.test(await btns(A)));
  console.log('A end:', (await endTurn(A)).slice(0,60).replace(/\n/g,' / '));
  for(let k=0;k<8;k++){ await sleep(1500); if(/Concluir a minha vez|Jogar jornada|Avançar semana/.test(await btns(B))) break; }
 }
 for(let k=0;k<2;k++){ await sleep(2000); console.log('room', [...DB.keys()].filter(x=>/^rooms\/[A-Z0-9]+$/.test(x)).map(x=>{const d=JSON.parse(DB.get(x)); return x+' g'+d.g+' turn'+d.turn+' w'+d.week}).join(','), 'A:', (await txt(A)).slice(0,100).replace(/\n/g,' / '), 'B:', (await txt(B)).slice(0,60).replace(/\n/g,' / ')); }
 console.log('errs',errs); await b.close();
})();
