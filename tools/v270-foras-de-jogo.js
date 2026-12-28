// v270: conta foras de jogo visíveis no jogo em direto (jogador à frente do penúltimo adversário e da bola, sem ser quem tem a bola).
// Um «caso» = mesmo jogador fora de jogo sem parar durante >= 0,5 s. Uso: node tools/v270-foras-de-jogo.js [1280x720] [velocidade ms] [segundos] [jogos]
const {chromium}=require('playwright'); const path=require('path'); const lib=require('./v131-lib.js'); const sleep=lib.sleep; const file='file://'+path.resolve(process.env.MISTER_HTML||'index.html'); const vp=process.argv[2]||'844x390', spd=+(process.argv[3]||400), secs=+(process.argv[4]||150), games=+(process.argv[5]||1);
async function abrir(vp){ const [W,H]=vp.split('x').map(Number), mob=W<900||H<500; const b=await chromium.launch(); const ctx=await b.newContext({locale:'pt-PT',viewport:{width:W,height:H},hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(), errs=[];
 await pg.route(/gstatic|googleapis/,r=>r.abort()); pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto(file); await sleep(1200); await pg.evaluate(()=>{const g=document.querySelector('[data-act=guest]'); g&&g.click();}); await sleep(800);
 for(let k=0;k<8&&!(await pg.$('[data-act=suclub]'));k++){ await pg.evaluate(()=>{const e=document.querySelector('[data-act=storyskip]')||document.querySelector('[data-act=guest]'); e&&e.click();}); await sleep(700); }
 await pg.evaluate(()=>{const c=[...document.querySelectorAll('[data-act=suclub]')].find(e=>/Guimar|Vimaranes/.test(e.textContent))||document.querySelector('[data-act=suclub]'); c.click();}); await sleep(300);
 await pg.evaluate(()=>document.querySelector('[data-act=start]').click()); await sleep(5000);
 for(let k=0;k<60&&!(await pg.$('#playbtn'));k++){ await pg.evaluate(()=>{document.querySelectorAll('.ov [data-act=closeov], .ov .pri').forEach(e=>e.click()); const sk=[...document.querySelectorAll('button')].find(x=>/^Saltar/.test(x.textContent.trim())&&x.offsetParent); if(sk){sk.click();return;} const cm=[...document.querySelectorAll('button')].find(x=>/^Começar ▶/.test(x.textContent.trim())&&x.offsetParent); if(cm){cm.click();return;} const ra=document.querySelector('[data-act=readall]'); if(ra){ra.click();} else if(/Mensagem por ler|Mensagens por ler/.test(document.body.innerText)){const m=[...document.querySelectorAll('button,[data-t]')].find(x=>/Mensagens/.test(x.textContent)&&x.offsetParent); m&&m.click();} const bs=[...document.querySelectorAll('button')].filter(e=>e.offsetParent); const jj=bs.find(x=>/Jogar jornada/.test(x.textContent)); if(jj){jj.click();return;} const bb=bs.find(x=>/Avançar dias/.test(x.textContent)); if(bb) bb.click();}); await sleep(2500); }
 if(!(await pg.$('#playbtn'))) throw new Error('sem jogo ao vivo'); return {b,pg,errs}; }
(async()=>{
 let tot={casos:0,frames:0,amostras:0,seg:0,jogos:0};
 for(let g=0;g<games;g++){
  const {b,pg,errs}=await abrir(vp); await lib.speed(pg,spd);
  await pg.evaluate((LAN)=>{ window.__LANCES=LAN; const S=window.__O={casos:0,frames:0,n:0,seg:0,since:{},last:0};
   (function f(t){ const L=misterLive(); if(L&&L.started&&!L.paused&&L.ents&&L.ball&&L.ball.team!=null&&(!L.script||window.__LANCES)&&!L.kickUntil&&!L.pen){
     const dt=S.last?Math.min(0.1,(t-S.last)/1000):0; S.last=t; S.seg+=dt;
     const own=L.ball.own, s=L.ball.team, fl=L.m&&L.m.half?1:0, pr=(ss,x)=>((ss^fl)===0?x:1-x);
     const opp=Object.values(L.ents).filter(e=>e.s!==s).map(e=>pr(s,e.x)).sort((a,b)=>b-a), line=opp[1]; const bp=pr(s,L.ball.x), lim=Math.max(line,bp)+0.005, now={};
     Object.values(L.ents).forEach(e=>{ if(e.s!==s||e.gk||e===own) return; S.n++; if(pr(s,e.x)>lim && pr(s,e.x)>0.5 && !L.pen && !(L.noOff&&performance.now()<L.noOff) && !(L.script&&L.script.kind==='co') && !(L.ball.fl&&(L.ball.fl.to===e||(L.script&&L.script.scorer===e)))){ S.frames++; now[e.id]=1; const k=(L.script?'lance':'livre')+'|ovr'+(e.ovr?1:0)+'|run'+(e.run?1:0)+'|voo'+(L.ball.fl?1:0)+'|ln'+e.ln; (S.ctx=S.ctx||{})[k]=(S.ctx[k]||0)+1; if(S.since[e.id]==null) S.since[e.id]=0; S.since[e.id]+=dt; if(S.since[e.id]>=0.5 && !e.offC){ e.offC=1; S.casos++; } } });
     Object.keys(S.since).forEach(id=>{ if(!now[id]){ delete S.since[id]; const e=L.ents[id]; if(e) e.offC=0; } });
   } else { const S=window.__O; S.last=0; S.since={}; }
   requestAnimationFrame(f); })(0); }, !!process.env.COM_LANCES);
  await pg.evaluate(()=>{misterLive().noadv=true; document.querySelector('#playbtn').click();});
  const T0=Date.now(); let done=false; while(Date.now()-T0<secs*1000){ await lib.sleep(500); if((await lib.pump(pg))==='done'){done=true;break;} }
  const r=await pg.evaluate(()=>window.__O); const min=await pg.evaluate(()=>{const M=misterLive().m; return M.min;});
  console.log('jogo',g+1,vp,'terminou',done,'minuto',min,'casos',r.casos,'frames em fora de jogo',r.frames,'de',r.n,'('+(r.frames/r.n*100).toFixed(2)+'%)','erros',errs.length); if(process.env.DIAG) console.log(JSON.stringify(r.ctx));
  tot.casos+=r.casos; tot.frames+=r.frames; tot.amostras+=r.n; tot.jogos++; await b.close();
 }
 console.log('TOTAL jogos',tot.jogos,'casos/jogo',(tot.casos/tot.jogos).toFixed(1),'% frames em fora de jogo',(tot.frames/tot.amostras*100).toFixed(2));
})();
