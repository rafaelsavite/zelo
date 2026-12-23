'use strict';
const t = require('node:test'),
  a = require('node:assert'),
  fs = require('fs'),
  os = require('os'),
  path = require('path');
const { trazerDaVersaoAntiga } = require('../src/pastas');
t.test('traz os dados da versão antiga uma vez só, sem trocar o que já existe', () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'zelo-')),
    raiz = path.join(base, 'velho'),
    dados = path.join(base, 'novo');
  try {
    fs.mkdirSync(path.join(raiz, 'dados'), { recursive: true });
    fs.writeFileSync(path.join(raiz, 'config.json'), 'velho');
    fs.writeFileSync(path.join(raiz, 'dados', 'corpo.json'), 'corpo');
    a.deepEqual(trazerDaVersaoAntiga(raiz, dados), ['config.json', 'corpo.json']);
    fs.writeFileSync(path.join(dados, 'config.json'), 'novo');
    a.deepEqual(trazerDaVersaoAntiga(raiz, dados), []);
    a.equal(fs.readFileSync(path.join(dados, 'config.json'), 'utf8'), 'novo');
    a.equal(fs.readFileSync(path.join(raiz, 'config.json'), 'utf8'), 'velho');
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});
