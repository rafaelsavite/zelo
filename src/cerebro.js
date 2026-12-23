'use strict';
// O cérebro do Zelo. Não sabe nada de janela, tela ou hardware:
// recebe o que os sensores veem e devolve humor + fala.
// Trocar o corpo (tela, ESP32...) não mexe neste arquivo.

const MIN = 60;
const INICIO_DO_DIA = 5; // madrugada ainda conta como "ontem"

const normal = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function diaDe(ms) {
  const d = new Date(ms - INICIO_DO_DIA * 3600e3);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function duracao(seg) {
  const m = Math.floor(seg / 60), h = Math.floor(m / 60), r = m % 60;
  if (!h) return `${m} min`;
  return r ? `${h}h${String(r).padStart(2, '0')}` : (h === 1 ? '1 hora' : `${h} horas`);
}

class Cerebro {
  constructor({ config, falas, salvo, agora = Date.now(), aleatorio = Math.random }) {
    this.config = config; this.falas = falas; this.aleatorio = aleatorio;
    this.ouvintes = [];
    this.sessaoJogo = 0; this.semJogo = 0; this.proximoAvisoJogo = 0;
    this.semPausa = 0; this.emPartida = false; this.fila = [];
    this.fala = null; this.humorTemp = null; this.ultimaReacao = 0; this.ultimaFrase = {};
    this.atividade = 'outro'; this.ausente = false;
    this.ultimoCarinho = agora; this.ultimaFala = 0;
    this.dia = salvo && salvo.dia === diaDe(agora) ? { ...this.diaNovo(agora), ...salvo } : this.diaNovo(agora);
  }
  diaNovo(agora) { return { dia: diaDe(agora), jogo: 0, estudo: 0, ativo: 0, falas: 0, carinhos: 0, estudou: null, feitos: {}, adiarEstudo: 0 }; }
  aoMudar(f) { this.ouvintes.push(f); }
  avisarMudanca() { for (const f of this.ouvintes) f(this.estado()); }

  frase(tipo, vars = {}) {
    const lista = (this.falas[this.config.personalidade] || this.falas.fofo)[tipo] || [];
    if (!lista.length) return '';
    let i = Math.floor(this.aleatorio() * lista.length);
    if (lista.length > 1 && i === this.ultimaFrase[tipo]) i = (i + 1) % lista.length;
    this.ultimaFrase[tipo] = i;
    const v = { nome: this.config.nome || 'você aí', ...vars };
    return lista[i].replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
  }

  // Fala espontânea: respeita limite diário, intervalo e silêncio na partida.
  podeFalar(agora) {
    return !this.emPartida && !this.ausente && !this.fala
      && this.dia.falas < this.config.maxFalasPorDia
      && agora - this.ultimaFala >= this.config.intervaloMinimoMin * MIN * 1000;
  }
  dizer(agora, texto, { humor = 'normal', botoes = [], seg = 14, conta = true, tipo = '' } = {}) {
    if (!texto) return;
    this.fala = { id: `${agora}-${Math.floor(this.aleatorio() * 1e6)}`, texto, botoes, tipo };
    this.falaAte = agora + (botoes.length ? 180 : seg) * 1000;
    this.humorTemp = { humor, ate: this.falaAte };
    if (conta) { this.dia.falas++; this.ultimaFala = agora; }
    this.avisarMudanca();
  }

  // Avisos pedidos por alguém (lembrete, Claude, script): não gastam o limite diário.
  avisar(agora, texto, humor = 'surpreso') {
    const item = { texto: String(texto).slice(0, 240), humor };
    if (this.emPartida || this.ausente || this.fala) { if (this.fila.length < 10) this.fila.push(item); }
    else this.dizer(agora, item.texto, { humor, seg: 20, conta: false, tipo: 'aviso' });
  }

  classificar(s) {
    const proc = normal(s.processo), tit = normal(s.titulo);
    if (this.emPartida || this.config.jogos.some((j) => normal(j) === proc)) return 'jogo';
    const e = this.config.estudo;
    if (e.programas.some((p) => normal(p) === proc) || e.titulos.some((t) => t && tit.includes(normal(t)))) return 'estudo';
    return 'outro';
  }

  tick(agora, s, seg) {
    seg = Math.max(0, Math.min(seg, 10)); // PC que dormiu não vira 8h de jogo
    if (this.dia.dia !== diaDe(agora)) { this.aoVirarDia?.(this.dia); this.dia = this.diaNovo(agora); }
    const antes = this.humor(agora);
    if (this.fala && agora > this.falaAte) this.fala = null;

    this.atividade = this.classificar(s);
    // videoaula deixa o mouse parado, então estudo tolera mais tempo
    const limite = this.atividade === 'estudo' ? 1200 : 300;
    const estavaAusente = this.ausente;
    this.ausente = !this.emPartida && s.ociosoSeg > limite;

    if (!this.ausente) {
      this.dia.ativo += seg; this.semPausa += seg;
      if (this.atividade === 'jogo') { this.dia.jogo += seg; this.sessaoJogo += seg; this.semJogo = 0; }
      if (this.atividade === 'estudo') this.dia.estudo += seg;
    } else this.semPausa = 0;
    if (this.atividade !== 'jogo' || this.ausente) {
      this.semJogo += seg;
      if (this.semJogo > 20 * MIN) { this.sessaoJogo = 0; this.proximoAvisoJogo = 0; }
    }

    this.regras(agora);
    if (antes !== this.humor(agora) || estavaAusente !== this.ausente) this.avisarMudanca();
  }

  regras(agora) {
    const c = this.config, d = new Date(agora), h = d.getHours();
    const hhmm = `${String(h).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    for (const l of c.lembretes) {
      const chave = `lembrete ${l.hora} ${l.texto}`;
      if (l.hora === hhmm && (!l.dias?.length || l.dias.includes(d.getDay())) && !this.dia.feitos[chave]) {
        this.dia.feitos[chave] = 1; this.avisar(agora, l.texto);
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
      return this.dizer(agora, this.frase('jogo', { tempo: duracao(this.sessaoJogo) }), { humor: 'bravo', tipo: 'jogo' });
    }
    if (h >= c.horaDormir && h < INICIO_DO_DIA && !this.dia.feitos.dormir) {
      this.dia.feitos.dormir = 1;
      return this.dizer(agora, this.frase('dormir', { hora: hhmm }), { humor: 'sono', tipo: 'dormir' });
    }
    const e = c.estudo;
    if (e.ativo && h >= e.perguntarAsHoras && this.dia.estudou === null && agora >= this.dia.adiarEstudo) {
      if (this.dia.estudo >= e.metaMin * MIN) {
        this.dia.estudou = true;
        return this.dizer(agora, this.frase('metaEstudo', { tempo: duracao(this.dia.estudo) }), { humor: 'feliz', tipo: 'estudo' });
      }
      this.dia.adiarEstudo = agora + 3600e3;
      return this.dizer(agora, this.frase('estudo'), {
        humor: 'surpreso', tipo: 'estudo',
        botoes: [{ valor: 'sim', texto: 'Já' }, { valor: 'nao', texto: 'Hoje não' }, { valor: 'depois', texto: 'Daqui a pouco' }],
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

  carinho(agora) {
    this.ultimoCarinho = agora; this.dia.carinhos++;
    this.dizer(agora, this.frase('obrigado'), { humor: 'carinho', seg: 5, conta: false, tipo: 'obrigado' });
  }
  // Brincadeira que a pessoa começou. Nunca passa por cima de uma fala importante.
  brincadeira(agora, tipo) {
    if (this.emPartida || (this.fala && !['brincar', 'obrigado'].includes(this.fala.tipo))) return;
    this.dizer(agora, this.frase(tipo), { humor: tipo === 'arremesso' ? 'surpreso' : 'feliz', seg: 3.5, conta: false, tipo: 'brincar' });
  }
  responder(agora, valor) {
    if (this.fala?.tipo !== 'estudo') return;
    if (valor === 'sim') { this.dia.estudou = true; this.dizer(agora, this.frase('estudouSim'), { humor: 'feliz', seg: 8, conta: false }); }
    else if (valor === 'nao') { this.dia.estudou = false; this.dizer(agora, this.frase('estudouNao'), { humor: 'triste', seg: 8, conta: false }); }
    else if (valor === 'depois') { this.dizer(agora, this.frase('estudouDepois'), { humor: 'normal', seg: 6, conta: false }); }
  }

  // Eventos da partida de LoL. Só reage com cara e frase curta, sem som.
  partida(agora, ev) {
    if (ev.tipo === 'inicio') this.emPartida = true;
    if (ev.tipo === 'fim') this.emPartida = false;
    const mapa = { inicio: 'foco', morte: 'triste', abate: 'feliz', vitoria: 'feliz', derrota: 'triste' };
    if (!mapa[ev.tipo]) return this.avisarMudanca();
    const importante = ev.tipo !== 'morte' && ev.tipo !== 'abate';
    if (!importante && agora - this.ultimaReacao < 20000) return;
    this.ultimaReacao = agora;
    this.dizer(agora, this.frase(ev.tipo, { n: ev.n }), { humor: mapa[ev.tipo], seg: 7, conta: false, tipo: 'partida' });
  }

  humor(agora) {
    if (this.humorTemp && agora < this.humorTemp.ate && this.fala) return this.humorTemp.humor;
    if (this.ausente) return 'sono';
    if (this.emPartida) return 'foco';
    if (agora - this.ultimoCarinho > this.config.carinhoCadaMin * MIN * 1000) return 'carente';
    return 'normal';
  }
  estado(agora = Date.now()) {
    return {
      humor: this.humor(agora), fala: this.fala, atividade: this.ausente ? 'ausente' : this.atividade,
      hoje: { jogoMin: Math.floor(this.dia.jogo / 60), estudoMin: Math.floor(this.dia.estudo / 60), ativoMin: Math.floor(this.dia.ativo / 60), carinhos: this.dia.carinhos },
      ajustes: { nome: this.config.nome, personalidade: this.config.personalidade, som: this.config.som, metaMin: this.config.estudo.metaMin, maxFalasPorDia: this.config.maxFalasPorDia },
    };
  }
}
module.exports = { Cerebro, duracao, diaDe };
