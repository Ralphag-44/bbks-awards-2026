/* LOCAL 2: PRHVL Bop, o clube de jazz de Prehevil (Fear & Hunger 2).
   Plano aberto: banda no palco, fregueses no balcão, Daan servindo, garçom,
   mesas cheias. A mesa da Lua e do Labubu (com Marina e Cahara) é só mais
   uma no salão, até a câmera chegar nela.
   Hora: Labubu vê o relógio da parede e avisa a Lua. */
import { W, COR } from '../../motor/palco.js';
import { sorteio } from '../../motor/tempo.js';
import { fundoBar, balcaoBar, cadeirasBar, mesaBar, luzBar, convidadosBar } from '../bar.js';
import { braco, figurante, balao, reage, carimbo, OBJ, PELE, ROUPA } from '../kit.js';

const T = COR.tinta;
const c = `stroke="${T}" stroke-width="5" stroke-linejoin="round"`;
const SAX = `<g transform="translate(10 -40) rotate(20)" stroke="${T}" stroke-width="4" stroke-linejoin="round"><path d="M-8,-120 L8,-120 L10,40 C10,90 60,100 70,60 L66,30 L88,26 L92,70 C84,140 -10,140 -10,50 Z" fill="#e0a83a"/>${[-80, -50, -20, 10].map((y) => `<circle cx="0" cy="${y}" r="6" fill="#c9a35a"/>`).join('')}<path d="M-10,-120 l-14,-24" stroke-width="7"/></g>`;
const BANDEJA = `<g transform="translate(0 -70)" stroke="${T}" stroke-width="4" stroke-linejoin="round"><ellipse cx="0" cy="0" rx="90" ry="18" fill="#c9cdd6"/><path d="M-50,-2 L-46,-50 L-26,-50 L-22,-2 Z" fill="#e9f3f5"/><path d="M-48,-30 L-24,-30 L-23,-4 L-49,-4 Z" fill="#c07a2a"/><path d="M10,-4 Q10,-46 30,-60 Q50,-46 50,-4 Z" fill="#e9f3f5"/><path d="M14,-20 Q30,-30 46,-20 L48,-4 L12,-4 Z" fill="#e0245e"/></g>`;

export default function prehevil({ palco, som }, { cena, q, ativ: [a0, a1], hora: [h0, h1] }) {
  const b = 0.6, r = sorteio(1946);
  const { neon, lamps } = fundoBar(palco, q);

  /* ---------- banda no palco: pianista, saxofonista e cantora ---------- */
  const pianista = figurante(palco, q, { x: 1680, y: 300, s: 0.42 }, { cabelo: 'careca', pele: '#7a4e32', roupa: '#1d1a18', expr: 'fecha', base: 150, barba: true, corCabelo: '#9a9a9a' });
  pianista.onda('r', 5, 2 * b).onda('y', 3, b);
  const sax = figurante(palco, q, { x: 1580, y: 430, s: 0.5 }, { cabelo: 'curto', corCabelo: '#1d1a18', pele: '#c98e64', roupa: '#2e3a5a', expr: 'fecha', chapeu: 'quepe', corChapeu: '#1d1a18', bracos: 'segura', objeto: SAX });
  sax.onda('r', 6, 2 * b).onda('y', 4, b);
  const cantora = figurante(palco, q, { x: 1880, y: 420, s: 0.5 }, { cabelo: 'ondulado', corCabelo: '#2b1a10', pele: '#a8714a', roupa: '#b3262e', expr: 'canta', bracos: 'danca', periodo: 2 * b });
  cantora.onda('r', 4, 4 * b);
  palco.grupo(q, {}, { conteudo: `<path d="M1700,-100 L2060,-100 L2060,620 L1700,620 Z" fill="#fff6c2" opacity=".14" style="mix-blend-mode:screen"/>` }).onda('o', 0.3, 3);
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<path d="M1872,600 V390" stroke="${T}" stroke-width="6"/><ellipse cx="1872" cy="384" rx="12" ry="16" fill="#555" ${c}/>` });

  /* ---------- Daan atrás do balcão; fregueses de costas nos banquinhos ---------- */
  convidadosBar(palco, q, 'fundo', { daan: { x: 760, y: 330, s: 0.78 } });
  balcaoBar(palco, q);
  const banco = (x) => `<path d="M${x - 40},660 h80 M${x - 30},660 L${x - 40},760 M${x + 30},660 L${x + 40},760" stroke="${T}" stroke-width="8" fill="none"/><ellipse cx="${x}" cy="652" rx="50" ry="14" fill="#7a2233" ${c}/>`;
  palco.grupo(q, {}, { filtro: 'boil', conteudo: banco(300) + banco(520) });
  const fregueses = [[300, 'longo', '#a8763e', '#3d9970'], [520, 'curto', '#1d1a18', '#8e44ad']].map(([x, cab, cc, roupa], k) => {
    const f = figurante(palco, q, { x, y: 490, s: 0.6 }, { costas: true, cabelo: cab, corCabelo: cc, roupa, base: 260 });
    f.onda('r', 2.5, 3 + k, { fase: k });
    return f;
  });

  /* ---------- a mesa principal, um pouco menor, no meio do salão ---------- */
  const mesa = palco.grupo(q, { x: 960, y: 700, s: 0.7 }, { ancora: [960, 700] });
  cadeirasBar(palco, mesa);
  const lua = palco.personagem('lua', mesa, { x: 742, y: 478, s: 0.82 }, { cenario: false, moldura: null, faixa: false });
  const labubu = palco.personagem('labubu', mesa, { x: 1178, y: 478, s: 0.82 }, { cenario: false, moldura: null, faixa: false });
  lua.onda('y', 3, 4 * b); labubu.onda('y', 3, 4 * b, { fase: 2 });
  const { marina, cahara, bracos: bc } = convidadosBar(palco, mesa, 'mesa');
  mesaBar(palco, mesa);
  const mL = { pele: PELE.lua, manga: ROUPA.lua }, mB = { pele: PELE.labubu, manga: ROUPA.labubu };
  const luaLeque = braco(palco, lua, { ...mL, ombro: [150, 560], a1: 20, a2: 115, pose: 'punho', esq: true, objeto: OBJ.leque, mangaAnte: 0.6 });
  const luaJoga = braco(palco, lua, { ...mL, ombro: [450, 560], a1: -10, a2: -120, pose: 'aberta', mangaAnte: 0.6 });
  const bubuLeque = braco(palco, labubu, { ...mB, ombro: [450, 560], a1: -20, a2: -115, pose: 'punho', objeto: OBJ.leque, mangaAnte: 0.6 });
  const bubuJoga = braco(palco, labubu, { ...mB, ombro: [150, 560], a1: 10, a2: 120, pose: 'aberta', esq: true, mangaAnte: 0.6 });
  luaLeque.onda('am', 4, 2 * b); bubuLeque.onda('am', 4, 2 * b, { fase: 1 });
  const carta = (x, y, rot, valor, vermelho) => palco.forma(mesa, `<rect x="-42" y="-59" width="84" height="118" rx="10" fill="#fbfaf6"/>
    <text x="-20" y="-24" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="34" fill="${vermelho ? '#c81d25' : T}" stroke="none">${valor}</text>
    <path d="M6,22 C-14,6 -6,-10 6,1 C18,-10 26,6 6,22 Z" fill="${vermelho ? '#c81d25' : T}" stroke-width="2"/>`, { x, y, r: rot, sy: 0.55, s: 1.2, o: 0 });
  const jogadas = [
    [a0 + 1 * b, luaJoga, 900, 800, -8, '7', false, -1], [a0 + 4 * b, bubuJoga, 1010, 790, 10, '9', true, 1],
    [a0 + 7 * b, luaJoga, 950, 820, -3, 'J', false, -1], [a0 + 8.3 * b, bubuJoga, 1040, 826, 14, 'Q', true, 1],
    [a0 + 10 * b, luaJoga, 900, 840, -12, 'A', false, -1],
  ];
  for (const [t, br, x, y, rot, v, verm, lado] of jogadas) {
    br.vai(t - 0.25, 0.2, { a1: lado * -40, a2: lado * -60 }, 'sai').vai(t, 0.35, { a1: lado * 10, a2: lado * 120 }, 'suave');
    carta(x, y, rot, v, verm).poe(t, { o: 1, y: y - 60 }).vai(t, 0.12, { y }, 'entra');
    som.efeito('carta', t, { vol: 0.9 });
  }
  const tAs = a0 + 10 * b;
  palco.tremor(tAs, 8, 0.3);
  labubu.figura.amassa(tAs + 0.2, 0.08, 0.4);
  som.efeito('trombone', tAs + 0.2, { vol: 0.5 });
  // Marina dá um gole, Cahara bate a caneca na mesa e ri
  bc.marina.vai(a0 + 6 * b, 0.4, { a1: 10, a2: 150 }, 'suave').vai(a0 + 7.5 * b, 0.4, { a1: 25, a2: 115 }, 'suave');
  bc.cahara.vai(tAs + 0.3, 0.15, { a1: 60, a2: 40 }, 'sai').vai(tAs + 0.5, 0.4, { a1: 30, a2: 110 }, 'suave');
  cahara.figura?.amassa?.(tAs + 0.4);

  /* ---------- mesas da frente e garçom ---------- */
  const amigos = [[150, 900, 'costas'], [330, 930, 'costas'], [1640, 880, 'sorri'], [1830, 900, 'canta']];
  amigos.forEach(([x, y, e], k) => {
    const f = figurante(palco, q, { x, y, s: 0.95 }, { costas: e === 'costas', expr: e === 'costas' ? 'neutro' : e, pele: ['#c98e64', '#f1d0bb', '#e8c2a8', '#7a4e32'][k], cabelo: ['cacheado', 'coque', 'curto', 'longo'][k], corCabelo: ['#1d1a18', '#6b4a2e', '#3b2a20', '#a8763e'][k], roupa: ['#2e86ab', '#c0392b', '#16a085', '#f2c14e'][k], bracos: e === 'costas' ? null : 'segura', objeto: OBJ.copo('#c07a2a'), fase: k });
    f.onda('y', 4, (3 + k) * b / 2, { fase: k });
  });
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<g ${c}><ellipse cx="240" cy="1080" rx="320" ry="60" fill="#5e2f1b"/><ellipse cx="240" cy="1066" rx="320" ry="60" fill="#7a4228"/>
    <ellipse cx="1740" cy="1060" rx="320" ry="60" fill="#5e2f1b"/><ellipse cx="1740" cy="1046" rx="320" ry="60" fill="#7a4228"/>
    <path d="M1700,1040 l-6,-60 l40,0 l-6,60 Z M1810,1040 l-4,-70 l30,0 l-4,70 Z" fill="#e9e3d0"/></g>` });
  const garcom = figurante(palco, q, { x: 2150, y: 640, s: 0.66 }, { cabelo: 'curto', corCabelo: '#3b2a20', roupa: '#f6f1e4', gola: 'laco', expr: 'sorri', bracos: 'segura', objeto: BANDEJA });
  garcom.vai(a0, 7.2, { x: -250 }, 'linear').onda('y', 8, b / 2);

  // fumaça de salão
  const nevoa = palco.grupo(q, {}, { conteudo: [0, 1, 2, 3].map((k) => `<ellipse cx="${300 + k * 480}" cy="${360 + (k % 2) * 120}" rx="420" ry="90" fill="#f3e3c8" opacity=".07"/>`).join('') });
  nevoa.aplicaExtra = (e, t) => nevoa.set('transform', `translate(${(Math.sin(t * 0.3) * 80).toFixed(1)} 0)`);

  luzBar(palco, q, [neon, lamps]);

  /* ---------- câmera: salão inteiro → a mesa ---------- */
  q.planos({ a0, a1, h0 }, { largo: [960, 540, 1], passeio: [1040, 520, 1.06], close: [960, 610, 1.75], tClose: 3.6, hora: [990, 600, 1.6] });
  // de passagem, um close no Daan antes de chegar na mesa
  q.foca(a0 + 1.8, 0.6, 760, 360, 2.1, 'suave');

  /* ---------- hora: Labubu vê o relógio da parede e avisa ---------- */
  q.foca(h0 + 0.1, 0.35, 1385, 236, 3.2, 'forte');
  som.efeito('chicote', h0 + 0.1, { vol: 0.4, dur: 0.3, tom: 1.3 });
  for (let k = 0; k < 2; k++) som.efeito('tique', h0 + 0.5 + k * b, { tom: 1.2 });
  const tV = h0 + 1.2;
  q.foca(tV, 0.25, 960, 590, 1.6, 'forte');
  const tl = (x, y) => q.naTela(tV + 0.3, x, y);
  reage(palco, cena, labubu, tV + 0.2, { ...tl(1150, 330), som, s: 0.8, pulo: 40 });
  bubuJoga.vai(tV + 0.2, 0.2, { a1: -150, a2: -10 }, 'sai');
  balao(palco, cena, 'LUA! 19:58!', { ...tl(1040, 380) }, { tam: 58, cauda: [70, 70] }).estala(tV + 0.3, 0.3);
  reage(palco, cena, lua, tV + 0.75, { ...tl(760, 330), som, forte: true, s: 0.9, pulo: 40 });
  luaLeque.vai(tV + 0.75, 0.2, { a1: -160, a2: -10 }, 'sai');
  carimbo(palco, cena, tV + 0.85, { x: 960, y: 980 });
}
