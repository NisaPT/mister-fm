// cria um jogo, avança até ao dia do jogo e grava num perfil persistente
const {chromium}=require('playwright');
require('./_land');
(async()=>{
 const ctx=await chromium.launchPersistentContext('/tmp/prof0',{viewport:{width:1280,height:800}}); const pg=await ctx.newPage();
 const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto('file:///home/claude/fm/index.html'); await pg.waitForTimeout(400);
 await pg.click('text=Novo jogo'); await pg.click('[data-act=setn][data-n="1"]');
 await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await pg.waitForTimeout(200);
 const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text));
 await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
 await pg.click('[data-act=start]'); await pg.waitForTimeout(12000);
 for(let k=0;k<120;k++){
   const t=await pg.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim()).join('|'));
   if(/Jogar jornada/.test(t)) break;
   if(/Começar a minha vez/.test(t)) { await pg.click('[data-act=beginturn]'); await pg.waitForTimeout(500); continue; }
   const tt=await pg.evaluate(()=>((document.querySelector('.toast,#toast')||{}).textContent||'')+document.body.innerText.slice(0,0));
   if(/por ler|Mensagem/.test(tt)){ await pg.evaluate(()=>{const e=document.querySelector('[data-t="news"]');e&&e.click()}); await pg.waitForTimeout(300); await pg.click('button:has-text("Ler tudo")',{timeout:2000}).catch(()=>{}); await pg.evaluate(()=>{const e=document.querySelector('[data-t="home"]');e&&e.click()}); }
   if(/Avançar/.test(t) && !/Parar/.test(t)) await pg.click('#autobtn',{timeout:3000}).catch(()=>{});
   if(k%10==0) console.log(k, await pg.evaluate(()=>(document.querySelector('#daychip')||{}).textContent+' '+((document.querySelector('.toast,#toast')||{}).textContent||'')));
   await pg.waitForTimeout(1000);
 }
 await pg.click('[data-act=save]').catch(()=>console.log('nosave')); await pg.waitForTimeout(1500);
 console.log('ok',errs); await ctx.close();
})();
