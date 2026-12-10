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
import { braco, corpo, corredor, balao, figuranteSVG, multidao, bandeira, quadro, OBJ, PELE, ROUPA } from '../kit.js';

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
  // Theo corre até a porta e entra
  const theo = corre(palco, q, 'theo', -260, 770, 0.38, { calca: '#2b2b33', fase: 1, objeto: OBJ.cigarro });
  const tPorta = t0 + 1.7;
  theo.poe(t0, { o: 1 }).vai(t0, tPorta - t0, { x: 660 }, 'linear').vai(tPorta - 0.15, 0.15, { o: 0, s: 0.3 }, 'linear');
  som.efeito('chicote', tPorta - 0.1, { vol: 0.35, dur: 0.3, tom: 1.4 });
  // avião na pista, com o Theo na janela
  const aviao = palco.grupo(q, { x: 1250, y: 860, s: 0.85 }, { ancora: [0, 0] });
  palco.grupo(aviao, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <path d="M-420,-150 L-340,-150 L-240,-60 L-380,-60 Z" fill="#2e86ab"/>
    <path d="M-400,-60 C-400,-120 -300,-130 -200,-130 L260,-130 C360,-130 430,-90 440,-40 C430,10 380,20 300,20 L-330,20 C-390,20 -400,-10 -400,-60 Z" fill="#f6f6f2"/>
    <path d="M-400,-40 H420" stroke="#2e86ab" stroke-width="16"/>
    <path d="M350,-110 C380,-108 410,-90 420,-70 L350,-70 Z" fill="#2b3a55"/>
    ${Array.from({ length: 9 }, (_, i) => `<circle cx="${-300 + i * 62}" cy="-80" r="16" fill="#bfe0f6" stroke-width="3"/>`).join('')}
    <path d="M-60,-10 L120,-10 L-20,110 L-140,110 Z" fill="#d9d9d4"/>
    <path d="M-30,20 V58 M170,20 V58" stroke-width="8"/><circle cx="-30" cy="64" r="16" fill="#1d1a18"/><circle cx="170" cy="64" r="16" fill="#1d1a18"/></g>` });
  palco.grupo(aviao, {}, { filtro: 'boil', conteudo: `<circle cx="250" cy="-80" r="38" fill="#bfe0f6" ${c}/>` });
  const jt = janela(palco, aviao, 'theo', 250, -66, 0.14, `<circle cx="250" cy="-80" r="34"/>`);
  palco.grupo(aviao, {}, { filtro: 'boil', conteudo: `<circle cx="250" cy="-80" r="38" fill="none" stroke="${T}" stroke-width="6"/>` });
  jt.estala(tPorta + 0.4, 0.3);
  // rola e decola
  const tRola = t0 + 2.2, tSobe = t0 + 3.2;
  aviao.vai(tRola, tSobe - tRola, { x: 1700 }, 'sai').vai(tSobe, t1 - tSobe + 0.3, { x: 2700, y: 220, r: -16, s: 0.55 }, 'entra');
  som.efeito('jato', tRola, { dur: t1 - tRola, vol: 0.9 });
  q.corta(t0 - 0.3, 380, 620, 1.45);
  q.foca(t0, tPorta - t0, 660, 600, 1.45, 'linear');
  q.foca(tPorta + 0.1, 0.35, 1462, 792, 2.6, 'forte');   // o Theo na janelinha
  q.foca(tRola - 0.1, 0.8, 1300, 560, 1.05, 'suave');
  q.foca(tRola + 0.7, t1 - tRola - 0.7, 1400, 480, 1, 'linear');
  return cena;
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
  const pedro = pessoa(palco, q, 'pedro', 620, 980, 0.36, { calca: '#3a3a40', objD: OBJ.celular });
  pedro.bD.vai(t0 + 0.2, 0.35, { a1: 25, a2: 150 }, 'suave');
  som.efeito('tocaFone', t0 + 0.6, { vol: 0.8 });
  balao(palco, q, 'Alô, Taylor? Me busca?', { x: 820, y: 470 }, { tam: 50, cauda: [-80, 80] }).estala(t0 + 0.7, 0.3).vai(t0 + 2.4, 0.2, { o: 0 }, 'linear');
  // o jatinho particular dela, ela pilotando
  const jato = palco.grupo(q, { x: -700, y: 80, s: 0.55, r: 10 }, { ancora: [0, 0] });
  palco.grupo(jato, {}, { filtro: 'boil', conteudo: `<g ${c}>
    <path d="M-380,-150 L-300,-150 L-220,-50 L-360,-50 Z" fill="#c9a0dc"/>
    <path d="M-380,-50 C-380,-110 -300,-120 -200,-120 L240,-120 C330,-120 410,-80 420,-30 C410,15 360,20 280,20 L-320,20 C-370,20 -380,-10 -380,-50 Z" fill="#fbf3f8"/>
    <path d="M-380,-30 H410" stroke="#c9a0dc" stroke-width="14"/><path d="M-380,-8 H400" stroke="#e8b4d0" stroke-width="6"/>
    ${Array.from({ length: 5 }, (_, i) => `<rect x="${-260 + i * 70}" y="-96" width="36" height="30" rx="12" fill="#bfe0f6" stroke-width="3"/>`).join('')}
    <path d="M-40,-10 L110,-10 L0,90 L-110,90 Z" fill="#e6d6ee"/>
    <path d="M-20,20 V54 M160,20 V54" stroke-width="7"/><circle cx="-20" cy="60" r="14" fill="#1d1a18"/><circle cx="160" cy="60" r="14" fill="#1d1a18"/></g>
    <text x="-320" y="-80" font-family="'Gochi Hand', cursive" font-size="44" fill="#7a3a8a" stroke="none">TS</text>
    <text x="-330" y="10" font-family="'Gochi Hand', cursive" font-size="30" fill="#c81d25" stroke="none">13</text>` });
  // cabine: a Taylor pilotando (franja loira, batom vermelho, fone de piloto)
  const cab = `<path d="M230,-116 C320,-116 392,-84 404,-40 L230,-40 Z"/>`;
  palco.grupo(jato, {}, { filtro: 'boil', conteudo: `<path d="M230,-116 C320,-116 392,-84 404,-40 L230,-40 Z" fill="#bfe0f6"/>` });
  const tay = palco.grupo(jato, {});
  tay.el.innerHTML = `<clipPath id="cabTay">${cab}</clipPath>`;
  const tayD = palco.grupo(tay, {});
  tayD.el.setAttribute('clip-path', 'url(#cabTay)');
  const taylor = palco.grupo(tayD, { x: 300, y: -60, s: 0.3 }, { filtro: 'boil', conteudo: figuranteSVG({ cabelo: 'franja', corCabelo: '#f0d28a', pele: '#f8dccb', roupa: '#e8e0f0', expr: 'sorri',
    acima: `<path d="M-24,36 q24,26 48,0 Z" fill="#c8102e" stroke="${T}" stroke-width="4"/><ellipse cx="-26" cy="2" rx="7" ry="9" fill="#2e86ab"/><ellipse cx="26" cy="2" rx="7" ry="9" fill="#2e86ab"/>
      <path d="M-80,-10 C-84,-90 84,-90 80,-10" fill="none" stroke="#3a3a40" stroke-width="10"/><rect x="-96" y="-20" width="26" height="46" rx="10" fill="#3a3a40"/><rect x="70" y="-20" width="26" height="46" rx="10" fill="#3a3a40"/><path d="M-84,26 C-70,60 -40,60 -20,50" fill="none" stroke="#3a3a40" stroke-width="5"/>` }) });
  palco.grupo(jato, {}, { filtro: 'boil', conteudo: `<path d="M230,-116 C320,-116 392,-84 404,-40 L230,-40 Z" fill="none" ${c}/>` });
  // porta com escadinha
  const porta = palco.grupo(jato, { x: 120, y: -96, sy: 1 }, { filtro: 'boil', conteudo: `<rect x="-34" y="0" width="68" height="110" rx="10" fill="#e8b4d0" ${c}/>` });
  const escada = palco.grupo(jato, { x: 120, y: 14, o: 0, sy: 0 }, { filtro: 'boil', conteudo: `<path d="M-34,0 L34,0 L60,150 L-60,150 Z" fill="#c9c4b7" ${c}/>${[30, 70, 110].map((y) => `<path d="M${-34 - y * 0.17},${y} H${34 + y * 0.17}" stroke="${T}" stroke-width="4"/>`).join('')}` });
  const tPousa = t0 + 2.3, tChao = t0 + 3.7;
  jato.vai(tPousa, tChao - tPousa, { x: 1260, y: 800, s: 1, r: 0 }, 'sai');
  som.efeito('jato', tPousa, { dur: 1.6, vol: 0.8 });
  palco.tremor(tChao, 8, 0.3);
  taylor.onda('r', 3, 0.8, { de: tChao });
  balao(palco, q, 'Entra, Pedro!', { x: 1500, y: 560 }, { tam: 50, cauda: [-20, 90] }).estala(tChao + 0.2, 0.3).vai(tChao + 1.6, 0.2, { o: 0 }, 'linear');
  const tAbre = tChao + 0.4;
  porta.vai(tAbre, 0.2, { sy: 0.05 }, 'sai');
  escada.poe(tAbre + 0.1, { o: 1 }).vai(tAbre + 0.1, 0.25, { sy: 1 }, 'volta');
  // Pedro vai até a escada e entra
  const tVai = tAbre + 0.5;
  pedro.bD.vai(tVai - 0.2, 0.2, { a1: 10, a2: 8 }, 'suave');
  pedro.vai(tVai, 0.8, { x: 1380, y: 980 - 932 * 0.3, s: 0.3 }, 'suave').vai(tVai + 0.8, 0.2, { o: 0 }, 'linear');
  pedro.onda('y', 10, 0.25, { de: tVai, ate: tVai + 0.8 });
  const tFecha = tVai + 1.05;
  escada.vai(tFecha, 0.15, { sy: 0, o: 0 }, 'entra');
  porta.vai(tFecha + 0.1, 0.15, { sy: 1 }, 'entra');
  som.efeito('porta', tFecha + 0.25, { vol: 0.5 });
  // decola com brilhinhos
  const tDec = tFecha + 0.4;
  jato.vai(tDec, t1 - tDec + 0.3, { x: 2600, y: 150, r: -14, s: 0.6 }, 'entra');
  som.efeito('jato', tDec, { dur: t1 - tDec, vol: 1 });
  for (let k = 0; k < 8; k++) {
    const tk = tDec + 0.15 + k * 0.12, u = Math.min(1, (tk - tDec) / (t1 - tDec + 0.3)) ** 2;
    palco.forma(q, `<path d="M0,-30 L8,-8 L30,0 L8,8 L0,30 L-8,8 L-30,0 L-8,-8 Z" fill="#fff6c2"/>`, { x: 1260 + (2600 - 1260) * u - 300, y: 800 + (150 - 800) * u + 20, o: 0 })
      .estala(tk, 0.25).vai(tk + 0.3, 0.4, { o: 0 }, 'linear');
  }
  q.corta(t0 - 0.3, 700, 760, 1.5);
  q.foca(tPousa - 0.3, 1.0, 960, 560, 1, 'suave');
  q.foca(tChao + 0.05, 0.35, 1560, 720, 2.6, 'forte');  // a Taylor na cabine
  q.foca(tChao + 1.4, 0.4, 1100, 660, 1.15, 'suave');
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
  // helicóptero pousado no ato, Calvo corre e sobe
  const heli = helicoptero(palco, q, { x: 1000, y: 560, s: 0.85 });
  const fC = janela(palco, heli.faces, 'calvo', 120, 0, 0.2, `<circle cx="140" cy="-6" r="104"/>`);
  const fT = janela(palco, heli.faces, 'thiago', 190, 10, 0.19, `<circle cx="140" cy="-6" r="104"/>`);
  const calvo = pessoa(palco, q, 'calvo', 520, 980, 0.34, { calca: '#3b4a66', sapato: '#f6efdc' });
  calvo.bD.vai(t0, 0.2, { a1: 160, a2: 15 }, 'sai');
  balao(palco, q, 'VAMBORA, CAMARADAS!', { x: 560, y: 520 }, { tam: 46, cauda: [-40, 80] }).estala(t0 + 0.1, 0.3).vai(t0 + 1.1, 0.15, { o: 0 }, 'linear');
  const tSobe = t0 + 0.9;
  calvo.vai(tSobe, 0.5, { x: 1080, y: 560 - 932 * 0.2, s: 0.2 }, 'sai').vai(tSobe + 0.5, 0.1, { o: 0 }, 'linear');
  fC.estala(tSobe + 0.55, 0.25);
  som.efeito('helice', t0, { dur: t1 - t0, vol: 0.7 });
  const tVoa = tSobe + 0.8, tJanela = tVoa + 2.0;
  heli.vai(tVoa, 0.6, { y: 380, s: 0.7 }, 'suave').vai(tVoa + 0.6, tJanela - tVoa - 0.6, { x: DX + 640, y: 430, r: 0 }, 'suave');
  heli.vai(tVoa + 0.6, 0.5, { r: 6 }, 'suave');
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
  // pega no tranco: estoura, fumaça preta, treme
  const tLiga = t0 + 1.5;
  som.efeito('impacto', tLiga, { vol: 0.7 });
  const puf = (t, x, y) => palco.forma(q, `<g fill="#3a3a3a" opacity=".85"><circle r="40"/><circle cx="40" cy="-14" r="32"/><circle cx="-34" cy="-20" r="28"/></g>`, { x, y, o: 0, s: 0.4 })
    .poe(t, { o: 1 }).vai(t, 0.9, { s: 1.6, y: y - 90, x: x - 120, o: 0 }, 'sai');
  puf(tLiga, 1450 - 400, 960);
  car.vai(tLiga, 0.08, { r: -3 }, 'sai').vai(tLiga + 0.08, 0.3, { r: 0 }, 'elastico');
  car.onda('y', 6, 0.14, { de: tLiga });
  som.efeito('motor', tLiga + 0.2, { dur: t1 - tLiga, vol: 0.8, ruim: true });
  const tAnda = tLiga + 0.4, tChega = tAnda + 1.8;
  car.vai(tAnda, tChega - tAnda, { x: DX + 760 }, 'suave');
  for (let k = 0; k < 6; k++) { const u = k / 6; puf(tAnda + u * (tChega - tAnda), 1450 + (DX + 760 - 1450) * u * u * (3 - 2 * u) - 400, 960); }
  car.rodas.forEach((g, k) => g.aplicaExtra = (e, t) => g.set('transform', `translate(${k ? 210 : -200} -10) rotate(${(t * 600) % 360})`));
  // Neto sai do Ludobar com as cartas e pula no banco de trás
  const neto = corre(palco, q, 'neto', DX + 1000, 990, 0.36, { calca: '#3a3a40', objetoEsq: OBJ.lequeMagic, fase: 1 });
  neto.poe(tChega + 0.1, { o: 1, sx: -1 }).vai(tChega + 0.1, 0.7, { x: DX + 760 }, 'linear').vai(tChega + 0.7, 0.12, { o: 0 }, 'linear');
  balao(palco, q, 'ISSO É UM CARRO?!', { x: DX + 1180, y: 480 }, { tam: 46, cauda: [-60, 80] }).estala(tChega + 0.1, 0.3).vai(tChega + 1.2, 0.15, { o: 0 }, 'linear');
  fN.estala(tChega + 0.85, 0.25);
  const tSai = tChega + 1.2;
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
function pegaso(palco, camada, props) {
  const RB = ['#ee4144', '#f37033', '#fdf6af', '#62bc4d', '#1e98d3', '#672f89'];
  const p = palco.grupo(camada, props, { ancora: [0, 0] });
  palco.grupo(p, {}, { filtro: 'boil', conteudo: `<g stroke="${T}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
    ${RB.map((cr, k) => `<path d="M-160,-30 C-260,${-80 + k * 14} -300,${20 + k * 12} -380,${-10 + k * 18}" fill="none" stroke="${cr}" stroke-width="16"/>`).join('')}
    <path d="M-110,60 L-130,150 M-60,70 L-60,160 M90,60 L110,150 M140,50 L170,140" stroke="${T}" stroke-width="34"/>
    <path d="M-110,60 L-130,150 M-60,70 L-60,160 M90,60 L110,150 M140,50 L170,140" stroke="#9edbf9" stroke-width="24"/>
    <ellipse cx="0" cy="0" rx="180" ry="95" fill="#9edbf9"/>
    <path d="M-80,10 c-10,-30 30,-40 40,-10 c20,-10 40,10 20,26 l-60,0 Z" fill="#fff" stroke-width="3"/><path d="M-60,30 l16,-22 l-6,14 l14,-4 l-16,26" fill="none" stroke="#ee4144" stroke-width="4"/>
    <path d="M120,-40 C140,-120 170,-160 230,-170 C300,-170 330,-110 320,-60 C330,-30 300,0 250,-10 C200,0 150,10 120,-40 Z" fill="#9edbf9"/>
    <ellipse cx="300" cy="-50" rx="40" ry="30" fill="#9edbf9"/>
    <path d="M190,-160 L170,-230 L230,-180 Z" fill="#9edbf9"/>
    ${RB.map((cr, k) => `<path d="M${150 + k * 8},-160 C${110 + k * 6},-120 ${100 + k * 4},-60 ${60 + k * 8},${-20 + k * 6}" fill="none" stroke="${cr}" stroke-width="16"/>`).join('')}
    <ellipse cx="258" cy="-110" rx="34" ry="44" fill="#fff"/><ellipse cx="266" cy="-104" rx="22" ry="30" fill="#c2185b" stroke-width="3"/><ellipse cx="270" cy="-100" rx="11" ry="16" fill="${T}" stroke="none"/><circle cx="276" cy="-114" r="6" fill="#fff" stroke="none"/>
    <path d="M300,-40 q14,10 26,-2" fill="none" stroke-width="4"/></g>` });
  const asa = palco.grupo(p, { x: -10, y: -70 }, { filtro: 'boil', conteudo: `<path d="M0,0 C-40,-120 -150,-170 -210,-150 C-170,-120 -170,-90 -190,-70 C-150,-60 -140,-30 -160,-10 C-100,0 -40,10 0,0 Z" fill="#b9e8fb" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>` });
  asa.aplicaExtra = (e, t) => asa.set('transform', `translate(-10 -70) rotate(${(Math.sin(t * 16) * 22).toFixed(1)})`);
  p.costas = palco.grupo(p, {}); // quem vai montado
  return p;
}
export function arcoIris({ palco, som }, t0, t1) {
  const r = sorteio(20);
  const cena = palco.cena();
  const q = quadro(palco, cena);
  ceu(palco, q, 'ceuArco', ['#0f0b24', '#2b2350', '#5a3a6a']);
  palco.grupo(q, {}, { conteudo: estrelas(r, 60) });
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `
    <g ${c}><rect x="-300" y="220" width="1400" height="600" fill="#4a2618"/>
      ${Array.from({ length: 7 }, (_, j) => Array.from({ length: 12 }, (_, i) => `<rect x="${-280 + i * 115 + (j % 2) * 56}" y="${240 + j * 80}" width="108" height="72" fill="#5e2f1b" stroke="#3a1a10" stroke-width="3"/>`).join('')).join('')}
      <rect x="300" y="520" width="240" height="300" fill="#26120b"/><rect x="300" y="520" width="240" height="300" fill="#ffd27a" opacity=".25"/></g>
    <path d="M-600,820 H${W + 600} V1500 H-600 Z" fill="#2b2b3a" ${c}/>` });
  palco.grupo(q, {}, { conteudo: `<g filter="url(#arcoBrilho)"><text x="420" y="460" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="150" fill="none" stroke="#ff5fb8" stroke-width="10">BAR</text></g>
    <defs><filter id="arcoBrilho" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` });
  // os dois saem do bar
  const lua = pessoa(palco, q, 'lua', 420, 1000, 0.33, { calca: '#2b2b33' });
  const bubu = pessoa(palco, q, 'labubu', 420, 1000, 0.33, { calca: '#4a4f5c', sapato: '#f6efdc' });
  lua.poe(t0, { o: 0 }).poe(t0 + 0.15, { o: 1 }).vai(t0 + 0.15, 0.6, { x: 760 }, 'sai');
  bubu.poe(t0, { o: 0 }).poe(t0 + 0.4, { o: 1 }).vai(t0 + 0.4, 0.6, { x: 1040 }, 'sai');
  som.efeito('porta', t0 + 0.15, { vol: 0.4 });
  // Labubu assobia, dedos na boca
  const tAss = t0 + 1.2;
  bubu.bD.vai(tAss - 0.25, 0.25, { a1: 25, a2: 150 }, 'suave');
  bubu.bE.vai(tAss - 0.25, 0.25, { a1: -25, a2: -150 }, 'suave');
  som.efeito('assobio', tAss, { vol: 1 });
  balao(palco, q, 'FIU-FIUUU! ♪', { x: 1240, y: 520 }, { tam: 50, cauda: [-80, 80] }).estala(tAss, 0.3).vai(tAss + 1.1, 0.15, { o: 0 }, 'linear');
  bubu.bD.vai(tAss + 0.8, 0.25, { a1: 10, a2: 8 }, 'suave'); bubu.bE.vai(tAss + 0.8, 0.25, { a1: -10, a2: -8 }, 'suave');
  // o arco-íris desce do céu e a pônei vem por ele
  const RB = ['#ee4144', '#f37033', '#fdf6af', '#62bc4d', '#1e98d3', '#672f89'];
  const arco = palco.grupo(q, { u: 0 });
  const cam = 'M2100,-200 C1600,100 1300,400 900,640';
  arco.el.innerHTML = RB.map((cr, k) => `<path d="${cam}" transform="translate(${k * 0} ${k * 16 - 40})" fill="none" stroke="${cr}" stroke-width="18" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/>`).join('');
  const faixas = [...arco.el.children];
  arco.aplicaExtra = (e) => faixas.forEach((f) => f.setAttribute('stroke-dashoffset', (1 - (e.u ?? 0)).toFixed(3)));
  const tArco = t0 + 2.0, tChega = tArco + 0.9;
  arco.vai(tArco, 0.9, { u: 1 }, 'sai');
  som.efeito('subida', tArco, { dur: 0.9, vol: 0.6 });
  som.efeito('sino', tChega, { vol: 0.6 });
  const pony = pegaso(palco, q, { x: 2200, y: -260, s: 0.5, r: 20 });
  pony.vai(tArco + 0.1, tChega - tArco, { x: 900, y: 660, s: 0.9, r: 0 }, 'sai');
  pony.onda('y', 10, 0.5, { de: tChega });
  // montam: os dois somem do chão e aparecem nas costas dela
  const tMonta = tChega + 0.6;
  const mL = palco.personagem('lua', pony.costas, { x: -80, y: -180, s: 0.28, o: 0 }, opP);
  const mB = palco.personagem('labubu', pony.costas, { x: 60, y: -190, s: 0.28, o: 0 }, opP);
  [[lua, mL], [bubu, mB]].forEach(([a, m], k) => {
    a.vai(tMonta + k * 0.15, 0.3, { y: a.base.y - 180, x: 900 + (k ? 30 : -40), s: 0.25 }, 'sai').poe(tMonta + k * 0.15 + 0.3, { o: 0 });
    m.poe(tMonta + k * 0.15 + 0.3, { o: 1 });
    som.efeito('pop', tMonta + k * 0.15 + 0.3, { tom: 1.3 + k * 0.2, vol: 0.5 });
  });
  // vão embora deixando um rastro de arco-íris
  const tVai = tMonta + 0.8;
  const rastro = palco.grupo(q, { u: 0 });
  const cam2 = 'M900,640 C1200,500 1600,200 2300,-200';
  rastro.el.innerHTML = RB.map((cr, k) => `<path d="${cam2}" transform="translate(0 ${k * 16 - 40})" fill="none" stroke="${cr}" stroke-width="18" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/>`).join('');
  const f2 = [...rastro.el.children];
  rastro.aplicaExtra = (e) => f2.forEach((f) => f.setAttribute('stroke-dashoffset', (1 - (e.u ?? 0)).toFixed(3)));
  q.el.insertBefore(rastro.el, pony.el);
  rastro.vai(tVai, t1 - tVai, { u: 1 }, 'entra');
  pony.vai(tVai, t1 - tVai + 0.1, { x: 2300, y: -220, s: 0.5, r: -20 }, 'entra');
  arco.vai(tVai, 0.5, { o: 0 }, 'linear');
  som.efeito('chicote', tVai, { vol: 0.5, dur: 0.5, tom: 0.8 });
  q.corta(t0 - 0.3, 960, 560, 1);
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
