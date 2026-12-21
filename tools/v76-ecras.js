// v73: capturas do futebol de 7/5 (Academia, escolha da equipa do torneio, jogo em direto, ficha)
// Uso: node tools/v76-ecras.js [index.html simples, sem Firebase] [tel,hor,pc] (capturas em /tmp/shots/v76)
const fs=require('fs'),os=require('os'),path=require('path');const {chromium}=require('playwright');
require('./_land');
const src=process.argv[2]||'/tmp/b/plain.html', vps=(process.argv[3]||'tel,hor,pc').split(','), out='/tmp/shots/v76';
const file=path.join(os.tmpdir(),'mister-v76-teste.html'); fs.writeFileSync(file, fs.readFileSync(src,'utf8').replace('var U = {','var U = window.__U = {'));
fs.mkdirSync(out,{recursive:true}); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const b=await chromium.launch(); let bad=0;
 for(const t of vps){ const [tag,W,H]={tel:['tel',390,844],hor:['hor',844,390],pc:['pc',1280,800]}[t]; const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file://'+file); await sleep(600);
  await pg.click('[data-act=newgame]'); await sleep(300); await pg.click('[data-act=setn][data-n="1"]');
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};}); const c=G.S.clubs[G.S.humans[0].club]; c.ac=30; G.seedEsc(c); G.buildIndex();});
  await pg.click('text=Começar a minha vez'); await sleep(500);
  const go=(a,k,v)=>pg.evaluate(([a,k,v])=>{document.querySelectorAll('.ov').forEach(e=>e.remove());const b=document.createElement('button');b.dataset.act=a;if(k)b.dataset[k]=v;document.body.appendChild(b);b.click();b.remove();},[a,k,v]);
  const shot=async n=>{await pg.screenshot({path:`${out}/${tag}_${n}.png`}); const cut=await pg.evaluate(()=>{const o=[];document.querySelectorAll('.ov button, .modal button, .nx button').forEach(b=>{const r=b.getBoundingClientRect(); if(r.width&&(r.right>innerWidth+1||b.scrollWidth>b.clientWidth+2))o.push(b.textContent.trim().slice(0,30));}); return o;}); if(cut.length){bad++;console.log(tag,n,'botões cortados',cut);} };
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  await go('tab','t','youth'); await sleep(700); await shot('1academia');
  await go('ysub','s','acd'); await sleep(500); await shot('2escaloes');
  // semana do torneio
  await pg.evaluate(()=>{G.S.week=G.YT[0].w; G.S.humans[0].ytour=null;}); await go('ysub','s','tor'); await sleep(400);
  await go('ytplay'); await sleep(700); await shot('3escolha');
  const n=await pg.evaluate(()=>[document.querySelectorAll('.wtp.on').length,document.querySelectorAll('.wtp.bn').length,[...document.querySelectorAll('#wtform option')].map(o=>o.textContent).join('|')]); console.log(tag,'titulares/banco/sistemas',n);
  await pg.evaluate(()=>document.querySelector('[data-act=wtgo]').click()); await sleep(800);
  await pg.evaluate(()=>{const b=document.getElementById('playbtn'); b&&b.click();}); await sleep(5000); await shot('4jogo_direto');
  const dots=await pg.evaluate(()=>document.querySelectorAll('#dots .dt').length); console.log(tag,'jogadores no relvado',dots);
  await pg.evaluate(()=>{const b=document.querySelector('[data-act=mtab][data-t=ct]'); b&&b.click();}); await sleep(400); await shot('5tatica_jogo');
  const fs7=await pg.evaluate(()=>[...document.querySelectorAll('[data-lform] option')].map(o=>o.textContent).join('|')); console.log(tag,'sistemas no jogo',fs7);
  // ficha de um juvenil
  await pg.evaluate(()=>{const p=G.escList(G.S.humans[0].club,2)[0]; window.__U.live=null; window.__U.screen='game'; }); await go('tab','t','youth'); await sleep(300);
  const pid=await pg.evaluate(()=>G.escList(G.S.humans[0].club,2)[0].id); await go('player','p',pid); await sleep(600); await shot('6ficha_juvenil');
  if(errs.length){bad++;console.log(tag,'ERROS',errs.slice(0,5));}
  await ctx.close(); }
 await b.close(); console.log(bad?'PROBLEMAS: '+bad:'OK'); process.exit(bad?1:0); })();
