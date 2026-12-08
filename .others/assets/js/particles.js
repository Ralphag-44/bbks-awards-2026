/* =========================================================
   FX — motor de partículas em canvas
   Poeira dourada ambiente, faíscas, confete, ondas e fogos.
   ========================================================= */
(() => {
  const canvas = document.getElementById('fx');
  const ctx = canvas.getContext('2d');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PALETTES = {
    gold:  ['#fff6d5', '#ffe9a3', '#f2cf6b', '#e3b94f', '#c9972c'],
    ember: ['#ffb199', '#ff7a6b', '#e2413a', '#9e1c2a', '#ffd0a8'],
    party: ['#fff6d5', '#f2cf6b', '#e3b94f', '#c9972c', '#ffffff', '#8c0e24', '#d9b4ff'],
  };
  PALETTES.theme = PALETTES.gold;
  PALETTES.themeParty = PALETTES.party;

  // Configuração ambiente trocada por tema (FX.setTheme)
  const mode = { fall: false, density: 1, composite: 'lighter', trail: true, wind: 0 };

  let W = 0, H = 0, DPR = 1;
  const mouse = { x: -9999, y: -9999, px: -9999, py: -9999, nx: 0, ny: 0 };
  let energy = 0;          // 0..1 — aumenta brilho/velocidade da poeira
  let last = performance.now();

  const dust = [];
  const parts = [];
  const rings = [];
  const rockets = [];
  const MAX_PARTS = 1800;

  /* ---------- sprites de brilho (pré-renderizados) ---------- */
  const spriteCache = new Map();
  function glowSprite(color) {
    if (spriteCache.has(color)) return spriteCache.get(color);
    const s = 64;
    const c = document.createElement('canvas');
    c.width = c.height = s;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grd.addColorStop(0, '#ffffff');
    grd.addColorStop(0.18, color);
    grd.addColorStop(0.45, hexA(color, 0.25));
    grd.addColorStop(1, hexA(color, 0));
    g.fillStyle = grd;
    g.fillRect(0, 0, s, s);
    spriteCache.set(color, c);
    return c;
  }

  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  /* ---------- poeira ambiente ---------- */
  function makeDust(anywhere) {
    const z = Math.random();
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : (mode.fall ? -20 : H + 20),
      z,
      r: 0.5 + z * z * 2.6,
      vx: rand(-0.08, 0.08) + mode.wind * (0.4 + z),
      vy: (mode.fall ? 1.6 : -1) * (0.06 + z * 0.32),
      tw: Math.random() * Math.PI * 2,
      tws: rand(0.01, 0.04),
      ox: 0, oy: 0,
      color: pick(PALETTES.theme),
    };
  }

  function seedDust() {
    const target = Math.round(Math.min(240, (W * H) / 7500) * mode.density * (reduceMotion ? 0.25 : 1));
    while (dust.length < target) dust.push(makeDust(true));
    dust.length = Math.min(dust.length, target);
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    seedDust();
  }

  /* ---------- emissores ---------- */
  function add(p) {
    if (parts.length >= MAX_PARTS) parts.shift();
    parts.push(p);
  }

  /**
   * Explosão genérica.
   * opts: count, palette, speed, spread(rad), angle(rad), gravity, drag, life, size, type
   */
  function burst(x, y, opts = {}) {
    const o = Object.assign({
      count: 40, palette: 'theme', speed: 6, spread: Math.PI * 2, angle: -Math.PI / 2,
      gravity: 0.12, drag: 0.94, life: 60, size: 2, type: 'spark',
    }, opts);
    const pal = PALETTES[o.palette] || PALETTES.gold;
    const n = reduceMotion ? Math.ceil(o.count / 4) : o.count;
    for (let i = 0; i < n; i++) {
      const a = o.angle + (Math.random() - 0.5) * o.spread;
      const v = o.speed * rand(0.35, 1);
      const life = o.life * rand(0.6, 1.2);
      const type = o.type === 'mix' ? pick(['spark', 'spark', 'glow', 'confetti']) : o.type;
      add({
        type, x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        g: o.gravity, drag: o.drag,
        life, max: life,
        size: o.size * rand(0.6, 1.4),
        color: pick(pal),
        rot: Math.random() * Math.PI * 2, vr: rand(-0.25, 0.25),
        flip: Math.random() * Math.PI * 2, vf: rand(0.08, 0.2),
        w: rand(5, 10), h: rand(3, 6),
      });
    }
  }

  /** Faíscas pequenas ao digitar. */
  function sparkle(x, y, n = 8) {
    burst(x, y, { count: n, speed: 3.2, gravity: 0.05, drag: 0.92, life: 34, size: 1.4, type: 'spark' });
    burst(x, y, { count: 3, speed: 1.2, gravity: -0.01, drag: 0.95, life: 45, size: 7, type: 'glow' });
    pulse(0.12);
  }

  /** Onda de choque circular. */
  function ring(x, y, opts = {}) {
    rings.push(Object.assign({ x, y, r: 4, max: 220, life: 1, width: 2, color: '#f2cf6b', speed: 7 }, opts));
  }

  /** Canhões de confete saindo dos cantos inferiores. */
  function confetti() {
    const n = 90;
    burst(-10, H + 10, { count: n, palette: 'themeParty', speed: Math.max(16, H / 38), angle: -Math.PI / 3.2, spread: 0.7, gravity: 0.22, drag: 0.975, life: 240, type: 'confetti' });
    burst(W + 10, H + 10, { count: n, palette: 'themeParty', speed: Math.max(16, H / 38), angle: -Math.PI + Math.PI / 3.2, spread: 0.7, gravity: 0.22, drag: 0.975, life: 240, type: 'confetti' });
  }

  /** Fogos de artifício. */
  function fireworks(n = 5) {
    if (reduceMotion) n = 1;
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        const tx = rand(W * 0.15, W * 0.85);
        const ty = rand(H * 0.12, H * 0.4);
        rockets.push({ x: tx + rand(-60, 60), y: H + 10, tx, ty, speed: rand(11, 15), trail: 0, color: pick(PALETTES.theme) });
      }, i * rand(220, 380));
    }
  }

  function explode(x, y) {
    const pal = pick(['theme', 'theme', 'themeParty']);
    burst(x, y, { count: 90, palette: pal, speed: 7.5, gravity: 0.07, drag: 0.955, life: 85, size: 2, type: 'spark' });
    burst(x, y, { count: 18, palette: pal, speed: 3, gravity: 0.03, drag: 0.95, life: 70, size: 9, type: 'glow' });
    ring(x, y, { max: 150, speed: 6, width: 1.5 });
    pulse(0.5);
  }

  function pulse(amount) {
    energy = Math.min(1, energy + amount);
  }

  /* ---------- entrada do mouse ---------- */
  window.addEventListener('pointermove', (e) => {
    mouse.px = mouse.x; mouse.py = mouse.y;
    mouse.x = e.clientX; mouse.y = e.clientY;
    mouse.nx = (e.clientX / W) * 2 - 1;
    mouse.ny = (e.clientY / H) * 2 - 1;
    if (e.pointerType === 'mouse' && mouse.px > -9000 && !reduceMotion && mode.trail) {
      const sp = Math.hypot(mouse.x - mouse.px, mouse.y - mouse.py);
      if (sp > 6) {
        const n = Math.min(3, (sp / 14) | 0 || 1);
        for (let i = 0; i < n; i++) {
          add({
            type: Math.random() < 0.7 ? 'spark' : 'glow',
            x: mouse.x + rand(-4, 4), y: mouse.y + rand(-4, 4),
            vx: rand(-0.8, 0.8) - (mouse.x - mouse.px) * 0.04,
            vy: rand(-0.8, 0.4) - (mouse.y - mouse.py) * 0.04,
            g: 0.03, drag: 0.94, life: 40, max: 40,
            size: Math.random() < 0.7 ? rand(0.8, 1.6) : rand(4, 7),
            color: pick(PALETTES.theme), rot: 0, vr: 0, flip: 0, vf: 0, w: 0, h: 0,
          });
        }
      }
    }
  }, { passive: true });

  window.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });

  /* ---------- loop ---------- */
  function frame(now) {
    const dt = Math.min(2.5, (now - last) / 16.667);
    last = now;
    energy *= Math.pow(0.965, dt);

    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = mode.composite;

    // poeira
    const R = 150;
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i];
      const boost = 1 + energy * 3;
      d.x += d.vx * dt * boost;
      d.y += d.vy * dt * boost;
      d.tw += d.tws * dt;

      // repulsão do cursor
      const dx = d.x + d.ox - mouse.x;
      const dy = d.y + d.oy - mouse.y;
      const dist2 = dx * dx + dy * dy;
      if (dist2 < R * R) {
        const dist = Math.sqrt(dist2) || 1;
        const f = (1 - dist / R) * 2.4 * (0.4 + d.z);
        d.ox += (dx / dist) * f * dt;
        d.oy += (dy / dist) * f * dt;
      }
      d.ox *= Math.pow(0.95, dt);
      d.oy *= Math.pow(0.95, dt);

      if (d.y < -20 || d.y > H + 30 || d.x < -30 || d.x > W + 30) Object.assign(d, makeDust(false));

      const px = d.x + d.ox - mouse.nx * d.z * 18;
      const py = d.y + d.oy - mouse.ny * d.z * 12;
      const tw = 0.45 + 0.55 * Math.sin(d.tw);
      const a = Math.min(1, (0.15 + d.z * 0.6) * tw * (1 + energy * 1.2));
      const size = d.r * (6 + d.z * 4) * (1 + energy * 0.4);

      ctx.globalAlpha = a;
      ctx.drawImage(glowSprite(d.color), px - size / 2, py - size / 2, size, size);
    }

    // foguetes
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      const dx = r.tx - r.x, dy = r.ty - r.y;
      const dist = Math.hypot(dx, dy);
      if (dist < r.speed * dt * 1.2) {
        explode(r.tx, r.ty);
        rockets.splice(i, 1);
        continue;
      }
      r.x += (dx / dist) * r.speed * dt;
      r.y += (dy / dist) * r.speed * dt;
      add({
        type: 'spark', x: r.x, y: r.y, vx: rand(-0.4, 0.4), vy: rand(0.5, 1.5),
        g: 0.02, drag: 0.92, life: 26, max: 26, size: 1.4, color: r.color,
        rot: 0, vr: 0, flip: 0, vf: 0, w: 0, h: 0,
      });
      ctx.globalAlpha = 1;
      const s = 18;
      ctx.drawImage(glowSprite('#fff6d5'), r.x - s / 2, r.y - s / 2, s, s);
    }

    // partículas
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vx *= Math.pow(p.drag, dt);
      p.vy = p.vy * Math.pow(p.drag, dt) + p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0 || p.y > H + 60) { parts.splice(i, 1); continue; }
      const t = p.life / p.max;

      if (p.type === 'spark') {
        ctx.globalCompositeOperation = mode.composite;
        ctx.globalAlpha = Math.min(1, t * 1.6);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2);
        ctx.stroke();
      } else if (p.type === 'glow') {
        ctx.globalCompositeOperation = mode.composite;
        ctx.globalAlpha = t * 0.9;
        const s = p.size * 4 * (0.6 + t * 0.4);
        ctx.drawImage(glowSprite(p.color), p.x - s / 2, p.y - s / 2, s, s);
      } else if (p.type === 'confetti') {
        ctx.globalCompositeOperation = 'source-over';
        p.rot += p.vr * dt;
        p.flip += p.vf * dt;
        p.vx += Math.sin(p.flip) * 0.06 * dt; // balanço no ar
        ctx.globalAlpha = Math.min(1, t * 3);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.flip));
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    }

    // ondas
    ctx.globalCompositeOperation = mode.composite;
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.r += r.speed * dt * (1 - r.r / (r.max * 1.15));
      r.life = 1 - r.r / r.max;
      if (r.life <= 0.02) { rings.splice(i, 1); continue; }
      ctx.globalAlpha = r.life * 0.8;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.width * (0.5 + r.life * 1.5);
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);

  /**
   * Troca o clima das partículas.
   * t: { colors, party, fall, density, wind, trail, composite }
   */
  function setTheme(t = {}) {
    PALETTES.theme = t.colors || PALETTES.gold;
    PALETTES.themeParty = t.party || t.colors || PALETTES.party;
    mode.fall = !!t.fall;
    mode.density = t.density ?? 1;
    mode.wind = t.wind || 0;
    mode.trail = t.trail ?? true;
    mode.composite = t.composite || 'lighter';
    dust.length = 0;
    seedDust();
  }

  window.FX = { setTheme, burst, sparkle, ring, confetti, fireworks, explode, pulse, get size() { return { W, H }; } };
})();
