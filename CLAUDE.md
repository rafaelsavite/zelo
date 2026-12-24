# Zelo: guia para o Claude configurar

Zelo é um robozinho que fica solto na tela, numa janela transparente (Electron). O cérebro é Node puro.
Quem abriu esta pasta provavelmente quer que você **configure o robô para ela**.

## Configurar para alguém
1. Confira `node -v` (22.12 ou mais novo).
2. Pergunte, em uma mensagem só: como quer ser chamado; debochado ou fofo; quais jogos joga; o que conta como estudo (sites e programas); meta de estudo por dia; lembretes fixos.
3. Edite só o `%APPDATA%\Zelo\config.json` (se não existir, abra o Zelo uma vez ou copie o `config.exemplo.json` para lá). O `config.json` desta pasta é da versão 0.4 e só serve para a primeira migração. Ele recarrega sozinho em 2 segundos.
4. Peça para abrir o `Iniciar Zelo.bat` (ou `npm start`) e teste com `node src/avisar.js "Oi! Tô acordado." feliz`.

| Campo | O que é |
|---|---|
| `jogos` | nome do processo, sem `.exe` (Gerenciador de Tarefas > Detalhes) |
| `estudo.titulos` | trechos do título da janela que contam como estudo; acento e maiúscula não importam |
| `estudo.programas` | nome do processo, sem `.exe` |
| `lembretes` | `{ "hora": "14:00", "texto": "Remédio", "dias": [1,2,3,4,5] }` (0 = domingo; sem `dias` = todo dia) |
| `maxFalasPorDia`, `intervaloMinimoMin` | freio das falas espontâneas; lembretes e avisos não contam |
| `reagir`, `maxReacoesPorDia` | liga as reações a programas, volta e "oi" do dia; limite separado do `maxFalasPorDia` |
| `reacoes` | `{ "id": "lol", "processos": ["LeagueClientUx"], "titulos": [], "gesto": "danca", "pose": "" }` (`pose`: só `notebook`, por enquanto). Cada `id` precisa das falas `abrir:id` e `ficar:id` em `falas/*.json`. Gestos: acenar, danca, cambalhota, pular, espreguicar |
| `horaDormir` | de que hora da madrugada em diante ele manda **a pessoa** dormir (até as 5h) |
| `rotina` | o dia **dele**: `ativo`, `acordar` e `dormir` (`"HH:MM"`) e `refeicoes`: `{ "id": "almoco", "hora": "12:00", "comida": "prato" }` (`comida`: `prato`, `cafe` ou `biscoito`). Fala `comer:id`, ou `comer` se o `id` não tiver frase própria |

Frases ficam em `falas/*.json`. Um arquivo novo ali vira uma personalidade nova: use as mesmas chaves dos existentes (`chave@momento` soma falas naquele momento: manha, tarde, noite, madrugada, fds, segunda, sexta, sabado, domingo, verao, outono, inverno, primavera, muito) e acrescente a opção em `web/index.html`.

## Avisar quando o Claude Code termina
Só se a pessoa pedir. Junte (sem apagar o que já existe) em `~/.claude/settings.json`, com o caminho real desta pasta:

```json
{ "hooks": {
  "Stop": [{ "hooks": [{ "type": "command", "command": "node \"C:/caminho/zelo/src/avisar.js\" \"O Claude terminou.\" feliz" }] }],
  "Notification": [{ "hooks": [{ "type": "command", "command": "node \"C:/caminho/zelo/src/avisar.js\" \"O Claude precisa de você.\" surpreso" }] }]
} }
```

## Mexer no código
- `src/cerebro.js`: regras e humor. Não conhece tela nem Windows. Regra nova entra aqui, com teste.
- `src/sensores/`: o que ele enxerga. `src/servidor.js`: liga tudo. `web/`: o rosto. `janela/`: a janela transparente, arrastar, menu e bandeja. `janela/vida.js`: movimento, física e bola (só contas, com teste). O movimento roda em `web/solto.html`, um passo por quadro do monitor: não mova a janela para mover o robô, isso engasga.
- Os dois visuais (`SVG` clássico e `DEV`, em `web/robo.js`) usam as mesmas classes `z-*`, que as animações e humores esperam. Brilho é traço translúcido, nunca filtro. Roupinhas: `web/calendario.js` escolhe pela data (estações do Brasil, sem internet) e o CSS de `web/robo.js` mostra o grupo `z-*` certo. Ano Novo: `reveillon()` no calendário, `festa()` no cérebro (falas `vespera`, `virada`, `anonovo`, com `{ano}`) e a contagem em `web/solto.html`.
- Peso: parado, o robô não pode redesenhar na taxa do monitor. Nada de animação CSS infinita em humor que dura; respiração e olhar ficam em `Robo.passo`, e `Vida.mexendo` diz se a página precisa de quadros.
- `src/memoria.js`: as lembranças, um arquivo cada em `%APPDATA%\Zelo\memoria`. `src/mcp.js`: a ponte MCP que o Claude da pessoa abre (stdio, sem porta). Só ela lê o conteúdo; ao robô chega apenas o aviso `/api/lembrou`. Conectar é escolha da pessoa, pelo menu.
- `src/conversa.js`: a conversa, que acontece no balão (`web/solto.html`), chama o `claude` da pessoa (`-p`), só com lembrar e buscar. Não dê a ele ferramentas de arquivo ou comando, e o texto da pessoa vai pela entrada padrão, nunca como argumento.
- `palpitar` (cérebro) reage quando mexem no próprio Zelo: falas `obra` e `obra:cerebro|cara|pernas|boca|memoria`. `visita: true` na fala faz ele ir até a janela em foco (`visitar`, em `janela/principal.js`) e voltar.
- Vontades (`tedio`, `saudade`, `folego`) ficam em `janela/vida.js` e passam na frente do sorteio em `aprontar`.
- `src/pastas.js`: onde ficam os dados da pessoa (`%APPDATA%\Zelo`; `ZELO_DADOS` troca, para testes). Nunca grave na pasta do código: instalado, ela é só leitura.
- `npm run instalador` gera o instalador; `npm run icone` redesenha o ícone. Arquivo que precise existir fora do `app.asar` (como o `.ps1`) entra em `asarUnpack`, no `package.json`.
- Rode `npm test` depois de mudar e formate com `npx prettier@3 --write <arquivos>`. Comentários em português, dizendo o porquê.

## Não negociável
- O servidor só escuta em 127.0.0.1 e recusa outras origens. Não abra para a rede.
- Nada de ler teclas, tirar print, gravar título de janela em disco ou enviar dados para fora sem a pessoa pedir.
- Nada de ler memória de jogo nem dar vantagem na partida.
