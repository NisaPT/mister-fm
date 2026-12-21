// Reproduz: sala criada com o treinador errado (como na v27), recarregar e abrir o jogo gravado
const {chromium}=require('playwright');
require('./_land'); const fs=require('fs');
const mock=fs.readFileSync('/home/claude/scripts/wait.js','utf8').match(/const mock=`([\s\S]*?)`;/)[1];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const vp=(process.argv[2]||'390x844').split('x').map(Number);
async function txt(p,n=140){return (await p.evaluate(n=>document.body.innerText.slice(0,n),n)).replace(/\n/g,' / ')}
(async()=>{
 const b=await chromium.launch(); const mob=vp[0]<900||vp[1]<500;
 const ctx=await b.newContext({viewport:{width:vp[0],height:vp[1]},hasTouch:mob,isMobile:mob}); await ctx.addInitScript(mock);
 const A=await ctx.newPage(); const errs=[]; A.on('pageerror',e=>errs.push(String(e)));
 await A.goto('file:///home/claude/fm/index.html#u1'); await sleep(1200);
 await A.click('[data-act=onnew]'); await sleep(300);
 const names=['Afonso','Nelson'];
 for(const i of [0,1]){ await A.fill(`[data-i="${i}"][data-f="name"]`,names[i]); await A.selectOption(`[data-i="${i}"][data-f="lg"]`,'POR1'); await sleep(150); const cl=await A.$eval(`[data-i="${i}"][data-f="club"]`,e=>[...e.options].map(o=>o.text)); await A.selectOption(`[data-i="${i}"][data-f="club"]`,{label:cl[3+i*2]}); }
 // como na v27: fica com o Treinador 1 (Afonso)
 await A.click('[data-act=setme][data-i="0"]'); await sleep(200);
 await A.click('[data-act=start]'); await A.waitForSelector('.roomcode',{timeout:40000}); const code=await A.$eval('.roomcode',e=>e.textContent);
 await A.evaluate(()=>document.querySelector('.ov button.pri').click()); await sleep(800);
 console.log('1) depois de criar (online, vez dele):', await txt(A,80));
 await A.evaluate(()=>{const b=document.querySelector('[data-act=save]'); b&&b.click()}); await sleep(1500);
 // recarregar e abrir o jogo gravado
 await A.reload(); await sleep(2500);
 await A.click('[data-act=load]'); await sleep(3000);
 console.log('2) abrir jogo gravado:', await txt(A));
 await A.screenshot({path:'/tmp/shots/r_join.png'});
 await A.click('[data-act=onclaim][data-i="1"]'); await sleep(2500);
 console.log('3) escolher Nelson:', await txt(A,120));
 await A.screenshot({path:'/tmp/shots/r_wait.png'});
 const slots=await A.evaluate(()=>{for(const k in localStorage) if(/^mockdb:rooms\/[A-Z0-9]+$/.test(k)) return JSON.parse(localStorage[k]).slots.map(s=>s.name+':'+s.uid).join(', ')});
 console.log('   slots:',slots);
 // B entra como Afonso
 const B=await ctx.newPage(); B.on('pageerror',e=>errs.push(String(e)));
 await B.goto('file:///home/claude/fm/index.html#u2'); await sleep(1500);
 await B.fill('#oncode',code); await B.click('[data-act=onjoin]'); await sleep(800);
 console.log('4) B vê:', await B.evaluate(()=>[...document.querySelectorAll('[data-act=onclaim]')].map(b=>b.textContent+(b.disabled?'(x)':'')).join(' | ')));
 await B.click('[data-act=onclaim][data-i="0"]'); await sleep(2500);
 console.log('5) B (Afonso, vez dele):', await txt(B,100));
 await B.screenshot({path:'/tmp/shots/r_B.png'});
 console.log('errs',errs); await b.close();
})();
