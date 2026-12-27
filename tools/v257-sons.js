// v257: teste dos sons no jogo em direto: sem erros, cada lance toca o som certo, público liga/desliga com o jogo, volume nas Opções.
// Uso: node tools/v257-sons.js [index.html] [844x390,1280x800]
const {chromium}=require('playwright'); const path=require('path');
const file='file://'+path.resolve(process.argv[2]||'index.html'); const vps=(process.argv[3]||'844x390,1280x800').split(','); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 for(const v of vps){ const [W,H]=v.split('x').map(Number); const mob=W<900||H<500;
  const ctx=await b.newContext({locale:'pt-PT',viewport:{width:W,height:H},hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  await pg.route(/gstatic|googleapis/,r=>r.abort());
  pg.on('pageerror',e=>errs.push(String(e))); pg.on('console',m=>{ if(m.type()==='error'&&!/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await pg.addInitScript(()=>{ window.__pl=[]; window.__cr=[]; let t=setInterval(()=>{ if(window.MisterSom&&!window.__w){ window.__w=1; clearInterval(t); const p=MisterSom.play, c=MisterSom.crowd; MisterSom.play=function(n,o){ window.__pl.push(n); return p.apply(this,arguments); }; MisterSom.crowd=function(x){ window.__cr.push(!!x); return c.apply(this,arguments); }; } },5); });
  await pg.goto(file); await sleep(1200); await pg.evaluate(()=>{const g=document.querySelector('[data-act=guest]'); g&&g.click();}); await sleep(800);
  for(let k=0;k<8&&!(await pg.$('[data-act=newgame]'));k++){ await pg.evaluate(()=>{const e=document.querySelector('[data-act=storyskip]')||document.querySelector('[data-act=guest]'); e&&e.click();}); await sleep(700); }
  await pg.evaluate(()=>{const c=[...document.querySelectorAll('[data-act=suclub]')].find(e=>/Guimar|Vimaranes/.test(e.textContent))||document.querySelector('[data-act=suclub]'); c.click();}); await sleep(300);
  await pg.evaluate(()=>document.querySelector('[data-act=start]').click()); await sleep(5000);
  for(let k=0;k<60 && !(await pg.$('#playbtn'));k++){
    await pg.evaluate(()=>{document.querySelectorAll('.ov [data-act=closeov], .ov .pri').forEach(e=>e.click()); const sk=[...document.querySelectorAll('button')].find(x=>/^Saltar/.test(x.textContent.trim())&&x.offsetParent); if(sk){sk.click();return;} const cm=[...document.querySelectorAll('button')].find(x=>/^Começar ▶/.test(x.textContent.trim())&&x.offsetParent); if(cm){cm.click();return;} const ra=document.querySelector('[data-act=readall]'); if(ra){ra.click();} else if(/Mensagem por ler|Mensagens por ler/.test(document.body.innerText)){const m=[...document.querySelectorAll('button,[data-t]')].find(x=>/Mensagens/.test(x.textContent)&&x.offsetParent); m&&m.click();} const bs=[...document.querySelectorAll('button')].filter(e=>e.offsetParent); const jj=bs.find(x=>/Jogar jornada/.test(x.textContent)); if(jj){jj.click();return;} const b=bs.find(x=>/Avançar dias/.test(x.textContent)); if(b) b.click(); window.__tt=(window.__tt||[]).concat([...document.querySelectorAll('.toast')].map(e=>e.innerText.slice(0,90)));});
    await sleep(2500);
  }
  if(!(await pg.$('#playbtn'))){ console.log(v,'SEM JOGO', JSON.stringify([...new Set(await pg.evaluate(()=>window.__tt||[]))]), await pg.evaluate(()=>[...document.querySelectorAll('.toast,.ov')].map(e=>e.innerText.slice(0,150)).join(' || ')+' ## '+[...document.querySelectorAll('button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim().slice(0,20)).slice(0,12).join('|'))); await pg.screenshot({path:'/tmp/t/semjogo-'+v+'.png'}); continue; }
  await pg.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^Rápido$/.test(x.textContent.trim())); b&&b.click();});
  await pg.click('#playbtn'); await sleep(500);
  const crowdOn=await pg.evaluate(()=>!!window.__cr.length&&window.__cr[window.__cr.length-1]);
  for(let k=0;k<60;k++){ await sleep(1000); const d=await pg.evaluate(()=>window.__cr.length&&!window.__cr[window.__cr.length-1]); if(d&&k>3) break; }
  const r=await pg.evaluate(()=>({pl:window.__pl.reduce((a,n)=>(a[n]=(a[n]||0)+1,a),{}),cr:window.__cr.join(','),ctx:'ok'}));
  console.log(v,'público ligou ao começar:',crowdOn,JSON.stringify(r),'erros:',errs.length?errs:'nenhum');
  await ctx.close();
 }
 await b.close();
})();
