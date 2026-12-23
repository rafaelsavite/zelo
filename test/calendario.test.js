'use strict';
const t = require('node:test'),
  a = require('node:assert'),
  { estacao, dia, roupa, OPCOES } = require('../web/calendario');
const { Vida } = require('../janela/vida');
const d = (m, x, h = 12) => new Date(2027, m - 1, x, h);
t.test('estações do Brasil, com as viradas', () => {
  for (const [m, x, e] of [
    [1, 1, 'verao'],
    [3, 19, 'verao'],
    [3, 20, 'outono'],
    [6, 20, 'outono'],
    [6, 21, 'inverno'],
    [9, 21, 'inverno'],
    [9, 22, 'primavera'],
    [12, 20, 'primavera'],
    [12, 21, 'verao'],
    [12, 31, 'verao'],
  ])
    a.equal(estacao(d(m, x)), e, `${x}/${m}`);
});
t.test('fim de semana vira às 5h', () => {
  a.equal(dia(d(1, 1)), 'sexta');
  a.equal(dia(d(1, 2, 3)), 'sexta');
  a.equal(dia(d(1, 2)), 'sabado');
  a.equal(dia(d(1, 3)), 'domingo');
  a.equal(dia(d(1, 4, 4)), 'domingo');
  a.equal(dia(d(1, 4)), '');
});
t.test('combina dia, estação e Natal sem empilhar peças', () => {
  a.deepEqual([roupa(d(7, 9)).rosto, roupa(d(7, 9)).cabeca], ['neon', 'touca']);
  a.equal(roupa(d(7, 11)).cabeca, 'dormir');
  a.equal(roupa(d(1, 2)).mao, 'controle');
  const n = roupa(new Date(2026, 11, 23, 12));
  a.deepEqual([n.cabeca, n.rosto, n.mao], ['natal', '', 'sorvete']);
  a.equal(roupa(d(1, 5)).rosto, 'testa');
  a.equal(roupa(d(1, 5), 'inverno').cabeca, 'touca');
  a.equal(roupa(d(1, 5), 'inverno').mao, '');
  a.deepEqual(roupa(d(1, 5), 'xyz'), roupa(d(1, 5)));
  for (const k in OPCOES) {
    const g = roupa(d(5, 5), k).gesto;
    if (g) {
      const v = new Vida({ x: 0, y: 0, tam: 9 });
      v.gesto(g);
      a.ok(v.trava > 0);
    }
  }
});
t.test('o gesto do dia aparece mais, sem travar os outros', () => {
  let s = 7;
  const n = {},
    v = new Vida({
      x: 500,
      y: 800,
      tam: 100,
      energia: 'sapeca',
      rnd: () => (s = (s * 16807) % 2147483647) / 2147483647,
      evento: (e, x) => {
        if (e === 'anim' && x) n[x] = (n[x] || 0) + 1;
      },
    });
  v.preferido = 'danca';
  const area = { x: 0, y: 0, width: 1000, height: 800 };
  for (let i = 0; i < 3600 * 30; i++) v.tick(1 / 30, { area });
  a.ok(n.danca > n.acenar * 2 && n.correr > 3, JSON.stringify(n));
});
t.test('Ano Novo: véspera, virada e dia 1º, com o ano certo', () => {
  const { reveillon, anoDaFesta, ateVirada } = require('../web/calendario'),
    x = (...p) => new Date(...p);
  for (const [q, r] of [
    [x(2026, 11, 31, 4, 59), ''],
    [x(2026, 11, 31, 5), 'vespera'],
    [x(2026, 11, 31, 23, 59, 59), 'vespera'],
    [x(2027, 0, 1), 'virada'],
    [x(2027, 0, 1, 5), 'anonovo'],
    [x(2027, 0, 2, 4, 59), 'anonovo'],
    [x(2027, 0, 2, 5), ''],
  ]) {
    a.equal(reveillon(q), r, String(q));
    a.equal(roupa(q).cabeca === 'festa', !!r);
    if (r) a.equal(anoDaFesta(q), 2027);
  }
  a.equal(ateVirada(x(2026, 11, 31, 23, 59, 50)), 10);
  a.equal(roupa(x(2026, 5, 5), 'anonovo').corpo, 'branco');
  a.equal(roupa(x(2026, 11, 31, 12), 'natal').cabeca, 'natal');
});
