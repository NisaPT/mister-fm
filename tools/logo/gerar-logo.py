# Gera o logotipo vetorial do Mister (tools/logo/logo.svg e tools/logo/simbolo.svg).
# Texto convertido em contornos (não depende de fontes instaladas).
# Fontes: Saira (OFL, Google Fonts). Se faltarem, são descarregadas para /tmp/fonts.
# Uso: python3 tools/logo/gerar-logo.py  e depois  node tools/logo/exportar.js
import os, urllib.request
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE = os.path.dirname(os.path.abspath(__file__))
FD = '/tmp/fonts'
os.makedirs(FD, exist_ok=True)
SAIRA = os.path.join(FD, 'Saira.ttf')
if not os.path.exists(SAIRA):
    urllib.request.urlretrieve('https://raw.githubusercontent.com/google/fonts/main/ofl/saira/Saira%5Bwdth,wght%5D.ttf', SAIRA)

def inst(wght, wdth):
    p = os.path.join(FD, 'Saira-%d-%s.ttf' % (wght, wdth))
    if not os.path.exists(p):
        instancer.instantiateVariableFont(TTFont(SAIRA), {'wght': wght, 'wdth': wdth}).save(p)
    return TTFont(p)

def text_path(font, txt, size, cx, baseline, track=0.0, width=None):
    """Contorno do texto centrado em cx. track em em. width força a largura total (escala x)."""
    gs = font.getGlyphSet(); cmap = font.getBestCmap(); upm = font['head'].unitsPerEm
    s = size / upm
    names = [cmap[ord(ch)] for ch in txt]
    adv = [gs[n].width for n in names]
    total = sum(adv) + track * upm * (len(txt) - 1)
    sx = s if width is None else width / total
    x0 = cx - total * sx / 2
    pen = SVGPathPen(gs)
    x = 0
    for n, a in zip(names, adv):
        tp = TransformPen(pen, (sx, 0, 0, -s, x0 + x * sx, baseline))
        gs[n].draw(tp)
        x += a + track * upm
    return pen.getCommands()

BOLD = inst(800, 100)
SEMI = inst(700, 87.5)

SHIELD = 'M200 16 L262 33 L328 39 Q345 40.5 345 57 L345 186 C345 286 282 356 200 418 C118 356 55 286 55 186 L55 57 Q55 40.5 72 39 L138 33 Z'

def scaled(sc, cx=200, cy=210):
    return 'translate(%g %g) scale(%g) translate(%g %g)' % (cx, cy, sc, -cx, -cy)

DEFS = '''<defs>
<linearGradient id="rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8ff7e"/><stop offset=".35" stop-color="#46d16a"/><stop offset="1" stop-color="#0b6633"/></linearGradient>
<linearGradient id="rim2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0e4a2a"/><stop offset="1" stop-color="#04190d"/></linearGradient>
<radialGradient id="body" cx=".5" cy=".38" r=".7"><stop offset="0" stop-color="#1a5535"/><stop offset=".6" stop-color="#0d2f1d"/><stop offset="1" stop-color="#061a0f"/></radialGradient>
<linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4ff9c"/><stop offset=".45" stop-color="#5fdc6c"/><stop offset="1" stop-color="#15813f"/></linearGradient>
<linearGradient id="md" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fb35a"/><stop offset="1" stop-color="#0c5a2c"/></linearGradient>
<linearGradient id="word" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6ffd8"/><stop offset=".42" stop-color="#b4f377"/><stop offset=".5" stop-color="#4fcf62"/><stop offset="1" stop-color="#16823f"/></linearGradient>
<linearGradient id="pitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3aa857"/><stop offset="1" stop-color="#1c6e37"/></linearGradient>
<linearGradient id="coat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f9a52"/><stop offset=".55" stop-color="#1c6c3a"/><stop offset="1" stop-color="#0f4626"/></linearGradient>
<linearGradient id="rib" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14402a"/><stop offset="1" stop-color="#071a10"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9dff8a" stop-opacity=".35"/><stop offset="1" stop-color="#9dff8a" stop-opacity="0"/></radialGradient>
<clipPath id="inner"><path d="%s" transform="%s"/></clipPath>
<marker id="ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#fff"/></marker>
</defs>''' % (SHIELD, scaled(.86))

def shield():
    return ''.join([
        '<path d="%s" fill="#03130a" stroke="#03130a" stroke-width="14" stroke-linejoin="round"/>' % SHIELD,
        '<path d="%s" fill="url(#rim)"/>' % SHIELD,
        '<path d="%s" transform="%s" fill="url(#rim2)"/>' % (SHIELD, scaled(.93)),
        '<path d="%s" transform="%s" fill="none" stroke="#8ef08a" stroke-opacity=".55" stroke-width="2"/>' % (SHIELD, scaled(.895)),
        '<path d="%s" transform="%s" fill="url(#body)"/>' % (SHIELD, scaled(.86)),
        # brilho no topo do aro
        '<path d="M72 46 L138 40 L200 23 L262 40 L328 46" fill="none" stroke="#f0ffc0" stroke-opacity=".7" stroke-width="2.2" stroke-linecap="round"/>',
    ])

def inner_decor():
    # setas de tática discretas nas laterais (como no original)
    return ('<g clip-path="url(#inner)" fill="none" stroke="#5fd877" stroke-opacity=".55" stroke-width="3" stroke-linecap="round">'
            '<path d="M86 196 Q80 150 98 112" marker-end="url(#ah)"/>'
            '<path d="M314 196 Q320 150 302 112" marker-end="url(#ah)"/>'
            '<circle cx="200" cy="140" r="120" fill="url(#glow)" stroke="none"/>'
            '</g>')

def letter_m():
    # M angular com volume: faces claras e sombras
    out = '<g stroke="#03130a" stroke-width="5" stroke-linejoin="round" paint-order="stroke">'
    full = 'M100 186 L100 66 L132 66 L162 124 L192 66 L224 66 L224 186 L198 186 L198 118 L170 170 L154 170 L126 118 L126 186 Z'
    out += '<path d="%s" fill="url(#mg)"/>' % full
    out += '</g>'
    # sombras das faces direitas para dar relevo
    out += '<path d="M126 118 L154 170 L162 154 L132 98 Z" fill="#0f6a33" opacity=".55"/>'
    out += '<path d="M162 124 L192 66 L208 66 L198 118 L170 170 Z" fill="#0f6a33" opacity=".4"/>'
    out += '<path d="M214 70 L224 66 L224 186 L214 182 Z" fill="#0b5229" opacity=".45"/>'
    out += '<path d="M100 70 L100 66 L132 66 L162 124 L192 66 L224 66 L224 70 L194 70 L162 130 L130 70 Z" fill="#fbffe6" opacity=".55"/>'
    return out

def coach():
    # treinador de gabardina e boné, a apontar para a direita
    o = '<g stroke="#03130a" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke">'
    # pernas
    o += '<path d="M238 176 L234 204 L246 204 L250 178 Z" fill="#0e3d22"/>'
    o += '<path d="M258 176 L266 204 L278 204 L270 174 Z" fill="#0e3d22"/>'
    o += '<path d="M230 204 L248 204 L248 209 L228 209 Z M262 204 L282 204 L284 209 L264 209 Z" fill="#06180d"/>'
    # braço esquerdo (atrás, junto ao corpo)
    o += '<path d="M236 108 Q226 134 230 160 L238 160 Q236 136 244 112 Z" fill="#17603a"/>'
    # pescoço
    o += '<path d="M255 90 L255 98 L262 98 L262 90 Z" fill="#c49a74"/>'
    # gabardina
    o += '<path d="M242 98 Q256 92 272 98 L280 120 L284 182 Q262 188 232 182 L236 120 Z" fill="url(#coat)"/>'
    # gola e abertura do casaco
    o += '<path d="M250 97 L258 116 L266 97" fill="none" stroke="#a8f59a" stroke-width="2"/>'
    o += '<path d="M258 116 L256 182" fill="none" stroke="#0a3a1f" stroke-width="2"/>'
    o += '<path d="M236 146 L282 146" fill="none" stroke="#0a3a1f" stroke-width="2.4"/>'
    # braço direito esticado a apontar
    o += '<path d="M268 102 L312 88 Q318 87 319 92 Q320 97 314 99 L276 116 Z" fill="#2a8c4c"/>'
    o += '<path d="M314 87 L330 84 Q333 84 333 87 Q333 90 330 90 L318 94 Z" fill="#d8b38a"/>'
    # cabeça e boné
    o += '<path d="M250 74 Q258 66 266 74 L266 88 Q258 96 250 88 Z" fill="#d8b38a"/>'
    o += '<path d="M248 76 Q250 62 262 62 Q272 63 270 76 Z" fill="#1f7a43"/>'
    o += '<path d="M262 74 L280 76 Q278 80 266 79 Z" fill="#145a31"/>'
    o += '</g>'
    # contorno claro (rim light) do lado esquerdo
    o += '<path d="M236 122 L233 180" stroke="#b9ff9c" stroke-width="1.6" stroke-opacity=".8" fill="none"/>'
    return o

def pitch():
    T, B = 196, 282           # topo e base do relvado
    tl, tr, bl, br = 112, 288, 84, 316
    def lx(t, y):  # ponto a fração t entre esquerda e direita à altura y
        f = (y - T) / (B - T)
        l = tl + (bl - tl) * f; r = tr + (br - tr) * f
        return l + (r - l) * t
    o = '<path d="M%d %d L%d %d L%d %d L%d %d Z" fill="url(#pitch)" stroke="#03130a" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/>' % (tl, T, tr, T, br, B, bl, B)
    # riscas da relva
    for i in range(1, 8, 2):
        a, b = i / 8, (i + 1) / 8
        o += '<path d="M%g %d L%g %d L%g %d L%g %d Z" fill="#000" opacity=".08"/>' % (lx(a, T), T, lx(b, T), T, lx(b, B), B, lx(a, B), B)
    w = 'fill="none" stroke="#f4fff0" stroke-width="2.2" stroke-opacity=".92"'
    o += '<path d="M%g %g L%g %g L%g %g L%g %g Z" %s/>' % (tl + 5, T + 5, tr - 5, T + 5, br - 7, B - 5, bl + 7, B - 5, w)
    o += '<path d="M200 %d L200 %d" %s/>' % (T + 5, B - 5, w)
    o += '<ellipse cx="200" cy="239" rx="25" ry="20" %s/>' % w
    # áreas
    def box(side):
        sgn = 1 if side == 'l' else -1
        y1, y2 = 214, 264
        xa1 = lx(0 if side == 'l' else 1, y1) + sgn * 6; xa2 = lx(0 if side == 'l' else 1, y2) + sgn * 8
        return '<path d="M%g %d L%g %d L%g %d L%g %d" %s/>' % (xa1, y1, xa1 + sgn * 26, y1, xa2 + sgn * 30, y2, xa2, y2, w)
    o += box('l') + box('r')
    # cruzes e círculos de tática
    xs = [(136, 212), (148, 266), (266, 268)]
    for x, y in xs:
        o += '<path d="M%g %g L%g %g M%g %g L%g %g" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' % (x - 4, y - 4, x + 4, y + 4, x + 4, y - 4, x - 4, y + 4)
    for x, y in [(166, 228), (240, 214), (232, 262)]:
        o += '<circle cx="%g" cy="%g" r="4" fill="none" stroke="#fff" stroke-width="2.2"/>' % (x, y)
    a = 'fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" marker-end="url(#ah)"'
    o += '<path d="M150 254 Q156 236 172 242" %s/>' % a
    o += '<path d="M228 226 Q248 214 262 222" %s/>' % a
    o += '<path d="M222 262 Q246 266 272 250" %s/>' % a
    o += '<path d="M176 210 Q186 204 194 208" %s/>' % a
    return o

BALLN = [0]
def ball(cx, cy, r):
    import math
    BALLN[0] += 1; cid = 'bc%d' % BALLN[0]
    k = r / 16
    def poly(px, py, rr, rot):
        return 'M' + ' L'.join('%.2f %.2f' % (px + rr * math.cos(rot + i * 2 * math.pi / 5), py + rr * math.sin(rot + i * 2 * math.pi / 5)) for i in range(5)) + 'Z'
    up = -math.pi / 2
    o = '<clipPath id="%s"><circle cx="%g" cy="%g" r="%g"/></clipPath>' % (cid, cx, cy, r)
    o += '<circle cx="%g" cy="%g" r="%g" fill="#03130a"/>' % (cx, cy, r + 3.5 * k)
    o += '<circle cx="%g" cy="%g" r="%g" fill="#fff"/>' % (cx, cy, r)
    o += '<g clip-path="url(#%s)">' % cid
    o += '<path d="%s" fill="#15181a"/>' % poly(cx, cy, 5.6 * k, up)
    for i in range(5):
        a = up + i * 2 * math.pi / 5
        vx, vy = cx + 5.6 * k * math.cos(a), cy + 5.6 * k * math.sin(a)
        ex, ey = cx + 13 * k * math.cos(a), cy + 13 * k * math.sin(a)
        o += '<path d="M%.2f %.2f L%.2f %.2f" stroke="#15181a" stroke-width="%g"/>' % (vx, vy, ex, ey, 1.5 * k)
        px, py = cx + 18 * k * math.cos(a), cy + 18 * k * math.sin(a)
        o += '<path d="%s" fill="#15181a"/>' % poly(px, py, 6 * k, a + math.pi)
    o += '<circle cx="%g" cy="%g" r="%g" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="%g"/>' % (cx + 1.5 * k, cy + 1.5 * k, r, 4 * k)
    o += '</g>'
    o += '<ellipse cx="%g" cy="%g" rx="%g" ry="%g" fill="#fff" opacity=".7" transform="rotate(-30 %g %g)"/>' % (cx - 6 * k, cy - 8 * k, 3.5 * k, 2 * k, cx - 6 * k, cy - 8 * k)
    return o

def wordmark():
    d = text_path(BOLD, 'MISTER', 92, 200, 352, track=0.02, width=318)
    o = '<path d="%s" fill="#03130a" stroke="#03130a" stroke-width="16" stroke-linejoin="round"/>' % d
    o += '<path d="%s" fill="none" stroke="#2fbf5a" stroke-width="7" stroke-linejoin="round"/>' % d
    o += '<path d="%s" fill="none" stroke="#03130a" stroke-width="3" stroke-linejoin="round"/>' % d
    o += '<path d="%s" fill="url(#word)"/>' % d
    return o

def ribbon():
    o = '<path d="M84 362 L316 362 L306 377 L316 392 L84 392 L94 377 Z" fill="url(#rib)" stroke="#03130a" stroke-width="8" stroke-linejoin="round" paint-order="stroke"/>'
    o += '<path d="M84 362 L316 362 L306 377 L316 392 L84 392 L94 377 Z" fill="none" stroke="#3fc163" stroke-width="2"/>'
    d = text_path(SEMI, 'TREINADOR FUTEBOL', 18.5, 200, 384, track=0.06, width=192)
    o += '<path d="%s" fill="#c9f7a8"/>' % d
    return o

def logo_svg(full=True):
    body = shield() + inner_decor() + letter_m() + coach() + pitch() + ball(200, 239, 15)
    if full:
        body += wordmark() + ribbon()
        vb = '14 0 372 432'
    else:
        vb = '38 0 324 432'
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s">' % vb) + DEFS + body + '</svg>'

def simbolo_svg():
    # versão simplificada para tamanhos pequenos (favicon): escudo + M + bola
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="38 0 324 432">' + DEFS + shield() +
            '<g transform="translate(200 214) scale(1.55) translate(-162 -126)">' + letter_m() + '</g>' +
            ball(258, 300, 26) + '</svg>')

open(os.path.join(HERE, 'logo.svg'), 'w').write(logo_svg(True))
open(os.path.join(HERE, 'emblema.svg'), 'w').write(logo_svg(False))
open(os.path.join(HERE, 'simbolo.svg'), 'w').write(simbolo_svg())
print('ok')
