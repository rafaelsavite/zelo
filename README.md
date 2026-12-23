# Zelo

Um robozinho que mora no seu segundo monitor. Ele te olha, conta quanto você jogou e estudou, manda você levantar da cadeira e às vezes pede carinho.

## Começar (Windows)
**Com o instalador:** abra o `Zelo-Instalador-0.8.0.exe`. Ele cria o atalho e abre o Zelo; não precisa de Node.js. Como ainda não tem assinatura digital, o Windows pode avisar "editor desconhecido". Para ele abrir junto com o PC, marque **Iniciar com o Windows** no menu.

**Pelo código:**
1. Instale o [Node.js](https://nodejs.org) 22.12 ou mais novo.
2. Abra o `Iniciar Zelo.bat`. Na primeira vez ele baixa a janela transparente (Electron); depois abre direto. O robô nasce no segundo monitor, se você tiver um.
3. Para deixar com a sua cara, abra esta pasta no Claude Code e peça: **"configura o Zelo pra mim"**.

**Arrastar:** segure e puxe. **Carinho:** esfregue o mouse sem apertar. **Menu:** botão direito nele, ou o ícone perto do relógio (tamanho, sempre na frente, ajustes, fechar).

**Cutucar:** um clique. **Brincar:** dois cliques nele e aparece uma bola. Arremesse: ele corre atrás e chuta. Você também pode arremessar o próprio Zelo.

**Visual** (no menu): dev (moletom, fone e traço de anime) ou clássico. No Claude e no Antigravity, ele senta com o notebook.

**Roupinha** (no menu): automática pela data, usando só o relógio do PC. Verão com sorvete, outono de cachecol, inverno de touca, primavera com flor na antena; sexta de óculos neon, sábado com controle, domingo de pijama, dezembro com gorro de Natal. No Ano Novo ele fica de branco, com chapéu de festa e estrelinha, e faz a contagem regressiva com fogos à meia-noite (menos durante um jogo). Dá para escolher uma fixa.

**Energia** (no menu): quietinho não anda, normal passeia de vez em quando, sapeca apronta a cada poucos segundos e corre atrás do mouse. Ele não sai do monitor em que está, anda no ritmo do seu monitor (60, 144, 240 Hz), sossega quando você joga ou estuda e para tudo durante a partida de LoL.

Prefere numa janela comum, com fundo? `npm run navegador`.

## O que ele faz
- Conta o tempo de jogo e reclama a cada 2 horas, só depois da partida.
- Reconhece estudo pelo título da janela e pergunta "já estudou hoje?" se não viu nada até as 19h.
- Sugere pausa, manda dormir de madrugada, dá seus lembretes.
- Reage à partida de League of Legends: morte, abate, vitória e derrota.
- Ganha carinho: esfregue o mouse em cima dele.
- Reage quando você abre o LoL, o Claude (app, site ou terminal), o Antigravity, Roblox, Discord ou YouTube, e comenta se você passa 1 hora ali. Dá para desligar em Ajustes.
- Dá oi no começo do dia lembrando de ontem, e nota quando você volta para o PC.
- Tem humor: cutucar demais irrita, quatro arremessos em 10 minutos emburram (carinho resolve), e cinco carinhos deixam o dia dele mais animado.
- Cobra e aconselha por conta própria no máximo 6 vezes por dia, com 40 minutos entre uma e outra. As reações acima são curtas, sem som, e têm limite separado (12 por dia). Durante a partida de LoL, silêncio.

## Privacidade
Ele lê o nome do programa em foco, o título da janela, o tempo sem mexer no PC e a posição do mouse. Os programas que você abre ficam só na memória, nunca em disco. Não lê teclas, não tira print e não manda nada para a internet. A única hora em que usa a internet é para baixar o Electron na instalação. Em `%APPDATA%\Zelo` (no menu: Sobre o Zelo > Abrir pasta dos dados) ficam só os seus ajustes, os totais de minutos por dia, as respostas, a posição do robô e o perfil da janela.

## Outros programas podem falar por ele
`node src/avisar.js "Deploy terminou" feliz`. Veja `PROTOCOLO.md`, que também serve para quem quiser fazer um corpo físico.

## Gerar o instalador
`npm run instalador` cria `instalador/Zelo-Instalador-<versão>.exe`. `npm run icone` redesenha o ícone a partir do robô. Desinstalar não apaga `%APPDATA%\Zelo`.

## Limites da versão 0.8
Só Windows tem sensor de janela. Não conversa por voz e não usa IA nas falas: as frases são prontas, em `falas/`.

Licença MIT. A fonte Baloo 2 vem junto, sob a licença OFL (`web/fontes/OFL.txt`).
