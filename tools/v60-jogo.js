const {chromium}=require('playwright');
require('./_land');
const vps=(process.argv[2]||'844x390').split(',');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch();
 for(const v of vps){ const [W,H]=v.split('x').map(Number); const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file:///home/claude/fm/index.html'); await sleep(600);
  await pg.click('text=Novo jogo'); await pg.waitForTimeout(200);
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});});
  await pg.click('text=Começar a minha vez'); await sleep(400);
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  // toasts: avançar dias até parar
  let toastShot=false;
  for(let k=0;k<40;k++){
    const st=await pg.evaluate(()=>{const b=document.querySelector('[data-act=endturn]'); const a=document.querySelector('#autobtn'); return (b?b.textContent:'')+'|'+(a?a.textContent:'')+'|'+[...document.querySelectorAll('.toast')].map(t=>t.textContent).join(' // ');});
    if(/Abrir/.test(st)&&!toastShot){ toastShot=true; console.log('toast:',st); await pg.screenshot({path:`/tmp/shots/m_${v}_toast.png`}); await pg.click('#toasts button'); await sleep(400); await pg.screenshot({path:`/tmp/shots/m_${v}_aberta.png`}); console.log('tab depois de Abrir:', await pg.evaluate(()=>document.querySelector('#main h2, #main h3')?.textContent)); }
    if(/Jogar jornada/.test(st) && /Dia do jogo/.test(st)){ break; }
    if(/por ler/.test(st)||/Abrir/.test(st)){ await pg.evaluate(()=>{const e=document.querySelector('[data-act=tab][data-t="news"]');e&&e.click()}); await sleep(200); await pg.evaluate(()=>{const b=document.querySelector('[data-act=readall]'); b&&b.click()}); await pg.evaluate(()=>{const e=document.querySelector('[data-act=tab][data-t="dress"]');e&&e.click()}); await sleep(200); await pg.evaluate(()=>{document.querySelectorAll('[data-act=reqresp]').forEach(b=>{}) }); }
    if(!/Parar/.test(st)) await pg.evaluate(()=>{const a=document.querySelector('#autobtn'); a&&!a.disabled&&a.click()});
    await sleep(900);
  }
  // vários avisos de uma vez
  await pg.evaluate(()=>{ for(let i=0;i<6;i++) window.__t&&0; });
  await pg.evaluate(()=>document.querySelector('[data-act=endturn]').click()); await sleep(1500);
  if(await pg.locator('[data-act=beginturn]').count()){ await pg.click('[data-act=beginturn]'); await sleep(800); }
  await pg.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^Rápido$/.test(x.textContent.trim())); b&&b.click(); const p=document.querySelector('#playbtn'); p&&p.click();});
  let maxOv=0; for(let i=0;i<40;i++){ await sleep(500); const o=await pg.evaluate(()=>{const ds=[...document.querySelectorAll('#dots .dt')].map(e=>e.getBoundingClientRect()); let n=0; for(let a=0;a<ds.length;a++)for(let c=a+1;c<ds.length;c++){const A=ds[a],B=ds[c]; const ix=Math.min(A.right,B.right)-Math.max(A.left,B.left), iy=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top); if(ix>6&&iy>6)n++;} return [n,ds.length];}); if(o[0]>maxOv){maxOv=o[0]; await pg.screenshot({path:`/tmp/shots/m_${v}_max.png`});} if(i%8==3) { console.log(v,'sobreposições',o); await pg.screenshot({path:`/tmp/shots/m_${v}_live${i}.png`}); } }
  console.log(v,'max sobreposições',maxOv);
  // acabar o jogo
  for(let i=0;i<60 && !(await pg.locator('#fin2').count());i++){ await pg.evaluate(()=>{const s=document.querySelector('[data-act=skip]'); s&&s.click(); const p=document.querySelector('#playbtn'); if(p&&/Continuar|Retomar|2\.ª/.test(p.textContent)) p.click();}); await sleep(700); }
  await sleep(1200);
  await pg.screenshot({path:`/tmp/shots/m_${v}_fim.png`});
  console.log(v,'fim botões visíveis:', await pg.evaluate(()=>[...document.querySelectorAll('#fin2 button')].map(b=>{const r=b.getBoundingClientRect(); return b.textContent.trim()+':'+Math.round(r.top)+'-'+Math.round(r.bottom)+(r.bottom<=innerHeight&&r.top>=0?' ok':' FORA');})));
  console.log(v,'errs',errs); await ctx.close(); }
 await b.close();
})();
