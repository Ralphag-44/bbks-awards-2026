// Melhor Personagem do RPG — "Ecos do Caos e da Harmonia".
// Cenário de noite roxa com lua, tentáculos do caos e pétalas da harmonia (o mesmo universo da votação).
// Personagens como cartas de tarô; cada colocação tem uma animação do personagem antes da carta virar:
//   Joseph        espada, raiva e morte
//   Tema Yangdang budismo, flecha e energia
//   Alejandro     tiros, tentáculos do mal e operação policial (SWAT/BOPE)
'use strict';
(() => {
  const { esc, som, espera, flash, confete, revelar, limpaTimers } = BBK;
  // pal: [fundo escuro, fundo médio, cor de destaque, cor dos detalhes]  bg: fundo animado da carta
  // arte: ilustração que ocupa a carta inteira (no lugar do recorte de corpo inteiro)
  const PERS = {
    'Adrian Rift': { icone: '✺', fx: 'magia', bg: 'runas', pal: ['#120a24', '#4b2a86', '#a36bff', '#9fe8b4'] },
    Alejandro: { icone: '⌖', fx: 'tatico', bg: 'tatico', pal: ['#07090d', '#243243', '#ff3b3b', '#c8d2dc'] },
    Joseph: { icone: '⚔', fx: 'espada', bg: 'brasas', pal: ['#11050d', '#4a1240', '#ff3a3a', '#c07bff'] },
    Garoto: { icone: '❦', fx: 'magia', bg: 'vagalumes', pal: ['#0b160b', '#3d4f27', '#e6ff8a', '#e0d2a8'] },
    Miri: { icone: '✚', fx: 'magia', bg: 'aurora', pal: ['#081814', '#1f5a4a', '#7dffb8', '#f1f5f2'] },
    'Tema Yangdang': { icone: '☸', fx: 'zen', bg: 'vento', pal: ['#13102c', '#3b3570', '#f0cf6a', '#f3e9ff'], arte: 'fotos/tema-yangdang-arte.jpg' },
  };
  const info = (ind) => PERS[ind.nome] || { icone: '✦', fx: 'magia', bg: 'runas', pal: ['#120a24', '#3a2470', '#e9c25a', '#f3e9ff'] };
  const LUGAR = { 1: 'Primeiro lugar', 2: 'Segundo lugar', 3: 'Terceiro lugar' };

  // enfeites próprios de cada fundo (além dos raios, das faixas e das partículas que todos têm)
  const EXTRA = {
    runas: '<svg class="ps-runa" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="38" class="r2"/><path d="M50 14 L81 68 L19 68Z M50 86 L19 32 L81 32Z"/></svg>',
    tatico: '<div class="ps-scan"></div><div class="ps-radar"></div><svg class="ps-mira" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="30"/><path d="M50 8V30M50 70V92M8 50H30M70 50H92"/></svg>',
    brasas: '<div class="ps-fumaca"></div><div class="ps-fumaca f2"></div>',
    vagalumes: '<div class="ps-folhas"></div>',
    aurora: '<div class="ps-aurora"></div><div class="ps-aurora a2"></div>',
    vento: '<svg class="ps-vento" viewBox="0 0 100 220" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 40 C 30 20, 60 70, 110 46"/><path d="M-10 120 C 40 96, 70 150, 110 118" class="v2"/><path d="M-10 190 C 30 170, 70 210, 110 182" class="v3"/></svg>',
  };
  const r = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
  const particulasCSS = (n) => Array.from({ length: n }, () =>
    `<i style="--x:${r(4, 96)}%;--s:${r(2, 6)}px;--t:${r(5, 11)}s;--dl:${r(-11, 0)}s;--sw:${r(-30, 30)}px"></i>`).join('');

  // carta vertical no estilo "seleção de personagem"
  function carta(ind, w, k = 0, virada = true, alt = 2.25) {
    const i = info(ind), [c1, c2, ac, ac2] = i.pal;
    const fundo = `<div class="ps-fundo"><div class="ps-raios"></div><div class="ps-faixas"></div>${EXTRA[i.bg] || ''}
      <div class="ps-part">${particulasCSS(i.bg === 'vagalumes' ? 14 : 11)}</div></div>`;
    const figura = i.arte ? `<div class="ps-arte"><img src="${esc(i.arte)}" alt=""></div>`
      : ind.fotos.length ? `<img class="ps-corpo" src="${esc(ind.fotos[0])}" alt="">`
      : `<b class="ps-sem">${esc(ind.nome[0])}</b>`;
    return `
      <div class="tarot ps ${virada ? '' : 'de-costas'}" style="--w:${w}px;--h:${Math.round(w * alt)}px;--c1:${c1};--c2:${c2};--ac:${ac};--ac2:${ac2};--k:${k}">
        <div class="tarot-lado tarot-frente ps-frente bg-${i.bg}${i.arte ? ' com-arte' : ''}">
          ${i.arte ? figura + fundo : fundo + '<div class="ps-chao"></div>' + figura}
          <div class="ps-topo"><span class="ps-num">${String(k + 1).padStart(2, '0')}</span><span class="ps-icone">${i.icone}</span></div>
          <div class="ps-placa"><div class="ps-nome ${ind.nome.length > 11 ? 'longo' : ''}">${esc(ind.nome)}</div>
            <div class="ps-barra"></div><div class="ps-jog">${ind.rpg ? `jogado por ${esc(ind.rpg)}` : ''}</div></div>
          <i class="ps-canto a"></i><i class="ps-canto b"></i><i class="ps-canto c"></i><i class="ps-canto d"></i>
          <div class="ps-brilho"></div>
        </div>
        <div class="tarot-lado tarot-verso">
          <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="v-anel"/><path class="v-caos" d="M50 6 A44 44 0 0 1 50 94 A22 22 0 0 1 50 50 A22 22 0 0 0 50 6Z"/>
            <circle cx="50" cy="28" r="7" class="v-har"/><circle cx="50" cy="72" r="7" class="v-cao"/></svg>
          <span>Ecos do Caos<br>e da Harmonia</span>
        </div>
      </div>`;
  }

  const CENARIO = () => {
    const petalas = Array.from({ length: 22 }, () => `<i style="--x:${(Math.random() * 100).toFixed(1)}%;--s:${(8 + Math.random() * 12).toFixed(0)}px;--t:${(9 + Math.random() * 10).toFixed(1)}s;--dl:${(-Math.random() * 18).toFixed(1)}s;--sw:${(Math.random() * 160 - 80).toFixed(0)}px"></i>`).join('');
    const tent = (lado) => `<svg class="rpg-tent ${lado}" viewBox="0 0 300 1000" preserveAspectRatio="none" aria-hidden="true">
      <path d="M40 1000 C 120 820, -20 700, 90 560 S 210 330, 120 180 S 140 40, 190 0"/>
      <path d="M150 1000 C 220 860, 110 760, 190 620 S 290 420, 230 300"/></svg>`;
    return `<div class="rpg-ceu"></div><div class="rpg-lua"></div>${tent('l')}${tent('r')}<div class="rpg-petalas">${petalas}</div><div class="rpg-vinheta"></div>`;
  };

  /* ---------- animações das colocações ----------
     Tudo desenhado em dois canvas (atrás e na frente da carta) por um único relógio: imagem, som e o
     momento em que a carta vira saem da mesma linha do tempo. */
  const W = 1920, H = 1080;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const fase = (ms, a, b) => cl((ms - a) / (b - a));
  const easeOut = (k) => 1 - (1 - k) ** 3;
  const easeIn = (k) => k * k * k;
  const easeIO = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const treme = () => { const pc = BBK.$('#palco'); pc.classList.remove('treme'); void pc.offsetWidth; pc.classList.add('treme'); };

  // brilho redondo pré-desenhado (bem mais barato que shadowBlur)
  const BRILHO = {};
  function brilho(rgb) {
    const k = rgb.join();
    if (BRILHO[k]) return BRILHO[k];
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.22, `rgba(${k},1)`); gr.addColorStop(0.55, `rgba(${k},.35)`); gr.addColorStop(1, `rgba(${k},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return (BRILHO[k] = c);
  }
  function particulas() {
    const l = [];
    return {
      add(p) { l.push({ vx: 0, vy: 0, g: 0, atr: 1, tam: 10, vida: 1000, t: 0, alfa: 1, osc: 0, sem: Math.random() * 9, ...p }); },
      desenha(cx, dt) {
        cx.save(); cx.globalCompositeOperation = 'lighter';
        for (let i = l.length - 1; i >= 0; i--) {
          const p = l[i];
          p.t += dt;
          if (p.t >= p.vida) { l[i] = l[l.length - 1]; l.pop(); continue; }
          const f = dt / 16.7;
          p.vx *= p.atr ** f; p.vy = p.vy * p.atr ** f + p.g * f;
          p.x += (p.vx + Math.sin(p.t * 0.006 + p.sem) * p.osc) * f; p.y += p.vy * f;
          const k = p.t / p.vida, a = p.alfa * (k < 0.12 ? k / 0.12 : 1 - (k - 0.12) / 0.88);
          const s = p.tam * (1 + k * (p.cresce || 0));
          cx.globalAlpha = cl(a);
          cx.drawImage(brilho(p.cor), p.x - s / 2, p.y - s / 2, s, s);
        }
        cx.restore();
      },
    };
  }
  const brilhoEm = (cx, x, y, r, rgb, a) => { cx.save(); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = cl(a); cx.drawImage(brilho(rgb), x - r, y - r, 2 * r, 2 * r); cx.restore(); };
  function vinheta(cx, rgb, a, centro = 0.35) {
    if (a <= 0) return;
    const g = cx.createRadialGradient(W / 2, H / 2, H * centro, W / 2, H / 2, H * 1.05);
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${cl(a)})`);
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  }
  function tela(cx, rgb, a, modo = 'source-over') { if (a <= 0) return; cx.save(); cx.globalCompositeOperation = modo; cx.fillStyle = `rgba(${rgb},${cl(a)})`; cx.fillRect(0, 0, W, H); cx.restore(); }
  function anel(cx, x, y, r, larg, rgb, a) {
    if (a <= 0 || r <= 0) return;
    cx.save(); cx.globalCompositeOperation = 'lighter';
    for (const [lw, al] of [[larg * 4, 0.18], [larg * 1.8, 0.45], [larg * 0.6, 1]]) {
      cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.lineWidth = lw; cx.strokeStyle = `rgba(${rgb},${cl(a * al)})`; cx.stroke();
    }
    cx.restore();
  }
  // traço luminoso em camadas (brilho largo, meio, núcleo branco)
  function traco(cx, pts, larg, rgb, a) {
    if (a <= 0 || pts.length < 2) return;
    cx.save(); cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round'; cx.lineJoin = 'round';
    for (const [lw, cor, al] of [[larg * 5, rgb, 0.16], [larg * 2.2, rgb, 0.5], [larg * 0.7, [255, 255, 255], 1]]) {
      cx.beginPath(); cx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) cx.lineTo(pts[i][0], pts[i][1]);
      cx.lineWidth = lw; cx.strokeStyle = `rgba(${cor},${cl(a * al)})`; cx.stroke();
    }
    cx.restore();
  }
  const bez = (p0, p1, p2, k) => { const a = 1 - k; return [a * a * p0[0] + 2 * a * k * p1[0] + k * k * p2[0], a * a * p0[1] + 2 * a * k * p1[1] + k * k * p2[1]]; };
  const curva = (p0, p1, p2, de, ate, n = 40) => Array.from({ length: n + 1 }, (_, i) => bez(p0, p1, p2, de + ((ate - de) * i) / n));

  /* ===== Joseph: espada, raiva e morte ===== */
  const CAVEIRA = new Path2D('M50 5 C 24 5, 9 23, 10 46 C 10 58, 15 66, 21 71 C 24 74, 24 80, 26 84 L 30 92 C 32 96, 36 99, 41 99 L 59 99 C 64 99, 68 96, 70 92 L 74 84 C 76 80, 76 74, 79 71 C 85 66, 90 58, 90 46 C 91 23, 76 5, 50 5 Z');
  const OLHOS = [[35, 50, 11, 12], [65, 50, 11, 12]];
  const NARIZ = new Path2D('M50 60 C 47 66, 44 71, 45 74 C 47 75, 49 73, 50 71 C 51 73, 53 75, 55 74 C 56 71, 53 66, 50 60 Z');
  const DENTES = new Path2D('M33 86 L 67 86 M38 82 L 38 96 M44 83 L 44 98 M50 83 L 50 98 M56 83 L 56 98 M62 82 L 62 96');
  const PONTOS_CAVEIRA = (() => {
    const c = document.createElement('canvas').getContext('2d'), r = [];
    while (r.length < 260) { const x = Math.random() * 100, y = Math.random() * 100; if (c.isPointInPath(CAVEIRA, x, y)) r.push([x, y]); }
    return r;
  })();
  function espada(cx, x, yPonta, L, brilhoV, ang = 0, alfa = 1) {
    const lw = 54;
    cx.save(); cx.globalAlpha = alfa; cx.translate(x, yPonta); cx.rotate(ang);
    cx.shadowColor = `rgba(255,30,30,${0.5 + brilhoV * 0.5})`; cx.shadowBlur = 30 + brilhoV * 40;
    const g = cx.createLinearGradient(-lw / 2, 0, lw / 2, 0);
    g.addColorStop(0, '#2b2e35'); g.addColorStop(0.47, '#eef2f8'); g.addColorStop(0.53, '#9aa1ad'); g.addColorStop(1, '#3a3e47');
    cx.fillStyle = g;
    cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(-lw / 2, -90); cx.lineTo(-lw / 2, -L); cx.lineTo(lw / 2, -L); cx.lineTo(lw / 2, -90); cx.closePath(); cx.fill();
    cx.shadowBlur = 0;
    cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(0, -6); cx.lineTo(0, -L + 10); cx.stroke();
    // runas vermelhas na lâmina
    cx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) brilhoEm(cx, 0, -L + 140 + i * ((L - 260) / 6), 16, [255, 40, 30], (0.35 + brilhoV * 0.6) * alfa);
    cx.globalCompositeOperation = 'source-over';
    const gg = cx.createLinearGradient(0, -L - 30, 0, -L + 6);
    gg.addColorStop(0, '#5a0d0d'); gg.addColorStop(0.5, '#d9b45a'); gg.addColorStop(1, '#4a0a0a');
    cx.fillStyle = gg;
    cx.beginPath(); cx.moveTo(-150, -L - 4); cx.quadraticCurveTo(-170, -L - 40, -120, -L - 34); cx.lineTo(120, -L - 34); cx.quadraticCurveTo(170, -L - 40, 150, -L - 4); cx.closePath(); cx.fill();
    cx.fillStyle = '#2a0606'; cx.fillRect(-17, -L - 230, 34, 198);
    cx.strokeStyle = '#7a1212'; cx.lineWidth = 5;
    for (let y = -L - 220; y < -L - 40; y += 22) { cx.beginPath(); cx.moveTo(-17, y); cx.lineTo(17, y + 14); cx.stroke(); }
    cx.fillStyle = '#d9b45a'; cx.beginPath(); cx.arc(0, -L - 246, 24, 0, Math.PI * 2); cx.fill();
    brilhoEm(cx, 0, -L - 246, 40, [255, 40, 30], (0.4 + brilhoV * 0.6) * alfa);
    cx.restore();
  }

  const FX = {};
  FX.espada = {
    climax: 4300,
    inicia: ({ carta }) => {
      const C = [carta.cx, carta.cy];
      const cortes = [
        { t: 1250, a: [140, 210], c: [C[0] - 120, C[1] - 260], b: [1780, 900] },
        { t: 1750, a: [1800, 180], c: [C[0] + 160, C[1] - 220], b: [130, 880] },
        { t: 2250, a: [60, 620], c: [C[0], C[1] - 40], b: [1860, 420] },
      ];
      return { C, cortes, P: particulas(), Pf: particulas(), ponta: C[1] + carta.h / 2 + 70 };
    },
    eventos: (e) => {
      const coracao = (t) => [t, () => { som.tom({ f: 72, f1: 40, vol: 0.9, dur: 0.17 }); som.tom({ f: 66, f1: 36, vol: 0.7, dur: 0.17, atraso: 0.2 }); }];
      return [
        coracao(0), coracao(560), coracao(1050),
        ...e.cortes.map((c) => [c.t, () => {
          som.corte(); treme();
          for (const k of Array.from({ length: 70 }, Math.random)) {
            const [x, y] = bez(c.a, c.c, c.b, k), ang = Math.atan2(c.b[1] - c.a[1], c.b[0] - c.a[0]) + (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2 + rnd(-0.6, 0.6), v = rnd(4, 14);
            e.Pf.add({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, g: 0.25, atr: 0.96, tam: rnd(6, 13), vida: rnd(380, 900), cor: Math.random() < 0.5 ? [255, 220, 150] : [255, 70, 40] });
          }
        }]),
        [2650, () => som.whoosh(0, 0.45)],
        [3050, () => {
          som.baque(); som.corte(); treme(); flash();
          for (let i = 0; i < 90; i++) { const ang = rnd(0, Math.PI * 2), v = rnd(5, 16); e.Pf.add({ x: e.C[0], y: e.C[1], vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, g: 0.3, atr: 0.97, tam: rnd(7, 16), vida: rnd(500, 1200), cor: [255, rnd(60, 160) | 0, 40] }); }
        }],
        [3150, () => som.rumor(1.4)],
        [3950, () => som.ruido({ tipo: 'bandpass', f0: 1600, f1: 180, q: 3, vol: 0.5, ataque: 0.05, dur: 0.6 })],
        [4300, () => {
          som.baque();
          for (const [px, py] of PONTOS_CAVEIRA) {
            const x = e.C[0] + (px - 50) * 7.2, y = e.C[1] + (py - 55) * 7.2, ang = Math.atan2(y - e.C[1], x - e.C[0]), v = rnd(3, 12);
            e.Pf.add({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 2, g: -0.04, atr: 0.97, tam: rnd(8, 18), vida: rnd(700, 1600), cor: [255, rnd(40, 120) | 0, 30] });
          }
        }],
      ];
    },
    quadro: (e, T, F, ms, dt) => {
      // raiva: o vermelho pulsa no ritmo do coração
      const pulso = [0, 560, 1050, 1550, 2000, 2450].reduce((s, b) => s + (ms > b ? Math.exp(-(ms - b) / 180) : 0), 0);
      const fim = ms > 4300 ? 1 - fase(ms, 4300, 5600) : 1;
      tela(F, [40, 0, 0], (fase(ms, 0, 900) * 0.32 + pulso * 0.12) * fim);
      vinheta(F, [150, 0, 0], (fase(ms, 0, 900) * 0.75 + pulso * 0.25) * fim, 0.25);
      // brasas subindo
      if (ms < 4600) {
        const n = dt * (0.04 + fase(ms, 0, 3000) * 0.18);
        for (let i = 0; i < n; i++) {
          (Math.random() < 0.6 ? e.P : e.Pf).add({ x: rnd(0, W), y: H + 20, vx: rnd(-0.8, 0.8), vy: rnd(-2.5, -6.5), osc: rnd(0.5, 1.8), tam: rnd(5, 13), vida: rnd(1600, 3200), cor: Math.random() < 0.6 ? [255, 90, 20] : [255, 40, 20] });
        }
      }
      // duas espadas voam e cravam cruzadas atrás da carta (⚔)
      if (ms > 2650) {
        const k = easeIn(fase(ms, 2650, 3050)), L = 760, meio = (L + 270) / 2;
        const alfa = ms > 4300 ? 1 - fase(ms, 4300, 4700) : 1, brilhoV = ms > 3050 ? 0.5 + 0.5 * Math.sin(ms * 0.012) : 0;
        for (const ang of [1.02, -1.02]) {
          // a ponta fica abaixo do centro da carta; antes do impacto a espada vem de longe, pelo próprio eixo
          const d = meio - 1500 * (1 - k);
          espada(T, e.C[0] - Math.sin(ang) * d, e.C[1] + Math.cos(ang) * d, L, brilhoV, ang, alfa);
        }
        if (ms > 3050) anel(F, e.C[0], e.C[1], easeOut(fase(ms, 3050, 3800)) * 900, 10, [255, 40, 30], 1 - fase(ms, 3050, 3800));
      }
      // morte: caveira fantasma por cima de tudo, com os olhos acendendo
      if (ms > 3150 && ms < 4300) {
        const k = easeOut(fase(ms, 3150, 3900)), s = 6 + k * 1.2, a = k * 0.85;
        F.save(); F.translate(e.C[0] - 50 * s, e.C[1] - 55 * s); F.scale(s, s);
        F.fillStyle = `rgba(15,0,0,${a * 0.55})`; F.fill(CAVEIRA);
        F.lineWidth = 1.1; F.strokeStyle = `rgba(255,40,30,${a})`; F.shadowColor = 'rgba(255,0,0,.9)'; F.shadowBlur = 25; F.stroke(CAVEIRA);
        F.shadowBlur = 0; F.fillStyle = `rgba(0,0,0,${a * 0.8})`;
        for (const [x, y, rx, ry] of OLHOS) { F.beginPath(); F.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); F.fill(); }
        F.fill(NARIZ);
        F.strokeStyle = `rgba(255,60,40,${a * 0.8})`; F.lineWidth = 0.8; F.stroke(DENTES);
        F.restore();
        const olho = fase(ms, 3500, 4250);
        for (const [x, y] of OLHOS) brilhoEm(F, e.C[0] + (x - 50) * s, e.C[1] + (y - 55) * s, 40 + olho * 110, [255, 20, 20], 0.4 + olho * 0.6);
      }
      // os três cortes de espada
      for (const c of e.cortes) {
        const d = ms - c.t;
        if (d < 0 || d > 800) continue;
        const k = easeOut(cl(d / 120)), some = d < 120 ? 1 : 1 - (d - 120) / 680;
        traco(F, curva(c.a, c.c, c.b, Math.max(0, k - 0.75), k), 9 * some + 1, [255, 40, 30], some);
        if (d > 80) traco(F, curva(c.a, c.c, c.b, 0, 1), 1.5, [255, 90, 60], some * 0.5);
      }
      e.P.desenha(T, dt);
      e.Pf.desenha(F, dt);
      if (ms > 4300) brilhoEm(F, e.C[0], e.C[1], 900, [255, 60, 40], 1 - fase(ms, 4300, 4800));
    },
  };

  /* ===== Tema Yangdang: budismo, flecha e energia ===== */
  function mandala(cx, x, y, ms, giro, esc, a) {
    if (a <= 0) return;
    cx.save(); cx.translate(x, y); cx.scale(esc, esc); cx.globalCompositeOperation = 'lighter';
    const ouro = (al) => `rgba(255,210,110,${cl(al * a)})`;
    cx.shadowColor = 'rgba(255,200,90,.9)'; cx.shadowBlur = 14;
    [270, 340, 420, 500].forEach((r, i) => {
      const k = easeOut(fase(ms, 150 + i * 220, 850 + i * 220));
      if (!k) return;
      cx.beginPath(); cx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); cx.lineWidth = i === 3 ? 2 : 3; cx.strokeStyle = ouro(0.85); cx.stroke();
    });
    // pétalas de lótus girando entre os anéis
    const kp = easeOut(fase(ms, 700, 1500));
    cx.save(); cx.rotate(giro);
    for (let i = 0; i < 16; i++) {
      cx.save(); cx.rotate((i / 16) * Math.PI * 2);
      cx.beginPath(); cx.moveTo(0, -342); cx.quadraticCurveTo(28 * kp, -380, 0, -342 - 76 * kp); cx.quadraticCurveTo(-28 * kp, -380, 0, -342);
      cx.lineWidth = 2.5; cx.strokeStyle = ouro(0.9); cx.stroke(); cx.fillStyle = ouro(0.12); cx.fill();
      cx.restore();
    }
    cx.restore();
    // roda do dharma: oito raios
    cx.save(); cx.rotate(-giro * 1.6);
    const kr = easeOut(fase(ms, 400, 1300));
    for (let i = 0; i < 8; i++) {
      cx.save(); cx.rotate((i / 8) * Math.PI * 2);
      cx.beginPath(); cx.arc(0, -500, 9 * kr, 0, Math.PI * 2); cx.fillStyle = ouro(0.9); cx.fill();
      cx.beginPath(); cx.moveTo(0, -425); cx.lineTo(0, -425 - 70 * kr); cx.lineWidth = 3; cx.strokeStyle = ouro(0.8); cx.stroke();
      cx.restore();
    }
    for (let i = 0; i < 48; i++) {
      cx.save(); cx.rotate((i / 48) * Math.PI * 2);
      cx.beginPath(); cx.arc(0, -460, 3 * kr, 0, Math.PI * 2); cx.fillStyle = ouro(0.7); cx.fill(); cx.restore();
    }
    cx.restore();
    cx.restore();
  }
  function lotus(cx, x, y, k, a) {
    if (a <= 0 || k <= 0) return;
    cx.save(); cx.translate(x, y);
    const camadas = [[9, 300, 0.5], [7, 250, 0.75], [5, 190, 1]];
    for (const [n, comp, tom] of camadas) {
      for (let i = 0; i < n; i++) {
        const ang = (-Math.PI / 2) + ((i - (n - 1) / 2) / (n - 1)) * Math.PI * 0.95 * k;
        cx.save(); cx.rotate(ang + Math.PI / 2);
        const g = cx.createLinearGradient(0, 0, 0, -comp);
        g.addColorStop(0, `rgba(255,140,190,${a * 0.9})`); g.addColorStop(1, `rgba(255,235,245,${a * tom})`);
        cx.fillStyle = g;
        cx.beginPath(); cx.moveTo(0, 0); cx.quadraticCurveTo(comp * 0.32, -comp * 0.55, 0, -comp); cx.quadraticCurveTo(-comp * 0.32, -comp * 0.55, 0, 0); cx.fill();
        cx.strokeStyle = `rgba(255,215,130,${a * 0.8})`; cx.lineWidth = 2; cx.stroke();
        cx.restore();
      }
    }
    cx.restore();
  }
  FX.zen = {
    climax: 3800,
    inicia: ({ carta }) => ({ C: [carta.cx, carta.cy], base: carta.cy + carta.h / 2 - 10, P: particulas(), Pf: particulas(), arco: [300, carta.cy], soltou: false }),
    eventos: (e) => [
      [0, () => som.om()],
      [700, () => som.sino()],
      [1500, () => { som.om(); som.tom({ f: 110, f1: 440, tipo: 'sawtooth', vol: 0.035, ataque: 1.2, dur: 1.5, solta: 0.1 }); }],
      [3000, () => { som.tom({ f: 196, f1: 98, tipo: 'triangle', vol: 0.4, dur: 0.3 }); som.whoosh(0, 0.32); }],
      [3300, () => {
        som.gongo(); treme();
        for (let i = 0; i < 160; i++) { const ang = rnd(0, Math.PI * 2), v = rnd(4, 17); e.Pf.add({ x: e.C[0], y: e.C[1], vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, atr: 0.95, tam: rnd(8, 20), vida: rnd(600, 1500), cor: Math.random() < 0.5 ? [255, 215, 120] : [140, 230, 255] }); }
      }],
    ],
    quadro: (e, T, F, ms, dt) => {
      const fim = ms > 3800 ? 1 - fase(ms, 3800, 5600) : 1;
      // calma: luz dourada atrás da carta e um véu índigo
      tela(T, [10, 6, 40], 0.35 * fase(ms, 0, 800) * fim);
      brilhoEm(T, e.C[0], e.C[1], 640 + Math.sin(ms * 0.003) * 30, [255, 190, 90], 0.55 * fase(ms, 0, 1200) * fim);
      const giro = ms * 0.00018 + (ms > 3300 ? easeOut(fase(ms, 3300, 4600)) * 2.4 : 0);
      mandala(T, e.C[0], e.C[1], ms, giro, 1 + (ms > 3300 ? easeOut(fase(ms, 3300, 4200)) * 0.25 : 0), fim);
      lotus(T, e.C[0], e.base, easeOut(fase(ms, 500, 1700)), 0.9 * fim);
      // raios de luz depois do impacto
      if (ms > 3300) {
        const a = (1 - fase(ms, 3300, 5200)) * 0.5;
        T.save(); T.translate(...e.C); T.rotate(ms * 0.0004); T.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 18; i++) { T.rotate((Math.PI * 2) / 18); T.beginPath(); T.moveTo(-14, 0); T.lineTo(14, 0); T.lineTo(60, -1300); T.lineTo(-60, -1300); T.fillStyle = `rgba(255,220,140,${a * (i % 2 ? 0.5 : 1)})`; T.fill(); }
        T.restore();
      }
      // luzes subindo devagar
      if (ms < 4200 && Math.random() < dt * 0.05) e.P.add({ x: rnd(0, W), y: H + 10, vy: rnd(-1, -2.4), osc: rnd(0.3, 1), tam: rnd(8, 16), vida: rnd(2500, 4000), cor: [255, 220, 140], alfa: 0.8 });
      // o arco de luz se forma, puxa a corda e a energia entra na flecha
      const [bx, by] = e.arco, aparece = fase(ms, 1300, 1700);
      if (ms > 1300 && ms < 3700) {
        const puxa = ms < 3000 ? easeOut(fase(ms, 1700, 2900)) : 0;
        const vibra = ms > 3000 ? Math.sin((ms - 3000) * 0.09) * 26 * Math.exp(-(ms - 3000) / 160) : 0;
        const a = aparece * (ms > 3300 ? 1 - fase(ms, 3300, 3700) : 1);
        const topo = [bx, by - 270], pe = [bx, by + 270], meio = [bx + 150, by], nock = [bx - puxa * 210 + vibra, by];
        traco(F, curva(topo, meio, pe, 0, 1), 6, [120, 220, 255], a);
        traco(F, [topo, nock, pe], 1.2, [200, 240, 255], a * 0.9);
        if (ms < 3000) {
          const ponta = [nock[0] + 420, by];
          traco(F, [nock, ponta], 3, [255, 220, 130], a);
          brilhoEm(F, ponta[0], ponta[1], 40 + puxa * 70, [140, 230, 255], a);
          // energia girando para dentro da ponta da flecha
          if (ms > 1700 && Math.random() < dt * 0.6) {
            for (let i = 0; i < 3; i++) {
              const ang = rnd(0, Math.PI * 2), r = rnd(260, 460);
              const x = ponta[0] + Math.cos(ang) * r, y = ponta[1] + Math.sin(ang) * r, t = rnd(420, 620);
              e.Pf.add({ x, y, vx: (ponta[0] - x) / (t / 16.7) + Math.sin(ang) * 4, vy: (ponta[1] - y) / (t / 16.7) - Math.cos(ang) * 4, tam: rnd(7, 14), vida: t, cor: Math.random() < 0.5 ? [140, 230, 255] : [255, 220, 130] });
            }
          }
        }
      }
      // a flecha voa até a carta
      if (ms >= 3000 && ms < 3500) {
        const k = easeIn(fase(ms, 3000, 3300)), x0 = bx + 420, x = x0 + (e.C[0] - x0) * k;
        const cauda = Math.max(x0 - 420, x - 700);
        const a = ms > 3300 ? 1 - fase(ms, 3300, 3500) : 1;
        traco(F, [[cauda, by], [x, by]], 5, [140, 230, 255], a * 0.8);
        traco(F, [[x - 380, by], [x, by]], 3, [255, 220, 130], a);
        brilhoEm(F, x, by, 110, [255, 230, 160], a);
        if (ms < 3300) for (let i = 0; i < 4; i++) e.Pf.add({ x: rnd(cauda, x), y: by + rnd(-6, 6), vy: rnd(-1, 1), tam: rnd(6, 12), vida: rnd(300, 600), cor: [140, 230, 255] });
      }
      if (ms > 3300) {
        for (let i = 0; i < 3; i++) anel(F, e.C[0], e.C[1], easeOut(fase(ms, 3300 + i * 140, 4300 + i * 140)) * (900 + i * 200), 8 - i * 2, [255, 215, 120], 1 - fase(ms, 3300 + i * 140, 4300 + i * 140));
        brilhoEm(F, e.C[0], e.C[1], 700, [255, 230, 170], 1 - fase(ms, 3300, 3900));
      }
      e.P.desenha(T, dt);
      e.Pf.desenha(F, dt);
    },
  };

  /* ===== Alejandro: tiros, tentáculos do mal e a operação BOPE/SWAT ===== */
  function furo(x, y) {
    const nr = 9 + ((Math.random() * 5) | 0);
    const raios = Array.from({ length: nr }, (_, i) => {
      const ang = (i / nr) * Math.PI * 2 + rnd(-0.25, 0.25), comp = rnd(40, 120), pts = [[0, 0]];
      let px = 0, py = 0;
      for (let s = 1; s <= 4; s++) { const d = (comp * s) / 4, a2 = ang + rnd(-0.2, 0.2); px = Math.cos(a2) * d; py = Math.sin(a2) * d; pts.push([px, py]); }
      return pts;
    });
    const arcos = Array.from({ length: 2 }, (_, i) => ({ r: 22 + i * 26 + rnd(-5, 5), de: rnd(0, 6.28), ate: rnd(1, 2.4) }));
    return { x, y, raios, arcos };
  }
  function desenhaFuro(cx, f, a) {
    cx.save(); cx.translate(f.x, f.y);
    cx.strokeStyle = `rgba(235,245,255,${0.7 * a})`; cx.lineWidth = 1.6;
    for (const r of f.raios) { cx.beginPath(); cx.moveTo(0, 0); for (const [x, y] of r) cx.lineTo(x, y); cx.stroke(); }
    cx.lineWidth = 1.2;
    for (const o of f.arcos) { cx.beginPath(); cx.arc(0, 0, o.r, o.de, o.de + o.ate); cx.stroke(); }
    cx.fillStyle = `rgba(0,0,0,${0.9 * a})`; cx.beginPath(); cx.arc(0, 0, 8, 0, Math.PI * 2); cx.fill();
    cx.strokeStyle = `rgba(255,255,255,${0.8 * a})`; cx.lineWidth = 2.5; cx.stroke();
    cx.fillStyle = `rgba(255,255,255,${0.08 * a})`; cx.beginPath(); cx.arc(0, 0, 22, 0, Math.PI * 2); cx.fill();
    cx.restore();
  }
  function tentaculo(cx, t, ms, larg, comp) {
    if (comp <= 0.01) return;
    const [bx, by] = t.base, [ax, ay] = t.alvo, dx = ax - bx, dy = ay - by, D = Math.hypot(dx, dy), ux = dx / D, uy = dy / D, nx = -uy, ny = ux;
    const N = 44, L = D * comp, pts = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N, amp = 70 * Math.sin(Math.min(1, s * 1.3) * Math.PI * 0.9) + 25 * s;
      const w = Math.sin(s * 6 - ms * 0.005 + t.fase) * amp + Math.sin(s * 13 - ms * 0.011 + t.fase) * 10 * s;
      pts.push([bx + ux * L * s + nx * w, by + uy * L * s + ny * w]);
    }
    const esq = [], dir = [];
    for (let i = 0; i <= N; i++) {
      const [x0, y0] = pts[Math.max(0, i - 1)], [x1, y1] = pts[Math.min(N, i + 1)], d = Math.hypot(x1 - x0, y1 - y0) || 1;
      const ex = -(y1 - y0) / d, ey = (x1 - x0) / d, r = (larg * (1 - (i / N) * 0.94)) / 2;
      esq.push([pts[i][0] + ex * r, pts[i][1] + ey * r]); dir.push([pts[i][0] - ex * r, pts[i][1] - ey * r, ex, ey, r]);
    }
    cx.save();
    const g = cx.createLinearGradient(bx, by, pts[N][0], pts[N][1]);
    g.addColorStop(0, '#030005'); g.addColorStop(0.55, '#12031c'); g.addColorStop(1, '#2a0840');
    cx.beginPath(); cx.moveTo(...esq[0]); for (const p of esq) cx.lineTo(p[0], p[1]); for (let i = N; i >= 0; i--) cx.lineTo(dir[i][0], dir[i][1]); cx.closePath();
    cx.fillStyle = g; cx.shadowColor = 'rgba(170,60,255,.75)'; cx.shadowBlur = 26; cx.fill();
    cx.shadowBlur = 0; cx.globalCompositeOperation = 'lighter'; cx.lineWidth = 3; cx.strokeStyle = 'rgba(190,90,255,.6)';
    cx.beginPath(); cx.moveTo(...esq[0]); for (const p of esq) cx.lineTo(p[0], p[1]); cx.stroke();
    cx.lineWidth = 1.5; cx.strokeStyle = 'rgba(150,60,220,.4)';
    cx.beginPath(); cx.moveTo(dir[0][0], dir[0][1]); for (const p of dir) cx.lineTo(p[0], p[1]); cx.stroke();
    // brilho úmido ao longo do corpo
    cx.lineCap = 'round';
    cx.beginPath(); cx.moveTo(...pts[0]); for (let i = 1; i < N - 3; i++) { const [x, y] = esq[i]; cx.lineTo((x + pts[i][0]) / 2, (y + pts[i][1]) / 2); }
    cx.lineWidth = larg * 0.12; cx.strokeStyle = 'rgba(140,70,200,.22)'; cx.stroke();
    cx.globalCompositeOperation = 'source-over';
    // ventosas
    for (let i = 3; i < N - 2; i += 3) {
      const [x, y, ex, ey, r] = dir[i], rr = Math.max(2, r * 0.32);
      cx.beginPath(); cx.arc(x + ex * rr * 1.2, y + ey * rr * 1.2, rr, 0, Math.PI * 2);
      cx.fillStyle = 'rgba(214,160,255,.55)'; cx.fill(); cx.strokeStyle = 'rgba(40,0,60,.8)'; cx.lineWidth = 1.5; cx.stroke();
    }
    cx.restore();
  }
  const TIROS = [1700, 1830, 1960, 2160, 2290, 2420, 2620, 2760];
  FX.tatico = {
    climax: 5000,
    hud: () => `<div class="tat-hud">
      <i class="tat-canto c1"></i><i class="tat-canto c2"></i><i class="tat-canto c3"></i><i class="tat-canto c4"></i>
      <div class="tat-op"><b>OPERAÇÃO BBKS</b><span>BOPE · SWAT</span></div>
      <div class="tat-rec"><i></i>REC <span>00:00:00</span></div>
      <div class="tat-status">ALVO: <b>PROCURANDO…</b></div>
      <div class="tat-scan"></div></div>`,
    inicia: ({ carta, camada }) => {
      const C = [carta.cx, carta.cy];
      const borda = (fx, fy) => [C[0] + fx * carta.w * 0.5, C[1] + fy * carta.h * 0.5];
      const tents = [
        [[-80, 1160], borda(-1, 0.55)], [[260, 1180], borda(-0.6, 1)], [[700, 1190], borda(-0.2, 1.02)], [[1240, 1190], borda(0.25, 1.02)],
        [[1660, 1180], borda(0.65, 1)], [[2010, 980], borda(1, 0.45)], [[-90, 520], borda(-1, -0.25)], [[2020, 420], borda(1, -0.35)],
      ].map(([base, alvo], k) => ({ base, alvo, fase: k * 1.7, atraso: k * 70 }));
      const origens = [[-40, 300], [-40, 760], [1960, 260], [1960, 780], [300, 1120], [1620, 1120], [-40, 540], [1960, 520]];
      const tiros = TIROS.map((t, k) => {
        let x, y;
        do { x = C[0] + rnd(-560, 560); y = C[1] + rnd(-330, 300); } while (Math.abs(x - C[0]) < carta.w * 0.45 && Math.abs(y - C[1]) < carta.h * 0.45 && k % 3);
        return { t, de: origens[k], furo: furo(x, y) };
      });
      return { C, carta, tents, tiros, Pf: particulas(), hud: camada.querySelector('.tat-hud') };
    },
    eventos: (e) => {
      const status = (txt, cls = '') => () => { const b = e.hud?.querySelector('.tat-status b'); if (b) { b.textContent = txt; b.className = cls; } };
      return [
        [0, () => { som.sirene(4.6); e.hud?.classList.add('on'); }],
        [1250, () => som.blip()], [1380, () => som.blip()],
        [1500, () => { som.blip(); status('NA MIRA', 'alerta')(); }],
        ...e.tiros.map((s) => [s.t, () => {
          som.tiro(); treme();
          som.tom({ f: rnd(2300, 3200), tipo: 'triangle', vol: 0.05, dur: 0.08, atraso: 0.25 });
          for (let i = 0; i < 26; i++) { const ang = rnd(0, Math.PI * 2), v = rnd(3, 10); e.Pf.add({ x: s.furo.x, y: s.furo.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, g: 0.3, atr: 0.95, tam: rnd(5, 11), vida: rnd(250, 600), cor: [255, 190, 90] }); }
        }]),
        [3000, () => { som.rumor(1.8); som.tom({ f: 58, f1: 38, tipo: 'sawtooth', vol: 0.12, ataque: 0.4, dur: 1.8 }); status('AMEAÇA DESCONHECIDA', 'perigo')(); }],
        [4350, () => { som.blip(); status('ALVO IDENTIFICADO', 'alerta')(); }],
        [4800, () => { som.tiro(); som.baque(); treme(); }],
        [5000, () => e.hud?.classList.add('sai')],
      ];
    },
    quadro: (e, T, F, ms, dt) => {
      const fim = ms > 5000 ? 1 - fase(ms, 5000, 5800) : 1;
      const tm = e.hud?.querySelector('.tat-rec span');
      if (tm) { const cs = Math.floor(ms / 10); tm.textContent = `00:${String(Math.floor(cs / 100)).padStart(2, '0')}:${String(cs % 100).padStart(2, '0')}`; }
      // giroflex: feixes vermelho e azul varrendo a tela
      const sir = fase(ms, 0, 300) * (ms < 4800 ? 1 : 1 - fase(ms, 4800, 5600));
      const lado = Math.floor(ms / 230) % 2;
      tela(T, lado ? [255, 0, 30] : [0, 60, 255], 0.13 * sir, 'lighter');
      for (const [x, cor, d] of [[0, [255, 20, 40], 1], [W, [30, 90, 255], -1]]) {
        const ang = Math.PI / 2 + d * (0.55 + Math.sin(ms * 0.006 + (d > 0 ? 0 : Math.PI)) * 0.5);
        T.save(); T.translate(x, -20); T.rotate(ang - Math.PI / 2); T.globalCompositeOperation = 'lighter';
        const g = T.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, `rgba(${cor},${0.6 * sir})`); g.addColorStop(1, `rgba(${cor},0)`);
        T.fillStyle = g; T.beginPath(); T.moveTo(-10, 0); T.lineTo(10, 0); T.lineTo(260, 1500); T.lineTo(-260, 1500); T.fill(); T.restore();
      }
      vinheta(F, [0, 0, 0], 0.5 * fase(ms, 0, 600) * fim);
      // lasers e mira travando na carta
      if (ms > 200 && ms < 3000) {
        const a = fase(ms, 200, 500) * (1 - fase(ms, 2700, 3000)), k = easeIO(fase(ms, 200, 1500));
        [[-40, 200], [1960, 160], [960, 1120]].forEach(([x0, y0], i) => {
          const px = 300 + (e.C[0] - 300) * k + Math.sin(ms * 0.01 + i * 2) * 26 * (1 - k * 0.8), py = 260 + (e.C[1] - 260) * k + Math.cos(ms * 0.012 + i) * 22 * (1 - k * 0.8);
          traco(F, [[x0, y0], [px + (i - 1) * 14, py]], 1, [255, 20, 20], a * 0.5);
          brilhoEm(F, px + (i - 1) * 14, py, 18, [255, 30, 30], a);
        });
      }
      const mira = (x, y, r, a, travado) => {
        if (a <= 0) return;
        F.save(); F.translate(x, y); F.strokeStyle = `rgba(255,60,60,${a})`; F.shadowColor = 'rgba(255,0,0,.8)'; F.shadowBlur = 12; F.lineWidth = 3;
        F.beginPath(); F.arc(0, 0, r, 0, Math.PI * 2); F.stroke();
        F.lineWidth = 2; F.beginPath(); F.arc(0, 0, r * 0.55, 0, Math.PI * 2); F.stroke();
        for (let i = 0; i < 4; i++) { F.rotate(Math.PI / 2); F.beginPath(); F.moveTo(0, r * 0.2); F.lineTo(0, r * 1.25); F.stroke(); }
        if (travado) {
          const s = r * 1.35, b = r * 0.35;
          for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { F.beginPath(); F.moveTo(sx * s, sy * (s - b)); F.lineTo(sx * s, sy * s); F.lineTo(sx * (s - b), sy * s); F.stroke(); }
        }
        F.restore();
      };
      if (ms > 200 && ms < 1700) {
        const k = easeIO(fase(ms, 200, 1450));
        mira(300 + (e.C[0] - 300) * k, 260 + (e.C[1] - 260) * k, 220 - k * 60, fase(ms, 200, 450), ms > 1450);
      }
      if (ms > 4350 && ms < 5000) mira(e.C[0], e.C[1], 200 - easeOut(fase(ms, 4350, 4700)) * 60, fase(ms, 4350, 4450), true);
      // tiros: clarão na borda, traçante e o furo no "vidro"
      for (const s of e.tiros) {
        const d = ms - s.t;
        if (d < 0) continue;
        if (d < 200) {
          const a = 1 - d / 200;
          traco(F, [s.de, [s.furo.x, s.furo.y]], 2, [255, 210, 120], a);
          brilhoEm(F, s.de[0], s.de[1], 220, [255, 200, 110], a);
        }
        desenhaFuro(F, s.furo, ms < 4800 ? 1 : 1 - fase(ms, 4800, 5200));
      }
      // tentáculos do mal saem das bordas e agarram a carta
      if (ms > 2950) {
        tela(F, [20, 0, 35], 0.4 * fase(ms, 2950, 3800) * (ms < 4800 ? 1 : 1 - fase(ms, 4800, 5300)));
        for (const t of e.tents) {
          const sai = easeOut(fase(ms, 3000 + t.atraso, 3900 + t.atraso)), recolhe = ms > 4800 ? 1 - easeIn(fase(ms, 4800, 5150)) : 1;
          tentaculo(F, t, ms, 150, sai * recolhe * (0.97 + Math.sin(ms * 0.004 + t.fase) * 0.03));
        }
      }
      e.Pf.desenha(F, dt);
      if (ms > 4800) tela(F, [255, 255, 255], 0.9 * (1 - fase(ms, 4800, 5150)), 'lighter');
    },
  };

  /* ===== qualquer outro personagem: magia simples ===== */
  FX.magia = {
    climax: 2000,
    inicia: ({ carta }) => ({ C: [carta.cx, carta.cy], Pf: particulas() }),
    eventos: () => [[0, () => som.whoosh(0, 1.6)], [1800, () => som.sino()]],
    quadro: (e, T, F, ms, dt) => {
      brilhoEm(T, e.C[0], e.C[1], 600, [190, 120, 255], 0.6 * fase(ms, 0, 1500) * (ms > 2000 ? 1 - fase(ms, 2000, 3000) : 1));
      if (ms < 1900) for (let i = 0; i < dt * 0.3; i++) {
        const ang = rnd(0, Math.PI * 2), r = rnd(300, 600), x = e.C[0] + Math.cos(ang) * r, y = e.C[1] + Math.sin(ang) * r, t = rnd(500, 800);
        e.Pf.add({ x, y, vx: (e.C[0] - x) / (t / 16.7), vy: (e.C[1] - y) / (t / 16.7), tam: rnd(8, 14), vida: t, cor: [220, 180, 255] });
      }
      if (ms > 2000) anel(F, e.C[0], e.C[1], easeOut(fase(ms, 2000, 2900)) * 900, 8, [220, 180, 255], 1 - fase(ms, 2000, 2900));
      e.Pf.desenha(F, dt);
    },
  };

  const posicao = (alvo, cv) => {
    const a = alvo.getBoundingClientRect(), c = cv.getBoundingClientRect(), k = W / c.width;
    const x = (a.left - c.left) * k, y = (a.top - c.top) * k, w = a.width * k, h = a.height * k;
    return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
  };

  function rodaFx(el, s) {
    const tipo = s.g.quem.length === 1 ? info(s.g.quem[0]).fx : 'magia';
    const fx = FX[tipo] || FX.magia;
    const camada = el.querySelector('.fx-camada'), frente = el.querySelector('.fx-frente');
    camada.innerHTML = `<canvas class="fx-tras" width="${W}" height="${H}"></canvas>${fx.hud ? fx.hud() : ''}`;
    const tras = camada.querySelector('canvas'), T = tras.getContext('2d'), F = frente.getContext('2d');
    const e = fx.inicia({ el, camada, carta: posicao(el.querySelector('.tarot'), tras) });
    const eventos = fx.eventos(e).sort((a, b) => a[0] - b[0]);
    let ev = 0, ultimo = performance.now();
    const ini = ultimo;
    s.fxRodando = true;
    const quadro = (agora) => {
      if (!el.isConnected) return;
      const ms = agora - ini, dt = Math.min(50, agora - ultimo); ultimo = agora;
      while (ev < eventos.length && eventos[ev][0] <= ms) eventos[ev++][1]();
      if (ms >= fx.climax && !el.classList.contains('revelado')) { s.fxRodando = false; revelar(el, s); }
      T.clearRect(0, 0, W, H); F.clearRect(0, 0, W, H);
      fx.quadro(e, T, F, ms, dt);
      if (ms < fx.climax + 2600) requestAnimationFrame(quadro);
      else { T.clearRect(0, 0, W, H); F.clearRect(0, 0, W, H); }
    };
    requestAnimationFrame(quadro);
  }

  TEMAS.rpg = {
    classe: 'tema-rpg',
    enfeite: CENARIO,
    monta(el, s) {
      if (s.tipo === 'categoria') {
        el.innerHTML = `
          <div class="rpg-fita sobe" style="--d:0">Ecos do Caos e da Harmonia</div>
          <div class="rpg-titulo sobe" style="--d:.3">${esc(s.c.titulo)}</div>
          <div class="rpg-lema sobe" style="--d:.7">Quando o destino força dois mundos a colidirem.</div>
          <div class="rpg-k sobe" style="--d:1">${esc(s.c.kicker)}</div>`;
        return true;
      }
      if (s.tipo === 'indicados') {
        el.innerHTML = `
          <div class="rpg-cab sobe" style="--d:0"><span>Os heróis indicados</span><b>${esc(s.c.titulo)}</b></div>
          <div class="rpg-grade ps-grade">${s.c.indicados.map((ind, k) => `<div class="sobe" style="--d:${(0.4 + k * 0.16).toFixed(2)}">${carta(ind, s.c.indicados.length > 6 ? 210 : 250, k, true, 2.55)}</div>`).join('')}</div>`;
        return true;
      }
      if (s.tipo === 'revela') {
        const { g } = s, p = g.pos;
        const w = g.quem.length > 1 ? 270 : 310;
        el.classList.add('rpg-rev', `p${p}`);
        el.innerHTML = `
          <div class="fx-camada"></div>
          <canvas class="fx-frente" width="1920" height="1080"></canvas>
          <div class="rpg-lugar sobe" style="--d:0"><span>${esc(s.c.titulo)}</span><b>${LUGAR[p]}</b></div>
          <div class="rpg-cartas sobe" style="--d:.15">${g.quem.map((ind) => carta(ind, w, s.c.indicados.findIndex((x) => x.nome === ind.nome), false, 2.1)).join('')}</div>
          <div class="camada rpg-baixo">
            <div class="suspense rpg-vai">O destino revela…</div>
            <div class="oculto"><div class="rpg-nome">${g.quem.map((i) => esc(i.nome)).join(' & ')}</div>
              <div class="rpg-det">${g.quem.map((i) => (i.rpg ? `jogado por ${esc(i.rpg)}` : '')).filter(Boolean).join(' · ')}${g.quem.some((i) => i.rpg) ? ' · ' : ''}${esc(g.quem[0].valor)}</div></div>
          </div>`;
        return true;
      }
      return false;
    },
    entra(el, s, ctx) {
      if (s.tipo !== 'revela') return false;
      if (ctx.pular) { revelar(el, s, true); return true; }
      // espera a carta terminar de entrar e começa a animação do personagem
      espera(900, () => rodaFx(el, s));
      return true;
    },
    adianta(el, s) {
      if (s.tipo !== 'revela' || el.classList.contains('revelado')) return false;
      // durante a animação o avanço é ignorado: a carta vira sozinha no clímax
      if (s.fxRodando) return true;
      limpaTimers();
      revelar(el, s);
      return true;
    },
    aoRevelar(el, s, imediato) {
      el.querySelectorAll('.tarot').forEach((t) => t.classList.remove('de-costas'));
      if (imediato) return;
      flash();
      if (s.g.pos === 1) { som.fanfarra(); confete.lanca('chuva', 'rpg'); espera(400, () => confete.lanca('explosao', 'rpg')); }
      else confete.lanca('explosao', 'rpg');
    },
  };
})();
