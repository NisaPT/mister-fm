// v131: injeta lances de cada tipo no jogo ao vivo e verifica se quem o comentário diz que remata tem mesmo a bola, e se a jogada acaba no tempo certo.
// Uso: node tools/v131-lances.js 844x390 [repetições=4]
const lib=require('./v131-lib.js'); const vp=process.argv[2]||'844x390', N=+(process.argv[3]||4);
const KINDS=[['Canto. A bola sobra para {p}...','g','GOLO! {p} encosta para o fundo da baliza!','co'],['Penálti para o clube! {p} dirige-se à marca...','sv','Penálti defendido!','pen'],['Livre direto perigoso. {p} prepara-se...','ms','O livre de {p} passa por cima da barra.','fk'],['Contra-ataque rápido! {p} corre para a baliza...','ms','Ao poste!!','ca'],['Cruzamento para a área. {p} sobe mais alto...','g','GOLO! {p} cabeceia para o fundo da baliza!','hd'],['Cruzamento para a área. {p} sobe mais alto...','sv','{p} cabeceia mas o GR defende.','hd'],['{p} remata de fora da área...','ms','Cortado em cima da linha!','lg'],['{p} tabela e entra na área...','sv','Defesa!','tb']];
(async()=>{
 const {b,pg,errs}=await lib.open(vp); await lib.speed(pg,400);
 await pg.evaluate(()=>{const p=document.querySelector('#playbtn'); p&&p.click();}); await lib.sleep(3000);
 const res=[];
 for(let rep=0;rep<N;rep++) for(let li=0;li<KINDS.length;li++){ const [a,k,o,h]=KINDS[li];
   for(let w=0;w<200;w++){ const st=await lib.pump(pg); const busy=await pg.evaluate(()=>{const L=misterLive(); return !!(L.script||L.kickUntil)}); if(!busy) break; await lib.sleep(200); }
   await lib.pump(pg);
   const ok=await pg.evaluate(([a,k,o,h,li])=>{ const L=misterLive(),M=L.m; if(M.done||L.paused) return false; const s=li%2; const cands=Object.values(L.ents).filter(e=>e.s===s&&!e.gk); const sh=cands[Math.floor(Math.random()*cands.length)]; const kp=Object.values(L.ents).filter(e=>e.s===1-s&&e.gk)[0]; const n=sh.p.ln;
     window.__T={sh:sh.id,s,own:false,maxI:0,len:0,end:null,t0:performance.now(),pg:0,k:h+'/'+k};
     if(window.__tt) clearInterval(window.__tt);
     window.__tt=setInterval(()=>{const L=misterLive(),T=window.__T; if(T.end!=null) return; const sc=L.script; if(sc){T.len=sc.steps.length;T.maxI=Math.max(T.maxI,sc.i);T.total=sc.total; if(L.ball.own&&L.ball.own.id===T.sh) {T.own=true; T.pg=((L.ball.own.s^(M.half?1:0))===0)?L.ball.own.x:1-L.ball.own.x;}} else if(T.started) T.end=performance.now()-T.t0; if(sc) T.started=true;},40);
     M.log.push({m:M.min,t:a.replace('{p}',n),c:'',s:s,k:'ch',p:sh.id,h:h}); M.log.push({m:M.min,t:o.replace('{p}',n),c:k,s:k==='sv'?1-s:s,k:k,p:k==='sv'?kp.id:sh.id,q:k==='sv'?sh.id:undefined}); M.min--; return true; },[a,k,o,h,li]);
   if(!ok) continue;
   for(let w=0;w<150;w++){ await lib.sleep(300); await lib.pump(pg); const e=await pg.evaluate(()=>window.__T.end); if(e!=null) break; }
   res.push(await pg.evaluate(()=>window.__T));
 }
 const sum={}; res.forEach(r=>{const x=sum[r.k]=sum[r.k]||{n:0,own:0,timeout:0,t:[],steps:[]}; x.n++; if(r.own)x.own++; if(r.total>=25.5||r.maxI<r.len-1)x.timeout++; x.t.push(+(r.end/1000).toFixed(1)); x.steps.push(r.maxI+'/'+r.len);});
 console.log(vp,JSON.stringify(sum,null,0)); console.log('errs',errs); await b.close();
})();
