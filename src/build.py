import re
css=open('style.css').read(); data=open('data.js').read(); eng=open('engine.js').read(); ui=open('ui.js').read(); i18n=open('i18n.js').read()
html=f'''<!DOCTYPE html>
<html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mister – Gestor de Futebol</title>
<style>{css}</style></head>
<body><div id="app"></div>
<script>{data}</script>
<script>{eng}</script>
<script>{ui}</script>
<script>{i18n}</script>
</body></html>'''
open('index.html','w').write(html)
print(len(html))
