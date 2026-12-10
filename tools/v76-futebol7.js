// v76: futebol de 7 (Juniores, Juvenis) e de 5 (Iniciados, Infantis) nas camadas jovens
// Uso: node tools/v76-futebol7.js [pasta src] [épocas] [semente]
const fs=require('fs'),vm=require('vm'),path=require('path');
const dir=process.argv[2]||path.join(__dirname,'..','src'), SEASONS=+process.argv[3]||2, seed0=+process.argv[4]||7;
const ctx={console,Math,Date,JSON,performance:{now:()=>Date.now()}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(dir+'/data.js','utf8')+';'+fs.readFileSync(dir+'/engine.js','utf8').replace('if (typeof module','//')+';this.G=G;',ctx);const G=ctx.G;
let s=seed0;Math.random=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296;};
G.newWorld();G.assignHumans([{name:'a',club:0,color:0}]);const S=G.S,h=S.humans[0],c=S.clubs[h.club];
h.lvAll=1; c.bal+=5e7; if(process.env.AC){c.ac=+process.env.AC; G.seedEsc&&G.seedEsc(c);}
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
const v73=!!G.escFmt;
if(v73){ ok(G.escFmt(0).n===5&&G.escFmt(1).n===5&&G.escFmt(2).n===7&&G.escFmt(3).n===7,'formatos por escalão');
  ok(G.fmtForms(3).length>=3&&G.fmtForms(3).every(k=>G.FORMATIONS[k].length===7&&G.FORMATIONS[k][0]==='GK'),'sistemas de 7 com GR');
  ok(G.fmtForms(0).every(k=>G.FORMATIONS[k].length===5),'sistemas de 5'); }
const esc=p=>G.escOf(p), pts={0:0,1:0,2:0,3:0}, n={0:0,1:0,2:0,3:0}; let tour=0,tourLn=[],live=0,weeks=0;
for(let w=0;w<50*SEASONS;w++){
  S.humans.forEach(x=>{x.done=true;x.rwq=[];x.lvq=[];}); G.autoLineup(c);
  const before={}; G.youthOf(c.id).forEach(p=>before[p.id]=p.ypt||0);
  const R=G.ytNow(0,true); if(R){ tour++; if(R.t.ln) tourLn.push(R.t.ln.st.length); }
  G.endWeek(); weeks++;
  G.youthOf(c.id).forEach(p=>{ if(before[p.id]!=null){ pts[esc(p)]+= (p.ypt||0)-before[p.id]; } });
}
[0,1,2,3].forEach(e=>n[e]=G.escList(c.id,e).length);
console.log(v73?'v76':'antes','épocas',SEASONS,'jovens por escalão',JSON.stringify(n),'pontos/época por escalão',JSON.stringify(Object.fromEntries(Object.entries(pts).map(([k,v])=>[G.ESC[k].n,Math.round(v/SEASONS)]))),'rondas de torneio',tour);
if(v73){
  ok(tourLn.every(x=>x===7),'equipa do torneio com 7: '+tourLn.join(','));
  const msgs=h.news||h.msgs||[]; const all=JSON.stringify(h).slice(0,0);
  // jogo ao vivo do torneio (como o torneio de espera)
  const opp=G.waitOpp(0,[]); ok(opp>=0,'há adversário com 7 juniores');
  if(opp>=0){ const M=G.waitLive(0,opp,'Fut7 3-2-1',null); ok(M.on[0].length===7&&M.on[1].length===7,'7 contra 7 no relvado: '+M.on[0].length+'/'+M.on[1].length);
    ok(M.on[0][0].slot==='GK'&&M.on[0].filter(x=>x.p).length===7,'GR e 7 jogadores'); ok(M.subsLeft[0]===5,'5 substituições');
    ok(M.bench[0].length<=5,'banco até 5');
    let k=0; while(!M.done&&k++<400){ M.step(); if(M.pauseReq) M.pauseReq=null; } ok(M.done,'jogo acaba');
    console.log('jogo ao vivo',M.side[0].name,M.score.join('-'),M.side[1].name,'sistema',M.form[0],'/',M.form[1]); live=1;
    M.setForm(0,'Fut7 2-3-1'); ok(M.on[0].length===7,'mudar sistema mantém 7');
    const W=G.waitMatch(0,[]); ok(W&&Object.keys(W.det).length>=7,'torneio de espera dá pontos a titulares e suplentes: '+(W&&Object.keys(W.det).length)); }
  // save antigo a meio de um torneio com equipa de 5 (Fut5)
  S.week=G.YT[0].w; S.season++; h.ytour=null; const R2=G.ytNow(0,true);
  if(R2){ const j=G.juniors(c.id).slice(0,5).map(p=>p.id); R2.t.ln={form:'Fut5 2-1-1',st:j}; const q=G.ytQuick(0); ok(q&&R2.t.ln.form.indexOf('Fut7')===0,'save antigo passa a futebol de 7: '+(R2.t.ln&&R2.t.ln.form)); ok(q&&Object.keys(q.det).length>=7,'jogo com titulares e suplentes: '+(q&&Object.keys(q.det).length)); }
  // sistema escolhido guardado
  S.week=G.YT[2].w; h.ytour=null; const R3=G.ytNow(0,true); if(R3){ const ln=G.ytLineup(0,'Fut7 3-1-2',G.juniors(c.id).map(p=>p.id)); ok(ln.form==='Fut7 3-1-2'&&ln.st.length===7,'ytLineup corta a 7'); const l2=G.ytLineup(0,'4-4-2',G.juniors(c.id).map(p=>p.id)); ok(l2.form==='Fut7 2-3-1','sistema inválido volta ao de 7'); }
}
console.log(fails.length?'FALHAS:\n - '+fails.join('\n - '):'OK, sem falhas');
process.exit(fails.length?1:0);
