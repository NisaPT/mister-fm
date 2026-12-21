const {chromium}=require('playwright');
require('./_land');
const vps=(process.argv[2]||'390x844,844x390,1280x800').split(',');
const tabs=(process.argv[3]||'board,dress,youth,transfers,prep').split(',');
const tag=process.argv[4]||'a';
(async()=>{
 const b=await chromium.launch();
 for(const v of vps){ const [W,H]=v.split('x').map(Number); const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file:///home/claude/fm/index.html'); await pg.waitForTimeout(600);
  await pg.click('text=Novo jogo'); await pg.waitForTimeout(200);
  const n=await pg.evaluate(()=>document.querySelectorAll('[data-f="club"]').length); console.log(v,'treinadores no setup:',n);
  await pg.click('[data-act=setn][data-n="1"]');
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await pg.waitForTimeout(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});});
  await pg.click('text=Começar a minha vez'); await pg.waitForTimeout(500);
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  for(const t of tabs){ await pg.evaluate(t=>{const e=document.querySelector('[data-act=tab][data-t="'+t+'"]');if(e)e.click();else{const b=document.createElement('button');b.dataset.act='tab';b.dataset.t=t;document.body.appendChild(b);b.click();b.remove();}},t); await pg.waitForTimeout(400);
   const over=await pg.evaluate(()=>{const vw=innerWidth,o=[];document.querySelectorAll('button,th,td,a').forEach(e=>{if(!e.offsetParent)return;const r=e.getBoundingClientRect();let p=e.parentElement;let clip=null;for(;p&&p!==document.body;p=p.parentElement){const cs=getComputedStyle(p);if(/(hidden|clip|auto|scroll)/.test(cs.overflowX)){clip=p;break;}}const R=clip?clip.getBoundingClientRect().right:vw; if(r.right>R+1&&r.width>4)o.push(e.tagName+':'+(e.textContent||'').trim().slice(0,18)+'@'+Math.round(r.right)+'>'+Math.round(R));});
    const br=[];document.querySelectorAll('button').forEach(e=>{if(!e.offsetParent)return;const t=e.textContent.trim();if(!t||t.length<3)return;const s=e.getBoundingClientRect();const lh=parseFloat(getComputedStyle(e).lineHeight)||16; const range=document.createRange();range.selectNodeContents(e);const rs=[...range.getClientRects()];const words=t.split(/\s+/).length; const tops=new Set(rs.map(x=>Math.round(x.top)));if(tops.size>words)br.push(t.slice(0,20));});
    return {o:[...new Set(o)].slice(0,12),br:[...new Set(br)].slice(0,8),ph:document.documentElement.scrollWidth>vw};});
   console.log(v,t,JSON.stringify(over));
   await pg.screenshot({path:`/tmp/shots/${tag}_${v}_${t}.png`,fullPage:false});
   const els=await pg.$$('#main table.acted, #main .tbl-wrap, #main .pil, #main .trnav'); let k=0; for(const e of els.slice(0,3)){ await e.scrollIntoViewIfNeeded(); await pg.waitForTimeout(100); const bb=await e.boundingBox(); if(bb&&bb.height>10) await pg.screenshot({path:`/tmp/shots/${tag}_${v}_${t}_e${k++}.png`,clip:{x:0,y:Math.max(0,bb.y-10),width:W,height:Math.min(H-Math.max(0,bb.y-10),bb.height+20)}}); } }
  console.log(v,'errs',errs); await ctx.close(); }
 await b.close();
})();
