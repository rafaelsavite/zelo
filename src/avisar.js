'use strict';
// node src/avisar.js "texto" [humor]   -> faz o Zelo falar. Fica quieto se ele estiver fechado.
const { porta } = require('./pastas');
const [texto, humor] = process.argv.slice(2);
if (!texto) {
  console.log('Uso: node src/avisar.js "texto" [normal|feliz|triste|bravo|surpreso|sono|carente|foco]');
  process.exit(1);
}
fetch(`http://127.0.0.1:${porta()}/api/aviso`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ texto, humor }),
}).catch(() => {});
