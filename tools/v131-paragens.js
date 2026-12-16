// v131b: mede paragens do jogo ao vivo (segundos seguidos sem a bola nem os jogadores se mexerem) e o avanço máximo de cada equipa.
// Uso: node tools/v131-paragens.js 844x390 [velocidade ms] [cpu]
const lib=require('./v131-lib.js'); const vp=process.argv[2]||'844x390', spd=+(process.argv[3]||1000), cpu=+(process.argv[4]||1);
(async()=>{
 const {b,ctx,pg}=await lib.open(vp); await lib.speed(pg,spd);
 if(cpu>1){ const c=await ctx.newCDPSession(pg); await c.send('Emulation.setCPUThrottlingRate',{rate:cpu}); }
 await pg.evaluate(()=>{ const S=window.__P={ln:{1:[],2:[],3:[],4:[]},sp:{1:[0,0],2:[0,0],3:[0,0],4:[0,0]},prev:{},st:[],cur:null,maxPg:[[],[]],last:null,pgAll:[[],[]]};
  setInterval(()=>{ const L=misterLive(); if(!L||!L.started||L.paused||!L.ents) return; const M=L.m,fl=M.half?1:0,now=performance.now();
   const es=Object.values(L.ents); const cur=es.map(e=>[e.x,e.y]).concat([[L.ball.x,L.ball.y]]); let mv=1; if(S.last&&S.last.length===cur.length){ mv=0; cur.forEach((c,i)=>{mv+=Math.abs(c[0]-S.last[i][0])+Math.abs(c[1]-S.last[i][1]);}); mv*=1000; } S.last=cur; const clock=L.vt;
   const still=mv<4&&!(S.lc!=null&&clock-S.lc>0.002); S.lc=clock;
   if(still){ if(!S.cur) S.cur={bk:((document.querySelector('#bx')||{}).textContent||'').slice(0,32),own:!!L.ball.own,fl:!!L.ball.fl,t0:now,min:M.min,sc:!!L.script,i:L.script?L.script.i:null,kick:!!L.kickUntil}; } else if(S.cur){ const d=now-S.cur.t0; if(d>1200){S.cur.d=Math.round(d);S.st.push(S.cur);} S.cur=null; }
   es.forEach(e=>{ if(e.gk) return; const pr=((e.s^fl)===0)?e.x:1-e.x; S.ln[e.ln].push(pr); const q=S.prev[e.id]; if(q){ const v=Math.hypot(e.x-q[0],(e.y-q[1])*0.55); S.sp[e.ln][1]++; if(v<0.0015) S.sp[e.ln][0]++; } S.prev[e.id]=[e.x,e.y]; });
   [0,1].forEach(s=>{ const pr=es.filter(e=>e.s===s&&!e.gk).map(e=>((e.s^fl)===0)?e.x:1-e.x); S.pgAll[s].push(Math.max(...pr)); });
  },100); });
 await pg.evaluate(()=>{misterLive().noadv=true; document.querySelector('#playbtn').click();});
 const T0=Date.now(); while(Date.now()-T0<150000){ await lib.sleep(500); if((await lib.pump(pg))==='done') break; }
 const r=await pg.evaluate(()=>{const S=__P; const q=a=>{const s=a.slice().sort((x,y)=>x-y);return [0.5,0.9,0.99].map(p=>+s[Math.floor(s.length*p)].toFixed(2))}; const qq=a=>{const t=a.slice().sort((x,y)=>x-y);return [0.1,0.5,0.9,0.98].map(p=>+t[Math.floor(t.length*p)].toFixed(2))}; return {linhas:Object.fromEntries([1,2,3,4].map(l=>[l,{progP10_50_90_98:qq(S.ln[l]),paradoPct:Math.round(100*S.sp[l][0]/Math.max(1,S.sp[l][1]))}])),paragens:S.st,avancoMaxP50P90P99:[q(S.pgAll[0]),q(S.pgAll[1])]};});
 console.log(JSON.stringify(r.linhas)); console.log(vp,spd,'paragens>1,2s:',r.paragens.length,JSON.stringify(r.paragens.map(x=>x.d+'ms '+x.bk+' own'+(x.own?1:0)+' voo'+(x.fl?1:0)+' min'+x.min+(x.sc?' lance'+x.i:'')+(x.kick?' recomeço':''))),'\navanço do jogador mais adiantado (p50,p90,p99) casa/fora',JSON.stringify(r.avancoMaxP50P90P99));
 await b.close();
})();
