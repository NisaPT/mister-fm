// v105: contrato profissional ao subir da academia + tabela do Plantel (modo Jogo / Contrato). Uso: sed '5,6d' index.html > /tmp/index-nofb.html; mkdir -p /tmp/shots/v97 /tmp/shots/v105; node tools/v105-ecras.js [tel,hor,pc]
const {chromium}=require('playwright');
require('./_land');const L=require('./v97-lib');
const vps=(process.argv[2]||'tel,hor,pc').split(',');
(async()=>{const b=await chromium.launch();
 for(const k of vps){ const pg=await L.start(b,L.VPS[k]); const tag=L.VPS[k][0];
  await pg.evaluate(()=>{const h=G.S.humans[0];h.tut={};h.lvAll=1;if(h.yc)h.yc.done=1});
  await pg.click('text=Começar a minha vez'); await L.sleep(500);
  const go=async t=>{await pg.evaluate(t=>{document.querySelectorAll('.ov').forEach(e=>e.remove());const b=document.createElement('button');b.dataset.act='tab';b.dataset.t=t;document.body.appendChild(b);b.click();b.remove();},t);await L.sleep(300);};
  const act=async(a,d)=>{await pg.evaluate(([a,d])=>{const b=document.createElement('button');b.dataset.act=a;for(const x in d)b.dataset[x]=d[x];document.body.appendChild(b);b.click();b.remove();},[a,d||{}]);await L.sleep(300);};
  const shot=async n=>{await L.sleep(250);await pg.screenshot({path:`/tmp/shots/v105/${tag}_${n}.png`});const c=await pg.evaluate(L.checks());console.log(tag,n,c.length?c.join(' ; '):'sem problemas');};
  // promoção: escolhe um júnior
  const pid=await pg.evaluate(()=>{const c=G.S.clubs[G.S.humans[0].club];let j=G.youthOf(c.id).filter(p=>G.escOf(p)===G.JUN&&p.age>=16);if(!j.length){const p=G.youthOf(c.id)[0];p.esc=G.JUN;p.age=18;j=[p];}j[0].age=18;return j[0].id;});
  await go('youth'); await act('ypromote',{p:pid}); if(await pg.$('[data-act=confirmyes]')){await pg.click('[data-act=confirmyes]');await L.sleep(300);} await shot('1contrato_pro');
  const info=await pg.evaluate(id=>{const p=G.S.players[id];const pv=G.contractPreview(G.S.turn,id,{wage:100,yrs:3},'pro');return {yth:p.yth,wage0:pv.W0,full:pv.full,ratio:pv.W0/pv.full};},pid); console.log(tag,'preview',JSON.stringify(info));
  await act('ctsend'); await shot('2contraproposta'); for(let i=0;i<3&&await pg.$('[data-act=ctacc]');i++){await act('ctacc');}  await shot('2depois_de_propor');
  const aft=await pg.evaluate(id=>{const p=G.S.players[id];return {yth:p.yth,wage:p.wage,cy:p.cy,club:p.club,me:G.S.humans[0].club};},pid); console.log(tag,'depois',JSON.stringify(aft));
  await pg.evaluate(()=>{const h=G.S.humans[0];h.rwq=[];h.lvq=[];if(h.pz)h.pz.q=[];document.querySelectorAll('.ov,.toast,.toasts').forEach(e=>e.remove());}); await go('squad'); await act('sqview',{k:'table'}); await shot('3plantel_jogo'); await act('sqcols',{k:'ct'}); await shot('4plantel_contrato');
  console.log(tag,'erros JS:',JSON.stringify(pg.errs)); await pg.context().close();
 }
 await b.close();})();
