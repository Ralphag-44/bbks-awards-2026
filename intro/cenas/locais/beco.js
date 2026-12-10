/* LOCAL 6: Theo num beco à noite, fumando com os amigos.
   Hora: relógio de pulso; o cigarro cai. */
import { W, COR } from '../../motor/palco.js';
import { sorteio } from '../../motor/tempo.js';
import { braco, figurante, fumaca, reage, carimbo, insercao, OBJ, PELE, ROUPA } from '../kit.js';

const T = COR.tinta;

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
    <path d="M140,470 C180,380 260,520 300,420 C340,330 400,500 450,400" fill="none" stroke="#34d1b8" stroke-width="22" stroke-linecap="round"/>
    <path d="M160,560 L230,500 L300,560 L370,500 L440,560" fill="none" stroke="#ff4fb0" stroke-width="16" stroke-linecap="round"/>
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

  /* Theo e os amigos */
  const amigo1 = figurante(palco, q, { x: 560, y: 610, s: 0.95 }, { chapeu: 'capuz', corChapeu: '#3a4a5a', roupa: '#3a4a5a', cabelo: 'curto', expr: 'sorri', pele: '#c98e64' });
  const amigo2 = figurante(palco, q, { x: 1380, y: 600, s: 0.98 }, { chapeu: 'bone', corChapeu: '#c0392b', roupa: '#d35400', cabelo: 'curto', expr: 'fecha', barba: true, corCabelo: '#3b2a20' });
  amigo1.onda('y', 4, 4 * b, { fase: 1 }); amigo2.onda('y', 4, 4 * b, { fase: 2.2 });
  braco(palco, amigo1, { ombro: [90, 170], l1: 110, l2: 100, larg: 42, manga: '#3a4a5a', pele: '#c98e64', a1: -30, a2: -120, pose: 'punho', objeto: OBJ.cigarro, tamMao: 0.8 }).onda('a2', 8, 4 * b);
  braco(palco, amigo2, { ombro: [-90, 170], l1: 110, l2: 100, larg: 42, manga: '#d35400', pele: '#f1d0bb', a1: 40, a2: 100, pose: 'punho', esq: true, objeto: OBJ.copo('#c07a2a'), tamMao: 0.8 });
  const theo = palco.personagem('theo', q, { x: 960, y: 640, s: 0.95 }, { cenario: false, moldura: null, faixa: false });
  theo.onda('y', 3, 4 * b);
  const pe = { pele: PELE.theo, manga: ROUPA.theo };
  const fuma = braco(palco, theo, { ...pe, ombro: [455, 560], a1: -20, a2: -110, pose: 'punho', objeto: OBJ.cigarro, mangaAnte: 0.2 });
  const outro = braco(palco, theo, { ...pe, ombro: [145, 560], a1: 10, a2: 60, pose: 'punho', esq: true, mangaAnte: 0.2 });
  // tragada a cada compasso, solta uma nuvem
  for (let t = a0 + b; t < a1 - b; t += 4 * b) {
    fuma.vai(t, 0.35, { a1: -40, a2: -150 }, 'suave').vai(t + 0.9, 0.4, { a1: -20, a2: -110 }, 'suave');
    palco.forma(q, `<path d="M-60,0 C-80,-40 -30,-70 0,-50 C20,-90 80,-70 70,-30 C110,-20 100,30 60,30 C40,60 -20,60 -30,30 C-70,40 -90,20 -60,0 Z" fill="#d9dde6" opacity=".8"/>`, { x: 1010, y: 420, o: 0 })
      .poe(t + 1.1, { o: 0.9, s: 0.3 }).vai(t + 1.1, 1.3, { s: 1.4, y: 260, x: 1060, o: 0 }, 'sai');
  }
  fumaca(palco, q, 600, 470, { n: 5, cor: '#c9cdd6', alt: 300, semente: 2 });
  fumaca(palco, q, 1130, 470, { n: 5, cor: '#c9cdd6', alt: 280, semente: 5 });

  /* ---------- hora: pulso, o cigarro cai ---------- */
  outro.vai(h0, 0.3, { a1: 40, a2: 120 }, 'suave');
  const tIn = h0 + 0.3, tOut = h0 + 1.35;
  insercao(palco, cena, tIn, tOut, { tipo: 'pulso', cor: '#232a40', pele: PELE.theo, manga: ROUPA.theo, som });
  reage(palco, q, theo, tOut + 0.05, { x: 1200, y: 240, som, forte: true });
  const cig = palco.forma(q, OBJ.cigarro, { x: 1150, y: 720, o: 0 });
  cig.poe(tOut + 0.1, { o: 1 }).vai(tOut + 0.1, 0.5, { y: 1040, r: 200 }, 'entra');
  fuma.vai(tOut + 0.05, 0.2, { a1: -60, a2: -40 }, 'sai');
  carimbo(palco, q, tOut + 0.15, { x: 520, y: 260 });
}
