/* Linha do tempo: tudo na animação é função do tempo t (segundos).
   Nada usa relógio próprio, então qualquer quadro pode ser calculado
   direto (o estúdio pula para qualquer ponto e o renderizador gera
   quadro a quadro sem diferença entre prévia e vídeo final). */

export const facil = {
  linear: (p) => p,
  entra: (p) => p * p * p,
  sai: (p) => 1 - (1 - p) ** 3,
  suave: (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2),
  seno: (p) => -(Math.cos(Math.PI * p) - 1) / 2,
  forte: (p) => (p < 0.5 ? 16 * p ** 5 : 1 - (-2 * p + 2) ** 5 / 2), // para chicotes e cortes rápidos
  volta: (p) => { const c = 1.70158; return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2; }, // passa do ponto e volta
  elastico: (p) => (p === 0 || p === 1 ? p : 2 ** (-10 * p) * Math.sin((p * 10 - 0.75) * (2 * Math.PI / 3)) + 1),
  quica: (p) => {
    const n = 7.5625, d = 2.75;
    if (p < 1 / d) return n * p * p;
    if (p < 2 / d) return n * (p -= 1.5 / d) * p + 0.75;
    if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + 0.9375;
    return n * (p -= 2.625 / d) * p + 0.984375;
  },
  degrau: (p) => (p < 1 ? 0 : 1),
};
const resolve = (f) => (typeof f === 'function' ? f : facil[f] || facil.suave);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, p) => a + (b - a) * p;

/* Uma propriedade numérica: lista de trechos "vá até v entre t0 e t1".
   Cada trecho parte do valor que a propriedade tinha em t0. */
class Pista {
  constructor(base) { this.base = base; this.trechos = []; this.pronta = false; }
  add(t0, t1, v, f) { this.trechos.push({ t0, t1, v, f: resolve(f) }); this.pronta = false; }
  prepara() {
    this.trechos.sort((a, b) => a.t0 - b.t0 || a.t1 - b.t1);
    let atual = this.base;
    for (let i = 0; i < this.trechos.length; i++) {
      const s = this.trechos[i];
      s.de = i ? this.calc(i - 1, s.t0) : atual;
    }
    this.pronta = true;
  }
  calc(i, t) {
    const s = this.trechos[i];
    if (t >= s.t1) return s.v;
    return mix(s.de, s.v, s.f(clamp((t - s.t0) / (s.t1 - s.t0))));
  }
  valor(t) {
    if (!this.pronta) this.prepara();
    const tr = this.trechos;
    let i = -1;
    for (let k = 0; k < tr.length && tr[k].t0 <= t; k++) i = k;
    return i < 0 ? this.base : this.calc(i, t);
  }
}

/* Um ator é qualquer elemento que se mexe. Propriedades padrão:
   x, y (posição), s (escala), sx, sy (amassa e estica), r (graus), o (opacidade).
   O ponto de âncora (ax, ay) é em volta de onde ele gira e escala. */
export class Ator {
  constructor(el, props = {}, { ancora = [0, 0], aplica } = {}) {
    this.el = el;
    this.ax = ancora[0]; this.ay = ancora[1];
    // sem x/y, o ator fica onde foi desenhado (a âncora no próprio lugar)
    this.base = { x: ancora[0], y: ancora[1], s: 1, sx: 1, sy: 1, r: 0, o: 1, ...props };
    this.pistas = {};
    this.ondas = [];
    this.aplicaExtra = aplica;
    this._ult = {};
  }
  pista(k) { return (this.pistas[k] ||= new Pista(this.base[k] ?? 0)); }

  /** anima de onde estiver até props, começando em t e durando dur */
  vai(t, dur, props, f = 'suave') { for (const k in props) this.pista(k).add(t, t + dur, props[k], f); return this; }
  /** muda na hora, em t (corte seco) */
  poe(t, props) { for (const k in props) this.pista(k).add(t, t, props[k], 'linear'); return this; }
  /** aparece em t: opacidade 1 (com fade opcional) */
  mostra(t, dur = 0) { return dur ? this.vai(t, dur, { o: 1 }, 'linear') : this.poe(t, { o: 1 }); }
  esconde(t, dur = 0) { return dur ? this.vai(t, dur, { o: 0 }, 'linear') : this.poe(t, { o: 0 }); }
  /** entra "estalando": escala de 0 até s com sobra (volta) */
  estala(t, dur = 0.45, s = this.base.s || 1) { this.poe(t, { s: 0, o: 1 }); return this.vai(t, dur, { s }, 'volta'); }
  /** amassa e estica: dá vida a uma pancada ou pouso */
  amassa(t, forca = 0.18, dur = 0.35) {
    this.vai(t, dur * 0.3, { sx: 1 + forca, sy: 1 - forca }, 'sai');
    return this.vai(t + dur * 0.3, dur * 0.7, { sx: 1, sy: 1 }, 'elastico');
  }
  /** movimento contínuo somado por cima: flutuar, balançar, pulsar no ritmo */
  onda(prop, amp, periodo, { de = -Infinity, ate = Infinity, fase = 0 } = {}) {
    this.ondas.push({ prop, amp, periodo, de, ate, fase });
    return this;
  }

  estado(t) {
    const e = {};
    for (const k in this.base) e[k] = this.pistas[k] ? this.pistas[k].valor(t) : this.base[k];
    for (const k in this.pistas) if (!(k in e)) e[k] = this.pistas[k].valor(t);
    for (const w of this.ondas) {
      if (t < w.de || t > w.ate) continue;
      e[w.prop] = (e[w.prop] ?? 0) + w.amp * Math.sin((t - (w.de === -Infinity ? 0 : w.de)) / w.periodo * 2 * Math.PI + w.fase);
    }
    return e;
  }

  aplica(t) {
    const e = this.estado(t);
    const vis = e.o > 0.001;
    this.set('display', vis ? null : 'none');
    if (!vis) return e;
    const n = (v) => Math.round(v * 100) / 100;
    let tr = `translate(${n(e.x)} ${n(e.y)})`;
    if (e.r) tr += ` rotate(${n(e.r)})`;
    const sx = e.s * e.sx, sy = e.s * e.sy;
    if (sx !== 1 || sy !== 1) tr += ` scale(${n(sx * 1000) / 1000} ${n(sy * 1000) / 1000})`;
    if (this.ax || this.ay) tr += ` translate(${-this.ax} ${-this.ay})`;
    this.set('transform', tr);
    this.set('opacity', e.o >= 0.999 ? null : n(e.o));
    if (this.aplicaExtra) this.aplicaExtra(e, t, this);
    return e;
  }
  set(attr, v) {
    if (this._ult[attr] === v) return;
    this._ult[attr] = v;
    if (v == null) this.el.removeAttribute(attr); else this.el.setAttribute(attr, v);
  }
}

/* A linha do tempo junta atores, efeitos de câmera, marcas de cena e
   deixas de som. roteiro.js preenche; estúdio e renderizador leem. */
export class Linha {
  constructor({ duracao = 30, fps = 30, bpm = 120, inicioBatida = 0 } = {}) {
    Object.assign(this, { duracao, fps, bpm, inicioBatida });
    this.atores = [];
    this.marcas = [];
    this.antes = []; // funções (t) => void chamadas antes de aplicar os atores
  }
  /** tempo (s) da batida n; aceita frações (n = 4.5 é meio tempo depois da 4ª) */
  batida(n) { return this.inicioBatida + n * 60 / this.bpm; }
  /** tempo do compasso c (4 batidas) */
  compasso(c, b = 0) { return this.batida(c * 4 + b); }
  ator(a) { this.atores.push(a); return a; }
  marca(t, nome) { this.marcas.push({ t, nome }); this.marcas.sort((a, b) => a.t - b.t); return t; }
  aplica(t) {
    for (const f of this.antes) f(t);
    for (const a of this.atores) a.aplica(t);
  }
}

/* ruído suave e determinístico (para tremor de câmera, poeira etc.) */
export function ruido(t, semente = 0) {
  return (Math.sin(t * 13.1 + semente * 7.3) + Math.sin(t * 23.7 + semente * 3.1) * 0.6 + Math.sin(t * 41.3 + semente) * 0.3) / 1.9;
}
/* gerador pseudoaleatório com semente: mesma sequência na prévia e no vídeo */
export function sorteio(semente = 1) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
