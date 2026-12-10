// v74: Tática (Sistema por baixo dos suplentes), jogo em direto (separadores, Tática, Substituições compactas, relvado) e avisos
// Uso: node tools/v74-ecras.js [index.html] [tel,hor,pc]   (capturas em /tmp/shots; HW/HH mudam o tamanho da horizontal, por omissão 785x360)
const SRC=process.argv[2]||'/home/claude/fm/index.html', VPS=process.argv[3]||'tel,hor,pc';
const fs=require('fs'), path=require('path'), os=require('os');
const code=fs.readFileSync(path.join(__dirname,'v72-ecras.js'),'utf8');
const H=eval(code.slice(code.indexOf('const H=(()=>'),code.indexOf('const pre=')).replace('const H=',''));
const file=path.join(os.tmpdir(),'mister-v74-teste.html');
fs.writeFileSync(file,fs.readFileSync(SRC,'utf8').replace('var U = {','var U = window.__U = {').replace('  function toast(t, err, b) {','  window.__toast = toast; function toast(t, err, b) {'));
fs.mkdirSync('/tmp/shots',{recursive:true});
const ok=(c,m)=>console.log((c?'OK  ':'FALHA ')+m);
(async()=>{
 // 1. Tática: Sistema por baixo dos suplentes e colunas equilibradas
 await H(file,VPS.split(','),0,async({pg,tag,go,sleep})=>{
  await go('tab','t','tactics'); await sleep(700);
  const r=await pg.evaluate(()=>{const b=s=>document.querySelector(s).getBoundingClientRect(); const xi=b('.nx-xi'), sy=b('.nx-sys'), r=b('.nx-tacr'), p=document.querySelector('#page');
   return {sysBelow: sy.top>=xi.bottom-1, rTop: Math.round(r.top-xi.top), diff: Math.round(Math.max(sy.bottom, r.bottom)-Math.min(sy.bottom, r.bottom)), side: r.left>xi.right-1, over: p.scrollWidth>p.clientWidth+1};});
  ok(r.sysBelow && !r.over, tag+' Tática: Sistema por baixo dos suplentes '+JSON.stringify(r));
  await pg.screenshot({path:`/tmp/shots/v74_${tag}_tatica.png`});
 });
 // 2. jogo em direto
 await H(file,VPS.split(','),0,async({pg,tag,sleep})=>{
  if(tag==='hor') await pg.setViewportSize({width:+(process.env.HW||785),height:+(process.env.HH||360)});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>h.live=true)});
  for(let i=0;i<40 && !(await pg.locator('#mx').count());i++){
    await pg.evaluate(()=>{document.querySelectorAll('.ov').forEach(e=>e.remove()); __U.day=99; const b=document.querySelector('[data-act=beginturn]')||document.querySelector('[data-act=endturn]'); if(b) b.click(); else {const x=document.createElement('button');x.dataset.act='endturn';document.body.appendChild(x);x.click();x.remove();}}); await sleep(700);
  }
  if(!(await pg.locator('#mx').count())) return ok(false,tag+' jogo em direto não abriu');
  await sleep(800);
  const ov=()=>pg.evaluate(()=>{const ds=[...document.querySelectorAll('#dots .dt')].map(e=>e.getBoundingClientRect()); let n=0; for(let a=0;a<ds.length;a++)for(let c=a+1;c<ds.length;c++){const A=ds[a],B=ds[c]; const ix=Math.min(A.right,B.right)-Math.max(A.left,B.left), iy=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top); if(ix>2&&iy>2)n++;} return n;});
  ok(await ov()===0, tag+' relvado: ninguém sobreposto no apito inicial');
  const cutT=()=>pg.evaluate(()=>[...document.querySelectorAll('.mx2 .mtabs .tb, .mx2 #ctls button, .mx2 #rates .pn')].filter(b=>b.offsetParent&&(b.scrollWidth>b.clientWidth+1)).map(b=>b.textContent.trim()));
  await pg.evaluate(()=>document.querySelector('[data-act=mtab][data-t=ct]').click()); await sleep(400);
  let c=await cutT(); ok(!c.length, tag+' Tática no jogo sem textos cortados '+JSON.stringify(c));
  await pg.screenshot({path:`/tmp/shots/v74_${tag}_jogo_tatica.png`});
  await pg.evaluate(()=>document.querySelector('[data-act=mtab][data-t=rt]').click()); await sleep(400);
  c=await cutT(); ok(!c.length, tag+' Substituições sem nomes cortados '+JSON.stringify(c));
  const fit=await pg.evaluate(()=>{const pane=document.querySelector('#p-rt').getBoundingClientRect(); const rows=[...document.querySelectorAll('#rates .sbw:first-child .sbr')].map(r=>r.getBoundingClientRect()); return {n:rows.length, vis: rows.filter(r=>r.bottom<=pane.bottom+1).length};});
  ok(fit.n===11 && fit.vis===11, tag+' Substituições: onze visível sem scroll '+JSON.stringify(fit));
  await pg.screenshot({path:`/tmp/shots/v74_${tag}_jogo_subs.png`});
 });
 // 3. avisos
 await H(file,VPS.split(','),0,async({pg,tag,sleep})=>{
  await pg.evaluate(()=>{__toast('📩 Nova mensagem: <b>Proposta do Benfica por Rebelo</b>',false,{t:'Abrir',act:'tab'}); __toast('Jogo gravado.'); __toast('Resolve primeiro: tens jogadores a mais no plantel principal e o limite é 30.',true); __toast('Substituição feita: entra Silva, sai Costa.');});
  await sleep(400);
  const r=await pg.evaluate(()=>{const ts=[...document.querySelectorAll('#toasts .toast')].map(t=>t.getBoundingClientRect()); let o=0; for(let i=1;i<ts.length;i++) if(ts[i].top<ts[i-1].bottom-1) o++; return {n:ts.length,o, fora:ts.filter(b=>b.left<0||b.right>innerWidth||b.top<0).length};});
  ok(r.n===4&&!r.o&&!r.fora, tag+' avisos empilhados sem sobreposição '+JSON.stringify(r));
  await pg.screenshot({path:`/tmp/shots/v74_${tag}_avisos.png`});
 });
})();
