/* SEQUÊNCIA "ESTÁ NA HORA" (~127 s, 100 BPM, 1 compasso = 2,4 s)
   Abra no estúdio:  http://localhost:5173/?roteiro=cenas/hora
   Renderize:        node intro/ferramentas/renderizar.mjs --roteiro cenas/hora

   C0        "Enquanto isso…"
   C1–C25    8 lugares, 3 compassos cada, cada um com seu estilo de música
   C25–C34   cada um vê a hora (pulso, bolso, celular, relógio de parede)
   C34       todos se assustam ao mesmo tempo: 19:58!
   C35–C51   como cada um vai: avião (Theo), jatinho da Taylor (Pedro),
             helicóptero (Calvo busca o Thiago), lata-velha (Wendel busca o Neto),
             arco-íris (Lua e Labubu), moto (Canto e Artur; o urso corre atrás)
   C51–C53   chegada na porta da premiação (JP já está lá) e íris

   Música: se existir assets/musica/kids.mp3 (instrumental de "The Kids Aren't
   Alright"), ela toca baixinho do começo e vai crescendo, no lugar da trilha
   gerada. O arquivo fica fora do git.

   Cada lugar mora em cenas/locais/<nome>.js e recebe a sua cena, o seu
   quadro (câmera própria) e as janelas de tempo da atividade e da hora. */
import { W, H, COR } from '../motor/palco.js';
import { quadro, legenda } from './kit.js';
import revolucao from './locais/revolucao.js';
import prehevil from './locais/prehevil.js';
import quarto from './locais/quarto.js';
import missa from './locais/missa.js';
import balada from './locais/balada.js';
import beco from './locais/beco.js';
import academia from './locais/academia.js';
import ludobar from './locais/ludobar.js';
import { grade, chegada } from './locais/corrida.js';
import { aeroporto, jatinho, helicopteroCena, lataVelhaCena, arcoIris, moto } from './locais/viagens.js';

export const config = { bpm: 100, fps: 30, duracao: 53 * 2.4 };

const LOCAIS = [
  { nome: 'Revolução', monta: revolucao, legenda: 'Leningrado', musica: 'marcha', hora: 1 },
  { nome: 'Prehevil', monta: prehevil, legenda: 'Prehevil', musica: 'jazz', hora: 1 },
  { nome: 'Quarto', monta: quarto, legenda: 'Benjamin Constant', musica: 'violao', hora: 1 },
  { nome: 'Missa', monta: missa, legenda: 'Santa Igreja', musica: 'orgao', hora: 2 },
  { nome: 'Balada', monta: balada, legenda: 'A balada', musica: 'eletronica', hora: 1 },
  { nome: 'Beco', monta: beco, legenda: 'Um beco em Porto Alegre', musica: 'lofi', hora: 1 },
  { nome: 'Academia', monta: academia, legenda: 'Shopping Praça', musica: 'rock', hora: 1 },
  { nome: 'Ludobar', monta: ludobar, legenda: 'Ludobar', musica: 'taverna', hora: 1 },
];

export default function roteiro(ctx) {
  const { palco, linha, som, tr, C } = ctx;
  const CHI = 0.55, CHI_H = 0.4; // duração dos chicotes (lugares, hora)

  /* ---------- música ---------- */
  som.trilha([
    { tipo: 'intro', compassos: 1 },
    ...LOCAIS.map((l) => ({ tipo: l.musica, compassos: 3 })),
    { tipo: 'tensao', compassos: 9 },
    { tipo: 'pausa', compassos: 1 },
    { tipo: 'rock', compassos: 16 },
    { tipo: 'final', compassos: 2 },
  ]);
  som.musica('assets/musica/kids.mp3', { em: 0, vol: 0.9, cresce: 0.25, substitui: true, entrada: 1.5, saida: 2.5 });

  /* ---------- C0: "Enquanto isso…" ---------- */
  const abre = palco.cena();
  abre.poe(0, { o: 1 });
  palco.fundo(COR.papel, abre);
  const txt = palco.texto('Enquanto isso…', abre, { x: W / 2, y: H / 2 }, { tam: 170, giro: -3 });
  txt.revela(0.3, 0.9, som);
  linha.marca(0, 'Abertura');

  /* ---------- os 8 lugares ---------- */
  let cHora = 25;
  const cenas = LOCAIS.map((l, k) => {
    const cena = palco.cena();
    const q = quadro(palco, cena);
    const a0 = C(1 + 3 * k), a1 = C(4 + 3 * k);
    const h0 = C(cHora), h1 = C(cHora + l.hora);
    cHora += l.hora;
    l.monta(ctx, { cena, q, ativ: [a0, a1], hora: [h0, h1] });
    legenda(palco, cena, l.legenda, a0 + 0.35, 2 * 2.4 + 1, som);
    linha.marca(a0, l.nome);
    return { cena, a0, a1, h0, h1 };
  });

  // chicotes: abertura → lugar 1 → … → lugar 8; direção alternada
  tr.chicote(cenas[0].a0 - CHI / 2, abre, cenas[0].cena, { dur: CHI });
  cenas.forEach((c, k) => { if (k < cenas.length - 1) tr.chicote(c.a1 - CHI / 2, c.cena, cenas[k + 1].cena, { dur: CHI, dir: k % 2 ? -1 : 1 }); });

  // volta rápida por todos na hora de ver o relógio
  linha.marca(C(25), 'A hora');
  tr.chicote(C(25) - CHI_H / 2, cenas[7].cena, cenas[0].cena, { dur: CHI_H });
  cenas.forEach((c, k) => { if (k < cenas.length - 1) tr.chicote(c.h1 - CHI_H / 2, c.cena, cenas[k + 1].cena, { dur: CHI_H, dir: k % 2 ? 1 : -1 }); });

  /* ---------- C34: todos ao mesmo tempo ---------- */
  const g = grade(ctx, C(34), C(35));
  tr.chicote(C(34) - CHI_H / 2, cenas[7].cena, g, { dur: CHI_H, dir: 1 });
  linha.marca(C(34), '19:58!');

  /* ---------- C35–C51: cada um vai do seu jeito ---------- */
  const VIAGENS = [['Theo: avião', aeroporto, 3], ['Pedro: jatinho', jatinho, 3], ['Calvo e Thiago: helicóptero', helicopteroCena, 3],
    ['Wendel e Neto: lata-velha', lataVelhaCena, 3], ['Lua e Labubu: arco-íris', arcoIris, 2], ['Canto e Artur: moto', moto, 2]];
  let cv = 35;
  const vs = VIAGENS.map(([nome, f, n]) => { const t0 = C(cv), t1 = C(cv + n); cv += n; linha.marca(t0, nome); return { cena: f(ctx, t0, t1), t0, t1 }; });
  const meio = tr.flash(C(35) - 0.05, { som: 'impacto' });
  g.poe(meio, { o: 0 }); vs[0].cena.poe(meio, { o: 1 });
  vs.forEach((v, k) => { if (k < vs.length - 1) tr.chicote(v.t1 - CHI / 2, v.cena, vs[k + 1].cena, { dur: CHI, dir: k % 2 ? -1 : 1 }); });

  /* ---------- chegada ---------- */
  const porta = chegada(ctx, C(cv), C(cv + 2));
  tr.chicote(C(cv) - CHI / 2, vs[vs.length - 1].cena, porta, { dur: CHI });
  linha.marca(C(cv), 'Chegada');
}
