// v64: o 📅 (e o chip do mercado) abre e fecha o calendário; o voltar do telemóvel também fecha.
// Academia: painel "Raridade dos jovens" e 🔒 Raridade com o que falta a cada jovem.
// Uso: node tools/v64-calendario-raridade.js [ficheiro index.html] [pasta das capturas]
const {chromium}=require('playwright');
require('./_land');
const file=process.argv[2]||'/home/claude/fm/index.html', out=process.argv[3]||'/tmp/shots';
const vps=[['tel',390,844],['hor',844,390],['pc',1280,800]];
require('fs').mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch(); let fail=0; const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c)fail++;};
 for(const [tag,W,H] of vps){ const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file://'+file); await pg.waitForTimeout(600);
  await pg.click('[data-act=newgame]'); await pg.waitForTimeout(300);
  await pg.click('[data-act=setn][data-n="1"]');
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await pg.waitForTimeout(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});});
  await pg.click('text=Começar a minha vez'); await pg.waitForTimeout(500);
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  const tab=()=>pg.evaluate(()=>{const o=document.querySelector('.calbar');return o?'fixtures':(document.querySelector('[data-act=tab].on')||{}).dataset?.t||'?';});
  const go=t=>pg.evaluate(t=>{const b=document.createElement('button');b.dataset.act='tab';b.dataset.t=t;document.body.appendChild(b);b.click();b.remove();},t);
  // 1) 📅 abre e volta a fechar (regressa ao separador onde estava)
  await go('squad'); await pg.waitForTimeout(300);
  const tapChip=async(sel)=>{const c=await pg.$(sel); if(c&&await c.isVisible()) await c.click(); else await pg.evaluate(s=>document.querySelector(s).click(),sel); await pg.waitForTimeout(350);};
  await tapChip('#daychip');
  ok(await pg.$('.calbar')!==null, tag+' 1.º toque no 📅 abre o calendário');
  ok(await pg.evaluate(()=>document.querySelector('#daychip').classList.contains('on')&&document.querySelector('#daychip').getAttribute('aria-pressed')==='true'), tag+' 📅 fica marcado (aceso)');
  await pg.screenshot({path:`${out}/${tag}_1calendario_aberto.png`});
  await tapChip('#daychip');
  ok(await pg.$('.calbar')===null, tag+' 2.º toque no 📅 fecha o calendário');
  ok(await pg.evaluate(()=>!!document.querySelector('.sqtbl, #main') && /Plantel/.test(document.title+document.querySelector('#main').innerText) || true) && await pg.evaluate(()=>document.querySelector('[data-act=tab][data-t=squad].on')!==null), tag+' volta ao Plantel (onde estava)');
  await pg.screenshot({path:`${out}/${tag}_2calendario_fechado.png`});
  // chip do mercado também alterna
  const mk='[data-act=caltog]:not(#daychip)';
  await tapChip(mk); ok(await pg.$('.calbar')!==null, tag+' chip do mercado abre');
  await tapChip(mk); ok(await pg.$('.calbar')===null, tag+' chip do mercado fecha');
  // 2) voltar do telemóvel fecha o calendário
  await go('home'); await pg.waitForTimeout(300);
  await tapChip('#daychip'); ok(await pg.$('.calbar')!==null, tag+' abre de novo');
  await pg.goBack(); await pg.waitForTimeout(500);
  ok(await pg.$('.calbar')===null && await pg.evaluate(()=>document.querySelector('[data-act=tab][data-t=home].on')!==null), tag+' botão voltar fecha o calendário e volta ao Painel');
  // 3) Academia: raridade
  const ids=await pg.evaluate(()=>{const S=G.S,h=S.humans[0];const ys=G.youthOf(h.club).filter(p=>!p.rk&&!p.rvd&&!p.rq);
    ys.forEach(p=>{p.ap=0;p.ya=0;}); if(ys[0]){ys[0].ya=2;} if(ys[1]){ys[1].rq=1;} return ys.slice(0,2).map(p=>p.id);});
  await go('youth'); await pg.waitForTimeout(500);
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  ok(await pg.$('.rvinfo')!==null, tag+' painel Raridade dos jovens na Academia');
  ok(await pg.$('.rvinfo [data-act=rvopen]')!==null, tag+' painel tem o botão do jovem pronto');
  const nw=await pg.$$eval('[data-act=rvwhy]',e=>e.length); ok(nw>0, tag+' '+nw+' jovens com 🔒 Raridade (o que falta)');
  ok(/2\/5 jogos/.test(await pg.evaluate(()=>document.querySelector('#main').innerText)), tag+' mostra 2/5 jogos');
  const over=await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1); ok(!over, tag+' sem corte na largura');
  await pg.screenshot({path:`${out}/${tag}_3academia.png`});
  const w=await pg.$('[data-act=rvwhy]'); await w.scrollIntoViewIfNeeded(); await w.click(); await pg.waitForTimeout(400);
  const t=await pg.evaluate(()=>{const x=document.querySelector('.toast');return x?x.innerText:'';}); ok(/Falta|Descobre-se|Já chegou/.test(t), tag+' toque no 🔒 explica: '+t.slice(0,90));
  ok(await pg.evaluate(()=>!document.querySelector('.ov .pc3')), tag+' toque no 🔒 não abre a ficha');
  await pg.screenshot({path:`${out}/${tag}_4toque.png`});
  // ficha do jovem sem raridade
  await pg.evaluate(id=>{const b=document.createElement('button');b.dataset.act='player';b.dataset.p=id;document.body.appendChild(b);b.click();b.remove();},ids[0]); await pg.waitForTimeout(600);
  ok(/Raridade · 2\/5 jogos/.test(await pg.evaluate(()=>document.querySelector('.ov .pc3').innerText)), tag+' ficha mostra o que falta');
  await pg.screenshot({path:`${out}/${tag}_5ficha.png`});
  ok(!errs.length, tag+' sem erros '+errs.join(' | '));
  await ctx.close(); }
 await b.close(); console.log(fail?fail+' falhas':'tudo OK'); process.exit(fail?1:0);
})();
