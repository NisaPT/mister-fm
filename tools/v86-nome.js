// v86: lápis para mudar o nome do jogador
// Uso: node tools/v86-nome.js [index.html sem Firebase (src/index.html)] [pasta] [tel,hor,pc]
const {chromium}=require('playwright');
require('./_land');
const file=require('path').resolve(process.argv[2]||'src/index.html'), out=process.argv[3]||'/tmp/shots/v86';
const vps=(process.argv[4]||'tel,hor,pc').split(',').map(t=>({tel:['tel',390,844],hor:['hor',844,390],pc:['pc',1280,800]}[t]));
require('fs').mkdirSync(out,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await chromium.launch(); let fail=0; const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c)fail++;};
 for(const [tag,W,H] of vps){ const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file://'+file); await sleep(600);
  await pg.click('[data-act=newgame]'); await sleep(300);
  await pg.click('[data-act=setn][data-n="1"]');
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
  const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.tut={};});});
  await pg.click('text=Começar a minha vez'); await sleep(500);
  const pid=await pg.evaluate(()=>{const h=G.S.humans[0];return Object.values(G.S.players).filter(p=>p.club===h.club&&!p.yth)[0].id;});
  const opp=await pg.evaluate(()=>{const h=G.S.humans[0];return Object.values(G.S.players).filter(p=>p.club!==h.club&&p.club>=0)[0].id;});
  const open=id=>pg.evaluate(id=>{document.querySelectorAll('.ov').forEach(e=>e.remove());const b=document.createElement('button');b.dataset.act='player';b.dataset.p=id;document.body.appendChild(b);b.click();b.remove();},id);
  await open(opp); await sleep(200); ok(!(await pg.$('.pc3 .pen')),tag+' sem lápis em jogador de outro clube');
  await open(pid); await sleep(300); ok(!!(await pg.$('.pc3 .pen')),tag+' lápis na ficha própria');
  await pg.screenshot({path:`${out}/${tag}_1ficha.png`});
  await pg.click('.pc3 .pen'); await sleep(200); ok(!!(await pg.$('.pnmod')),tag+' janela de nome');
  await pg.screenshot({path:`${out}/${tag}_2janela.png`});
  await pg.fill('#pnfn',''); await pg.click('[data-act=pnsave]'); ok((await pg.textContent('#pnerr')).length>0,tag+' vazio recusado');
  await pg.fill('#pnfn','J0ão'); await pg.fill('#pnln','Silva'); await pg.click('[data-act=pnsave]'); ok((await pg.textContent('#pnerr')).length>0,tag+' números recusados');
  await pg.fill('#pnfn','  Zé   Manuel '); await pg.fill('#pnln',"D'Ávila-Souza"); await pg.screenshot({path:`${out}/${tag}_3editar.png`});
  await pg.press('#pnln','Enter'); await sleep(300);
  const r=await pg.evaluate(id=>{const p=G.S.players[id];return {fn:p.fn,ln:p.ln,pn:G.pname(p),full:G.fullName(p),head:document.querySelector('.pc3 .pnt')&&document.querySelector('.pc3 .pnt').textContent};},pid);
  ok(r.fn==='Zé Manuel'&&r.ln==="D'Ávila-Souza",tag+' guardado: '+r.full); ok(r.head===r.full,tag+' ficha reabre com o novo nome');
  await pg.screenshot({path:`${out}/${tag}_4guardado.png`});
  const ld=await pg.evaluate(id=>{const s=G.serialize();G.load(s);return G.fullName(G.S.players[id]);},pid); ok(ld==="Zé Manuel D'Ávila-Souza",tag+' mantém-se após gravar/carregar');
  const ro=await pg.evaluate(id=>G.renamePlayer(0,id,'A','B').ok,pid); ok(ro===true,tag+' nome curto válido');
  const bad=await pg.evaluate(id=>G.renamePlayer(0,id,'<b>','X').ok||G.renamePlayer(0,id,'A'.repeat(30),'X').ok,pid); ok(!bad,tag+' HTML e nome comprido recusados');
  await pg.keyboard.press('Escape');
  ok(errs.length===0,tag+' sem erros JS '+errs.join('|')); await ctx.close(); }
 await b.close(); console.log(fail?'FALHAS: '+fail:'TUDO OK'); process.exit(fail?1:0);
})();
