/* LOCAL 1: Leningrado. Calvo no caminhão de som de um ato do PSTU, no megafone.
   Hora: tira o relógio de bolso. */
import { W, COR } from '../../motor/palco.js';
import { sorteio } from '../../motor/tempo.js';
import { braco, corpo, multidao, bandeira, fumaca, reage, carimbo, insercao, OBJ, PELE, ROUPA } from '../kit.js';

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
    <text x="520" y="160" font-family="'Gochi Hand', cursive" font-size="130" fill="#f3d9a4" transform="rotate(-12 520 160)">PSTU 16</text>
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
    const band = bandeira(palco, q, { x, y: 900, s: 0.75 + (k % 2) * 0.15 }, { fase: f, estrela: k % 2 === 0, texto: 'PSTU' });
    band.onda('r', 4, 1.2, { fase: f });
  });
  const meioPos = [];
  for (let x = 40; x < W; x += 150 + r() * 40) if (x < 480 || x > 1660) meioPos.push([x, 860 + r() * 20, 0.62]);
  multidao(palco, q, meioPos, { semente: 8, extra: (rr) => ({ ...chapeu(rr), bracos: rr() < 0.6 ? 'cima' : null }), balanca: 10, periodo: b });

    /* caminhão de som do PSTU, com o Calvo em cima no megafone */
  const pstu = (x, y, tam, cor = '#fbf3df') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="${tam}" fill="${cor}" stroke="none">PSTU 16</text>`;
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <!-- caixas de som empilhadas no fundo da carroceria -->
    <rect x="560" y="560" width="190" height="200" rx="8" fill="#26221f"/>
    <circle cx="655" cy="615" r="40" fill="#3a3530"/><circle cx="655" cy="615" r="14" fill="#1d1a18"/>
    <circle cx="655" cy="705" r="40" fill="#3a3530"/><circle cx="655" cy="705" r="14" fill="#1d1a18"/>
    <!-- poste com as cornetas -->
    <path d="M1300,760 V420" stroke-width="12"/><path d="M1300,760 V420" stroke="#8a8f96" stroke-width="5"/>
    <path d="M1296,450 L1220,400 L1200,440 L1296,470 Z" fill="#d8d4cc"/><path d="M1304,450 L1380,400 L1400,440 L1304,470 Z" fill="#d8d4cc"/>
    <path d="M1296,520 L1230,500 L1220,540 L1296,540 Z" fill="#d8d4cc"/><path d="M1304,520 L1370,500 L1380,540 L1304,540 Z" fill="#d8d4cc"/>
    <!-- cabine -->
    <path d="M1380,900 L1380,600 Q1380,570 1410,570 L1540,570 Q1580,570 1600,620 L1640,760 L1640,900 Z" fill="#e9e2d0"/>
    <path d="M1420,600 L1530,600 Q1556,600 1566,630 L1596,740 L1420,740 Z" fill="#9fc5e8"/>
    <path d="M1440,620 L1470,620 L1440,700 Z" fill="#fff" stroke="none" opacity=".6"/>
    <rect x="1620" y="820" width="40" height="40" rx="6" fill="#f2c14e"/>
    <!-- carroceria -->
    <rect x="520" y="760" width="880" height="140" fill="#c81d25"/>
    <path d="M520,780 H1400" stroke-width="3" opacity=".5"/>
    ${pstu(820, 868, 86)}
    <path d="M1060,800 l10,26 l28,0 l-22,16 l8,28 l-24,-16 l-24,16 l8,-28 l-22,-16 l28,0 Z" fill="#f2c14e"/>
    ${pstu(1230, 868, 60)}
    ${[640, 820, 1230, 1500].map((x) => `<circle cx="${x}" cy="910" r="66" fill="#1d1a18"/><circle cx="${x}" cy="910" r="26" fill="#8a8f96"/>`).join('')}
  </g>` });
  const calvo = palco.personagem('calvo', q, { x: 960, y: 296, s: 0.5 }, { cenario: false, moldura: null, faixa: false });
  corpo(palco, calvo, 'calvo', { pose: 'pe', calca: '#3b4a66', sapato: '#f6efdc' });
  // cabeleira mais volumosa: uma nuvem de cachos maior atrás da cabeça
  const cachoN = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
  const nuvem = [[304, 70, 62], [236, 84, 56], [372, 84, 56], [180, 128, 52], [428, 128, 52], [156, 190, 50], [452, 190, 50],
    [158, 256, 48], [450, 256, 48], [176, 318, 44], [432, 318, 44], [266, 58, 50], [342, 58, 50]].map((c) => cachoN(...c)).join('');
  calvo.figura.el.insertAdjacentHTML('afterbegin', `<g transform="translate(304 250) scale(.8 .84) translate(-304 -250)"><g fill="#141216" stroke="#0a090b" stroke-width="5">${nuvem}</g>
    <g fill="none" stroke="#5e5e74" stroke-width="3">${[[250, 60], [330, 48], [190, 110], [416, 110], [168, 200], [440, 200], [172, 280], [436, 280]].map(([x, y]) => `<path d="M${x - 14},${y + 6} C${x - 10},${y - 10} ${x + 12},${y - 8} ${x + 10},${y + 6}"/>`).join('')}</g></g>`);
  calvo.onda('r', 1.5, 4 * b);
  const pe = { pele: PELE.calvo, manga: ROUPA.calvo };
  const punho = braco(palco, calvo, { ...pe, ombro: [450, 560], a1: 155, a2: 15, pose: 'punho' });
  const fala = braco(palco, calvo, { ...pe, ombro: [150, 560], a1: 22, a2: 158, pose: 'punho', esq: true, objeto: `<g transform="scale(1.6)">${OBJ.megafone}</g>` });
  // grade da carroceria, na frente das canelas
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g stroke="${T}" stroke-width="5"><path d="M760,700 H1290" stroke-width="12"/><path d="M760,700 H1290" stroke="#c9ccd1" stroke-width="5"/>
    ${[770, 900, 1030, 1160, 1280].map((x) => `<path d="M${x},700 V760" stroke-width="10"/><path d="M${x},702 V760" stroke="#c9ccd1" stroke-width="4"/>`).join('')}</g>` });
  // soco no ar a cada 2 batidas, a multidão responde
  for (let t = a0 + b; t < a1 - b; t += 2 * b) {
    punho.vai(t, 0.12, { a1: 170, a2: 0 }, 'sai').vai(t + 0.12, 0.5, { a1: 150, a2: 20 }, 'suave');
    calvo.figura.amassa(t, 0.06, 0.3);
  }
  fala.onda('a2', 3, 2 * b);

  /* faixas seguradas pela multidão dos lados */
  const faixa = (x0, x1, y, txt, cor) => palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <path d="M${x0},${y + 150} V${y - 20} M${x1},${y + 150} V${y - 20}" stroke-width="10"/><path d="M${x0},${y + 150} V${y - 20} M${x1},${y + 150} V${y - 20}" stroke="#8a5a32" stroke-width="5"/>
    <path d="M${x0},${y} Q${(x0 + x1) / 2},${y + 14} ${x1},${y} L${x1},${y + 90} Q${(x0 + x1) / 2},${y + 104} ${x0},${y + 90} Z" fill="${cor}"/>
    <text x="${(x0 + x1) / 2}" y="${y + 66}" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="54" fill="#fbf3df" stroke="none">${txt}</text></g>` });
  faixa(40, 470, 700, 'GREVE GERAL JÁ!', '#c81d25');
  faixa(1680, 1900, 700, 'FORA TODOS!', '#1d1a18');

  /* primeira fila, de costas para a câmera, com punhos e bandeiras */
  const frente = [];
  for (let x = -40; x < W + 100; x += 200 + r() * 40) frente.push([x, 1010 + r() * 20, 0.95]);
  multidao(palco, q, frente, { semente: 12, extra: (rr) => ({ ...chapeu(rr), costas: true, bracos: rr() < 0.5 ? 'cima' : null }), balanca: 12, periodo: b });
  [[260, 3], [1560, 6]].forEach(([x, f]) => bandeira(palco, q, { x, y: 1100, s: 1.1 }, { fase: f, texto: 'PSTU' }).onda('r', 5, 1.1, { fase: f }));

  for (let k = 0; k < 3; k++) som.efeito('viva', a0 + 0.2 + k * 4 * b, { dur: 1.6, vol: 0.7 });
  palco.tremor(a0 + b, 6, 0.3);

  /* câmera: a praça inteira, depois o Calvo */
  q.planos({ a0, a1, h0 }, { largo: [960, 560, 1], passeio: [900, 520, 1.07], close: [960, 360, 1.75], tClose: 2.6, hora: [960, 330, 1.75] });

  /* ---------- hora: relógio de bolso ---------- */
  punho.vai(h0, 0.3, { a1: 40, a2: 110 }, 'suave');
  fala.vai(h0, 0.3, { a1: -20, a2: -60, am: 0 }, 'suave');
  const tIn = h0 + 0.35, tOut = h0 + 4 * b - 0.85;
  insercao(palco, cena, tIn, tOut, { tipo: 'bolso', cor: '#8a1c1c', pele: PELE.calvo, manga: ROUPA.calvo, som });
  reage(palco, cena, calvo, tOut + 0.05, { ...q.naTela(tOut, 1060, 170), som, forte: true, pulo: 30 });
  carimbo(palco, cena, tOut + 0.15, { x: 1480, y: 300 });
}
