import sys,os
os.environ['PLAYWRIGHT_BROWSERS_PATH']='/opt/pw-browsers'
from playwright.sync_api import sync_playwright
W,H=int(sys.argv[1]),int(sys.argv[2]); tag=sys.argv[3]
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':W,'height':H},device_scale_factor=2,has_touch=True,is_mobile=True); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/fm/index.html'); pg.wait_for_timeout(500)
    pg.click('text=Novo jogo'); pg.click('[data-act=setn][data-n="1"]'); pg.wait_for_timeout(200)
    pg.select_option('[data-i="0"][data-f="lg"]','POR6'); pg.wait_for_timeout(200); cl=pg.eval_on_selector('[data-i="0"][data-f="club"]','e=>[...e.options].map(o=>o.text)'); pg.select_option('[data-i="0"][data-f="club"]',[x for x in cl if 'Aguiar' in x][0]); pg.click('text=Começar ▶'); pg.wait_for_selector('.rb',timeout=60000) if False else None; pg.wait_for_timeout(15000)
    if pg.locator('text=Começar a minha vez').count(): pg.click('text=Começar a minha vez')
    pg.wait_for_timeout(500)
    pg.screenshot(path=f'/tmp/L_{tag}_home.png')
    for t in ['transfers','tactics','youth','fixtures']:
        pg.evaluate("t=>{const e=document.querySelector('.rb[data-t=\"'+t+'\"]');if(e)e.click()}",t); pg.wait_for_timeout(400)
        pg.screenshot(path=f'/tmp/L_{tag}_{t}.png')
    print(errs)
    print(pg.evaluate("()=>[...document.querySelectorAll('.rb')].map(e=>e.dataset.t)"))
    b.close()
