// O lado sapeca do Zelo: andar, rolar, cair, ser arremessado e jogar bola.
// Só contas, sem Electron: recebe tempo e espaço, devolve posição. Dá para testar no Node.
// (x, y) do robô é o ponto do chão embaixo dele; o da bola é o centro.

(() => {
  'use strict';
  const G = 2600,
    RAIO = 26;
  const GESTOS = { acenar: 1.8, danca: 2.8, cambalhota: 1.1, pular: 1.2, espreguicar: 2.4, sentar: 7, bocejar: 1.8, susto: 0.6 };
  const RITMO = { quietinho: [60, 120], normal: [25, 60], sapeca: [8, 20] };
  const CARDAPIO = {
    quietinho: { acenar: 1, espreguicar: 2 },
    normal: { andar: 6, acenar: 1, danca: 1, cambalhota: 1, pular: 1, espreguicar: 1, rolar: 1 },
    sapeca: { andar: 3, correr: 2, acenar: 1, danca: 2, cambalhota: 2, pular: 1, rolar: 3, mouse: 2, bola: 2 },
  };
  // Vontades, de 0 a 1. Enchem com o tempo e mudam o que ele escolhe fazer.
  const TEDIO = 1 / (20 * 60), // 20 minutos sem ninguém brincar e ele se vira sozinho
    SAUDADE = 1 / (45 * 60),
    DESCANSO = 1 / 90,
    CUSTO = { andar: 0.012, correr: 0.06, rolar: 0.06, danca: 0.05, cambalhota: 0.06, pular: 0.05, chutar: 0.05 }; // por segundo
  const lim = (v, a, b) => Math.max(a, Math.min(Math.max(a, b), v));

  class Vida {
    constructor({ x, y, tam, energia = 'normal', gravidade = true, rnd = Math.random, evento = () => {} }) {
      Object.assign(this, { x, y, tam, energia, gravidade, rnd, evento });
      this.vx = this.vy = 0;
      this.noAr = false;
      this.preso = false;
      this.destino = null;
      this.trava = 0;
      this.bola = null;
      this.animAtual = '';
      this.folego = 1;
      this.tedio = this.saudade = 0;
      this.agendar();
    }
    // Sorteia quanto falta para a próxima arte. Calmo (você joga ou estuda) espera bem mais.
    agendar(calmo) {
      const [a, b] = calmo ? [90, 180] : RITMO[this.energia];
      const ritmo = calmo ? 1 : (this.animado ? 0.6 : 1) * (1 - 0.4 * this.tedio) * (1.6 - 0.6 * this.folego);
      this.espera = (a + this.rnd() * (b - a)) * ritmo;
    }
    // A pessoa brincou, cutucou ou fez carinho: passa o tédio e a saudade.
    atencao() {
      this.tedio = this.saudade = 0;
    }
    // O tempo mexe com ele. conta = tem alguém no PC para ele sentir falta.
    sentir(dt, conta) {
      if (conta) {
        this.tedio = Math.min(1, this.tedio + dt * TEDIO);
        this.saudade = Math.min(1, this.saudade + dt * SAUDADE);
      }
      const custo = CUSTO[this.fazendo];
      this.folego = lim(this.folego + dt * (custo ? -custo : this.fazendo === 'sentar' ? DESCANSO * 5 : DESCANSO), 0, 1);
    }
    // Avisa a página da animação nova, só quando muda.
    anim(nome, dir = 1) {
      const k = nome + (nome ? dir : '');
      if (k !== this.animAtual) {
        this.animAtual = k;
        this.fazendo = nome;
        this.evento('anim', nome, dir);
      }
    }
    // Faz um gesto parado no lugar (veja GESTOS) e só depois volta à vida normal.
    gesto(nome) {
      this.destino = null;
      this.trava = GESTOS[nome];
      this.animAtual = '';
      this.anim(nome);
    }
    // Vai até x andando, correndo ou rolando.
    ir(x, estilo, aoChegar) {
      this.destino = { x, estilo, aoChegar };
    }
    // Precisa de um quadro novo a cada atualização do monitor? Se não, a página descansa.
    mexendo(area) {
      return !!(
        this.preso ||
        this.noAr ||
        (this.trava > 0 && this.fazendo !== 'sentar') || // sentado não se mexe: a página descansa junto
        this.destino ||
        this.bola ||
        (this.gravidade && this.y < area.y + area.height - 1)
      );
    }
    parar() {
      if (this.destino) {
        this.destino = null;
        this.anim('');
      }
    }

    // A pessoa segurou o robô.
    pegar() {
      this.preso = true;
      this.atencao();
      this.noAr = false;
      this.destino = null;
      this.trava = 0;
      this.vx = this.vy = 0;
    }
    // Soltou, com a velocidade da mão: cai no chão ou sai voando.
    soltar(vx = 0, vy = 0) {
      this.preso = false;
      this.anim('');
      if (!this.gravidade) return;
      this.vx = lim(vx, -2600, 2600);
      this.vy = lim(vy, -2600, 2600);
      this.noAr = true;
      this.arremessado = Math.hypot(this.vx, this.vy) > 900;
      if (this.arremessado) this.evento('fala', 'arremesso');
    }

    // Faz a bola aparecer. Com a bola já em jogo, renova a brincadeira.
    jogarBola(area) {
      if (this.bola) {
        this.bola.chutes = 0;
        this.bola.tempo = 0;
        return;
      }
      const lado = this.x < area.x + area.width / 2 ? 1 : -1;
      this.bola = {
        x: this.x + lado * this.tam * 0.3,
        y: this.y - this.tam * 0.6,
        vx: lado * 420,
        vy: -700,
        ang: 0,
        chutes: 0,
        tempo: 0,
        presa: false,
      };
      this.destino = null;
      this.trava = 0.8;
      this.evento('bola', true);
    }
    guardarBola() {
      if (this.bola) {
        this.bola = null;
        this.parar();
        this.evento('bola', false);
        this.agendar();
      }
    }
    pegarBola() {
      const b = this.bola;
      if (b) {
        b.presa = true;
        b.chutes = 0;
        b.tempo = 0;
      }
    }
    soltarBola(vx, vy) {
      const b = this.bola;
      if (b) {
        b.presa = false;
        b.vx = lim(vx, -3000, 3000);
        b.vy = lim(vy, -3000, 3000);
        b.tempo = 0;
      }
    }

    // Um passo da física. Ordem: na mão, no ar, preso num gesto, atrás da bola, andando, pensando na próxima arte.
    tick(dt, { area, quieto = false, calmo = false, ocupado = false, mouse = null, conta = true }) {
      dt = Math.min(dt, 0.05);
      const chao = area.y + area.height,
        meio = this.tam * 0.44,
        esq = area.x + meio,
        dir = area.x + area.width - meio;
      this.tickBola(dt, area, chao, quieto);
      this.sentir(dt, conta && !quieto);
      if (this.preso) return;

      if (this.noAr || (this.gravidade && this.y < chao - 1)) {
        this.noAr = true;
        this.destino = null;
        this.vy += G * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        if (this.x < esq || this.x > dir) {
          this.x = lim(this.x, esq, dir);
          this.vx *= -0.6;
        }
        if (this.y - this.tam < area.y && this.vy < 0) {
          this.y = area.y + this.tam;
          this.vy *= -0.4;
        }
        this.anim('caindo');
        if (this.y >= chao) {
          this.y = chao;
          this.vx *= 0.6;
          if (this.vy > 500) this.vy *= -0.38;
          else {
            this.noAr = false;
            this.vx = this.vy = 0;
            this.evento('parou');
            if (this.arremessado) {
              this.arremessado = false;
              this.trava = 2;
              this.anim('tonto');
            } else {
              this.trava = 0.35; // amassa um pouco ao tocar o chão
              this.anim('pousar');
            }
          }
        }
        return;
      }
      if (this.gravidade) this.y = chao;
      this.x = lim(this.x, esq, dir);

      if (this.trava > 0) {
        this.trava -= dt;
        if (this.trava <= 0) this.anim('');
        return;
      }
      if (quieto || ocupado) return this.parar();
      if (this.bola) this.irAtrasDaBola(esq, dir);
      if (this.destino) return this.andar(dt, esq, dir);
      if (this.bola) return;

      this.espera -= dt;
      if (this.espera <= 0) {
        this.agendar(calmo);
        this.aprontar(area, calmo, mouse);
      }
    }

    // Aproxima do destino. Quem chega rolando fica tonto.
    andar(dt, esq, dir) {
      const d = this.destino,
        alvo = lim(d.x, esq, dir),
        falta = alvo - this.x,
        s = Math.sign(falta);
      const v = this.tam * { andar: 0.45, correr: 1.4, rolar: 1.93 }[d.estilo] * (0.6 + 0.4 * this.folego) * dt;
      if (Math.abs(falta) <= v) {
        this.x = alvo;
        this.destino = null;
        this.anim('');
        this.evento('parou');
        if (d.estilo === 'rolar') {
          this.trava = 1.6;
          this.anim('tonto');
        }
        d.aoChegar?.();
      } else {
        this.x += s * v;
        this.anim(d.estilo, s);
      }
    }

    // Escolhe a próxima arte no CARDAPIO; número maior sai mais vezes.
    aprontar(area, calmo, mouse) {
      if (this.preferido && this.rnd() < 0.3) return this.gesto(this.preferido); // sexta dança, domingo boceja
      // vontade forte passa na frente do sorteio
      if (this.folego < 0.3) return this.gesto(this.rnd() < 0.3 ? 'bocejar' : 'sentar');
      if (!calmo && this.energia !== 'quietinho') {
        if (this.saudade >= 1 && mouse && mouse.x > area.x && mouse.x < area.x + area.width) {
          this.saudade = 0.5; // foi até você; se ninguém ligar, tenta de novo mais tarde
          return this.ir(mouse.x, 'andar', () => this.gesto('acenar'));
        }
        if (this.tedio >= 1) {
          this.tedio = 0.3;
          return this.jogarBola(area);
        }
      }
      const c = CARDAPIO[calmo ? 'quietinho' : this.energia];
      let n = this.rnd() * Object.values(c).reduce((a, b) => a + b, 0),
        o = 'acenar';
      for (const k in c) {
        n -= c[k];
        if (n <= 0) {
          o = k;
          break;
        }
      }
      if (GESTOS[o]) return this.gesto(o);
      if (o === 'bola') return this.jogarBola(area);
      if (o === 'mouse' && mouse && mouse.x > area.x && mouse.x < area.x + area.width)
        return this.ir(mouse.x, 'correr', () => this.gesto('pular'));
      if (o === 'mouse') o = 'correr';
      const lado = this.x < area.x + area.width / 2 ? 1 : -1,
        passo = (1 + this.rnd() * 2.5) * this.tam;
      this.ir(this.x + (this.rnd() < 0.75 ? lado : -lado) * passo, o);
    }

    // Espera a bola acalmar, corre até ela e chuta.
    irAtrasDaBola(esq, dir) {
      const b = this.bola,
        perto = this.tam * 0.36 + RAIO,
        s = Math.sign(b.x - this.x) || 1;
      if (b.presa || !b.noChao || Math.abs(b.vx) > 320) {
        if (Math.abs(b.x - this.x) < perto * 1.6) this.parar();
        return;
      }
      if (Math.abs(b.x - this.x) <= perto + 6) {
        this.destino = null;
        this.trava = 0.55;
        this.animAtual = '';
        this.anim('chutar', s);
        b.vx = s * (500 + this.rnd() * 700);
        b.vy = -(350 + this.rnd() * 800);
        b.noChao = false;
        b.chutes++;
      } else this.ir(b.x - s * perto, 'correr');
    }

    // Física da bola: gravidade, paredes, quique e atrito. Some depois de 7 chutes ou 60 segundos.
    tickBola(dt, area, chao, quieto) {
      const b = this.bola;
      if (!b) return;
      if (quieto) return this.guardarBola();
      if (b.presa) return;
      b.tempo += dt;
      if (b.chutes >= 7 || b.tempo > 60) {
        this.guardarBola();
        return this.gesto('acenar');
      }
      b.vy += G * 0.8 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.noChao = false;
      const e = area.x + RAIO,
        d = area.x + area.width - RAIO;
      if (b.x < e || b.x > d) {
        b.x = lim(b.x, e, d);
        b.vx *= -0.75;
      }
      if (b.y < area.y + RAIO) {
        b.y = area.y + RAIO;
        b.vy = Math.abs(b.vy) * 0.6;
      }
      if (b.y >= chao - RAIO) {
        b.y = chao - RAIO;
        b.noChao = true;
        if (b.vy > 220) b.vy *= -0.62;
        else b.vy = 0;
        b.vx *= Math.exp(-0.9 * dt);
        if (Math.abs(b.vx) < 8) b.vx = 0;
      }
      b.ang += (b.vx * dt) / RAIO;
    }
  }
  if (typeof module === 'object') module.exports = { Vida, RAIO };
  else window.Vida = Vida;
})();
