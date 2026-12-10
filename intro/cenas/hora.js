/* SEQUÊNCIA "ESTÁ NA HORA" (~103 s, 100 BPM, 1 compasso = 2,4 s)
   Abra no estúdio:  http://localhost:5173/?roteiro=cenas/hora
   Renderize:        node intro/ferramentas/renderizar.mjs --roteiro cenas/hora

   C0        "Enquanto isso…"
   C1–C17    8 lugares, 2 compassos cada, cada um com seus sons de ambiente
   C17–C26   cada um vê a hora (pulso, bolso, celular, relógio de parede)
   C26       todos se assustam ao mesmo tempo: 19:58!
   C27–C41   como cada um vai: avião (Theo), jatinho da Taylor (Pedro),
             helicóptero (Calvo busca o Thiago), lata-velha (Wendel busca o Neto),
             arco-íris (Lua e Labubu), moto (Canto e Artur; o urso corre atrás)
   C41–C43   chegada na porta da premiação e íris

   Música: se existir assets/musica/kids_instrumental.mp3 (instrumental de "The Kids
   Aren't Alright", também 100 BPM), ela toca baixinho do começo e vai crescendo, no
   lugar da trilha gerada; começa em 0,52 s do arquivo para os compassos baterem com
   os cortes. kids.mp3 (com voz) fica para o final. Os arquivos ficam fora do git.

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

export const config = { bpm: 100, fps: 30, duracao: 43 * 2.4 };

/* sons de ambiente de cada lugar (tocam nas duas vezes que o lugar aparece) */
const AMB = {
  revolucao: (som, t0, t1) => { som.efeito('protesto', t0 - 0.2, { dur: t1 - t0 + 0.3, vol: 1 }); },
  prehevil: (som, t0, t1) => { som.efeito('murmurio', t0 - 0.2, { dur: t1 - t0 + 0.3, vol: 0.55 }); som.efeito('copos', t0 + 0.9, { vol: 0.8 }); },
  quarto: (som, t0, t1) => { // o Thiago no violão: batida de violão baixinha, no tempo
    const ac = [[40, 47, 52, 55, 59, 64], [45, 52, 57, 60, 64], [43, 47, 50, 55, 59, 67], [38, 45, 50, 57, 62]];
    for (let t = t0, k = 0; t < t1 - 0.1; t += 0.6, k++) ac[Math.floor(k / 2) % 4].forEach((n, i) => som.efeito('pluck', t + i * 0.012 * (k % 2 ? -1 : 1) + (k % 2 ? 0.07 : 0), { nota: n, dur: 0.5, vol: 0.12 }));
  },
  missa: (som, t0, t1) => { som.efeito('sinoIgreja', t0 - 0.1, { vol: 1, badaladas: t1 - t0 > 3 ? 3 : 2 }); som.efeito('murmurio', t0, { dur: t1 - t0, vol: 0.25 }); },
  balada: (som, t0, t1) => { for (let t = t0; t < t1; t += 0.3) som.efeito('bumbo', t, { vol: 0.55 }); som.efeito('murmurio', t0, { dur: t1 - t0, vol: 0.5 }); },
  beco: (som, t0, t1) => { som.efeito('transito', t0 - 0.2, { dur: t1 - t0 + 0.3, vol: 0.9 }); som.efeito('sirene', t0, { dur: t1 - t0, vol: 1 }); som.efeito('miau', t0 + 1.1, { vol: 0.8 }); },
  academia: (som, t0, t1) => { som.efeito('murmurio', t0, { dur: t1 - t0, vol: 0.3 }); },
  ludobar: (som, t0, t1) => { som.efeito('murmurio', t0 - 0.2, { dur: t1 - t0 + 0.3, vol: 0.6 }); som.efeito('copos', t0 + 1.6, { vol: 0.6 }); },
};

const LOCAIS = [
  { nome: 'Revolução', monta: revolucao, amb: AMB.revolucao, legenda: 'Leningrado', musica: 'marcha', hora: 1 },
  { nome: 'Prehevil', monta: prehevil, amb: AMB.prehevil, legenda: 'Prehevil', musica: 'jazz', hora: 1 },
  { nome: 'Quarto', monta: quarto, amb: AMB.quarto, legenda: 'Benjamin Constant', musica: 'violao', hora: 1 },
  { nome: 'Missa', monta: missa, amb: AMB.missa, legenda: 'Santa Igreja', musica: 'orgao', hora: 2 },
  { nome: 'Balada', monta: balada, amb: AMB.balada, legenda: 'A balada', musica: 'eletronica', hora: 1 },
  { nome: 'Beco', monta: beco, amb: AMB.beco, legenda: 'Um beco em Porto Alegre', musica: 'lofi', hora: 1 },
  { nome: 'Academia', monta: academia, amb: AMB.academia, legenda: 'Shopping Praça', musica: 'rock', hora: 1 },
  { nome: 'Ludobar', monta: ludobar, amb: AMB.ludobar, legenda: 'Ludobar', musica: 'taverna', hora: 1 },
];

export default function roteiro(ctx) {
  const { palco, linha, som, tr, C } = ctx;
  const CHI = 0.55, CHI_H = 0.4; // duração dos chicotes (lugares, hora)

  /* ---------- música ---------- */
  som.trilha([
    { tipo: 'intro', compassos: 1 },
    ...LOCAIS.map((l) => ({ tipo: l.musica, compassos: 2 })),
    { tipo: 'tensao', compassos: 9 },
    { tipo: 'pausa', compassos: 1 },
    { tipo: 'rock', compassos: 14 },
    { tipo: 'final', compassos: 2 },
  ]);
  som.musica('assets/musica/kids_instrumental.mp3', { em: 0, inicio: 0.52, vol: 0.85, cresce: 0.22, substitui: true, entrada: 1.2, saida: 2.5 });

  /* ---------- C0: "Enquanto isso…" ---------- */
  const abre = palco.cena();
  abre.poe(0, { o: 1 });
  palco.fundo(COR.papel, abre);
  const txt = palco.texto('Enquanto isso…', abre, { x: W / 2, y: H / 2 }, { tam: 170, giro: -3 });
  txt.revela(0.3, 0.9, som);
  linha.marca(0, 'Abertura');

  /* ---------- os 8 lugares ---------- */
  let cHora = 17;
  const cenas = LOCAIS.map((l, k) => {
    const cena = palco.cena();
    const q = quadro(palco, cena);
    const a0 = C(1 + 2 * k), a1 = C(3 + 2 * k);
    const h0 = C(cHora), h1 = C(cHora + l.hora);
    cHora += l.hora;
    l.monta(ctx, { cena, q, ativ: [a0, a1], hora: [h0, h1] });
    l.amb(som, a0, a1); l.amb(som, h0, h1);
    legenda(palco, cena, l.legenda, a0 + 0.3, 2.4 + 1, som);
    linha.marca(a0, l.nome);
    return { cena, a0, a1, h0, h1 };
  });

  // chicotes: abertura → lugar 1 → … → lugar 8; direção alternada
  tr.chicote(cenas[0].a0 - CHI / 2, abre, cenas[0].cena, { dur: CHI });
  cenas.forEach((c, k) => { if (k < cenas.length - 1) tr.chicote(c.a1 - CHI / 2, c.cena, cenas[k + 1].cena, { dur: CHI, dir: k % 2 ? -1 : 1 }); });

  // volta rápida por todos na hora de ver o relógio
  linha.marca(C(17), 'A hora');
  tr.chicote(C(17) - CHI_H / 2, cenas[7].cena, cenas[0].cena, { dur: CHI_H });
  cenas.forEach((c, k) => { if (k < cenas.length - 1) tr.chicote(c.h1 - CHI_H / 2, c.cena, cenas[k + 1].cena, { dur: CHI_H, dir: k % 2 ? 1 : -1 }); });

  /* ---------- C34: todos ao mesmo tempo ---------- */
  const g = grade(ctx, C(26), C(27));
  tr.chicote(C(26) - CHI_H / 2, cenas[7].cena, g, { dur: CHI_H, dir: 1 });
  linha.marca(C(26), '19:58!');

  /* ---------- C27–C41: cada um vai do seu jeito ---------- */
  const VIAGENS = [['Theo: avião', aeroporto, 2.5], ['Pedro: jatinho', jatinho, 2.5], ['Calvo e Thiago: helicóptero', helicopteroCena, 2.5],
    ['Wendel e Neto: lata-velha', lataVelhaCena, 2.5], ['Lua e Labubu: arco-íris', arcoIris, 2], ['Canto e Artur: moto', moto, 2]];
  let cv = 27;
  const vs = VIAGENS.map(([nome, f, n]) => { const t0 = C(cv), t1 = C(cv + n); cv += n; linha.marca(t0, nome); return { cena: f(ctx, t0, t1), t0, t1 }; });
  const meio = tr.flash(C(27) - 0.05, { som: 'impacto' });
  g.poe(meio, { o: 0 }); vs[0].cena.poe(meio, { o: 1 });
  vs.forEach((v, k) => { if (k < vs.length - 1) tr.chicote(v.t1 - CHI / 2, v.cena, vs[k + 1].cena, { dur: CHI, dir: k % 2 ? -1 : 1 }); });

  /* ---------- chegada ---------- */
  const porta = chegada(ctx, C(cv), C(cv + 2));
  tr.chicote(C(cv) - CHI / 2, vs[vs.length - 1].cena, porta, { dur: CHI });
  linha.marca(C(cv), 'Chegada');
}
