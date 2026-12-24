'use strict';
const { contextBridge, ipcRenderer: ipc } = require('electron');
const ouvir = (canal) => (f) => ipc.on(canal, (_, ...a) => f(...a));
contextBridge.exposeInMainWorld('zelo', {
  corpo: () => ipc.invoke('corpo'),
  lugar: (x, y) => ipc.send('lugar', +x, +y),
  fala: (t) => ipc.send('fala', String(t)),
  cutucar: (n) => ipc.send('cutucar', +n),
  temBola: (v) => ipc.send('temBola', !!v),
  tocavel: (v) => ipc.send('tocavel', !!v),
  arrastar: (v) => ipc.send('arrastar', !!v),
  fps: (n) => ipc.send('fps', +n),
  visitar: () => ipc.send('visitar'),
  papo: (v) => ipc.send('papo', !!v),
  menu: () => ipc.send('menu'),
  aoCursor: ouvir('cursor'),
  aoDeslocar: ouvir('deslocar'),
  aoCorpo: ouvir('corpo'),
  aoComando: ouvir('comando'),
});
