// v107: números das cartas da Tática (anel de qualidade). Uso: sed '5,6d' index.html > /tmp/index-nofb.html; mkdir -p /tmp/shots/v97 /tmp/shots/v107; node tools/v107-numeros.js [tel,hor,pc] [larga]
// 'larga' força uma fonte larga (como o WebKit do iPhone) para provar que o número não parte em duas linhas.
const {chromium}=require('playwright');
require('./_land');const L=require('./v97-lib');
const vps=(process.argv[2]||'tel,hor,pc').split(',');const wide=process.argv[3]==='larga';
(async()=>{const b=await chromium.launch();
 for(const k of vps){ const pg=await L.start(b,L.VPS[k]); const tag=L.VPS[k][0];
  await pg.evaluate(()=>{const h=G.S.humans[0];h.tut={};h.lvAll=1;if(h.yc)h.yc.done=1});
  await pg.click('text=Começar a minha vez'); await L.sleep(500);
  if(wide) await pg.addStyleTag({content:'.pcard .pq{font-family:"DejaVu Sans",Verdana,sans-serif !important;font-size:calc(1em + 1.5px) !important}'});
  await pg.evaluate(()=>{document.querySelectorAll('.ov').forEach(e=>e.remove());const b=document.createElement('button');b.dataset.act='tab';b.dataset.t='tactics';document.body.appendChild(b);b.click();b.remove();}); await L.sleep(500);
  const r=await pg.evaluate(()=>[...document.querySelectorAll('.pitch .pcard .pq')].map(e=>{const rg=document.createRange();rg.selectNodeContents(e);const t=rg.getBoundingClientRect(),c=e.getBoundingClientRect();return {txt:e.textContent,h:Math.round(t.height),box:Math.round(c.width),tw:Math.round(t.width),dx:Math.round((t.left+t.width/2)-(c.left+c.width/2)),dy:Math.round((t.top+t.height/2)-(c.top+c.height/2))};}));
  const bad=r.filter(x=>x.h>x.box||Math.abs(x.dx)>1||Math.abs(x.dy)>1||x.tw>x.box-2);
  console.log(tag,'cartas',r.length,'com problema',bad.length,JSON.stringify(bad.slice(0,3)));
  await pg.screenshot({path:`/tmp/shots/v107/${tag}${wide?'_larga':''}_tatica.png`}); await pg.context().close();
 }
 await b.close();})();
