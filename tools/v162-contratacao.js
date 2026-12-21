// v162: teste do Ouro por contratação. Uso: node tools/v162-contratacao.js [index.html]
// Servidor simulado no navegador com as MESMAS regras de functions/loja.js (decidirContratacao). Motor: preços, isenções, 'pay', devolução. Ecrã: aviso e débito.
const {chromium}=require('playwright');
require('./_land'); const path=require('path');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const file='file://'+path.resolve(process.argv[2]||'index.html');
(async()=>{
 const b=await chromium.launch(); let bad=0; const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m); if(!c)bad++;};
 const ctx=await b.newContext({viewport:{width:1280,height:800},locale:'pt-PT'}); const pg=await ctx.newPage(); const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
 await pg.route(/gstatic\.com|googleapis\.com/,r=>r.abort()); await pg.goto(file); await sleep(2000);
 await pg.evaluate(()=>{const g=document.querySelector('[data-act=guest]'); g&&g.click();}); await sleep(500);
 await pg.evaluate(()=>{
  const P=[5,40,80,200]; const st={gold:1000,gratis:0,caras:0,emerg:0,devol:0,led:{}}; window.__st=st; window.__calls=[];
  function dec(c,e){ if(e&&c===0&&st.emerg<1) return {cobrar:0,tipo:'emergencia'}; if(c<=1&&st.gratis<8) return {cobrar:0,tipo:'ficha'}; if(c>=2&&st.caras>=4) return {erro:'Já fizeste 4 contratações de Épicos ou Lendários nesta época. Volta na próxima.'}; return {cobrar:P[c],tipo:'ouro'}; }
  window.MISTER_AUTH=Object.assign(window.MISTER_AUTH||{},{signedIn:()=>true,anon:()=>false,wallet:{
   get:()=>Promise.resolve({gold:st.gold}),
   signPrice:(c,e)=>{const d=dec(c,e); return Promise.resolve({gold:st.gold,preco:P[c],cobrar:d.erro?null:d.cobrar,tipo:d.tipo||null,erro:d.erro||null,fichas:8-st.gratis,caras:4-st.caras,emergencia:st.emerg<1});},
   signPay:(c,e)=>{const d=dec(c,e); if(d.erro) return Promise.reject(new Error(d.erro)); if(st.gold<d.cobrar) return Promise.reject(new Error('Não tens Ouro Mister suficiente')); st.gold-=d.cobrar; if(window.__sab) G.S.clubs[G.S.humans[0].club].bal=100; if(d.tipo==='ficha')st.gratis++; else if(d.tipo==='emergencia')st.emerg++; else if(c>=2)st.caras++; const ref='ref'+Object.keys(st.led).length+'abcdefghij'; st.led[ref]={c,d}; window.__calls.push('pay'+c+d.tipo); return Promise.resolve({ref,gold:st.gold,cobrado:d.cobrar,tipo:d.tipo});},
   signRefund:ref=>{const l=st.led[ref]; if(l&&!l.rev){l.rev=1; st.gold+=l.d.cobrar||0; if(l.d.tipo==='ficha')st.gratis--; else if(l.d.tipo==='emergencia')st.emerg--; else if(l.c>=2)st.caras--; window.__calls.push('refund');} return Promise.resolve({gold:st.gold,devolvido:l?l.d.cobrar:0});}
  }});});
 await pg.evaluate(()=>document.querySelector('[data-act=hmfriends]')&&0);
 await pg.evaluate(()=>document.querySelector('[data-act=hmsolo]').click()); await sleep(300); await pg.evaluate(()=>document.querySelector('[data-act=newgame]').click()); await sleep(300);
 await pg.selectOption('[data-i="0"][data-f="lg"]','POR1'); await sleep(150);
 const cl=await pg.$eval('[data-i="0"][data-f="club"]',e=>[...e.options].map(o=>o.text)); await pg.selectOption('[data-i="0"][data-f="club"]',{label:cl.find(x=>/Bracara/.test(x))});
 await pg.click('text=Começar ▶'); await pg.waitForSelector('text=Começar a minha vez',{timeout:60000});
 await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.lvAll=1;h.tut={};});}); await pg.click('text=Começar a minha vez'); await sleep(500);
 await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
 // --- motor ---
 const R=await pg.evaluate(()=>{
  const S=G.S, out={}; Object.values(S.players).filter(p=>p.club<0).forEach(p=>{p.age=Math.max(p.age,25);}); Object.values(S.players).filter(p=>p.club<0).slice(0,3).forEach(p=>{p.pa=170;p.rar=3;}); const fa=Object.values(S.players).filter(p=>p.club<0); const by=c=>fa.find(p=>Math.min(3,G.rarOf(p))===c);
  const C={wage:99999,yrs:3,sign:0,ab:0,gb:0,rc:0,raise:0,role:''}; const me=S.humans[0].club;
  S.clubs[me].bal=1e10; S.clubs[me].human=0;
  out.have=[0,1,2,3].map(c=>!!by(c));
  G.setSignFee(false); const p0=by(0); out.off=G.contractNegotiate(0,p0.id,C,'free'); // desligado: assina sem pagar
  G.setSignFee(true); const pr=[1,2,3].map(c=>by(c)&&G.signPricing(0,by(c).id,'free')); out.prices=pr.map(x=>x&&x.gold);
  const q=by(1); const r1=G.contractNegotiate(0,q.id,C,'free'); out.pay=[r1.state,r1.pr&&r1.pr.cls,q.club]; // sem pay: não assina
  const r2=G.contractNegotiate(0,q.id,C,'free',null,false,{ref:'x'}); out.signed=[r2.state,q.club===me];
  // isenções
  const mine=Object.values(S.players).find(p=>p.club===me&&!p.yth); out.renew=G.signPricing(0,mine.id,'renew'); out.mineFree=G.signPricing(0,mine.id,'free');
  const ai=Object.values(S.players).find(p=>p.club>=0&&p.club!==me&&S.clubs[p.club].human<0); out.aiTransfer=!!G.signPricing(0,ai.id,'transfer');
  ai.trial={c:me}; out.trial=G.signPricing(0,ai.id,'free'); ai.trial=null; ai.own=me; out.loan=G.signPricing(0,ai.id,'transfer'); ai.own=-1;
  S.clubs[ai.club].human=1; out.humanTrade=G.signPricing(0,ai.id,'transfer'); S.clubs[ai.club].human=-1;
  const sq=Object.values(S.players).filter(p=>p.club===me&&!p.yth); out.sq=sq.length; return out; });
 ok(R.have.every(Boolean),'há jogadores livres das 4 classes '+JSON.stringify(R.have));
 ok(R.off.state==='signed','cobrança desligada: assina sem passar pelo servidor');
 ok(JSON.stringify(R.prices)==='[40,80,200]','preços Raro 40, Épico 80, Lendário 200 '+JSON.stringify(R.prices));
 ok(R.pay[0]==='pay'&&R.pay[1]===1&&R.pay[2]===-1,'sem confirmação de preço não assina '+JSON.stringify(R.pay));
 ok(R.signed[0]==='signed'&&R.signed[1],'com confirmação assina');
 ok(R.renew===null&&R.mineFree===null,'renovação e jogador do próprio clube: isento');
 ok(R.aiTransfer===true,'compra a clube da IA: cobra');
 ok(R.trial===null&&R.loan===null&&R.humanTrade===null,'experiência, empréstimo e troca entre humanos: isentos');
 // raridade por descobrir
 const H=await pg.evaluate(()=>{const S=G.S,me=S.humans[0].club; const p=Object.values(S.players).find(p=>p.club<0&&G.rarKnown&&true); S.humans[0].watch=[]; S.clubs[me].sc=1; if(S.clubs[me].staff) delete S.clubs[me].staff.scu; const q=Object.values(S.players).filter(p=>p.club<0).find(p=>{p.age=17;p.tap=0;return !G.rarKnown(p,me);}); if(!q) return {nq:1}; const C={wage:99999,yrs:3,sign:0,ab:0,gb:0,rc:0,raise:0,role:''}; G.setSignFee(true,false); const off=G.signPricing(0,q.id,'free'); G.setSignFee(true,true); const pr=G.signPricing(0,q.id,'free'); G.setSignFee(false,false); return {off:off,hid:pr.hid,gold:pr.gold,cls:pr.cls,rar:pr.rar};});
 ok(H.off===null,'raridade por descobrir desligada por omissão: não cobra');
 ok(H.hid===true&&H.gold===15&&H.cls===null&&H.rar==='','raridade por descobrir: 15 Ouro, sem classe '+JSON.stringify(H));
 await pg.evaluate(()=>{const S=G.S; S.clubs[S.humans[0].club].sc=20; Object.values(S.players).filter(p=>p.club<0).forEach(p=>{p.age=Math.max(p.age,25);});});
 // --- ecrã: contrato com débito e devolução ---
 await pg.evaluate(()=>{G.S.online='TESTE'; const S=G.S; S.humans[0].tut={}; });
 const ui=async(cls)=>{ await pg.evaluate(()=>document.querySelectorAll('.rvov,.sgov,.ov').forEach(e=>e.remove())); const pid=await pg.evaluate(c=>{const p=Object.values(G.S.players).filter(p=>p.club<0).find(p=>Math.min(3,G.rarOf(p))===c&&!p.trial); const b=document.createElement('button'); b.dataset.act='ctopen'; b.dataset.p=p.id; b.dataset.mode='free'; b.style.cssText='position:fixed;top:0;left:0;z-index:99999'; b.id='tmpct'; document.body.appendChild(b); return p.id;},cls);
  await pg.click('#tmpct'); await sleep(300); await pg.evaluate(()=>{const w=document.querySelector('[data-ct=wage]'); w.value=99999; w.dispatchEvent(new Event('input',{bubbles:true})); w.dispatchEvent(new Event('change',{bubbles:true})); document.querySelector('#tmpct')&&document.querySelector('#tmpct').remove();});
  await pg.evaluate(()=>document.querySelectorAll('.rvov,.sgov').forEach(e=>e.remove())); await pg.click('[data-act=ctsend]'); await sleep(500); return pid; };
 // 8 fichas grátis
 const g0=await pg.evaluate(()=>window.__st.gold);
 let pid=await ui(0); let txt=await pg.evaluate(()=>document.querySelector('.modal')&&document.querySelector('.modal').innerText);
 ok(/grátis/.test(txt||'')&&/fichas/.test(txt||''),'aviso de ficha grátis: '+(txt||'').slice(0,120).replace(/\n/g,' '));
 await pg.evaluate(()=>{const b=document.querySelector('[data-act=confirmyes]'); if(!b) throw new Error('sem confirmyes: '+document.body.innerHTML.slice(-600)); b.click();}); await sleep(700);
 ok(await pg.evaluate(p=>G.S.players[p].club===G.S.humans[0].club,pid)&&await pg.evaluate(g=>window.__st.gold===g,g0),'ficha grátis: assinou sem gastar Ouro');
 // Épico: aviso com Ouro e €
 pid=await ui(2); txt=await pg.evaluate(()=>document.querySelector('.modal').innerText);
 ok(/80/.test(txt)&&/cerca de/.test(txt)&&/€/.test(txt)&&/Ouro/.test(txt),'aviso Épico mostra 80 Ouro e €: '+txt.slice(0,200).replace(/\n/g,' '));
 await pg.screenshot({path:'/tmp/v162-aviso.png'});
 await pg.click('[data-act=closeov]'); await sleep(200);
 ok(await pg.evaluate(p=>G.S.players[p].club<0,pid)&&await pg.evaluate(g=>window.__st.gold===g,g0),'cancelar: não assina nem cobra');
 pid=await ui(2); await pg.evaluate(()=>{const b=document.querySelector('[data-act=confirmyes]'); if(!b) throw new Error('sem confirmyes: '+document.body.innerHTML.slice(-600)); b.click();}); await sleep(700);
 ok(await pg.evaluate(p=>G.S.players[p].club===G.S.humans[0].club,pid)&&await pg.evaluate(g=>window.__st.gold===g-80&&window.__st.caras===1,g0),'Épico: -80 Ouro e conta 1 para o teto');
 // falha de assinatura -> devolução: tirar dinheiro ao clube
 await pg.evaluate(()=>{window.__sab=1;}); const gB=await pg.evaluate(()=>window.__st.gold);
 pid=await ui(3); await pg.click('[data-act=confirmyes]'); await sleep(700);
 const f=await pg.evaluate(p=>({signed:G.S.players[p].club>=0,gold:window.__st.gold,calls:window.__calls.slice(-2)}),pid);
 ok(!f.signed&&f.gold===gB&&f.calls[1]==='refund','assinatura falhou (sem dinheiro): Ouro devolvido '+JSON.stringify(f));
 await pg.evaluate(()=>{window.__sab=0; G.S.clubs[G.S.humans[0].club].bal=1e10;});
 // teto de 4 pagas Épico/Lendário
 await pg.evaluate(()=>{G.S.clubs[G.S.humans[0].club].bal=1e10; window.__st.caras=4;});
 pid=await ui(2); const t2=await pg.evaluate(()=>(document.querySelector('.modal')||{}).innerText||'');
 ok(await pg.evaluate(p=>G.S.players[p].club<0,pid),'teto de 4 pagas: não assina');
 // sem conta / solo: grátis
 await pg.evaluate(()=>{delete G.S.online; window.__st.caras=0;}); const gC=await pg.evaluate(()=>window.__st.gold);
 pid=await ui(2); ok(await pg.evaluate(p=>G.S.players[p].club===G.S.humans[0].club,pid)&&await pg.evaluate(g=>window.__st.gold===g,gC),'jogo a solo: grátis, sem servidor');
 await pg.evaluate(()=>{G.S.online='TESTE'; G.S.mundo=1;}); const gD=await pg.evaluate(()=>window.__st.gold); const nc=await pg.evaluate(()=>window.__calls.length);
 pid=await ui(3); const mm=await pg.evaluate(([p,g])=>({s:G.S.players[p].club===G.S.humans[0].club,g:window.__st.gold===g,gold:window.__st.gold,gD:g,r:G.rarOf(G.S.players[p]),m:document.body.innerText.slice(0,0),t:(document.querySelector('.toast,#toast')||{}).innerText}),[pid,gD]); const nc2=await pg.evaluate(()=>window.__calls.length); ok(mm.g&&nc2===nc,'Mundo Livre: cobrança desligada '+JSON.stringify(mm));
 ok(errs.length===0,'sem erros JS '+errs.join(';'));
 await b.close(); console.log(bad?'FALHAS: '+bad:'TUDO OK'); process.exit(bad?1:0);
})();
