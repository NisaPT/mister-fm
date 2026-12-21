// v167: nomes sem HTML. Uso: node tools/v167-nomes.js [index.html]  (precisa de playwright)
const {chromium}=require('playwright');
require('./_land'); const path=require('path');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const file='file://'+path.resolve(process.argv[2]||'index.html');
(async()=>{
 let bad=0; const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c)bad++;};
 const pj=require('../functions/palavras.js');
 for(const n of ['<b>x</b>','<img src=x onerror=alert(1)>','a>b','Rui <3','Joao']) ok(pj.badName(n)===/[<>]/.test(n)||pj.badName(n),'servidor badName('+n+')='+pj.badName(n));
 ok(pj.badName('<b>')&&pj.badName('a>b')&&!pj.badName('Joao Silva')&&!pj.badName("D'Artagnan"),'servidor: < > bloqueados, nomes normais passam');
 const b=await chromium.launch(); const pg=await (await b.newContext({viewport:{width:390,height:844},locale:'pt-PT',hasTouch:true,isMobile:true})).newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
 await pg.route(/gstatic\.com|googleapis\.com/,r=>r.abort()); await pg.goto(file); await sleep(2000);
 const r=await pg.evaluate(()=>({bn:[G.badName('<b>x</b>'),G.badName('a>b'),G.badName('Joao Silva'),G.badName("O'Neil")]}));
 ok(r.bn[0]&&r.bn[1]&&!r.bn[2]&&!r.bn[3],'cliente badName: < > bloqueados, nomes normais passam');
 await pg.evaluate(()=>{const g=document.querySelector('[data-act=guest]'); g&&g.click();}); await sleep(500);
 await pg.evaluate(()=>document.querySelector('[data-act=hmsolo]').click()); await sleep(300); await pg.evaluate(()=>document.querySelector('[data-act=newgame]').click()); await sleep(300);
 await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
 const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Bracara/.test(x))});
 await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
 await pg.click('text=Começar a minha vez'); await sleep(500);
 const t=await pg.evaluate(()=>{
  window.__x=0; const S=G.S, h=S.humans[0], p=Object.values(S.players).find(q=>q.club===h.club&&!q.yth);
  const rn=[G.renamePlayer(0,p.id,'Caralho','Silva'),G.renamePlayer(0,p.id,'<b>Joao','Silva'),G.renamePlayer(0,p.id,'Joao','Si>lva'),G.renamePlayer(0,p.id,'Joao','Silva')].map(x=>x.ok);
  p.ln='<img src=x onerror="window.__x=1">'; // simula nome vindo de fora
  const b=document.createElement('button'); b.setAttribute('data-act','rvwhy'); b.setAttribute('data-p',p.id); document.body.appendChild(b); b.click();
  return {rn, imgs:document.querySelectorAll('#toasts img').length, txt:(document.querySelector('#toasts .tmsg')||{}).textContent||''};});
 ok(JSON.stringify(t.rn)==='[false,false,false,true]','renamePlayer: palavrão e < > recusados, nome normal aceite '+JSON.stringify(t.rn));
 ok(t.imgs===0&&t.txt.indexOf('<')>=0,'toast mostra o texto, não cria elementos ('+t.txt.slice(0,40)+')');
 await sleep(400); ok(await pg.evaluate(()=>window.__x)===0,'toast não executa código');
 ok(errs.length===0,'sem erros JS '+errs.join('|'));
 await b.close(); process.exit(bad?1:0);
})();
