// v79: jogo em direto completo — GR sempre na baliza, ninguém mais na pequena área, jogadores chegam à área adversária,
// lances narrados animados no sítio certo, sobreposições de nomes. Uso: node tools/v79-jogo.js [index.html] [390x844,844x390,1280x800] [pasta]
const {chromium}=require('playwright');
require('./_land'); const path=require('path');
const file='file://'+path.resolve(process.argv[2]||'index.html'); const vps=(process.argv[3]||'390x844,844x390,1280x800').split(','); const out=process.argv[4]||'/tmp/shots';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch();
 for(const v of vps){ const [W,H]=v.split('x').map(Number); const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto(file); await sleep(800);
  await pg.evaluate(()=>{document.querySelector("[data-act=newgame]").click()}); await sleep(300);
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});});
  await pg.click('text=Começar a minha vez'); await sleep(400);
  for(let k=0;k<80 && !(await pg.$('#playbtn'));k++){
    await pg.evaluate(()=>{document.querySelectorAll('.ov').forEach(e=>e.remove()); const b=document.querySelector('[data-act=endturn]'); if(b&&/Jogar|Concluir|Avançar/.test(b.textContent)) b.click(); else {const a=document.querySelector('#autobtn'); a&&!a.disabled&&!/Parar/.test(a.textContent)&&a.click();} const t=document.querySelector('#toasts button'); t&&t.click(); const r=document.querySelector('[data-act=readall]'); r&&r.click(); const bt=document.querySelector('[data-act=beginturn]'); bt&&bt.click();});
    await sleep(700);
  }
  if(!(await pg.$('#playbtn'))){ console.log(v,'SEM JOGO'); await pg.screenshot({path:`${out}/v79_${v}_semjogo.png`}); continue; }
  await pg.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^Rápido$/.test(x.textContent.trim())); b&&b.click(); window.__noadv=1; const a=document.querySelector('[data-act=advtog]'); a&&a.click(); const p=document.querySelector('#playbtn'); p&&p.click();});
  if(process.env.LANCES){ // injeta lances no comentário e filma cada um (um ficheiro por lance)
    const L0=[['Canto. A bola sobra para {p}...','g','GOLO! {p} encosta para o fundo da baliza!'],['Penálti para o clube! {p} dirige-se à marca...','sv','Penálti defendido!','pen'],['Livre direto perigoso. {p} prepara-se...','ms','O livre de {p} passa por cima da barra.','fk'],['Contra-ataque rápido! {p} corre para a baliza...','ms','Ao poste!!'],['Cruzamento para a área. {p} sobe mais alto...','g','GOLO! {p} cabeceia para o fundo da baliza!','hd'],['{p} remata de fora da área...','ms','Cortado em cima da linha!']];
    await sleep(4000);
    for(let li=0;li<L0.length;li++){ const [a,k,o,h]=L0[li];
      for(let w=0;w<40;w++){ const busy=await pg.evaluate(()=>{const L=misterLive(); return !!(L.script||L.kickUntil||L.paused)}); if(!busy) break; await pg.evaluate(()=>{const p=document.querySelector('#playbtn'); p&&/Retomar/.test(p.textContent)&&p.click()}); await sleep(300); }
      await pg.evaluate(([a,k,o,h,li])=>{const L=misterLive(),M=L.m,s=li%2; const sh=Object.values(L.ents).filter(e=>e.s===s&&e.ln>=3)[0]||Object.values(L.ents).filter(e=>e.s===s&&!e.gk)[0]; const kp=Object.values(L.ents).filter(e=>e.s===1-s&&e.gk)[0]; const n=sh.p.ln;
        M.log.push({m:M.min,t:a.replace('{p}',n),c:'',s:s,k:'ch',p:sh.id,h:h}); M.log.push({m:M.min,t:o.replace('{p}',n),c:k,s:k==='sv'?1-s:s,k:k,p:k==='sv'?kp.id:sh.id,q:k==='sv'?sh.id:undefined}); M.min--; },[a,k,o,h,li]);
      const fr=[]; for(let f=0;f<12;f++){ await sleep(f?550:250); fr.push(await pg.screenshot({clip:await pg.evaluate(()=>{const r=document.querySelector('.mxl').getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height}})})); }
      require('fs').mkdirSync(out,{recursive:true}); fr.forEach((bf,f)=>require('fs').writeFileSync(`${out}/lance${li}_${String(f).padStart(2,'0')}.png`,bf));
    }
    console.log(v,'lances filmados; errs',errs); await ctx.close(); continue;
  }
  const st={n:0,nan:0,gkOut:0,inSix:0,maxPg:[0,0],inBox:[0,0],ov:0,ovMax:0,scripts:{},shots:[],kinds:{}};
  let lastSc=null, shot=0;
  for(let i=0;i<900;i++){
    await sleep(200);
    const r=await pg.evaluate(()=>{
      const L=window.misterLive&&window.misterLive(); if(!L||!L.ents) return {end:!document.querySelector('#dots')};
      const M=L.m, fl=M.half?1:0, pr=(s,x)=>(s^fl)===0?x:1-x; const es=Object.values(L.ents);
      const o={min:M.min,done:M.done,paused:L.paused,ht:!!M.half,nan:0,gkOut:0,inSix:0,pg:[0,0],box:[0,0],sc:L.script?{k:L.script.out,side:L.script.side,i:L.script.i}:null,ball:[L.ball.x,L.ball.y]};
      es.forEach(e=>{ if(!isFinite(e.x)||!isFinite(e.y)) o.nan++; const p=pr(e.s,e.x);
        if(e.gk){ if(p>0.165||e.y<0.2||e.y>0.83) o.gkOut++; }
        else { if((p<0.058||p>0.942)&&Math.abs(e.y-0.517)<0.135) o.inSix++; o.pg[e.s]=Math.max(o.pg[e.s],p); if(p>0.84&&Math.abs(e.y-0.517)<0.29) o.box[e.s]++; } });
      const ds=[...document.querySelectorAll('#dots .dt')].map(e=>[e.querySelector('.dr').getBoundingClientRect(),e.querySelector('.dn').getBoundingClientRect()]); let n=0;
      for(let a=0;a<ds.length;a++)for(let c=0;c<ds.length;c++){ if(a===c) continue; const A=ds[a][1],B=ds[c][0]; const ix=Math.min(A.right,B.right)-Math.max(A.left,B.left), iy=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top); if(ix>4&&iy>3)n++; const A2=ds[a][1],B2=ds[c][1]; if(a<c){const jx=Math.min(A2.right,B2.right)-Math.max(A2.left,B2.left), jy=Math.min(A2.bottom,B2.bottom)-Math.max(A2.top,B2.top); if(jx>6&&jy>4)n++;} }
      o.ov=n; o.shots=(L.shots||[]).slice(); o.crosses=L.crosses||0; o.bk=document.querySelector('#bx')?.textContent; return o; });
    if(r.end) break; st.shotsL=r.shots; st.crosses=r.crosses;
    st.n++; st.nan+=r.nan?1:0; st.gkOut+=r.gkOut?1:0; st.inSix+=r.inSix?1:0; st.ov+=r.ov; st.ovMax=Math.max(st.ovMax,r.ov);
    [0,1].forEach(s=>{st.maxPg[s]=Math.max(st.maxPg[s],r.pg[s]); if(r.box[s]) st.inBox[s]++;});
    if(r.gkOut&&!st.gkShot){st.gkShot=1; await pg.screenshot({path:`${out}/v79_${v}_gkout.png`});}
    if(r.sc&&!lastSc){ st.kinds[r.bk]=1; if(process.env.FILM&&new RegExp(process.env.FILM).test(r.bk)&&!st.film){ st.film=1; for(let f=0;f<14;f++){ await pg.screenshot({path:`${out}/v79_${v}_film${String(f).padStart(2,'0')}.png`}); await sleep(450);} } if(shot<3 && i>10){ shot++; await sleep(900); await pg.screenshot({path:`${out}/v79_${v}_lance${shot}.png`}); } }
    lastSc=r.sc;
    if(i%60===30) await pg.screenshot({path:`${out}/v79_${v}_t${i}.png`});
    if(r.paused && !r.done){ await pg.evaluate(()=>{document.querySelectorAll('.advpop [data-act=advno]').forEach(b=>b.click()); const p=document.querySelector('#playbtn'); p&&/Retomar|Começar|2\./.test(p.textContent)&&p.click();}); }
    if(r.done){ await pg.screenshot({path:`${out}/v79_${v}_final.png`}); break; }
  }
  console.log(v, JSON.stringify({amostras:st.n,NaN:st.nan,GRforaDaArea:st.gkOut,outroNaPequenaArea:st.inSix,avancoMax:st.maxPg.map(x=>x.toFixed(2)),amostrasComJogadoresNaArea:st.inBox,sobreposicoesMedia:(st.ov/Math.max(1,st.n)).toFixed(2),sobreposicoesMax:st.ovMax,lances:Object.keys(st.kinds).length,cruzamentos:st.crosses,remates:(st.shotsL||[]).length,avancoMinRemate:Math.min(...(st.shotsL||[]).map(x=>x.pg)),remates:(st.shotsL||[]).map(x=>x.k+':'+x.pg).join(' ')}));
  console.log(v,'lances:',Object.keys(st.kinds).slice(0,12).join(' || '));
  console.log(v,'errs',errs); await ctx.close(); }
 await b.close();
})();
