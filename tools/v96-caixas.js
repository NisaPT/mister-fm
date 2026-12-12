// v96: teste do motor das caixas de prémios. Uso: node tools/v96-caixas.js [semente] [épocas] [clube]
const fs=require('fs'),vm=require('vm'),path=require('path');
const dir=path.join(__dirname,'../src');
let d=fs.readFileSync(dir+'/data.js','utf8'),e=fs.readFileSync(dir+'/engine.js','utf8');
const ctx={console,Math,Date,JSON,performance:{now:()=>Date.now()}};vm.createContext(ctx);vm.runInContext(d+';'+e.replace('if (typeof module','//')+';this.G=G;',ctx);const G=ctx.G;
const seed=+process.argv[2]||1, N=+process.argv[3]||4, club=+(process.argv[4]||40);let s=seed;Math.random=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296;};
G.newWorld();G.assignHumans([{name:'a',club:club,color:0}]);const S=G.S,h=S.humans[0];S.turn=0;
let fail=0;const ok=(c,m)=>{console.log((c?'OK  ':'FALHA ')+m);if(!c)fail++;};
const by={},opened={},seasonsWk={};
const t0=S.season;
let last=0;
while(S.season<t0+N){
  G.autoLineup(S.clubs[h.club]); h.done=true;
  const k0=S.season;
  G.endWeek();
  // abrir tudo o que apareceu
  let B;while((B=G.pzCur(h))){by[B.src]=(by[B.src]||0)+1;const i=Math.floor(Math.random()*7);const r=G.pzOpen(0,i);if(!r.ok){ok(false,'abrir '+r.txt);break;}opened[r.k]=(opened[r.k]||0)+1;G.pzDone(0);}
}
console.log('caixas por fonte em',N,'épocas:',JSON.stringify(by),'prémios:',JSON.stringify(opened));
const Z=h.pz; ok(Z&&Z.q.length===0,'fila vazia'); 
// teto semanal por época
ok((by.wk||0)<=6*N,'objetivos da semana respeitam o teto 6/época: '+(by.wk||0)+' em '+N);
ok((by.se||0)<=2*N,'fim de época respeita o teto 2/época: '+(by.se||0));
ok((by.ms||0)>=1,'houve pelo menos 1 marco: '+(by.ms||0));
// caixa: 7 cartas, todas as chaves, uma de cada
const B2=G.pzGive(h,'x','teste','');ok(B2.cd.length===7&&new Set(B2.cd).size===7&&G.PZ_KEYS.every(k=>B2.cd.includes(k)),'7 cartas, uma de cada prémio');
const inv=G.invOf(h),b0=S.clubs[h.club].bal,p0=inv.pts,c0=inv.c5;
const idx=k=>B2.cd.indexOf(k);
let r=G.pzOpen(0,idx('m25'));ok(S.clubs[h.club].bal===b0+25000,'25k entra no saldo');
ok(G.pzOpen(0,0).k==='m25','só se abre 1 carta');G.pzDone(0);
G.pzGive(h,'x','t','');let B3=G.pzCur(h);G.pzOpen(0,B3.cd.indexOf('pts'));ok(inv.pts===p0+20,'20 pontos');G.pzDone(0);
G.pzGive(h,'x','t','');B3=G.pzCur(h);G.pzOpen(0,B3.cd.indexOf('clk'));ok(inv.c5===c0+1,'relógio 5 dias');G.pzDone(0);
let okc=0,okr=0;
for(let n=0;n<40;n++){G.pzGive(h,'x','t','');B3=G.pzCur(h);r=G.pzOpen(0,B3.cd.indexOf('pcom'));let p=S.players[r.pid];if(G.rarOf(p)===0&&p.ca/2>35&&p.club===h.club&&!p.yth)okc++;G.pzDone(0);
 G.pzGive(h,'x','t','');B3=G.pzCur(h);r=G.pzOpen(0,B3.cd.indexOf('prar'));p=S.players[r.pid];if(G.rarOf(p)===1&&p.age<=19&&p.club===h.club)okr++;G.pzDone(0);}
ok(okc===40,'jogador Comum com qualidade > 35 (40/40): '+okc);ok(okr===40,'jogador Raro até 19 anos (40/40): '+okr);
// relógio 5 dias
const c=S.clubs[h.club];G.ensureFac(c);
// sequência de dias
const hz=G.pzEnsure(h);hz.st={d:'',n:0,r:''};let got=0;
for(let i=0;i<7;i++){const x=G.pzStreak(0,'2027-03-0'+(i+1));if(x)got++;}
ok(got===1&&G.pzCur(h),'7 dias seguidos = 1 caixa'); while(G.pzCur(h)){G.pzOpen(0,0);G.pzDone(0);}
ok(G.pzStreak(0,'2027-03-07')===null,'mesmo dia não conta duas vezes');
let g2=0;for(let i=0;i<7;i++){if(G.pzStreak(0,'2027-04-0'+(i+(i>2?3:1))))g2++;}
ok(g2===0,'falhar um dia reinicia a sequência'); 
let g3=0;for(let i=0;i<14;i++){const dd=new Date(Date.UTC(2027,5,1+i));if(G.pzStreak(0,dd.toISOString().slice(0,10)))g3++;}
ok(g3===2,'14 dias seguidos = 2 caixas (1 por 7 dias): '+g3);
while(G.pzCur(h)){G.pzOpen(0,0);G.pzDone(0);}
// serialização
const js=JSON.stringify(h.pz);ok(js.length>10,'h.pz serializa');
console.log(fail?'FALHAS '+fail:'TUDO OK');process.exit(fail?1:0);
