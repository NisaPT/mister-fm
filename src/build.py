# Gera ../index.html (a versão em produção) a partir de style.css, data.js, engine.js, ui.js e i18n.js.
# Uso: cd src && python3 build.py && node ../tools/mk-motor.js   (o motor do servidor sai do index.html)
# Fonte única: editar SEMPRE os ficheiros de src/ e voltar a gerar o index.html; nunca editar só o index.html.
import os
here = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(here, f), encoding='utf8', newline='').read()
css, data, eng, ui, i18n, intro, audio, news, icones, embs = rd('style.css'), rd('data.js'), rd('engine.js'), rd('ui.js'), rd('i18n.js'), rd('intro.js'), rd('audio.js'), rd('novidades.js'), rd('icones.js'), rd('emblemas.js')
css += rd('premio.css'); ui = rd('premio.js') + '\n' + rd('retratos.js') + ui  # v355: animação de prémios (PremioFx); v380: lista de retratos (RETR)
HEAD = '''<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0f1a22"><link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="icon" href="favicon.png" sizes="64x64"><link rel="apple-touch-icon" href="apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Mister"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"></script><script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js"></script><script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"></script><script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-functions-compat.js"></script><script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-check-compat.js"></script><script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-installations-compat.js"></script>
<script src="firebase-config.js"></script><script type="text/javascript">/* v157: o SDK do messaging só carrega com vapidKey. Sem ela, o SDK das funções (Modo Online) tentava registar /firebase-messaging-sw.js na raiz do domínio (404) ao chamar o servidor */if(window.MISTER_FIREBASE&&window.MISTER_FIREBASE.vapidKey)document.write('<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js"><\\/script>');</script><script src="firebase-adapter.js"></script>
'''
SW = '<script>if("serviceWorker" in navigator && location.protocol.indexOf("http")===0) addEventListener("load",function(){var had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(function(r){var u=function(){try{r.update();}catch(x){}};u();document.addEventListener("visibilitychange",function(){if(!document.hidden)u();});setInterval(u,600000);}).catch(function(){});var rl=0,go=function(){try{if(window.MFM_OCUPADO&&window.MFM_OCUPADO()){setTimeout(go,3000);return;}}catch(x){}location.reload();};navigator.serviceWorker.addEventListener("controllerchange",function(){if(had&&!rl){rl=1;go();}});});</script>'
html = f'''<!DOCTYPE html>
<html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Mister - Treinador Futebol</title>
{HEAD}
<style>{css}</style></head>
<body><div id="app"></div><div id="rotov" role="alertdialog" aria-live="assertive"><div class="rot-i" aria-hidden="true">📱</div><b>Põe o telemóvel na horizontal</b><span>O Mister joga-se com o ecrã deitado.</span></div>
<script>{data}</script>
<script>{eng}</script>
<script>{embs}</script>
<script>{ui}</script>
<script>{i18n}</script>
<script>{intro}</script>
<script>{audio}</script>
<script>{news}</script>
<script>{icones}</script>
{SW}</body></html>'''
out = os.path.join(here, '..', 'index.html')
if os.environ.get('CHECK'):  # CHECK=1 python3 build.py  -> falha se o index.html não for igual ao que sai de src/
    cur = open(out, encoding='utf8', newline='').read()
    if cur != html: raise SystemExit('index.html NÃO corresponde a src/ (volta a correr build.py)')
    print('ok: index.html == build(src/)'); raise SystemExit(0)
open(out, 'w', encoding='utf8', newline='').write(html)
print(len(html))
