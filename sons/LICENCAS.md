> **Histórico (v193/v194).** Válido só até à v264. Desde a v265 há 4 mp3 CC0 em `sons/`: ver `LICENCAS-SONS.md` (texto atual).

# Prova de licença dos sons (v193)

Todos os efeitos sonoros do Mister são **criados por código** em `src/audio.js` (síntese Web Audio: ondas sinusoidais, triangulares, quadradas e ruído filtrado gerados em tempo real). Não existe nenhum ficheiro de áudio, amostra ou biblioteca de terceiros, por isso **não há licenças de terceiros nem atribuições** a cumprir.

Os parâmetros dos sons (frequências, durações, volumes) são dedicados ao domínio público (CC0 1.0).

| Som | Quando toca | Origem |
|---|---|---|
| tap | toque em botões (muito curto) | criado por código |
| goal | golo | criado por código |
| ko / ht / end | apito de início (e 2.ª parte) / intervalo / fim | criado por código |
| notif | aviso com botão (ex.: nova mensagem) | criado por código |
| yellow / red | cartão amarelo / vermelho | criado por código |
| buy | contratação concluída | criado por código |

Regras: sem música; volume baixo (ganho mestre 0,16); só arranca depois de um toque; botão de ligar/desligar em Opções.

## v194: som da introdução
| Som | Quando toca | Origem |
|---|---|---|
| intro | 6 s de abertura: swell grave, 7 notas (uma por letra do nome) e brilho final | criado por código (`introPlay` em `src/audio.js`) |

Mesmas regras: sem ficheiros de áudio, domínio público (CC0 1.0), volume baixo (mesmo ganho mestre), desligado em Opções → Sons. Só toca se o browser permitir áudio (no «Tocar para jogar» ou quando já foi permitido); se não permitir, a intro corre em silêncio, sem atrasos.
