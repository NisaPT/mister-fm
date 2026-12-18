// Testes das regras do Firestore (emulador). Uso, a partir de tools/regras:
//   npm i firebase-tools@13 @firebase/rules-unit-testing firebase   (o firebase-tools 14+ pede Java 25)
//   npx firebase emulators:exec --only firestore --project demo-mister "node test.js"  (com um firebase.json local a apontar para ../../firestore.rules)
const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const fs=require('fs');
(async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-mister',firestore:{rules:fs.readFileSync(__dirname+'/../../firestore.rules','utf8'),host:'127.0.0.1',port:8080}});
 const ctx=(uid,prov)=>env.authenticatedContext(uid,{firebase:{sign_in_provider:prov||'google.com'}}).firestore();
 const A=ctx('A'),B=ctx('B'),C=ctx('C'),ANON=ctx('X','anonymous'); let n=0,bad=0;
 const t=async(name,fn,okExpect)=>{try{await (okExpect?assertSucceeds(fn()):assertFails(fn()));n++;console.log('ok  ',name)}catch(e){bad++;console.log('FAIL',name,String(e.message).slice(0,120))}};
 const room={code:'ABCDE',host:'A',uids:['A'],g:1,n:1,turn:0,season:2026,week:1,slots:[{name:'a',club:1,cn:'x',uid:'A'},{name:'b',club:2,cn:'y',uid:null}],upd:1,by:'A'};
 // criar: chunk antes da sala (como o jogo faz) e depois a sala
 await t('A grava parte antes de a sala existir',()=>A.doc('rooms/ABCDE/c/1_0').set({d:'x'.repeat(200000)}),1);
 await t('parte grande demais recusada',()=>A.doc('rooms/ZZZZZ/c/1_0').set({d:'x'.repeat(300000)}),0);
 await t('A cria a sala',()=>A.doc('rooms/ABCDE').set(room),1);
 await t('anónimo não cria sala',()=>ANON.doc('rooms/QQQQQ').set(Object.assign({},room,{host:'X',uids:['X']})),0);
 await t('criar com uids de outro recusado',()=>A.doc('rooms/WWWWW').set(Object.assign({},room,{uids:['A','B']})),0);
 await t('B (não membro) não apaga a sala',()=>B.doc('rooms/ABCDE').delete(),0);
 await t('B não altera a sala sem entrar',()=>B.doc('rooms/ABCDE').update({g:99}),0);
 await t('B não escreve parte na sala',()=>B.doc('rooms/ABCDE/c/2_0').set({d:'lixo'}),0);
 await t('B não apaga parte',()=>B.doc('rooms/ABCDE/c/1_0').delete(),0);
 await t('B não escreve token',()=>B.doc('rooms/ABCDE/tok/0').set({t:'x',uid:'B'}),0);
 await t('B lê a sala (join screen)',()=>B.doc('rooms/ABCDE').get(),1);
 await t('B lê parte (com código)',()=>B.doc('rooms/ABCDE/c/1_0').get(),1);
 await t('ninguém lista salas',()=>A.collection('rooms').get(),0);
 await t('B junta-se (claim): acrescenta só o seu uid',()=>B.doc('rooms/ABCDE').update({slots:[room.slots[0],{name:'b',club:2,cn:'y',uid:'B'}],uids:['A','B']}),1);
 await t('B agora escreve parte',()=>B.doc('rooms/ABCDE/c/2_0').set({d:'ok'}),1);
 await t('C não pode meter terceiros nem tirar A',()=>C.doc('rooms/ABCDE').update({uids:['C','D']}),0);
 await t('C não pode meter 2 uids',()=>C.doc('rooms/ABCDE').update({uids:['A','B','C','D']}),0);
 await t('C junta-se corretamente',()=>C.doc('rooms/ABCDE').update({uids:['A','B','C']}),1);
 await t('membro não muda o anfitrião',()=>B.doc('rooms/ABCDE').update({host:'B'}),0);
 await t('anfitrião apaga a sala',()=>A.doc('rooms/ABCDE').delete(),1);
 // sala antiga sem uids
 await env.withSecurityRulesDisabled(async c=>{await c.firestore().doc('rooms/OLD11').set({code:'OLD11',host:'A',g:1,slots:[{uid:'A'},{uid:'B'}]});});
 await t('sala antiga: B continua a escrever',()=>B.doc('rooms/OLD11').update({g:2}),1);
 await t('sala antiga: anónimo não escreve',()=>ANON.doc('rooms/OLD11').update({g:3}),0);
 // gravações pessoais
 await t('A grava o seu save',()=>A.doc('data/users/A/saves/c/s1_0').set({d:'x'.repeat(200000)}),1);
 await t('A não grava no save de B',()=>A.doc('data/users/B/saves/c/s1_0').set({d:'x'}),0);
 await t('save com parte enorme recusado',()=>A.doc('data/users/A/saves/c/s1_1').set({d:'x'.repeat(400000)}),0);
 await t('anónimo não grava saves',()=>ANON.doc('data/users/X/saves/m/a').set({id:'a'}),0);
 await t('A apaga o seu save',()=>A.doc('data/users/A/saves/c/s1_0').delete(),1);
 await t('carteira: ler a própria',()=>A.doc('wallets/A').get(),1);
 await t('carteira: escrever recusado',()=>A.doc('wallets/A').set({gold:99999}),0);
 await t('mundo: anónimo não lê o estado',()=>ANON.doc('mundo/w1/estado/meta').get(),0);
 await t('mundo: conta sem clube não lê o estado público',()=>A.doc('mundo/w1/publico/meta').get(),0);
 await env.withSecurityRulesDisabled(async(c)=>{await c.firestore().doc('mundo/w1/treinadores/A').set({club:1,nome:'A'});});
 await t('mundo: treinador com clube lê o estado público',()=>A.doc('mundo/w1/publico/meta').get(),1);
 await t('mundo: ninguém lê o estado completo',()=>A.doc('mundo/w1/estado/meta').get(),0);
 await t('mundo: só o próprio lê o seu registo privado',()=>A.doc('mundo/w1/privado/A').get(),1);
 await t('mundo: outro não lê o registo privado',()=>B.doc('mundo/w1/privado/A').get(),0);
 await t('mundo: ninguém escreve o registo privado',()=>A.doc('mundo/w1/privado/A').set({d:'x'}),0);
 await t('mundo: outra conta sem clube continua sem ler',()=>B.doc('mundo/w1/publico/meta').get(),0);
 await t('mundo: ninguém escreve',()=>A.doc('mundo/w1/clubes/1').set({uid:'A'}),0);
 await t('mundo: treinadores só o próprio',()=>A.doc('mundo/w1/treinadores/B').get(),0);
 console.log(n,'ok,',bad,'falhas'); await env.cleanup(); process.exit(bad?1:0);
})();
