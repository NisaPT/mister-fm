// v89: Mensagens com scroll próprio. Uso: node tools/v89-mensagens.js [src/index.html] [tel,hor,pc]  (capturas em /tmp/shots)
const fs=require('fs'), os=require('os'), path=require('path');
const src=process.argv[2]||path.join(__dirname,'../src/index.html'), vps=(process.argv[3]||'tel,hor,pc').split(',');
const code=fs.readFileSync(path.join(__dirname,'v72-ecras.js'),'utf8');
const H=eval(code.slice(code.indexOf('const H=(()=>'),code.indexOf('const pre=')).replace('const H=',''));
const file=path.join(os.tmpdir(),'mister-v89-teste.html'); fs.writeFileSync(file, fs.readFileSync(src,'utf8').replace('var U = {','var U = window.__U = {'));
fs.mkdirSync('/tmp/shots',{recursive:true});
const ok=(c,m)=>console.log((c?'OK  ':'FALHA ')+m);
(async()=>{ await H(file,vps,0,async({pg,tag,go,sleep})=>{
  await pg.evaluate(()=>{const S=G.S,h=S.humans[0]; h.msgs=h.msgs||[]; for(let i=0;i<40;i++) h.msgs.unshift({id:'t'+i,t:'Mensagem de teste '+i+' com um título comprido para cortar',b:'<p>'+'Texto longo da mensagem. '.repeat(i==0?120:5)+'</p>',s:S.season,w:S.week,read:i>3});});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.tut={};h.rwq=[];h.lvq=[];h.sgq=[];h.rvq=[];if(h.yc)h.yc.done=true;});}); for(let i=0;i<3;i++){ const b=await pg.$('text=Continuar'); if(b){ await b.click().catch(()=>{}); await sleep(600);} } await go('tab','t','news'); await sleep(900); await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove())); await go('tab','t','news'); await sleep(700);
  const r=await pg.evaluate(()=>{const p=document.getElementById('page'),l=document.querySelector('.nx-ml'),d=document.querySelector('.nx-mr2'),q=e=>e.getBoundingClientRect();
    return {pageScroll:p.scrollHeight>p.clientHeight+1, listScroll:l.scrollHeight>l.clientHeight+1, readScroll:d.scrollHeight>d.clientHeight+1, listH:Math.round(q(l).height), readH:Math.round(q(d).height), bottomOK:q(l).bottom<=innerHeight+1&&q(d).bottom<=innerHeight+1};});
  console.log(tag,JSON.stringify(r), JSON.stringify(await pg.evaluate(()=>{const g=s=>{const e=document.querySelector(s),c=getComputedStyle(e);return [s,c.display,Math.round(e.getBoundingClientRect().height),c.flex,c.gridTemplateRows.slice(0,30)].join(' ');};return [g('.page2'),g('.nx-news'),g('.nx-inbox'),g('.nx-ml')];})));
  ok(!r.pageScroll&&r.listScroll&&r.bottomOK&&r.listH>90,tag+' página fixa, lista com scroll próprio');
  await pg.evaluate(()=>{document.querySelector('.nx-ml').scrollTop=300;}); await sleep(100);
  const t=await pg.evaluate(()=>({lt:document.querySelector('.nx-ml').scrollTop,pt:document.getElementById('page').scrollTop}));
  ok(t.lt>0&&t.pt===0,tag+' scroll mexe só na lista '+JSON.stringify(t));
  await pg.screenshot({path:`/tmp/shots/v89_${tag}.png`});
});})();
