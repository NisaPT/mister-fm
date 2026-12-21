// v82: calendário redesenhado (Mês / Época / Jogos, dia com detalhes e atalhos, filtros). Abre e fecha no 📅 como na v64.
// Uso: node tools/v82-calendario.js [index.html] [viewports] [pasta das capturas]
const {chromium}=require('playwright');
require('./_land');
const file=require('path').resolve(process.argv[2]||require('path').join(__dirname,'..','src','index.html'));
const vps=(process.argv[3]||'390x844,844x390,1280x800').split(',');
const out=process.argv[4]||'/tmp/shots';
(async()=>{
 const b=await chromium.launch(); let fail=0; const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c)fail++;};
 for(const v of vps){ const [W,H]=v.split('x').map(Number); const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file://'+file); await pg.waitForTimeout(600);
  await pg.click('[data-act=newgame]'); await pg.waitForTimeout(300);
  await pg.click('[data-act=setn][data-n="1"]').catch(()=>{});
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await pg.waitForTimeout(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});});
  await pg.click('text=Começar a minha vez'); await pg.waitForTimeout(500);
  // avançar até à semana 35 (jogos já feitos para ver resultados)
  await pg.evaluate(()=>{ for(let i=0;i<34;i++){ const S=G.S; S.humans.forEach(x=>{x.done=true;x.rwq=[];x.lvq=[];}); G.autoLineup(S.clubs[S.humans[0].club]); G.endWeek(); } G.S.humans.forEach(h=>{h.rvq=[];}); });
  await pg.evaluate(()=>{document.querySelectorAll('.ov').forEach(e=>e.remove()); document.querySelector('[data-act=tab][data-t=home]').click();}); await pg.waitForTimeout(300);
  await pg.evaluate(()=>document.querySelector('#daychip').click()); await pg.waitForTimeout(500);
  ok(await pg.$('.nx-cal .calg')!==null, v+' 📅 abre o calendário (vista Mês)');
  ok(await pg.$$eval('.calg .cd.now',e=>e.length)===1, v+' hoje marcado');
  ok(await pg.$eval('.cal-nav b',e=>e.innerText).then(t=>/Fevereiro|Março/.test(t)), v+' abre no mês de hoje');
  await pg.addStyleTag({content:'.ov.rvaskov,.ov.rwov{display:none!important}'});
  const over=()=>pg.evaluate(()=>{const r=[...document.querySelectorAll('.nx-cal *')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&b.right>innerWidth+1&&!e.closest('.cal-f');}).map(e=>e.className);return {ph:document.documentElement.scrollWidth>innerWidth,r:r.slice(0,4)};});
  let o=await over(); ok(!o.ph&&!o.r.length, v+' sem cortes na largura '+o.r.join(','));
  await pg.screenshot({path:`${out}/v82_${v}_1mes.png`});
  // anterior: tem jogos já feitos; tocar num jogo mostra o resultado e atalhos
  await pg.click('[data-act=calm][data-d="-1"]'); await pg.waitForTimeout(300);
  const done=await pg.$('.calg .cd:has(.cdm.rV), .calg .cd:has(.cdm.rE), .calg .cd:has(.cdm.rD)');
  ok(!!done, v+' mês anterior com resultados');
  if(done){ await done.click(); await pg.waitForTimeout(400); ok(await pg.$('.cal-dt [data-act=fxdetail]')!==null, v+' dia de jogo: botão Marcadores'); ok(await pg.$('.cal-dt [data-act=calopp]')!==null, v+' dia de jogo: plantel do adversário'); await pg.screenshot({path:`${out}/v82_${v}_2jogo_feito.png`}); }
  // próximo jogo pelo KPI
  await pg.click('.nx-cal .nx-kpi[data-act=calgo]'); await pg.waitForTimeout(400);
  ok(await pg.$('.cal-dt [data-t=prep]')!==null, v+' próximo jogo: atalho Preparar o jogo');
  await pg.screenshot({path:`${out}/v82_${v}_3proximo.png`});
  // filtro aniversários
  const bd0=await pg.$$eval('.calg .cdi i',e=>e.filter(x=>x.textContent==='🎂').length);
  await pg.click('[data-act=calf][data-k=bd]'); await pg.waitForTimeout(300);
  const bd1=await pg.$$eval('.calg .cdi i',e=>e.filter(x=>x.textContent==='🎂').length);
  ok(bd1===0, v+' filtro tira os aniversários ('+bd0+' → '+bd1+')');
  await pg.click('[data-act=calf][data-k=bd]'); await pg.waitForTimeout(300);
  // vista Época
  await pg.click('[data-act=calv][data-k=e]'); await pg.waitForTimeout(400);
  ok(await pg.$$eval('.cym',e=>e.length)>=10, v+' vista Época com os meses');
  o=await over(); ok(!o.ph&&!o.r.length, v+' Época sem cortes '+o.r.join(','));
  await pg.screenshot({path:`${out}/v82_${v}_4epoca.png`,fullPage:true});
  await pg.click('.cym[data-k="0"]'); await pg.waitForTimeout(300);
  ok(await pg.$eval('.cal-nav b',e=>e.innerText).then(t=>/Agosto/.test(t)), v+' tocar num mês abre esse mês');
  // vista Jogos
  await pg.click('[data-act=calv][data-k=j]'); await pg.waitForTimeout(400);
  ok(await pg.$$eval('.clr',e=>e.length)>20, v+' vista Jogos com a lista');
  o=await over(); ok(!o.ph&&!o.r.length, v+' Jogos sem cortes '+o.r.join(','));
  await pg.screenshot({path:`${out}/v82_${v}_5jogos.png`});
  await pg.click('.clr.nx'); await pg.waitForTimeout(400);
  ok(await pg.$('.cal-dt [data-t=prep]')!==null, v+' tocar no próximo jogo da lista abre o dia');
  // atalho para a Preparação
  await pg.click('.cal-dt [data-t=prep]'); await pg.waitForTimeout(400);
  ok(await pg.evaluate(()=>!document.querySelector('.nx-cal')), v+' atalho abre a Preparação');
  // abrir e fechar no 📅 (v64)
  await pg.evaluate(()=>document.querySelector('#daychip').click()); await pg.waitForTimeout(300);
  ok(await pg.$('.nx-cal')!==null, v+' 📅 volta a abrir');
  await pg.evaluate(()=>document.querySelector('#daychip').click()); await pg.waitForTimeout(300);
  ok(await pg.$('.nx-cal')===null, v+' 📅 fecha (volta ao separador anterior)');
  ok(!errs.length, v+' sem erros '+errs.join(' | '));
  await ctx.close(); }
 await b.close(); console.log(fail?fail+' falhas':'tudo OK'); process.exit(fail?1:0);
})();
