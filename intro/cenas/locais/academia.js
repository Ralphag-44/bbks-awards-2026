/* LOCAL 7: academia vazia, só a turma. Canto no supino, Artur em pé do lado
   dele (contando as repetições) e o urso de regata fazendo agachamento com
   uma barra enorme nas costas.
   Hora: Artur vê o relógio da parede e avisa; Canto solta a barra no suporte
   e o urso larga a barra dele no chão. */
import { W, COR } from '../../motor/palco.js';
import { braco, balao, reage, carimbo, ursoSVG, relogio, PELE, ROUPA } from '../kit.js';

const T = COR.tinta;

export default function academia({ palco, som }, { cena, q, ativ: [a0, a1], hora: [h0, h1] }) {
  const b = 0.6;
  const c = `stroke="${T}" stroke-width="5" stroke-linejoin="round"`;

  palco.grupo(q, {}, { filtro: 'boil', conteudo: `
    <rect x="-300" y="-300" width="${W + 600}" height="1700" fill="#8a9aa8"/>
    <rect x="-300" y="-300" width="${W + 600}" height="400" fill="#6e7e8c"/>
    ${[200, 760, 1320].map((x) => `<rect x="${x}" y="20" width="360" height="26" rx="10" fill="#f6efdc" ${c}/>`).join('')}
    <!-- espelho de parede inteira -->
    <rect x="120" y="150" width="1680" height="440" fill="#b8d4e0" ${c}/>
    <path d="M220,170 L150,570 M330,170 L260,570 M1560,170 L1500,570 M1640,170 L1590,570" stroke="#fff" stroke-width="18" opacity=".4"/>
    <!-- cartaz motivacional -->
    <g transform="rotate(-3 920 230)"><rect x="840" y="170" width="170" height="130" fill="#f2c14e" ${c}/>
      <text x="925" y="225" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="40" fill="${T}">SEM DOR</text>
      <text x="925" y="275" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="36" fill="#c0392b">SEM PÃO</text></g>
    <!-- piso de borracha -->
    <path d="M-300,800 H${W + 300} V1400 H-300 Z" fill="#2b2b30" ${c}/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M${-200 + i * 200},800 L${-400 + i * 240},1400" stroke="#3a3a40" stroke-width="5"/>`).join('')}
    <!-- polia à direita -->
    <g ${c}><rect x="1600" y="200" width="30" height="640" fill="#5a5f6e"/><rect x="1830" y="200" width="30" height="640" fill="#5a5f6e"/><rect x="1590" y="180" width="280" height="30" fill="#3a3f4e"/>
      ${Array.from({ length: 8 }, (_, i) => `<rect x="1690" y="${600 + i * 26}" width="80" height="22" fill="#1d1a18"/>`).join('')}
      <path d="M1730,210 V600" stroke-width="3"/></g>
  ` });
  const rel = relogio(palco, q, { x: 1500, y: 90 }, { r: 60, aro: '#1d1a18' });

  // esteiras vazias à esquerda
  [220, 520].forEach((x) => {
    palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}><path d="M${x - 140},840 L${x + 140},840 L${x + 120},760 L${x - 160},760 Z" fill="#3a3f4e"/><path d="M${x - 150},760 L${x + 130},760" stroke="#9aa0aa" stroke-width="10"/>
      <path d="M${x + 110},760 L${x + 130},560 L${x + 170},560" fill="none" stroke-width="12"/><rect x="${x + 110}" y="530" width="90" height="40" rx="6" fill="#1d1a18"/></g>` });
  });

  /* ---------- o supino no meio, Artur do lado, urso agachando ---------- */
  const G = palco.grupo(q, { x: 960, y: 640, s: 0.62 }, { ancora: [960, 640] });
  const g2q = (x, y) => [960 + (x - 960) * 0.62, 640 + (y - 640) * 0.62];
  // Artur em pé, do lado esquerdo do banco (corpo inteiro: calça e tênis embaixo do busto)
  const AX = 400, AY = 430, AS = 0.8;
  const arturPernas = palco.grupo(G, { x: AX, y: AY, s: AS }, { ancora: [300, 350], filtro: 'boil', conteudo: `<g ${c}>
    <path d="M200,880 L190,1150 L262,1150 L290,900 Z M400,880 L410,1150 L338,1150 L310,900 Z" fill="#2b3a55"/>
    <path d="M180,760 L420,760 L420,900 L180,900 Z" fill="#2b3a55"/><path d="M300,790 V900" stroke-width="3" opacity=".6"/>

    <ellipse cx="216" cy="1160" rx="62" ry="26" fill="#f6efdc"/><ellipse cx="384" cy="1160" rx="62" ry="26" fill="#f6efdc"/></g>` });
  const artur = palco.personagem('artur', G, { x: AX, y: AY, s: AS }, { cenario: false, moldura: null, faixa: false });
  // cintura: continua a camiseta do busto até a calça (fica dentro do Artur, atrás dos braços)
  palco.grupo(artur, {}, { filtro: 'boil', conteudo: `<path d="M84,640 L516,640 C512,720 470,790 436,812 L164,812 C130,790 88,720 84,640 Z" fill="${ROUPA.artur}"/>
    <path d="M84,640 C88,720 130,790 164,812 L436,812 C470,790 512,720 516,640" fill="none" ${c}/><path d="M170,800 H430" stroke="${T}" stroke-width="7"/>` });
  const pA = { pele: PELE.artur, manga: ROUPA.artur };
  // punhos para cima, contando as repetições
  const aE = braco(palco, artur, { ...pA, ombro: [150, 560], a1: -30, a2: -130, pose: 'punho', esq: true });
  const aD = braco(palco, artur, { ...pA, ombro: [450, 560], a1: 30, a2: 130, pose: 'punho' });
  palco.grupo(G, {}, { filtro: 'boil', conteudo: `<g ${c}><path d="M700,760 L1220,760 L1260,980 L660,980 Z" fill="#7a2233"/><path d="M700,760 L1220,760" stroke="#a83a4a" stroke-width="10"/>
    <path d="M620,410 L640,1000 M1300,410 L1280,1000" stroke-width="22"/><path d="M620,410 L640,1000 M1300,410 L1280,1000" stroke="#9aa0aa" stroke-width="12"/>
    <path d="M600,430 h60 M1260,430 h60" stroke-width="16"/></g>` });
  const canto = palco.personagem('canto', G, { x: 960, y: 640, s: 0.9 }, { cenario: false, moldura: null, faixa: false });
  const pC = { pele: PELE.canto, manga: PELE.canto }; // regata: braço de fora
  const cE = braco(palco, canto, { ...pC, ombro: [140, 540], a1: -100, a2: -70, pose: 'punho', esq: true, larg: 60 });
  const cD = braco(palco, canto, { ...pC, ombro: [460, 540], a1: 100, a2: 70, pose: 'punho', larg: 60 });

  // barra: segue a mão direita do Canto até ele soltar
  const barra = palco.grupo(G, { x: 960, y: 500 }, { filtro: 'boil', conteudo: `<g ${c}>
    <rect x="-430" y="-12" width="860" height="24" rx="10" fill="#9aa0aa"/>
    ${[-1, 1].map((l) => `<rect x="${l * 320 - 30}" y="-120" width="60" height="240" rx="12" fill="#1d1a18"/><rect x="${l * 375 - 22}" y="-90" width="44" height="180" rx="10" fill="#c0392b"/><rect x="${l * 275 - 8}" y="-40" width="16" height="80" fill="#3a3a40"/>`).join('')}</g>` });
  const tSolta = h0 + 1.55;
  const sobe = (t) => { cE.vai(t, 2 * b, { a1: -160, a2: -15 }, 'suave'); cD.vai(t, 2 * b, { a1: 160, a2: 15 }, 'suave'); };
  const desce = (t) => { cE.vai(t, 2 * b, { a1: -100, a2: -70 }, 'suave'); cD.vai(t, 2 * b, { a1: 100, a2: 70 }, 'suave'); };
  for (let t = a0; t < a1; t += 4 * b) { sobe(t); desce(t + 2 * b); som.efeito('bumbo', t + 1.2 * b, { vol: 0.6 }); }
  for (let t = h0; t < h0 + 1.5; t += 4 * b) sobe(t);
  const mao = (t) => { // posição da mão direita, no grupo do supino
    const e = cD.estado(t), d = (g) => [Math.sin(g * Math.PI / 180), Math.cos(g * Math.PI / 180)];
    const [ux, uy] = d(e.a1), [fx, fy] = d(e.a1 + e.a2);
    const lx = 460 + ux * 150 + fx * 140, ly = 540 + uy * 150 + fy * 140;
    const ce = canto.estado(t);
    return [ce.x + (lx - 300) * ce.s, ce.y + (ly - 350) * ce.s];
  };
  barra.aplicaExtra = (e, t) => { if (t < tSolta) { const [, y] = mao(t); barra.set('transform', `translate(960 ${(y - 40).toFixed(1)})`); } };
  aE.onda('a2', 18, b); aD.onda('a2', 18, b, { fase: Math.PI });

  // o urso, de regata, fazendo agachamento com uma barra enorme nas costas
  // pernas do urso: pés fixos no chão, joelhos abrem conforme o corpo desce
  const pernasU = palco.grupo(G, { x: 1600, y: 560, s: 0.85 }, { filtro: 'boil' });
  const pernaU = [-1, 1].map(() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); pernasU.el.appendChild(g); return g; });
  const ursoG = palco.grupo(G, { x: 1600, y: 560, s: 0.85 });
  pernasU.aplicaExtra = (e, t) => {
    const dy = (ursoG.estado(t).y - 560) / 0.85, L = 175;
    pernaU.forEach((g, i) => {
      const l = i ? 1 : -1, hx = l * 85, hy = 240 + dy, fx = l * 120, fy = 560;
      const mx = (hx + fx) / 2, my = (hy + fy) / 2, d = Math.hypot(fx - hx, fy - hy), h = Math.sqrt(Math.max(0, L * L - d * d / 4));
      const nx = -(fy - hy) / d, ny = (fx - hx) / d, s2 = nx * l > 0 ? 1 : -1, kx = mx + nx * h * s2, ky = my + ny * h * s2;
      const p = `M${hx.toFixed(1)},${hy.toFixed(1)} L${kx.toFixed(1)},${ky.toFixed(1)} L${fx},${fy - 20}`;
      g.innerHTML = `<path d="${p}" fill="none" stroke="${T}" stroke-width="112" stroke-linecap="round" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="#7a4a2a" stroke-width="100" stroke-linecap="round" stroke-linejoin="round"/>
        <ellipse cx="${fx + l * 26}" cy="${fy + 6}" rx="82" ry="36" fill="#7a4a2a" stroke="${T}" stroke-width="5"/><ellipse cx="${fx + l * 30}" cy="${fy + 10}" rx="40" ry="18" fill="#b98a5e"/>`;
    });
  };
  const barraUrso = palco.grupo(ursoG, { y: -160 }, { filtro: 'boil', conteudo: `<g ${c}>
    <rect x="-470" y="-14" width="940" height="28" rx="10" fill="#9aa0aa"/>
    ${[-1, 1].map((l) => `<rect x="${l * 360 - 36}" y="-150" width="72" height="300" rx="14" fill="#1d1a18"/><rect x="${l * 425 - 26}" y="-120" width="52" height="240" rx="12" fill="#c0392b"/><rect x="${l * 300 - 9}" y="-46" width="18" height="92" fill="#3a3a40"/>`).join('')}</g>` });
  const urso = palco.grupo(ursoG, {}, { filtro: 'boil', conteudo: ursoSVG({ regata: true, expr: 'bravo', pes: false }) });
  const pata = (l) => braco(palco, ursoG, { ombro: [l * 170, -110], l1: 170, l2: 120, larg: 90, manga: '#7a4a2a', pele: '#7a4a2a', mangaAnte: 1, a1: l * 50, a2: l * 130, pose: 'pata', esq: l < 0, tamMao: 1.4 });
  const pataE = pata(-1), pataD = pata(1);
  // desce e sobe: o urso inteiro abaixa, com um leve "amassado"
  ursoG.onda('y', 46, 4 * b, { fase: Math.PI / 2 });

  // na frente: suporte de halteres, kettlebells, garrafinha e toalha
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <rect x="-40" y="930" width="520" height="26" fill="#3a3a40"/><path d="M0,956 V1100 M440,956 V1100" stroke-width="14"/>
    ${[40, 140, 240, 340].map((x, k) => `<rect x="${x - 34}" y="${880 - k * 3}" width="24" height="54" rx="5" fill="#1d1a18"/><rect x="${x + 10}" y="${880 - k * 3}" width="24" height="54" rx="5" fill="#1d1a18"/><path d="M${x - 10},${906 - k * 2} h20" stroke-width="9"/>`).join('')}
    ${[1500, 1640].map((x, k) => `<path d="M${x - 30},${1010 - k * 10} C${x - 30},${950 - k * 10} ${x + 30},${950 - k * 10} ${x + 30},${1010 - k * 10}" fill="none" stroke-width="14"/><circle cx="${x}" cy="${1040 - k * 10}" r="52" fill="${k ? '#c0392b' : '#1d1a18'}"/>`).join('')}
    <rect x="1780" y="920" width="44" height="100" rx="12" fill="#2e86ab"/><rect x="1786" y="900" width="32" height="24" fill="#1d1a18"/>
  </g>` });

  /* câmera: a academia inteira, depois o supino */
  q.planos({ a0, a1, h0 }, { largo: [960, 540, 1], passeio: [920, 520, 1.06], close: [990, 560, 1.75], tClose: 2.6, hora: [990, 560, 1.75] });
  const ql = (x, y) => { const [qx, qy] = g2q(x, y); return [qx, qy]; };
  const tela = (t, x, y) => q.naTela(t, ...ql(x, y));
  // Artur: "MAIS UMA!" (depois que a câmera chega)
  balao(palco, cena, 'MAIS UMA!', { ...tela(a0 + 4 * b, 560, 120) }, { tam: 54, cauda: [60, 70] }).estala(a0 + 4.5 * b, 0.3).vai(a0 + 10 * b, 0.2, { o: 0 }, 'linear');

  /* ---------- hora: Artur vê o relógio e avisa; a barra cai no suporte, o urso larga a dele ---------- */
  q.foca(h0 + 0.1, 0.3, 1500, 90, 3.6, 'forte');
  som.efeito('chicote', h0 + 0.1, { vol: 0.4, dur: 0.3, tom: 1.3 });
  for (let k = 0; k < 2; k++) som.efeito('tique', h0 + 0.45 + k * b, { tom: 1.2 });
  const tV = h0 + 1.2;
  q.foca(tV, 0.25, 990, 560, 1.75, 'forte');
  reage(palco, cena, artur, tV + 0.15, { ...tela(tV + 0.3, 400, 120), som, s: 0.9 });
  aE.vai(tV + 0.15, 0.2, { a1: -150, a2: -30 }, 'sai'); aD.vai(tV + 0.15, 0.2, { a1: 150, a2: 30 }, 'sai');
  balao(palco, cena, 'CANTO! 19:58!', { ...tela(tV + 0.3, 600, 120) }, { tam: 54, cauda: [60, 70] }).estala(tV + 0.25, 0.3);
  // Canto solta a barra: ela cai no suporte do banco
  const [, yb] = mao(tSolta);
  barra.poe(tSolta, { y: yb - 40 }).vai(tSolta, 0.22, { y: 420, r: 2 }, 'quica');
  som.efeito('impacto', tSolta + 0.2, { vol: 0.6 });
  cE.vai(tSolta, 0.2, { a1: -150, a2: -60 }, 'sai'); cD.vai(tSolta, 0.2, { a1: 150, a2: 60 }, 'sai');
  reage(palco, cena, canto, tSolta, { ...tela(tSolta + 0.1, 1180, 300), som, forte: true });
  // o urso se assusta e larga a barra dele no chão: BUM
  const tU = tSolta + 0.3;
  ursoG.poe(tU, { y: 560 });
  barraUrso.vai(tU, 0.3, { y: 330, r: -6 }, 'quica');
  pataE.vai(tU, 0.2, { a1: -150, a2: -20 }, 'sai'); pataD.vai(tU, 0.2, { a1: 150, a2: 20 }, 'sai');
  palco.tremor(tU + 0.28, 14, 0.4);
  som.efeito('urso', tU, { vol: 0.9 });
  som.efeito('impacto', tU + 0.28, { vol: 1 });
  carimbo(palco, cena, tSolta + 0.35, { x: 400, y: 960 });
}
