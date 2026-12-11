// Mais Humilde: depois dos indicados, uma lista com todas as 11 posições revelada de baixo para cima;
// os três primeiros ficam cobertos e saem nos slides normais de 3º, 2º e 1º.
'use strict';
(() => {
  const { esc, arco, som } = BBK;

  TEMAS.humilde = {
    slides: (c, padrao) => {
      const [cat, ind, ...podio] = padrao(c);
      return [cat, ind, { tipo: 'lista', c }, ...podio];
    },
    monta(el, s) {
      if (s.tipo !== 'lista') return false;
      const r = [...s.c.ranking].sort((a, b) => a.pos - b.pos || a.nome.localeCompare(b.nome));
      el.classList.add('lista-humilde');
      el.innerHTML = `
        <div class="cab-lista">
          <div class="nome-cat ouro sobe" style="--d:0">${esc(s.c.titulo)}</div>
          <div class="sao sobe" style="--d:.15">Todas as posições, da última à primeira</div>
        </div>
        <ol class="ranking">${r.map((o, k) => `
          <li class="linha-rank sobe ${o.pos <= 3 ? 'do-podio' : ''}" data-pos="${o.pos}" style="--d:${(0.3 + k * 0.05).toFixed(2)}">
            <span class="pos-rank">${o.pos}º</span>
            <span class="foto-rank">${arco(o, 46)}</span>
            <span class="nome-rank">${esc(o.nome)}</span>
            <span class="val-rank">${esc(o.valor)}</span>
            <span class="capa-rank">${o.pos <= 3 ? 'no pódio · logo a seguir' : ''}</span>
          </li>`).join('')}
        </ol>`;
      // posições a revelar, da pior para a 4ª
      s.fila = [...new Set(r.filter((o) => o.pos > 3).map((o) => o.pos))].sort((a, b) => b - a);
      return true;
    },
    entra(el, s, ctx) {
      if (s.tipo !== 'lista') return false;
      s.k = 0;
      if (ctx.pular) { s.fila.forEach((p) => abre(el, p, false)); s.k = s.fila.length; }
      return true;
    },
    adianta(el, s) {
      if (s.tipo !== 'lista' || s.k >= s.fila.length) return false;
      abre(el, s.fila[s.k++], true);
      return true;
    },
  };

  function abre(el, pos, comSom) {
    el.querySelectorAll(`.linha-rank[data-pos="${pos}"]`).forEach((li) => li.classList.add('aberta'));
    if (comSom) som.blip();
  }
})();
