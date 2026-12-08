/* ROTEIRO DA ABERTURA: o único arquivo que precisa mudar para mexer na animação.
   (esboço de exemplo: mostra todas as ferramentas funcionando juntas)

   Tempo musical: B(n) = batida n, C(c) = compasso c (4 batidas).
   Com 112 BPM: 1 batida = 0,536 s, 1 compasso = 2,14 s.
   Marcar tudo em batidas/compassos faz cortes, entradas e sons caírem no ritmo,
   e trocar o BPM (ou a música) reposiciona a animação inteira junto.

   Cenas:
     C0–C2   Abertura: "BBKS" letra a letra, faixa "AWARDS 2026" bate, rufar
     C2–C4   Mural: as 11 polaroides caem no quadro de cortiça, câmera mergulha
     C4–C15  Apresentação: um compasso por pessoa, troca em chicote
     C15–C18 Final: todos juntos, título, confete, íris fecha             */
import { W, H, COR, ORDEM } from './motor/palco.js';
import { sorteio } from './motor/tempo.js';

export const config = { bpm: 112, fps: 30, duracao: 38.6 };

// cor de fundo de cada pessoa na apresentação (tons da paleta, alternando quente/frio)
const FUNDOS = ['#f2c14e', '#9fc5c0', '#f4a261', '#b8c4d6', '#e8b4a0', '#a9c99a', '#f2c14e', '#9fc5c0', '#f4a261', '#b8c4d6', '#e8b4a0'];

export default function roteiro({ palco, linha, som, tr, B, C }) {
  const sorte = sorteio(2026);
  const b = 60 / linha.bpm; // duração de uma batida, para medir intervalos

  /* ---------- trilha (provisória, gerada no BPM) ----------
     Para usar uma música de verdade, apague a linha abaixo e use:
     som.musica('assets/musica/minha.mp3', { em: 0, inicio: 0, entrada: 0.5, saida: 2 });
     e ajuste config.bpm / linha.inicioBatida com: node ferramentas/batidas.mjs assets/musica/minha.mp3 */
  som.trilha([
    { tipo: 'rufar', compassos: 2 },
    { tipo: 'intro', compassos: 2 },
    { tipo: 'groove', compassos: 11 },
    { tipo: 'final', compassos: 3 },
  ]);

  /* ---------- 1. ABERTURA ---------- */
  linha.marca(0, 'Abertura');
  const abertura = palco.cena();
  abertura.poe(0, { o: 1 });
  palco.fundo(COR.papel, abertura);
  const bbks = palco.texto('BBKS', abertura, { x: W / 2, y: 520 }, { tam: 330, cor: COR.tinta, larg: 0, contorno: null, espaco: 0.06 });
  bbks.revela(B(0.5), 3 * b, som, 'pop');
  const awards = palco.faixa('AWARDS 2026', abertura, { x: W / 2, y: 720, o: 0 }, { tam: 110 });
  awards.estala(B(5), 0.4).amassa(B(5) + 0.05, 0.2);
  palco.tremor(B(5), 16, 0.5);
  som.efeito('impacto', B(5));
  // câmera respira devagar e chega mais perto até o corte
  palco.camera.vai(0, 8 * b, { z: 1.08 }, 'seno');
  let meio = tr.tinta(C(2) - 0.45, { dur: 0.9 });
  abertura.esconde(meio);
  palco.camera.poe(meio, { z: 1, x: W / 2, y: H / 2 });

  /* ---------- 2. MURAL ---------- */
  linha.marca(C(2), 'Mural');
  const mural = palco.cena();
  mural.mostra(meio);
  palco.mural(mural);
  const titulo = palco.faixa('A TURMA', mural, { x: W / 2, y: 105, o: 0 }, { tam: 80 });
  titulo.estala(C(2) + 0.1, 0.45);
  som.efeito('pop', C(2) + 0.1, { tom: 0.8 });
  // 2 fileiras (6 + 5), como no mural original
  const posMural = ORDEM.map((_, i) => (i < 6 ? [210 + i * 300, 400] : [360 + (i - 6) * 300, 790]));
  const fotos = ORDEM.map((id, i) => {
    const [x, y] = posMural[i];
    const r = (sorte() - 0.5) * 10;
    const f = palco.personagem(id, mural, { x, y: y - 260, s: 0.62, r: r * 2.5, o: 0 }, { girofita: (sorte() - 0.5) * 10 });
    const t = B(8.5 + i * 0.5);
    f.poe(t, { o: 1 }).vai(t, 0.32, { y, s: 0.4, r }, 'sai');
    som.efeito('papel', t + 0.22, { vol: 0.5, dur: 0.25 });
    som.efeito('pop', t + 0.28, { tom: 0.7 + (i % 6) * 0.09, vol: 0.6 });
    return f;
  });
  // mergulho no primeiro retrato
  palco.camera.vai(B(14), 2 * b, { x: posMural[0][0] + 10, y: posMural[0][1] + 20, z: 2.9, r: -2 }, 'entra');
  som.efeito('subida', B(14), { dur: 2 * b, vol: 0.5 });

  /* ---------- 3. APRESENTAÇÃO ---------- */
  linha.marca(C(4), 'Apresentação');
  mural.esconde(C(4));
  palco.camera.poe(C(4), { x: W / 2, y: H / 2, z: 1, r: 0 });
  tr.flash(C(4), { tremor: 0, som: null });
  const cenas = ORDEM.map((id, i) => {
    const c = 4 + i, t0 = C(c), esq = i % 2 === 0;
    const cena = palco.cena();
    palco.fundo(FUNDOS[i], cena);
    // raios de fundo, girando devagar (mesmo desenho das transições)
    const raios = palco.forma(cena, Array.from({ length: 12 }, (_, k) => {
      const a0 = (k / 12) * Math.PI * 2, a1 = a0 + Math.PI / 12;
      return `<path d="M0,0 L${Math.cos(a0) * 1600},${Math.sin(a0) * 1600} L${Math.cos(a1) * 1600},${Math.sin(a1) * 1600} Z" fill="#fff" opacity=".22" stroke="none"/>`;
    }).join(''), { x: esq ? 640 : 1280, y: 560 });
    raios.vai(t0 - 1, 4 * b + 2, { r: 25 }, 'linear');
    const foto = palco.personagem(id, cena, { x: esq ? 620 : 1300, y: 520, s: 0.98, r: esq ? -9 : 9 });
    foto.vai(t0, 0.7, { r: esq ? -3 : 3 }, 'volta').onda('y', 7, 4 * b, { fase: i });
    foto.figura.amassa(t0 + 2 * b, 0.05, 0.4);
    const xt = esq ? 1390 : 530;
    const nome = palco.texto(foto.dados.nome.toUpperCase(), cena, { x: xt, y: 520 }, { tam: foto.dados.nome.length > 5 ? 200 : 250, cor: COR.tinta, contorno: COR.branco, larg: 18 });
    nome.revela(t0 + 0.12, 0.45, som);
    const num = palco.faixa(`Nº ${String(i + 1).padStart(2, '0')}`, cena, { x: xt, y: 700, o: 0 }, { tam: 64, cor: COR.branco, giro: esq ? 3 : -3 });
    num.estala(t0 + 1.5 * b, 0.35);
    som.efeito('pop', t0 + 1.5 * b, { tom: 1.2, vol: 0.5 });
    return cena;
  });
  cenas[0].mostra(C(4));
  for (let i = 0; i < cenas.length - 1; i++) {
    tr.chicote(C(5 + i) - 0.27, cenas[i], cenas[i + 1], { dur: 0.54, dir: i % 2 ? 1 : -1 });
  }

  /* ---------- 4. FINAL ---------- */
  meio = tr.tinta(C(15) - 0.45, { dur: 0.9, cor: COR.azulEscuro });
  linha.marca(C(15), 'Final');
  cenas[cenas.length - 1].esconde(meio);
  const final = palco.cena();
  final.mostra(meio);
  palco.fundo('#fbe6c2', final);
  const sol = palco.forma(final, Array.from({ length: 18 }, (_, k) => {
    const a0 = (k / 18) * Math.PI * 2, a1 = a0 + Math.PI / 18;
    return `<path d="M0,0 L${Math.cos(a0) * 1800},${Math.sin(a0) * 1800} L${Math.cos(a1) * 1800},${Math.sin(a1) * 1800} Z" fill="${k % 2 ? COR.amarelo : COR.laranja}" opacity=".55" stroke="none"/>`;
  }).join(''), { x: W / 2, y: 620 });
  sol.vai(C(15) - 0.5, 12 * b + 1, { r: 30 }, 'linear');
  // os 11 em fila, alternando atrás/na frente, atrás de uma bancada
  const atras = ORDEM.map((id, i) => [id, i]).filter(([, i]) => i % 2 === 1);
  const frente = ORDEM.map((id, i) => [id, i]).filter(([, i]) => i % 2 === 0);
  const passo = (W - 120) / ORDEM.length;
  for (const [id, i] of [...atras, ...frente]) {
    const tras = i % 2 === 1;
    const x = 60 + passo * (i + 0.5), y = tras ? 530 : 575, s = tras ? 0.48 : 0.54;
    const p = palco.personagem(id, final, { x, y: y + 420, s, o: 0 }, { cenario: false, moldura: null, faixa: false });
    const t = B(61.5 + (tras ? 0.25 : 0) + Math.floor(i / 2) * 0.5);
    p.poe(t, { o: 1 }).vai(t, 0.45, { y }, 'volta');
    p.onda('y', -9, 2 * b, { de: B(68), fase: (i % 2) * Math.PI });
    som.efeito('pop', t + 0.1, { tom: 0.8 + (i % 5) * 0.1, vol: 0.45 });
  }
  palco.forma(final, `
    <path d="M-60,690 L${W + 60},682 L${W + 60},${H + 60} L-60,${H + 60} Z" fill="${COR.azulEscuro}"/>
    <path d="M-60,690 L${W + 60},682 L${W + 60},712 L-60,722 Z" fill="${COR.laranja}"/>
    <path d="M-60,${H - 40} L${W + 60},${H - 50}" stroke="${COR.laranja}" stroke-width="6" fill="none"/>`);
  const t1 = B(61); // a batida forte da fanfarra
  tr.flash(t1, { tremor: 20, som: null });
  const topo = palco.texto('BBKS AWARDS', final, { x: W / 2, y: 200 }, { tam: 190, cor: COR.tinta, contorno: COR.branco, larg: 20, espaco: 0.03 });
  topo.revela(t1, 0.5, null);
  const ano = palco.faixa('2026', final, { y: 118, o: 0, r: 8 }, { tam: 80, cor: COR.vermelho });
  ano.base.x = W / 2 + topo.largura / 2 + ano.largura / 2 - 20; // selo colado no fim do título
  ano.estala(B(63), 0.4);
  som.efeito('pop', B(63), { tom: 1.3 });
  palco.confete(t1, 'tela', { n: 160, dur: 5 });
  const chamada = palco.texto('QUE COMECE A PREMIAÇÃO!', final, { x: W / 2, y: 900 }, { tam: 100, cor: COR.branco, contorno: COR.tinta, larg: 12 });
  chamada.revela(C(17) - 2 * b, 0.7, som);
  palco.camera.vai(C(15), 8 * b, { z: 1.04 }, 'seno');
  tr.iris(C(18) - 1.1, { dur: 2.2, pausa: 1, y: 560 });
  som.efeito('sino', C(18) - 0.6, { nota: 88, vol: 0.6 });
  linha.marca(C(18) - 1.1, 'Íris');
}
