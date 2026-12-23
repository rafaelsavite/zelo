# Zelo

Um robozinho que mora no seu segundo monitor. Ele te olha, conta quanto você jogou e estudou, manda você levantar da cadeira e às vezes pede carinho.

## Começar (Windows)
1. Instale o [Node.js](https://nodejs.org) 22.12 ou mais novo.
2. Abra o `Iniciar Zelo.bat`. Na primeira vez ele baixa a janela transparente (Electron); depois abre direto. O robô nasce no segundo monitor, se você tiver um.
3. Para deixar com a sua cara, abra esta pasta no Claude Code e peça: **"configura o Zelo pra mim"**.

**Arrastar:** segure e puxe. **Carinho:** esfregue o mouse sem apertar. **Menu:** botão direito nele, ou o ícone perto do relógio (tamanho, sempre na frente, ajustes, fechar).

**Brincar:** dois cliques nele e aparece uma bola. Arremesse: ele corre atrás e chuta. Você também pode arremessar o próprio Zelo.

**Energia** (no menu): quietinho não anda, normal passeia de vez em quando, sapeca apronta a cada poucos segundos e corre atrás do mouse. Ele não sai do monitor em que está, anda no ritmo do seu monitor (60, 144, 240 Hz), sossega quando você joga ou estuda e para tudo durante a partida de LoL.

Prefere numa janela comum, com fundo? `npm run navegador`.

## O que ele faz
- Conta o tempo de jogo e reclama a cada 2 horas, só depois da partida.
- Reconhece estudo pelo título da janela e pergunta "já estudou hoje?" se não viu nada até as 19h.
- Sugere pausa, manda dormir de madrugada, dá seus lembretes.
- Reage à partida de League of Legends: morte, abate, vitória e derrota.
- Ganha carinho: esfregue o mouse em cima dele.
- Fala por conta própria no máximo 6 vezes por dia, com 40 minutos entre uma e outra.

## Privacidade
Ele lê o nome do programa em foco, o título da janela, o tempo sem mexer no PC e a posição do mouse. Não lê teclas, não tira print e não manda nada para a internet. A única hora em que usa a internet é para baixar o Electron na instalação. Em `dados/` ficam só os totais de minutos por dia, as respostas, a posição do robô e o perfil da janela.

## Outros programas podem falar por ele
`node src/avisar.js "Deploy terminou" feliz`. Veja `PROTOCOLO.md`, que também serve para quem quiser fazer um corpo físico.

## Limites da versão 0.4
Só Windows tem sensor de janela. Não conversa por voz e não usa IA nas falas: as frases são prontas, em `falas/`.

Licença MIT.
