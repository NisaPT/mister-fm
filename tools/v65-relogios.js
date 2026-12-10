// v65: datas das mensagens, obras em dias, Relógios da Construção e relógio por hat-trick / 3 assistências
const fs=require('fs'),vm=require('vm');let d=fs.readFileSync('/home/claude/fm/data.js','utf8'),e=fs.readFileSync('/home/claude/fm/engine.js','utf8');
const ctx={console,Math,Date,JSON,performance:{now:()=>Date.now()}};vm.createContext(ctx);vm.runInContext(d+';'+e.replace('if (typeof module','//')+';this.G=G;',ctx);const G=ctx.G;
let s=7;Math.random=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296;};
G.newWorld();G.assignHumans([{name:'a',club:0,color:0}]);const S=G.S,h=S.humans[0],c=S.clubs[h.club];
let fails=0;const ok=(b,m)=>{console.log((b?'OK  ':'FALHA ')+m);if(!b)fails++;};
const key=m=>{const x=G.msgWhen(m);return (x.s*100+x.w)*10+x.d;};
// 1) mensagens: várias semanas com dias; a lista ordenada nunca tem datas fora de ordem e nada fica antes da semana em que aparece
for(let w=0;w<8;w++){ for(let dd=0;dd<=5;dd++){ G.setDay(dd); if(dd===3) G.newsAll('Teste dia 3 s'+S.week,'x'); }
  G.endWeek(); }
const list=G.msgSort(h.msgs);let bad=0;for(let i=1;i<list.length;i++) if(key(list[i])>key(list[i-1])) bad++;
ok(bad===0,'mensagens ordenadas por data ('+list.length+')');
const k=S.season*100+S.week; const fresh=h.msgs.filter(m=>m.k===k);
ok(fresh.every(m=>m.s===S.season&&m.w===S.week),'mensagens do fim da semana ficam com a data da semana nova ('+fresh.length+')');
const t3=h.msgs.filter(m=>/^Teste dia 3/.test(m.t))[0]; ok(t3 && G.msgDate(t3)===G.dayDateY(t3.s,t3.w,3),'mensagem do dia 3 tem a data do dia 3: '+(t3&&G.msgDate(t3)));
// save antigo: m.w da semana anterior mas m.k da nova
const old={id:1,s:S.season,w:S.week-1,k:k,d:2,t:'x'}; ok(G.msgDate(old)===G.dayDateY(S.season,S.week,2),'save antigo usa m.k: '+G.msgDate(old));
// 2) obras e relógios
G.setDay(0); c.bal=1e9; const r=G.facUpgrade(0,'tr'); ok(r.ok,'obra começou ('+r.wk+' sem.)');
let p=G.projOf(c,'tr'),I=G.projInfo(c,p); ok(I.left===r.wk*6&&I.pct===0,'barra: '+I.left+' dias, '+Math.round(I.pct*100)+'%, conclui '+I.end);
const inv=G.invOf(h); inv.cd=2; inv.cw=1; inv.cm=1;
G.invClk(0,'cd','tr'); ok(G.projInfo(c,p).left===r.wk*6-1,'relógio 1 dia: -1 dia');
G.invClk(0,'cw','tr'); ok(G.projInfo(c,p).left===r.wk*6-7,'relógio 1 semana: -6 dias');
G.invClk(0,'cm','tr'); ok(G.projInfo(c,p).left===r.wk*6-31,'relógio 1 mês: -24 dias, faltam '+G.projInfo(c,p).left);
ok(inv.cd===1&&inv.cw===0&&inv.cm===0,'inventário desconta');
ok(!G.invClk(0,'cw','tr').ok,'sem relógios não usa');
// obra com frações acaba no dia certo
const lv0=c.tr; p.wl=0.5; G.setDay(1); ok(c.tr===lv0&&G.projOf(c,'tr'),'meia semana: dia 1 ainda em obras'); G.setDay(3); ok(c.tr===lv0+1&&!G.projOf(c,'tr'),'meia semana: acaba no dia 3');
// relógio que acaba a obra
G.facUpgrade(0,'md'); p=G.projOf(c,'md'); p.wl=1/6; const md0=c.md; G.setDay(0); const rr=G.invClk(0,'cd','md'); ok(rr.done&&c.md===md0+1,'relógio acaba a obra: '+rr.txt);
// 3) recompensas de nível incluem relógios
ok(G.RW_IT.cd&&G.RW_IT.cw&&G.RW_IT.cm,'itens dos relógios existem');
// 4) hat-trick e 3 assistências
const f=G.humanFixtures()[0]||S.fx.find(x=>!x.done&&(x.h===c.id||x.a===c.id)); const sd=f.h===c.id?0:1; const xi=c.tac.xi.filter(x=>x>=0);
const before=inv.cd; const ev=[0,1,2].map(m=>({t:'g',side:sd,min:10+m,p:xi[10],as:xi[9]}));
const res={hg:sd?0:3,ag:sd?3:0,ev:ev,xi:[sd?[]:xi,sd?xi:[]],subsUsed:[[],[]]};
const oxi=S.clubs[sd?f.h:f.a].tac?S.clubs[sd?f.h:f.a].tac.xi:G.squad(sd?f.h:f.a).slice(0,11).map(p=>p.id); res.xi[1-sd]=G.squad(sd?f.h:f.a).slice(0,11).map(p=>p.id);
G.applyResult? G.applyResult(f,res) : G.simFixture(f);
ok(inv.cd===before+2,'hat-trick + 3 assistências = 2 relógios de 1 dia ('+before+' → '+inv.cd+')');
ok(h.msgs.some(m=>/Relógio da Construção ganho/.test(m.t)),'mensagem do relógio');
console.log(fails?'FALHAS '+fails:'TUDO OK');
