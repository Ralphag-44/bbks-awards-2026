/* COMO CADA UM CHEGA NA PREMIAÇÃO (depois do 19:58!)
   aeroporto  Theo corre, entra no aeroporto e o avião decola
   jatinho    Pedro liga para alguém: o jatinho particular da Taylor Swift pousa, ela pilotando, e ele entra
   helicoptero Calvo pega o helicóptero comunista do ato e busca o Thiago na janela
   lata-velha Wendel sai da igreja num carro todo ferrado e busca o Neto no Ludobar
   arco-iris  Lua e Labubu saem do bar, assobiam e uma pônei pegasus azul vem num arco-íris buscar
   moto       Canto e Artur saem do Shopping Praça de moto (Artur abraçado atrás); o urso corre atrás
   Cada função recebe (ctx, t0, t1) e devolve a cena. */
import { W, COR } from '../../motor/palco.js';
import { sorteio } from '../../motor/tempo.js';
import { braco, corpo, corredor, balao, figuranteSVG, multidao, bandeira, quadro, maoSVG, OBJ, PELE, ROUPA } from '../kit.js';
import { npc } from '../npcs.js';

const T = COR.tinta;
const NS = 'http://www.w3.org/2000/svg';
const c = `stroke="${T}" stroke-width="5" stroke-linejoin="round"`;
const pe = (id) => ({ pele: PELE[id], manga: ROUPA[id] });
const opP = { cenario: false, moldura: null, faixa: false };

/** pessoa de pé, corpo inteiro, pés no chão (chao = y dos pés) */
function pessoa(palco, camada, id, x, chao, s, { calca = '#2b3a55', sapato = '#1d1a18', o = 1, objD = '' } = {}) {
  const a = palco.personagem(id, camada, { x, y: chao - 932 * s, s, o }, opP);
  corpo(palco, a, id, { pose: 'pe', calca, sapato });
  a.bE = braco(palco, a, { ...pe(id), ombro: [150, 560], a1: -10, a2: -8, pose: 'aberta', esq: true, mangaAnte: 0.3 });
  a.bD = braco(palco, a, { ...pe(id), ombro: [450, 560], a1: 10, a2: 8, pose: objD ? 'punho' : 'aberta', objeto: objD, mangaAnte: 0.3 });
  return a;
}
/** correndo (pernas em roda), pés no chão */
function corre(palco, camada, id, x, chao, s, op = {}) {
  return corredor(palco, camada, id, { x, y: chao - 290 * s, s, o: 0 }, op);
}
/** só o rosto/busto (dentro de janelas de veículos), recortado por um círculo/retângulo */
function janela(palco, camada, id, x, y, s, forma, o = 0) {
  const g = palco.grupo(camada, { o });
  const cid = `jan${++janela.n}`;
  g.el.innerHTML = `<clipPath id="${cid}">${forma}</clipPath>`;
  const dentro = palco.grupo(g, {});
  dentro.el.setAttribute('clip-path', `url(#${cid})`);
  g.rosto = palco.personagem(id, dentro, { x, y, s }, opP);
  return g;
}
janela.n = 0;
const ceu = (palco, camada, id, cores, larg = W) => palco.grupo(camada, {}, { conteudo: `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${cores.map((cr, k) => `<stop offset="${k / (cores.length - 1)}" stop-color="${cr}"/>`).join('')}</linearGradient></defs>
  <rect x="-600" y="-400" width="${larg + 1200}" height="1900" fill="url(#${id})"/>` });
const estrelas = (r, n, larg = W) => Array.from({ length: n }, () => `<circle cx="${(r() * larg).toFixed(0)}" cy="${(r() * 420).toFixed(0)}" r="${(1.5 + r() * 2.5).toFixed(1)}" fill="#fff" opacity=".75"/>`).join('');

/* ===================================================================== */
export function aeroporto({ palco, som }, t0, t1) {
  const r = sorteio(31);
  const cena = palco.cena();
  const q = quadro(palco, cena);
  ceu(palco, q, 'ceuAero', ['#4a3a7a', '#e0709a', '#f6b26b']);
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `
    <circle cx="1500" cy="560" r="120" fill="#ffd27a" opacity=".9"/>
    <path d="M-600,740 H${W + 600} V1500 H-600 Z" fill="#6b6f78" ${c}/>
    <path d="M-600,740 H${W + 600}" stroke="#4a4d55" stroke-width="10"/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${-400 + i * 260}" y="930" width="150" height="16" fill="#f6efdc"/>`).join('')}
    <!-- torre de controle -->
    <g ${c}><rect x="1130" y="300" width="70" height="440" fill="#c9c4b7"/><path d="M1080,300 L1250,300 L1230,220 L1100,220 Z" fill="#8ec5e8"/><rect x="1090" y="196" width="150" height="26" fill="#6b6f78"/></g>
    <!-- terminal -->
    <g ${c}><rect x="-200" y="360" width="1060" height="380" fill="#e2ddd0"/>
      <rect x="-200" y="330" width="1060" height="40" fill="#9aa0aa"/>
      ${Array.from({ length: 8 }, (_, i) => `<rect x="${-170 + i * 130}" y="400" width="110" height="130" fill="#8ec5e8"/>`).join('')}
      <rect x="560" y="560" width="200" height="180" fill="#3b4a72"/><path d="M660,560 V740" stroke-width="4"/>
      <rect x="100" y="250" width="560" height="80" rx="12" fill="#2b3a55"/></g>
    <text x="380" y="308" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="64" fill="#f2c14e">AEROPORTO</text>
    <path d="M330,215 l40,-8 l60,-40 l14,4 l-30,46 l50,-4 l12,-14 l10,2 l-6,24 l-110,22 Z" fill="#f6efdc" ${c}/>` });
  // avião na pista, com a porta da frente aberta e a escadinha encostada
  const AX = 1250, AY = 840, AS = 1.5;
  const aviao = palco.grupo(q, { x: AX, y: AY, s: AS }, { ancora: [0, 0] });
  palco.grupo(aviao, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <path d="M-420,-150 L-340,-150 L-240,-60 L-380,-60 Z" fill="#2e86ab"/>
    <path d="M-400,-60 C-400,-120 -300,-130 -200,-130 L260,-130 C360,-130 430,-90 440,-40 C430,10 380,20 300,20 L-330,20 C-390,20 -400,-10 -400,-60 Z" fill="#f6f6f2"/>
    <path d="M-400,-40 H420" stroke="#2e86ab" stroke-width="16"/>
    <path d="M350,-110 C380,-108 410,-90 420,-70 L350,-70 Z" fill="#2b3a55"/>
    ${Array.from({ length: 8 }, (_, i) => `<circle cx="${-300 + i * 62}" cy="-80" r="16" fill="#bfe0f6" stroke-width="3"/>`).join('')}
    <rect x="276" y="-118" width="56" height="112" rx="12" fill="#1d1a2a"/>
    <path d="M-60,-10 L120,-10 L-20,110 L-140,110 Z" fill="#d9d9d4"/>
    <path d="M-30,20 V58 M200,20 V58" stroke-width="8"/><circle cx="-30" cy="64" r="16" fill="#1d1a18"/><circle cx="200" cy="64" r="16" fill="#1d1a18"/></g>` });
  const portaA = palco.grupo(aviao, { o: 0 }, { filtro: 'boil', conteudo: `<rect x="276" y="-118" width="56" height="112" rx="12" fill="#f6f6f2" ${c}/><path d="M286,-60 h20" stroke="${T}" stroke-width="5"/>` });
  palco.grupo(aviao, {}, { filtro: 'boil', conteudo: `<circle cx="188" cy="-80" r="38" fill="#bfe0f6" ${c}/>` });
  const jt = janela(palco, aviao, 'theo', 188, -66, 0.14, `<circle cx="188" cy="-80" r="34"/>`);
  palco.grupo(aviao, {}, { filtro: 'boil', conteudo: `<circle cx="188" cy="-80" r="38" fill="none" stroke="${T}" stroke-width="6"/>` });
  // onde a porta fica na cena
  const PX = AX + 304 * AS, PY = AY - 8 * AS; // chão da porta
  const BX = PX - 180, BY = 962;               // pé da escada
  // a escadinha (num carrinho)
  const escada = palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <path d="M${BX - 60},${BY} L${PX - 20},${PY} L${PX + 10},${PY} L${PX + 10},${PY + 30} L${BX + 20},${BY + 20} L${BX - 70},${BY + 20} Z" fill="#c9c4b7"/>
    ${Array.from({ length: 7 }, (_, k) => { const u = (k + 1) / 8, x = BX - 60 + (PX - 20 - BX + 60) * u, y = BY + (PY - BY) * u; return `<path d="M${x.toFixed(0)},${y.toFixed(0)} h34" stroke-width="4"/>`; }).join('')}
    <path d="M${BX - 60},${BY - 90} L${PX - 20},${PY - 90} M${BX - 60},${BY} V${BY - 90} M${PX - 20},${PY} V${PY - 90}" fill="none" stroke-width="6"/>
    <rect x="${BX - 130}" y="${BY + 10}" width="240" height="40" rx="8" fill="#f2c14e"/><circle cx="${BX - 90}" cy="${BY + 54}" r="18" fill="#1d1a18"/><circle cx="${BX + 70}" cy="${BY + 54}" r="18" fill="#1d1a18"/></g>` });
  // o Theo corre do terminal até a escada (na frente da escada)
  const theo = corre(palco, q, 'theo', 380, 985, 0.22, { calca: '#2b2b33', fase: 1 });
  const theoPe = pessoa(palco, q, 'theo', PX - 14, PY, 0.19, { calca: '#2b2b33', o: 0 });
  // tempos
  const tSai = t0, tPe = t0 + 1.15, tTopo = t0 + 1.85, tEntra = t0 + 2.55, tJan = t0 + 3.0, tRola = t0 + 3.65, tSobe = t0 + 4.5;
  theo.poe(tSai, { o: 1 }).vai(tSai, tPe - tSai, { x: BX - 50, y: BY - 290 * 0.22, s: 0.22 }, 'linear');
  theo.vai(tPe, tTopo - tPe, { x: PX - 30, y: PY - 290 * 0.2, s: 0.2 }, 'linear').poe(tTopo, { o: 0 });
  som.efeito('chicote', tSai, { vol: 0.35, dur: 0.3, tom: 1.4 });
  som.efeito('aviso', t0 - 0.2, { vol: 0.8 });
  som.efeito('passos', tSai + 0.1, { n: 7, intervalo: 0.15, vol: 0.6 });
  som.efeito('vento', t0, { dur: t1 - t0, vol: 0.15 });
  for (let k = 0; k < 5; k++) som.efeito('tique', tPe + k * 0.14, { tom: 0.7, vol: 0.4 });
  // lá em cima, vira e acena
  theoPe.poe(tTopo, { o: 1 });
  theoPe.bD.vai(tTopo, 0.2, { a1: 160, a2: 10 }, 'sai').onda('a2', 30, 0.25, { de: tTopo + 0.2, ate: tEntra - 0.1 });
  balao(palco, q, 'FUI, POA!', { x: PX - 230, y: PY - 260 }, { tam: 50, cauda: [-80, 80] }).estala(tTopo + 0.1, 0.3).vai(tEntra, 0.15, { o: 0 }, 'linear');
  theoPe.vai(tEntra, 0.2, { x: PX + 6, o: 0, s: 0.17 }, 'entra');
  portaA.poe(tEntra + 0.3, { o: 1 });
  som.efeito('porta', tEntra + 0.3, { vol: 0.6 });
  // a escadinha vai embora
  escada.vai(tEntra + 0.5, 0.9, { x: -700 }, 'entra');
  // ele aparece na janelinha
  jt.estala(tJan + 0.1, 0.3);
  // rola e decola
  aviao.vai(tRola, tSobe - tRola, { x: 1900 }, 'sai').vai(tSobe, t1 - tSobe + 0.3, { x: 3000, y: 160, r: -16, s: 0.8 }, 'entra');
  som.efeito('jato', tRola - 0.3, { dur: t1 - tRola + 0.3, vol: 0.9 });
  q.corta(t0 - 0.3, 700, 700, 1.5);
  q.foca(tSai + 0.2, tPe - tSai - 0.2, 1250, 760, 1.4, 'suave');
  q.foca(tPe, tTopo - tPe, PX - 140, PY - 80, 1.9, 'suave');
  q.foca(tJan, 0.35, AX + 188 * AS, AY - 80 * AS, 3.2, 'forte');   // o Theo na janelinha
  q.foca(tRola - 0.1, 0.8, 1300, 620, 1, 'suave');
  q.foca(tSobe, t1 - tSobe, 1500, 460, 0.95, 'linear');
  return cena;
}

/** o jatinho customizado da Eras Tour (bico para a direita, ~ -540..470 de largura,
 *  rodas tocando y = 150): branco com a faixa ondulada nas cores das eras */
function jatoEras() {
  const ERAS = ['#e8c36a', '#2f9e5a', '#8e5bb5', '#b3202a', '#8ec5e8', '#1d1a18', '#f6a8cf', '#a8a8a8', '#b5703a', '#2b3a7a'];
  const fus = 'M-440,-40 C-440,-92 -390,-112 -300,-112 L260,-112 C370,-112 450,-78 478,-30 C448,10 384,22 300,22 L-330,22 C-404,22 -440,2 -440,-40 Z';
  const faixa = ERAS.map((cr, k) => { const x0 = -440 + k * 92; return `<path d="M${x0},-20 C${x0 + 30},${-34} ${x0 + 62},${-6} ${x0 + 92},-20 L${x0 + 92},4 C${x0 + 62},${18} ${x0 + 30},${-10} ${x0},4 Z" fill="${cr}" stroke="none"/>`; }).join('');
  const brilho = (x, y, r) => `<path d="M${x},${y - r} L${x + r * 0.25},${y - r * 0.25} L${x + r},${y} L${x + r * 0.25},${y + r * 0.25} L${x},${y + r} L${x - r * 0.25},${y + r * 0.25} L${x - r},${y} L${x - r * 0.25},${y - r * 0.25} Z" fill="#f2c14e" stroke="${T}" stroke-width="2"/>`;
  return `<g ${c}>
    <!-- cauda em T -->
    <path d="M-400,-100 L-470,-300 L-404,-300 L-300,-110 Z" fill="#fbf6fa"/>
    <path d="M-540,-312 L-380,-312 L-392,-288 L-530,-288 Z" fill="#c9a0dc"/>
    <path d="M-446,-232 L-424,-176" stroke="#f6a8cf" stroke-width="10"/>
    <!-- trem de pouso -->
    <path d="M-150,20 V120 M330,20 V120" stroke-width="10"/><circle cx="-150" cy="132" r="18" fill="#1d1a18"/><circle cx="330" cy="132" r="18" fill="#1d1a18"/>
    <!-- fuselagem branca, com a faixa das eras -->
    <clipPath id="jatoEras"><path d="${fus}"/></clipPath>
    <path d="${fus}" fill="#fbf6fa"/>
    <g clip-path="url(#jatoEras)">${faixa}<path d="M-440,-112 H480 V-96 H-440 Z" fill="#efe4f4" stroke="none"/></g>
    <path d="${fus}" fill="none"/>
    ${Array.from({ length: 7 }, (_, i) => `<rect x="${-230 + i * 58}" y="-102" width="28" height="26" rx="11" fill="#bfe0f6" stroke-width="3"/>`).join('')}
    <!-- motor traseiro -->
    <path d="M-250,-108 L-230,-130" stroke-width="10"/>
    <path d="M-370,-150 C-370,-176 -150,-176 -130,-150 C-150,-122 -370,-122 -370,-150 Z" fill="#efe4f4"/><ellipse cx="-136" cy="-150" rx="10" ry="22" fill="#3a3a40"/>
    <!-- asa -->
    <path d="M-80,0 L150,0 L-30,130 L-170,130 Z" fill="#e6d6ee"/>
    <path d="M-170,130 L-30,130" stroke="#c9a0dc" stroke-width="8"/>
    ${brilho(-260, -60, 16)}${brilho(140, -2, 12)}${brilho(-100, 60, 10)}
  </g>
  <text x="-40" y="-28" text-anchor="middle" font-family="'Playfair Display', 'Bodoni Moda', Didot, Georgia, serif" font-weight="900" font-size="34" letter-spacing="5" fill="${T}" stroke="none">THE ERAS TOUR</text>
  <text x="-448" y="-196" text-anchor="middle" font-family="'Playfair Display', Didot, Georgia, serif" font-weight="900" font-size="54" fill="${T}" stroke="none">TS</text>
  <text x="-438" y="-150" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="34" fill="#c81d25" stroke="none">13</text>`;
}

/* ===================================================================== */
export function jatinho({ palco, som }, t0, t1) {
  const r = sorteio(13);
  const cena = palco.cena();
  const q = quadro(palco, cena);
  ceu(palco, q, 'ceuJat', ['#100a24', '#3a1a5a', '#7a3a7a']);
  palco.grupo(q, {}, { conteudo: estrelas(r, 50) });
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `
    <g ${c}><rect x="-200" y="200" width="1000" height="600" fill="#24183a"/>
      <rect x="160" y="520" width="260" height="280" fill="#120c1e"/>
      ${Array.from({ length: 5 }, (_, i) => `<rect x="${-150 + i * 190}" y="260" width="110" height="140" fill="#3a2a5a"/>`).join('')}</g>
    <path d="M-600,800 H${W + 600} V1500 H-600 Z" fill="#2b2b3a" ${c}/>
    ${Array.from({ length: 10 }, (_, i) => `<rect x="${-300 + i * 280}" y="930" width="160" height="14" fill="#f2c14e" opacity=".8"/>`).join('')}` });
  palco.grupo(q, {}, { conteudo: `<g filter="url(#jatBrilho)"><text x="290" y="490" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="110" fill="none" stroke="#ff4fb0" stroke-width="8">BALADA</text></g>
    <defs><filter id="jatBrilho" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` });
  // Pedro na porta da balada, liga para alguém
  const pedro = pessoa(palco, q, 'pedro', 560, 990, 0.24, { calca: '#3a3a40', objD: OBJ.celular });
  pedro.bD.vai(t0 + 0.2, 0.35, { a1: 25, a2: 150 }, 'suave');
  som.efeito('tocaFone', t0 + 0.4, { vol: 0.8 });
  for (let t = t0 - 0.3; t < t0 + 2.4; t += 0.3) som.efeito('bumbo', t, { vol: 0.35 });
    balao(palco, q, 'Alô, Taylor? Me busca?', { x: 760, y: 600 }, { tam: 50, cauda: [-80, 80] }).estala(t0 + 0.5, 0.3).vai(t0 + 1.7, 0.2, { o: 0 }, 'linear');
  // o jatinho particular dela, pintado da Eras Tour, ela pilotando
  const jato = palco.grupo(q, { x: -700, y: 80, s: 0.55, r: 10 }, { ancora: [0, 0] });
  palco.grupo(jato, {}, { filtro: 'boil', conteudo: jatoEras() });
  // cabine: a Taylor pilotando (busto dela recortado no para-brisa, com fone de piloto)
  const cab = 'M300,-108 C380,-104 438,-74 458,-38 L300,-38 Z';
  palco.grupo(jato, {}, { filtro: 'boil', conteudo: `<path d="${cab}" fill="#bfe0f6"/>` });
  const tay = palco.grupo(jato, {});
  tay.el.innerHTML = `<clipPath id="cabTay"><path d="${cab}"/></clipPath>`;
  const tayD = palco.grupo(tay, {});
  tayD.el.setAttribute('clip-path', 'url(#cabTay)');
  const taylor = npc(palco, tayD, 'taylor', { x: 372, y: -66, s: 0.2 });
  palco.grupo(taylor, {}, { conteudo: `<g stroke="${T}" stroke-width="6"><path d="M178,330 C150,40 450,40 422,330" fill="none" stroke="#3a3a40" stroke-width="22"/>
    <rect x="150" y="290" width="60" height="110" rx="24" fill="#3a3a40"/><rect x="390" y="290" width="60" height="110" rx="24" fill="#3a3a40"/>
    <path d="M190,390 C200,460 240,470 270,450" fill="none" stroke="#3a3a40" stroke-width="10"/><circle cx="272" cy="450" r="12" fill="#3a3a40"/></g>` });
  palco.grupo(jato, {}, { filtro: 'boil', conteudo: `<path d="${cab}" fill="#fff" opacity=".12"/><path d="M330,-100 L360,-46 M360,-104 L392,-46" stroke="#fff" stroke-width="6" opacity=".4"/><path d="${cab}" fill="none" ${c}/>` });
  // porta com escadinha
  const porta = palco.grupo(jato, { x: 230, y: -100, sy: 1 }, { filtro: 'boil', conteudo: `<rect x="-36" y="0" width="72" height="116" rx="14" fill="#fbf6fa" ${c}/><path d="M-26,40 h52" stroke="#c9a0dc" stroke-width="6"/>` });
  const escada = palco.grupo(jato, { x: 230, y: 16, o: 0, sy: 0 }, { filtro: 'boil', conteudo: `<path d="M-36,0 L36,0 L64,140 L-64,140 Z" fill="#e8dff0" ${c}/>${[30, 66, 102].map((y) => `<path d="M${-36 - y * 0.2},${y} H${36 + y * 0.2}" stroke="${T}" stroke-width="4"/>`).join('')}` });
  const tPousa = t0 + 1.5, tChao = t0 + 2.7;
  jato.vai(tPousa, tChao - tPousa, { x: 1160, y: 770, s: 1.4, r: 0 }, 'sai');
  q.el.appendChild(pedro.el); // o Pedro fica na frente do jato
  som.efeito('jato', tPousa, { dur: 1.6, vol: 0.8 });
  som.efeito('brilho', tChao - 0.1, { vol: 0.8 });
  palco.tremor(tChao, 8, 0.3);
  taylor.onda('r', 3, 0.8, { de: tChao });
  balao(palco, q, 'Entra, Pedro!', { x: 1560, y: 470 }, { tam: 50, cauda: [-20, 90] }).estala(tChao + 0.2, 0.3).vai(tChao + 1.6, 0.2, { o: 0 }, 'linear');
  const tAbre = tChao + 0.3;
  porta.vai(tAbre, 0.2, { sy: 0.05 }, 'sai');
  escada.poe(tAbre + 0.1, { o: 1 }).vai(tAbre + 0.1, 0.25, { sy: 1 }, 'volta');
  // Pedro vai até a escada e entra
  const tVai = tAbre + 0.35;
  pedro.bD.vai(tVai - 0.2, 0.2, { a1: 10, a2: 8 }, 'suave');
  pedro.vai(tVai, 0.5, { x: 1400, y: 990 - 932 * 0.22, s: 0.22 }, 'suave').vai(tVai + 0.5, 0.3, { x: 1482, y: 800 - 932 * 0.19, s: 0.19 }, 'linear').vai(tVai + 0.8, 0.2, { o: 0 }, 'linear');
  pedro.onda('y', 10, 0.25, { de: tVai, ate: tVai + 0.8 });
  const tFecha = tVai + 0.9;
  escada.vai(tFecha, 0.15, { sy: 0, o: 0 }, 'entra');
  porta.vai(tFecha + 0.1, 0.15, { sy: 1 }, 'entra');
  som.efeito('porta', tFecha + 0.25, { vol: 0.5 });
  // decola com brilhinhos
  const tDec = tFecha + 0.3;
  jato.vai(tDec, t1 - tDec + 0.3, { x: 2600, y: 150, r: -14, s: 0.6 }, 'entra');
  som.efeito('jato', tDec, { dur: t1 - tDec, vol: 1 });
  for (let k = 0; k < 8; k++) {
    const tk = tDec + 0.15 + k * 0.12, u = Math.min(1, (tk - tDec) / (t1 - tDec + 0.3)) ** 2;
    palco.forma(q, `<path d="M0,-30 L8,-8 L30,0 L8,8 L0,30 L-8,8 L-30,0 L-8,-8 Z" fill="#fff6c2"/>`, { x: 1160 + (2600 - 1160) * u - 400, y: 770 + (150 - 770) * u + 20, o: 0 })
      .estala(tk, 0.25).vai(tk + 0.3, 0.4, { o: 0 }, 'linear');
  }
  q.corta(t0 - 0.3, 640, 780, 1.9);
  q.foca(tPousa - 0.3, 1.0, 960, 560, 1, 'suave');
  q.foca(tChao + 0.05, 0.35, 1660, 690, 3.2, 'forte');  // a Taylor na cabine
  q.foca(tChao + 1.4, 0.4, 1120, 700, 1.1, 'suave');
  q.foca(tDec, 1.2, 1300, 520, 1, 'suave');
  return cena;
}

/* ===================================================================== */
function helicoptero(palco, camada, props) {
  const h = palco.grupo(camada, props, { ancora: [0, 0] });
  palco.grupo(h, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <path d="M-200,-40 L-560,-70 L-560,-30 L-200,30 Z" fill="#a8191f"/>
    <circle cx="-560" cy="-50" r="50" fill="none" stroke="#3a3a40" stroke-width="8"/>
    <path d="M-120,150 H220 M-60,90 L-80,150 M160,90 L180,150" stroke-width="12"/>
    <ellipse cx="0" cy="0" rx="250" ry="125" fill="#c81d25"/>
    <circle cx="140" cy="-6" r="108" fill="#bfe0f6"/>
    <path d="M0,-125 V-150" stroke-width="16"/></g>` });
  h.faces = palco.grupo(h, {});
  palco.grupo(h, {}, { filtro: 'boil', conteudo: `<g ${c}><circle cx="140" cy="-6" r="108" fill="none" stroke-width="7"/>
    <path d="M-100,5 l14,36 l38,0 l-31,22 l12,38 l-33,-23 l-33,23 l12,-38 l-31,-22 l38,0 Z" fill="#f2c14e" stroke-width="3" transform="translate(-30 -40)"/>
    <text x="-160" y="80" font-family="'Gochi Hand', cursive" font-size="40" fill="#fbf3df" stroke="none">PSTU 16</text></g>` });
  const rotor = palco.grupo(h, { y: -152 }, { filtro: 'boil', conteudo: `<rect x="-420" y="-8" width="840" height="16" rx="8" fill="#3a3a40" stroke="${T}" stroke-width="3"/>` });
  rotor.aplicaExtra = (e, t) => rotor.set('transform', `translate(0 -152) scale(${Math.cos(t * 38).toFixed(2)} 1)`);
  const cauda = palco.grupo(h, { x: -560, y: -50 }, { conteudo: `<rect x="-6" y="-60" width="12" height="120" fill="#3a3a40"/>` });
  cauda.aplicaExtra = (e, t) => cauda.set('transform', `translate(-560 -50) rotate(${(t * 1400) % 360})`);
  h.onda('y', 8, 0.9);
  return h;
}
export function helicopteroCena({ palco, som }, t0, t1) {
  const r = sorteio(1917);
  const cena = palco.cena();
  const q = quadro(palco, cena);
  const DX = 2600; // a casa do Thiago fica à direita do ato
  palco.grupo(q, {}, { conteudo: `<defs><linearGradient id="ceuHeli" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c8372b"/><stop offset=".45" stop-color="#8a2a4a"/><stop offset="1" stop-color="#1f2140"/></linearGradient></defs>
    <rect x="-600" y="-400" width="${DX + W + 1200}" height="1900" fill="url(#ceuHeli)"/>` });
  palco.grupo(q, { x: DX }, { conteudo: estrelas(r, 40) });
  // o ato: chão, prédios, multidão e bandeiras
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g fill="#3a1717" ${c}><path d="M120,760 L120,560 L380,560 L380,760 Z"/><path d="M150,560 C130,470 250,430 250,360 C250,430 370,470 350,560 Z" fill="#5a2020"/>
    <path d="M1400,760 L1400,600 L1500,540 L1500,600 L1600,540 L1600,600 L1800,600 L1800,760 Z"/></g>
    <path d="M-600,760 H${DX + W + 600} V1500 H-600 Z" fill="#6e4b3a" ${c}/>` });
  const pos = [];
  for (let x = -40; x < 1900; x += 150 + r() * 40) if (x < 600 || x > 1250) pos.push([x, 840 + r() * 20, 0.55]);
  multidao(palco, q, pos, { semente: 8, extra: (rr) => ({ bracos: rr() < 0.6 ? 'cima' : null, expr: 'grita' }), balanca: 8, periodo: 0.6 });
  [[260, 1], [1500, 3]].forEach(([x, f]) => bandeira(palco, q, { x, y: 900, s: 0.8 }, { fase: f, texto: 'PSTU' }).onda('r', 4, 1.2, { fase: f }));
  // a casa do Thiago (Benjamin Constant), à noite, a janela acesa
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <rect x="${DX + 700}" y="160" width="900" height="600" fill="#5a3a3a"/>
    ${Array.from({ length: 3 }, (_, j) => Array.from({ length: 4 }, (_, i) => `<rect x="${DX + 760 + i * 210}" y="${200 + j * 180}" width="130" height="130" fill="${i === 1 && j === 1 ? '#ffd27a' : '#2a2440'}"/>`).join('')).join('')}
    <path d="${`M${DX + 970},380 V510 M${DX + 905},445 H${DX + 1035}`}" stroke-width="5"/></g>` });
  const thiago = janela(palco, q, 'thiago', DX + 1035, 460, 0.18, `<rect x="${DX + 970}" y="380" width="130" height="130"/>`, 1);
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<rect x="${DX + 970}" y="380" width="130" height="130" fill="none" ${c}/><rect x="${DX + 955}" y="508" width="160" height="16" fill="#8a5a32" ${c}/>` });
  // o helicóptero paira em cima do ato e solta uma escada de corda; o Calvo sobe por ela
  const HX = 1000, HY = 330, HS = 0.85;
  const heli = helicoptero(palco, q, { x: HX, y: HY, s: HS });
  const LX = 40, LY = 120, LL = (975 - HY) / HS - LY; // escada até o chão
  const escada = palco.grupo(heli, { x: LX, y: LY }, { filtro: 'boil', conteudo: `<g stroke="${T}" stroke-linecap="round">
    <path d="M-34,0 V${LL} M34,0 V${LL}" stroke="#c9a35a" stroke-width="9"/><path d="M-34,0 V${LL} M34,0 V${LL}" stroke-width="2.5" fill="none"/>
    ${Array.from({ length: Math.floor(LL / 46) }, (_, k) => `<path d="M-40,${30 + k * 46} H40" stroke="#8a5a32" stroke-width="12"/>`).join('')}</g>` });
  heli.el.insertBefore(escada.el, heli.el.firstChild);
  escada.onda('r', 2, 0.9);
  const fC = janela(palco, heli.faces, 'calvo', 120, 0, 0.2, `<circle cx="140" cy="-6" r="104"/>`);
  const fT = janela(palco, heli.faces, 'thiago', 190, 10, 0.19, `<circle cx="140" cy="-6" r="104"/>`);
  const CS = 0.34, EX = HX + LX * HS;
  const calvo = pessoa(palco, q, 'calvo', 520, 980, CS, { calca: '#3b4a66', sapato: '#f6efdc' });
  q.el.insertBefore(calvo.el, heli.el); // sobe por trás da escada e some dentro da cabine
  calvo.bD.vai(t0, 0.2, { a1: 160, a2: 15 }, 'sai');
  balao(palco, q, 'VAMBORA, CAMARADAS!', { x: 560, y: 520 }, { tam: 46, cauda: [-40, 80] }).estala(t0 + 0.1, 0.3).vai(t0 + 0.9, 0.15, { o: 0 }, 'linear');
  // anda até a escada
  const tAnda = t0 + 0.35, tAgarra = t0 + 0.95, tTopo = t0 + 2.0;
  calvo.vai(tAnda, tAgarra - tAnda, { x: EX }, 'suave');
  calvo.onda('y', 8, 0.2, { de: tAnda, ate: tAgarra });
  // agarra e sobe: os dois braços para cima, alternando degrau a degrau
  calvo.bD.vai(tAgarra - 0.15, 0.15, { a1: 172, a2: 4 }, 'sai');
  calvo.bE.vai(tAgarra - 0.15, 0.15, { a1: -172, a2: -4 }, 'sai');
  calvo.bD.onda('a1', 10, 0.3, { de: tAgarra, ate: tTopo }); calvo.bE.onda('a1', 10, 0.3, { de: tAgarra, fase: Math.PI, ate: tTopo });
  calvo.vai(tAgarra, tTopo - tAgarra, { y: 560 - 932 * CS }, 'linear');
  calvo.onda('x', 6, 0.3, { de: tAgarra, ate: tTopo });
  for (let k = 0; k < 6; k++) som.efeito('tique', tAgarra + k * 0.18, { tom: 0.6, vol: 0.4 });
  calvo.vai(tTopo, 0.15, { o: 0 }, 'linear');
  fC.estala(tTopo + 0.1, 0.25);
  som.efeito('pop', tTopo + 0.1, { tom: 1.1, vol: 0.5 });
  // recolhe a escada
  escada.vai(tTopo + 0.2, 0.4, { sy: 0.05 }, 'entra');
  som.efeito('helice', t0, { dur: t1 - t0, vol: 0.7 });
  som.efeito('protesto', t0 - 0.2, { dur: tTopo - t0 + 1.2, vol: 0.9 });
  som.efeito('viva', tTopo + 0.1, { dur: 1.2, vol: 0.8 });
  const tVoa = tTopo + 0.4, tJanela = tVoa + 1.3;
  som.efeito('sirene', tVoa, { dur: 2.5, vol: 0.8 });
  heli.vai(tVoa, 0.5, { y: 300, s: 0.7 }, 'suave').vai(tVoa + 0.5, tJanela - tVoa - 0.5, { x: DX + 640, y: 430, r: 0 }, 'suave');
  heli.vai(tVoa + 0.5, 0.5, { r: 6 }, 'suave');
  // o Thiago pula da janela para dentro
  const tPula = tJanela + 0.3;
  balao(palco, q, 'PULA, THIAGO!', { x: DX + 520, y: 160 }, { tam: 46, cauda: [60, 80] }).estala(tJanela, 0.3).vai(tPula + 0.6, 0.15, { o: 0 }, 'linear');
  const pulo = palco.personagem('thiago', q, { x: DX + 1035, y: 460, s: 0.18, o: 0 }, opP);
  thiago.poe(tPula, { o: 0 });
  pulo.poe(tPula, { o: 1 }).vai(tPula, 0.35, { x: DX + 738, y: 400, r: -360 }, 'sai').poe(tPula + 0.35, { o: 0 });
  som.efeito('boing', tPula, { vol: 0.5 });
  fT.estala(tPula + 0.3, 0.25);
  heli.vai(tPula + 0.7, t1 - tPula - 0.4, { x: DX + 2300, y: -150, r: -10, s: 0.5 }, 'entra');
  // câmera segue o helicóptero
  q.corta(t0 - 0.3, 860, 640, 1.3);
  q.foca(tAgarra, tTopo - tAgarra, EX, 560, 1.45, 'suave');
  q.foca(tVoa, tJanela - tVoa, DX + 900, 470, 1.6, 'suave');
  q.foca(tPula + 0.7, 0.8, DX + 960, 440, 1.1, 'suave');
  return cena;
}

/* ===================================================================== */
function lataVelha(palco, camada, props) {
  const car = palco.grupo(camada, props, { ancora: [0, 0] });
  car.faces = palco.grupo(car, {});
  palco.grupo(car, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <path d="M-330,-40 L-320,-140 L-200,-150 L-130,-250 L160,-255 L250,-150 L330,-130 L345,-40 Z M-110,-236 L-40,-236 L-40,-150 L-180,-150 Z M-20,-238 L140,-240 L220,-150 L-20,-150 Z" fill="#b5653a" fill-rule="evenodd"/>
    <path d="M-110,-236 L-40,-236 L-40,-150 L-180,-150 Z M-20,-238 L140,-240 L220,-150 L-20,-150 Z" fill="#bfe0f6" fill-opacity=".25"/>
    <rect x="-40" y="-150" width="150" height="110" fill="#2e86ab"/>
    <path d="M-300,-120 l60,-6 l-4,40 l-58,4 Z M180,-110 l70,4 l-6,36 l-60,-2 Z" fill="#8a8f96"/>
    <path d="M10,-232 L60,-190 L40,-170 M60,-190 L110,-200" stroke="#fff" stroke-width="3"/>
    <path d="M150,-236 L200,-170 M200,-236 L150,-170" stroke="#d9c7a6" stroke-width="10"/>
    <path d="M-330,-40 L-345,-10 L-260,-12" fill="none" stroke-width="7"/>
    <path d="M345,-40 L360,-20 L330,10" fill="none" stroke="#9aa0aa" stroke-width="10"/>
    <path d="M-130,-250 L-200,-330" stroke-width="4"/><path d="M-200,-330 l-30,10" stroke-width="4"/>
    <circle cx="-120" cy="-110" r="14" fill="#7a3a1a"/><circle cx="230" cy="-80" r="10" fill="#7a3a1a"/>
    <rect x="-360" y="-30" width="40" height="14" fill="#3a3a40"/></g>` });
  const rodas = [-200, 210].map((x, k) => {
    const g = palco.grupo(car, { x, y: -10 }, { filtro: 'boil', conteudo: `<circle r="62" fill="#1d1a18" stroke="${T}" stroke-width="5"/><circle r="26" fill="${k ? '#c9a35a' : '#8a8f96'}" stroke="${T}" stroke-width="4"/><path d="M-20,0 H20" stroke="${T}" stroke-width="5"/>` });
    return g;
  });
  car.rodas = rodas;
  return car;
}
export function lataVelhaCena({ palco, som }, t0, t1) {
  const r = sorteio(7);
  const cena = palco.cena();
  const q = quadro(palco, cena);
  const DX = 2600;
  ceu(palco, q, 'ceuLata', ['#1f2140', '#4a3a7a', '#b5507a'], DX + W);
  palco.grupo(q, {}, { conteudo: estrelas(r, 60, DX + W) });
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `
    <!-- Santa Igreja -->
    <g ${c}><path d="M560,780 V330 L860,140 L1160,330 V780 Z" fill="#e2d6bc"/><path d="M810,140 V40 M770,80 H850" stroke-width="12"/>
      <path d="M760,780 V560 A100,100 0 0 1 960,560 V780 Z" fill="#6b3a22"/><circle cx="860" cy="400" r="70" fill="#8ec5e8"/>
      <rect x="220" y="430" width="340" height="350" fill="#d6c9ae"/><rect x="1160" y="430" width="340" height="350" fill="#d6c9ae"/></g>
    <text x="860" y="300" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="48" fill="#6b3a22">Santa Igreja</text>
    <!-- Ludobar -->
    <g ${c}><rect x="${DX + 500}" y="360" width="1000" height="420" fill="#2f5a46"/>
      <rect x="${DX + 560}" y="420" width="260" height="200" fill="#ffd27a"/><rect x="${DX + 1180}" y="420" width="260" height="200" fill="#ffd27a"/>
      <rect x="${DX + 900}" y="560" width="200" height="220" fill="#6b3a22"/>
      <rect x="${DX + 700}" y="250" width="600" height="100" rx="14" fill="#1d1a18"/>
      <rect x="${DX + 1240}" y="270" width="56" height="56" rx="10" fill="#f6efdc" transform="rotate(12 ${DX + 1268} 298)"/></g>
    <text x="${DX + 1000}" y="320" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="72" fill="#f2c14e">LUDOBAR</text>
    <path d="M-600,780 H${DX + W + 600} V1500 H-600 Z" fill="#3a3a44" ${c}/>
    ${Array.from({ length: 20 }, (_, i) => `<rect x="${-300 + i * 280}" y="930" width="160" height="14" fill="#f2c14e" opacity=".7"/>`).join('')}` });
  const car = lataVelha(palco, q, { x: 1450, y: 990, s: 1.1 });
  const fW = janela(palco, car.faces, 'wendel', 70, -170, 0.15, `<path d="M-20,-238 L140,-240 L220,-150 L-20,-150 Z"/>`);
  const fN = janela(palco, car.faces, 'neto', -95, -170, 0.15, `<path d="M-110,-236 L-40,-236 L-40,-150 L-180,-150 Z"/>`);
  const wendel = corre(palco, q, 'wendel', 860, 990, 0.36, { calca: '#2b2b33', objeto: OBJ.livro, fase: 2 });
  wendel.poe(t0, { o: 1 }).vai(t0, 1.0, { x: 1350 }, 'linear').vai(t0 + 0.9, 0.12, { o: 0 }, 'linear');
  fW.estala(t0 + 1.05, 0.25);
  som.efeito('porta', t0 + 1.05, { vol: 0.6 });
  som.efeito('sinoIgreja', t0 - 0.2, { vol: 0.6, badaladas: 1 });
  som.efeito('passos', t0 + 0.05, { n: 6, intervalo: 0.15, vol: 0.5 });
  // pega no tranco: estoura, fumaça preta, treme
  const tLiga = t0 + 1.25;
  som.efeito('impacto', tLiga, { vol: 0.7 });
  const puf = (t, x, y) => palco.forma(q, `<g fill="#3a3a3a" opacity=".85"><circle r="40"/><circle cx="40" cy="-14" r="32"/><circle cx="-34" cy="-20" r="28"/></g>`, { x, y, o: 0, s: 0.4 })
    .poe(t, { o: 1 }).vai(t, 0.9, { s: 1.6, y: y - 90, x: x - 120, o: 0 }, 'sai');
  puf(tLiga, 1450 - 400, 960);
  car.vai(tLiga, 0.08, { r: -3 }, 'sai').vai(tLiga + 0.08, 0.3, { r: 0 }, 'elastico');
  car.onda('y', 6, 0.14, { de: tLiga });
  som.efeito('motor', tLiga + 0.2, { dur: t1 - tLiga, vol: 0.8, ruim: true });
  const tAnda = tLiga + 0.3, tChega = tAnda + 1.4;
  car.vai(tAnda, tChega - tAnda, { x: DX + 760 }, 'suave');
  for (let k = 0; k < 6; k++) { const u = k / 6; puf(tAnda + u * (tChega - tAnda), 1450 + (DX + 760 - 1450) * u * u * (3 - 2 * u) - 400, 960); }
  car.rodas.forEach((g, k) => g.aplicaExtra = (e, t) => g.set('transform', `translate(${k ? 210 : -200} -10) rotate(${(t * 600) % 360})`));
  // Neto sai do Ludobar com as cartas e pula no banco de trás
  const neto = corre(palco, q, 'neto', DX + 1000, 990, 0.36, { calca: '#3a3a40', objetoEsq: OBJ.lequeMagic, fase: 1 });
  neto.poe(tChega + 0.1, { o: 1, sx: -1 }).vai(tChega + 0.1, 0.7, { x: DX + 760 }, 'linear').vai(tChega + 0.7, 0.12, { o: 0 }, 'linear');
  balao(palco, q, 'ISSO É UM CARRO?!', { x: DX + 1180, y: 480 }, { tam: 46, cauda: [-60, 80] }).estala(tChega + 0.1, 0.3).vai(tChega + 1.2, 0.15, { o: 0 }, 'linear');
  fN.estala(tChega + 0.85, 0.25);
  const tSai = tChega + 1.0;
  som.efeito('buzina', tChega - 0.2, { vol: 0.9, ruim: true });
  som.efeito('murmurio', tChega - 0.3, { dur: 1.6, vol: 0.4 });
  puf(tSai, DX + 760 - 400, 960);
  som.efeito('impacto', tSai, { vol: 0.5 });
  car.vai(tSai, t1 - tSai + 0.3, { x: DX + 2500 }, 'entra');
  // câmera acompanha
  q.corta(t0 - 0.3, 1150, 760, 1.35);
  q.foca(tAnda, tChega - tAnda, DX + 900, 700, 1.3, 'suave');
  q.foca(tSai, t1 - tSai, DX + 1300, 680, 1.2, 'entra');
  return cena;
}

/* ===================================================================== */
/** a pônei pegasus (Rainbow Dash, ref. preinfo/referencias-rd/): de perfil, voando para a
 *  direita em pose de super-herói, cabeção, olho rosa grande, crina e rabo de arco-íris em
 *  pontas, asa batendo. p.costas = onde vai quem monta. ~(-340..330) × (-250..110) */
function pegaso(palco, camada, props) {
  const RB = ['#ee4144', '#f37033', '#fdf6af', '#62bc4d', '#1e98d3', '#672f89'];
  const AZ = '#9edbf9', AZs = '#6fb8e0';
  const p = palco.grupo(camada, props, { ancora: [0, 0] });
  const k5 = `stroke="${T}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  // rabo: faixas em pontas, para trás
  const rabo = RB.map((cr, k) => { const y = -40 + k * 12; return `<path d="M-120,${y - 6} C-190,${y - 30} -250,${y - 10} -330,${y - 40 + k * 4} L-300,${y - 4} L-360,${y + 14} C-260,${y + 30} -190,${y + 16} -120,${y + 16} Z" fill="${cr}" ${k5} stroke-width="3"/>`; }).join('');
  const crina = RB.map((cr, k) => { const d = k * 12; return `<path d="M${205 - d * 0.3},${-196 + d} C${170 - d},${-212 + d} ${120 - d},${-200 + d} ${70 - d * 0.5},${-164 + d * 0.8} L${100 - d * 0.5},${-150 + d * 0.8} L${48 - d * 0.4},${-122 + d * 0.7} C${110 - d},${-130 + d} ${150 - d},${-140 + d} ${172 - d * 0.3},${-118 + d * 0.6} Z" fill="${cr}" ${k5} stroke-width="3"/>`; }).join('');
  palco.grupo(p, {}, { filtro: 'boil', conteudo: `<g ${k5}>
    ${rabo}
    <!-- pernas de trás esticadas -->
    <path d="M-100,20 L-250,46 M-80,44 L-236,86" stroke="${T}" stroke-width="40"/><path d="M-100,20 L-250,46 M-80,44 L-236,86" stroke="${AZ}" stroke-width="30"/>
    <!-- corpo -->
    <ellipse cx="0" cy="10" rx="150" ry="68" fill="${AZ}"/>
    <path d="M-120,40 C-60,74 60,76 120,44" fill="none" stroke="${AZs}" stroke-width="5" opacity=".7"/>
    <!-- marca: nuvem com raio de arco-íris -->
    <path d="M-90,0 c-16,-22 14,-36 26,-18 c12,-16 40,-6 30,14 c16,4 10,26 -6,22 l-46,0 c-16,0 -18,-18 -4,-18 Z" fill="#fff" stroke-width="3"/>
    <path d="M-66,22 l-10,22 l14,-6 l-8,22" fill="none" stroke="#ee4144" stroke-width="5"/><path d="M-58,22 l-10,22 l14,-6 l-8,22" fill="none" stroke="#f2c14e" stroke-width="4"/><path d="M-50,22 l-10,22 l14,-6 l-8,22" fill="none" stroke="#1e98d3" stroke-width="4"/>
    <!-- pernas da frente esticadas para a frente (pose de super-herói) -->
    <path d="M100,30 L250,10 M90,54 L240,50" stroke="${T}" stroke-width="40"/><path d="M100,30 L250,10 M90,54 L240,50" stroke="${AZ}" stroke-width="30"/>
  </g>` });
  const asa = palco.grupo(p, { x: 10, y: -40 }, { filtro: 'boil', conteudo: `<path d="M0,0 C-30,-60 -90,-120 -150,-140 C-130,-110 -126,-96 -142,-80 C-112,-76 -104,-60 -118,-44 C-80,-40 -56,-24 -60,-6 C-40,0 -16,4 0,0 Z" fill="#b9e8fb" ${k5}/>
    <path d="M-60,-70 C-40,-50 -24,-30 -10,-10 M-90,-40 C-60,-30 -40,-16 -20,-4" fill="none" stroke="${AZs}" stroke-width="4"/>` });
  asa.aplicaExtra = (e, t) => asa.set('transform', `translate(10 -40) rotate(${(Math.sin(t * 22) * 26).toFixed(1)})`);
  p.costas = palco.grupo(p, {}); // quem vai montado (na frente da asa, atrás da cabeça)
  // cabeça grande com focinho, olho rosa, sorriso e a crina
  palco.grupo(p, {}, { filtro: 'boil', conteudo: `<g ${k5}>
    <path d="M110,-30 C130,-60 150,-80 170,-90 L200,-20 C170,0 130,10 110,-30 Z" fill="${AZ}"/>
    <path d="M168,-186 L150,-250 L206,-196 Z" fill="${AZ}"/><path d="M166,-200 L158,-232 L190,-202 Z" fill="#f6b3d6" stroke="none"/>
    <circle cx="200" cy="-110" r="92" fill="${AZ}"/>
    <path d="M250,-80 C300,-92 334,-66 326,-34 C318,-8 280,-4 248,-14 Z" fill="${AZ}"/>
    <circle cx="300" cy="-60" r="4" fill="${T}" stroke="none"/>
    <path d="M262,-22 C280,-12 304,-14 318,-30" fill="none" stroke-width="5"/><path d="M266,-20 C282,-8 300,-10 314,-26 C298,-22 282,-22 266,-20 Z" fill="#fff" stroke-width="3"/>
    <ellipse cx="236" cy="-112" rx="34" ry="44" fill="#fff"/>
    <ellipse cx="246" cy="-106" rx="23" ry="31" fill="#d1457b" stroke-width="3"/><ellipse cx="250" cy="-102" rx="12" ry="17" fill="${T}" stroke="none"/>
    <circle cx="256" cy="-118" r="7" fill="#fff" stroke="none"/><circle cx="242" cy="-92" r="3.5" fill="#fff" stroke="none"/>
    <path d="M200,-150 C220,-164 254,-164 272,-146 L284,-156 M266,-150 L280,-166" fill="none" stroke-width="5"/>
    ${crina}
    <path d="M196,-182 C230,-196 262,-180 270,-160 L246,-168 L250,-150 C232,-170 214,-170 196,-182 Z" fill="${RB[0]}" stroke-width="3"/>
  </g>` });
  return p;
}
export function arcoIris({ palco, som }, t0, t1) {
  const r = sorteio(20);
  const cena = palco.cena();
  const q = quadro(palco, cena);
  const RB = ['#ee4144', '#f37033', '#fdf6af', '#62bc4d', '#1e98d3', '#672f89'];
  const k5 = `stroke="${T}" stroke-width="5" stroke-linejoin="round"`;
  /* a frente do bar de Prehevil (inspirada na rua do PRHVL Bop, ref. preinfo/referencias-fh/fora-*):
     prédio de reboco cinza com duas janelas, o saxofone em neon com "BAR", cartazes de jazz,
     duas latas de lixo, a escada de pedra descendo para o porão com balaústre, o poste antigo,
     calçada de pedra portuguesa, névoa. */
  const pedrinhas = (y0, y1, cor, cor2) => { let s2 = ''; for (let y = y0; y < y1; y += 34) for (let x = -320 + ((y / 34) % 2) * 22; x < W + 320; x += 46 + r() * 8) s2 += `<path d="M${x.toFixed(0)},${y} q20,-8 40,0 q4,14 -2,26 q-18,6 -36,0 q-6,-12 -2,-26 Z" fill="${r() < 0.5 ? cor : cor2}" stroke="#4a4752" stroke-width="2"/>`; return s2; };
  const cartaz = (x, y, cor) => `<g ${k5} stroke-width="4"><rect x="${x}" y="${y}" width="110" height="150" fill="${cor}"/>
    <path d="M${x + 40},${y + 110} c-10,-30 0,-60 20,-70 c-4,-14 10,-24 20,-14 c8,10 0,24 -10,20 c10,20 6,50 -4,64 Z" fill="#3b2f6a" stroke="none"/>
    <path d="M${x + 72},${y + 60} c10,16 6,34 -6,40" fill="none" stroke="#f2c14e" stroke-width="5"/>
    <text x="${x + 55}" y="${y + 140}" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="28" fill="#3b2f6a" stroke="none">JAZZ</text></g>`;
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `
    <rect x="-400" y="-400" width="${W + 800}" height="1900" fill="#1a1824"/>
    <!-- prédio de reboco cinza -->
    <g ${k5}><rect x="-300" y="40" width="${W + 600}" height="620" fill="#8d8a92"/>
      ${[[340, 120], [1180, 120]].map(([x, y]) => `<rect x="${x}" y="${y}" width="150" height="170" fill="#2a2638"/><rect x="${x}" y="${y}" width="150" height="170" fill="#ffd27a" opacity=".3"/><path d="M${x + 75},${y} V${y + 170} M${x},${y + 85} H${x + 150}" stroke-width="6"/><rect x="${x - 14}" y="${y + 166}" width="178" height="16" fill="#a9a6ae"/>`).join('')}
      <path d="M-300,600 H${W + 300} V660 H-300 Z" fill="#d6cfc0"/></g>
    <g opacity=".25">${Array.from({ length: 14 }, () => `<ellipse cx="${(r() * W).toFixed(0)}" cy="${(80 + r() * 480).toFixed(0)}" rx="${(40 + r() * 90).toFixed(0)}" ry="${(16 + r() * 30).toFixed(0)}" fill="#5e5a66"/>`).join('')}</g>
    <!-- muro de tijolo à esquerda, caixa de papelão e cesto -->
    <g ${k5}><rect x="-300" y="40" width="260" height="620" fill="#6a5a55"/>${Array.from({ length: 13 }, (_, j) => Array.from({ length: 4 }, (_, i) => `<rect x="${-300 + i * 66 + (j % 2) * 33}" y="${50 + j * 46}" width="60" height="40" fill="#5a4a46" stroke="#3a3034" stroke-width="2"/>`).join('')).join('')}</g>
    ${cartaz(1300, 380, '#d9b8ee')}${cartaz(1440, 380, '#e9b8d8')}
    <g ${k5} stroke-width="3"><rect x="1220" y="400" width="64" height="86" fill="#3b5a9a"/><rect x="1222" y="500" width="60" height="70" fill="#f2c14e"/><rect x="1566" y="420" width="44" height="60" fill="#efe9dc" transform="rotate(8 1588 450)"/></g>
    <!-- calçada e rua -->
    <rect x="-400" y="660" width="${W + 800}" height="460" fill="#6e6a74"/>
    <g opacity=".9">${pedrinhas(670, 1100, '#7a7680', '#6a6670')}</g>
    <path d="M-400,1090 H${W + 400}" stroke="${T}" stroke-width="6"/><rect x="-400" y="1094" width="${W + 800}" height="400" fill="#4a4652"/>
    <!-- caixa e cesto -->
    <g ${k5}><path d="M30,560 L190,540 L230,650 L60,676 Z" fill="#b89a72"/><path d="M30,560 L80,520 L230,500 L190,540 Z" fill="#cdb08a"/><path d="M110,550 L150,664" stroke-width="3"/>
      <path d="M250,610 L340,610 L330,676 L260,676 Z" fill="#a8865a"/>${[626, 642, 658].map((y) => `<path d="M254,${y} H336" stroke-width="2"/>`).join('')}</g>
    <!-- buraco da escada que desce para o bar (o porão) -->
    <g ${k5}><path d="M500,700 L940,700 L940,900 L500,900 Z" fill="#141018"/>
      ${Array.from({ length: 5 }, (_, k) => `<path d="M${540 + k * 70},${720 + k * 34} H${940} V${754 + k * 34}" fill="#5e5a66" stroke-width="3" opacity="${(0.9 - k * 0.15).toFixed(2)}"/>`).join('')}
      <rect x="500" y="690" width="440" height="20" fill="#d6cfc0"/>
      <path d="M520,720 L700,720 L700,900 L520,900 Z" fill="#3a3240" opacity=".8"/>
      ${[0, 1, 2, 3].map((k) => `<rect x="${528 + k * 40}" y="${730 + k * 6}" width="34" height="${168 - k * 6}" fill="#7a5a4a" stroke-width="2"/>`).join('')}</g>
    <!-- latas de lixo -->
    <g ${k5}>${[1000, 1130].map((x) => `<path d="M${x},560 L${x + 110},560 L${x + 100},700 L${x + 10},700 Z" fill="#7d7a84"/>${[0, 1, 2, 3].map((i) => `<path d="M${x + 20 + i * 24},572 V690" stroke-width="3"/>`).join('')}`).join('')}
      <ellipse cx="1055" cy="556" rx="62" ry="16" fill="#9a97a0"/></g>
    <!-- papéis no chão -->
    ${[[420, 990], [1500, 1040], [860, 1060], [1700, 930]].map(([x, y]) => `<rect x="${x}" y="${y}" width="40" height="28" fill="#efe9dc" stroke="${T}" stroke-width="3" transform="rotate(${(r() * 40 - 20).toFixed(0)} ${x} ${y})"/>`).join('')}
  ` });
  // tampa da lata de trás (voa quando a pônei passa)
  const tampa = palco.grupo(q, { x: 1185, y: 556 }, { filtro: 'boil', conteudo: `<ellipse rx="62" ry="16" fill="#9a97a0" stroke="${T}" stroke-width="5"/><rect x="-14" y="-28" width="28" height="14" rx="6" fill="#7d7a84" stroke="${T}" stroke-width="4"/>` });
  // o neon: saxofone + BAR
  palco.grupo(q, {}, { conteudo: `<g filter="url(#arcoBrilho)" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M560,180 C600,160 640,170 640,210 L640,380 C640,440 580,470 540,440 C510,416 520,380 552,374" stroke="#f2c14e" stroke-width="10"/>
      <path d="M552,374 l-24,-6 M640,240 h14 M640,280 h14 M640,320 h14" stroke="#f2c14e" stroke-width="7"/>
      <text x="830" y="350" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="170" stroke="#9fa8ff" stroke-width="10">BAR</text></g>
    <defs><filter id="arcoBrilho" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` })
    .aplicaExtra = function (e, t) { this.set('opacity', Math.sin(t * 13) > 0.96 ? 0.5 : 1); };
  // os dois sobem a escada do porão (recortados pelo buraco até saírem)
  const sobe = palco.grupo(q, {});
  sobe.el.innerHTML = `<clipPath id="arcoSobe"><path d="M-400,-400 H${W + 400} V880 H-400 Z"/></clipPath>`;
  const sobeD = palco.grupo(sobe, {});
  const tSol = t0 + 1.2; // a partir daqui, já na calçada, sem recorte
  sobeD.aplicaExtra = (e, t) => sobeD.el.setAttribute('clip-path', t < tSol ? 'url(#arcoSobe)' : 'none');
  const S = 0.33;
  const lua = pessoa(palco, sobeD, 'lua', 700, 1180, S, { calca: '#2b2b33' });
  const bubu = pessoa(palco, sobeD, 'labubu', 700, 1180, S, { calca: '#4a4f5c', sapato: '#f6efdc' });
  // balaústre de pedra na frente do buraco
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${k5}>
    <rect x="490" y="860" width="460" height="22" fill="#d6cfc0"/>
    ${Array.from({ length: 9 }, (_, k) => `<path d="M${528 + k * 44},882 c-10,10 -10,24 0,30 c-12,8 -12,26 0,32 h16 c12,-6 12,-24 0,-32 c10,-6 10,-20 0,-30 Z" fill="#cfc8b8" stroke-width="3"/>`).join('')}
    <rect x="490" y="944" width="460" height="20" fill="#d6cfc0"/>
    ${[470, 930].map((x) => `<rect x="${x}" y="820" width="60" height="150" fill="#d6cfc0"/><path d="M${x + 6},820 h48 l-8,-20 h-32 Z" fill="#cfc8b8"/><circle cx="${x + 30}" cy="788" r="18" fill="#cfc8b8"/>`).join('')}</g>` });
  lua.vai(t0, 0.55, { x: 860, y: 930 - 932 * S }, 'sai').vai(t0 + 0.55, 0.45, { x: 1060, y: 990 - 932 * S }, 'suave');
  bubu.vai(t0 + 0.3, 0.55, { x: 860, y: 930 - 932 * S }, 'sai').vai(t0 + 0.85, 0.4, { x: 1240, y: 1000 - 932 * S }, 'suave');
  lua.onda('y', 8, 0.18, { de: t0, ate: t0 + 1 }); bubu.onda('y', 8, 0.18, { de: t0 + 0.3, ate: t0 + 1.25, fase: 1 });
  // a Lua assobia: dedos na boca
  const tAss = t0 + 1.15;
  // dois dedos na boca: um braço só para o assobio (antebraço subindo do peito até a boca)
  const assobia = palco.grupo(lua, { o: 0 }, { filtro: 'boil', conteudo: `<path d="M470,640 L420,720 L330,480" fill="none" stroke="${T}" stroke-width="59" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M470,640 L420,720 L330,480" fill="none" stroke="${ROUPA.lua}" stroke-width="50" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(330 480) rotate(-20) scale(.9)">${maoSVG('paz', PELE.lua)}</g>` });
  assobia.poe(tAss - 0.1, { o: 1 }).poe(tAss + 0.75, { o: 0 });
  lua.bD.poe(tAss - 0.1, { o: 0 }).poe(tAss + 0.75, { o: 1 });
  som.efeito('assobio', tAss, { vol: 1 });
  balao(palco, q, 'FIU-FIUUU! ♪', { x: 1160, y: 560 }, { tam: 52, cauda: [-80, 80] }).estala(tAss, 0.25).vai(tAss + 0.75, 0.12, { o: 0 }, 'linear');
  // ela vem da esquerda, rasante, pega os dois e segue para a direita
  const tVem = t0 + 2.05, tPega = tVem + 0.45, tSai = tPega + 0.55;
  const ida = `M-700,420 C-200,520 500,760 1150,760`, volta = `M1150,760 C1600,760 2100,560 2700,300`;
  const rastro = palco.grupo(q, { u: 0, w: 0 });
  rastro.el.innerHTML = RB.map((cr, k) => `<path d="${ida} ${volta.replace('M1150,760', '')}" transform="translate(0 ${k * 15 - 40})" fill="none" stroke="${cr}" stroke-width="16" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/>`).join('');
  const fx = [...rastro.el.children];
  rastro.aplicaExtra = (e) => fx.forEach((f) => f.setAttribute('stroke-dashoffset', (1 - (e.u ?? 0)).toFixed(3)));
  rastro.vai(tVem, tPega - tVem, { u: 0.5 }, 'linear').vai(tPega, tSai - tPega, { u: 1 }, 'linear');
  rastro.vai(tSai + 0.6, t1 - tSai - 0.4, { o: 0 }, 'linear');
  const pony = pegaso(palco, q, { x: -700, y: 420 - 40, s: 0.95, r: 12 });
  pony.vai(tVem, tPega - tVem, { x: 1150, y: 720, r: 0 }, 'linear').vai(tPega, tSai - tPega, { x: 2700, y: 260, r: -18 }, 'entra');
  pony.onda('y', 10, 0.25);
  som.efeito('chicote', tVem, { vol: 0.6, dur: 0.6, tom: 0.7 });
  som.efeito('vento', tVem + 0.1, { dur: 1.0, vol: 0.9 });
  som.efeito('brilho', tVem + 0.2, { vol: 0.9 });
  som.efeito('brilho', tPega + 0.1, { vol: 0.8, notas: [88, 91, 96, 100, 103] });
  som.efeito('murmurio', t0 - 0.2, { dur: 1.6, vol: 0.35 });
  som.efeito('subida', tPega, { dur: 0.6, vol: 0.6 });
  // linhas de vento
  const vento = palco.grupo(cena, { o: 0 }, { conteudo: Array.from({ length: 14 }, (_, k) => `<path d="M${(r() * W).toFixed(0)},${(80 + k * 70).toFixed(0)} h${(260 + r() * 400).toFixed(0)}" stroke="#fff" stroke-width="${(3 + r() * 5).toFixed(1)}" stroke-linecap="round" opacity=".55"/>`).join('') });
  vento.poe(tVem + 0.1, { o: 1, x: -400 }).vai(tVem + 0.1, tSai - tVem, { x: 500 }, 'linear').vai(tSai, 0.2, { o: 0 }, 'linear');
  // pega: os dois somem da calçada e aparecem nas costas dela
  const mB = palco.personagem('labubu', pony.costas, { x: -120, y: -128, s: 0.27, o: 0 }, opP);
  const mL = palco.personagem('lua', pony.costas, { x: -20, y: -136, s: 0.27, o: 0 }, opP);
  [[lua, mL], [bubu, mB]].forEach(([a, m], k) => {
    const tk = tPega - 0.06 + k * 0.08;
    a.poe(tk, { o: 0 }); m.poe(tk, { o: 1 });
    som.efeito('pop', tk, { tom: 1.3 + k * 0.2, vol: 0.5 });
  });
  palco.forma(q, `<g fill="none" stroke="#fff" stroke-width="10">${[0, 1, 2].map((k) => `<circle r="${60 + k * 50}" opacity="${0.8 - k * 0.2}"/>`).join('')}</g>`, { x: 1150, y: 860, o: 0 })
    .poe(tPega, { o: 1, s: 0.3 }).vai(tPega, 0.4, { s: 1.6, o: 0 }, 'sai');
  // o vento leva a tampa da lata e os papéis
  tampa.vai(tPega + 0.05, 0.9, { x: 1700, y: -200, r: 540 }, 'sai');
  som.efeito('impacto', tPega + 0.05, { vol: 0.35 });
  // brilhinhos que ficam no rastro
  for (let k = 0; k < 7; k++) {
    const x = 200 + k * 320, y = k < 3 ? 520 + k * 90 : 760 - (k - 3) * 120;
    palco.forma(q, `<path d="M0,-26 L7,-7 L26,0 L7,7 L0,26 L-7,7 L-26,0 L-7,-7 Z" fill="#fff6c2"/>`, { x, y, o: 0 })
      .estala(tVem + k * 0.12, 0.25).vai(tSai + 0.6, 0.5, { o: 0 }, 'linear');
  }
  // névoa de Prehevil por cima de tudo
  const nevoa = palco.grupo(q, {}, { conteudo: [0, 1, 2, 3, 4].map((k) => `<ellipse cx="${k * 480}" cy="${640 + (k % 2) * 220}" rx="520" ry="110" fill="#d8d4e0" opacity=".1"/>`).join('') });
  nevoa.aplicaExtra = (e, t) => nevoa.set('transform', `translate(${(Math.sin(t * 0.4) * 90).toFixed(1)} 0)`);
  palco.grupo(q, {}, { conteudo: `<defs><radialGradient id="arcoVinh" cx="50%" cy="50%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient></defs><rect x="-400" y="-400" width="${W + 800}" height="1900" fill="url(#arcoVinh)"/>` });
  // o poste antigo, com luz quente
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${k5}><rect x="1720" y="300" width="30" height="760" fill="#3a3a44"/><rect x="1696" y="940" width="78" height="140" rx="8" fill="#4a4a54"/>
    <circle cx="1735" cy="990" r="20" fill="#d6cfc0" stroke-width="3"/><path d="M1700,300 L1770,300 L1790,200 L1680,200 Z" fill="#ffe7a8"/><path d="M1670,200 H1800 L1735,160 Z" fill="#3a3a44"/></g>
    <path d="M1690,260 L1780,260 L1960,1100 L1500,1100 Z" fill="#ffd27a" opacity=".12" style="mix-blend-mode:screen"/>` });
  // câmera: aberta na saída, chega neles, abre de novo para a passagem
  q.corta(t0 - 0.3, 900, 700, 1.25);
  q.foca(t0 + 0.6, 0.6, 1080, 760, 1.5, 'suave');
  q.foca(tVem - 0.25, 0.3, 960, 640, 1.05, 'forte');
  q.foca(tPega, tSai - tPega + 0.6, 1100, 600, 1, 'suave');
  return cena;
}

/* ===================================================================== */
export function moto({ palco, som }, t0, t1) {
  const cena = palco.cena();
  const q = quadro(palco, cena);
  ceu(palco, q, 'ceuMoto', ['#3a4a7a', '#8a7aa8', '#e8a07a']);
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `
    <g ${c}><rect x="-300" y="260" width="1300" height="560" fill="#d9d4c7"/>
      <rect x="-300" y="230" width="1300" height="40" fill="#9aa0aa"/>
      <rect x="330" y="520" width="300" height="300" fill="#8ec5e8"/><path d="M480,520 V820" stroke-width="4"/>
      ${[-200, 50, 720].map((x) => `<rect x="${x}" y="340" width="200" height="140" fill="#8ec5e8"/>`).join('')}
      <rect x="160" y="140" width="620" height="90" rx="14" fill="#c0392b"/></g>
    <text x="470" y="205" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="66" fill="#fbf3df">SHOPPING PRAÇA</text>
    <path d="M-600,820 H${W + 600} V1500 H-600 Z" fill="#5a5560" ${c}/>
    ${Array.from({ length: 10 }, (_, i) => `<rect x="${-300 + i * 280}" y="950" width="160" height="14" fill="#f6efdc" opacity=".8"/>`).join('')}` });
  // a moto, já com os dois montados (aparecem quando eles chegam)
  const mt = palco.grupo(q, { x: 1250, y: 1010, s: 0.9 }, { ancora: [0, 0] });
  const montados = palco.grupo(mt, { o: 0 });
  const artur = palco.personagem('artur', montados, { x: -70, y: -250, s: 0.3 }, opP);
  const canto = palco.personagem('canto', montados, { x: 50, y: -240, s: 0.3 }, opP);
  // Canto segura o guidão; os braços do Artur abraçam a cintura dele
  braco(palco, canto, { ...pe('canto'), manga: PELE.canto, ombro: [450, 560], a1: 60, a2: 40, pose: 'punho', l1: 140, l2: 130 });
  braco(palco, canto, { pele: PELE.artur, manga: ROUPA.artur, ombro: [-60, 640], a1: 84, a2: 6, pose: 'aberta', l1: 160, l2: 150, mangaAnte: 0.4 });
  braco(palco, canto, { pele: PELE.artur, manga: ROUPA.artur, ombro: [-60, 700], a1: 90, a2: -4, pose: 'aberta', l1: 160, l2: 140, mangaAnte: 0.4 });
  palco.grupo(mt, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <path d="M-250,-90 L-120,-150 L60,-150 L140,-200 L190,-120 L120,-70 L-200,-60 Z" fill="#c0392b"/>
    <path d="M-160,-150 L60,-150 L40,-120 L-150,-118 Z" fill="#1d1a18"/>
    <path d="M140,-200 L170,-260 M150,-260 H210" stroke-width="10"/><circle cx="215" cy="-160" r="22" fill="#fff6c2"/>
    <path d="M-250,-60 L-330,-50" stroke="#9aa0aa" stroke-width="14"/>
    <path d="M-190,-60 L-200,-10 M170,-120 L200,-10" stroke-width="10"/></g>` });
  const rodas = [-200, 200].map((x) => {
    const g = palco.grupo(mt, { x, y: -10 }, { filtro: 'boil', conteudo: `<circle r="74" fill="#1d1a18" stroke="${T}" stroke-width="5"/><circle r="40" fill="#9aa0aa" stroke="${T}" stroke-width="4"/>${[0, 60, 120].map((g2) => `<path d="M0,0 L${(Math.cos(g2 * Math.PI / 180) * 40).toFixed(0)},${(Math.sin(g2 * Math.PI / 180) * 40).toFixed(0)}" stroke="${T}" stroke-width="4"/>`).join('')}` });
    g.aplicaExtra = (e, t) => g.set('transform', `translate(${x} -10) rotate(${(t * 720) % 360})`);
    return g;
  });
  // os dois saem do shopping correndo
  const cC = corre(palco, q, 'canto', 480, 1000, 0.36, { manga: PELE.canto, calca: '#1d1a18', fase: 0 });
  const cA = corre(palco, q, 'artur', 480, 1000, 0.36, { calca: '#2b3a55', fase: 2 });
  cC.poe(t0, { o: 1 }).vai(t0, 0.7, { x: 1150 }, 'linear').poe(t0 + 0.7, { o: 0 });
  cA.poe(t0 + 0.15, { o: 1 }).vai(t0 + 0.15, 0.7, { x: 1100 }, 'linear').poe(t0 + 0.85, { o: 0 });
  montados.poe(t0 + 0.75, { o: 1 });
  som.efeito('pop', t0 + 0.75, { tom: 1.2, vol: 0.5 });
  // vrum: empina e vai
  const tVai = t0 + 1.3;
  som.efeito('motor', tVai - 0.3, { dur: t1 - tVai + 0.3, vol: 0.9, tom: 1.4 });
  mt.vai(tVai, 0.25, { r: -12 }, 'sai').vai(tVai + 0.25, 0.4, { r: -4 }, 'suave');
  mt.vai(tVai, t1 - tVai - 0.6, { x: 2700 }, 'entra');
  // o urso sai correndo atrás
  const urso = corredor(palco, q, 'urso', { x: 480, y: 1000 - 290 * 0.42, s: 0.42, o: 0 }, { urso: true, calca: '#7a4a2a', sapato: '#5a3a26', ombros: [[150, 470], [450, 470]], vel: 0.8 });
  const tU = tVai + 0.9;
  urso.poe(tU, { o: 1 }).vai(tU, t1 - tU + 0.3, { x: 1700 }, 'linear');
  som.efeito('urso', tU + 0.2, { vol: 0.9 });
  balao(palco, q, 'ESPERA!', { x: 860, y: 560 }, { tam: 50, cauda: [-60, 80] }).estala(tU + 0.2, 0.3);
  q.corta(t0 - 0.3, 900, 720, 1.3);
  q.foca(tVai, t1 - tVai, 1300, 700, 1.2, 'linear');
  return cena;
}
