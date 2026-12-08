import os,sys
os.environ['PLAYWRIGHT_BROWSERS_PATH']='/opt/pw-browsers'
from playwright.sync_api import sync_playwright
W,H=int(sys.argv[1]),int(sys.argv[2]); tag=sys.argv[3]
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/index_t.html'); pg.wait_for_timeout(500)
    pg.click('text=Novo jogo'); pg.click('[data-act=setn][data-n="1"]')
    pg.select_option('[data-i="0"][data-f="lg"]','POR4'); pg.wait_for_timeout(200); cl=pg.eval_on_selector('[data-i="0"][data-f="club"]','e=>[...e.options].map(o=>o.text)'); pg.select_option('[data-i="0"][data-f="club"]',[x for x in cl if 'Dezembro' in x][0]); pg.click('text=Começar ▶'); pg.wait_for_selector('text=Começar a minha vez',timeout=60000)
    pg.click('text=Começar a minha vez'); pg.wait_for_timeout(500)
    pg.click('[data-act=autoday]'); pg.wait_for_timeout(800)
    for _ in range(60):
        if pg.locator('#playbtn').count(): break
        if pg.locator('text=Jogar jornada').count(): pg.click('text=Jogar jornada'); pg.wait_for_timeout(1500); continue
        if pg.locator('text=Continuar ▶').count(): pg.click('text=Continuar ▶')
        elif pg.locator('text=Começar a minha vez').count(): pg.click('text=Começar a minha vez')
        elif pg.locator('[data-act=autoday]:has-text("Avançar")').count(): pg.click('[data-act=autoday]')
        pg.wait_for_timeout(700)
    pg.screenshot(path='/tmp/V_dbg.png'); print(pg.inner_text('body')[:200])
    pg.set_viewport_size({'width':W,'height':H}); pg.wait_for_timeout(400)
    pg.screenshot(path=f'/tmp/V_{tag}_0.png')
    pg.click('#playbtn'); pg.wait_for_timeout(5000)
    pg.screenshot(path=f'/tmp/V_{tag}_1.png')
    for t in ['rt','ct']:
        pg.evaluate("t=>document.querySelector('.tb[data-t='+t+']').click()",t); pg.wait_for_timeout(300)
        pg.screenshot(path=f'/tmp/V_{tag}_{t}.png')
    print(errs); b.close()
