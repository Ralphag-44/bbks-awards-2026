/* LOCAL 2: Lua e Labubu jogando baralho no bar de Prehevil (o mesmo bar de
   cenas/bar.js), com Marina e Cahara na mesa e Daan no balcão.
   Hora: Labubu vê o relógio da parede e avisa a Lua. */
import { COR } from '../../motor/palco.js';
import { fundoBar, balcaoBar, cadeirasBar, mesaBar, luzBar, convidadosBar } from '../bar.js';
import { braco, balao, reage, carimbo, OBJ, PELE, ROUPA } from '../kit.js';

export default function prehevil({ palco, som }, { cena, q, ativ: [a0, a1], hora: [h0, h1] }) {
  const b = 0.6;
  const { neon, lamps, relogio } = fundoBar(palco, q);
  convidadosBar(palco, q, 'fundo');
  balcaoBar(palco, q);
  cadeirasBar(palco, q);
  const lua = palco.personagem('lua', q, { x: 742, y: 478, s: 0.82 }, { cenario: false, moldura: null, faixa: false });
  const labubu = palco.personagem('labubu', q, { x: 1178, y: 478, s: 0.82 }, { cenario: false, moldura: null, faixa: false });
  lua.onda('y', 3, 4 * b); labubu.onda('y', 3, 4 * b, { fase: 2 });
  convidadosBar(palco, q, 'mesa');
  const chama = mesaBar(palco, q);

  // braços por cima da mesa: um leque de cartas e a outra mão livre
  const mL = { pele: PELE.lua, manga: ROUPA.lua }, mB = { pele: PELE.labubu, manga: ROUPA.labubu };
  const luaLeque = braco(palco, lua, { ...mL, ombro: [150, 560], a1: 20, a2: 115, pose: 'punho', esq: true, objeto: OBJ.leque, mangaAnte: 0.6 });
  const luaJoga = braco(palco, lua, { ...mL, ombro: [450, 560], a1: -10, a2: -120, pose: 'aberta', mangaAnte: 0.6 });
  const bubuLeque = braco(palco, labubu, { ...mB, ombro: [450, 560], a1: -20, a2: -115, pose: 'punho', objeto: OBJ.leque, mangaAnte: 0.6 });
  const bubuJoga = braco(palco, labubu, { ...mB, ombro: [150, 560], a1: 10, a2: 120, pose: 'aberta', esq: true, mangaAnte: 0.6 });
  luaLeque.onda('am', 4, 2 * b); bubuLeque.onda('am', 4, 2 * b, { fase: 1 });

  // cartas batidas na mesa, alternando
  const carta = (x, y, rot, valor, vermelho) => palco.forma(q, `<rect x="-42" y="-59" width="84" height="118" rx="10" fill="#fbfaf6"/>
    <text x="-20" y="-24" text-anchor="middle" font-family="'Gochi Hand', cursive" font-size="34" fill="${vermelho ? '#c81d25' : COR.tinta}" stroke="none">${valor}</text>
    <path d="M6,22 C-14,6 -6,-10 6,1 C18,-10 26,6 6,22 Z" fill="${vermelho ? '#c81d25' : COR.tinta}" stroke-width="2"/>`, { x, y, r: rot, sy: 0.55, s: 1.2, o: 0 });
  const jogadas = [
    [a0 + 2 * b, luaJoga, 900, 800, -8, '7', false, -1],
    [a0 + 4 * b, bubuJoga, 1010, 790, 10, '9', true, 1],
    [a0 + 6 * b, luaJoga, 950, 820, -3, 'J', false, -1],
    [a0 + 8 * b, bubuJoga, 1040, 826, 14, 'Q', true, 1],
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

  luzBar(palco, q, [neon, lamps, chama]);

  /* ---------- hora: Labubu vê o relógio da parede e avisa ---------- */
  q.foca(h0 + 0.1, 0.35, 1385, 236, 3.2, 'forte');
  som.efeito('chicote', h0 + 0.1, { vol: 0.4, dur: 0.3, tom: 1.3 });
  for (let k = 0; k < 2; k++) som.efeito('tique', h0 + 0.5 + k * b, { tom: 1.2 });
  const tVolta = h0 + 1.25;
  q.foca(tVolta, 0.25, 960, 540, 1, 'forte');
  reage(palco, q, labubu, tVolta + 0.2, { x: 1340, y: 140, som });
  bubuJoga.vai(tVolta + 0.2, 0.2, { a1: -150, a2: -10 }, 'sai'); // aponta para a Lua
  const bl = balao(palco, q, 'LUA! 19:58!', { x: 1060, y: 200 }, { tam: 58, cauda: [70, 70] });
  bl.estala(tVolta + 0.3, 0.3);
  reage(palco, q, lua, tVolta + 0.75, { x: 560, y: 150, som, forte: true });
  luaLeque.vai(tVolta + 0.75, 0.2, { a1: 160, a2: 10 }, 'sai'); // cartas voam
  carimbo(palco, q, tVolta + 0.85, { x: 960, y: 980 });
}
