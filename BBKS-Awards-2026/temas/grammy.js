// Melhor Álbum de 2026: noite de premiação musical (cortinas de veludo, gramofone dourado, discos de vinil).
// Capas: fotos/<álbum>.jpg; sem ela, uma capa tipográfica gerada.
'use strict';
(() => {
  const { esc, som, efeitosRevelacao } = BBK;
  const LUGAR = { 1: 'Vencedor', 2: 'Segundo lugar', 3: 'Terceiro lugar' };
  const hash = (s) => [...s].reduce((h, ch) => (h * 33 + ch.charCodeAt(0)) >>> 0, 5);

  const GRAMOFONE = `<svg class="gramofone" viewBox="0 0 200 220" aria-hidden="true">
    <defs><linearGradient id="gr-ouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1bf"/><stop offset=".4" stop-color="#d9b45a"/><stop offset=".75" stop-color="#8c6a22"/><stop offset="1" stop-color="#f1d785"/></linearGradient></defs>
    <g fill="url(#gr-ouro)" stroke="#3a2a08" stroke-width="1.2">
      <path d="M98 128 C 92 100, 70 62, 22 18 C 40 8, 62 4, 84 8 C 92 40, 108 84, 112 122 Z"/>
      <ellipse cx="53" cy="13" rx="33" ry="11" transform="rotate(-22 53 13)"/>
      <rect x="100" y="120" width="12" height="40" rx="3"/>
      <ellipse cx="106" cy="166" rx="62" ry="12"/>
      <path d="M48 168 L 60 205 L 152 205 L 164 168 Z"/>
      <rect x="40" y="203" width="132" height="10" rx="3"/>
      <path d="M150 160 C 156 140, 170 132, 178 128" fill="none" stroke="url(#gr-ouro)" stroke-width="5"/>
    </g></svg>`;

  function capa(ind, w) {
    if (ind.fotos.length) return `<div class="album-capa" style="--w:${w}px"><img src="${esc(ind.fotos[0])}" alt=""></div>`;
    const x = hash(ind.nome), hue = x % 360, est = ['bloco', 'disco-sol', 'linhas'][(x >> 5) % 3];
    return `<div class="album-capa gerada ${est}" style="--w:${w}px;--h1:${hue};--h2:${(hue + 150) % 360}">
      <i></i><b class="${ind.nome.length > 18 ? 'longo' : ''}">${esc(ind.nome)}</b></div>`;
  }
  const album = (ind, w, cls = '') => `<div class="album ${cls}" style="--w:${w}px"><div class="vinil"><i></i></div>${capa(ind, w)}</div>`;

  TEMAS.grammy = {
    classe: 'tema-grammy',
    enfeite: () => '<div class="cortina esq"></div><div class="cortina dir"></div><div class="sanefa"></div>',
    monta(el, s) {
      if (s.tipo === 'categoria') {
        el.innerHTML = `
          <div class="sobe" style="--d:0">${GRAMOFONE}</div>
          <div class="kicker sobe" style="--d:.25">${esc(s.c.kicker)}</div>
          <div class="gr-titulo ouro sobe" style="--d:.45">${esc(s.c.titulo)}</div>
          <div class="gr-sub sobe" style="--d:.8">Album of the Year</div>`;
        return true;
      }
      if (s.tipo === 'indicados') {
        const n = s.c.indicados.length, w = n <= 4 ? 300 : n <= 6 ? 230 : 190;
        el.innerHTML = `
          <div class="cab"><div class="nome-cat ouro sobe" style="--d:0">${esc(s.c.titulo)}</div><div class="sao sobe" style="--d:.2">Os indicados são</div></div>
          <div class="gr-grade">${s.c.indicados.map((ind, k) => `
            <div class="gr-ind sobe" style="--d:${(0.4 + k * 0.15).toFixed(2)}">${album(ind, w)}<div class="gr-nome">${esc(ind.nome)}</div></div>`).join('')}
          </div>`;
        return true;
      }
      if (s.tipo === 'revela') {
        const { g } = s, p = g.pos, varios = g.quem.length > 1;
        const w = p === 1 ? (varios ? 300 : 380) : (varios ? 280 : 400);
        el.classList.add('gr-rev', `p${p}`, p === 1 ? 'gr-centro' : 'gr-lado');
        el.innerHTML = `
          ${p === 1 ? `<div class="gr-gramofone-fundo">${GRAMOFONE}</div>` : ''}
          <div class="gr-albuns sobe" style="--d:.1">${g.quem.map((ind) => `<div class="gr-envolto">${album(ind, w, 'fechado')}<div class="gr-capa-preta"><span>${p}º</span></div></div>`).join('')}</div>
          <div class="gr-texto">
            <div class="cat-mini sobe" style="--d:.2">${esc(s.c.titulo)}</div>
            <div class="lugar ${p === 1 ? 'ouro' : p === 2 ? 'prata' : 'bronze'} sobe" style="--d:.3">${LUGAR[p]}${varios ? ' · empate' : ''}</div>
            <div class="camada">
              <div class="suspense gr-envelope sobe" style="--d:.45"><div class="env"><i class="aba"></i><b>✦</b></div><span>${p === 1 ? 'E o prêmio vai para…' : `E o ${['', 'primeiro', 'segundo', 'terceiro'][p]} lugar vai para…`}</span></div>
              <div class="oculto">
                <div class="gr-vencedor">${g.quem.map((i) => esc(i.nome)).join('<br>')}</div>
                <div class="valor">${esc(g.quem[0].valor)}</div>
              </div>
            </div>
          </div>`;
        return true;
      }
      return false;
    },
    aoRevelar(el, s, imediato) {
      el.querySelectorAll('.album').forEach((a) => a.classList.remove('fechado'));
      if (imediato) return;
      som.papel();
      efeitosRevelacao(el, s);
    },
  };
})();
