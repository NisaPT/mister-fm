// v81: ficha do jogador com a data de nascimento (capturas telemóvel/horizontal/PC)
// Uso: node tools/v81-ficha.js [index.html] [pasta]
const {chromium}=require('playwright');
require('./_land');
const file=process.argv[2]||require('path').join(__dirname,'..','src','index.html'), out=process.argv[3]||'/tmp/shots/v81';
require('fs').mkdirSync(out,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch(); let fail=0;
 for(const [tag,W,H] of [['tel',390,844],['hor',844,390],['pc',1280,800]]){ const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:tag==='tel'?2:1,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file://'+file); await sleep(600);
  await pg.click('[data-act=newgame]'); await sleep(300);
  await pg.click('[data-act=setn][data-n="1"]');
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});});
  await pg.click('text=Começar a minha vez'); await sleep(500);
  const pid=await pg.evaluate(()=>{document.querySelectorAll('.ov').forEach(e=>e.remove()); const j=G.juniors(G.S.humans[0].club).sort((a,b)=>b.age-a.age)[0]; return j.id;});
  await pg.evaluate(id=>{const b=document.createElement('button');b.dataset.act='player';b.dataset.p=id;document.body.appendChild(b);b.click();b.remove();},pid); await sleep(700);
  const txt=await pg.evaluate(()=>{const e=[...document.querySelectorAll('.kv3 .wide2')].find(x=>/Nascimento/.test(x.textContent)); return e?e.textContent:'';});
  console.log(tag, txt||'SEM NASCIMENTO', errs.length?errs:''); if(!txt||errs.length) fail++;
  await pg.screenshot({path:`${out}/${tag}_ficha.png`});
  await ctx.close();
 }
 await b.close(); process.exit(fail?1:0);
})();
