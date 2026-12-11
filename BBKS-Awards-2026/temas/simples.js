// Temas que mudam só o visual dos slides normais: preto e branco, amor e amiguinhos.
'use strict';
(() => {
  const { efeitosRevelacao, esc } = BBK;

  // Babaca mais Heterossexualista: a tela inteira em preto e branco
  TEMAS.pb = { classe: 'tema-pb' };

  // Melhor Casal
  TEMAS.amor = {
    classe: 'tema-amor',
    enfeite: () => Array.from({ length: 26 }, () => {
      const x = Math.random() * 100, s = 18 + Math.random() * 42, t = 9 + Math.random() * 12, d = -Math.random() * 20;
      return `<i class="coracao" style="left:${x}%;--s:${s}px;--t:${t}s;--d:${d}s;--o:${(0.15 + Math.random() * 0.4).toFixed(2)}"></i>`;
    }).join(''),
    // cada colocação: as duas fotos do casal lado a lado, uma inclinada para a outra
    monta(el, s) {
      if (s.tipo !== 'revela') return false;
      BBK.montaRevela(el, s);
      el.querySelectorAll('.arco').forEach((a, k) => {
        const ind = s.g.quem[k];
        if (ind) a.outerHTML = casalzinho(ind, parseFloat(a.style.getPropertyValue('--w')) || 330, s.g.pos);
      });
      return true;
    },
    aoRevelar: (el, s) => efeitosRevelacao(el, s, { confete: 'amor' }),
  };
  function casalzinho(ind, w, p) {
    const ls = ind.lados || [{ nome: ind.nome, foto: ind.fotos[0] || null }, { nome: '', foto: ind.fotos[1] || null }];
    const foto = (l) => (l.foto ? `<img src="${esc(l.foto)}" alt="">` : `<div class="cz-mono"><span>${esc((l.nome || '?').replace(/^[^\p{L}\p{N}]+/u, '').charAt(0).toUpperCase())}</span></div>`);
    const curto = (n) => n.replace(/\s*\(.*?\)\s*/g, ' ').trim();
    return `<div class="casalzinho veu-arco" style="--w:${w}px">
      ${ls.map((l, k) => `<div class="cz cz-${k ? 'b' : 'a'}"><div class="cz-foto">${foto(l)}</div><span>${esc(curto(l.nome))}</span></div>`).join('')}
      <i class="cz-coracao">♥</i>
      <div class="veu"><div class="medalha p${p}"><b>${p}<sup>º</sup></b></div></div></div>`;
  }

  // Melhor Amizade dos BBKS
  const DOODLES = ['★', '✿', '♥', '☺', '✌', '☀', '✦', '♪'];
  TEMAS.amizade = {
    classe: 'tema-amizade',
    enfeite: () => Array.from({ length: 30 }, (_, k) => {
      const x = Math.random() * 100, y = Math.random() * 100;
      return `<i class="doodle c${k % 6}" style="left:${x}%;top:${y}%;--r:${(Math.random() * 60 - 30).toFixed(0)}deg">${DOODLES[k % DOODLES.length]}</i>`;
    }).join('') + '<div class="nuvem n1"></div><div class="nuvem n2"></div><div class="nuvem n3"></div>',
    aoRevelar: (el, s) => efeitosRevelacao(el, s, { confete: 'amizade' }),
  };
})();
