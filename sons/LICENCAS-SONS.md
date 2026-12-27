# Licenças dos sons (v267)

**Resumo.** Os sons do Mister são de duas origens:

1. **Síntese por código** (Web Audio em `src/audio.js`): osciladores e ruído filtrado gerados em tempo real (cliques, apitos, cartões, caixa registadora, murmúrio do estádio, intro). Sem licenças de terceiros; os parâmetros são dedicados ao domínio público (CC0 1.0).
2. **2 ficheiros mp3 gravados em `sons/`** (v267, cerca de 120 KB no total): `golo-festa.mp3`, `vaia.mp3`. (`ooh.mp3` e `groan.mp3` da v265 foram retirados na v267.) Todos CC0 1.0, sem atribuição obrigatória. Fonte, processamento e notas na secção «v265» no fim deste ficheiro. Se os ficheiros faltarem (offline, erro), a app usa o som sintetizado.

| Som | Quando toca |
|---|---|
| tap | clique em botões (estalido suave) |
| ok / err | confirmação (Opções) / erro (aviso vermelho fora do jogo) |
| notif | aviso com botão |
| ko / ht / end | apito de início / intervalo / fim (apito com bolinha) |
| chance | oportunidade: chuto (v267: sem «ooh») |
| save | defesa: chuto + palmada de luvas + «aaah» |
| miss | falhou: chuto (v267: sem suspiro) |
| goal | golo: chuto, rede, apito, «Goooolo!», rugido, cânticos, palmas e fogo de artifício sintetizado (≈14 s) |
| goalAg | golo sofrido: rugido curto e vaias baixas |
| yellow / red | cartão: apito + estalo do cartão; vermelho com vaias |
| inj | lesão: dois apitos curtos e pancada surda |
| sb | substituição: dois tons de painel + ruído de público |
| buy | contratação: caixa registadora |
| público (loop) | murmúrio de estádio contínuo durante o jogo em direto, três camadas de ruído com ondulação lenta; sem corte no ciclo; pára ao pausar/sair e com o separador em segundo plano |
| intro | som da abertura (v194/v225), inalterado |

Tamanho: cerca de 100 KB de áudio (os 4 mp3 de v265); o resto é gerado por código. Volume: Opções → Sons (ligar/desligar e controlo de volume, guardado em `mfm_vol`).

Nota histórica: até à v264 não havia ficheiros de áudio. Os 4 mp3 foram acrescentados na v265, com fonte e licença registadas abaixo.


## v265: sons gravados (CC0)

| Ficheiro | Origem | Licença |
|---|---|---|
| `golo-festa.mp3` | v267: mistura de `crowd-cheer-43` (também a tom mais agudo), `crowd-applause-01` e `crowd-chant-01` (SFXMint, todos CC0) + voz «Goooolo! Golo!» sintetizada com Piper, voz pt_PT «tugão» | CC0 1.0 |
| `vaia.mp3` | `crowd-boo-08` (SFXMint), normalizado | CC0 1.0 |

- SFXMint: https://huggingface.co/datasets/flreey/sfxmint-cc0-sound-effects (README: CC0 1.0, uso comercial livre, sem atribuição). **Os sons do SFXMint são gerados por IA (Stable Audio)**; se a Play Store pedir declaração de conteúdo gerado por IA, aplica-se.
- Voz: https://huggingface.co/rhasspy/piper-voices (pt/pt_PT/tugão/medium). Licença do dataset de voz verificada na fonte (v266): `OHF-Voice/voice-datasets` (Nabu Casa) declara «licensed under CC0 (public domain)» e lista `pt_PT` «tugão»; o MODEL_CARD também diz CC0. Nota: o modelo Piper foi afinado a partir de um modelo base inglês (Hi-Fi TTS, voz 92); o modelo não vai na app e o ficheiro de áudio gerado é a saída de uma voz pt-PT CC0. Piper (MIT) só foi usado para gerar o ficheiro, não vai na app.
- SFXMint, verificação v266: o README do dataset indica CC0 1.0, «free for any use, commercial included», e diz que **todos os sons são gerados por IA** (Stable Audio 3 da Stability AI; «Powered by Stability AI»). A página sfxmint.com/license não foi acessível a partir do ambiente de trabalho; falta confirmar lá os `crowd-*` usados.
- Processamento (ffmpeg): mono, 32 kHz, mp3 48–56 kbps, volume normalizado. Rejeitados: Freesound, OpenGameArt, Wikimedia e outros (inacessíveis a partir do ambiente de trabalho; não se usou nada sem licença verificada).
- O murmúrio de fundo continua sintetizado por código.

## v267
- `golo-festa.mp3` refeito com mais camadas (voz «Goooolo!» + cântico `crowd-chant-01` + duas vagas de `crowd-cheer-43` + palmas `crowd-applause-01`), 14 s, mono 32 kHz 56 kbps, normalizado com ffmpeg. Fonte e licença: SFXMint, CC0 1.0 (mesma da v265; `crowd-chant-01` vem da pasta `sample/` do mesmo dataset, também gerado por IA).
- Fogo de artifício: sintetizado por código (sem ficheiros).
- `ooh.mp3` e `groan.mp3` retirados (pedido do Nelson: «óóó» sem golo fica mal).
