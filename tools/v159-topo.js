// v159: a barra de cima (nome do clube + dinheiro) tem de mostrar tudo. Uso: node tools/v159-topo.js [index.html] [pasta de capturas]
const {chromium}=require('playwright');
require('./_land'); const path=require('path');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const file='file://'+path.resolve(process.argv[2]||'index.html'), out=process.argv[3]||'/tmp/v159';
require('fs').mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch(); let bad=0; const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c)bad++;};
 const VPS=[['tel360',360,740],['tel320',320,640],['tel390',390,844],['tel430',430,932],['hor667',667,375],['hor760',760,330],['hor844',844,390],['hor915',915,412],['tab768',768,1024],['pc1280',1280,800]];
 for(const [nm,W,H] of VPS){
  const mob=W<900||H<500; const ctx=await b.newContext({locale:'pt-PT',viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob});
  const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
  await pg.route(/gstatic\.com|googleapis\.com/,r=>r.abort()); await pg.goto(file); await sleep(2500);
  await pg.evaluate(()=>{const g=document.querySelector('[data-act=guest]'); g&&g.click();}); await sleep(900);
  await pg.evaluate(()=>document.querySelector('[data-act=hmsolo]').click()); await sleep(400); await pg.evaluate(()=>document.querySelector('[data-act=newgame]').click()); await sleep(300);
  await pg.evaluate(()=>{const e=document.querySelector('[data-i="0"][data-f="club"]'); e.selectedIndex=1; e.dispatchEvent(new Event('change',{bubbles:true}));}); await sleep(200);
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:20000}).catch(async e=>{await pg.screenshot({path:'/tmp/dbg.png'});console.log(await pg.evaluate(()=>document.body.innerText.slice(0,300)));throw e;});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});});
  await pg.click('text=Começar a minha vez'); await sleep(500);
  await pg.evaluate(()=>{document.querySelectorAll('.ov').forEach(e=>e.remove());});
  for(const [tag,name,bal] of [['normal',null,null],['longo','Futebol Clube Desportivo Internacional de Vila Nova de Gaia',-123456789],['rico','Sporting Clube de Portugal',9876543210]]){
   await pg.evaluate(([n,bl])=>{const h=G.S.humans[0],c=G.S.clubs[h.club]; if(n){c.name=n;c.bal=bl;} window.__r&&0; },[name,bal]);
   await pg.evaluate(()=>{ const t=[...document.querySelectorAll('.rb,.bnav [data-act]')].find(e=>e.offsetParent); t&&t.click(); });
   await sleep(300);
   const r=await pg.evaluate(()=>{const q=s=>document.querySelector(s); const top=q('.top2'); if(!top) return null; const m=q('.chip3 b'); const mr=m.getBoundingClientRect(), chip=q('.chip3').getBoundingClientRect(), tr=top.getBoundingClientRect(), club=q('.t-club').getBoundingClientRect(), cs=q('.t-chips').getBoundingClientRect();
     const full=m.scrollWidth<=m.clientWidth+1 && chip.right<=cs.right+1 && chip.left>=cs.left-1;
     const ovl=!(chip.right<=club.left||chip.left>=club.right||chip.bottom<=club.top||chip.top>=club.bottom);
     const acts=[...top.querySelectorAll('.t-act > *')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());
     const actsIn=acts.every(a=>a.right<=innerWidth+1&&a.left>=0);
     const clubTrunc=q('.t-club').scrollWidth>q('.t-club').clientWidth+1||q('.t-club').scrollHeight>q('.t-club').clientHeight+1;
     return {txt:m.textContent,full,ovl,actsIn,topH:Math.round(tr.height),inView:chip.right<=innerWidth&&chip.left>=0,hs:document.documentElement.scrollWidth>innerWidth, clubTrunc};});
   ok(r&&r.full&&!r.ovl&&r.actsIn&&r.inView&&!r.hs, nm+' '+tag+' '+JSON.stringify(r));
   if(tag!=='rico') await pg.screenshot({path:out+'/'+nm+'_'+tag+'.png',clip:{x:0,y:0,width:W,height:Math.min(H,120)}});
  }
  ok(!errs.length,nm+' sem erros JS '+errs.join('|'));
  await ctx.close();
 }
 await b.close(); console.log(bad?('FALHAS: '+bad):'TUDO OK'); process.exit(bad?1:0);
})();
