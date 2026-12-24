'use strict';
const fs = require('fs'),
  path = require('path'),
  http = require('http');
const { spawn } = require('child_process');
const { Cerebro, diaDe, minutos } = require('./cerebro');
const { Conversa } = require('./conversa');
const { Partida } = require('./sensores/lol');
const { RAIZ, DADOS, CONFIG: ARQ, trazerDaVersaoAntiga } = require('./pastas');

// Lê JSON sem quebrar se o arquivo faltar ou estiver com erro; grava em duas etapas para nunca deixar arquivo pela metade.
const ler = (f, padrao) => {
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return padrao;
  }
};
const gravar = (f, o) => {
  fs.writeFileSync(f + '.tmp', JSON.stringify(o, null, 2));
  fs.renameSync(f + '.tmp', f);
};
trazerDaVersaoAntiga();

const exemplo = ler(path.join(RAIZ, 'config.exemplo.json'));
if (!fs.existsSync(ARQ)) gravar(ARQ, exemplo);
// Ajustes da pessoa por cima dos padrões do config.exemplo.json.
function carregar() {
  const c = ler(ARQ, null);
  if (!c) {
    console.log('config.json com erro de escrita: mantendo os ajustes anteriores.');
    return null;
  }
  return { ...exemplo, ...c, estudo: { ...exemplo.estudo, ...c.estudo }, rotina: { ...exemplo.rotina, ...c.rotina } };
}
const falas = Object.fromEntries(
  fs
    .readdirSync(path.join(RAIZ, 'falas'))
    .filter((f) => f.endsWith('.json'))
    .map((f) => [f.slice(0, -5), ler(path.join(RAIZ, 'falas', f), {})]),
);
const HIST = path.join(DADOS, 'historico.json'),
  historico = ler(HIST, []);
// Guarda o resumo de um dia no histórico, uma vez só.
function arquivar(d) {
  if (historico.some((h) => h.dia === d.dia)) return;
  historico.push({
    dia: d.dia,
    jogoMin: Math.round(d.jogo / 60),
    estudoMin: Math.round(d.estudo / 60),
    ativoMin: Math.round(d.ativo / 60),
    estudou: d.estudou,
  });
  gravar(HIST, historico);
}
const salvo = ler(path.join(DADOS, 'hoje.json'));
if (salvo?.dia && salvo.dia !== diaDe(Date.now())) arquivar(salvo); // o PC foi desligado antes de o dia virar
const cerebro = new Cerebro({ config: carregar() || exemplo, falas, salvo, historico });
fs.watchFile(ARQ, { interval: 1500 }, () => {
  const c = carregar();
  if (c) {
    cerebro.config = c;
    cerebro.avisarMudanca();
  }
});

const salvar = () => gravar(path.join(DADOS, 'hoje.json'), cerebro.dia);
cerebro.aoVirarDia = arquivar;

// ---- corpo: qualquer coisa que escute /api/eventos (hoje a janela, amanhã um ESP32)
const corpos = new Set();
let jaTeveCorpo = false,
  sair = null;
const mandar = (ev, d) => {
  for (const r of corpos) r.write(`event: ${ev}\ndata: ${JSON.stringify(d)}\n\n`);
};
cerebro.aoMudar((e) => mandar('estado', e));

const PORTA = Number(process.env.ZELO_PORTA) || cerebro.config.porta;
const WEB = {
  '/': ['index.html', 'text/html'],
  '/robo.js': ['robo.js', 'text/javascript'],
  '/solto': ['solto.html', 'text/html'],
  '/vida.js': ['../janela/vida.js', 'text/javascript'],
  '/calendario.js': ['calendario.js', 'text/javascript'],
  '/baloo2.woff2': ['fontes/baloo2.woff2', 'font/woff2'],
};
const conversa = new Conversa();
const servidor = http.createServer((q, r) => {
  const locais = [`127.0.0.1:${PORTA}`, `localhost:${PORTA}`];
  const json = (c, o) => {
    r.writeHead(c, { 'content-type': 'application/json; charset=utf-8' });
    r.end(JSON.stringify(o));
  };
  // Só este PC, e nenhum site aberto no navegador consegue conversar com o robô.
  if (!locais.includes(q.headers.host)) return json(403, { erro: 'somente local' });
  if (q.headers.origin && !locais.some((l) => q.headers.origin === `http://${l}`)) return json(403, { erro: 'origem' });
  const rota = q.url.split('?')[0];
  if (q.method === 'GET') {
    if (WEB[rota]) {
      r.writeHead(200, {
        'content-type': WEB[rota][1] + (WEB[rota][1].startsWith('text/') ? '; charset=utf-8' : ''),
        'cache-control': 'no-store',
        'x-frame-options': 'DENY',
      });
      return r.end(fs.readFileSync(path.join(RAIZ, 'web', WEB[rota][0])));
    }
    if (rota === '/api/estado') return json(200, cerebro.estado());
    if (rota === '/api/eventos') {
      r.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
      corpos.add(r);
      jaTeveCorpo = true;
      clearTimeout(sair);
      r.write(`event: estado\ndata: ${JSON.stringify(cerebro.estado())}\n\n`);
      return q.on('close', () => {
        corpos.delete(r);
        if (!corpos.size && cerebro.config.fecharComJanela) {
          clearTimeout(sair);
          sair = setTimeout(encerrar, 8000);
        }
      });
    }
    return json(404, { erro: 'nada aqui' });
  }
  if (q.method !== 'POST' || !/^application\/json/.test(q.headers['content-type'] || ''))
    return json(405, { erro: 'use POST com JSON' });
  let t = '';
  q.setEncoding('utf8');
  q.on('data', (d) => {
    t += d;
    if (t.length > 8192) q.destroy();
  });
  q.on('end', () => {
    let b;
    try {
      b = JSON.parse(t || '{}');
    } catch {
      return json(400, { erro: 'JSON inválido' });
    }
    if (!b || typeof b !== 'object') return json(400, { erro: 'JSON inválido' });
    const agora = Date.now();
    if (rota === '/api/carinho') cerebro.carinho(agora);
    else if (rota === '/api/papo') cerebro.papear(agora, b.aberto === true);
    else if (rota === '/api/lembrou') cerebro.lembrou(agora);
    else if (rota === '/api/resposta') cerebro.responder(agora, b.valor);
    else if (rota === '/api/aviso') {
      if (typeof b.texto !== 'string' || !b.texto.trim()) return json(400, { erro: 'falta "texto"' });
      cerebro.avisar(agora, b.texto.trim(), typeof b.humor === 'string' ? b.humor : 'surpreso');
    } else if (rota === '/api/conversa') {
      const texto = typeof b.texto === 'string' ? b.texto.trim().slice(0, 1500) : '';
      if (!texto) return json(400, { erro: 'Escreva alguma coisa primeiro.' });
      cerebro.papear(agora, true);
      return conversa.mandar(texto, cerebro.config).then(
        (resposta) => json(200, { resposta }),
        (e) => json(503, { erro: e.message }),
      );
    } else if (rota === '/api/ajustes') {
      const c = ler(ARQ, null);
      if (!c) return json(409, { erro: 'config.json com erro' });
      if (typeof b.nome === 'string') c.nome = b.nome.slice(0, 40);
      if (falas[b.personalidade]) c.personalidade = b.personalidade;
      if (typeof b.som === 'boolean') c.som = b.som;
      if (typeof b.reagir === 'boolean') c.reagir = b.reagir;
      if (typeof b.rotina === 'boolean') c.rotina = { ...c.rotina, ativo: b.rotina };
      for (const k of ['acordar', 'dormir']) if (minutos(b[k]) >= 0) c.rotina = { ...c.rotina, [k]: b[k] };
      if (b.metaMin >= 5 && b.metaMin <= 720) c.estudo = { ...c.estudo, metaMin: Number(b.metaMin) };
      if (b.maxFalasPorDia >= 0 && b.maxFalasPorDia <= 40) c.maxFalasPorDia = Number(b.maxFalasPorDia);
      gravar(ARQ, c);
      cerebro.config = carregar();
      cerebro.avisarMudanca();
    } else return json(404, { erro: 'nada aqui' });
    json(200, { ok: true });
  });
});
const URL_ZELO = `http://127.0.0.1:${PORTA}/`;
servidor.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.log('O Zelo já está rodando. Abrindo a janela.');
    abrirJanela([]);
    setTimeout(() => process.exit(0), 1500);
  } else throw e;
});

// ---- sensores
// instalado, o código fica dentro de app.asar; o PowerShell só abre arquivo de verdade
const SENSOR = path.join(__dirname, 'sensores', 'windows.ps1').replace(/app\.asar(?=[\\/])/, 'app.asar.unpacked');
let visto = { processo: '', titulo: '', ociosoSeg: 0 },
  sensor = null;
// Liga o PowerShell que conta qual janela está em foco. Se ele cair, volta em 10 segundos.
function abrirSensor(aoVerTelas) {
  if (process.platform !== 'win32') {
    console.log('Sensor de janela só existe para Windows por enquanto; o resto funciona.');
    return aoVerTelas([]);
  }
  sensor = spawn(
    'powershell.exe',
    [
      '-NoProfile',
      '-ExecutionPolicy',
      'Bypass',
      '-File',
      SENSOR,
      '-PaiPid',
      String(process.pid),
      ...(process.env.ZELO_SEM_JANELA ? ['-SemCursor'] : []),
    ],
    { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] },
  );
  let resto = '';
  sensor.stdout.setEncoding('utf8');
  sensor.stdout.on('data', (d) => {
    const linhas = (resto + d).split(/\r?\n/);
    resto = linhas.pop();
    for (const l of linhas) {
      let m;
      try {
        m = JSON.parse(l);
      } catch {
        continue;
      }
      if (m.tipo === 'cursor') mandar('cursor', { x: m.x, y: m.y });
      else if (m.tipo === 'janela') visto = m;
      else if (m.tipo === 'telas') aoVerTelas([].concat(m.telas || []));
    }
  });
  sensor.on('error', () => {
    console.log('Não consegui abrir o sensor do Windows (PowerShell).');
    aoVerTelas([]);
  });
  sensor.on('exit', () => {
    if (!saindo) {
      visto = { processo: '', titulo: '', ociosoSeg: 0 };
      console.log('O sensor caiu; tentando de novo em 10 s.');
      setTimeout(() => abrirSensor(() => {}), 10000);
    }
  });
}

// Modo navegador (npm run navegador): abre o Edge ou o Chrome sem barra. No Electron, não faz nada.
function abrirJanela(telas) {
  if (process.env.ZELO_SEM_JANELA) return;
  const perfil = path.join(DADOS, 'janela'),
    primeira = !fs.existsSync(perfil);
  const args = [
    `--app=${URL_ZELO}`,
    `--user-data-dir=${perfil}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--autoplay-policy=no-user-gesture-required',
  ];
  if (primeira) {
    args.push('--window-size=460,560');
    const outra = telas.find((t) => !t.principal); // segundo monitor
    if (outra) args.push(`--window-position=${outra.x + outra.l - 480},${outra.y + outra.a - 580}`);
  }
  const e = process.env,
    bases = [e['ProgramFiles(x86)'], e.ProgramFiles, e.LOCALAPPDATA].filter(Boolean);
  const nav = ['Microsoft\\Edge\\Application\\msedge.exe', 'Google\\Chrome\\Application\\chrome.exe']
    .flatMap((n) => bases.map((b) => path.join(b, n)))
    .find((p) => fs.existsSync(p));
  if (nav) spawn(nav, args, { detached: true, stdio: 'ignore' }).unref();
  else console.log(`Abra no navegador: ${URL_ZELO}`);
}

// Rodando pelo código, ele percebe quando mexem nele. O Windows avisa só na mudança; ninguém fica vasculhando a pasta.
const PARTES = {
  'cerebro.js': 'cerebro',
  'robo.js': 'cara',
  'calendario.js': 'cara',
  'vida.js': 'pernas',
  'memoria.js': 'memoria',
  'mcp.js': 'memoria',
  'conversa.js': 'boca',
};
function vigiarCodigo() {
  if (RAIZ.includes('app.asar')) return; // instalado, o código não muda
  for (const pasta of ['src', 'web', 'janela', 'falas']) {
    try {
      fs.watch(path.join(RAIZ, pasta), (_, nome) => {
        if (!/\.(js|html|json)$/.test(nome || '')) return;
        // o OneDrive também mexe nos arquivos ao sincronizar: só vale se o conteúdo acabou de ser gravado
        fs.stat(path.join(RAIZ, pasta, nome), (e, a) => {
          if (!e && Date.now() - a.mtimeMs < 10e3) cerebro.mexeram(Date.now(), pasta === 'falas' ? 'boca' : PARTES[nome] || '');
        });
      }).on('error', () => {});
    } catch {}
  }
}

let saindo = false;
// Salva o dia, desliga o sensor e sai.
function encerrar() {
  if (saindo) return;
  saindo = true;
  try {
    salvar();
  } catch {}
  sensor?.kill();
  process.exit(0);
}
process.on('SIGINT', encerrar);
process.on('SIGTERM', encerrar);

servidor.listen(PORTA, '127.0.0.1', () => {
  console.log(`Zelo acordado em ${URL_ZELO}`);
  let abriu = false;
  const abrir = (t) => {
    if (!abriu) {
      abriu = true;
      abrirJanela(t);
    }
  };
  abrirSensor(abrir);
  vigiarCodigo();
  setTimeout(() => abrir([]), 8000);
  new Partida((ev) => cerebro.partida(Date.now(), ev)).iniciar();
  let ultimo = Date.now();
  setInterval(() => {
    const a = Date.now();
    cerebro.tick(a, visto, (a - ultimo) / 1000);
    ultimo = a;
  }, 2000);
  setInterval(() => {
    try {
      salvar();
    } catch {}
    mandar('estado', cerebro.estado());
  }, 30000);
});

module.exports = { cerebro, encerrar, PORTA, janelaEmFoco: () => visto.lugar };
