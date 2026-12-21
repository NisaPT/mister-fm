const {chromium}=require('playwright');
require('./_land');
const vps=[['tel',390,844,161],['hor',844,390,121],['pc',1280,800,170]];
(async()=>{
 const b=await chromium.launch();
 for(const [tag,W,H,pa] of vps){ const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file:///home/claude/fm/index.html'); await pg.waitForTimeout(600);
  await pg.click('[data-act=newgame]'); await pg.waitForTimeout(200);
  await pg.click('[data-act=setn][data-n="1"]');
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await pg.waitForTimeout(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});});
  await pg.click('text=Começar a minha vez'); await pg.waitForTimeout(500);
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  // dois jovens com a raridade pronta a descobrir
  const ids=await pg.evaluate((pa)=>{const S=G.S,h=S.humans[0];const ys=G.youthOf(h.club).filter(p=>!p.rk);ys.slice(0,2).forEach((p,i)=>{p.rq=1;if(i===0){p.pa=pa;p.rar=0;}});h.rvq=ys.slice(0,2).map(p=>p.id);return h.rvq;},pa);
  await pg.evaluate(()=>{const e=document.querySelector('[data-act=tab][data-t="youth"]');if(e)e.click();else{const b=document.createElement('button');b.dataset.act='tab';b.dataset.t='youth';document.body.appendChild(b);b.click();b.remove();}});
  await pg.waitForTimeout(700);
  await pg.screenshot({path:`/tmp/shots/${tag}_1aviso.png`});
  await pg.click('[data-act=rvgo]');
  for(const [ms,n] of [[350,'2pack'],[900,'3pistas'],[1000,'4cor']]){ await pg.waitForTimeout(ms); await pg.screenshot({path:`/tmp/shots/${tag}_${n}.png`}); }
  await pg.waitForSelector('.sgov',{timeout:8000}); await pg.waitForTimeout(1700);
  await pg.screenshot({path:`/tmp/shots/${tag}_5carta.png`});
  const ov=await pg.evaluate(()=>{const c=document.querySelector('.sgcard').getBoundingClientRect();return [Math.round(c.top),Math.round(c.bottom),innerHeight,document.querySelector('.sghd').textContent];});
  console.log(tag,'carta',ov);
  await pg.mouse.click(10,10); await pg.waitForTimeout(800);
  // o 2.º aparece como aviso; "Mais tarde"
  const ask2=await pg.$('[data-act=rvlater]'); console.log(tag,'segundo aviso',!!ask2); if(ask2){await ask2.click(); await pg.waitForTimeout(500);}
  await pg.evaluate(()=>{const b=document.createElement('button');b.dataset.act='tab';b.dataset.t='youth';document.body.appendChild(b);b.click();b.remove();}); await pg.waitForTimeout(500);
  const rb=await pg.$('.rvb'); if(rb){await rb.scrollIntoViewIfNeeded(); const bb=await rb.boundingBox(); await pg.screenshot({path:`/tmp/shots/${tag}_6academia.png`,clip:{x:0,y:Math.max(0,bb.y-60),width:W,height:Math.min(160,H-Math.max(0,bb.y-60))}});}
  console.log(tag,'botão na academia',!!rb);
  await pg.evaluate((id)=>{const b=document.createElement('button');b.dataset.act='player';b.dataset.p=id;document.body.appendChild(b);b.click();b.remove();},ids[1]); await pg.waitForTimeout(600);
  await pg.screenshot({path:`/tmp/shots/${tag}_7ficha.png`});
  await pg.click('.ov .rvbtn'); await pg.waitForSelector('.sgov',{timeout:8000}); await pg.waitForTimeout(400); await pg.keyboard.press('Enter'); await pg.waitForTimeout(700);
  console.log(tag,'ficha reaberta',await pg.evaluate(()=>!!document.querySelector('.ov .pc3') && document.querySelector('.ov .pc3 .rarb').textContent));
  console.log(tag,'errs',errs); await ctx.close(); }
 await b.close();
})();
