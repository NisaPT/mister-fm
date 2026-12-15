# Conteúdo para o repositório `nisapt.github.io`

Cria no GitHub um repositório **público** chamado exatamente `nisapt.github.io` (conta NisaPT), copia para lá `.nojekyll` e `.well-known/assetlinks.json` desta pasta, e ativa Settings → Pages → Deploy from branch → `main` / root.
Depois de carregares o `.aab` na Play Console, substitui no `assetlinks.json` o texto "COLA:AQUI..." pelo SHA-256 da chave de assinatura (ver `../01-gerar-aab.md`). Confirma em `https://nisapt.github.io/.well-known/assetlinks.json`.
