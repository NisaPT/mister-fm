// v63: toque no 📅 abre o calendário; barra da época, períodos e janelas de mercado mais longas.
// Uso: node tools/v63-calendario.js [ficheiro index.html] [viewports]
const {chromium}=require('playwright');
require('./_land');
const file=process.argv[2]||'/home/claude/fm/index.html';
const vps=(process.argv[3]||'390x844,844x390,1280x800').split(',');
(async()=>{
 const b=await chromium.launch(); let fail=0; const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c)fail++;};
 for(const v of vps){ const [W,H]=v.split('x').map(Number); const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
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
  ok(await pg.evaluate(()=>G.WINDOW(7)&&G.WINDOW(9)&&!G.WINDOW(10)&&G.WINDOW(22)&&G.WINDOW(29)&&!G.WINDOW(30)&&!G.WINDOW(21)), v+' janelas 1-9 e 22-29');
  const chip=await pg.$('#daychip'); const vis=chip&&await chip.isVisible();
  console.log(v,'chip 📅 visível:',vis);
  if(vis){ await chip.click(); await pg.waitForTimeout(400); }
  else { await pg.evaluate(()=>document.querySelector('#daychip').click()); await pg.waitForTimeout(400); }
  ok(await pg.$('.calbar')!==null, v+' tocar no 📅 abre o calendário');
  ok(await pg.$$eval('.calbar .cw',e=>e.length)===50, v+' barra com 50 semanas');
  ok(await pg.$$eval('.calbar .cw.mk',e=>e.length)===17, v+' 17 semanas de mercado (9+8)');
  const over=await pg.evaluate(()=>({ph:document.documentElement.scrollWidth>innerWidth, bar:document.querySelector('.calbar').getBoundingClientRect().right<=innerWidth+1}));
  ok(!over.ph&&over.bar, v+' sem corte na largura');
  await pg.screenshot({path:`/tmp/shots/v63_${v}_1calendario.png`});
  await pg.click('.calbar .cw[data-w="14"]'); await pg.waitForTimeout(900);
  await pg.screenshot({path:`/tmp/shots/v63_${v}_2semana14.png`});
  // mercado: chip também abre; aviso do painel
  await pg.evaluate(()=>{G.S.week=8;}); await pg.evaluate(()=>document.querySelector('[data-act=tab][data-t=home]').click()); await pg.waitForTimeout(300);
  const txt=await pg.evaluate(()=>document.querySelector('#main').innerText);
  ok(/Mercado aberto até à semana 9/.test(txt), v+' painel: mercado aberto até à semana 9');
  await pg.evaluate(()=>{G.S.week=27;document.querySelector('#daychip').click();}); await pg.waitForTimeout(400);
  ok(/Mercado aberto até/.test(await pg.evaluate(()=>document.querySelector('.calnow').innerText)), v+' semana 27 ainda com mercado aberto');
  await pg.screenshot({path:`/tmp/shots/v63_${v}_3inverno.png`});
  await pg.evaluate(()=>{G.S.week=12;document.querySelector('#daychip').click();}); await pg.waitForTimeout(400);
  await pg.screenshot({path:`/tmp/shots/v63_${v}_4outono.png`,fullPage:true});
  ok(!errs.length, v+' sem erros '+errs.join(' | '));
  await ctx.close(); }
 await b.close(); console.log(fail?fail+' falhas':'tudo OK'); process.exit(fail?1:0);
})();
