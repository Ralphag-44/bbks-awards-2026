/* =========================================================
   App — fluxo da tela inicial (nome -> pergunta -> acesso)
   ========================================================= */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const root = document.documentElement;
  const card = $('#card');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- título letra a letra ---------- */
  let ci = 0;
  document.querySelectorAll('[data-split]').forEach((el) => {
    const text = el.textContent;
    el.textContent = '';
    for (const ch of text) {
      const s = document.createElement('span');
      s.className = 'char';
      s.textContent = ch;
      s.style.setProperty('--i', ci++);
      s.setAttribute('aria-hidden', 'true');
      el.appendChild(s);
    }
  });

  // Faísca ao passar o mouse nas letras
  document.querySelectorAll('.char').forEach((c) => {
    c.addEventListener('pointerenter', () => {
      const r = c.getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height * 0.3, { count: 10, speed: 3, life: 35, size: 1.3, gravity: 0.06 });
    });
  });

  // Rajada inicial quando o título aparece
  setTimeout(() => {
    const t = $('.title-main').getBoundingClientRect();
    FX.burst(t.left + t.width / 2, t.top + t.height / 2, { count: 70, speed: 9, life: 70, gravity: 0.08, type: 'mix' });
    FX.ring(t.left + t.width / 2, t.top + t.height / 2, { max: 260 });
  }, 1100);

  /* ---------- cartão: entrada, inclinação e brilho ---------- */
  card.addEventListener('animationend', (e) => {
    if (e.animationName === 'cardIn') card.classList.add('ready');
    if (e.animationName === 'shake') card.classList.remove('shake');
  });

  let raf = 0;
  window.addEventListener('pointermove', (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      root.style.setProperty('--mx', e.clientX + 'px');
      root.style.setProperty('--my', e.clientY + 'px');
      if (!finePointer || !card.classList.contains('ready')) return;
      const r = card.getBoundingClientRect();
      const cx = (e.clientX - r.left) / r.width;
      const cy = (e.clientY - r.top) / r.height;
      // inclinação suave, mais forte quando o mouse está perto do cartão
      const near = Math.max(0, 1 - Math.hypot(cx - 0.5, cy - 0.5) / 1.6);
      card.style.setProperty('--ry', ((cx - 0.5) * 12 * near).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((0.5 - cy) * 10 * near).toFixed(2) + 'deg');
      card.style.setProperty('--px', (cx * 100).toFixed(1) + '%');
      card.style.setProperty('--py', (cy * 100).toFixed(1) + '%');
    });
  }, { passive: true });

  /* ---------- botões magnéticos ---------- */
  if (finePointer) {
    document.querySelectorAll('.btn-gold').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--tx', ((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1) + 'px');
        btn.style.setProperty('--ty', ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + 'px');
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.setProperty('--tx', '0px');
        btn.style.setProperty('--ty', '0px');
      });
    });
  }

  // Clique em qualquer lugar solta um brilho
  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest('input')) return;
    FX.burst(e.clientX, e.clientY, { count: 14, speed: 4, life: 40, size: 1.4, gravity: 0.08 });
    FX.ring(e.clientX, e.clientY, { max: 60, speed: 4, width: 1 });
  });

  /* ---------- faíscas no cursor de digitação ---------- */
  const measure = document.createElement('canvas').getContext('2d');

  function caretPoint(input) {
    const cs = getComputedStyle(input);
    measure.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    let text = input.value.slice(0, input.selectionStart ?? input.value.length);
    if (input.type === 'password') text = '•'.repeat(text.length);
    const ls = parseFloat(cs.letterSpacing) || 0;
    const w = measure.measureText(text).width + ls * text.length;
    const r = input.getBoundingClientRect();
    const x = r.left + parseFloat(cs.paddingLeft) + w - input.scrollLeft;
    return { x: Math.min(x, r.right - 16), y: r.top + r.height * 0.64 };
  }

  document.querySelectorAll('.field input').forEach((input) => {
    const field = input.closest('.field');
    input.addEventListener('input', (e) => {
      field.classList.remove('error', 'typing');
      void field.offsetWidth;
      field.classList.add('typing');
      const p = caretPoint(input);
      if (e.inputType && e.inputType.startsWith('delete')) {
        FX.burst(p.x, p.y, { count: 5, palette: 'ember', speed: 2, gravity: 0.15, life: 30, size: 1.2 });
      } else {
        FX.sparkle(p.x, p.y, 9);
      }
    });
    input.addEventListener('focus', () => card.classList.add('is-focus'));
    input.addEventListener('blur', () => card.classList.remove('is-focus'));
  });

  /* ---------- troca de passos ---------- */
  let current = $('#step-name');

  function showStep(next, focusSel) {
    if (next === current) return;
    const prev = current;
    prev.classList.add('leaving');
    prev.classList.remove('active');
    setTimeout(() => prev.classList.remove('leaving'), 700);
    next.classList.add('active');
    current = next;
    clearFeedback(next);
    if (focusSel) setTimeout(() => $(focusSel).focus({ preventScroll: true }), 650);
  }

  function center(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function clearFeedback(step) {
    const fb = $('.feedback', step);
    if (fb) { fb.textContent = ''; fb.className = 'feedback'; }
  }

  function feedback(step, msg, ok = false) {
    const fb = $('.feedback', step);
    fb.className = 'feedback';
    void fb.offsetWidth;
    fb.textContent = msg;
    fb.classList.add('show');
    if (ok) fb.classList.add('ok');
  }

  function flash(color) {
    card.classList.remove('flash', 'flash-gold', 'flash-red');
    void card.offsetWidth;
    card.classList.add('flash', 'flash-' + color);
    setTimeout(() => card.classList.remove('flash', 'flash-' + color), 900);
  }

  function fail(step, input, msg) {
    const field = input.closest('.field');
    field.classList.add('error');
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
    flash('red');
    const p = center(input);
    FX.burst(p.x, p.y, { count: 40, palette: 'ember', speed: 6, gravity: 0.2, life: 50, size: 1.6 });
    FX.ring(p.x, p.y, { color: '#ff7a6b', max: 140 });
    feedback(step, msg);
    if (navigator.vibrate) navigator.vibrate([40, 30, 40]);
  }

  function setLoading(btn, on) {
    btn.classList.toggle('loading', on);
    btn.disabled = on;
  }

  /* ---------- passo 1: nome ---------- */
  const nameForm = $('#step-name');
  const nameInput = $('#name-input');
  let guest = null;
  let signedName = ''; // nome validado no passo 1 — é ele que vai na assinatura

  nameForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('.btn-gold', nameForm);
    const value = nameInput.value.trim();
    if (!value) return fail(nameForm, nameInput, 'Diga seu nome para entrar na cerimônia.');

    setLoading(btn, true);
    FX.pulse(0.6);
    try {
      guest = await Vault.findGuest(value);
    } catch (err) {
      setLoading(btn, false);
      return fail(nameForm, nameInput, 'O site não carregou direito. Recarregue a página.');
    }
    setLoading(btn, false);

    if (guest && guest.ambiguous) {
      guest = null;
      return fail(nameForm, nameInput, 'Tem mais de um com esse nome na lista. Digite o sobrenome ou o apelido.');
    }

    if (!guest) {
      return fail(nameForm, nameInput, pick([
        'Esse nome não está na lista de convidados.',
        'Hmm… o segurança não achou você na lista.',
        'Nome não encontrado. Confere a grafia?',
      ]));
    }

    const p = center(btn);
    FX.burst(p.x, p.y, { count: 60, speed: 9, life: 60, type: 'mix' });
    FX.ring(p.x, p.y, { max: 300, speed: 9 });
    flash('gold');

    signedName = value.replace(/\s+/g, ' ').slice(0, 40);
    $('#guest-name').textContent = guest.displayName;
    $('#guest-question').textContent = guest.question;
    $('#key-input').value = '';
    showStep($('#step-key'), '#key-input');
  });

  /* ---------- passo 2: pergunta-chave ---------- */
  const keyForm = $('#step-key');
  const keyInput = $('#key-input');
  let attempts = 0;

  keyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('.btn-gold', keyForm);
    const value = keyInput.value.trim();
    if (!value) return fail(keyForm, keyInput, 'O cofre não abre com silêncio.');

    setLoading(btn, true);
    FX.pulse(0.8);
    const content = await Vault.unlock(guest, value);
    setLoading(btn, false);

    if (!content) {
      attempts++;
      return fail(keyForm, keyInput, attempts < 3
        ? pick(['Essa não abre o cofre.', 'Quase… ou não.', 'Resposta errada. Tente de novo.'])
        : 'Ainda não. Pense bem na sua resposta…');
    }

    attempts = 0;
    celebrate();
    const origin = center(btn);
    feedback(keyForm, 'Cofre aberto!', true);
    setTimeout(() => Room.enter(content, signedName || guest.displayName, origin), 900);
  });

  function celebrate() {
    const p = center(card);
    flash('gold');
    FX.burst(p.x, p.y, { count: 120, speed: 13, life: 80, gravity: 0.1, type: 'mix' });
    FX.ring(p.x, p.y, { max: Math.max(innerWidth, innerHeight) * 0.6, speed: 14, width: 3 });
    FX.confetti();
    FX.fireworks(6);
    setTimeout(() => FX.fireworks(4), 1800);
  }

  /* ---------- voltar / sair ---------- */

  function backToName() {
    guest = null;
    signedName = '';
    attempts = 0;
    keyInput.value = '';
    showStep(nameForm, '#name-input');
  }

  $('#back-btn').addEventListener('click', backToName);

  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  // Foca o campo de nome depois da animação de entrada (só desktop)
  if (finePointer) setTimeout(() => nameInput.focus({ preventScroll: true }), 2300);
})();
