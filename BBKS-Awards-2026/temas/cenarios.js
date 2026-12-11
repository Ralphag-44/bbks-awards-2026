// Cenários temáticos (só visual: os slides seguem a sequência normal).
//   fofo       Babaca mais Fofo        céu pastel, nuvens, bichinhos kawaii, bolhas e coraçõezinhos
//   metropole  Babaca mais Civilizado  skyline à noite, janelas acesas, holofotes, trânsito e avião
//   favela     Babaca mais Favelado    morro de tijolo, gato de luz, varal, caixas d'água, pipas, lixo e rato
//   norte      Babaca mais Nortista    vilarejo ribeirinho, palafitas, rio, canoa pescando, peixes e muita cebola
'use strict';
(() => {
  const { efeitosRevelacao } = BBK;
  const R = (a, b) => a + Math.random() * (b - a);
  const I = (a, b) => Math.floor(R(a, b + 1));
  const esc1 = (n) => n.toFixed(1);
  const pega = (l) => l[I(0, l.length - 1)];

  /* ============================ FOFO ============================ */
  function bichinho(tipo, cor) {
    // cabeça redonda que espia de baixo, com orelhas, olhinhos que piscam e bochechas
    const orelhas = {
      urso: `<circle cx="26" cy="30" r="15" fill="${cor}"/><circle cx="94" cy="30" r="15" fill="${cor}"/><circle cx="26" cy="30" r="7" fill="#ffc2d6"/><circle cx="94" cy="30" r="7" fill="#ffc2d6"/>`,
      coelho: `<ellipse cx="40" cy="12" rx="11" ry="34" fill="${cor}"/><ellipse cx="80" cy="12" rx="11" ry="34" fill="${cor}"/><ellipse cx="40" cy="14" rx="5" ry="24" fill="#ffc2d6"/><ellipse cx="80" cy="14" rx="5" ry="24" fill="#ffc2d6"/>`,
      gato: `<path d="M18 52 L26 6 L54 34Z M102 52 L94 6 L66 34Z" fill="${cor}"/><path d="M26 40 L29 18 L44 34Z M94 40 L91 18 L76 34Z" fill="#ffc2d6"/>`,
    }[tipo];
    return `<svg viewBox="0 -30 120 150" aria-hidden="true">${orelhas}
      <ellipse cx="60" cy="80" rx="52" ry="48" fill="${cor}"/>
      <g class="ff-olhos"><ellipse cx="42" cy="74" rx="5.5" ry="7" fill="#3b2b3a"/><ellipse cx="78" cy="74" rx="5.5" ry="7" fill="#3b2b3a"/>
        <circle cx="44" cy="71" r="2" fill="#fff"/><circle cx="80" cy="71" r="2" fill="#fff"/></g>
      <ellipse cx="30" cy="90" rx="9" ry="5" fill="#ff9fc0" opacity=".75"/><ellipse cx="90" cy="90" rx="9" ry="5" fill="#ff9fc0" opacity=".75"/>
      <path d="M52 88 q4 5 8 0 q4 5 8 0" fill="none" stroke="#3b2b3a" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  }
  TEMAS.fofo = {
    classe: 'tema-fofo',
    enfeite() {
      const nuvens = [[6, 9, 1], [64, 4, 0.8], [30, 15, 0.6], [80, 18, 1.1]].map(([x, y, s], k) =>
        `<div class="ff-nuvem" style="left:${x}%;top:${y}%;--s:${s};--t:${R(14, 22).toFixed(1)}s;--d:${-k * 3}s"></div>`).join('');
      const SIMB = ['♥', '★', '✦', '♡', '✿', '☆'];
      const flutua = Array.from({ length: 26 }, (_, k) => `<i class="ff-coisa c${k % 5}" style="left:${R(2, 98).toFixed(1)}%;--s:${R(18, 46).toFixed(0)}px;--t:${R(11, 20).toFixed(1)}s;--d:${R(-20, 0).toFixed(1)}s;--sw:${R(-60, 60).toFixed(0)}px">${SIMB[k % SIMB.length]}</i>`).join('');
      const bolhas = Array.from({ length: 16 }, () => `<i class="ff-bolha" style="left:${R(0, 100).toFixed(1)}%;--s:${R(16, 60).toFixed(0)}px;--t:${R(9, 17).toFixed(1)}s;--d:${R(-17, 0).toFixed(1)}s"></i>`).join('');
      const bichos = [['urso', '#ffe0c2', 2, 150], ['coelho', '#ffffff', 12, 125], ['gato', '#e7dcff', 23, 135],
        ['gato', '#ffe5ef', 70, 130], ['coelho', '#dcfff3', 81, 122], ['urso', '#fff2b8', 90, 150]]
        .map(([t, c, x, w], k) => `<div class="ff-bicho" style="left:${x}%;--w:${w}px;--d:${(k * 0.6).toFixed(1)}s;--b:${(k * 1.3 % 4).toFixed(1)}s">${bichinho(t, c)}</div>`).join('');
      return `<div class="ff-arco-iris"></div>${nuvens}${bolhas}${flutua}<div class="ff-grama"></div>${bichos}`;
    },
    aoRevelar: (el, s) => efeitosRevelacao(el, s, { confete: 'fofo' }),
  };

  /* ========================== METRÓPOLE ========================== */
  function predios(camada, n, hMin, hMax, cor, janelas) {
    let x = -20, svg = '';
    while (x < 1940) {
      const w = I(60, 150), h = I(hMin, hMax), y = 1080 - h;
      svg += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${cor}"/>`;
      // topo: antena, coroa escalonada ou heliponto
      const topo = Math.random();
      if (topo < 0.25) svg += `<rect x="${x + w / 2 - 2}" y="${y - 50}" width="4" height="50" fill="${cor}"/><circle class="mt-pisca" cx="${x + w / 2}" cy="${y - 52}" r="4" style="--d:${R(-2, 0).toFixed(1)}s"/>`;
      else if (topo < 0.45) svg += `<rect x="${x + w * 0.15}" y="${y - 22}" width="${w * 0.7}" height="22" fill="${cor}"/><rect x="${x + w * 0.3}" y="${y - 40}" width="${w * 0.4}" height="18" fill="${cor}"/>`;
      if (janelas) {
        const cols = Math.floor((w - 12) / 14), rows = Math.floor((h - 20) / 22);
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const p = Math.random();
          if (p < 0.42) continue;
          const cl = p < 0.86 ? 'a' : p < 0.95 ? 'b' : 'c';
          const pisca = Math.random() < 0.05 ? ` class="mt-jan" style="--d:${R(-8, 0).toFixed(1)}s;--t:${R(4, 9).toFixed(1)}s"` : '';
          svg += `<rect${pisca} x="${x + 8 + c * 14}" y="${y + 14 + r * 22}" width="8" height="12" fill="var(--j${cl})"/>`;
        }
      }
      x += w + I(2, 14);
    }
    return `<svg class="mt-camada ${camada}" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${svg}</svg>`;
  }
  TEMAS.metropole = {
    classe: 'tema-metropole',
    enfeite() {
      const estrelas = Array.from({ length: 40 }, () => `<i class="mt-estrela" style="left:${R(0, 100).toFixed(1)}%;top:${R(0, 40).toFixed(1)}%;--d:${R(-4, 0).toFixed(1)}s"></i>`).join('');
      const carros = Array.from({ length: 14 }, (_, k) => `<i class="mt-carro ${k % 2 ? 'vai' : 'vem'}" style="--t:${R(3.5, 7).toFixed(1)}s;--d:${R(-7, 0).toFixed(1)}s;--w:${R(60, 140).toFixed(0)}px"></i>`).join('');
      return `<div class="mt-ceu"></div>${estrelas}
        <div class="mt-holofote h1"></div><div class="mt-holofote h2"></div>
        <div class="mt-aviao"><i></i></div>
        ${predios('longe', 0, 260, 520, '#14204a', false)}
        ${predios('meio', 0, 300, 700, '#0d1636', true)}
        ${predios('perto', 0, 160, 420, '#070b1f', true)}
        <div class="mt-neblina"></div><div class="mt-via">${carros}</div><div class="mt-vinheta"></div>`;
    },
    aoRevelar: (el, s) => efeitosRevelacao(el, s, { confete: s.g && s.g.pos === 1 ? 'dinheiro' : 'metropole' }),
  };

  /* ============================ FAVELA ============================ */
  const PAREDE = ['url(#fv-tijolo)', 'url(#fv-tijolo)', 'url(#fv-tijolo)', '#8d8a83', '#9a958b', '#c9a26b', '#b5807a', '#6f9a94', '#c7b98a', '#a8a39a'];
  function morro(lado) {
    // casinhas empilhadas subindo para o canto (lado = 1 esquerda, -1 direita)
    let svg = '';
    const fileiras = 9;
    for (let f = 0; f < fileiras; f++) {
      const base = 1080 - f * 78, alcance = 820 - f * 78;   // quanto mais alto, mais encostado no canto
      let x = 0;
      while (x < alcance) {
        const w = I(70, 130), h = I(70, 105), X = lado > 0 ? x : 1920 - x - w, y = base - h;
        const parede = pega(PAREDE);
        svg += `<rect x="${X}" y="${y}" width="${w}" height="${h}" fill="${parede}" stroke="#2a1d17" stroke-width="2"/>`;
        // janela (às vezes acesa), porta, laje com vergalhão ou telhado de zinco, caixa d'água
        const jx = X + I(10, w - 34);
        svg += Math.random() < 0.28 ? `<rect x="${jx}" y="${y + 18}" width="22" height="20" fill="#ffcf73" class="fv-luz" style="--d:${R(-6, 0).toFixed(1)}s"/>`
          : `<rect x="${jx}" y="${y + 18}" width="22" height="20" fill="#1c1410"/>`;
        if (Math.random() < 0.4) svg += `<rect x="${X + w - 26}" y="${y + h - 44}" width="18" height="44" fill="#3a2a20"/>`;
        const t = Math.random();
        if (t < 0.35) svg += `<path d="M${X - 4} ${y} L${X + w + 4} ${y - 8} L${X + w + 4} ${y} Z" fill="#7d8287"/><path d="M${X - 4} ${y} L${X + w + 4} ${y - 8}" stroke="#5c6166" stroke-width="3" stroke-dasharray="4 5"/>`;
        else if (t < 0.65) for (let v = 0; v < 3; v++) svg += `<line x1="${X + 8 + v * (w - 16) / 2}" y1="${y}" x2="${X + 8 + v * (w - 16) / 2 + R(-3, 3)}" y2="${y - I(14, 26)}" stroke="#5a3b2a" stroke-width="2.5"/>`;
        if (Math.random() < 0.3) svg += `<path d="M${X + 14} ${y - 4} h30 l-3 -24 h-24 z" fill="#2f6fb5"/><rect x="${X + 12}" y="${y - 31}" width="34" height="7" rx="2" fill="#3f86cf"/>`;
        if (Math.random() < 0.12) svg += `<text x="${X + 6}" y="${y + h - 10}" class="fv-pixo">${pega(['BBKS', 'PAZ', 'ZN', 'NÓIS', 'FÉ', 'BBK'])}</text>`;
        x += w - I(0, 6);
      }
    }
    return svg;
  }
  TEMAS.favela = {
    classe: 'tema-favela',
    enfeite() {
      const defs = `<defs><pattern id="fv-tijolo" width="28" height="14" patternUnits="userSpaceOnUse">
          <rect width="28" height="14" fill="#a6512c"/><path d="M0 0.5H28 M0 7.5H28 M7 0V7 M21 7V14" stroke="#6e3119" stroke-width="1.4"/>
          <rect x="1" y="1.5" width="5" height="5" fill="#b8613a" opacity=".6"/><rect x="15" y="8.5" width="5" height="5" fill="#8f4424" opacity=".6"/></pattern></defs>`;
      const fios = Array.from({ length: 7 }, (_, k) => {
        const y1 = R(120, 330), y2 = R(120, 330), m = Math.max(y1, y2) + R(40, 120);
        return `<path d="M-20 ${esc1(y1)} Q 960 ${esc1(m)} 1940 ${esc1(y2)}" class="fv-fio" style="--d:${(-k * 0.7).toFixed(1)}s"/>`;
      }).join('') + `<path d="M180 260 q30 40 0 70 q-30 30 10 60" class="fv-fio" /><path d="M1700 300 q-40 30 -5 60 q35 30 -10 70" class="fv-fio"/>`;
      const poste = (x) => `<rect x="${x}" y="100" width="12" height="980" fill="#3b3530"/><rect x="${x - 30}" y="130" width="72" height="8" fill="#3b3530"/>
        <rect x="${x - 26}" y="150" width="26" height="34" fill="#5a5550"/>`;
      const roupas = ['#d84a4a', '#3c7bd8', '#f2c14e', '#ffffff', '#4caf50', '#9c27b0', '#ff8a3d'];
      const varal = (x0, y0, n, lado) => `<path d="M${x0} ${y0} q ${lado * 150} 40 ${lado * 300} 0" class="fv-corda"/>` +
        Array.from({ length: n }, (_, k) => {
          const x = x0 + lado * (24 + k * (260 / n)), y = y0 + 14 + Math.sin((k / n) * Math.PI) * 12, c = roupas[(k + n) % roupas.length];
          const peca = k % 3 === 0 ? `<path d="M-14 0 h28 l6 12 l-8 4 v30 h-24 v-30 l-8 -4z" fill="${c}"/>`
            : k % 3 === 1 ? `<path d="M-10 0 h20 v14 l-3 30 h-6 l-1 -24 l-1 24 h-6 l-3 -30z" fill="${c}"/>` : `<rect x="-12" y="0" width="24" height="34" fill="${c}"/>`;
          return `<g class="fv-roupa" style="--d:${(-k * 0.4).toFixed(1)}s" transform="translate(${esc1(x)} ${esc1(y)})">${peca}</g>`;
        }).join('');
      const pipas = [[1480, 120, '#ff3b30'], [420, 90, '#ffcc00'], [1180, 60, '#34c759'], [640, 160, '#007aff']].map(([x, y, c], k) =>
        `<g class="fv-pipa" style="--d:${-k * 1.3}s;--t:${(3 + k * 0.7).toFixed(1)}s" transform="translate(${x} ${y})">
          <path d="M0 -26 L20 0 L0 32 L-20 0Z" fill="${c}" stroke="#222" stroke-width="1.5"/><path d="M0 -26V32 M-20 0H20" stroke="#222" stroke-width="1"/>
          <path d="M0 32 q 14 22 -4 44 q -16 20 6 40" fill="none" stroke="${c}" stroke-width="3"/>
          <line x1="0" y1="32" x2="${k % 2 ? -260 : 260}" y2="700" stroke="rgba(30,20,15,.45)" stroke-width="1.2"/></g>`).join('');
      const lixo = (x) => `<g transform="translate(${x} 1018)"><ellipse cx="0" cy="40" rx="46" ry="38" fill="#1d1d1f"/><ellipse cx="62" cy="48" rx="36" ry="30" fill="#2a2a2d"/>
        <path d="M-10 4 l8 -14 l8 14z" fill="#1d1d1f"/><rect x="-70" y="40" width="40" height="26" fill="#8a6b3e" transform="rotate(-12 -50 53)"/></g>`;
      const barraco = (x, f) => `<g transform="translate(${x} 820) scale(${f} 1)"><rect x="0" y="40" width="250" height="220" fill="#6b4f33"/>
        ${Array.from({ length: 10 }, (_, k) => `<rect x="${k * 25}" y="40" width="23" height="220" fill="${k % 2 ? '#7a5b3c' : '#5e4429'}"/>`).join('')}
        <path d="M-20 50 L270 10 L270 40 L-20 76Z" fill="#2f6fb5"/><path d="M-20 50 L270 10" stroke="#1f4f87" stroke-width="4"/>
        <rect x="150" y="120" width="70" height="140" fill="#2a1d14"/><rect x="40" y="100" width="60" height="44" fill="#1a120c"/></g>`;
      return `<div class="fv-ceu"></div><div class="fv-sol"></div>
        <svg class="fv-cena" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${defs}
          ${pipas}${morro(1)}${morro(-1)}${poste(330)}${poste(1580)}${fios}
          ${varal(360, 470, 7, 1)}${varal(1560, 440, 6, -1)}
          ${barraco(-30, 1)}${barraco(1950, -1)}${lixo(330)}${lixo(1560)}</svg>
        <div class="fv-poeira"></div><div class="fv-rato"><svg viewBox="0 0 80 30" aria-hidden="true"><ellipse cx="38" cy="18" rx="24" ry="11" fill="#4a4440"/>
          <circle cx="62" cy="14" r="8" fill="#4a4440"/><circle cx="64" cy="7" r="4" fill="#5c5550"/><circle cx="66" cy="13" r="1.5" fill="#000"/>
          <path d="M14 18 q-14 -2 -14 10" stroke="#4a4440" stroke-width="2.5" fill="none"/></svg></div><div class="fv-vinheta"></div>`;
    },
    aoRevelar: (el, s) => efeitosRevelacao(el, s, { confete: 'favela' }),
  };

  /* ============================ NORTE ============================ */
  const cebola = (x, y, s = 1, roxa = true) => `<g transform="translate(${esc1(x)} ${esc1(y)}) scale(${s})">
    <path d="M0 -30 C6 -16 26 -12 25 6 C24 26 -24 26 -25 6 C-26 -12 -6 -16 0 -30Z" fill="${roxa ? '#8e3b8f' : '#e8d9b8'}" stroke="${roxa ? '#5e2160' : '#b49a6a'}" stroke-width="1.5"/>
    <path d="M0 -26 C10 -8 10 10 0 22 M0 -26 C-10 -8 -10 10 0 22" fill="none" stroke="${roxa ? '#c27bc2' : '#fff6e0'}" stroke-width="1.4" opacity=".8"/>
    <path d="M-3 24 l-3 6 M0 24 v7 M3 24 l3 6" stroke="#d9c7a0" stroke-width="1.3"/><path d="M0 -30 q2 -8 -2 -14" stroke="#7b9a3a" stroke-width="2.5" fill="none"/></g>`;
  const restia = (x, n) => `<g class="nt-restia" style="--d:${R(-3, 0).toFixed(1)}s" transform="translate(${x} 0)">
    <path d="M0 0 V${n * 40 + 30}" stroke="#c9a96b" stroke-width="4"/>${Array.from({ length: n }, (_, k) => cebola((k % 2 ? 14 : -14), 40 + k * 40, 0.9, k % 3 !== 2)).join('')}</g>`;
  function palafita(x, w, h, cor, telhado) {
    const y = 760 - h;
    let s = Array.from({ length: Math.round(w / 34) + 1 }, (_, k) => `<rect x="${x + k * 34}" y="760" width="7" height="150" fill="#4a3220"/>`).join('');
    s += `<rect x="${x - 20}" y="752" width="${w + 40}" height="12" fill="#6b4a2c"/>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${cor}"/>`;
    s += Array.from({ length: Math.floor(h / 14) }, (_, k) => `<line x1="${x}" x2="${x + w}" y1="${y + 14 * k + 7}" y2="${y + 14 * k + 7}" stroke="rgba(0,0,0,.18)" stroke-width="2"/>`).join('');
    s += `<path d="M${x - 24} ${y + 4} L${x + w / 2} ${y - 70} L${x + w + 24} ${y + 4}Z" fill="${telhado}"/>`;
    s += `<rect x="${x + w * 0.18}" y="${y + 30}" width="${w * 0.22}" height="${h * 0.32}" fill="#2a1a10"/><rect x="${x + w * 0.6}" y="${y + h - 90}" width="${w * 0.2}" height="90" fill="#3a2414"/>`;
    return s;
  }
  const palmeira = (x, h, s = 1) => `<g transform="translate(${x} ${640}) scale(${s})" class="nt-palma" style="--d:${R(-4, 0).toFixed(1)}s">
    <path d="M0 0 C -6 -${h * 0.5} 6 -${h * 0.8} 0 -${h}" stroke="#2c3b1d" stroke-width="7" fill="none"/>
    ${[-160, -125, -95, -60, -25, 10, 40].map((a) => `<path d="M0 -${h} q ${Math.cos((a * Math.PI) / 180) * 50} ${Math.sin((a * Math.PI) / 180) * 30 - 20} ${Math.cos((a * Math.PI) / 180) * 110} ${Math.sin((a * Math.PI) / 180) * 60 + 30}" stroke="#2f4a1f" stroke-width="5" fill="none"/>`).join('')}
    <circle cx="-6" cy="-${h - 14}" r="6" fill="#3b1f4a"/><circle cx="5" cy="-${h - 10}" r="6" fill="#3b1f4a"/><circle cx="-1" cy="-${h - 2}" r="6" fill="#3b1f4a"/></g>`;
  TEMAS.norte = {
    classe: 'tema-norte',
    enfeite() {
      const mata = (() => {
        let d = 'M0 700 ', x = 0;
        while (x <= 1940) { d += `Q ${x + 30} ${I(600, 650)} ${x + 60} ${I(640, 680)} `; x += 60; }
        return `<path d="${d} L1940 1080 L0 1080Z" fill="#1f3a26"/>`;
      })();
      const passaros = Array.from({ length: 6 }, (_, k) => `<path class="nt-passaro" style="--d:${(-k * 3.1).toFixed(1)}s;--y:${I(80, 300)}px;--t:${R(22, 34).toFixed(0)}s" d="M0 0 q8 -8 16 0 q8 -8 16 0" />`).join('');
      const ondas = Array.from({ length: 7 }, (_, k) => `<div class="nt-onda" style="top:${8 + k * 13}%;--d:${(-k * 1.3).toFixed(1)}s;--t:${(7 + k).toFixed(0)}s"></div>`).join('');
      const boiando = Array.from({ length: 5 }, (_, k) => `<svg class="nt-boia" viewBox="-30 -46 60 80" style="left:${(18 + k * 15 + R(-4, 4)).toFixed(1)}%;top:${(28 + (k % 3) * 18).toFixed(0)}%;--d:${R(-4, 0).toFixed(1)}s" aria-hidden="true">${cebola(0, 0, 1, k % 2 === 0)}</svg>`).join('');
      const peixes = [0, 1, 2].map((k) => `<svg class="nt-peixe" viewBox="0 0 70 34" style="left:${[30, 58, 76][k]}%;--d:${(-k * 2.6).toFixed(1)}s" aria-hidden="true">
        <path d="M8 17 C20 2 48 2 56 17 C48 32 20 32 8 17Z" fill="#c9b27a"/><path d="M56 17 L70 5 L66 17 L70 29Z" fill="#b39a5e"/><circle cx="18" cy="14" r="2.5" fill="#222"/></svg>`).join('');
      return `<div class="nt-ceu"></div><div class="nt-sol"></div><svg class="nt-aves" viewBox="0 0 1920 1080" aria-hidden="true">${passaros}</svg>
        <svg class="nt-cena" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          ${mata}${palmeira(160, 330, 1)}${palmeira(260, 250, 0.9)}${palmeira(1700, 360, 1)}${palmeira(1830, 270, 0.85)}${palmeira(1010, 220, 0.6)}
          ${palafita(40, 230, 170, '#2f8fbf', '#b53a2a')}${palafita(330, 170, 140, '#e8a33a', '#7a3a1c')}
          <g transform="translate(0 0)"><rect x="300" y="742" width="30" height="20" fill="#6b4a2c"/></g>
          <g transform="translate(120 700)"><rect x="0" y="20" width="110" height="38" fill="#a87a43" stroke="#6b4a2c" stroke-width="3"/>
            <text x="55" y="46" class="nt-caixa">CEBOLA</text>${cebola(22, 14, 0.7)}${cebola(48, 10, 0.7, false)}${cebola(74, 14, 0.7)}${cebola(96, 12, 0.6, false)}</g>
        </svg>
        <div class="nt-rio">${ondas}${boiando}${peixes}<div class="nt-reflexo"></div></div>
        <div class="nt-canoa"><svg viewBox="0 0 360 260" aria-hidden="true">
          <line x1="250" y1="120" x2="350" y2="20" stroke="#5a3b1e" stroke-width="5"/><path class="nt-linha" d="M350 20 Q 356 120 330 250" stroke="#e8e2d0" stroke-width="1.5" fill="none"/>
          <circle cx="205" cy="104" r="15" fill="#6b3f22"/><path d="M178 96 q27 -26 54 0z" fill="#d9b25c"/><rect x="172" y="94" width="66" height="6" rx="3" fill="#c9a24c"/>
          <path d="M190 118 h30 l6 44 h-42z" fill="#d8452f"/><path d="M220 126 l34 -8" stroke="#6b3f22" stroke-width="8" stroke-linecap="round"/>
          <path d="M20 170 Q 180 215 340 165 L 318 196 Q 180 226 40 198Z" fill="#7b4a26"/><path d="M28 176 Q 180 214 334 170" stroke="#3f8f5a" stroke-width="7" fill="none"/>
          ${cebola(90, 162, 0.6)}${cebola(115, 166, 0.55, false)}</svg></div>
        <svg class="nt-restias" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${restia(70, 7)}${restia(130, 5)}${restia(1790, 6)}${restia(1850, 8)}</svg><div class="nt-vinheta"></div>`;
    },
    aoRevelar: (el, s) => efeitosRevelacao(el, s, { confete: 'norte' }),
  };
})();
