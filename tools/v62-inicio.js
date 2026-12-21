// capturas do ecrã inicial com conta, nuvem e saves simulados
const {chromium}=require('playwright');
require('./_land');
const vps=(process.argv[2]||'390x844,844x390,1280x800').split(',');
const tag=process.argv[3]||'a';
const nsaves=+(process.argv[4]||3);
const file=process.argv[5]||'file:///home/claude/fm/index.html';
(async()=>{
 const b=await chromium.launch();
 for(const v of vps){ const [W,H]=v.split('x').map(Number); const mob=W<900||H<500;
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:mob,isMobile:mob}); const pg=await ctx.newPage(); const errs=[];
  pg.on('pageerror',e=>errs.push(String(e)));
  await ctx.addInitScript((n)=>{
   const now=Date.now();
   const saves=[{id:'g1',title:'Jogo de Nisa',label:'Nisa (GD Aguiar) · 1 Set 2027',when:now-46*60000},
    {id:'g2',title:'Jogo de Afonso Farinha',label:'Afonso Farinha (Santo António), Nelson Nisa (GD Aguiar) · 24 Dez 2026',when:now-12*3600000},
    {id:'g3',title:'Jogo de Pai, Rui, Tomás',label:'Pai (Sporting CP), Rui (FC Porto), Tomás (SL Benfica) · 3 Mar 2028',when:now-5*86400000}].slice(0,n);
   const q={get:()=>Promise.resolve({docs:saves.map(s=>({data:()=>s}))})};
   const db={doc:()=>({collection:()=>q})};
   window.claude={use:k=>Promise.resolve(k==='user'?{id:()=>Promise.resolve('u1')}:db)};
   window.MISTER_AUTH={ready:Promise.resolve(),signedIn:()=>true,user:()=>({email:'greenkalimero.exemplo@gmail.com',prov:'google'}),logout:()=>Promise.resolve()};
   localStorage.setItem('mfm_online',JSON.stringify({code:'XHGNL',slot:0}));
  },nsaves);
  await pg.goto(file); await pg.waitForTimeout(1600);
  const over=await pg.evaluate(()=>{const vw=innerWidth,o=[];document.querySelectorAll('button,input,a,h1,h2,h3,p,small,b,span').forEach(e=>{if(!e.offsetParent)return;const r=e.getBoundingClientRect();if(r.width<2)return;let p=e.parentElement,clip=null;for(;p&&p!==document.body;p=p.parentElement){const cs=getComputedStyle(p);if(/(hidden|clip|auto|scroll)/.test(cs.overflowX)){clip=p;break;}}const R=clip?clip.getBoundingClientRect().right:vw;const L=clip?clip.getBoundingClientRect().left:0;if(r.right>R+1||r.left<L-1)o.push(e.tagName+':'+(e.textContent||e.placeholder||'').trim().slice(0,20)+'@'+Math.round(r.left)+'-'+Math.round(r.right));});
   // sobreposições entre botões
   const bs=[...document.querySelectorAll('button,input')].filter(e=>e.offsetParent).map(e=>[e,e.getBoundingClientRect()]);const ov=[];
   for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i][1],c=bs[j][1];if(bs[i][0].contains(bs[j][0])||bs[j][0].contains(bs[i][0]))continue;if(a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1)ov.push((bs[i][0].textContent||'').trim().slice(0,14)+' x '+(bs[j][0].textContent||'').trim().slice(0,14));}
   const br=[];document.querySelectorAll('button').forEach(e=>{if(!e.offsetParent)return;const t=e.textContent.trim();if(t.length<3)return;const range=document.createRange();range.selectNodeContents(e);const tops=new Set([...range.getClientRects()].map(x=>Math.round(x.top)));if(tops.size>t.split(/\s+/).length)br.push(t.slice(0,20));});
   return {o:[...new Set(o)].slice(0,12),ov,br,ph:document.documentElement.scrollWidth>vw,sh:document.documentElement.scrollHeight};});
  console.log(v,JSON.stringify(over),'errs',errs);
  await pg.screenshot({path:`/tmp/shots/${tag}_${v}.png`,fullPage:!process.env.VP});
  if(process.env.MORE){ const m=await pg.$('[data-act=hmore]'); if(m){await m.click(); await pg.waitForTimeout(500); await pg.screenshot({path:`/tmp/shots/${tag}_${v}_mais.png`});
    const o2=await pg.evaluate(()=>{const vw=innerWidth,vh=innerHeight,o=[];document.querySelectorAll('.ov button').forEach(e=>{const r=e.getBoundingClientRect();if(r.right>vw||r.bottom>vh+1||r.left<0)o.push(e.textContent.trim().slice(0,18));});return o;}); console.log(v,'mais cortados',o2);
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(200); }
   if(process.env.MORE==='2'){ await pg.goBack().catch(()=>{}); }
  }
  await ctx.close(); }
 await b.close();
})();
