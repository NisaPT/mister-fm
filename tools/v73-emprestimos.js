// v73: emprestados ganham pontos de evolução pelas regras da equipa principal; ficha, Mercado → Empréstimos, Contas e mensagens
// Uso: node tools/v73-emprestimos.js motor [seed]          (época simulada só com o motor, src/)
//      node tools/v73-emprestimos.js ecras [index] [tel,hor,pc]   (capturas em /tmp/shots, procura cortes)
const fs=require('fs'),vm=require('vm'),path=require('path');const R=path.join(__dirname,'..','src')+'/';
const mode=process.argv[2]||'motor';
if(mode==='motor'){
 const ctx={console,Math,Date,JSON,performance:{now:()=>Date.now()}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(R+'data.js','utf8')+';'+fs.readFileSync(R+'engine.js','utf8').replace('if (typeof module','//')+';this.G=G;',ctx);const G=ctx.G;
 let s=+process.argv[3]||1;Math.random=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296;};
 G.newWorld();G.assignHumans([{name:'a',club:0,color:0}]);const S=G.S,h=S.humans[0],c=S.clubs[h.club];h.lvAll=1;
 const L=[];for(const p of G.squad(c.id).slice().sort((a,b)=>a.ca-b.ca).slice(0,5)){const o=G.loanOpts(0,p.id);if(G.loanOut(0,p.id,o[0]&&o[0].cid).ok)L.push(p);}
 const s0=S.season;let k=0;while(S.season===s0&&k++<60){G.autoLineup(c);h.done=true;G.endWeek();if(S.week===40&&S.season===s0)L.forEach(p=>{const x=G.loanLine(p);console.log('S40',G.fullName(p),p.age,p.pos,S.clubs[p.club].name,'J',x.ap,'G/A',x.g+'/'+x.as,'nota',x.rt.toFixed(2),'pts',x.pts,'jogos c/ pts',x.pg);});}
 let ok=true;L.forEach(p=>{const e=(p.lnh||[]).slice(-1)[0];if(!e||p.own>=0)ok=false;console.log('FIM',G.fullName(p),JSON.stringify(e),'ypt',p.ypt,'carreira',JSON.stringify(p.hist.slice(-1)[0]),'clube agora',p.club>=0?S.clubs[p.club].name:'(sem clube / reformado)');});
 console.log(ok?'OK':'FALHOU');
} else {
 const {chromium}=require('playwright');
require('./_land');const os=require('os');const src=process.argv[3]||'/home/claude/fm/index.html';
 const file=path.join(os.tmpdir(),'mister-v73-teste.html');fs.writeFileSync(file,fs.readFileSync(src,'utf8').replace('var U = {','var U = window.__U = {'));fs.mkdirSync('/tmp/shots',{recursive:true});
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 (async()=>{const b=await chromium.launch();
 for(const t of (process.argv[4]||'tel,hor,pc').split(',')){const [W,H]={tel:[390,844],hor:[844,390],pc:[1280,800]}[t];const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:mob?2:1,hasTouch:mob,isMobile:mob});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file://'+file);await sleep(600);await pg.click('[data-act=newgame]');await sleep(300);await pg.click('[data-act=setn][data-n="1"]');
  await pg.selectOption('[data-i="0"][data-f="lg"]','POR1');await sleep(150);const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text));await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Guimar/.test(x))});
  await pg.click('text=Começar ▶');await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});});await pg.click('text=Começar a minha vez');await sleep(500);
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  const pid=await pg.evaluate(()=>{const S=G.S,c=S.clubs[S.humans[0].club];const ids=[];for(const p of G.squad(c.id).filter(p=>p.age<=24).sort((a,b)=>a.ca-b.ca).slice(0,4)){const o=G.loanOpts(0,p.id);if(G.loanOut(0,p.id,o[0]&&o[0].cid).ok)ids.push(p.id);}
    for(let i=0;i<14;i++){S.humans.forEach(h=>{h.done=true;h.rwq=[];h.lvq=[];});G.autoLineup(c);G.endWeek();}S.humans.forEach(h=>{h.rwq=[];h.lvq=[];h.sgq=[];h.rvq=[];});
    ids.sort((a,b)=>G.loanLine(S.players[b]).pts-G.loanLine(S.players[a]).pts);return ids[0];});
  const go=(a,k,v)=>pg.evaluate(([a,k,v])=>{document.querySelectorAll('.ov').forEach(e=>e.remove());const b=document.createElement('button');b.dataset.act=a;if(k)b.dataset[k]=v;document.body.appendChild(b);b.click();b.remove();},[a,k,v]);
  const over=async n=>{const o=await pg.evaluate(()=>{const r=[];document.querySelectorAll('.ov .modal, #page').forEach(m=>{if(m.scrollWidth>m.clientWidth+2)r.push((m.id||m.className).slice(0,30)+' '+m.scrollWidth+'>'+m.clientWidth)});if(document.documentElement.scrollWidth>innerWidth+1)r.push('doc '+document.documentElement.scrollWidth);return r;});if(o.length)console.log(t,n,'CORTE',o);};
  const car=async()=>{await pg.evaluate(()=>{const b=document.querySelector('[data-act=ptab][data-tab=car]');b&&b.click();});await sleep(400);};
  await go('tab','t','transfers');await sleep(300);await go('trsub','s','loans');await sleep(600);await over('emprestimos');await pg.screenshot({path:`/tmp/shots/v73_${t}_1emprestimos.png`});
  await go('player','p',String(pid));await sleep(500);await over('ficha');await pg.screenshot({path:`/tmp/shots/v73_${t}_2ficha.png`});
  await car();await pg.evaluate(()=>{const e=[...document.querySelectorAll('.ov h4')].find(h=>/Empréstimo no/.test(h.textContent));e&&e.scrollIntoView();});await sleep(200);await over('ficha-jogos');await pg.screenshot({path:`/tmp/shots/v73_${t}_3ficha_jogos.png`});
  await go('tab','t','acc');await sleep(500);await over('contas');await pg.screenshot({path:`/tmp/shots/v73_${t}_4contas.png`});
  await pg.evaluate(()=>{const S=G.S,c=S.clubs[S.humans[0].club];const s0=S.season;let k=0;while(S.season===s0&&k++<60){S.humans.forEach(h=>{h.done=true;h.rwq=[];h.lvq=[];});G.autoLineup(c);G.endWeek();}S.humans.forEach(h=>{h.rwq=[];h.lvq=[];h.sgq=[];h.rvq=[];});});
  await go('player','p',String(pid));await sleep(400);await car();await pg.evaluate(()=>{const e=[...document.querySelectorAll('.ov h4')].find(h=>/Empréstimos anteriores/.test(h.textContent));e&&e.scrollIntoView();});await sleep(200);await over('ficha-fim');await pg.screenshot({path:`/tmp/shots/v73_${t}_5anteriores.png`});
  console.log(t,'jogador',pid,await pg.evaluate(id=>JSON.stringify(G.S.players[id].lnh),pid),errs.length?'ERROS '+errs.slice(0,3):'sem erros');
  await ctx.close();}
 await b.close();})();
}
