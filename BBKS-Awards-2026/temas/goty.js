// GOTY 2026: visual de premiação de videogame (preto, laranja, cortes angulares, capas de jogo).
// Sem capa em fotos/<jogo>.jpg, cada jogo ganha uma capa gerada com o título.
'use strict';
(() => {
  const { esc, som, efeitosRevelacao } = BBK;
  const LUGAR = { 1: 'Jogo do Ano', 2: '2º lugar', 3: '3º lugar' };

  const hash = (s) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  function capa(ind, w) {
    const h = Math.round(w * 4 / 3);
    if (ind.fotos.length) return `<div class="capa" style="--w:${w}px;--h:${h}px"><img src="${esc(ind.fotos[0])}" alt=""></div>`;
    const x = hash(ind.nome), hue = x % 360, hue2 = (hue + 40 + (x >> 8) % 80) % 360;
    const forma = ['circulo', 'losango', 'faixas', 'quadricula'][(x >> 4) % 4];
    return `<div class="capa gerada ${forma}" style="--w:${w}px;--h:${h}px;--h1:${hue};--h2:${hue2}">
      <i class="arte"></i><b class="${ind.nome.length > 16 ? 'longo' : ''}">${esc(ind.nome)}</b><span>BBKS GAMES</span></div>`;
  }
  const carta = (ind, w, pos) => `
    <div class="goty-carta" style="--w:${w}px">
      <div class="lado frente">${capa(ind, w)}</div>
      <div class="lado verso"><span class="g-logo">G</span><small>${pos ? `${pos}º` : ''}</small></div>
    </div>`;

  TEMAS.goty = {
    classe: 'tema-goty',
    enfeite: () => '<div class="goty-faixa f1"></div><div class="goty-faixa f2"></div><div class="goty-faixa f3"></div><div class="goty-chao"></div>',
    monta(el, s) {
      if (s.tipo === 'categoria') {
        el.innerHTML = `
          <div class="goty-k sobe" style="--d:0">${esc(s.c.kicker)}</div>
          <div class="goty-titulo sobe" style="--d:.25"><span>Game of the Year</span><b>${esc(s.c.titulo)}</b></div>
          <div class="goty-sub sobe" style="--d:.6">Jogo do Ano</div>`;
        return true;
      }
      if (s.tipo === 'indicados') {
        const n = s.c.indicados.length, w = n <= 5 ? 280 : 230;
        el.innerHTML = `
          <div class="goty-cab sobe" style="--d:0"><b>${esc(s.c.titulo)}</b><span>Indicados</span></div>
          <div class="goty-grade">${s.c.indicados.map((ind, k) => `
            <div class="goty-ind sobe" style="--d:${(0.35 + k * 0.14).toFixed(2)}">${capa(ind, w)}<div class="g-nome">${esc(ind.nome)}</div></div>`).join('')}
          </div>`;
        return true;
      }
      if (s.tipo === 'revela') {
        const { g } = s, p = g.pos, um = g.quem.length === 1;
        const vai = p === 1 ? 'E o Jogo do Ano vai para…' : `E o ${p}º lugar vai para…`;
        const w = p === 1 ? (um ? 380 : 300) : (um ? 360 : 280);
        el.classList.add(`p${p}`, 'goty-rev');
        el.innerHTML = `
          <div class="goty-raios"></div>
          <div class="goty-lugar sobe" style="--d:0"><span>${esc(s.c.titulo)}</span><b>${LUGAR[p]}</b></div>
          <div class="goty-cartas sobe" style="--d:.15">${g.quem.map((ind) => carta(ind, w, p)).join('')}</div>
          <div class="camada goty-baixo">
            <div class="suspense goty-vai">${vai}</div>
            <div class="oculto">
              <div class="goty-nome">${g.quem.map((i) => esc(i.nome)).join(' <i>&amp;</i> ')}</div>
              <div class="goty-val">${esc(g.quem[0].valor)}</div>
            </div>
          </div>`;
        return true;
      }
      return false;
    },
    aoRevelar(el, s, imediato) {
      if (imediato) return;
      som.whoosh(0, 0.35);
      efeitosRevelacao(el, s, { confete: 'goty' });
    },
  };
})();
