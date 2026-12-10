/* CENA: Lua × Labubu, uma partida de baralho num bar de jazz.
   Abra no estúdio:  http://localhost:5173/?roteiro=cenas/bar
   Renderize:        node intro/ferramentas/renderizar.mjs --roteiro cenas/bar

   O bar é original, inspirado no clima das imagens de referência (tijolo,
   balcão de madeira, garrafas, varal de luzes, piso xadrez, vela na mesa,
   palco com cortina), desenhado no mesmo traço das caricaturas.
   Com Marina e Cahara na mesa e Daan atrás do balcão (Fear & Hunger).

   Roteiro (92 BPM, 1 compasso = 2,6 s):
     C0–C2  abre do preto no letreiro neon e desce até a mesa
     C2–C4  cartas distribuídas, uma para cada, alternando
     C4–C5  Lua joga uma dama, Labubu responde com um rei
     C5–C6  Lua bate um ás na mesa. Labubu fica bravo
     C6–C8  placar e câmera chegando perto                                */
import { W, H, COR, FONTE } from '../motor/palco.js';
import { sorteio, ruido } from '../motor/tempo.js';
import { figurante, braco, relogio, OBJ } from './kit.js';

export const config = { bpm: 92, fps: 30, duracao: 21 };

const TINTA = COR.tinta;

export default function roteiro(ctx) {
  const { som } = ctx;
  som.trilha([{ tipo: 'jazz', compassos: 8 }]);
  som.efeito('murmurio', 0, { dur: config.duracao, vol: 0.9 });
  montaBar(ctx, 0);
}

/** monta a cena a partir do compasso c0; devolve a cena e o tempo em que termina */
export function montaBar(ctx, c0 = 0) {
  const { palco, linha, som, C } = ctx;
  const b = 60 / linha.bpm;
  const T = (c, bat = 0) => C(c0 + c, bat);
  const cena = palco.cena();
  cena.poe(T(0), { o: 1 });

  const { neon, lamps } = fundoBar(palco, cena);
  convidadosBar(palco, cena, 'fundo');
  balcaoBar(palco, cena);
  cadeirasBar(palco, cena);
  const lua = palco.personagem('lua', cena, { x: 742, y: 478, s: 0.82 }, { cenario: false, moldura: null, faixa: false });
  const labubu = palco.personagem('labubu', cena, { x: 1178, y: 478, s: 0.82 }, { cenario: false, moldura: null, faixa: false });
  lua.onda('y', 3, 4 * b, { fase: 0 });
  labubu.onda('y', 3, 4 * b, { fase: 2 });
  convidadosBar(palco, cena, 'mesa');
  const chama = mesaBar(palco, cena);

  /* ---------- baralho ---------- */
  const NAIPE = {
    copas: '<path d="M0,10 C-18,-6 -10,-22 0,-11 C10,-22 18,-6 0,10 Z" fill="#c81d25"/>',
    espadas: '<path d="M0,-12 C-18,4 -10,18 0,8 C10,18 18,4 0,-12 Z M0,6 L-6,18 L6,18 Z" fill="#1d1a18"/>',
  };
  const carta = (valor, naipe, x, y, rot) => {
    const c = palco.grupo(cena, { x, y, r: rot, s: 1.3, sy: 0.55, o: 0 }, { filtro: 'boil' });
    c.el.innerHTML = `<g stroke="${TINTA}" stroke-width="3">
      <g class="verso"><rect x="-42" y="-59" width="84" height="118" rx="10" fill="#f6f1e4"/>
        <rect x="-34" y="-51" width="68" height="102" rx="6" fill="#b3262e"/>
        <path d="M-34,-17 L0,-51 L34,-17 M-34,17 L0,51 L34,17 M-34,-51 L34,51 M34,-51 L-34,51" stroke="#e59a8f" stroke-width="2" fill="none"/></g>
      <g class="frente" display="none"><rect x="-42" y="-59" width="84" height="118" rx="10" fill="#fbfaf6"/>
        <text x="-24" y="-28" text-anchor="middle" font-family="${FONTE}" font-size="30" fill="${naipe === 'copas' ? '#c81d25' : TINTA}" stroke="none">${valor}</text>
        <g transform="translate(4 10) scale(1.9)" stroke-width="1.5">${NAIPE[naipe]}</g></g></g>`;
    const verso = c.el.querySelector('.verso'), frente = c.el.querySelector('.frente');
    c.face = null; // tempo em que vira para cima
    const base = c.aplicaExtra;
    c.aplicaExtra = (e, t) => {
      const cima = c.face !== null && t >= c.face;
      verso.setAttribute('display', cima ? 'none' : 'inline'); frente.setAttribute('display', cima ? 'inline' : 'none');
      if (base) base(e, t);
    };
    /** vira em t (encolhe na horizontal e volta mostrando a frente) */
    c.vira = (t, comSom = true) => {
      c.vai(t, 0.09, { sx: 0 }, 'entra').vai(t + 0.09, 0.11, { sx: 1 }, 'sai');
      c.face = t + 0.09;
      if (comSom) som.efeito('virar', t);
      return c;
    };
    return c;
  };
  // monte no centro
  const monte = [0, 1, 2, 3].map((k) => carta('', 'espadas', 960 + k * 1.5, 862 - k * 2.5, -4));
  monte.forEach((c) => c.poe(T(0), { o: 1 }));

  // distribui 5 para cada, alternando (Lua primeiro)
  const mao = { lua: [], labubu: [] };
  for (let k = 0; k < 10; k++) {
    const quem = k % 2 ? 'labubu' : 'lua', n = mao[quem].length;
    const xf = (quem === 'lua' ? 742 : 1178) + (quem === 'lua' ? -1 : 1) * n * 10, yf = 876 - n * 3;
    const c = carta('', 'espadas', 960, 860, -4);
    const t = T(2, k * 0.5);
    c.poe(t, { o: 1 }).vai(t, 0.3, { x: xf, y: yf, r: (quem === 'lua' ? -12 : 12) + (n - 2) * 3 }, 'sai');
    som.efeito('carta', t, { vol: 0.8 });
    mao[quem].push(c);
  }

  // jogadas: dama de espadas (Lua), rei de copas (Labubu), ás de espadas batido (Lua)
  const joga = (quem, valor, naipe, t, x, y, r) => {
    const velha = mao[quem].pop();
    velha.poe(t, { o: 0 });
    const c = carta(valor, naipe, velha.base.x, velha.base.y, 0);
    c.poe(t, { o: 1, x: (quem === 'lua' ? 742 : 1178) + (quem === 'lua' ? -1 : 1) * mao[quem].length * 10, y: 876 - mao[quem].length * 3 });
    c.vai(t, 0.35, { x, y, r }, 'sai');
    som.efeito('carta', t);
    return c;
  };
  joga('lua', 'Q', 'espadas', T(4), 860, 812, -10).vira(T(4) + 0.4);
  const rei = joga('labubu', 'K', 'copas', T(4, 2), 1062, 808, 8).vira(T(4, 2) + 0.4);
  labubu.figura.amassa(T(4, 2) + 0.6, 0.06, 0.4);

  // o ás: sobe, vira no ar e bate no centro
  const tBate = T(5, 2);
  const as = mao.lua.pop();
  as.poe(T(5, 1), { o: 0 });
  const asV = carta('A', 'espadas', 0, 0, 0);
  asV.poe(T(5, 1), { o: 1, x: 742 - mao.lua.length * 10, y: 876 - mao.lua.length * 3, r: -12 })
    .vai(T(5, 1), tBate - T(5, 1) - 0.18, { x: 900, y: 620, r: -20, s: 1.9 }, 'sai')
    .vai(tBate - 0.18, 0.18, { x: 962, y: 800, r: 3, s: 1.3 }, 'entra');
  asV.vira(tBate - 0.36, false);
  som.efeito('chicote', T(5, 1), { vol: 0.4, dur: 0.4, tom: 1.4 });
  som.efeito('impacto', tBate, { vol: 0.55 });
  palco.tremor(tBate, 12, 0.45);
  rei.vai(tBate, 0.25, { x: 1100, r: 16 }, 'sai'); // o rei é empurrado pelo baque
  lua.figura.amassa(tBate + 0.15, 0.1, 0.5);
  som.efeito('sino', tBate + 0.12, { nota: 91, vol: 0.5 });

  // brilhos em volta da Lua
  const estrela = (x, y, tam, t) => {
    const e = palco.forma(cena, `<path d="M0,${-tam} Q${tam * 0.18},${-tam * 0.18} ${tam},0 Q${tam * 0.18},${tam * 0.18} 0,${tam} Q${-tam * 0.18},${tam * 0.18} ${-tam},0 Q${-tam * 0.18},${-tam * 0.18} 0,${-tam} Z" fill="${COR.amarelo}"/>`, { x, y, o: 0 });
    e.estala(t, 0.4).vai(t, 3, { r: 90 }, 'linear').onda('s', 0.12, 0.6, { de: t + 0.4 });
    return e;
  };
  estrela(560, 330, 34, tBate + 0.1); estrela(930, 260, 26, tBate + 0.22); estrela(580, 520, 22, tBate + 0.34);
  som.efeito('pop', tBate + 0.22, { tom: 1.6, vol: 0.4 });

  // Labubu bravo: veia de raiva, tremedeira e nuvem de rabisco
  const tBravo = tBate + 0.45;
  const veia = palco.forma(cena, `<g stroke="#d62828" stroke-width="9" fill="none" stroke-linecap="round">
    <path d="M-28,-8 Q-10,-10 -8,-28"/><path d="M8,-28 Q10,-10 28,-8"/><path d="M28,8 Q10,10 8,28"/><path d="M-8,28 Q-10,10 -28,8"/></g>`, { x: 1338, y: 300, o: 0 });
  veia.estala(tBravo, 0.3).onda('s', 0.14, 0.35, { de: tBravo + 0.3 });
  labubu.onda('x', 5, 0.07, { de: tBravo, ate: tBravo + 0.7 });
  som.efeito('trombone', tBravo + 0.1, { vol: 0.7 });
  const nuvem = palco.forma(cena, `<path d="M-90,10 C-110,-30 -60,-60 -30,-40 C-20,-80 40,-80 50,-40 C90,-60 120,-10 90,15 C110,50 50,60 30,40 C10,70 -50,70 -60,40 C-100,55 -120,30 -90,10 Z" fill="#3a3640"/>
    <path d="M-50,0 c10,-20 30,10 40,-10 c10,-20 30,10 40,-10" fill="none" stroke="#8a8794" stroke-width="5"/>`, { x: 1178, y: 192, o: 0 }, { ancora: [0, 0] });
  nuvem.estala(tBravo + 0.5, 0.5).onda('r', 4, 1.6, { de: tBravo + 1 }).onda('y', 5, 2.2, { de: tBravo + 1 });

  luzBar(palco, cena, [neon, lamps, chama]);

  /* ---------- placar ---------- */
  const placar = palco.faixa('LUA 1 × 0 LABUBU', cena, { x: W / 2, y: 1000, o: 0 }, { tam: 66, cor: COR.laranja, giro: -2 });
  placar.estala(T(6, 2), 0.45);
  som.efeito('pop', T(6, 2), { tom: 1.1 });

  /* ---------- câmera e entrada do preto ---------- */
  linha.marca(T(0), 'Bar');
  linha.marca(T(2), 'Cartas');
  linha.marca(T(4), 'Jogadas');
  linha.marca(T(5, 1), 'Ás');
  linha.marca(T(6), 'Placar');
  palco.camera.poe(T(0), { x: 480, y: 330, z: 1.7, r: -2 })
    .vai(T(0, 1), T(2) - T(0, 1), { x: W / 2, y: H / 2 + 40, z: 1, r: 0 }, 'suave')
    .vai(T(5, 1), 2 * b, { x: 980, y: 600, z: 1.12 }, 'suave')
    .vai(T(6), 8 * b, { x: W / 2, y: H / 2 + 40, z: 1.04 }, 'suave');
  const preto = palco.grupo('transicao', { o: 1 }, { conteudo: `<rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="#000"/>` });
  preto.poe(T(0), { o: 1 }).vai(T(0), 1.4, { o: 0 }, 'linear');
  preto.vai(T(8) - 0.8, 0.8, { o: 1 }, 'linear');
  return { cena, fim: T(8) };
}

/** parede, palco, letreiro, prateleiras, piso e varal de luzes */
export function fundoBar(palco, cena) {
  const r = sorteio(77);
  /* ---------- fundo: teto, parede de tijolo, lambris, palco ---------- */
  palco.grupo(cena, {}, { filtro: 'boil', conteudo: `
    <defs>
      <pattern id="barTijolo" width="84" height="44" patternUnits="userSpaceOnUse">
        <rect width="84" height="44" fill="#4e2117"/>
        <rect x="2" y="2" width="78" height="18" rx="2" fill="#8d3c2b"/><rect x="-40" y="24" width="78" height="18" rx="2" fill="#7f3426"/><rect x="44" y="24" width="78" height="18" rx="2" fill="#93432f"/>
        <path d="M8,8 h18 M52,32 h14" stroke="#a8573f" stroke-width="2" opacity=".6"/>
      </pattern>
      <linearGradient id="barSombraTeto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140805" stop-opacity=".85"/><stop offset=".45" stop-color="#140805" stop-opacity="0"/></linearGradient>
      <linearGradient id="barCortina" x1="0" y1="0" x2="1" y2="0">
        ${Array.from({ length: 12 }, (_, i) => `<stop offset="${i / 11}" stop-color="${i % 2 ? '#7d1414' : '#a51f1c'}"/>`).join('')}
      </linearGradient>
    </defs>
    <g stroke="${TINTA}" stroke-width="4" stroke-linejoin="round">
      <rect x="-200" y="-200" width="${W + 400}" height="340" fill="#2e160e"/>
      <rect x="-200" y="96" width="${W + 400}" height="34" fill="#22100a"/>
      <rect x="-200" y="128" width="1490" height="530" fill="url(#barTijolo)"/>
      <rect x="1290" y="128" width="900" height="530" fill="#5a2a1c"/>
      ${[1320, 1420].map((x) => `<rect x="${x}" y="300" width="80" height="300" rx="4" fill="#4a2016"/>`).join('')}
      <path d="M1290,128 V660" stroke-width="6"/>
      <!-- palco com cortina e piano -->
      <rect x="1480" y="130" width="700" height="470" fill="url(#barCortina)"/>
      <path d="M1480,130 C1520,300 1500,420 1560,600 M1940,130 C1900,300 1930,420 1880,600" fill="none" stroke="#5c0e0e" stroke-width="10"/>
      <path d="M1470,580 L2180,580 L2180,664 L1470,664 Z" fill="#6b3a22"/>
      <path d="M1470,580 L2180,580" stroke="#a8693e" stroke-width="6"/>
      <g transform="translate(1560 380)">
        <rect x="0" y="-30" width="240" height="150" rx="6" fill="#3a2015"/><rect x="18" y="-12" width="90" height="70" rx="4" fill="#4a2a1c"/><rect x="132" y="-12" width="90" height="70" rx="4" fill="#4a2a1c"/>
        <rect x="-10" y="112" width="260" height="20" fill="#2b1811"/>
        <rect x="0" y="130" width="240" height="22" fill="#f3ead6"/>
        <path d="M22,130 v13 M44,130 v13 M78,130 v13 M100,130 v13 M122,130 v13 M156,130 v13 M178,130 v13 M212,130 v13" stroke-width="6"/>
        <rect x="0" y="152" width="240" height="48" fill="#3a2015"/><path d="M10,200 v-10 M230,200 v-10" stroke-width="8"/>
        <path d="M60,-30 l8,-26 l8,26 M66,-56 c-6,-14 6,-18 2,-26" fill="#efe3c6" stroke-width="3"/>
      </g>
      <path d="M1880,580 L1872,380 M1872,380 l-14,-20" fill="none" stroke-width="5"/><ellipse cx="1856" cy="356" rx="10" ry="14" fill="#555"/>
      <rect x="-200" y="128" width="${W + 400}" height="530" fill="url(#barSombraTeto)" stroke="none"/>
      <rect x="-200" y="634" width="1490" height="22" fill="#26120b"/>
    </g>` });

  /* ---------- letreiro neon "BBKS" ---------- */
  const neon = palco.grupo(cena, {}, { conteudo: `
    <defs><filter id="barBrilho" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <g filter="url(#barBrilho)" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(-50 -40)">
      <text x="250" y="300" text-anchor="middle" font-family="${FONTE}" font-size="150" stroke="#6f80ff" stroke-width="10">BBKS</text>
      <text x="250" y="300" text-anchor="middle" font-family="${FONTE}" font-size="150" stroke="#f2f4ff" stroke-width="4">BBKS</text>
      <path d="M95,350 l50,0 l-25,32 z M120,382 v40 M102,422 h36" stroke="#ff5fb8" stroke-width="5"/>
      <path d="M170,340 C230,330 300,350 380,336" stroke="#ff5fb8" stroke-width="5"/>
    </g>` });
  // pisca de vez em quando, como neon velho
  neon.aplicaExtra = (e, t) => {
    const falha = ruido(t * 2.3, 4) > 0.82 ? 0.35 : 1;
    neon.set('opacity', String(Math.round((0.9 + ruido(t * 6, 1) * 0.08) * falha * 100) / 100));
  };

  /* ---------- prateleiras com garrafas, quadros, balcão ---------- */
  const garrafas = [];
  const cores = ['#8a5620', '#2f5a36', '#9fb7ac', '#5b2a4a', '#b8822e', '#3b4f6b'];
  for (const [y, x0, x1] of [[262, 400, 1120], [372, 400, 1120]]) {
    for (let x = x0 + 12; x < x1 - 20; x += 30 + r() * 14) {
      const h = 58 + r() * 40, w = 20 + r() * 10, c = cores[Math.floor(r() * cores.length)];
      garrafas.push(`<g transform="translate(${x.toFixed(0)} ${y})">
        <path d="M${-w / 2},0 L${-w / 2},${-h * 0.62} Q${-w / 2},${-h * 0.72} -4,${-h * 0.78} L-4,${-h} L4,${-h} L4,${-h * 0.78} Q${w / 2},${-h * 0.72} ${w / 2},${-h * 0.62} L${w / 2},0 Z" fill="${c}"/>
        <rect x="${-w / 2 + 3}" y="${-h * 0.45}" width="${w - 6}" height="${h * 0.2}" fill="#efe3c6" stroke="none" opacity=".85"/>
        <path d="M${-w / 2 + 5},-8 V${-h * 0.58}" stroke="#fff" stroke-width="3" opacity=".35"/></g>`);
    }
  }
  palco.grupo(cena, {}, { filtro: 'boil', conteudo: `<g stroke="${TINTA}" stroke-width="3" stroke-linejoin="round">
    ${garrafas.join('')}
    ${[262, 372].map((y) => `<rect x="380" y="${y}" width="760" height="12" fill="#4a2a18"/><path d="M420,${y + 12} l20,22 M1100,${y + 12} l-20,22" stroke-width="5"/>`).join('')}
    <rect x="40" y="440" width="120" height="96" fill="#c9a35a"/><rect x="52" y="452" width="96" height="72" fill="#e9dcc0"/>
    <path d="M62,470 h60 M62,486 h72 M62,502 h50" stroke-width="2" opacity=".6"/>
  </g>` });

  const relogioBar = relogio(palco, cena, { x: 1385, y: 236 }, { r: 52, aro: '#c9a35a', fundo: '#efe3c6' });

  /* ---------- piso xadrez em perspectiva (losangos) ---------- */
  const HZ = 330, K = 310, X0 = W / 2;
  const proj = (X, Z) => [X0 + (X * K) / Z, HZ + K / Z];
  const s = 0.07, pisos = [];
  // grade a 45°: célula (i, j) com cantos X = (i - j)·s, Z = 1 − (i + j)·s
  for (let soma = -1; soma < 15; soma++) {
    for (let dif = -70; dif <= 70; dif++) {
      if ((soma + dif) % 2 !== 0) continue;
      const i = (soma + dif) / 2, j = (soma - dif) / 2;
      const pts = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([u, v]) => proj((u - v) * s * 2.2, 1 - (u + v) * s + 0.07));
      if (pts.some(([, y]) => y < 0) || pts.every(([x]) => x < -80) || pts.every(([x]) => x > W + 80)) continue;
      if (Math.min(...pts.map((p) => p[1])) > H + 80) continue;
      pisos.push(`<path d="M${pts.map((p) => p.map((v) => v.toFixed(0)).join(',')).join(' L')} Z" fill="${(i + j) % 2 === 0 ? '#c9b07c' : '#3a2f20'}"/>`);
    }
  }
  const piso = palco.grupo(cena, {}, { filtro: 'boil', conteudo: `
    <defs><linearGradient id="barPisoSombra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140805" stop-opacity=".75"/><stop offset=".4" stop-color="#140805" stop-opacity=".15"/></linearGradient></defs>
    <g>${pisos.join('')}</g><rect x="-200" y="652" width="${W + 400}" height="${H}" fill="url(#barPisoSombra)"/>` });
  piso.el.parentNode.insertBefore(piso.el, piso.el.parentNode.firstChild); // piso atrás das paredes

  /* ---------- varal de luzes ---------- */
  const lamp = [];
  const varal = (x0, y0, x1, y1, flecha, n) => {
    let d = '';
    for (let k = 0; k <= n; k++) {
      const p = k / n, x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p + Math.sin(p * Math.PI) * flecha;
      d += (k ? ' L' : 'M') + x.toFixed(0) + ',' + y.toFixed(0);
      if (k && k < n) lamp.push([x, y + 12]);
    }
    return `<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="3"/>`;
  };
  const fios = varal(-40, 70, 1320, 150, 70, 22) + varal(980, 40, 1960, 170, 60, 16);
  const lamps = palco.grupo(cena, {}, { conteudo: `<g filter="url(#boil)">${fios}</g>` });
  const coresLamp = ['#ffd84a', '#ff4fb0', '#34d1b8'];
  const bulbos = lamp.map(([x, y], k) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = `<circle cx="${x}" cy="${y}" r="17" fill="${coresLamp[k % 3]}" opacity=".35" style="mix-blend-mode:screen"/>
      <circle cx="${x}" cy="${y}" r="9" fill="${coresLamp[k % 3]}" stroke="${TINTA}" stroke-width="2.5"/>`;
    lamps.el.appendChild(g);
    return g;
  });
  lamps.aplicaExtra = (e, t) => bulbos.forEach((g, k) => g.setAttribute('opacity', (0.75 + 0.25 * Math.sin(t * 2.1 + k * 1.7)).toFixed(2)));

  return { neon, lamps, relogio: relogioBar };
}

/** frente do balcão (na frente de quem estiver atrás dele) */
export function balcaoBar(palco, cena) {
  palco.grupo(cena, {}, { filtro: 'boil', conteudo: `<g stroke="${TINTA}" stroke-width="3" stroke-linejoin="round">
    <!-- balcão -->
    <path d="M240,456 L1200,456 L1208,486 L232,486 Z" fill="#8a4b2a"/>
    <rect x="248" y="486" width="944" height="166" fill="#5e2f1b"/>
    ${Array.from({ length: 9 }, (_, i) => `<rect x="${268 + i * 104}" y="500" width="58" height="140" rx="22" fill="#4a2414"/><path d="M${280 + i * 104},512 v114" stroke="#7a4426" stroke-width="5"/>`).join('')}
    <path d="M248,628 L1192,628" stroke="#c48a3a" stroke-width="7"/>
  </g>` });
}

/** as duas cadeiras de espaldar alto */
export function cadeirasBar(palco, cena, xs = [742, 1178]) {
  const cadeira = (x) => `<g transform="translate(${x} 0)">
    <path d="M-170,700 L-170,440 C-170,320 170,320 170,440 L170,700" fill="none" stroke="${TINTA}" stroke-width="30" stroke-linecap="round"/>
    <path d="M-170,700 L-170,440 C-170,320 170,320 170,440 L170,700" fill="none" stroke="#6b3a22" stroke-width="20" stroke-linecap="round"/>
    <path d="M-90,690 V400 M0,690 V372 M90,690 V400" stroke="#5a2e1b" stroke-width="14"/></g>`;
  palco.grupo(cena, {}, { filtro: 'boil', conteudo: xs.map(cadeira).join('') });
}

/** mesa de jogo, vela, garrafa e copos; devolve a chama */
export function mesaBar(palco, cena) {
  /* ---------- mesa de jogo ---------- */
  palco.grupo(cena, {}, { filtro: 'boil', conteudo: `<g stroke="${TINTA}" stroke-width="5" stroke-linejoin="round">
    <path d="M920,960 L900,1100 L1020,1100 L1000,960 Z" fill="#3a1d10"/>
    <ellipse cx="960" cy="862" rx="566" ry="140" fill="#4a2414"/>
    <ellipse cx="960" cy="830" rx="566" ry="140" fill="#7a4228"/>
    <ellipse cx="960" cy="826" rx="486" ry="108" fill="#2f6b4a"/>
    <ellipse cx="960" cy="826" rx="486" ry="108" fill="url(#hachTinta)" opacity=".25"/>
    <path d="M520,826 C600,900 1320,900 1400,826" fill="none" stroke="#3f7f5b" stroke-width="6" opacity=".7"/>
  </g>` });

  // vela, garrafa e copos em cima da mesa
  const chama = palco.grupo(cena, { x: 960, y: 704 }, { filtro: 'boil', conteudo: `
    <path d="M0,0 C-14,-16 -8,-40 0,-58 C8,-40 14,-16 0,0 Z" fill="#ffcf4a" stroke="${TINTA}" stroke-width="3"/>
    <path d="M0,-6 C-6,-14 -4,-26 0,-34 C4,-26 6,-14 0,-6 Z" fill="#fff4c2"/>` });
  chama.aplicaExtra = (e, t) => {
    const sx = 1 + ruido(t * 4, 9) * 0.12, sy = 1 + ruido(t * 5, 3) * 0.16;
    chama.set('transform', `translate(960 704) rotate(${(ruido(t * 3, 7) * 6).toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
  };
  palco.grupo(cena, {}, { filtro: 'boil', conteudo: `<g stroke="${TINTA}" stroke-width="4" stroke-linejoin="round">
    <ellipse cx="960" cy="772" rx="46" ry="14" fill="#b8b2a4"/>
    <path d="M944,704 L944,766 Q960,774 976,766 L976,704 Z" fill="#f3ead3"/>
    <path d="M944,704 Q960,712 976,704" fill="none"/><path d="M968,712 v24" stroke="#d8ccb0" stroke-width="5"/>
    <path d="M1384,800 L1384,690 Q1384,668 1402,660 L1402,610 L1420,610 L1420,660 Q1438,668 1438,690 L1438,800 Z" fill="#a8641c"/>
    <rect x="1388" y="704" width="46" height="40" fill="#efe3c6" stroke-width="3"/>
    <path d="M1394,700 V790" stroke="#fff" stroke-width="4" opacity=".35"/>
    <path d="M1300,808 L1306,758 L1350,758 L1356,808 Z" fill="#e9e3d0" opacity=".9"/><path d="M1308,780 L1348,780 L1352,806 L1304,806 Z" fill="#c07a2a" stroke="none" opacity=".85"/>
  </g>` });

  return chama;
}

/** luz: vela, tom quente, escuro nas bordas e poeira. Os emissivos ficam por cima. */
export function luzBar(palco, cena, emissivos) {
  const r = sorteio(78);
  palco.grupo(cena, {}, { conteudo: `
    <defs>
      <radialGradient id="barLuzVela" cx="960" cy="720" r="700" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".55"/><stop offset=".5" stop-color="#ff9a40" stop-opacity=".12"/><stop offset="1" stop-color="#ff9a40" stop-opacity="0"/></radialGradient>
      <radialGradient id="barEscuro" cx="960" cy="700" r="1150" gradientUnits="userSpaceOnUse"><stop offset=".35" stop-color="#160803" stop-opacity="0"/><stop offset="1" stop-color="#160803" stop-opacity=".75"/></radialGradient>
    </defs>
    <rect x="-400" y="-300" width="${W + 800}" height="${H + 600}" fill="#ffb877" opacity=".22" style="mix-blend-mode:multiply"/>
    <rect class="luzVela" x="-400" y="-300" width="${W + 800}" height="${H + 600}" fill="url(#barLuzVela)" style="mix-blend-mode:screen"/>
    <rect x="-400" y="-300" width="${W + 800}" height="${H + 600}" fill="url(#barEscuro)"/>` }).aplicaExtra = function (e, t) {
    this.el.querySelector('.luzVela').setAttribute('opacity', (0.85 + ruido(t * 4, 9) * 0.15).toFixed(2));
  };
  for (const a of emissivos) cena.el.appendChild(a.el); // neon, lâmpadas e chama não escurecem
  const poeira = palco.grupo(cena, {});
  const graos = Array.from({ length: 36 }, () => {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('r', (1.5 + r() * 2.5).toFixed(1)); c.setAttribute('fill', '#ffe3b0'); c.setAttribute('opacity', (0.25 + r() * 0.4).toFixed(2));
    poeira.el.appendChild(c);
    return { c, x: 560 + r() * 800, y: 300 + r() * 500, f: r() * 6, v: 6 + r() * 10 };
  });
  poeira.aplicaExtra = (e, t) => graos.forEach((g) => {
    const y = 300 + ((g.y - 300 - t * g.v) % 500 + 500) % 500;
    g.c.setAttribute('cx', (g.x + Math.sin(t * 0.4 + g.f) * 26).toFixed(1)); g.c.setAttribute('cy', y.toFixed(1));
  });

}

/* ---------- convidados de Prehevil (homenagem a Fear & Hunger, no traço da turma) ----------
   Daan atrás do balcão, de tapa-olho e colete; Marina (cabelo ondulado com
   franja, blusa branca com laço preto) e Cahara (armadura de couro, braços
   de fora, cabelo bagunçado) nas pontas da mesa. */
export function convidadosBar(palco, cena, onde, { hora = null } = {}) {
  const c = `stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"`;
  if (onde === 'fundo') {
    const daan = figurante(palco, cena, { x: 395, y: 330, s: 0.82 }, {
      pele: '#e9c4a6', cabelo: 'curto', corCabelo: '#a9a6a0', roupa: '#f2efe6', expr: 'bravo',
      extra: `<path d="M-120,330 C-120,170 -92,122 -40,108 L-10,230 L-10,330 Z M120,330 C120,170 92,122 40,108 L10,230 L10,330 Z" fill="#33303a" ${c}/>
        <path d="M-14,110 C-34,150 -12,176 0,196 C12,176 34,150 14,110 Z" fill="#e8e0cc" ${c}/><circle cx="-60" cy="270" r="5" fill="#c9a35a"/><circle cx="60" cy="270" r="5" fill="#c9a35a"/>`,
      acima: `<path d="M-66,-30 L66,-40" stroke="${TINTA}" stroke-width="5"/><path d="M8,-14 Q28,-22 46,-14 Q52,10 28,22 Q6,12 8,-14 Z" fill="#1d1a18" ${c}/>
        <path d="M-48,30 q8,6 16,0 M-56,48 q30,26 70,4" fill="none" stroke="#7a6a5a" stroke-width="3" opacity=".6"/>
        <path d="M-40,58 C-30,80 30,80 40,58" fill="none" stroke="#9a948a" stroke-width="10" stroke-linecap="round" opacity=".7"/>`,
    });
    daan.onda('r', 1.5, 3.1);
    // pano e copo: Daan secando um copo sem parar
    const br = braco(palco, daan, { ombro: [-80, 160], l1: 74, l2: 74, larg: 34, manga: '#f2efe6', pele: '#e9c4a6', a1: 20, a2: 120, pose: 'punho', esq: true, tamMao: 0.7, mangaAnte: 0.8,
      objeto: `<g transform="translate(0 -60)"><path d="M-22,-50 L-16,30 L16,30 L22,-50 Z" fill="#e9f3f5" stroke="${TINTA}" stroke-width="4"/><path d="M-30,-10 C-10,-30 20,0 34,-20 L30,24 C10,40 -10,10 -28,30 Z" fill="#efe3c6" stroke="${TINTA}" stroke-width="3"/></g>` });
    br.onda('a2', 14, 0.5);
    return { daan };
  }
  // mesa: Marina à esquerda, Cahara à direita
  const marina = figurante(palco, cena, { x: 470, y: 600, s: 0.9 }, {
    pele: '#f3dccd', cabelo: 'ondulado', corCabelo: '#8a7766', roupa: '#f7f4ee', gola: 'laco', expr: 'neutro', larg: 0.78, base: 250,
    acima: `<path d="M-70,-14 C-66,-80 66,-80 70,-14 L54,-34 L36,-22 L18,-38 L0,-24 L-18,-38 L-36,-22 L-54,-34 Z" fill="#8a7766" ${c}/>`,
  });
  marina.onda('y', 3, 2.3, { fase: 1 });
  braco(palco, marina, { ombro: [70, 160], l1: 110, l2: 100, larg: 36, manga: '#f7f4ee', pele: '#f3dccd', a1: -40, a2: -100, pose: 'punho', tamMao: 0.75, mangaAnte: 0.9, objeto: OBJ.taca('#7a1a2a') });
  const cahara = figurante(palco, cena, { x: 1455, y: 590, s: 0.95 }, {
    pele: '#e2b48e', cabelo: 'curto', corCabelo: '#4a2e1c', roupa: '#6e4a2c', expr: 'sorri', larg: 0.9, base: 250,
    extra: `<path d="M-110,170 L100,320 M-60,120 L-60,330 M60,120 L60,330" stroke="#3a2414" stroke-width="16" fill="none"/>
      <path d="M-126,240 C-150,150 -120,110 -70,104 L-40,150 C-80,160 -100,200 -100,250 Z M126,240 C150,150 120,110 70,104 L40,150 C80,160 100,200 100,250 Z" fill="#8a6038" ${c}/>
      <circle cx="-90" cy="200" r="6" fill="#c9a35a"/><circle cx="90" cy="200" r="6" fill="#c9a35a"/>`,
    acima: `<path d="M-70,-30 l-14,-30 l24,10 l4,-34 l20,24 l14,-36 l14,34 l20,-26 l2,36 l26,-10 l-12,32" fill="#4a2e1c" ${c}/>
      <path d="M-40,-8 L-10,-12" stroke="${TINTA}" stroke-width="3"/><path d="M30,30 l14,20" stroke="#b06a50" stroke-width="4"/>`,
  });
  cahara.onda('y', 4, 1.9, { fase: 2.4 });
  const caneca = `<g transform="translate(0 -46)" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"><path d="M34,-30 C64,-30 64,20 34,20" fill="none" stroke-width="10"/><rect x="-34" y="-54" width="68" height="90" rx="6" fill="#a8641c"/><path d="M-36,-56 C-30,-74 30,-74 36,-56 Z" fill="#f6efdc"/><path d="M-20,-40 V20" stroke="#d9963a" stroke-width="6"/></g>`;
  const bc = braco(palco, cahara, { ombro: [-112, 160], l1: 110, l2: 100, larg: 46, manga: '#e2b48e', pele: '#5a3a24', a1: 40, a2: 100, pose: 'punho', esq: true, tamMao: 0.85, objeto: caneca });
  bc.onda('a2', 6, 1.9, { fase: 2.4 });
  return { marina, cahara };
}
