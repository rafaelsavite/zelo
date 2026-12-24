'use strict';
// Janela transparente que cobre o monitor onde o Zelo está. Ela não se move:
// quem anda é o robô dentro dela (web/solto.html), no ritmo do monitor.
// O clique atravessa tudo que não for o robô, a bola ou o balão.
const {
  app,
  BrowserWindow,
  Menu,
  Tray,
  clipboard,
  dialog,
  ipcMain,
  screen,
  session,
  shell,
  systemPreferences,
} = require('electron');
const fs = require('fs'),
  path = require('path'),
  net = require('net');

const { OPCOES: ROUPAS } = require('../web/calendario');
const PERGUNTA = require('./pergunta');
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
  conversando = false,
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
// Visita: vai até a janela em que a pessoa está, mesmo em outro monitor, e depois volta para o lugar dele.
let casa = null,
  tCasa;
function visitar() {
  const l = zelo.janelaEmFoco();
  if (casa || arrastando || !Array.isArray(l) || !(l[2] > 200 && l[3] > 200)) return;
  const d = screen.getDisplayMatching({ x: l[0], y: l[1], width: l[2], height: l[3] });
  casa = { tela: tela.id, px: corpo.px };
  const mudou = d.id !== tela.id;
  if (mudou) irPara(d);
  jan.webContents.send('comando', 'visita', l[0] + l[2] * 0.7 - areaDa(d).x, mudou);
  clearTimeout(tCasa);
  tCasa = setTimeout(voltarParaCasa, 25e3);
}
function voltarParaCasa() {
  if (!casa || jan.isDestroyed()) return;
  if (conversando) return void (tCasa = setTimeout(voltarParaCasa, 10e3));
  const d = screen.getAllDisplays().find((x) => x.id === casa.tela),
    mudou = d && d.id !== tela.id,
    x = casa.px - areaDa(d || tela).x;
  casa = null;
  if (mudou) irPara(d);
  jan.webContents.send('comando', 'visita', x, mudou);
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
    { label: 'Conversar', click: () => jan.webContents.send('comando', 'papo') },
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
    { label: 'Conectar ao Claude', click: abrirConexao },
    ...(process.platform === 'win32'
      ? [
          {
            label: 'Iniciar com o Windows',
            type: 'checkbox',
            checked: iniciaComWindows(),
            click: (i) => iniciarComWindows(i.checked),
          },
        ]
      : []),
    { label: 'Sobre o Zelo', click: abrirSobre },
    { type: 'separator' },
    { label: 'Fechar o Zelo', click: () => app.quit() },
  ]);
}
// Rodando pelo código, o programa é o Electron e a pasta do Zelo vai como argumento. O Electron já põe as aspas.
const INICIO = { path: process.execPath, args: app.isPackaged ? [] : [app.getAppPath()] };
// openAtLogin procura pelo appId, e nós gravamos com o nome "Zelo": por isso a busca na lista.
const iniciaComWindows = () => app.getLoginItemSettings(INICIO).launchItems.some((i) => i.name === 'Zelo' && i.enabled);
const iniciarComWindows = (sim) => app.setLoginItemSettings({ ...INICIO, openAtLogin: sim, name: 'Zelo' });
// Pergunta uma vez só. Ligar junto com o PC é decisão da pessoa, não do robô.
async function perguntarInicio() {
  if (process.platform !== 'win32' || process.env.ZELO_DADOS || corpo.perguntouInicio) return;
  corpo.perguntouInicio = true;
  guardar();
  if (iniciaComWindows()) return;
  const { response } = await dialog.showMessageBox({
    title: 'Zelo',
    icon: ICONE,
    message: 'Quer que eu acorde junto com o Windows?',
    detail: 'Dá para mudar depois: botão direito em mim > Iniciar com o Windows.',
    buttons: ['Sim', 'Agora não'],
    defaultId: 0,
    cancelId: 1,
    noLink: true,
  });
  if (response === 0) iniciarComWindows(true);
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
// O próprio Zelo.exe faz o papel do Node: quem instalou o Zelo não precisa ter o Node no PC.
const comandoClaude = () =>
  `claude mcp add --scope user zelo --env ELECTRON_RUN_AS_NODE=1 -- "${process.execPath}" "${path.join(app.getAppPath(), 'src', 'mcp.js')}"`;
let conexaoAberta = false;
// Só mostra e copia o comando. Quem mexe na configuração do Claude é a pessoa.
async function abrirConexao() {
  if (conexaoAberta) return;
  conexaoAberta = true;
  const pasta = path.join(DADOS, 'memoria');
  const { response } = await dialog.showMessageBox({
    title: 'Conectar ao Claude',
    icon: ICONE,
    message: 'O Zelo vira a memória do seu Claude Code',
    buttons: ['Copiar comando', 'Copiar pergunta para outra IA', 'Ver lembranças', 'Fechar'],
    defaultId: 0,
    cancelId: 3,
    noLink: true,
    detail: `1. Copie o comando e cole no PowerShell.\n2. Abra uma conversa nova no Claude Code e diga: "lembra que...".\n\nJá usa ChatGPT ou outra IA? Copie a pergunta, cole lá, revise a resposta e cole no Claude Code pedindo para guardar no Zelo.\n\nAs lembranças ficam neste PC. Quando o Claude consulta uma, ela entra na conversa e vai para a Anthropic, como tudo o que você escreve para ele. Não guarde senhas.\n\nPara desligar: claude mcp remove --scope user zelo`,
  });
  conexaoAberta = false;
  if (response === 0) clipboard.writeText(comandoClaude());
  if (response === 1) clipboard.writeText(PERGUNTA);
  if (response === 2) {
    fs.mkdirSync(pasta, { recursive: true });
    shell.openPath(pasta);
  }
}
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
      if (!Number.isFinite(x + y) || casa) return; // visita não muda o lugar dele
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
  // A janela só aceita teclado durante a conversa. Fora dela, clicar no robô nunca tira o foco do jogo.
  ipcMain.on('visitar', de(visitar));
  ipcMain.on(
    'papo',
    de((v) => {
      conversando = !!v;
      if (!v) jan.blur(); // antes de travar o foco: assim o teclado volta para o programa de antes
      jan.setFocusable(conversando);
      jan.setSkipTaskbar(true); // mudar o foco faria a janela aparecer na barra de tarefas
      jan.setAlwaysOnTop(corpo.naFrente, 'floating');
      if (v) jan.focus();
    }),
  );
  ipcMain.on(
    'arrastar',
    de((v) => {
      arrastando = v;
      if (v) casa = null; // você o pegou: fica onde você soltar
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

  setTimeout(perguntarInicio, 6000);
  bandeja = new Tray(ICONE);
  bandeja.setToolTip('Zelo');
  bandeja.on('click', () => bandeja.popUpContextMenu(menu()));
  bandeja.on('right-click', () => bandeja.popUpContextMenu(menu()));
});
