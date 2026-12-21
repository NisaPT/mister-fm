// v65: mensagens por ordem de data, barra das obras, Relógios da Construção (inventário, recompensas, fim do jogo)
// Uso: node tools/v65-ecras.js [ficheiro index.html] [pasta das capturas]
const {chromium}=require('playwright');
require('./_land');
const file=process.argv[2]||'/home/claude/fm/index.html', out=process.argv[3]||'/tmp/shots/v65';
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
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  const go=t=>pg.evaluate(t=>{document.querySelectorAll('.ov').forEach(e=>e.remove());const b=document.createElement('button');b.dataset.act='tab';b.dataset.t=t;document.body.appendChild(b);b.click();b.remove();},t);
  // obras e relógios
  await pg.evaluate(()=>{const S=G.S,c=S.clubs[S.humans[0].club]; c.bal=5e8; G.facUpgrade(0,'tr'); G.facUpgrade(0,'ac'); G.stadExpand(0,10); const i=G.invOf(S.humans[0]); i.cd=0; i.cw=2; i.cm=1;
    // hat-trick forçado no próximo jogo
    const o=G.applyResult; G.applyResult=function(f,r){ const me=c.id, sd=f.h===me?0:f.a===me?1:-1; if(sd>=0&&!window.__ht){ window.__ht=1; const xi=r.xi[sd]; for(let k=0;k<3;k++) r.ev.push({t:'g',side:sd,min:85+k,p:xi[10],as:xi[9]}); if(sd===0) r.hg+=3; else r.ag+=3; } return o(f,r); };
  });
  // avançar os dias até ao jogo
  for(let k=0;k<40;k++){
    const st=await pg.evaluate(()=>{const b=document.querySelector('[data-act=endturn]'); const a=document.querySelector('#autobtn'); return (b?b.textContent:'')+'|'+(a?a.textContent:'');});
    if(/Jogar jornada/.test(st) && /Dia do jogo/.test(st)) break;
    await pg.evaluate(()=>{document.querySelectorAll('.ov').forEach(e=>e.remove()); const a=document.querySelector('[data-act=readall]'); const n=document.querySelector('[data-act=tab][data-t=news]'); n&&n.click(); const r=document.querySelector('[data-act=readall]'); r&&r.click(); U_=0;});
    await pg.evaluate(()=>{const a=document.querySelector('#autobtn'); a&&!a.disabled&&!/Parar/.test(a.textContent)&&a.click()});
    await sleep(900);
  }
  await pg.evaluate(()=>document.querySelector('[data-act=endturn]').click()); await sleep(1500);
  if(await pg.locator('[data-act=beginturn]').count()){ await pg.click('[data-act=beginturn]'); await sleep(800); }
  await pg.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^Rápido$/.test(x.textContent.trim())); b&&b.click(); const p=document.querySelector('#playbtn'); p&&p.click();});
  for(let i=0;i<90 && !(await pg.locator('#fin2').count());i++){ await pg.evaluate(()=>{const s=document.querySelector('[data-act=skip]'); s&&s.click(); const p=document.querySelector('#playbtn'); if(p&&/Continuar|Retomar|2\.ª|Começar/.test(p.textContent)) p.click();}); await sleep(700); }
  await sleep(2500);
  const ck=await pg.$('.fck'); ok(!!ck, tag+' fim do jogo mostra o Relógio da Construção');
  if(ck) await ck.scrollIntoViewIfNeeded(); await sleep(300);
  await pg.screenshot({path:`${out}/${tag}_1fim_relogio.png`});
  // sair do fim do jogo e dos resultados
  for(let i=0;i<20;i++){ if(await pg.locator('#autobtn').count() && !(await pg.locator('.ov').count())) break; await pg.evaluate(()=>{const b=document.querySelector('[data-act=finskip]'); b&&b.click(); const f=document.querySelector('[data-act=finok], [data-act=aftres], [data-act=beginturn], .ov [data-act=closeov]'); f&&f.click();}); await sleep(900); }
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  console.log(tag,'estado',await pg.evaluate(()=>{const h=G.S.humans[0]; return 'sem '+G.S.week+' ecrã '+(document.querySelector('#autobtn')?'jogo':'outro')+' relógios: '+h.msgs.filter(m=>/Relógio/.test(m.t)).map(m=>G.msgDate(m)+' '+m.b.slice(0,80)).join(' / ');}));
  await pg.evaluate(()=>{const h=G.S.humans[0]; h.rwq=[]; h.lvq=[]; document.querySelectorAll('.ov').forEach(e=>e.remove());});
  const inv=await pg.evaluate(()=>G.invOf(G.S.humans[0]).cd); ok(inv>=1, tag+' relógio de 1 dia no inventário ('+inv+')');
  // avançar 3 dias da semana nova
  for(let k=0;k<3;k++){ await pg.evaluate(()=>{document.querySelectorAll('.ov').forEach(e=>e.remove()); const a=document.querySelector('#autobtn'); a&&!a.disabled&&!/Parar/.test(a.textContent)&&a.click()}); await sleep(1300); await pg.evaluate(()=>{const a=document.querySelector('#autobtn'); a&&/Parar/.test(a.textContent)&&a.click()}); await sleep(200); }
  await go('news'); await pg.evaluate(()=>document.querySelectorAll('#toasts > *').forEach(e=>e.remove())); await sleep(400);
  const chk=await pg.evaluate(()=>{const S=G.S,h=S.humans[0],ids=[...document.querySelectorAll('.msg[data-id]')].map(e=>+e.dataset.id); const by={}; h.msgs.forEach(m=>by[m.id]=m); const key=m=>{const x=G.msgWhen(m);return (x.s*100+x.w)*10+x.d;};
    const ks=ids.map(i=>key(by[i])); let bad=0; for(let i=1;i<ks.length;i++) if(ks[i]>ks[i-1]) bad++; const today=(S.season*100+S.week)*10+(S.dayNow||0); const fut=ks.filter(k=>k>today).length;
    const top=ids.slice(0,6).map(i=>by[i].t+' · '+G.msgDate(by[i])); return {n:ids.length,bad,fut,top,today:(document.querySelector('#daychip')||{}).textContent};});
  console.log(tag,'hoje',chk.today,'\n  '+chk.top.join('\n  '));
  ok(chk.bad===0, tag+' mensagens por ordem de data ('+chk.n+')'); ok(chk.fut===0, tag+' nenhuma mensagem com data depois de hoje');
  await pg.screenshot({path:`${out}/${tag}_2mensagens.png`});
  // Clube: barras das obras
  await go('club'); await sleep(500);
  const nb=await pg.$$eval('.pjb',e=>e.length); ok(nb>=4, tag+' Clube mostra barras das obras ('+nb+')');
  await pg.screenshot({path:`${out}/${tag}_3clube_obras.png`});
  const fac=await pg.$('.fac .pjb'); if(fac){ await fac.scrollIntoViewIfNeeded(); await sleep(200); await pg.screenshot({path:`${out}/${tag}_4instalacoes.png`}); }
  const before=await pg.evaluate(()=>G.projInfo(G.S.clubs[G.S.humans[0].club],G.projOf(G.S.clubs[G.S.humans[0].club],'tr')).left);
  await pg.click('.pjsum [data-act=clkopen][data-k=tr]'); await sleep(400);
  await pg.evaluate(()=>document.querySelectorAll('#toasts > *').forEach(e=>e.remove())); await pg.screenshot({path:`${out}/${tag}_5acelerar.png`});
  await pg.click('.ov [data-act=clkuse][data-c=cw]'); await sleep(500);
  const after=await pg.evaluate(()=>G.projInfo(G.S.clubs[G.S.humans[0].club],G.projOf(G.S.clubs[G.S.humans[0].club],'tr')).left);
  ok(after===before-6, tag+' relógio de 1 semana: '+before+' → '+after+' dias');
  // cortes horizontais
  const ov=await pg.evaluate(()=>[...document.querySelectorAll('.pjb, .pjb *')].filter(e=>{const r=e.getBoundingClientRect(); return r.width&&(r.right>innerWidth+1||r.left<-1);}).length); ok(ov===0, tag+' barras sem cortes');
  // Academia
  await go('youth'); await sleep(500); const ya=await pg.$('#main .pjb'); ok(!!ya, tag+' Academia mostra a barra da obra'); if(ya){ await ya.scrollIntoViewIfNeeded(); await sleep(200);} await pg.screenshot({path:`${out}/${tag}_6academia.png`});
  // Inventário
  await go('coach'); await sleep(500); const iv=await pg.$('[data-act=invuse][data-k=cd]'); ok(!!iv, tag+' inventário com relógios'); await pg.evaluate(()=>{document.querySelectorAll('#toasts > *').forEach(e=>e.remove()); const e=document.querySelector('[data-act=invuse][data-k=cw]'); e&&e.scrollIntoView({block:'center'});}); await sleep(300); await pg.screenshot({path:`${out}/${tag}_7inventario.png`});
  // Recompensa de nível com relógios
  await pg.evaluate(()=>{const h=G.S.humans[0]; h.rwq=[]; h.rwq.push({L:12,it:['cm','cw','cd','pts','lvl','cash'],pk:[],rc:[0,0,0,0,0,1,1,2,2,3],pi:-1,pid:null});}); await go('coach'); await sleep(300);
  if(!(await pg.locator('.rwov').count())) await pg.evaluate(()=>document.querySelector('[data-act=rwopen]').click()); await sleep(600);
  await pg.click('.rwc[data-i="0"]'); await sleep(900); await pg.click('.rwc[data-i="1"]'); await sleep(2200);
  await pg.screenshot({path:`${out}/${tag}_8recompensa.png`});
  const inv2=await pg.evaluate(()=>{const i=G.invOf(G.S.humans[0]); return [i.cm,i.cw];}); ok(inv2[0]===2&&inv2[1]===2, tag+' cartas dos relógios entram no inventário ('+inv2+')');
  ok(errs.length===0, tag+' sem erros '+errs.join(' | '));
  await ctx.close();
 }
 await b.close(); console.log(fail?'FALHAS '+fail:'TUDO OK');
})();
