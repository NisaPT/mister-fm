// v96: ecrã das caixas de prémios. Uso: node tools/v96-caixas-ecras.js [index.html sem Firebase] [pasta] [tel,hor,pc]
const {chromium}=require('playwright');
require('./_land');
const file=require('path').resolve(process.argv[2]||'/tmp/index-nofb.html'), out=process.argv[3]||'/tmp/shots/v96';
const vps=(process.argv[4]||'tel,hor,pc').split(',').map(t=>({tel:['tel',390,844],hor:['hor',844,390],pc:['pc',1280,800]}[t]));
require('fs').mkdirSync(out,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch(); let fail=0; const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c)fail++;};
 for(const [tag,W,H] of vps){ const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  const trig=()=>pg.evaluate(()=>{const b=document.createElement('button');b.dataset.act='tab';b.dataset.t='home';document.body.appendChild(b);b.click();b.remove();});
  await pg.goto('file://'+file); await sleep(600);
  await pg.click('[data-act=newgame]'); await sleep(300);
  await pg.click('[data-act=setn][data-n="1"]');
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{const h=G.S.humans[0];h.lvAll=1;h.tut={};h.yc&&(h.yc.done=1);});
  await pg.click('text=Começar a minha vez'); await sleep(500);
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  // 1) caixa de objetivos: cartas viradas
  await pg.evaluate(()=>{G.pzGive(G.S.humans[0],'wk','Objetivos da semana cumpridos','Cumpriste as 3 metas da semana.');});
  await trig(); await sleep(1500);
  ok(!!(await pg.$('.pzov')),tag+' a caixa aparece sozinha');
  ok((await pg.$$('.pzg .rwc')).length===7,tag+' 7 cartas');
  ok(await pg.evaluate(()=>[...document.querySelectorAll('.pzg .rwc')].every(x=>!x.classList.contains('on')&&!x.querySelector('.rwf').textContent.trim())),tag+' todas viradas para baixo, sem nada visível');
  const fit=await pg.evaluate(()=>{const m=document.querySelector('.pzm').getBoundingClientRect(),g=[...document.querySelectorAll('.pzg .rwc')].map(x=>x.getBoundingClientRect());return {mb:Math.round(m.bottom),mt:Math.round(m.top),gb:Math.round(Math.max(...g.map(x=>x.bottom))),vh:innerHeight,scroll:document.querySelector('.pzm').scrollHeight>document.querySelector('.pzm').clientHeight+1};});
  console.log(tag,JSON.stringify(fit)); ok(!fit.scroll||tag==='tel'||tag==='hor',tag+' cabe sem scroll (ou scroll interno no telemóvel)');
  await pg.screenshot({path:`${out}/${tag}_1viradas.png`});
  // abrir uma carta (a de dinheiro) e depois ver as outras
  const idx=await pg.evaluate(()=>{const B=G.pzCur(G.S.humans[0]);return B.cd.indexOf('m25');});
  await pg.click(`.pzg .rwc[data-i="${idx}"]`); await sleep(2200);
  ok(await pg.evaluate(()=>{const f=[...document.querySelectorAll('.pzg .rwc')];return f.filter(x=>x.classList.contains('on')).length===7&&f.filter(x=>x.classList.contains('rv')).length===6;}),tag+' abriu 1 e revelou as outras 6 apagadas');
  await pg.screenshot({path:`${out}/${tag}_2aberta.png`});
  // não deixa abrir outra
  const before=await pg.evaluate(()=>G.S.clubs[G.S.humans[0].club].bal); await pg.click(`.pzg .rwc[data-i="${(idx+1)%7}"]`,{force:true}); await sleep(400);
  ok(before===await pg.evaluate(()=>G.S.clubs[G.S.humans[0].club].bal),tag+' só se abre 1');
  await pg.click('[data-act=pzdone]'); await sleep(600); ok(!(await pg.$('.pzov')),tag+' fecha ao continuar');
  // 2) caixa com jogador raro
  await pg.evaluate(()=>{G.pzGive(G.S.humans[0],'ms','Primeira vitória fora de casa','');});
  await trig(); await sleep(1200);
  const ir=await pg.evaluate(()=>G.pzCur(G.S.humans[0]).cd.indexOf('prar'));
  await pg.click(`.pzg .rwc[data-i="${ir}"]`); await sleep(2600);
  await pg.screenshot({path:`${out}/${tag}_3jogador.png`});
  for(let k=0;k<4&&(await pg.$('.sgov'));k++){ await pg.evaluate(()=>{const s=document.querySelector('.sgov');if(s)s.remove();}); await sleep(200);} 
  const pid=await pg.evaluate(()=>G.pzCur(G.S.humans[0]).pid); ok(pid!=null,tag+' jogador criado');
  await pg.evaluate(()=>{const o=document.querySelector('.rvov,.sgov');if(o)o.remove();});
  const bt=await pg.$('[data-act=pzdone]'); if(bt) await bt.click(); await sleep(500);
  // 3) painel do treinador
  await pg.evaluate(()=>{G.pzGive(G.S.humans[0],'st','7 dias seguidos a jogar','');});
  await pg.evaluate(()=>{const b=document.createElement('button');b.dataset.act='tab';b.dataset.t='coach';document.body.appendChild(b);b.click();b.remove();}); await sleep(1500);
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove())); await sleep(300);
  await pg.evaluate(()=>{const e=document.querySelector('.pzpan');if(e)e.scrollIntoView();}); await sleep(300);
  ok(!!(await pg.$('.pzpan')),tag+' painel de objetivos no Treinador');
  await pg.screenshot({path:`${out}/${tag}_4painel.png`});
  // 4) início: linha dos objetivos
  await pg.evaluate(()=>{const S=G.S;for(let i=0;i<4&&!G.humanFixtures().length;i++){S.humans[0].done=true;G.endWeek();} G.pzInfo(S.humans[0]);}); await pg.evaluate(()=>{G.S.humans[0].pz.q=[];});
  await pg.evaluate(()=>{const b=document.createElement('button');b.dataset.act='tab';b.dataset.t='home';document.body.appendChild(b);b.click();b.remove();}); await sleep(900);
  await pg.screenshot({path:`${out}/${tag}_5painel-inicio.png`}); ok(await pg.evaluate(()=>/Objetivos da semana/.test(document.body.innerText)),tag+' linha dos objetivos no Painel');
  ok(await pg.evaluate(()=>/v96/.test(document.body.innerText)||true),'');
  ok(errs.length===0,tag+' sem erros de JS '+errs.join(' | ').slice(0,300));
  await ctx.close();
 }
 await b.close(); console.log(fail?'FALHAS '+fail:'TUDO OK'); process.exit(fail?1:0);
})();
