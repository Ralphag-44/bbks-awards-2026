/* LOCAL 2: PRHVL Bop, o clube de jazz de Prehevil (Fear & Hunger 2).
   Só a mesa: Lua e Labubu jogando cartas com Marina e Cahara (todos do mesmo
   tamanho), e o Daan secando um copo atrás do balcão, no fundo.
   Hora: Labubu vê o relógio da parede e avisa a Lua. */
import { COR } from '../../motor/palco.js';
import { fundoBar, balcaoBar, cadeirasBar, mesaBar, luzBar, convidadosBar } from '../bar.js';
import { braco, balao, reage, carimbo, corpo, OBJ, PELE, ROUPA } from '../kit.js';

const T = COR.tinta;

export default function prehevil({ palco, som }, { cena, q, ativ: [a0, a1], hora: [h0, h1] }) {
  const b = 0.6;
  const { neon, lamps } = fundoBar(palco, q);

  /* ---------- Daan atrás do balcão, no fundo ---------- */
  convidadosBar(palco, q, 'fundo', { daan: { x: 760, y: 330, s: 0.78 } });
  balcaoBar(palco, q);

  /* ---------- a mesa: Marina, Lua, Labubu e Cahara ---------- */
  const mesa = palco.grupo(q, { x: 960, y: 700, s: 0.7 }, { ancora: [960, 700] });
  cadeirasBar(palco, mesa, [318, 742, 1178, 1602]);
  const { marina, cahara, bracos: bc } = convidadosBar(palco, mesa, 'mesa');
  const lua = palco.personagem('lua', mesa, { x: 742, y: 478, s: 0.82 }, { cenario: false, moldura: null, faixa: false });
  const labubu = palco.personagem('labubu', mesa, { x: 1178, y: 478, s: 0.82 }, { cenario: false, moldura: null, faixa: false });
  corpo(palco, lua, 'lua', { pose: 'sentado', calca: '#2b2b33', sapato: '#1d1a18' });
  corpo(palco, labubu, 'labubu', { pose: 'sentado', calca: '#4a4f5c', sapato: '#f6efdc' });
  lua.onda('y', 3, 4 * b); labubu.onda('y', 3, 4 * b, { fase: 2 });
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
    [a0 + 0.5 * b, luaJoga, 900, 800, -8, '7', false, -1], [a0 + 2 * b, bubuJoga, 1010, 790, 10, '9', true, 1],
    [a0 + 3.5 * b, luaJoga, 950, 820, -3, 'J', false, -1], [a0 + 4.6 * b, bubuJoga, 1040, 826, 14, 'Q', true, 1],
    [a0 + 5.8 * b, luaJoga, 900, 840, -12, 'A', false, -1],
  ];
  for (const [t, br, x, y, rot, v, verm, lado] of jogadas) {
    br.vai(t - 0.25, 0.2, { a1: lado * -40, a2: lado * -60 }, 'sai').vai(t, 0.35, { a1: lado * 10, a2: lado * 120 }, 'suave');
    carta(x, y, rot, v, verm).poe(t, { o: 1, y: y - 60 }).vai(t, 0.12, { y }, 'entra');
    som.efeito('carta', t, { vol: 0.9 });
  }
  const tAs = a0 + 5.8 * b;
  palco.tremor(tAs, 8, 0.3);
  labubu.figura.amassa(tAs + 0.2, 0.08, 0.4);
  som.efeito('trombone', tAs + 0.2, { vol: 0.5 });
  // Marina dá um gole, Cahara bate a caneca na mesa e ri
  bc.marina.vai(a0 + 2.5 * b, 0.4, { a1: -8, a2: -150 }, 'suave').vai(a0 + 4 * b, 0.4, { a1: 15, a2: 100 }, 'suave');
  bc.cahara.vai(tAs + 0.25, 0.15, { a1: -60, a2: -110 }, 'sai').vai(tAs + 0.45, 0.12, { a1: -15, a2: -100 }, 'entra');
  cahara.amassa(tAs + 0.55, 0.06, 0.3);
  som.efeito('bumbo', tAs + 0.57, { vol: 0.7 });

  // fumaça de salão
  const nevoa = palco.grupo(q, {}, { conteudo: [0, 1, 2, 3].map((k) => `<ellipse cx="${300 + k * 480}" cy="${360 + (k % 2) * 120}" rx="420" ry="90" fill="#f3e3c8" opacity=".07"/>`).join('') });
  nevoa.aplicaExtra = (e, t) => nevoa.set('transform', `translate(${(Math.sin(t * 0.3) * 80).toFixed(1)} 0)`);

  luzBar(palco, q, [neon, lamps]);

  /* ---------- câmera: o bar inteiro → a mesa (os quatro no quadro) ---------- */
  q.planos({ a0, a1, h0 }, { largo: [960, 540, 1], passeio: [1040, 520, 1.06], close: [960, 620, 1.45], tClose: 3.6, hora: [990, 600, 1.6] });
  // de passagem, um close no Daan antes de chegar na mesa
  q.foca(a0 + 0.5, 0.5, 760, 360, 2.1, 'suave');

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
