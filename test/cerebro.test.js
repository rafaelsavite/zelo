'use strict';
const t = require('node:test'),
  a = require('node:assert'),
  fs = require('fs'),
  path = require('path');
const { Cerebro, duracao } = require('../src/cerebro');
const { Partida } = require('../src/sensores/lol');
const R = path.join(__dirname, '..'),
  le = (f) => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const falas = { debochado: le('falas/debochado.json'), fofo: le('falas/fofo.json') };
function novo(hora = 14, extra = {}, historico = []) {
  let agora = new Date(2026, 11, 23, hora, 0, 0).getTime();
  const ditas = [];
  const c = new Cerebro({
    config: { ...le('config.exemplo.json'), nome: 'Teste', reagir: false, rotina: { ativo: false }, ...extra },
    falas,
    historico,
    agora,
  });
  c.aoMudar((e) => {
    if (e.fala && ditas.at(-1)?.id !== e.fala.id) ditas.push({ ...e.fala, em: agora });
  });
  return {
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
  };
}
t.test('avisa ao completar 2h de jogo e repete depois de 1h', () => {
  const z = novo(8, { pausaCadaMin: 9999, carinhoCadaMin: 9999 });
  z.passar(185, { processo: 'cs2' });
  a.deepEqual(
    z.ditas.map((d) => d.tipo),
    ['jogo', 'jogo'],
  );
  a.match(z.ditas[0].texto, /2 horas/);
});
t.test('fica quieto na partida e cobra quando acaba', () => {
  const z = novo(8);
  z.c.partida(z.agora, { tipo: 'inicio' });
  z.passar(130, {});
  a.ok(z.ditas.every((d) => d.tipo === 'partida'));
  z.c.avisar(z.agora, 'oi');
  a.equal(z.c.fila.length, 1);
  z.c.partida(z.agora, { tipo: 'fim' });
  z.passar(2, {});
  a.ok(z.ditas.some((d) => d.texto === 'oi'));
  a.ok(z.ditas.some((d) => d.tipo === 'jogo'));
});
t.test('nunca passa do limite diário nem do intervalo', () => {
  const z = novo(6);
  z.passar(18 * 60, { processo: 'cs2' });
  const e = z.ditas.filter((d) => ['jogo', 'pausa', 'carinho', 'estudo', 'dormir'].includes(d.tipo));
  a.equal(e.length, 6);
  for (let i = 1; i < e.length; i++) a.ok(e[i].em - e[i - 1].em >= 40 * 60e3);
});
t.test('pergunta do estudo, e não pergunta se já viu você estudar', () => {
  const z = novo(19);
  z.passar(1, {});
  a.equal(z.ditas[0].tipo, 'estudo');
  a.equal(z.ditas[0].botoes.length, 3);
  z.c.responder(z.agora, 'sim');
  a.equal(z.c.dia.estudou, true);
  const y = novo(17, { pausaCadaMin: 9999 });
  y.passar(61, { titulo: 'Moodle UTFPR - Edge' });
  y.passar(65, {});
  a.ok(y.ditas.some((d) => d.tipo === 'estudo' && !d.botoes.length));
});
t.test('ausente não conta tempo; PC dormindo não vira horas de jogo', () => {
  const z = novo();
  z.passar(10, { processo: 'cs2', ociosoSeg: 999 });
  a.equal(z.c.dia.jogo, 0);
  a.equal(z.c.humor(z.agora), 'sono');
  z.c.tick(z.agora + 8 * 3600e3 - 1, { processo: 'cs2', titulo: '', ociosoSeg: 0 }, 28800);
  a.ok(z.c.dia.jogo <= 10);
});
t.test('lembrete sai uma vez só', () => {
  const z = novo(14, { lembretes: [{ hora: '14:05', texto: 'Remédio' }] });
  z.passar(10, {});
  a.equal(z.ditas.filter((d) => d.texto === 'Remédio').length, 1);
});
t.test('partida de LoL: morte, vitória e fim', () => {
  const ev = [],
    p = new Partida((e) => ev.push(e.tipo));
  const d = (k, m, fim) => ({
    gameData: {},
    activePlayer: { riotId: 'A#1' },
    allPlayers: [{ riotId: 'A#1', scores: { kills: k, deaths: m } }],
    events: { Events: fim ? [{ EventName: 'GameEnd', Result: fim }] : [] },
  });
  [d(0, 0), d(1, 0), d(1, 1), d(1, 1, 'Win'), null, null, null].forEach((x) => p.processar(x));
  a.deepEqual(ev, ['inicio', 'abate', 'morte', 'vitoria', 'fim']);
});
t.test('as duas personalidades têm todas as falas', () => {
  a.deepEqual(Object.keys(falas.fofo).sort(), Object.keys(falas.debochado).sort());
  a.equal(duracao(5400), '1h30');
});
