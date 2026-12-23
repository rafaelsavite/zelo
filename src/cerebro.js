'use strict';
// O cérebro do Zelo. Não sabe nada de janela, tela ou hardware:
// recebe o que os sensores veem e devolve humor + fala.
// Trocar o corpo (tela, ESP32...) não mexe neste arquivo.

const { estacao, dia: diaEspecial, reveillon, anoDaFesta } = require('../web/calendario');

const MIN = 60;
const INICIO_DO_DIA = 5; // madrugada ainda conta como "ontem"

// Minúsculas e sem acento, para comparar nomes de programas e títulos.
const normal = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
// "2027-01-31" do instante dado, com o dia virando às 5h.
function diaDe(ms) {
  const d = new Date(ms - INICIO_DO_DIA * 3600e3);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
// Momentos em que valem falas extras, em chaves como "oi@manha" ou "pausa@fds".
function momentos(ms) {
  const d = new Date(ms),
    h = d.getHours(),
    s = new Date(ms - INICIO_DO_DIA * 3600e3).getDay(),
    m = [];
  m.push(h < INICIO_DO_DIA ? 'madrugada' : h < 12 ? 'manha' : h < 18 ? 'tarde' : 'noite');
  if (s === 0 || s === 6) m.push('fds');
  if (s === 1) m.push('segunda');
  if (s === 5) m.push('sexta');
  if (diaEspecial(d) && s !== 5) m.push(diaEspecial(d));
  m.push(estacao(d));
  return m;
}
// Segundos em texto de gente: "45 min", "1 hora", "2h05".
function duracao(seg) {
  const m = Math.floor(seg / 60),
    h = Math.floor(m / 60),
    r = m % 60;
  if (!h) return `${m} min`;
  return r ? `${h}h${String(r).padStart(2, '0')}` : h === 1 ? '1 hora' : `${h} horas`;
}

class Cerebro {
  constructor({ config, falas, salvo, historico = [], agora = Date.now(), aleatorio = Math.random }) {
    this.config = config;
    this.falas = falas;
    this.aleatorio = aleatorio;
    this.ouvintes = [];
    this.sessaoJogo = 0;
    this.semJogo = 0;
    this.proximoAvisoJogo = 0;
    this.semPausa = 0;
    this.emPartida = false;
    this.fila = [];
    this.fala = null;
    this.humorTemp = null;
    this.ultimaReacao = 0;
    this.ultimaFrase = {};
    this.atividade = 'outro';
    this.ausente = false;
    this.ultimoCarinho = agora;
    this.ultimaFala = 0;
    this.historico = historico;
    this.relogio = agora;
    this.ausenteDesde = 0;
    this.ultimoOi = 0;
    this.ultimaDoMundo = 0;
    this.progs = {};
    this.progAtual = '';
    this.progDesde = 0; // só na memória: não grava que programas você usa
    this.poseAtual = '';
    this.arremessos = [];
    this.toques = [];
    this.emburradoAte = 0;
    this.dia = salvo && salvo.dia === diaDe(agora) ? { ...this.diaNovo(agora), ...salvo } : this.diaNovo(agora);
  }
  // Contadores zerados para um dia que começa. É isto que vai para o hoje.json.
  diaNovo(agora) {
    return {
      dia: diaDe(agora),
      jogo: 0,
      estudo: 0,
      ativo: 0,
      falas: 0,
      carinhos: 0,
      estudou: null,
      feitos: {},
      adiarEstudo: 0,
      reacoes: 0,
    };
  }
  // Registra quem quer saber quando o estado muda (o servidor repassa para o corpo).
  aoMudar(f) {
    this.ouvintes.push(f);
  }
  avisarMudanca() {
    for (const f of this.ouvintes) f(this.estado(this.relogio));
  }

  // Sorteia uma frase de falas/*.json, somando as do momento ("oi" + "oi@manha") e trocando {nome}, {tempo}...
  frase(tipo, vars = {}, extras = []) {
    const todas = this.falas[this.config.personalidade] || this.falas.fofo;
    const lista = [tipo, ...[...momentos(this.relogio), ...extras].map((m) => `${tipo}@${m}`)].flatMap((k) => todas[k] || []);
    if (!lista.length) return '';
    // não repete nenhuma da metade mais recente
    const usadas = (this.ultimaFrase[tipo] || []).slice(-Math.floor(lista.length / 2) || lista.length);
    let i = Math.floor(this.aleatorio() * lista.length);
    if (lista.length > 1) for (let n = 0; n < lista.length && usadas.includes(lista[i]); n++) i = (i + 1) % lista.length;
    this.ultimaFrase[tipo] = [...usadas, lista[i]];
    const v = { nome: this.config.nome || 'você aí', ...vars };
    return lista[i].replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
  }

  // Fala espontânea: respeita limite diário, intervalo e silêncio na partida.
  podeFalar(agora) {
    return (
      !this.emPartida &&
      !this.ausente &&
      !this.fala &&
      this.dia.falas < this.config.maxFalasPorDia &&
      agora - this.ultimaFala >= this.config.intervaloMinimoMin * MIN * 1000
    );
  }
  // Põe uma fala no balão. conta = gasta o limite diário; seg = quanto tempo fica; botoes = espera resposta.
  dizer(agora, texto, { humor = 'normal', botoes = [], seg = 14, conta = true, tipo = '', gesto = '' } = {}) {
    if (!texto) return;
    this.relogio = agora;
    this.fala = { id: `${agora}-${Math.floor(this.aleatorio() * 1e6)}`, texto, botoes, tipo, gesto };
    this.falaAte = agora + (botoes.length ? 180 : seg) * 1000;
    this.humorTemp = { humor, ate: this.falaAte };
    if (conta) {
      this.dia.falas++;
      this.ultimaFala = agora;
    }
    this.avisarMudanca();
  }

  // Avisos pedidos por alguém (lembrete, Claude, script): não gastam o limite diário.
  avisar(agora, texto, humor = 'surpreso') {
    const item = { texto: String(texto).slice(0, 240), humor };
    if (this.emPartida || this.ausente || this.fala) {
      if (this.fila.length < 10) this.fila.push(item);
    } else this.dizer(agora, item.texto, { humor, seg: 20, conta: false, tipo: 'aviso' });
  }

  // Reações ao que acontece no PC. Têm limite próprio, são curtas, sem som, e a partida continua sagrada.
  reagir(agora, tipo, vars, { extras, ...op } = {}) {
    if (!this.config.reagir || this.emPartida || this.ausente || this.fala || this.dia.reacoes >= this.config.maxReacoesPorDia)
      return false;
    const texto = this.frase(tipo, vars, extras);
    if (!texto) return false;
    this.dia.reacoes++;
    this.ultimaDoMundo = agora;
    this.dizer(agora, texto, { humor: 'feliz', seg: 8, conta: false, tipo: 'reacao', ...op });
    return true;
  }
  sequencia(agora) {
    // dias seguidos de estudo, terminando ontem
    const meta = this.config.estudo.metaMin,
      bons = new Set(this.historico.filter((h) => h.estudou || h.estudoMin >= meta).map((h) => h.dia));
    const d = new Date(agora - INICIO_DO_DIA * 3600e3);
    let n = 0;
    for (;;) {
      d.setDate(d.getDate() - 1);
      if (!bons.has(diaDe(d.getTime() + INICIO_DO_DIA * 3600e3))) return n;
      n++;
    }
  }
  saudar(agora) {
    // a primeira do dia, com memória de ontem
    const o = new Date(agora - INICIO_DO_DIA * 3600e3);
    o.setDate(o.getDate() - 1);
    const ontem = this.historico.find((h) => h.dia === diaDe(o.getTime() + INICIO_DO_DIA * 3600e3)),
      n = this.sequencia(agora);
    this.dia.feitos.oi = 1;
    if (n >= 2) return this.reagir(agora, 'sequencia', { n }, { gesto: 'danca' });
    if (ontem?.jogoMin >= 180)
      return this.reagir(agora, 'ontemJogou', { tempo: duracao(ontem.jogoMin * 60) }, { humor: 'surpreso', gesto: 'acenar' });
    return this.reagir(agora, 'oi', {}, { gesto: 'acenar' });
  }
  festa(agora) {
    // véspera, virada e 1º de janeiro: uma vez cada, fora do limite de reações
    const d = new Date(agora),
      qual = reveillon(d);
    if (!qual || this.dia.feitos[qual] || this.emPartida) return false;
    if (this.fala && (qual !== 'virada' || this.fala.tipo === 'aviso')) return false; // à meia-noite, só um aviso seu passa na frente
    this.dia.feitos[qual] = this.dia.feitos.oi = 1;
    this.ultimaDoMundo = agora;
    this.dizer(agora, this.frase(qual, { ano: anoDaFesta(d) }), {
      humor: 'feliz',
      seg: 12,
      conta: false,
      tipo: qual === 'vespera' ? 'reacao' : 'anonovo',
      gesto: 'danca',
    });
    return true;
  }
  // Qual item de config.reacoes corresponde ao programa em foco. O processo vale mais que o título.
  qualPrograma(s) {
    const proc = normal(s.processo),
      tit = normal(s.titulo),
      r = this.config.reacoes || [];
    return (
      r.find((x) => x.processos?.some((p) => normal(p) === proc)) ||
      r.find((x) => x.titulos?.some((t) => t && tit.includes(normal(t))))
    );
  }
  // O que acontece no PC: datas de festa, primeiro oi do dia, volta de uma ausência e programas abertos.
  mundo(agora, s, seg, voltouDepoisDe) {
    if (!this.config.reagir || this.ausente) return;
    if (this.festa(agora)) return;
    if (!this.dia.feitos.oi && !this.emPartida && !this.fala) return this.saudar(agora);
    if (voltouDepoisDe >= 10 * MIN * 1000)
      this.reagir(
        agora,
        'voltou',
        { tempo: duracao(voltouDepoisDe / 1000) },
        { gesto: 'espreguicar', extras: voltouDepoisDe >= 3 * 3600e3 ? ['muito'] : [] },
      );

    const r = this.qualPrograma(s),
      id = r?.id || '';
    if (id !== this.progAtual) {
      this.progAtual = id;
      this.progDesde = agora;
    }
    if (!id || agora - this.progDesde < 3000) return; // só passou por ali com o Alt+Tab
    const p = (this.progs[id] ??= { visto: -Infinity, tempo: 0 });
    if (agora - p.visto > 30 * MIN * 1000) {
      p.novoAte = agora + 3 * MIN * 1000;
      p.tempo = 0;
      p.longo = false;
    }
    p.visto = agora;
    p.tempo += seg;
    if (agora - this.ultimaDoMundo < MIN * 1000) return;
    if (agora < p.novoAte) {
      if (this.reagir(agora, `abrir:${id}`, {}, { gesto: r.gesto })) p.novoAte = 0;
    } else if (
      !p.longo &&
      p.tempo >= 60 * MIN &&
      this.reagir(agora, `ficar:${id}`, { tempo: duracao(p.tempo) }, { humor: 'surpreso' })
    )
      p.longo = true;
  }

  // "jogo", "estudo" ou "outro", conforme as listas do config.json.
  classificar(s) {
    const proc = normal(s.processo),
      tit = normal(s.titulo);
    if (this.emPartida || this.config.jogos.some((j) => normal(j) === proc)) return 'jogo';
    const e = this.config.estudo;
    if (e.programas.some((p) => normal(p) === proc) || e.titulos.some((t) => t && tit.includes(normal(t)))) return 'estudo';
    return 'outro';
  }

  // O coração: roda a cada 2 segundos com o que os sensores viram (s) e quanto tempo passou (seg).
  tick(agora, s, seg) {
    this.relogio = agora;
    seg = Math.max(0, Math.min(seg, 10)); // PC que dormiu não vira 8h de jogo
    if (this.dia.dia !== diaDe(agora)) {
      this.aoVirarDia?.(this.dia);
      this.dia = this.diaNovo(agora);
    }
    const antes = this.humor(agora),
      poseAntes = this.poseAtual;
    if (this.fala && agora > this.falaAte) this.fala = null;

    this.atividade = this.classificar(s);
    // videoaula deixa o mouse parado, então estudo tolera mais tempo
    const limite = this.atividade === 'estudo' ? 1200 : 300;
    const estavaAusente = this.ausente;
    this.ausente = !this.emPartida && s.ociosoSeg > limite;

    let voltouDepoisDe = 0;
    if (this.ausente && !estavaAusente) this.ausenteDesde = agora - s.ociosoSeg * 1000;
    if (!this.ausente && estavaAusente) voltouDepoisDe = agora - this.ausenteDesde;

    if (!this.ausente) {
      this.dia.ativo += seg;
      this.semPausa += seg;
      if (this.atividade === 'jogo') {
        this.dia.jogo += seg;
        this.sessaoJogo += seg;
        this.semJogo = 0;
      }
      if (this.atividade === 'estudo') this.dia.estudo += seg;
    } else this.semPausa = 0;
    if (this.atividade !== 'jogo' || this.ausente) {
      this.semJogo += seg;
      if (this.semJogo > 20 * MIN) {
        this.sessaoJogo = 0;
        this.proximoAvisoJogo = 0;
      }
    }

    this.regras(agora);
    this.mundo(agora, s, seg, voltouDepoisDe);
    if (antes !== this.humor(agora) || poseAntes !== this.pose(agora) || estavaAusente !== this.ausente) this.avisarMudanca();
  }

  // Cuidados com a pessoa, em ordem de importância. No máximo uma fala por vez.
  regras(agora) {
    const c = this.config,
      d = new Date(agora),
      h = d.getHours();
    const hhmm = `${String(h).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    for (const l of c.lembretes) {
      const chave = `lembrete ${l.hora} ${l.texto}`;
      if (l.hora === hhmm && (!l.dias?.length || l.dias.includes(d.getDay())) && !this.dia.feitos[chave]) {
        this.dia.feitos[chave] = 1;
        this.avisar(agora, l.texto);
      }
    }
    if (this.fila.length && !this.emPartida && !this.ausente && !this.fala) {
      const i = this.fila.shift();
      return this.dizer(agora, i.texto, { humor: i.humor, seg: 20, conta: false, tipo: 'aviso' });
    }
    if (!this.podeFalar(agora)) return;

    if (!this.proximoAvisoJogo) this.proximoAvisoJogo = c.avisoJogoMin * MIN;
    if (this.sessaoJogo >= this.proximoAvisoJogo) {
      this.proximoAvisoJogo = this.sessaoJogo + c.repetirAvisoJogoMin * MIN;
      this.semPausa = 0;
      return this.dizer(
        agora,
        this.frase('jogo', { tempo: duracao(this.sessaoJogo) }, this.sessaoJogo >= 4 * 3600 ? ['muito'] : []),
        { humor: 'bravo', tipo: 'jogo' },
      );
    }
    if (h >= c.horaDormir && h < INICIO_DO_DIA && !this.dia.feitos.dormir) {
      this.dia.feitos.dormir = 1;
      return this.dizer(agora, this.frase('dormir', { hora: hhmm }), { humor: 'sono', tipo: 'dormir' });
    }
    const e = c.estudo;
    if (e.ativo && h >= e.perguntarAsHoras && this.dia.estudou === null && agora >= this.dia.adiarEstudo) {
      if (this.dia.estudo >= e.metaMin * MIN) {
        this.dia.estudou = true;
        return this.dizer(agora, this.frase('metaEstudo', { tempo: duracao(this.dia.estudo) }), {
          humor: 'feliz',
          tipo: 'estudo',
        });
      }
      this.dia.adiarEstudo = agora + 3600e3;
      return this.dizer(agora, this.frase('estudo'), {
        humor: 'surpreso',
        tipo: 'estudo',
        botoes: [
          { valor: 'sim', texto: 'Já' },
          { valor: 'nao', texto: 'Hoje não' },
          { valor: 'depois', texto: 'Daqui a pouco' },
        ],
      });
    }
    if (this.semPausa >= c.pausaCadaMin * MIN) {
      this.semPausa = 0;
      return this.dizer(agora, this.frase('pausa', { tempo: duracao(c.pausaCadaMin * MIN) }), { humor: 'normal', tipo: 'pausa' });
    }
    if (agora - this.ultimoCarinho >= c.carinhoCadaMin * MIN * 1000) {
      this.ultimoCarinho = agora - c.carinhoCadaMin * MIN * 500; // volta a pedir na metade do tempo
      return this.dizer(agora, this.frase('carinho'), { humor: 'carente', tipo: 'carinho' });
    }
  }

  // Ganhou carinho: agradece, e perdoa se estava emburrado.
  carinho(agora) {
    this.relogio = agora;
    this.ultimoCarinho = agora;
    this.dia.carinhos++;
    if (this.emburrado(agora)) {
      this.emburradoAte = 0;
      this.arremessos = [];
      this.toques = [];
      return this.dizer(agora, this.frase('perdoado'), { humor: 'carinho', seg: 5, conta: false, tipo: 'obrigado' });
    }
    this.dizer(agora, this.frase('obrigado'), { humor: 'carinho', seg: 5, conta: false, tipo: 'obrigado' });
  }
  // Brincadeira que a pessoa começou. Nunca passa por cima de uma fala importante.
  brincadeira(agora, tipo) {
    this.relogio = agora;
    if (tipo === 'arremesso') {
      // quatro em 10 minutos e ele emburra, até ganhar carinho (ou passar 1 hora)
      this.arremessos = [...this.arremessos.filter((t) => agora - t < 600e3), agora];
      if (this.arremessos.length >= 4) {
        this.emburradoAte = agora + 3600e3;
        tipo = 'emburrado';
      }
    }
    if (this.emPartida || (this.fala && !['brincar', 'obrigado', 'reacao'].includes(this.fala.tipo))) return;
    const humor = { arremesso: 'surpreso', cutucada: 'surpreso', cutucadaDemais: 'bravo', emburrado: 'bravo' }[tipo] || 'feliz';
    this.dizer(agora, this.frase(tipo), { humor, seg: 3.5, conta: false, tipo: 'brincar' });
  }
  // Cliques nele. Quatro em 12 segundos, ou três de uma vez, já é demais.
  cutucar(agora, vezes = 1) {
    this.toques = [...this.toques.filter((t) => agora - t < 12e3), ...Array(Math.max(1, Math.min(vezes || 1, 10))).fill(agora)];
    this.brincadeira(agora, this.toques.length >= 4 || vezes >= 3 || this.emburrado(agora) ? 'cutucadaDemais' : 'cutucada');
  }
  // Acompanha o que você faz: no Claude ou no Antigravity, ele senta com o notebook.
  pose(agora) {
    const r =
      this.config.reagir &&
      !this.ausente &&
      !this.emPartida &&
      agora - this.progDesde >= 3000 &&
      (this.config.reacoes || []).find((x) => x.id === this.progAtual);
    return (this.poseAtual = (r && r.pose) || '');
  }
  // Está de mal? Passa com carinho ou depois de 1 hora.
  emburrado(agora) {
    return agora < this.emburradoAte;
  }
  // Resposta aos botões do "já estudou hoje?".
  responder(agora, valor) {
    this.relogio = agora;
    if (this.fala?.tipo !== 'estudo') return;
    if (valor === 'sim') {
      this.dia.estudou = true;
      this.dizer(agora, this.frase('estudouSim'), { humor: 'feliz', seg: 8, conta: false });
    } else if (valor === 'nao') {
      this.dia.estudou = false;
      this.dizer(agora, this.frase('estudouNao'), { humor: 'triste', seg: 8, conta: false });
    } else if (valor === 'depois') {
      this.dizer(agora, this.frase('estudouDepois'), { humor: 'normal', seg: 6, conta: false });
    }
  }

  // Eventos da partida de LoL. Só reage com cara e frase curta, sem som.
  partida(agora, ev) {
    this.relogio = agora;
    if (ev.tipo === 'inicio') this.emPartida = true;
    if (ev.tipo === 'fim') this.emPartida = false;
    const mapa = { inicio: 'foco', morte: 'triste', abate: 'feliz', vitoria: 'feliz', derrota: 'triste' };
    if (!mapa[ev.tipo]) return this.avisarMudanca();
    const importante = ev.tipo !== 'morte' && ev.tipo !== 'abate';
    if (!importante && agora - this.ultimaReacao < 20000) return;
    this.ultimaReacao = agora;
    this.dizer(agora, this.frase(ev.tipo, { n: ev.n }), { humor: mapa[ev.tipo], seg: 7, conta: false, tipo: 'partida' });
  }

  // A cara dele agora. A fala atual manda; depois vêm sono, foco, bravo e carente.
  humor(agora) {
    if (this.humorTemp && agora < this.humorTemp.ate && this.fala) return this.humorTemp.humor;
    if (this.ausente) return 'sono';
    if (this.emPartida) return 'foco';
    if (this.emburrado(agora)) return 'bravo';
    if (agora - this.ultimoCarinho > this.config.carinhoCadaMin * MIN * 1000) return 'carente';
    return 'normal';
  }
  // Tudo o que um corpo precisa para se desenhar. Formato descrito em PROTOCOLO.md.
  estado(agora = Date.now()) {
    return {
      pose: this.pose(agora),
      emburrado: this.emburrado(agora),
      animado: this.dia.carinhos >= 5 && !this.emburrado(agora), // 5 carinhos deixam o dia dele mais animado
      humor: this.humor(agora),
      fala: this.fala,
      atividade: this.ausente ? 'ausente' : this.atividade,
      hoje: {
        jogoMin: Math.floor(this.dia.jogo / 60),
        estudoMin: Math.floor(this.dia.estudo / 60),
        ativoMin: Math.floor(this.dia.ativo / 60),
        carinhos: this.dia.carinhos,
      },
      ajustes: {
        nome: this.config.nome,
        personalidade: this.config.personalidade,
        som: this.config.som,
        reagir: this.config.reagir,
        metaMin: this.config.estudo.metaMin,
        maxFalasPorDia: this.config.maxFalasPorDia,
      },
    };
  }
}
module.exports = { Cerebro, duracao, diaDe };
