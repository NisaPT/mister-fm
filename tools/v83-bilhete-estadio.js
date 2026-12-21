// v83: Bilhete de nível também amplia o estádio (+10% de lugares na hora, sem custos)
// Uso: node tools/v83-bilhete-estadio.js [index.html sem Firebase (src/index.html)] [pasta] [tel,hor,pc]
const {chromium}=require('playwright');
require('./_land');
const file=require('path').resolve(process.argv[2]||'src/index.html'), out=process.argv[3]||'/tmp/shots/v83';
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
  const go=t=>pg.evaluate(t=>{document.querySelectorAll('.ov').forEach(e=>e.remove());const b=document.createElement('button');b.dataset.act='tab';b.dataset.t=t;document.body.appendChild(b);b.click();b.remove();},t);
  const clr=()=>pg.evaluate(()=>document.querySelectorAll('#toasts > *').forEach(e=>e.remove()));
  // motor
  if(tag==='tel'){
    const r=await pg.evaluate(()=>{const S=G.S,h=S.humans[0],c=S.clubs[h.club],inv=G.invOf(h),R={};
      inv.lvl=0; R.none=G.invLvlStad(0).ok;
      inv.lvl=3; const c0=c.cap,b0=c.bal; const x=G.invLvlStad(0); R.one={ok:x.ok,seats:c.cap-c0,exp:Math.round(c0*0.1),bal:c.bal-b0,left:inv.lvl};
      // com ampliação em curso: o limite conta os lugares pendentes
      c.bal=5e8; G.stadExpand(0,40); const pend=c.proj.filter(p=>p.k==='cap')[0].seats; c.cap=G.stadMax(c)-pend-50; R.nearLimit=G.lvlStadPlan(c); R.blocked=G.invLvlStad(0).ok;
      c.cap=G.stadMax(c)-pend-3000; const c1=c.cap; const y=G.invLvlStad(0); R.last={ok:y.ok,seats:c.cap-c1,tot:c.cap+pend,max:G.stadMax(c)};
      return R;});
    ok(r.none===false,'sem bilhetes não amplia');
    ok(r.one.ok && r.one.seats===r.one.exp && r.one.bal===0 && r.one.left===2,'amplia +10% ('+r.one.seats+' lugares) sem custos e gasta 1 bilhete');
    ok(r.nearLimit===null && r.blocked===false,'no limite (contando a obra em curso) não deixa usar');
    ok(r.last.ok && r.last.tot<=r.last.max,'perto do limite amplia só até ao limite ('+r.last.seats+'; total '+r.last.tot+' ≤ '+r.last.max+')');
    await pg.evaluate(()=>{const S=G.S,h=S.humans[0],c=S.clubs[h.club]; c.proj=[]; c.cap=c.cap0; c.lic=0;});
  }
  await pg.evaluate(()=>{const S=G.S,h=S.humans[0],c=S.clubs[h.club]; G.invOf(h).lvl=2;});
  // Clube → Estádio
  await go('club'); await sleep(400); await pg.evaluate(()=>{const b=document.querySelector('[data-act=clsub][data-v=std]')||[...document.querySelectorAll('[data-act=clsub]')].find(x=>/Estádio/.test(x.textContent)); b&&b.click();}); await sleep(400); await clr();
  const opt=await pg.$('.nx-opt.lvl'); ok(!!opt, tag+' Estádio mostra o botão do Bilhete de nível');
  if(opt){ await opt.scrollIntoViewIfNeeded(); await sleep(200); }
  const cut=await pg.evaluate(()=>[...document.querySelectorAll('.nx-opt, .nx-opt *')].filter(e=>{const r=e.getBoundingClientRect(); return r.width&&(r.right>innerWidth+1||r.left<-1||e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow!=='visible');}).length); ok(cut===0, tag+' botões do estádio sem cortes');
  await pg.screenshot({path:`${out}/${tag}_1estadio.png`});
  if(opt){ await opt.click(); await sleep(400); await clr(); }
  const mb=await pg.$('.ov [data-act=invlvl][data-k=cap]'); ok(!!mb, tag+' janela do bilhete tem o Estádio com o efeito');
  await pg.screenshot({path:`${out}/${tag}_2janela.png`});
  const c0=await pg.evaluate(()=>G.S.clubs[G.S.humans[0].club].cap);
  if(mb){ await mb.click(); await sleep(500); }
  const st=await pg.evaluate(()=>({cap:G.S.clubs[G.S.humans[0].club].cap,lvl:G.invOf(G.S.humans[0]).lvl,t:(document.querySelector('#toasts')||{}).textContent}));
  ok(st.cap>c0 && st.lvl===1, tag+' usar: '+c0+' → '+st.cap+' lugares; fica 1 bilhete');
  await sleep(300); await pg.screenshot({path:`${out}/${tag}_3aplicado.png`});
  ok(errs.length===0, tag+' sem erros '+errs.join(' | '));
  await ctx.close();
 }
 await b.close(); console.log(fail?fail+' falha(s)':'tudo OK'); process.exit(fail?1:0);
})();
