// v88: tutoriais passo a passo por zona
// Uso: node tools/v88-tutorial.js [src/index.html] [pasta] [tel,hor,pc]
const {chromium}=require('playwright');
require('./_land');
const file=require('path').resolve(process.argv[2]||'src/index.html'), out=process.argv[3]||'/tmp/shots/v88';
const vps=(process.argv[4]||'tel,hor,pc').split(',').map(t=>({tel:['tel',390,844],hor:['hor',844,390],pc:['pc',1280,800]}[t]));
require('fs').mkdirSync(out,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch(); let fail=0; const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c)fail++;};
 for(const [tag,W,H] of vps){ const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file://'+file); await sleep(600);
  await pg.click('[data-act=newgame]'); await sleep(300);
  await pg.click('[data-act=setn][data-n="1"]');
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.click('text=Começar a minha vez'); await sleep(700);
  ok(!!(await pg.$('.tzov')),tag+' tutorial do Painel abre à entrada');
  const n=await pg.evaluate(()=>misterTz.cur().steps.length);
  for(let i=0;i<n;i++){ await sleep(450); await pg.screenshot({path:`${out}/${tag}_home${i+1}.png`}); const sp=await pg.$eval('.tz-spot',e=>getComputedStyle(e).display); const card=await pg.$eval('.tz-card',e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;}); ok(card,tag+' painel passo '+(i+1)+' cartão dentro do ecrã (spot '+sp+')'); await pg.click('.tzov .pri'); }
  ok(!(await pg.$('.tzov')),tag+' fecha no fim');
  ok(await pg.evaluate(()=>misterTz.h().tz.home===1),tag+' guardado no save: '+await pg.evaluate(()=>JSON.stringify(G.serialize&&JSON.parse(G.serialize()).humans[0].tz)));
  // outras zonas
  for(const t of ['news','squad','tactics','fixtures','coach']){
    await pg.evaluate(t=>{const b=document.createElement('button');b.dataset.act='tab';b.dataset.t=t;document.body.appendChild(b);b.click();b.remove();},t); await sleep(500);
    ok(!!(await pg.$('.tzov')),tag+' '+t+' abre'); const m=await pg.evaluate(()=>misterTz.cur()&&misterTz.cur().steps.length);
    for(let i=0;i<m;i++){ await sleep(350); if(i===1||m===1) await pg.screenshot({path:`${out}/${tag}_${t}${i+1}.png`}); await pg.click('.tzov .pri'); }
    await sleep(250); ok(!(await pg.$('.tzov')),tag+' '+t+' fecha');
    await pg.evaluate(t=>{const b=document.createElement('button');b.dataset.act='tab';b.dataset.t=t;document.body.appendChild(b);b.click();b.remove();},t); await sleep(300); ok(!(await pg.$('.tzov')),tag+' '+t+' não repete');
  }
  // bloqueada: mercado
  await pg.evaluate(()=>{const b=document.createElement('button');b.dataset.act='tab';b.dataset.t='transfers';document.body.appendChild(b);b.click();b.remove();}); await sleep(400);
  ok(await pg.evaluate(()=>!!misterTz.cur()&&misterTz.cur().mode==='locked'),tag+' mercado bloqueado mostra aviso'); await pg.screenshot({path:`${out}/${tag}_bloqueado.png`}); await pg.click('.tzov [data-act=tzdone]'); await sleep(200);
  // desbloquear nível 2 → unlock
  await pg.evaluate(()=>{{const h=misterTz.h();G.coachXp(h,G.lvXp(2)-(h.xp||0)+1,'teste');h.rwq=[];};}); await pg.evaluate(()=>{const b=document.createElement('button');b.dataset.act='tab';b.dataset.t='home';document.body.appendChild(b);b.click();b.remove();}); await sleep(600);
  ok(await pg.evaluate(()=>!!misterTz.cur()&&misterTz.cur().mode==='unlock'),tag+' desbloqueio de nível'); await pg.screenshot({path:`${out}/${tag}_unlock.png`});
  await pg.click('.tzov [data-act=lvgo]'); await sleep(700);
  ok(await pg.evaluate(()=>!!misterTz.cur()&&misterTz.cur().mode==='first'&&misterTz.cur().z==='transfers'),tag+' abre o mercado e mostra o tutorial'); await pg.screenshot({path:`${out}/${tag}_mercado.png`});
  await pg.click('.tzov [data-act=tzskip]'); await sleep(300); ok(!(await pg.$('.tzov')),tag+' saltar fecha');
  // ajuda
  await pg.evaluate(()=>{const b=document.createElement('button');b.dataset.act='tab';b.dataset.t='help';document.body.appendChild(b);b.click();b.remove();}); await sleep(500);
  await pg.screenshot({path:`${out}/${tag}_ajuda.png`});
  await pg.click('[data-act=tut][data-k=tactics]'); await sleep(400); ok(await pg.evaluate(()=>misterTz.cur()&&misterTz.cur().mode==='review'),tag+' rever a partir da Ajuda'); await pg.keyboard.press('Escape'); await sleep(200); ok(!(await pg.$('.tzov')),tag+' Esc fecha');
  ok(errs.length===0,tag+' sem erros JS '+errs.join('|')); await ctx.close(); }
 await b.close(); console.log(fail?fail+' FALHAS':'TUDO OK'); process.exit(fail?1:0);
})();
