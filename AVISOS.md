# Avisos no telemóvel

## Já funciona (grátis)
Na sala online, no ecrã de espera, carrega em **🔔 Avisar-me quando for a minha vez** e aceita.
Quando chega a tua vez, o telemóvel vibra e aparece um aviso, **desde que o Mister esteja aberto** (mesmo noutro separador ou em segundo plano há pouco tempo).
Se o telemóvel fechar o browser ou bloquear o ecrã durante muito tempo, o aviso pode não chegar. Para isso é preciso o passo seguinte.

No iPhone os avisos só funcionam com o Mister instalado no ecrã principal (Partilhar → Adicionar ao ecrã principal), iOS 16.4 ou mais recente.

## Avisos mesmo com a app fechada (push, precisa do plano Blaze)
O plano Blaze é pago por utilização, mas para este uso fica normalmente dentro da parte grátis. Exige cartão de crédito.

1. Consola Firebase → ⚙️ Definições do projeto → **Cloud Messaging** → "Configuração da Web" → **Gerar par de chaves**. Copia a chave.
2. Cola a chave em `firebase-config.js`, no campo `vapidKey: "..."`, e publica (ou pede ao Claude).
3. Consola Firebase → **Atualizar** para o plano Blaze (opcional: define um alerta de orçamento de 1 €).
4. No computador, com Node.js instalado:
   ```
   npm install -g firebase-tools
   firebase login
   cd mister-fm
   cd functions && npm install && cd ..
   firebase deploy --only functions --project mister---futebol
   ```
5. Abre a sala no telemóvel, ativa os avisos e pronto: quando muda a vez, a função `avisarVez` envia o aviso a quem tem de jogar.
