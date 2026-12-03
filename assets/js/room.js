/* =========================================================
   Sala de votação — aparece depois que o cofre abre.
   Telas: intro -> categorias (1º/2º/3º) -> resumo -> contrato.
   Conta mestre: navega livre e vê cada tela no tema de cada um.
   ========================================================= */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pick = (a) => a[(Math.random() * a.length) | 0];
  const DRY = new URLSearchParams(location.search).has('teste');
  // Fotos das opções: desativadas. Para religar, troque para true (o campo "foto" em dados.json volta a valer).
  const FOTOS = false;

  const room = $('#room');
  const bg = $('.room-bg', room);
  const stage = $('#room-stage');
  const btnBack = $('#r-back');
  const btnNext = $('#r-next');
  const statusEl = $('#r-status');
  const bar = $('.room-progress span');
  const masterBar = $('#master-bar');
  const mGuest = $('#m-guest');
  const mScreen = $('#m-screen');

  let P = null;          // conteúdo do cofre
  let viewer = null;     // { id, nome, tema } — quem está sendo exibido
  let typedName = '';    // nome digitado na entrada (vai na assinatura)
  let cats = [];
  let order = [];
  let pos = 0;
  let picks = {};
  let T = null;
  let current = null;
  let sent = null;

  /* ---------- utilidades ---------- */
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem storage */ } },
  };
  const isMaster = () => !!(P && P.mestre);
  const visible = (c) => !isMaster() || c.para.includes(viewer.id);
  const tx = (k) => fillName(T.t[k], firstName(viewer.nome));
  const firstName = (n) => n.split(' ')[0];

  function avatar(name) {
    const ini = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    let h = 0;
    for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},70%,58%)"/><stop offset="1" stop-color="hsl(${(h + 50) % 360},70%,32%)"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><text x="50" y="50" dy=".35em" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="40" fill="rgba(255,255,255,.92)">${esc(ini)}</text></svg>`;
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }
  function photo(o) {
    if (!FOTOS) return '';
    return `<img class="opt-photo" src="${esc(o.foto || avatar(o.nome))}" alt="" loading="lazy" data-fallback="${esc(avatar(o.nome))}">`;
  }
  stage.addEventListener('error', (e) => {
    const img = e.target;
    if (img.tagName === 'IMG' && img.dataset.fallback && img.src !== img.dataset.fallback) img.src = img.dataset.fallback;
  }, true);

  function center(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function toast(el, text) {
    const p = center(el);
    const t = document.createElement('div');
    t.className = 'pick-toast';
    t.textContent = text;
    t.style.left = p.x + 'px';
    t.style.top = p.y + 'px';
    room.appendChild(t);
    t.addEventListener('animationend', () => t.remove());
  }

  /* ---------- tema ---------- */
  const loadedFonts = new Set();
  function applyTheme(id) {
    T = THEMES[id] || THEMES.comunismo;
    document.documentElement.dataset.theme = id;
    if (T.fonts && !loadedFonts.has(id)) {
      loadedFonts.add(id);
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = `https://fonts.googleapis.com/css2?${T.fonts}&display=swap`;
      document.head.appendChild(l);
    }
    bg.innerHTML = T.decor(viewer.nome);
    FX.setTheme(T.fx);
    $('meta[name="theme-color"]').setAttribute('content', T.color);
    $('#room-user').textContent = viewer.nome;
    startVoices();
    if (T.onPick) T.onPick(bg, totalPicks());
  }

  // vozes do Disco Elysium e afins
  let voiceTimer = 0;
  function startVoices() {
    clearInterval(voiceTimer);
    if (!T.voices) return;
    let i = 0;
    voiceTimer = setInterval(() => {
      const v = $('.d-voice', bg);
      if (!v) return;
      i = (i + 1) % T.voices.length;
      v.classList.remove('show');
      void v.offsetWidth;
      v.innerHTML = `<span>${esc(T.voices[i][0])}</span><p>${esc(T.voices[i][1])}</p>`;
      v.classList.add('show');
    }, 7000);
  }

  // olhos que seguem o cursor
  let eyeRaf = 0;
  window.addEventListener('pointermove', (e) => {
    if (eyeRaf || room.hidden) return;
    eyeRaf = requestAnimationFrame(() => {
      eyeRaf = 0;
      // parallax do cenário (-0.5 a 0.5)
      bg.style.setProperty('--px', (e.clientX / innerWidth - 0.5).toFixed(3));
      bg.style.setProperty('--py', (e.clientY / innerHeight - 0.5).toFixed(3));
      bg.querySelectorAll('.eye').forEach((eye) => {
        const r = eye.getBoundingClientRect();
        const a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
        const d = Math.min(r.width * 0.22, Math.hypot(e.clientX - r.left, e.clientY - r.top) / 30);
        eye.firstChild.style.transform = `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px)`;
      });
    });
  }, { passive: true });

  /* ---------- escolhas ---------- */
  const picksKey = () => `bbks26:picks:${P.id}`;
  function loadPicks() {
    if (isMaster()) return {};
    const saved = store.get(picksKey()) || {};
    // descarta escolhas antigas que não batem mais com as opções
    for (const c of cats) {
      const a = saved[c.id];
      if (!Array.isArray(a) || a.length !== 3 || a.some((v) => v !== null && !(v >= 0 && v < c.opcoes.length && !c.opcoes[v].bloqueada))) delete saved[c.id];
    }
    return saved;
  }
  const savePicks = () => { if (!isMaster()) store.set(picksKey(), picks); };
  const arr = (c) => (picks[c.id] ||= [null, null, null]);
  const filled = (c) => (picks[c.id] || []).filter((v) => v !== null).length;
  const totalPicks = () => cats.reduce((n, c) => n + filled(c), 0);
  const isUrna = (c) => c.tipo === 'urna';
  // quantas escolhas a categoria pede: urna = 1 voto; demais = 1º, 2º e 3º
  const need = (c) => (isUrna(c) ? 1 : Math.min(3, c.opcoes.filter((o) => !o.bloqueada).length));
  const optLabel = (c, i) => { const o = c.opcoes[i]; return o.numero ? `${o.numero} · ${o.nome}` : o.nome; };
  // aviso de categoria secreta, no tom do tema de quem vota
  // {quem} vem de dentro do cofre (quem não vê a pergunta), nunca do código público
  const secretNote = (c) => {
    const quem = (c.ocultoDe || []).join(' e ') || 'alguém';
    const [titulo, texto] = (T.t.secret || ['Categoria secreta', 'Esta pergunta não aparece para {quem}. Mantenha sigilo!']).map((s) => s.replace(/\{quem\}/g, quem));
    const lock = '<svg class="q-secret-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10.5" rx="2" fill="currentColor"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="15.3" r="1.6" fill="var(--r-bg, #000)"/></svg>';
    return `<div class="q-secret" role="note"><b>${lock}${esc(titulo)}</b><span>${esc(texto)}</span></div>`;
  };
  const kicker = (c, n, total) => `${c.secao ? `<span class="q-secao">${esc(c.secao)}</span>` : ''}Categoria ${n} de ${total}`;

  /* ---------- montagem das telas ---------- */
  function screenIntro() {
    const s = document.createElement('section');
    s.className = 'screen screen-intro';
    const lines = `<p class="intro-text">${tx('text').split('\n').map(esc).join('<br>')}</p>`;
    const mine = cats.filter(visible).length;
    s.innerHTML = `
      <div class="intro-emblem" aria-hidden="true"><span>${esc(T.t.seal)}</span></div>
      <p class="kicker-r">${esc(tx('kicker'))}</p>
      <h1 class="intro-title">${esc(tx('title'))}</h1>
      ${lines}
      <ul class="intro-how">
        <li><b>${mine}</b> categoria${mine === 1 ? '' : 's'}</li>
        <li>Escolha <b>1º, 2º e 3º</b> em cada</li>
        <li>Toque na medalha ao lado de cada opção</li>
      </ul>
      ${sent ? `<p class="intro-sent">Você já enviou seu voto em ${esc(new Date(sent).toLocaleString('pt-BR'))}. Se enviar de novo, vale o último.</p>` : ''}`;
    return s;
  }

  function screenHidden(c) {
    const s = document.createElement('section');
    s.className = 'screen screen-hidden';
    s.innerHTML = `
      <div class="hidden-icon" aria-hidden="true">⊘</div>
      <p class="kicker-r">Pergunta não exibida</p>
      <h2 class="q-title">${esc(c.titulo)}</h2>
      <p class="intro-text">Esta pergunta <b>não aparece</b> para <b>${esc(viewer.nome)}</b>.</p>`;
    return s;
  }

  function screenQuestion(c) {
    if (!visible(c)) return screenHidden(c);
    if (isUrna(c)) return screenUrna(c);
    const list = cats.filter(visible);
    const n = list.indexOf(c) + 1;
    const s = document.createElement('section');
    const rpg = c.estilo === 'rpg' && window.RPG;
    if (rpg) RPG.ensureScene(room);
    s.className = 'screen screen-q' + (c.secao ? ' has-secao' : '') + (rpg ? ' screen-rpg' : '');
    s.dataset.cat = c.id;
    s.innerHTML = `
      <header class="q-head${rpg ? ' rpg-head' : ''}">
        ${rpg ? '<span class="rpg-ribbon">Uma<br>História<br>BL</span>' : ''}
        <p class="kicker-r">${kicker(c, n, list.length)}</p>
        ${rpg ? '<p class="rpg-series">Ecos do Caos e da Harmonia</p><p class="rpg-jp" lang="ja">混沌と調和の残響</p>' : ''}
        <h2 class="q-title">${esc(c.titulo)}</h2>
        ${c.descricao ? `<p class="q-desc">${esc(c.descricao)}</p>` : ''}
        ${c.secreta ? secretNote(c) : ''}
        <div class="q-podium" aria-live="polite">
          ${[0, 1, 2].map((r) => `<div class="pod pod${r + 1}"><span class="pod-m">${esc(T.t.medals[r])}</span><span class="pod-n">—</span></div>`).join('')}
        </div>
      </header>
      <ul class="opts" role="list">
        ${c.opcoes.map((o, i) => `
          <li class="opt${o.bloqueada ? ' locked' : ''}" data-i="${i}" style="--i:${i}"${o.bloqueada ? ' aria-disabled="true"' : ''}${rpg ? ` data-fx="${esc(o.fx || '')}"` : ''}>
            ${rpg ? RPG.fx(o.fx) : ''}
            <span class="opt-rank" aria-hidden="true"></span>
            ${rpg ? `<span class="rpg-emblem" aria-hidden="true">${RPG.icon(o.fx)}</span>` : photo(o)}
            ${rpg
              ? `<span class="opt-name"><b>${esc(o.nome)}</b>${o.jogador ? `<small class="opt-detail">interpretado por <em>${esc(o.jogador)}</em></small>` : ''}</span>`
              : `<span class="opt-name">${esc(o.nome)}${o.detalhe ? `<small class="opt-detail">${esc(o.detalhe)}</small>` : ''}</span>`}
            ${o.bloqueada ? `<span class="opt-lock">${esc(o.bloqueada)}</span>` : `<span class="opt-medals">
              ${[0, 1, 2].map((r) => `<button type="button" class="medal-btn m${r + 1}" data-r="${r}" aria-label="${r + 1}º lugar: ${esc(o.nome)}"><span>${esc(T.t.medals[r])}</span></button>`).join('')}
            </span>`}
          </li>`).join('')}
      </ul>`;
    syncList(s, c, false);
    const ul = $('.opts', s);
    if (rpg) {
      // no celular não tem hover: tocar no personagem toca a animação dele
      ul.addEventListener('pointerdown', (e) => {
        const li = e.target.closest('.opt');
        if (!li || e.pointerType === 'mouse') return;
        li.classList.remove('play');
        void li.offsetWidth;
        li.classList.add('play');
        clearTimeout(li._play);
        li._play = setTimeout(() => li.classList.remove('play'), 1800);
      });
    }
    ul.addEventListener('click', (e) => {
      const li = e.target.closest('.opt');
      if (!li) return;
      if (li.classList.contains('locked')) {
        li.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 280 });
        return;
      }
      const i = +li.dataset.i;
      const mb = e.target.closest('.medal-btn');
      const a = arr(c);
      let slot;
      if (mb) slot = +mb.dataset.r;
      else if (a.includes(i)) slot = a.indexOf(i);                 // tocar de novo tira
      else if ((slot = a.indexOf(null)) < 0) {                       // tudo cheio
        hint(T.t.medals.map((m) => m).join(', ') + ' já escolhidos. Toque numa medalha para trocar.');
        li.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 300 });
        return;
      }
      choose(s, c, i, slot, mb || li);
    });
    return s;
  }

  function choose(s, c, i, slot, srcEl) {
    const a = arr(c);
    const removing = a[slot] === i;
    if (removing) a[slot] = null;
    else {
      const prev = a.indexOf(i);
      if (prev >= 0) a[prev] = null;
      a[slot] = i;
    }
    savePicks();
    const p = center(srcEl);
    if (removing) {
      FX.burst(p.x, p.y, { count: 12, speed: 3, life: 30, size: 1.2, gravity: 0.15 });
    } else {
      FX.burst(p.x, p.y, { count: slot === 0 ? 46 : 28, speed: slot === 0 ? 8 : 6, life: 55, type: 'mix' });
      FX.ring(p.x, p.y, { max: slot === 0 ? 160 : 100, color: (T.fx.colors || [])[0] || '#f2cf6b' });
      FX.pulse(0.3);
      toast(srcEl, pick(T.toasts));
      if (navigator.vibrate) navigator.vibrate(slot === 0 ? [20, 30, 30] : 18);
    }
    syncList(s, c, true);
    if (filled(c) >= need(c)) hint('');
    if (T.onPick) T.onPick(bg, totalPicks());
    updateNav();
  }

  // ordena (1º, 2º, 3º no topo) com animação FLIP
  function syncList(s, c, animate) {
    const ul = $('.opts', s);
    const items = [...ul.children];
    const a = picks[c.id] || [null, null, null];
    const first = animate ? new Map(items.map((el) => [el, el.getBoundingClientRect()])) : null;
    const rank = (el) => { const r = a.indexOf(+el.dataset.i); return r < 0 ? (el.classList.contains('locked') ? 100 : 99) : r; };
    items.sort((x, y) => rank(x) - rank(y) || x.dataset.i - y.dataset.i).forEach((el) => ul.appendChild(el));

    for (const el of items) {
      const r = rank(el);
      const was = el.dataset.rank;
      el.classList.remove('r1', 'r2', 'r3', 'ranked');
      el.dataset.rank = r < 99 ? r + 1 : '';
      if (r < 99) {
        el.classList.add('ranked', 'r' + (r + 1));
        $('.opt-rank', el).textContent = T.t.medals[r];
        if (animate && was !== el.dataset.rank) {
          el.classList.remove('pop');
          void el.offsetWidth;
          el.classList.add('pop');
        }
      }
      el.querySelectorAll('.medal-btn').forEach((b) => {
        const on = a[+b.dataset.r] === +el.dataset.i;
        b.classList.toggle('on', on);
        b.classList.toggle('taken', !on && a[+b.dataset.r] !== null);
        b.setAttribute('aria-pressed', on);
      });
    }

    if (animate) {
      for (const el of items) {
        const f = first.get(el), l = el.getBoundingClientRect();
        const dy = f.top - l.top;
        if (Math.abs(dy) > 1) {
          el.animate([
            { transform: `translateY(${dy}px)`, zIndex: 5 },
            { transform: 'translateY(0)', zIndex: 5 },
          ], { duration: 620, easing: 'cubic-bezier(.2,.9,.25,1.12)' });
        }
      }
    }

    s.querySelectorAll('.pod').forEach((pod, r) => {
      const o = a[r] !== null ? c.opcoes[a[r]] : null;
      pod.classList.toggle('set', !!o);
      $('.pod-n', pod).textContent = o ? o.nome : '—';
    });
  }

  /* ---------- urna eletrônica (voto único, digitando o número) ---------- */
  let audio = null;
  function beep(seq) {
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      let t = audio.currentTime + 0.01;
      for (const [f, d] of seq) {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = 'square';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.06, t);
        g.gain.setValueAtTime(0, t + d);
        o.connect(g).connect(audio.destination);
        o.start(t);
        o.stop(t + d + 0.02);
        t += d + 0.012;
      }
    } catch { /* sem áudio */ }
  }
  const BEEP_KEY = [[1240, 0.07]];
  const BEEP_FIM = [[1100, 0.09], [960, 0.09], [1100, 0.09], [960, 0.09], [1100, 0.09], [960, 0.09], [1100, 0.42]];

  function screenUrna(c) {
    const list = cats.filter(visible);
    const n = list.indexOf(c) + 1;
    const s = document.createElement('section');
    s.className = 'screen screen-q screen-urna';
    s.dataset.cat = c.id;
    const cands = c.opcoes.map((o, i) => ({ ...o, i })).filter((o) => !o.especial);
    const iBranco = c.opcoes.findIndex((o) => o.especial === 'branco');
    const iNulo = c.opcoes.findIndex((o) => o.especial === 'nulo');
    s.innerHTML = `
      <header class="q-head">
        <p class="kicker-r">${kicker(c, n, list.length)}</p>
        <h2 class="q-title">${esc(c.titulo)}</h2>
        ${c.descricao ? `<p class="q-desc">${esc(c.descricao)}</p>` : ''}
        ${c.secreta ? secretNote(c) : ''}
      </header>
      <div class="urna" role="group" aria-label="Urna eletrônica">
        <div class="u-tela" aria-live="polite"></div>
        <div class="u-painel">
          <div class="u-marca"><span class="u-brasao" aria-hidden="true"></span><b>JUSTIÇA<br>ELEITORAL</b></div>
          <div class="u-teclado">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => `<button type="button" class="u-k" data-k="${d}">${d}</button>`).join('')}</div>
          <div class="u-acoes">
            <button type="button" class="u-a u-branco" data-a="branco">BRANCO</button>
            <button type="button" class="u-a u-corrige" data-a="corrige">CORRIGE</button>
            <button type="button" class="u-a u-confirma" data-a="confirma">CONFIRMA</button>
          </div>
        </div>
      </div>
      <details class="u-cola">
        <summary>Colinha com os números</summary>
        <ul>${cands.map((o) => `<li><button type="button" data-num="${esc(o.numero)}"><b>${esc(o.numero)}</b> ${esc(o.nome)} <span>${esc(o.partido || '')}</span></button></li>`).join('')}</ul>
      </details>`;

    const tela = $('.u-tela', s);
    let digits = '';
    let mode = picks[c.id] && picks[c.id][0] !== null ? 'fim' : 'digitando';
    const RODAPE = `<div class="u-rodape"><p>Aperte a tecla:</p><p><b>VERDE</b> para <b>CONFIRMAR</b> este voto</p><p><b>LARANJA</b> para <b>REINICIAR</b> este voto</p></div>`;
    const find = () => cands.find((o) => o.numero === digits);

    function draw() {
      if (mode === 'fim') {
        const a = picks[c.id] || [null];
        tela.innerHTML = `<div class="u-fim">FIM</div>
          <p class="u-votou">${a[0] !== null ? `Seu voto: <b>${esc(optLabel(c, a[0]))}</b><br>` : ''}Para votar de novo, aperte CORRIGE.</p>`;
        return;
      }
      if (mode === 'branco') {
        tela.innerHTML = `<div class="u-l"><p class="u-sv">SEU VOTO PARA</p><p class="u-cargo">Presidente</p>
          <p class="u-big u-blink">VOTO EM BRANCO</p></div>${RODAPE}`;
        return;
      }
      const cand = digits.length === 2 ? find() : null;
      const boxes = [0, 1].map((k) => `<span class="u-box${k === digits.length ? ' cur' : ''}">${digits[k] || ''}</span>`).join('');
      let dados = '';
      if (digits.length === 2 && cand) {
        dados = `<div class="u-dados"><p>Nome: <b>${esc(cand.nome)}</b></p><p>Partido: <b>${esc(cand.partido || '')}</b></p>${cand.vice ? `<p>Vice-Presidente: <b>${esc(cand.vice)}</b></p>` : ''}</div>`;
      } else if (digits.length === 2) {
        dados = `<div class="u-dados"><p class="u-errado">NÚMERO ERRADO</p></div><p class="u-big u-blink">VOTO NULO</p>`;
      }
      const fotos = cand ? `<div class="u-fotos">
          <figure><img src="${esc(cand.foto || '')}" alt="${esc(cand.nome)}"><figcaption>Presidente</figcaption></figure>
          ${cand.fotoVice ? `<figure class="vice"><img src="${esc(cand.fotoVice)}" alt="${esc(cand.vice || '')}"><figcaption>Vice-Presidente</figcaption></figure>` : ''}
        </div>` : '';
      tela.innerHTML = `<div class="u-l">
          ${digits.length ? '<p class="u-sv">SEU VOTO PARA</p>' : ''}
          <p class="u-cargo">Presidente</p>
          <div class="u-num"><span>Número:</span>${boxes}</div>
          ${dados}
        </div>${fotos}${digits.length === 2 ? RODAPE : ''}`;
    }

    function vote(idx) {
      const a = arr(c);
      a[0] = idx; a[1] = null; a[2] = null;
      savePicks();
      mode = 'fim';
      digits = '';
      beep(BEEP_FIM);
      draw();
      const p = center(tela);
      FX.burst(p.x, p.y, { count: 50, speed: 8, life: 55, type: 'mix' });
      FX.pulse(0.4);
      if (navigator.vibrate) navigator.vibrate([20, 30, 20, 30, 60]);
      hint('');
      if (T.onPick) T.onPick(bg, totalPicks());
      updateNav();
    }

    function press(k, a) {
      if (k !== undefined) {
        if (mode !== 'digitando' || digits.length >= 2) return;
        digits += k;
        beep(BEEP_KEY);
        return draw();
      }
      if (a === 'corrige') {
        beep(BEEP_KEY);
        if (mode === 'fim') { picks[c.id] = [null, null, null]; savePicks(); updateNav(); }
        mode = 'digitando';
        digits = '';
        return draw();
      }
      if (a === 'branco') {
        if (mode !== 'digitando' || digits) return;
        beep(BEEP_KEY);
        mode = 'branco';
        return draw();
      }
      if (a === 'confirma') {
        if (mode === 'branco') return vote(iBranco);
        if (mode === 'digitando' && digits.length === 2) { const cand = find(); return vote(cand ? cand.i : iNulo); }
        tela.animate([{ filter: 'none' }, { filter: 'brightness(.85)' }, { filter: 'none' }], { duration: 220 });
      }
    }

    $('.urna', s).addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      b.animate([{ transform: 'translateY(2px)' }, { transform: 'none' }], { duration: 120 });
      press(b.dataset.k, b.dataset.a);
    });
    $('.u-cola', s).addEventListener('click', (e) => {
      const b = e.target.closest('[data-num]');
      if (!b) return;
      if (mode === 'fim' || mode === 'branco') { mode = 'digitando'; if (picks[c.id]?.[0] != null) { picks[c.id] = [null, null, null]; savePicks(); updateNav(); } }
      digits = b.dataset.num;
      beep(BEEP_KEY);
      draw();
      tela.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    const onKey = (e) => {
      if (!s.isConnected) return document.removeEventListener('keydown', onKey);
      if (current !== s || e.target.closest?.('input, select, textarea') || !document.body.contains(s)) return;
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace' || e.key === 'Escape') press(undefined, 'corrige');
      else if (e.key === 'Enter') { e.preventDefault(); press(undefined, 'confirma'); }
      else if (e.key.toLowerCase() === 'b') press(undefined, 'branco');
    };
    document.addEventListener('keydown', onKey);
    draw();
    return s;
  }

  function screenSummary() {
    const s = document.createElement('section');
    s.className = 'screen screen-summary';
    const list = cats.filter(visible);
    s.innerHTML = `
      <header class="q-head">
        <p class="kicker-r">${esc(tx('summaryKicker'))}</p>
        <h2 class="q-title">${esc(tx('summaryTitle'))}</h2>
        <p class="q-desc">Toque numa categoria para mudar. Quando estiver tudo certo, confirme.</p>
      </header>
      <div class="sum-list">
        ${list.map((c, k) => {
          const a = picks[c.id] || [null, null, null];
          if (isUrna(c)) {
            return `<button type="button" class="sum-card sum-urna" data-cat="${esc(c.id)}" style="--i:${k}">
            <span class="sum-title">${esc(c.titulo)}<em>editar</em></span>
            <span class="sum-rows"><span class="sum-row r1"><span class="sum-m">✓</span><span class="sum-n">${a[0] !== null ? esc(optLabel(c, a[0])) : '—'}</span></span></span>
          </button>`;
          }
          return `<button type="button" class="sum-card" data-cat="${esc(c.id)}" style="--i:${k}">
            <span class="sum-title">${esc(c.titulo)}<em>editar</em></span>
            <span class="sum-rows">${[0, 1, 2].map((r) => {
              const o = a[r] !== null ? c.opcoes[a[r]] : null;
              return `<span class="sum-row r${r + 1}"><span class="sum-m">${esc(T.t.medals[r])}</span>${!FOTOS ? '' : o ? photo(o).replace('opt-photo', 'sum-photo') : '<span class="sum-photo empty"></span>'}<span class="sum-n">${o ? esc(o.nome) : '—'}</span></span>`;
            }).join('')}</span>
          </button>`;
        }).join('')}
      </div>`;
    s.addEventListener('click', (e) => {
      const card = e.target.closest('.sum-card');
      if (!card) return;
      const k = order.indexOf('q' + cats.findIndex((c) => c.id === card.dataset.cat));
      go(k);
    });
    return s;
  }

  function build(key) {
    if (key === 'intro') return screenIntro();
    if (key === 'summary') return screenSummary();
    return screenQuestion(cats[+key.slice(1)]);
  }

  /* ---------- navegação ---------- */
  function render(dir) {
    const next = build(order[pos]);
    const prev = current;
    current = next;
    room.classList.toggle('rpg-mode', next.classList.contains('screen-rpg'));
    next.classList.add('in', dir < 0 ? 'back' : 'fwd');
    stage.appendChild(next);
    next.addEventListener('animationend', (e) => { if (e.target === next) next.classList.remove('in', 'fwd', 'back'); }, { once: true });
    // quando as opções terminam de entrar, a animação é retirada de vez
    // (evita o navegador deixar algum cartão "preso" num quadro da animação)
    const nOpts = next.querySelectorAll('.opt').length;
    setTimeout(() => next.classList.add('settled'), 900 + nOpts * 55);
    if (prev) {
      prev.classList.add('out', dir < 0 ? 'back' : 'fwd');
      prev.setAttribute('aria-hidden', 'true');
      setTimeout(() => prev.remove(), 650);
      wipe(dir);
    }
    room.scrollTo({ top: 0, behavior: prev ? 'smooth' : 'auto' });
    bar.style.transform = `scaleX(${order.length > 1 ? pos / (order.length - 1) : 1})`;
    // hora do dia (0 = início, 1 = última tela) — usada pelos temas que mudam com o tempo
    room.style.setProperty('--tod', (order.length > 1 ? pos / (order.length - 1) : 0).toFixed(3));
    if (isMaster()) mScreen.value = pos;
    updateNav();
  }

  function wipe(dir) {
    const w = document.createElement('div');
    w.className = 'room-wipe ' + (dir < 0 ? 'back' : 'fwd');
    room.appendChild(w);
    w.addEventListener('animationend', () => w.remove());
    FX.pulse(0.4);
  }

  function go(k) {
    if (k < 0 || k >= order.length || k === pos) return;
    const dir = k > pos ? 1 : -1;
    pos = k;
    hint('');
    render(dir);
  }

  function missing() {
    const key = order[pos];
    if (key[0] !== 'q') return 0;
    const c = cats[+key.slice(1)];
    return visible(c) ? Math.max(0, need(c) - filled(c)) : 0;
  }

  function firstIncomplete() {
    return order.findIndex((k) => k[0] === 'q' && visible(cats[+k.slice(1)]) && filled(cats[+k.slice(1)]) < need(cats[+k.slice(1)]));
  }

  function updateNav() {
    const key = order[pos];
    btnBack.hidden = pos === 0;
    btnBack.querySelector('span').textContent = tx('back');
    let label = tx('next');
    if (key === 'intro') label = tx('start');
    else if (pos === order.length - 2) label = tx('finish');
    else if (key === 'summary') label = tx('confirm');
    btnNext.querySelector('span').textContent = label;
    btnNext.classList.toggle('confirm', key === 'summary');
    const m = missing();
    btnNext.classList.toggle('wait', m > 0 && !isMaster());
    const nc = key[0] === 'q' ? need(cats[+key.slice(1)]) : 0;
    statusEl.textContent = key[0] === 'q' && m > 0 ? `${nc - m}/${nc}` : key[0] === 'q' ? `${nc}/${nc} ✓` : '';
    statusEl.classList.toggle('done', key[0] === 'q' && m === 0);
  }

  function hint(msg) {
    const h = $('#r-hint');
    h.textContent = msg;
    h.classList.remove('show');
    if (msg) { void h.offsetWidth; h.classList.add('show'); }
  }

  btnBack.addEventListener('click', () => go(pos - 1));
  btnNext.addEventListener('click', () => {
    const key = order[pos];
    const m = missing();
    if (m > 0 && !isMaster()) {
      hint(T.t.need(m));
      btnNext.classList.remove('nope');
      void btnNext.offsetWidth;
      btnNext.classList.add('nope');
      const p = center(btnNext);
      FX.burst(p.x, p.y, { count: 18, palette: 'ember', speed: 4, gravity: 0.2, life: 35 });
      return;
    }
    if (key === 'summary') return confirmVote();
    const p = center(btnNext);
    FX.burst(p.x, p.y, { count: 24, speed: 6, life: 45, type: 'mix' });
    go(pos + 1);
  });

  /* ---------- envio ---------- */
  // Monta o .zip do voto (horário, votante, escolhas e pontos) e envia:
  // - o arquivo vai para o formulário do Tally (onde ficam guardados os zips);
  // - um resumo vai por e-mail (FormSubmit).
  // Basta um dos dois dar certo para o voto contar como enviado.
  async function send() {
    const teste = DRY || isMaster();
    const pac = Pacote.montar({
      votante: { id: isMaster() ? 'mestre' : P.id, nome: isMaster() ? viewer.nome : P.nome, nomeDigitado: typedName },
      categorias: cats.filter(visible),
      picks,
      teste,
    });
    const arquivo = { nome: pac.nome, blob: pac.blob };
    const envio = typeof P.envio === 'string' ? { email: P.envio } : (P.envio || {});
    if (teste || (!envio.email && !envio.tally)) {
      console.info('[BBKS] voto (teste, não enviado):', pac.dados);
      await sleep(1200);
      return { ok: true, dry: true, arquivo };
    }

    const tarefas = [];
    if (envio.tally) tarefas.push(['arquivo', Pacote.enviarTally(envio.tally, pac.nome, pac.blob)]);
    if (envio.email) tarefas.push(['e-mail', sendEmail(envio.email, pac)]);
    const res = await Promise.allSettled(tarefas.map((t) => t[1]));
    const falhas = res.map((r, k) => (r.status === 'rejected' ? `${tarefas[k][0]} (${r.reason?.message || r.reason})` : null)).filter(Boolean);
    falhas.forEach((f) => console.warn('[BBKS] falha no envio:', f));
    const ok = falhas.length < tarefas.length;
    return {
      ok,
      arquivo,
      msg: ok ? '' : navigator.onLine === false ? 'Sem conexão com a internet.' : 'Não deu para falar com o servidor de envio.',
    };
  }

  async function sendEmail(url, pac) {
    const d = pac.dados;
    const body = {
      _subject: `BBKS Awards 2026 — voto de ${d.votante.nome}`,
      _template: 'table',
      _captcha: 'false',
      Votante: d.votante.nome,
      'Nome digitado': d.votante.nomeDigitado,
      'Enviado em': `${d.enviadoEmLocal} (${d.fusoHorario})`,
      Arquivo: pac.nome,
    };
    for (const v of d.votos) {
      body[v.titulo] = v.escolhas
        .map((e) => `${v.tipo === 'urna' ? '' : `${e.colocacao}º `}${e.opcao === null ? '—' : e.numero ? `${e.numero} · ${e.opcao}` : e.opcao} (${e.pontos} pt${e.pontos === 1 ? '' : 's'})`)
        .join('  |  ');
    }
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || `HTTP ${r.status}`);
    return j;
  }

  async function confirmVote() {
    const bad = firstIncomplete();
    if (bad >= 0 && !isMaster()) { hint('Ainda falta escolher em uma categoria.'); return go(bad); }
    const items = cats.filter(visible).map((c) => {
      const a = picks[c.id] || [null, null, null];
      if (isUrna(c)) return { titulo: c.titulo, unico: true, nomes: [a[0] !== null ? optLabel(c, a[0]) : '—'] };
      return { titulo: c.titulo, nomes: a.map((o) => (o !== null ? c.opcoes[o].nome : '—')) };
    });
    const res = await Contract.open({
      theme: T,
      viewerName: firstName(viewer.nome),
      signature: isMaster() ? viewer.nome : typedName,
      items,
      send,
      preview: isMaster() || DRY,
    });
    if (res && res.ok && !res.dry) {
      sent = Date.now();
      store.set(`bbks26:sent:${P.id}`, sent);
    }
    if (res && res.exit) location.reload();
  }

  /* ---------- conta mestre ---------- */
  function setupMaster() {
    masterBar.hidden = false;
    room.classList.add('is-master');
    mGuest.innerHTML = P.pessoas.map((p, i) => `<option value="${i}">${esc(p.nome)} — ${esc((THEMES[p.tema] || {}).label || p.tema)}</option>`).join('');
    fillMasterScreens();
    mGuest.onchange = () => {
      viewer = P.pessoas[+mGuest.value];
      applyTheme(viewer.tema);
      fillMasterScreens();
      render(1);
    };
    mScreen.onchange = () => go(+mScreen.value);
  }
  function fillMasterScreens() {
    mScreen.innerHTML = order.map((k, i) => {
      if (k === 'intro') return `<option value="${i}">Abertura</option>`;
      if (k === 'summary') return `<option value="${i}">Resumo + contrato</option>`;
      const c = cats[+k.slice(1)];
      return `<option value="${i}">${visible(c) ? '' : '⊘ '}${esc(c.titulo)}${visible(c) ? '' : ' (não exibida)'}</option>`;
    }).join('');
    mScreen.value = pos;
  }

  /* ---------- entrada na sala ---------- */
  function enter(payload, name, origin) {
    P = payload;
    typedName = name;
    cats = P.categorias;
    viewer = isMaster() ? P.pessoas[0] : { id: P.id, nome: P.nome, tema: P.tema };
    order = ['intro', ...cats.map((_, i) => 'q' + i), 'summary'];
    picks = loadPicks();
    sent = isMaster() ? null : store.get(`bbks26:sent:${P.id}`);
    pos = 0;
    if (isMaster()) setupMaster();
    applyTheme(viewer.tema);

    room.hidden = false;
    room.style.setProperty('--ox', (origin ? origin.x : innerWidth / 2) + 'px');
    room.style.setProperty('--oy', (origin ? origin.y : innerHeight / 2) + 'px');
    room.classList.toggle('no-photo', !FOTOS);
    room.classList.add('opening');
    room.addEventListener('animationend', (e) => {
      if (e.target !== room) return;
      room.classList.remove('opening');
      document.body.classList.add('in-room');
    }, { once: true });
    render(0);
    setTimeout(() => {
      FX.confetti();
      FX.fireworks(3);
    }, 700);
  }

  $('#room-exit').addEventListener('click', () => location.reload());

  window.Room = { enter };
})();
