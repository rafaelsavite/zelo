'use strict';
const t = require('node:test'),
  a = require('node:assert'),
  fs = require('fs'),
  os = require('os'),
  path = require('path');
const { spawn } = require('child_process');
const { Memoria } = require('../src/memoria');
const { Cerebro } = require('../src/cerebro');
const R = path.join(__dirname, '..'),
  le = (f) => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const pasta = (x) => {
  const p = fs.mkdtempSync(path.join(os.tmpdir(), 'zelo-'));
  x.after(() => fs.rmSync(p, { recursive: true, force: true }));
  return p;
};

t.test('memória: guarda, acha sem acento, separa por projeto e esquece', (x) => {
  const m = new Memoria(path.join(pasta(x), 'memoria'));
  a.deepEqual(m.buscar('nada'), []);
  const cafe = m.guardar('Prefere reunião de manhã', '', 1700000000000);
  m.guardar('A cor do site é roxa', 'Loja', 1700000001000);
  a.equal(m.buscar('REUNIAO')[0].id, cafe.id);
  a.equal(m.buscar('')[0].projeto, 'Loja'); // sem busca, a mais nova
  a.equal(m.buscar('', { projeto: 'loja' }).length, 1);
  a.ok(m.guardar('prefere reuniao de manha').repetida);
  a.equal(m.todas().length, 2);
  a.equal(m.esquecer(cafe.id), true);
  a.equal(m.esquecer(cafe.id), false);
  a.throws(() => m.guardar('  '));
  a.throws(() => m.guardar('x'.repeat(2001)));
});
t.test('memória: id estranho não apaga arquivo de fora, e arquivo estragado não derruba o resto', (x) => {
  const p = pasta(x),
    m = new Memoria(path.join(p, 'memoria'));
  fs.writeFileSync(path.join(p, 'config.json'), '{}');
  m.guardar('fica');
  fs.writeFileSync(path.join(p, 'memoria', '1700000000000-aaaaaaaa.json'), '{quebrado');
  a.equal(m.esquecer('../config'), false);
  a.equal(m.esquecer(undefined), false);
  a.ok(fs.existsSync(path.join(p, 'config.json')));
  a.equal(m.todas().length, 1);
});
t.test('ponte: o Claude conecta, guarda e outra conversa lembra, com o robô fechado', async (x) => {
  const p = pasta(x);
  const conversa = async (...msgs) => {
    const f = spawn(process.execPath, [path.join(R, 'src/mcp.js')], { env: { ...process.env, ZELO_DADOS: p, ZELO_PORTA: '1' } });
    let s = '';
    f.stdout.setEncoding('utf8').on('data', (d) => (s += d));
    f.stdin.end(msgs.map((m) => (typeof m === 'string' ? m : JSON.stringify({ jsonrpc: '2.0', ...m }))).join('\n') + '\n');
    await new Promise((ok) => f.on('close', ok));
    const l = s.trim().split('\n').map(JSON.parse);
    return (id) => l.find((r) => r.id === id);
  };
  const usar = (id, name, args) => ({ id, method: 'tools/call', params: { name, arguments: args } });
  const um = await conversa(
    { id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } },
    { method: 'notifications/initialized' },
    { id: 2, method: 'tools/list' },
    usar(3, 'lembrar', { texto: 'O prazo é sexta-feira', projeto: 'TCC' }),
    usar(4, 'falar', { texto: 'oi' }),
    usar(5, 'lembrar', {}),
    usar(6, 'formatar_pc', {}),
    'isto não é JSON',
  );
  a.equal(um(1).result.protocolVersion, '2025-03-26');
  a.deepEqual(
    um(2).result.tools.map((f) => f.name),
    ['lembrar', 'buscar_memoria', 'esquecer', 'falar'],
  );
  a.match(um(3).result.content[0].text, /Guardado/);
  a.match(um(4).result.content[0].text, /fechado/);
  a.equal(um(5).result.isError, true);
  a.equal(um(6).error.code, -32602);
  a.equal(um(null).error.code, -32700);
  const dois = await conversa(usar(1, 'buscar_memoria', { busca: 'prazo' }));
  a.match(dois(1).result.content[0].text, /sexta-feira/);
});
t.test('ele comemora quando guarda algo, mas não a cada lembrança', () => {
  const falas = { fofo: le('falas/fofo.json'), debochado: le('falas/debochado.json') };
  for (const personalidade of ['fofo', 'debochado']) {
    let agora = new Date(2026, 11, 23, 14).getTime();
    const c = new Cerebro({ config: { ...le('config.exemplo.json'), personalidade, rotina: { ativo: false } }, falas, agora });
    c.lembrou(agora);
    a.equal(c.fala?.gesto, 'pular');
    c.fala = null;
    c.lembrou((agora += 60e3));
    a.equal(c.fala, null);
    c.lembrou((agora += 11 * 60e3));
    a.ok(c.fala);
  }
});
