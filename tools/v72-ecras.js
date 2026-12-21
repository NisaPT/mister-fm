// v72: Painel (grelha), filtros/ordem/scroll guardados, Substituições no jogo, ecrãs do jogo e animações de jogadores
// Uso: node tools/v72-ecras.js [index.html] [tel,hor,pc]   (capturas em /tmp/shots; LG=POR6 CL=Aguiar para outro clube)
const fs=require('fs'), os=require('os'), path=require('path');
const src=process.argv[2]||'/home/claude/fm/index.html', vps=(process.argv[3]||'tel,hor,pc').split(',');
// o teste precisa do estado da interface (U): cópia temporária com window.__U
const file=path.join(os.tmpdir(),'mister-v72-teste.html'); fs.writeFileSync(file, fs.readFileSync(src,'utf8').replace('var U = {','var U = window.__U = {'));
fs.mkdirSync('/tmp/shots',{recursive:true});
const H=(()=>{const module={exports:null};
// harness: node h.js file out vps weeks "js-to-run-per-vp"
const {chromium}=require('playwright');
require('./_land');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
module.exports=async function(file,vps,weeks,fn){
 const b=await chromium.launch();
 for(const t of vps){ const [tag,W,H]={tel:['tel',390,844],hor:['hor',844,390],pc:['pc',1280,800]}[t]; const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file://'+file); await sleep(600);
  await pg.click('[data-act=newgame]'); await sleep(300);
  await pg.click('[data-act=setn][data-n="1"]');
  await pg.selectOption('[data-i="0"][data-f="lg"]',process.env.LG||'POR1'); await sleep(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>new RegExp(process.env.CL||'Guimar').test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});});
  await pg.click('text=Começar a minha vez'); await sleep(500);
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  if(weeks) await pg.evaluate(n=>{for(let i=0;i<n;i++){G.S.humans.forEach(h=>{h.done=true;h.rwq=[];h.lvq=[];}); G.autoLineup&&G.autoLineup(G.S.clubs[G.S.humans[0].club]); G.endWeek();} G.S.humans.forEach(h=>{h.rwq=[];h.lvq=[];h.sgq=[];h.rvq=[];});},weeks);
  const go=(a,k,v)=>pg.evaluate(([a,k,v])=>{document.querySelectorAll('.ov').forEach(e=>e.remove());const b=document.createElement('button');b.dataset.act=a;if(k)b.dataset[k]=v;document.body.appendChild(b);b.click();b.remove();},[a,k,v]);
  await fn({pg,tag,W,H,go,sleep,errs});
  if(errs.length) console.log(tag,'ERROS',errs.slice(0,5));
  await ctx.close(); }
 await b.close();
};

return module.exports;})();
const pre='m';
(async()=>{
 process.argv[5]=process.argv[5]||'v72';
 await H(file,['pc'],12,async({pg,go,sleep})=>{
  for(const [w,hh] of [[360,780],[390,844],[730,340],[785,360],[844,390],[915,412],[1024,768],[1280,800],[1600,900]]){
    await pg.setViewportSize({width:w,height:hh}); await go('tab','t','home'); await sleep(900);
    const r=await pg.evaluate(()=>{const W=document.querySelector('#main').getBoundingClientRect(); const cs=[...document.querySelectorAll('.nx-dash > .nx-card')].map(c=>{const b=c.getBoundingClientRect();return [c.className.match(/h-\w+/)[0],Math.round(b.left),Math.round(b.top),Math.round(b.width)];});
      const pg=document.querySelector('#page'); return {cols:[...new Set(cs.map(c=>c[1]))].length, minW:Math.min(...cs.map(c=>c[3])), over: pg.scrollWidth>pg.clientWidth+1, cs:cs.map(c=>c[0]+':'+c[3]).join(' ')};});
    console.log(w+'x'+hh, JSON.stringify(r));
    await pg.screenshot({path:`/tmp/shots/p_${w}x${hh}.png`});
  }
});
 await H(file,vps,0,async({pg,tag,go,sleep})=>{
  const ok=(c,m)=>console.log((c?'OK  ':'FALHA ')+tag+' '+m);
  await go('tab','t','tactics'); await sleep(500);
  await pg.evaluate(()=>{document.querySelector('#page').scrollTop=600;}); await sleep(200);
  const y0=await pg.evaluate(()=>document.querySelector('#page').scrollTop);
  const mk=await pg.evaluate(()=>Object.keys(G.MENT)); await pg.evaluate(m=>{const b=document.querySelector('[data-act=ment][data-m="'+m+'"]'); b.scrollIntoView({block:'center'});},mk[0]); await sleep(200); const yb=await pg.evaluate(()=>document.querySelector('#page').scrollTop); await pg.evaluate(m=>document.querySelector('[data-act=ment][data-m="'+m+'"]').click(),mk[0]); await sleep(500);
  const y1=await pg.evaluate(()=>document.querySelector('#page').scrollTop);
  ok(yb>100&&Math.abs(y1-yb)<5,'Tática: scroll mantido '+yb+' → '+y1);
  const ik=await pg.evaluate(()=>Object.keys(G.INS)[0]); await pg.evaluate(k=>document.querySelector('[data-act=ins][data-k="'+k+'"][data-v="0"]').scrollIntoView({block:'center'}),ik); await sleep(200); const yc=await pg.evaluate(()=>document.querySelector('#page').scrollTop); await pg.evaluate(k=>document.querySelector('[data-act=ins][data-k="'+k+'"][data-v="0"]').click(),ik); await sleep(400);
  const yd=await pg.evaluate(()=>document.querySelector('#page').scrollTop); ok(yc>50&&Math.abs(yd-yc)<5,'Tática: instrução não sobe '+yc+' → '+yd);
  await go('tab','t','home'); await sleep(300); ok(await pg.evaluate(()=>document.querySelector('#page').scrollTop)===0,'outro menu começa no topo');
  // plantel tabela
  await go('tab','t','squad'); await sleep(300); await go('sqview','k','table'); await sleep(400);
  await pg.click('th[data-k=age]'); await sleep(300); await pg.click('th[data-k=age]'); await sleep(400);
  const a1=await pg.evaluate(()=>[...document.querySelectorAll('.nx-tblc table tr')].slice(1).map(r=>+r.cells[2].textContent).filter(x=>x));
  ok(a1.every((a,i)=>!i||a<=a1[i-1]),'plantel por idade descendente '+a1.slice(0,5));
  await pg.click('.nx-chip[data-k=yth]').catch(()=>{});
  await go('tab','t','home'); await sleep(300); await go('tab','t','squad'); await sleep(400);
  const a2=await pg.evaluate(()=>[...document.querySelectorAll('.nx-tblc table tr')].slice(1).map(r=>+r.cells[2].textContent).filter(x=>x));
  ok(JSON.stringify(a1)===JSON.stringify(a2)||a2.every((a,i)=>!i||a<=a2[i-1]),'ordem mantida ao voltar');
  // tabelas: ordenar classificação por coluna (DOM) e voltar
  await go('tab','t','tables'); await sleep(500);
  const th=await pg.$$('#main table th'); let col=null; for(const t of th){ if((await t.textContent()).trim()==='Pts'){col=t;break;} }
  if(col){ await col.click(); await sleep(200);} 
  const s1=await pg.evaluate(()=>document.querySelector('#main table').innerText.slice(0,200));
  await go('tab','t','home'); await sleep(300); await go('tab','t','tables'); await sleep(500);
  const s2=await pg.evaluate(()=>document.querySelector('#main table').innerText.slice(0,200));
  ok(col&&s1===s2,'Tabelas: ordenação por coluna mantida');
  // mercado filtro e recarregar
  await go('tab','t','transfers'); await sleep(400); await go('fchip','k','free'); await sleep(400); await go('fsort','k','age'); await sleep(300);
  await go('tab','t','home'); await sleep(300); await go('tab','t','transfers'); await sleep(400);
  ok(await pg.evaluate(()=>!!document.querySelector('.nx-chip.on[data-k=free]')),'Mercado: filtro mantido');
  const ls=await pg.evaluate(()=>localStorage.getItem('mister.ui')); ok(/"free":true/.test(ls||''),'guardado para a próxima abertura '+(ls||'').slice(0,120));
});
 await H(file,vps,0,async({pg,tag,go,sleep,errs})=>{
  const S=async n=>pg.screenshot({path:`/tmp/shots/${pre}_${tag}_${n}.png`});
  await go('tab','t','prep'); await sleep(600); await S('0prep');
  await pg.evaluate(()=>{let g=0; while(!G.humanFixtures().length&&g++<10){G.S.humans.forEach(h=>{h.done=true;}); G.endWeek();} G.S.humans.forEach(h=>{h.live=true;h.rwq=[];h.lvq=[];});}); await go('tab','t','home'); await sleep(300); await go('endturn'); await sleep(2500);
  for(let i=0;i<3;i++){ if(await pg.locator('.ov button.pri').count() && !(await pg.locator('#mx').count())){ await pg.click('.ov button.pri'); await sleep(800);} }
  if(!(await pg.locator('#mx').count())){ console.log(tag,'sem jogo', await pg.evaluate(()=>__U.screen)); await S('x'); return; }
  await S('1antes');
  await pg.evaluate(()=>{__U.live.noadv=1;}); 
  await pg.click('[data-act=speed][data-s="400"]'); await pg.click('#playbtn'); await sleep(5000); await S('2direto');
  // intervalo
  await pg.evaluate(()=>{const L=__U.live; L.paused=true; stop=0;}); 
  await pg.waitForFunction(()=>__U.live.m.pauseReq==='ht'||__U.live.paused,null,{timeout:120000}).catch(()=>{});
  await pg.evaluate(()=>{const L=__U.live; if(L.paused){ } });
  for(const t of ['ev','rt','ct']){ await go('mtab','t',t); await sleep(400); await S('3tab_'+t); }
  await pg.evaluate(()=>{__U.live.paused=true;}); await go('mtab','t','rt'); await sleep(300);
  const b0=await pg.evaluate(()=>{const L=__U.live,M=L.m; const s=[0,1].find(s=>M.side[s].human>=0); return {s, out:M.on[s].filter(x=>x.p).length, left:M.subsLeft[s], bench:M.bench[s].length};});
  await pg.click('.sbr .sbo >> nth=3'); await sleep(400); await S('3subs_aberto');
  const nIn=await pg.locator('.sbin .sbi').count(); console.log(tag,'suplentes na lista',nIn);
  const nm=await pg.locator('.sbin .sbi .pn >> nth=0').textContent();
  await pg.click('.sbin .sbi >> nth=0'); await sleep(500);
  const b1=await pg.evaluate(s=>{const M=__U.live.m; return {left:M.subsLeft[s], bench:M.bench[s].length};},b0.s);
  console.log(tag,(b1.left===b0.left-1?'OK':'FALHA')+' substituição feita', JSON.stringify(b0), JSON.stringify(b1), nm);
  await S('3subs_feita');
  // saltar para o fim
  await pg.evaluate(()=>{document.querySelector('[data-act=skip]')&&document.querySelector('[data-act=skip]').click();}); await sleep(2500);
  await S('4fim');
  const fin=await pg.locator('.ov').count(); console.log(tag,'popups no fim',fin);
  await pg.evaluate(()=>{const b=document.querySelector('#playbtn'); b&&b.click();}); await sleep(1500); await S('5depois');
  for(let i=0;i<4;i++){ const has=await pg.evaluate(()=>{const b=document.querySelector('.ov .fin2 button.pri, .ov button.pri'); if(b){b.click(); return 1;} return 0;}); await sleep(1200); await S('6r'+i); if(!has) break; }
  console.log(tag,'ecrã',await pg.evaluate(()=>__U.screen));
});
 await H(file,vps,0,async({pg,tag,go,sleep,errs})=>{
  const ok=(c,m)=>console.log((c?'OK  ':'FALHA ')+tag+' '+m);
  const sh=n=>pg.screenshot({path:`/tmp/shots/a_${tag}_${n}.png`});
  // contratação: jogador conhecido do plantel
  await pg.evaluate(()=>{const h=G.S.humans[0]; const p=G.squad(h.club).sort((a,b)=>b.ca-a.ca)[0]; h.sgq=[p.id];});
  await go('tab','t','home'); await sleep(600);
  ok(await pg.locator('.rvov').count()===1,'contratação começa com a carta virada (suspense)');
  await sleep(4500); await sh('1pistas');
  await sleep(6000); await sh('2cor');
  await pg.waitForSelector('.sgov.seq',{timeout:15000}).then(()=>ok(true,'carta final com dados um a um (.seq)')).catch(()=>ok(false,'carta final .seq'));
  await sleep(2500); await sh('3carta'); await sleep(6500); await sh('4carta_fim');
  await pg.mouse.click(50,50); await sleep(400); ok(await pg.locator('.sgov').count()===0,'toque fecha');
  // saltar: jovem sem raridade
  await pg.evaluate(()=>{const h=G.S.humans[0]; const y=G.youthOf(h.club)[0]; h.sgq=[y.id];});
  await go('tab','t','home'); await sleep(600); ok(await pg.locator('.rvov').count()===1,'jovem: suspense');
  await sleep(3000); await pg.mouse.click(50,50); await sleep(400);
  ok(await pg.locator('.sgov.seq').count()===1,'toque salta para a carta'); await pg.mouse.click(50,50); await sleep(300); await pg.mouse.click(50,50); await sleep(400);
  ok(await pg.locator('.sgov, .rvov').count()===0,'dois toques fecham');
  ok(!errs.length,'sem erros '+errs.join('|'));
});
 await H(file,vps,0,async({pg,tag,go,sleep,errs})=>{
  const ok=(c,m)=>console.log((c?'OK  ':'FALHA ')+tag+' '+m);
  await go('tab','t','youth'); await sleep(300); await go('ysub','s','jov'); await sleep(300); await go('yview','k','table'); await sleep(600);
  const n=await pg.locator('.nx-youth table tr.click').count(); ok(n>3,'tabela com '+n+' jovens');
  await pg.screenshot({path:`/tmp/shots/y_${tag}_tabela.png`});
  const over=await pg.evaluate(()=>{const p=document.querySelector('#page');return p.scrollWidth>p.clientWidth+1;}); ok(!over,'sem largura a mais');
  await go('tab','t','home'); await sleep(300); await go('tab','t','youth'); await sleep(400);
  ok(await pg.locator('.nx-youth table').count()>0,'vista em tabela mantida');
  await pg.evaluate(()=>{const p=G.escList(G.S.humans[0].club,G.JUN).sort((a,b)=>b.age-a.age)[0]; p.age=18;}); await go('ysub','s','jov'); await sleep(400);
  const n0=await pg.evaluate(()=>G.squad(G.S.humans[0].club).filter(p=>!p.yth).length);
  await pg.evaluate(()=>{const b=document.querySelector('.nx-youth [data-act=ypromote].ok'); b&&b.click();}); await sleep(600);
  await pg.evaluate(()=>{const b=document.querySelector('.ov button.pri'); b&&b.click();}); await sleep(400);
  ok(await pg.evaluate(()=>G.squad(G.S.humans[0].club).filter(p=>!p.yth).length)===n0+1,'Subir na tabela funciona');
  await go('yview','k','cards'); await sleep(400); ok(await pg.locator('.nx-y').count()>0,'volta aos cartões');
  ok(!errs.length,'sem erros '+errs.join('|'));
});
})();
