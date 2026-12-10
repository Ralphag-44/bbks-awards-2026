/* LOCAL 3: Thiago tocando violão no quarto, à noite. Quarto bagunçado e cheio:
   estante, discos, pôsteres, varal de luz, escrivaninha com notebook, gato na cama.
   Hora: olha o relógio de pulso e a corda arrebenta. */
import { W, COR } from '../../motor/palco.js';
import { sorteio } from '../../motor/tempo.js';
import { braco, corpo, reage, carimbo, insercao, PELE, ROUPA } from '../kit.js';

const T = COR.tinta;
const NS = 'http://www.w3.org/2000/svg';

export default function quarto({ palco, som }, { cena, q, ativ: [a0, a1], hora: [h0, h1] }) {
  const b = 0.6, r = sorteio(33);
  const c = `stroke="${T}" stroke-width="5" stroke-linejoin="round"`;
  const livros = (x0, x1, y) => { let s = ''; for (let x = x0; x < x1;) { const w = 18 + r() * 16, h = 70 + r() * 40; s += `<rect x="${x.toFixed(0)}" y="${(y - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${['#c0392b', '#2e86ab', '#f2c14e', '#3d9970', '#8e44ad', '#ecf0f1', '#e67e22'][Math.floor(r() * 7)]}" stroke="${T}" stroke-width="3"/>`; x += w + 2; } return s; };

  /* parede, teto, chão de taco */
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `
    <rect x="-300" y="-300" width="${W + 600}" height="1700" fill="#3b4a72"/>
    ${Array.from({ length: 16 }, (_, i) => `<path d="M${-260 + i * 160},-300 V900" stroke="#35436a" stroke-width="36"/>`).join('')}
    <rect x="-300" y="-300" width="${W + 600}" height="330" fill="#2c3858"/><path d="M-300,30 H${W + 300}" stroke="${T}" stroke-width="5"/>
    <path d="M-300,880 H${W + 300} V1400 H-300 Z" fill="#7a5236" ${c}/>
    ${Array.from({ length: 6 }, (_, i) => `<path d="M-300,${910 + i * 34} H${W + 300}" stroke="#5e3e28" stroke-width="3"/>`).join('')}
    <ellipse cx="900" cy="1010" rx="620" ry="70" fill="#b3262e" ${c}/><ellipse cx="900" cy="1010" rx="520" ry="50" fill="none" stroke="#f2c14e" stroke-width="6"/>
  ` });

  /* janela com nuvens andando */
  const janela = palco.grupo(q, {});
  janela.el.innerHTML = `<defs><clipPath id="qJan"><rect x="1250" y="120" width="420" height="380"/></clipPath></defs>
    <g filter="url(#boil)"><rect x="1250" y="120" width="420" height="380" fill="#16204a"/></g>`;
  const ceu = palco.grupo(janela, {}, { filtro: 'boil', conteudo: `<g clip-path="url(#qJan)">
      <circle cx="1560" cy="220" r="50" fill="#f3ead6" ${c}/><circle cx="1584" cy="208" r="44" fill="#16204a"/>
      ${Array.from({ length: 12 }, () => `<circle cx="${(1270 + r() * 380).toFixed(0)}" cy="${(140 + r() * 200).toFixed(0)}" r="${(2 + r() * 3).toFixed(1)}" fill="#f3ead6"/>`).join('')}
      <g class="nuvens">${[0, 1, 2].map((k) => `<path transform="translate(${1200 + k * 220} ${170 + (k % 2) * 70})" d="M0,20 C-10,0 20,-14 36,0 C50,-20 90,-10 86,10 C110,10 110,34 86,36 L6,36 C-14,36 -14,22 0,20 Z" fill="#3b4a72" opacity=".9"/>`).join('')}</g>
      <path d="M1250,420 L1300,380 L1300,330 L1350,330 L1350,400 L1420,400 L1420,300 L1480,300 L1480,380 L1560,380 L1560,340 L1620,340 L1620,420 L1670,420 L1670,500 L1250,500 Z" fill="#0d1230"/>
      ${Array.from({ length: 12 }, () => `<rect x="${(1300 + r() * 320).toFixed(0)}" y="${(350 + r() * 120).toFixed(0)}" width="10" height="12" fill="#f2c14e"/>`).join('')}</g>
    <g ${c}><path d="M1460,120 V500 M1250,310 H1670" stroke-width="14" stroke="#e8e0cc"/><rect x="1250" y="120" width="420" height="380" fill="none" stroke-width="16" stroke="#e8e0cc"/>
      <path d="M1230,100 C1300,300 1260,420 1230,560 L1180,560 L1180,100 Z M1690,100 C1620,300 1660,420 1690,560 L1740,560 L1740,100 Z" fill="#b3262e"/></g>` });
  const nuvens = ceu.el.querySelector('.nuvens');
  ceu.aplicaExtra = (e, t) => nuvens.setAttribute('transform', `translate(${((t * 18) % 500).toFixed(1)} 0)`);

  /* pôsteres, estante com livros e discos, violão elétrico na parede */
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <g transform="rotate(-4 260 210)"><rect x="150" y="80" width="220" height="290" fill="#f2c14e"/><path d="M290,110 L220,240 L276,240 L244,350 L340,200 L284,200 L316,110 Z" fill="#1d1a18"/></g>
    <g transform="rotate(3 520 200)"><rect x="440" y="100" width="170" height="220" fill="#e76f51"/><circle cx="525" cy="190" r="50" fill="#f3ead6"/><path d="M492,190 a33,33 0 0 0 66,0" fill="none" stroke-width="7"/></g>
    <g transform="rotate(-2 1000 170)"><rect x="900" y="80" width="200" height="170" fill="#2e86ab"/><path d="M930,220 L980,130 L1020,190 L1050,150 L1080,220 Z" fill="#f3ead6"/></g>
    <rect x="80" y="430" width="480" height="18" fill="#7a4a2a"/><rect x="80" y="560" width="480" height="18" fill="#7a4a2a"/>
    ${livros(90, 400, 430)}${livros(330, 550, 560)}
    ${[0, 1, 2, 3, 4].map((k) => `<rect x="${92 + k * 44}" y="${470 + (k % 2) * 4}" width="40" height="90" fill="${['#1d1a18', '#c0392b', '#1d1a18', '#f2c14e', '#1d1a18'][k]}" stroke-width="3"/>`).join('')}
    <path d="M440,430 l30,-50 l30,50 Z" fill="#3d9970"/><rect x="452" y="400" width="36" height="30" fill="#c0392b"/>
    <!-- guitarra pendurada -->
    <g transform="translate(1160 380) rotate(20)"><rect x="-10" y="-200" width="20" height="160" fill="#3a2414"/><path d="M0,-40 C-60,-50 -70,20 -46,40 C-80,70 -60,130 0,120 C50,120 70,80 40,50 C70,30 60,-40 0,-40 Z" fill="#c0392b"/><rect x="-24" y="30" width="48" height="12" fill="#1d1a18"/></g>
  </g>` });
  // varal de luz piscando
  const varal = palco.grupo(q, {}, { filtro: 'boil', conteudo: `<path d="M-60,40 Q480,150 960,60 Q1440,150 1980,40" fill="none" stroke="${T}" stroke-width="3"/>` });
  const bulbos = Array.from({ length: 22 }, (_, k) => {
    const u = k / 21, x = -60 + u * 2040, y = u < 0.5 ? 40 + Math.sin(u * 2 * Math.PI) * 60 + 30 : 40 + Math.sin((u - 0.5) * 2 * Math.PI) * 60 + 30;
    const e = document.createElementNS(NS, 'circle'); e.setAttribute('cx', x.toFixed(0)); e.setAttribute('cy', (y + 8).toFixed(0)); e.setAttribute('r', 10); e.setAttribute('stroke', T); e.setAttribute('stroke-width', 2.5);
    varal.el.appendChild(e); return e;
  });
  varal.aplicaExtra = (e, t) => bulbos.forEach((el, k) => el.setAttribute('fill', ['#ffd84a', '#ff9ad0', '#8ef0e0'][k % 3]) || el.setAttribute('opacity', (0.6 + 0.4 * Math.sin(t * 3 + k)).toFixed(2)));

  /* escrivaninha com notebook, abajur e caneca; amplificador */
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <rect x="1440" y="640" width="480" height="30" fill="#8a5a32"/><path d="M1470,670 V900 M1890,670 V900" stroke-width="14"/><rect x="1700" y="670" width="180" height="140" fill="#7a4a2a"/>
    <path d="M1500,640 L1520,560 L1680,560 L1700,640 Z" fill="#2b2b30"/><path d="M1530,632 L1544,572 L1656,572 L1670,632 Z" fill="#8ec5e8"/>
    <path d="M1800,640 V540" stroke-width="10"/><path d="M1740,540 L1860,540 L1830,460 L1770,460 Z" fill="#f2c14e"/>
    <rect x="1730" y="596" width="40" height="44" rx="6" fill="#ecf0f1"/><path d="M1770,606 C1790,606 1790,630 1770,630" fill="none"/>
    <rect x="1600" y="608" width="80" height="16" fill="#c0392b"/><rect x="1606" y="592" width="70" height="16" fill="#2e86ab"/>
    <rect x="100" y="640" width="300" height="300" rx="14" fill="#2b2b30"/><rect x="126" y="700" width="248" height="210" rx="10" fill="#4a4a52"/>
    <circle cx="250" cy="805" r="80" fill="#1d1a18"/><circle cx="250" cy="805" r="26" fill="#3a3a40"/><path d="M130,668 H370" stroke="#c9a35a" stroke-width="6"/>
    <path d="M400,900 C440,880 480,940 520,900 C560,870 600,950 640,920" fill="none" stroke="#1d1a18" stroke-width="6"/>
  </g>` });
  // tela do notebook piscando
  palco.grupo(q, { o: 0.5 }, { conteudo: `<path d="M1544,572 L1656,572 L1670,632 L1530,632 Z" fill="#fff"/>` }).onda('o', 0.2, 1.7);
  palco.grupo(q, {}, { conteudo: `<defs><radialGradient id="qLuz" cx="1800" cy="520" r="700" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd27a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs><rect x="-300" y="-300" width="${W + 600}" height="1700" fill="url(#qLuz)" style="mix-blend-mode:screen"/>` });

  /* cama: cabeceira e colcha atrás; Thiago sentado na beira, de corpo inteiro */
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}><path d="M500,720 L500,500 C500,460 1300,460 1300,500 L1300,720 Z" fill="#6b3a22"/><path d="M540,700 V520 M1260,700 V520" stroke="#8a5a32" stroke-width="10"/></g>` });
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <path d="M460,800 C600,770 1200,770 1340,800 L1360,920 L440,920 Z" fill="#6a4a8a"/>
    <path d="M460,800 C600,840 1200,840 1340,800" fill="none" stroke="#8a6aaa" stroke-width="12"/>
    ${[560, 760, 960, 1160].map((x) => `<path d="M${x},850 l30,30 l-30,30 l-30,-30 Z" fill="#f2c14e" opacity=".8"/>`).join('')}
    <path d="M460,920 V970 M1340,920 V970" stroke-width="16"/></g>` });
  const th = palco.personagem('thiago', q, { x: 880, y: 528, s: 0.62 }, { cenario: false, moldura: null, faixa: false });
  th.onda('r', 2.5, 2 * b);
  const pe = { pele: PELE.thiago, manga: ROUPA.thiago };
  corpo(palco, th, 'thiago', { pose: 'sentado', calca: '#3b4a66', sapato: '#1d1a18' });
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
  // gato dormindo na cama, rabo balançando
  const gato = palco.grupo(q, { x: 1200, y: 770 }, { filtro: 'boil', conteudo: `<g ${c}><ellipse cx="0" cy="0" rx="90" ry="44" fill="#e67e22"/><circle cx="-70" cy="-20" r="36" fill="#e67e22"/>
    <path d="M-96,-40 L-92,-74 L-74,-50 M-56,-48 L-46,-78 L-38,-46" fill="#e67e22"/><path d="M-84,-20 q6,4 12,0 M-62,-20 q6,4 12,0" fill="none" stroke-width="3"/>
    <path d="M-20,-30 q10,10 0,20 M20,-36 q10,10 0,20" fill="none" stroke="#c0601a" stroke-width="5"/></g>` });
  const rabo = palco.grupo(gato, {}, { filtro: 'boil', conteudo: `<path d="M80,10 C130,0 140,-50 120,-70" fill="none" stroke="${T}" stroke-width="20" stroke-linecap="round"/><path d="M80,10 C130,0 140,-50 120,-70" fill="none" stroke="#e67e22" stroke-width="12" stroke-linecap="round"/>` });
  rabo.aplicaExtra = (e, t) => rabo.set('transform', `rotate(${(Math.sin(t * 2.4) * 14).toFixed(1)} 80 10)`);
  gato.onda('sy', 0.04, 1.6);
  // "zzz" do gato
  palco.forma(q, `<text font-family="'Gochi Hand', cursive" font-size="44" fill="#f3ead6" stroke="none">Z</text>`, { x: 1140, y: 690 }).onda('y', 10, 1.6).onda('o', 0.4, 1.6);

  // notas musicais subindo do violão
  const notas = palco.grupo(q, {});
  const ns = Array.from({ length: 6 }, (_, k) => {
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = `<g filter="url(#boil)"><ellipse cx="0" cy="0" rx="12" ry="9" fill="${T}" transform="rotate(-20)"/><path d="M10,-3 V-44 ${k % 2 ? 'L30,-36' : 'M10,-44 L30,-36 L30,-4'}" stroke="${T}" stroke-width="5" fill="none"/>${k % 2 ? '' : '<ellipse cx="20" cy="-3" rx="12" ry="9" fill="' + T + '" transform="rotate(-20 20 -3)"/>'}</g>`;
    notas.el.appendChild(g);
    return { g, f: k / 6 };
  });
  notas.aplicaExtra = (e, t) => ns.forEach(({ g, f }, k) => {
    const u = (t * 0.45 + f) % 1, vis = t > a0 && t < h0 + 0.3;
    g.setAttribute('transform', `translate(${(860 + k * 30 + Math.sin(u * 9 + k) * 40).toFixed(1)} ${(720 - u * 420).toFixed(1)}) scale(${(0.6 + u * 0.5).toFixed(2)})`);
    g.setAttribute('opacity', vis ? (Math.sin(u * Math.PI)).toFixed(2) : 0);
  });

  /* câmera: o quarto todo, depois o Thiago */
  q.planos({ a0, a1, h0 }, { largo: [960, 540, 1], passeio: [1000, 520, 1.06], close: [900, 560, 1.95], tClose: 2.6, hora: [900, 560, 1.95] });

  /* ---------- hora: relógio de pulso ---------- */
  braco1.vai(h0, 0.3, { a1: -30, a2: -110 }, 'suave');
  const tIn = h0 + 0.3, tOut = h0 + 1.35;
  insercao(palco, cena, tIn, tOut, { tipo: 'pulso', cor: '#3b4a72', pele: PELE.thiago, manga: ROUPA.thiago, som });
  som.efeito('boing', tOut, { vol: 0.8 });
  reage(palco, cena, th, tOut + 0.05, { ...q.naTela(tOut, 1010, 420), som, forte: true, pulo: 30 });
  gato.vai(tOut + 0.1, 0.15, { y: 680 }, 'sai').vai(tOut + 0.25, 0.3, { y: 770 }, 'quica');
  carimbo(palco, cena, tOut + 0.15, { x: 1460, y: 640 });
}
