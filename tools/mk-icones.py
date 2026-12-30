# Gera src/icones.js a partir da folha de 50 ícones (recorta, arredonda os cantos, guarda em base64).
# Uso: python3 tools/mk-icones.py <folha1.jpg> <folha2.jpg> <folha3.jpg>   (folha 1: 10x5 desporto; folhas 2 e 3: 10x6)
import sys, io, base64, json
from PIL import Image, ImageDraw
import numpy as np
def runs(v, m=100):
    r = []; s = None
    for i, x in enumerate(v):
        if x and s is None: s = i
        if not x and s is not None:
            if i - s > m: r.append((s, i))
            s = None
    return r
USE1 = {0:'bola',5:'chuteira',7:'cronometro',8:'prancheta',13:'luvas',16:'raio',17:'avancar',18:'alvo',19:'camisola',22:'medalha',23:'taca',25:'halteres',29:'kit',38:'radar',47:'grafico',48:'rosetas',49:'campo',11:'cabeceamento',6:'apito'}
USE2 = {0:'euros',1:'moedas',2:'saco',3:'diamante',4:'presente',5:'bilhete',6:'compras',7:'recibo',8:'coroa',9:'festa',10:'brilhos',11:'estrela',12:'staff',13:'aperto',14:'edificio',15:'escola',16:'escudo',17:'pessoas',18:'cerebro',19:'pulmoes',20:'estetoscopio',21:'bateria',22:'fogo',24:'tartaruga',25:'foguetao',26:'gelo',27:'cama',28:'espadas',29:'balanca',30:'calendario',31:'ampulheta',32:'cadeado',33:'lupa',34:'telescopio',35:'carta',36:'sino',37:'megafone',38:'balao',39:'microfone',40:'jornal',41:'camara',42:'satelite',43:'folha',44:'pasta',45:'pionez',46:'tesoura',47:'engrenagem',48:'chave',49:'lampada',50:'paleta',51:'globo',52:'lua',54:'aviao',55:'autocarro',56:'mochila',57:'cadeira',58:'cara'}
USE1.update({37:'corredor',21:'bandeira'})
USE3 = {0:'visto',1:'cruz',2:'aviso',3:'asterisco',4:'mais',5:'menos',6:'pergunta',8:'aberto',9:'proibido',10:'seta',11:'cimabaixo',12:'voltar',13:'repetir',14:'trocar',15:'pausa',16:'saltar',17:'menu',18:'cursores',21:'espiao',22:'bone',23:'cartao',24:'meditar',25:'despertador',26:'relogio',27:'bolo',28:'meta',29:'dado',30:'puzzle',31:'guardachuva',32:'casa',33:'pasta2',34:'livro',35:'pergaminho',36:'lapis',37:'caixaentrada',38:'caixacorreio',39:'abc',40:'disquete',41:'nuvem',42:'tijolos',43:'sofa',44:'bussola',45:'olho',46:'dedo',47:'comando',48:'fumo',49:'explosao',50:'zzz',51:'mudo',52:'som',53:'tv',54:'telecomando',56:'zangado',57:'preocupado',58:'triste'}
S = 64; out = {}
mask = Image.new('L', (S * 4, S * 4), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, S * 4 - 1, S * 4 - 1), radius=int(S * 4 * 0.2), fill=255); mask = mask.resize((S, S), Image.LANCZOS)
for path, USE, nr in ((sys.argv[1], USE1, 5), (sys.argv[2], USE2, 6), (sys.argv[3], USE3, 6)):
  im = Image.open(path).convert('RGB'); a = np.array(im).astype(int); dark = a.sum(2) < 250
  cols = runs(dark.sum(0) > 60); rows = runs(dark.sum(1) > 60); assert len(cols) == 10 and len(rows) == nr, (len(cols), len(rows))
  for k in USE:
    c = cols[k % 10]; r = rows[k // 10]
    t = im.crop((c[0], r[0], c[1], r[1])).resize((S, S), Image.LANCZOS).convert('RGBA'); t.putalpha(mask)
    t = t.quantize(colors=48, method=Image.FASTOCTREE, dither=Image.NONE)
    b = io.BytesIO(); t.save(b, 'PNG', optimize=True); out[USE[k]] = 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
MAP = {'⚽':'bola','🏆':'taca','🏅':'medalha','🥇':'medalha','🎖':'rosetas','🎯':'alvo','📋':'prancheta','🚑':'kit','🩹':'kit','⚡':'raio','⏱':'cronometro','🧤':'luvas','💪':'halteres','🏋':'halteres','👕':'camisola','👟':'chuteira','🏟':'campo','📈':'grafico','📊':'radar','⏩':'avancar','📣':'apito'}
MAP.update({e: k for k, v in {'euros': '💶', 'moedas': '🪙', 'saco': '💰', 'diamante': '💎', 'presente': '🎁', 'bilhete': '🎟', 'compras': '🛍', 'recibo': '🧾', 'coroa': '👑', 'festa': '🎉', 'brilhos': '✨', 'estrela': '⭐🌟', 'staff': '👔', 'aperto': '🤝', 'edificio': '🏛', 'escola': '🏫🎓', 'escudo': '🛡', 'pessoas': '👥', 'cerebro': '🧠', 'pulmoes': '🫁', 'estetoscopio': '🩺', 'bateria': '🔋', 'fogo': '🔥', 'tartaruga': '🐢', 'foguetao': '🚀', 'gelo': '🧊', 'cama': '🛌', 'espadas': '⚔', 'balanca': '⚖', 'calendario': '📅📆🗓', 'ampulheta': '⏳', 'cadeado': '🔒', 'lupa': '🔍🔎', 'telescopio': '🔭', 'carta': '✉📨📩', 'sino': '🔔', 'megafone': '📣', 'balao': '💬🗨', 'microfone': '🎙', 'jornal': '📰🗞', 'camara': '📸', 'satelite': '📡', 'folha': '📄', 'pasta': '🗂', 'pionez': '📌📍', 'tesoura': '✂', 'engrenagem': '⚙', 'chave': '🏗', 'lampada': '💡', 'paleta': '🎨', 'globo': '🌐🌍', 'lua': '🌙', 'aviao': '✈', 'autocarro': '🚌', 'mochila': '🎒', 'cadeira': '🪑', 'cara': '😊🙂', 'corredor': '🏃', 'bandeira': '🚩'}.items() for e in v})
ADD3 = {'visto': '✅✔', 'cruz': '❌✖', 'aviso': '⚠', 'asterisco': '', 'mais': '➕', 'menos': '➖', 'pergunta': '❓', 'aberto': '🔓', 'proibido': '🚫', 'seta': '➡', 'cimabaixo': '↕🔎', 'voltar': '↩', 'repetir': '🔁', 'trocar': '🔀', 'pausa': '⏸', 'saltar': '⏭', 'menu': '☰', 'cursores': '🎚', 'espiao': '🕵', 'bone': '🧢', 'cartao': '🪪', 'meditar': '🧘', 'despertador': '⏰🗓', 'relogio': '🕘🕰', 'bolo': '🎂', 'meta': '🏁', 'dado': '🎲', 'puzzle': '🧩', 'guardachuva': '🏖', 'casa': '🏠🏘', 'pasta2': '💼', 'livro': '📒', 'pergaminho': '📜', 'lapis': '✏✎✍📝', 'caixaentrada': '📥', 'caixacorreio': '📭📤', 'abc': '🔤', 'disquete': '💾', 'nuvem': '☁', 'tijolos': '🧱', 'sofa': '🛋', 'bussola': '🧭', 'olho': '👁', 'dedo': '👆', 'comando': '🎮', 'fumo': '💨', 'explosao': '💥', 'zzz': '💤', 'mudo': '🔇🔕', 'som': '🔊', 'tv': '📺', 'zangado': '😠', 'preocupado': '😟', 'triste': '😞'}
for k, v in ADD3.items():
    for e in v: MAP[e] = k
MAP['🧑‍🤝‍🧑'] = 'sofa'
MAP['🧑‍💼'] = 'cartao'
MAP['🎖'] = 'rosetas'
for e in '🎛🗂': MAP[e] = 'pasta'
for e in '📆': MAP[e] = 'calendario'
MAP['🔁'] = 'repetir'; MAP['🔍'] = 'lupa'; MAP['🔎'] = 'cimabaixo'; MAP['🗓'] = 'despertador'; MAP['⏭'] = 'saltar'
MAP['🛡'] = 'escudo'; MAP['🎓'] = 'escola'; MAP['🏫'] = 'escola'
MAP['⏩'] = 'avancar'
MAP['🎒'] = 'mochila'; MAP['🏖'] = 'guardachuva'
js = '/* Ícones do jogo (duas folhas de ícones do Nelson, v285/v286): substituem os emojis banais por desenhos próprios.\n   Gerado por tools/mk-icones.py; para mudar o desenho, volta a correr o script. Cada texto com o emoji vira <img class="gi">. */\n'
js += '(function () {\n  var IMG = ' + json.dumps(out, separators=(',', ':')) + ';\n  var MAP = ' + json.dumps(MAP, ensure_ascii=False, separators=(',', ':')) + ';\n'
js += r'''  var RE = new RegExp('(' + Object.keys(MAP).sort(function (a, b) { return b.length - a.length; }).join('|') + ')\\uFE0F?', 'g');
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

# v291: o ícone «cofre» (🗄) vem de mister/bruno/cofre/design-cofre-evento.jpg (recorte central 64x64, mesmos cantos); foi acrescentado à mão a src/icones.js. Ao regenerar, volta a juntar IMG['cofre'] e MAP['🗄'].
