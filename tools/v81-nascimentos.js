// v81: datas de nascimento. A idade sobe no aniversário (não toda no fim da época) e não há duplo envelhecimento.
// Uso: node tools/v81-nascimentos.js [pasta src] [épocas] [semente]
const fs=require('fs'),vm=require('vm'),path=require('path');
const dir=process.argv[2]||path.join(__dirname,'..','src'), SEASONS=+process.argv[3]||2, seed0=+process.argv[4]||7;
const ctx={console,Math,Date,JSON,performance:{now:()=>Date.now()}};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(dir+'/data.js','utf8')+';'+fs.readFileSync(dir+'/engine.js','utf8').replace('if (typeof module','//')+';this.G=G;',ctx);const G=ctx.G;
let s=seed0;Math.random=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296;};
const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
G.newWorld();G.assignHumans([{name:'a',club:0,color:0}]);let S=G.S,h=S.humans[0],c=S.clubs[h.club];
const all=()=>Object.values(G.S.players);
ok(all().every(p=>p.dob!=null),'todos os jogadores com data de nascimento');
ok(all().every(p=>G.ageAt(p.dob,G.today())===p.age),'idade = idade pela data de nascimento');
const st=Object.values(c.staff||{}).filter(Boolean); ok(st.length&&st.every(x=>x.dob!=null),'equipa técnica com data de nascimento');
// meses de nascimento espalhados
const mon=new Array(12).fill(0); all().forEach(p=>mon[new Date(p.dob*864e5).getUTCMonth()]++); ok(Math.min(...mon)>all().length/12*0.8,'aniversários espalhados pelo ano: '+mon.join(','));
// acompanhar um grupo de jogadores
const track={}; all().forEach(p=>track[p.id]={a:p.age,dob:p.dob});
let perWeek=[], maxJump=0, juniorsAt18=[];
for(let w=0;w<50*SEASONS;w++){
  S=G.S; S.humans.forEach(x=>{x.done=true;x.rwq=[];x.lvq=[];}); G.autoLineup(S.clubs[S.humans[0].club]);
  const before={}; all().forEach(p=>before[p.id]=p.age);
  const wk=S.week, ss=S.season;
  // dias da semana (1 treinador)
  for(let d=1;d<6;d++) G.setDay(d);
  G.endWeek();
  let n=0; all().forEach(p=>{ if(before[p.id]!=null){ const dd=p.age-before[p.id]; if(dd>maxJump) maxJump=dd; if(dd>0) n++; } });
  perWeek.push({s:ss,w:wk,n});
  ok(all().every(p=>G.ageAt(p.dob,G.today())===p.age),'idade certa na semana '+ss+'/'+wk);
}
// ao fim de N épocas, cada sobrevivente envelheceu exatamente N anos
let surv=0,bad=0; all().forEach(p=>{const t=track[p.id]; if(!t) return; surv++; if(p.dob!==t.dob||p.age-t.a!==SEASONS) bad++;});
ok(surv>100&&bad===0,'sem duplo envelhecimento: '+bad+' de '+surv+' com idade errada após '+SEASONS+' épocas');
ok(maxJump===1,'nunca sobe mais de 1 ano de uma vez (máx '+maxJump+')');
const mid=perWeek.filter(x=>x.w>=2&&x.w<=50).map(x=>x.n), endS=perWeek.filter(x=>x.w===50).map(x=>x.n);
console.log('aniversários por semana (média durante a época):',Math.round(mid.reduce((a,b)=>a+b,0)/mid.length),'· na passagem de época (verão):',endS.join(','),'· jogadores',all().length);
// mensagens de aniversário dos juniores
const bm=(G.S.humans[0].msgs||[]).filter(m=>/^🎂/.test(m.t)); console.log('mensagens 🎂:',bm.length, bm.slice(0,3).map(m=>m.t+' · '+G.msgDate(m)).join(' | '));
// save antigo (sem dob)
const raw=JSON.parse(G.serialize()); Object.values(raw.players).forEach(p=>delete p.dob); delete raw.dob;
G.load(JSON.stringify(raw)); ok(all().every(p=>p.dob!=null&&G.ageAt(p.dob,G.today())===p.age),'save antigo: datas coerentes com a idade');
const p0=all()[0]; console.log('exemplo:',G.fullName(p0),p0.age,'anos, nasceu a',G.dobStr(p0),'· próximo aniversário',JSON.stringify(G.nextBday(p0)));
console.log(fails.length?'FALHOU:\n - '+fails.slice(0,12).join('\n - '):'OK');
process.exit(fails.length?1:0);
