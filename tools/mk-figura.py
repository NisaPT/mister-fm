# v352: gera as camadas da figura da aba Treino (figura/base.webp + figura/m1.webp, m2.webp, m3.webp) e imprime as constantes REF para src/ui.js.
# Uso: python3 tools/mk-figura.py <figura-recortada.png> (recorte do Diogo, 613x805, v3)
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
im = Image.open(sys.argv[1]).convert('RGBA'); A = np.array(im).astype(np.float32); rgb = A[..., :3] / 255; alpha = A[..., 3] / 255
H, W = alpha.shape
mx = rgb.max(2); mn = rgb.min(2); d = mx - mn + 1e-6
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
s = np.where(mx > 0, d / (mx + 1e-6), 0); v = mx
def ss(x, a, bb):
    t = np.clip((x - a) / (bb - a), 0, 1); return t * t * (3 - 2 * t)
def band(h, lo, hi, soft=6): return ss(h, lo - soft, lo) * (1 - ss(h, hi, hi + soft))
yy, xx = np.mgrid[0:H, 0:W]
green = band(h, 92, 195) * ss(s, .05, .14) * ss(v, .02, .07)
gold = band(h, 37, 62) * ss(s, .28, .4) * ss(v, .25, .35)
skin = band(h, 6, 34, 4) * ss(s, .18, .3) * ss(v, .2, .3)
BX, BY, BR = 122, 635, 66  # bola original (é coberta por uma bola nossa, desenhada no ecrã)
M = {}
M['shirt'] = green * (yy < 420)
M['shorts'] = green * ((yy >= 420) & (yy < 530))
M['socks'] = green * ((yy >= 530) & (yy < 625) & (xx > 170) & (xx < 440))
ball = ((xx - BX) ** 2 + (yy - BY) ** 2) < BR ** 2
M['base'] = np.clip(green * (yy >= 530) * (1 - M['socks']) * (~ball), 0, 1)
M['trim'] = gold * (yy < 600)
M['skin'] = skin * (1 - M['trim']) * (yy < 625)
hairreg = ((yy < 80) | ((yy < 118) & ((xx < 252) | (xx > 372)))) & (yy < 150) & (xx > 215) & (xx < 405)
M['hair'] = ss(.45 - v, 0, .1) * hairreg * (1 - M['skin'] * (v > .3))
for k in M: M[k] = np.clip(M[k], 0, 1) * alpha
# apagar o M do peito (preenchido com o sombreado da camisola); a letra/número desenha-se por cima no ecrã
box = (yy > 238) & (yy < 345) & (xx > 248) & (xx < 368)
mm = ndi.binary_dilation((M['trim'] > .05) & box, iterations=6)
wgt = ((M['shirt'] > .5) & ~mm).astype(np.float32)
num = np.stack([ndi.gaussian_filter(rgb[..., i] * wgt, 7) for i in range(3)], -1); den = ndi.gaussian_filter(wgt, 7)[..., None] + 1e-4
soft = ndi.gaussian_filter(mm.astype(np.float32), 1.2)[..., None]
rgb = rgb * (1 - soft) + (num / den) * soft
M['shirt'] = np.clip(M['shirt'] + soft[..., 0] * alpha, 0, 1); M['trim'] = M['trim'] * (1 - soft[..., 0])
Y = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
REF = {}
for k in M:
    m = M[k] > .9; REF[k] = round(float(np.median(Y[m])), 4) if m.sum() > 50 else .3
print('REF', REF)
Image.fromarray((np.dstack([np.clip(rgb, 0, 1), alpha]) * 255).astype(np.uint8)).save('figura/base.webp', lossless=True, quality=100, method=6)
def pack(a, b_, c, name):
    Image.fromarray((np.dstack([M[a], M[b_], M[c]]) * 255).round().astype(np.uint8)).save(name, lossless=True, quality=100, method=6)
pack('shirt', 'shorts', 'socks', 'figura/m1.webp'); pack('base', 'trim', 'skin', 'figura/m2.webp')
Image.fromarray((np.dstack([M['hair'], M['hair'] * 0, M['hair'] * 0]) * 255).round().astype(np.uint8)).save('figura/m3.webp', lossless=True, quality=100, method=6)
