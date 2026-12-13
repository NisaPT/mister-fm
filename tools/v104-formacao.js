// v104: objetivos de formação da direção (motor). Uso: node tools/v104-formacao.js [pasta src] [semente]
const fs=require('fs'),vm=require('vm'),path=require('path');
const dir=process.argv[2]||path.join(__dirname,'..','src'), seed0=+process.argv[3]||11;
const ctx={console,Math,Date,JSON,performance:{now:()=>Date.now()}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(dir+'/data.js','utf8')+';'+fs.readFileSync(dir+'/engine.js','utf8').replace('if (typeof module','//')+';this.G=G;',ctx);const G=ctx.G;
let s=seed0;Math.random=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296;};
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);else console.log('ok  '+m);};
const mk=()=>{G.newWorld();G.assignHumans([{name:'a',club:0,color:0}]);const S=G.S,h=S.humans[0];return {S,h,c:S.clubs[h.club]};};
const week=()=>{const S=G.S;S.humans.forEach(x=>{x.done=true;x.rwq=[];x.lvq=[];});G.autoLineup(S.clubs[S.humans[0].club]);for(let d=1;d<6;d++)G.setDay(d);G.endWeek();};
const msgs=h=>(h.msgs||h.inbox||[]).map(m=>m.t||m.title||'');
// 1. academia bloqueada: sem objetivos, sem efeitos
let {S,h,c}=mk(); G.ensureBoard(h);
ok(!G.featOpen(h,'youth'),'academia bloqueada no início');
ok(!h.board.fm,'sem objetivos de formação com a academia bloqueada');
let I=G.fmInfo(c,h.board); ok(!I.open&&I.l.length===0,'fmInfo: fechada e sem objetivos');
for(let i=0;i<20&&!G.featOpen(h,'youth');i++)week(); G.ensureBoard(h);
ok(G.featOpen(h,'youth')||!h.board.fm,'enquanto a academia está bloqueada continua sem objetivos (semana '+G.S.week+')');
ok(G.featOpen(h,'youth')||(h.board.hist||[]).every(x=>!/orma/.test(x.t)),'sem variações de formação no histórico');
h.board.fm=null;
// 2. a academia abre a meio da época (jogo "antigo" sem fm): objetivos proporcionais às semanas que faltam
h.lvAll=1; G.ensureBoard(h); let F=h.board.fm;
ok(F&&F.s===S.season&&F.g===S.week,'objetivos gerados ao abrir a meio da época (semana '+S.week+')');
ok(F.l.every(x=>x.n<=Math.ceil(3*(50-S.week)/47)||x.k==='ac'),'alvos proporcionais ao que falta da época');
console.log('   ',JSON.stringify(F&&F.l));
ok(F.l.length>=1&&F.l.length<=2,'1 a 2 objetivos');
ok(F.l.every(x=>x.n>=1&&x.n<=3&&x.v===0&&!x.d),'alvos entre 1 e 3, progresso a zero');
// 3. progresso real: subir jogador e melhorar a academia
const upIt=F.l.find(x=>x.k==='up'), acIt=F.l.find(x=>x.k==='ac'), recIt=F.l.find(x=>x.k==='rec');
const jr=G.juniors?G.youthOf(c.id).filter(p=>G.escOf(p)===G.JUN&&p.age>=16):[];
let cb=h.board.conf;
if(upIt){ let n=0; for(const p of jr){ if(n>=upIt.n)break; c.bal=1e9; const r=G.promoteYouth(p.id); if(r.ok)n++; } ok(upIt.v===n&&n>0,'subir jogador conta no objetivo ('+upIt.v+'/'+upIt.n+')'); ok(upIt.d===(n>=upIt.n?1:0),'cumprido só quando atinge o alvo'); }
if(acIt){ c.bal=1e9; const l0=c.ac, r=G.upgrade(0,'ac'); ok(r.ok&&acIt.v===1&&acIt.d===1&&c.ac===l0+1,'melhorar a academia cumpre o objetivo'); }
const done=h.board.fm.l.filter(x=>x.d).length; ok(h.board.conf>=Math.min(100,cb+2*done-0.01)||h.board.conf===100,'cada objetivo cumprido dá +2% logo ('+cb.toFixed(1)+' → '+h.board.conf.toFixed(1)+')');
ok((h.board.hist||[]).some(x=>/^Formação/.test(x.t)),'a variação fica no histórico');
// 4. recrutar por olheiros
{ let m=mk(); m.h.lvAll=1; G.ensureBoard(m.h); const f=m.h.board.fm; const ri=f.l.find(x=>x.k==='rec'); if(!ri){ f.l[0]={k:'rec',n:1,v:0,d:0,w:0}; }
  m.c.bal=1e9; G.scoutSend(0,0,G.scoutRegions()[0].id,''); for(let i=0;i<9;i++)week(); m=null; const S2=G.S,h2=S2.humans[0],c2=S2.clubs[h2.club]; c2.bal=1e9;
  const rep=h2.sreports&&h2.sreports[0]; const it=rep&&rep.items.map(x=>S2.players[x.pid]).filter(p=>p&&p.club<0&&p.pros&&!G.prospectSign.__no)[0];
  if(it){ const r=G.prospectSign(0,it.id); const it2=h2.board.fm.l.find(x=>x.k==='rec'); ok(r.ok&&it2&&it2.v===1,'contratar um jovem dos olheiros conta ('+r.txt+')'); } else console.log('(aviso) sem jovens na lista dos olheiros, passo ignorado'); }
// 5. fim da época: efeitos e mensagem
({S,h,c}=mk()); h.lvAll=1; G.ensureBoard(h); F=h.board.fm; const l0=JSON.parse(JSON.stringify(F.l));
console.log('    nova época:',JSON.stringify(l0));
const seen=new Set(); for(let i=0;i<60&&G.S.season===2026;i++){ week(); (h.board.hist||[]).forEach(x=>{ if(/ormação/.test(x.t)) seen.add(x.s+'/'+x.w+' '+x.t+' '+x.d); }); }
ok(G.S.season===2027,'a época terminou');
const hist=(h.board.hist||[]); console.log('    formação no histórico:',[...seen].join(' | '));
ok(hist.some(x=>/^Semana/.test(x.t)||/Formação a meio/.test(x.t)||/Fim da época/.test(x.t)),'histórico com entradas da época');
ok(hist.some(x=>/Fim da época, formação/.test(x.t))||[...seen].some(x=>/Fim da época, formação/.test(x)),'fim da época avalia a formação');
ok([...seen].some(x=>/Formação a meio da época/.test(x)),'a meio da época sem progresso há aviso (−1%)');
ok(h.board.fm&&h.board.fm.s===2027&&h.board.fm.g===1,'objetivos novos gerados no início da nova época');
// 6. sem juniores e sem lugares: nada para pedir de "subir"; academia no máximo: sem "ac"
({S,h,c}=mk()); G.youthOf(c.id).slice().forEach(p=>G.releaseYouth?G.releaseYouth(p.id):0); c.ac=G.AC_MAX; h.lvAll=1; G.ensureBoard(h); F=h.board.fm;
console.log('    sem juniores, ac máximo:',JSON.stringify(F&&F.l)); ok(F&&F.l.every(x=>x.k!=='up'&&x.k!=='ac'),'sem juniores não pede subidas; academia no máximo não pede obras');
// 7. save/load mantém objetivos; save antigo sem fm gera ao abrir
({S,h,c}=mk()); h.lvAll=1; G.ensureBoard(h); const snap=G.serialize?G.serialize():null;
if(snap){ G.load(snap); const h3=G.S.humans[0]; ok(h3.board.fm&&h3.board.fm.l.length===F.l.length||h3.board.fm,'objetivos sobrevivem a guardar e carregar'); delete h3.board.fm; G.ensureBoard(h3); ok(h3.board.fm&&h3.board.fm.s===G.S.season,'save antigo sem fm: gera ao abrir'); }
// 8. despedimento / novo clube: objetivos do clube novo
({S,h,c}=mk()); h.lvAll=1; G.ensureBoard(h); const oldFm=h.board.fm; const nc=S.clubs.find(x=>x.human<0&&!x.isB&&x.id!==c.id&&x.tier===c.tier); if(G.changeClub&&nc){ G.changeClub(0,nc.id); G.ensureBoard(h); ok(h.board.fm&&h.board.club===nc.id&&h.board.fm!==oldFm,'novo clube: novos objetivos de formação'); }
console.log(fails.length?'\nFALHAS ('+fails.length+'):\n - '+fails.join('\n - '):'\nTudo ok'); process.exit(fails.length?1:0);
