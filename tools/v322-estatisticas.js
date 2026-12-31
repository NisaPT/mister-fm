// v322: separador Estatísticas do jogo em direto. Abre um jogo real, deixa-o correr até ao minuto pedido, abre o separador e tira capturas.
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
const vp=process.argv[2]||'844x390', alvo=+(process.argv[3]||60), out=process.argv[4]||'/tmp/shots322'; fs.mkdirSync(out,{recursive:true});
(async()=>{
 const {b,pg,errs}=await abrir(vp); await lib.speed(pg,400); await pg.evaluate(()=>{document.querySelector('#playbtn').click();});
 const T0=Date.now(); while(Date.now()-T0<240000){ await sleep(400); const r=await lib.pump(pg); const min=await pg.evaluate(()=>window.misterLive().m.min); if(r==='done'||min>=alvo) break; }
 await pg.evaluate(()=>{document.querySelectorAll('.ov').forEach(e=>e.remove()); window.misterLive().paused=true; document.querySelector('[data-t=st]').click();}); await sleep(500);
 const info=await pg.evaluate(()=>{ const w=document.querySelector('#stw'), p=document.querySelector('.mxs').getBoundingClientRect(), W=innerWidth, H=innerHeight; const ov=[...document.querySelectorAll('.mxs *')].filter(e=>{const r=e.getBoundingClientRect(); return r.width&&r.right>p.right+1}).length;
   return { linhas:w.querySelectorAll('.str').length, resumo:w.querySelectorAll('.stsum .sx').length, scrollW:w.scrollWidth, clientW:w.clientWidth, painel:[Math.round(p.width),Math.round(p.height)], janela:[W,H], transbordo:ov, texto:w.innerText.slice(0,220).replace(/\n/g,' | ') }; });
 console.log(vp,'minuto',alvo,JSON.stringify(info)); await pg.screenshot({path:out+'/est-'+vp+'-a.png'});
 await pg.evaluate(()=>{ document.querySelector('.mxs').scrollTop=0; document.querySelector('#p-st').scrollTop=9999; }); await sleep(200); await pg.screenshot({path:out+'/est-'+vp+'-b.png'});
 // fim do jogo
 await pg.evaluate(()=>{window.misterLive().paused=false;}); const T1=Date.now(); while(Date.now()-T1<240000){ await sleep(400); if((await lib.pump(pg))==='done') break; }
 await sleep(500); await pg.evaluate(()=>{ const L=window.misterLive(); if(L){ document.querySelector('[data-t=st]')&&document.querySelector('[data-t=st]').click(); } }); await sleep(400);
 const fim=await pg.evaluate(()=>{ const L=window.misterLive(); if(!L) return 'sem live'; const M=L.m, w=document.querySelector('#stw'); return { done:M.done, placar:M.score.join('-'), xg:M.stats.xg.map(x=>+x.toFixed(2)), gols:[...w.querySelectorAll('.str .hi')].reduce((a,e)=>a+(+e.textContent||0),0), linhas:w.querySelectorAll('.str').length }; });
 console.log('fim',JSON.stringify(fim),'erros',errs.length, errs.slice(0,2).join(' ; ')); await pg.screenshot({path:out+'/est-'+vp+'-fim.png'}); await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
