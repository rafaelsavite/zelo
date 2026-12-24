'use strict';
const t = require('node:test'),
  a = require('node:assert'),
  fs = require('fs'),
  path = require('path');
const { Cerebro } = require('../src/cerebro');
const R = path.join(__dirname, '..'),
  le = (f) => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const falas = { debochado: le('falas/debochado.json'), fofo: le('falas/fofo.json') },
  exemplo = le('config.exemplo.json');
function novo(hora, min = 0, { dia = 23, ...extra } = {}) {
  let agora = new Date(2026, 11, dia, hora, min, 0).getTime();
  const ditas = [],
    estados = [];
  const c = new Cerebro({
    config: { ...exemplo, nome: 'Teste', reagir: false, maxFalasPorDia: 0, ...extra },
    falas,
    agora,
  });
  c.aoMudar((e) => {
    estados.push(e);
    if (e.fala && ditas.at(-1)?.id !== e.fala.id) ditas.push(e.fala);
  });
  return {
    c,
    estados,
    rotina: () => ditas.filter((d) => d.tipo === 'rotina').map((d) => d.texto),
    ditas,
    get agora() {
      return agora;
    },
    passar(minutos, s) {
      for (let i = 0; i < minutos * 30; i++) {
        agora += 2000;
        c.tick(agora, { processo: '', titulo: '', ociosoSeg: 0, ...s }, 2);
      }
    },
  };
}
const doTipo = (texto, tipo) =>
  a.ok(
    falas.debochado[tipo].some((f) => f.replace('{nome}', 'Teste') === texto),
    `${tipo}: ${texto}`,
  );

t.test('um dia inteiro: acorda, quatro refeições e boa noite, uma vez cada', () => {
  const z = novo(6, 30);
  z.passar(24 * 60 - 60);
  const r = z.rotina();
  a.equal(r.length, 6);
  ['acordar', 'comer:cafe', 'comer:almoco', 'comer:lanche', 'comer:jantar', 'boanoite'].forEach((k, i) => doTipo(r[i], k));
  a.ok(z.c.estado(z.agora).dormindo);
  a.equal(z.c.humor(z.agora), 'sono');
});
t.test('avisa o corpo quando começa e quando termina de comer', () => {
  const z = novo(11, 55);
  z.passar(6);
  a.equal(z.estados.at(-1).comendo.comida, 'prato');
  z.passar(3);
  a.equal(z.estados.at(-1).comendo, null);
});
t.test('refeição espera a partida, mas não passa de 1 hora de atraso', () => {
  for (const [min, vezes] of [
    [40, 1],
    [70, 0],
  ]) {
    const z = novo(11, 55);
    z.c.partida(z.agora, { tipo: 'inicio' });
    z.passar(min);
    a.equal(z.rotina().length, 0);
    z.c.partida(z.agora, { tipo: 'fim' });
    z.passar(3);
    a.equal(z.rotina().length, vezes);
  }
});
t.test('cutucada acorda por 10 minutos; carinho não acorda', () => {
  const z = novo(23, 0);
  z.passar(40);
  a.ok(z.c.dormindo(z.agora));
  z.c.carinho(z.agora);
  doTipo(z.ditas.at(-1).texto, 'sonhando');
  a.ok(z.c.dormindo(z.agora));
  z.passar(1);
  z.c.cutucar(z.agora);
  doTipo(z.ditas.at(-1).texto, 'acordado');
  a.ok(!z.c.dormindo(z.agora));
  z.passar(11);
  a.ok(z.estados.at(-1).dormindo);
  a.equal(z.rotina().length, 1); // não repete o boa noite
});
t.test('lembrete sai mesmo com ele dormindo, e ele volta a dormir', () => {
  const z = novo(23, 0, { lembretes: [{ hora: '23:50', texto: 'Remédio' }] });
  z.passar(52);
  a.ok(z.ditas.some((d) => d.texto === 'Remédio'));
  a.equal(z.estados.at(-1).humor, 'sono');
});
t.test('aberto de noite, recebe a pessoa antes de cochilar', () => {
  const z = novo(2, 0, { reagir: true });
  z.passar(5);
  a.ok(z.ditas.some((d) => d.tipo === 'reacao'));
  a.ok(!z.c.dormindo(z.agora));
  z.passar(6);
  a.ok(z.c.dormindo(z.agora));
});
t.test('na virada do ano fica acordado', () => {
  const z = novo(23, 0, { dia: 31, reagir: true });
  z.passar(65);
  a.ok(!z.c.dormindo(z.agora));
  a.ok(z.ditas.some((d) => d.tipo === 'anonovo'));
});
t.test('desligada, ou com hora escrita errado, não dorme nem come', () => {
  for (const rotina of [
    { ...exemplo.rotina, ativo: false },
    { ativo: true, acordar: 'cedo', dormir: '25:00', refeicoes: [{ id: 'almoco', hora: 'meio-dia' }] },
    undefined,
  ]) {
    const z = novo(11, 0, { rotina });
    z.passar(20 * 60);
    a.equal(z.rotina().length, 0);
    a.ok(!z.c.dormindo(z.agora));
  }
});
