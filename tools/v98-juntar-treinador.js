// v98: juntar um treinador a uma sala online já criada. Uso: node tools/v98-juntar-treinador.js [index.html sem Firebase] [pasta de capturas]
// Usa o mesmo "claude.db" simulado de tools/online.js (Firestore em memória).
const {chromium}=require('playwright');
require('./_land');const fs=require('fs');
const FILE=process.argv[2]||'/tmp/fm/index.html', OUT=process.argv[3]||'/tmp/shots/v98';fs.mkdirSync(OUT,{recursive:true});
const src=fs.readFileSync(__dirname+'/online.js','utf8');const mock=src.slice(src.indexOf('const mock=`')+12,src.indexOf('`;',src.indexOf('const mock=`')));
(async()=>{let bad=0;const ck=(n,c)=>{console.log(c?'OK  ':'FALHA',n);if(!c)bad++;};
 for(const v of ['390x844','844x390','1280x800']){const [W,H]=v.split('x').map(Number),mob=W<900||H<500;
  const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:mob,isMobile:mob});await ctx.addInitScript(mock);const pg=await ctx.newPage();
  const errs=[];pg.on('pageerror',e=>errs.push(String(e)));
  await pg.goto('file://'+FILE);await pg.waitForTimeout(1200);
  await pg.click('[data-act=onnew]');await pg.waitForTimeout(300);
  for(const i of [0,1]){await pg.selectOption(`[data-i="${i}"][data-f="lg"]`,'POR1');await pg.waitForTimeout(150);
   const cl=await pg.$eval(`[data-i="${i}"][data-f="club"]`,e=>[...e.options].map(o=>o.text));await pg.selectOption(`[data-i="${i}"][data-f="club"]`,{label:cl[3+i*2]});}
  await pg.click('[data-act=start]');await pg.waitForSelector('.roomcode',{timeout:40000});
  const code=await pg.$eval('.roomcode',e=>e.textContent);await pg.click('.ov [data-act=closeov]').catch(()=>{});await pg.waitForTimeout(500);
  await pg.evaluate(()=>{window.__t=1;});
  // abrir Opções
  await pg.evaluate(()=>{var b=[...document.querySelectorAll('[data-act=tab][data-t=menu]')][0];if(b)b.click();});await pg.waitForTimeout(500);
  const has=await pg.evaluate(()=>/Juntar mais um treinador/.test(document.body.innerText)&&!!document.querySelector('#nhname'));
  ck(v+' painel Juntar visível na sala (tua vez)',has);
  await pg.evaluate(()=>{document.querySelector('#nhname').scrollIntoView();});await pg.screenshot({path:`${OUT}/${v}_1painel.png`});
  await pg.fill('#nhname','Rui Teste');
  const free=await pg.$eval('#nhcl',e=>e.options[2].value);await pg.selectOption('#nhcl',free);
  await pg.click('[data-act=addhuman]');await pg.waitForTimeout(1500);
  const r=await pg.evaluate(async(code)=>{var d=(await window.claude.use('db').then?await window.claude.use('db'):null);var m=await d.doc('rooms/'+code).get();return m.data().slots;},code);
  ck(v+' sala tem 3 lugares ('+JSON.stringify(r.map(x=>x.name))+')',r.length===3&&r[2].name==='Rui Teste'&&!r[2].uid&&r[0].uid);
  const hum=await pg.evaluate(()=>document.body.innerText.includes('Rui Teste'));ck(v+' lista mostra Rui Teste',hum);
  await pg.evaluate(()=>{document.querySelector('.panel .chip')&&document.querySelector('.panel .chip').scrollIntoView();});await pg.screenshot({path:`${OUT}/${v}_2depois.png`});
  ck(v+' sem erros JS',errs.length===0);if(errs.length)console.log(errs);
  await b.close();}
 console.log(bad?'FALHAS '+bad:'TUDO OK');process.exit(bad?1:0);})();
