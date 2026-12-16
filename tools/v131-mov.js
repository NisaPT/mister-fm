// v131c: qualidade do movimento por imagem — saltos (teletransportes), inversões de direção, arranca-pára e velocidade, por linha e por tipo de momento.
// Uso: node tools/v131-mov.js 915x412 [velocidade ms] [segundos]
const lib=require('./v131-lib.js'); const vp=process.argv[2]||'915x412', spd=+(process.argv[3]||1000), secs=+(process.argv[4]||60);
(async()=>{
 const {b,pg}=await lib.open(vp); await lib.speed(pg,spd);
 await pg.evaluate(()=>{ const S=window.__M={n:0,jump:[],rev:0,revN:0,ss:0,ssN:0,spd:[],ctx:{},prev:{},pv:{}};
  (function f(t){ const L=misterLive(); if(L&&L.started&&!L.paused&&L.ents&&L.psz){ const W=L.psz.w,H=L.psz.h; const cx=L.script?'lance':L.kickUntil?'recomeço':'livre'; const C=S.ctx[cx]=S.ctx[cx]||{n:0,rev:0,ss:0,jump:0,sp:0};
    Object.values(L.ents).forEach(e=>{ if(e.gk) return; const p=S.prev[e.id]; if(p){ const dx=(e.x-p[0])*W,dy=(e.y-p[1])*H,d=Math.hypot(dx,dy); C.n++; C.sp+=d; if(d>40){C.jump++; S.jump.push([cx,Math.round(d),e.ln]);}
      const v=S.pv[e.id]; if(v){ const sp0=Math.hypot(v[0],v[1]); if(d>0.8&&sp0>0.8){ const cos=(dx*v[0]+dy*v[1])/(d*sp0); if(cos<-0.3){C.rev++;} } if(sp0>1.5&&d<sp0*0.3) C.ss++; } S.pv[e.id]=[dx,dy]; } S.prev[e.id]=[e.x,e.y]; }); }
   requestAnimationFrame(f); })(0); });
 await pg.evaluate(()=>{misterLive().noadv=true; document.querySelector('#playbtn').click();});
 const T0=Date.now(); while(Date.now()-T0<secs*1000){ await lib.sleep(500); if((await lib.pump(pg))==='done') break; }
 const r=await pg.evaluate(()=>{const S=__M; return {ctx:S.ctx,jumps:S.jump.slice(0,12),nj:S.jump.length}}); 
 Object.entries(r.ctx).forEach(([k,c])=>console.log(vp,spd,k,'amostras',c.n,'px/imagem',(c.sp/c.n).toFixed(2),'inversões/1000',(c.rev/c.n*1000).toFixed(1),'arranca-pára/1000',(c.ss/c.n*1000).toFixed(1),'saltos>40px',c.jump)); console.log('saltos',JSON.stringify(r.jumps)); await b.close();
})();
