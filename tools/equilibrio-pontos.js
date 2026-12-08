const fs=require('fs'),vm=require('vm');let d=fs.readFileSync('/home/claude/fm/data.js','utf8'),e=fs.readFileSync(process.argv[3]||'/home/claude/fm/engine.js','utf8');
const ctx={console,Math,Date,JSON,performance:{now:()=>Date.now()}};vm.createContext(ctx);vm.runInContext(d+';'+e.replace('if (typeof module','//')+';this.G=G;',ctx);const G=ctx.G;
const seed=+process.argv[2]||1;let s=seed;Math.random=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296;};
G.newWorld();G.assignHumans([{name:'a',club:0,color:0},{name:'b',club:5,color:1},{name:'c',club:40,color:2},{name:'d',club:300,color:3}]);const S=G.S;
const bugs={};const bug=(k,m)=>{bugs[k]=(bugs[k]||0)+1;if(bugs[k]<=2)console.log('BUG',k,m,'s'+S.season+'w'+S.week);};
const fin=x=>typeof x==='number'&&isFinite(x);
function check(){ if(S.week===5){Object.keys(S.players).forEach(k=>{if(S.players[k].id!=k)bug('keyMismatch',k);});}
  S.clubs.forEach(c=>{ if(!fin(c.bal))bug('balNaN',c.name); if(!fin(c.rep))bug('repNaN',c.name);
    const sq=G.squad(c.id); sq.forEach(p=>{if(p.club!==c.id)bug('staleIdx',p.fn+' '+p.ln+' idx '+c.id+' club '+p.club); if(S.players[p.id]!==p)bug('objMismatch',p.id); if(p.yth)bug('ythInSq',p.id);}); {const seen={};sq.forEach(p=>{if(seen[p.id])bug('dupIdx',p.id);seen[p.id]=1;});} if(sq.length<11)bug('smallSquad',c.name+' '+sq.length); if(sq.length>45)bug('bigSquad',c.name+' '+sq.length);
    if(c.human<0&&sq.length&&!sq.some(p=>p.pos==='GK'))bug('noGK',c.name);
    if(c.human>=0){const xi=c.tac.xi.filter(x=>x>=0); if(new Set(xi).size!==xi.length)bug('dupXI',c.name); xi.forEach(id=>{const p=S.players[id]; if(!p||p.club!==c.id)bug('xiForeign',c.name+' '+id);});}
  });
  for(const k in S.players){const p=S.players[k]; if(!fin(p.ca)||!fin(p.pa)||!fin(p.wage)||!fin(p.val)||!fin(p.fit)||!fin(p.mor))bug('playerNaN',p.id+' '+JSON.stringify([p.ca,p.pa,p.wage,p.val,p.fit,p.mor]));
    if(p.ca>p.pa+0.5&&p.age<30)bug('caGtPa',p.id+' '+p.ca+'/'+p.pa); if(p.age<14||p.age>45)bug('ageOdd',p.id+' '+p.age);
    if(p.club>=0&&!S.clubs[p.club])bug('badClub',p.id); if(p.sched&&p.club!==S.offers.find(o=>o.id===p.sched.oid)?.to)bug('schedMismatch',p.id);
    if(p.cy<S.season-1&&p.club>=0&&!p.yth)bug('expiredContract',p.id+' cy'+p.cy);
    if(p.pros&&p.club>=0)bug('prosStillSet',p.id);
  }
}
const t0=Date.now();let maxw=0;
for(let wk=0;wk<120;wk++){
  // human actions
  S.humans.forEach((h,hi)=>{ S.turn=hi; const c=S.clubs[h.club]; G.autoLineup(c);
    try{
    if(Math.random()<0.15){const fr=Object.values(S.players).filter(p=>p.club<0&&!p.pros&&!p.yth&&p.age>18);if(fr.length){const p=fr[Math.floor(Math.random()*fr.length)];const r=G.trialSign(hi,p.id);}}
    if(Math.random()<0.12){const t=Object.values(S.players).filter(p=>p.club>=0&&p.club!==c.id&&!S.clubs[p.club].human>=0&&p.age<30)[Math.floor(Math.random()*500)];if(t){G.makeOffer(hi,t.id,Math.round(t.val*(1+Math.random())));}}
    if(Math.random()<0.1){const o=S.offers.filter(o=>o.to===c.id&&o.st==='pend')[0];if(o)G.respondOffer?G.respondOffer(o.id,Math.random()<.5):0;}
    if(Math.random()<0.1)G.scoutSend(hi,0,'POR:Braga','');
    if(Math.random()<0.2){const k=S.humans[hi].sreports&&S.humans[hi].sreports[0];if(k&&k.items.length){const it=k.items[0];if(S.players[it.pid])G.prospectSign(hi,it.pid);}}
    G.squad(c.id).concat(G.youthOf(c.id)).forEach(p=>{ for(let k=0;k<3;k++){ const r=G.youthTrain(hi,p.id,'q'); if(!r.ok)break; } });
    if(Math.random()<0.05)G.stfHire(hi,'phy',(S.humans[hi].stfPool.phy.l[0]||{}).id);
    if(Math.random()<0.03)G.boardAsk(hi,'cash');
    if(Math.random()<0.05)G.upgrade(hi,'ac');
    }catch(err){bug('exception',err.stack.split('\n').slice(0,3).join(' | '));}
    S.humans[hi].done=true;});
  try{ const t=Date.now(); G.endWeek && 0; 
    // simulate matchday for humans: use engine's weekly sim if present
    (G.playWeek||G.endWeek)(); maxw=Math.max(maxw,Date.now()-t);}catch(err){bug('endWeekEx',err.stack.split('\n').slice(0,4).join(' | '));break;}
  if(wk%10===0)check();
}
check();
console.log('seasons',S.season,'time',Date.now()-t0,'ms maxweek',maxw,'serialize KB',Math.round(G.serialize().length/1024),'offers',S.offers.length,'mkt',S.mkt.length,'players',Object.keys(S.players).length);
console.log('bugs',JSON.stringify(bugs));
console.log(S.humans.map(h=>[h.club,S.clubs[h.club].name,Math.round(h.board.conf)].join(':')).join(' | '));
const P=Object.values(S.players).filter(p=>p.club>=0&&!p.yth);const q=a=>{a=a.slice().sort((x,y)=>x-y);return [.1,.5,.9,.99,1].map(t=>Math.round(a[Math.floor(t*(a.length-1))]))};
console.log('caS',q(P.map(p=>p.ca)),'u21',q(P.filter(p=>p.age<=21).map(p=>p.ca)),'25-28',q(P.filter(p=>p.age>=25&&p.age<=28).map(p=>p.ca)));
const rc={};Object.values(S.players).forEach(p=>{const r=G.rarOf(p);rc[r]=(rc[r]||0)+1});console.log('rar',JSON.stringify(rc),'rus',Object.values(S.players).filter(p=>p.rus).length,'fire',P.filter(p=>p.ca>=189).length);
const hp=G.squad(S.clubs[S.humans[0].club].id).filter(p=>p.age<=23);console.log('humU23 ypt',hp.map(p=>Math.round(p.ypt||0)).join(','));

const hs=S.humans.map(h=>h.club); const HP=Object.values(S.players).filter(p=>hs.includes(p.club)&&!p.yth);
const av=a=>a.length?Math.round(a.reduce((t,p)=>t+p.ca,0)/a.length):0;
console.log('HUM n',HP.length,'avg',av(HP),'u23',av(HP.filter(p=>p.age<=23)),'24-29',av(HP.filter(p=>p.age>=24&&p.age<=29)),'30+',av(HP.filter(p=>p.age>=30)),'top', HP.map(p=>p.ca).sort((a,b)=>b-a).slice(0,5).join(','));
const ageM=p=>p.age<=20?1:p.age<=23?0.75:p.age<=27?0.5:p.age<=30?0.35:0.2; const grp=p=>p.pos==='GK'?'GK':/DC|DL|DR/.test(p.pos)?'DEF':/HM|MC/.test(p.pos)?'MC':p.pos==='ST'?'ST':'ALA';
const g={}; Object.values(S.players).forEach(p=>{ if(!hs.includes(p.club)||p.yth||!p.ap)return; const k=grp(p); g[k]=g[k]||{v:0,ap:0}; g[k].ap+=p.ap; (p.ypl||[]).forEach(e=>{ if(e.t==='Equipa principal'&&e.s===S.season) g[k].v+=e.v/ageM(p); });});
console.log('pts brutos por jogo', JSON.stringify(Object.fromEntries(Object.entries(g).map(([k,x])=>[k,(x.v/x.ap).toFixed(2)+' ap'+x.ap]))), 'week', S.week);
const allAv=Object.values(S.players).filter(p=>p.club>=0&&!p.yth); console.log('global avg',av(allAv));
