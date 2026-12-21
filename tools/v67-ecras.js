// v67+: menus com o estilo nx-* (capturas e verificação de cortes em telemóvel, horizontal e PC)
// Uso: node tools/v67-ecras.js [index.html] [pasta] [tel,hor,pc] [separadores: home,squad,...]
const {chromium}=require('playwright');
require('./_land');
const file=process.argv[2]||'/home/claude/fm/index.html', out=process.argv[3]||'/tmp/shots/v67';
const vps=(process.argv[4]||'tel,hor,pc').split(',').map(t=>({tel:['tel',390,844],hor:['hor',844,390],pc:['pc',1280,800]}[t]));
const tabs=(process.argv[5]||'home,squad').split(',');
require('fs').mkdirSync(out,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch(); let fail=0; const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c)fail++;};
 for(const [tag,W,H] of vps){ const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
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
  // dados para encher os ecrãs: lesionado, castigado, listado, fim de contrato
  await pg.evaluate(()=>{const S=G.S,h=S.humans[0],sq=G.squad(h.club).sort((a,b)=>b.ca-a.ca); sq[1].inj=3; sq[1].injT='Entorse'; sq[2].sus=2; sq[4].listed=1; sq[5].cy=S.season; sq[3].ap=6;sq[3].g=4;sq[3].rt=44;});
  const go=(a,k,v)=>pg.evaluate(([a,k,v])=>{document.querySelectorAll('.ov').forEach(e=>e.remove());const b=document.createElement('button');b.dataset.act=a;if(k)b.dataset[k]=v;document.body.appendChild(b);b.click();b.remove();},[a,k,v]);
  const cut=()=>pg.evaluate(()=>{const W=innerWidth,bad=[];const root=document.querySelector('.nx'); if(!root) return ['sem .nx'];
    if(document.documentElement.scrollWidth>W+1) bad.push('página mais larga que o ecrã: '+document.documentElement.scrollWidth);
    root.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect(); if(!r.width||e.closest('[hidden]')||e.closest('.tbl-wrap')) return; if(r.right>W+1||r.left<-1) bad.push('fora: '+e.className+' '+(e.textContent||'').trim().slice(0,30));
      if(e.matches('button')&&e.scrollWidth>e.clientWidth+2) bad.push('botão cortado: '+e.textContent.trim().slice(0,30));
      if(e.matches('.nx-tabs span, .nx-kpi b, .nx-kpi small, .nx-chip, .nx-seg button, .nx-mini small, .nx-mini b, .nx-sl b, .nx-sl small, .nx-prz b')&&e.scrollWidth>e.clientWidth+1) bad.push('texto cortado: '+e.textContent.trim().slice(0,30)); });
    return bad.slice(0,8);});
  for(const t of tabs){
    const [tab,sub]=t.split(':');
    await go('tab','t',tab); await sleep(400); if(sub){ const [a,kv]=sub.split('='); const [k,v]=kv.split('.'); await go(a,k,v); await sleep(400);} await sleep(500);
    const c=await cut(); ok(!c.length, tag+' '+t+' sem nada cortado '+(c.length?JSON.stringify(c):''));
    await pg.screenshot({path:`${out}/${tag}_${t.replace(/[:=.]/g,'-')}.png`,fullPage:false});
    await pg.evaluate(()=>{const n=document.querySelector('.nx'); let e=n&&n.parentElement; while(e&&e!==document.body){ if(e.scrollHeight>e.clientHeight+5&&/auto|scroll/.test(getComputedStyle(e).overflowY)){ e.scrollTop=e.scrollHeight/2; break;} e=e.parentElement;} if(!e||e===document.body) scrollTo(0,document.body.scrollHeight/2);});
    await sleep(300); await pg.screenshot({path:`${out}/${tag}_${t.replace(/[:=.]/g,'-')}_meio.png`});
  }
  // funções: filtros do plantel, ordenar, tabela, tocar no cartão; Painel: mensagem e "Para fazer"
  await go('tab','t','squad'); await sleep(300); await go('sqview','k','cards'); await sleep(500);
  await pg.click('.nx-chip[data-k=out]'); await sleep(400);
  ok(await pg.evaluate(()=>document.querySelectorAll('.nx-sq').length===2 && [...document.querySelectorAll('.nx-sq')].every(e=>e.classList.contains('out'))), tag+' filtro Indisponíveis mostra os 2');
  await pg.click('[data-act=sqclear]'); await sleep(400);
  await pg.selectOption('#sqsel','age'); await sleep(400);
  const ag=await pg.evaluate(()=>[...document.querySelectorAll('.nx-sq')].map(e=>+(e.textContent.match(/(\d+) anos/)||[])[1]));
  ok(ag.length>15&&ag.every((a,i)=>!i||a>=ag[i-1]), tag+' ordenar por idade');
  await pg.click('.nx-sq'); await sleep(500); ok(await pg.locator('.ov .pc3').count()>0, tag+' cartão abre a ficha');
  await pg.evaluate(()=>{document.querySelectorAll('.ov').forEach(e=>e.remove());}); await go('sqsort','k','pos');
  await go('tab','t','home'); await sleep(500);
  await pg.click('[data-act=hmmsg]'); await sleep(500);
  {const r=await pg.evaluate(()=>document.querySelector('.inbox')?'Mensagens':(document.querySelector('#main h2, .nx h2, h2')||{}).textContent); ok(!!r, tag+' mensagem do Painel abre: '+r);}
  await go('tab','t','home'); await sleep(400); await pg.click('.nx-li[data-t=tactics]'); await sleep(400);
  ok(await pg.evaluate(()=>!!document.querySelector('#autochk')), tag+' Para fazer abre a Tática');
  if(tabs.some(t=>/^youth/.test(t))){ // v68: Academia
    await go('tab','t','youth'); await sleep(300); await go('ysub','s','jov'); await sleep(500);
    const n0=await pg.evaluate(()=>G.squad(G.S.humans[0].club).filter(p=>!p.yth).length);
    await pg.evaluate(()=>{const p=G.escList(G.S.humans[0].club,G.JUN).sort((a,b)=>b.age-a.age)[0]; p.age=18;}); await go('ysub','s','jov'); await sleep(400);
    await pg.click('.nx-y [data-act=ypromote].ok'); await sleep(600);
    const yb=await pg.evaluate(()=>[!!document.querySelector('.ov .pc3'), G.squad(G.S.humans[0].club).filter(p=>!p.yth).length]);
    ok(!yb[0] && yb[1]===n0+1, tag+' Subir no cartão sobe o jovem (sem abrir a ficha) '+JSON.stringify(yb)+' antes '+n0);
    await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  }
  if(tabs.some(t=>/^club/.test(t))){ // v69: Clube
    await go('tab','t','club'); await sleep(300); await go('clsub','s','fac'); await sleep(500);
    await pg.evaluate(()=>{G.S.clubs[G.S.humans[0].club].bal=5e7;}); await go('clsub','s','fac'); await sleep(400);
    await pg.evaluate(()=>{G.S.humans[0].rwq=[];G.S.humans[0].lvq=[];document.querySelectorAll('.ov,#toasts .toast').forEach(e=>e.remove());});
    await pg.click('[data-act=fup][data-k=tr]'); await sleep(600); await pg.evaluate(()=>document.querySelectorAll('.ov button.pri, .ov .ok').length&&document.querySelector('.ov button.pri, .ov .ok').click()); await sleep(500);
    ok(await pg.evaluate(()=>(G.S.clubs[G.S.humans[0].club].proj||[]).some(p=>p.k==='tr') && !!document.querySelector('.pjsum')), tag+' Melhorar instalação inicia a obra e aparece em Obras em curso');
    await go('clsub','s','std'); await sleep(400);
    await pg.$eval('#tixr',e=>{e.value=120;e.dispatchEvent(new Event('change'));}); await sleep(400);
    ok(await pg.evaluate(()=>Math.abs(G.S.clubs[G.S.humans[0].club].tix-1.2)<0.01), tag+' preço dos bilhetes muda');
    await pg.screenshot({path:`${out}/${tag}_club_obras.png`});
  }
  if(tabs.some(t=>/^tactics/.test(t))){ // v70: Tática
    await go('tab','t','tactics'); await sleep(500); const me=()=>pg.evaluate(()=>{const c=G.S.clubs[G.S.humans[0].club];return {f:c.tac.form,m:c.tac.ment,p:(c.tac.ins||{}).press,a:c.tac.auto,xi:c.tac.xi.filter(x=>x!=null).length};});
    await pg.click('.nx-form[data-f="4-4-2"]'); await sleep(500); await pg.click('[data-act=ment][data-m=att]').catch(()=>{}); await sleep(300);
    const mk=await pg.evaluate(()=>Object.keys(G.MENT)); await pg.click('[data-act=ment][data-m="'+mk[mk.length-1]+'"]'); await sleep(400);
    const ik=await pg.evaluate(()=>Object.keys(G.INS)[0]); await pg.click('[data-act=ins][data-k="'+ik+'"][data-v="2"]'); await sleep(400);
    await pg.click('label.nx-sw:has(#autochk)'); await sleep(200);
    const r=await pg.evaluate(([ik,mk])=>{const c=G.S.clubs[G.S.humans[0].club];return [c.tac.form,c.tac.ment===mk,c.tac.ins[ik],c.tac.auto,c.tac.xi.filter(x=>x!=null).length];},[ik,mk[mk.length-1]]);
    ok(r[0]==='4-4-2'&&r[1]&&r[2]===2&&r[4]===11, tag+' sistema, mentalidade e instrução mudam '+JSON.stringify(r));
    ok(await pg.evaluate(()=>document.querySelector('.nx-sw #autochk').checked), tag+' interruptor da equipa automática');
    await pg.click('.pitch .slot2 >> nth=3'); await sleep(500); ok(await pg.locator('.ov.tov').count()>0, tag+' tocar numa carta abre a escolha');
    await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
    await pg.click('[data-act=autoxi]'); await sleep(400);
  }
  if(tabs.some(t=>/^news/.test(t))){ // v68: Mensagens
    await go('tab','t','news'); await sleep(300); await go('msgf','k','new'); await sleep(400);
    const nm=await pg.evaluate(()=>[document.querySelectorAll('.nx-msg').length, document.querySelectorAll('.nx-msg.new').length, document.querySelectorAll('.nx-msg.on').length]);
    ok(nm[0]<=nm[1]+1, tag+' filtro Por ler mostra só as novas (e a aberta) '+nm);
    await go('msgf','k','all'); await sleep(300);
  }
  ok(!errs.length, tag+' sem erros '+errs.join(' | '));
  await ctx.close(); }
 await b.close(); console.log(fail?fail+' falha(s)':'tudo OK'); process.exit(fail?1:0);
})();
