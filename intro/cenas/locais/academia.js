/* LOCAL 7: Canto no supino, Artur ajudando, e um urso grande do lado.
   Hora: Artur vê o relógio da parede e avisa; Canto solta a barra e o urso segura. */
import { W, COR } from '../../motor/palco.js';
import { braco, balao, reage, carimbo, ursoSVG, relogio, PELE, ROUPA } from '../kit.js';

const T = COR.tinta;

export default function academia({ palco, som }, { cena, q, ativ: [a0, a1], hora: [h0, h1] }) {
  const b = 0.6;
  const c = `stroke="${T}" stroke-width="5" stroke-linejoin="round"`;

  palco.grupo(q, {}, { filtro: 'boil', conteudo: `
    <rect x="-300" y="-300" width="${W + 600}" height="1700" fill="#8a9aa8"/>
    <rect x="-300" y="-300" width="${W + 600}" height="420" fill="#6e7e8c"/>
    <!-- espelho -->
    <rect x="220" y="160" width="1480" height="420" fill="#b8d4e0" ${c}/>
    <path d="M320,180 L240,560 M420,180 L340,560 M1500,180 L1440,560" stroke="#fff" stroke-width="18" opacity=".45"/>
    <!-- cartaz motivacional -->
    <g transform="rotate(-3 120 300)"><rect x="20" y="180" width="200" height="280" fill="#f2c14e" ${c}/>
      <text x="120" y="260" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="48" fill="${T}">SEM</text>
      <text x="120" y="320" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="48" fill="${T}">DOR</text>
      <text x="120" y="390" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="40" fill="#c0392b">SEM PÃO</text></g>
    <!-- suporte de halteres -->
    <g ${c}><rect x="40" y="700" width="360" height="24" fill="#3a3a40"/><rect x="40" y="820" width="360" height="24" fill="#3a3a40"/>
      ${[80, 160, 240, 320].map((x, k) => `<rect x="${x - 26}" y="${660 - k * 4}" width="18" height="44" rx="4" fill="#1d1a18"/><rect x="${x + 8}" y="${660 - k * 4}" width="18" height="44" rx="4" fill="#1d1a18"/><path d="M${x - 8},${682 - k * 2} h16" stroke-width="8"/>`).join('')}
      <path d="M60,724 V1000 M380,724 V1000" stroke-width="10"/></g>
    <!-- anilhas empilhadas -->
    <g ${c}>${[0, 1, 2, 3].map((k) => `<ellipse cx="1820" cy="${960 - k * 34}" rx="110" ry="30" fill="${k % 2 ? '#c0392b' : '#1d1a18'}"/>`).join('')}</g>
    <!-- piso de borracha -->
    <path d="M-300,880 H${W + 300} V1400 H-300 Z" fill="#2b2b30" ${c}/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M${-200 + i * 200},880 L${-400 + i * 240},1400" stroke="#3a3a40" stroke-width="5"/>`).join('')}
  ` });
  const rel = relogio(palco, q, { x: 1500, y: 100 }, { r: 70, aro: '#1d1a18' });

  // Artur atrás (de pé), Canto na frente (deitado/inclinado no banco)
  const artur = palco.personagem('artur', q, { x: 900, y: 330, s: 0.78 }, { cenario: false, moldura: null, faixa: false });
  artur.onda('y', 4, 4 * b);
  const pA = { pele: PELE.artur, manga: ROUPA.artur };
  const aE = braco(palco, artur, { ...pA, ombro: [150, 560], a1: 20, a2: 20, pose: 'aberta', esq: true, l1: 170, l2: 150 });
  const aD = braco(palco, artur, { ...pA, ombro: [450, 560], a1: -20, a2: -20, pose: 'aberta', l1: 170, l2: 150 });
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}><path d="M700,760 L1220,760 L1260,980 L660,980 Z" fill="#7a2233"/><path d="M700,760 L1220,760" stroke="#a83a4a" stroke-width="10"/>
    <path d="M620,520 L640,1000 M1300,520 L1280,1000" stroke-width="22"/><path d="M620,520 L640,1000 M1300,520 L1280,1000" stroke="#9aa0aa" stroke-width="12"/>
    <path d="M600,540 h60 M1260,540 h60" stroke-width="16"/></g>` });
  const canto = palco.personagem('canto', q, { x: 960, y: 640, s: 0.9 }, { cenario: false, moldura: null, faixa: false });
  const pC = { pele: PELE.canto, manga: PELE.canto }; // regata: braço de fora
  const cE = braco(palco, canto, { ...pC, ombro: [140, 540], a1: -100, a2: -70, pose: 'punho', esq: true, larg: 60 });
  const cD = braco(palco, canto, { ...pC, ombro: [460, 540], a1: 100, a2: 70, pose: 'punho', larg: 60 });

  // barra: segue a mão direita do Canto até ele soltar
  const barra = palco.grupo(q, { x: 960, y: 500 }, { filtro: 'boil', conteudo: `<g ${c}>
    <rect x="-430" y="-12" width="860" height="24" rx="10" fill="#9aa0aa"/>
    ${[-1, 1].map((l) => `<rect x="${l * 320 - 30}" y="-120" width="60" height="240" rx="12" fill="#1d1a18"/><rect x="${l * 375 - 22}" y="-90" width="44" height="180" rx="10" fill="#c0392b"/><rect x="${l * 275 - 8}" y="-40" width="16" height="80" fill="#3a3a40"/>`).join('')}</g>` });
  const tSolta = h0 + 1.55;
  const sobe = (t) => { cE.vai(t, 2 * b, { a1: -160, a2: -15 }, 'suave'); cD.vai(t, 2 * b, { a1: 160, a2: 15 }, 'suave'); };
  const desce = (t) => { cE.vai(t, 2 * b, { a1: -100, a2: -70 }, 'suave'); cD.vai(t, 2 * b, { a1: 100, a2: 70 }, 'suave'); };
  for (let t = a0; t < a1; t += 4 * b) { sobe(t); desce(t + 2 * b); som.efeito('bumbo', t + 1.2 * b, { vol: 0.6 }); }
  for (let t = h0; t < h0 + 1.5; t += 4 * b) sobe(t);
  const mao = (t) => { // posição da mão direita no quadro
    const e = cD.estado(t), d = (g) => [Math.sin(g * Math.PI / 180), Math.cos(g * Math.PI / 180)];
    const [ux, uy] = d(e.a1), [fx, fy] = d(e.a1 + e.a2);
    const lx = 460 + ux * 150 + fx * 140, ly = 540 + uy * 150 + fy * 140;
    const ce = canto.estado(t);
    return [ce.x + (lx - 300) * ce.s, ce.y + (ly - 350) * ce.s];
  };
  barra.aplicaExtra = (e, t) => { if (t < tSolta) { const [, y] = mao(t); barra.set('transform', `translate(960 ${(y - 40).toFixed(1)})`); } };

  // Artur: "MAIS UMA!"
  balao(palco, q, 'MAIS UMA!', { x: 700, y: 170 }, { tam: 54, cauda: [60, 70] }).estala(a0 + 2 * b, 0.3).vai(a0 + 8 * b, 0.2, { o: 0 }, 'linear');
  aE.onda('a1', 6, b); aD.onda('a1', 6, b, { fase: 2 });

  // o urso, de regata, fazendo rosca com um halter
  const urso = palco.grupo(q, { x: 1560, y: 560, s: 0.85 }, { filtro: 'boil', conteudo: ursoSVG({ regata: true }) });
  urso.onda('r', 2, 4 * b);
  const halter = `<g transform="translate(0 -40) rotate(90)"><rect x="-70" y="-10" width="140" height="20" fill="#9aa0aa" stroke="${T}" stroke-width="4"/><rect x="-90" y="-40" width="34" height="80" rx="8" fill="#1d1a18" stroke="${T}" stroke-width="4"/><rect x="56" y="-40" width="34" height="80" rx="8" fill="#1d1a18" stroke="${T}" stroke-width="4"/></g>`;
  const pataE = braco(palco, urso, { ombro: [-170, -120], l1: 170, l2: 160, larg: 90, manga: '#7a4a2a', pele: '#7a4a2a', mangaAnte: 1, a1: 10, a2: 140, pose: 'pata', esq: true, tamMao: 1.4, objeto: halter });
  pataE.onda('a2', 22, 2 * b);
  const pataD = braco(palco, urso, { ombro: [170, -120], l1: 170, l2: 160, larg: 90, manga: '#7a4a2a', pele: '#7a4a2a', mangaAnte: 1, a1: -15, a2: -20, pose: 'pata', tamMao: 1.4 });

  /* ---------- hora: Artur vê o relógio, avisa; o urso segura a barra ---------- */
  q.foca(h0 + 0.1, 0.3, 1500, 100, 3.6, 'forte');
  som.efeito('chicote', h0 + 0.1, { vol: 0.4, dur: 0.3, tom: 1.3 });
  for (let k = 0; k < 2; k++) som.efeito('tique', h0 + 0.45 + k * b, { tom: 1.2 });
  const tV = h0 + 1.2;
  q.foca(tV, 0.25, 960, 540, 1, 'forte');
  reage(palco, q, artur, tV + 0.15, { x: 1100, y: 40, som });
  balao(palco, q, 'CANTO! 19:58!', { x: 700, y: 170 }, { tam: 54, cauda: [60, 70] }).estala(tV + 0.25, 0.3);
  // Canto solta a barra
  const [, yb] = mao(tSolta);
  barra.poe(tSolta, { y: yb - 40 }).vai(tSolta, 0.25, { y: yb + 60, r: 4 }, 'entra');
  cE.vai(tSolta, 0.2, { a1: -150, a2: -60 }, 'sai'); cD.vai(tSolta, 0.2, { a1: 150, a2: 60 }, 'sai');
  reage(palco, q, canto, tSolta, { x: 1180, y: 300, som, forte: true });
  // a pata do urso pega a barra no ar
  pataD.vai(tSolta + 0.05, 0.2, { a1: -60, a2: -80 }, 'sai');
  barra.vai(tSolta + 0.25, 0.25, { y: yb - 160, x: 1100, r: -3 }, 'volta');
  som.efeito('urso', tSolta + 0.25, { vol: 0.9 });
  carimbo(palco, q, tSolta + 0.35, { x: 400, y: 960 });
}
