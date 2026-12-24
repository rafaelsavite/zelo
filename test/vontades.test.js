'use strict';
const t = require('node:test'),
  a = require('node:assert'),
  { EventEmitter } = require('events'),
  fs = require('fs'),
  os = require('os'),
  path = require('path');
const { Vida } = require('../janela/vida');
const { Cerebro } = require('../src/cerebro');
const { Conversa } = require('../src/conversa');
const area = { x: 0, y: 0, width: 1920, height: 1040 };
function novo(o = {}) {
  let s = 7;
  const ev = [];
  const v = new Vida({
    x: 900,
    y: 1040,
    tam: 200,
    rnd: () => (s = (s * 16807) % 2147483647) / 2147483647,
    evento: (...e) => ev.push(e),
    ...o,
  });
  const passar = (seg, amb = {}) => {
    for (let i = 0; i < seg * 20; i++) v.tick(0.05, { area, mouse: { x: 300, y: 500 }, ...amb });
  };
  return { v, ev, passar, fez: (n) => ev.some((e) => e[0] === 'anim' && e[1] === n) };
}
t.test('entediado, busca a bola sozinho; com atenção, não', () => {
  const so = novo();
  so.passar(30 * 60);
  a.ok(so.ev.some((e) => e[0] === 'bola' && e[1]));
  const mimado = novo();
  for (let i = 0; i < 30; i++) {
    mimado.passar(60);
    mimado.v.atencao();
  }
  a.ok(!mimado.ev.some((e) => e[0] === 'bola'));
});
t.test('com saudade, vai até o mouse e acena', () => {
  const z = novo();
  z.v.saudade = 1;
  z.v.espera = 0;
  z.passar(0.1);
  a.equal(z.v.destino.x, 300);
  z.passar(15);
  a.ok(z.fez('acenar'));
  a.ok(z.v.saudade < 1);
});
t.test('sem ninguém no PC, não sente tédio nem saudade', () => {
  const z = novo();
  z.passar(3600, { conta: false });
  a.equal(z.v.tedio + z.v.saudade, 0);
});
t.test('cansado, anda devagar, senta, recupera o fôlego e deixa a página descansar', () => {
  const anda = (folego) => {
    const z = novo();
    z.v.folego = folego;
    z.v.ir(1500, 'andar');
    z.passar(2);
    return z.v.x - 900;
  };
  a.ok(anda(0.1) < anda(1) * 0.8);
  const z = novo();
  z.v.folego = 0.1;
  z.v.gesto('sentar');
  a.equal(z.v.mexendo(area), false);
  z.passar(6);
  a.ok(z.v.folego > 0.35);
});
t.test('amassa ao cair', () => {
  const z = novo();
  z.v.pegar();
  z.v.y = 500;
  z.v.soltar();
  z.passar(4);
  a.ok(z.fez('pousar'));
});
t.test('percebe que mexem nele, dá palpite e não fica repetindo', () => {
  const le = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', f), 'utf8')),
    falas = { debochado: le('falas/debochado.json'), fofo: le('falas/fofo.json') };
  for (const personalidade of ['debochado', 'fofo']) {
    let agora = new Date(2026, 11, 23, 14).getTime();
    const c = new Cerebro({ config: { ...le('config.exemplo.json'), personalidade, rotina: { ativo: false } }, falas, agora }),
      ditas = [];
    c.dia.feitos.oi = 1;
    c.aoMudar((e) => e.fala?.tipo === 'reacao' && ditas.at(-1)?.id !== e.fala.id && ditas.push(e.fala));
    const passar = (min, titulo, processo = 'Antigravity IDE') => {
      for (let i = 0; i < min * 30; i++) c.tick((agora += 2000), { processo, titulo, ociosoSeg: 0 }, 2);
    };
    passar(1, 'zelo - Antigravity IDE');
    a.ok(falas[personalidade].obra.includes(ditas[0].texto));
    a.equal(ditas[0].visita, true);
    c.mexeram(agora, 'cerebro');
    passar(10, 'zelo - Antigravity IDE');
    a.ok(!ditas.slice(1).some((d) => d.visita)); // cedo demais para outro palpite
    passar(6, 'zelo - Antigravity IDE');
    c.mexeram(agora, 'cerebro');
    passar(1, 'zelo - Antigravity IDE');
    a.ok(falas[personalidade]['obra:cerebro'].includes(ditas.at(-1).texto));
    for (const p of ['cara', 'pernas', 'boca', 'memoria']) a.ok(falas[personalidade][`obra:${p}`].length);
  }
  // outro projeto, ou um site com o nome dele, não conta
  const c = new Cerebro({ config: { ...le('config.exemplo.json'), rotina: { ativo: false } }, falas });
  a.equal(c.palpitar(Date.now(), { processo: 'Code', titulo: 'zelota - Visual Studio Code' }), false);
  a.equal(c.mimDesde, 0);
  c.palpitar(Date.now(), { processo: 'chrome', titulo: 'zelo - Google' });
  a.equal(c.mimDesde, 0);
});
t.test('conversando, ele não puxa assunto e o aviso espera fechar', () => {
  const le = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'));
  let agora = new Date(2026, 11, 23, 14).getTime();
  const c = new Cerebro({
      config: { ...le('config.exemplo.json'), rotina: { ativo: false } },
      falas: { debochado: le('falas/debochado.json'), fofo: le('falas/fofo.json') },
      agora,
    }),
    passar = (s) => {
      for (let i = 0; i < s; i += 2) c.tick((agora += 2000), { processo: '', titulo: '', ociosoSeg: 0 }, 2);
    };
  c.papear(agora, true);
  c.avisar(agora, 'Remédio');
  passar(60);
  a.equal(c.fala, null);
  c.papear(agora, false);
  passar(2);
  a.equal(c.fala.texto, 'Remédio');
  c.papear(agora, true); // e se o "fechou" se perder, ele volta a falar sozinho
  c.avisar(agora, 'Água');
  passar(5 * 60 + 4);
  a.equal(c.fala.texto, 'Água');
});
t.test('conversa: texto vai pela entrada, sem ferramentas de arquivo, e o fio continua', async (x) => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'zelo-'));
  x.after(() => fs.rmSync(pasta, { recursive: true, force: true }));
  const vistos = [];
  let saida = JSON.stringify({ result: ' Oi! ', is_error: false });
  const abrir = (prog, args) => {
    const p = new EventEmitter(),
      out = new EventEmitter();
    out.setEncoding = () => out;
    p.stdout = out;
    p.stdin = {
      on() {},
      end(texto) {
        vistos.push({ args, texto });
        setImmediate(() => {
          out.emit('data', saida);
          p.emit('close', 0);
        });
      },
    };
    p.kill = () => {};
    return p;
  };
  const c = new Conversa({ achar: () => 'claude', abrir, pasta }),
    cfg = { nome: 'Teste', personalidade: 'fofo' };
  a.equal(await c.mandar('--perigo "oi"', cfg), 'Oi!');
  a.ok(!vistos[0].args.includes('--perigo "oi"'));
  a.equal(vistos[0].args[vistos[0].args.indexOf('--tools') + 1], '');
  const dois = c.mandar('e aí?', cfg);
  await a.rejects(c.mandar('junto', cfg), /pensando/);
  await dois;
  a.match(vistos[1].texto, /Zelo: Oi!/);
  saida = 'estragado';
  await a.rejects(c.mandar('x', cfg), /não respondeu/);
  a.equal(c.ocupado, false);
  await a.rejects(new Conversa({ achar: () => undefined, pasta }).mandar('x', cfg), /Não achei/);
});
