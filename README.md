<div align="center">

# Zelo

**Um robozinho que mora no seu monitor e cuida de você.**

[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-FFC02E)](LICENSE)
![Windows](https://img.shields.io/badge/Windows-10%20%7C%2011-5B35A8)

<img src="docs/zelo.gif" width="480" alt="O Zelo acena, pergunta se você já estudou e dança">

</div>

Ele te olha, conta quanto você jogou e estudou, manda você levantar da cadeira, joga bola e às vezes pede carinho. Pode ser debochado ou fofo, você escolhe.

<img src="docs/roupinhas.png" alt="As roupinhas do Zelo: verão, outono, inverno, primavera, Natal, sexta, sábado, domingo, Ano Novo e sentado com o notebook">

<img src="docs/conversa.gif" width="560" alt="A pessoa escreve no balão, o Zelo abre o notebook e digita a resposta; depois vai até um editor aberto no código dele e dá palpite">

## Começar (Windows)
**Jeito fácil:** baixe o `Zelo-Instalador` na [página de versões](https://github.com/rafaelsavite/zelo/releases/latest) e abra. Não precisa de Node. O instalador ainda não tem assinatura digital, então o Windows pode mostrar "O Windows protegeu o computador". Se você confia no projeto, clique em **Mais informações > Executar assim mesmo**; se preferir, rode pelo código.

**Pelo código**, para mexer nele:
1. Instale o [Node.js](https://nodejs.org) 22.12 ou mais novo.
2. Baixe este projeto em **Code > Download ZIP** e extraia (ou use `git clone https://github.com/rafaelsavite/zelo.git`).
3. Abra o `Iniciar Zelo.bat`. Na primeira vez ele baixa a janela transparente (Electron); depois abre direto. O robô nasce no segundo monitor, se você tiver um.
4. Para deixar com a sua cara, use **Ajustes** no menu dele, ou abra a pasta no Claude Code e peça: **"configura o Zelo pra mim"**.

## Brincar com ele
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
- Tem rotina: acorda às 7h, toma café, almoça, lancha, janta e dorme às 23h30, de touca. A comida dele serve de lembrete para você comer também. Cutucar acorda (ele fica 10 minutos de pé, resmungando); carinho não. Os horários de dormir e acordar mudam em Ajustes, os das refeições no `config.json`.
- Tem vontades: entediado, busca a bola sozinho; com saudade, vai até o mouse e acena; cansado, anda devagar, boceja e senta. Leva susto se o mouse passar voando.
- Percebe quando você abre o código dele num editor (Antigravity, VS Code, Cursor...): vai até a janela, dá palpite sobre a parte que você mexeu e volta para o canto. Só rodando pelo código, e no máximo a cada 15 minutos.
- Tem humor: cutucar demais irrita, quatro arremessos em 10 minutos emburram (carinho resolve), e cinco carinhos deixam o dia dele mais animado.
- Cobra e aconselha por conta própria no máximo 6 vezes por dia, com 40 minutos entre uma e outra. As reações acima são curtas, sem som, e têm limite separado (12 por dia). As falas da rotina também são sem som, uma por refeição. Durante a partida de LoL, silêncio.

## Memória para o seu Claude
O Zelo pode ser a memória do seu Claude Code: o que você decide numa conversa fica guardado e vale nas próximas. Cada pessoa liga o próprio Claude, sem chave nem conta nova.

1. Botão direito no Zelo > **Conectar ao Claude** > **Copiar comando**, e cole no PowerShell.
2. Abra uma conversa nova e diga "lembra que...", ou pergunte "o que você lembra sobre...?".

Já usa ChatGPT ou outra IA? No mesmo lugar, **Copiar pergunta para outra IA** pede a ela o que já sabe de você. Revise a resposta e cole no Claude Code pedindo para guardar no Zelo.

**Conversar:** um clique nele e o botão aparece (ou use o menu). Você escreve no próprio balão, ele abre o notebook e digita a resposta; Esc fecha. Quem responde é o Claude Code instalado no seu PC, com a sua conta e dentro do limite do seu plano. Ali ele só lembra e consulta a memória: não lê arquivos nem roda comandos.

O Claude também pode falar pela boca do robô. A memória funciona até com o Zelo fechado. Cada lembrança é um arquivo em `%APPDATA%\Zelo\memoria`, que você pode abrir e apagar. Para desligar: `claude mcp remove --scope user zelo`.

## Privacidade
Ele lê o nome do programa em foco, o título e a posição da janela, o tempo sem mexer no PC e a posição do mouse. Os programas que você abre ficam só na memória, nunca em disco. Não lê teclas, não tira print e não manda nada para a internet. Se você conectar o seu Claude ou usar a conversa, as mensagens e as lembranças consultadas vão para a Anthropic, como o resto do que você escreve para ele. A única hora em que usa a internet é para baixar o Electron na instalação. Em `%APPDATA%\Zelo` (no menu: Sobre o Zelo > Abrir pasta dos dados) ficam só os seus ajustes, os totais de minutos por dia, as respostas, a posição do robô, o perfil da janela e as lembranças, se você conectar o Claude.

## Outros programas podem falar por ele
`node src/avisar.js "Deploy terminou" feliz`. Veja `PROTOCOLO.md`, que também serve para quem quiser fazer um corpo físico.

## Gerar o instalador
Rode `npm install` antes. `npm run instalador` cria `instalador/Zelo-Instalador-<versão>.exe`. `npm run icone` redesenha o ícone a partir do robô. O instalador não tem assinatura digital, então o Windows pode avisar "editor desconhecido". Na primeira vez, ele pergunta se deve **iniciar com o Windows**; dá para mudar no menu. Desinstalar não apaga `%APPDATA%\Zelo`.

## Limites da versão 0.10
Só Windows tem sensor de janela. Não conversa por voz. As falas espontâneas são prontas, em `falas/`; só a conversa usa IA.

## Contribuir
Achou um problema ou teve uma ideia? Abra uma [issue](https://github.com/rafaelsavite/zelo/issues). Para mudar o código, comece pelo [CONTRIBUTING.md](CONTRIBUTING.md): tem o mapa do projeto e sugestões para a primeira contribuição.

## Licença
[MIT](LICENSE): use, mude e compartilhe à vontade. A fonte Baloo 2 vem junto, sob a licença OFL (`web/fontes/OFL.txt`).

League of Legends, Claude, Antigravity, Roblox, Discord e YouTube são marcas de seus donos. O Zelo não é afiliado a nenhum deles.
