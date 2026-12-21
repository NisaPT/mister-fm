const {chromium}=require('playwright');
require('./_land');
const [W,H,tag]=[+process.argv[2],+process.argv[3],process.argv[4]];
const url=process.argv[5]||'file:///home/claude/fm/index.html';
const tabs=(process.argv[6]||'home,news,squad,tactics,transfers,tables,fixtures,club,menu').split(',');
(async()=>{
 const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:true,isMobile:true}); const pg=await ctx.newPage(); const errs=[];
 pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto(url); await pg.waitForTimeout(500);
 await pg.screenshot({path:`/tmp/shots/${tag}_00start.png`});
 await pg.click('text=Novo jogo'); await pg.click('[data-act=setn][data-n="1"]'); await pg.waitForTimeout(200);
 const lgs=await pg.$eval('[data-i="0"][data-f="lg"]',e=>[...e.options].map(o=>o.value+'|'+o.text)); console.log(lgs.slice(0,6));
 await pg.screenshot({path:`/tmp/shots/${tag}_01setup.png`});
 await pg.selectOption('[data-i="0"][data-f="lg"]',lgs[0].split('|')[0]); await pg.waitForTimeout(200);
 const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text));
 const pick=cl.find(x=>/Guimar/.test(x))||cl[3]; await pg.selectOption('[data-i="0"][data-f="club"]',{label:pick});
 await pg.click('text=Começar ▶'); await pg.waitForTimeout(15000);
 if(await pg.locator('text=Começar a minha vez').count()) await pg.click('text=Começar a minha vez');
 await pg.waitForTimeout(500);
 let i=2; for(const t of tabs){ await pg.evaluate(t=>{const e=document.querySelector('[data-t="'+t+'"]');if(e)e.click()},t); await pg.waitForTimeout(400); await pg.screenshot({path:`/tmp/shots/${tag}_${String(i++).padStart(2,'0')}${t}.png`}); }
 console.log(errs);
 console.log(await pg.evaluate(()=>[...document.querySelectorAll('[data-t]')].map(e=>e.dataset.t+':'+e.className).join(' ')));
 console.log(await pg.evaluate(()=>[...document.querySelectorAll('button')].slice(0,40).map(e=>e.textContent.trim().slice(0,30)).join(' | ')));
 await b.close();
})();
