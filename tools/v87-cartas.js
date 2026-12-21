// v87: 20 cartas de juniores ao desbloquear a Academia
// Uso: node tools/v87-cartas.js [src/index.html (sem Firebase)] [pasta] [tel,hor,pc]
const {chromium}=require('playwright');
require('./_land');
const file=require('path').resolve(process.argv[2]||'src/index.html'), out=process.argv[3]||'/tmp/shots/v87';
const vps=(process.argv[4]||'tel,hor,pc').split(',').map(t=>({tel:['tel',390,844],hor:['hor',844,390],pc:['pc',1280,800]}[t]));
require('fs').mkdirSync(out,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch(); let fail=0; const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c)fail++;};
 for(const [tag,W,H] of vps){ const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  const trig=()=>pg.evaluate(()=>{const b=document.createElement('button');b.dataset.act='tab';b.dataset.t='squad';document.body.appendChild(b);b.click();b.remove();});
  await pg.goto('file://'+file); await sleep(600);
  await pg.click('[data-act=newgame]'); await sleep(300);
  await pg.click('[data-act=setn][data-n="1"]');
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  const st=await pg.evaluate(()=>{const h=G.S.humans[0];const c=h.yc.cd;return {n:c.length,r:[0,1,2,3].map(r=>c.filter(x=>x===r).length),lv:G.coachLv(h),jun0:G.juniors(h.club).length};});
  ok(st.n===20&&st.r.join()==='11,5,3,1',tag+' baralho 20 cartas 11/5/3/1: '+st.r.join('/')); ok(st.lv===1,tag+' nível 1 no início');
  await pg.click('text=Começar a minha vez'); await sleep(500);
  for(let k=0;k<3&&(await pg.$('.ov'));k++){ const bt=await pg.$('.ov [data-act=tzskip],.ov [data-act=closeov],.ov [data-act=lvok]'); if(!bt)break; await bt.click(); await sleep(300); }
  ok(!(await pg.$('.ycov')),tag+' sem cartas antes de desbloquear a academia');
  // desbloquear a academia (nível 3)
  await pg.evaluate(()=>{const h=G.S.humans[0];h.tut={base:1};h.tz={home:1,news:1,squad:1,tactics:1,fixtures:1,league:1,coach:1,transfers:1,youth:1};G.coachXp(h,20,'teste');});
  await trig(); await sleep(600);
  // fecha o mini tutorial do nível 3, se houver
  for(let k=0;k<4&&!(await pg.$('.ycov'));k++){ const bt=await pg.$('.ov [data-act=tzskip],.ov [data-act=lvok],.ov [data-act=closeov]'); if(!bt)break; await bt.click(); await sleep(400); }
  if(!(await pg.$('.ycov'))) console.log(JSON.stringify(await pg.evaluate(()=>({lvq:G.S.humans[0].lvq,xp:G.S.humans[0].xp,cur:!!G.ycCur(G.S.humans[0]),ov:[...document.querySelectorAll('.ov')].map(o=>o.className+':'+o.textContent.slice(0,80))}))));
  ok(!!(await pg.$('.ycov')),tag+' ecrã das 20 cartas aparece');
  await sleep(1500);
  ok((await pg.$$('.ycg .rwc')).length===20,tag+' 20 cartas');
  const dark=await pg.evaluate(()=>[...document.querySelectorAll('.ycg .rwc')].every(x=>!x.classList.contains('on')&&!x.querySelector('.rwf').textContent.trim()));
  ok(dark,tag+' todas viradas para baixo, sem raridade visível');
  await pg.screenshot({path:`${out}/${tag}_1cartas.png`});
  // recarregar a meio: gravar/carregar mantém
  await pg.click('.ycg .rwc[data-i="0"]'); await sleep(1400);
  await pg.click('.ycg .rwc[data-i="5"]'); await sleep(1400);
  const mid=await pg.evaluate(()=>{const s=G.serialize();G.load(s);return G.S.humans[0].yc.pk.join();}); ok(mid==='0,5',tag+' picks guardados no save: '+mid);
  await pg.evaluate(()=>{document.querySelectorAll('.ov').forEach(e=>e.remove());}); await trig(); await sleep(600);
  ok(!!(await pg.$('.ycov')),tag+' reabre a meio'); ok((await pg.$$('.ycg .rwc.on')).length===2,tag+' 2 cartas já viradas ao reabrir'); await sleep(800);
  for(const i of [1,2,3,4]){ await pg.click(`.ycg .rwc[data-i="${i}"]`); await sleep(1300); }
  await pg.screenshot({path:`${out}/${tag}_2seis.png`});
  const dis0=await pg.$eval('[data-act=yccont]',e=>e.disabled); ok(dis0,tag+' Continuar desativado com 6');
  await pg.click('.ycg .rwc[data-i="6"]'); await sleep(1300);
  await pg.click('.ycg .rwc[data-i="7"]').catch(()=>{}); await sleep(300);
  await sleep(2200);
  await pg.screenshot({path:`${out}/${tag}_3fim.png`});
  const r=await pg.evaluate(()=>{const h=G.S.humans[0],Y=h.yc;const ps=Y.pid.map(id=>G.S.players[id]);return {n:Y.pk.length,jun:ps.every(p=>p.yth&&G.escOf(p)===G.JUN&&p.age>=16&&p.age<=18&&p.club===h.club&&p.dob!=null),rar:ps.map(p=>G.rarOf(p)),exp:Y.pk.map(i=>Y.cd[i]),tot:G.juniors(h.club).length,faces:document.querySelectorAll('.ycg .rwc.on').length};});
  ok(r.n===7,tag+' 7 escolhidos (o 8.º recusado)'); ok(r.jun,tag+' todos Juniores 16-18 com data de nascimento'); ok(r.rar.join()===r.exp.join(),tag+' raridade = a da carta: '+r.rar.join('/')); ok(r.faces===20,tag+' as restantes viram no fim');
  ok(!(await pg.$eval('[data-act=yccont]',e=>e.disabled)),tag+' Continuar ativo');
  await pg.click('[data-act=yccont]'); await sleep(400);
  ok(!(await pg.$('.ycov')),tag+' fecha'); 
  const after=await pg.evaluate(()=>{const h=G.S.humans[0];G.load(G.serialize());const hh=G.S.humans[0];return {done:hh.yc.done,cur:!!G.ycCur(hh),juns:G.juniors(hh.club).length}; });
  ok(after.done===1&&!after.cur,tag+' não repete após recarregar'); ok(after.juns<=24,tag+' limite de Juniores respeitado ('+after.juns+')');
  await trig(); await sleep(400); ok(!(await pg.$('.ycov')),tag+' não reaparece');
  await pg.screenshot({path:`${out}/${tag}_4depois.png`});
  ok(errs.length===0,tag+' sem erros JS '+errs.join('|')); await ctx.close(); }
 await b.close(); console.log(fail?fail+' FALHAS':'TUDO OK'); process.exit(fail?1:0);
})();
