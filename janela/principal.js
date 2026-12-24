'use strict';
// Janela transparente que cobre o monitor onde o Zelo está. Ela não se move:
// quem anda é o robô dentro dela (web/solto.html), no ritmo do monitor.
// O clique atravessa tudo que não for o robô, a bola ou o balão.
const { app, BrowserWindow, Menu, Tray, dialog, ipcMain, screen, session, shell, systemPreferences } = require('electron');
const fs = require('fs'),
  path = require('path'),
  net = require('net');

const { OPCOES: ROUPAS } = require('../web/calendario');
const { DADOS, CONFIG, trazerDaVersaoAntiga } = require('../src/pastas');

app.setAppUserModelId('br.zelo.robo'); // o mesmo appId do instalador: junta janela, atalho e ícone na barra
trazerDaVersaoAntiga();
app.setPath('userData', path.join(DADOS, 'electron')); // antes da trava: é ela que diz se já tem um Zelo aberto
if (!app.requestSingleInstanceLock()) {
  app.quit();
  return;
} // o que já está aberto acena (second-instance)
process.env.ZELO_SEM_JANELA = '1';
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('host-rules', 'MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'); // a janela só fala com este PC
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
const ARQ = path.join(DADOS, 'corpo.json'),
  ICONE = path.join(__dirname, 'icone.ico');

const TAMANHOS = { Pequeno: 170, Médio: 240, Grande: 340 };
const novato = !fs.existsSync(ARQ);
let corpo = { tam: 240, naFrente: true, energia: 'normal', gravidade: true, visual: 'dev', roupa: 'auto' }; // px, py: ponto do chão, na área de trabalho inteira
try {
  corpo = { ...corpo, ...JSON.parse(fs.readFileSync(ARQ, 'utf8')) };
} catch {}
const guardar = () => {
  try {
    fs.writeFileSync(ARQ, JSON.stringify(corpo));
  } catch {}
};

let jan,
  ajustes,
  bandeja,
  zelo,
  tela,
  temBola = false,
  arrastando = false,
  fps = 0;
// Espaço útil do monitor, sem a barra de tarefas.
const areaDa = (d) => {
  const a = d.workArea;
  return { x: a.x, y: a.y, width: a.width, height: a.height - (a.height === d.bounds.height ? 1 : 0) };
}; // nunca "tela cheia"
// O monitor onde ele estava; na primeira vez, o segundo monitor.
function escolherTela() {
  const { px, py } = corpo,
    todas = screen.getAllDisplays();
  const d =
    px != null && todas.find(({ workArea: a }) => px > a.x && px < a.x + a.width && py > a.y + 60 && py <= a.y + a.height + 40);
  if (d) return d;
  const p = screen.getPrimaryDisplay(),
    o = todas.find((x) => x.id !== p.id) || p,
    a = areaDa(o); // segundo monitor
  corpo.px = a.x + a.width - corpo.tam * 0.7;
  corpo.py = a.y + a.height;
  return o;
}
// Leva a janela para outro monitor sem o robô pular de lugar na tela.
function irPara(d) {
  const de = areaDa(tela),
    para = areaDa(d);
  tela = d;
  jan.setBounds(para);
  jan.webContents.send('deslocar', de.x - para.x, de.y - para.y);
}
const partes = () => ({ tam: corpo.tam, energia: corpo.energia, gravidade: corpo.gravidade, roupa: corpo.roupa });
// Muda uma opção do corpo, salva e avisa a página.
const mudar = (o) => {
  Object.assign(corpo, o);
  guardar();
  jan.webContents.send('corpo', partes());
};

// Menu do botão direito e do ícone perto do relógio.
function menu() {
  const h = zelo.cerebro.estado().hoje,
    t = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`);
  return Menu.buildFromTemplate([
    { label: `Hoje: ${t(h.jogoMin)} de jogo, ${t(h.estudoMin)} de estudo`, enabled: false },
    {
      label: fps
        ? `Fluidez: ${fps} quadros por segundo (monitor: ${Math.round(tela.displayFrequency) || '?'} Hz)`
        : 'Fluidez: parado, economizando',
      enabled: false,
    },
    { type: 'separator' },
    {
      label: temBola ? 'Guardar a bola' : 'Jogar bola',
      click: () => jan.webContents.send('comando', temBola ? 'guardar' : 'bola'),
    },
    {
      label: 'Energia',
      submenu: [
        ['quietinho', 'Quietinho (não anda)'],
        ['normal', 'Normal'],
        ['sapeca', 'Sapeca'],
      ].map(([k, label]) => ({ label, type: 'radio', checked: corpo.energia === k, click: () => mudar({ energia: k }) })),
    },
    {
      label: 'Cair no chão quando eu soltar',
      type: 'checkbox',
      checked: corpo.gravidade,
      click: (i) => mudar({ gravidade: i.checked }),
    },
    {
      label: 'Visual',
      submenu: [
        ['dev', 'Dev (moletom e fone)'],
        ['classico', 'Clássico'],
      ].map(([k, label]) => ({
        label,
        type: 'radio',
        checked: corpo.visual === k,
        click: () => {
          corpo.visual = k;
          guardar();
          abrirPagina();
        },
      })),
    },
    {
      label: 'Roupinha',
      enabled: corpo.visual !== 'classico',
      submenu: Object.entries(ROUPAS).map(([k, label]) => ({
        label: k === 'auto' ? 'Automática (pela data)' : label,
        type: 'radio',
        checked: corpo.roupa === k,
        click: () => mudar({ roupa: k }),
      })),
    },
    {
      label: 'Tamanho',
      submenu: Object.entries(TAMANHOS).map(([label, tam]) => ({
        label,
        type: 'radio',
        checked: corpo.tam === tam,
        click: () => mudar({ tam }),
      })),
    },
    {
      label: 'Sempre na frente',
      type: 'checkbox',
      checked: corpo.naFrente,
      click: (i) => {
        corpo.naFrente = i.checked;
        guardar();
        jan.setAlwaysOnTop(corpo.naFrente, 'floating');
      },
    },
    { label: 'Voltar para o canto', click: () => jan.webContents.send('comando', 'canto') },
    { label: 'Ajustes', click: abrirAjustes },
    // só no Zelo instalado: rodando pelo código, o Windows abriria um Electron vazio
    ...(app.isPackaged && process.platform === 'win32'
      ? [
          {
            label: 'Iniciar com o Windows',
            type: 'checkbox',
            checked: app.getLoginItemSettings().executableWillLaunchAtLogin,
            click: (i) => app.setLoginItemSettings({ openAtLogin: i.checked, name: 'Zelo' }),
          },
        ]
      : []),
    { label: 'Sobre o Zelo', click: abrirSobre },
    { type: 'separator' },
    { label: 'Fechar o Zelo', click: () => app.quit() },
  ]);
}
function abrirAjustes() {
  if (ajustes) return ajustes.focus();
  ajustes = new BrowserWindow({
    width: 400,
    height: 720,
    resizable: false,
    autoHideMenuBar: true,
    title: 'Ajustes do Zelo',
    icon: ICONE,
    backgroundColor: '#FFF4DC',
    webPreferences: { spellcheck: false },
  });
  ajustes.loadURL(`http://127.0.0.1:${zelo.PORTA}/?ajustes`);
  ajustes.on('closed', () => {
    ajustes = null;
  });
}
const abrirPagina = () => {
  temBola = arrastando = false;
  jan.loadURL(`http://127.0.0.1:${zelo.PORTA}/solto?visual=${corpo.visual === 'classico' ? 'classico' : 'dev'}`);
};
let sobreAberto = false;
async function abrirSobre() {
  if (sobreAberto) return;
  sobreAberto = true;
  const { response } = await dialog.showMessageBox({
    title: 'Sobre o Zelo',
    icon: ICONE,
    message: `Zelo ${app.getVersion()}`,
    buttons: ['Fechar', 'Abrir pasta dos dados'],
    defaultId: 0,
    cancelId: 0,
    noLink: true,
    detail: `Um robozinho que mora no seu monitor.\n\nSeus dados ficam só neste PC, em:\n${DADOS}\n\nCódigo aberto, licença MIT.\nElectron ${process.versions.electron}`,
  });
  sobreAberto = false;
  if (response === 1) shell.openPath(DADOS);
}
// A porta está livre, ou já tem alguém nela?
const livre = (porta) =>
  new Promise((ok) => {
    const s = net.connect(porta, '127.0.0.1');
    s.on('connect', () => {
      s.destroy();
      ok(false);
    });
    s.on('error', () => ok(true));
  });

app.on('second-instance', () => {
  // abriram de novo: ele mostra onde está
  if (!jan || jan.isDestroyed()) return;
  jan.webContents.send('comando', 'oi');
  zelo.cerebro.brincadeira(Date.now(), 'chamado');
});
app.on('window-all-closed', () => app.quit());
app.on('will-quit', (e) => {
  if (zelo) {
    e.preventDefault();
    zelo.encerrar();
  }
});
app.whenReady().then(async () => {
  session.defaultSession.setSpellCheckerEnabled(false); // senão baixa dicionário da internet
  let porta = 4777;
  try {
    porta = JSON.parse(fs.readFileSync(CONFIG, 'utf8')).porta || porta;
  } catch {}
  if (!(await livre(Number(process.env.ZELO_PORTA) || porta))) {
    dialog.showErrorBox('Zelo', 'Já tem um Zelo aberto. Feche ele, espere uns 10 segundos e abra de novo.');
    return app.exit(1);
  }
  zelo = require('../src/servidor');
  if (novato && systemPreferences.getAnimationSettings().prefersReducedMotion) corpo.energia = 'quietinho';
  tela = escolherTela();
  jan = new BrowserWindow({
    ...areaDa(tela),
    transparent: true,
    frame: false,
    hasShadow: false,
    resizable: false,
    movable: false,
    maximizable: false,
    fullscreenable: false,
    ...(process.platform === 'win32' ? { type: 'toolbar' } : {}), // fora do Alt+Tab, e o navegador atrás não acha que está coberto
    skipTaskbar: true,
    focusable: false, // não rouba o foco do jogo quando você clica nele
    show: false,
    title: 'Zelo',
    webPreferences: { preload: path.join(__dirname, 'ponte.js'), backgroundThrottling: false, spellcheck: false },
  });
  jan.setAlwaysOnTop(corpo.naFrente, 'floating');
  jan.setIgnoreMouseEvents(true);

  const de =
    (f) =>
    (e, ...a) => {
      if (e.sender === jan.webContents) f(...a);
    };
  ipcMain.handle('corpo', () => {
    const a = areaDa(tela);
    return { ...partes(), x: corpo.px - a.x, y: corpo.py - a.y };
  });
  ipcMain.on(
    'lugar',
    de((x, y) => {
      if (!Number.isFinite(x + y)) return;
      const a = areaDa(tela);
      corpo.px = Math.round(a.x + x);
      corpo.py = Math.round(a.y + y);
      guardar();
    }),
  );
  ipcMain.on(
    'fala',
    de((t) => {
      if (['brincar', 'arremesso'].includes(t)) zelo.cerebro.brincadeira(Date.now(), t);
    }),
  );
  ipcMain.on(
    'cutucar',
    de((n) => zelo.cerebro.cutucar(Date.now(), Math.trunc(n))),
  );
  ipcMain.on(
    'temBola',
    de((v) => {
      temBola = v;
    }),
  );
  ipcMain.on(
    'tocavel',
    de((v) => jan.setIgnoreMouseEvents(!v)),
  );
  ipcMain.on(
    'arrastar',
    de((v) => {
      arrastando = v;
    }),
  );
  ipcMain.on(
    'fps',
    de((n) => {
      fps = n;
    }),
  );
  ipcMain.on(
    'menu',
    de(() => menu().popup({ window: jan })),
  );

  jan.webContents.on('did-fail-load', () => setTimeout(abrirPagina, 500));
  jan.webContents.on('will-navigate', (e) => e.preventDefault());
  jan.once('ready-to-show', () => jan.showInactive());
  abrirPagina();

  const telaMudou = () => irPara(screen.getAllDisplays().find((d) => d.id === tela.id) || screen.getPrimaryDisplay());
  for (const n of ['display-metrics-changed', 'display-removed']) screen.on(n, telaMudou);

  let ux, uy;
  setInterval(() => {
    // só para saber onde está o mouse; o movimento não depende disto
    if (jan.isDestroyed()) return;
    const c = screen.getCursorScreenPoint();
    if (arrastando) {
      const d = screen.getDisplayNearestPoint(c);
      if (d.id !== tela.id) irPara(d);
    }
    const a = areaDa(tela),
      x = c.x - a.x,
      y = c.y - a.y;
    if (x !== ux || y !== uy) {
      ux = x;
      uy = y;
      jan.webContents.send('cursor', x, y);
    }
  }, 33);

  bandeja = new Tray(ICONE);
  bandeja.setToolTip('Zelo');
  bandeja.on('click', () => bandeja.popUpContextMenu(menu()));
  bandeja.on('right-click', () => bandeja.popUpContextMenu(menu()));
});
