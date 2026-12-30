# Gera src/icones.js a partir da folha de 50 ícones (recorta, arredonda os cantos, guarda em base64).
# Uso: python3 tools/mk-icones.py <folha.jpg>   (a folha original: 10 colunas x 5 linhas)
import sys, io, base64, json
from PIL import Image, ImageDraw
import numpy as np
im = Image.open(sys.argv[1]).convert('RGB'); a = np.array(im).astype(int); dark = a.sum(2) < 250
def runs(v, m=100):
    r = []; s = None
    for i, x in enumerate(v):
        if x and s is None: s = i
        if not x and s is not None:
            if i - s > m: r.append((s, i))
            s = None
    return r
cols = runs(dark.sum(0) > 60); rows = runs(dark.sum(1) > 60); assert len(cols) == 10 and len(rows) == 5
USE = {0:'bola',5:'chuteira',7:'cronometro',8:'prancheta',13:'luvas',16:'raio',17:'avancar',18:'alvo',19:'camisola',22:'medalha',23:'taca',25:'halteres',29:'kit',38:'radar',47:'grafico',48:'rosetas',49:'campo',11:'cabeceamento',6:'apito'}
S = 72; out = {}
mask = Image.new('L', (S * 4, S * 4), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, S * 4 - 1, S * 4 - 1), radius=int(S * 4 * 0.2), fill=255); mask = mask.resize((S, S), Image.LANCZOS)
for k in USE:
    c = cols[k % 10]; r = rows[k // 10]
    t = im.crop((c[0], r[0], c[1], r[1])).resize((S, S), Image.LANCZOS).convert('RGBA'); t.putalpha(mask)
    q = t.quantize(colors=96, method=Image.FASTOCTREE, dither=Image.NONE) if False else t
    b = io.BytesIO(); t.save(b, 'PNG', optimize=True); out[USE[k]] = 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
MAP = {'⚽':'bola','🏆':'taca','🏅':'medalha','🥇':'medalha','🎖':'rosetas','🎯':'alvo','📋':'prancheta','🚑':'kit','🩹':'kit','⚡':'raio','⏱':'cronometro','🧤':'luvas','💪':'halteres','🏋':'halteres','👕':'camisola','👟':'chuteira','🏟':'campo','📈':'grafico','📊':'radar','⏩':'avancar','📣':'apito'}
js = '/* Ícones do jogo (folha de 50 ícones do Nelson, v285): substituem os emojis banais por desenhos próprios.\n   Gerado por tools/mk-icones.py; para mudar o desenho, volta a correr o script. Cada texto com o emoji vira <img class="gi">. */\n'
js += '(function () {\n  var IMG = ' + json.dumps(out, separators=(',', ':')) + ';\n  var MAP = ' + json.dumps(MAP, ensure_ascii=False, separators=(',', ':')) + ';\n'
js += r'''  var RE = new RegExp('(' + Object.keys(MAP).join('|') + ')\\uFE0F?', 'g');
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|SELECT|TITLE|CANVAS|NOSCRIPT)$/;
  function fix(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) { RE.lastIndex = 0; if (RE.test(n.nodeValue)) { var p = n.parentNode; if (p && !SKIP.test(p.nodeName) && !(p.closest && p.closest('.noic'))) list.push(n); } }
    list.forEach(function (t) {
      var s = t.nodeValue, f = document.createDocumentFragment(), last = 0, m; RE.lastIndex = 0;
      while ((m = RE.exec(s))) {
        if (m.index > last) f.appendChild(document.createTextNode(s.slice(last, m.index)));
        var im = document.createElement('img'); im.className = 'gi'; im.alt = m[1]; im.src = IMG[MAP[m[1]]]; im.draggable = false; f.appendChild(im); last = m.index + m[0].length;
      }
      if (last < s.length) f.appendChild(document.createTextNode(s.slice(last)));
      t.parentNode.replaceChild(f, t);
    });
  }
  var busy = false;
  function run() { busy = false; try { mo.disconnect(); fix(document.body); } finally { mo.observe(document.body, { childList: true, subtree: true, characterData: true }); } }
  var mo = new MutationObserver(function () { if (!busy) { busy = true; Promise.resolve().then(run); } });
  function start() { run(); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  window.MISTER_ICONES = { fix: fix };
})();
'''
open('src/icones.js', 'w', encoding='utf8').write(js); print(len(js))
