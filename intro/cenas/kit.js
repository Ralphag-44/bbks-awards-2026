/* Kit das cenas "Está na hora": mãos e braços articulados, figurantes,
   relógios, celular, balões de fala e legenda de local.
   Tudo no mesmo traço das caricaturas (contorno #222, cor chapada, #boil). */
import { Ator, sorteio, ruido } from '../motor/tempo.js';
import { W, COR, FONTE } from '../motor/palco.js';

const T = COR.tinta;
const NS = 'http://www.w3.org/2000/svg';
const el = (tag) => document.createElementNS(NS, tag);

/* cores de pele e da roupa de cada caricatura (tiradas dos SVGs) */
export const PELE = { neto: '#b97a52', thiago: '#efcdb3', lua: '#f0cfc2', canto: '#a8714a', wendel: '#efc9ad', jp: '#ecc6ab', labubu: '#efcbb6', theo: '#e8c2a8', pedro: '#f1cfb7', artur: '#f2d3bd', calvo: '#f1d0bb' };
export const ROUPA = { neto: '#26221f', thiago: '#1f1d1c', lua: '#1c1a1a', canto: '#222', wendel: '#8ec5e8', jp: '#7a2233', labubu: '#1f2a44', theo: '#8a8d91', pedro: '#f3ecd9', artur: '#d9c7a6', calvo: '#1d1b1b' };

/* ---------------- corpo inteiro ----------------
   As caricaturas são bustos (caixa 600×700, base reta em y=700). corpo() desenha
   o resto dentro do próprio personagem: a camiseta continua até a cintura (y 900),
   e embaixo vêm calça e sapatos. Chame logo depois de criar o personagem e antes
   dos braços, para os braços ficarem na frente.
   pose 'pe': pés em y≈1290 · 'sentado' (de frente, joelhos para a câmera): pés em y≈1220.
   saia: cor da saia (no lugar da calça) · listras: cor das listras da camiseta */
export const TORSO = { neto: '#e9e7e2', wendel: '#8ec5e8', theo: '#9a9ea4' };
export function corpo(palco, ator, id, { pose = 'pe', roupa, calca = '#2b3a55', sapato = '#f6efdc', larg = [40, 562], cintura = [206, 394], saia = null, listras = null, cinto = true } = {}) {
  const cor = roupa || TORSO[id] || ROUPA[id] || '#333';
  // busto de caricatura: os ombros do desenho são largos demais para um corpo inteiro;
  // recorta o busto num ombro mais estreito e o tronco continua daí
  const foto = ator.figura?.el?.parentNode;
  const estreito = !!foto && larg[0] === 40 && larg[1] === 562;
  if (estreito) larg = [112, 488];
  const [L, R] = larg, [c0, c1] = cintura;
  const sent = pose === 'sentado';
  const tronco = `M${L},${estreito ? 636 : 650} C${L + (estreito ? 4 : 40)},700 ${c0 - 24},780 ${c0},902 L${c1},902 C${c1 + 24},780 ${R - (estreito ? 4 : 40)},700 ${R},${estreito ? 636 : 650} Z`;
  const lados = `M${L},${estreito ? 636 : 650} C${L + (estreito ? 4 : 40)},700 ${c0 - 24},780 ${c0},902 M${c1},902 C${c1 + 24},780 ${R - (estreito ? 4 : 40)},700 ${R},${estreito ? 636 : 650}`;
  const cid = `tronco${++corpo.n}`;
  const faixas = listras ? Array.from({ length: 7 }, (_, k) => `<rect x="${c0 - 120 + k * 80}" y="660" width="26" height="242" fill="${listras}"/>`).join('') : '';
  const cx = (c0 + c1) / 2;
  let baixo;
  if (saia) {
    const fim = sent ? 1060 : 1150;
    baixo = `<path d="M${c0 - 6},896 L${c1 + 6},896 L${c1 + 70},${fim} C${cx + 60},${fim + 26} ${cx - 60},${fim + 26} ${c0 - 70},${fim} Z" fill="${saia}"/>
      <path d="M${cx - 60},920 L${cx - 90},${fim} M${cx + 60},920 L${cx + 90},${fim} M${cx},916 V${fim + 10}" stroke-width="3" opacity=".45"/>
      <path d="M${cx - 92},${fim + 10} L${cx - 96},${sent ? 1210 : 1270} M${cx + 92},${fim + 10} L${cx + 96},${sent ? 1210 : 1270}" stroke="${T}" stroke-width="58" stroke-linecap="round"/>
      <path d="M${cx - 92},${fim + 10} L${cx - 96},${sent ? 1210 : 1270} M${cx + 92},${fim + 10} L${cx + 96},${sent ? 1210 : 1270}" stroke="#efe9e2" stroke-width="46" stroke-linecap="round"/>
      <ellipse cx="${cx - 104}" cy="${sent ? 1226 : 1286}" rx="52" ry="22" fill="${sapato}"/><ellipse cx="${cx + 104}" cy="${sent ? 1226 : 1286}" rx="52" ry="22" fill="${sapato}"/>`;
  } else if (sent) {
    // de frente, sentado: coxas encurtadas (joelhos vêm para a câmera) e canelas para baixo
    baixo = `<path d="M${c0},898 L${c1},898 L${c1 + 18},990 C${c1},1012 ${cx + 20},1012 ${cx + 6},996 L${cx - 6},996 C${cx - 20},1012 ${c0},1012 ${c0 - 18},990 Z" fill="${calca}"/>
      <path d="M${cx},910 V994" stroke-width="3" opacity=".6"/>
      <path d="M${cx - 80},1000 L${cx - 84},1196 L${cx - 20},1196 L${cx - 18},1000 Z M${cx + 80},1000 L${cx + 84},1196 L${cx + 20},1196 L${cx + 18},1000 Z" fill="${calca}"/>
      <ellipse cx="${cx - 58}" cy="${1206}" rx="58" ry="24" fill="${sapato}"/><ellipse cx="${cx + 58}" cy="${1206}" rx="58" ry="24" fill="${sapato}"/>`;
  } else {
    baixo = `<path d="M${c0},898 L${c1},898 L${c1 + 6},1000 L${cx + 8},1000 L${cx},960 L${cx - 8},1000 L${c0 - 6},1000 Z" fill="${calca}"/>
      <path d="M${c0 - 6},990 L${c0 + 4},1270 L${cx - 14},1270 L${cx - 6},990 Z M${c1 + 6},990 L${c1 - 4},1270 L${cx + 14},1270 L${cx + 6},990 Z" fill="${calca}"/>
      <ellipse cx="${(c0 + cx) / 2 - 10}" cy="1282" rx="70" ry="26" fill="${sapato}"/><ellipse cx="${(c1 + cx) / 2 + 10}" cy="1282" rx="70" ry="26" fill="${sapato}"/>`;
  }
  const g = palco.grupo(ator, {}, { filtro: 'boil', conteudo: `<g stroke="${T}" stroke-width="5" stroke-linejoin="round">
    ${baixo}
    <path d="${tronco}" fill="${cor}" stroke="none"/>
    ${faixas ? `<clipPath id="${cid}"><path d="${tronco}"/></clipPath><g clip-path="url(#${cid})">${faixas}</g>` : ''}
    <path d="${lados}" fill="none"/>
    ${cinto ? `<path d="M${c0 - 2},900 H${c1 + 2}" stroke-width="12"/><rect x="${cx - 16}" y="890" width="32" height="20" rx="3" fill="#c9a35a" stroke-width="3"/>` : `<path d="M${c0},900 H${c1}" stroke-width="5"/>`}
  </g>` });
  if (estreito) {
    const ombro = `M-80,-300 H680 V500 L610,500 C540,520 494,570 ${R},640 V760 H${L} V640 C106,570 60,520 -10,500 L-80,500 Z`;
    const cid2 = `ombro${corpo.n}`;
    foto.insertAdjacentHTML('afterbegin', `<clipPath id="${cid2}"><path d="${ombro}"/></clipPath>`);
    foto.setAttribute('clip-path', `url(#${cid2})`);
    // contorno do ombro novo, por cima do busto
    palco.grupo(ator, {}, { filtro: 'boil', conteudo: `<path d="M560,528 C530,550 494,580 ${R},640 M40,528 C70,550 106,580 ${L},640" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>` });
  }
  // o corpo vai na frente da base do busto (a base reta do busto some atrás do contorno)
  const fig = ator.figura?.el?.parentNode;
  if (fig && fig.parentNode === ator.el) ator.el.insertBefore(g.el, fig.nextSibling);
  return g;
}
corpo.n = 0;

/* ---------------- mãos ----------------
   desenhadas com o pulso em (0,0) e os dedos para cima (−y), ~70 px */
export function maoSVG(pose, pele) {
  const c = `fill="${pele}" stroke="${T}" stroke-width="4" stroke-linejoin="round"`;
  const vinco = `fill="none" stroke="${T}" stroke-width="2.5" opacity=".7"`;
  if (pose === 'aberta') {
    return `<g>${[-21, -7, 7, 21].map((x, i) => `<rect x="${x - 7}" y="${-86 + Math.abs(i - 1.5) * 5}" width="14" height="44" rx="7" ${c}/>`).join('')}
      <path d="M-26,0 C-32,-20 -30,-40 -27,-50 L27,-50 C30,-40 32,-20 26,0 Z" ${c}/>
      <path d="M-25,-20 C-44,-28 -54,-44 -46,-52 C-38,-58 -30,-42 -24,-38" ${c}/></g>`;
  }
  if (pose === 'aponta') {
    return `<g><rect x="-20" y="-104" width="15" height="56" rx="7.5" ${c}/>
      <path d="M-28,0 C-34,-20 -32,-46 -22,-56 L24,-56 C34,-46 34,-20 28,0 Z" ${c}/>
      <path d="M-2,-56 v14 M12,-56 v14" ${vinco}/><path d="M-28,-26 C-40,-32 -36,-48 -20,-46" ${c}/></g>`;
  }
  if (pose === 'paz') {
    return `<g><rect x="-20" y="-100" width="15" height="52" rx="7.5" ${c} transform="rotate(-10 -12 -50)"/><rect x="-2" y="-100" width="15" height="52" rx="7.5" ${c} transform="rotate(10 6 -50)"/>
      <path d="M-28,0 C-34,-20 -32,-46 -22,-56 L24,-56 C34,-46 34,-20 28,0 Z" ${c}/><path d="M16,-56 v14" ${vinco}/></g>`;
  }
  if (pose === 'pata') { // pata de urso
    return `<g><ellipse cx="0" cy="-34" rx="38" ry="40" ${c}/>${[-22, -7, 8, 23].map((x) => `<path d="M${x},-72 l-3,-16 l7,12" fill="#f3ead6" stroke="${T}" stroke-width="2.5"/>`).join('')}<ellipse cx="0" cy="-30" rx="16" ry="12" fill="#5a3a26" opacity=".6"/></g>`;
  }
  // punho / segura
  return `<g><path d="M-30,0 C-36,-20 -34,-52 -22,-62 L22,-62 C34,-52 36,-20 30,0 Z" ${c}/>
    <path d="M-15,-62 v16 M0,-63 v16 M15,-62 v16" ${vinco}/>
    <path d="M-31,-28 C-42,-36 -38,-54 -20,-50 C-10,-48 -8,-38 -14,-34" ${c}/></g>`;
}

/** braço articulado preso no ombro. Ângulos em graus: 0 = para baixo,
 *  90 = para a direita da tela, 180 = para cima. Props animáveis: a1 (ombro),
 *  a2 (cotovelo, relativo), am (mão, relativo). objeto: SVG na mão (coords da mão). */
export function braco(palco, pai, { ombro, l1 = 150, l2 = 140, larg = 50, manga = '#333', pele = '#f1d0bb', mangaAnte = 0, pose = 'punho', esq = false, a1 = 0, a2 = 0, am = 0, tamMao = 1, objeto = '', objetoAtras = false, relogio = false } = {}) {
  const a = palco.grupo(pai, { a1, a2, am }, { filtro: 'boil' });
  const [linhaT, linhaP, linhaM, punho] = ['tinta', 'pele', 'manga', 'punho'].map(() => el('path'));
  linhaT.setAttribute('stroke', T); linhaT.setAttribute('stroke-width', larg + 9);
  linhaP.setAttribute('stroke', pele); linhaP.setAttribute('stroke-width', larg);
  linhaM.setAttribute('stroke', manga); linhaM.setAttribute('stroke-width', larg + 4);
  punho.setAttribute('stroke', T); punho.setAttribute('stroke-width', 4);
  for (const p of [linhaT, linhaP, linhaM]) { p.setAttribute('fill', 'none'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); }
  const rel = el('g');
  if (relogio) rel.innerHTML = `<rect x="-${larg / 2 + 4}" y="-14" width="${larg + 8}" height="28" rx="6" fill="#3a2a20" stroke="${T}" stroke-width="3"/><circle r="19" fill="#e9e2cf" stroke="${T}" stroke-width="4"/><path d="M0,0 V-12 M0,0 L9,4" stroke="${T}" stroke-width="3" stroke-linecap="round"/>`;
  const mao = el('g');
  mao.innerHTML = (objetoAtras ? objeto : '') + `<g transform="scale(${esq ? -tamMao : tamMao} ${tamMao})">${maoSVG(pose, pele)}</g>` + (objetoAtras ? '' : objeto);
  [linhaT, linhaP, linhaM, punho, rel, mao].forEach((p) => a.el.appendChild(p));
  const d2 = (ang) => [Math.sin((ang * Math.PI) / 180), Math.cos((ang * Math.PI) / 180)];
  const [ox, oy] = ombro;
  a.aplicaExtra = (e) => {
    const [ux, uy] = d2(e.a1), A = e.a1 + e.a2, [fx, fy] = d2(A);
    const ex = ox + ux * l1, ey = oy + uy * l1, wx = ex + fx * l2, wy = ey + fy * l2;
    const d = `M${ox.toFixed(1)},${oy.toFixed(1)} L${ex.toFixed(1)},${ey.toFixed(1)} L${wx.toFixed(1)},${wy.toFixed(1)}`;
    linhaT.setAttribute('d', d); linhaP.setAttribute('d', d);
    const mx = ex + fx * l2 * mangaAnte, my = ey + fy * l2 * mangaAnte;
    linhaM.setAttribute('d', `M${ox.toFixed(1)},${oy.toFixed(1)} L${ex.toFixed(1)},${ey.toFixed(1)} L${mx.toFixed(1)},${my.toFixed(1)}`);
    const px = -fy * (larg / 2 + 3), py = fx * (larg / 2 + 3);
    punho.setAttribute('d', `M${(mx - px).toFixed(1)},${(my - py).toFixed(1)} L${(mx + px).toFixed(1)},${(my + py).toFixed(1)}`);
    const rx = ex + fx * l2 * 0.86, ry = ey + fy * l2 * 0.86; // logo antes da mão
    rel.setAttribute('transform', `translate(${rx.toFixed(1)} ${ry.toFixed(1)}) rotate(${(-A).toFixed(1)})`);
    mao.setAttribute('transform', `translate(${wx.toFixed(1)} ${wy.toFixed(1)}) rotate(${(180 - A + e.am).toFixed(1)})`);
  };
  return a;
}

/* ---------------- figurantes ----------------
   busto com a cabeça em (0,0), cabeça ~140×168. Tudo opcional. */
const PELES = ['#f1d0bb', '#e8c2a8', '#c98e64', '#a8714a', '#7a4e32', '#f7dcd0', '#d9a882'];
const CABELOS = ['#1d1a18', '#3b2a20', '#6b4a2e', '#a8763e', '#d9c27a', '#8a8a8a', '#5a2a1a'];
const ROUPAS = ['#c0392b', '#2e86ab', '#3d9970', '#f2c14e', '#8e44ad', '#e67e22', '#34495e', '#ecf0f1', '#7f8c8d', '#d35400', '#16a085', '#b03a6a'];
export function sorteiaFigurante(r, extra = {}) {
  const tipos = ['curto', 'curto', 'longo', 'cacheado', 'careca', 'coque', 'franja', 'ondulado'];
  return { pele: PELES[Math.floor(r() * PELES.length)], cabelo: tipos[Math.floor(r() * tipos.length)], corCabelo: CABELOS[Math.floor(r() * CABELOS.length)], roupa: ROUPAS[Math.floor(r() * ROUPAS.length)], larg: 0.9 + r() * 0.25, ...extra };
}
export function figuranteSVG({ pele = '#f1d0bb', cabelo = 'curto', corCabelo = '#3b2a20', roupa = '#2e86ab', larg = 1, expr = 'neutro', costas = false, oculos = false, chapeu = null, corChapeu = '#5a4a3a', gola = null, extra = '', acima = '', base = 330, barba = false, pernas = false, calca = '#2b3a55', sapato = '#1d1a18' }) {
  const c = `stroke="${T}" stroke-width="4" stroke-linejoin="round"`;
  const L = 120 * larg;
  // de pé, corpo inteiro: o tronco continua até a cintura, calça e sapatos (pés em base + 410)
  let baixo = '', cintura = '';
  if (pernas) {
    const M = L * 0.74, y1 = base + 110, y2 = base + 400;
    baixo = `<path d="M${-M},${y1 - 6} L${M},${y1 - 6} L${M + 6},${y2} L10,${y2} L0,${y1 + 70} L-10,${y2} L${-M - 6},${y2} Z" fill="${calca}" ${c}/>
      <ellipse cx="${-M * 0.55}" cy="${y2 + 8}" rx="${M * 0.62}" ry="20" fill="${sapato}" ${c}/><ellipse cx="${M * 0.55}" cy="${y2 + 8}" rx="${M * 0.62}" ry="20" fill="${sapato}" ${c}/>`;
    const lado = `M${-L},${base - 8} C${-L},${base + 50} ${-M},${base + 80} ${-M},${y1} M${M},${y1} C${M},${base + 80} ${L},${base + 50} ${L},${base - 8}`;
    cintura = `<path d="M${-L},${base - 8} C${-L},${base + 50} ${-M},${base + 80} ${-M},${y1} L${M},${y1} C${M},${base + 80} ${L},${base + 50} ${L},${base - 8} Z" fill="${roupa}"/><path d="${lado}" fill="none" ${c}/><path d="M${-M},${y1} H${M}" stroke="${T}" stroke-width="8"/>`;
  }
  const corpo = `<path d="M${-L},${base} C${-L},170 ${-L * 0.75},120 -40,108 L40,108 C${L * 0.75},120 ${L},170 ${L},${base} Z" fill="${roupa}" ${c}/>
    <path d="M-30,60 L-34,112 Q0,140 34,112 L30,60 Z" fill="${pele}" ${c}/>`;
  const atras = { longo: `<path d="M-82,-30 C-96,40 -90,110 -70,150 L70,150 C90,110 96,40 82,-30 Z" fill="${corCabelo}" ${c}/>`, ondulado: `<path d="M-84,-30 C-110,20 -80,60 -100,100 C-90,140 -60,150 -40,140 L40,140 C60,150 90,140 100,100 C80,60 110,20 84,-30 Z" fill="${corCabelo}" ${c}/>` }[cabelo] || '';
  const cabeca = `<ellipse cx="0" cy="0" rx="70" ry="84" fill="${pele}" ${c}/>
    <ellipse cx="-70" cy="6" rx="12" ry="20" fill="${pele}" ${c}/><ellipse cx="70" cy="6" rx="12" ry="20" fill="${pele}" ${c}/>`;
  const frente = {
    curto: `<path d="M-72,-10 C-80,-70 -40,-96 0,-94 C44,-96 80,-70 72,-10 C60,-50 30,-62 0,-58 C-30,-62 -60,-50 -72,-10 Z" fill="${corCabelo}" ${c}/>`,
    longo: `<path d="M-74,10 C-84,-70 -40,-98 0,-96 C44,-98 84,-70 74,10 C66,-40 40,-60 6,-60 C-10,-40 -40,-40 -74,10 Z" fill="${corCabelo}" ${c}/>`,
    ondulado: `<path d="M-76,10 C-86,-72 -40,-100 0,-98 C44,-100 86,-72 76,10 C70,-30 50,-50 40,-36 C30,-50 10,-52 0,-36 C-10,-52 -30,-50 -40,-36 C-50,-50 -70,-30 -76,10 Z" fill="${corCabelo}" ${c}/>`,
    cacheado: `<g fill="${corCabelo}" ${c}>${[[-60, -40], [-40, -70], [-10, -84], [22, -80], [50, -64], [66, -34], [-70, -10], [70, -8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="30"/>`).join('')}</g>`,
    careca: `<path d="M-50,-60 C-30,-74 30,-74 50,-60" fill="none" stroke="#fff" stroke-width="6" opacity=".35"/>`,
    coque: `<circle cx="0" cy="-96" r="30" fill="${corCabelo}" ${c}/><path d="M-72,-10 C-80,-72 -40,-94 0,-92 C44,-94 80,-72 72,-10 C64,-60 30,-70 0,-66 C-30,-70 -64,-60 -72,-10 Z" fill="${corCabelo}" ${c}/>`,
    franja: `<path d="M-74,0 C-84,-72 -40,-98 0,-96 C44,-98 84,-72 74,0 L60,-30 L40,-26 L20,-32 L0,-26 L-20,-32 L-40,-26 L-60,-30 Z" fill="${corCabelo}" ${c}/>`,
  }[cabelo] || '';
  const olhos = expr === 'fecha' || expr === 'canta'
    ? `<path d="M-38,4 q12,8 24,0 M14,4 q12,8 24,0" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>`
    : `<ellipse cx="-26" cy="2" rx="7" ry="9" fill="${T}"/><ellipse cx="26" cy="2" rx="7" ry="9" fill="${T}"/><circle cx="-24" cy="-1" r="2.5" fill="#fff"/><circle cx="28" cy="-1" r="2.5" fill="#fff"/>`;
  const sobr = expr === 'bravo' || expr === 'grita'
    ? `<path d="M-44,-20 L-14,-12 M44,-20 L14,-12" stroke="${T}" stroke-width="6" stroke-linecap="round"/>`
    : `<path d="M-42,-18 q14,-8 28,0 M14,-18 q14,-8 28,0" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>`;
  const boca = {
    neutro: `<path d="M-14,44 q14,6 28,0" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>`,
    sorri: `<path d="M-24,36 q24,26 48,0 Z" fill="#7a2a2a" ${c}/>`,
    grita: `<ellipse cx="0" cy="46" rx="18" ry="22" fill="#5a1a1a" ${c}/>`,
    canta: `<ellipse cx="0" cy="44" rx="12" ry="15" fill="#5a1a1a" ${c}/>`,
    bravo: `<path d="M-16,48 q16,-8 32,0" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>`,
    fecha: `<path d="M-14,44 q14,6 28,0" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>`,
  }[expr] || '';
  const rosto = costas ? '' : `${sobr}${olhos}<path d="M0,6 q-8,18 2,22" fill="none" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/>${boca}
    <ellipse cx="-42" cy="26" rx="12" ry="7" fill="#e88" opacity=".3"/><ellipse cx="42" cy="26" rx="12" ry="7" fill="#e88" opacity=".3"/>
    ${barba ? `<path d="M-56,30 C-50,80 -20,92 0,92 C20,92 50,80 56,30 C40,60 20,64 0,64 C-20,64 -40,60 -56,30 Z" fill="${corCabelo}" ${c}/>` : ''}
    ${oculos ? `<g fill="#ffffff22" ${c}><circle cx="-26" cy="2" r="20"/><circle cx="26" cy="2" r="20"/></g><path d="M-6,2 h12" stroke="${T}" stroke-width="4"/>` : ''}`;
  const nuca = costas ? `<ellipse cx="0" cy="-4" rx="74" ry="88" fill="${cabelo === 'careca' ? pele : corCabelo}" ${c}/>` : '';
  const chap = {
    quepe: `<path d="M-74,-40 C-70,-100 70,-100 74,-40 Z" fill="${corChapeu}" ${c}/><path d="M-80,-40 L86,-40 L60,-26 L-60,-28 Z" fill="${corChapeu}" ${c}/>`,
    ushanka: `<path d="M-84,-30 C-84,-110 84,-110 84,-30 L90,40 L64,40 L62,-20 L-62,-20 L-64,40 L-90,40 Z" fill="#6a5a48" ${c}/><path d="M-80,-40 C-40,-60 40,-60 80,-40" fill="none" stroke="#9a8a74" stroke-width="10"/><path d="M-12,-84 l12,-10 l12,10 l-12,10 Z" fill="#d62828" ${c}/>`,
    bone: `<path d="M-72,-30 C-74,-100 74,-100 72,-30 Z" fill="${corChapeu}" ${c}/><path d="M-72,-34 L110,-34 L100,-20 L-70,-22 Z" fill="${corChapeu}" ${c}/>`,
    capuz: `<path d="M-96,60 C-110,-60 -60,-118 0,-118 C60,-118 110,-60 96,60 L74,60 C80,-40 50,-84 0,-84 C-50,-84 -80,-40 -74,60 Z" fill="${corChapeu}" ${c}/>`,
  }[chapeu] || '';
  const golaS = { gravata: `<path d="M-8,112 L8,112 L14,200 L0,216 L-14,200 Z" fill="#8b1e2d" ${c}/>`, laco: `<path d="M0,116 L-26,104 L-26,130 Z M0,116 L26,104 L26,130 Z" fill="${T}"/><path d="M0,116 L-10,170 M0,116 L10,170" stroke="${T}" stroke-width="4"/>`, braçadeira: '' }[gola] || '';
  return `<g>${baixo}${atras}${corpo}${cintura}${golaS}${extra}${cabeca}${nuca}${rosto}${frente}${chap}${acima}</g>`;
}

/** figurante como ator (filtro, posição, escala). Âncora na base do corpo. */
export function figurante(palco, camada, props, opcoes = {}) {
  const a = palco.grupo(camada, props, { filtro: 'boil', conteudo: figuranteSVG(opcoes) });
  const { bracos, pele = '#f1d0bb', roupa = '#2e86ab', larg = 1, fase = 0, periodo = 0.6, objeto = '' } = opcoes;
  if (bracos) {
    const ox = 88 * larg, br = (lado, o) => braco(palco, a, { ombro: [lado * ox, 150], l1: 95, l2: 88, larg: 38, manga: roupa, pele, tamMao: 0.72, mangaAnte: 0.2, esq: lado < 0, ...o });
    if (bracos === 'cima') { // torcendo: dois punhos para o alto
      a.bracos = [br(-1, { a1: -155, a2: -15 }), br(1, { a1: 155, a2: 15 })];
      a.bracos[0].onda('a1', 14, periodo, { fase }); a.bracos[1].onda('a1', 14, periodo, { fase: fase + 1.5 });
    } else if (bracos === 'um') { // um punho para o alto, o outro com objeto na frente
      a.bracos = [br(-1, { a1: 20, a2: 110, objeto }), br(1, { a1: 160, a2: 10 })];
      a.bracos[1].onda('a1', 12, periodo, { fase });
    } else if (bracos === 'segura') { // segurando algo na frente do peito
      a.bracos = [br(-1, { a1: 15, a2: 105, objeto }), br(1, { a1: -12, a2: -40 })];
    } else if (bracos === 'danca') {
      a.bracos = [br(-1, { a1: -120, a2: -40 }), br(1, { a1: 140, a2: 30, objeto })];
      a.bracos[0].onda('a1', 30, periodo * 2, { fase }); a.bracos[1].onda('a1', 25, periodo * 2, { fase: fase + 2 });
    }
  }
  return a;
}

/** multidão determinística: lista de [x, y, escala]; volta os atores */
export function multidao(palco, camada, posicoes, { semente = 1, extra = {}, balanca = 0, periodo = 0.6 } = {}) {
  const r = sorteio(semente);
  return posicoes.map(([x, y, s], i) => {
    const op = sorteiaFigurante(r, typeof extra === 'function' ? extra(r, i) : extra);
    const a = figurante(palco, camada, { x, y, s }, { fase: r() * 6, periodo, ...op });
    if (balanca) a.onda('y', balanca, periodo, { fase: r() * 6 });
    return a;
  });
}

/* ---------------- relógios, celular, balões ---------------- */
/** relógio de parede ou de bolso. Prop "min": minutos desde 0h (19:58 = 1198) */
export function relogio(palco, camada, props, { r = 120, aro = '#7a4a2a', fundo = '#f6efdc', bolso = false } = {}) {
  const a = palco.grupo(camada, { min: 1198, ...props }, { filtro: 'boil' });
  const marcas = Array.from({ length: 12 }, (_, i) => { const g = (i * 30 * Math.PI) / 180, r1 = r * (i % 3 ? 0.84 : 0.74); return `<path d="M${(Math.sin(g) * r1).toFixed(1)},${(-Math.cos(g) * r1).toFixed(1)} L${(Math.sin(g) * r * 0.92).toFixed(1)},${(-Math.cos(g) * r * 0.92).toFixed(1)}" stroke="${T}" stroke-width="${i % 3 ? 4 : 8}" stroke-linecap="round"/>`; }).join('');
  a.el.innerHTML = `${bolso ? `<path d="M0,${-r - 10} C-20,${-r - 80} 60,${-r - 120} 140,${-r - 200}" fill="none" stroke="#c9a35a" stroke-width="8" stroke-dasharray="14 6"/><rect x="-18" y="${-r - 34}" width="36" height="30" rx="8" fill="#c9a35a" stroke="${T}" stroke-width="4"/>` : ''}
    <circle r="${r + 14}" fill="${aro}" stroke="${T}" stroke-width="5"/><circle r="${r}" fill="${fundo}" stroke="${T}" stroke-width="4"/>${marcas}
    <g class="ph"><path d="M0,12 L0,${-r * 0.5}" stroke="${T}" stroke-width="12" stroke-linecap="round"/></g>
    <g class="pm"><path d="M0,16 L0,${-r * 0.8}" stroke="${T}" stroke-width="7" stroke-linecap="round"/></g>
    <g class="ps"><path d="M0,24 L0,${-r * 0.86}" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/></g><circle r="9" fill="${T}"/>`;
  const [ph, pm, ps] = ['.ph', '.pm', '.ps'].map((s) => a.el.querySelector(s));
  const base = a.aplicaExtra;
  a.aplicaExtra = (e, t) => {
    ph.setAttribute('transform', `rotate(${((e.min / 60) % 12) * 30})`);
    pm.setAttribute('transform', `rotate(${(e.min % 60) * 6})`);
    ps.setAttribute('transform', `rotate(${Math.floor(t * 1) * 6})`); // ponteiro de segundos anda de 1 em 1
    if (base) base(e, t);
  };
  return a;
}

/** celular com tela de bloqueio. notifs: ['Júlia curtiu sua foto', ...]. Âncora no centro. */
export function celular(palco, camada, props, { notifs = [], hora = '19:58', data = 'quarta-feira, 9 de dezembro' } = {}) {
  const a = palco.grupo(camada, props, { filtro: 'boil' });
  a.el.innerHTML = `<rect x="-170" y="-330" width="340" height="660" rx="44" fill="#1b1b1f" stroke="${T}" stroke-width="6"/>
    <rect x="-152" y="-306" width="304" height="612" rx="30" fill="#2b3a67"/>
    <rect x="-152" y="-306" width="304" height="612" rx="30" fill="url(#hachTinta)" opacity=".25"/>
    <rect x="-40" y="-296" width="80" height="18" rx="9" fill="#111"/>
    <text y="-150" text-anchor="middle" font-family="${FONTE}" font-size="110" fill="#fff">${hora}</text>
    <text y="-100" text-anchor="middle" font-family="${FONTE}" font-size="28" fill="#dfe6ff">${data}</text>`;
  // as notificações só aparecem dentro da tela (entram deslizando pela borda)
  const cid = `celTela${++celular.n}`;
  a.el.insertAdjacentHTML('beforeend', `<clipPath id="${cid}"><rect x="-152" y="-306" width="304" height="612" rx="30"/></clipPath>`);
  const tela = palco.grupo(a, {});
  tela.el.setAttribute('clip-path', `url(#${cid})`);
  a.notifs = notifs.map((txt, i) => {
    const n = palco.grupo(tela, { y: -30 + i * 96, o: 0 });
    n.el.innerHTML = `<rect x="-140" y="-38" width="280" height="80" rx="18" fill="#f4f1ea" stroke="${T}" stroke-width="3"/>
      <path d="M-104,8 C-122,-6 -116,-24 -104,-14 C-92,-24 -86,-6 -104,8 Z" fill="#e0245e"/>
      <text x="-78" y="-6" font-family="${FONTE}" font-size="22" fill="${T}">${txt.split('|')[0]}</text>
      <text x="-78" y="20" font-family="${FONTE}" font-size="18" fill="#666">${txt.split('|')[1] || 'agora'}</text>`;
    return n;
  });
  return a;
}
celular.n = 0;

/** balão de fala. Âncora na ponta da cauda. */
export function balao(palco, camada, texto, props, { tam = 64, cauda = [-60, 90], larg } = {}) {
  const w = larg || texto.length * tam * 0.52 + 70, h = tam * 1.7;
  const [cx, cy] = [-cauda[0], -cauda[1]];
  const a = palco.grupo(camada, { o: 0, ...props }, { filtro: 'boil' });
  a.el.innerHTML = `<g stroke="${T}" stroke-width="5" stroke-linejoin="round">
    <path d="M${cx - 30},${cy + h / 2 - 10} L0,0 L${cx + 20},${cy + h / 2 - 4} Z" fill="#fff"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" fill="#fff"/>
    <path d="M${cx - 26},${cy + h / 2 - 8} L${cx + 16},${cy + h / 2 - 6}" stroke="#fff" stroke-width="10"/></g>
    <text x="${cx}" y="${cy + tam * 0.34}" text-anchor="middle" font-family="${FONTE}" font-size="${tam}" fill="${T}">${texto}</text>`;
  return a;
}

/** "!" de susto com tracinhos */
export function susto(palco, camada, props) {
  const a = palco.grupo(camada, { o: 0, ...props }, { filtro: 'boil' });
  a.el.innerHTML = `<g stroke="${T}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M-14,-90 L14,-90 L8,-14 L-8,-14 Z" fill="#e63946"/><circle cy="12" r="13" fill="#e63946"/>
    <path d="M-50,-90 l-22,-22 M50,-90 l22,-22 M-60,-40 h-30 M60,-40 h30" fill="none"/></g>`;
  return a;
}

/** legenda do local, num canto, no desenho das faixas */
export function legenda(palco, camada, texto, t, dur, som) {
  const f = palco.faixa(texto, camada, { x: 60, y: 90, o: 0 }, { tam: 56, cor: COR.papel, giro: -3 });
  f.base.x = 60 + f.largura / 2;
  f.estala(t, 0.4).vai(t + dur - 0.3, 0.3, { o: 0 }, 'linear');
  if (som) som.efeito('papel', t, { vol: 0.4, dur: 0.25 });
  return f;
}

/** fumaça subindo (cigarro, churrasco, incenso): fiapos com física fixa */
export function fumaca(palco, camada, x, y, { n = 6, cor = '#ddd', alt = 260, semente = 3 } = {}) {
  const a = palco.grupo(camada, {});
  const r = sorteio(semente);
  const ps = Array.from({ length: n }, () => {
    const c = el('circle');
    c.setAttribute('fill', cor); c.setAttribute('stroke', T); c.setAttribute('stroke-width', '2');
    a.el.appendChild(c);
    return { c, f: r() * 6, p: r(), v: 0.25 + r() * 0.15 };
  });
  a.aplicaExtra = (e, t) => ps.forEach((q) => {
    const k = (q.p + t * q.v) % 1;
    q.c.setAttribute('cx', (x + Math.sin(k * 7 + q.f) * 24 * k).toFixed(1));
    q.c.setAttribute('cy', (y - k * alt).toFixed(1));
    q.c.setAttribute('r', (6 + k * 26).toFixed(1));
    q.c.setAttribute('opacity', ((1 - k) * 0.55).toFixed(2));
  });
  return a;
}

/* ---------------- câmera de cada cena ----------------
   tudo de um local vai dentro de um "quadro"; foca() aproxima num ponto
   sem mexer na câmera global (que as transições usam) */
export function quadro(palco, cena) {
  const q = palco.grupo(cena, { x: W / 2, y: 540 }, { ancora: [W / 2, 540] });
  const alvo = (px, py, k) => ({ s: k, x: W / 2 - k * (px - W / 2), y: 540 - k * (py - 540) });
  q.foca = (t, dur, px, py, k = 1, f = 'suave') => q.vai(t, dur, alvo(px, py, k), f);
  q.corta = (t, px, py, k = 1) => q.poe(t, alvo(px, py, k));
  /** onde um ponto do quadro aparece na tela no instante t */
  q.naTela = (t, px, py) => { const e = q.estado(t); return { x: e.x + e.s * (px - W / 2), y: e.y + e.s * (py - 540) }; };
  /** plano padrão de um lugar: abre largo passeando devagar, aproxima no herói
   *  em tClose (s) e segue chegando de leve; na hora, começa em "hora" */
  q.planos = ({ a0, a1, h0 }, { largo = [960, 540, 1], passeio, close, tClose = 2.4, hora }) => {
    tClose = Math.min(tClose, (a1 - a0) * 0.3); // o close chega cedo: cenas curtas não enrolam
    q.corta(a0 - 0.3, ...largo);
    if (passeio) q.foca(a0, tClose, ...passeio, 'linear');
    q.foca(a0 + tClose, 0.7, ...close, 'suave');
    q.foca(a0 + tClose + 0.7, a1 - a0 - tClose - 0.7, close[0], close[1], close[2] * 1.06, 'linear');
    if (hora) q.corta(h0 - 0.25, ...hora);
  };
  return q;
}

/** reação de susto: "!" na cabeça, pulinho e amassada */
export function reage(palco, camada, quem, t, { x, y, som, forte = false, s = 1, pulo = 50 } = {}) {
  susto(palco, camada, { x, y, s: (forte ? 1.3 : 1) * s }).estala(t, 0.3);
  const y0 = quem.base.y;
  quem.vai(t, 0.12, { y: y0 - pulo }, 'sai').vai(t + 0.12, 0.35, { y: y0 }, 'quica');
  (quem.figura || quem).amassa(t, 0.16, 0.45);
  if (som) { som.efeito('pop', t, { tom: 1.5, vol: 0.8 }); if (forte) som.efeito('impacto', t, { vol: 0.4 }); }
}

/** carimbo "19:58" que estala na tela */
export function carimbo(palco, camada, t, props = {}, txt = '19:58') {
  const c = palco.faixa(txt, camada, { o: 0, ...props }, { tam: 96, cor: COR.vermelho, giro: -6 });
  c.estala(t, 0.35);
  return c;
}

/** bandeira tremulando num mastro. Âncora no pé do mastro. */
export function bandeira(palco, camada, props, { cor = '#c81d25', alt = 420, larg = 230, fase = 0, estrela = true, texto = '' } = {}) {
  const a = palco.grupo(camada, props, { filtro: 'boil' });
  const pano = el('path'); pano.setAttribute('fill', cor); pano.setAttribute('stroke', T); pano.setAttribute('stroke-width', 4); pano.setAttribute('stroke-linejoin', 'round');
  const est = el('path'); est.setAttribute('fill', '#f2c14e'); est.setAttribute('stroke', T); est.setAttribute('stroke-width', 2.5);
  a.el.innerHTML = `<path d="M0,0 V${-alt - 20}" stroke="${T}" stroke-width="14" stroke-linecap="round"/><path d="M0,0 V${-alt - 20}" stroke="#8a5a32" stroke-width="7" stroke-linecap="round"/><circle cy="${-alt - 26}" r="10" fill="#f2c14e" stroke="${T}" stroke-width="3"/>`;
  a.el.appendChild(pano); if (estrela) a.el.appendChild(est);
  let txt = null;
  if (texto) { txt = el('text'); txt.setAttribute('font-family', FONTE); txt.setAttribute('font-size', Math.round(larg * 0.3)); txt.setAttribute('text-anchor', 'middle'); txt.setAttribute('fill', '#fbf3df'); txt.setAttribute('stroke', T); txt.setAttribute('stroke-width', 2); txt.textContent = texto; a.el.appendChild(txt); }
  const h = larg * 0.62, y0 = -alt;
  a.aplicaExtra = (e, t) => {
    const n = 8, top = [], bot = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = u * larg, dy = Math.sin(t * 7 + fase - u * 4) * 16 * u;
      top.push(`${x.toFixed(1)},${(y0 + dy).toFixed(1)}`); bot.unshift(`${x.toFixed(1)},${(y0 + h + dy * 1.1).toFixed(1)}`);
    }
    pano.setAttribute('d', `M${top.join(' L')} L${bot.join(' L')} Z`);
    const ux = 0.25, dy = Math.sin(t * 7 + fase - ux * 4) * 16 * ux, cx = larg * ux, cy = y0 + h * 0.3 + dy;
    if (txt) { const u2 = estrela ? 0.62 : 0.5, d2 = Math.sin(t * 7 + fase - u2 * 4) * 16 * u2; txt.setAttribute('x', (larg * u2).toFixed(1)); txt.setAttribute('y', (y0 + h * 0.62 + d2).toFixed(1)); txt.setAttribute('transform', `rotate(${(Math.cos(t * 7 + fase - u2 * 4) * -8).toFixed(1)} ${(larg * u2).toFixed(1)} ${(y0 + h * 0.5 + d2).toFixed(1)})`); }
    est.setAttribute('d', Array.from({ length: 10 }, (_, k) => { const g = (k * 36 - 90) * Math.PI / 180, rr = k % 2 ? 9 : 22; return `${k ? 'L' : 'M'}${(cx + Math.cos(g) * rr).toFixed(1)},${(cy + Math.sin(g) * rr).toFixed(1)}`; }).join(' ') + 'Z');
  };
  return a;
}

/* ---------------- objetos de mão (coordenadas da mão: pulso em 0,0, dedos para −y) ---------------- */
export const OBJ = {
  copo: (cor = '#f2c14e') => `<g transform="translate(0 -40)" stroke="${T}" stroke-width="4" stroke-linejoin="round"><path d="M-26,-60 L-20,40 L20,40 L26,-60 Z" fill="#e9f3f5" opacity=".9"/><path d="M-24,-30 L-20,38 L20,38 L24,-30 Z" fill="${cor}"/><path d="M-14,-50 V20" stroke="#fff" stroke-width="5" opacity=".6"/></g>`,
  taca: (cor = '#e0245e') => `<g transform="translate(0 -30)" stroke="${T}" stroke-width="4" stroke-linejoin="round"><path d="M-30,-90 Q-30,-30 0,-26 Q30,-30 30,-90 Z" fill="#e9f3f5" opacity=".9"/><path d="M-27,-66 Q-26,-30 0,-28 Q26,-30 27,-66 Z" fill="${cor}"/><path d="M0,-26 V20 M-22,22 H22" fill="none" stroke-width="6"/></g>`,
  cigarro: `<g transform="translate(-26 -58) rotate(-70)"><rect x="-6" y="-60" width="12" height="70" rx="3" fill="#f6f1e4" stroke="${T}" stroke-width="3"/><rect x="-6" y="-10" width="12" height="20" fill="#d9a35a" stroke="${T}" stroke-width="3"/><circle cy="-62" r="7" fill="#ff7a2a"/></g>`,
  carta: `<g transform="translate(0 -96) rotate(-6)"><rect x="-34" y="-48" width="68" height="96" rx="8" fill="#f6f1e4" stroke="${T}" stroke-width="3"/><rect x="-27" y="-41" width="54" height="82" rx="5" fill="#b3262e"/></g>`,
  // leque de cartas de Magic: borda preta, moldura na cor do mana, arte, caixa de texto
  lequeMagic: `<g transform="translate(0 -84)">${['#f3ead0', '#2e86ab', '#3a3a3a', '#c0392b', '#3d9970'].map((cor, k) => `<g transform="rotate(${-30 + k * 15} 0 40)"><rect x="-30" y="-50" width="60" height="86" rx="5" fill="#141210" stroke="${T}" stroke-width="3"/><rect x="-25" y="-45" width="50" height="76" rx="3" fill="${cor}" stroke="none"/><rect x="-21" y="-42" width="42" height="7" rx="2" fill="#efe6d2" stroke="none"/><rect x="-21" y="-33" width="42" height="28" fill="${['#9fc5e8', '#6a8caf', '#7d6a8c', '#e8a05a', '#88b07a'][k]}" stroke="#141210" stroke-width="1.5"/><path d="M-21,-12 L-10,-22 L-2,-14 L8,-26 L21,-12 Z" fill="#00000033" stroke="none"/><rect x="-21" y="-2" width="42" height="5" rx="1" fill="#efe6d2" stroke="none"/><rect x="-21" y="5" width="42" height="22" fill="#efe6d2" stroke="none"/><path d="M-17,10 H15 M-17,16 H12 M-17,22 H14" stroke="#8a8070" stroke-width="1.5"/><circle cx="16" cy="-38.5" r="2.6" fill="${cor === '#f3ead0' ? '#e8d9a0' : cor}" stroke="#141210" stroke-width="1"/></g>`).join('')}</g>`,
  // verso de carta de Magic (para quem segura de costas para a câmera)
  versoMagic: `<g transform="translate(0 -84)">${[-30, -15, 0, 15, 30].map((g) => `<g transform="rotate(${g} 0 40)"><rect x="-30" y="-50" width="60" height="86" rx="5" fill="#141210" stroke="${T}" stroke-width="3"/><rect x="-25" y="-45" width="50" height="76" rx="3" fill="#6b4226" stroke="none"/><ellipse cx="0" cy="-7" rx="18" ry="28" fill="#2c4a7a" stroke="#c9a35a" stroke-width="2"/><path d="M-8,-20 C4,-12 -6,0 6,8" stroke="#e8a05a" stroke-width="2.5" fill="none"/></g>`).join('')}</g>`,
  leque: `<g transform="translate(0 -84)">${[-30, -15, 0, 15, 30].map((g) => `<g transform="rotate(${g} 0 40)"><rect x="-30" y="-50" width="60" height="86" rx="7" fill="#fbfaf6" stroke="${T}" stroke-width="3"/><text x="-14" y="-24" font-family="${FONTE}" font-size="20" text-anchor="middle" fill="${g % 30 ? '#c81d25' : T}">${'AKQJ7'[(g + 30) / 15]}</text></g>`).join('')}</g>`,
  celular: `<g transform="translate(0 -70) rotate(4)"><rect x="-34" y="-62" width="68" height="124" rx="12" fill="#1b1b1f" stroke="${T}" stroke-width="4"/><rect x="-28" y="-54" width="56" height="106" rx="7" fill="#5b7bd5"/></g>`,
  // megafone: cabo na mão, boca do lado do rosto (+x), corneta para fora (−x)
  megafone: `<g transform="translate(0 -46)" stroke="${T}" stroke-width="4" stroke-linejoin="round"><path d="M-8,-10 L-8,20 L8,20 L8,-10 Z" fill="#3a3530"/><path d="M40,-38 L20,-38 L-60,-78 L-60,26 L20,-14 L40,-14 Z" fill="#f2f0ea"/><path d="M-60,-78 L-60,26" stroke-width="7"/><path d="M-60,-74 Q-74,-26 -60,22" fill="#c81d25"/><rect x="38" y="-40" width="16" height="28" rx="4" fill="#3a3530"/></g>`,
  livro: `<g transform="translate(0 -58)" stroke="${T}" stroke-width="4" stroke-linejoin="round"><path d="M0,-40 L-70,-52 L-70,40 L0,52 Z" fill="#7a2233"/><path d="M0,-40 L70,-52 L70,40 L0,52 Z" fill="#7a2233"/><path d="M0,-34 L-60,-44 L-60,34 L0,44 Z M0,-34 L60,-44 L60,34 L0,44 Z" fill="#f6efdc"/><path d="M-50,-26 L-10,-20 M-50,-10 L-10,-4 M-50,6 L-10,12 M10,-20 L50,-26 M10,-4 L50,-10" stroke-width="2" opacity=".5"/></g>`,
};

/* ---------------- urso ---------------- */
/** urso grande em pé. Cabeça em (0,-300), pés em y≈330. Braços à parte (braco + pata). */
export function ursoSVG({ cor = '#7a4a2a', claro = '#b98a5e', expr = 'calmo', regata = false, pes = true } = {}) {
  const c = `stroke="${T}" stroke-width="5" stroke-linejoin="round"`;
  return `<g>
    ${pes ? `<ellipse cx="-90" cy="300" rx="70" ry="50" fill="${cor}" ${c}/><ellipse cx="90" cy="300" rx="70" ry="50" fill="${cor}" ${c}/>` : ''}
    <path d="M-190,60 C-210,-120 -130,-200 0,-200 C130,-200 210,-120 190,60 C180,220 120,300 0,300 C-120,300 -180,220 -190,60 Z" fill="${cor}" ${c}/>
    <ellipse cx="0" cy="80" rx="120" ry="160" fill="${claro}" ${c}/>
    ${regata ? `<path d="M-150,-120 C-150,40 -130,180 -110,220 L110,220 C130,180 150,40 150,-120 L90,-150 C70,-90 -70,-90 -90,-150 Z" fill="#c81d25" ${c}/>` : ''}
    <circle cx="-110" cy="-400" r="46" fill="${cor}" ${c}/><circle cx="110" cy="-400" r="46" fill="${cor}" ${c}/>
    <circle cx="-110" cy="-400" r="22" fill="${claro}"/><circle cx="110" cy="-400" r="22" fill="${claro}"/>
    <ellipse cx="0" cy="-300" rx="150" ry="132" fill="${cor}" ${c}/>
    <ellipse cx="0" cy="-250" rx="66" ry="52" fill="${claro}" ${c}/>
    <ellipse cx="0" cy="-276" rx="26" ry="18" fill="${T}"/>
    <path d="M0,-258 V-238 M-22,-226 Q0,-212 22,-226" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>
    ${expr === 'bravo'
      ? `<path d="M-84,-350 L-36,-330 M84,-350 L36,-330" stroke="${T}" stroke-width="9" stroke-linecap="round"/><ellipse cx="-56" cy="-318" rx="11" ry="13" fill="${T}"/><ellipse cx="56" cy="-318" rx="11" ry="13" fill="${T}"/>`
      : `<ellipse cx="-56" cy="-322" rx="11" ry="14" fill="${T}"/><ellipse cx="56" cy="-322" rx="11" ry="14" fill="${T}"/><circle cx="-53" cy="-326" r="4" fill="#fff"/><circle cx="59" cy="-326" r="4" fill="#fff"/>`}
  </g>`;
}

/* ---------------- corredor ----------------
   caricatura correndo para a direita: pernas em roda (desenho animado),
   braços bombando, balanço e poeira. Âncora no quadril (300, 700 do desenho). */
export function corredor(palco, camada, id, props, { calca = '#2b3a55', sapato = '#222', vel = 1, fase = 0, objeto = '', objetoEsq = '', manga, pele, ombros = [[150, 560], [450, 560]], urso = false } = {}) {
  const g = palco.grupo(camada, { r: 6, ...props }, { ancora: [300, 700] });
  const pernas = palco.grupo(g, { x: 300, y: 720 }, { filtro: 'boil' });
  const raio = urso ? 190 : 270;
  pernas.el.innerHTML = `<circle r="${raio}" fill="none" stroke="#fff" stroke-width="40" opacity=".25"/><circle r="${raio}" fill="none" stroke="${T}" stroke-width="3" stroke-dasharray="30 26" opacity=".35"/>` +
    [0, 90, 180, 270].map((ang, k) => `<g class="perna" transform="rotate(${ang})" opacity="${k < 2 ? 1 : 0.55}"><path d="M0,0 L0,${raio - 30}" stroke="${T}" stroke-width="${urso ? 86 : 74}" stroke-linecap="round"/><path d="M0,0 L0,${raio - 30}" stroke="${calca}" stroke-width="${urso ? 76 : 62}" stroke-linecap="round"/><ellipse cx="22" cy="${raio - 18}" rx="${urso ? 56 : 50}" ry="26" fill="${sapato}" stroke="${T}" stroke-width="4"/></g>`).join('');
  pernas.aplicaExtra = (e, t) => pernas.set('transform', `translate(300 720) rotate(${((t * 900 * vel + fase * 57) % 360).toFixed(1)})`);
  // quadril com a calça, ligando o busto às pernas
  palco.grupo(g, {}, { filtro: 'boil', conteudo: `<path d="M150,640 L450,640 L440,760 C380,800 220,800 160,760 Z" fill="${calca}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` });
  let corpo;
  if (urso) corpo = palco.grupo(g, { x: 300, y: 420, s: 0.8 }, { filtro: 'boil', conteudo: ursoSVG({ expr: 'bravo' }) });
  else corpo = palco.personagem(id, g, { x: 300, y: 350 }, { cenario: false, moldura: null, faixa: false });
  g.figura = corpo.figura || corpo;
  const p = (s) => ({ pele: pele || PELE[id] || '#7a4a2a', manga: manga || ROUPA[id] || '#7a4a2a', ...s });
  const T0 = 0.32 / vel;
  const bE = braco(palco, g, p({ ombro: ombros[0], a1: 20, a2: 100, pose: urso ? 'pata' : 'punho', esq: true, objeto: objetoEsq, mangaAnte: urso ? 1 : 0.15, l1: 130, l2: 120, larg: urso ? 70 : 50 }));
  const bD = braco(palco, g, p({ ombro: ombros[1], a1: -20, a2: -100, pose: urso ? 'pata' : 'punho', objeto, mangaAnte: urso ? 1 : 0.15, l1: 130, l2: 120, larg: urso ? 70 : 50 }));
  bE.onda('a1', 45, T0, { fase }); bD.onda('a1', 45, T0, { fase: fase + Math.PI });
  g.onda('y', 14, T0 / 2, { fase });
  // poeira saindo dos pés
  const po = palco.grupo(g, {});
  const nuvens = Array.from({ length: 5 }, () => { const c = el('circle'); c.setAttribute('fill', '#d8cbb0'); c.setAttribute('stroke', T); c.setAttribute('stroke-width', 3); po.el.appendChild(c); return c; });
  po.aplicaExtra = (e, t) => nuvens.forEach((c, k) => {
    const u = ((t * 2.2 * vel + k / 5 + fase) % 1);
    c.setAttribute('cx', (240 - u * 380).toFixed(1)); c.setAttribute('cy', (980 - u * 50).toFixed(1));
    c.setAttribute('r', (16 + u * 40).toFixed(1)); c.setAttribute('opacity', (0.8 * (1 - u)).toFixed(2));
  });
  g.el.insertBefore(po.el, g.el.firstChild);
  g.bracos = [bE, bD];
  return g;
}

/* ---------------- inserto: close no relógio ----------------
   tela cheia por cima do local, entre t0 e t1: fundo de raios na cor
   do lugar e o aparelho grande. tipo: pulso | bolso | parede | celular */
export function insercao(palco, cena, t0, t1, { tipo = 'pulso', cor = '#2b3a67', pele = '#f1d0bb', manga = '#333', notifs = [], som } = {}) {
  const g = palco.grupo(cena, { o: 0 });
  g.poe(t0, { o: 1 }).poe(t1, { o: 0 });
  const raios = Array.from({ length: 24 }, (_, k) => { const a = (k * 15) * Math.PI / 180, b = (k * 15 + 7) * Math.PI / 180; return `<path d="M960,540 L${(960 + Math.cos(a) * 2400).toFixed(0)},${(540 + Math.sin(a) * 2400).toFixed(0)} L${(960 + Math.cos(b) * 2400).toFixed(0)},${(540 + Math.sin(b) * 2400).toFixed(0)} Z" fill="#fff" opacity=".07"/>`; }).join('');
  palco.grupo(g, {}, { conteudo: `<rect x="-200" y="-200" width="${W + 400}" height="1480" fill="${cor}"/>${raios}<rect x="-200" y="-200" width="${W + 400}" height="1480" fill="url(#vinheta)"/>` })
    .aplicaExtra = function (e, t) { this.set('transform', `rotate(${((t - t0) * 8).toFixed(2)} 960 540)`); };
  const zoom = palco.grupo(g, { x: 960, y: 540, s: 0.85 }, { ancora: [960, 540] });
  zoom.vai(t0, Math.min(1.2, t1 - t0), { s: 1.05 }, 'sai');
  const c = `stroke="${T}" stroke-width="7" stroke-linejoin="round"`;
  let rel = null, cel = null;
  if (tipo === 'pulso') {
    // braço deslocado para o relógio cair no centro da tela
    palco.grupo(zoom, { x: -290, y: 278 }, { filtro: 'boil', conteudo: `
      <path d="M-100,1300 L560,640 L860,940 L200,1600 Z" fill="${manga}" ${c}/>
      <path d="M560,640 L1240,-40 L1540,260 L860,940 Z" fill="${pele}" ${c}/>
      <path d="M560,640 L860,940" stroke="${T}" stroke-width="10"/>
      <path d="M1240,-40 C1300,-160 1500,-120 1560,40 C1600,160 1560,240 1540,260 Z" fill="${pele}" ${c}/>
      <path d="M1020,168 L1156,32 L1480,356 L1344,492 Z" fill="#3a2a20" ${c}/>` });
    // o braço vai da borda x+y=1200 até x+y=1800: o relógio fica no meio (x+y=1500), perto da mão, sobre a pulseira
    rel = relogio(palco, zoom, { x: 960, y: 540, r: -45 }, { r: 172, aro: '#c9c3b5', fundo: '#f6efdc' });
  } else if (tipo === 'bolso') {
    palco.grupo(zoom, {}, { filtro: 'boil', conteudo: `
      <path d="M760,1300 C760,1000 800,860 900,820 L1100,820 C1200,860 1240,1000 1240,1300 Z" fill="${pele}" ${c}/>
      <path d="M820,840 C780,760 820,700 880,720 M1180,840 C1220,760 1180,700 1120,720" fill="${pele}" ${c}/>
      <path d="M700,1300 L700,1180 C760,1140 1240,1140 1300,1180 L1300,1300 Z" fill="${manga}" ${c}/>` });
    rel = relogio(palco, zoom, { x: 980, y: 520 }, { r: 250, aro: '#c9a35a', fundo: '#f6efdc', bolso: true });
    palco.grupo(zoom, {}, { filtro: 'boil', conteudo: `<path d="M820,800 C800,740 860,720 900,760 M1160,800 C1180,740 1120,720 1080,760" fill="${pele}" ${c}/>` });
  } else if (tipo === 'parede') {
    rel = relogio(palco, zoom, { x: 960, y: 540 }, { r: 360, aro: '#7a4a2a' });
  } else if (tipo === 'celular') {
    palco.grupo(zoom, {}, { filtro: 'boil', conteudo: `<path d="M600,1300 C620,1060 700,960 780,900 L1180,900 C1240,960 1300,1060 1320,1300 Z" fill="${pele}" ${c}/>
      <path d="M560,1300 L580,1220 C700,1180 1220,1180 1340,1220 L1360,1300 Z" fill="${manga}" ${c}/>` });
    cel = celular(palco, zoom, { x: 960, y: 520, s: 1.35 }, { notifs, hora: '19:58', data: 'dia da premiação' });
    palco.grupo(zoom, {}, { filtro: 'boil', conteudo: `<path d="M700,980 C640,900 660,820 720,800 C760,790 780,840 770,900 Z M1220,980 C1280,900 1260,820 1200,800 C1160,790 1140,840 1150,900 Z" fill="${pele}" ${c}/>` });
  }
  if (som) { som.efeito('pop', t0, { tom: 0.8, vol: 0.6 }); for (let k = 0; t0 + 0.3 + k * 0.6 < t1; k++) som.efeito('tique', t0 + 0.3 + k * 0.6, { tom: 1.2, vol: 0.9 }); }
  return { g, zoom, rel, cel };
}

export { ruido, W };
