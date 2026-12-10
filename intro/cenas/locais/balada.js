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

  // caixas de som e balcão de bar iluminado nas laterais
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}>
    ${[60, 1700].map((x) => `<rect x="${x}" y="260" width="200" height="420" fill="#1d1a18"/>${[340, 470, 600].map((y) => `<circle cx="${x + 100}" cy="${y}" r="56" fill="#2b2b3a"/><circle cx="${x + 100}" cy="${y}" r="20" fill="#4a4a5a"/>`).join('')}`).join('')}
    <path d="M260,640 L620,640 L620,700 L260,700 Z" fill="#34d1b8" opacity=".85"/>
    ${Array.from({ length: 9 }, (_, i) => `<rect x="${276 + i * 38}" y="${560 + (i % 3) * 6}" width="22" height="${70 - (i % 3) * 6}" rx="6" fill="${neon[i % 5]}"/>`).join('')}
    <rect x="260" y="590" width="360" height="12" fill="#2b2b3a"/>
  </g>` });
  const barman = figurante(palco, q, { x: 440, y: 520, s: 0.45 }, { cabelo: 'coque', corCabelo: '#ff4fb0', roupa: '#1d1a18', expr: 'sorri', bracos: 'danca', objeto: OBJ.copo('#34d1b8'), periodo: b });
  barman.onda('y', 6, b);
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<path d="M250,640 L630,640 L630,720 L250,720 Z" fill="#2b2b3a" stroke="${T}" stroke-width="5"/>` });

  // pista: três fileiras de gente pulando no tempo
  const festa = (rr) => ({ expr: rr() < 0.6 ? 'canta' : 'sorri', roupa: neon[Math.floor(rr() * 5)], oculos: rr() < 0.2, bracos: ['cima', 'danca', null, 'danca'][Math.floor(rr() * 4)], objeto: rr() < 0.5 ? OBJ.copo(neon[Math.floor(rr() * 5)]) : '' });
  const pos0 = [], pos1 = [], pos2 = [];
  for (let x = 640; x < 1320; x += 110 + r() * 30) pos0.push([x, 690 + r() * 15, 0.42]);
  for (let x = -40; x < W + 80; x += 140 + r() * 40) if (Math.abs(x - 1060) > 110) pos1.push([x, 800 + r() * 20, 0.56]);
  for (let x = 20; x < W + 80; x += 210 + r() * 40) pos2.push([x, 980 + r() * 30, 0.85]);
  multidao(palco, q, pos0, { semente: 20, extra: festa, balanca: 12, periodo: b });
  multidao(palco, q, pos1, { semente: 21, extra: festa, balanca: 16, periodo: b });

  const pedro = palco.personagem('pedro', q, { x: 1060, y: 846, s: 0.48 }, { cenario: false, moldura: null, faixa: false });
  pedro.onda('y', 14, b).onda('r', 3, 2 * b);
  const pe = { pele: PELE.pedro, manga: ROUPA.pedro };
  const taca = braco(palco, pedro, { ...pe, ombro: [455, 560], a1: 160, a2: 20, pose: 'punho', objeto: OBJ.taca('#e0245e'), mangaAnte: 0.2 });
  const outro = braco(palco, pedro, { ...pe, ombro: [145, 560], a1: -150, a2: -30, pose: 'paz', esq: true, mangaAnte: 0.2 });
  taca.onda('a1', 10, b); outro.onda('a1', 8, b, { fase: 1 });
  multidao(palco, q, pos2, { semente: 22, extra: (rr) => ({ ...festa(rr), costas: rr() < 0.6 }), balanca: 22, periodo: b });

  // confete e fumaça de gelo seco
  const conf = palco.grupo(q, {});
  const cs = Array.from({ length: 40 }, () => {
    const e = document.createElementNS(NS, 'rect'); e.setAttribute('width', 14); e.setAttribute('height', 8); e.setAttribute('fill', neon[Math.floor(r() * 5)]);
    conf.el.appendChild(e); return { e, x: r() * W, f: r(), v: 0.15 + r() * 0.15, g: r() * 6 };
  });
  conf.aplicaExtra = (e, t) => cs.forEach((p) => { const u = (p.f + t * p.v) % 1; p.e.setAttribute('transform', `translate(${(p.x + Math.sin(t * 3 + p.g) * 40).toFixed(0)} ${(-50 + u * 1150).toFixed(0)}) rotate(${((t * 200 + p.g * 50) % 360).toFixed(0)})`); });
  const gelo = palco.grupo(q, {}, { conteudo: [0, 1, 2, 3, 4].map((k) => `<ellipse cx="${k * 480}" cy="${1040 - (k % 2) * 30}" rx="420" ry="90" fill="#d8c8ff" opacity=".18"/>`).join('') });
  gelo.aplicaExtra = (e, t) => gelo.set('transform', `translate(${(Math.sin(t * 0.5) * 120).toFixed(0)} 0)`);
  // lasers
  const laser = palco.grupo(q, {});
  const lz = [0, 1, 2, 3].map((k) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('stroke', ['#34d1b8', '#ff4fb0', '#34d1b8', '#ff4fb0'][k]); p.setAttribute('stroke-width', 5); p.setAttribute('style', 'mix-blend-mode:screen'); laser.el.appendChild(p); return p; });
  laser.aplicaExtra = (e, t) => lz.forEach((p, k) => { const a = Math.sin(t * 2 + k) * 0.8; p.setAttribute('d', `M960,180 L${(960 + Math.sin(a + k) * 1400).toFixed(0)},${(180 + Math.cos(a + k) * 1100).toFixed(0)}`); p.setAttribute('opacity', Math.floor(t / b) % 2 ? 0.8 : 0.3); });

  // estrobo nos tempos fortes
  const strobo = palco.grupo(q, { o: 0 }, { conteudo: `<rect x="-300" y="-300" width="${W + 600}" height="1700" fill="#fff"/>` });
  for (let t = a0; t < a1; t += 4 * b) strobo.poe(t, { o: 0.35 }).vai(t, 0.15, { o: 0 }, 'linear');

  /* câmera: a pista inteira, depois o Pedro */
  q.planos({ a0, a1, h0 }, { largo: [960, 540, 1], passeio: [1000, 560, 1.06], close: [1060, 780, 2.1], tClose: 2.6, hora: [1060, 780, 2.1] });

  /* ---------- hora: pulso ---------- */
  outro.vai(h0, 0.3, { a1: 40, a2: 120 }, 'suave');
  const tIn = h0 + 0.3, tOut = h0 + 1.35;
  insercao(palco, cena, tIn, tOut, { tipo: 'pulso', cor: '#3a1a5a', pele: PELE.pedro, manga: ROUPA.pedro, som });
  reage(palco, cena, pedro, tOut + 0.05, { ...q.naTela(tOut, 1160, 660), som, forte: true, pulo: 30 });
  taca.vai(tOut + 0.05, 0.25, { a1: 100, a2: 90 }, 'sai'); // derrama
  carimbo(palco, cena, tOut + 0.15, { x: 480, y: 300 });
}
