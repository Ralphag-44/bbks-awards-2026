// Melhor Babaca LGBT: tema arco-íris. Em cada colocação, as bandeiras da pessoa tremulam ao lado da moldura
// vazia; as cores saem da bandeira, voam até a moldura e formam a foto da pessoa.
'use strict';
(() => {
  const { esc, som, espera, flash, confete, revelar, montaRevela, limpaTimers, DADOS } = BBK;

  // listras de cima para baixo: [cor, peso]
  const BANDEIRAS = {
    arcoiris: { nome: 'orgulho', listras: ['#E40303', '#FF8C00', '#FFED00', '#008026', '#004DFF', '#750787'] },
    bi: { nome: 'bissexual', listras: [['#D60270', 2], ['#9B4F96', 1], ['#0038A8', 2]] },
    nb: { nome: 'não binário', listras: ['#FCF434', '#FFFFFF', '#9C59D1', '#2C2C2C'] },
    lesbica: { nome: 'lésbica', listras: ['#D52D00', '#FF9A56', '#FFFFFF', '#D362A4', '#A30262'] },
    trans: { nome: 'trans', listras: ['#5BCEFA', '#F5A9B8', '#FFFFFF', '#F5A9B8', '#5BCEFA'] },
    demigirl: { nome: 'demigirl', listras: ['#7F7F7F', '#C4C4C4', '#FFAEC9', '#FFFFFF', '#FFAEC9', '#C4C4C4', '#7F7F7F'] },
    ace: { nome: 'assexual', listras: ['#000000', '#A3A3A3', '#FFFFFF', '#800080'] },
    gay: { nome: 'gay', listras: ['#078D70', '#26CEAA', '#98E8C1', '#FFFFFF', '#7BADE2', '#5049CC', '#3D1A78'] },
    // a do Calvo: bandeira bi, mas com o nome "curioso e confuso"
    calvo: { nome: 'curioso e confuso', listras: [['#D60270', 2], ['#9B4F96', 1], ['#0038A8', 2]] },
  };
  const BANDEIRAS_DE = { Calvo: ['calvo'], Lua: ['nb', 'lesbica', 'trans', 'demigirl', 'ace'], Pedro: ['gay', 'arcoiris'] };
  const bandeirasDe = (nome) => BANDEIRAS_DE[nome] || ['arcoiris'];

  const listras = (b) => {
    const ls = BANDEIRAS[b].listras.map((l) => (Array.isArray(l) ? l : [l, 1]));
    const tot = ls.reduce((a, l) => a + l[1], 0);
    let acc = 0;
    return ls.map(([cor, p]) => { const ini = acc / tot; acc += p; return { cor, ini, fim: acc / tot }; });
  };
  const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];

  // bandeiras ao lado da foto, no espaço livre do slide
  function regiao(r) {
    const meio = r.x + r.w / 2;
    if (meio < 760) return { cx: 1240, cy: 830, larg: 700, alt: 320 };   // foto à esquerda, texto à direita
    if (meio > 1160) return { cx: 680, cy: 830, larg: 700, alt: 320 };
    return { cx: 1535, cy: 470, larg: 500, alt: 460, centro: true };                    // 1º lugar: foto no centro
  }
  function layout(lista, z) {
    const n = lista.length, g = 18;
    let melhor = null;
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols);
      const w = Math.min((z.larg - (cols - 1) * g) / cols, ((z.alt - (rows - 1) * g) / rows) * 1.6, 540);
      if (!melhor || w > melhor.w) melhor = { cols, rows, w };
    }
    const { cols, rows, w } = melhor, h = w / 1.6;
    return lista.map((b, k) => {
      const r = Math.floor(k / cols), naLinha = Math.min(cols, n - r * cols), col = k % cols;
      const larg = naLinha * w + (naLinha - 1) * g;
      return { b, x: z.cx - larg / 2 + col * (w + g), y: z.cy - (rows * h + (rows - 1) * g) / 2 + r * (h + g), w, h };
    });
  }

  const onda = (f, x, t) => Math.sin(x * 0.025 - t * 5) * Math.min(12, f.h * 0.07) * (x / f.w);
  const serra = (i) => 0.045 * Math.sin(i * 2.3 + 0.7);          // borda irregular de cada listra ao se desfazer
  // corte: até que fração da largura a bandeira ainda existe (de 1 = inteira a 0 = já virou partículas)
  function desenhaBandeira(cx, f, t, alfa = 1, corte = 2) {
    const ls = listras(f.b);
    cx.globalAlpha = alfa;
    for (let x = 0; x < f.w; x += 3) {
      const k = x / f.w, dy = onda(f, x, t), luz = 1 + Math.sin(x * 0.025 - t * 5 + 1) * 0.12 * k;
      let algum = false;
      ls.forEach((l, i) => {
        if (k > corte + serra(i)) return;
        algum = true;
        cx.fillStyle = l.cor;
        cx.fillRect(f.x + x, f.y + dy + l.ini * f.h, 3.5, (l.fim - l.ini) * f.h + 0.6);
      });
      if (algum && luz !== 1) { cx.fillStyle = luz > 1 ? `rgba(255,255,255,${(luz - 1) * 1.5})` : `rgba(0,0,0,${(1 - luz) * 1.5})`; cx.fillRect(f.x + x, f.y + dy, 3.5, f.h); }
    }
    cx.globalAlpha = 1;
  }

  const carrega = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });

  // alvos da foto: pixels da foto dentro do arco
  async function alvos(ind, r) {
    const src = DADOS.fotosDados[ind.nome] || ind.fotos[0];
    const im = src ? await carrega(src) : null;
    const W = Math.round(r.w), H = Math.round(r.h);
    const off = document.createElement('canvas'); off.width = W; off.height = H;
    const o = off.getContext('2d');
    let dados = null;
    if (im) {
      const esc = Math.max(W / im.width, H / im.height), dw = im.width * esc, dh = im.height * esc;
      o.drawImage(im, (W - dw) / 2, (H - dh) * 0.28, dw, dh);
      try { dados = o.getImageData(0, 0, W, H).data; } catch { dados = null; }
    }
    const passo = Math.max(4, Math.round(Math.sqrt((W * H) / 9000)));
    const pts = [], raio = W / 2;
    for (let y = 0; y < H; y += passo) for (let x = 0; x < W; x += passo) {
      if (y < raio && Math.hypot(x - raio, y - raio) > raio) continue;   // fora do arco
      const i = (y * W + x) * 4;
      const cor = dados ? [dados[i], dados[i + 1], dados[i + 2]] : [255, 255, 255];
      pts.push({ x: r.x + x, y: r.y + y, cor });
    }
    return { pts, passo };
  }

  function retangulo(el, alvo, cv) {
    const a = alvo.getBoundingClientRect(), c = cv.getBoundingClientRect(), k = 1920 / c.width;
    return { x: (a.left - c.left) * k, y: (a.top - c.top) * k, w: a.width * k, h: a.height * k };
  }

  const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const suave = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
  const tela = () => { const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; return c; };

  // A bandeira se desfaz a partir da ponta; cada pedacinho de cor voa até um ponto da moldura e ali pousa.
  // As cores são distribuídas pelo claro/escuro da foto, então o rosto se forma com as cores da bandeira
  // e no fim ganha as cores de verdade.
  function anima(el, s) {
    const cv = el.querySelector('.fumaca'), cx = cv.getContext('2d');
    const rastro = tela(), rx = rastro.getContext('2d');
    const retrato = tela(), px = retrato.getContext('2d');
    const T_SOLTA = 1700, DUR_SOLTA = 1900, T_COR = 5300, DUR_COR = 800, T_FIM = 6200;
    const arcos = el.querySelectorAll('.arco .dentro');
    const pessoas = s.g.quem.map((ind, k) => ({ ind, dentro: arcos[k] }));
    // todas as bandeiras do pódio num só bloco; cada pessoa sabe quais são as suas
    const z = regiao(retangulo(el, pessoas[0].dentro, cv));
    let todas = layout(pessoas.flatMap((p) => bandeirasDe(p.ind.nome)), z);
    // 1º lugar com duas bandeiras: uma de cada lado da foto
    if (z.centro && todas.length === 2) {
      const w = 470, h = w / 1.6, cy = 470;
      todas = todas.map((f, k) => ({ ...f, x: (k ? 1490 : 430) - w / 2, y: cy - h / 2, w, h }));
    }
    let o = 0;
    for (const p of pessoas) { const n = bandeirasDe(p.ind.nome).length; p.flags = todas.slice(o, o + n); o += n; }

    const corte = (ms) => 1.05 - 1.1 * Math.max(0, ms - T_SOLTA) / DUR_SOLTA;
    const ini = performance.now();
    let parts = null, preparando = false, vivo = true, passoPx = 6;
    s.parar = () => { vivo = false; };

    const prepara = async () => {
      preparando = true;
      const lista = [];
      for (const p of pessoas) {
        const { pts, passo } = await alvos(p.ind, retangulo(el, p.dentro, cv));
        passoPx = passo;
        const fontes = pts.map(() => {
          const f = p.flags[(Math.random() * p.flags.length) | 0], ls = listras(f.b);
          const u = Math.random(), v = Math.random();
          const i = Math.max(0, ls.findIndex((l) => v >= l.ini && v < l.fim));
          return { f, u, v, cor: hex(ls[i].cor), i };
        });
        // claro com claro, escuro com escuro
        fontes.sort((a, b) => lum(a.cor) - lum(b.cor));
        const alvosOrd = [...pts].sort((a, b) => lum(a.cor) - lum(b.cor));
        fontes.forEach((fo, k) => {
          const alvo = alvosOrd[k];
          lista.push({ ...fo, alvo, css: `rgb(${fo.cor})`,
            lanc: T_SOLTA + (DUR_SOLTA * (1.05 + serra(fo.i) - fo.u)) / 1.1 + Math.random() * 90,
            dur: 950 + Math.random() * 550, curva: (Math.random() < 0.5 ? -1 : 1) * (120 + Math.random() * 260), sem: Math.random() * 6.28 });
        });
      }
      parts = lista;
    };

    const pintaRetrato = (m) => {
      px.clearRect(0, 0, 1920, 1080);
      for (const p of parts) {
        if (!p.pousou) continue;
        const c = m ? p.cor.map((v, i) => Math.round(v + (p.alvo.cor[i] - v) * m)) : p.cor;
        px.fillStyle = m ? `rgb(${c})` : p.css;
        px.fillRect(p.alvo.x, p.alvo.y, passoPx + 0.6, passoPx + 0.6);
      }
    };

    const quadro = (agora) => {
      if (!vivo || !el.isConnected) return;
      const ms = agora - ini, t = ms / 1000;
      if (!preparando && ms > T_SOLTA - 900) prepara();
      cx.clearRect(0, 0, 1920, 1080);

      // bandeiras tremulando (e se desfazendo)
      const c = corte(ms);
      if (c > -0.1) {
        const entra = Math.min(1, ms / 600);
        for (const f of todas) {
          cx.save(); cx.shadowColor = 'rgba(255,255,255,.3)'; cx.shadowBlur = 28 * Math.max(0, Math.min(1, c));
          desenhaBandeira(cx, f, t, entra, c); cx.restore();
        }
      }

      if (parts) {
        // rastro: o quadro anterior vai sumindo, dando cauda às partículas
        rx.globalCompositeOperation = 'destination-out'; rx.fillStyle = 'rgba(0,0,0,.26)'; rx.fillRect(0, 0, 1920, 1080);
        rx.globalCompositeOperation = 'lighter';
        let novos = false;
        for (const p of parts) {
          if (p.pousou || ms < p.lanc) continue;
          if (p.sx == null) {
            p.sx = p.f.x + p.u * p.f.w; p.sy = p.f.y + p.v * p.f.h + onda(p.f, p.u * p.f.w, t);
            const tx = p.alvo.x + passoPx / 2, ty = p.alvo.y + passoPx / 2, dx = tx - p.sx, dy = ty - p.sy, d = Math.hypot(dx, dy) || 1;
            p.mx = (p.sx + tx) / 2 + (-dy / d) * p.curva; p.my = (p.sy + ty) / 2 + (dx / d) * p.curva - 140;
          }
          const k = (ms - p.lanc) / p.dur;
          if (k >= 1) { p.pousou = true; novos = true; continue; }
          const e = suave(k), a = 1 - e;
          const tx = p.alvo.x + passoPx / 2, ty = p.alvo.y + passoPx / 2;
          const giro = Math.sin(k * Math.PI) * 14;
          const x = a * a * p.sx + 2 * a * e * p.mx + e * e * tx + Math.cos(p.sem + t * 6) * giro;
          const y = a * a * p.sy + 2 * a * e * p.my + e * e * ty + Math.sin(p.sem + t * 6) * giro;
          const tam = 2.2 + Math.sin(k * Math.PI) * 2.6;
          rx.globalAlpha = 0.85;
          rx.fillStyle = p.css;
          rx.fillRect(x - tam / 2, y - tam / 2, tam, tam);
        }
        rx.globalAlpha = 1;
        if (ms >= T_COR) pintaRetrato(suave(Math.min(1, (ms - T_COR) / DUR_COR)));
        else if (novos) pintaRetrato(0);
        cx.drawImage(retrato, 0, 0);
        cx.drawImage(rastro, 0, 0);
      }
      if (ms < T_FIM + 1000) requestAnimationFrame(quadro);
    };
    requestAnimationFrame(quadro);

    espera(350, () => BBK.setRufar(som.rufar((T_SOLTA - 350) / 1000)));
    espera(T_SOLTA, () => { BBK.pararRufar(); som.sino(0); som.whoosh(0, 1.6); el.classList.add('dissolvendo'); });
    espera(T_SOLTA + 1200, () => som.whoosh(0, 1.6));
    espera(T_COR, () => som.sino(0));
    espera(T_FIM - 200, () => el.classList.add('materializou'));
    espera(T_FIM, () => { cv.classList.add('some'); revelar(el, s); });
  }

  TEMAS.lgbt = {
    classe: 'tema-lgbt',
    enfeite: () => '<div class="aurora a1"></div><div class="aurora a2"></div><div class="aurora a3"></div>',
    monta(el, s) {
      if (s.tipo !== 'revela') return false;
      montaRevela(el, s);
      el.classList.add('lgbt-rev');
      el.querySelectorAll('.veu').forEach((v) => v.remove());
      const nomesB = [...new Set(s.g.quem.flatMap((i) => bandeirasDe(i.nome)))].map((b) => BANDEIRAS[b].nome);
      el.querySelectorAll('.suspense').forEach((v) => { v.innerHTML += `<div class="lgbt-band">${esc(nomesB.join(' · '))}</div>`; });
      el.insertAdjacentHTML('beforeend', '<canvas class="fumaca" width="1920" height="1080"></canvas>');
      return true;
    },
    entra(el, s, ctx) {
      if (s.tipo !== 'revela') return false;
      if (ctx.pular) { el.classList.add('materializou'); revelar(el, s, true); return true; }
      anima(el, s);
      return true;
    },
    adianta(el, s) {
      if (s.tipo !== 'revela' || el.classList.contains('revelado')) return false;
      limpaTimers(); s.parar?.();
      el.querySelector('.fumaca').classList.add('some');
      el.classList.add('materializou');
      revelar(el, s);
      return true;
    },
    aoRevelar(el, s, imediato) {
      if (imediato) return;
      flash();
      som.prato(s.g.pos === 1 ? 1.4 : 0.8);
      if (s.g.pos === 1) { som.fanfarra(); confete.lanca('chuva', 'arcoiris'); espera(2800, () => el.classList.add('completo')); }
      else confete.lanca('explosao', 'arcoiris');
    },
  };
})();
