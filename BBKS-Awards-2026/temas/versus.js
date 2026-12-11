// Melhores Inimigos dos BBKS: tela de jogo de luta, cada dupla com duas fotos e um VS no meio.
'use strict';
(() => {
  const { esc, som, espera, flash, confete } = BBK;
  const LUGAR = { 1: 'Primeiro lugar', 2: 'Segundo lugar', 3: 'Terceiro lugar' };

  // "Calvo e Lua" → dois lados, cada um com foto (se só houver uma, ela vale para os dois lados)
  function lados(ind) {
    // aqui é um contra o outro: cada lado com a foto da própria pessoa, nunca a foto da dupla junta
    if (ind.lados && ind.lados.length === 2) {
      const [a, b] = ind.lados;
      return [{ nome: a.nome, foto: a.foto || b.foto }, { nome: b.nome, foto: b.foto || a.foto }];
    }
    const nomes = ind.nome.split(/\s+e\s+/);
    const a = nomes[0] || ind.nome, b = nomes.slice(1).join(' e ') || '?';
    const fa = ind.fotos[0] || null, fb = ind.fotos[1] || ind.fotos[0] || null;
    return [{ nome: a, foto: fa }, { nome: b, foto: fb }];
  }
  const rosto = (l, cls) => `<div class="vs-rosto ${cls}">${l.foto ? `<img src="${esc(l.foto)}" alt="">` : `<b>${esc(l.nome[0])}</b>`}</div>`;

  function dupla(ind, w) {
    const [a, b] = lados(ind);
    return `<div class="vs-dupla" style="--w:${w}px">
      ${rosto(a, 'a')}${rosto(b, 'b')}<i class="vs-raio"></i><span class="vs-selo">VS</span>
      <div class="vs-nomes"><b>${esc(a.nome)}</b><span>vs</span><b>${esc(b.nome)}</b></div></div>`;
  }

  TEMAS.versus = {
    classe: 'tema-versus',
    enfeite: () => '<div class="vs-fundo-a"></div><div class="vs-fundo-b"></div><div class="vs-diagonal"></div>',
    monta(el, s) {
      if (s.tipo === 'categoria') {
        el.innerHTML = `
          <div class="vs-k sobe" style="--d:0">${esc(s.c.kicker)}</div>
          <div class="vs-titulo sobe" style="--d:.2">${esc(s.c.titulo)}</div>
          <div class="vs-grande sobe" style="--d:.6">VS</div>`;
        return true;
      }
      if (s.tipo === 'indicados') {
        el.innerHTML = `
          <div class="vs-cab sobe" style="--d:0">Escolha seus rivais</div>
          <div class="vs-grade">${s.c.indicados.map((ind, k) => `<div class="sobe" style="--d:${(0.3 + k * 0.18).toFixed(2)}">${dupla(ind, 540)}</div>`).join('')}</div>`;
        return true;
      }
      if (s.tipo === 'revela') {
        const { g } = s, p = g.pos, ind = g.quem[0];
        const [a, b] = lados(ind);
        el.classList.add('vs-rev', `p${p}`);
        el.innerHTML = `
          <div class="vs-barras sobe" style="--d:0">
            <div class="vs-barra a"><b>${esc(a.nome)}</b><i></i></div>
            <div class="vs-relogio">${p}<span class="ord">º</span></div>
            <div class="vs-barra b"><b>${esc(b.nome)}</b><i></i></div>
          </div>
          <div class="vs-arena">
            <div class="vs-lutador a">${rosto(a, 'a')}<div class="vs-sombra">?</div></div>
            <div class="vs-centro"><span class="vs-selo grande">VS</span></div>
            <div class="vs-lutador b">${rosto(b, 'b')}<div class="vs-sombra">?</div></div>
          </div>
          <div class="camada vs-baixo">
            <div class="suspense vs-vai">${LUGAR[p]} · quem são os rivais?</div>
            <div class="oculto"><div class="vs-placa">${LUGAR[p]}</div><div class="vs-nome">${g.quem.map((i) => esc(i.nome)).join(' · ')}</div><div class="vs-val">${esc(ind.valor)}</div></div>
          </div>
          <div class="vs-lutem">${p === 1 ? 'K.O.!' : 'LUTEM!'}</div>`;
        return true;
      }
      return false;
    },
    aoRevelar(el, s, imediato) {
      if (imediato) return;
      som.soco(); espera(160, () => som.soco()); espera(420, () => { som.baque(); flash(); });
      const pc = BBK.$('#palco'); pc.classList.remove('treme'); void pc.offsetWidth; pc.classList.add('treme');
      confete.lanca(s.g.pos === 1 ? 'chuva' : 'explosao', 'versus');
      if (s.g.pos === 1) { espera(500, () => som.fanfarra()); espera(2800, () => el.classList.add('completo')); }
    },
  };
})();
