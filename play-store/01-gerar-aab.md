# 1. Gerar o ficheiro .aab assinado (Trusted Web Activity)

**Ideia:** a app Android é uma casca mínima que abre `https://nisapt.github.io/mister-fm/` em ecrã inteiro, com o motor do Chrome. Não há código do jogo dentro do `.aab`. Por isso não há duplicação: alteras o jogo como sempre, fazes deploy como sempre, e a app Android mostra a versão nova.

Nada aqui custa dinheiro (as ferramentas são gratuitas). O único custo da Play Store é a conta de programador (25 US$, uma vez), no passo 2.

## 0. O que precisas no computador
- Node.js 18+ e JDK 17 (o Bubblewrap oferece-se para descarregar o JDK e o Android SDK na primeira vez; basta aceitar).
- Um sítio **fora do repositório** para a pasta Android (por exemplo `~/mister-android`). A chave de assinatura nunca pode estar dentro do repositório.

## 1. Escolher a ferramenta
| | PWABuilder (pwabuilder.com) | Bubblewrap (linha de comandos) |
|---|---|---|
| Esforço | Mais fácil: cola o endereço, descarrega um zip | Poucos comandos |
| Chave | Gera a chave por ti (guarda-a!) | Tu geras com `keytool` |
| Configuração guardada no repo | Não | Sim (`twa-manifest.json` desta pasta) |

**Recomendação:** Bubblewrap com o `twa-manifest.json` desta pasta, porque fica reprodutível. Se algo correr mal, o PWABuilder é um bom plano B.

## 2. Passos com Bubblewrap
```bash
npm install -g @bubblewrap/cli
mkdir ~/mister-android && cd ~/mister-android
cp /caminho/para/mister-fm/play-store/twa-manifest.json .

# criar a chave de upload (uma vez; guarda palavras-passe no gestor de palavras-passe)
keytool -genkeypair -v -keystore ~/mister-android/mister-upload.keystore \
  -alias mister-upload -keyalg RSA -keysize 2048 -validity 10000

# editar twa-manifest.json: "signingKey.path" = caminho completo da keystore
bubblewrap init --manifest=https://nisapt.github.io/mister-fm/manifest.webmanifest   # só se preferires começar do zero
bubblewrap build
```
O resultado é `app-release-bundle.aab` (é este que se carrega na Play Console) e `app-release-signed.apk` (para instalar no telemóvel e testar).

**Antes de carregar, testa o APK:** `adb install app-release-signed.apk` (ou envia o APK para o telemóvel e abre). Confirma: abre em ecrã inteiro, o login Google funciona, o jogo grava e carrega (ver [07](07-login-google-e-firebase-na-twa.md)).

### Pontos a confirmar no dia (mudam com o tempo)
- **API alvo:** a Google exige API 36 ou superior desde 31/08/2026 (ver [02](02-checklist-play-console.md)). Confirma que a versão do Bubblewrap/PWABuilder que usares gera `targetSdkVersion` 36. Se não, atualiza o Bubblewrap (`npm update -g @bubblewrap/cli`) antes de carregar.
- **`packageId`** (`io.github.nisapt.mister`): fica **para sempre** depois de carregares. Muda-o agora se quiseres outro (ex.: um domínio teu).
- **Cada nova versão na loja** precisa de `appVersionCode` maior (1, 2, 3...). Normalmente só é preciso se mudares a própria casca (ícone, nome, API alvo), não por mudanças no jogo.

## 3. Digital Asset Links (assetlinks.json): o ponto mais importante
Para a app abrir **sem barra do Chrome** a Google verifica que o site "autoriza" a app. O site tem de servir, na **raiz do domínio**:

`https://<domínio>/.well-known/assetlinks.json`

(modelo em `assetlinks.exemplo.json`). Atenção ao problema do teu endereço: o jogo está em `nisapt.github.io/mister-fm/` (página de **projeto**), e a raiz `nisapt.github.io/` pertence a outro repositório. Opções, da mais barata para a mais cara:

1. **Grátis:** criar um repositório público chamado exatamente `nisapt.github.io` (página de **utilizador**) com `.well-known/assetlinks.json` e um ficheiro vazio `.nojekyll` (sem ele o GitHub Pages ignora pastas que começam por ponto). O jogo continua em `/mister-fm/` sem mudar nada. Não vi se esse repositório já existe.
2. **Domínio próprio** (~10 €/ano) ligado ao GitHub Pages: o ficheiro vai neste repositório, em `.well-known/assetlinks.json` (o `.nojekyll` já existe). Obriga a adicionar o domínio aos "Domínios autorizados" do Firebase e a mudar `host`/`startUrl` no `twa-manifest.json`.

Sem assetlinks válido, a app **funciona na mesma**, mas com a barra de endereço do Chrome visível (modo "Custom Tab"). Serve para testes; para a loja convém ter sem barra.

### Que impressão digital (SHA-256) pôr
Ao carregar o `.aab`, a Play Console ativa o **Play App Signing**: a Google volta a assinar a app com **a chave dela**. O assetlinks tem de ter o SHA-256 dessa chave:
- Play Console → a tua app → **Testar e lançar → Configuração → Integridade da app → Assinatura de apps** → copiar "Impressão digital do certificado SHA-256" da *chave de assinatura de apps*.
- Podes pôr também o SHA-256 da chave de upload (`keytool -list -v -keystore mister-upload.keystore`) para testar APKs assinados por ti.
- Só se sabe este valor **depois** do primeiro carregamento (pode ser numa faixa de teste interno).

Verificar: abrir `https://<domínio>/.well-known/assetlinks.json` no browser (tem de mostrar o JSON) e usar a ferramenta "Digital Asset Links API" da Google ou o relatório do PWABuilder.

## 4. Guardar a chave de assinatura em segurança
- A keystore (`.keystore`/`.jks`) e as palavras-passe **nunca** vão para o GitHub, nem para o Google Drive partilhado, nem para conversas. O `.gitignore` desta pasta bloqueia os tipos de ficheiro mais comuns, mas só protege se a keystore estiver dentro do repositório, por isso mantém-na fora dele.
- Guarda **duas cópias** da keystore (por exemplo, pen USB + gestor de palavras-passe com anexos) e as palavras-passe num gestor de palavras-passe.
- Com o Play App Signing, se perderes a chave de **upload** podes pedir à Google que a reponha (processo demorado, mas possível). A chave que os jogadores veem é a da Google. Por isso não ativar o Play App Signing seria pior; é o predefinido para `.aab`.
- Nunca partilhes a keystore nem as palavras-passe com ninguém, incluindo comigo.
