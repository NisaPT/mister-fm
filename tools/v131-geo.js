// v131: teste do jogo ao vivo — sobreposições (bola/bola, nome/bola, nome/nome), cobertura do campo por posição,
// coerência comentário↔posição, nomes repetidos. Uso: node tools/v131-geo.js 844x390 [velocidade ms=400] [pasta]
const lib=require('./v131-lib.js'), fs=require('fs');
const vp=process.argv[2]||'844x390', spd=+(process.argv[3]||400), out=process.argv[4]||'/tmp/v131'; fs.mkdirSync(out,{recursive:true});
(async()=>{
 const {b,pg,errs}=await lib.open(vp); await lib.speed(pg,spd);
 await pg.evaluate(()=>{
  const W=window; W.__S={n:0,ovCC:0,ovNC:0,ovNN:0,ovMax:0,worst:null,dupFrames:0,dupNames:{},zone:{},slot:{},ownHist:[],ev:[],bad:[],checked:0,nan:0,t0:performance.now()};
  const rects=el=>{const r=el.getBoundingClientRect();return r;};
  const ix=(A,B)=>({x:Math.min(A.right,B.right)-Math.max(A.left,B.left),y:Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top)});
  W.__tick=setInterval(()=>{ const L=misterLive(); if(!L||!L.ents||!L.ball) return; const S=W.__S, M=L.m, fl=M.half?1:0, now=performance.now();
   if(!L.started||L.paused) return;
   S.n++; const es=Object.values(L.ents);
   // sobreposições reais no ecrã
   const ds=[...document.querySelectorAll('#dots .dt:not(.out)')].filter(e=>!e.getAnimations({subtree:true}).some(a=>a.effect&&a.effect.getComputedTiming().progress<1&&(a.animationName==='dnew'||a.animationName==='dnew2'||a.animationName==='hl'))).map(e=>({id:+e.dataset.id,c:rects(e.querySelector('.dr')),n:(getComputedStyle(e.querySelector('.dn')).opacity>0.5?rects(e.querySelector('.dn')):{left:-99,right:-99,top:-99,bottom:-99,width:0,height:0}),t:e.querySelector('.dn').textContent}));
   let cc=0,nc=0,nn=0,grave=0; const ar=r=>Math.max(1,r.width*r.height);
   for(let a=0;a<ds.length;a++)for(let c=0;c<ds.length;c++){ if(a===c) continue;
     if(a<c){const i=ix(ds[a].c,ds[c].c); if(i.x>3&&i.y>3) {cc++;grave++;} const j=ix(ds[a].n,ds[c].n); if(j.x>3&&j.y>3){ nn++; if(j.x*j.y>0.3*Math.min(ar(ds[a].n),ar(ds[c].n))) grave++; }}
     const k=ix(ds[a].n,ds[c].c); if(k.x>3&&k.y>3){ nc++; if(k.x*k.y>0.25*ar(ds[c].c)) grave++; } }
   const cx=L.script?'lance':L.kickUntil?'recomeço':L.pen?'penálti':'jogo livre'; S.ctxN=S.ctxN||{}; S.ctxG=S.ctxG||{}; S.ctxN[cx]=(S.ctxN[cx]||0)+1; if(grave) S.ctxG[cx]=(S.ctxG[cx]||0)+1; if(grave>=3&&(S.snaps=(S.snaps||0))<8&&!W.__snap){S.snaps++;W.__snap=1;} S.grave=(S.grave||0)+(grave?1:0); S.graveSum=(S.graveSum||0)+grave;
   S.ovCC+=cc;S.ovNC+=nc;S.ovNN+=nn; const tot=cc+nc+nn; if(tot>S.ovMax){S.ovMax=tot;} if(tot>0) S.framesWithOv=(S.framesWithOv||0)+1;
   // nomes repetidos no campo
   const cnt={}; ds.forEach(d=>cnt[d.t]=(cnt[d.t]||0)+1); const dup=Object.keys(cnt).filter(k=>cnt[k]>1); if(dup.length){S.dupFrames++; dup.forEach(k=>S.dupNames[k]=1);}
   // cobertura: zona 10x5 absoluta e por posição (avanço do ponto de vista da equipa)
   es.forEach(e=>{ if(!isFinite(e.x)||!isFinite(e.y)){S.nan++;return;} const pr=((e.s^fl)===0)?e.x:1-e.x;
     const key=e.s+':'+e.slot; const q=S.slot[key]||(S.slot[key]={n:0,pgMin:9,pgMax:-1,yMin:9,yMax:-1,name:e.p.ln,gx:{},gy:{}});
     q.n++;q.pgMin=Math.min(q.pgMin,pr);q.pgMax=Math.max(q.pgMax,pr);q.yMin=Math.min(q.yMin,e.y);q.yMax=Math.max(q.yMax,e.y);
     q.gx[Math.min(9,Math.floor(pr*10))]=1; q.gy[Math.min(4,Math.floor(e.y*5))]=1;
     if(!e.gk){const z=Math.min(9,Math.floor(e.x*10))+','+Math.min(4,Math.floor(e.y*5)); S.zone[z]=(S.zone[z]||0)+1;} });
   { const sc=L.script; S.sc=S.sc||{cur:null,list:[]}; if(sc&&S.sc.cur!==sc){ S.sc.cur=sc; S.sc.rec={id:sc.scorer.id,n:sc.scorer.p.ln,out:sc.out,len:sc.steps.length,own:false,t0:now,min:M.min,bk:(document.querySelector('#bx')||{}).textContent,seen:[]}; S.sc.list.push(S.sc.rec); }
     if(sc&&S.sc.rec){ S.sc.rec.i=sc.i; S.sc.rec.tot=+sc.total.toFixed(1);  { const o2=L.ball.own?L.ball.own.p.ln:(L.ball.fl?'voo':'solta'); if(S.sc.rec.seen[S.sc.rec.seen.length-1]!==o2) S.sc.rec.seen.push(o2); } S.sc.rec.alive=!!L.ents[sc.scorer.id]; S.sc.rec.pausedSeen=S.sc.rec.pausedSeen||0; }
     if(!sc) S.sc.cur=null; }
   // histórico de posse para coerência
   const o=L.ball.own; S.ownHist.push({t:now,own:o?o.id:null,bx:L.ball.x,by:L.ball.y,fl:!!L.ball.fl}); S.ownHist.length=0;
   // eventos mostrados
   const shown=L.shown||0; S.seen=S.seen||0;
   while(S.seen<shown){ const e=M.log[S.seen++]; if(!e) break; const ent=e.p!=null?L.ents[e.p]:null, entq=e.q!=null?L.ents[e.q]:null;
     const rec={m:e.m,k:e.k,h:e.h,t:e.t,p:e.p,q:e.q,s:e.s,pn:ent?ent.p.ln:null,qn:entq?entq.p.ln:null,hist:null,pos:ent?{x:ent.x,y:ent.y}:null,ball:{x:L.ball.x,y:L.ball.y},now,script:!!L.script};
     S.ev.push(rec); }
  },100);
  S0=W.__S; S0.all=[]; (function ow(){ const L=misterLive(); if(L&&L.ball&&L.started&&!L.paused){ const id=L.ball.own?L.ball.own.id:null; if(S0.lastOwn!==id){ S0.lastOwn=id; S0.all.push({t:performance.now(),own:id}); } } requestAnimationFrame(ow); })();
  W.__ft=[]; let last=performance.now(); (function f(t){ W.__ft.push(t-last); last=t; requestAnimationFrame(f); })(last);
 });
 await pg.evaluate(()=>{const p=document.querySelector('#playbtn'); p&&p.click();});
 let ss=0; const T0=Date.now();
 for(let i=0;i<4000;i++){
  await lib.sleep(300); const st=await lib.pump(pg); if(st==='done') break; if(Date.now()-T0>(+process.env.MAXMS||900000)) break;
  if(await pg.evaluate(()=>{const v=window.__snap;window.__snap=0;return v})){ await pg.screenshot({path:`${out}/ov_${vp}_${Date.now()%100000}.png`}); }
  if(i%120===40&&ss<4){ ss++; await pg.screenshot({path:`${out}/geo_${vp}_s${spd}_${ss}.png`}); }
 }
 await pg.screenshot({path:`${out}/geo_${vp}_s${spd}_fim.png`});
 const res=await pg.evaluate(()=>{ clearInterval(__tick); const S=__S, L=misterLive(); const ft=__ft.slice(5).sort((a,b)=>a-b); const P=q=>ft[Math.min(ft.length-1,Math.floor(ft.length*q))];
   const ev=S.ev.map(e=>{ const ownedBy=id=>S.all.some(x=>x.t>e.now-14000&&x.t<e.now+(e.k==='ch'?12000:1500)&&x.own===id); const r={m:e.m,k:e.k,h:e.h,t:e.t,pn:e.pn,qn:e.qn,s:e.s,script:e.script};
     r.nameInText=e.pn?e.t.indexOf(e.pn)>=0||e.t.indexOf(e.pn.slice(0,7))>=0:null;
     if(e.k==='g'||e.k==='ms'||e.k==='ch') r.shooterHadBall=e.p!=null?ownedBy(e.p):null;
     if(e.k==='sv') r.shooterHadBall=e.q!=null?ownedBy(e.q):null;
     if(e.k==='g'&&e.q!=null) r.assistHadBall=ownedBy(e.q); r.seq=[...new Set(S.all.filter(x=>x.t>=e.now-1000&&x.t<e.now+(e.k==='ch'?12000:500)).map(x=>x.own))].map(id=>id==null?'-':(L.ents[id]?L.ents[id].p.ln:id)).join(','); r.pid=e.p;
     return r; });
   return {frames:ft.length,p50:P(.5),p95:P(.95),p99:P(.99),max:ft[ft.length-1],over33:ft.filter(x=>x>33.4).length,over50:ft.filter(x=>x>50).length,S:{n:S.n,ovCC:S.ovCC,ovNC:S.ovNC,ovNN:S.ovNN,ovMax:S.ovMax,framesWithOv:S.framesWithOv||0,grave:S.grave||0,ctxN:S.ctxN,ctxG:S.ctxG,graveSum:S.graveSum||0,dupFrames:S.dupFrames,dupNames:Object.keys(S.dupNames),nan:S.nan,zone:S.zone,slot:Object.fromEntries(Object.entries(S.slot).map(([k,q])=>[k,{n:q.n,name:q.name,pg:[+q.pgMin.toFixed(2),+q.pgMax.toFixed(2)],y:[+q.yMin.toFixed(2),+q.yMax.toFixed(2)],gx:Object.keys(q.gx).length,gy:Object.keys(q.gy).length}]))},scripts:S.sc?S.sc.list:[],ev,score:L.m.log.filter(x=>x.k==='g').length}; });
 res.errs=errs; fs.writeFileSync(`${out}/geo_${vp}_s${spd}.json`,JSON.stringify(res,null,1));
 const s=res.S; console.log(vp,spd,'amostras',s.n,'sobrep(bola/bola, nome/bola, nome/nome) por amostra',(s.ovCC/s.n).toFixed(3),(s.ovNC/s.n).toFixed(3),(s.ovNN/s.n).toFixed(3),'amostras com sobreposição',s.framesWithOv,'GRAVES',s.grave,JSON.stringify(s.ctxG),'de',JSON.stringify(s.ctxN),'max',s.ovMax,'nomes repetidos em',s.dupFrames,s.dupNames,'errs',errs.length);
 await b.close();
})();
