// v66: Mercado redesenhado (cortes em telemóvel, horizontal e PC) e descobrir a raridade mais lento com os dados a entrar um a um
// Uso: node tools/v66-mercado-raridade.js [index.html] [pasta das capturas] [tel,hor,pc]
const {chromium}=require('playwright');
require('./_land');
const file=process.argv[2]||'/home/claude/fm/index.html', out=process.argv[3]||'/tmp/shots/v66';
const vps=(process.argv[4]||'tel,hor,pc').split(',').map(t=>({tel:['tel',390,844],hor:['hor',844,390],pc:['pc',1280,800]}[t]));
require('fs').mkdirSync(out,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch(); let fail=0; const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c)fail++;};
 for(const [tag,W,H] of vps){ const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file://'+file); await sleep(600);
  await pg.click('[data-act=newgame]'); await sleep(300);
  await pg.click('[data-act=setn][data-n="1"]');
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});});
  await pg.click('text=Começar a minha vez'); await sleep(500);
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  const go=(a,k,v)=>pg.evaluate(([a,k,v])=>{document.querySelectorAll('.ov').forEach(e=>e.remove());const b=document.createElement('button');b.dataset.act=a;if(k)b.dataset[k]=v;document.body.appendChild(b);b.click();b.remove();},[a,k,v]);
  // dados: observados, uma proposta recebida, uma enviada, um pedido de empréstimo
  await pg.evaluate(()=>{const S=G.S,h=S.humans[0],me=h.club; const L=G.searchPlayers({sort:'ca',exclude:me,limit:40}).filter(p=>p.club>=0);
    h.watch=L.slice(0,4).map(p=>p.id); L[0].listed=1;
    const mine=G.squad(me).sort((a,b)=>b.ca-a.ca); const buyer=L[5].club;
    S.offers.push({id:S.nextOid++,pid:mine[3].id,from:buyer,to:me,T:G.normT({fee:4500000}),fee:4500000,st:'pend',by:'from',w:S.week,t:0,pat:3});
    S.offers.push({id:S.nextOid++,pid:L[8].id,from:me,to:L[8].club,T:G.normT({fee:2000000}),fee:2000000,st:'pend',by:'from',w:S.week,t:0,pat:3});
    h.loanReqs=h.loanReqs||[]; h.loanReqs.push({id:999,pid:mine[20].id,cid:L[10].club,st:'open',due:999});
  });
  const cut=()=>pg.evaluate(()=>{const W=innerWidth,bad=[];const root=document.querySelector('.nx'); if(!root) return ['sem .nx'];
    if(document.documentElement.scrollWidth>W+1) bad.push('página mais larga que o ecrã: '+document.documentElement.scrollWidth);
    root.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect(); if(!r.width||e.closest('[hidden]')) return; if(r.right>W+1||r.left<-1) bad.push('fora: '+e.className+' '+(e.textContent||'').trim().slice(0,30));
      if(e.matches('button')&&e.scrollWidth>e.clientWidth+2) bad.push('botão cortado: '+e.textContent.trim().slice(0,30));
      if(e.matches('.nx-tabs span, .nx-kpi b, .nx-kpi small, .nx-chip, .nx-seg button')&&e.scrollWidth>e.clientWidth+1) bad.push('texto cortado: '+e.textContent.trim().slice(0,30)); });
    root.querySelectorAll('.nx-tabs button em').forEach(e=>{const r=e.getBoundingClientRect(),s=e.parentNode.querySelector('span').getBoundingClientRect(); if(r.bottom>s.top+1&&r.left<s.right&&r.right>s.left) bad.push('contador por cima do nome: '+e.parentNode.textContent.trim());});
    return bad.slice(0,8);});
  await go('tab','t','transfers'); await sleep(900);
  for(const [s,n] of [['search','1procurar'],['deals','2negocios'],['watch','3observados'],['scout','4olheiros'],['loans','5emprestimos'],['market','6movimentos']]){
    await go('trsub','s',s); await sleep(900);
    const c=await cut(); ok(!c.length, tag+' '+n+' sem nada cortado '+(c.length?JSON.stringify(c):''));
    await pg.screenshot({path:`${out}/${tag}_${n}.png`,fullPage:false});
  }
  // filtros: chips, ordenar, mais filtros, limpar
  await go('trsub','s','search'); await sleep(500);
  await pg.click('.nx-chip[data-k=free]'); await sleep(500);
  ok(await pg.evaluate(()=>U_chk=document.querySelector('.nx-chip[data-k=free]').getAttribute('aria-pressed')==='true' && [...document.querySelectorAll('.nx-pc')].every(e=>/Livre/.test(e.textContent))), tag+' chip Livres liga e filtra');
  await pg.click('.nx-seg [data-k=age]'); await sleep(500);
  const ages=await pg.evaluate(()=>[...document.querySelectorAll('.nx-pc')].slice(0,6).map(e=>+(e.textContent.match(/(\d+) anos/)||[])[1]));
  ok(ages.every((a,i)=>!i||a>=ages[i-1]), tag+' ordenar por mais novos '+ages);
  if(await pg.locator('.nx-fgrid[hidden]').count()){ await pg.click('.nx-more'); await sleep(300); }
  await pg.selectOption('#fpos','GK'); await sleep(600);
  ok(await pg.evaluate(()=>[...document.querySelectorAll('.nx-pc .pos')].every(e=>/GR/.test(e.textContent))), tag+' posição GR');
  await pg.screenshot({path:`${out}/${tag}_7filtros.png`});
  const c7=await cut(); ok(!c7.length, tag+' filtros abertos sem nada cortado '+(c7.length?JSON.stringify(c7):''));
  await pg.click('[data-act=fclear]'); await sleep(500);
  ok(await pg.evaluate(()=>!document.querySelector('.nx-chip.on') && document.querySelectorAll('.nx-pc').length>20), tag+' limpar filtros');
  await pg.click('.nx-pc'); await sleep(600); ok(await pg.locator('.ov .pc3').count()>0, tag+' tocar no cartão abre a ficha');
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  // raridade
  await pg.evaluate(()=>{const S=G.S,h=S.humans[0];const ys=G.youthOf(h.club).filter(p=>!p.rk);const p=ys[0];p.rq=1;p.pa=161;p.rar=0;h.rvq=[p.id];});
  await go('tab','t','youth'); await sleep(700);
  const t0=Date.now(); await pg.click('[data-act=rvgo]');
  for(const [ms,n] of [[1500,'r1queda'],[3900,'r2pistas'],[8000,'r3cor'],[10800,'r4tremor']]){ await sleep(ms-(Date.now()-t0)); await pg.screenshot({path:`${out}/${tag}_${n}.png`}); }
  await pg.waitForSelector('.sgov',{timeout:20000}); const dt=Date.now()-t0; ok(dt>9000, tag+' animação da raridade dura '+(dt/1000).toFixed(1)+' s (antes ~3 s)');
  await sleep(3500); await pg.screenshot({path:`${out}/${tag}_r5dados_a_entrar.png`});
  await sleep(5500); await pg.screenshot({path:`${out}/${tag}_r6carta_completa.png`});
  const card=await pg.evaluate(()=>{const c=document.querySelector('.sgcard').getBoundingClientRect(); return {top:c.top,bottom:c.bottom,H:innerHeight,at:[...document.querySelectorAll('.sgat b')].map(b=>b.textContent+'/'+b.dataset.v)};});
  ok(card.top>=0&&card.bottom<=card.H, tag+' carta inteira no ecrã'); ok(card.at.every(x=>x.split('/')[0]===x.split('/')[1]), tag+' atributos contaram até ao fim '+card.at.join(' '));
  await pg.mouse.click(10,10); await sleep(500); ok(!(await pg.locator('.sgov').count()), tag+' toque fecha a carta no fim');
  // saltar: 1.º toque na animação vai para a carta; na carta, 1.º toque mostra tudo, 2.º fecha
  await pg.evaluate(()=>{const S=G.S,h=S.humans[0];const p=G.youthOf(h.club).filter(p=>!p.rk&&!p.rvd)[0];p.rq=1;h.rvq=[p.id];}); await go('tab','t','youth'); await sleep(600);
  await pg.click('[data-act=rvgo]'); await sleep(800); await pg.mouse.click(10,10); await sleep(1200);
  ok(await pg.evaluate(()=>{const o=document.querySelector('.sgov');return !!o&&!o.classList.contains('fin');}), tag+' toque salta a animação para a carta');
  await pg.mouse.click(10,10); await sleep(400);
  ok(await pg.evaluate(()=>{const o=document.querySelector('.sgov');return !!o&&o.classList.contains('fin')&&[...o.querySelectorAll('b[data-v]')].every(b=>b.textContent===b.dataset.v);}), tag+' 1.º toque na carta mostra os dados todos');
  await pg.mouse.click(10,10); await sleep(500); ok(!(await pg.locator('.sgov').count()), tag+' 2.º toque fecha');
  ok(!errs.length, tag+' sem erros '+errs.join(' | '));
  await ctx.close(); }
 await b.close(); console.log(fail?fail+' falha(s)':'tudo OK'); process.exit(fail?1:0);
})();
