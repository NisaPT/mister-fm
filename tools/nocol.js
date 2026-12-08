const fs=require('fs'); const D=require('/home/claude/fm/data.js'); const ui=fs.readFileSync('/home/claude/fm/ui.js','utf8');
const lines=ui.split('\n'); const pick=k=>lines.find(l=>l.startsWith('  var '+k+' ='));
eval(pick('CPAL')); eval(pick('CRESTDEF')); eval(pick('KWCOL'));
const cc=ui.slice(ui.indexOf('  var CLUBCOL = {'), ui.indexOf('  function clubColors')); eval(cc);
function baseName(n){return n.replace(/ (B|II|U23|Next Gen)$/,'');}
function has(n){ if(CRESTDEF[n]||CRESTDEF[baseName(n)]) return 'def'; for(const k of KWCOL) if(k[0].test(n)) return 'kw'; if(CLUBCOL[n]) return 'cc'; return null; }
const out={}; let tot=0,miss=0;
for(const l of D.leagues){ const names=l.groups.flat().map(s=>s.split('|')[0]); for(const n of names){ tot++; if(!has(n)){ miss++; (out[l.id]=out[l.id]||[]).push(n);} } }
console.log('total',tot,'sem cor',miss); for(const k in out) console.log(k, out[k].length);
fs.writeFileSync('/tmp/nocol.json', JSON.stringify(out,null,1));
