// v131b: de onde vem o tempo de desenho (estilos, layout, pintura, composição) durante o jogo ao vivo. Uso: node tools/v131-render.js 915x412 [cpu=4] [segundos=8]
const lib=require('./v131-lib.js'); const vp=process.argv[2]||'915x412', cpu=+(process.argv[3]||4), secs=+(process.argv[4]||8);
(async()=>{
 const {b,ctx,pg}=await lib.open(vp); await lib.speed(pg,1000); await pg.evaluate(()=>{misterLive().noadv=true;});
 const c=await ctx.newCDPSession(pg); await c.send('Emulation.setCPUThrottlingRate',{rate:cpu});
 await pg.evaluate(()=>document.querySelector('#playbtn').click()); await lib.sleep(2500);
 const ev=[]; c.on('Tracing.dataCollected',d=>ev.push(...d.value)); await c.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline',transferMode:'ReportEvents'});
 await lib.sleep(secs*1000); const done=new Promise(r=>c.once('Tracing.tracingComplete',r)); await c.send('Tracing.end'); await done;
 const tot={}; ev.forEach(e=>{ if(e.ph==='X'&&e.dur&&/^(UpdateLayoutTree|Layout|PrePaint|Paint|Layerize|Commit|RunTask|FunctionCall|FireAnimationFrame|HitTest|UpdateLayer|CompositeLayers|RasterTask|ImageDecodeTask)$/.test(e.name)) tot[e.name]=(tot[e.name]||0)+e.dur/1000; });
 console.log(vp,'cpu',cpu,Object.entries(tot).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/secs).toFixed(0)+'ms/s').join(' | ')); await b.close();
})();
