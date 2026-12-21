// v131: biblioteca comum dos testes do jogo ao vivo (abre um jogo real no browser e deixa-o a correr).
const {chromium}=require('playwright');
require('./_land'); const path=require('path');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
exports.sleep=sleep;
exports.file='file://'+path.resolve(process.env.MISTER_HTML||'index.html');
exports.open=async function(vp,opt={}){
  const [W,H]=vp.split('x').map(Number), mob=W<900||H<500;
  const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:opt.dsf||1,hasTouch:mob,isMobile:mob});
  const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
  await pg.route(/gstatic\.com|googleapis\.com/,r=>r.abort()); await pg.goto(exports.file); await sleep(2500); await pg.evaluate(()=>{const g=document.querySelector('[data-act=guest]'); g&&g.click();}); await sleep(600);
  await pg.evaluate(()=>{document.querySelector("[data-act=newgame]").click()}); await sleep(300);
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});});
  await pg.click('text=Começar a minha vez'); await sleep(400);
  for(let k=0;k<120 && !(await pg.$('#playbtn'));k++){
    await pg.evaluate(()=>{document.querySelectorAll('.ov').forEach(e=>e.remove()); const b=document.querySelector('[data-act=endturn]'); if(b&&/Jogar|Concluir|Avançar/.test(b.textContent)) b.click(); else {const a=document.querySelector('#autobtn'); a&&!a.disabled&&!/Parar/.test(a.textContent)&&a.click();} const t=document.querySelector('#toasts button'); t&&t.click(); const r=document.querySelector('[data-act=readall]'); r&&r.click(); const bt=document.querySelector('[data-act=beginturn]'); bt&&bt.click();});
    await sleep(700);
  }
  if(!(await pg.$('#playbtn'))) throw new Error('sem jogo ao vivo em '+vp);
  return {b,ctx,pg,errs};
};
// avança o jogo sozinho: carrega "Começar/Retomar", trata do intervalo, lesões e conselhos do adjunto
exports.pump=async function(pg){
  return pg.evaluate(()=>{ const L=window.misterLive(); if(!L) return 'nolive'; const M=L.m; if(M.done) return 'done';
    if(L.paused){ document.querySelectorAll('.advpop [data-act=advno]').forEach(b=>b.click());
      if(M.injP!=null && M.injSide!=null){ try{M.forceSub(M.injSide,M.injP,M.min);}catch(e){} M.injP=null; }
      const p=document.querySelector('#playbtn'); if(p){p.click(); return 'resumed';} }
    return 'run'; });
};
exports.speed=async function(pg,ms){ await pg.evaluate(ms=>{const b=document.querySelector('[data-act=speed][data-s="'+ms+'"]'); b&&b.click(); window.misterLive().noadv=true;},ms); };
