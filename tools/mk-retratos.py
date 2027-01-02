# v380: corta as folhas de retratos do Nelson (4 PNG, grelhas 10x10) em retratos/rNNN.webp (128x128) e gera src/retratos.js (grupos por tom de pele, idade, tom/cabelo para a figura do Treino).
# Uso: python3 tools/mk-retratos.py folha1.png folha2.png folha3.png folha4.png   (ordem: 11451, 11452, 11453, 11454)
# As folhas não ficam no repositório (7 MB cada); o resultado (retratos/*.webp + src/retratos.js) é que fica.
import sys, os, json
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.join(here, '..')
# centro da 1.ª coluna e passo entre colunas de cada folha (medidos nas folhas); linhas: passo 153,3 px
CFG = [(673, 153.0), (150, 270.7), (667, 154.4), (671, 153.1)]
ASIA = {(1, 0, 2), (1, 1, 7), (1, 2, 0), (1, 4, 1), (1, 5, 1), (1, 6, 1), (1, 9, 2), (2, 0, 2), (2, 4, 5), (3, 0, 2), (3, 2, 1), (3, 5, 2), (4, 1, 2), (4, 1, 6), (4, 4, 2)}
VET = {(4, 4, 7)}  # cabelo grisalho: só para jogadores veteranos
tiles = []
for s, f in enumerate(sys.argv[1:5], 1):
    im = Image.open(f).convert('RGB'); c0, p = CFG[s - 1]
    for r in range(10):
        for c in range(10):
            x0 = round(c0 + p * c - 75); y0 = round(153.3 * r + 1)
            tiles.append(((s, r, c), im.crop((x0, y0, x0 + 150, y0 + 152))))
# duplicados: correlação das caras; fica o primeiro de cada par quase igual
V = []
for k, t in tiles:
    a = np.asarray(t.crop((20, 10, 130, 140)).resize((22, 26))).astype(float).ravel(); a -= a.mean(); a /= np.linalg.norm(a) + 1e-9; V.append(a)
V = np.array(V); C = V @ V.T; drop = set()
for i in range(len(tiles)):
    for j in range(i + 1, len(tiles)):
        if C[i, j] > 0.95 and i not in drop: drop.add(j)
print('duplicados removidos:', [tiles[i][0] for i in sorted(drop)])
out = os.path.join(root, 'retratos'); os.makedirs(out, exist_ok=True)
for f in os.listdir(out): os.remove(os.path.join(out, f))
hx = lambda v: '#%02x%02x%02x' % tuple(int(round(x)) for x in v)
G = {'D': [], 'M': [], 'L': [], 'A': []}; NY = []; VT = []; SK = []; HR = []; n = 0
for i, (k, t) in enumerate(tiles):
    if i in drop: continue
    a = np.asarray(t).astype(float)
    cheek = a[62:84, 58:92].reshape(-1, 3); skin = np.median(cheek, 0); L = .299 * skin[0] + .587 * skin[1] + .114 * skin[2]
    bg = np.median(np.concatenate([a[4:14, 4:30].reshape(-1, 3), a[4:14, 120:146].reshape(-1, 3)]), 0)
    top = a[12:34, 50:100].reshape(-1, 3); d = np.abs(top - bg).sum(1); sel = top[d > 70]
    hair = np.median(sel, 0) if len(sel) > 120 else skin * .5
    g = 'A' if k in ASIA else ('D' if L < 122 else 'M' if L < 153 else 'L')
    G[g].append(n); SK.append(hx(skin)); HR.append(hx(hair))
    if k[0] == 4: NY.append(n)
    if k in VET: VT.append(n)
    t.crop((4, 3, 146, 145)).resize((128, 128), Image.LANCZOS).save(os.path.join(out, 'r%03d.webp' % n), 'WEBP', quality=70, method=6)
    n += 1
js = '// v380: retratos do Nelson (gerado por tools/mk-retratos.py; não editar à mão)\nvar RETR = ' + json.dumps({'n': n, 'D': G['D'], 'M': G['M'], 'L': G['L'], 'A': G['A'], 'B': NY, 'V': VT, 'S': SK, 'H': HR}, separators=(',', ':')) + ';\n'
open(os.path.join(root, 'src', 'retratos.js'), 'w').write(js)
print(n, {k: len(v) for k, v in G.items()}, 'barbas/velhos', len(NY), 'vet', len(VT), 'bytes', sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)))
