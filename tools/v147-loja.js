// v147: teste da Loja (Ouro Mister). Uso: node tools/v147-loja.js [index.html] [pasta de capturas]
const {chromium}=require('playwright');
require('./_land'); const path=require('path');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const file='file://'+path.resolve(process.argv[2]||'index.html'), out=process.argv[3]||'/tmp/v147';
require('fs').mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch(); let bad=0; const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c)bad++;};
 for(const [nm,W,H] of [['tel',390,844],['hor',844,390],['pc',1280,800]]){
  const mob=W<900||H<500; const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob});
  const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
  await pg.route(/gstatic\.com|googleapis\.com/,r=>r.abort()); await pg.goto(file); await sleep(2000);
  await pg.evaluate(()=>{const g=document.querySelector('[data-act=guest]'); g&&g.click();}); await sleep(500);
  await pg.evaluate(()=>document.querySelector('[data-act=newgame]').click()); await sleep(300);
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});});
  await pg.click('text=Começar a minha vez'); await sleep(500);
  await pg.evaluate(()=>{document.querySelectorAll('.ov').forEach(e=>e.remove());});
  const vis=await pg.evaluate(()=>{const b=document.querySelector('.shopb'); if(!b) return null; const r=b.getBoundingClientRect(); const top=document.querySelector('.top2').getBoundingClientRect(); return {inView:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight, w:r.width, h:r.height, isNew:b.classList.contains('new'), anim:getComputedStyle(b).animationName, inTop:r.top>=top.top-1&&r.bottom<=top.bottom+1, green:getComputedStyle(b.querySelector('.gcoin')).backgroundImage.includes('46, 204')||getComputedStyle(b.querySelector('.gcoin')).backgroundImage.includes('rgb')};});
  ok(vis&&vis.inView&&vis.inTop, nm+': botão da Loja visível na barra de cima '+JSON.stringify(vis));
  ok(vis&&vis.isNew&&vis.anim!=='none', nm+': animação ativa e ponto "novo" antes de abrir a Loja');
  await pg.screenshot({path:out+'/'+nm+'_topo.png',clip:{x:0,y:0,width:W,height:Math.min(H,110)}});
  await pg.click('.shopb'); await sleep(700);
  ok(!!(await pg.$('.shop-pack')), nm+': tocar no botão abre a Loja');
  ok(!(await pg.evaluate(()=>document.querySelector('.shopb').classList.contains('new'))), nm+': ponto "novo" desaparece depois de abrir');
  await pg.evaluate(()=>{const t=document.querySelector('[data-act=tab][data-t=shop]'); if(t) t.click(); else { const m=document.querySelector('[data-act=more]'); m&&m.click(); setTimeout(()=>{const t2=document.querySelector('[data-act=tab][data-t=shop]'); t2&&t2.click();},200);} });
  await sleep(900);
  ok(!!(await pg.$('.shop-pack')), nm+': ecrã Loja abre com pacotes');
  ok((await pg.$$('.shop-pack')).length===4, nm+': 4 pacotes');
  await pg.click('.shop-pack >> nth=1'); await sleep(700);
  let bal=await pg.evaluate(()=>document.querySelector('.nx-kpi.gold b').textContent.replace(/\D/g,''));
  ok(bal==='550', nm+': saldo 550 depois de comprar o 2.º pacote (obtido '+bal+')');
  await pg.click('.shop-pack >> nth=0'); await sleep(500);
  bal=await pg.evaluate(()=>document.querySelector('.nx-kpi.gold b').textContent.replace(/\D/g,''));
  ok(bal==='650', nm+': saldo 650 (obtido '+bal+')');
  const ov=await pg.evaluate(()=>{const e=document.scrollingElement; const bad=[...document.querySelectorAll('.shop-pack,.nx-head,.nx-kpi')].filter(x=>{const r=x.getBoundingClientRect(); return r.right>innerWidth+1||r.left<-1;}).length; return {x:e.scrollWidth>innerWidth+1,bad};});
  ok(!ov.x&&ov.bad===0, nm+': sem cortes nem scroll lateral');
  await pg.screenshot({path:out+'/'+nm+'_loja.png'});
  ok(errs.length===0, nm+': sem erros JS '+errs.join(';'));
  await ctx.close();
 }
 await b.close(); console.log(bad?'FALHAS: '+bad:'tudo ok'); process.exit(bad?1:0);
})();
