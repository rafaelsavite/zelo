// Que dia é hoje para o Zelo: estação (Brasil), fim de semana e roupinha.
// Só usa o relógio do computador, sem internet. Vale no Node e na página.
(() => {
  'use strict';
  const VIRADAS = [
    [320, 'outono'],
    [621, 'inverno'],
    [922, 'primavera'],
    [1221, 'verao'],
  ]; // mês e dia; na vida real varia até um dia
  const OPCOES = {
    auto: 'Automática',
    verao: 'Verão',
    outono: 'Outono',
    inverno: 'Inverno',
    primavera: 'Primavera',
    sexta: 'Sexta',
    sabado: 'Sábado',
    domingo: 'Domingo',
    natal: 'Natal',
    anonovo: 'Ano Novo',
  };

  function estacao(d) {
    const n = (d.getMonth() + 1) * 100 + d.getDate();
    let e = 'verao';
    for (const [v, nome] of VIRADAS) if (n >= v) e = nome;
    return e;
  }
  function dia(d) {
    // como no cérebro, a madrugada até as 5h ainda é "ontem"
    return { 5: 'sexta', 6: 'sabado', 0: 'domingo' }[new Date(d.getTime() - 5 * 3600e3).getDay()] || '';
  }
  // Virada do ano: 'vespera' (31/12), 'virada' (madrugada de 1º/1) e 'anonovo' (1º/1 até as 5h do dia 2).
  function reveillon(d) {
    const c = (x) => (x.getMonth() + 1) * 100 + x.getDate(),
      dele = c(new Date(d.getTime() - 5 * 3600e3));
    return dele === 101 ? 'anonovo' : dele !== 1231 ? '' : c(d) === 101 ? 'virada' : 'vespera';
  }
  const anoDaFesta = (d) => d.getFullYear() + (d.getMonth() >= 6 ? 1 : 0); // o ano que está chegando (ou acabou de chegar)
  const ateVirada = (d) => (new Date(d.getFullYear() + 1, 0, 1) - d) / 1000; // em segundos
  // Uma peça por lugar do corpo. O dia ganha da estação, e o gorro de Natal ganha de tudo na cabeça.
  function roupa(d = new Date(), escolha = 'auto') {
    const auto = !OPCOES[escolha] || escolha === 'auto';
    if (auto ? reveillon(d) : escolha === 'anonovo')
      return {
        cabeca: 'festa',
        rosto: '',
        mao: 'estrelinha',
        pescoco: '',
        antena: '',
        corpo: 'branco',
        ar: 'fogos',
        gesto: 'danca',
      };
    const e = auto ? estacao(d) : escolha,
      s = auto ? dia(d) : escolha,
      natal = auto ? d.getMonth() === 11 : escolha === 'natal';
    const cabeca = natal ? 'natal' : s === 'domingo' ? 'dormir' : e === 'inverno' ? 'touca' : '';
    return {
      cabeca,
      rosto: s === 'sexta' ? 'neon' : e === 'verao' && !cabeca ? 'testa' : '',
      mao: s === 'sabado' ? 'controle' : e === 'verao' ? 'sorvete' : '',
      pescoco: e === 'outono' || (e === 'inverno' && s !== 'domingo') ? 'cachecol' : '',
      antena: e === 'primavera' ? 'flor' : '',
      corpo: s === 'domingo' ? 'pijama' : '',
      ar: ['verao', 'outono', 'inverno', 'primavera'].includes(e) ? e : '',
      gesto: { sexta: 'danca', sabado: 'pular', domingo: 'espreguicar' }[s] || '',
    };
  }
  const Calendario = { OPCOES, estacao, dia, reveillon, anoDaFesta, ateVirada, roupa };
  if (typeof module === 'object') module.exports = Calendario;
  else window.Calendario = Calendario;
})();
