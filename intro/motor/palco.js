/* Palco 1920×1080: monta o SVG da cena, guarda os recursos visuais
   compartilhados e cria os atores (personagens, textos, faixas, formas).

   Regras de consistência que o palco garante sozinho:
   - um só filtro de traço tremido (#boil) para tudo: personagens, textos,
     formas e transições "fervem" juntos, no mesmo ritmo (8 trocas/s);
   - uma só textura de papel e uma vinheta por cima do quadro inteiro;
   - uma só fonte (Gochi Hand), um só preto de contorno e a mesma paleta. */
import { Ator, sorteio, ruido, clamp } from './tempo.js';
import { PERSONAGENS, ORDEM } from '../gerado/personagens.js';

export const W = 1920, H = 1080;
export const COR = {
  tinta: '#222', papel: '#f6f1e4', papelEscuro: '#e9e0c9', laranja: '#f4a261', laranjaEscuro: '#e07b39',
  vermelho: '#e76f51', amarelo: '#f2c14e', verde: '#2a9d8f', azul: '#457b9d', azulEscuro: '#1d3557',
  cortica: '#b98552', corticaEscura: '#8a5a32', moldura: '#5b3a22', branco: '#fbfaf6',
};
export const FONTE = "'Gochi Hand', cursive";
export { PERSONAGENS, ORDEM };

const NS = 'http://www.w3.org/2000/svg';

export class Palco {
  constructor(alvo, linha) {
    this.linha = linha;
    alvo.innerHTML = `
<svg xmlns="${NS}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="palco" font-family="${FONTE}">
  <defs>
    <filter id="boil" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="1" result="n">
        <animate attributeName="seed" values="1;7;13" dur="0.375s" calcMode="discrete" repeatCount="indefinite"/>
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <filter id="boilForte" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="3" result="n">
        <animate attributeName="seed" values="3;9;15" dur="0.375s" calcMode="discrete" repeatCount="indefinite"/>
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="14" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <clipPath id="clipFoto"><rect x="0" y="0" width="600" height="700"/></clipPath>
    <clipPath id="clipCena"><rect x="-100" y="-100" width="${W + 200}" height="${H + 200}"/></clipPath>
    <radialGradient id="vinheta" cx="50%" cy="50%" r="75%">
      <stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a1008" stop-opacity=".42"/>
    </radialGradient>
    <pattern id="corticaPontos" width="46" height="46" patternUnits="userSpaceOnUse">
      <circle cx="8" cy="10" r="2.4" fill="${COR.corticaEscura}" opacity=".45"/><circle cx="30" cy="6" r="1.6" fill="#d9a774" opacity=".6"/>
      <circle cx="22" cy="28" r="2" fill="${COR.corticaEscura}" opacity=".35"/><circle cx="40" cy="36" r="2.6" fill="${COR.corticaEscura}" opacity=".4"/>
      <circle cx="6" cy="38" r="1.4" fill="#d9a774" opacity=".55"/>
    </pattern>
    <pattern id="hachTinta" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <line x1="0" y1="0" x2="0" y2="9" stroke="${COR.tinta}" stroke-width="2" opacity=".3"/>
    </pattern>
    ${ORDEM.map((id) => PERSONAGENS[id].defs).join('\n')}
  </defs>
  <g class="mundo"><g class="fundo"></g><g class="meio"></g><g class="frente"></g></g>
  <g class="tela"></g>
  <g class="transicao"></g>
  <image class="papel" x="0" y="0" width="${W}" height="${H}" pointer-events="none"/>
  <rect class="vinheta" width="${W}" height="${H}" fill="url(#vinheta)" pointer-events="none"/>
</svg>`;
    this.svg = alvo.querySelector('svg');
    this.camadas = {};
    for (const c of ['mundo', 'fundo', 'meio', 'frente', 'tela', 'transicao']) this.camadas[c] = this.svg.querySelector('.' + c);
    this.svg.querySelector('.papel').setAttribute('href', texturaPapel());
    this.svg.pauseAnimations(); // o tempo dos SVGs animados passa a ser o da linha do tempo

    // câmera: x, y = ponto no centro da tela; z = zoom; r = giro
    this.tremores = [];
    this.camera = linha.ator(new Ator(this.camadas.mundo, { x: W / 2, y: H / 2, z: 1 }, {
      aplica: (e, t, a) => {
        let dx = 0, dy = 0, dr = 0;
        for (const q of this.tremores) {
          const p = (t - q.t) / q.dur;
          if (p < 0 || p > 1) continue;
          const amp = q.amp * (1 - p) ** 2;
          dx += ruido(t * 3, 1) * amp; dy += ruido(t * 3, 2) * amp; dr += ruido(t * 3, 3) * amp * 0.03;
        }
        const n = (v) => Math.round(v * 100) / 100;
        a.set('transform', `translate(${W / 2 + dx} ${H / 2 + dy}) rotate(${n(-e.r + dr)}) scale(${n(e.z * 1000) / 1000}) translate(${n(-e.x)} ${n(-e.y)})`);
        a.set('opacity', null);
      },
    }));
    // a câmera usa as propriedades à sua maneira; neutraliza o transform padrão
    this.camera.aplica = (t) => { const e = this.camera.estado(t); this.camera.aplicaExtra(e, t, this.camera); return e; };
  }

  /** chacoalha a câmera (pancada, chegada de algo pesado) */
  tremor(t, amp = 14, dur = 0.5) { this.tremores.push({ t, amp, dur }); return this; }

  /** sincroniza todos os SVGs animados (piscadas, cabelo, traço tremido) com t */
  tempo(t) { this.svg.setCurrentTime(t); }

  /** cena: grupo invisível no começo, que junta tudo de um trecho.
   *  Todas as peças abaixo aceitam uma cena (ou outro ator) no lugar da camada. */
  cena(camada = 'meio') {
    const c = this.grupo(camada, { o: 0 });
    c.el.setAttribute('clip-path', 'url(#clipCena)'); // nada da cena vaza para a vizinha num chicote
    return c;
  }

  /** grupo vazio com conteúdo SVG livre. camada: 'fundo' | 'meio' | 'frente' |
   *  'tela' (fora da câmera) | 'transicao', ou um ator (fica dentro dele) */
  grupo(camada = 'meio', props = {}, { conteudo = '', ancora = [0, 0], filtro } = {}) {
    const g = document.createElementNS(NS, 'g');
    if (filtro) g.setAttribute('filter', `url(#${filtro})`);
    g.innerHTML = conteudo;
    const dest = camada instanceof Ator ? camada.el : this.camadas[camada];
    if (!dest) throw new Error(`camada desconhecida: ${camada}`);
    dest.appendChild(g);
    return this.linha.ator(new Ator(g, props, { ancora }));
  }

  /** forma desenhada à mão (passa pelo traço tremido) */
  forma(camada, conteudo, props = {}, { ancora = [0, 0] } = {}) {
    return this.grupo(camada, props, { conteudo: `<g stroke="${COR.tinta}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${conteudo}</g>`, filtro: 'boil', ancora });
  }

  /** personagem pronto. Opções:
   *  cenario (true): com o fundo da foto; false = só a pessoa, fundo transparente
   *  moldura ('polaroid' | null): moldura branca com fita, igual ao mural "A Turma"
   *  faixa (true): faixa laranja com o nome
   *  Âncora no centro do desenho (300, 350). Filhos animáveis: .figura .cenario .faixa */
  personagem(id, camada = 'meio', props = {}, { cenario = true, moldura = 'polaroid', faixa = true, girofita = -3 } = {}) {
    const p = PERSONAGENS[id];
    if (!p) throw new Error(`personagem desconhecido: ${id} (use: ${ORDEM.join(', ')})`);
    const a = this.grupo(camada, props, { ancora: [300, 350] });
    a.el.dataset.personagem = id;
    let html = '';
    if (moldura === 'polaroid') {
      html += `<g filter="url(#boil)" stroke="${COR.tinta}" stroke-width="4" stroke-linejoin="round">
        <path d="M-16,-12 L634,-22 L640,826 L-22,834 Z" fill="${COR.tinta}" opacity=".85" transform="translate(16 18)" stroke="none"/>
        <path d="M-26,-26 L626,-30 L630,812 L-30,818 Z" fill="${COR.branco}"/></g>`;
    }
    html += `<g class="foto" ${cenario ? 'clip-path="url(#clipFoto)"' : ''}></g>`;
    a.el.innerHTML = html;
    const foto = a.el.querySelector('.foto');
    const sub = (cls, conteudo, filtro = true) => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', cls);
      g.innerHTML = filtro ? `<g filter="url(#boil)" ${p.attrs}>${conteudo}</g>` : conteudo;
      return g;
    };
    if (cenario) foto.appendChild(sub('cenario', p.cenario));
    foto.appendChild(sub('figura', p.figura));
    if (moldura === 'polaroid') {
      foto.insertAdjacentHTML('beforeend', `<rect width="600" height="700" fill="none" stroke="${COR.tinta}" stroke-width="5" filter="url(#boil)"/>`);
    }
    a.cenario = cenario ? this.linha.ator(new Ator(foto.querySelector('.cenario'))) : null;
    a.figura = this.linha.ator(new Ator(foto.querySelector('.figura'), {}, { ancora: [300, 700] }));
    if (faixa) {
      const fx = sub('faixa', p.faixa);
      a.el.appendChild(fx);
      a.faixa = this.linha.ator(new Ator(fx, {}, { ancora: [448, 660] }));
    }
    if (moldura === 'polaroid') {
      a.el.insertAdjacentHTML('beforeend', `<rect x="230" y="-52" width="140" height="48" fill="#efe3b8" opacity=".85" transform="rotate(${girofita} 300 -28)"/>`);
    }
    a.dados = p;
    return a;
  }

  /** texto em Gochi Hand, letra por letra. Propriedade extra "letras" (0..1)
   *  faz as letras saltarem em sequência; começa em 1 (tudo visível). */
  texto(str, camada = 'tela', props = {}, { tam = 120, cor = COR.tinta, contorno = COR.papel, larg = 14, meio = true, espaco = 0.02, giro = 0 } = {}) {
    const a = this.grupo(camada, { letras: 1, ...props }, { filtro: 'boil' });
    const linha = document.createElementNS(NS, 'g');
    a.el.appendChild(linha);
    const letras = [...str].map((ch) => {
      const g = document.createElementNS(NS, 'g');
      const tx = document.createElementNS(NS, 'text');
      tx.textContent = ch;
      Object.entries({ 'font-size': tam, fill: cor, 'text-anchor': 'middle', 'font-family': FONTE }).forEach(([k, v]) => tx.setAttribute(k, v));
      if (contorno) { tx.setAttribute('stroke', contorno); tx.setAttribute('stroke-width', larg); tx.setAttribute('paint-order', 'stroke'); tx.setAttribute('stroke-linejoin', 'round'); }
      g.appendChild(tx); linha.appendChild(g);
      return { g, tx, ch };
    });
    // mede cada letra (a fonte já precisa estar carregada)
    let x = 0;
    const pos = letras.map((l) => { const w = l.ch === ' ' ? tam * 0.3 : l.tx.getComputedTextLength(); const c = x + w / 2; x += w + tam * espaco; return c; });
    const total = x - tam * espaco;
    const sorte = sorteio(str.length * 31 + tam);
    letras.forEach((l, i) => { l.x = pos[i] - (meio ? total / 2 : 0); l.giro = giro + (sorte() - 0.5) * 6; });
    a.largura = total;
    const base = a.aplicaExtra;
    a.aplicaExtra = (e, t) => {
      const n = letras.length, prog = clamp(e.letras) * (n + 1.5);
      letras.forEach((l, i) => {
        const p = clamp((prog - i) / 2.5);
        const s = p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.70158 * (p - 1) ** 3 + 1.70158 * (p - 1) ** 2;
        const v = s <= 0.001 ? 'scale(0)' : `translate(${l.x.toFixed(1)} ${((1 - p) * tam * 0.35).toFixed(1)}) rotate(${l.giro.toFixed(1)}) scale(${s.toFixed(3)})`;
        if (l._v !== v) { l.g.setAttribute('transform', v); l._v = v; }
      });
      if (base) base(e, t);
    };
    /** revela as letras uma a uma entre t e t+dur, com um som por letra */
    a.revela = (t, dur, som, efeito = 'tique') => {
      a.base.letras = 0; // antes de t nenhuma letra aparece
      a.vai(t, dur, { letras: 1 }, 'linear');
      if (som) letras.forEach((l, i) => { if (l.ch !== ' ') som.efeito(efeito, t + (dur * i) / (letras.length + 1.5), { tom: 0.9 + (i % 4) * 0.08, vol: 0.6 }); });
      return a;
    };
    return a;
  }

  /** faixa laranja com texto, no mesmo desenho das faixas de nome */
  faixa(str, camada = 'tela', props = {}, { tam = 90, cor = COR.laranja, giro = -2.5 } = {}) {
    const a = this.grupo(camada, { r: giro, ...props }, { filtro: 'boil' });
    const tx = document.createElementNS(NS, 'text');
    tx.textContent = str;
    Object.entries({ 'font-size': tam, 'text-anchor': 'middle', 'font-family': FONTE, fill: COR.tinta }).forEach(([k, v]) => tx.setAttribute(k, v));
    a.el.appendChild(tx);
    const w = tx.getComputedTextLength() + tam * 0.9, h = tam * 1.25;
    tx.setAttribute('y', tam * 0.34);
    a.el.insertAdjacentHTML('afterbegin', `<g stroke="${COR.tinta}" stroke-width="4" stroke-linejoin="round">
      <path d="M${-w / 2 + 14},${-h / 2 + 12} L${w / 2 + 6},${-h / 2 + 18} L${w / 2 + 12},${h / 2 + 12} L${-w / 2 + 8},${h / 2 + 16} Z" fill="${COR.tinta}" stroke="none"/>
      <path d="M${-w / 2},${-h / 2} L${w / 2 - 6},${-h / 2 + 6} L${w / 2},${h / 2} L${-w / 2 + 4},${h / 2 + 6} Z" fill="${cor}"/></g>`);
    a.largura = w;
    return a;
  }

  /** mural de cortiça do tamanho da tela (o mesmo do "A Turma") */
  mural(camada = 'fundo', props = {}) {
    return this.grupo(camada, props, { filtro: 'boil', conteudo: `
      <rect x="-200" y="-200" width="${W + 400}" height="${H + 400}" fill="${COR.moldura}"/>
      <rect x="-120" y="-120" width="${W + 240}" height="${H + 240}" fill="${COR.cortica}" stroke="${COR.tinta}" stroke-width="5"/>
      <rect x="-120" y="-120" width="${W + 240}" height="${H + 240}" fill="url(#corticaPontos)"/>` });
  }

  /** fundo de papel liso numa cor, com hachuras leves nas bordas */
  fundo(cor = COR.papel, camada = 'fundo', props = {}) {
    return this.grupo(camada, props, { filtro: 'boil', conteudo: `
      <rect x="-400" y="-300" width="${W + 800}" height="${H + 600}" fill="${cor}"/>
      <path d="M-400,-300 L${W + 400},-300 L${W + 400},60 C1400,20 500,90 -400,40 Z" fill="url(#hachTinta)" opacity=".5"/>
      <path d="M-400,${H + 300} L${W + 400},${H + 300} L${W + 400},${H - 40} C1300,${H - 90} 600,${H - 20} -400,${H - 60} Z" fill="url(#hachTinta)" opacity=".5"/>` });
  }

  /** confete de papel caindo a partir de t (física calculada, não simulada) */
  confete(t0, camada = 'tela', { n = 140, dur = 4, cores = [COR.laranja, COR.vermelho, COR.amarelo, COR.verde, COR.azul, COR.branco], semente = 7 } = {}) {
    const a = this.grupo(camada, {}, {});
    const r = sorteio(semente);
    const ps = Array.from({ length: n }, () => {
      const el = document.createElementNS(NS, 'rect');
      const w = 10 + r() * 14, h = 6 + r() * 8;
      Object.entries({ x: -w / 2, y: -h / 2, width: w, height: h, fill: cores[Math.floor(r() * cores.length)], stroke: COR.tinta, 'stroke-width': 1.5 }).forEach(([k, v]) => el.setAttribute(k, v));
      a.el.appendChild(el);
      return { el, x0: r() * W, y0: -40 - r() * 300, vx: (r() - 0.5) * 220, vy: 120 + r() * 260, rot: r() * 360, vr: (r() - 0.5) * 720, bal: 20 + r() * 40, fb: r() * 6 };
    });
    a.aplicaExtra = (e, t) => {
      const dt = t - t0;
      for (const p of ps) {
        if (dt < 0 || dt > dur + 2) { if (p._v !== 'none') { p.el.setAttribute('display', 'none'); p._v = 'none'; } continue; }
        const x = p.x0 + p.vx * dt + Math.sin(dt * 3 + p.fb) * p.bal;
        const y = p.y0 + p.vy * dt + 160 * dt * dt;
        const v = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(p.rot + p.vr * dt).toFixed(0)}) scale(1 ${Math.cos(dt * 6 + p.fb).toFixed(2)})`;
        if (p._v !== v) { p.el.removeAttribute('display'); p.el.setAttribute('transform', v); p._v = v; }
      }
    };
    return a;
  }
}

/* textura de papel pintada uma vez num canvas (mais leve que um filtro
   de ruído em tela cheia, e idêntica em todos os quadros) */
function texturaPapel() {
  const c = document.createElement('canvas');
  c.width = W / 2; c.height = H / 2;
  const g = c.getContext('2d');
  const img = g.createImageData(c.width, c.height);
  const r = sorteio(42);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = r() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 22 + r() * 12;
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}
