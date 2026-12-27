# Licenças dos sons (v257)

**Todos os sons do Mister são criados por código** (síntese Web Audio em `src/audio.js`: osciladores e ruído filtrado gerados em tempo real). Não há ficheiros de áudio, amostras nem bibliotecas de terceiros. Por isso: **sem licenças de terceiros, sem atribuição obrigatória, sem restrições de uso comercial**. Os parâmetros (frequências, envolventes, filtros) são dedicados ao domínio público (CC0 1.0).

| Som | Quando toca |
|---|---|
| tap | clique em botões (estalido suave) |
| ok / err | confirmação (Opções) / erro (aviso vermelho fora do jogo) |
| notif | aviso com botão |
| ko / ht / end | apito de início / intervalo / fim (apito com bolinha) |
| chance | oportunidade: chuto + «ooooh» do público a subir |
| save | defesa: chuto + palmada de luvas + «aaah» |
| miss | falhou: chuto + suspiro do público |
| goal | golo: chuto, rede, apito e rugido do público (palmas e vozes) |
| goalAg | golo sofrido: rugido curto e vaias baixas |
| yellow / red | cartão: apito + estalo do cartão; vermelho com vaias |
| inj | lesão: dois apitos curtos e pancada surda |
| sb | substituição: dois tons de painel + ruído de público |
| buy | contratação: caixa registadora |
| público (loop) | murmúrio de estádio contínuo durante o jogo em direto, três camadas de ruído com ondulação lenta; sem corte no ciclo; pára ao pausar/sair e com o separador em segundo plano |
| intro | som da abertura (v194/v225), inalterado |

Tamanho: 0 bytes de áudio no pacote. Volume: Opções → Sons (ligar/desligar e controlo de volume, guardado em `mfm_vol`).

Nota: procurámos sons gratuitos (CC0) mas sem acesso à Freesound/OpenGameArt a partir do ambiente de trabalho, e preferimos não depender de ficheiros externos; a síntese evita qualquer dúvida de licença na Play Store. Se o Nelson quiser sons gravados (mais realistas), podemos acrescentar CC0 depois, registando fonte e licença aqui.


## v265: sons gravados (CC0)

| Ficheiro | Origem | Licença |
|---|---|---|
| `golo-festa.mp3` | mistura de `crowd-cheer-43` e `crowd-applause-01` (SFXMint) + voz «Goooolo! Golo!» sintetizada com Piper, voz pt_PT «tugão» | CC0 1.0 |
| `ooh.mp3` | `crowd-ooh-01` (SFXMint), normalizado | CC0 1.0 |
| `groan.mp3` | `crowd-groan-01` (SFXMint), normalizado | CC0 1.0 |
| `vaia.mp3` | `crowd-boo-08` (SFXMint), normalizado | CC0 1.0 |

- SFXMint: https://huggingface.co/datasets/flreey/sfxmint-cc0-sound-effects (README: CC0 1.0, uso comercial livre, sem atribuição). **Os sons do SFXMint são gerados por IA (Stable Audio)**; se a Play Store pedir declaração de conteúdo gerado por IA, aplica-se.
- Voz: https://huggingface.co/rhasspy/piper-voices (pt/pt_PT/tugão/medium). Modelo card: dataset CC0. Piper (MIT) só foi usado para gerar o ficheiro, não vai na app.
- Processamento (ffmpeg): mono, 32 kHz, mp3 48–56 kbps, volume normalizado. Rejeitados: Freesound, OpenGameArt, Wikimedia e outros (inacessíveis a partir do ambiente de trabalho; não se usou nada sem licença verificada).
- O murmúrio de fundo continua sintetizado por código.
