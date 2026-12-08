import sys,os,json
os.environ['PLAYWRIGHT_BROWSERS_PATH']='/opt/pw-browsers'
from playwright.sync_api import sync_playwright
W,H=int(sys.argv[1]),int(sys.argv[2])
JS="""()=>{
const vw=innerWidth,out=[];
const sel=e=>{let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;if(e.className&&typeof e.className==='string')s+='.'+e.className.trim().split(/\\s+/).slice(0,2).join('.');return s};
const scrollAnc=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const o=getComputedStyle(p);if(/(auto|scroll)/.test(o.overflowX))return true}return false};
document.querySelectorAll('#app *, body *').forEach(e=>{
 if(e.closest('svg')&&e.tagName!=='svg')return;
 const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return;
 const r=e.getBoundingClientRect();if(r.width<2||r.height<2)return;
 const txt=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
 if(txt&&(r.right>vw+1||r.left<-1)&&!scrollAnc(e))out.push(['offscreen',sel(e),e.textContent.trim().slice(0,30),Math.round(r.left),Math.round(r.right)]);
 if(txt&&e.scrollWidth>e.clientWidth+2&&/(hidden|clip)/.test(cs.overflowX)&&cs.textOverflow!=='ellipsis'&&!(cs.webkitLineClamp&&cs.webkitLineClamp!=='none'))out.push(['clipped',sel(e),e.textContent.trim().slice(0,30),e.scrollWidth,e.clientWidth]);
 if(txt&&e.scrollHeight>e.clientHeight+3&&/(hidden|clip)/.test(cs.overflowY)&&cs.display!=='inline'&&!(cs.webkitLineClamp&&cs.webkitLineClamp!=='none'))out.push(['vclip',sel(e),e.textContent.trim().slice(0,30),e.scrollHeight,e.clientHeight]);
 if(/(auto|scroll)/.test(cs.overflowX)&&e.scrollWidth>e.clientWidth+4&&e.clientWidth>60)out.push(['hscroll',sel(e),'',e.scrollWidth,e.clientWidth]);
 if(txt){for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const o=getComputedStyle(a);if(/(hidden|clip)/.test(o.overflowX)){const ar=a.getBoundingClientRect();if(r.right>ar.right+2||r.left<ar.left-2){const ell=getComputedStyle(e).textOverflow==='ellipsis';if(!ell)out.push(['cut-by-ancestor',sel(e)+' in '+sel(a),e.textContent.trim().slice(0,30),Math.round(r.right),Math.round(ar.right)]);}break}}}
});
if(document.documentElement.scrollWidth>vw+1)out.push(['pagehscroll',document.documentElement.scrollWidth,vw]);
return out}"""
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=W<700 or H<500); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/index_t.html'); pg.wait_for_timeout(500)
    pg.click('text=Novo jogo'); pg.click('[data-act=setn][data-n="1"]')
    pg.select_option('[data-i="0"][data-f="lg"]','POR6'); pg.wait_for_timeout(200); cl=pg.eval_on_selector('[data-i="0"][data-f="club"]','e=>[...e.options].map(o=>o.text)'); pg.select_option('[data-i="0"][data-f="club"]',[x for x in cl if 'Aguiar' in x][0]); pg.click('text=Começar ▶'); pg.wait_for_selector('text=Começar a minha vez',timeout=60000)
    pg.click('text=Começar a minha vez'); pg.wait_for_timeout(500)
    pg.set_viewport_size({'width':W,'height':H}); pg.wait_for_timeout(400)
    tabs=pg.evaluate("()=>{const a=[...document.querySelectorAll('.rb[data-t]')].map(e=>e.dataset.t);return a}")
    if not tabs: tabs=['home','news','squad','tactics','youth','transfers','club','acc','board','dress','prep','fixtures','tables','cups','stats','history']
    allt=['home','news','squad','tactics','youth','transfers','club','acc','board','dress','prep','fixtures','tables','cups','stats','history','menu']
    res={}
    for t in allt:
        pg.evaluate("t=>{const e=document.querySelector('.rb[data-t=\"'+t+'\"],[data-act=tab][data-t=\"'+t+'\"]');if(e)e.click();}",t); pg.wait_for_timeout(350)
        if pg.evaluate("t=>!document.querySelector('.rb[data-t=\"'+t+'\"]')",t) and t not in ('home',): pass
        r=pg.evaluate(JS); res[t]=r
        pg.screenshot(path=f'/tmp/A_{W}_{t}.png')
    for t,r in res.items():
        seen=set();
        for x in r:
            k=(x[0],x[1],x[2]); 
            if k in seen: continue
            seen.add(k)
        print(t,len(seen))
        for k in list(seen)[:14]: print('   ',k)
    print(errs); b.close()
