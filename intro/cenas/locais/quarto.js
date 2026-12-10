/* LOCAL 3: Thiago tocando violão no quarto, à noite.
   Hora: olha o relógio de pulso e a corda arrebenta. */
import { W, COR } from '../../motor/palco.js';
import { sorteio } from '../../motor/tempo.js';
import { braco, reage, carimbo, insercao, PELE, ROUPA } from '../kit.js';

const T = COR.tinta;

export default function quarto({ palco, som }, { cena, q, ativ: [a0, a1], hora: [h0, h1] }) {
  const b = 0.6, r = sorteio(33);
  const c = `stroke="${T}" stroke-width="5" stroke-linejoin="round"`;

  /* parede, janela com lua, pôsteres, varal de luz, abajur, cama */
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `
    <rect x="-300" y="-300" width="${W + 600}" height="1700" fill="#3b4a72"/>
    ${Array.from({ length: 14 }, (_, i) => `<path d="M${-200 + i * 170},-300 V1400" stroke="#34416a" stroke-width="40"/>`).join('')}
    <g ${c}>
      <rect x="1250" y="120" width="420" height="380" fill="#16204a"/>
      <circle cx="1560" cy="220" r="50" fill="#f3ead6"/><circle cx="1584" cy="208" r="44" fill="#16204a" stroke="none"/>
      ${Array.from({ length: 9 }, () => `<circle cx="${(1270 + r() * 380).toFixed(0)}" cy="${(140 + r() * 200).toFixed(0)}" r="${(2 + r() * 3).toFixed(1)}" fill="#f3ead6" stroke="none"/>`).join('')}
      <path d="M1250,420 L1300,380 L1300,330 L1350,330 L1350,400 L1420,400 L1420,300 L1480,300 L1480,380 L1560,380 L1560,340 L1620,340 L1620,420 L1670,420 L1670,500 L1250,500 Z" fill="#0d1230"/>
      ${Array.from({ length: 10 }, () => `<rect x="${(1300 + r() * 320).toFixed(0)}" y="${(350 + r() * 120).toFixed(0)}" width="10" height="12" fill="#f2c14e" stroke="none"/>`).join('')}
      <path d="M1460,120 V500 M1250,310 H1670" stroke-width="14" stroke="#e8e0cc"/>
      <rect x="1250" y="120" width="420" height="380" fill="none" stroke-width="16" stroke="#e8e0cc"/>
      <path d="M1230,100 C1300,300 1260,420 1230,560 L1180,560 L1180,100 Z M1690,100 C1620,300 1660,420 1690,560 L1740,560 L1740,100 Z" fill="#b3262e"/>
      <!-- pôsteres sem marca -->
      <g transform="rotate(-4 320 280)"><rect x="180" y="120" width="280" height="370" fill="#f2c14e"/><path d="M340,150 L250,320 L320,320 L280,460 L400,270 L330,270 L370,150 Z" fill="#1d1a18"/></g>
      <g transform="rotate(3 640 250)"><rect x="540" y="130" width="200" height="260" fill="#e76f51"/><circle cx="640" cy="230" r="60" fill="#f3ead6"/><path d="M600,230 a40,40 0 0 0 80,0" fill="none" stroke-width="8"/><path d="M570,340 H710" stroke-width="8"/></g>
    </g>
    <!-- abajur e criado-mudo -->
    <g ${c}><rect x="1600" y="700" width="260" height="300" fill="#8a5a32"/><path d="M1600,780 H1860 M1600,880 H1860" />
      <path d="M1730,700 V600" stroke-width="10"/><path d="M1660,600 L1800,600 L1770,500 L1690,500 Z" fill="#f2c14e"/>
      <path d="M1640,700 L1700,700 L1700,640 L1640,640 Z" fill="#2e86ab"/></g>
    <!-- amplificador -->
    <g ${c}><rect x="120" y="640" width="300" height="300" rx="14" fill="#2b2b30"/><rect x="146" y="700" width="248" height="210" rx="10" fill="#4a4a52"/>
      <circle cx="270" cy="805" r="80" fill="#1d1a18"/><circle cx="270" cy="805" r="26" fill="#3a3a40"/><path d="M150,668 H390" stroke="#c9a35a" stroke-width="6"/></g>
  ` });
  const luz = palco.grupo(q, {}, { conteudo: `<defs><radialGradient id="qLuz" cx="1730" cy="560" r="700" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs><rect x="-300" y="-300" width="${W + 600}" height="1700" fill="url(#qLuz)" style="mix-blend-mode:screen"/>` });

  /* Thiago sentado na cama */
  const th = palco.personagem('thiago', q, { x: 900, y: 500, s: 1 }, { cenario: false, moldura: null, faixa: false });
  th.onda('r', 2.5, 2 * b);
  const pe = { pele: PELE.thiago, manga: ROUPA.thiago };
  // violão atravessado no colo (desenhado no espaço do personagem)
  palco.grupo(th, {}, { filtro: 'boil', conteudo: `<g transform="translate(250 720) scale(-1 1) rotate(28)" ${c}>
    <rect x="-560" y="-22" width="420" height="44" fill="#5a3a20"/>
    ${[-520, -470, -420, -370, -320, -270, -220].map((x) => `<path d="M${x},-22 V22" stroke="#c9a35a" stroke-width="4"/>`).join('')}
    <path d="M-600,-34 L-540,-30 L-540,30 L-600,34 Z" fill="#3a2414"/>
    <path d="M-150,0 C-150,-130 -40,-150 20,-110 C60,-150 200,-170 220,0 C200,170 60,150 20,110 C-40,150 -150,130 -150,0 Z" fill="#d08a3e"/>
    <circle cx="-20" cy="0" r="46" fill="#2b1a10"/><rect x="110" y="-40" width="26" height="80" fill="#3a2414"/>
    <path d="M-600,-10 L123,-10 M-600,0 L123,0 M-600,10 L123,10" stroke="#efe3c6" stroke-width="2"/></g>` });
  const braco1 = braco(palco, th, { ...pe, ombro: [450, 560], a1: 60, a2: 80, pose: 'punho', relogio: true, mangaAnte: 0.15 }); // mão no braço do violão
  const mao2 = braco(palco, th, { ...pe, ombro: [150, 560], a1: -10, a2: 90, pose: 'punho', esq: true, mangaAnte: 0.15 }); // mão que bate
  mao2.onda('a2', 14, b / 2, { de: a0, ate: h0 + 0.3 });
  braco1.onda('am', 6, 2 * b);

  // cama na frente
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <path d="M-200,960 L2120,960 L2120,1300 L-200,1300 Z" fill="#6a4a8a"/>
    <path d="M-200,960 C300,920 600,1000 960,960 C1300,920 1700,1000 2120,960" fill="none" stroke="#8a6aaa" stroke-width="12"/>
    ${[200, 600, 1000, 1400, 1800].map((x) => `<path d="M${x},1000 l40,40 l-40,40 l-40,-40 Z" fill="#f2c14e" opacity=".8"/>`).join('')}</g>` });

  // notas musicais subindo
  const notas = palco.grupo(q, {});
  const ns = Array.from({ length: 6 }, (_, k) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = `<g filter="url(#boil)"><ellipse cx="0" cy="0" rx="16" ry="12" fill="${T}" transform="rotate(-20)"/><path d="M14,-4 V-60 ${k % 2 ? 'L40,-50' : 'M14,-60 L40,-48 L40,-6'}" stroke="${T}" stroke-width="6" fill="none"/>${k % 2 ? '' : '<ellipse cx="28" cy="-4" rx="16" ry="12" fill="' + T + '" transform="rotate(-20 28 -4)"/>'}</g>`;
    notas.el.appendChild(g);
    return { g, f: k / 6 };
  });
  notas.aplicaExtra = (e, t) => ns.forEach(({ g, f }, k) => {
    const u = (t * 0.45 + f) % 1, vis = t > a0 && t < h0 + 0.3;
    g.setAttribute('transform', `translate(${(1060 + k * 40 + Math.sin(u * 9 + k) * 40).toFixed(1)} ${(760 - u * 520).toFixed(1)}) scale(${(0.7 + u * 0.5).toFixed(2)})`);
    g.setAttribute('opacity', vis ? (Math.sin(u * Math.PI)).toFixed(2) : 0);
  });

  /* ---------- hora: relógio de pulso ---------- */
  braco1.vai(h0, 0.3, { a1: -30, a2: -110 }, 'suave');
  const tIn = h0 + 0.3, tOut = h0 + 1.35;
  insercao(palco, cena, tIn, tOut, { tipo: 'pulso', cor: '#3b4a72', pele: PELE.thiago, manga: ROUPA.thiago, som });
  som.efeito('boing', tOut, { vol: 0.8 });
  reage(palco, q, th, tOut + 0.05, { x: 1150, y: 170, som, forte: true });
  carimbo(palco, q, tOut + 0.15, { x: 1460, y: 640 });
}
