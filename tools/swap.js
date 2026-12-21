// Testa escolher o treinador ao criar a sala e "Trocar de treinador"
const {chromium}=require('playwright');
require('./_land'); const fs=require('fs');
const mock=fs.readFileSync('/home/claude/scripts/wait.js','utf8').match(/const mock=`([\s\S]*?)`;/)[1];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 for (const v of ['390x844','844x390','1280x800']){ const [W,H]=v.split('x').map(Number); const mob=W<900||H<500;
 const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:mob,isMobile:mob}); await ctx.addInitScript(mock);
 const A=await ctx.newPage(); const errs=[]; A.on('pageerror',e=>errs.push(String(e)));
 await A.goto('file:///home/claude/fm/index.html#u1'); await sleep(1200);
 await A.click('[data-act=onnew]'); await sleep(300);
 for(const i of [0,1]){ await A.selectOption(`[data-i="${i}"][data-f="lg"]`,'POR1'); await sleep(150); const cl=await A.$eval(`[data-i="${i}"][data-f="club"]`,e=>[...e.options].map(o=>o.text)); await A.selectOption(`[data-i="${i}"][data-f="club"]`,{label:cl[3+i*2]}); }
 await A.click('[data-act=setme][data-i="1"]'); await sleep(200);
 await A.screenshot({path:`/tmp/shots/x_${v}_setup.png`, fullPage:true});
 await A.click('[data-act=start]'); await A.waitForSelector('.roomcode',{timeout:40000});
 await A.evaluate(()=>document.querySelector('.ov button.pri').click()); await sleep(500);
 const t1=(await A.evaluate(()=>document.body.innerText.slice(0,120))).replace(/\n/g,' / ');
 await A.screenshot({path:`/tmp/shots/x_${v}_wait.png`});
 await A.click('[data-act=onswitch]'); await sleep(800);
 const t2=(await A.evaluate(()=>[...document.querySelectorAll('[data-act=onclaim]')].map(b=>b.textContent).join(' | ')));
 await A.click('[data-act=onclaim][data-i="0"]'); await sleep(2500);
 const t3=(await A.evaluate(()=>document.body.innerText.slice(0,80))).replace(/\n/g,' / ');
 const slots=await A.evaluate(()=>{for(const k in localStorage) if(/^mockdb:rooms\/[A-Z0-9]+$/.test(k)) return JSON.parse(localStorage[k]).slots.map(s=>s.name+':'+s.uid).join(', ')});
 console.log(v,'\n  depois de criar como T2:',t1,'\n  trocar:',t2,'\n  depois:',t3,'\n  slots:',slots,'\n  errs',errs);
 await b.close(); }
})();
