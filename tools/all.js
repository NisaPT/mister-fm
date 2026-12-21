const {chromium}=require('playwright');
require('./_land'); const {execSync}=require('child_process');
(async()=>{
 for (const v of ['390x844','844x390','1280x800']){ const [W,H]=v.split('x').map(Number); const mob=W<900||H<500;
  execSync(`rm -rf /tmp/pv && cp -r /tmp/prof0 /tmp/pv`);
  const ctx=await chromium.launchPersistentContext('/tmp/pv',{viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob}); const pg=ctx.pages()[0]||await ctx.newPage();
  const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file:///home/claude/fm/index.html'); await pg.waitForTimeout(600);
  await pg.click('[data-act=newgame]'); await pg.waitForTimeout(300); await pg.click('[data-act=setn][data-n="2"]'); await pg.waitForTimeout(200);
  await pg.screenshot({path:`/tmp/shots/s_${v}_setup.png`});
  await pg.click('[data-act=totitle]'); await pg.waitForTimeout(300);
  await pg.click('[data-act=load]'); await pg.waitForTimeout(1200); await pg.click('[data-act=beginturn]'); await pg.waitForTimeout(500);
  const tabs=await pg.evaluate(()=>[...new Set([...document.querySelectorAll('[data-t]')].map(e=>e.dataset.t))]);
  const over=[];
  for(const t of tabs){ await pg.evaluate(t=>{const e=document.querySelector('[data-t="'+t+'"]');e&&e.click()},t); await pg.waitForTimeout(300);
    const o=await pg.evaluate(()=>{const m=document.querySelector('#main')||document.body; return document.documentElement.scrollWidth>innerWidth+1 ? 'page-overflow '+document.documentElement.scrollWidth : '';}); if(o) over.push(t+':'+o); }
  // sub-tabs of transfers
  console.log(v,'tabs',tabs.length,'errs',errs,'over',over); await ctx.close(); }
})();
