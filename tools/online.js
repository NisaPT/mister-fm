const {chromium}=require('playwright');
require('./_land');
const mock=`(function(){var M={};function D(p){return{get:function(){return Promise.resolve({exists:p in M,data:function(){return M[p]}})},set:function(v){M[p]=JSON.parse(JSON.stringify(v));return Promise.resolve()},update:function(v){M[p]=Object.assign(M[p]||{},v);return Promise.resolve()},delete:function(){delete M[p];return Promise.resolve()},collection:function(c){return C(p+'/'+c)},onSnapshot:function(){return function(){}}}}function C(p){return{doc:function(i){return D(p+'/'+i)},get:function(){return Promise.resolve({docs:[],forEach:function(){}})}}}
var db={doc:D,collection:C};window.claude={use:function(n){if(n==='db')return Promise.resolve(db);if(n==='user')return Promise.resolve({id:function(){return Promise.resolve('u1')}});return Promise.resolve(null)}};window.__M=M;})();`;
(async()=>{
 for (const v of ['390x844','844x390','1280x800']){ const [W,H]=v.split('x').map(Number); const mob=W<900||H<500;
 const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:mob,isMobile:mob}); await ctx.addInitScript(mock); const pg=await ctx.newPage();
 const errs=[]; pg.on('pageerror',e=>errs.push(String(e)));
 await pg.goto('file:///home/claude/fm/index.html'); await pg.waitForTimeout(1200);
 await pg.screenshot({path:`/tmp/shots/o_${v}_title.png`});
 await pg.click('[data-act=onnew]'); await pg.waitForTimeout(300);
 await pg.screenshot({path:`/tmp/shots/o_${v}_setup.png`});
 for(const i of [0,1]){ await pg.selectOption(`[data-i="${i}"][data-f="lg"]`,'POR1'); await pg.waitForTimeout(150);
   const cl=await pg.$eval(`[data-i="${i}"][data-f="club"]`,e=>[...e.options].map(o=>o.text)); await pg.selectOption(`[data-i="${i}"][data-f="club"]`,{label:cl[3+i*2]}); }
 await pg.click('[data-act=start]');
 await pg.waitForSelector('.roomcode',{timeout:40000}).catch(()=>console.log('nocode'));
 await pg.waitForTimeout(300); await pg.screenshot({path:`/tmp/shots/o_${v}_code.png`});
 console.log(v, await pg.evaluate(()=>(document.querySelector('.roomcode')||{}).textContent), errs);
 await b.close(); }
})();
