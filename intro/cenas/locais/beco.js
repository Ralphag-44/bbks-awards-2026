/* LOCAL 6: Theo num beco à noite, fumando com os amigos.
   Hora: relógio de pulso; o cigarro cai. */
import { W, COR } from '../../motor/palco.js';
import { sorteio } from '../../motor/tempo.js';
import { braco, corpo, figurante, fumaca, reage, carimbo, insercao, OBJ, PELE, ROUPA } from '../kit.js';

const T = COR.tinta;
const NS = 'http://www.w3.org/2000/svg';

export default function beco({ palco, som }, { cena, q, ativ: [a0, a1], hora: [h0, h1] }) {
  const b = 0.6, r = sorteio(66);
  const c = `stroke="${T}" stroke-width="5" stroke-linejoin="round"`;
  const tijolos = (x0, x1, y0, y1, cor) => {
    let s = '';
    for (let y = y0; y < y1; y += 44) for (let x = x0 + ((y / 44) % 2) * 40; x < x1; x += 84) s += `<rect x="${x}" y="${y}" width="78" height="38" rx="3" fill="${cor}" opacity="${(0.7 + r() * 0.3).toFixed(2)}"/>`;
    return s;
  };
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `
    <rect x="-300" y="-300" width="${W + 600}" height="1700" fill="#141a2e"/>
    <!-- fim do beco: rua iluminada lá longe -->
    <rect x="760" y="200" width="400" height="560" fill="#2a3358"/>
    <rect x="760" y="560" width="400" height="200" fill="#e9b65a" opacity=".5"/>
    <path d="M760,760 L1160,760" stroke="${T}" stroke-width="4"/>
    <!-- paredes em perspectiva -->
    <path d="M-300,-300 L760,200 L760,760 L-300,1400 Z" fill="#3a1e1a" ${c}/>
    <path d="M${W + 300},-300 L1160,200 L1160,760 L${W + 300},1400 Z" fill="#2e1a1a" ${c}/>
    <g opacity=".55">${tijolos(-200, 700, 0, 1000, '#5a2a22')}</g>
    <path d="M-300,-300 L760,200 L760,760 L-300,1400 Z" fill="none" ${c}/>
    <!-- grafite sem marca -->
    <g transform="matrix(1 .47 0 1 0 0)"><text x="270" y="310" font-family="'Gochi Hand', cursive" font-size="120" fill="#34d1b8" stroke="${T}" stroke-width="5" paint-order="stroke">POA</text>
      <text x="520" y="330" font-family="'Gochi Hand', cursive" font-size="64" fill="#ff4fb0" stroke="${T}" stroke-width="4" paint-order="stroke">bah!</text></g>
    <!-- escada de incêndio -->
    <g stroke="${T}" stroke-width="6" fill="none"><path d="M1300,140 L1700,40 M1300,300 L1700,220 M1340,130 L1340,290 M1660,50 L1660,230"/>
      ${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${1380 + k * 50},${120 - k * 12} V${280 - k * 12}"/>`).join('')}</g>
    <!-- chão molhado -->
    <path d="M-300,1400 L760,760 L1160,760 L${W + 300},1400 Z" fill="#232a40" ${c}/>
    <ellipse cx="1180" cy="1000" rx="220" ry="34" fill="#3b4a72" opacity=".7"/>
    <ellipse cx="1180" cy="1000" rx="120" ry="14" fill="#e9b65a" opacity=".35"/>
    <!-- caçamba e sacos -->
    <g ${c}><path d="M60,640 L470,640 L450,900 L80,900 Z" fill="#2f6b4a"/><path d="M40,610 L490,610 L470,650 L60,650 Z" fill="#245238"/>
      <circle cx="140" cy="910" r="18" fill="#1d1a18"/><circle cx="400" cy="910" r="18" fill="#1d1a18"/>
      <path d="M470,900 C440,820 520,780 560,830 C600,800 650,860 620,910 Z" fill="#1d1a18"/></g>
    <!-- gato na caçamba -->
    <g ${c} transform="translate(300 600)"><path d="M-40,10 C-50,-30 -30,-50 0,-50 C30,-50 50,-30 40,10 Z" fill="#1d1a18"/><path d="M-34,-40 L-30,-70 L-12,-48 M34,-40 L30,-70 L12,-48" fill="#1d1a18"/>
      <circle cx="-14" cy="-26" r="6" fill="#f2c14e" stroke="none"/><circle cx="14" cy="-26" r="6" fill="#f2c14e" stroke="none"/><path d="M40,0 C80,-10 80,-60 60,-70" fill="none" stroke-width="10"/></g>
    <!-- poste -->
    <g ${c}><rect x="1600" y="160" width="26" height="900" fill="#2b2b30"/><path d="M1613,170 C1613,110 1560,100 1500,110" fill="none" stroke-width="12"/><path d="M1460,100 L1540,100 L1560,140 L1440,140 Z" fill="#3a3a40"/></g>
  ` });
  palco.grupo(q, {}, { conteudo: `<path d="M1450,140 L1550,140 L1820,1100 L1140,1100 Z" fill="#ffd27a" opacity=".22" style="mix-blend-mode:screen"/>` })
    .aplicaExtra = function (e, t) { this.set('opacity', Math.sin(t * 17) > 0.97 ? 0.3 : 1); };

  /* varais de roupa, ar-condicionado pingando, neon "ABERTO", bueiro soltando vapor */
  const varal = palco.grupo(q, {}, { filtro: 'boil', conteudo: `<path d="M300,120 Q960,230 1620,100" fill="none" stroke="${T}" stroke-width="3"/>` });
  [[460, '#c0392b', 'camisa'], [640, '#f2c14e', 'meia'], [820, '#2e86ab', 'camisa'], [1050, '#ecf0f1', 'calca'], [1260, '#8e44ad', 'camisa'], [1440, '#e67e22', 'meia']].forEach(([x, cor, tipo], k) => {
    const y = 120 + Math.sin(((x - 300) / 1320) * Math.PI) * 52 + (x - 300) / 1320 * -20;
    const forma = { camisa: `<path d="M-40,0 L40,0 L60,24 L44,34 L40,90 L-40,90 L-44,34 L-60,24 Z"/>`, meia: `<path d="M-10,0 L10,0 L12,60 C30,64 32,80 10,80 L-10,78 Z"/>`, calca: `<path d="M-34,0 L34,0 L40,120 L10,120 L0,40 L-10,120 L-40,120 Z"/>` }[tipo];
    const peca = palco.grupo(q, { x, y }, { filtro: 'boil', conteudo: `<g fill="${cor}" stroke="${T}" stroke-width="4" stroke-linejoin="round">${forma}</g>` });
    peca.onda('r', 6, 1.4 + k * 0.2, { fase: k });
  });
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g stroke="${T}" stroke-width="4" stroke-linejoin="round">
    <rect x="80" y="300" width="160" height="110" fill="#9aa0aa"/><path d="M100,320 h120 M100,340 h120 M100,360 h120 M100,380 h120" stroke-width="3"/>
    <rect x="1720" y="380" width="150" height="100" fill="#9aa0aa"/><path d="M1740,400 h110 M1740,420 h110 M1740,440 h110" stroke-width="3"/>
    <rect x="1250" y="520" width="190" height="80" rx="10" fill="#1d1a18"/></g>` });
  const neonA = palco.grupo(q, {}, { conteudo: `<g filter="url(#barBrilhoBeco)"><text x="1345" y="575" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="50" fill="none" stroke="#ff4fb0" stroke-width="5">ABERTO</text></g>
    <defs><filter id="barBrilhoBeco" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` });
  neonA.aplicaExtra = (e, t) => neonA.set('opacity', Math.sin(t * 9) > 0.9 ? '0.3' : '1');
  const gotas = palco.grupo(q, {});
  const gs = [[160, 410], [1795, 480]].map(([x, y], k) => { const e = document.createElementNS(NS, 'ellipse'); e.setAttribute('rx', 5); e.setAttribute('ry', 9); e.setAttribute('fill', '#8ec5e8'); gotas.el.appendChild(e); return { e, x, y, k }; });
  gotas.aplicaExtra = (e, t) => gs.forEach((g) => { const u = (t * 1.2 + g.k * 0.4) % 1; g.e.setAttribute('cx', g.x); g.e.setAttribute('cy', (g.y + u * u * 520).toFixed(0)); });
  fumaca(palco, q, 300, 1040, { n: 8, cor: '#aab0c0', alt: 380, semente: 11 });
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<ellipse cx="300" cy="1050" rx="80" ry="20" fill="#1d1a18" stroke="${T}" stroke-width="4"/>` });
  // rato atravessando
  const rato = palco.grupo(q, { x: -100, y: 850 }, { filtro: 'boil', conteudo: `<g stroke="${T}" stroke-width="3"><path d="M30,0 C60,-4 90,10 110,-10" fill="none" stroke="#7a6a6a" stroke-width="5"/><ellipse cx="0" cy="-12" rx="34" ry="18" fill="#7a6a6a"/><circle cx="-30" cy="-22" r="10" fill="#9a8a8a"/><circle cx="-34" cy="-14" r="3" fill="${T}"/></g>` });
  rato.poe(a0 + 0.6, { x: 2050 }).vai(a0 + 0.6, 1.8, { x: -150 }, 'linear');
  rato.onda('y', 4, 0.12);

  /* Theo e os amigos, em roda */
  const amigos = [
    [380, 990 - 740 * 0.56, 0.56, { pernas: true, calca: '#2b2b33', chapeu: 'bone', corChapeu: '#1d1a18', roupa: '#3d9970', cabelo: 'curto', expr: 'sorri', pele: '#7a4e32', bracos: 'segura', objeto: OBJ.celular }],
    [690, 1010 - 740 * 0.6, 0.6, { pernas: true, calca: '#3a4a5a', chapeu: 'capuz', corChapeu: '#3a4a5a', roupa: '#3a4a5a', cabelo: 'curto', expr: 'sorri', pele: '#c98e64', bracos: 'segura', objeto: OBJ.cigarro }],
    [1370, 1000 - 740 * 0.58, 0.58, { pernas: true, calca: '#4a3a2a', sapato: '#f6efdc', chapeu: 'bone', corChapeu: '#c0392b', roupa: '#d35400', cabelo: 'curto', expr: 'fecha', barba: true, corCabelo: '#3b2a20', bracos: 'segura', objeto: OBJ.copo('#c07a2a') }],
    [1640, 1050 - 740 * 0.64, 0.64, { pernas: true, calca: '#2b3a55', cabelo: 'cacheado', corCabelo: '#1d1a18', roupa: '#8e44ad', expr: 'sorri', pele: '#a8714a', oculos: true, bracos: 'segura', objeto: OBJ.cigarro }],
  ].map(([x, y, sc, op], k) => { const f = figurante(palco, q, { x, y, s: sc }, { ...op, fase: k }); return f; });
  // risada geral no meio
  amigos.forEach((f, k) => f.vai(a0 + 3.5 * b + k * 0.05, 0.12, { y: f.base.y - 16 }, 'sai').vai(a0 + 3.5 * b + 0.12 + k * 0.05, 0.4, { y: f.base.y }, 'quica'));
  som.efeito('murmurio', a0 + 3.5 * b, { dur: 1.2, vol: 0.5 });
  const TX = 1090; // o Theo um pouco para o lado, na roda, não no meio do quadro
  const theo = palco.personagem('theo', q, { x: TX, y: 1015 - 932 * 0.43, s: 0.43, r: -2 }, { cenario: false, moldura: null, faixa: false });
  corpo(palco, theo, 'theo', { pose: 'pe', calca: '#2b2b33', sapato: '#1d1a18' });
  const pe = { pele: PELE.theo, manga: ROUPA.theo };
  const fuma = braco(palco, theo, { ...pe, ombro: [455, 560], a1: -20, a2: -110, pose: 'punho', objeto: OBJ.cigarro, mangaAnte: 0.2 });
  const outro = braco(palco, theo, { ...pe, ombro: [145, 560], a1: 10, a2: 60, pose: 'punho', esq: true, mangaAnte: 0.2 });
  // tragada a cada compasso, solta uma nuvem
  for (let t = a0 + 0.5 * b; t < a1 - b; t += 4 * b) {
    fuma.vai(t, 0.35, { a1: -40, a2: -150 }, 'suave').vai(t + 0.9, 0.4, { a1: -20, a2: -110 }, 'suave');
    palco.forma(q, `<path d="M-60,0 C-80,-40 -30,-70 0,-50 C20,-90 80,-70 70,-30 C110,-20 100,30 60,30 C40,60 -20,60 -30,30 C-70,40 -90,20 -60,0 Z" fill="#d9dde6" opacity=".8"/>`, { x: TX + 30, y: 575, o: 0 })
      .poe(t + 1.1, { o: 0.9, s: 0.15 }).vai(t + 1.1, 1.3, { s: 0.8, y: 455, x: TX + 70, o: 0 }, 'sai');
  }
  fumaca(palco, q, 740, 500, { n: 5, cor: '#c9cdd6', alt: 220, semente: 2 });
  fumaca(palco, q, 1580, 500, { n: 5, cor: '#c9cdd6', alt: 220, semente: 5 });

  // caixotes encostados na parede
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g stroke="${T}" stroke-width="5" stroke-linejoin="round">
    <rect x="1700" y="900" width="190" height="130" fill="#a8763e"/><path d="M1700,940 H1890 M1700,980 H1890 M1760,900 V1030 M1830,900 V1030" stroke-width="3"/>
    <rect x="1730" y="800" width="140" height="100" fill="#b8864e"/><path d="M1730,850 H1870" stroke-width="3"/></g>` });

  /* câmera: o beco inteiro, depois a roda */
  q.planos({ a0, a1, h0 }, { largo: [960, 540, 1], passeio: [1010, 600, 1.08], close: [TX - 170, 650, 1.6], tClose: 2.8, hora: [TX - 60, 630, 1.85] });

  /* ---------- hora: pulso, o cigarro cai ---------- */
  outro.vai(h0, 0.3, { a1: 40, a2: 120 }, 'suave');
  const tIn = h0 + 0.3, tOut = h0 + 1.35;
  insercao(palco, cena, tIn, tOut, { tipo: 'pulso', cor: '#232a40', pele: PELE.theo, manga: ROUPA.theo, som });
  reage(palco, cena, theo, tOut + 0.05, { ...q.naTela(tOut, TX + 100, 460), som, forte: true, pulo: 30 });
  const cig = palco.forma(q, OBJ.cigarro, { x: TX + 60, y: 645, o: 0, s: 0.5 });
  cig.poe(tOut + 0.1, { o: 1 }).vai(tOut + 0.1, 0.5, { y: 1020, r: 200 }, 'entra');
  fuma.vai(tOut + 0.05, 0.2, { a1: -60, a2: -40 }, 'sai');
  carimbo(palco, cena, tOut + 0.15, { x: 440, y: 260 });
}
