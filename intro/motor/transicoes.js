/* Transições desenhadas à mão. Todas:
   - passam pelo mesmo traço tremido do resto da animação;
   - tocam o próprio som (se receberem o motor de som);
   - devolvem o instante do "meio", quando a tela está coberta e a
     cena de baixo pode ser trocada sem ninguém ver.

   Uso típico no roteiro:
     const meio = tr.tinta(B(16));
     cenaA.esconde(meio); cenaB.mostra(meio);                          */
import { W, H, COR } from './palco.js';
import { sorteio } from './tempo.js';

const NS = 'http://www.w3.org/2000/svg';

export class Transicoes {
  constructor(palco, som) { this.p = palco; this.som = som; }
  sfx(nome, t, o) { if (this.som) this.som.efeito(nome, t, o); }

  /** mancha de tinta que cresce, cobre a tela e encolhe */
  tinta(t, { dur = 0.9, cor = COR.tinta, x = W / 2, y = H / 2 } = {}) {
    const r = sorteio(Math.round(t * 1000));
    const pts = Array.from({ length: 14 }, (_, i) => {
      const ang = (i / 14) * Math.PI * 2, raio = 100 * (0.82 + r() * 0.36);
      return [Math.cos(ang) * raio, Math.sin(ang) * raio];
    });
    const d = 'M' + pts.map((p, i) => {
      const q = pts[(i + 1) % pts.length];
      return `${p[0].toFixed(1)},${p[1].toFixed(1)} Q${((p[0] + q[0]) * 0.62).toFixed(1)},${((p[1] + q[1]) * 0.62).toFixed(1)} `;
    }).join('') + 'Z';
    const a = this.p.grupo('transicao', { x, y, s: 0, o: 0 }, { conteudo: `<path d="${d}" fill="${cor}"/>`, filtro: 'boilForte' });
    const meio = t + dur / 2;
    a.poe(t, { o: 1 }).vai(t, dur / 2, { s: 14, r: 40 }, 'entra').vai(meio + 0.04, dur / 2, { s: 0, r: 80 }, 'sai').poe(t + dur + 0.05, { o: 0 });
    this.sfx('chicote', t, { vol: 0.7 });
    this.sfx('splash', meio - 0.05);
    return meio;
  }

  /** íris de desenho animado: fecha num círculo e reabre */
  iris(t, { dur = 1, cor = COR.tinta, x = W / 2, y = H / 2, pausa = 0.15 } = {}) {
    const max = Math.hypot(W, H);
    const a = this.p.grupo('transicao', { raio: max, o: 0 }, { filtro: 'boil' });
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('fill', cor); path.setAttribute('fill-rule', 'evenodd');
    a.el.appendChild(path);
    a.aplicaExtra = (e) => {
      const rr = Math.max(0, e.raio);
      path.setAttribute('d', `M-50,-50 H${W + 50} V${H + 50} H-50 Z M${x - rr},${y} a${rr},${rr} 0 1,0 ${2 * rr},0 a${rr},${rr} 0 1,0 ${-2 * rr},0 Z`);
    };
    const fecha = (dur - pausa) / 2, meio = t + fecha + pausa / 2;
    a.poe(t, { o: 1 }).vai(t, fecha, { raio: 0 }, 'entra').vai(t + fecha + pausa, fecha, { raio: max }, 'sai').poe(t + dur + 0.02, { o: 0 });
    this.sfx('iris', t);
    return meio;
  }

  /** folha de papel com borda rasgada que atravessa a tela */
  rasgo(t, { dur = 0.9, cor = COR.papelEscuro } = {}) {
    const r = sorteio(Math.round(t * 977));
    const borda = Array.from({ length: 24 }, (_, i) => `${((r() - 0.5) * 50).toFixed(0)},${(-60 + i * ((H + 120) / 23)).toFixed(0)}`).join(' L');
    const larg = W + 300;
    const d = `M${borda} L${larg},${H + 60} L${larg},-60 Z`;
    const a = this.p.grupo('transicao', { x: W + 60, o: 0 }, {
      filtro: 'boil',
      conteudo: `<path d="${d}" fill="${cor}" stroke="${COR.tinta}" stroke-width="5" stroke-linejoin="round"/>
        <path d="${d}" fill="url(#hachTinta)" opacity=".35"/>`,
    });
    const meio = t + dur / 2;
    a.poe(t, { o: 1 }).vai(t, dur / 2, { x: -150 }, 'entra').vai(meio + 0.04, dur / 2, { x: -larg - 200 }, 'sai').poe(t + dur + 0.05, { o: 0 });
    this.sfx('papel', t);
    return meio;
  }

  /** chicote (whip pan): as duas cenas andam coladas, como uma câmera virando
   *  rápido, com linhas de velocidade. Use com cenas de palco.cena() (que são
   *  recortadas na borda). dir -1 = conteúdo vai para a esquerda. Devolve o meio. */
  chicote(t, saindo, entrando, { dur = 0.55, dir = -1, dist = W + 200 } = {}) {
    const meio = t + dur / 2;
    if (saindo) {
      const x0 = saindo.base.x || 0;
      saindo.poe(t, { x: x0 }).vai(t, dur, { x: x0 + dir * dist }, 'forte').poe(t + dur, { o: 0, x: x0 });
    }
    if (entrando) {
      const xf = entrando.base.x || 0;
      entrando.poe(t, { x: xf - dir * dist, o: 1 }).vai(t, dur, { x: xf }, 'forte');
    }
    const r = sorteio(Math.round(t * 331));
    const linhas = Array.from({ length: 16 }, () => {
      const y = r() * H, w = 200 + r() * 700, x = r() * W;
      return `<path d="M${x.toFixed(0)},${y.toFixed(0)} h${w.toFixed(0)}" stroke="${r() < 0.5 ? COR.tinta : COR.branco}" stroke-width="${(4 + r() * 8).toFixed(1)}" stroke-linecap="round" opacity=".8"/>`;
    }).join('');
    const a = this.p.grupo('transicao', { o: 0 }, { filtro: 'boil', conteudo: linhas });
    a.poe(t + dur * 0.15, { x: -dir * 300, o: 0 }).vai(t + dur * 0.15, dur * 0.25, { o: 1 }, 'linear')
      .vai(t + dur * 0.15, dur * 0.7, { x: dir * 600 }, 'linear').vai(t + dur * 0.6, dur * 0.25, { o: 0 }, 'linear');
    this.sfx('chicote', t);
    return meio;
  }

  /** tiras coloridas que caem em sequência e cobrem a tela (boa no ritmo) */
  tiras(t, { dur = 1, n = 6, cores = [COR.laranja, COR.vermelho, COR.amarelo, COR.verde, COR.azul, COR.azulEscuro] } = {}) {
    const lw = W / n + 4;
    const meio = t + dur / 2;
    const passo = (dur / 2) * 0.35 / (n - 1), cai = (dur / 2) * 0.65;
    for (let i = 0; i < n; i++) {
      const a = this.p.grupo('transicao', { x: i * (W / n), y: -H - 80, o: 0 }, {
        filtro: 'boil',
        conteudo: `<path d="M-4,-10 L${lw},0 L${lw + 4},${H + 20} L0,${H + 30} Z" fill="${cores[i % cores.length]}" stroke="${COR.tinta}" stroke-width="5" stroke-linejoin="round"/>`,
      });
      const t0 = t + i * passo;
      a.poe(t0, { o: 1 }).vai(t0, cai, { y: 0 }, 'sai').vai(meio + 0.05 + i * passo, cai, { y: H + 120 }, 'entra').poe(t + dur + 0.1, { o: 0 });
      this.sfx('tique', t0, { vol: 0.5, tom: 1 + i * 0.12 });
    }
    return meio;
  }

  /** clarão branco + tremor de câmera: para revelações e batidas fortes */
  flash(t, { dur = 0.35, cor = '#fff', tremor = 18, som = 'impacto' } = {}) {
    const a = this.p.grupo('transicao', { o: 0 }, { conteudo: `<rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="${cor}"/>` });
    a.poe(t, { o: 0.95 }).vai(t, dur, { o: 0 }, 'sai');
    if (tremor) this.p.tremor(t, tremor, 0.6);
    if (som) this.sfx(som, t);
    return t;
  }
}
