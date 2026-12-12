h=open('/home/claude/fm/index.html').read()
head='''<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#0f1a22"><link rel="icon" href="favicon.svg" type="image/svg+xml"><link rel="icon" href="favicon.png" sizes="64x64"><link rel="apple-touch-icon" href="apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Mister"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"></script><script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js"></script><script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"></script><script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js"></script>
<script src="firebase-config.js"></script><script src="firebase-adapter.js"></script>
'''
a='<title>Mister – Gestor de Futebol</title>'; assert a in h
h=h.replace(a,a+'\n'+head,1)
h=h.replace('</body></html>','<script>if("serviceWorker" in navigator && location.protocol.indexOf("http")===0) addEventListener("load",function(){var had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(function(r){var u=function(){try{r.update();}catch(x){}};u();document.addEventListener("visibilitychange",function(){if(!document.hidden)u();});setInterval(u,600000);}).catch(function(){});var rl=0;navigator.serviceWorker.addEventListener("controllerchange",function(){if(had&&!rl){rl=1;location.reload();}});});</script></body></html>')
open('/home/claude/fm/web/index.html','w').write(h)
