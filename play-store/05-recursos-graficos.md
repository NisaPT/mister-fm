# 5. Recursos gráficos para a ficha da loja

Já gerados em `graficos/` (a partir do jogo e do logótipo existentes; nada foi alterado no jogo):

| Recurso | Requisito da Google (conferir na Play Console) | Ficheiro | Estado |
|---|---|---|---|
| Ícone da app | PNG 512×512, até 1 MB | `graficos/icone-512.png` (cópia de `icon-512.png`) | Pronto |
| Imagem de destaque | PNG/JPG 1024×500 | `graficos/imagem-de-destaque-1024x500.png` | Pronto (rascunho; podes refazer no Canva) |
| Capturas de telemóvel | 2 a 8, lado maior ≤ 2× o menor, 320 a 3840 px | `graficos/capturas-telemovel/01…05` (1080×1920) | Prontas, ver aviso |
| Capturas de tablet 7" e 10" | Opcionais; **recomendadas** (melhoram a presença em tablets) | — | Por fazer (no jogo, janela 1280×800 e horizontal 1920×1080 dão boas capturas) |
| Ícone adaptável (maskable) | A TWA usa-o no Android | `icon-maskable-512.png` já existe na raiz | Verifiquei visualmente: o escudo e o texto cabem na zona segura |

## Avisos sobre as capturas
- Foram tiradas com o jogo a correr (Chromium, ecrã 360×640 a 3×), com um jogo novo. **Mostram o nome de um clube real** ("Vitória de Guimarães") e nomes de jogadores gerados. Antes de as usares na loja, decide em [06](06-marcas-registadas.md); se optares por não mostrar nomes reais, tira-as de novo com um clube fictício ou edita-as.
- Podem faltar capturas que mostrem o jogo em direto, o mercado e a academia; escolhe as mais apelativas e acrescenta até 8.
- A ficha da loja não deve conter molduras de telemóveis de marcas, nem logótipos de terceiros.
- Vídeo promocional (YouTube): opcional.

## Para tirar capturas novas
Os scripts em `tools/` (por exemplo `tools/v104-ecras.js` e `tools/v97-lib.js`) já tiram capturas com Playwright, usando uma cópia do `index.html` sem os scripts do Firebase (`/tmp/index-nofb.html`). Para a loja, usa `deviceScaleFactor: 3` e janela 360×640.
