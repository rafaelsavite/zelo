'use strict';
// Onde ficam as coisas da pessoa: fora da pasta do programa, para sobreviver a atualizações.
// Windows: %APPDATA%\Zelo. ZELO_DADOS troca o lugar (usado nos testes).
const fs = require('fs'),
  os = require('os'),
  path = require('path');

const RAIZ = path.join(__dirname, '..');
const DADOS = process.env.ZELO_DADOS || path.join(process.env.APPDATA || path.join(os.homedir(), '.config'), 'Zelo');
const CONFIG = path.join(DADOS, 'config.json');

// Até a versão 0.4 tudo ficava na pasta do código. Copia o que faltar, sem apagar nem trocar nada.
function trazerDaVersaoAntiga(raiz = RAIZ, dados = DADOS) {
  fs.mkdirSync(dados, { recursive: true });
  const trazidos = [];
  for (const de of ['config.json', 'dados/corpo.json', 'dados/hoje.json', 'dados/historico.json']) {
    const origem = path.join(raiz, de),
      destino = path.join(dados, path.basename(de));
    if (!fs.existsSync(origem) || fs.existsSync(destino)) continue;
    fs.copyFileSync(origem, destino);
    trazidos.push(path.basename(de));
  }
  return trazidos;
}
// Em que porta o robô escuta. É para os programas de fora (avisar.js e mcp.js) o acharem.
function porta() {
  let p;
  try {
    p = JSON.parse(fs.readFileSync(CONFIG, 'utf8').replace(/^\uFEFF/, '')).porta;
  } catch {}
  return Number(process.env.ZELO_PORTA) || p || 4777;
}
module.exports = { RAIZ, DADOS, CONFIG, porta, trazerDaVersaoAntiga };
