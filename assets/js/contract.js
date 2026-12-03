/* =========================================================
   Contrato — animação de confirmação do voto.
   O papel entra, as cláusulas aparecem, uma mão assina com o
   nome digitado na entrada, o selo carimba e o voto é enviado.
   ========================================================= */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mão segurando a caneta. A ponta da caneta fica em (0,0).
  const HAND = `
    <g class="hand-g">
      <g transform="rotate(-52)">
        <polygon class="pen-nib" points="0,0 18,-5.5 18,5.5"/>
        <rect class="pen-body" x="17" y="-6.5" width="150" height="13" rx="5"/>
        <rect class="pen-band" x="44" y="-6.5" width="9" height="13"/>
        <rect class="cuff" x="150" y="-4" width="48" height="80" rx="8" transform="rotate(-8 150 36)"/>
        <path class="skin" d="M58 6 C70 -4 102 -8 128 2 C152 12 162 40 150 62 C138 82 104 86 82 70 C68 60 60 42 58 28 Z"/>
        <path class="skin" d="M34 -13 C40 -19 74 -20 96 -14 C104 -11 104 -1 96 1 C76 5 50 3 38 -1 C30 -4 29 -10 34 -13 Z"/>
        <path class="skin" d="M44 7 C54 3 78 6 90 13 C97 17 95 27 87 28 C72 29 54 24 46 19 C38 15 38 9 44 7 Z"/>
        <path class="skin" d="M64 26 C74 24 90 30 96 38 C100 45 94 51 86 49 C76 47 66 42 62 36 C58 31 59 27 64 26 Z"/>
        <path class="crease" d="M98 -8 C104 -4 104 0 98 2 M88 14 C94 18 94 24 88 26"/>
      </g>
    </g>`;

  /* ---------- câmera: rolagem automática, sem controle do usuário ---------- */
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const BLOCK_KEYS = new Set([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End']);
  const stopEvent = (e) => { e.preventDefault(); };
  const stopKeys = (e) => { if (BLOCK_KEYS.has(e.key)) e.preventDefault(); };
  function lockScroll(el, on) {
    el.classList.toggle('autoplay', on);
    const fn = on ? 'addEventListener' : 'removeEventListener';
    el[fn]('wheel', stopEvent, { passive: false });
    el[fn]('touchmove', stopEvent, { passive: false });
    window[fn]('keydown', stopKeys);
  }
  // posição de rolagem que deixa o elemento na altura "at" da tela (0 = topo, 1 = base)
  function targetFor(sc, target, at) {
    const r = target.getBoundingClientRect();
    const s = sc.getBoundingClientRect();
    const y = sc.scrollTop + (r.top + r.height * at) - (s.top + sc.clientHeight * at);
    return Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, y));
  }
  function glide(sc, to, ms) {
    const from = sc.scrollTop;
    if (reduce || Math.abs(to - from) < 2) { sc.scrollTop = to; return Promise.resolve(); }
    return new Promise((resolve) => {
      const t0 = performance.now();
      (function step(now) {
        const p = Math.min(1, (now - t0) / ms);
        sc.scrollTop = from + (to - from) * ease(p);
        if (p < 1) requestAnimationFrame(step); else resolve();
      })(t0);
    });
  }
  // acompanha as linhas do papel conforme cada uma aparece (mesmo ritmo do CSS: .7s + i × .14s)
  function follow(sc, paper) {
    const lines = [...paper.querySelectorAll('[style*="--i"]')]
      .map((el) => ({ el, i: +el.style.getPropertyValue('--i') }))
      .sort((a, b) => a.i - b.i);
    const last = lines.length ? lines[lines.length - 1].i : 0;
    const end = 700 + last * 140 + 650;
    if (reduce) return Promise.resolve();
    return new Promise((resolve) => {
      const t0 = performance.now();
      (function step(now) {
        const t = now - t0;
        const shown = Math.floor((t - 700) / 140);
        const cur = lines.filter((l) => l.i <= shown).pop();
        if (cur) {
          const to = targetFor(sc, cur.el, 0.7);
          if (to > sc.scrollTop) sc.scrollTop += (to - sc.scrollTop) * 0.09; // só desce, suave
        }
        if (t < end) requestAnimationFrame(step); else resolve();
      })(t0);
    });
  }

  let root = null;
  function ensure() {
    if (root) return root;
    root = document.createElement('div');
    root.id = 'contract';
    root.className = 'contract';
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    document.body.appendChild(root);
    return root;
  }

  async function signAnimation(svg, name) {
    const text = $('.sig-text', svg);
    const rect = $('.sig-clip rect', svg);
    const hand = $('.hand-g', svg);
    try { await document.fonts.load('64px "Great Vibes"', name); } catch { /* segue com a fonte reserva */ }
    text.textContent = name;
    let box = text.getBBox();
    // encaixa nomes longos no espaço
    const maxW = 470;
    if (box.width > maxW) {
      text.setAttribute('font-size', Math.floor(76 * (maxW / box.width)));
      box = text.getBBox();
    }
    const dur = reduce ? 300 : Math.min(4200, Math.max(1700, name.length * 150));
    const baseY = box.y + box.height * 0.62;
    hand.style.opacity = 1;
    const x0 = box.x - 6;
    await new Promise((resolve) => {
      const t0 = performance.now();
      (function step(now) {
        const p = Math.min(1, (now - t0) / dur);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const x = x0 + (box.width + 12) * e;
        const wob = Math.sin(e * name.length * Math.PI * 1.6) * box.height * 0.22 + Math.sin(e * 37) * 3;
        rect.setAttribute('width', Math.max(0, x - box.x + 8));
        hand.setAttribute('transform', `translate(${x} ${baseY + wob})`);
        if (p < 1) requestAnimationFrame(step); else resolve();
      })(performance.now());
    });
    rect.setAttribute('width', box.width + 40);
    // floreio embaixo do nome
    const fl = $('.sig-flourish', svg);
    fl.setAttribute('d', `M${box.x + 10} ${box.y + box.height + 4} C ${box.x + box.width * 0.4} ${box.y + box.height + 18}, ${box.x + box.width * 0.7} ${box.y + box.height - 6}, ${box.x + box.width + 24} ${box.y + box.height + 2}`);
    fl.classList.add('draw');
    hand.style.transition = 'opacity .5s';
    await sleep(420);
    hand.style.opacity = 0;
  }

  /**
   * opts: { theme, viewerName, signature, items:[{titulo, nomes[3]}], send: async () => {ok,dry,msg}, preview }
   * Resolve com { ok, dry, exit } quando o usuário fecha.
   */
  function open(opts) {
    const el = ensure();
    const T = opts.theme;
    const t = (k) => fillName(T.t[k], opts.viewerName);
    const date = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

    el.innerHTML = `
      <div class="c-dim"></div>
      <div class="c-scroll">
        <article class="c-paper">
          <div class="c-border"></div>
          <header class="c-head" style="--i:0">
            <div class="c-emblem"><span>${esc(T.t.seal)}</span></div>
            <p class="c-org">BBKS Awards 2026</p>
            <h2 class="c-title">${esc(t('contractTitle'))}</h2>
          </header>
          <p class="c-intro" style="--i:1">${esc(t('contractIntro'))}</p>
          <ol class="c-clauses">
            ${opts.items.map((it, k) => `<li style="--i:${k + 2}"><b>${esc(it.titulo)}</b><span>${it.unico ? esc(it.nomes[0]) : it.nomes.map((n, r) => `<em class="r${r + 1}">${r + 1}º</em> ${esc(n)}`).join('<i>·</i>')}</span></li>`).join('')}
          </ol>
          <p class="c-place" style="--i:${opts.items.length + 2}">Rio Grande, ${esc(date)}.</p>
          <div class="c-sign" style="--i:${opts.items.length + 3}">
            <svg class="c-sig" viewBox="0 0 520 130" aria-label="Assinatura: ${esc(opts.signature)}">
              <defs><clipPath id="sig-clip" class="sig-clip"><rect x="0" y="-40" width="0" height="220"/></clipPath></defs>
              <text class="sig-text" x="24" y="88" font-size="76" clip-path="url(#sig-clip)"></text>
              <path class="sig-flourish" d=""/>
              ${HAND}
            </svg>
            <div class="c-line"></div>
            <span class="c-label">Assinatura do(a) votante</span>
          </div>
          <div class="c-seal" aria-hidden="true"><span>${esc(T.t.seal)}</span><svg viewBox="0 0 100 100"><defs><path id="seal-c" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0"/></defs><text><textPath href="#seal-c">★ BBKS AWARDS ★ 2026 ★ VOTO ★ </textPath></text></svg></div>
        </article>
        <div class="c-status" aria-live="polite">
          <div class="c-sending"><span class="c-spin"></span> Enviando seu voto…</div>
          <div class="c-result"></div>
          <div class="c-actions"></div>
        </div>
      </div>`;

    el.hidden = false;
    document.body.classList.add('contract-open');
    void el.offsetWidth;
    el.classList.add('show');

    const status = $('.c-status', el);
    const paper = $('.c-paper', el);
    let sendP = opts.send();

    return new Promise(async (resolve) => {
      const sc = $('.c-scroll', el);
      const close = (res) => {
        lockScroll(el, false);
        el.classList.remove('show');
        el.classList.add('hide');
        setTimeout(() => { el.hidden = true; el.classList.remove('hide'); el.innerHTML = ''; document.body.classList.remove('contract-open'); }, 600);
        resolve(res);
      };

      // a câmera acompanha o papel; o usuário só assiste
      lockScroll(el, true);
      sc.scrollTop = 0;
      await follow(sc, paper);
      await glide(sc, targetFor(sc, $('.c-sign', el), 0.5), 900);
      await sleep(reduce ? 0 : 250);
      el.classList.add('signing');
      await signAnimation($('.c-sig', el), opts.signature);

      // carimbo
      el.classList.add('sealed');
      await sleep(380);
      const sp = $('.c-seal', el).getBoundingClientRect();
      FX.burst(sp.left + sp.width / 2, sp.top + sp.height / 2, { count: 70, speed: 9, life: 60, type: 'mix' });
      FX.ring(sp.left + sp.width / 2, sp.top + sp.height / 2, { max: 220 });
      paper.classList.add('thump');
      if (navigator.vibrate) navigator.vibrate([30, 40, 60]);

      await sleep(reduce ? 0 : 500);
      status.classList.add('show');
      await sleep(60);
      await glide(sc, sc.scrollHeight - sc.clientHeight, 1000);

      async function finish() {
        status.classList.remove('ok', 'fail');
        status.classList.add('waiting');
        const res = await sendP;
        status.classList.remove('waiting');
        lockScroll(el, false); // terminou: o usuário volta a poder rolar
        const result = $('.c-result', status);
        const actions = $('.c-actions', status);
        const baixar = res.arquivo ? '<button type="button" class="r-btn ghost" data-a="file">Baixar comprovante (.zip)</button>' : '';
        if (res.ok) {
          status.classList.add('ok');
          result.innerHTML = `<h3>${esc(t('signedTitle'))}</h3><p>${esc(t('signedText'))}</p>${res.dry ? '<p class="c-dry">Modo de teste: nada foi enviado.</p>' : ''}`;
          actions.innerHTML = `${baixar}<button type="button" class="r-btn ghost" data-a="back">Ver meus votos</button><button type="button" class="r-btn" data-a="exit">Sair</button>`;
          FX.confetti();
          FX.fireworks(6);
          setTimeout(() => FX.fireworks(4), 1600);
        } else {
          status.classList.add('fail');
          result.innerHTML = `<h3>O voto não foi enviado</h3><p>${esc(res.msg || 'Algo deu errado no envio.')} Suas escolhas continuam salvas.${res.arquivo ? ' Se não der de jeito nenhum, baixe o comprovante e mande para o organizador.' : ''}</p>`;
          actions.innerHTML = `${baixar}<button type="button" class="r-btn ghost" data-a="back">Voltar</button><button type="button" class="r-btn" data-a="retry">Tentar de novo</button>`;
        }
        requestAnimationFrame(() => glide(sc, sc.scrollHeight - sc.clientHeight, 600));
        actions.onclick = (e) => {
          const a = e.target.closest('button')?.dataset.a;
          if (a === 'retry') { sendP = opts.send(); finish(); }
          if (a === 'file' && res.arquivo) Pacote.baixar(res.arquivo.nome, res.arquivo.blob);
          if (a === 'back') close(res);
          if (a === 'exit') close({ ...res, exit: true });
        };
      }
      finish();
    });
  }

  window.Contract = { open };
})();
