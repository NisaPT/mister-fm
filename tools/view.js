const {chromium}=require('playwright');
require('./_land'); const {execSync}=require('child_process');
const vps=(process.argv[2]||'390x844,844x390,1280x800').split(',');
const tabs=(process.argv[3]||'home,squad,tactics,transfers,tables,fixtures,news').split(',');
const doMatch=process.argv[4]!=='nomatch';
(async()=>{
 for (const v of vps){ const [W,H]=v.split('x').map(Number); const mob=W<900||H<500;
  execSync(`rm -rf /tmp/pv && cp -r /tmp/prof0 /tmp/pv`);
  const ctx=await chromium.launchPersistentContext('/tmp/pv',{viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob}); const pg=ctx.pages()[0]||await ctx.newPage();
  const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file:///home/claude/fm/index.html'); await pg.waitForTimeout(800);
  await pg.screenshot({path:`/tmp/shots/v_${v}_title.png`});
  await pg.click('[data-act=load]'); await pg.waitForTimeout(1500);
  await pg.screenshot({path:`/tmp/shots/v_${v}_handover.png`});
  await pg.click('[data-act=beginturn]'); await pg.waitForTimeout(600);
  for(const t of tabs){ await pg.evaluate(t=>{const e=document.querySelector('[data-t="'+t+'"]');if(e)e.click()},t); await pg.waitForTimeout(500); await pg.screenshot({path:`/tmp/shots/v_${v}_${t}.png`}); }
  if(doMatch){
   for(let k=0;k<40;k++){
     const st=await pg.evaluate(()=>{const b=document.querySelector('[data-act=endturn]'); const a=document.querySelector('#autobtn'); return (b?b.textContent:'')+'|'+(a?a.textContent:'')+'|'+((document.querySelector('.toast,#toast')||{}).textContent||'');});
     if(/Jogar jornada/.test(st) && /Dia do jogo/.test(st)){ await pg.evaluate(()=>document.querySelector('[data-act=endturn]').click()); break; }
     if(/por ler/.test(st)){ await pg.evaluate(()=>{const e=document.querySelector('[data-t="news"]');e&&e.click()}); await pg.waitForTimeout(300); await pg.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Ler tudo/.test(x.textContent)); b&&b.click()}); }
     if(!/Parar/.test(st)) await pg.evaluate(()=>{const a=document.querySelector('#autobtn'); a&&!a.disabled&&a.click()});
     await pg.waitForTimeout(1000);
   }
   await pg.waitForTimeout(1500);
   if(await pg.locator('[data-act=beginturn]').count()){ await pg.click('[data-act=beginturn]'); await pg.waitForTimeout(800); }
   await pg.screenshot({path:`/tmp/shots/v_${v}_m0.png`});
   await pg.click('button:has-text("Rápido")').catch(()=>{}); await pg.click('#playbtn').catch(()=>console.log('noplay'));
   await pg.waitForTimeout(12000); await pg.screenshot({path:`/tmp/shots/v_${v}_m1.png`});
  }
  console.log(v, errs); await ctx.close(); }
})();
