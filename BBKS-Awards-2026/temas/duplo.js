// Babaca mais Feliz e Babaca mais Triste: premiação conjunta.
// Título conjunto → indicados do Feliz → indicados do Triste → 3º, 2º e 1º com a tela dividida
// (em cima o Feliz, ensolarado; embaixo o Triste, chuvoso), revelados ao mesmo tempo.
'use strict';
(() => {
  const { esc, som, espera, flash, confete, arco, LUGAR, DADOS, subtitulo } = BBK;

  function metade(c, g, lado, p) {
    if (!g) return `<div class="metade ${lado}"><div class="m-vazio">Sem ${p}º lugar</div></div>`;
    const w = g.quem.length > 1 ? 230 : 290;
    return `
      <div class="metade ${lado}">
        <div class="m-fotos sobe" style="--d:.1">${g.quem.map((ind) => arco(ind, w, lado === 'feliz' ? '' : 'prata', p)).join('')}</div>
        <div class="m-texto">
          <div class="cat-mini sobe" style="--d:.2">${esc(c.titulo)}</div>
          <div class="m-lugar sobe" style="--d:.3">${LUGAR[p]}</div>
          <div class="camada">
            <div class="suspense m-vai sobe" style="--d:.45">${lado === 'feliz' ? 'E o sorriso vai para…' : 'E as lágrimas vão para…'}</div>
            <div class="oculto"><div class="m-nome">${g.quem.map((i) => esc(i.nome)).join(' & ')}</div>
              <div class="m-val">${esc(g.quem[0].valor)}${subtitulo(g.quem[0]) ? ` · ${esc(subtitulo(g.quem[0]))}` : ''}</div></div>
          </div>
        </div>
      </div>`;
  }

  const sol = '<div class="sol"><i></i></div><div class="raios-sol"></div>';
  const chuva = '<div class="chuva"></div><div class="chuva c2"></div><div class="nuvem-escura"></div>';

  TEMAS.duplo = {
    slides(c) {
      if (c.id === 'feliz') return [];
      const feliz = DADOS.categorias.find((x) => x.id === 'feliz');
      const triste = c;
      const g = (cat, p) => cat.podio.find((x) => x.pos === p);
      return [
        { tipo: 'categoria-duplo', c: feliz, c2: triste, menu: true, rotulo: 'Babaca mais Feliz & mais Triste', classe: 'tema-duplo' },
        { tipo: 'indicados', c: feliz, classe: 'tema-duplo-ind tema-feliz' },
        { tipo: 'indicados', c: triste, classe: 'tema-duplo-ind tema-triste' },
        ...[3, 2, 1].filter((p) => g(feliz, p) || g(triste, p))
          .map((p) => ({ tipo: 'revela-duplo', c: feliz, c2: triste, g: g(feliz, p) || g(triste, p), gf: g(feliz, p), gt: g(triste, p), p, classe: 'tema-duplo' })),
      ];
    },
    monta(el, s) {
      if (s.tipo === 'categoria-duplo') {
        const n = (c) => (c.kicker.match(/\d+/) || [''])[0];
        el.innerHTML = `
          <div class="metade feliz">${sol}<div class="d-k sobe" style="--d:0">Categoria ${n(s.c)}</div><div class="d-titulo sobe" style="--d:.25">${esc(s.c.titulo)}</div></div>
          <div class="metade triste">${chuva}<div class="d-titulo sobe" style="--d:.55">${esc(s.c2.titulo)}</div><div class="d-k sobe" style="--d:.8">Categoria ${n(s.c2)}</div></div>
          <div class="d-meio sobe" style="--d:.9"><span>&amp;</span></div>`;
        return true;
      }
      if (s.tipo === 'revela-duplo') {
        el.classList.add('revela', 'duplo-rev', `p${s.p}`);
        el.innerHTML = `
          <div class="fundo-metade feliz">${sol}</div><div class="fundo-metade triste">${chuva}</div>
          ${metade(s.c, s.gf, 'feliz', s.p)}${metade(s.c2, s.gt, 'triste', s.p)}
          <div class="d-meio"><div class="medalha p${s.p}"><b>${s.p}<sup>º</sup></b></div></div>`;
        return true;
      }
      return false;
    },
    aoRevelar(el, s, imediato) {
      if (imediato) return;
      flash();
      som.prato(s.p === 1 ? 1.3 : 0.8);
      confete.lanca('meia-cima', 'sol');
      if (s.p === 1) { espera(200, () => som.fanfarra()); espera(2600, () => som.trombone()); }
      else espera(900, () => som.trombone());
    },
  };
})();
