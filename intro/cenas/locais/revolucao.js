/* LOCAL 1: Calvo discursando numa revolução estilizada (cartaz construtivista, 1917).
   Hora: tira o relógio de bolso. */
import { W, COR } from '../../motor/palco.js';
import { sorteio } from '../../motor/tempo.js';
import { braco, figurante, multidao, bandeira, fumaca, reage, carimbo, insercao, PELE, ROUPA } from '../kit.js';

const T = COR.tinta;

export default function revolucao({ palco, som }, { cena, q, ativ: [a0, a1], hora: [h0, h1] }) {
  const b = 0.6, r = sorteio(1917);
  const c = `stroke="${T}" stroke-width="5" stroke-linejoin="round"`;

  /* céu de cartaz: vermelho, sol nascendo com raios, faixa preta diagonal */
  palco.grupo(q, {}, { conteudo: `<rect x="-300" y="-300" width="${W + 600}" height="1700" fill="#c8372b"/>` });
  const raios = palco.grupo(q, { x: 1250, y: 700 }, { conteudo: Array.from({ length: 18 }, (_, k) => {
    const g1 = (k * 20) * Math.PI / 180, g2 = (k * 20 + 10) * Math.PI / 180;
    return `<path d="M0,0 L${(Math.cos(g1) * 2200).toFixed(0)},${(Math.sin(g1) * 2200).toFixed(0)} L${(Math.cos(g2) * 2200).toFixed(0)},${(Math.sin(g2) * 2200).toFixed(0)} Z" fill="#f3d9a4" opacity=".28"/>`;
  }).join('') });
  raios.aplicaExtra = (e, t) => raios.set('transform', `translate(1250 700) rotate(${(t * 4).toFixed(2)})`);
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `
    <circle cx="1250" cy="700" r="230" fill="#f2c14e" ${c}/>
    <path d="M-300,-40 L900,-300 L1300,-300 L-300,330 Z" fill="#1d1a18"/>
    <text x="560" y="150" font-family="'Gochi Hand', cursive" font-size="150" fill="#f3d9a4" transform="rotate(-12 560 150)">1917</text>
    <g fill="#3a1717" ${c}>
      <!-- cúpulas e torres -->
      <path d="M120,760 L120,560 L380,560 L380,760 Z"/>
      <path d="M150,560 C130,470 250,430 250,360 C250,430 370,470 350,560 Z" fill="#5a2020"/><path d="M250,360 V300" stroke-width="8"/>
      <path d="M380,760 L380,610 L520,610 L520,760 Z"/>
      <path d="M392,610 C380,550 450,530 450,480 C450,530 520,550 508,610 Z" fill="#5a2020"/>
      <path d="M-200,760 L-200,640 L120,640 L120,760 Z"/>
      <!-- fábrica -->
      <path d="M1400,760 L1400,600 L1500,540 L1500,600 L1600,540 L1600,600 L1700,540 L1700,600 L1800,540 L1800,600 L2200,600 L2200,760 Z"/>
      <rect x="1540" y="330" width="50" height="230"/><rect x="1660" y="380" width="44" height="180"/>
      <rect x="560" y="660" width="840" height="100"/>
    </g>
    <path d="M-300,760 L${W + 300},760 L${W + 300},1400 L-300,1400 Z" fill="#6e4b3a" ${c}/>
    ${Array.from({ length: 7 }, (_, i) => `<path d="M-300,${800 + i * i * 9 + i * 20} H${W + 300}" stroke="#4e3226" stroke-width="3"/>`).join('')}
  ` });
  fumaca(palco, q, 1565, 320, { n: 7, cor: '#4a4040', alt: 320, semente: 4 });
  fumaca(palco, q, 1682, 370, { n: 6, cor: '#4a4040', alt: 280, semente: 9 });

  /* multidão do fundo, com bandeiras */
  const chapeu = (rr) => ({ chapeu: rr() < 0.5 ? 'ushanka' : 'quepe', corChapeu: ['#3a3a44', '#4a3a2a', '#2e3a2e'][Math.floor(rr() * 3)], roupa: ['#4a3a2a', '#3a3a44', '#5a4a3a', '#6b2a2a', '#2e3a2e'][Math.floor(rr() * 5)], expr: rr() < 0.6 ? 'grita' : 'sorri', barba: rr() < 0.3 });
  const fundoPos = [];
  for (let x = -60; x < W + 80; x += 120 + r() * 30) fundoPos.push([x, 770 + r() * 20, 0.48]);
  multidao(palco, q, fundoPos, { semente: 5, extra: chapeu, balanca: 8, periodo: b });
  [[140, 1], [560, 2], [1180, 3], [1560, 4], [1850, 5]].forEach(([x, f], k) => {
    const band = bandeira(palco, q, { x, y: 900, s: 0.75 + (k % 2) * 0.15 }, { fase: f, estrela: k % 2 === 0 });
    band.onda('r', 4, 1.2, { fase: f });
  });
  const meioPos = [];
  for (let x = 40; x < W; x += 170 + r() * 40) if (x < 430 || x > 990) meioPos.push([x, 860 + r() * 20, 0.62]);
  multidao(palco, q, meioPos, { semente: 8, extra: chapeu, balanca: 10, periodo: b });

  /* tribuna e Calvo */
  const calvo = palco.personagem('calvo', q, { x: 710, y: 560, s: 1 }, { cenario: false, moldura: null, faixa: false });
  calvo.onda('r', 1.5, 4 * b);
  const pe = { pele: PELE.calvo, manga: ROUPA.calvo };
  const punho = braco(palco, calvo, { ...pe, ombro: [500, 610], a1: 155, a2: 15, pose: 'punho', l1: 150, l2: 140 });
  const aponta = braco(palco, calvo, { ...pe, ombro: [100, 610], a1: -120, a2: -25, pose: 'aponta', esq: true });
  // soco no ar a cada 2 batidas, a multidão responde
  for (let t = a0 + b; t < a1 - b; t += 2 * b) {
    punho.vai(t, 0.12, { a1: 170, a2: 0 }, 'sai').vai(t + 0.12, 0.5, { a1: 150, a2: 20 }, 'suave');
    calvo.figura.amassa(t, 0.06, 0.3);
  }
  aponta.onda('a1', 8, 4 * b);
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `
    <path d="M440,830 L980,830 L1010,1100 L410,1100 Z" fill="#8a5a32" ${c}/>
    <path d="M470,860 L950,860 L970,1100 L450,1100 Z" fill="#b3262e" ${c}/>
    <path d="M710,900 l24,64 l68,0 l-54,40 l20,66 l-58,-40 l-58,40 l20,-66 l-54,-40 l68,0 Z" fill="#f2c14e" ${c}/>
    <path d="M430,830 L990,830" stroke="#c48a3a" stroke-width="10"/>` });

  /* primeira fila, de costas para a câmera */
  const frente = [];
  for (let x = -40; x < W + 100; x += 210 + r() * 40) if (x < 330 || x > 1080) frente.push([x, 1000 + r() * 20, 0.95]);
  multidao(palco, q, frente, { semente: 12, extra: (rr) => ({ ...chapeu(rr), costas: true }), balanca: 12, periodo: b });

  for (let k = 0; k < 3; k++) som.efeito('viva', a0 + 0.2 + k * 4 * b, { dur: 1.6, vol: 0.7 });
  palco.tremor(a0 + b, 6, 0.3);

  /* ---------- hora: relógio de bolso ---------- */
  punho.vai(h0, 0.3, { a1: 40, a2: 110 }, 'suave');
  aponta.vai(h0, 0.3, { a1: -30, a2: -100 }, 'suave');
  const tIn = h0 + 0.35, tOut = h0 + 4 * b - 0.85;
  insercao(palco, cena, tIn, tOut, { tipo: 'bolso', cor: '#8a1c1c', pele: PELE.calvo, manga: ROUPA.calvo, som });
  reage(palco, q, calvo, tOut + 0.05, { x: 980, y: 210, som, forte: true });
  carimbo(palco, q, tOut + 0.15, { x: 1400, y: 300 });
}
