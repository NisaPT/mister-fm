# Mister online: GitHub Pages + Firebase (grátis)

## 1. Firebase (5 minutos)
1. https://console.firebase.google.com → Adicionar projeto (podes desligar o Analytics).
2. Build → Authentication → Começar → separador "Método de início de sessão": ativa **Anónimo** e **Google**.
3. Build → Firestore Database → Criar base de dados → modo de produção → região europe-west.
4. Firestore → separador **Regras** → apaga tudo, cola o conteúdo de `firestore.rules` → Publicar.
5. Definições do projeto (roda dentada) → "As tuas apps" → ícone `</>` (Web) → registar → copia o objeto `firebaseConfig`.
6. Abre `firebase-config.js` e cola os 4 valores (apiKey, authDomain, projectId, appId).

## 2. GitHub Pages
1. https://github.com/new → repositório público (ex.: `mister`).
2. "uploading an existing file" → arrasta TODOS os ficheiros desta pasta (incluindo os ícones) → Commit.
3. Settings → Pages → Source: "Deploy from a branch" → `main` / `(root)` → Save.
4. Ao fim de ~1 minuto o jogo fica em `https://O_TEU_UTILIZADOR.github.io/mister/`.
5. Volta ao Firebase → Authentication → Definições → **Domínios autorizados** → Adicionar `O_TEU_UTILIZADOR.github.io`.

## 3. Instalar como app
- Android/Chrome e PC: menu ⋮ → "Instalar app" (ou o ícone na barra de endereço).
- iPhone/Safari: Partilhar → "Adicionar ao ecrã principal".

## 4. Jogar online
Menu → Jogar online → Criar sala → dar o código de 5 letras. Os amigos abrem o link, "Jogar online com amigos" e escrevem o código. Para continuar o jogo pessoal no telemóvel e no PC, usa "Entrar com Google" no ecrã inicial nos dois.

Notas: a `apiKey` do Firebase é pública por desenho; a segurança está nas regras. O plano grátis (Spark) chega para muitos jogadores.
