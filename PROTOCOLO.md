# Protocolo do corpo

O cérebro roda no PC. O corpo só mostra. Hoje o corpo é uma janela; um ESP32 com telinha seria outro.

**Ouvir:** `GET http://127.0.0.1:4777/api/eventos` (Server-Sent Events)
- `estado`: `{ humor, fala: { id, texto, botoes, tipo, gesto } | null, pose, dormindo, comendo: { id, comida } | null, emburrado, animado, atividade, hoje: { jogoMin, estudoMin, ativoMin, carinhos } }`
- `cursor`: `{ x, y }` em pixels de tela

**Humores:** normal, feliz, triste, bravo, surpreso, sono, carente, carinho, foco

**Contar (POST com `content-type: application/json`)**
- `/api/carinho` `{}`: o sensor de toque na cabeça
- `/api/conversa` `{ "texto": "..." }`: responde `{ "resposta" }` ou `{ "erro" }`, pelo Claude Code da pessoa
- `/api/papo` `{ "aberto": true }`: conversa aberta no corpo; ele não puxa outro assunto e os avisos esperam
- `/api/lembrou` `{}`: algo entrou na memória (só avisa, sem o conteúdo)
- `/api/resposta` `{ "valor": "sim" | "nao" | "depois" }`
- `/api/aviso` `{ "texto": "...", "humor": "feliz" }`

**Para hardware:** ligue por USB e escreva uma ponte pequena no PC que lê `/api/eventos` e repassa pela porta serial. Assim o robô não precisa de Wi-Fi e o servidor continua fechado para a rede.
