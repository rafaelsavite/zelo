'use strict';
const t = require('node:test'),
  a = require('node:assert');
const { Vida } = require('../janela/vida');
const area = { x: 1920, y: 0, width: 1920, height: 1040 };
const HZ = Number(process.env.HZ) || 144;
function novo(o = {}) {
  let s = 7;
  const ev = [];
  const v = new Vida({
    x: 3000,
    y: 1040,
    tam: 240,
    rnd: () => (s = (s * 16807) % 2147483647) / 2147483647,
    evento: (...e) => ev.push(e),
    ...o,
  });
  return {
    v,
    ev,
    passar(seg, amb = {}) {
      for (let i = 0; i < seg * HZ; i++) {
        v.tick(1 / HZ, { area, mouse: { x: 2500, y: 500 }, ...amb });
        a.ok(v.x >= 1920 + 100 && v.x <= 3840 - 100 && v.y <= 1040 && v.y > 0, `saiu da tela ${v.x},${v.y}`);
        if (v.bola) a.ok(v.bola.x >= 1920 && v.bola.x <= 3840 && v.bola.y <= 1040);
      }
    },
  };
}
t.test('uma hora sapeca: apronta de tudo e nunca sai do monitor', () => {
  const z = novo({ energia: 'sapeca' });
  z.passar(3600);
  const n = new Set(z.ev.filter((e) => e[0] === 'anim').map((e) => e[1]));
  for (const k of ['andar', 'correr', 'rolar', 'cambalhota', 'danca', 'chutar', 'tonto', 'acenar', 'pular']) a.ok(n.has(k), k);
});
t.test('quietinho e concentrado não andam', () => {
  for (const [o, amb] of [
    [{ energia: 'quietinho' }, {}],
    [{ energia: 'sapeca' }, { calmo: true }],
  ]) {
    const z = novo(o);
    z.passar(1800, amb);
    a.equal(z.v.x, 3000);
    a.ok(!z.v.bola);
  }
});
t.test('partida para tudo e guarda a bola', () => {
  const z = novo();
  z.v.jogarBola(area);
  z.passar(3);
  z.passar(2, { quieto: true });
  const x = z.v.x;
  a.equal(z.v.bola, null);
  z.passar(600, { quieto: true });
  a.equal(z.v.x, x);
});
t.test('arremesso voa, quica e termina no chão, tonto', () => {
  const z = novo();
  z.v.pegar();
  z.v.y = 500;
  z.v.soltar(-2000, -1200);
  z.passar(6);
  a.equal(z.v.y, 1040);
  a.ok(z.ev.some((e) => e[1] === 'tonto'));
  a.ok(z.ev.some((e) => e[1] === 'arremesso'));
});
t.test('sem gravidade fica onde soltou', () => {
  const z = novo({ gravidade: false, energia: 'quietinho' });
  z.v.pegar();
  z.v.y = 500;
  z.v.soltar(-2000, 0);
  z.passar(3);
  a.equal(z.v.y, 500);
});
t.test('bola: chuta e depois guarda sozinho', () => {
  const z = novo();
  z.v.jogarBola(area);
  z.passar(70);
  a.ok(z.ev.filter((e) => e[1] === 'chutar').length >= 3);
  a.equal(z.v.bola, null);
});
