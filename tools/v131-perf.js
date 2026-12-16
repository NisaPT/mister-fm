// v131: fluidez do jogo ao vivo — tempo entre imagens (p50/p95/p99), imagens > 33 ms/50 ms/100 ms e tarefas longas (>50 ms),
// com CPU limitado (telemóvel de gama baixa simulado). Uso: node tools/v131-perf.js 844x390 [velocidade ms] [cpu=4] [segundos=45]
const lib=require('./v131-lib.js'); const vp=process.argv[2]||'844x390', spd=+(process.argv[3]||1000), cpu=+(process.argv[4]||1), secs=+(process.argv[5]||45);
(async()=>{
 const {b,ctx,pg,errs}=await lib.open(vp); await lib.speed(pg,spd);
 const cdp=await ctx.newCDPSession(pg); if(cpu>1) await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
 await pg.evaluate(()=>{ window.__ft=[]; window.__lt=[]; window.__run=false; window.__t0=performance.now(); let last=performance.now(); (function f(t){ if(window.__run&&!misterLive().paused) window.__ft.push(t-last); last=t; requestAnimationFrame(f); })(last);
   try{ new PerformanceObserver(l=>{ if(window.__run) l.getEntries().forEach(e=>{window.__lt.push(e.duration); const L=misterLive(); (window.__ltd=window.__ltd||[]).push({at:Math.round(e.startTime-window.__t0),d:Math.round(e.duration),min:L.m.min,sc:!!L.script,kick:!!L.kickUntil,paused:L.paused});}); }).observe({entryTypes:['longtask']}); }catch(e){} });
 await pg.evaluate(()=>{const p=document.querySelector('#playbtn'); p&&p.click();}); await lib.sleep(2000);
 await pg.evaluate(()=>{window.__run=true;}); const T0=Date.now();
 while(Date.now()-T0<secs*1000){ await lib.sleep(500); const st=await lib.pump(pg); if(st==='done') break; }
 const r=await pg.evaluate(()=>{ const ft=__ft.slice(3).sort((a,b)=>a-b), P=q=>ft[Math.min(ft.length-1,Math.floor(ft.length*q))]; return {n:ft.length,p50:P(.5),p95:P(.95),p99:P(.99),max:ft[ft.length-1],o33:ft.filter(x=>x>33.4).length,o50:ft.filter(x=>x>50).length,o100:ft.filter(x=>x>100).length,lt:__lt.length,ltMax:Math.max(0,...__lt),ltSum:__lt.reduce((a,b)=>a+b,0)}; });
 console.log(JSON.stringify(await pg.evaluate(()=>window.__ltd))); const f=x=>+x.toFixed(1); console.log(JSON.stringify({vp,vel:spd,cpu,frames:r.n,p50:f(r.p50),p95:f(r.p95),p99:f(r.p99),max:f(r.max),'>33ms':r.o33,'>50ms':r.o50,'>100ms':r.o100,tarefasLongas:r.lt,maiorTarefa:f(r.ltMax),errs:errs.length}));
 await b.close();
})();
