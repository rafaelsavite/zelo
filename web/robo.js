// O rosto do Zelo. Recebe humor e direção do olhar, não sabe de mais nada.
// Humores: normal feliz triste bravo surpreso sono carente carinho foco
(() => {
  const SVG = `<svg viewBox="0 0 400 420" role="img" aria-label="Zelo, um robozinho" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="z-corpo"><path d="M200 74c92 0 142 46 142 142 0 98-48 150-142 150S58 314 58 216C58 120 108 74 200 74Z"/></clipPath>
    <clipPath id="z-visor"><rect x="92" y="138" width="216" height="134" rx="60"/></clipPath>
  </defs>
  <ellipse class="z-sombra" cx="200" cy="392" rx="128" ry="13" fill="#000" opacity=".22"/>
  <g class="z-tudo">
    <path class="z-perna-e" d="M122 352h56v26a10 10 0 0 1-10 10h-42a14 14 0 0 1-14-14c0-10 4-16 10-22Z" fill="#7A2E63"/>
    <path class="z-perna-d" d="M278 352h-56v26a10 10 0 0 0 10 10h42a14 14 0 0 0 14-14c0-10-4-16-10-22Z" fill="#7A2E63"/>
    <g class="z-antena"><path d="M200 84C198 58 206 44 224 36" fill="none" stroke="#7A2E63" stroke-width="9" stroke-linecap="round"/>
      <path class="z-folha" d="M220 38c2-20 20-30 46-26-2 24-20 36-46 26Z" fill="#FFF4DC"/></g>
    <path class="z-braco-e" d="M66 236c-26 6-38 24-34 48 3 14 22 14 25 0 2-12 8-18 18-22Z" fill="#E8A92E"/>
    <path class="z-braco-d" d="M334 236c26 6 38 24 34 48-3 14-22 14-25 0-2-12-8-18-18-22Z" fill="#E8A92E"/>
    <g clip-path="url(#z-corpo)">
      <rect x="50" y="66" width="300" height="310" fill="#FFC94A"/>
      <path d="M50 300c70 50 230 54 300-34v120H50Z" fill="#EFB035"/>
      <path d="M92 150c12-36 44-56 90-60" fill="none" stroke="#FFE7A6" stroke-width="12" stroke-linecap="round"/>
    </g>
    <g class="z-rosto">
      <rect x="92" y="138" width="216" height="134" rx="60" fill="#2A1230"/>
      <g clip-path="url(#z-visor)">
        <path d="M92 232c60 34 160 34 216-6v60H92Z" fill="#3B1C43"/>
        <g class="z-olhar">
          <g class="z-bochechas" fill="#FF6B4A"><ellipse cx="126" cy="230" rx="15" ry="8"/><ellipse cx="274" cy="230" rx="15" ry="8"/></g>
          <g class="z-abertos"><rect class="z-oe" x="140" y="166" width="38" height="58" rx="19" fill="#FFF4DC"/><rect class="z-od" x="222" y="166" width="38" height="58" rx="19" fill="#FFF4DC"/></g>
          <g class="z-arcos" fill="none" stroke="#FFF4DC" stroke-width="11" stroke-linecap="round"><path d="M138 206q21-32 42 0"/><path d="M220 206q21-32 42 0"/></g>
          <g class="z-fechados" fill="none" stroke="#FFF4DC" stroke-width="9" stroke-linecap="round"><path d="M138 200q21 18 42 0"/><path d="M220 200q21 18 42 0"/></g>
          <rect class="z-pe" x="126" y="116" width="66" height="50" fill="#2A1230"/><rect class="z-pd" x="208" y="116" width="66" height="50" fill="#2A1230"/>
          <path class="z-boca" fill="none" stroke="#FFF4DC" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </g>
    </g>
    <circle cx="200" cy="318" r="13" fill="#7A2E63"/><circle class="z-luz" cx="200" cy="318" r="7" fill="#FF6B4A"/>
  </g>
  <g class="z-extras"></g></svg>`;
  const CSS = `.zelo svg{width:100%;height:100%;display:block;overflow:visible;touch-action:none;user-select:none}
  .zelo *{transform-box:fill-box}.z-rosto,.z-olhar{transform-box:view-box!important}
  .z-tudo{transform-origin:50% 100%}
  .z-antena{transform-box:view-box!important;transform-origin:200px 84px}
  .z-pe,.z-pd{transform-origin:50% 50%;transition:transform .25s}.z-oe,.z-od{transform-origin:50% 50%;transition:transform .12s}
  .z-bochechas{opacity:0;transition:opacity .3s}.z-arcos,.z-fechados{display:none}
  @keyframes z-pulo{0%,100%{transform:none}25%{transform:scale(1.06,.92)}55%{transform:translateY(-26px) scale(.97,1.04)}}
  @keyframes z-treme{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
  @keyframes z-dengo{25%{transform:rotate(-4deg)}75%{transform:rotate(4deg)}}
  @keyframes z-sobe{from{opacity:1;transform:translateY(0) scale(.6)}to{opacity:0;transform:translateY(-90px) scale(1.15)}}
  .z-sobe{animation:z-sobe 1.8s ease-out forwards}
  [data-h=feliz] .z-tudo{animation:z-pulo .6s ease-in-out 3}
  [data-h=surpreso] .z-tudo{animation:z-pulo .5s ease-in-out 1}
  [data-h=bravo] .z-tudo{animation:z-treme .12s linear 6}
  [data-h=carinho] .z-tudo{animation:z-dengo 1.8s ease-in-out infinite}
  [data-h=feliz] .z-arcos,[data-h=carinho] .z-arcos,[data-h=sono] .z-fechados{display:block}
  [data-h=feliz] .z-abertos,[data-h=carinho] .z-abertos,[data-h=sono] .z-abertos{display:none}
  [data-h=feliz] .z-bochechas,[data-h=carinho] .z-bochechas,[data-h=carente] .z-bochechas,.animado [data-h=normal] .z-bochechas{opacity:1}
  [data-h=bravo] .z-pe{transform:translateY(18px) rotate(20deg)}[data-h=bravo] .z-pd{transform:translateY(18px) rotate(-20deg)}
  [data-h=triste] .z-pe,[data-h=carente] .z-pe{transform:translateY(12px) rotate(-18deg)}[data-h=triste] .z-pd,[data-h=carente] .z-pd{transform:translateY(12px) rotate(18deg)}
  [data-h=foco] .z-pe,[data-h=foco] .z-pd{transform:translateY(20px)}
  .z-perna-e,.z-perna-d{transform-origin:50% 0}.z-braco-e{transform-origin:85% 5%}.z-braco-d{transform-origin:15% 5%}
  @keyframes z-passo{0%,100%{transform:none}25%{transform:translateY(-16px) rotate(10deg)}50%{transform:none}}
  @keyframes z-ginga{0%,100%{transform:rotate(-3.5deg)}50%{transform:rotate(3.5deg)}}
  @keyframes z-gira{to{transform:rotate(calc(360deg*var(--d,1)))}}
  @keyframes z-tchau{0%,100%{transform:rotate(-62deg)}50%{transform:rotate(-108deg)}}
  @keyframes z-danca{0%,100%{transform:translateX(-14px) rotate(-6deg)}25%{transform:translateY(-12px)}50%{transform:translateX(14px) rotate(6deg)}75%{transform:translateY(-12px)}}
  @keyframes z-estica{0%,100%{transform:none}40%,70%{transform:scale(.93,1.09)}}
  @keyframes z-camb{0%{transform:none}20%{transform:translateY(8px) scale(1.05,.92)}55%{transform:translateY(-34px) rotate(200deg)}90%{transform:rotate(360deg) scale(1.05,.94)}100%{transform:rotate(360deg)}}
  @keyframes z-zonzo{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
  @keyframes z-chute{40%{transform:rotate(calc(-55deg*var(--d,1))) translateY(-10px)}}
  @keyframes z-bate{0%,100%{transform:rotate(calc(var(--b)*50deg))}50%{transform:rotate(calc(var(--b)*98deg))}}
  .z-braco-e{--b:1}.z-braco-d{--b:-1}
  [data-a=andar] .z-tudo{animation:z-ginga .7s ease-in-out infinite}[data-a=correr] .z-tudo{animation:z-ginga .32s ease-in-out infinite}
  [data-a=andar] .z-perna-e{animation:z-passo .7s linear infinite}[data-a=andar] .z-perna-d{animation:z-passo .7s linear .35s infinite}
  [data-a=correr] .z-perna-e{animation:z-passo .32s linear infinite}[data-a=correr] .z-perna-d{animation:z-passo .32s linear .16s infinite}
  [data-a=rolar] .z-tudo{transform-origin:50% 56%;animation:z-gira 1.4s linear infinite}
  [data-a=cambalhota] .z-tudo{transform-origin:50% 56%;animation:z-camb 1.05s ease-in-out 1 both}
  [data-a=acenar] .z-braco-d{animation:z-tchau .45s ease-in-out infinite}
  [data-a=danca] .z-tudo{animation:z-danca .7s ease-in-out infinite}
  [data-a=danca] .z-braco-e,[data-a=danca] .z-braco-d,[data-a=caindo] .z-braco-e,[data-a=caindo] .z-braco-d,[data-a=pendurado] .z-braco-e,[data-a=pendurado] .z-braco-d{animation:z-bate .35s ease-in-out infinite}
  [data-a=pular] .z-tudo{animation:z-pulo .55s ease-in-out infinite}
  [data-a=espreguicar] .z-tudo{animation:z-estica 2.3s ease-in-out 1}[data-a=espreguicar] .z-braco-e,[data-a=espreguicar] .z-braco-d{transition:transform .5s;transform:rotate(calc(var(--b)*100deg))}
  [data-a=tonto] .z-tudo{animation:z-zonzo .8s ease-in-out infinite}
  [data-a=chutar] .z-perna-e,[data-a=chutar] .z-perna-d{animation:none}[data-a=chutar][data-lado=e] .z-perna-e,[data-a=chutar][data-lado=d] .z-perna-d{animation:z-chute .4s ease-out 1}
  [data-a=pendurado] .z-tudo{transform-origin:50% 0;animation:z-zonzo .9s ease-in-out infinite}
  [data-a=pendurado] .z-sombra,[data-a=caindo] .z-sombra{opacity:0!important}
  [data-a=tonto] .z-oe{transform:scaleY(.3)!important}[data-a=tonto] .z-od{transform:scaleY(.75)!important}
  @media(prefers-reduced-motion:reduce){.zelo *{animation:none!important;transition:none!important}}`;
  const BOCA = { normal: 'M189 236q11 8 22 0', feliz: 'M182 230q18 24 36 0', carinho: 'M186 234q7 9 14 0q7 9 14 0', triste: 'M188 244q12-11 24 0', carente: 'M190 242q10-8 20 0', bravo: 'M186 241h28', surpreso: 'M194 239a6 6 0 1 0 12 0a6 6 0 1 0-12 0', sono: 'M194 240q6 4 12 0', foco: 'M191 239h18' };

  class Robo {
    constructor(el) {
      if (!document.getElementById('z-css')) { const s = document.createElement('style'); s.id = 'z-css'; s.textContent = CSS; document.head.append(s); }
      el.classList.add('zelo'); el.innerHTML = SVG; this.el = el;
      this.$ = (c) => el.querySelector(c);
      this.x = this.y = this.ax = this.ay = 0; this.ultimoOlhar = 0; this.aoCarinho = null;
      this.humor('normal');
      this.calmo = matchMedia('(prefers-reduced-motion:reduce)'); this.escrito = {};
      // Só corre quando o olhar se mexe. Parado, respira a ~15 quadros por segundo:
      // animação infinita em CSS redesenharia tudo na taxa do monitor (144, 240 Hz...).
      this.passo = (t) => {
        const dt = Math.min(.1, (t - (this.antes ?? t)) / 1000), k = 1 - Math.exp(-9 * dt); this.antes = t;
        // sem ninguém por perto, olha em volta de vez em quando e volta pra você
        if (t - this.ultimoOlhar > 5000) { this.ultimoOlhar = t - 1500 - Math.random() * 2000; const q = Math.random(); this.ax = q < .5 ? 0 : (Math.random() * 2 - 1) * .8; this.ay = q < .5 ? 0 : (Math.random() * 2 - 1) * .5; }
        if (this.rumo) { this.ax = this.rumo * .9; this.ay = .1; }
        const mexendo = Math.abs(this.ax - this.x) + Math.abs(this.ay - this.y) > .01;
        if (mexendo) { this.x += (this.ax - this.x) * k; this.y += (this.ay - this.y) * k; }
        this.mover('.z-rosto', `translate(${(this.x * 11).toFixed(1)}px,${(this.y * 7).toFixed(1)}px)`);
        this.mover('.z-olhar', `translate(${(this.x * 17).toFixed(1)}px,${(this.y * 11).toFixed(1)}px)`);
        this.respirar(t / 1000);
        this.rapido = mexendo; this.timer = setTimeout(() => requestAnimationFrame(this.passo), mexendo ? 8 : 60);
      };
      requestAnimationFrame(this.passo);
      const piscar = () => {
        for (const o of ['.z-oe', '.z-od']) { const e = this.$(o); e.style.transform = 'scaleY(.08)'; setTimeout(() => { e.style.transform = ''; }, 130); }
        setTimeout(piscar, 2200 + Math.random() * 3800);
      };
      setTimeout(piscar, 1800);
      this.ouvirCarinho();
    }
    mover(c, v) { if (this.escrito[c] !== v) { this.escrito[c] = v; this.$(c).style.transform = v; } }
    respirar(s) {
      if (this.calmo.matches || this.h === 'foco' || this.el.closest('.calma')) { this.mover('.z-tudo', ''); return this.mover('.z-antena', ''); }
      const o = (1 - Math.cos(s * 2 * Math.PI / (this.h === 'sono' ? 6 : 3.8))) / 2;
      this.mover('.z-tudo', this.h === 'carente' ? `rotate(${(4 * Math.sin(s * 2 * Math.PI / 1.8)).toFixed(2)}deg)` : `scale(${(1 + .012 * o).toFixed(4)},${(1 - .016 * o).toFixed(4)})`);
      this.mover('.z-antena', `rotate(${(5 * o).toFixed(1)}deg)`);
    }
    humor(h) {
      if (!BOCA[h]) h = 'normal';
      if (h === this.h) return;
      this.h = h; this.el.dataset.h = h; this.$('.z-boca').setAttribute('d', BOCA[h]);
      clearInterval(this.loop);
      if (h === 'sono') this.loop = setInterval(() => this.subir('z', '#FFF4DC'), 2600);
      if (h === 'carinho') { this.subir('♥', '#FF6B4A'); this.loop = setInterval(() => this.subir('♥', '#FF6B4A'), 550); }
    }
    // Movimento do corpo, por cima do humor. '' = parado. ms = volta sozinho.
    anim(nome, dir = 1, ms = 0) {
      clearTimeout(this.fimAnim); delete this.el.dataset.a; void this.el.offsetWidth;
      this.el.style.setProperty('--d', dir); this.el.dataset.lado = dir < 0 ? 'e' : 'd';
      if (nome) this.el.dataset.a = nome;
      this.rumo = ['andar', 'correr', 'chutar'].includes(nome) ? dir : 0;
      if (ms) this.fimAnim = setTimeout(() => this.anim(''), ms);
    }
    subir(txt, cor) {
      if (document.hidden) return;
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.textContent = txt; t.setAttribute('x', 262 + Math.random() * 60); t.setAttribute('y', 96 + Math.random() * 20);
      t.setAttribute('fill', cor); t.setAttribute('font-size', 34); t.setAttribute('font-weight', 700); t.setAttribute('class', 'z-sobe');
      this.$('.z-extras').append(t); setTimeout(() => t.remove(), 1800);
    }
    // dx,dy em pixels de tela, a partir do rosto
    olhar(dx, dy) { const d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / 420); this.ax = dx / d * f; this.ay = dy / d * f; this.ultimoOlhar = performance.now(); if (!this.rapido && this.timer) { this.rapido = true; clearTimeout(this.timer); requestAnimationFrame(this.passo); } }
    centro() { const r = this.el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .49 }; }
    ouvirCarinho() { // esfregar o mouse (ou o dedo) em cima dele
      let soma = 0, px, py, t0 = 0, trava = 0;
      this.$('.z-tudo').addEventListener('pointermove', (e) => {
        if (e.buttons) { soma = 0; return; } // apertado é arrastar, não carinho
        if (e.timeStamp - t0 > 1500) { soma = 0; t0 = e.timeStamp; px = e.clientX; py = e.clientY; }
        soma += Math.hypot(e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY;
        if (soma > 480 && e.timeStamp > trava) { trava = e.timeStamp + 5000; soma = 0; this.aoCarinho?.(); }
      });
      this.$('.z-tudo').style.cursor = 'grab';
    }
  }
  window.Robo = Robo;
})();
