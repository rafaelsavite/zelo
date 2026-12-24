// O rosto do Zelo. Recebe humor e direção do olhar, não sabe de mais nada.
// Humores: normal feliz triste bravo surpreso sono carente carinho foco
(() => {
  // Chapéu de festa, usado nos dois visuais.
  const FESTA = `<g class="z-festa"><g transform="translate(118 64) rotate(-24)" stroke="#17101C" stroke-width="5" stroke-linejoin="round"><path d="M-44 0L0-104L44 0Q0 18-44 0Z" fill="#6B3FB5"/><path d="M-32-28Q2-14 32-28L22-52Q0-42-22-52Z" fill="#FFC02E" stroke-width="3"/><path d="M-14-70Q0-64 14-70L0-104Z" fill="#FF6FBE" stroke-width="3"/><g fill="#5CFFE4" stroke="none"><circle cx="-20" cy="-8" r="5"/><circle cx="4" cy="-4" r="5"/><circle cx="26" cy="-9" r="5"/></g><circle cy="-106" r="15" fill="#FFF4DC" stroke-width="4"/></g></g>`;
  // Comidas, usadas nos dois visuais. Só o z-bocado sobe até a boca (veja mastigar).
  const COMIDA = `<g class="z-comida" stroke="#17101C" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><g class="z-prato"><g class="z-bocado"><path d="M206 298L246 326" stroke-width="13"/><path d="M206 298L246 326" stroke="#D5DCE8" stroke-width="6"/><ellipse cx="202" cy="294" rx="15" ry="10" fill="#FFF9EE" stroke-width="4"/></g><path d="M148 326q4-30 52-32q48 2 52 32Z" fill="#FFF9EE"/><path d="M196 326q2-26 26-26q24 4 28 26Z" fill="#8A4B2A" stroke-width="3"/><circle cx="166" cy="314" r="7" fill="#6CC04A" stroke-width="3"/><path d="M136 322h128q-4 44-40 52h-48q-36-8-40-52Z" fill="#E0513F"/><path d="M152 336q4 16 16 24" fill="none" stroke="#FF9A85"/></g><g class="z-cafe"><g class="z-bocado"><path d="M238 322q28-2 26 18t-30 18" fill="none" stroke-width="17"/><path d="M238 322q28-2 26 18t-30 18" fill="none" stroke="#5CC8D6" stroke-width="7"/><path d="M160 306h80v52q0 16-16 16h-48q-16 0-16-16Z" fill="#5CC8D6"/><ellipse cx="200" cy="306" rx="40" ry="10" fill="#5A3220"/><path d="M174 330v22" stroke="#C4F1F5"/></g></g><g class="z-biscoito"><g class="z-bocado"><circle cx="200" cy="332" r="36" fill="#DDA052"/><path d="M178 318q8-10 20-10" fill="none" stroke="#F6CE8C"/><g fill="#5A3220" stroke="none"><circle cx="186" cy="338" r="6"/><circle cx="212" cy="320" r="6"/><circle cx="214" cy="348" r="6"/><circle cx="192" cy="356" r="4"/></g></g></g></g>`;
  // Visual clássico.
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
    <g class="z-gorro"><path d="M124 98C134 48 170 12 212 16C244 19 264 36 270 58C256 52 246 54 240 62C243 74 243 86 240 98Z" fill="#E0313F"/><path d="M150 82C158 56 178 36 204 32" fill="none" stroke="#FF6B70" stroke-width="7" stroke-linecap="round"/><rect x="112" y="84" width="140" height="28" rx="14" fill="#FFF9EE"/><circle cx="272" cy="66" r="17" fill="#FFF9EE"/></g><g class="z-soneca"><path d="M124 98C134 48 170 12 212 16C244 19 264 36 270 58C256 52 246 54 240 62C243 74 243 86 240 98Z" fill="#5468C9"/><path d="M150 82C158 56 178 36 204 32" fill="none" stroke="#8FA0F0" stroke-width="7" stroke-linecap="round"/><rect x="112" y="84" width="140" height="28" rx="14" fill="#FFF9EE"/><circle cx="272" cy="66" r="17" fill="#FFF9EE"/></g><g transform="translate(16 38)">${FESTA}</g>
    ${COMIDA}
  </g>
  <g class="z-extras"></g></svg>`;

  // Dev: traço de anime, moletom, fone e notebook. Brilho é traço translúcido, sem filtro (filtro pesa).
  const L = '#17101C',
    PANO = '#383042',
    PANO2 = '#272030',
    AMA = '#FFC02E',
    CREME = '#FFF4DC';
  // Peças do visual dev: símbolo </>, concha do fone, perna, sorvete, braço e sola do tênis.
  const COD = (x, y, k, w = 5) =>
    `<path transform="translate(${x} ${y}) scale(${k})" d="M-14-9L-25 0L-14 9M5-15L-5 15M14-9L25 0L14 9" fill="none" stroke="#FFD84A" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const CONCHA = (x, l) =>
    `<ellipse cx="${x + l * 9}" cy="164" rx="29" ry="49" fill="${PANO2}" stroke="${L}" stroke-width="6"/><ellipse cx="${x}" cy="164" rx="31" ry="46" fill="${AMA}" stroke="${L}" stroke-width="5"/><path d="M${x - l * 8} 125q${-l * 18} 12 ${-l * 18} 38" fill="none" stroke="#FFF0A8" stroke-width="5" stroke-linecap="round"/><ellipse cx="${x + l}" cy="164" rx="22" ry="35" fill="#211A2B" stroke="${L}" stroke-width="3"/>${COD(x + l, 164, 0.62, 6)}`;
  const PERNA = (x, c) =>
    `<g class="${c}"><path d="M${x - 21} 336h42v30h-42Z" fill="${PANO2}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/><path d="M${x - 31} 384c-2-22 10-32 31-32s33 10 31 32Z" fill="#5B35A8" stroke="${L}" stroke-width="5" stroke-linejoin="round"/><path d="M${x - 17} 378c0-12 6-16 17-16s17 4 17 16Z" fill="${CREME}"/><rect x="${x - 34}" y="377" width="68" height="13" rx="6.5" fill="${CREME}" stroke="${L}" stroke-width="4"/></g>`;
  const SORVETE = `<g class="z-sorvete"><g transform="translate(305 318) rotate(10)" stroke="${L}" stroke-width="4" stroke-linejoin="round"><path d="M-13-18L0 24L13-18Z" fill="#E3A55A"/><path d="M-8-4L6 8M8-6L-4 8" stroke="#B87732" stroke-width="2.5"/><circle cy="-46" r="13" fill="${CREME}"/><path d="M-17-22a17 15 0 0 1 34 0q-4 8-9 1q-4 9-9 1q-4 8-8 0q-5 5-8-2Z" fill="#FF7FA8"/></g></g>`;
  const ESTRELINHA = `<g class="z-estrelinha" stroke-linecap="round"><g transform="rotate(74 300 338)"><path d="M304 344L318 268" stroke="${L}" stroke-width="9"/><path d="M304 344L318 268" stroke="#B9AEC8" stroke-width="4"/><g transform="translate(320 256)"><circle r="26" fill="#FFD84A" opacity=".3"/><path d="M0-30V30M-30 0H30M-20-20L20 20M20-20L-20 20" stroke="#FFC02E" stroke-width="4"/><path d="M-11-26L11 26M26-11L-26 11" stroke="#FF6FBE" stroke-width="3"/><circle r="9" fill="#FFFBE8"/></g></g></g>`;
  const BRACO = (l, c) => {
    const p = (a, b) => `${200 + l * a} ${b}`;
    return `<g class="${c}" fill="none" stroke-linecap="round"><path d="M${p(66, 288)}Q${p(92, 300)} ${p(94, 330)}" stroke="${L}" stroke-width="40"/><path d="M${p(66, 288)}Q${p(92, 300)} ${p(94, 330)}" class="z-manga" stroke="${PANO}" stroke-width="30"/><path d="M${p(88, 307)}L${p(93, 322)}" stroke="${AMA}" stroke-width="30" stroke-linecap="butt"/><path d="M${p(94, 329)}v2" stroke="${PANO2}" stroke-width="30"/>${l > 0 ? SORVETE + ESTRELINHA : ''}</g>`;
  };
  const SOLA = (x, g) =>
    `<g transform="rotate(${g} ${x} 356)"><ellipse cx="${x}" cy="356" rx="31" ry="37" fill="#5B35A8" stroke="${L}" stroke-width="5"/><ellipse cx="${x}" cy="357" rx="27" ry="32" fill="${CREME}"/><ellipse cx="${x}" cy="358" rx="21" ry="26" fill="#3A2B5C" stroke="${L}" stroke-width="3"/><path d="M${x - 17} 352h34M${x - 18} 364h36" stroke="${L}" stroke-width="3"/></g>`;
  const DEV = `<svg viewBox="0 0 400 420" role="img" aria-label="Zelo, um robozinho de moletom e fone" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="zd-corpo"><path d="M200 46c86 0 140 42 140 112 0 72-56 110-140 110S60 230 60 158C60 88 114 46 200 46Z"/></clipPath>
    <clipPath id="zd-visor"><path d="M150 104h100c42 0 60 24 60 62 0 44-22 68-62 72-32 4-64 4-96 0-40-4-62-28-62-72 0-38 18-62 60-62Z"/></clipPath>
  </defs>
  <ellipse class="z-sombra" cx="200" cy="392" rx="112" ry="12" fill="#000" opacity=".22"/>
  <g class="z-tudo">
    <g class="z-pernas">${PERNA(162, 'z-perna-e')}${PERNA(238, 'z-perna-d')}</g>
    <path d="M132 262C112 296 116 340 130 354q70 12 140 0c14-14 18-58-2-92Z" class="z-pano" fill="${PANO}" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
    <path class="z-capuz" d="M252 282c12 22 12 48 4 68l14 4c14-14 18-58-2-92Z" fill="${PANO2}"/>
    <path class="z-capuz" d="M100 236C92 276 142 304 200 304s108-28 100-68Z" fill="${PANO2}" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M112 270c18 18 50 26 88 26s70-8 88-26" fill="none" stroke="#57496A" stroke-width="5" stroke-linecap="round"/>
    <path d="M172 292v30M228 292v26" stroke="${L}" stroke-width="10" stroke-linecap="round"/><path d="M172 292v30M228 292v26" stroke="${CREME}" stroke-width="5" stroke-linecap="round"/>
    ${COD(200, 332, 0.8)}
    <g class="z-pijama" fill="#FFE27A"><circle cx="152" cy="326" r="4"/><circle cx="238" cy="306" r="4"/><circle cx="168" cy="346" r="3"/><circle cx="246" cy="340" r="4"/></g>
    <g class="z-cachecol" fill="#D9482B" stroke="${L}" stroke-width="5" stroke-linejoin="round"><path d="M226 286l30-6 8 52-30 6Z"/><path d="M112 252c30 30 146 30 176 0l2 26c-40 34-140 34-180 0Z"/><path d="M233 316l28-5M150 276l-3 22M200 281v22" stroke="#FFC98A" stroke-width="6"/></g>
    <g class="z-antena"><path d="M200 50C197 30 206 18 224 12" fill="none" stroke="${L}" stroke-width="15" stroke-linecap="round"/><path d="M200 50C197 30 206 18 224 12" fill="none" stroke="#6B3FB5" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="240" cy="6" rx="32" ry="22" transform="rotate(-20 240 6)" fill="#FFD84A" opacity=".28"/><ellipse cx="240" cy="6" rx="21" ry="12.5" transform="rotate(-20 240 6)" fill="#FFF3B0" stroke="#FFC02E" stroke-width="4"/>
      <g class="z-flor" stroke="${L}" stroke-width="3">${[0, 72, 144, 216, 288].map((g) => `<ellipse transform="rotate(${g} 238 6)" cx="238" cy="-9" rx="10" ry="13" fill="#FF8FC0"/>`).join('')}<circle cx="238" cy="6" r="9" fill="#FFD84A"/></g></g>
    <path d="M200 46c86 0 140 42 140 112 0 72-56 110-140 110S60 230 60 158C60 88 114 46 200 46Z" fill="${AMA}"/>
    <g clip-path="url(#zd-corpo)">
      <path d="M60 130c6 74 62 112 140 112s134-34 142-104v140H56Z" fill="#EE9A1C"/>
      <path d="M118 96c14-16 32-23 54-26" fill="none" stroke="#FFF0A8" stroke-width="11" stroke-linecap="round"/><path d="M272 78l16 9" stroke="#FFF0A8" stroke-width="8" stroke-linecap="round"/>
    </g>
    <path d="M200 46c86 0 140 42 140 112 0 72-56 110-140 110S60 230 60 158C60 88 114 46 200 46Z" fill="none" stroke="${L}" stroke-width="6"/>
    <path d="M58 140C62 76 118 42 200 42s138 34 142 98" fill="none" stroke="${L}" stroke-width="24" stroke-linecap="round"/><path d="M58 140C62 76 118 42 200 42s138 34 142 98" fill="none" stroke="${PANO}" stroke-width="14" stroke-linecap="round"/><path d="M92 82C116 56 154 42 200 41" fill="none" stroke="#6A5A80" stroke-width="4" stroke-linecap="round"/>
    <g class="z-rosto"><g transform="translate(24 26) scale(.88)">
      <path d="M150 104h100c42 0 60 24 60 62 0 44-22 68-62 72-32 4-64 4-96 0-40-4-62-28-62-72 0-38 18-62 60-62Z" fill="#120A1C"/>
      <g clip-path="url(#zd-visor)">
        <path d="M90 206c60 30 160 30 220-4v44H90Z" fill="#23152F"/>
        <g class="z-olhar"><g transform="translate(0 -30)">
          <g class="z-bochechas"><ellipse cx="124" cy="233" rx="17" ry="9" fill="#FF5A4E"/><ellipse cx="276" cy="233" rx="17" ry="9" fill="#FF5A4E"/><path d="M116 230l7-2M268 230l7-2" stroke="#FFB3A3" stroke-width="3" stroke-linecap="round"/></g>
          <g class="z-abertos"><g class="z-oe"><rect x="133" y="158" width="50" height="70" rx="25" fill="#FFB648" opacity=".28"/><rect x="138" y="163" width="40" height="60" rx="20" fill="${CREME}"/></g><g class="z-od"><rect x="217" y="158" width="50" height="70" rx="25" fill="#FFB648" opacity=".28"/><rect x="222" y="163" width="40" height="60" rx="20" fill="${CREME}"/></g></g>
          <g class="z-arcos" fill="${CREME}" stroke-linejoin="round"><path d="M132 212C132 168 184 164 188 209Q184 217 177 212C168 188 152 190 144 212Q138 219 132 212Z" stroke="#FFB648" stroke-opacity=".3" stroke-width="7"/><path d="M212 209C216 164 268 168 268 212Q262 219 256 212C248 190 232 188 223 212Q216 217 212 209Z" stroke="#FFB648" stroke-opacity=".3" stroke-width="7"/><path d="M132 212C132 168 184 164 188 209Q184 217 177 212C168 188 152 190 144 212Q138 219 132 212Z"/><path d="M212 209C216 164 268 168 268 212Q262 219 256 212C248 190 232 188 223 212Q216 217 212 209Z"/></g>
          <g class="z-fechados" fill="none" stroke="${CREME}" stroke-width="10" stroke-linecap="round"><path d="M136 200q22 19 44 0"/><path d="M220 200q22 19 44 0"/></g>
          <rect class="z-pe" x="122" y="110" width="70" height="52" fill="#120A1C"/><rect class="z-pd" x="208" y="110" width="70" height="52" fill="#120A1C"/>
          <path class="z-boca" fill="none" stroke="${CREME}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        </g></g>
      </g>
      <path d="M150 104h100c42 0 60 24 60 62 0 44-22 68-62 72-32 4-64 4-96 0-40-4-62-28-62-72 0-38 18-62 60-62Z" fill="none" stroke="${L}" stroke-width="6"/>
      <g class="z-neon"><path d="M108 136h184l-10 50q-4 16-20 16h-34q-12 0-17-14l-5-14h-12l-5 14q-5 14-17 14h-34q-16 0-20-16Z" fill="#FF3FA4" fill-opacity=".34" stroke="#FF3FA4" stroke-opacity=".35" stroke-width="13" stroke-linejoin="round"/><path d="M108 136h184l-10 50q-4 16-20 16h-34q-12 0-17-14l-5-14h-12l-5 14q-5 14-17 14h-34q-16 0-20-16Z" fill="none" stroke="#FF6FBE" stroke-width="5" stroke-linejoin="round"/><path d="M124 148h34M222 148h34" stroke="#5CFFE4" stroke-width="5" stroke-linecap="round"/></g>
    </g></g>
    <g class="z-testa" stroke="${L}" stroke-width="5"><path d="M76 92q30-12 62-10M324 92q-30-12-62-10" fill="none"/><path d="M134 76h56q4 32-26 32t-30-32ZM210 76h56q0 32-30 32t-26-32Z" fill="#35234F" stroke-linejoin="round"/><path d="M188 80q12-6 24 0" fill="none"/><path d="M146 84l10-1M222 84l10-1" stroke="#FF9A5C" stroke-linecap="round"/></g>
    ${CONCHA(50, 1)}${CONCHA(350, -1)}
    ${BRACO(-1, 'z-braco-e')}${BRACO(1, 'z-braco-d')}
    <g class="z-note">${SOLA(124, -12)}${SOLA(276, 12)}<path d="M146 296h108q8 0 9 8l7 62q1 8-8 8H138q-9 0-8-8l7-62q1-8 9-8Z" fill="#2E2638" stroke="${L}" stroke-width="6" stroke-linejoin="round"/><path d="M148 301h104" stroke="#FFC02E" stroke-width="3" stroke-linecap="round" opacity=".8"/>${COD(200, 336, 1)}<rect x="122" y="372" width="156" height="13" rx="6" fill="#4A3F58" stroke="${L}" stroke-width="5"/></g>
    <g class="z-controle" stroke="${L}" stroke-linejoin="round"><path d="M136 296h128c22 0 34 24 37 50 2 20-20 24-30 10l-12-16H141l-12 16c-10 14-32 10-30-10 3-26 15-50 37-50Z" fill="#5B35A8" stroke-width="6"/><path d="M136 304h128" stroke="#8A63DD" stroke-width="4" stroke-linecap="round"/><path d="M146 309v24M134 321h24" stroke="${CREME}" stroke-width="8" stroke-linecap="round"/><g stroke-width="2.5"><circle cx="254" cy="310" r="6" fill="#FFC02E"/><circle cx="254" cy="332" r="6" fill="#5CFFE4"/><circle cx="243" cy="321" r="6" fill="#FF6FBE"/><circle cx="265" cy="321" r="6" fill="#FF5A4E"/></g><g transform="translate(200 322) scale(.55)"><path d="M-14-9L-25 0L-14 9M5-15L-5 15M14-9L25 0L14 9" fill="none" stroke="#FFD84A" stroke-width="6" stroke-linecap="round"/></g></g>
    <g class="z-touca" stroke="${L}" stroke-width="5" stroke-linejoin="round"><path d="M78 100C84 44 134 16 200 16s116 28 122 84Z" fill="#2E8F9E"/><path d="M130 34c-14 14-20 34-22 52M200 18v66M270 34c14 14 20 34 22 52" fill="none" stroke="#24707C"/><rect x="66" y="78" width="268" height="32" rx="16" fill="#F2F7F7"/><path d="M96 86v16M122 86v16M148 86v16M174 86v16M200 86v16M226 86v16M252 86v16M278 86v16M304 86v16" stroke="#BCD2D4" stroke-width="4" stroke-linecap="round"/></g>
    <g transform="translate(8 2) rotate(-24 110 80) scale(.8)"><g class="z-gorro"><path d="M124 98C134 48 170 12 212 16C244 19 264 36 270 58C256 52 246 54 240 62C243 74 243 86 240 98Z" fill="#E0313F"/><path d="M150 82C158 56 178 36 204 32" fill="none" stroke="#FF6B70" stroke-width="7" stroke-linecap="round"/><rect x="112" y="84" width="140" height="28" rx="14" fill="#FFF9EE"/><circle cx="272" cy="66" r="17" fill="#FFF9EE"/></g></g>
    <g transform="translate(8 2) rotate(-24 110 80) scale(.8)"><g class="z-dormir"><path d="M124 98C134 48 170 12 212 16C244 19 264 36 270 58C256 52 246 54 240 62C243 74 243 86 240 98Z" fill="#5468C9"/><path d="M150 82C158 56 178 36 204 32" fill="none" stroke="#8FA0F0" stroke-width="7" stroke-linecap="round"/><rect x="112" y="84" width="140" height="28" rx="14" fill="#FFF9EE"/><circle cx="272" cy="66" r="17" fill="#FFF9EE"/></g></g>
    ${FESTA}
    ${COMIDA}
  </g>
  <g class="z-extras"></g></svg>`;
  // Humores (data-h), movimentos (data-a), pose e roupinhas ligam as partes do desenho por aqui.
  const CSS = `.zelo svg{width:100%;height:100%;display:block;overflow:visible;touch-action:none;user-select:none}
  .zelo *{transform-box:fill-box}.z-rosto,.z-olhar{transform-box:view-box!important}.zelo [transform]{transform-box:view-box;transform-origin:0 0}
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
  /* roupinhas: web/calendario.js escolhe, uma por lugar do corpo */
  .z-gorro,.z-dormir,.z-touca,.z-neon,.z-testa,.z-sorvete,.z-controle,.z-cachecol,.z-flor,.z-pijama,.z-festa,.z-estrelinha{display:none}
  [data-cabeca=natal] .z-gorro,[data-cabeca=dormir] .z-dormir,[data-cabeca=touca] .z-touca,[data-rosto=neon] .z-neon,[data-rosto=testa] .z-testa,[data-pescoco=cachecol] .z-cachecol,[data-antena=flor] .z-flor,[data-corpo=pijama] .z-pijama,[data-cabeca=festa] .z-festa{display:block}
  [data-mao=sorvete]:not([data-pose]) .z-sorvete,[data-mao=estrelinha]:not([data-pose]) .z-estrelinha,[data-mao=controle]:not([data-pose]):not([data-a]) .z-controle{display:block}
  [data-corpo=pijama] .z-pano{fill:#6C7FD8}[data-corpo=pijama] .z-manga{stroke:#6C7FD8}[data-corpo=branco] .z-pano{fill:#FBF8FF}[data-corpo=branco] .z-manga{stroke:#FBF8FF}[data-corpo=branco] .z-capuz{fill:#DCD3EA}
  [data-corpo=pijama][data-a=espreguicar] .z-abertos,[data-corpo=pijama][data-a=espreguicar] .z-arcos{display:none}[data-corpo=pijama][data-a=espreguicar] .z-fechados{display:block}
  /* rotina: dormindo põe a touca e larga o resto; comendo, as mãos ficam para a comida */
  .z-soneca,.z-prato,.z-cafe,.z-biscoito{display:none}
  [data-dormindo] .z-dormir,[data-dormindo] .z-soneca{display:block}:not(.dev)[data-dormindo] .z-antena{display:none}
  [data-dormindo] :is(.z-gorro,.z-touca,.z-festa,.z-neon,.z-testa,.z-sorvete,.z-controle,.z-estrelinha),[data-comida] :is(.z-sorvete,.z-controle,.z-estrelinha){display:none!important}
  [data-comida=prato]:not([data-a]) .z-prato,[data-comida=cafe]:not([data-a]) .z-cafe,[data-comida=biscoito]:not([data-a]) .z-biscoito{display:block}
  .dev .z-braco-e,.dev .z-braco-d{transform-box:view-box}.dev .z-braco-e{transform-origin:134px 288px}.dev .z-braco-d{transform-origin:266px 288px}
  @keyframes z-cai{from{opacity:0;transform:translate(0,0) rotate(0)}15%,75%{opacity:1}to{opacity:0;transform:translate(var(--v),300px) rotate(300deg)}}.z-cai{animation:z-cai 4.5s linear both}
  @keyframes z-fogo{0%{opacity:0;transform:scale(.05)}20%{opacity:1}60%{opacity:1;transform:scale(1)}100%{opacity:0;transform:translateY(14px) scale(1.08)}}.z-fogo{transform-origin:50% 50%;animation:z-fogo 1.3s ease-out both}
  @keyframes z-conta{0%{opacity:0;transform:scale(.3)}25%{opacity:1;transform:scale(1.15)}40%,75%{opacity:1;transform:none}100%{opacity:0}}.z-conta{transform-origin:50% 50%;animation:z-conta var(--t,1s) ease-out both}
  :not(.dev)[data-cabeca=natal] .z-antena,:not(.dev)[data-cabeca=festa] .z-antena{display:none}
  .dev .z-antena{transform-origin:200px 50px}.dev .z-bochechas{opacity:1}.dev[data-h=bravo] .z-bochechas,.dev[data-h=foco] .z-bochechas{opacity:0}
  .z-note{display:none}[data-pose=notebook]:not([data-a]) .z-note{display:block}[data-pose=notebook]:not([data-a]) .z-pernas{display:none}
  /* em degraus de propósito: são 8 desenhos por segundo, e não a taxa do monitor */
  @keyframes z-tecla{from{transform:none}to{transform:translateY(7px) rotate(calc(var(--b)*-7deg))}}
  [data-digita]:not([data-a]) .z-braco-e{animation:z-tecla .25s steps(2,jump-none) infinite}[data-digita]:not([data-a]) .z-braco-d{animation:z-tecla .25s steps(2,jump-none) -.125s infinite}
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
  @keyframes z-corre{0%,100%{transform:rotate(calc(9deg*var(--d,1)))}50%{transform:translateY(-6px) rotate(calc(5deg*var(--d,1)))}}
  @keyframes z-pousa{0%{transform:scale(1.14,.8)}55%{transform:scale(.96,1.05)}100%{transform:none}}
  @keyframes z-susto{0%,100%{transform:none}25%{transform:translateY(-30px) scale(.92,1.1)}60%{transform:scale(1.06,.93)}}
  [data-a=pousar] .z-tudo{animation:z-pousa .35s ease-out 1}[data-a=susto] .z-tudo{animation:z-susto .55s ease-out 1}
  [data-a=susto] .z-oe,[data-a=susto] .z-od{transform:scale(1.18)!important}
  @keyframes z-senta{to{transform:translateY(24px)}}[data-a=sentar] .z-tudo{animation:z-senta .3s ease-out both}[data-a=sentar] .z-perna-e,[data-a=sentar] .z-perna-d{transform:scaleY(.4)}
  [data-a=bocejar] .z-tudo{animation:z-estica 1.7s ease-in-out 1}[data-a=bocejar] .z-abertos,[data-a=bocejar] .z-arcos{display:none}[data-a=bocejar] .z-fechados{display:block}
  .z-braco-e{--b:1}.z-braco-d{--b:-1}
  [data-a=andar] .z-tudo{animation:z-ginga .7s ease-in-out infinite}[data-a=correr] .z-tudo{animation:z-corre .32s ease-in-out infinite}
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
  // O desenho da boca em cada humor. Humor novo começa por aqui.
  const BOCA = {
    normal: 'M189 236q11 8 22 0',
    feliz: 'M182 230q18 24 36 0',
    carinho: 'M186 234q7 9 14 0q7 9 14 0',
    triste: 'M188 244q12-11 24 0',
    carente: 'M190 242q10-8 20 0',
    bravo: 'M186 241h28',
    surpreso: 'M194 239a6 6 0 1 0 12 0a6 6 0 1 0-12 0',
    sono: 'M194 240q6 4 12 0',
    foco: 'M191 239h18',
  };

  class Robo {
    // el = onde desenhar; visual = "dev" ou "classico".
    constructor(el, visual = 'dev') {
      if (!document.getElementById('z-css')) {
        const s = document.createElement('style');
        s.id = 'z-css';
        s.textContent = CSS;
        document.head.append(s);
      }
      const dev = visual !== 'classico';
      el.classList.add('zelo');
      el.classList.toggle('dev', dev);
      el.innerHTML = dev ? DEV : SVG;
      this.el = el;
      this.cores = { sono: dev ? '#FFD84A' : '#FFF4DC', coracao: '#FF6B4A' };
      this.enfeitar();
      setInterval(() => this.enfeitar(), 600e3);
      setInterval(() => this.chuva(), 240e3);
      this.$ = (c) => el.querySelector(c);
      this.x = this.y = this.ax = this.ay = 0;
      this.ultimoOlhar = 0;
      this.aoCarinho = null;
      this.humor('normal');
      this.calmo = matchMedia('(prefers-reduced-motion:reduce)');
      this.escrito = {};
      // Só corre quando o olhar se mexe. Parado, respira a ~15 quadros por segundo:
      // animação infinita em CSS redesenharia tudo na taxa do monitor (144, 240 Hz...).
      this.passo = (t) => {
        const dt = Math.min(0.1, (t - (this.antes ?? t)) / 1000),
          k = 1 - Math.exp(-9 * dt);
        this.antes = t;
        // sem ninguém por perto, olha em volta de vez em quando e volta pra você
        if (t - this.ultimoOlhar > 5000) {
          this.ultimoOlhar = t - 1500 - Math.random() * 2000;
          const q = Math.random();
          this.ax = q < 0.5 ? 0 : (Math.random() * 2 - 1) * 0.8;
          this.ay = q < 0.5 ? 0 : (Math.random() * 2 - 1) * 0.5;
        }
        if (this.digitando) {
          this.ax = 0;
          this.ay = 0.9; // olhos no notebook
        }
        if (this.rumo) {
          this.ax = this.rumo * 0.9;
          this.ay = 0.1;
        }
        const mexendo = Math.abs(this.ax - this.x) + Math.abs(this.ay - this.y) > 0.01;
        if (mexendo) {
          this.x += (this.ax - this.x) * k;
          this.y += (this.ay - this.y) * k;
        }
        this.mover('.z-rosto', `translate(${(this.x * 11).toFixed(1)}px,${(this.y * 7).toFixed(1)}px)`);
        this.mover('.z-olhar', `translate(${(this.x * 17).toFixed(1)}px,${(this.y * 11).toFixed(1)}px)`);
        this.respirar(t / 1000);
        const levando = this.mastigar(t / 1000);
        this.rapido = mexendo;
        this.timer = setTimeout(() => requestAnimationFrame(this.passo), mexendo ? 8 : levando ? 16 : 60);
      };
      requestAnimationFrame(this.passo);
      const piscar = () => {
        for (const o of ['.z-oe', '.z-od']) {
          const e = this.$(o);
          e.style.transform = 'scaleY(.08)';
          setTimeout(() => {
            e.style.transform = '';
          }, 130);
        }
        setTimeout(piscar, 2200 + Math.random() * 3800);
      };
      setTimeout(piscar, 1800);
      this.ouvirCarinho();
    }
    // Veste a roupinha: "auto" segue a data, ou uma das OPCOES do calendario.js.
    enfeitar(escolha = this.escolha) {
      // sem calendario.js (no site, no ícone), fica sem roupinha
      this.escolha = escolha;
      const r = window.Calendario?.roupa(new Date(), escolha) || {};
      this.roupa = r;
      for (const k of ['cabeca', 'rosto', 'mao', 'pescoco', 'antena', 'corpo'])
        if (r[k]) this.el.dataset[k] = r[k];
        else delete this.el.dataset[k];
    }
    chuva() {
      // pétalas, folhas, friozinho ou brilho de sol: quatro de cada vez, de vez em quando
      const ar = this.roupa?.ar;
      if (ar === 'fogos') return this.fogos(4);
      if (
        !ar ||
        document.hidden ||
        this.calmo.matches ||
        this.h === 'foco' ||
        this.el.closest('.calma') ||
        !this.el.classList.contains('dev')
      )
        return;
      const F = {
        primavera: ['z-cai', '<ellipse rx="9" ry="5" fill="#FF8FC0"/>'],
        outono: ['z-cai', '<path d="M-11 0Q0-13 13 0Q0 13-11 0ZM-16 0H6" fill="#E07B2A" stroke="#8F4312" stroke-width="2"/>'],
        inverno: [
          'z-sobe',
          '<circle r="11" fill="#DCEBF2" opacity=".75"/><circle cx="12" cy="4" r="7" fill="#DCEBF2" opacity=".75"/>',
        ],
        verao: ['z-sobe', '<path d="M0-13L3.5-3.5L13 0L3.5 3.5L0 13L-3.5 3.5L-13 0L-3.5-3.5Z" fill="#FFD84A"/>'],
      }[ar];
      for (let i = 0; i < 4; i++)
        setTimeout(() => {
          const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'),
            x = ar === 'inverno' ? 300 + i * 8 : 40 + Math.random() * 320,
            y = ar === 'inverno' ? 215 : F[0] === 'z-cai' ? 20 + Math.random() * 40 : 60 + Math.random() * 120;
          g.setAttribute('transform', `translate(${x} ${y})`);
          g.innerHTML = `<g class="${F[0]}" style="--v:${Math.round(Math.random() * 80 - 40)}px">${F[1]}</g>`;
          this.$('.z-extras').append(g);
          setTimeout(() => g.remove(), 4600);
        }, i * 500);
    }
    fogos(n) {
      // cada um é um desenho só, que abre e some
      const agora = performance.now();
      if (agora < this.fogosAte || document.hidden || this.calmo.matches || this.h === 'foco' || this.el.closest('.calma'))
        return;
      this.fogosAte = agora + n * 380 + 1400;
      const CORES = ['#FFD84A', '#FF6FBE', '#5CFFE4', '#FF6B4A', '#B78CFF'];
      for (let i = 0; i < n; i++)
        setTimeout(() => {
          const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'),
            a = CORES[i % 5],
            b = CORES[(i + 2) % 5],
            lado = i % 2 ? 1 : -1;
          let p = '',
            q = '';
          for (let k = 0; k < 12; k++) {
            const c = Math.cos((k * Math.PI) / 6),
              s = Math.sin((k * Math.PI) / 6),
              r = (x) => `${(c * x).toFixed(1)} ${(s * x).toFixed(1)}`;
            p += `M${r(30)}L${r(k % 2 ? 50 : 62)}`;
            q += `<circle cx="${(c * 74).toFixed(1)}" cy="${(s * 74).toFixed(1)}" r="4"/>`;
          }
          g.setAttribute(
            'transform',
            `translate(${200 + lado * (60 + Math.random() * 170)} ${-150 + Math.random() * 200}) scale(${(0.65 + Math.random() * 0.5).toFixed(2)})`,
          );
          g.innerHTML = `<g class="z-fogo"><path d="${p}" stroke="${a}" stroke-width="7" stroke-linecap="round"/><g fill="${b}">${q}</g></g>`;
          this.$('.z-extras').append(g);
          setTimeout(() => g.remove(), 1400);
        }, i * 380);
    }
    numero(txt, ms = 1000) {
      // contagem regressiva, em cima da cabeça
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      for (const [k, v] of Object.entries({
        x: 200,
        y: -48,
        'text-anchor': 'middle',
        'font-size': 120,
        'font-weight': 800,
        fill: '#FFD84A',
        stroke: '#17101C',
        'stroke-width': 14,
        'stroke-linejoin': 'round',
        'paint-order': 'stroke',
        class: 'z-conta',
      }))
        t.setAttribute(k, v);
      t.textContent = txt;
      t.style.setProperty('--t', ms + 'ms');
      this.$('.z-extras').append(t);
      setTimeout(() => t.remove(), ms);
    }
    // Só mexe no estilo quando o valor muda, para não redesenhar à toa.
    mover(c, v) {
      if (this.escrito[c] !== v) {
        this.escrito[c] = v;
        this.$(c).style.transform = v;
      }
    }
    // Respiração e balanço da antena. Para durante partida e jogo.
    respirar(s) {
      if (this.calmo.matches || this.h === 'foco' || this.el.closest('.calma')) {
        this.mover('.z-tudo', '');
        return this.mover('.z-antena', '');
      }
      const o = (1 - Math.cos((s * 2 * Math.PI) / (this.h === 'sono' ? 6 : 3.8))) / 2;
      this.mover(
        '.z-tudo',
        this.h === 'carente'
          ? `rotate(${(4 * Math.sin((s * 2 * Math.PI) / 1.8)).toFixed(2)}deg)`
          : `scale(${(1 + 0.012 * o).toFixed(4)},${(1 - 0.016 * o).toFixed(4)})`,
      );
      this.mover('.z-antena', `rotate(${(5 * o).toFixed(1)}deg)`);
    }
    // Sono e refeição, como vêm do cérebro (dormindo, comendo).
    rotina({ dormindo, comendo }) {
      if (dormindo) this.el.dataset.dormindo = '';
      else delete this.el.dataset.dormindo;
      const c = comendo ? (['cafe', 'biscoito'].includes(comendo.comida) ? comendo.comida : 'prato') : '';
      if (c === (this.comida || '')) return;
      if (this.comida) this.mover(`.z-${this.comida} .z-bocado`, '');
      this.comida = c;
      if (c) this.el.dataset.comida = c;
      else {
        delete this.el.dataset.comida;
        this.$('.z-boca').setAttribute('d', BOCA[this.h]);
      }
    }
    // Leva um bocado à boca a cada 4 segundos e mastiga. Feito aqui, e não em CSS infinito, para pesar
    // só enquanto a mão se mexe. Devolve se precisa de quadros mais rápidos.
    mastigar(s) {
      if (!this.comida) return false;
      const alvo = `.z-${this.comida} .z-bocado`;
      if (this.calmo.matches || this.el.dataset.a || this.el.closest('.calma')) {
        this.mover(alvo, '');
        return false;
      }
      const c = s % 4,
        suave = (k) => k * k * (3 - 2 * k),
        sobe = c < 0.8 ? suave(c / 0.8) : c < 1.2 ? 1 : c < 1.9 ? 1 - suave((c - 1.2) / 0.7) : 0,
        alto = this.el.classList.contains('dev') ? 88 : 58;
      this.mover(alvo, sobe ? `translateY(${(-alto * sobe).toFixed(1)}px)` : '');
      const boca =
        c > 0.5 && c < 1.2 ? BOCA.surpreso : c >= 1.2 && c < 3.4 ? (Math.floor(c * 5) % 2 ? BOCA.foco : BOCA.sono) : BOCA[this.h];
      const b = this.$('.z-boca');
      if (b.getAttribute('d') !== boca) b.setAttribute('d', boca);
      return c < 1.9;
    }
    // Troca a cara e liga o que sobe dela (z de sono, corações de carinho).
    humor(h) {
      if (!BOCA[h]) h = 'normal';
      if (h === this.h) return;
      this.h = h;
      this.el.dataset.h = h;
      this.$('.z-boca').setAttribute('d', BOCA[h]);
      clearInterval(this.loop);
      if (h === 'sono') this.loop = setInterval(() => this.subir('z', this.cores.sono), 2600);
      if (h === 'carinho') {
        this.subir('♥', this.cores.coracao);
        this.loop = setInterval(() => this.subir('♥', this.cores.coracao), 550);
      }
    }
    // Digitando no notebook, enquanto pensa e responde na conversa.
    digitar(sim) {
      this.digitando = sim;
      this.ultimoOlhar = 0;
      this.el.toggleAttribute('data-digita', sim);
    }
    // Movimento do corpo, por cima do humor. '' = parado. ms = volta sozinho.
    anim(nome, dir = 1, ms = 0) {
      clearTimeout(this.fimAnim);
      delete this.el.dataset.a;
      void this.el.offsetWidth;
      this.el.style.setProperty('--d', dir);
      this.el.dataset.lado = dir < 0 ? 'e' : 'd';
      if (nome) this.el.dataset.a = nome;
      this.$('.z-boca').setAttribute(
        'd',
        ['bocejar', 'susto'].includes(nome) || (nome === 'espreguicar' && this.roupa?.corpo === 'pijama')
          ? BOCA.surpreso
          : BOCA[this.h],
      ); // bocejo de domingo
      this.rumo = ['andar', 'correr', 'chutar'].includes(nome) ? dir : 0;
      if (ms) this.fimAnim = setTimeout(() => this.anim(''), ms);
    }
    // Um símbolo que sobe e some, como ♥ ou z.
    subir(txt, cor) {
      if (document.hidden || (txt === 'z' && this.el.closest('.calma'))) return; // jogando de noite, nem os z
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      t.textContent = txt;
      t.setAttribute('x', 262 + Math.random() * 60);
      t.setAttribute('y', 96 + Math.random() * 20);
      t.setAttribute('fill', cor);
      t.setAttribute('font-size', 34);
      t.setAttribute('font-weight', 700);
      t.setAttribute('class', 'z-sobe');
      this.$('.z-extras').append(t);
      setTimeout(() => t.remove(), 1800);
    }
    // dx,dy em pixels de tela, a partir do rosto
    olhar(dx, dy) {
      const d = Math.hypot(dx, dy) || 1,
        f = Math.min(1, d / 420);
      this.ax = (dx / d) * f;
      this.ay = (dy / d) * f;
      this.ultimoOlhar = performance.now();
      if (!this.rapido && this.timer) {
        this.rapido = true;
        clearTimeout(this.timer);
        requestAnimationFrame(this.passo);
      }
    }
    // Onde fica o rosto na tela, para calcular o olhar.
    centro() {
      const r = this.el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height * 0.49 };
    }
    ouvirCarinho() {
      // esfregar o mouse (ou o dedo) em cima dele
      let soma = 0,
        px,
        py,
        t0 = 0,
        trava = 0;
      this.$('.z-tudo').addEventListener('pointermove', (e) => {
        if (e.buttons) {
          soma = 0;
          return;
        } // apertado é arrastar, não carinho
        if (e.timeStamp - t0 > 1500) {
          soma = 0;
          t0 = e.timeStamp;
          px = e.clientX;
          py = e.clientY;
        }
        soma += Math.hypot(e.clientX - px, e.clientY - py);
        px = e.clientX;
        py = e.clientY;
        if (soma > 480 && e.timeStamp > trava) {
          trava = e.timeStamp + 5000;
          soma = 0;
          this.aoCarinho?.();
        }
      });
      this.$('.z-tudo').style.cursor = 'grab';
    }
  }
  window.Robo = Robo;
})();
