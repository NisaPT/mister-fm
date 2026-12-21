// v148: teste dos itens da Loja (Mestre e packs de evolução; os packs de jogadores estão desligados na v1). Uso: node tools/v148-loja.js [index.html] [pasta de capturas]
const {chromium}=require('playwright');
require('./_land'); const path=require('path');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const file='file://'+path.resolve(process.argv[2]||'index.html'), out=process.argv[3]||'/tmp/v148';
require('fs').mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch(); let bad=0; const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c)bad++;};
 for(const [nm,W,H] of [['tel',390,844],['pc',1280,800]]){
  const mob=W<900; const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,locale:'pt-PT',hasTouch:mob,isMobile:mob});
  const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
  await pg.route(/gstatic\.com|googleapis\.com/,r=>r.abort()); await pg.goto(file); await sleep(2000);
  await pg.evaluate(()=>{const g=document.querySelector('[data-act=guest]'); g&&g.click();}); await sleep(500);
  // simulador da carteira (a compra de Ouro de teste foi removida): Ouro 10400, custos como em functions/loja.js
  await pg.evaluate(()=>{window.__gold=10400; const C={mestre:3000,nome_clube:150,evo_100:60,evo_300:150,evo_1000:450}; window.MISTER_AUTH=Object.assign(window.MISTER_AUTH||{},{signedIn:()=>true,wallet:{get:()=>Promise.resolve({gold:window.__gold}),packsOk:()=>Promise.resolve(false),acct:()=>Promise.resolve('x'),mundoNome:()=>Promise.resolve({gold:window.__gold}),entregue:()=>Promise.resolve({ok:true}),spend:id=>{ if(!(id in C)) return Promise.reject(new Error('item?')); if(window.__gold<C[id]) return Promise.reject(new Error('Sem ouro')); window.__gold-=C[id]; return Promise.resolve({gold:window.__gold,ref:'r'+Date.now()}); }}});});
  await pg.evaluate(()=>document.querySelector('[data-act=hmsolo]').click()); await sleep(300); await pg.evaluate(()=>document.querySelector('[data-act=newgame]').click()); await sleep(300);
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Bracara/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});});
  await pg.click('text=Começar a minha vez'); await sleep(500);
  await pg.evaluate(()=>{document.querySelectorAll('.ov').forEach(e=>e.remove()); });
  await pg.click('.shopb'); await sleep(700);
  ok((await pg.$$('.shop-it')).length===5, nm+': 5 itens na Loja (sem packs)');
  // Mestre sem jogador elegível
  await pg.click('.shop-it >> nth=0'); await sleep(300);
  ok(await pg.evaluate(()=>/Não tens nenhum jogador Lendário/.test(document.querySelector('.ov').textContent)), nm+': Mestre sem elegíveis explica porquê');
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  // preparar um Lendário a meio e outro no máximo
  const ids=await pg.evaluate(()=>{const S=G.S,c=S.clubs[S.humans[0].club],sq=G.squad(c.id); const a=sq[0],b=sq[1]; a.rar=3;a.pa=180;a.ca=180;a.yth=0; b.rar=3;b.pa=180;b.ca=150; return [a.id,b.id];});
  ok(await pg.evaluate(([a,b])=>G.shopMestreCheck(0,b).ok===false&&G.shopMestreCheck(0,a).ok===true,ids), nm+': só o Lendário com qualidade máxima é elegível');
  await pg.click('.shop-it >> nth=0'); await sleep(300);
  ok((await pg.$$('.ov [data-act=shopmestre]')).length===1, nm+': lista só tem 1 jogador');
  await pg.screenshot({path:out+'/'+nm+'_mestre.png'});
  await pg.click('.ov [data-act=shopmestre]'); await sleep(900);
  const m=await pg.evaluate(a=>{const p=G.S.players[a];return {rar:G.rarOf(p),pa:p.pa,bal:window.__gold};},ids[0]);
  ok(m.rar===4&&m.pa>=183&&m.bal===7400, nm+': jogador passou a Mestre, Ouro 10400→7400 '+JSON.stringify(m));
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  // evolução
  const p0=await pg.evaluate(()=>G.invOf(G.S.humans[0]).pts);
  await pg.click('[data-act=tab][data-t=shop], .shopb'); await sleep(400);
  await pg.click('.shop-it >> nth=2'); await sleep(300); await pg.click('[data-act=confirmyes]'); await sleep(600);
  const e1=await pg.evaluate(()=>({pts:G.invOf(G.S.humans[0]).pts,bal:window.__gold}));
  ok(e1.pts===p0+300&&e1.bal===7250, nm+': pack de evolução M +300 pontos, -150 Ouro '+JSON.stringify(e1));
  // packs de jogadores
  for(const r of ((await pg.$$('.shop-it')).length>5?[0,1,2,3]:[])){ // packs de jogadores estão desligados na v1 (FEATURES.packs)
   const n0=await pg.evaluate(()=>Object.keys(G.S.players).length);
   await pg.click('.shop-it >> nth='+(4+r)); await sleep(300); await pg.click('[data-act=confirmyes]'); await sleep(700);
   const info=await pg.evaluate(r=>{const feats=[...document.querySelectorAll('.ov .rwfeat')].length; const rs=[...document.querySelectorAll('.ov .rwfeat .rarb')].map(x=>x.textContent); return {feats,rs};},r);
   const names=['Comum','Raro','Épico','Lendário'];
   ok(info.feats===3&&info.rs.includes(names[r])&&info.rs.every(x=>names.indexOf(x)>=Math.max(0,r-1)&&names.indexOf(x)<=r), nm+': pack '+names[r]+' → '+info.rs.join(','));
   if(r===3) await pg.screenshot({path:out+'/'+nm+'_pack.png'});
   await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  }
  // sem saldo
  await pg.click('.shopb'); await sleep(200);
  await pg.screenshot({path:out+'/'+nm+'_loja.png'});
  const ov=await pg.evaluate(()=>{const e=document.scrollingElement; return e.scrollWidth>innerWidth+1;});
  ok(!ov, nm+': sem scroll lateral');
  ok(errs.length===0, nm+': sem erros JS '+errs.join(';'));
  await ctx.close();
 }
 await b.close(); console.log(bad?'FALHAS: '+bad:'tudo ok'); process.exit(bad?1:0);
})();
