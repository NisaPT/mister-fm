# Embute tools/logo/logo.svg (base64) no ecrã inicial, em src/ui.js e no index.html da raiz.
# Uso: python3 tools/logo/embutir.py  (da raiz do repositório)
import base64, re, os
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..', '..')
uri = 'data:image/svg+xml;base64,' + base64.b64encode(open(os.path.join(H, 'logo.svg'), 'rb').read()).decode()
for f in ('src/ui.js', 'index.html'):
    p = os.path.join(R, f); s = open(p).read()
    s, n = re.subn(r'(<img alt="Mister - Treinador Futebol" src=")data:image/[a-z+]+;base64,[A-Za-z0-9+/=]+', lambda m: m.group(1) + uri, s)
    s = s.replace(r'/src="(data:image\/png;base64,[^"]+)"/', r'/src="(data:image\/[a-z+]+;base64,[^"]+)"/')
    open(p, 'w').write(s); print(f, n, 'substituído(s)')
