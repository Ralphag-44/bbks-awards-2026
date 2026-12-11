// Documentos secretos: Pior Take do Wendel e Melhor Namorada da História do Wendel.
// Antes do Pior Take há a transição: o último slide da categoria anterior vira gravação de câmera, pausa,
// entra uma pasta TOP SECRET que se abre e mostra a próxima categoria.
'use strict';
(() => {
  const { esc, som, espera, flash, confete, DADOS } = BBK;
  const ehFrase = (n) => /^[“"]/.test(n);
  const numero = (c) => (c.kicker.match(/\d+/) || ['00'])[0].padStart(2, '0');

  function pasta(c) {
    return `
      <div class="pasta">
        <div class="pasta-fundo">
          <div class="folha-dossie">
            <div class="dossie-topo"><span>BBKS · SERVIÇO DE INTELIGÊNCIA</span><span>DOSSIÊ Nº ${numero(c)}</span></div>
            <div class="dossie-k">${esc(c.kicker)}</div>
            <div class="dossie-titulo" data-texto="${esc(c.titulo)}"></div>
            <div class="dossie-linhas"><i style="width:82%"></i><i style="width:64%"></i><i class="tarja" style="width:40%"></i><i style="width:71%"></i></div>
            <div class="carimbo confidencial">CONFIDENCIAL</div>
          </div>
        </div>
        <div class="pasta-capa">
          <div class="pasta-aba">DOSSIÊ Nº ${numero(c)}</div>
          <div class="pasta-etiqueta">ARQUIVO BBKS · ACESSO RESTRITO</div>
          <div class="carimbo top-secret">TOP SECRET</div>
        </div>
      </div>`;
  }

  function ficha(ind, k = 0) {
    if (ehFrase(ind.nome)) {
      return `<div class="ficha transcricao"><div class="ficha-cab">TRANSCRIÇÃO Nº ${String(k + 1).padStart(3, '0')}</div>
        <div class="ficha-frase">${esc(ind.nome)}</div><div class="ficha-pe">FONTE: W. · ÁUDIO INTERCEPTADO</div><i class="clipe"></i></div>`;
    }
    const foto = ind.fotos.length ? `<img src="${esc(ind.fotos[0])}" alt="">` : '<div class="silhueta"><i></i><b>SEM FOTO</b></div>';
    return `<div class="ficha pessoa"><div class="ficha-cab">FICHA Nº ${String(k + 1).padStart(3, '0')}</div>
      <div class="ficha-foto">${foto}</div><div class="ficha-nome">${esc(ind.nome)}</div><div class="ficha-pe">SITUAÇÃO: ARQUIVADO</div><i class="clipe"></i></div>`;
  }

  function digita(el, rapido) {
    const alvo = el.querySelector('.dossie-titulo');
    if (!alvo) return;
    const txt = alvo.dataset.texto;
    if (rapido) { alvo.textContent = txt; el.classList.add('digitado'); return; }
    let i = 0;
    const passo = () => {
      if (!el.isConnected || el.classList.contains('digitado')) return;
      alvo.textContent = txt.slice(0, ++i);
      if (txt[i - 1] !== ' ') som.maquina();
      if (i < txt.length) setTimeout(passo, 55 + Math.random() * 40);
      else el.classList.add('digitado');
    };
    passo();
  }

  // estado final da transição/capa
  const FASES = ['gravando', 'pausado', 'escuro', 'com-pasta', 'carimbado', 'aberta'];
  function finaliza(el) { el.classList.add(...FASES); digita(el, true); }

  TEMAS.secreto = {
    classe: 'tema-secreto',
    enfeite: () => '<div class="luminaria"></div><div class="papel-solto p1"></div><div class="papel-solto p2"></div>',
    slides: (c, padrao) => {
      const [cat, ...resto] = padrao(c);
      if (c.id === 'wendel-take') return [{ tipo: 'fita', c, menu: true, classe: 'tema-secreto tema-fita' }, ...resto];
      return [cat, ...resto];
    },
    monta(el, s) {
      if (s.tipo === 'fita') {
        // o slide que estava na tela logo antes (último passo da categoria anterior, seja qual for a ordem)
        const i = BBK.slides.indexOf(s);
        const ultimo = i > 0 ? BBK.slides[i - 1] : null;
        let quadro = '';
        if (ultimo && ultimo.tipo !== 'abertura') {
          const antes = BBK.monta(ultimo);
          antes.classList.add('entra', 'revelado', 'completo', 'congelado');
          quadro = antes.outerHTML;
        }
        el.innerHTML = `
          <div class="vhs">
            <div class="vhs-quadro">${quadro}</div>
            <div class="vhs-linhas"></div><div class="vhs-faixa"></div>
            <div class="vhs-ui">
              <span class="rec"><i></i>REC</span><span class="pause">❚❚ PAUSE</span>
              <span class="tc">00:00:00:00</span><span class="sp">SP</span><span class="bat"><i></i><i></i><i></i></span>
              <span class="data">DEZ. 10 2026 · 19:58</span>
              <b class="canto a"></b><b class="canto b"></b><b class="canto c"></b><b class="canto d"></b>
            </div>
          </div>
          <div class="mesa">${pasta(s.c)}</div>`;
        return true;
      }
      if (s.tipo === 'categoria') {
        el.innerHTML = `<div class="mesa">${pasta(s.c)}</div>`;
        return true;
      }
      if (s.tipo === 'indicados') {
        const fr = s.c.indicados.every((i) => ehFrase(i.nome));
        el.innerHTML = `
          <div class="sec-cab sobe" style="--d:0"><span>DOSSIÊ Nº ${numero(s.c)} · ANEXO A</span><b>${esc(s.c.titulo)}</b><small>${fr ? 'Declarações sob investigação' : 'Pessoas de interesse'}</small></div>
          <div class="sec-grade ${fr ? 'frases' : ''}">${s.c.indicados.map((ind, k) =>
            `<div class="sec-item sobe" style="--d:${(0.35 + k * 0.15).toFixed(2)};--r:${((k * 37) % 7) - 3}deg">${ficha(ind, k)}</div>`).join('')}</div>`;
        return true;
      }
      if (s.tipo === 'revela') {
        const { g } = s, p = g.pos;
        const res = p === 1 ? 'VENCEDOR' : `${p}º LUGAR`;
        el.classList.add('sec-rev', `p${p}`);
        el.innerHTML = `
          <div class="dossie-aberto sobe" style="--d:.05">
            <div class="pagina esq">${g.quem.map((ind, k) => ficha(ind, k)).join('')}</div>
            <div class="pagina dir">
              <div class="rel-cab">RELATÓRIO DE CLASSIFICAÇÃO<small>DOSSIÊ Nº ${numero(s.c)} · ANEXO B</small></div>
              <dl class="rel">
                <dt>Categoria</dt><dd>${esc(s.c.titulo)}</dd>
                <dt>Colocação</dt><dd class="col">${p}º LUGAR</dd>
                <dt>Resultado</dt><dd class="redigido"><span>${g.quem.map((i) => esc(i.nome)).join('<br>')}</span><i class="tarja-preta"></i></dd>
                <dt>Pontuação</dt><dd class="redigido"><span>${esc(g.quem[0].valor)}</span><i class="tarja-preta"></i></dd>
              </dl>
              <div class="rel-vai suspense">Abrindo o arquivo…</div>
              <div class="carimbo resultado">${res}</div>
            </div>
          </div>`;
        return true;
      }
      return false;
    },
    entra(el, s, ctx) {
      if (s.tipo === 'categoria') {
        if (ctx.pular) { finaliza(el); return true; }
        el.classList.add('escuro', 'com-pasta');
        espera(900, () => { el.classList.add('carimbado'); som.baque(); });
        espera(1900, () => { el.classList.add('aberta'); som.papel(); });
        espera(2700, () => digita(el));
        return true;
      }
      if (s.tipo !== 'fita') return false;
      if (ctx.pular) { finaliza(el); return true; }
      el.classList.add('gravando');
      // contador de tempo da câmera
      const t0 = performance.now(), tc = el.querySelector('.tc');
      const corre = () => {
        if (!el.isConnected || el.classList.contains('pausado')) return;
        const f = Math.floor((performance.now() - t0) / (1000 / 30));
        const ss = Math.floor(f / 30) + 12, qq = f % 30;
        tc.textContent = `00:14:${String(ss).padStart(2, '0')}:${String(qq).padStart(2, '0')}`;
        requestAnimationFrame(corre);
      };
      requestAnimationFrame(corre);
      espera(2600, () => { el.classList.add('pausado'); som.clique(); som.estatica(0.7); });
      espera(3900, () => { el.classList.add('escuro'); });
      espera(4300, () => { el.classList.add('com-pasta'); som.whoosh(0, 0.4); });
      espera(5200, () => { el.classList.add('carimbado'); som.baque(); });
      espera(6400, () => { el.classList.add('aberta'); som.papel(); });
      espera(7300, () => digita(el));
      return true;
    },
    adianta(el, s) {
      if ((s.tipo === 'fita' || s.tipo === 'categoria') && !el.classList.contains('digitado')) { finaliza(el); return true; }
      return false;
    },
    aoRevelar(el, s, imediato) {
      if (imediato) return;
      som.papel();
      espera(500, () => som.baque());
      if (s.g.pos === 1) { espera(500, () => { flash(); som.fanfarra(); confete.lanca('chuva', 'papel'); }); espera(2800, () => el.classList.add('completo')); }
      else espera(500, () => confete.lanca('explosao', 'papel'));
    },
  };
})();
