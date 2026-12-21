// v104: capturas da Direção e da Academia com os objetivos de formação (telemóvel vertical, horizontal, PC). Uso: cp <index sem Firebase> /tmp/index-nofb.html; mkdir -p /tmp/shots/v97 /tmp/shots/v104; node tools/v104-ecras.js [tel,hor,pc]
const {chromium}=require('playwright');
require('./_land');const L=require('./v97-lib');
const vps=(process.argv[2]||'tel,hor,pc').split(',');
(async()=>{const b=await chromium.launch();
 for(const k of vps){ const pg=await L.start(b,L.VPS[k]); const tag=L.VPS[k][0];
  await pg.evaluate(()=>{const h=G.S.humans[0];h.tut={};if(h.yc)h.yc.done=1});
  await pg.click('text=Começar a minha vez'); await L.sleep(500);
  await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
  const go=async t=>{await pg.evaluate(t=>{document.querySelectorAll('.ov').forEach(e=>e.remove());const b=document.createElement('button');b.dataset.act='tab';b.dataset.t=t;document.body.appendChild(b);b.click();b.remove();},t);await L.sleep(400);};
  const shot=async n=>{await L.sleep(250);await pg.screenshot({path:`/tmp/shots/v104/${tag}_${n}.png`});const c=await pg.evaluate(L.checks());console.log(tag,n,c.length?c.join(' ; '):'sem problemas');};
  // 1. academia bloqueada
  await go('board'); await shot('1direcao_bloqueada');
  // 2. academia desbloqueada, objetivos novos
  await pg.evaluate(()=>{const h=G.S.humans[0];h.lvAll=1;h.tut={};});
  await go('board'); await shot('2direcao_objetivos');
  await go('youth'); await shot('3academia_faixa');
  // 3. progresso: um cumprido, outro a meio
  await pg.evaluate(()=>{const h=G.S.humans[0],c=G.S.clubs[h.club];c.bal=1e9;const f=h.board.fm.l;f[0].n=2;const js=G.youthOf(c.id).filter(p=>G.escOf(p)===G.JUN&&p.age>=16);if(f[0].k==='up'&&js[0])G.promoteYouth(js[0].id);if(f[1]){f[1].v=f[1].n;}G.S.week=30;});
  await go('board'); await shot('4direcao_progresso');
  await pg.evaluate(()=>{const h=G.S.humans[0];h.board.fm.l.forEach(x=>{x.v=0;x.d=0});});
  await go('board'); await shot('5direcao_atrasado');
  console.log(tag,'erros JS:',JSON.stringify(pg.errs)); await pg.context().close();
 }
 await b.close();})();
