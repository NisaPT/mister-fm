// v91: Mensagens com scroll próprio. Uso: node tools/v91-mensagens.js [src/index.html] [tel,hor,pc]  (capturas em /tmp/shots)
const fs=require('fs'), os=require('os'), path=require('path');
const src=process.argv[2]||path.join(__dirname,'../src/index.html'), vps=(process.argv[3]||'tel,hor,pc').split(',');
let code=fs.readFileSync(path.join(__dirname,'v72-ecras.js'),'utf8').replace("pc:['pc',1280,800]","pc:['pc',1280,800],hor2:['hor2',915,412],hor3:['hor3',812,372],hor4:['hor4',780,360],tel2:['tel2',360,740],tel3:['tel3',412,915],pcb:['pcb',1920,1080]");
const H=eval(code.slice(code.indexOf('const H=(()=>'),code.indexOf('const pre=')).replace('const H=',''));
const file=path.join(os.tmpdir(),'mister-v91-teste.html'); fs.writeFileSync(file, fs.readFileSync(src,'utf8').replace('var U = {','var U = window.__U = {'));
fs.mkdirSync('/tmp/shots',{recursive:true});
const ok=(c,m)=>console.log((c?'OK  ':'FALHA ')+m);
(async()=>{ await H(file,vps,0,async({pg,tag,go,sleep})=>{
  await pg.evaluate(()=>{const S=G.S,h=S.humans[0]; h.msgs=h.msgs||[]; for(let i=0;i<85;i++) h.msgs.unshift({id:900000+i,t:'Mensagem de teste '+i+' com um título comprido para cortar',b:'<p>'+'Texto longo da mensagem. '.repeat(i==0?120:5)+'</p>',s:S.season,w:S.week,read:i>3});});
  await pg.evaluate(()=>{G.S.humans.forEach(h=>{h.tut={};h.rwq=[];h.lvq=[];h.sgq=[];h.rvq=[];if(h.yc)h.yc.done=true;});}); for(let i=0;i<3;i++){ const b=await pg.$('text=Continuar'); if(b){ await b.click().catch(()=>{}); await sleep(600);} } await go('tab','t','news'); await sleep(900); await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove())); await go('tab','t','news'); await sleep(700);
  await pg.evaluate(()=>{const e=[...document.querySelectorAll('.nx-msg')].find(x=>/teste 0 /.test(x.innerText)); if(e) e.click();}); await sleep(700);
  const r=await pg.evaluate(()=>{const p=document.getElementById('page'),l=document.querySelector('.nx-ml'),d=document.querySelector('.nx-mr2'),q=e=>e.getBoundingClientRect();
    return {pageScroll:p.scrollHeight>p.clientHeight+1, listScroll:l.scrollHeight>l.clientHeight+1, readScroll:d.scrollHeight>d.clientHeight+1, listH:Math.round(q(l).height), readH:Math.round(q(d).height), gap:Math.round(innerHeight-Math.max(q(l).bottom,q(d).bottom)),bottomOK:q(l).bottom<=innerHeight+1&&q(d).bottom<=innerHeight+1};});
  console.log(tag,await pg.evaluate(()=>[window.__U.msgSel,document.querySelector('.nx-mr2').innerText.length,document.querySelector('.nx-mr2').scrollHeight,document.querySelectorAll('.nx-msg').length].join())),console.log(tag,JSON.stringify(r), JSON.stringify(await pg.evaluate(()=>{const g=s=>{const e=document.querySelector(s),c=getComputedStyle(e);return [s,c.display,Math.round(e.getBoundingClientRect().height),c.flex,c.gridTemplateRows.slice(0,30)].join(' ');};return [document.querySelector('.page2').matches('.page2:has(.nx-news)'),document.querySelector('.page2').getAttribute('style'),g('.page2'),g('.nx-news'),g('.nx-inbox'),g('.nx-ml')];})));
  const vis=await pg.evaluate(()=>{const l=document.querySelector('.nx-ml').getBoundingClientRect();return [...document.querySelectorAll('.nx-msg')].filter(e=>{const b=e.getBoundingClientRect();return b.top>=l.top-1&&b.bottom<=l.bottom+1;}).length;});
  ok(!r.pageScroll&&r.listScroll&&r.bottomOK&&r.gap>=0&&r.listH>90,tag+' página fixa, lista com scroll próprio');
  ok(vis>=2,tag+' mensagens inteiras visíveis na lista: '+vis);
  ok(r.readScroll&&r.readH>90,tag+' painel de leitura com scroll (mensagem longa), altura '+r.readH);
  await pg.evaluate(()=>{document.querySelector('.nx-mr2').scrollTop=200;}); await sleep(100);
  ok(await pg.evaluate(()=>document.querySelector('.nx-mr2').scrollTop>0&&document.getElementById('page').scrollTop===0),tag+' scroll mexe só no painel de leitura'); await pg.evaluate(()=>{document.querySelector('.nx-mr2').scrollTop=0;});
  await pg.evaluate(()=>{document.querySelector('.nx-ml').scrollTop=300;}); await sleep(100);
  const t=await pg.evaluate(()=>({lt:document.querySelector('.nx-ml').scrollTop,pt:document.getElementById('page').scrollTop}));
  ok(t.lt>0&&t.pt===0,tag+' scroll mexe só na lista '+JSON.stringify(t));
  await pg.screenshot({path:`/tmp/shots/v91_${tag}.png`});
});})();
