const {chromium}=require('playwright');
require('./_land');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
exports.sleep=sleep;
exports.VPS={tel:['tel',390,844],hor:['hor',760,330],hor2:['hor2',785,360],pc:['pc',1280,800]};
exports.start=async function(b,[tag,W,H],club='Guimar'){
  const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob});
  const pg=await ctx.newPage(); pg.errs=[]; pg.on('pageerror',e=>pg.errs.push(String(e)));
  await pg.goto('file:///tmp/index-nofb.html'); await sleep(600);
  await pg.screenshot({path:`/tmp/shots/v97/${tag}_00inicio.png`});
  await pg.click('[data-act=newgame]'); await sleep(300);
  await pg.screenshot({path:`/tmp/shots/v97/${tag}_01novojogo.png`});
  await pg.click('[data-act=setn][data-n="1"]');
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>new RegExp(club).test(x))});
  await pg.screenshot({path:`/tmp/shots/v97/${tag}_02novojogo2.png`});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:90000});
  await pg.screenshot({path:`/tmp/shots/v97/${tag}_03comecar.png`});
  return pg;
};
exports.checks=function(){ return `(()=>{
 const vw=innerWidth,vh=innerHeight,out=[];
 const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
 const name=e=>(e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\\s+/).slice(0,2).join('.'):'')+(e.dataset&&e.dataset.act?'[act='+e.dataset.act+']':''))+' "'+(e.textContent||'').trim().replace(/\\s+/g,' ').slice(0,30)+'"';
 const de=document.documentElement; if(de.scrollWidth>vw+1) out.push('PAGE-H-SCROLL '+de.scrollWidth+'>'+vw);
 document.querySelectorAll('button,[data-act],a,select,input').forEach(e=>{ if(!vis(e))return; const r=e.getBoundingClientRect();
   // cortado pelo ecrã
   if(r.right>vw+1||r.left<-1) out.push('FORA-ECRA '+name(e)+' l'+Math.round(r.left)+' r'+Math.round(r.right));
   if(r.height<30||r.width<30){ if(r.height>0&&!e.closest('.ptr')) out.push('ALVO-PEQUENO '+Math.round(r.width)+'x'+Math.round(r.height)+' '+name(e)); }
   // cortado por ancestral com overflow
   let p=e.parentElement; while(p&&p!==document.body){ const s=getComputedStyle(p); if(/hidden|clip/.test(s.overflowX)){ const pr=p.getBoundingClientRect(); if(r.right>pr.right+2||r.left<pr.left-2){ out.push('CORTADO-PELO-PAI '+name(e)+' pai '+name(p)); break;} } p=p.parentElement; }
 });
 document.querySelectorAll('*').forEach(e=>{ if(!vis(e)||e.children.length>0&&!/ellipsis/.test(getComputedStyle(e).textOverflow))return; const s=getComputedStyle(e);
   if((s.textOverflow==='ellipsis'||/hidden/.test(s.overflow))&&e.scrollWidth>e.clientWidth+1&&e.textContent.trim()) out.push('TEXTO-TRUNCADO '+name(e)+' '+e.scrollWidth+'>'+e.clientWidth);
 });
 return [...new Set(out)].slice(0,40);})()`;};
