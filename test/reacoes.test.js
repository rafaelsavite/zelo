'use strict';
const t = require('node:test'),
  a = require('node:assert'),
  fs = require('fs'),
  path = require('path');
const { Cerebro } = require('../src/cerebro');
const { Vida } = require('../janela/vida');
const R = path.join(__dirname, '..'),
  le = (f) => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const falas = { debochado: le('falas/debochado.json'), fofo: le('falas/fofo.json') },
  exemplo = le('config.exemplo.json');
function novo({ hora = 14, historico = [], oi = false, ...extra } = {}) {
  let agora = new Date(2026, 11, 23, hora, 0, 0).getTime();
  const ditas = [];
  const c = new Cerebro({ config: { ...exemplo, nome: 'Teste', rotina: { ativo: false }, ...extra }, falas, historico, agora });
  if (!oi) c.dia.feitos.oi = 1;
  c.aoMudar((e) => {
    if (e.fala && ditas.at(-1)?.id !== e.fala.id) ditas.push({ ...e.fala, em: agora });
  });
  const z = {
    c,
    ditas,
    get agora() {
      return agora;
    },
    passar(min, s) {
      for (let i = 0; i < min * 30; i++) {
        agora += 2000;
        c.tick(agora, { processo: '', titulo: '', ociosoSeg: 0, ...s }, 2);
      }
    },
    reacoes: () => ditas.filter((d) => d.tipo === 'reacao'),
  };
  return z;
}
const e = (z, i, chave) => {
  const d = z.reacoes()[i];
  a.ok(d, `faltou reação ${chave}`);
  const l = Object.entries(falas.debochado)
    .filter(([k]) => k.split('@')[0] === chave)
    .flatMap(([, v]) => v);
  a.ok(
    l.some((f) => new RegExp('^' + f.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '.+') + '$').test(d.texto)),
    `${chave}: ${d.texto}`,
  );
};

t.test('reage ao abrir LoL, Claude (app, site e terminal) e Antigravity', () => {
  for (const [s, k] of [
    [{ processo: 'LeagueClientUx' }, 'abrir:lol'],
    [{ processo: 'claude' }, 'abrir:claude'],
    [{ processo: 'chrome', titulo: 'Ideias - Claude - Google Chrome' }, 'abrir:claude'],
    [{ processo: 'WindowsTerminal', titulo: '✳ Zelo' }, 'abrir:claude'],
    [{ processo: 'Antigravity IDE', titulo: 'CLAUDE.md - outro projeto' }, 'abrir:antigravity'],
  ]) {
    const z = novo();
    z.passar(5, s);
    a.equal(z.reacoes().length, 1);
    e(z, 0, k);
    a.ok(z.reacoes()[0].gesto);
  }
  const z = novo();
  z.passar(5, { processo: 'Code', titulo: 'CLAUDE.md - outro projeto' });
  a.equal(z.reacoes().length, 0);
});
t.test('senta com o notebook no Claude e levanta ao sair', () => {
  const z = novo(),
    poses = [];
  z.c.aoMudar((x) => {
    if (x.pose !== poses.at(-1)) poses.push(x.pose);
  });
  z.passar(3, { processo: 'claude' });
  a.equal(z.c.estado(z.agora).pose, 'notebook');
  z.passar(1, {});
  z.passar(2, { processo: 'LeagueClientUx' });
  a.equal(z.c.estado(z.agora).pose, '');
  a.deepEqual(poses.filter(Boolean), ['notebook']);
  a.equal(poses.at(-1), '');
});
t.test('Alt+Tab não dispara, e trocar de programa não faz ele repetir', () => {
  const z = novo();
  for (let i = 0; i < 20; i++) {
    z.passar(1 / 30, { processo: 'claude' });
    z.passar(1, {});
  }
  a.equal(z.reacoes().length, 0);
  for (let i = 0; i < 10; i++) {
    z.passar(2, { processo: 'claude' });
    z.passar(2, {});
  }
  a.equal(z.reacoes().length, 1);
});
t.test('comenta uma vez quando você fica 1 hora no programa', () => {
  const z = novo();
  z.passar(110, { processo: 'claude' });
  a.equal(z.reacoes().length, 2);
  e(z, 1, 'ficar:claude');
});
t.test('partida, limite do dia e reagir desligado calam as reações', () => {
  const p = novo();
  p.c.partida(p.agora, { tipo: 'inicio' });
  p.passar(5, { processo: 'claude' });
  a.equal(p.reacoes().length, 0);
  const d = novo({ reagir: false, oi: true });
  d.passar(5, { processo: 'claude' });
  a.equal(d.reacoes().length, 0);
  const l = novo({ hora: 6, maxReacoesPorDia: 3 });
  for (let i = 0; i < 12; i++) {
    l.passar(5, { processo: 'claude' });
    l.passar(35, {});
  }
  a.equal(l.reacoes().length, 3);
});
t.test('com reações ligadas, as falas espontâneas continuam no limite', () => {
  const z = novo({ hora: 6 });
  for (let i = 0; i < 17; i++) {
    z.passar(30, { processo: 'claude' });
    z.passar(30, { processo: 'cs2' });
  }
  const s = z.ditas.filter((d) => ['jogo', 'pausa', 'carinho', 'estudo', 'dormir'].includes(d.tipo));
  a.equal(s.length, 6);
  a.ok(z.reacoes().length <= 12);
});
t.test('nota quando você volta, mas não se saiu só um pouquinho', () => {
  const z = novo();
  const sair = (min) => {
    for (let i = 0; i < min * 30; i++) z.passar(1 / 30, { ociosoSeg: i * 2 });
    z.passar(1, {});
  };
  z.passar(1, {});
  sair(7);
  a.equal(z.reacoes().length, 0);
  sair(30);
  a.equal(z.reacoes().length, 1);
  e(z, 0, 'voltou');
  a.equal(z.reacoes()[0].gesto, 'espreguicar');
});
t.test('primeiro oi do dia lembra de ontem', () => {
  const dia = (n, o) => ({ dia: `2026-12-${n}`, jogoMin: 0, estudoMin: 0, ...o });
  const s = novo({ oi: true, historico: [dia(20, { estudou: true }), dia(21, { estudoMin: 90 }), dia(22, { estudou: true })] });
  s.passar(3, {});
  a.equal(s.reacoes().length, 1);
  e(s, 0, 'sequencia');
  a.match(s.reacoes()[0].texto, /3 dias/);
  const j = novo({ oi: true, historico: [dia(22, { jogoMin: 240 })] });
  j.passar(3, {});
  e(j, 0, 'ontemJogou');
  a.match(j.reacoes()[0].texto, /4 horas/);
  const o = novo({ oi: true, hora: 9 });
  o.passar(3, {});
  e(o, 0, 'oi');
});
t.test('arremessar demais emburra; carinho resolve; cutucar demais irrita', () => {
  const z = novo();
  for (let i = 0; i < 4; i++) {
    z.passar(0.2, {});
    z.c.brincadeira(z.agora, 'arremesso');
  }
  z.passar(1, {});
  a.equal(z.c.humor(z.agora), 'bravo');
  a.ok(z.c.estado(z.agora).emburrado);
  z.c.carinho(z.agora);
  z.passar(1, {});
  a.equal(z.c.humor(z.agora), 'normal');
  z.c.cutucar(z.agora, 1);
  a.equal(z.c.humor(z.agora), 'surpreso');
  z.c.cutucar(z.agora, 5);
  a.equal(z.c.humor(z.agora), 'bravo');
  for (let i = 0; i < 4; i++) z.c.carinho(z.agora);
  a.ok(z.c.estado(z.agora).animado);
});
t.test('não repete frase recente', () => {
  const z = novo();
  let u;
  for (let i = 0; i < 200; i++) {
    const f = z.c.frase('pausa', { tempo: '1 hora' });
    a.notEqual(f, u);
    u = f;
  }
});
t.test('todo programa da lista tem fala, e o gesto existe', () => {
  for (const r of exemplo.reacoes)
    for (const p of Object.values(falas)) {
      a.ok(p[`abrir:${r.id}`]?.length, r.id);
      a.ok(p[`ficar:${r.id}`]?.length, r.id);
    }
  for (const r of exemplo.reacoes) {
    const v = new Vida({ x: 0, y: 0, tam: 100 });
    v.gesto(r.gesto);
    a.ok(v.trava > 0, r.gesto);
  }
});
t.test('parado ele deixa a página descansar; mexendo, não', () => {
  const area = { x: 0, y: 0, width: 1000, height: 800 },
    v = new Vida({ x: 500, y: 800, tam: 100 });
  v.tick(0.01, { area });
  a.equal(v.mexendo(area), false);
  v.gesto('pular');
  a.ok(v.mexendo(area));
  v.trava = 0;
  v.y = 300;
  a.ok(v.mexendo(area));
});
t.test('Ano Novo: fala na véspera, na virada e no dia 1º, uma vez cada, sem atrapalhar partida', () => {
  const montar = (extra = {}) => {
    let g = new Date(2026, 11, 31, 22).getTime();
    const d = [],
      c = new Cerebro({ config: { ...exemplo, nome: 'Teste', maxReacoesPorDia: 0, ...extra }, falas, agora: g });
    c.aoMudar((x) => {
      if (x.fala && d.at(-1)?.id !== x.fala.id) d.push({ ...x.fala, em: new Date(g) });
    });
    return {
      c,
      d,
      get g() {
        return g;
      },
      ate: (q, s) => {
        while (g < q) {
          g += 2000;
          c.tick(g, { processo: '', titulo: '', ociosoSeg: 0, ...s }, 2);
        }
      },
      festas: () =>
        d.filter((f) =>
          ['vespera', 'virada', 'anonovo'].some((k) =>
            falas.debochado[k].some((m) => m.replace(/\{ano\}/g, 2027).replace(/\{nome\}/g, 'Teste') === f.texto),
          ),
        ),
    };
  };
  const z = montar();
  z.ate(new Date(2027, 0, 1, 12));
  a.deepEqual(
    z.festas().map((f) => f.tipo),
    ['reacao', 'anonovo', 'anonovo'],
  );
  const v = z.festas()[1].em;
  a.ok(v.getHours() === 0 && v.getMinutes() <= 1, String(v));
  a.ok(
    z
      .festas()
      .slice(1)
      .every((f) => f.gesto === 'danca'),
  );
  const p = montar();
  p.ate(new Date(2026, 11, 31, 23));
  p.c.partida(p.g, { tipo: 'inicio' });
  p.ate(new Date(2027, 0, 1, 0, 20));
  a.equal(p.festas().length, 1);
  p.c.partida(p.g, { tipo: 'fim' });
  p.ate(new Date(2027, 0, 1, 0, 22));
  a.equal(p.festas().length, 2);
  for (const [tipo, espera] of [
    ['estudo', 1],
    ['aviso', 0],
  ]) {
    const q = montar();
    q.ate(new Date(2026, 11, 31, 23, 59, 50));
    q.c.dizer(q.g, 'Oi?', { tipo, botoes: [{ valor: 'sim', texto: 'Já' }] });
    q.ate(new Date(2027, 0, 1, 0, 0, 4));
    a.equal(q.festas().filter((f) => f.tipo === 'anonovo').length, espera, tipo);
  }
  const s = montar({ reagir: false });
  s.ate(new Date(2027, 0, 1, 8));
  a.equal(s.festas().length, 0);
  for (const k of ['vespera', 'virada', 'anonovo']) a.ok(falas.fofo[k].length >= 3);
});
