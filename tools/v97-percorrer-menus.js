// v97: percorre todos os separadores (telemóvel vertical/horizontal, PC) e lista cortes, sobreposições e alvos pequenos. Uso: mkdir -p /tmp/shots/v97; cp <index sem Firebase> /tmp/index-nofb.html; node tools/v97-percorrer-menus.js tel|hor|hor2|pc
const {chromium}=require('playwright');
require('./_land');const L=require('./v97-lib');const fs=require('fs');
const tag0=process.argv[2]||'tel';
const SUB={news:['msgf'],squad:['sqchip','sqview'],youth:['ysub','yview'],transfers:['trsub','fchip','trview'],club:['clsub'],fixtures:['calf','calm','calv'],stats:['stkey'],tactics:['ins'],dress:[],board:[]};
(async()=>{const b=await chromium.launch();const pg=await L.start(b,L.VPS[tag0]);const tag=L.VPS[tag0][0];
 await pg.evaluate(()=>{const h=G.S.humans[0];h.lvAll=1;h.tut={};if(h.yc)h.yc.done=1});
 await pg.click('text=Começar a minha vez'); await L.sleep(600);
 await pg.evaluate(()=>document.querySelectorAll('.ov').forEach(e=>e.remove()));
 const rep=[];
 const shot=async(name)=>{ await L.sleep(250); const f=`/tmp/shots/v97/${tag}_${name}.png`; await pg.screenshot({path:f}); const c=await pg.evaluate(L.checks()); if(c.length) rep.push('## '+name+'\n'+c.join('\n'));
   const sc=await pg.evaluate(()=>{let best=null,bh=0;document.querySelectorAll('*').forEach(e=>{const s=getComputedStyle(e);if(/auto|scroll/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+20&&e.clientHeight>bh){best=e;bh=e.clientHeight}});if(document.documentElement.scrollHeight>innerHeight+20)return 'doc';return best?'el':null});
   if(sc){ await pg.evaluate(()=>{let best=null,bh=0;document.querySelectorAll('*').forEach(e=>{const s=getComputedStyle(e);if(/auto|scroll/.test(s.overflowY)&&e.scrollHeight>e.clientHeight+20&&e.clientHeight>bh){best=e;bh=e.clientHeight}});(best||document.scrollingElement).scrollTo(0,1e6);window.scrollTo(0,1e6)}); await L.sleep(200); await pg.screenshot({path:f.replace('.png','_fim.png')}); const c2=await pg.evaluate(L.checks()); const nw=c2.filter(x=>!c.includes(x)); if(nw.length) rep.push('## '+name+' (fundo)\n'+nw.join('\n')); await pg.evaluate(()=>{document.querySelectorAll('*').forEach(e=>{if(e.scrollTop)e.scrollTop=0});window.scrollTo(0,0)}); }
 };
 const go=async t=>{await pg.evaluate(t=>{document.querySelectorAll('.ov').forEach(e=>e.remove());const b=document.createElement('button');b.dataset.act='tab';b.dataset.t=t;document.body.appendChild(b);b.click();b.remove();},t); await L.sleep(500);};
 const tabs=['home','coach','news','squad','tactics','youth','transfers','club','acc','board','dress','prep','fixtures','tables','cups','stats','awards','history','browse','family','help','menu'];
 for(const t of tabs){ await go(t); await shot(t);
   for(const a of (SUB[t]||[])){ const n=await pg.evaluate(a=>document.querySelectorAll('#app [data-act='+a+']').length,a);
     for(let i=0;i<Math.min(n,6);i++){ await go(t); try{ await pg.evaluate(([a,i])=>{const e=[...document.querySelectorAll('#app [data-act='+a+']')][i]; e&&e.click()},[a,i]); }catch(e){} await L.sleep(400); await shot(`${t}_${a}${i}`); } }
 }
 fs.writeFileSync(`/tmp/shots/v97/${tag}_checks.txt`,rep.join('\n')+'\nERROS JS: '+JSON.stringify(pg.errs)); console.log(tag,'feito',rep.length,pg.errs);
 await b.close();})();
