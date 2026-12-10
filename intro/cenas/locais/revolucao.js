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
  for (let x = 40; x < W; x += 150 + r() * 40) if (x < 470 || x > 1450) meioPos.push([x, 860 + r() * 20, 0.62]);
  multidao(palco, q, meioPos, { semente: 8, extra: (rr) => ({ ...chapeu(rr), bracos: rr() < 0.6 ? 'cima' : null }), balanca: 10, periodo: b });

  /* carro blindado com o Calvo em cima, discursando */
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <path d="M700,560 L1220,560 L1250,690 L670,690 Z" fill="#5f6b52"/>
    <rect x="860" y="520" width="200" height="60" rx="10" fill="#4d5843"/><path d="M1060,545 L1200,530" stroke-width="16"/><path d="M1060,545 L1200,530" stroke="#4d5843" stroke-width="8"/>
    <path d="M560,690 L1360,690 L1420,800 L1380,880 L540,880 L500,800 Z" fill="#6e7b5f"/>
    <path d="M520,800 L1400,800" stroke-width="6"/>
    ${[620, 760, 1160, 1300].map((x) => `<rect x="${x - 40}" y="720" width="80" height="50" rx="6" fill="#4d5843"/>`).join('')}
    ${Array.from({ length: 14 }, (_, i) => `<circle cx="${590 + i * 58}" cy="704" r="5" fill="#3a4232"/>`).join('')}
    <path d="M860,690 L1060,690 L1040,860 L880,860 Z" fill="#b3262e"/>
    <path d="M960,720 l16,42 l44,0 l-36,26 l14,44 l-38,-26 l-38,26 l14,-44 l-36,-26 l44,0 Z" fill="#f2c14e"/>
    ${[640, 860, 1060, 1280].map((x) => `<circle cx="${x}" cy="890" r="74" fill="#1d1a18"/><circle cx="${x}" cy="890" r="30" fill="#5f6b52"/>`).join('')}
  </g>` });
  const calvo = palco.personagem('calvo', q, { x: 960, y: 466, s: 0.62 }, { cenario: false, moldura: null, faixa: false });
  calvo.onda('r', 1.5, 4 * b);
  const pe = { pele: PELE.calvo, manga: ROUPA.calvo };
  const punho = braco(palco, calvo, { ...pe, ombro: [500, 610], a1: 155, a2: 15, pose: 'punho', l1: 150, l2: 140 });
  const aponta = braco(palco, calvo, { ...pe, ombro: [100, 610], a1: -120, a2: -25, pose: 'aberta', esq: true });
  // soco no ar a cada 2 batidas, a multidão responde
  for (let t = a0 + b; t < a1 - b; t += 2 * b) {
    punho.vai(t, 0.12, { a1: 170, a2: 0 }, 'sai').vai(t + 0.12, 0.5, { a1: 150, a2: 20 }, 'suave');
    calvo.figura.amassa(t, 0.06, 0.3);
  }
  aponta.onda('a1', 8, 4 * b);
  const papeis = palco.grupo(q, {});
  const ps = Array.from({ length: 22 }, () => {
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    e.innerHTML = `<g filter="url(#boil)"><rect x="-16" y="-22" width="32" height="44" fill="#f3ead6" stroke="${T}" stroke-width="3"/><path d="M-10,-10 h20 M-10,0 h16 M-10,10 h18" stroke="${T}" stroke-width="2" opacity=".5"/></g>`;
    papeis.el.appendChild(e);
    return { e, x: r() * W, f: r(), v: 0.12 + r() * 0.1, g: r() * 6 };
  });
  papeis.aplicaExtra = (e, t) => ps.forEach((p) => {
    const u = (p.f + t * p.v) % 1;
    p.e.setAttribute('transform', `translate(${(p.x + Math.sin(t * 2 + p.g) * 60).toFixed(1)} ${(-100 + u * 1300).toFixed(1)}) rotate(${((t * 90 + p.g * 60) % 360).toFixed(0)}) scale(${(0.6 + 0.4 * Math.cos(t * 3 + p.g)).toFixed(2)} 1)`);
  });

  /* primeira fila, de costas para a câmera, com punhos e bandeiras */
  const frente = [];
  for (let x = -40; x < W + 100; x += 200 + r() * 40) frente.push([x, 1010 + r() * 20, 0.95]);
  multidao(palco, q, frente, { semente: 12, extra: (rr) => ({ ...chapeu(rr), costas: true, bracos: rr() < 0.5 ? 'cima' : null }), balanca: 12, periodo: b });
  [[260, 3], [1560, 6]].forEach(([x, f]) => bandeira(palco, q, { x, y: 1100, s: 1.1 }, { fase: f }).onda('r', 5, 1.1, { fase: f }));

  for (let k = 0; k < 3; k++) som.efeito('viva', a0 + 0.2 + k * 4 * b, { dur: 1.6, vol: 0.7 });
  palco.tremor(a0 + b, 6, 0.3);

  /* câmera: a praça inteira, depois o Calvo */
  q.planos({ a0, a1, h0 }, { largo: [960, 560, 1], passeio: [900, 520, 1.07], close: [960, 450, 2.0], tClose: 2.6, hora: [960, 440, 1.9] });

  /* ---------- hora: relógio de bolso ---------- */
  punho.vai(h0, 0.3, { a1: 40, a2: 110 }, 'suave');
  aponta.vai(h0, 0.3, { a1: -30, a2: -100 }, 'suave');
  const tIn = h0 + 0.35, tOut = h0 + 4 * b - 0.85;
  insercao(palco, cena, tIn, tOut, { tipo: 'bolso', cor: '#8a1c1c', pele: PELE.calvo, manga: ROUPA.calvo, som });
  reage(palco, cena, calvo, tOut + 0.05, { ...q.naTela(tOut, 1080, 300), som, forte: true, pulo: 30 });
  carimbo(palco, cena, tOut + 0.15, { x: 1480, y: 300 });
}
