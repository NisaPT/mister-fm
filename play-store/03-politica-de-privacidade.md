# 3. Política de privacidade (RASCUNHO)

> Rascunho técnico baseado no que o código faz hoje. **Não é aconselhamento jurídico.** Substitui `[EMAIL DE CONTACTO]` e a data, lê com atenção, e só depois publica. Precisa de um endereço público (URL) para colar na Play Console. A versão HTML pronta a publicar está em `03-politica-de-privacidade.html` (copia-a para a raiz do repositório como `privacidade.html` **quando decidires avançar**; não está lá agora para não mexer no site).

---

# Política de privacidade do Mister – Gestor de Futebol

Última atualização: [DATA]

O Mister é um jogo de gestão de futebol gratuito, para jogar sozinho ou com até 4 treinadores. Esta política explica que dados usamos e porquê.

## Quem trata os dados
[O teu nome], programador do Mister. Contacto: [EMAIL DE CONTACTO].

## Que dados recolhemos
1. **Dados da conta Google**, quando entras com Google: identificador de utilizador, endereço de email, nome e fotografia de perfil da tua conta. Servem para te identificar e mostrar o teu nome/avatar.
2. **Dados do jogo**: os jogos que gravas (clube, plantel, finanças, calendário, nome de treinador, opções), guardados na tua conta para os poderes continuar noutro aparelho.
3. **Dados das salas online**: quando jogas online, o código da sala, o nome de treinador e as escolhas do jogo ficam guardados na sala, visíveis para os outros treinadores dessa sala.
4. **Identificador do aparelho (só o hash):** no bónus de boas-vindas, o Firebase gera um identificador da instalação (Firebase installation ID). O servidor guarda apenas um *hash* irreversível dele, ligado ao hash da tua conta, durante 12 meses, só para limitar o bónus a 2 contas por instalação e evitar fraude. Não serve para publicidade. Se apagares a conta, apagamos os dados do bónus ligados a ela, mas o hash do aparelho (com o hash da conta) mantém-se até 12 meses, para o limite de 2 contas por instalação não poder ser contornado.
5. **Anúncios recompensados (Google AdMob)**: o AdMob pode usar o **identificador de publicidade** do Android e dados técnicos (IP, modelo, idioma) para mostrar e medir anúncios. Pedimos o teu **consentimento** antes do primeiro anúncio (mensagem UMP da Google, RGPD) e podes mudá-lo em Recompensas → Privacidade dos anúncios; sem consentimento só há anúncios não personalizados, quando a lei o permitir. Para validar cada vídeo, o AdMob envia ao nosso servidor uma confirmação (identificador da conta, da transação e do anúncio) e guardamos, por conta, quantos vídeos viste em cada dia, para aplicar os limites diários e dar a recompensa (dinheiro do jogo, 1 Ouro Mister por dia, bónus a solo) uma só vez.
6. **Dados técnicos** tratados pelo Firebase/Google para o serviço funcionar e se manter seguro (por exemplo, endereço IP e registos de ligação).

Não recolhemos localização, contactos, fotografias do telemóvel, microfone, nem dados de pagamento. O jogo **contém anúncios** recompensados (opcionais) e compras na app (Google Play); nunca vemos dados de cartão. Ao apagares a conta, das compras de Ouro Mister guardamos só um registo anonimizado (encomenda, produto, data, país, valor) pelo prazo fiscal. Não vendemos dados.

## Para que usamos os dados
Para dar acesso ao jogo, gravar e carregar os teus jogos, permitir o jogo online e manter o serviço seguro. Não criamos perfis nem vendemos dados; os anúncios são servidos pela Google AdMob, que trata o identificador de publicidade como responsável pelo seu próprio tratamento.

## Com quem são partilhados
Os dados são guardados e tratados pelos serviços **Firebase (Authentication e Cloud Firestore), da Google**, que atuam como nosso prestador de serviços. Para os anúncios, o **Google AdMob** e, nos pagamentos, a **Google Play**, tratam dados como responsáveis próprios. Não os partilhamos com mais ninguém, exceto se a lei o exigir. [Confirma a região da base de dados na consola Firebase e indica-a aqui.]

## Guardados no teu aparelho
O jogo também guarda no teu aparelho (armazenamento local do browser/app) os jogos e as opções, para funcionar sem internet.

## Durante quanto tempo
Enquanto a conta existir. Podes apagar tudo quando quiseres (abaixo). Os fornecedores (Google/Firebase) podem manter cópias de segurança e registos técnicos por um período limitado (até cerca de 180 dias) antes de os eliminarem definitivamente.

## Os teus direitos e como apagar a conta
Podes aceder, corrigir e apagar os teus dados. Para apagar a conta e todos os dados:
- No jogo: **Opções → Conta → Apagar conta**; ou
- No endereço https://nisapt.github.io/mister-fm/apagar-conta.html; ou
- Escreve-nos para [EMAIL DE CONTACTO].

Se estás na União Europeia, tens também o direito de apresentar queixa à autoridade de proteção de dados (em Portugal, a CNPD, www.cnpd.pt).

## Crianças
O Mister não se destina a menores de 13 anos [ajusta à idade que escolheres na Play Console] e não recolhemos conscientemente dados de crianças.

## Segurança
A comunicação é feita por ligação encriptada (HTTPS) e o acesso às gravações é limitado ao próprio utilizador por regras de segurança da base de dados.

## Alterações
Se esta política mudar, atualizamos a data acima.

## Notas
O Mister é um jogo independente, sem ligação oficial a clubes, ligas ou federações de futebol. [Ajusta conforme a decisão sobre nomes reais, ver 06-marcas-registadas.md.]
