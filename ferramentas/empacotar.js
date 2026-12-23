'use strict';
// npm run instalador -> gera instalador/Zelo-Instalador-<versão>.exe.
// Monta numa pasta temporária, para não encher a pasta do projeto (ou o OneDrive) com centenas de MB.
const fs = require('fs'),
  os = require('os'),
  path = require('path');
const { build, Platform } = require('electron-builder');
const RAIZ = path.join(__dirname, '..'),
  OBRA = path.join(os.tmpdir(), 'zelo-obra');
(async () => {
  fs.rmSync(OBRA, { recursive: true, force: true });
  const prontos = await build({
    projectDir: RAIZ,
    targets: Platform.WINDOWS.createTarget('nsis'),
    publish: 'never',
    config: { directories: { output: OBRA } },
  });
  const exe = prontos.find((f) => f.endsWith('.exe')),
    fim = path.join(RAIZ, 'instalador', path.basename(exe));
  fs.mkdirSync(path.dirname(fim), { recursive: true });
  fs.copyFileSync(exe, fim);
  console.log(`Pronto: ${fim}`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
