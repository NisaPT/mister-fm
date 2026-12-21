// v160: teste do item «Mudar nome do clube» (150 Ouro Mister). Uso: node tools/v160-nome.js [index.html] [pasta de capturas]
const {chromium}=require('playwright');
require('./_land'); const path=require('path');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const file='file://'+path.resolve(process.argv[2]||'index.html'), out=process.argv[3]||'/tmp/v160';
require('fs').mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch(); let bad=0; const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c)bad++;};
 for(const [nm,W,H] of [['tel',390,844],['pc',1280,800]]){
  const mob=W<900; const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,locale:'pt-PT',hasTouch:mob,isMobile:mob});
  const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
  await pg.route(/gstatic\.com|googleapis\.com/,r=>r.abort()); await pg.goto(file); await sleep(2000);
  await pg.evaluate(()=>{const g=document.querySelector('[data-act=guest]'); g&&g.click();}); await sleep(500);
  await pg.evaluate(()=>{window.__gold=2000; window.MISTER_AUTH=Object.assign(window.MISTER_AUTH||{},{signedIn:()=>true,wallet:{packsOk:()=>Promise.resolve(true),acct:()=>Promise.resolve('x'),mundoNome:()=>Promise.resolve({gold:window.__gold}),get:()=>Promise.resolve({gold:window.__gold}),spend:id=>{ if(id!=='nome_clube') return Promise.reject(new Error('item?')); if(window.__gold<150) return Promise.reject(new Error('Sem ouro')); window.__gold-=150; return Promise.resolve({gold:window.__gold}); }}});});
  await pg.evaluate(()=>document.querySelector('[data-act=hmsolo]').click()); await sleep(300); await pg.evaluate(()=>document.querySelector('[data-act=newgame]').click()); await sleep(300);
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Bracara/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});});
  await pg.click('text=Começar a minha vez'); await sleep(500);
  await pg.evaluate(()=>{document.querySelectorAll('.ov').forEach(e=>e.remove()); });
  await pg.click('.shopb'); await sleep(700);
  const old=await pg.evaluate(()=>G.S.clubs[G.S.humans[0].club].name);
  ok((await pg.$$('.shop-it')).length===5, nm+': 5 itens (sem packs)');
  const bal0=await pg.evaluate(()=>+window.__gold);
  await pg.click('.shop-it[data-k=nome_clube]'); await sleep(300);
  ok(await pg.evaluate(()=>!!document.querySelector('#shopnm')), nm+': abre o campo do nome');
  await pg.screenshot({path:out+'/'+nm+'_modal.png'});
  for(const x of ['ab','Merda FC','A'.repeat(29),'<b>x</b>','12345',old]){ await pg.evaluate(v=>{document.querySelector('#shopnm').value=v;},x); await pg.click('[data-act=shopnome]'); await sleep(250); }
  ok(await pg.evaluate(b0=>+window.__gold===b0,bal0), nm+': nomes inválidos não cobram');
  ok(await pg.evaluate(o=>G.S.clubs[G.S.humans[0].club].name===o,old), nm+': nome não mudou');
  const dup=await pg.evaluate(()=>{const S=G.S,me=S.humans[0].club; return S.clubs.filter(c=>c.id!==me&&c.ytb==null)[0].name;});
  await pg.fill('#shopnm',dup); await pg.click('[data-act=shopnome]'); await sleep(250);
  ok(await pg.evaluate(o=>G.S.clubs[G.S.humans[0].club].name===o,old), nm+': nome de outro clube recusado');
  await pg.fill('#shopnm','  Sporting   da Vila '); await pg.click('[data-act=shopnome]'); await sleep(700);
  const r=await pg.evaluate(()=>{const c=G.S.clubs[G.S.humans[0].club]; return {n:c.name,on:c.on,bal:+window.__gold,yt:G.S.clubs.filter(y=>y.ytb===c.id).map(y=>y.name),top:document.querySelector('.t-club').textContent,saved:JSON.stringify(G.S).indexOf('Sporting da Vila')>=0};});
  ok(r.n==='Sporting da Vila'&&r.on===old&&r.bal===bal0-150&&r.top==='Sporting da Vila'&&r.saved, nm+': renomeado, -150, emblema fixo '+JSON.stringify(r));
  await pg.screenshot({path:out+'/'+nm+'_depois.png'});
  ok(errs.length===0, nm+': sem erros JS '+errs.join(';'));
  await ctx.close();
 }
 await b.close(); console.log(bad?'FALHAS: '+bad:'TUDO OK'); process.exit(bad?1:0);
})();
