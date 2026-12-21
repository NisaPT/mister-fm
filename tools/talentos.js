const {chromium}=require('playwright');
require('./_land'); const {execSync}=require('child_process');
(async()=>{ for (const v of (process.argv[2]||'390x844,844x390,1280x800').split(',')){ const [W,H]=v.split('x').map(Number); const mob=W<900||H<500;
 execSync(`rm -rf /tmp/pv && cp -r /tmp/prof0 /tmp/pv`);
 const ctx=await chromium.launchPersistentContext('/tmp/pv',{viewport:{width:W,height:H},hasTouch:mob,isMobile:mob,deviceScaleFactor:mob?2:1}); const pg=ctx.pages()[0]; const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto('file:///home/claude/fm/index.html'); await pg.waitForTimeout(800); await pg.click('[data-act=load]'); await pg.waitForTimeout(1800);
 await pg.click('[data-act=beginturn]').catch(()=>{}); await pg.waitForTimeout(300);
 const ids=await pg.evaluate(()=>{ const S=G.S,c=S.clubs[S.humans[S.turn].club]; const xi=c.tac.xi.map(id=>S.players[id]).filter(Boolean);
   const cnt={}; Object.values(S.players).forEach(p=>{const n=Object.keys(p.tal||{}).length; cnt[n]=(cnt[n]||0)+1;});
   xi.forEach((p,i)=>{ const r=i%5; p.rar=r; p.pa=Math.min(p.pa,[100,120,160,180,198][r]); if(p.age<19)p.age=19; });
   xi[0].tal={fin:3,gen:2,vel:1}; xi[0].thid=[]; xi[1].tal={mur:2,lid:1}; xi[1].thid=['lid'];
   return {ids:xi.slice(0,5).map(p=>p.id), cnt, tv:S.tv}; });
 console.log(v, JSON.stringify(ids.cnt), ids.tv);
 await pg.evaluate(()=>document.querySelector('[data-t="tactics"]').click()); await pg.waitForTimeout(500);
 await pg.screenshot({path:`/tmp/shots/t_tac_${v}.png`});
 for (const [i,id] of ids.ids.entries()) { if (v!=='390x844' && i!==0 && i!==3 && i!==4) continue;
   await pg.evaluate(id=>G.UI&&G.UI.openPlayer?G.UI.openPlayer(id):window.openPlayer&&window.openPlayer(id),id).catch(()=>{});
   const has=await pg.evaluate(()=>!!document.querySelector('.pc3')); if(!has){ await pg.evaluate(()=>document.querySelector('[data-t="squad"]').click()); await pg.waitForTimeout(300); await pg.evaluate(id=>document.querySelector('tr[data-act=player][data-p="'+id+'"]').click(),id); }
   await pg.waitForTimeout(500); await pg.screenshot({path:`/tmp/shots/t_pc${i}_${v}.png`});
   await pg.evaluate(()=>{const x=document.querySelector('.pc3 .x'); x&&x.click()}); await pg.waitForTimeout(200); }
 await pg.evaluate(()=>document.querySelector('[data-t="squad"]').click()); await pg.waitForTimeout(400);
 await pg.screenshot({path:`/tmp/shots/t_sq_${v}.png`});
 console.log('errs',errs); await ctx.close(); } })();
