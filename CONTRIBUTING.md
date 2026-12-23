# Como contribuir

Que bom que você quer mexer no Zelo! Vale tudo: frase nova, roupinha, correção, ideia. Não precisa ser especialista.

## Rodar no seu PC
1. Instale o [Node.js](https://nodejs.org) 22.12 ou mais novo.
2. Clone o projeto, entre na pasta e rode `npm install` e `npm start`.
3. Mudou alguma coisa? Feche o Zelo (botão direito > **Fechar o Zelo**) e abra de novo.

Para testar sem mexer nos seus dados, use outra pasta e outra porta (PowerShell):
```powershell
$env:ZELO_DADOS = "$env:TEMP\zelo-teste"; $env:ZELO_PORTA = 4790; npm start
```

## Onde fica cada coisa
| Quero mudar | Arquivo |
|---|---|
| As frases | `falas/*.json` |
| Quando ele fala e o humor | `src/cerebro.js` |
| Como ele anda, cai e joga bola | `janela/vida.js` |
| O desenho e as animações | `web/robo.js` |
| As roupinhas e as datas | `web/calendario.js` |
| A página que junta tudo na tela | `web/solto.html` |
| O menu e a janela transparente | `janela/principal.js` |
| O que ele enxerga do Windows | `src/sensores/` |

## Boas primeiras contribuições
- **Frase nova:** acrescente nas duas personalidades. `{nome}` e `{tempo}` são trocados na hora, e `oi@sexta` só sai na sexta.
- **Reação a um programa:** um item em `reacoes`, no `config.exemplo.json`, mais as falas `abrir:id` e `ficar:id`.
- **Roupinha:** um grupo `z-nome` no desenho, a regra no CSS de `web/robo.js` e a data em `web/calendario.js`. Festa junina e Halloween estão esperando alguém!

## Antes do pull request
- Rode `npm test`. Regra nova no cérebro ou no calendário pede um teste.
- Formate com `npx prettier@3 --write` nos arquivos que você mudou.
- Conte o que mudou e por quê. Se mexeu no visual, mande um print.

## O que não entra
- Abrir o servidor para a rede: ele só escuta em `127.0.0.1`.
- Ler teclas, tirar print, gravar título de janela em disco ou mandar dados para fora.
- Ler memória de jogo ou dar qualquer vantagem na partida.
- Animação que redesenha a tela sem parar quando ele está quieto. Ele precisa continuar leve.
