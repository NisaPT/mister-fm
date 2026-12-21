const {chromium}=require('playwright');
require('./_land'); const {execSync}=require('child_process');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ execSync(`rm -rf /tmp/pv && cp -r /tmp/prof0 /tmp/pv`);
 const ctx=await chromium.launchPersistentContext('/tmp/pv',{viewport:{width:390,height:844},hasTouch:true,isMobile:true}); const pg=ctx.pages()[0]; const btns=()=>pg.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim()).join(' | ')); const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto('file:///home/claude/fm/index.html'); await sleep(800); await pg.click('[data-act=newgame]'); await sleep(400);
 await pg.click('[data-act=setn][data-n="2"]'); await sleep(300);
 for(const i of [0,1]){ await pg.selectOption(`[data-i="${i}"][data-f="lg"]`,'POR1'); await sleep(150); const cl=await pg.$eval(`[data-i="${i}"][data-f="club"]`,e=>[...e.options].map(o=>o.text)); await pg.selectOption(`[data-i="${i}"][data-f="club"]`,{label:cl[3+i*2]}); }
 await pg.click('[data-act=start]'); await sleep(8000); console.log('ecrã:', (await pg.evaluate(()=>document.body.innerText.slice(0,200))).replace(/\n/g,' / '), await btns());
 console.log('humanos', await pg.evaluate(()=>G.S.humans.map(h=>h.name).join(',')), 'turn', await pg.evaluate(()=>G.S.turn));

 for(let round=0;round<2;round++){ for(let k=0;k<60;k++){
   const b=await btns();
   if(/Passar a vez/.test(b)){ console.log('após resultados:', b.match(/Passar a vez[^|]*/)[0], 'turn', await pg.evaluate(()=>G.S.turn)); await pg.evaluate(()=>document.querySelector('[data-act=endturn]').click()); await sleep(600); console.log('depois de passar:', (await pg.evaluate(()=>document.body.innerText.slice(0,80))).replace(/\n/g,' / ')); break; }
   const r=await pg.evaluate(()=>{ const q=s=>document.querySelector(s); 
     for(const s of ['[data-act=beginturn]','[data-act=skip]','[data-act=finskip]','[data-act=finok]','[data-act=aftres]']){ const e=q(s); if(e&&e.offsetParent!==null){ e.click(); return s; } }
     const pb=q('#playbtn'); if(pb&&/Continuar|Começar/.test(pb.textContent)){ pb.click(); return 'pb'; }
     const rd=q('[data-act=readall]'); if(rd){rd.click(); return 'read'}
     const e=q('[data-act=endturn]'); if(e){ e.click(); return 'end:'+e.textContent; } return 'none'; });
   if(/end:|aftres/.test(r)) console.log(k,r);
   await sleep(r==='pb'?1500:700);
   const t=await pg.evaluate(()=>document.querySelector('.toast,#toast')?.textContent||''); if(/Resolve primeiro/.test(t)){ await pg.evaluate(()=>{const e=document.querySelector('[data-t="news"]'); e&&e.click()}); await sleep(300); await pg.evaluate(()=>{const b=document.querySelector('[data-act=readall]'); b&&b.click()}); }
 }
} console.log('errs',errs); await ctx.close(); })();
