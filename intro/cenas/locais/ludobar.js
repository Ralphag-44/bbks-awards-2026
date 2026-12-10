/* LOCAL 8: Neto jogando Magic num ludobar (bar de jogos de tabuleiro).
   Hora: o celular na mesa vibra com o alarme da premiação. */
import { W, COR } from '../../motor/palco.js';
import { sorteio } from '../../motor/tempo.js';
import { braco, figurante, multidao, reage, carimbo, insercao, OBJ, PELE, ROUPA } from '../kit.js';

const T = COR.tinta;

export default function ludobar({ palco, som }, { cena, q, ativ: [a0, a1], hora: [h0, h1] }) {
  const b = 0.6, r = sorteio(4242);
  const c = `stroke="${T}" stroke-width="5" stroke-linejoin="round"`;
  const cores = ['#c0392b', '#2e86ab', '#f2c14e', '#3d9970', '#8e44ad', '#e67e22', '#ecf0f1', '#16a085'];

  // estante de jogos (caixas coloridas sem marca)
  let caixas = '';
  for (const y of [160, 330, 500]) {
    for (let x = 60; x < W - 60;) {
      const w = 60 + r() * 70, h = 110 + r() * 40, deitada = r() < 0.25;
      if (deitada) {
        for (let k = 0; k < 3; k++) caixas += `<rect x="${x}" y="${y + 150 - (k + 1) * 34}" width="${w + 50}" height="34" fill="${cores[Math.floor(r() * 8)]}" ${c} stroke-width="3"/>`;
        x += w + 60;
      } else {
        caixas += `<rect x="${x}" y="${y + 150 - h}" width="${w}" height="${h}" fill="${cores[Math.floor(r() * 8)]}" ${c} stroke-width="3"/><rect x="${x + 10}" y="${y + 160 - h}" width="${w - 20}" height="16" fill="#fff" opacity=".5"/>`;
        x += w + 4;
      }
    }
  }
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `
    <rect x="-300" y="-300" width="${W + 600}" height="1700" fill="#2f5a46"/>
    <rect x="30" y="120" width="${W - 60}" height="560" fill="#5a3a20" ${c}/>
    ${caixas}
    ${[310, 480, 650].map((y) => `<rect x="30" y="${y}" width="${W - 60}" height="22" fill="#7a4a2a" ${c} stroke-width="3"/>`).join('')}
    <!-- luminária pendurada -->
    <path d="M960,-200 V140" stroke="${T}" stroke-width="5"/><path d="M860,200 C860,120 1060,120 1060,200 Z" fill="#3d9970" ${c}/>
  ` });
  palco.grupo(q, {}, { conteudo: `<path d="M870,200 L1050,200 L1500,1100 L420,1100 Z" fill="#ffe3a0" opacity=".25" style="mix-blend-mode:screen"/>` });

  // outra mesa ao fundo, com gente jogando
  multidao(palco, q, [[180, 700, 0.5], [340, 690, 0.5], [1600, 700, 0.5], [1760, 690, 0.5]], { semente: 5, extra: (rr) => ({ expr: rr() < 0.5 ? 'sorri' : 'neutro', oculos: rr() < 0.4 }), balanca: 4, periodo: 4 * b });
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}><ellipse cx="260" cy="790" rx="200" ry="44" fill="#7a4a2a"/><ellipse cx="1680" cy="790" rx="200" ry="44" fill="#7a4a2a"/>
    <path d="M200,780 l20,-40 l20,40 Z M1650,780 h60 v-20 h-60 Z" fill="#f2c14e"/></g>` });

  const G = palco.grupo(q, { x: 960, y: 640, s: 0.6 }, { ancora: [960, 640] });
  const tela = (t, x, y) => q.naTela(t, 960 + (x - 960) * 0.6, 640 + (y - 640) * 0.6);
  // Neto e o adversário
  const neto = palco.personagem('neto', G, { x: 700, y: 560, s: 0.92 }, { cenario: false, moldura: null, faixa: false });
  neto.onda('y', 3, 4 * b);
  const rival = figurante(palco, G, { x: 1290, y: 520, s: 1.05 }, { chapeu: 'capuz', corChapeu: '#34495e', roupa: '#34495e', cabelo: 'cacheado', corCabelo: '#1d1a18', oculos: true, expr: 'bravo', pele: '#c98e64' });
  rival.onda('y', 3, 4 * b, { fase: 2 });
  braco(palco, rival, { ombro: [90, 170], l1: 120, l2: 110, larg: 46, manga: '#34495e', pele: '#c98e64', a1: -10, a2: -125, pose: 'punho', objeto: OBJ.versoMagic, tamMao: 0.9 });
  const pe = { pele: PELE.neto, manga: ROUPA.neto };
  const leque = braco(palco, neto, { ...pe, ombro: [150, 560], a1: 20, a2: 115, pose: 'punho', esq: true, objeto: OBJ.lequeMagic, mangaAnte: 0.3 });
  const joga = braco(palco, neto, { ...pe, ombro: [450, 560], a1: -10, a2: -110, pose: 'aberta', mangaAnte: 0.3 });

  // mesa com tapete de jogo
  palco.grupo(G, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <path d="M140,800 L1780,800 L1920,1100 L0,1100 Z" fill="#7a4a2a"/>
    <path d="M260,820 L1660,820 L1740,1060 L180,1060 Z" fill="#3b3a6b"/>
    <path d="M300,840 L1620,840 L1690,1040 L230,1040 Z" fill="url(#hachTinta)" opacity=".3"/>
    <!-- vidas -->
    <rect x="320" y="960" width="120" height="70" rx="10" fill="#f6efdc"/><text x="380" y="1012" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="48" fill="${T}" stroke="none">20</text>
    <rect x="1480" y="960" width="120" height="70" rx="10" fill="#f6efdc"/><text x="1540" y="1012" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="48" fill="#c0392b" stroke="none">7</text>
    <!-- dado de 20 lados -->
    <g transform="translate(1660 900)"><path d="M0,-50 L44,-25 L44,25 L0,50 L-44,25 L-44,-25 Z" fill="#e63946"/><path d="M0,-50 L-26,14 L26,14 Z M-26,14 L0,50 M26,14 L0,50 M-44,-25 L-26,14 M44,-25 L26,14" fill="none" stroke-width="3"/>
      <text y="8" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="22" fill="#fff" stroke="none">20</text></g>
  </g>` });
  // cartas de Magic na mesa: borda preta, moldura na cor do mana, arte, linha de tipo e caixa de texto
  const ARTE = { '#3d9970': '#88b07a', '#c0392b': '#e8a05a', '#2e86ab': '#6a8caf', '#8e44ad': '#7d6a8c', '#f2c14e': '#f3e2a0' };
  const cartaMesa = (x, y, cor, rot = 0) => palco.forma(G, `<rect x="-40" y="-56" width="80" height="112" rx="6" fill="#141210"/><rect x="-34" y="-50" width="68" height="100" rx="4" fill="${cor}" stroke="none"/>
    <rect x="-29" y="-46" width="58" height="9" rx="2" fill="#efe6d2" stroke="none"/><rect x="-29" y="-35" width="58" height="38" fill="${ARTE[cor] || '#ccc'}" stroke-width="2"/>
    <path d="M-29,-6 L-14,-22 L-4,-12 L10,-28 L29,-6 Z" fill="#00000030" stroke="none"/><rect x="-29" y="6" width="58" height="7" rx="1" fill="#efe6d2" stroke="none"/>
    <rect x="-29" y="16" width="58" height="28" fill="#efe6d2" stroke="none"/><path d="M-24,23 H20 M-24,30 H16 M-24,37 H18" stroke="#8a8070" stroke-width="2"/>
    <rect x="14" y="38" width="16" height="10" rx="2" fill="#efe6d2" stroke-width="1.5"/>`, { x, y, r: rot, sy: 0.6 });
  const minhas = [[560, 900, '#3d9970'], [660, 900, '#3d9970'], [760, 900, '#c0392b']].map(([x, y, cor]) => cartaMesa(x, y, cor));
  [[1160, 880, '#2e86ab'], [1260, 880, '#8e44ad']].forEach(([x, y, cor]) => cartaMesa(x, y, cor, 180));
  // Neto "vira" (tapa) as cartas e joga uma nova
  minhas.forEach((m, k) => { const t = a0 + (2 + k * 2) * b; m.vai(t, 0.2, { r: 90 }, 'volta'); som.efeito('virar', t); });
  const nova = cartaMesa(900, 880, '#f2c14e');
  nova.poe(0, { o: 0 }).poe(a0 + 9 * b, { o: 1, y: 700, s: 1.6 }).vai(a0 + 9 * b, 0.25, { y: 880, s: 1 }, 'entra');
  joga.vai(a0 + 9 * b - 0.3, 0.3, { a1: -60, a2: -60 }, 'sai').vai(a0 + 9 * b, 0.3, { a1: -10, a2: -110 }, 'suave');
  som.efeito('impacto', a0 + 9 * b + 0.25, { vol: 0.35 });
  palco.tremor(a0 + 9 * b + 0.25, 8, 0.3);
  rival.vai(a0 + 9 * b + 0.3, 0.1, { y: 500 }, 'sai').vai(a0 + 9 * b + 0.4, 0.3, { y: 520 }, 'quica');

  // celular em cima da mesa
  const cel = palco.forma(G, `<rect x="-60" y="-34" width="120" height="68" rx="12" fill="#1b1b1f"/><rect x="-52" y="-27" width="104" height="54" rx="8" fill="#2b3a67"/>`, { x: 1050, y: 990, sy: 0.7 });

  // garçonete passando, mesas da frente, lâmpadas pendentes, alvo de dardos e quadro-negro
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <circle cx="1820" cy="760" r="70" fill="#f6efdc"/><circle cx="1820" cy="760" r="50" fill="#c0392b"/><circle cx="1820" cy="760" r="30" fill="#f6efdc"/><circle cx="1820" cy="760" r="10" fill="#c0392b"/>
    <path d="M1830,750 l40,-30" stroke-width="4"/>
    <rect x="40" y="700" width="200" height="150" fill="#1d1a18"/><path d="M60,730 h100 M60,760 h140 M60,790 h80 M60,820 h120" stroke="#f6efdc" stroke-width="4" opacity=".8"/>
  </g>` });
  [[420, 0], [1500, 1.2]].forEach(([x, f]) => {
    const l = palco.grupo(q, {}, { filtro: 'boil', conteudo: `<path d="M${x},-100 V120" stroke="${T}" stroke-width="4"/><path d="M${x - 70},170 C${x - 70},100 ${x + 70},100 ${x + 70},170 Z" fill="#e67e22" ${c}/>` });
    l.aplicaExtra = (e, t) => l.set('transform', `rotate(${(Math.sin(t * 1.1 + f) * 2).toFixed(2)} ${x} -100)`);
  });
  const garconete = figurante(palco, q, { x: -200, y: 720, s: 0.62 }, { pernas: true, calca: '#1d1a18', cabelo: 'coque', corCabelo: '#a8763e', roupa: '#3d9970', expr: 'sorri', bracos: 'segura', objeto: OBJ.copo('#f2c14e') });
  garconete.vai(a0, 7.2, { x: 2150 }, 'linear').onda('y', 8, b / 2);
  [[160, 960, '#2e86ab', 'cacheado'], [380, 1000, '#f2c14e', 'longo'], [1560, 990, '#8e44ad', 'curto'], [1780, 960, '#c0392b', 'coque']].forEach(([x, y, roupa, cab], k) =>
    figurante(palco, q, { x, y, s: 0.9 }, { costas: true, roupa, cabelo: cab, corCabelo: ['#1d1a18', '#6b4a2e', '#3b2a20', '#a8763e'][k], bracos: k % 2 ? 'cima' : null, periodo: 2 * b }).onda('y', 3, 2, { fase: k }));
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}><ellipse cx="260" cy="1090" rx="340" ry="60" fill="#7a4a2a"/><ellipse cx="1680" cy="1090" rx="340" ry="60" fill="#7a4a2a"/>
    <path d="M200,1060 l20,-40 l20,40 Z" fill="#f2c14e"/><rect x="1640" y="1040" width="70" height="24" fill="#3d9970"/></g>` });

  /* câmera: o ludobar inteiro, depois a mesa do Neto */
  q.planos({ a0, a1, h0 }, { largo: [960, 540, 1], passeio: [1000, 560, 1.06], close: [920, 640, 1.85], tClose: 2.6, hora: [900, 620, 2.0] });

  /* ---------- hora: alarme no celular ---------- */
  som.efeito('vibra', h0, { vol: 0.9 });
  cel.onda('x', 5, 0.05, { de: h0, ate: h0 + 0.5 });
  const tIn = h0 + 0.35, tOut = h0 + 1.4;
  insercao(palco, cena, tIn, tOut, { tipo: 'celular', cor: '#2f5a46', pele: PELE.neto, manga: ROUPA.neto, notifs: ['ALARME: BBKS Awards|começa às 20:00'], som })
    .cel.notifs.forEach((n) => n.poe(tIn + 0.2, { o: 1 }).estala(tIn + 0.2, 0.3));
  reage(palco, cena, neto, tOut + 0.05, { ...tela(tOut, 900, 230), som, forte: true, pulo: 30 });
  leque.vai(tOut + 0.05, 0.2, { a1: -160, a2: -10 }, 'sai');
  carimbo(palco, cena, tOut + 0.15, { x: 1460, y: 300 });
}
