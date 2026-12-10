/* LOCAL 5: Pedro numa balada cheia de luzes, com uma taça na mão.
   Hora: olha o relógio de pulso no meio da pista. */
import { W, COR } from '../../motor/palco.js';
import { sorteio } from '../../motor/tempo.js';
import { braco, figurante, multidao, reage, carimbo, insercao, OBJ, PELE, ROUPA } from '../kit.js';

const T = COR.tinta;
const NS = 'http://www.w3.org/2000/svg';

export default function balada({ palco, som }, { cena, q, ativ: [a0, a1], hora: [h0, h1] }) {
  const b = 0.6, r = sorteio(808);
  const c = `stroke="${T}" stroke-width="5" stroke-linejoin="round"`;
  const neon = ['#ff4fb0', '#34d1b8', '#6f80ff', '#f2c14e', '#b44fff'];

  palco.grupo(q, {}, { conteudo: `<rect x="-300" y="-300" width="${W + 600}" height="1700" fill="#150d2a"/>` });
  // painel de LED atrás do DJ
  const led = palco.grupo(q, {}, { filtro: 'boil' });
  const cels = [];
  for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) {
    const e = document.createElementNS(NS, 'rect');
    Object.entries({ x: 380 + i * 72, y: 120 + j * 62, width: 64, height: 54, rx: 6, stroke: T, 'stroke-width': 3 }).forEach(([k, v]) => e.setAttribute(k, v));
    led.el.appendChild(e); cels.push({ e, i, j });
  }
  led.aplicaExtra = (e, t) => {
    const f = Math.floor(t / (b / 2));
    cels.forEach(({ e: el, i, j }) => {
      const v = Math.sin(i * 0.5 + f * 0.9) + Math.cos(j * 0.8 - f * 0.6);
      el.setAttribute('fill', neon[(Math.floor(v * 2 + 8 + f) % neon.length + neon.length) % neon.length]);
      el.setAttribute('opacity', v > -0.2 ? 0.9 : 0.25);
    });
  };
  // DJ e cabine
  const dj = figurante(palco, q, { x: 960, y: 470, s: 0.62 }, { cabelo: 'curto', corCabelo: '#1d1a18', roupa: '#1d1a18', expr: 'sorri', oculos: true,
    acima: `<path d="M-84,-10 C-90,-110 90,-110 84,-10" fill="none" stroke="${T}" stroke-width="12"/><rect x="-100" y="-30" width="36" height="60" rx="12" fill="#ff4fb0" ${c}/><rect x="64" y="-30" width="36" height="60" rx="12" fill="#ff4fb0" ${c}/>` });
  dj.onda('y', 10, b);
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}><path d="M640,600 L1280,600 L1320,760 L600,760 Z" fill="#2b2b3a"/><rect x="680" y="580" width="560" height="30" fill="#3a3a4a"/>
    <circle cx="800" cy="596" r="40" fill="#1d1a18"/><circle cx="1120" cy="596" r="40" fill="#1d1a18"/></g>` });
  // globo espelhado
  const globo = palco.grupo(q, { x: 960, y: 70 }, { filtro: 'boil', conteudo: `<path d="M0,-200 V-60" stroke="${T}" stroke-width="4"/><circle r="64" fill="#c9cdd6" ${c}/>
    <g stroke="${T}" stroke-width="2" fill="none"><path d="M-64,0 H64 M-56,-30 H56 M-56,30 H56"/><ellipse rx="22" ry="64"/><ellipse rx="46" ry="64"/></g>` });
  globo.onda('r', 6, 1.2);

  // feixes de luz girando
  const feixes = palco.grupo(q, {});
  const fs = [[300, -40], [960, -40], [1620, -40], [600, -40], [1320, -40]].map(([x, y], k) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', `M0,0 L-90,1300 L90,1300 Z`); p.setAttribute('fill', neon[k]); p.setAttribute('style', 'mix-blend-mode:screen');
    feixes.el.appendChild(p);
    return { p, x, y, k };
  });
  feixes.aplicaExtra = (e, t) => fs.forEach(({ p, x, y, k }) => {
    p.setAttribute('transform', `translate(${x} ${y}) rotate(${(Math.sin(t * 1.3 + k * 1.7) * 38).toFixed(1)})`);
    p.setAttribute('opacity', (0.22 + 0.12 * Math.sin(t * 5 + k)).toFixed(2));
  });

  // pista: multidão pulando no tempo
  const pos1 = [], pos2 = [];
  for (let x = -40; x < W + 80; x += 150 + r() * 40) pos1.push([x, 760 + r() * 20, 0.62]);
  for (let x = 20; x < W + 80; x += 220 + r() * 40) if (Math.abs(x - 960) > 300) pos2.push([x, 930 + r() * 30, 0.9]);
  const festa = (rr) => ({ expr: rr() < 0.6 ? 'canta' : 'sorri', roupa: neon[Math.floor(rr() * 5)], oculos: rr() < 0.2 });
  multidao(palco, q, pos1, { semente: 21, extra: festa, balanca: 16, periodo: b });

  const pedro = palco.personagem('pedro', q, { x: 960, y: 690, s: 0.95 }, { cenario: false, moldura: null, faixa: false });
  pedro.onda('y', 14, b).onda('r', 3, 2 * b);
  const pe = { pele: PELE.pedro, manga: ROUPA.pedro };
  const taca = braco(palco, pedro, { ...pe, ombro: [455, 560], a1: 160, a2: 20, pose: 'punho', objeto: OBJ.taca('#e0245e'), mangaAnte: 0.2 });
  const outro = braco(palco, pedro, { ...pe, ombro: [145, 560], a1: -150, a2: -30, pose: 'paz', esq: true, mangaAnte: 0.2 });
  taca.onda('a1', 10, b); outro.onda('a1', 8, b, { fase: 1 });
  multidao(palco, q, pos2, { semente: 22, extra: festa, balanca: 22, periodo: b });

  // estrobo nos tempos fortes
  const strobo = palco.grupo(q, { o: 0 }, { conteudo: `<rect x="-300" y="-300" width="${W + 600}" height="1700" fill="#fff"/>` });
  for (let t = a0; t < a1; t += 4 * b) strobo.poe(t, { o: 0.35 }).vai(t, 0.15, { o: 0 }, 'linear');

  /* ---------- hora: pulso ---------- */
  outro.vai(h0, 0.3, { a1: 40, a2: 120 }, 'suave');
  const tIn = h0 + 0.3, tOut = h0 + 1.35;
  insercao(palco, cena, tIn, tOut, { tipo: 'pulso', cor: '#3a1a5a', pele: PELE.pedro, manga: ROUPA.pedro, som });
  reage(palco, q, pedro, tOut + 0.05, { x: 1200, y: 260, som, forte: true });
  taca.vai(tOut + 0.05, 0.25, { a1: 100, a2: 90 }, 'sai'); // derrama
  carimbo(palco, q, tOut + 0.15, { x: 520, y: 300 });
}
