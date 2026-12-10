// v77: animação das contas do fim do jogo (financeModal). Capturas a meio e no fim, toque para saltar, prefers-reduced-motion e cortes.
// Uso: node tools/v77-contas.js [index.html sem Firebase, ex.: saída de src/build.py] [tel,hor,pc]   (capturas em /tmp/shots)
const SRC=process.argv[2]||'/home/claude/fm/index.html', VPS=(process.argv[3]||'tel,hor,pc').split(',');
const fs=require('fs'), path=require('path'), os=require('os');
const code=fs.readFileSync(path.join(__dirname,'v72-ecras.js'),'utf8');
const mkH=rm=>eval(code.slice(code.indexOf('const H=(()=>'),code.indexOf('const pre=')).replace('const H=','').replace('deviceScaleFactor:1','deviceScaleFactor:2,reducedMotion:"'+rm+'"'));
const file=path.join(os.tmpdir(),'mister-v77-teste.html');
fs.writeFileSync(file,fs.readFileSync(SRC,'utf8').replace('  function financeModal(f, done) {','  window.__fin = financeModal; function financeModal(f, done) {'));
fs.mkdirSync('/tmp/shots',{recursive:true});
const ok=(c,m)=>console.log((c?'OK  ':'FALHA ')+m);
// jogo em casa com tudo: bilheteira, prémios, homem do jogo, multas e Bilhete Duplo
const open=(pg,two)=>pg.evaluate(two=>{const S=G.S, me=S.humans[0].club, op=S.clubs.find(c=>c.id!==me&&c.lg===S.clubs[me].lg).id, mp=Object.keys(S.players).find(id=>S.players[id].club===me);
 const mf=(gate)=>{const L=[]; if(gate){L.push({k:'gate',inc:1,txt:'Bilheteira: 58 412 adeptos × 24 € (lotação esgotada)',amt:1401888},{k:'hosp',inc:1,txt:'Hospitalidade e camarotes',amt:284000},{k:'merch',inc:1,txt:'Merchandising',amt:96500});}
  L.push({k:'goal',txt:'Prémio de golos (3 × 25 000 €)',amt:75000},{k:'assist',txt:'Prémio de assistências (2 × 10 000 €)',amt:20000},{k:'mvp',txt:'🏅 Homem do jogo: '+G.pname(S.players[mp])+' (nota 8.9)',amt:40000},{k:'win',txt:'Bónus de vitória (patrocinadores)',amt:150000},{k:'yel',txt:'Multa por amarelos (2 × 5 000 €)',amt:-10000},{k:'dbl',txt:'🎟️ Bilhete Duplo: prémios a dobrar',amt:285000});
  const g=gate?L.filter(l=>l.inc).reduce((a,l)=>a+l.amt,0):0, t=L.reduce((a,l)=>a+l.amt,0)-g; return {lines:L,total:t,gate:g,bal:S.clubs[me].bal+t+g};};
 const f={h:me,a:op,hg:3,ag:1,mvp:{id:mp,s:0,rt:8.9},fin:{[me]:mf(1)},ep:{[mp]:2.5}};
 if(two){ f.fin[op]={lines:[{k:'red',txt:'Multa por expulsão (1 × 20 000 €)',amt:-20000},{k:'heavy',txt:'Penalização dos patrocinadores pela goleada sofrida',amt:-60000}],total:-80000,gate:0,bal:120000}; }
 __fin(f,function(){});},two);
(async()=>{
 await mkH('no-preference')(file,VPS,0,async({pg,tag,W,H,sleep,errs})=>{
  await open(pg,false); let t=0; for(const ms of [700,1600,2800]){ await sleep(ms-t); t=ms; await pg.screenshot({path:`/tmp/shots/v77_${tag}_${ms}.png`}); }
  for(let i=0;i<40 && await pg.evaluate(()=>document.getElementById('fin2').classList.contains('anim'));i++) await sleep(250);
  await sleep(400); await pg.screenshot({path:`/tmp/shots/v77_${tag}_fim.png`});
  const r=await pg.evaluate(()=>{const b=document.getElementById('fin2'); return {amts:[...b.querySelectorAll('.amt')].every(e=>(+e.dataset.v>=0?'+':'−')===e.textContent[0]&&(!/^.0 /.test(e.textContent)||+e.dataset.v===0)), tot:b.querySelector('.fx-big').textContent, done:!!b.querySelector('.fx-tot.done'), emoji:/🪙|💶|💸/.test(b.innerHTML), cut:[...b.querySelectorAll('.fx-t,.amt,.fx-leg span,button')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent), over:b.scrollWidth>b.clientWidth+1, btn:[...b.querySelectorAll('button')].map(x=>{const q=x.getBoundingClientRect(); return q.bottom<=innerHeight+1&&q.top>=0;}).every(Boolean)};});
  ok(r.amts&&r.done&&!r.emoji&&!r.cut.length&&!r.over&&r.btn, tag+' fim: valores certos, total fechado, sem emojis de moedas, sem cortes '+JSON.stringify(r));
  // toque salta
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove())); await open(pg,true); await sleep(900);
  if(W<900) await pg.tap('#fin2 .fx-sub'); else await pg.click('#fin2 .fx-sub'); await sleep(150);
  const s=await pg.evaluate(()=>{const b=document.getElementById('fin2'); return {anim:b.classList.contains('anim'), shown:[...b.querySelectorAll('.fx-r .fx-t')].every(e=>getComputedStyle(e).opacity==='1'), vals:[...b.querySelectorAll('.amt')].every(e=>!/^\+0/.test(e.textContent)||+e.dataset.v===0), cards:b.querySelectorAll('.fx-card').length};});
  ok(!s.anim&&s.shown&&s.vals&&s.cards===2, tag+' um toque salta e mostra tudo (dois treinadores) '+JSON.stringify(s));
  await pg.screenshot({path:`/tmp/shots/v77_${tag}_dois.png`});
  ok(!errs.length, tag+' sem erros '+errs.slice(0,3));
 });
 await mkH('reduce')(file,[VPS[0]],0,async({pg,tag,sleep})=>{
  await open(pg,false); await sleep(120);
  const s=await pg.evaluate(()=>{const b=document.getElementById('fin2'); return {anim:b.classList.contains('anim'), tot:b.querySelector('.fx-big').textContent, shown:[...b.querySelectorAll('.fx-r .fx-t')].every(e=>getComputedStyle(e).opacity==='1')};});
  ok(!s.anim&&s.shown&&!/^\+0 /.test(s.tot), tag+' movimento reduzido: tudo logo à vista '+JSON.stringify(s));
  await pg.screenshot({path:`/tmp/shots/v77_${tag}_reduzido.png`});
 });
})();
