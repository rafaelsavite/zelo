# Zelo: guia para o Claude configurar

Zelo é um robozinho que fica solto na tela, numa janela transparente (Electron). O cérebro é Node puro.
Quem abriu esta pasta provavelmente quer que você **configure o robô para ela**.

## Configurar para alguém
1. Confira `node -v` (22.12 ou mais novo).
2. Pergunte, em uma mensagem só: como quer ser chamado; debochado ou fofo; quais jogos joga; o que conta como estudo (sites e programas); meta de estudo por dia; lembretes fixos.
3. Copie `config.exemplo.json` para `config.json` se ainda não existir e edite só o `config.json`. Ele recarrega sozinho em 2 segundos.
4. Peça para abrir o `Iniciar Zelo.bat` (ou `npm start`) e teste com `node src/avisar.js "Oi! Tô acordado." feliz`.

| Campo | O que é |
|---|---|
| `jogos` | nome do processo, sem `.exe` (Gerenciador de Tarefas > Detalhes) |
| `estudo.titulos` | trechos do título da janela que contam como estudo; acento e maiúscula não importam |
| `estudo.programas` | nome do processo, sem `.exe` |
| `lembretes` | `{ "hora": "14:00", "texto": "Remédio", "dias": [1,2,3,4,5] }` (0 = domingo; sem `dias` = todo dia) |
| `maxFalasPorDia`, `intervaloMinimoMin` | freio das falas espontâneas; lembretes e avisos não contam |
| `horaDormir` | de que hora da madrugada em diante ele manda dormir (até as 5h) |

Frases ficam em `falas/*.json`. Um arquivo novo ali vira uma personalidade nova: use as mesmas chaves dos existentes e acrescente a opção em `web/index.html`.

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
- Rode `npm test` depois de mudar.

## Não negociável
- O servidor só escuta em 127.0.0.1 e recusa outras origens. Não abra para a rede.
- Nada de ler teclas, tirar print, gravar título de janela em disco ou enviar dados para fora sem a pessoa pedir.
- Nada de ler memória de jogo nem dar vantagem na partida.
