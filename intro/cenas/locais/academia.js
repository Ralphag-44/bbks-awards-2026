/* LOCAL 7: academia cheia. No meio, Canto no supino, Artur ajudando e um urso
   grande de regata fazendo rosca do lado. Esteiras, polia, gente se olhando no espelho.
   Hora: Artur vê o relógio da parede e avisa; Canto solta a barra e o urso segura. */
import { W, COR } from '../../motor/palco.js';
import { braco, balao, figurante, reage, carimbo, ursoSVG, relogio, PELE, ROUPA } from '../kit.js';

const T = COR.tinta;
const NS = 'http://www.w3.org/2000/svg';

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

  // esteiras com gente correndo (à esquerda)
  [[220, '#e67e22', 'longo', '#a8763e'], [520, '#16a085', 'curto', '#1d1a18']].forEach(([x, roupa, cab, cc], k) => {
    const f = figurante(palco, q, { x, y: 610, s: 0.52 }, { roupa, cabelo: cab, corCabelo: cc, expr: 'grita', pele: ['#f1d0bb', '#7a4e32'][k], bracos: 'danca', periodo: 0.3 });
    f.onda('y', 10, 0.15, { fase: k });
    palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}><path d="M${x - 140},840 L${x + 140},840 L${x + 120},760 L${x - 160},760 Z" fill="#3a3f4e"/><path d="M${x - 150},760 L${x + 130},760" stroke="#9aa0aa" stroke-width="10"/>
      <path d="M${x + 110},760 L${x + 130},560 L${x + 170},560" fill="none" stroke-width="12"/><rect x="${x + 110}" y="530" width="90" height="40" rx="6" fill="#1d1a18"/></g>` });
  });
  // marombeiro se olhando no espelho, à direita
  const mirror = figurante(palco, q, { x: 1730, y: 560, s: 0.55 }, { costas: true, cabelo: 'careca', pele: '#c98e64', roupa: '#c0392b', larg: 1.25, bracos: 'cima', periodo: 4 * b });

  /* ---------- o supino, menor, no meio do salão ---------- */
  const G = palco.grupo(q, { x: 960, y: 640, s: 0.62 }, { ancora: [960, 640] });
  const g2q = (x, y) => [960 + (x - 960) * 0.62, 640 + (y - 640) * 0.62];
  const artur = palco.personagem('artur', G, { x: 900, y: 330, s: 0.78 }, { cenario: false, moldura: null, faixa: false });
  artur.onda('y', 4, 4 * b);
  const pA = { pele: PELE.artur, manga: ROUPA.artur };
  const aE = braco(palco, artur, { ...pA, ombro: [150, 560], a1: 20, a2: 20, pose: 'aberta', esq: true, l1: 170, l2: 150 });
  const aD = braco(palco, artur, { ...pA, ombro: [450, 560], a1: -20, a2: -20, pose: 'aberta', l1: 170, l2: 150 });
  palco.grupo(G, {}, { filtro: 'boil', conteudo: `<g ${c}><path d="M700,760 L1220,760 L1260,980 L660,980 Z" fill="#7a2233"/><path d="M700,760 L1220,760" stroke="#a83a4a" stroke-width="10"/>
    <path d="M620,520 L640,1000 M1300,520 L1280,1000" stroke-width="22"/><path d="M620,520 L640,1000 M1300,520 L1280,1000" stroke="#9aa0aa" stroke-width="12"/>
    <path d="M600,540 h60 M1260,540 h60" stroke-width="16"/></g>` });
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
  aE.onda('a1', 6, b); aD.onda('a1', 6, b, { fase: 2 });

  // o urso, de regata, fazendo rosca com um halter
  const urso = palco.grupo(G, { x: 1560, y: 560, s: 0.85 }, { filtro: 'boil', conteudo: ursoSVG({ regata: true }) });
  urso.onda('r', 2, 4 * b);
  const halter = `<g transform="translate(0 -40) rotate(90)"><rect x="-70" y="-10" width="140" height="20" fill="#9aa0aa" stroke="${T}" stroke-width="4"/><rect x="-90" y="-40" width="34" height="80" rx="8" fill="#1d1a18" stroke="${T}" stroke-width="4"/><rect x="56" y="-40" width="34" height="80" rx="8" fill="#1d1a18" stroke="${T}" stroke-width="4"/></g>`;
  const pataE = braco(palco, urso, { ombro: [-170, -120], l1: 170, l2: 160, larg: 90, manga: '#7a4a2a', pele: '#7a4a2a', mangaAnte: 1, a1: 10, a2: 140, pose: 'pata', esq: true, tamMao: 1.4, objeto: halter });
  pataE.onda('a2', 22, 2 * b);
  const pataD = braco(palco, urso, { ombro: [170, -120], l1: 170, l2: 160, larg: 90, manga: '#7a4a2a', pele: '#7a4a2a', mangaAnte: 1, a1: -15, a2: -20, pose: 'pata', tamMao: 1.4 });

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
  balao(palco, cena, 'MAIS UMA!', { ...tela(a0 + 4 * b, 720, 140) }, { tam: 54, cauda: [60, 70] }).estala(a0 + 4.5 * b, 0.3).vai(a0 + 10 * b, 0.2, { o: 0 }, 'linear');

  /* ---------- hora: Artur vê o relógio, avisa; o urso segura a barra ---------- */
  q.foca(h0 + 0.1, 0.3, 1500, 90, 3.6, 'forte');
  som.efeito('chicote', h0 + 0.1, { vol: 0.4, dur: 0.3, tom: 1.3 });
  for (let k = 0; k < 2; k++) som.efeito('tique', h0 + 0.45 + k * b, { tom: 1.2 });
  const tV = h0 + 1.2;
  q.foca(tV, 0.25, 990, 560, 1.75, 'forte');
  reage(palco, cena, artur, tV + 0.15, { ...tela(tV + 0.3, 1100, 40), som, s: 0.9 });
  balao(palco, cena, 'CANTO! 19:58!', { ...tela(tV + 0.3, 720, 140) }, { tam: 54, cauda: [60, 70] }).estala(tV + 0.25, 0.3);
  // Canto solta a barra
  const [, yb] = mao(tSolta);
  barra.poe(tSolta, { y: yb - 40 }).vai(tSolta, 0.25, { y: yb + 60, r: 4 }, 'entra');
  cE.vai(tSolta, 0.2, { a1: -150, a2: -60 }, 'sai'); cD.vai(tSolta, 0.2, { a1: 150, a2: 60 }, 'sai');
  reage(palco, cena, canto, tSolta, { ...tela(tSolta + 0.1, 1180, 300), som, forte: true });
  // a pata do urso pega a barra no ar
  pataD.vai(tSolta + 0.05, 0.2, { a1: -60, a2: -80 }, 'sai');
  barra.vai(tSolta + 0.25, 0.25, { y: yb - 160, x: 1100, r: -3 }, 'volta');
  som.efeito('urso', tSolta + 0.25, { vol: 0.9 });
  carimbo(palco, cena, tSolta + 0.35, { x: 400, y: 960 });
}
