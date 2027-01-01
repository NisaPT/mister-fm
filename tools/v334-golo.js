// v334: animação de golo (testa também: v322 base). Antigo: separador Estatísticas do jogo em direto. Abre um jogo real, deixa-o correr até ao minuto pedido, abre o separador e tira capturas.
// Uso: node tools/v322-estatisticas.js [844x390] [minuto] [pasta-capturas]   (também verifica o fim do jogo)
const {chromium}=require('playwright'); const path=require('path'); const lib=require('./v131-lib.js'); const sleep=lib.sleep; const fs=require('fs'); const file='file://'+path.resolve(process.env.MISTER_HTML||'index.html');
async function abrir(vp){ const [W,H]=vp.split('x').map(Number), mob=W<900||H<500; const b=await chromium.launch(); const ctx=await b.newContext({locale:'pt-PT',viewport:{width:W,height:H},hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(), errs=[];
 await pg.route(/gstatic|googleapis/,r=>r.abort()); pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto(file); await sleep(1200); await pg.evaluate(()=>{const g=document.querySelector('[data-act=guest]'); g&&g.click();}); await sleep(800);
 for(let k=0;k<8&&!(await pg.$('[data-act=suclub]'));k++){ await pg.evaluate(()=>{const e=document.querySelector('[data-act=storyskip]')||document.querySelector('[data-act=guest]'); e&&e.click();}); await sleep(700); }
 await pg.evaluate(()=>{const c=[...document.querySelectorAll('[data-act=suclub]')].find(e=>/Guimar|Vimaranes/.test(e.textContent))||document.querySelector('[data-act=suclub]'); c.click();}); await sleep(300);
 await pg.evaluate(()=>document.querySelector('[data-act=start]').click()); await sleep(5000);
 for(let k=0;k<60&&!(await pg.$('#playbtn'));k++){ await pg.evaluate(()=>{document.querySelectorAll('.ov [data-act=closeov], .ov .pri').forEach(e=>e.click()); const sk=[...document.querySelectorAll('button')].find(x=>/^Saltar/.test(x.textContent.trim())&&x.offsetParent); if(sk){sk.click();return;} const cm=[...document.querySelectorAll('button')].find(x=>/^Começar ▶/.test(x.textContent.trim())&&x.offsetParent); if(cm){cm.click();return;} const ra=document.querySelector('[data-act=readall]'); if(ra){ra.click();} else if(/Mensagem por ler|Mensagens por ler/.test(document.body.innerText)){const m=[...document.querySelectorAll('button,[data-t]')].find(x=>/Mensagens/.test(x.textContent)&&x.offsetParent); m&&m.click();} const bs=[...document.querySelectorAll('button')].filter(e=>e.offsetParent); const jj=bs.find(x=>/Jogar jornada/.test(x.textContent)); if(jj){jj.click();return;} const bb=bs.find(x=>/Avançar dias/.test(x.textContent)); if(bb) bb.click();}); await sleep(2500); }
 if(!(await pg.$('#playbtn'))) throw new Error('sem jogo ao vivo'); return {b,pg,errs}; }
const vp=process.argv[2]||'844x390', out=process.argv[3]||'/tmp/shots334'; fs.mkdirSync(out,{recursive:true});
(async()=>{
 const {b,pg,errs}=await abrir(vp); await lib.speed(pg,400); await pg.evaluate(()=>{document.querySelector('#playbtn').click();});
 await pg.evaluate(()=>{const t=document.querySelector('[data-act=tzall]'); t&&t.click();}); await sleep(500); const vistos={}, T0=Date.now(); let n=0;
 while(Date.now()-T0<300000){ await sleep(120); const r=await lib.pump(pg);
  const i=await pg.evaluate(()=>{const e=document.querySelector('#boom'); if(!e||!e.classList.contains('go')) return null; const sc=e.querySelector('.gsc'), as=e.querySelector('.gas'); return {ag:e.classList.contains('ag'), sc:sc&&sc.textContent, as:as&&as.textContent, pe:getComputedStyle(e).pointerEvents, w:e.getBoundingClientRect().width, pw:document.querySelector('#pitchw').getBoundingClientRect().width};});
  if(i){ const k=(i.ag?'ag':'pro')+(i.as?'-as':'-sem'); if(!vistos[k]){ vistos[k]=i; await sleep(500); await pg.screenshot({path:out+'/golo-'+vp+'-'+k+'.png'}); console.log(k,JSON.stringify(i)); } }
  if(r==='done'|| (vistos['pro-as']&&vistos['pro-sem']&&vistos['ag-as'])) break; }
 await sleep(3000); console.log('ainda visivel:',await pg.evaluate(()=>document.querySelector('#boom')?.classList.contains('go')),'erros',errs.length,errs.slice(0,2).join(';')); await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
