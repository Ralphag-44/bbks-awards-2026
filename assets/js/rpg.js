/* =========================================================
   Ecos do Caos e da Harmonia — interface especial da pergunta
   do RPG. É a mesma para todos os temas.
   Cenário: noite índigo, lua cheia, sakura, lanternas de pedra
   e tentáculos roxos do caos. Cada personagem tem um emblema e
   uma animação própria (no hover, ou ao tocar no celular).
   Visual em assets/css/rpg.css.
   ========================================================= */
(() => {
  const ICON = {
    // poder mental
    mental: `<svg viewBox="0 0 48 48"><path d="M5 24c5-8 11.5-12 19-12s14 4 19 12c-5 8-11.5 12-19 12S10 32 5 24z"/><circle cx="24" cy="24" r="6.5"/><circle cx="24" cy="24" r="2.4" class="f"/><path d="M24 4v4M24 40v4M8 9l3 3M40 9l-3 3M8 39l3-3M40 39l-3-3"/></svg>`,
    // tiro de fuzil
    fuzil: `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="14"/><circle cx="24" cy="24" r="6"/><path d="M24 3v12M24 33v12M3 24h12M33 24h12"/><circle cx="24" cy="24" r="1.8" class="f"/></svg>`,
    // ele morreu
    morto: `<svg viewBox="0 0 48 48"><path d="M13 41V21a11 11 0 0 1 22 0v20z"/><path d="M24 19v14M18.5 24.5h11"/><path d="M6 41h36"/></svg>`,
    // ratos
    ratos: `<svg viewBox="0 0 48 48"><path d="M8 32c0-7 7-12 16-12 6 0 10 3 13 7l6 1-5 3c-3 3-8 4-14 4H11c-2 0-3-1-3-3z"/><circle cx="34" cy="21" r="3.5"/><circle cx="38.5" cy="28" r="1.2" class="f"/><path d="M8 32c-5 0-6-6-2-8"/><path d="M18 36v4M28 36v4"/></svg>`,
    // dinheiro e cura
    cura: `<svg viewBox="0 0 48 48"><circle cx="22" cy="26" r="15"/><circle cx="22" cy="26" r="11" stroke-dasharray="2 3"/><text x="22" y="33" text-anchor="middle" font-size="20" font-weight="700" font-family="Cinzel, serif" fill="currentColor" stroke="none">$</text><path d="M39 5v10M34 10h10" stroke-width="3"/></svg>`,
    // flecha e budismo
    flecha: `<svg viewBox="0 0 48 48"><path d="M37 14A17 17 0 1 0 41 27" stroke-width="3.2"/><path d="M9 39L39 9"/><path d="M39 9l-8 1.5M39 9l-1.5 8"/><path d="M9 39l2-6M9 39l6-2M12.5 35.5l2-6M12.5 35.5l6-2"/></svg>`,
  };

  const RAT = `<svg viewBox="0 0 44 22"><path d="M6 15c0-5 5-9 13-9 6 0 10 2 12 6l6 1-4 2.6c-2.5 2.4-7 3.4-13 3.4H9c-2 0-3-1.4-3-4z" fill="#cfc4f2"/><circle cx="29" cy="8.5" r="3" fill="#e4dcff"/><circle cx="34" cy="13" r="1" fill="#ff8fc7"/><path d="M6 15C1 15 0 10 3 8" stroke="#cfc4f2" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M14 19l-1.5 3M24 19l1.5 3" stroke="#cfc4f2" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  const GHOST = `<svg viewBox="0 0 30 36"><path d="M15 2C8 2 4 8 4 15v19l4-3 3.5 3 3.5-3 3.5 3 3.5-3 4 3V15C26 8 22 2 15 2z" fill="rgba(232,226,255,.88)"/><ellipse cx="11" cy="15" rx="2" ry="2.6" fill="#2a2148"/><ellipse cx="19" cy="15" rx="2" ry="2.6" fill="#2a2148"/><ellipse cx="15" cy="22" rx="2.2" ry="1.6" fill="#2a2148"/></svg>`;
  const ARROW = `<svg viewBox="0 0 130 16"><path d="M10 8h104" stroke="#d8b45a" stroke-width="2.2"/><path d="M112 2.5L128 8l-16 5.5z" fill="#ece5d2"/><path d="M0 8l9-6.5h9L9 8l9 6.5H9z" fill="#c4262e"/></svg>`;
  const CROSS = `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="20" fill="none" stroke="#ff4d5a" stroke-width="2"/><path d="M30 4v16M30 40v16M4 30h16M40 30h16" stroke="#ff4d5a" stroke-width="2"/><circle cx="30" cy="30" r="2" fill="#ff4d5a"/></svg>`;
  const ENSO = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" pathLength="100"/></svg>`;

  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const FX = {
    mental: () => `<i class="ring"></i><i class="ring"></i><i class="ring"></i><b class="glyph">ψ</b>`,
    fuzil: () => `<span class="flash"></span><span class="tracer"></span><span class="cross">${CROSS}</span><span class="hole"></span>`,
    morto: () => `<span class="ghost">${GHOST}</span><span class="rip">R.I.P.</span>`,
    ratos: () => rep(4, (i) => `<span class="rat" style="--k:${i}">${RAT}</span>`),
    cura: () => rep(6, (i) => `<span class="bill" style="--k:${i}"><b>$</b></span>`)
      + rep(9, (i) => `<span class="coin" style="--k:${i};--dx:${[-30, 40, 90, 140, 70, 190, 120, 240, 160][i]}px;--up:${[-46, -60, -40, -54, -66, -38, -50, -44, -58][i]}px">$</span>`)
      + rep(5, (i) => `<span class="plus" style="--k:${i}">+</span>`),
    flecha: () => `<span class="enso">${ENSO}</span><span class="arrow">${ARROW}</span><span class="lotus">❀</span>`,
  };

  const icon = (fx) => ICON[fx] || ICON.mental;
  const fx = (k) => `<span class="rpg-fx fx-${k}" aria-hidden="true">${(FX[k] || (() => ''))()}</span>`;

  // cenário de fundo (criado uma vez, aparece quando a tela do RPG está ativa)
  let fontsLoaded = false;
  function ensureScene(room) {
    if (!fontsLoaded) {
      fontsLoaded = true;
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700;900&family=Cinzel:wght@500;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Noto+Serif+JP:wght@600&display=swap';
      document.head.appendChild(l);
    }
    if (room.querySelector('.rpg-scene')) return;
    const s = document.createElement('div');
    s.className = 'rpg-scene';
    s.setAttribute('aria-hidden', 'true');
    const petals = rep(18, (i) => `<i style="--x:${(i * 53) % 100}%;--t:${9 + (i % 5) * 2.2}s;--dl:${-(i * 1.7).toFixed(1)}s;--s:${8 + (i % 4) * 3}px;--sw:${(i % 2 ? 1 : -1) * (40 + (i % 3) * 30)}px"></i>`);
    s.innerHTML = `
      <div class="rs-sky"></div>
      <div class="rs-moon"></div>
      <svg class="rs-far" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        <path d="M0 640 L180 560 L300 600 L460 520 L620 590 L780 540 L960 600 L1120 530 L1300 590 L1450 540 L1600 580 V900 H0Z" fill="#1f1a52"/>
        <g fill="#16123d">
          <path d="M1180 620 h120 l-14 -18 h-92z M1196 602 h88 l-12 -16 h-64z M1208 586 h64 l-10 -14 h-44z M1236 572 v-22 h8 v22z"/>
          <rect x="1196" y="620" width="88" height="40"/>
        </g>
        <path d="M0 720 C200 680 420 700 640 712 S1100 690 1300 706 1500 696 1600 700 V900 H0Z" fill="#141033"/>
        <g fill="#0d0a24">
          <path d="M150 900 V780 h-14 v-12 h46 v12 h-14 v120z M128 768 l31 -22 31 22z M140 746 h38 v-10 h-38z"/>
          <path d="M1440 900 V770 h-16 v-12 h52 v12 h-16 v130z M1414 758 l36 -26 36 26z M1428 732 h44 v-12 h-44z"/>
        </g>
        <path d="M0 0 C60 40 90 110 70 200 C120 150 190 140 260 170 C200 120 160 80 150 20 Z" fill="#0f0c2a" opacity=".95"/>
        <path d="M0 120 C40 140 70 170 80 210" stroke="#0f0c2a" stroke-width="16" fill="none"/>
      </svg>
      <svg class="rs-chaos l" viewBox="0 0 300 900" preserveAspectRatio="xMinYMax meet">
        <path d="M40 900 C10 760 120 700 80 600 C50 520 130 470 110 400 C95 350 140 320 160 300"/>
        <path d="M-10 900 C40 800 -20 720 30 640 C70 580 20 520 60 470"/>
      </svg>
      <svg class="rs-chaos r" viewBox="0 0 300 900" preserveAspectRatio="xMaxYMax meet">
        <path d="M260 900 C290 760 180 700 220 600 C250 520 170 470 190 400 C205 350 160 320 140 300"/>
        <path d="M310 900 C260 800 320 720 270 640 C230 580 280 520 240 470"/>
      </svg>
      <div class="rs-petals">${petals}</div>
      <div class="rs-vignette"></div>`;
    room.insertBefore(s, room.querySelector('.room-bg').nextSibling);
  }

  window.RPG = { icon, fx, ensureScene };
})();
