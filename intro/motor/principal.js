/* Ponto de entrada: monta linha do tempo, palco, som e transições, roda o
   roteiro e abre o estúdio, ou, com ?render, expõe a API do renderizador. */
import { Linha } from './tempo.js';
import { Palco } from './palco.js';
import { Som } from './som.js';
import { Transicoes } from './transicoes.js';
const params = new URLSearchParams(location.search);
const render = params.has('render');
// ?roteiro=cenas/bar abre outro roteiro (padrão: roteiro.js)
const nome = /^[\w/-]+$/.test(params.get('roteiro') || '') ? params.get('roteiro') : 'roteiro';
const roteiro = await import(`../${nome}.js`);
document.title = `${nome} · estúdio BBKS`;
document.documentElement.classList.toggle('modo-render', render);

await document.fonts.load("120px 'Gochi Hand'");
await document.fonts.ready;

const linha = new Linha(roteiro.config);
const palco = new Palco(document.getElementById('palco'), linha);
const som = new Som(linha);
const tr = new Transicoes(palco, som);
const B = (n) => linha.batida(n);
const C = (c, b = 0) => linha.compasso(c, b);
await roteiro.default({ palco, linha, som, tr, B, C });

function quadro(t) {
  palco.tempo(t);
  linha.aplica(t);
}

if (render) {
  await palco.svg.querySelector('.papel').decode?.().catch(() => {});
  window.__intro = {
    duracao: linha.duracao,
    fps: linha.fps,
    seek(t) { quadro(t); return t; },
    async wav() {
      const buf = new Uint8Array(await som.renderiza());
      let s = '';
      for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
      return btoa(s);
    },
    pronto: true,
  };
  quadro(0);
} else {
  const { Estudio } = await import('./estudio.js');
  new Estudio({ linha, palco, som, quadro });
}
