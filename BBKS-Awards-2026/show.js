// BBKS Awards 2026 — apresentação da cerimônia.
// Sequência: abertura → para cada categoria: título → indicados → 3º → 2º → 1º → encerramento.
'use strict';

const DADOS = window.CERIMONIA;
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const LUGAR = { 1: 'Primeiro lugar', 2: 'Segundo lugar', 3: 'Terceiro lugar' };
const ORDINAL = { 1: 'primeiro', 2: 'segundo', 3: 'terceiro' };
const METAL = { 1: 'ouro', 2: 'prata', 3: 'bronze' };
const SUSPENSE_MS = 2700;   // duração do rufar antes de revelar
const PODIO_MS = 2800;      // no 1º lugar, quando o 2º e o 3º aparecem dos lados
// vídeo da intro ("Está na hora"), tocado logo depois do slide de abertura; ao terminar, vai para a 1ª categoria
const INTRO = 'externos/intro/saida/hora.mp4';
// versão "arquivo" (a do GitHub Pages): começa num índice com todas as categorias, tem um botão
// de voltar ao índice em toda tela e, antes do 3º lugar, uma tela com quem ficou fora do pódio
const ARQUIVO = !!window.BBK_ARQUIVO || /arquivo/.test(location.search);
const VOL_INTRO = 0.9;

/* ---------------- palco escalado ---------------- */
const palco = $('#palco');
// "girado": o palco gira 90° para ver deitado com o celular em pé (rotação travada)
const girado = () => document.body.classList.contains('girado');
// celular em pé: os slides (16:9) já aparecem deitados ocupando a tela; é só virar o aparelho.
// O botão ⟳ liga/desliga na mão até a próxima mudança de orientação. O índice nunca gira.
let giroManual = null;
function atualizaGiro() {
  if (!ARQUIVO) return;
  const noIndice = slides[atual]?.tipo === 'indice';
  const auto = matchMedia('(hover: none), (pointer: coarse)').matches && matchMedia('(orientation: portrait)').matches;
  const g = !noIndice && (giroManual ?? auto);
  if (g !== girado()) { document.body.classList.toggle('girado', g); ajusta(); }
}
function ajusta() {
  if (girado()) {
    const s = Math.min(innerHeight / 1920, innerWidth / 1080);
    palco.style.transform = `translate(-50%, -50%) rotate(90deg) scale(${s})`;
  } else {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    palco.style.transform = `translate(-50%, -50%) scale(${s})`;
  }
}
addEventListener('resize', ajusta);
ajusta();

/* ---------------- moldura art déco ---------------- */
(function moldura() {
  const W = 1920, H = 1080, a = 34, b = 46;
  const canto = (x, y, sx, sy) => {
    const p = (dx, dy) => `${x + sx * dx},${y + sy * dy}`;
    return `<path d="M${p(0, 120)} L${p(0, 0)} L${p(120, 0)}" />
      <path d="M${p(22, 90)} L${p(22, 22)} L${p(90, 22)}" />
      <path d="M${p(36, 60)} L${p(36, 36)} L${p(60, 36)}" />
      <rect x="${x + sx * 52 - 5}" y="${y + sy * 52 - 5}" width="10" height="10" transform="rotate(45 ${x + sx * 52} ${y + sy * 52})" class="cheio" />`;
  };
  const meio = (y, s) => `<path d="M${W / 2 - 170},${y} L${W / 2 - 30},${y} M${W / 2 + 30},${y} L${W / 2 + 170},${y}" />
    <rect x="${W / 2 - 9}" y="${y - 9}" width="18" height="18" transform="rotate(45 ${W / 2} ${y})" class="cheio" />
    <rect x="${W / 2 - 18}" y="${y - 18}" width="36" height="36" transform="rotate(45 ${W / 2} ${y})" />`;
  $('#moldura').innerHTML = `<defs><linearGradient id="g-moldura" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f6e2a0"/><stop offset=".5" stop-color="#9a7428"/><stop offset="1" stop-color="#e9c96f"/></linearGradient></defs>
    <g fill="none" stroke="url(#g-moldura)" stroke-width="1.6" opacity=".7">
      <rect x="${a}" y="${a}" width="${W - 2 * a}" height="${H - 2 * a}" />
      <rect x="${b}" y="${b}" width="${W - 2 * b}" height="${H - 2 * b}" opacity=".45" />
      <g stroke-width="2">${canto(a, a, 1, 1)}${canto(W - a, a, -1, 1)}${canto(a, H - a, 1, -1)}${canto(W - a, H - a, -1, -1)}${meio(a, 1)}</g>
    </g>
    <style>.cheio{fill:url(#g-moldura);stroke:none}</style>`;
})();

/* ---------------- louros ---------------- */
let idLouro = 0;
function louros(cls = '', { rx = 380, ry = 380 } = {}) {
  const id = `g-folha-${idLouro++}`;
  const cx = rx + 120, cy = ry + 50, W = 2 * cx, H = 2 * ry + 140;
  const pt = (t) => [cx - rx * Math.sin(t), cy + ry * Math.cos(t)];
  const ini = (16 * Math.PI) / 180, fim = (158 * Math.PI) / 180;
  const N = 15;
  let folhas = '';
  for (let i = 0; i < N; i++) {
    const t = ini + ((fim - ini) * i) / (N - 1);
    const [x, y] = pt(t);
    const ang = (Math.atan2(-ry * Math.sin(t), -rx * Math.cos(t)) * 180) / Math.PI + 90;
    const tam = 1.15 - (0.55 * i) / (N - 1);
    for (const lado of [-1, 1]) {
      folhas += `<path class="folha" fill="url(#${id})" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(ang + lado * 38).toFixed(1)}) scale(${tam.toFixed(2)})" d="M0,0 C16,-14 16,-52 0,-74 C-16,-52 -16,-14 0,0Z" />`;
    }
  }
  const [x0, y0] = pt(ini), [x1, y1] = pt(fim);
  const r = `<path class="haste" stroke="url(#${id})" d="M${x0},${y0} A${rx},${ry} 0 0 1 ${x1},${y1}" />${folhas}` +
    `<circle cx="${x1}" cy="${y1 - 4}" r="9" fill="url(#${id})" />`;
  return `<svg class="louros ${cls}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff1bf"/><stop offset=".35" stop-color="#d9b45a"/><stop offset=".7" stop-color="#8c6a22"/><stop offset="1" stop-color="#f1d785"/></linearGradient></defs>
    <g class="ramo esq">${r}</g>
    <g transform="translate(${W} 0) scale(-1 1)"><g class="ramo dir">${r}</g></g></svg>`;
}

/* ---------------- peças ---------------- */
const tamanhoNome = (n, curto = 14, longo = 28) => (/^[“"]/.test(n) || n.length > longo ? 'longo' : n.length > curto ? 'medio' : '');

function arco(ind, w, metal = '', veu = null) {
  let dentro;
  if (ind.fotos.length) dentro = ind.fotos.map((f) => `<img src="${esc(f)}" alt="" draggable="false">`).join('');
  else if (/^[“"]/.test(ind.nome)) dentro = '<div class="monograma aspas"><span class="ouro">“</span></div>';
  else {
    const letra = ind.nome.replace(/^[^\p{L}\p{N}]+/u, '').charAt(0).toUpperCase() || '★';
    dentro = `<div class="monograma"><span class="ouro">${esc(letra)}</span></div>`;
  }
  const cobre = veu ? `<div class="veu"><div class="medalha p${veu}"><b>${veu}<sup>º</sup></b></div></div>` : '';
  return `<div class="arco ${metal}${veu ? ' veu-arco' : ''}" style="--w:${w}px"><div class="dentro">${dentro}${cobre}</div></div>`;
}

function subtitulo(ind) {
  if (ind.rpg) return `personagem de ${ind.rpg}`;
  if (ind.detalhe) return ind.detalhe;
  return '';
}

function cartao(ind, w, { metal = '', veu = null, valor = false, oculto = false, semSub = false, indicado = false } = {}) {
  const sub = semSub ? '' : indicado && ind.nota ? `(${ind.nota})` : subtitulo(ind);
  const txt = `<div class="nome ${tamanhoNome(ind.nome, 12, 24)}">${esc(ind.nome)}</div>
    ${sub ? `<div class="sub">${esc(sub)}</div>` : ''}
    ${valor && ind.alvo ? puxa(ind) : ''}
    ${valor ? `<div class="val">${esc(ind.valor)}</div>` : ''}`;
  return `<div class="cartao" style="--w:${w}px">${arco(ind, w, metal, veu)}${oculto ? `<div class="oculto">${txt}</div>` : txt}</div>`;
}

const larguraIndicados = (n) => (n <= 3 ? 370 : n === 4 ? 330 : n === 5 ? 290 : n === 6 ? 222 : n <= 8 ? 225 : n <= 10 ? 205 : 190);

/* ---------------- slides ----------------
   Cada categoria pode ter um tema (temas/*.js registram em TEMAS). Um tema pode:
     classe            classe posta no <body> enquanto os slides dele estão na tela
     slides(c, padrao) lista de slides da categoria (padrao(c) dá a sequência normal)
     monta(el, s)      monta o slide; devolve true se montou (senão usa o normal)
     entra(el, s, ctx) começa animações ao entrar; devolve true se cuidou (ctx: frente, pular)
     adianta(el, s)    chamado ao avançar; devolve true se consumiu o avanço
     aoRevelar(el, s)  efeitos da revelação no lugar do flash/prato/confete normal */
const TEMAS = window.TEMAS || (window.TEMAS = {});
const TEMA_DE = {
  'x-humildade': 'humilde', eleicao: 'tse', goty: 'goty', album: 'grammy',
  'wendel-take': 'secreto', 'wendel-namorada': 'secreto', rpg: 'rpg',
  casal: 'amor', amizade: 'amizade', inimigos: 'versus', lgbt: 'lgbt', hetero: 'pb',
  triste: 'duplo', feliz: 'duplo',
  fofo: 'fofo', civilizado: 'metropole', favelado: 'favela', nortista: 'norte',
  ouro: 'ouro',
};
const padrao = (c) => [
  { tipo: 'categoria', c, menu: true },
  { tipo: 'indicados', c },
  ...c.podio.map((g) => ({ tipo: 'revela', c, g })),
];
const slides = [];
// indicados fora do pódio: por colocação (sem voto no fim), com quem votou em cada um
const naoSobe = new Set(['ouro']);   // o Babaca de Ouro já revela as 11 colocações
function foraDoPodio(c) {
  const podio = new Set(c.podio.flatMap((g) => g.quem.map((q) => q.nome)));
  return c.indicados.filter((i) => !podio.has(i.nome))
    .sort((a, b) => (a.pos ?? 99) - (b.pos ?? 99) || (b.pts || 0) - (a.pts || 0) || a.nome.localeCompare(b.nome));
}

function montaLista() {
  if (ARQUIVO) slides.push({ tipo: 'indice', menu: true, rotulo: 'Índice' });
  slides.push({ tipo: 'abertura', menu: true, rotulo: 'Abertura' });
  slides.push({ tipo: 'intro', menu: true, rotulo: 'Intro (vídeo)' });
  slides.push({ tipo: 'cerimonia' });   // depois do vídeo: a cerimônia começa (antes da 1ª categoria)
  for (const c of DADOS.categorias) {
    const tema = TEMAS[TEMA_DE[c.id]];
    const lista = tema && tema.slides ? tema.slides(c, padrao) : padrao(c);
    const temLista = lista.some((x) => x.tipo === 'lista');   // o tema já mostra o ranking inteiro
    for (const s of lista) {
      if (ARQUIVO && s.tipo.startsWith('revela') && !temLista)
        for (const cc of [s.c, s.c2]) {
          if (!cc || naoSobe.has(cc.id) || slides.some((x) => x.tipo === 'resto' && x.c === cc) || !foraDoPodio(cc).length) continue;
          slides.push({ tipo: 'resto', c: cc, tema, classe: s.classe });
        }
      slides.push({ tema, ...s });
      // imagem própria da categoria logo depois do título
      if (s.menu) for (const cc of [s.c, s.c2]) if (cc && cc.imagem) slides.push({ tipo: 'imagem', c: cc, tema, classe: s.classe });
    }
  }
  slides.push({ tipo: 'fim', menu: true, rotulo: 'Encerramento' });
}

function monta(s) {
  const el = document.createElement('section');
  el.className = `slide ${s.tipo}`;
  if (s.tipo === 'imagem') {
    el.innerHTML = `<div class="img-cat sobe" style="--d:.1"><img src="${esc(s.c.imagem)}" alt=""></div>
      <div class="img-legenda ouro sobe" style="--d:.4">${esc(s.c.titulo)}</div>`;
    return el;
  }
  if (s.tipo === 'resto') { montaResto(el, s); return el; }
  if (s.tipo === 'indice') { montaIndice(el); return el; }
  if (s.tema && s.tema.monta && s.tema.monta(el, s)) return el;
  if (s.tipo === 'intro') {
    el.innerHTML = `<video class="intro-video" src="${esc(INTRO)}" preload="auto" playsinline></video>`;
    return el;
  }

  if (s.tipo === 'abertura') {
    el.innerHTML = `
      <div class="apresenta sobe" style="--d:.2">Os Babacas apresentam</div>
      <div class="coroa">
        ${louros('', { rx: 620, ry: 330 })}
        <div>
          <div class="marca ouro sobe" style="--d:.6">BBKS</div>
          <div class="awards sobe" style="--d:1">Awards</div>
        </div>
      </div>
      <div class="ano ouro sobe" style="--d:1.5">2026</div>
      <div class="cerimonia sobe" style="--d:1.9">Cerimônia de Premiação</div>`;
  }

  if (s.tipo === 'cerimonia') {
    el.innerHTML = `
      <div class="apresenta sobe" style="--d:.2">Senhoras e senhores</div>
      <div class="coroa">
        ${louros('', { rx: 620, ry: 330 })}
        <div>
          <div class="bem-vindos sobe" style="--d:.6">Bem-vindos ao</div>
          <div class="marca ouro sobe" style="--d:1">BBKS</div>
          <div class="awards awards-ano sobe" style="--d:1.4">Awards 2026</div>
        </div>
      </div>
      <div class="cerimonia sobe" style="--d:2.1">Que comece a cerimônia</div>`;
    el.classList.add('abertura');
  }

  if (s.tipo === 'categoria') {
    const t = s.c.titulo;
    el.innerHTML = `
      <div class="kicker sobe" style="--d:0">${esc(s.c.kicker)}</div>
      <div class="titulo ouro sobe ${t.length > 34 ? 'longo' : t.length > 22 ? 'medio' : ''}" style="--d:.35">${esc(t)}</div>
      <div class="losango sobe" style="--d:.8"><i></i><i></i><i></i></div>`;
  }

  if (s.tipo === 'indicados') {
    const n = s.c.indicados.length, w = larguraIndicados(n);
    const grade = s.c.indicados.map((ind, k) =>
      `<div class="sobe" style="--d:${(0.45 + k * 0.16).toFixed(2)}">${cartao(ind, w, { indicado: true, semSub: s.c.semSubIndicados })}</div>`).join('');
    el.innerHTML = `
      <div class="cab">
        <div class="nome-cat ouro sobe" style="--d:0">${esc(s.c.titulo)}</div>
        <div class="sao sobe" style="--d:.2">${n === 1 ? 'O indicado é' : 'Os indicados são'}</div>
      </div>
      <div class="grade">${grade}</div>`;
    // indicados com 7+ pessoas: força quebra equilibrada em duas linhas
    if (n >= 7) el.querySelector('.grade').style.maxWidth = `${Math.ceil(n / 2) * (w + 44) + 20}px`;
  }

  if (s.tipo === 'revela') montaRevela(el, s);

  if (s.tipo === 'fim') {
    el.innerHTML = `
      <div class="coroa">
        ${louros('', { rx: 620, ry: 330 })}
        <div class="obrigado ouro sobe" style="--d:.5">Obrigado</div>
      </div>
      <div class="linha sobe" style="--d:1.1">e até o BBKS Awards 2027</div>`;
    el.classList.add('abertura');
  }
  return el;
}

/* ---------------- versão arquivo: fora do pódio e índice ---------------- */
function montaResto(el, s) {
  const L = foraDoPodio(s.c), n = L.length;
  const cols = n <= 2 ? n : n <= 4 ? 2 : n <= 9 ? 3 : 4;
  const votos = (ind) => {
    const v = [...(ind.votos || [])].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));
    if (v.length) return v.map(([q, r]) => `<span class="rs-v r${r}" title="votou em ${r}º">${fotoPessoa(q)}<i>${esc(q)}</i></span>`).join('');
    return s.c.tipo === 'extra' ? '' : '<em>nenhum voto</em>';
  };
  el.classList.add('resto');
  el.innerHTML = `<div class="rs-wrap">
    <div class="rs-cab">
      <div class="cat-mini sobe" style="--d:0">${esc(s.c.titulo)}</div>
      <div class="rs-titulo ouro sobe" style="--d:.15">Fora do pódio</div>
    </div>
    <div class="rs-grade" style="--cols:${cols}">${L.map((ind, k) => {
      const sub = subtitulo(ind);
      return `<div class="rs-card sobe" style="--d:${(0.3 + k * 0.06).toFixed(2)}">
        ${arco(ind, 104)}
        <div class="rs-info">
          <div class="rs-nome"><b>${ind.pos ? `${ind.pos}º` : '—'}</b>${esc(ind.nome)}</div>
          ${sub ? `<div class="rs-sub">${esc(sub)}</div>` : ''}
          ${ind.alvo ? `<div class="rs-sub">puxa o saco de <b>${esc(ind.alvo)}</b></div>` : ''}
          <div class="rs-valor">${esc(ind.valor || '')}</div>
          <div class="rs-votos">${votos(ind)}</div>
        </div></div>`;
    }).join('')}</div>
    ${L.some((i) => i.votos && i.votos.length) ? `<div class="rs-legenda sobe" style="--d:.8">quem votou:
      <span class="rs-v r1"><i>em 1º</i></span><span class="rs-v r2"><i>em 2º</i></span><span class="rs-v r3"><i>em 3º</i></span></div>` : ''}
  </div>`;
}
// depois de entrar na tela: encolhe o conteúdo se não couber no palco
function encaixaResto(el) {
  const w = el.querySelector('.rs-wrap'); if (!w) return;
  const k = Math.min(1, 1010 / w.offsetHeight, 1820 / w.offsetWidth);
  w.style.setProperty('--k', k.toFixed(3));
}

// o índice é uma página própria por cima do palco (rola e se ajusta a qualquer tela, inclusive celular);
// o slide "indice" no palco fica só com o fundo
function montaIndice(el) {
  el.classList.add('indice');
  if ($('#indice')) return;
  const grupos = [];
  slides.forEach((s, i) => {
    if (s.tipo === 'indice') return;
    if (s.menu || !grupos.length) grupos.push({ s, itens: [] });
    grupos[grupos.length - 1].itens.push(i);
  });
  const inicio = slides.findIndex((s) => s.tipo === 'abertura');
  const passos = (g) => g.itens.filter((i) => slides[i].tipo !== 'imagem')
    .map((i) => `<button data-i="${i}" class="${slides[i].tipo === 'resto' ? 'ix-resto' : ''}">${esc(rotuloPasso(slides[i]))}</button>`).join('');
  const cartaoCat = (g) => {
    const c = g.s.c, img = c.imagem || (g.s.c2 && g.s.c2.imagem);
    const n = c.kicker.replace(/^Categoria (\d+) de \d+$/, '$1');
    return `<div class="ix-cat">
      <button class="ix-capa" data-i="${g.itens[0]}" aria-label="${esc(g.s.rotulo || c.titulo)}">${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : `<span>${esc(n.length > 3 ? '★' : n)}</span>`}</button>
      <div class="ix-txt"><small>${esc(c.kicker)}</small><button class="ix-nome" data-i="${g.itens[0]}">${esc(g.s.rotulo || c.titulo)}</button>
        <div class="ix-passos">${passos(g)}</div></div></div>`;
  };
  const outros = grupos.filter((g) => !g.s.c).map((g) => g.itens.map((i) =>
    `<button data-i="${i}">${esc(slides[i].rotulo || rotuloPasso(slides[i]))}</button>`).join('')).join('');
  const ix = document.createElement('div');
  ix.id = 'indice';
  ix.innerHTML = `<div class="ix-pagina">
    <header class="ix-topo">
      <div class="ix-marca"><span class="ouro">BBKS</span> Awards 2026</div>
      <div class="ix-sub">Todas as categorias · toque numa para ir direto, ou num passo dela</div>
      <div class="ix-acoes"><button class="ix-play" data-i="${inicio}">▶ Ver premiação normal</button><div class="ix-outros">${outros}</div></div>
    </header>
    <main class="ix-grade">${grupos.filter((g) => g.s.c).map(cartaoCat).join('')}</main>
    <footer class="ix-rodape">
      <span class="so-tela">setas ou clique avançam · ⌂ volta para cá · F tela cheia · H controles</span>
      <span class="so-toque">toque à direita avança · à esquerda volta · deslize para os lados · ⌂ volta para cá</span>
    </footer>
  </div>`;
  ix.addEventListener('click', (e) => {
    e.stopPropagation();   // tocar no índice não avança o slide
    som.ativa(); musica.destrava();
    const b = e.target.closest('button[data-i]');
    if (b) vai(+b.dataset.i, { toca: true });
  });
  document.body.appendChild(ix);
}

const fotoPessoa = (nome) => {
  const f = DADOS.fotosDados[nome];
  return f ? `<img src="${f}" alt="">` : `<b>${esc(nome.charAt(0))}</b>`;
};
const puxa = (ind) => (ind.alvo ? `<div class="puxa">
  <div class="px">${fotoPessoa(ind.nome)}<span>${esc(ind.nome)}</span></div>
  <div class="px-seta"><small>puxa o saco de</small><i></i></div>
  <div class="px">${fotoPessoa(ind.alvo)}<span>${esc(ind.alvo)}</span></div></div>` : '');

function montaRevela(el, s) {
  const { c, g } = s;
  const p = g.pos, metal = METAL[p], empate = g.quem.length > 1;
  const vai = p === 1
    ? (empate ? 'E os grandes vencedores são…' : 'E o grande vencedor é…')
    : (empate ? `Empate! O ${ORDINAL[p]} lugar vai para…` : `E o ${ORDINAL[p]} lugar vai para…`);
  const centro = p === 1 || empate;
  el.classList.add(`p${p}`);

  if (!centro) {
    const ind = g.quem[0];
    const sub = subtitulo(ind);
    el.innerHTML = `
      <div class="palco-rev">
        <div class="sobe" style="--d:.1">${arco(ind, 470, metal, p)}</div>
        <div class="texto">
          <div class="cat-mini sobe" style="--d:.2">${esc(c.titulo)}</div>
          <div class="lugar ${metal} sobe" style="--d:.35">${LUGAR[p]}</div>
          <div class="camada">
            <div class="vai suspense sobe" style="--d:.55">${vai}</div>
            <div class="oculto">
              <div class="nome-grande ${metal === 'ouro' ? 'ouro' : ''} ${tamanhoNome(ind.nome)}">${esc(ind.nome)}</div>
              ${sub ? `<div class="detalhe">${esc(sub)}</div>` : ''}
              ${puxa(ind)}
              <div class="valor">${esc(ind.valor)}</div>
            </div>
          </div>
        </div>
      </div>`;
    return;
  }

  el.classList.add('centro');
  let meio;
  if (!empate) {
    const ind = g.quem[0], w = 330, sub = subtitulo(ind);
    meio = `
      <div class="linha-arcos sobe" style="--d:.15"><div class="vencedor" style="--w:${w}px">${louros()}${arco(ind, w, metal, p)}</div></div>
      <div class="rodape-rev camada">
        <div class="vai suspense">${vai}</div>
        <div class="oculto" style="max-width:1050px">
          <div class="nome-grande ouro ${tamanhoNome(ind.nome)}">${esc(ind.nome)}</div>
          ${sub ? `<div class="detalhe" style="margin-top:4px">${esc(sub)}</div>` : ''}
          ${puxa(ind)}
          <div class="valor">${esc(ind.valor)}</div>
        </div>
      </div>`;
  } else {
    const w = g.quem.length === 2 ? 300 : 260;
    meio = `
      <div class="linha-arcos sobe" style="--d:.15">${g.quem.map((ind) => cartao(ind, w, { metal, veu: p, valor: true, oculto: true })).join('')}</div>
      <div class="rodape-rev camada"><div class="vai suspense">${vai}</div></div>`;
  }

  el.innerHTML = `
    <div class="palco-rev">
      <div class="topo">
        <div class="cat-mini sobe" style="--d:0">${esc(c.titulo)}</div>
        <div class="lugar ${metal} sobe" style="--d:.1">${LUGAR[p]}${empate ? ' · empate' : ''}</div>
      </div>
      ${meio}
    </div>`;
}

/* ---------------- poeira dourada ---------------- */
(function poeira() {
  const cv = $('#poeira'), cx = cv.getContext('2d');
  const P = Array.from({ length: 110 }, () => ({
    x: Math.random() * 1920, y: Math.random() * 1080, r: 0.6 + Math.random() * 2.2,
    v: 0.12 + Math.random() * 0.45, d: Math.random() * Math.PI * 2, f: 0.4 + Math.random() * 1.4,
  }));
  function passo(t) {
    cx.clearRect(0, 0, 1920, 1080);
    for (const p of P) {
      p.y -= p.v; p.x += Math.sin(t / 2200 + p.d) * 0.25;
      if (p.y < -10) { p.y = 1090; p.x = Math.random() * 1920; }
      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t / 600 * p.f + p.d));
      const g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, `rgba(255, 236, 180, ${a})`); g.addColorStop(1, 'rgba(217, 180, 90, 0)');
      cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); cx.fill();
    }
    requestAnimationFrame(passo);
  }
  requestAnimationFrame(passo);
})();

/* ---------------- confete ---------------- */
const confete = (() => {
  const cv = $('#confete'), cx = cv.getContext('2d');
  const CORES = ['#fbeebb', '#d9b45a', '#f1d785', '#b8913a', '#fff6dc', '#e9c96f', '#8c6a22'];
  let pecas = [], rodando = false;
  const PALETAS = {
    ouro: { cores: CORES },
    prata: { cores: ['#ffffff', '#d5dae3', '#b9c0cc', '#8d95a3', '#eef1f6'] },
    bronze: { cores: ['#ffd9b3', '#e2a46d', '#c9814a', '#8f5228', '#f6c79b'] },
    amor: { cores: ['#ff4d6d', '#ff8fa3', '#ffccd5', '#c9184a', '#ffd6a5', '#fff0f3'], forma: 'coracao' },
    arcoiris: { cores: ['#e40303', '#ff8c00', '#ffed00', '#008026', '#004dff', '#750787', '#ffffff'] },
    amizade: { cores: ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93', '#ff9fd8'] },
    goty: { cores: ['#ff7a18', '#ffb347', '#ffe0a3', '#ffffff', '#ff3d00'] },
    rpg: { cores: ['#e9c25a', '#b9a4ff', '#7a3cff', '#ffd6e6', '#f39bc0'] },
    papel: { cores: ['#efe6cf', '#e2d6b5', '#d8c9a0', '#f7f1e1'], forma: 'tira' },
    versus: { cores: ['#ff2d2d', '#2d7bff', '#ffe600', '#ffffff'] },
    sol: { cores: ['#ffd60a', '#ffc300', '#ff8800', '#fff3b0', '#ffffff'] },
    fofo: { cores: ['#ffb3d1', '#ffd6e8', '#c9b6ff', '#b5f0e0', '#fff2a8', '#ffffff'], forma: 'estrela' },
    metropole: { cores: ['#5ee7ff', '#ffffff', '#ffd36b', '#9fb4ff', '#2ec4ff'] },
    favela: { cores: ['#ff3b30', '#ffcc00', '#34c759', '#007aff', '#ff9500', '#ffffff'], forma: 'pipa' },
    norte: { cores: ['#8e3b8f', '#b5589e', '#e9c7e0', '#f4ead8', '#c98a3a'], forma: 'cebola' },
    dinheiro: { cores: ['#6fbf73', '#4e9a52', '#a5d6a7'], forma: 'nota' },
  };
  function lanca(modo, metal) {
    const pal = PALETAS[metal] || PALETAS.ouro, cores = pal.cores;
    const n = modo === 'chuva' ? 420 : 160;
    for (let i = 0; i < n; i++) {
      const base = modo === 'chuva'
        ? { x: Math.random() * 1920, y: -20 - Math.random() * 900, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3 }
        : (() => { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 9 + Math.random() * 15;
          return { x: 960 + (Math.random() - 0.5) * 300, y: 640, vx: Math.cos(a) * v, vy: Math.sin(a) * v }; })();
      pecas.push({ ...base, w: 8 + Math.random() * 10, h: 12 + Math.random() * 14, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
        f: Math.random() * 6, cor: cores[(Math.random() * cores.length) | 0], vida: 1, forma: pal.forma, area: modo === 'meia-cima' ? 540 : 1120 });
      if (modo === 'meia-cima') { const p = pecas[pecas.length - 1]; p.y = Math.min(p.y, 300); }
    }
    if (!rodando) { rodando = true; requestAnimationFrame(passo); }
  }
  function passo(t) {
    cx.clearRect(0, 0, 1920, 1080);
    pecas = pecas.filter((p) => p.y < (p.area || 1120) && p.vida > 0);
    for (const p of pecas) {
      p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.16; p.x += p.vx + Math.sin(t / 300 + p.f) * 0.8; p.y += p.vy; p.r += p.vr;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.scale(1, Math.cos(t / 160 + p.f));
      cx.fillStyle = p.cor;
      if (p.forma === 'coracao') {
        const s = p.w * 1.3; cx.beginPath(); cx.moveTo(0, s * 0.35);
        cx.bezierCurveTo(-s, -s * 0.3, -s * 0.45, -s, 0, -s * 0.45); cx.bezierCurveTo(s * 0.45, -s, s, -s * 0.3, 0, s * 0.35); cx.fill();
      } else if (p.forma === 'tira') cx.fillRect(-2.5, -p.h, 5, p.h * 2);
      else if (p.forma === 'estrela') {
        const R = p.w * 0.9; cx.beginPath();
        for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 - Math.PI / 2, rr = k % 2 ? R * 0.45 : R; cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        cx.closePath(); cx.fill();
      } else if (p.forma === 'pipa') {
        const s = p.w * 1.1; cx.beginPath(); cx.moveTo(0, -s); cx.lineTo(s * 0.75, 0); cx.lineTo(0, s * 1.2); cx.lineTo(-s * 0.75, 0); cx.closePath(); cx.fill();
        cx.strokeStyle = 'rgba(0,0,0,.35)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(0, -s); cx.lineTo(0, s * 1.2); cx.moveTo(-s * 0.75, 0); cx.lineTo(s * 0.75, 0);
        cx.moveTo(0, s * 1.2); cx.quadraticCurveTo(s * 0.6, s * 2, 0, s * 2.8); cx.stroke();
      } else if (p.forma === 'cebola') {
        const s = p.w * 0.9; cx.beginPath(); cx.moveTo(0, -s * 1.5);
        cx.bezierCurveTo(s * 0.25, -s * 0.8, s * 1.1, -s * 0.5, s * 1.05, s * 0.25); cx.bezierCurveTo(s, s * 1.05, -s, s * 1.05, -s * 1.05, s * 0.25);
        cx.bezierCurveTo(-s * 1.1, -s * 0.5, -s * 0.25, -s * 0.8, 0, -s * 1.5); cx.fill();
        cx.strokeStyle = 'rgba(255,255,255,.45)'; cx.lineWidth = 1; cx.beginPath();
        cx.moveTo(0, -s * 1.3); cx.quadraticCurveTo(s * 0.55, 0, 0, s * 0.85); cx.moveTo(0, -s * 1.3); cx.quadraticCurveTo(-s * 0.55, 0, 0, s * 0.85); cx.stroke();
      } else if (p.forma === 'nota') {
        cx.fillRect(-p.h * 0.9, -p.w * 0.45, p.h * 1.8, p.w * 0.9);
        cx.strokeStyle = 'rgba(20,60,20,.6)'; cx.lineWidth = 1; cx.strokeRect(-p.h * 0.75, -p.w * 0.32, p.h * 1.5, p.w * 0.64);
      }
      else cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cx.restore();
    }
    if (pecas.length) requestAnimationFrame(passo); else { rodando = false; cx.clearRect(0, 0, 1920, 1080); }
  }
  return { lanca, limpa: () => { pecas = []; } };
})();

/* ---------------- som (sintetizado) ---------------- */
const VOL_EFEITOS = 0.35;   // era 0.9: os efeitos ficavam muito acima da música
const som = (() => {
  let ctx = null, ligado = true, ruido = null, mestre = null;
  const ativa = () => {
    if (!ctx) {
      ctx = new AudioContext();
      // volume dos efeitos (rufar, prato, fanfarra, sons dos temas) + limitador para os picos não estourarem
      const lim = ctx.createDynamicsCompressor();
      lim.threshold.value = -14; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.2;
      lim.connect(ctx.destination);
      mestre = ctx.createGain(); mestre.gain.value = VOL_EFEITOS; mestre.connect(lim);
      ruido = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
      const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
  };
  const fonte = () => { const s = ctx.createBufferSource(); s.buffer = ruido; s.loop = true; return s; };

  function rufar(seg) {
    if (!ligado || !ctx) return () => {};
    const t0 = ctx.currentTime;
    const src = fonte(), bp = ctx.createBiquadFilter(), hp = ctx.createBiquadFilter(), g = ctx.createGain(), gh = ctx.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 210; bp.Q.value = 0.9;
    hp.type = 'bandpass'; hp.frequency.value = 2800; hp.Q.value = 0.6; gh.gain.value = 0.35;
    src.connect(bp).connect(g); src.connect(hp).connect(gh).connect(g); g.connect(mestre);
    g.gain.setValueAtTime(0, t0);
    let t = 0;
    while (t < seg) {
      const k = t / seg, pico = 0.25 + 0.85 * Math.pow(k, 1.6);
      g.gain.setValueAtTime(pico, t0 + t);
      g.gain.exponentialRampToValueAtTime(pico * 0.18, t0 + t + 0.032);
      t += 1 / (24 + 6 * k);
    }
    src.start(t0);
    const para = () => { try { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0, ctx.currentTime, 0.02); src.stop(ctx.currentTime + 0.2); } catch {} };
    src.stop(t0 + seg + 0.05);
    return para;
  }

  function prato(forte = 1) {
    if (!ligado || !ctx) return;
    const t0 = ctx.currentTime;
    const src = fonte(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    hp.type = 'highpass'; hp.frequency.value = 4200;
    src.connect(hp).connect(g).connect(mestre);
    g.gain.setValueAtTime(0.55 * forte, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 2.6 + forte);
    src.start(t0); src.stop(t0 + 4);
    const o = ctx.createOscillator(), go = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(110, t0); o.frequency.exponentialRampToValueAtTime(48, t0 + 0.5);
    go.gain.setValueAtTime(0.9 * forte, t0); go.gain.exponentialRampToValueAtTime(0.001, t0 + 1.1);
    o.connect(go).connect(mestre); o.start(t0); o.stop(t0 + 1.2);
  }

  function fanfarra() {
    if (!ligado || !ctx) return;
    const t0 = ctx.currentTime + 0.05;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; lp.connect(mestre);
    const nota = (f, ini, dur, v = 0.07) => {
      for (const det of [-6, 0, 7]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det;
        g.gain.setValueAtTime(0, t0 + ini); g.gain.linearRampToValueAtTime(v, t0 + ini + 0.04);
        g.gain.setValueAtTime(v, t0 + ini + dur - 0.08); g.gain.linearRampToValueAtTime(0, t0 + ini + dur + 0.25);
        o.connect(g).connect(lp); o.start(t0 + ini); o.stop(t0 + ini + dur + 0.3);
      }
    };
    // ta-ta-ta-táaa
    nota(392, 0, 0.16); nota(392, 0.2, 0.16); nota(392, 0.4, 0.16);
    for (const f of [523.25, 659.25, 783.99, 261.63]) nota(f, 0.62, 1.9, 0.06);
  }

  // a música abaixa enquanto o rufar toca e volta depois
  const rufarSo = rufar;
  rufar = (seg) => {
    const para = rufarSo(seg);
    if (!ligado || !ctx) return para;
    musica.abaixa();
    const t = setTimeout(() => musica.volta(), (seg + 0.6) * 1000);
    return () => { clearTimeout(t); para(); musica.volta(0.5); };
  };

  return { ativa, rufar, prato, fanfarra, fonte: () => fonte(), alterna: () => (ligado = !ligado),
    get ligado() { return ligado; }, get ctx() { return ctx; }, get mestre() { return mestre; } };
})();

/* ---------------- música de cada categoria ----------------
   Arquivos em musicas/prontas/<id da categoria>.mp3, já sem silêncio no começo e com o volume
   igualado (musicas/preparar.mjs). Aqui: fade-in ao entrar na categoria, troca cruzada com a
   anterior, abaixa durante o rufar. Usa só <audio>.volume (funciona também abrindo por file://). */
const musica = (() => {
  const TEM = new Set(window.MUSICAS || []);
  const VOL = 0.7, FADE_IN = 2.2, FADE_OUT = 2.6, ABAIXADO = 0.28;
  let ligada = true, id = null, faixa = null, desejada = null;
  // faixa pausada durante o vídeo da intro: volta do mesmo ponto quando a mesma música é pedida de novo
  let guardada = null;
  const faixas = new Set();
  let duck = 1, duckAlvo = 1, duckVel = 1, tick = null;

  // curva de potência constante: a troca cruzada não tem "buraco" de volume no meio
  const curva = (x) => Math.sin(Math.max(0, Math.min(1, x)) * Math.PI / 2);
  function anima() {
    if (tick) return;
    let antes = performance.now();
    tick = setInterval(() => {
      const agora = performance.now(), dt = (agora - antes) / 1000; antes = agora;
      if (duck !== duckAlvo) duck = duck < duckAlvo ? Math.min(duckAlvo, duck + dt / duckVel) : Math.max(duckAlvo, duck - dt / duckVel);
      for (const f of faixas) {
        f.p = Math.max(0, Math.min(1, f.p + dt * f.dir / (f.dir > 0 ? FADE_IN : f.fo)));
        f.a.volume = VOL * curva(f.p) * duck;
        if (f.dir < 0 && f.p <= 0) {
          f.a.pause(); faixas.delete(f);
          if (f !== guardada) { f.a.removeAttribute('src'); f.a.load(); }   // a guardada fica parada no ponto
        }
      }
      if (!faixas.size && duck === duckAlvo) { clearInterval(tick); tick = null; }
    }, 30);
  }

  function nova(nome) {
    const a = new Audio(`musicas/prontas/${encodeURIComponent(nome)}.mp3`);
    a.loop = true; a.preload = 'auto'; a.volume = 0;
    const f = { a, p: 0, dir: 1, fo: FADE_OUT, nome };
    faixas.add(f);
    a.play().catch(() => {});   // sem gesto do usuário o navegador bloqueia: destrava() tenta de novo
    anima();
    return f;
  }
  function solta(f, seg = FADE_OUT) { if (f) { f.dir = -1; f.fo = seg; anima(); } }

  // nome: id da categoria; null = silêncio; undefined = mantém o que está tocando
  function descarta() {
    const g = guardada; guardada = null;
    if (g && !faixas.has(g)) { g.a.pause(); g.a.removeAttribute('src'); g.a.load(); }
  }
  // nome 'pausa': para a música atual sem perder o ponto (intro)
  function toca(nome) {
    if (nome === undefined) return;
    desejada = nome;
    if (!ligada) return;
    if (nome === 'pausa') {
      if (faixa) { descarta(); guardada = faixa; solta(faixa, 0.8); faixa = null; id = null; }
      return;
    }
    const alvo = nome && TEM.has(nome) ? nome : null;
    if (alvo === id) return;
    solta(faixa);
    if (alvo && guardada && guardada.nome === alvo) {
      const f = guardada; guardada = null;
      f.dir = 1; faixas.add(f); f.a.play().catch(() => {}); anima();
      id = alvo; faixa = f;
      return;
    }
    descarta();
    id = alvo; faixa = alvo ? nova(alvo) : null;
  }
  function abaixa(seg = 0.5) { duckAlvo = ABAIXADO; duckVel = seg; anima(); }
  function volta(seg = 1.6) { duckAlvo = 1; duckVel = seg; anima(); }
  // leva o volume (0..1 do normal) até `alvo` em `seg` segundos
  function nivel(alvo, seg = 1) { duckAlvo = alvo; duckVel = Math.max(0.01, seg) / Math.max(0.01, Math.abs(alvo - duck)); anima(); }
  // devolve true se havia música esperando o navegador liberar o som
  function destrava() {
    let liberou = false;
    for (const f of faixas) if (f.dir > 0 && f.a.paused) { f.a.play().catch(() => {}); liberou = true; }
    return liberou;
  }
  function alterna() {
    ligada = !ligada;
    if (ligada) { const d = desejada; desejada = null; toca(d); }
    else { solta(faixa, 1.2); faixa = null; id = null; descarta(); }
    return ligada;
  }
  return { toca, abaixa, volta, nivel, destrava, alterna, get ligada() { return ligada; } };
})();

// qual música cada slide pede
function musicaDe(s) {
  if (['abertura', 'cerimonia'].includes(s.tipo)) return 'cerimonia';   // Zuar e Beber — Henrique & Diego
  if (s.tipo === 'intro') return 'pausa';
  if (s.tipo === 'indice') return null;   // pausa no vídeo e volta do mesmo ponto no "Bem-vindos ao BBKS"
  if (s.tipo === 'fim') return 'fim';   // Farra, Pinga e Foguete — Bruno & Barretto
  if ('musica' in s) return s.musica;   // o slide escolhe (Babaca de Ouro: música da pessoa)
  // Feliz & Triste são anunciados juntos: uma faixa só (Happy emendado no SAD!) do título ao 1º lugar
  if (s.c && (s.c.id === 'feliz' || s.c.id === 'triste')) return 'feliz-triste';
  return s.c ? s.c.id : undefined;
}

/* ---------------- navegação ---------------- */
let atual = -1, elAtual = null, timers = [], paraRufar = () => {};
const espera = (ms, fn) => timers.push(setTimeout(fn, ms));
function limpaTimers() { timers.forEach(clearTimeout); timers = []; paraRufar(); paraRufar = () => {}; }

function precarrega(i) {
  for (let k = i + 1; k <= i + 4 && k < slides.length; k++) {
    const s = slides[k];
    const inds = s.tipo === 'indicados' ? s.c.indicados : s.tipo === 'revela' ? s.g.quem : [];
    for (const ind of inds) for (const f of ind.fotos) { const im = new Image(); im.src = f; }
  }
}

function flash() { const f = $('#flash'); f.classList.remove('ativo'); void f.offsetWidth; f.classList.add('ativo'); }

// Depois da revelação: bolhas flutuando nos cantos de baixo, uma por voto recebido.
// Tamanho e cor dizem a posição em que a pessoa votou (1º ouro grande, 2º prata, 3º bronze pequeno).
const VAGAS = [[115, 922], [255, 932], [395, 920], [535, 932], [675, 922], [110, 784]];
// slides centralizados (1º lugar): as bolhas sobem pelos cantos e deixam o meio livre
const VAGAS_CENTRO = [[115, 922], [255, 932], [395, 920], [118, 786], [258, 796], [120, 650]];
const TAM_BOLHA = { 1: 150, 2: 112, 3: 84 };
function bolhas(el, s) {
  if (!s.g || s.tipo !== 'revela' || !el.isConnected || el.querySelector('.bolhas')) return;
  const votos = s.g.quem.flatMap((i) => i.votos || []).sort((a, b) => a[1] - b[1]);
  if (!votos.length) return;
  const html = votos.map(([quem, r], k) => {
    const V = el.classList.contains('centro') ? VAGAS_CENTRO : VAGAS;
    const [x0, y] = V[Math.min(V.length - 1, k >> 1)], x = k % 2 ? 1920 - x0 : x0;
    return `<div class="bolha r${r}" style="left:${x}px;top:${y}px;--t:${TAM_BOLHA[r]}px;--d:${(k * 0.11).toFixed(2)}s;--f:${(2.8 + Math.random() * 1.8).toFixed(2)}s;--a:${(Math.random() * -3).toFixed(2)}s">
      ${fotoPessoa(quem)}<span>${esc(quem)}</span></div>`;
  }).join('');
  el.insertAdjacentHTML('beforeend', `<div class="bolhas">${html}</div>`);
}

function perfeito(el, ja = false) {
  if (!el.isConnected || el.querySelector('.perfeito')) return;
  const estrelas = Array.from({ length: 14 }, (_, k) => {
    const a = (k / 14) * Math.PI * 2;
    return `<i style="--x:${(Math.cos(a) * (260 + Math.random() * 120)).toFixed(0)}px;--y:${(Math.sin(a) * (70 + Math.random() * 50)).toFixed(0)}px;--r:${(Math.random() * 360).toFixed(0)}deg">✦</i>`;
  }).join('');
  // logo abaixo dos pontos do vencedor
  const ancora = el.querySelector('.revelado .oculto .valor') || el.querySelector('.valor');
  const html = `<div class="perfeito${ja ? ' ja' : ''}"><div class="pf-estrelas">${estrelas}</div>
    <div class="pf-faixa"><span class="pf-k">33 de 33 pontos</span><b>Perfect Score</b></div></div>`;
  if (ancora) ancora.insertAdjacentHTML('afterend', html); else el.insertAdjacentHTML('beforeend', html);
  if (!ja) { flash(); som.prato(1.2); som.sino && som.sino(0.15); }
}

function revelar(el, s, imediato = false) {
  if (el.classList.contains('revelado')) return;
  paraRufar(); paraRufar = () => {};
  el.classList.add('revelado');
  if (imediato) bolhas(el, s); else espera(1100, () => bolhas(el, s));
  // pontuação máxima (33 = todos os 11 votaram em 1º)
  if (s.tipo === 'revela' && s.c.tipo !== 'extra' && s.g.quem.some((i) => i.pts === 33)) {
    if (imediato) perfeito(el, true); else espera(1700, () => perfeito(el));
  }
  if (imediato) { el.classList.add('completo'); s.tema?.aoRevelar?.(el, s, true); return; }
  if (s.tema && s.tema.aoRevelar) { s.tema.aoRevelar(el, s, false); return; }
  efeitosRevelacao(el, s);
}

function efeitosRevelacao(el, s, { confete: tipoConfete } = {}) {
  flash();
  const p = s.g.pos;
  som.prato(p === 1 ? 1.4 : 0.8);
  if (p === 1) {
    som.fanfarra();
    confete.lanca('chuva', tipoConfete || 'ouro');
    espera(300, () => confete.lanca('explosao', tipoConfete || 'ouro'));
    espera(PODIO_MS, () => el.classList.add('completo'));
  } else confete.lanca('explosao', tipoConfete || METAL[p]);
}

// suspense padrão: rufar e revelação automática
function suspense(el, s, ms = SUSPENSE_MS, fim = () => revelar(el, s)) {
  espera(450, () => { paraRufar = som.rufar(ms / 1000 - 0.45); });
  espera(ms, fim);
}

// toca: veio do menu ou do modo admin — o slide roda como se tivesse chegado avançando (com animação)
function vai(i, { pular = false, toca = false } = {}) {
  if (i < 0 || i >= slides.length || (i === atual && !toca)) return;
  const frente = toca || i > atual;
  limpaTimers();
  confete.limpa();
  if (elAtual) {
    const velho = elAtual;
    velho.classList.remove('entra'); velho.classList.add('sai');
    velho.querySelectorAll('video').forEach((v) => v.pause());
    setTimeout(() => velho.remove(), 700);
  }
  atual = i;
  const s = slides[i];
  const el = monta(s);
  elAtual = el;
  $('#slides').appendChild(el);
  void el.offsetWidth;
  requestAnimationFrame(() => el.classList.add('entra'));

  document.body.classList.toggle('na-abertura', ['abertura', 'fim', 'cerimonia', 'indice'].includes(s.tipo));
  document.body.classList.toggle('no-indice', s.tipo === 'indice');
  if (s.tipo === 'indice') giroManual = null;
  atualizaGiro();
  if (s.tipo === 'resto') encaixaResto(el);
  document.body.classList.toggle('foco', s.tipo.startsWith('revela'));
  document.body.classList.toggle('na-intro', s.tipo === 'intro');
  const classe = s.classe || (s.tema && s.tema.classe) || '';
  if (document.body.dataset.tema !== classe) {
    for (const k of [...document.body.classList]) if (k.startsWith('tema-')) document.body.classList.remove(k);
    if (classe) document.body.classList.add(...classe.split(' '));
    document.body.dataset.tema = classe;
    $('#enfeite').innerHTML = classe && s.tema && classe === s.tema.classe && s.tema.enfeite ? s.tema.enfeite() : '';
  }
  history.replaceState(null, '', `#${i}`);
  precarrega(i);
  musica.toca(musicaDe(s)); musica.volta(0.8);

  if (s.tipo === 'intro') tocaIntro(el, s);

  const ctx = { frente, pular: !toca && (!frente || pular) };
  admin.marca();
  if (!['imagem', 'resto'].includes(s.tipo) && s.tema && s.tema.entra && s.tema.entra(el, s, ctx)) return;
  if (s.tipo.startsWith('revela')) {
    if (ctx.pular) revelar(el, s, true);
    else suspense(el, s);
  }
}

function tocaIntro(el, s) {
  const v = el.querySelector('video');
  v.volume = VOL_INTRO;
  v.onended = () => { if (slides[atual] === s) vai(atual + 1); };
  v.onerror = () => aviso('Vídeo da intro não encontrado: ' + INTRO);
  v.play().catch(() => aviso('Clique ou aperte uma tecla para tocar a intro'));
}

function avanca() {
  // durante a intro, avançar pula o vídeo (o 1º toque só destrava o som se o navegador bloqueou)
  const s0 = slides[atual];
  if (s0 && s0.tipo === 'intro') {
    const v = elAtual.querySelector('video');
    if (v && v.paused && v.currentTime < 0.5 && !v.ended) { v.play().catch(() => {}); return; }
  }
  const s = slides[atual];
  if (s && !['imagem', 'resto'].includes(s.tipo) && s.tema && s.tema.adianta && s.tema.adianta(elAtual, s)) return;
  // num pódio ainda em suspense, avançar revela na hora
  if (s && s.tipo.startsWith('revela') && !elAtual.classList.contains('revelado')) {
    timers.forEach(clearTimeout); timers = [];
    revelar(elAtual, s);
    return;
  }
  if (s && s.tipo.startsWith('revela') && s.g && s.g.pos === 1 && !elAtual.classList.contains('completo')) {
    elAtual.classList.add('completo');
    return;
  }
  vai(atual + 1);
}

/* ---------------- modo admin: pular para qualquer passo de qualquer categoria ---------------- */
const PASSO = { intro: 'Vídeo', cerimonia: 'Cerimônia', abertura: 'Abertura', fim: 'Encerramento', categoria: 'Título', 'categoria-duplo': 'Título', lista: 'Lista completa', apuracao: 'Apuração', fita: 'Transição secreta', indice: 'Índice' };
function rotuloPasso(s) {
  if (s.passo) return s.passo;
  if (s.tipo === 'resto') return s.c2 || /tema-duplo/.test(s.classe || '') ? `Fora do pódio · ${s.c.id === 'feliz' ? 'feliz' : s.c.id === 'triste' ? 'triste' : s.c.titulo}` : 'Fora do pódio';
  if (s.tipo.startsWith('revela')) return `${s.g ? s.g.pos : s.p}º lugar`;
  if (s.tipo === 'indicados') return /tema-triste/.test(s.classe || '') ? 'Indicados · triste' : /tema-feliz/.test(s.classe || '') ? 'Indicados · feliz' : 'Indicados';
  return PASSO[s.tipo] || s.tipo;
}
const admin = (() => {
  let caixa = null;
  const rotulo = rotuloPasso;
  function monta() {
    const grupos = [];
    slides.forEach((s, i) => { if (s.menu || !grupos.length) grupos.push({ s, itens: [] }); grupos[grupos.length - 1].itens.push(i); });
    caixa = document.createElement('div');
    caixa.id = 'admin'; caixa.hidden = true;
    caixa.innerHTML = `<div class="admin-caixa">
      <div class="admin-topo"><b>Modo admin</b><span class="${DADOS.sorteio ? 'sorteio' : ''}">${DADOS.sorteio ? 'votos sorteados' : 'resultado real'}</span>
        <input type="search" placeholder="buscar categoria…" spellcheck="false"><small>A ou Esc fecha · clicar num passo vai direto para ele, com a animação</small></div>
      <div class="admin-lista">${grupos.map((g) => {
        const nome = g.s.rotulo || (g.s.c ? g.s.c.titulo : '');
        return `<div class="admin-cat" data-busca="${esc(nome.toLowerCase())}">
          <div class="admin-nome"><small>${esc(g.s.c ? g.s.c.kicker.replace(/ de \d+$/, '') : '')}</small>${esc(nome)}</div>
          <div class="admin-passos">${g.itens.map((i) => `<button data-i="${i}">${esc(rotulo(slides[i]))}</button>`).join('')}</div></div>`;
      }).join('')}</div></div>`;
    document.body.appendChild(caixa);
    caixa.onclick = (e) => {
      const b = e.target.closest('button[data-i]');
      if (b) { fecha(); vai(+b.dataset.i, { toca: true }); }
      else if (e.target === caixa) fecha();
    };
    const busca = caixa.querySelector('input');
    busca.oninput = () => {
      const q = busca.value.trim().toLowerCase();
      caixa.querySelectorAll('.admin-cat').forEach((c) => { c.hidden = q && !c.dataset.busca.includes(q); });
    };
    busca.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') fecha();
      if (e.key === 'Enter') caixa.querySelector('.admin-cat:not([hidden]) button')?.click();
    };
  }
  function marca() {
    if (!caixa) return;
    caixa.querySelectorAll('button.atual').forEach((b) => b.classList.remove('atual'));
    caixa.querySelector(`button[data-i="${atual}"]`)?.classList.add('atual');
  }
  function fecha() { if (caixa) caixa.hidden = true; }
  function abre() {
    menu.hidden = true; ajuda.hidden = true;
    caixa.hidden = false; marca();
    const b = caixa.querySelector('button.atual');
    b?.closest('.admin-cat').scrollIntoView({ block: 'center' });
    const busca = caixa.querySelector('input'); busca.value = ''; busca.oninput(); busca.focus();
  }
  return { monta, marca, fecha, abre, aberto: () => caixa && !caixa.hidden, alterna: () => (caixa.hidden ? abre() : fecha()) };
})();

/* ---------------- menu, teclas, cursor ---------------- */
const menu = $('#menu'), ajuda = $('#ajuda');
function montaMenu() {
  $('#menu-lista').innerHTML = slides.map((s, i) => {
    if (!s.menu) return '';
    const n = s.c ? s.c.kicker.replace(/^Categoria (\d+) de \d+$/, '$1') : '✦';
    return `<li data-i="${i}"><small>${esc(n.length > 3 ? '★' : n)}</small>${esc(s.rotulo || s.c.titulo)}</li>`;
  }).join('');
}
$('#menu-lista').onclick = (e) => {
  const li = e.target.closest('li'); if (!li) return;
  menu.hidden = true; vai(+li.dataset.i, { toca: true });
};
function abreMenu() {
  menu.hidden = !menu.hidden; ajuda.hidden = true; admin.fecha();
  if (!menu.hidden) {
    let cat = atual; while (cat > 0 && !slides[cat].menu) cat--;
    menu.querySelectorAll('li').forEach((li) => li.classList.toggle('atual', +li.dataset.i === cat));
    menu.querySelector('li.atual')?.scrollIntoView({ block: 'center' });
  }
}

let avisoT;
function aviso(txt) { const a = $('#aviso'); a.textContent = txt; a.classList.add('ver'); clearTimeout(avisoT); avisoT = setTimeout(() => a.classList.remove('ver'), 1600); }

addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  som.ativa();
  const liberou = musica.destrava();
  const k = e.key;
  if (k === 'Escape') { menu.hidden = true; ajuda.hidden = true; admin.fecha(); return; }
  if (k === 'a' || k === 'A') return admin.alterna();
  if (admin.aberto()) return;
  if (k === 'm' || k === 'M') return abreMenu();
  if (ARQUIVO && (k === 'i' || k === 'I')) { menu.hidden = true; ajuda.hidden = true; return vai(0, { toca: true }); }
  if (k === 'h' || k === 'H' || k === '?') { ajuda.hidden = !ajuda.hidden; menu.hidden = true; admin.fecha(); return; }
  if (!menu.hidden || !ajuda.hidden) return;
  if (['ArrowRight', ' ', 'PageDown', 'Enter', 'ArrowDown'].includes(k)) { e.preventDefault(); if (!segura(liberou)) avanca(); }
  else if (['ArrowLeft', 'PageUp', 'Backspace', 'ArrowUp'].includes(k)) { e.preventDefault(); vai(atual - 1); }
  else if (k === 'Home') vai(0);
  else if (k === 'End') vai(slides.length - 1, { pular: true });
  else if (k === 'f' || k === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  else if (k === 's' || k === 'S') aviso(som.alterna() ? 'Efeitos ligados' : 'Efeitos desligados');
  else if (k === 'n' || k === 'N') aviso(musica.alterna() ? 'Música ligada' : 'Música desligada');
  else if (k === 'b' || k === 'B' || k === '.') document.body.classList.toggle('preto');
});
const toque = matchMedia('(hover: none), (pointer: coarse)');
let deslizou = false;
$('#tela').addEventListener('click', (e) => {
  som.ativa(); const liberou = musica.destrava();
  if (deslizou) { deslizou = false; return; }
  if (!menu.hidden || !ajuda.hidden || admin.aberto()) return;
  // no celular: tocar no terço esquerdo volta (girado: no terço de cima)
  if (toque.matches && (girado() ? e.clientY < innerHeight * 0.3 : e.clientX < innerWidth * 0.3)) return vai(atual - 1);
  if (!segura(liberou)) avanca();
});
let toqueIni = null;
$('#tela').addEventListener('touchstart', (e) => { const t = e.touches[0]; toqueIni = e.touches.length === 1 ? [t.clientX, t.clientY] : null; }, { passive: true });
$('#tela').addEventListener('touchend', (e) => {
  if (!toqueIni) return;
  const t = e.changedTouches[0];
  let dx = t.clientX - toqueIni[0], dy = t.clientY - toqueIni[1];
  if (girado()) [dx, dy] = [dy, -dx];
  toqueIni = null;
  if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  deslizou = true; setTimeout(() => { deslizou = false; }, 400);
  if (!menu.hidden || !ajuda.hidden || admin.aberto()) return;
  if (dx < 0) avanca(); else vai(atual - 1);
}, { passive: true });
// no slide 1, se o navegador tinha bloqueado o som, o 1º toque só liga a música (não pula para a intro)
function segura(liberou) {
  if (!liberou || slides[atual]?.tipo !== 'abertura') return false;
  aviso('Música ligada · avance de novo para a intro');
  return true;
}
$('#tela').addEventListener('contextmenu', (e) => { e.preventDefault(); vai(atual - 1); });

let cursorT;
addEventListener('mousemove', () => {
  document.body.classList.remove('esconde-cursor');
  clearTimeout(cursorT); cursorT = setTimeout(() => document.body.classList.add('esconde-cursor'), 1800);
});

/* peças para os temas */
window.BBK = {
  $, esc, DADOS, LUGAR, ORDINAL, METAL, SUSPENSE_MS, arco, cartao, subtitulo, tamanhoNome, louros, larguraIndicados,
  som, musica, aviso, confete, espera, flash, limpaTimers, slides, avanca, vai, revelar, efeitosRevelacao, suspense, montaRevela, monta,
  pararRufar: () => { paraRufar(); paraRufar = () => {}; }, setRufar: (f) => { paraRufar = f; },
  revelado: (el) => el.classList.contains('revelado'),
};

// os temas são carregados depois deste arquivo; a lista só é montada quando todos estão registrados
addEventListener('DOMContentLoaded', () => {
  montaLista();
  if (ARQUIVO) {
    document.body.classList.add('arquivo');
    const b = document.createElement('button');
    b.id = 'voltar-indice'; b.title = 'Voltar ao índice (I)'; b.innerHTML = '⌂ <span>Índice</span>';
    b.addEventListener('click', (e) => { e.stopPropagation(); som.ativa(); musica.destrava(); vai(0, { toca: true }); });
    palco.appendChild(b);
    const ctl = document.createElement('div');
    ctl.id = 'controles';
    ctl.innerHTML = `<button data-a="volta" aria-label="Voltar">‹</button><button data-a="indice" aria-label="Índice">⌂</button>`
      + `<button data-a="avanca" aria-label="Avançar">›</button>`
      + (document.fullscreenEnabled ? `<button data-a="cheia" aria-label="Tela cheia">⛶</button>` : '')
      + `<button data-a="gira" aria-label="Girar a tela">⟳</button>`;
    ctl.addEventListener('click', (e) => {
      e.stopPropagation();
      som.ativa(); musica.destrava();
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'volta') vai(atual - 1);
      else if (a === 'avanca') avanca();
      else if (a === 'indice') vai(0, { toca: true });
      else if (a === 'cheia') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
      else if (a === 'gira') { giroManual = !girado(); atualizaGiro(); }
    });
    document.body.appendChild(ctl);
    const gire = document.createElement('div');
    gire.id = 'gire'; gire.innerHTML = '<b>⟳</b> Gire o celular para ver em tela cheia';
    document.body.appendChild(gire);
    // deitou o celular de verdade: desfaz o giro manual
    matchMedia('(orientation: portrait)').addEventListener('change', () => { giroManual = null; atualizaGiro(); });
  }
  montaMenu();
  admin.monta();
  if (DADOS.sorteio) {
    document.body.classList.add('modo-sorteio');
    setTimeout(() => alert('VOTOS SORTEADOS: esta apresentação NÃO mostra o resultado real.\n\n'
      + `Ficam de fora: ${DADOS.fora.join(' e ')} (as animações delas dependem de quem ganhou).\n\n`
      + 'Cada vez que o node gerar.mjs roda, os votos são sorteados de novo.'), 400);
  }
  if (/estatico/.test(location.search)) document.body.classList.add('estatico');
  const inicio = parseInt(location.hash.slice(1), 10);
  // ?suspense abre o slide sem revelar (só para conferir o visual)
  const congela = /suspense/.test(location.search);
  vai(Number.isFinite(inicio) && inicio >= 0 && inicio < slides.length ? inicio : 0, { pular: !congela });
  if (congela) limpaTimers();
  if (/admin/.test(location.search)) setTimeout(() => admin.abre(), DADOS.sorteio ? 600 : 50);
  else if (!(ARQUIVO && atual === 0)) setTimeout(() => aviso(toque.matches ? 'Toque à direita avança · à esquerda volta' : 'H mostra os controles · A modo admin'), 1200);
});
