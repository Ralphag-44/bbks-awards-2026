// Babaca de Ouro: as 11 colocações, da 11ª até a 1ª. Cada colocação tem dois passos:
//   anúncio  "11º Colocação", com quem apresenta no canto e a contagem da música (40 s, editável na tela).
//            Quando a contagem zera, começa a música da pessoa (o nome ainda não aparece).
//   revela   avançar: o véu sobe, aparece quem é, e a música dela toca (ou continua, se já começou).
// Quem apresenta quem vem das colas (privado/colas/gerar.py, OURO: apresentador → apresentado).
// Música de cada pessoa: musicas/<Pessoa>.mp3 → node musicas/preparar.mjs → prontas/pessoa-<Pessoa>.mp3
'use strict';
(() => {
  const { $, esc, DADOS, arco, tamanhoNome, som, confete, espera, flash, revelar, musica, aviso } = BBK;

  const APRESENTA = { Wendel: 'Lua', Calvo: 'Theo', Thiago: 'JP', Canto: 'Labubu', Lua: 'Artur', Neto: 'Pedro',
    Labubu: 'Wendel', Pedro: 'Thiago', Artur: 'Calvo', JP: 'Neto', Theo: 'Canto' };
  const QUEM_APRESENTA = Object.fromEntries(Object.entries(APRESENTA).map(([a, b]) => [b, a]));
  const CANCAO = {
    Calvo: 'Viva la Vida — Coldplay', Thiago: 'Revolution — The Score', Canto: 'Diário de um Cafajeste',
    Pedro: 'Born This Way — Lady Gaga', Neto: 'Bound 2 — Kanye West', Artur: 'Bound 3 — MC VV',
    Theo: 'Welcome to Brixton — SR', JP: '90210 — Travis Scott', Labubu: 'Passinho do Sabor (67 Abacatudo 42)',
    Lua: "Club Can't Handle Me — Flo Rida", Wendel: 'Oração — MC Suave',
  };

  // pedido do Artur: a música dele começa do início, baixinho por baixo do discurso, e sobe na revelação
  const BAIXINHO = new Set(['Artur']);

  /* ---- contagem até a música (padrão 40 s; o valor editado fica salvo para as próximas) ---- */
  const CHAVE = 'bbk-ouro-segundos';
  let padraoSeg = Math.max(5, +localStorage.getItem(CHAVE) || 40);
  let ativo = null;   // { el, s, resta, pausado, tocou, iv }

  const mmss = (t) => { const s = Math.ceil(t); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  function desenha(t) {
    const w = t.el.querySelector('.or-timer'); if (!w) return;
    const ed = w.querySelector('input');
    if (!ed) w.querySelector('.or-tempo').textContent = t.tocou ? '♪' : mmss(t.resta);
    w.style.setProperty('--p', t.tocou ? 0 : (t.resta / Math.max(1, t.total)).toFixed(4));
    w.querySelector('.or-estado').textContent = t.tocou ? 'tocando a música' : t.pausado ? 'pausado' : 'música em';
    w.querySelector('[data-a="pausa"]').textContent = t.pausado ? '▶' : '⏸';
    w.classList.toggle('pausado', t.pausado); w.classList.toggle('tocou', t.tocou);
    w.classList.toggle('quase', !t.tocou && t.resta <= 5);
  }
  function para() { if (ativo) { clearInterval(ativo.iv); ativo = null; } }
  function tocaJa(t) {
    if (t.tocou) return;
    t.tocou = true; t.resta = 0;
    musica.toca(t.s.musicaPessoa);
    if (BAIXINHO.has(t.s.ind.nome)) musica.abaixa(0.1); else musica.volta(0.5);
    desenha(t);
  }
  function inicia(el, s) {
    para();
    const t = { el, s, resta: padraoSeg, total: padraoSeg, pausado: false, tocou: false };
    ativo = t;
    let antes = performance.now();
    t.iv = setInterval(() => {
      const agora = performance.now(), dt = (agora - antes) / 1000; antes = agora;
      if (!el.isConnected || el.classList.contains('sai')) return para();
      if (t.pausado || t.tocou || el.querySelector('.or-timer input')) return;
      t.resta = Math.max(0, t.resta - dt);
      if (t.resta <= 0) tocaJa(t); else desenha(t);
    }, 100);
    desenha(t);
    ligaControles(t);
  }
  const ajusta = (t, d) => { if (t.tocou) return; t.resta = Math.max(1, t.resta + d); t.total = Math.max(t.total, t.resta); desenha(t); };
  const pausa = (t) => { if (t.tocou) return; t.pausado = !t.pausado; desenha(t); };

  function edita(t) {
    const w = t.el.querySelector('.or-timer'), alvo = w.querySelector('.or-tempo');
    if (w.querySelector('input')) return;
    const inp = document.createElement('input');
    inp.type = 'number'; inp.min = 5; inp.max = 900; inp.step = 5; inp.value = padraoSeg;
    alvo.textContent = ''; alvo.appendChild(inp); inp.focus(); inp.select();
    w.querySelector('.or-estado').textContent = 'segundos · Enter';
    const fecha = (ok) => {
      if (!inp.isConnected) return;
      const v = Math.round(+inp.value);
      inp.remove();
      if (ok && v >= 5 && v <= 900) {
        padraoSeg = v; localStorage.setItem(CHAVE, v);
        if (!t.tocou) { t.resta = v; t.total = v; }
        aviso(`Música começa ${v} s depois do anúncio`);
      }
      desenha(t);
    };
    inp.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') fecha(true);
      if (e.key === 'Escape') fecha(false);
    });
    inp.addEventListener('blur', () => fecha(true));
    inp.addEventListener('click', (e) => e.stopPropagation());
  }
  function ligaControles(t) {
    const w = t.el.querySelector('.or-timer'); if (!w) return;
    w.addEventListener('click', (e) => {
      e.stopPropagation();   // clicar nos controles não avança o slide
      som.ativa(); musica.destrava();
      const b = e.target.closest('[data-a]'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'edita') edita(t);
      else if (a === 'pausa') pausa(t);
      else if (a === 'toca') tocaJa(t);
      else ajusta(t, +a);
    });
  }
  addEventListener('keydown', (e) => {
    const t = ativo;
    if (!t || !t.el.isConnected || t.el.classList.contains('sai') || e.ctrlKey || e.metaKey || e.altKey) return;
    if ($('#menu').hidden === false || $('#ajuda').hidden === false || document.querySelector('#admin:not([hidden])')) return;
    const k = e.key;
    if (k === 't' || k === 'T') tocaJa(t);
    else if (k === 'p' || k === 'P') pausa(t);
    else if (k === '+' || k === '=') ajusta(t, 5);
    else if (k === '-' || k === '_') ajusta(t, -5);
    else if (k === 'e' || k === 'E') { e.preventDefault(); edita(t); }
  });

  /* ---- peças ---- */
  const pessoa = (nome) => ({ nome, fotos: DADOS.fotosDados[nome] ? [DADOS.fotosDados[nome]] : [], votos: [] });
  const colocacao = (s) => `${s.rank}<sup>º</sup>`;

  // véu com "?" (anúncio) ou com a colocação (revela); o mesmo lugar nos dois passos
  function arcoVelado(ind, rank, pergunta) {
    const html = arco(ind, 430, '', rank);
    return pergunta ? html.replace(/<b>\d+<sup>º<\/sup><\/b>/, '<b class="or-q">?</b>') : html;
  }

  function montaAnuncio(el, s) {
    const ap = s.apresentador;
    el.innerHTML = `
      <div class="or-linha">
        <div class="or-arco sobe" style="--d:.15">${arcoVelado(pessoa(s.ind.nome), s.rank, true)}</div>
        <div class="or-texto">
          <div class="cat-mini sobe" style="--d:0">Babaca de Ouro</div>
          <div class="or-num ouro sobe" style="--d:.3">${colocacao(s)}</div>
          <div class="or-col sobe" style="--d:.5">Colocação</div>
          ${s.empate ? '<div class="or-empate sobe" style="--d:.65">empate</div>' : ''}
        </div>
      </div>
      <div class="or-apresenta sobe" style="--d:.9">
        <small>Quem apresenta</small>
        ${arco(pessoa(ap), 190)}
        <b>${esc(ap)}</b>
      </div>
      <div class="or-timer sobe" style="--d:1.1">
        <button class="or-anel" data-a="edita" title="clique para editar os segundos (E)"><span class="or-tempo"></span></button>
        <div class="or-lado">
          <div class="or-estado">música em</div>
          <div class="or-botoes">
            <button data-a="-5" title="−5 s (tecla −)">−5</button><button data-a="5" title="+5 s (tecla +)">+5</button><button data-a="pausa" title="pausar (P)">⏸</button><button data-a="toca" title="tocar já (T)">♪ já</button>
          </div>
        </div>
      </div>`;
  }

  function montaRevelaOuro(el, s) {
    const ind = s.ind;
    el.classList.add('or-revela');
    el.innerHTML = `
      <div class="or-linha">
        <div class="or-arco sobe" style="--d:0">${arcoVelado(ind, s.rank, false)}</div>
        <div class="or-texto">
          <div class="cat-mini sobe" style="--d:0">Babaca de Ouro</div>
          <div class="or-lugar sobe" style="--d:.1"><span class="ouro">${colocacao(s)}</span> Colocação${s.empate ? ' · empate' : ''}</div>
          <div class="oculto">
            <div class="nome-grande ouro ${tamanhoNome(ind.nome)}">${esc(ind.nome)}</div>
            <div class="valor">${esc(ind.valor)}</div>
            <div class="or-cancao">♪ ${esc(CANCAO[ind.nome] || '')}</div>
            <div class="or-por">apresentado por <b>${esc(s.apresentador)}</b></div>
          </div>
        </div>
      </div>`;
  }

  /* ---- fala de quem apresenta (falas/falas.js, gerado por falas/preparar.mjs) ----
     Tela igual à do anúncio. A foto do canto se transfigura na caricatura, que cresce até a tela cheia
     e fala o áudio, com a boca aberta conforme o volume. Avançar durante a transformação pula para o fim
     dela; com o áudio tocando, avança para a revelação. T toca o áudio de novo. */
  const FALAS = window.FALAS || {};
  const ESPERA_FALA = 1100, MORFO = 1700, CRESCE = 1300;
  // a música de quem vai ser revelado vai entrando por baixo da fala: começa VEM s antes do fim,
  // baixinha, e sobe até NIVEL_FIM; quando a fala acaba, o show corta sozinho para a revelação
  const VEM = 25, NIVEL_INI = 0.06, NIVEL_FIM = 0.5;
  const CROP = [140, 40, 322, 422];            // rosto (viewBox) enquanto está no canto
  const CHEIO = [0, 0, 600, 700];
  const ALVO = { x: (1920 - 814) / 2, y: 52, w: 814, h: 950 };   // 600:700, livre do rodapé
  let fala = null;   // { el, s, f, audio, fase, raf, t0, ini, boca }

  if (!document.getElementById('or-morfo')) document.body.insertAdjacentHTML('beforeend',
    `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="or-morfo" x="-25%" y="-25%" width="150%" height="150%">
      <feTurbulence type="fractalNoise" baseFrequency="0.014" numOctaves="2" seed="7" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`);
  const mapa = document.querySelector('#or-morfo feDisplacementMap');

  const lerp = (a, b, p) => a + (b - a) * p;
  const suave = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const bocaD = (o) => `M256,368 Q302,360 348,368 Q${(340 - o * 4).toFixed(1)},${(372 + o * 36).toFixed(1)} 302,${(374 + o * 42).toFixed(1)} Q${(264 + o * 4).toFixed(1)},${(372 + o * 36).toFixed(1)} 256,368 Z`;

  function montaFala(el, s) {
    montaAnuncio(el, s);
    el.classList.add('or-fala');
    el.querySelectorAll('.sobe').forEach((x) => x.classList.remove('sobe'));   // já está na tela: nada entra de novo
    el.querySelector('.or-timer')?.remove();
    const foto = el.querySelector('.or-apresenta .arco img');
    el.insertAdjacentHTML('beforeend', `<div class="or-tela"><div class="or-tela-in">${FALAS[s.apresentador].svg}</div>
      ${foto ? `<img class="or-foto" src="${foto.getAttribute('src')}" alt="">` : ''}</div>`);
    const svg = el.querySelector('.or-tela svg');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.removeAttribute('width'); svg.removeAttribute('height');
  }

  // posição do miolo da foto do canto, em pixels do palco (offsets ignoram as transformações de entrada)
  function rectFoto(el) {
    const d = el.querySelector('.or-apresenta .dentro');
    let x = 0, y = 0, n = d;
    while (n && n !== el) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x, y, w: d.offsetWidth, h: d.offsetHeight };
  }
  function poe(f, r, vb, raio) {
    const t = f.el.querySelector('.or-tela');
    Object.assign(t.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px',
      borderRadius: `${raio[0]}px ${raio[0]}px ${raio[1]}px ${raio[1]}px` });
    f.el.querySelector('.or-tela svg').setAttribute('viewBox', vb.map((v) => v.toFixed(1)).join(' '));
  }

  function paraFala() {
    if (!fala) return;
    cancelAnimationFrame(fala.raf);
    fala.audio.pause();
    mapa.setAttribute('scale', 0);
    fala = null;
  }
  function falaFinal(f) {   // tela cheia, parada, pronta para falar
    f.fase = 'pronta';
    f.el.classList.add('or-cheia');
    const t = f.el.querySelector('.or-tela');
    t.classList.add('viva', 'cheia');
    t.style.filter = '';
    f.el.querySelector('.or-foto')?.remove();
    mapa.setAttribute('scale', 0);
    poe(f, ALVO, CHEIO, [26, 26]);
  }
  function falaToca(f) {
    f.fase = 'fala';
    if (f.musicaVem) { f.musicaVem = false; musica.toca(null); musica.volta(0.8); }   // T: fala de novo, sem música
    f.audio.currentTime = 0;
    f.audio.play().catch(() => aviso(`Clique ou aperte T para tocar a fala de ${f.s.apresentador}`));
  }

  function quadro(now) {
    const f = fala; if (!f) return;
    if (!f.el.isConnected || f.el.classList.contains('sai')) return paraFala();
    f.raf = requestAnimationFrame(quadro);
    const t = now - f.t0;
    if (f.fase === 'espera' && t >= ESPERA_FALA) {
      f.fase = 'morfo'; f.ini = rectFoto(f.el);
      poe(f, f.ini, CROP, [f.ini.w / 2, 4]);
      f.el.querySelector('.or-tela').classList.add('viva');
      som.whoosh(0, 1.2); som.sino(1.0);
    }
    if (f.fase === 'morfo') {
      const p = Math.min(1, (t - ESPERA_FALA) / MORFO);
      mapa.setAttribute('scale', (Math.sin(Math.PI * p) * 90).toFixed(1));
      const tela = f.el.querySelector('.or-tela');
      tela.style.filter = `url(#or-morfo) brightness(${(1 + Math.sin(Math.PI * p) * 0.6).toFixed(2)}) saturate(${(1 + Math.sin(Math.PI * p)).toFixed(2)})`;
      const foto = f.el.querySelector('.or-foto');
      if (foto) foto.style.opacity = 1 - Math.min(1, Math.max(0, (p - 0.3) / 0.4));
      if (p >= 1) { f.fase = 'cresce'; tela.style.filter = ''; foto?.remove(); f.el.classList.add('or-cheia'); tela.classList.add('cheia'); som.whoosh(0, 0.9); }
    }
    if (f.fase === 'cresce') {
      const p = suave(Math.min(1, (t - ESPERA_FALA - MORFO) / CRESCE)), a = f.ini;
      poe(f, { x: lerp(a.x, ALVO.x, p), y: lerp(a.y, ALVO.y, p), w: lerp(a.w, ALVO.w, p), h: lerp(a.h, ALVO.h, p) },
        CROP.map((v, k) => lerp(v, CHEIO[k], p)), [lerp(a.w / 2, 26, p), lerp(4, 26, p)]);
      if (p >= 1) { falaFinal(f); falaToca(f); }
    }
    // boca: segue o volume do áudio, com abrir rápido e fechar um pouco mais suave
    let alvo = 0;
    if (f.fase === 'fala' && !f.audio.paused) {
      const v = f.f.vol[Math.floor(f.audio.currentTime * f.f.fps)];
      alvo = v ? Math.pow(+v / 9, 0.8) : 0;
    }
    f.boca += (alvo - f.boca) * (alvo > f.boca ? 0.6 : 0.35);
    const d = bocaD(f.boca);
    f.el.querySelectorAll('.or-tela .fb-forma').forEach((x) => x.setAttribute('d', d));
    const l = f.el.querySelector('.or-tela .fb-lingua'); if (l) l.setAttribute('cy', (382 + f.boca * 28).toFixed(1));
  }

  function iniciaFala(el, s, pular) {
    paraFala();
    const f = FALAS[s.apresentador];
    fala = { el, s, f, audio: new Audio(f.audio), fase: 'espera', t0: performance.now(), boca: 0 };
    fala.audio.preload = 'auto';
    const a = fala.audio;
    a.onended = () => {
      if (!fala || fala.audio !== a) return;
      fala.fase = 'fim';
      const i = BBK.slides.indexOf(s);
      if (BBK.slides[i + 1] && BBK.slides[i + 1].tipo === 'revela' && el.isConnected && !el.classList.contains('sai')) BBK.vai(i + 1);
    };
    a.ontimeupdate = () => {
      const f = fala; if (!f || f.audio !== a || f.musicaVem || f.fase !== 'fala' || !a.duration) return;
      const resta = a.duration - a.currentTime;
      if (resta > VEM) return;
      f.musicaVem = true;
      musica.nivel(NIVEL_INI, 0.05);
      musica.toca(s.musicaPessoa);
      espera(300, () => musica.nivel(NIVEL_FIM, Math.max(1, resta - 0.5)));
    };
    if (pular) falaFinal(fala);
    fala.raf = requestAnimationFrame(quadro);
  }
  addEventListener('keydown', (e) => {
    if (!fala || !fala.el.isConnected || e.ctrlKey || e.metaKey || e.altKey) return;
    if ($('#menu').hidden === false || $('#ajuda').hidden === false || document.querySelector('#admin:not([hidden])')) return;
    if (e.key === 't' || e.key === 'T') { if (fala.fase !== 'pronta' && fala.fase !== 'fala' && fala.fase !== 'fim') falaFinal(fala); falaToca(fala); }
  });

  TEMAS.ouro = {
    classe: 'tema-ouro',
    enfeite() {
      const raios = Array.from({ length: 18 }, (_, k) => `<i style="--r:${k * 20}deg"></i>`).join('');
      const brilhos = Array.from({ length: 40 }, () =>
        `<b style="left:${(Math.random() * 100).toFixed(1)}%;--t:${(7 + Math.random() * 9).toFixed(1)}s;--d:${(-Math.random() * 16).toFixed(1)}s;--s:${(3 + Math.random() * 6).toFixed(1)}px"></b>`).join('');
      return `<div class="or-raios">${raios}</div><div class="or-brilhos">${brilhos}</div>`;
    },
    slides(c, padrao) {
      // competição: empate divide a colocação e pula a seguinte (… 5º, 5º, 7º …)
      const L = [...c.indicados].filter((i) => i.pos != null).sort((a, b) => a.pos - b.pos || a.nome.localeCompare(b.nome));
      const rank = (i) => 1 + L.filter((x) => x.pos < i.pos).length;
      const lista = [padrao(c)[0]];
      for (const ind of [...L].reverse()) {
        const r = rank(ind), empate = L.filter((x) => x.pos === ind.pos).length > 1;
        const base = { c, ind, rank: r, empate, apresentador: QUEM_APRESENTA[ind.nome] || '?', musicaPessoa: `pessoa-${ind.nome}` };
        lista.push({ ...base, tipo: 'ouro-anuncio', musica: null, passo: `${r}º · anúncio` });
        if (FALAS[base.apresentador]) lista.push({ ...base, tipo: 'ouro-fala', musica: null, passo: `${r}º · fala do ${base.apresentador}` });
        lista.push({ ...base, tipo: 'revela', g: { pos: r, quem: [ind] }, musica: base.musicaPessoa, passo: `${r}º · ${ind.nome}` });
      }
      return lista;
    },
    monta(el, s) {
      if (s.tipo === 'ouro-anuncio') { montaAnuncio(el, s); return true; }
      if (s.tipo === 'ouro-fala') { montaFala(el, s); return true; }
      if (s.tipo === 'revela') { montaRevelaOuro(el, s); return true; }
      return false;
    },
    adianta(el, s) {
      // durante a transformação, avançar pula para a tela cheia e já fala
      if (s.tipo === 'ouro-fala' && fala && fala.el === el && ['espera', 'morfo', 'cresce', 'pronta'].includes(fala.fase)) {
        falaFinal(fala); falaToca(fala); return true;
      }
      return false;
    },
    entra(el, s, ctx) {
      if (s.tipo !== 'ouro-fala') paraFala();
      if (s.tipo === 'ouro-anuncio') { inicia(el, s); return true; }
      if (s.tipo === 'ouro-fala') { para(); iniciaFala(el, s, ctx.pular); return true; }
      if (s.tipo === 'revela') {
        para();
        if (ctx.pular) revelar(el, s, true);
        else espera(650, () => revelar(el, s));
        return true;
      }
      para();
      return false;
    },
    aoRevelar(el, s, imediato) {
      el.classList.add('completo');
      if (imediato) return;
      flash();
      const r = s.rank;
      som.prato(r === 1 ? 1.4 : r <= 3 ? 0.9 : 0.6);
      if (r === 1) {
        som.fanfarra();
        confete.lanca('chuva', 'ouro');
        espera(300, () => confete.lanca('explosao', 'ouro'));
      } else if (r <= 3) confete.lanca('explosao', { 2: 'prata', 3: 'bronze' }[r]);
    },
  };
})();
