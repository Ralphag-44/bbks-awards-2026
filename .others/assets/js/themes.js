/* =========================================================
   Temas da sala de votação.
   Cada tema define: fontes (Google Fonts), partículas, cenário
   de fundo (HTML/SVG), textos e reações ao escolher.
   O visual fica em assets/css/themes.css ([data-theme="id"]).
   ========================================================= */
(() => {
  const N = (s) => s; // marcador: {nome} é trocado pelo nome da pessoa

  // ---------- peças de SVG reutilizadas ----------
  const STAR = (cls = '') => `<svg class="${cls}" viewBox="0 0 100 100"><polygon points="50,4 61,38 97,38 68,59 79,94 50,73 21,94 32,59 3,38 39,38"/></svg>`;

  const HAMMER_SICKLE = `
    <svg class="d-emblem" viewBox="0 0 200 200" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
        <path d="M58 64 A58 58 0 1 0 150 132" stroke-width="15"/>
        <path d="M70 150 L46 176" stroke-width="15"/>
        <path d="M66 160 L136 82" stroke-width="13"/>
      </g>
      <rect x="104" y="48" width="58" height="24" rx="3" transform="rotate(45 133 60)" fill="currentColor"/>
    </svg>`;

  const PALM = (cls) => `
    <svg class="d-palm ${cls}" viewBox="0 0 300 520" aria-hidden="true">
      <path d="M150 520 C140 420 150 300 178 170" stroke="currentColor" stroke-width="16" fill="none" stroke-linecap="round"/>
      <g fill="currentColor">
        <path d="M178 170 C130 130 70 140 18 190 C80 150 130 152 178 172Z"/>
        <path d="M178 170 C150 110 100 80 40 82 C100 100 140 130 178 172Z"/>
        <path d="M178 170 C190 110 230 76 286 72 C232 100 204 130 180 172Z"/>
        <path d="M178 170 C230 150 272 170 298 222 C258 186 222 176 180 174Z"/>
        <path d="M178 170 C176 120 196 70 226 40 C204 90 192 128 180 172Z"/>
        <path d="M178 170 C140 170 110 200 96 250 C122 210 150 190 180 174Z"/>
      </g>
    </svg>`;

  const PIXEL_MTN = (cls, pts) => `<svg class="d-mtn ${cls}" viewBox="0 0 160 60" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true"><polygon points="${pts}"/></svg>`;
  // contorno em degraus (pixel art)
  function steps(arr) {
    const out = [];
    for (let i = 0; i < arr.length - 1; i++) {
      const [x1, y1] = arr[i], [x2, y2] = arr[i + 1];
      const n = Math.max(1, Math.round(Math.abs(x2 - x1) / 3));
      for (let k = 0; k < n; k++) {
        const xa = x1 + ((x2 - x1) * k) / n, xb = x1 + ((x2 - x1) * (k + 1)) / n;
        const y = Math.round(y1 + ((y2 - y1) * (k + 0.5)) / n);
        out.push(`${xa.toFixed(1)},${y}`, `${xb.toFixed(1)},${y}`);
      }
    }
    return `0,60 ${out.join(' ')} 160,60`;
  }

  const FLOORPLAN = (() => {
    // 5 colunas x 9 linhas — a mansão
    const cols = 5, rows = 9, w = 60, h = 60, labels = { '2,0': 'ANTESSALA', '2,8': 'SAGUÃO', '1,4': 'BIBLIOTECA', '3,3': 'ESTÚDIO', '0,6': 'COZINHA', '4,1': 'OBSERVATÓRIO' };
    let s = '';
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const X = x * w, Y = y * h, k = `${x},${y}`;
      s += `<rect x="${X + 3}" y="${Y + 3}" width="${w - 6}" height="${h - 6}" style="--d:${(x + y) * 90}ms"/>`;
      // portas
      if (x < cols - 1 && (x + y) % 2 === 0) s += `<line class="door" x1="${X + w - 3}" y1="${Y + 24}" x2="${X + w - 3}" y2="${Y + 36}"/>`;
      if (y < rows - 1 && (x * y) % 3 !== 1) s += `<line class="door" x1="${X + 24}" y1="${Y + h - 3}" x2="${X + 36}" y2="${Y + h - 3}"/>`;
      if (labels[k]) s += `<text x="${X + w / 2}" y="${Y + h / 2 + 3}">${labels[k]}</text>`;
    }
    return `<svg class="d-plan" viewBox="-10 -10 320 560" aria-hidden="true">${s}<text class="big" x="150" y="-0">MT. HOLLY — PLANTA BAIXA</text></svg>`;
  })();

  const STAINED_GLASS = (() => {
    const cols = ['#7a1f2b', '#1f3f7a', '#b8892b', '#2f6b3d', '#5b2a7a', '#a8452a', '#1f5f7a'];
    let s = '';
    let i = 0;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) {
      const X = x * 40, Y = 60 + y * 40, j = (x * 7 + y * 3) % 5;
      const pts = j % 2
        ? `${X},${Y} ${X + 40},${Y} ${X + 20},${Y + 40}`
        : `${X},${Y + 40} ${X + 20},${Y} ${X + 40},${Y + 40}`;
      s += `<polygon points="${pts}" fill="${cols[i++ % cols.length]}"/>`;
      s += `<rect x="${X}" y="${Y}" width="40" height="40" fill="${cols[(i + 3) % cols.length]}" opacity=".55"/>`;
    }
    return `<svg class="d-window" viewBox="0 0 240 380" aria-hidden="true">
      <defs><clipPath id="arch"><path d="M0 380 V120 A120 120 0 0 1 240 120 V380Z"/></clipPath></defs>
      <g clip-path="url(#arch)">
        <rect width="240" height="380" fill="#2a1f3a"/>
        <circle cx="120" cy="110" r="70" fill="#d9a63a" opacity=".85"/>
        ${s}
        <g stroke="#0b0d14" stroke-width="3" fill="none" opacity=".9">
          <path d="M120 0 V380 M0 220 H240 M0 300 H240"/>
          <circle cx="120" cy="110" r="70"/><circle cx="120" cy="110" r="40"/>
        </g>
        <path d="M112 60 h16 v34 h26 v16 h-26 v60 h-16 v-60 h-26 v-16 h26z" fill="#fff6d5" opacity=".9"/>
      </g>
      <path d="M0 380 V120 A120 120 0 0 1 240 120 V380Z" fill="none" stroke="#0b0d14" stroke-width="8"/>
    </svg>`;
  })();

  const VERSES = [
    '// Gênesis 1:1 — No princípio era o Verbo', 'if (fe) { montanhas.mover(); }', 'const amor = paciente && bondoso; // 1Co 13:4',
    'while (true) { orar(); }', 'return graca; // Ef 2:8', '/* Salmo 23: nada me faltará */', 'try { pecar(); } catch (e) { perdoar(e); }',
    'git commit -m "Está consumado"', 'let luz = new Luz(); // Gn 1:3', 'for (const ovelha of rebanho) buscar(ovelha);',
    'assert(caminho && verdade && vida);', 'sudo vote --com-fe', 'import { Graca } from "ceu";', 'deploy --ressurreicao --dia=3',
  ];

  const EYES = Array.from({ length: 7 }, (_, i) => `<span class="eye e${i}"><b></b></span>`).join('');

  const BEADS = (name) => [...(name || 'BBKS').toUpperCase().replace(/[^A-Z0-9À-Ü ]/g, '').slice(0, 14)]
    .map((c, i) => `<span class="bead${c === ' ' ? ' sp' : ''}" style="--i:${i}">${c === ' ' ? '' : c}</span>`).join('');


  // ---------- marcas especiais (desenhos simples, estilo MLP) ----------
  const X = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"';
  const starPts = (cx, cy, R, r, n, rot = -90) => Array.from({ length: n * 2 }, (_, k) => {
    const a = ((rot + k * (180 / n)) * Math.PI) / 180, d = k % 2 ? r : R;
    return `${(cx + Math.cos(a) * d).toFixed(1)},${(cy + Math.sin(a) * d).toFixed(1)}`;
  }).join(' ');
  const spark = (x, y, s) => `<polygon points="${starPts(x, y, s, s * 0.3, 4)}" fill="#fff"/>`;
  const CUTIE = {
    balloons: `<svg ${X}><g stroke="#3b6ea8" stroke-width="2" fill="none"><path d="M28 54Q34 76 49 96"/><path d="M70 48Q60 72 51 96"/><path d="M50 40Q52 70 50 96"/></g><ellipse cx="28" cy="38" rx="15" ry="18" fill="#6ec6f0"/><ellipse cx="70" cy="32" rx="15" ry="18" fill="#6ec6f0"/><ellipse cx="50" cy="24" rx="15" ry="18" fill="#f9e04b"/><g fill="#fff" opacity=".7"><ellipse cx="23" cy="31" rx="4" ry="6"/><ellipse cx="65" cy="25" rx="4" ry="6"/><ellipse cx="45" cy="17" rx="4" ry="6"/></g></svg>`,
    twilight: `<svg ${X}><polygon points="${starPts(50, 50, 34, 17, 6)}" fill="#e8418f"/>${spark(50, 50, 9)}${spark(14, 20, 7)}${spark(86, 20, 7)}${spark(12, 76, 6)}${spark(88, 76, 6)}${spark(50, 92, 6)}</svg>`,
    rainbow: `<svg ${X}><g fill="#fff"><circle cx="34" cy="38" r="15"/><circle cx="52" cy="30" r="18"/><circle cx="70" cy="40" r="13"/><rect x="22" y="38" width="56" height="16" rx="8"/></g><polygon points="44,50 32,74 44,72 36,96 60,64 48,66 56,50" fill="#ee4144"/><polygon points="52,50 40,74 52,72 44,96 68,64 56,66 64,50" fill="#fdf6af"/><polygon points="60,50 48,74 60,72 52,96 76,64 64,66 72,50" fill="#1e98d3"/></svg>`,
    butterflies: `<svg ${X}>${[[30, 30, -20], [70, 40, 15], [44, 74, -5]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse cx="-9" cy="-6" rx="10" ry="12" fill="#f3a6c8"/><ellipse cx="9" cy="-6" rx="10" ry="12" fill="#f3a6c8"/><ellipse cx="-7" cy="9" rx="7" ry="8" fill="#f7c3da"/><ellipse cx="7" cy="9" rx="7" ry="8" fill="#f7c3da"/><rect x="-1.5" y="-12" width="3" height="26" rx="1.5" fill="#4fbfa8"/></g>`).join('')}</svg>`,
    diamonds: `<svg ${X}>${[[50, 26], [28, 64], [72, 64]].map(([x, y]) => `<g transform="translate(${x} ${y})"><polygon points="-14,-8 14,-8 19,0 0,22 -19,0" fill="#5ab4f0"/><polygon points="-14,-8 14,-8 19,0 -19,0" fill="#9fdcff"/><polygon points="-6,0 6,0 0,22" fill="#3d8fd0"/></g>`).join('')}</svg>`,
    apples: `<svg ${X}>${[[50, 30], [28, 66], [72, 66]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 -10C-12 -18 -22 -6 -18 8C-14 20 -6 22 0 18C6 22 14 20 18 8C22 -6 12 -18 0 -10Z" fill="#e8343c"/><path d="M0 -10L2 -20" stroke="#6b3a1a" stroke-width="3"/><ellipse cx="8" cy="-18" rx="7" ry="3.5" fill="#4caf50" transform="rotate(-25 8 -18)"/></g>`).join('')}</svg>`,
    starlight: `<svg ${X}><path d="M58 40C40 52 22 70 8 92" stroke="#7fd8ff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M64 48C52 64 40 80 30 96" stroke="#bfeaff" stroke-width="5" fill="none" stroke-linecap="round"/><polygon points="${starPts(64, 34, 30, 13, 5, -80)}" fill="#a65bd6"/><polygon points="${starPts(64, 34, 16, 7, 5, -80)}" fill="#e3c4ff"/></svg>`,
    luna: `<svg ${X}><path d="M50 6C76 6 96 26 94 52C92 80 70 96 46 94C20 92 4 70 6 46C8 22 26 6 50 6Z" fill="#26346e"/><path d="M58 22A28 28 0 1 0 64 74A22 22 0 1 1 58 22Z" fill="#eef3ff"/></svg>`,
    celestia: `<svg ${X}><polygon points="${starPts(50, 50, 46, 26, 12)}" fill="#ffb347"/><circle cx="50" cy="50" r="24" fill="#ffe066"/></svg>`,
  };
  const uri = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

  // ---------- temas ----------
  const THEMES = {
    comunismo: {
      label: 'Comunismo', color: '#8e0000',
      fonts: 'family=Russo+One&family=Oswald:wght@400;600;700',
      fx: { colors: ['#ffcf3a', '#ff3b2f', '#ffe9a3', '#d10f0f'], party: ['#ffcf3a', '#ff3b2f', '#fff3d1', '#b80000'], density: 0.8 },
      decor: () => `<div class="d-rays"></div>${HAMMER_SICKLE}${STAR('d-star')}
        <div class="d-stripe s1"></div><div class="d-stripe s2"></div>
        <div class="d-marquee"><span>PROLETÁRIOS DE TODOS OS GRUPOS, UNI-VOS! ★ O VOTO PERTENCE AO POVO ★ BBKS AWARDS 2026 ★ </span><span>PROLETÁRIOS DE TODOS OS GRUPOS, UNI-VOS! ★ O VOTO PERTENCE AO POVO ★ BBKS AWARDS 2026 ★ </span></div>`,
      t: {
        kicker: 'Comitê Central do BBKS', title: 'Camarada {nome}', text: 'O Partido convoca você a cumprir seu dever revolucionário. Cada voto é um tijolo na construção do Grande Prêmio.',
        start: 'Cumprir o dever', next: 'Avançar, camarada', back: 'Recuar (estrategicamente)', finish: 'Ver o plano quinquenal',
        summaryKicker: 'Relatório ao Soviete', summaryTitle: 'Suas escolhas, camarada', confirm: 'Assinar o manifesto',
        contractTitle: 'Manifesto do Voto', contractIntro: 'Eu, camarada {nome}, declaro perante o Comitê Central que meus votos são livres, coletivos e definitivos:',
        secret: ['Segredo de Estado', 'Documento classificado pelo Comitê Central. O camarada {quem} não tem autorização para ver esta pergunta. Quem vazar vai para a Sibéria.'],
        seal: '☭', signedTitle: 'O povo agradece, camarada!', signedText: 'Seu voto foi entregue ao Comitê Central.',
        need: (n) => `Faltam ${n} escolha${n > 1 ? 's' : ''}. A revolução não espera!`,
      },
      toasts: ['Pelo coletivo!', 'Glória ao povo!', 'Meta batida!', 'Aprovado pelo Partido', 'Ура!'],
    },

    ben10: {
      label: 'Ben 10', color: '#0b1a0b',
      fonts: 'family=Orbitron:wght@600;800;900&family=Exo+2:wght@400;600;700',
      fx: { colors: ['#7dff3a', '#39ff14', '#c6ff9e', '#18c41a'], party: ['#7dff3a', '#ffffff', '#39ff14', '#9a9a9a', '#111111'], density: 0.9 },
      decor: () => `<div class="d-hex"></div><div class="d-omni"><div class="ring"></div><div class="core"><i></i></div></div><div class="d-scan"></div>`,
      t: {
        kicker: 'Omnitrix ativado', title: 'É hora de herói, {nome}!', text: 'Escolha seus campeões como quem escolhe um alien: o primeiro tem que ser o mais forte.',
        start: 'Transformar!', next: 'Próximo alien', back: 'Voltar', finish: 'Ver playlist do Omnitrix',
        summaryKicker: 'Dados do Omnitrix', summaryTitle: 'Seus aliens escolhidos', confirm: 'Confirmar DNA',
        contractTitle: 'Registro dos Encanadores', contractIntro: 'Eu, agente {nome}, registro oficialmente na base dos Encanadores as seguintes escolhas:',
        secret: ['Arquivo restrito dos Encanadores', 'Acesso de nível Omnitrix. O {quem} não tem esse DNA no sistema, então esta pergunta não aparece para ele. Guarde segredo, herói.'],
        seal: '⌛', signedTitle: 'Transformação concluída!', signedText: 'Seu voto foi transmitido ao QG dos Encanadores.',
        need: (n) => `O Omnitrix precisa de mais ${n} DNA${n > 1 ? 's' : ''}.`,
      },
      toasts: ['DNA escaneado!', 'Transformação!', 'Massa Cinzenta aprova', 'Alien desbloqueado', 'Recarregando…'],
    },

    mlp: {
      label: 'My Little Pony', color: '#8fd3ff',
      fonts: 'family=Fredoka:wght@400;500;600;700&family=Baloo+2:wght@600;700;800',
      fx: { colors: ['#ffb3da', '#d7b8ff', '#bfe8ff', '#fff1a8'], party: ['#ee4144', '#f37033', '#fdd835', '#62bc4d', '#1e98d3', '#672f89', '#ff6fb5'], density: 0.3, composite: 'source-over' },
      decor: () => {
        // ---- um dia em Equestria: a luz muda com --tod (0 manhã → 1 noite) ----
        const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
        const css = `<style>
          ${Array.from({ length: 11 }, (_, i) => `[data-theme="mlp"] .opt[data-i="${i}"]::after{background-image:${uri(CUTIE[['balloons', 'twilight', 'rainbow', 'butterflies', 'diamonds', 'apples'][i % 6]])}}`).join('\n')}
          [data-theme="mlp"] .c-emblem{background:${uri(CUTIE.luna)} center/72% no-repeat;color:transparent}
        </style>`;

        // estrelas (uma camada de box-shadow) + algumas estrelas de quatro pontas
        const stars = Array.from({ length: 110 }, () => {
          const s = rnd() < 0.15 ? 2 : 1;
          return `${(rnd() * 100).toFixed(1)}vw ${(rnd() * 55).toFixed(1)}vh 0 ${s === 2 ? '.6px' : '0'} rgba(255,255,255,${(0.45 + rnd() * 0.55).toFixed(2)})`;
        }).join(',');
        const glints = Array.from({ length: 9 }, (_, i) => `<i style="left:${(8 + i * 11 + rnd() * 6).toFixed(1)}%;top:${(4 + rnd() * 38).toFixed(1)}%;--s:${(10 + rnd() * 12).toFixed(0)}px;--dl:${(-rnd() * 4).toFixed(1)}s"></i>`).join('');

        // nuvens de Pégaso: base plana, topo fofo
        const cloud = (cls, w) => `<svg class="m-cloud ${cls}" viewBox="0 0 240 90" style="width:${w}px" aria-hidden="true"><path d="M18 78 C2 78 2 56 22 54 C20 34 46 26 60 40 C66 14 104 6 118 32 C130 12 168 14 170 42 C188 30 214 40 208 58 C232 58 234 78 214 78 Z" fill="url(#mlp-cl)"/></svg>`;

        // Canterlot — torres esguias, telhados roxos, pontas douradas
        const towers = [[1196, 356, 13, 60], [1222, 318, 16, 76], [1250, 280, 15, 88], [1282, 236, 24, 124], [1318, 268, 16, 92], [1346, 304, 15, 80], [1374, 338, 13, 66], [1400, 364, 11, 52], [1266, 330, 12, 50], [1334, 344, 12, 46], [1232, 372, 12, 40], [1364, 380, 12, 38]];
        const castle = towers.map(([x, top, w, rh]) => `
            <rect class="cw" x="${x}" y="${top}" width="${w}" height="${436 - top}"/>
            <rect class="cs" x="${x + w * 0.62}" y="${top}" width="${w * 0.38}" height="${436 - top}"/>
            <path class="cr" d="M${x - 4} ${top + 2} Q${x + w / 2} ${top - rh * 0.25} ${x + w / 2} ${top - rh} Q${x + w / 2} ${top - rh * 0.25} ${x + w + 4} ${top + 2} Z"/>
            <circle class="cg" cx="${x + w / 2}" cy="${top - rh - 3}" r="${w > 18 ? 4.5 : 3}"/>
            <rect class="cwin" x="${x + w / 2 - 2}" y="${top + 14}" width="4" height="7" rx="2"/>`).join('');
        const castleLights = towers.map(([x, top, w]) => `<rect x="${x + w / 2 - 2}" y="${top + 14}" width="4" height="7" rx="2"/><rect x="${x + w / 2 - 2}" y="${top + 40}" width="4" height="7" rx="2"/>`).join('');

        // Ponyville — casas de telhado de palha e a árvore-biblioteca
        const houses = [[560, 712, 64, 46, '#fff1d6', '#e9c27a'], [636, 724, 54, 40, '#ffd9ea', '#e2b46a'], [900, 716, 60, 44, '#e6f2ff', '#e9c27a'], [972, 708, 70, 50, '#fff1d6', '#d9a95c'], [1052, 722, 52, 38, '#f1e3ff', '#e2b46a'], [480, 730, 48, 34, '#e9ffe6', '#d9a95c'], [1120, 734, 46, 32, '#ffd9ea', '#e9c27a']];
        const house = ([x, y, w, h, wall, roof]) => `
            <g class="hs">
              <rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${wall}"/>
              <path d="M${x} ${y - h * 0.55} H${x + w} M${x + w * 0.5} ${y - h} V${y}" stroke="#b07a52" stroke-width="2.4" opacity=".55"/>
              <path d="M${x - 8} ${y - h + 4} Q${x + w / 2} ${y - h - w * 0.75} ${x + w + 8} ${y - h + 4} Z" fill="${roof}"/>
              <path d="M${x + 2} ${y - h - 2} Q${x + w / 2} ${y - h - w * 0.6} ${x + w - 2} ${y - h - 2} M${x + 8} ${y - h - 10} Q${x + w / 2} ${y - h - w * 0.5} ${x + w - 8} ${y - h - 10}" stroke="#b58743" stroke-width="2" fill="none" opacity=".6"/>
              <rect x="${x + w * 0.16}" y="${y - h * 0.42}" width="${w * 0.2}" height="${h * 0.26}" rx="3" fill="#7fb7d9"/>
              <rect x="${x + w * 0.62}" y="${y - h * 0.48}" width="${w * 0.2}" height="${h * 0.48}" rx="3" fill="#9a6a45"/>
            </g>`;
        const houseLights = houses.map(([x, y, w, h]) => `<rect x="${x + w * 0.16}" y="${y - h * 0.42}" width="${w * 0.2}" height="${h * 0.26}" rx="3"/>`).join('');
        const tree = (x, y, r, c = '#5fae4a') => `<g class="tr"><rect x="${x - r * 0.12}" y="${y - r * 0.6}" width="${r * 0.24}" height="${r * 0.9}" fill="#8a5a3a"/><circle cx="${x}" cy="${y - r}" r="${r}" fill="${c}"/><circle cx="${x - r * 0.35}" cy="${y - r * 1.3}" r="${r * 0.45}" fill="#fff" opacity=".18"/></g>`;
        const apples = (x, y, r) => tree(x, y, r, '#4f9f3e') + Array.from({ length: 5 }, (_, k) => `<circle cx="${x + Math.cos(k * 1.3) * r * 0.6}" cy="${y - r + Math.sin(k * 1.3) * r * 0.55}" r="${r * 0.11}" fill="#e8343c"/>`).join('');

        const knoll = (side, d) => `<svg class="m-hill" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="url(#mlp-g-${side})"/><path d="${d.split(' Z')[0]}" fill="none" stroke="#c9f59a" stroke-width="1.2" vector-effect="non-scaling-stroke" opacity=".9"/>${Array.from({ length: 14 }, (_, i) => `<circle cx="${(4 + i * 7 + (i % 3) * 2) % 100}" cy="${62 + (i * 13) % 34}" r=".9" fill="${['#ff9fd0', '#fff38a', '#fff', '#c9a6ff'][i % 4]}"/>`).join('')}</svg>`;
        const LHILL = 'M0 100 L0 26 C16 14 38 10 58 18 C78 26 92 46 100 100 Z';
        const RHILL = 'M100 100 L100 26 C84 14 62 10 42 18 C22 26 8 46 0 100 Z';

        const ff = Array.from({ length: 16 }, () => `<i style="left:${(rnd() * 100).toFixed(1)}%;bottom:${(4 + rnd() * 30).toFixed(1)}%;--t:${(5 + rnd() * 6).toFixed(1)}s;--dl:${(-rnd() * 8).toFixed(1)}s"></i>`).join('');

        return `${css}
        <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
          <linearGradient id="mlp-cl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fbf7ff"/><stop offset="1" stop-color="#dcd3f5"/></linearGradient>
          <linearGradient id="mlp-mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9a9e6"/><stop offset="1" stop-color="#d9cff2"/></linearGradient>
          <linearGradient id="mlp-haze" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#f6eefe" stop-opacity=".75"/></linearGradient>
          <linearGradient id="mlp-g-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fdb63"/><stop offset="1" stop-color="#4d9f3c"/></linearGradient>
          <linearGradient id="mlp-g-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fdb63"/><stop offset="1" stop-color="#4d9f3c"/></linearGradient>
          <linearGradient id="mlp-g-m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9df8c"/><stop offset="1" stop-color="#86c96c"/></linearGradient>
          <linearGradient id="mlp-fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8f7ff"/><stop offset="1" stop-color="#b9e4ff" stop-opacity=".2"/></linearGradient>
        </defs></svg>
        <div class="L m-sky"><i class="day"></i><i class="dusk"></i><i class="night"></i></div>
        <div class="L m-sun" style="--d:6"><i></i></div>
        <div class="L m-rays" style="--d:6"></div>
        <div class="L m-clouds" style="--d:12">${cloud('c1', 260)}${cloud('c2', 180)}${cloud('c3', 320)}${cloud('c4', 150)}</div>

        <svg class="L m-far" style="--d:14" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <path d="M0 640 L110 580 L190 610 L300 540 L400 600 L520 560 L640 615 L760 575 L800 600 V900 H0Z" fill="#cfc6ee"/>
          <path d="M880 900 L1040 660 L1120 590 L1200 500 L1260 400 L1310 300 L1362 168 L1412 260 L1460 330 L1530 440 L1600 500 V900Z" fill="url(#mlp-mt)"/>
          <path d="M1362 168 L1412 260 L1460 330 L1530 440 L1600 500 V900 H1360 L1372 560 L1340 420 Z" fill="#9584cf" opacity=".4"/>
          <path d="M1310 300 L1362 168 L1412 260 L1394 274 L1376 254 L1356 284 L1334 268 L1322 300 Z" fill="#fff" opacity=".92"/>
          <path class="cp" d="M1168 432 Q1300 404 1432 432 L1420 462 Q1300 442 1180 462 Z"/>
          <rect class="cw" x="1186" y="392" width="230" height="44"/>
          <path d="M1186 392 h230" stroke="#f6c94a" stroke-width="3"/>
          <g class="m-canterlot">${castle}</g>
          <g class="m-falls">
            <path d="M1214 460 C1210 520 1206 580 1204 650"/>
            <path d="M1296 452 C1296 530 1296 590 1298 668"/>
            <path d="M1384 460 C1390 520 1394 580 1398 640"/>
          </g>
          <ellipse cx="1300" cy="664" rx="140" ry="22" fill="#fff" opacity=".55"/>
          <path d="M1180 900 L1300 700 L1380 730 L1470 650 L1600 690 V900Z" fill="#c4b9ea"/>
          <rect width="1600" height="900" fill="url(#mlp-haze)"/>
        </svg>

        <svg class="L m-mid" style="--d:24" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <path d="M0 700 C160 650 330 640 470 680 S760 720 900 690 1220 640 1600 690 V900 H0Z" fill="#a9df8c"/>
          ${tree(150, 676, 26, '#7dc265')}${tree(196, 668, 20, '#86c96c')}${tree(1420, 684, 24, '#7dc265')}${tree(1470, 690, 18, '#86c96c')}
          <g transform="translate(300 668)"><rect x="0" y="-46" width="74" height="46" fill="#d9483b"/><path d="M-8 -44 L37 -78 L82 -44Z" fill="#a8332c"/><rect x="26" y="-30" width="22" height="30" fill="#fff"/><path d="M26 -30 L48 0 M48 -30 L26 0" stroke="#d9483b" stroke-width="3"/></g>
          ${apples(250, 690, 22)}${apples(410, 694, 20)}${apples(450, 706, 16)}
          <path d="M0 770 C220 730 420 720 620 742 S1000 760 1200 736 1460 722 1600 740 V900 H0Z" fill="#8ccf6e"/>
          <path d="M760 900 C770 830 740 790 790 752" stroke="#f3dfb2" stroke-width="22" fill="none" stroke-linecap="round" opacity=".85"/>
          ${houses.map(house).join('')}
          <g class="m-oak" transform="translate(780 724)">
            <rect x="-26" y="-90" width="52" height="90" rx="14" fill="#9a6a45"/>
            <circle cx="0" cy="-118" r="56" fill="#5fae4a"/><circle cx="-44" cy="-96" r="34" fill="#63b34d"/><circle cx="46" cy="-98" r="32" fill="#63b34d"/>
            <circle cx="-18" cy="-140" r="22" fill="#fff" opacity=".15"/>
            <rect x="-10" y="-34" width="20" height="34" rx="10" fill="#6b4526"/>
            <circle cx="0" cy="-62" r="8" fill="#7fb7d9"/>
          </g>
          ${tree(700, 760, 22)}${tree(860, 756, 20)}${tree(1180, 752, 22)}${tree(1236, 760, 16, '#6bb854')}
        </svg>

        <div class="L m-knoll l" style="--d:44">${knoll('l', LHILL)}</div>
        <div class="L m-knoll r" style="--d:44">${knoll('r', RHILL)}</div>
        <div class="m-fog"></div>
        <div class="m-grade"></div>
        <div class="m-stars"><b style="box-shadow:${stars}"></b>${glints}</div>
        <div class="L m-moon" style="--d:8"><i></i>${`<img class="m-luna" src="assets/mlp/luna.png" alt="" draggable="false">`}</div>
        <svg class="L m-lights far" style="--d:14" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${castleLights}</svg>
        <svg class="L m-lights mid" style="--d:24" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${houseLights}<rect x="-8" y="-70" width="16" height="16" rx="8" transform="translate(780 724)"/></svg>
        <div class="m-ff">${ff}</div>
        <div class="m-vignette"></div>`;
      },
      t: {
        kicker: 'Equestria · A amizade é mágica', title: 'Bem-vinda a Ponyville, {nome}!', text: 'O sol acabou de nascer em Equestria. Em cada categoria, escolha seus três favoritos — e repare em quem vai aparecendo no céu enquanto o dia passa.',
        start: 'Começar o dia ♥', next: 'Próxima ♥', back: 'Voltar', finish: 'Escrever a cartinha',
        summaryKicker: 'Querida Princesa Celestia…', summaryTitle: 'Hoje eu aprendi que…', confirm: 'Fazer a Promessa Pinkie ♥',
        contractTitle: 'Promessa Pinkie', contractIntro: 'Eu, {nome}, juro juradinho: cruzo o coração, se eu mentir quero voar e um cupcake no olho vou levar. Meus votos são:',
        secret: ['Segredo de Pinkie Promise', 'O {quem} não pode ver esta pergunta! Juramento de amizade: cruze o coração, espere voar, enfie um cupcake no olho… e não conte pra ele ♥'],
        seal: '☾', signedTitle: 'A amizade é mágica!', signedText: 'Seu voto chegou a Canterlot. A Princesa Luna vai guardar ele nos seus sonhos.',
        need: (n) => `Ainda faltam ${n}! A Pinkie está contando com você ♥`,
      },
      toasts: ['Yay!', 'Juro juradinho!', 'Vinte por cento mais legal!', 'Eeyup!', 'A amizade é mágica!', 'Que divino!', 'Supimpa!'],
    },

    celeste: {
      label: 'Celeste', color: '#1b1035',
      fonts: 'family=Pixelify+Sans:wght@400;600;700&family=Silkscreen',
      fx: { colors: ['#ffffff', '#cfe8ff', '#a8c8ff', '#ffd6f0'], party: ['#ff5d7a', '#5ec4ff', '#ffffff', '#ffd94a', '#7ad37a'], fall: true, wind: -0.35, density: 1.2, trail: false },
      decor: () => `<div class="d-sky"></div><div class="d-aurora"></div>
        ${PIXEL_MTN('far', steps([[0, 40], [20, 26], [38, 34], [62, 12], [84, 30], [104, 18], [128, 34], [146, 22], [160, 30]]))}
        ${PIXEL_MTN('mid', steps([[0, 48], [18, 38], [40, 44], [70, 24], [92, 40], [118, 30], [140, 42], [160, 36]]))}
        ${PIXEL_MTN('near', steps([[0, 54], [24, 48], [50, 52], [80, 42], [110, 50], [134, 46], [160, 52]]))}
        <div class="d-strawb"></div>`,
      t: {
        kicker: 'Capítulo BBKS — A Votação', title: 'Você consegue, {nome}.', text: 'Respire. Uma categoria de cada vez. O cume é só um resumo e uma assinatura.',
        start: 'Começar a escalada', next: 'Dash ▸', back: '◂ Voltar', finish: 'Chegar ao cume',
        summaryKicker: 'Cume alcançado', summaryTitle: 'Seus morangos coletados', confirm: 'Plantar a bandeira',
        contractTitle: 'Cartão-postal do Cume', contractIntro: 'Eu, {nome}, subi a montanha inteira e escolhi, sem olhar para baixo:',
        secret: ['Trilha escondida', 'Este caminho não aparece no mapa do {quem}. Só quem chegou até aqui sabe que ele existe. Deixe ele assim.'],
        seal: '🍓', signedTitle: 'Capítulo concluído!', signedText: 'Seu voto chegou ao topo da montanha.',
        need: (n) => `Faltam ${n} morango${n > 1 ? 's' : ''}. Você consegue.`,
      },
      toasts: ['🍓 +1', 'Dash!', 'Coletado!', 'Respira…', 'Checkpoint'],
    },

    gta6: {
      label: 'GTA VI', color: '#2b1055',
      fonts: 'family=Anton&family=Barlow+Condensed:wght@500;600;700;800',
      fx: { colors: ['#ff4fa3', '#ffb347', '#53e0ff', '#ff7ac6'], party: ['#ff4fa3', '#ffb347', '#53e0ff', '#ffffff', '#8a5cff'], density: 0.5 },
      decor: () => `<div class="d-sky"></div><div class="d-sun"></div><div class="d-sea"></div>${PALM('l')}${PALM('r')}
        <div class="d-hud"><div class="d-money">$<b>0</b></div><div class="d-wanted">${STAR().repeat(5)}</div></div>`,
      t: {
        kicker: 'Leonida • Vice City', title: 'Bem-vindo a Vice City, {nome}', text: 'Nova missão disponível: escolher os maiores do ano. Sem polícia, sem testemunhas.',
        start: 'Iniciar missão', next: 'Próximo alvo', back: 'Voltar', finish: 'Revisar o plano do golpe',
        summaryKicker: 'Plano do golpe', summaryTitle: 'Sua equipe escolhida', confirm: 'Fechar o acordo',
        contractTitle: 'Contrato de Missão', contractIntro: 'Eu, {nome}, aceito os termos do serviço e confirmo os seguintes alvos:',
        secret: ['Serviço por fora', 'O {quem} não está nesse golpe. Esta pergunta não aparece para ele. Boca fechada, ou a missão falha.'],
        seal: '★', signedTitle: 'MISSÃO CUMPRIDA', signedText: 'RESPECT + · Seu voto foi entregue.',
        need: (n) => `Faltam ${n} alvo${n > 1 ? 's' : ''} para completar a missão.`,
      },
      toasts: ['+ $1.000', 'RESPECT +', '★ Procurado', 'Combo!', 'Missão +'],
      onPick: (bg, total) => {
        const b = bg.querySelector('.d-money b');
        if (b) b.textContent = (total * 1000000).toLocaleString('pt-BR');
        bg.querySelectorAll('.d-wanted svg').forEach((s, i) => s.classList.toggle('on', i < Math.min(5, Math.ceil(total / 2))));
      },
    },

    disco: {
      label: 'Disco Elysium', color: '#1d2b2e',
      fonts: 'family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Oswald:wght@500;600',
      fx: { colors: ['#e8a25a', '#7fb8b0', '#d9c69a', '#c4552d'], party: ['#e8a25a', '#7fb8b0', '#d9c69a', '#c4552d', '#ffffff'], density: 0.45, trail: false },
      decor: () => `<svg width="0" height="0" style="position:absolute"><filter id="paint"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="4" seed="7"/><feDisplacementMap in="SourceGraphic" scale="70"/></filter></svg>
        <div class="d-paint"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i></div><div class="d-canvas"></div>
        <div class="d-voice"><span>INLAND EMPIRE</span><p>O voto sussurra o seu nome. Ele sempre soube.</p></div>`,
      t: {
        kicker: 'Revachol Oeste — Martinaise', title: 'Acorde, {nome}.', text: 'ELETROQUÍMICA — Você sente. Uma cerimônia. Prêmios. Pessoas esperando seu julgamento. Vá.',
        start: '1. [Começar a votação]', next: '2. Próxima pergunta', back: '— Voltar.', finish: '3. Revisar o relatório',
        summaryKicker: 'Caderno do detetive', summaryTitle: 'Suas conclusões', confirm: '[Assinar o relatório]',
        contractTitle: 'Relatório Oficial da RCM', contractIntro: 'Eu, tenente(?) {nome}, após minuciosa investigação, concluo o seguinte:',
        secret: ['[SIGILO — Difícil: Sucesso]', 'EMPATIA — Esta pergunta não existe na realidade do {quem}. Ele não sabe dela. Você sabe. Isso agora é um fardo que você carrega em silêncio.'],
        seal: 'RCM', signedTitle: 'CASO ENCERRADO', signedText: 'Seu voto foi arquivado na delegacia.',
        need: (n) => `LÓGICA — Faltam ${n}. Você não pode encerrar o caso assim.`,
      },
      toasts: ['LÓGICA [Fácil: Sucesso]', 'ELETROQUÍMICA [Médio: Sucesso]', 'ENCICLOPÉDIA [Trivial: Sucesso]', 'DRAMA [Desafiador: Sucesso]', 'EMPATIA [Formidável: Sucesso]', 'AUTORIDADE [Heroico: Sucesso]', 'SHIVERS [Lendário: Sucesso]'],
      voices: [
        ['INLAND EMPIRE', 'O voto sussurra o seu nome. Ele sempre soube.'],
        ['LÓGICA', 'Três posições. Três escolhas. A matemática é implacável.'],
        ['SHIVERS', 'A cidade inteira prende a respiração enquanto você decide.'],
        ['ELETROQUÍMICA', 'Escolhe logo. Depois a gente comemora. Muito.'],
        ['VOLIÇÃO', 'Você consegue. Seja honesto pelo menos aqui.'],
        ['ENCICLOPÉDIA', 'Fato curioso: o primeiro prêmio da história foi uma coroa de folhas.'],
      ],
    },

    hoi4: {
      label: 'Hearts of Iron IV', color: '#23271b',
      fonts: 'family=Stardos+Stencil:wght@400;700&family=Special+Elite',
      fx: { colors: ['#e0c27a', '#c9a75a', '#f3e2b0', '#9b2c1f'], party: ['#e0c27a', '#9b2c1f', '#f3e2b0', '#4b5a33'], density: 0.5, trail: false },
      decor: () => `<div class="d-map"></div>
        <svg class="d-topo" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g fill="none">
            <path class="border" d="M40 120 C160 90 220 180 330 150 S520 60 640 140 760 260 780 300"/>
            <path class="border" d="M60 420 C180 380 260 460 380 410 S560 330 700 420"/>
            <path class="border" d="M300 20 C320 140 280 260 340 360 S400 520 360 600"/>
            <path class="arrow" d="M120 330 C220 300 300 280 420 250"/>
            <path class="arrow a2" d="M640 480 C580 420 540 360 520 290"/>
          </g>
        </svg>
        <div class="d-clock"><b>1 JAN 1936</b><span>12:00</span><i></i><i></i><i></i><i></i><i></i></div>`,
      t: {
        kicker: 'Alto Comando BBKS', title: 'General {nome}', text: 'O mundo aguarda suas ordens. Defina as prioridades nacionais e mova as tropas com sabedoria.',
        start: 'Iniciar campanha', next: 'Avançar tropas', back: 'Recuar', finish: 'Revisar a árvore de focos',
        summaryKicker: 'Árvore de Focos Nacionais', summaryTitle: 'Suas prioridades', confirm: 'Ratificar o tratado',
        contractTitle: 'Tratado de Rio Grande', contractIntro: 'Eu, General {nome}, em nome da nação BBKS, ratifico as seguintes decisões:',
        secret: ['Operação secreta', 'Inteligência classificada. A facção {quem} não recebe este relatório. Qualquer vazamento será considerado traição em tempo de guerra.'],
        seal: '✠', signedTitle: 'Tratado ratificado!', signedText: 'Seu voto foi enviado ao Alto Comando.',
        need: (n) => `Faltam ${n} foco${n > 1 ? 's' : ''} nacional${n > 1 ? 'is' : ''}.`,
      },
      toasts: ['Foco concluído', 'Divisão mobilizada', '+10% Estabilidade', 'Ofensiva iniciada', 'Apoio à guerra +5%'],
    },

    blueprint: {
      label: 'Blue Prince', color: '#0d2f5c',
      fonts: 'family=Architects+Daughter&family=Josefin+Sans:wght@300;400;600;700',
      fx: { colors: ['#ffffff', '#cfe3ff', '#9cc3ff', '#f2d38a'], party: ['#ffffff', '#cfe3ff', '#f2d38a', '#7fb0ff'], density: 0.5, trail: false },
      decor: () => `<div class="d-grid"></div>${FLOORPLAN}
        <svg class="d-compass" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="30"/><path d="M50 4 L57 50 L50 96 L43 50Z"/><text x="50" y="0">N</text></svg>`,
      t: {
        kicker: 'Mount Holly — Herança Sinclair', title: 'Herdeiro(a) {nome}', text: 'Para herdar a mansão, escolha bem os seus cômodos. Digo… os seus votos. Cada porta leva a uma categoria.',
        start: 'Abrir a porta', next: 'Próximo cômodo', back: 'Voltar um cômodo', finish: 'Ver a planta completa',
        summaryKicker: 'Planta da mansão', summaryTitle: 'Seus cômodos desenhados', confirm: 'Assinar a escritura',
        contractTitle: 'Escritura da Propriedade', contractIntro: 'Eu, {nome}, herdeiro(a) legítimo(a) de Mount Holly, declaro minha planta definitiva:',
        secret: ['Cômodo secreto', 'Esta sala não aparece na planta do {quem}. A porta fica trancada para ele. Não conte onde está a chave.'],
        seal: '⌂', signedTitle: 'Cômodo 46 encontrado.', signedText: 'Seu voto foi registrado na escritura.',
        need: (n) => `Faltam ${n} cômodo${n > 1 ? 's' : ''} na planta.`,
      },
      toasts: ['Cômodo desenhado', 'Porta destrancada', '−1 passo', 'Gema encontrada', 'Chave obtida'],
    },

    pokemon: {
      label: 'Pokémon', color: '#0b2560',
      fonts: 'family=Luckiest+Guy&family=Nunito:wght@600;800;900',
      fx: { colors: ['#ffde00', '#ffffff', '#ff4d4d', '#7ad3ff'], party: ['#ffde00', '#ff3b3b', '#ffffff', '#3b7bff', '#222222'], density: 0.7 },
      decor: () => `<div class="d-burst"></div><div class="d-balls"></div><div class="d-bigball"></div>`,
      t: {
        kicker: 'Liga BBKS • Temporada 2026', title: 'Treinador(a) {nome}', text: 'Monte seu time dos sonhos! Em cada categoria, escolha os três campeões que merecem a Insígnia.',
        start: 'Eu escolho você!', next: 'Próxima batalha', back: 'Voltar', finish: 'Ver meu time',
        summaryKicker: 'Pokédex do voto', summaryTitle: 'Seu time campeão', confirm: 'Registrar na Liga',
        contractTitle: 'Inscrição na Liga BBKS', contractIntro: 'Eu, Treinador(a) {nome}, inscrevo oficialmente na Liga os seguintes campeões:',
        secret: ['Área restrita da Equipe Rocket', 'Selvagem {quem} não pode entrar nesta rota: a pergunta fica escondida dele. Mantenha segredo, ou a Equipe Rocket decola de novo!'],
        seal: '◓', signedTitle: 'Gotcha! Voto capturado!', signedText: 'Seu voto foi registrado na Pokédex.',
        need: (n) => `Seu time está incompleto: faltam ${n}.`,
      },
      toasts: ['Foi super efetivo!', 'Acerto crítico!', 'Gotcha!', 'Eu escolho você!', 'Evoluiu!'],
    },

    fe: {
      label: 'Fé & Código', color: '#0b0d14',
      fonts: 'family=Cinzel:wght@600;800;900&family=JetBrains+Mono:wght@400;600;700',
      fx: { colors: ['#ffd77a', '#fff2c6', '#7ad7ff', '#9dff9d'], party: ['#ffd77a', '#fff2c6', '#ffffff', '#7ad7ff', '#c86bff'], density: 0.7 },
      decor: () => `<div class="d-light"></div>${STAINED_GLASS}
        <div class="d-code">${[0, 1, 2, 3, 4, 5].map((c) => `<pre style="--c:${c}">${VERSES.slice(c * 2).concat(VERSES.slice(0, c * 2)).join('\n\n')}</pre>`).join('')}</div>`,
      t: {
        kicker: '// Gênesis 1:1', title: 'No princípio era o voto, {nome}', text: '> sudo vote --com-fe\nCompilando a vontade divina… escolha com sabedoria, irmão.',
        start: 'Amém (Enter)', next: 'proxima() →', back: '← voltar()', finish: 'git diff --resumo',
        summaryKicker: '$ git status', summaryTitle: 'Seus votos (staged)', confirm: 'git commit --abençoado',
        contractTitle: 'Nova Aliança v2.0.26', contractIntro: 'Eu, irmão {nome}, assino esta aliança e faço o commit dos seguintes votos:',
        secret: ['// private — não commitar', 'Esta pergunta está no .gitignore do {quem}: ele não vê. Não faça push desse segredo. Amém.'],
        seal: '✝', signedTitle: 'Aleluia! Push concluído.', signedText: 'Seu voto subiu para o servidor celestial.',
        need: (n) => `Erro de compilação: faltam ${n} voto${n > 1 ? 's' : ''}.`,
      },
      toasts: ['Amém ✝', '// abençoado', 'Aleluia! build ok', 'Glória: 0 bugs', 'git add fé'],
    },

    taylor: {
      label: 'Taylor Swift', color: '#2a0f3a',
      fonts: 'family=Playfair+Display:ital,wght@0,700;1,600;1,800&family=Dancing+Script:wght@600;700&family=Montserrat:wght@400;600;700',
      fx: { colors: ['#ff9ad5', '#ffd1f0', '#ffe08a', '#d6a8ff', '#ffffff'], party: ['#ff6fbf', '#ffd700', '#c79bff', '#ffffff', '#7fd7ff', '#ff9ad5'], density: 1.7 },
      decor: (name) => `<div class="d-spot l"></div><div class="d-spot r"></div><div class="d-glitter"></div><div class="d-glitter g2"></div>
        <div class="d-bracelet">${BEADS(name)}</div><div class="d-ball"></div>`,
      t: {
        kicker: 'The BBKS Eras Tour ✨', title: 'Are you ready for it, {nome}?', text: 'Cada categoria é uma era. Escolha seus favoritos e deixe tudo brilhar (de purpurina).',
        start: "It's me, hi! ✨", next: 'Próxima era ✨', back: 'Back to December', finish: 'Ver a setlist',
        summaryKicker: 'Setlist da noite', summaryTitle: 'Suas eras favoritas', confirm: 'Assinar o contrato ✨',
        contractTitle: "Contrato de Gravação (Taylor's Version)", contractIntro: 'Eu, {nome}, por meio deste contrato de purpurina, gravo oficialmente meus votos:',
        secret: ['Secret session', 'Este é o seu Vault Track. O {quem} não ouve esta faixa, então ela não aparece para ele. Guarde as pistas, não conte pra ninguém.'],
        seal: '13', signedTitle: 'Signed, sealed, delivered ✨', signedText: 'Seu voto foi enviado com glitter.',
        need: (n) => `Faltam ${n}! O show não pode parar ✨`,
      },
      toasts: ['✨ Love story', 'Shake it off!', 'Fearless!', '✨ Era desbloqueada', 'Look what you made me do', 'Glitter +100'],
    },
  };

  for (const t of Object.values(THEMES)) t.t.medals = t.t.medals || ['1º', '2º', '3º'];
  window.THEMES = THEMES;
  window.fillName = (s, name) => String(s).replaceAll('{nome}', name);
})();
