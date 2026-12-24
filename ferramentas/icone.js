'use strict';
// npm run icone -> redesenha janela/icone.ico (16 a 256 px) a partir do robô de web/robo.js.
const { app, BrowserWindow } = require('electron');
const fs = require('fs'),
  path = require('path');
const RAIZ = path.join(__dirname, '..'),
  TAMANHOS = [16, 20, 24, 32, 40, 48, 64, 128, 256];

async function desenhar(tamanhos) {
  // roda dentro da página
  const div = document.createElement('div');
  new window.Robo(div);
  const svg = div.querySelector('svg');
  svg
    .querySelectorAll(
      '.z-arcos,.z-fechados,.z-bochechas,.z-sombra,.z-extras,.z-gorro,.z-note,.z-dormir,.z-touca,.z-neon,.z-testa,.z-sorvete,.z-controle,.z-cachecol,.z-flor,.z-pijama,.z-festa,.z-estrelinha,.z-comida,.z-soneca',
    )
    .forEach((e) => e.remove());
  const saida = [];
  for (const t of tamanhos) {
    // pequeno: mostra só o busto e engrossa a boca, para o rosto continuar legível
    svg.setAttribute('viewBox', t <= 32 ? '10 -60 380 380' : '-6 -18 412 412');
    svg.querySelector('.z-boca').setAttribute('stroke-width', t <= 32 ? 12 : 7);
    svg.setAttribute('width', t);
    svg.setAttribute('height', t);
    const img = new Image();
    img.src = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: t, height: t }),
      x = c.getContext('2d');
    x.drawImage(img, 0, 0, t, t);
    saida.push({ t, png: c.toDataURL('image/png').split(',')[1], rgba: Array.from(x.getImageData(0, 0, t, t).data) });
  }
  return saida;
}
function bmp({ t, rgba }) {
  // formato clássico do Windows: BGRA de baixo para cima + máscara
  const linha = Math.ceil(t / 32) * 4,
    b = Buffer.alloc(40 + t * t * 4 + linha * t);
  b.writeUInt32LE(40, 0);
  b.writeInt32LE(t, 4);
  b.writeInt32LE(t * 2, 8);
  b.writeUInt16LE(1, 12);
  b.writeUInt16LE(32, 14);
  b.writeUInt32LE(t * t * 4, 20);
  for (let y = 0; y < t; y++)
    for (let x = 0; x < t; x++) {
      const d = (y * t + x) * 4,
        p = 40 + ((t - 1 - y) * t + x) * 4;
      b[p] = rgba[d + 2];
      b[p + 1] = rgba[d + 1];
      b[p + 2] = rgba[d];
      b[p + 3] = rgba[d + 3];
      if (rgba[d + 3] < 128) b[40 + t * t * 4 + (t - 1 - y) * linha + (x >> 3)] |= 0x80 >> (x & 7);
    }
  return b;
}
app
  .whenReady()
  .then(async () => {
    const j = new BrowserWindow({ show: false });
    await j.loadURL('data:text/html,<meta charset=utf-8>');
    await j.webContents.executeJavaScript(fs.readFileSync(path.join(RAIZ, 'web', 'robo.js'), 'utf8') + ';0');
    const arte = await j.webContents.executeJavaScript(`(${desenhar})(${JSON.stringify(TAMANHOS)})`);
    const partes = arte.map((d) => (d.t === 256 ? Buffer.from(d.png, 'base64') : bmp(d)));
    const cab = Buffer.alloc(6 + 16 * arte.length);
    cab.writeUInt16LE(1, 2);
    cab.writeUInt16LE(arte.length, 4);
    let pos = cab.length;
    arte.forEach(({ t }, i) => {
      const o = 6 + 16 * i;
      cab[o] = cab[o + 1] = t % 256;
      cab.writeUInt16LE(1, o + 4);
      cab.writeUInt16LE(32, o + 6);
      cab.writeUInt32LE(partes[i].length, o + 8);
      cab.writeUInt32LE(pos, o + 12);
      pos += partes[i].length;
    });
    fs.writeFileSync(path.join(RAIZ, 'janela', 'icone.ico'), Buffer.concat([cab, ...partes]));
    fs.writeFileSync(path.join(RAIZ, 'janela', 'icone.png'), Buffer.from(arte.at(-1).png, 'base64'));
    app.quit();
  })
  .catch((e) => {
    console.error(e);
    app.exit(1);
  });
