const {chromium}=require('playwright');
require('./_land'); const {execSync}=require('child_process');
const sleep=t=>new Promise(r=>setTimeout(r,t));
(async()=>{ for (const v of (process.argv[2]||'390x844,844x390,1280x800').split(',')){ const [W,H]=v.split('x').map(Number); const mob=W<900||H<500;
 execSync(`rm -rf /tmp/pv && cp -r /tmp/prof0 /tmp/pv`);
 const ctx=await chromium.launchPersistentContext('/tmp/pv',{viewport:{width:W,height:H},hasTouch:mob,isMobile:mob,deviceScaleFactor:mob?2:1}); const pg=ctx.pages()[0]; const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto('file:///home/claude/fm/index.html'); await sleep(800); await pg.click('[data-act=load]'); await sleep(1800);
 await pg.click('[data-act=beginturn]').catch(()=>{}); await sleep(300);
 await pg.evaluate(()=>{ G.S.week=20; G.S.humans[G.S.turn].ytour=null; document.querySelector('[data-t="home"]').click(); }); await sleep(400);
 await pg.screenshot({path:`/tmp/shots/y_home_${v}.png`});
 await pg.click('[data-act=ytplay]'); await sleep(500);
 await pg.screenshot({path:`/tmp/shots/y_pick_${v}.png`});
 await pg.click('[data-act=wtgo]'); await sleep(600);
 await pg.evaluate(()=>{const b=document.querySelector('#playbtn'); b&&b.click()}); await sleep(1500);
 await pg.screenshot({path:`/tmp/shots/y_live_${v}.png`});
 for(let k=0;k<15;k++){ const r=await pg.evaluate(()=>{const s=document.querySelector('[data-act=skip]'); if(s){s.click(); return 'skip'} const pb=document.querySelector('#playbtn'); if(pb&&/Continuar|Terminar/.test(pb.textContent)){pb.click(); return 'pb'} const ok=document.querySelector('[data-act=finok]'); if(ok){ok.click(); return 'ok'} return document.querySelector('.wtm')?'popup':'?'}); if(r==='popup')break; await sleep(700); }
 await sleep(500); await pg.screenshot({path:`/tmp/shots/y_pts_${v}.png`});
 const st=await pg.evaluate(()=>{const h=G.S.humans[G.S.turn]; return JSON.stringify({log:h.ytour&&h.ytour.log, done:h.ytour&&h.ytour.done, now:!!G.ytNow(G.S.turn,true)});}); console.log(v,st);
 // abrir ficha de um jovem com pontos
 await pg.evaluate(()=>{const x=document.querySelector('.ov [data-act=closeov].pri, .wtm .pri'); x&&x.click()}); await sleep(300);
 const pid=await pg.evaluate(()=>{const c=G.S.clubs[G.S.humans[G.S.turn].club]; const y=G.youthOf(c.id).filter(p=>p.ypl&&p.ypl.length)[0]; return y&&y.id;});
 if(pid){ await pg.evaluate(()=>document.querySelector('[data-t="youth"]').click()); await sleep(400); await pg.evaluate(id=>{const r=[...document.querySelectorAll('[data-act=player]')].find(x=>x.dataset.p==id); r&&r.click();},pid); await sleep(400);
   await pg.evaluate(()=>{const b=[...document.querySelectorAll('[data-act=ptab]')].find(b=>b.dataset.tab==='car'); b&&b.click();}); await sleep(400);
   await pg.screenshot({path:`/tmp/shots/y_sheet_${v}.png`}); }
 console.log('errs',errs); await ctx.close(); } })();
