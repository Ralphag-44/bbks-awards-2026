/* LOCAL 4: Wendel numa missa normal, cantando com o hinário.
   Plano 1 (de trás): a igreja como ela é: fiéis de costas, o padre lá no altar,
   e o Wendel sentado no banco, de costas. A câmera chega nele e VIRA:
   plano 2 (de frente, do altar): o Wendel sentado ali, normal, cantando.
   Hora (2 compassos): o celular vibra, chegam 3 curtidas (Manuzinha, Mônica 🤮,
   Sugar Mommy ❤️), ele arrasta para o lado e vê a hora. */
import { W, COR } from '../../motor/palco.js';
import { sorteio } from '../../motor/tempo.js';
import { braco, figurante, figuranteSVG, multidao, balao, reage, carimbo, insercao, fumaca, OBJ, PELE, ROUPA } from '../kit.js';

const T = COR.tinta;

export default function missa({ palco, som }, { cena, q, ativ: [a0, a1], hora: [h0, h1] }) {
  const b = 0.6, r = sorteio(77);
  const c = `stroke="${T}" stroke-width="5" stroke-linejoin="round"`;
  palco.grupo(q, {}, { conteudo: `<rect x="-2000" y="-800" width="6000" height="3000" fill="#c4b698"/>` }); // fundo da virada
  const A = palco.grupo(q, {}); // de trás, olhando o altar
  const B = palco.grupo(q, { o: 0 }); // de frente, do altar para a porta

  const vitral = (x, y, w, h, id) => {
    const cores = ['#c0392b', '#2e86ab', '#f2c14e', '#3d9970', '#8e44ad', '#e67e22'];
    let v = '';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) v += `<rect x="${x + (i * w) / 4}" y="${y + (j * h) / 6}" width="${w / 4}" height="${h / 6}" fill="${cores[Math.floor(r() * 6)]}" stroke="${T}" stroke-width="3"/>`;
    return `<clipPath id="mv${id}${x}"><path d="M${x},${y + h} V${y + w / 2} A${w / 2},${w / 2} 0 0 1 ${x + w},${y + w / 2} V${y + h} Z"/></clipPath>
      <g clip-path="url(#mv${id}${x})">${v}</g><path d="M${x},${y + h} V${y + w / 2} A${w / 2},${w / 2} 0 0 1 ${x + w},${y + w / 2} V${y + h} Z" fill="none" ${c} stroke-width="8"/>`;
  };
  const pedras = `<rect x="-300" y="-300" width="${W + 600}" height="1700" fill="#cfc2a8"/>
    ${Array.from({ length: 16 }, (_, j) => Array.from({ length: 14 }, (_, i) => `<rect x="${-200 + i * 170 + (j % 2) * 85}" y="${-100 + j * 70}" width="166" height="66" fill="#c4b698" stroke="#b0a284" stroke-width="3"/>`).join('')).join('')}`;
  const fiel = (rr) => ({ expr: rr() < 0.7 ? 'canta' : 'fecha', oculos: rr() < 0.25, cabelo: ['curto', 'coque', 'careca', 'longo', 'ondulado'][Math.floor(rr() * 5)], gola: rr() < 0.3 ? 'gravata' : null, corCabelo: rr() < 0.4 ? '#9a9a9a' : ['#1d1a18', '#3b2a20', '#6b4a2e'][Math.floor(rr() * 3)] });

  /* ================= PLANO 1: de trás ================= */
  palco.grupo(A, {}, { filtro: 'boil', conteudo: `${pedras}
    ${vitral(120, 80, 220, 420, 'a')}${vitral(1580, 80, 220, 420, 'a')}
    <path d="M-300,640 H${W + 300} V1400 H-300 Z" fill="#b5a687" ${c}/>
    <path d="M690,640 V330 A270,270 0 0 1 1230,330 V640 Z" fill="#b5a687" ${c}/>
    <circle cx="960" cy="300" r="120" fill="#f2c14e" ${c}/>
    ${Array.from({ length: 12 }, (_, k) => `<path d="M960,300 L${(960 + Math.cos(k * Math.PI / 6) * 120).toFixed(0)},${(300 + Math.sin(k * Math.PI / 6) * 120).toFixed(0)}" stroke="${T}" stroke-width="4"/>`).join('')}
    <circle cx="960" cy="300" r="40" fill="#c0392b" ${c}/>
    <path d="M940,560 h40 M960,546 v40" stroke="#c9a35a" stroke-width="8"/>
    <path d="M920,640 L1000,640 L1290,1400 L630,1400 Z" fill="#9b2335" ${c}/>
    <path d="M930,640 L660,1400 M990,640 L1260,1400" stroke="#c9a35a" stroke-width="6"/>` });
  palco.grupo(A, {}, { conteudo: `<g style="mix-blend-mode:screen" opacity=".2"><path d="M120,280 L340,280 L760,1100 L360,1100 Z" fill="#ffe7a8"/><path d="M1580,280 L1800,280 L1560,1100 L1160,1100 Z" fill="#ffe7a8"/></g>` });
  // padre no altar, de braços abertos, e os coroinhas
  const padreA = figurante(palco, A, { x: 960, y: 420, s: 0.34 }, { cabelo: 'careca', pele: '#e8c2a8', roupa: '#f6efdc', expr: 'canta', oculos: true, bracos: 'cima', periodo: 4 * b,
    extra: `<path d="M-40,108 L-30,330 M40,108 L30,330" stroke="#c9a35a" stroke-width="22"/>` });
  padreA.onda('r', 2, 4 * b);
  palco.grupo(A, {}, { filtro: 'boil', conteudo: `<rect x="790" y="520" width="340" height="120" fill="#f6efdc" ${c}/><path d="M790,552 H1130" stroke="#c9a35a" stroke-width="9"/>
    ${[830, 1090].map((x) => `<rect x="${x - 8}" y="450" width="16" height="70" fill="#f6efdc" ${c}/><path d="M${x},450 c-8,-12 -3,-26 0,-34 c3,8 8,22 0,34 Z" fill="#ffcf4a" stroke="${T}" stroke-width="3"/>`).join('')}` });
  [[730, 1], [1190, 2]].forEach(([x, k]) => figurante(palco, A, { x, y: 500, s: 0.26 }, { cabelo: 'franja', corCabelo: '#6b4a2e', roupa: '#c0392b', expr: 'fecha', gola: 'laco', fase: k }));
  fumaca(palco, A, 1060, 500, { n: 6, cor: '#e8e0f0', alt: 260, semente: 6 });
  // fileiras de bancos vistas de trás: fiéis de costas, encosto do banco na frente deles
  const XA = 1330, YA = 1000, SA = 0.8; // o Wendel, de costas
  const meio = (s) => 40 + 300 * s;      // meia largura do corredor naquela fileira
  const encosto = (y, s) => { const g = meio(s), yb = y + 175 * s, h = 230 * s; return `<path d="M-200,${yb} H${960 - g} V${yb + h} H-200 Z M${960 + g},${yb} H${W + 200} V${yb + h} H${960 + g} Z" fill="#7a4a2a" ${c}/><path d="M-200,${yb + 14 * s} H${960 - g} M${960 + g},${yb + 14 * s} H${W + 200}" stroke="#a8693e" stroke-width="${(12 * s).toFixed(1)}"/>`; };
  [[700, 0.36, 11], [790, 0.5, 12], [890, 0.64, 13], [YA, SA, 14]].forEach(([y, s, sem]) => {
    const g = meio(s), pos = [];
    for (let x = -40; x < W + 80; x += 240 * s + r() * 30) if (Math.abs(x - 960) > g + 70 * s && !(y === YA && Math.abs(x - XA) < 170 * s)) pos.push([x, y, s]);
    multidao(palco, A, pos, { semente: sem, extra: (rr) => ({ ...fiel(rr), costas: true }), balanca: 3, periodo: 4 * b });
    if (y === YA) {
      // o Wendel de costas: cabelo castanho curtinho e a camisa listrada azul-celeste, preta e branca
      const listras = `<clipPath id="wdCostas"><path d="M-120,330 C-120,170 -90,120 -40,108 L40,108 C90,120 120,170 120,330 Z"/></clipPath>
        <g clip-path="url(#wdCostas)">${Array.from({ length: 9 }, (_, i) => `<rect x="${-130 + i * 30}" y="100" width="30" height="240" fill="${['#8ec5e8', '#1d1a18', '#f6efdc'][i % 3]}"/>`).join('')}</g>
        <path d="M-120,330 C-120,170 -90,120 -40,108 L40,108 C90,120 120,170 120,330" fill="none" stroke="${T}" stroke-width="4"/>`;
      palco.grupo(A, { x: XA, y: YA, s: SA }, { filtro: 'boil', conteudo: figuranteSVG({ costas: true, cabelo: 'curto', corCabelo: '#6b4a2e', pele: PELE.wendel, roupa: '#8ec5e8', extra: listras }) })
        .onda('r', 1.5, 4 * b);
    }
    palco.grupo(A, {}, { filtro: 'boil', conteudo: encosto(y, s) });
  });
  /* ================= PLANO 2: de frente (do altar, olhando a porta) ================= */
  palco.grupo(B, {}, { filtro: 'boil', conteudo: `${pedras}
    ${vitral(160, 100, 240, 460, 'b')}${vitral(1520, 100, 240, 460, 'b')}
    <!-- porta de entrada lá no fundo, com a rosácea em cima -->
    <circle cx="960" cy="200" r="110" fill="#8ec5e8" ${c}/>${Array.from({ length: 8 }, (_, k) => `<path d="M960,200 L${(960 + Math.cos(k * Math.PI / 4) * 110).toFixed(0)},${(200 + Math.sin(k * Math.PI / 4) * 110).toFixed(0)}" stroke="${T}" stroke-width="4"/>`).join('')}
    <path d="M760,700 V440 A200,200 0 0 1 1160,440 V700 Z" fill="#6b3a22" ${c}/><path d="M960,700 V250" stroke="${T}" stroke-width="5"/>
    ${[820, 1100].map((x) => `<path d="M${x - 30},430 V680 M${x + 30},430 V680" stroke="#8a5a32" stroke-width="8"/>`).join('')}
    <circle cx="935" cy="560" r="10" fill="#c9a35a" ${c}/><circle cx="985" cy="560" r="10" fill="#c9a35a" ${c}/>
    <rect x="1240" y="560" width="90" height="140" fill="#c9a35a" ${c}/><path d="M1255,590 h60 M1255,620 h60" stroke-width="3"/>
  ` });
  palco.grupo(B, {}, { conteudo: `<g style="mix-blend-mode:screen" opacity=".22">
    <path d="M160,300 L400,300 L900,1100 L420,1100 Z" fill="#ffe7a8"/><path d="M1520,300 L1760,300 L1500,1100 L1020,1100 Z" fill="#ffe7a8"/></g>` }).onda('o', 0.25, 3.3);
  [[560, 0], [1360, 1.5]].forEach(([x, f]) => {
    const l = palco.grupo(B, { x, y: -100 }, { filtro: 'boil', conteudo: `<path d="M0,0 V200" stroke="${T}" stroke-width="4"/>
      <path d="M-110,200 Q0,260 110,200" fill="none" stroke="#c9a35a" stroke-width="12"/><path d="M-110,200 Q0,260 110,200" fill="none" stroke="${T}" stroke-width="3"/>
      ${[-100, -50, 0, 50, 100].map((dx) => `<rect x="${dx - 6}" y="${(200 + (1 - (dx / 110) ** 2) * 30 - 34).toFixed(0)}" width="12" height="30" fill="#f6efdc" stroke="${T}" stroke-width="2"/><path d="M${dx},${(200 + (1 - (dx / 110) ** 2) * 30 - 34).toFixed(0)} c-6,-8 -2,-16 0,-22 c2,6 6,14 0,22 Z" fill="#ffcf4a"/>`).join('')}` });
    l.aplicaExtra = (e, t) => l.set('transform', `translate(${x} -100) rotate(${(Math.sin(t * 1.3 + f) * 3).toFixed(2)})`);
  });

  /* corredor central: tapete vermelho do fundo até a frente */
  palco.grupo(B, {}, { filtro: 'boil', conteudo: `<path d="M860,700 L1060,700 L1250,1400 L670,1400 Z" fill="#9b2335" ${c}/>
    <path d="M876,700 L700,1400 M1044,700 L1220,1400" stroke="#c9a35a" stroke-width="8"/>` });

  /* bancos dos dois lados do corredor, fiéis de frente para a câmera (olhando o altar, atrás dela) */
  const XW = 1350; // onde o Wendel senta (lado direito, colado no corredor)
  const corredor = (s) => 150 + 260 * s; // meia largura do corredor em cada fileira
  const banco = (y, alt, s) => { const g = corredor(s) - 20; return `<path d="M-200,${y} H${960 - g} V${y + alt} H-200 Z M${960 + g},${y} H${W + 200} V${y + alt} H${960 + g} Z" fill="#7a4a2a" ${c}/><path d="M-200,${y + 16} H${960 - g} M${960 + g},${y + 16} H${W + 200}" stroke="#a8693e" stroke-width="8"/>`; };
  const fila = (y, s, semente, buracos = []) => {
    const pos = [], g = corredor(s);
    const livre = (x) => Math.abs(x - 960) > g + 70 * s && buracos.every(([bx, bl]) => Math.abs(x - bx) > bl);
    for (let x = -40; x < W + 80; x += 250 * s + r() * 40) if (livre(x)) pos.push([x, y, s]);
    multidao(palco, B, pos, { semente, extra: fiel, balanca: 4, periodo: 4 * b });
  };
  fila(620, 0.45, 3); palco.grupo(B, {}, { filtro: 'boil', conteudo: banco(668, 60, 0.45) });
  fila(740, 0.58, 4, [[XW, 130], [XW + 190, 110]]);
  // a senhora do lado (canta; depois faz "shhh")
  const senhora = { cabelo: 'coque', corCabelo: '#9a9a9a', oculos: true, roupa: '#8e44ad', pele: '#f1d0bb' };
  const sCanta = figurante(palco, B, { x: XW + 190, y: 740, s: 0.58 }, { ...senhora, expr: 'canta' });
  const sBrava = figurante(palco, B, { x: XW + 190, y: 740, s: 0.58, o: 0 }, { ...senhora, expr: 'bravo' });
  sCanta.onda('y', 4, 4 * b);

  // Wendel na fileira do meio, colado no corredor, com o hinário
  const wd = palco.personagem('wendel', B, { x: XW, y: 738, s: 0.44 }, { cenario: false, moldura: null, faixa: false });
  wd.onda('r', 2, 4 * b);
  const pe = { pele: PELE.wendel, manga: ROUPA.wendel };
  const bE = braco(palco, wd, { ...pe, ombro: [150, 560], a1: 42, a2: 150, pose: 'punho', esq: true, objeto: OBJ.livro, mangaAnte: 0.5 });
  const bD = braco(palco, wd, { ...pe, ombro: [450, 560], a1: -30, a2: -150, pose: 'punho', mangaAnte: 0.5 });
  palco.grupo(B, {}, { filtro: 'boil', conteudo: banco(810, 70, 0.58) });
  fila(900, 0.78, 5);
  palco.grupo(B, {}, { filtro: 'boil', conteudo: banco(980, 120, 0.78) });

  /* câmera: plano 1 aberto → chega nas costas do Wendel → VIRA → plano 2, ele de frente */
  q.corta(a0 - 0.3, 960, 540, 1);
  q.foca(a0 + 0.15, 1.6, XA - 60, YA - 40, 1.8, 'suave');
  const tVira = a0 + 1.95;
  // a virada: o plano 1 escorrega para um lado, o 2 entra do outro, com linhas de velocidade
  A.vai(tVira, 0.18, { x: -900 }, 'entra').poe(tVira + 0.18, { o: 0 });
  q.corta(tVira + 0.18, XW + 20, 720, 2.1);
  B.poe(tVira + 0.18, { o: 1, x: 700 }).vai(tVira + 0.18, 0.22, { x: 0 }, 'sai');
  q.foca(tVira + 0.4, a1 - tVira - 0.4, XW + 20, 720, 2.3, 'linear');
  q.corta(h0 - 0.25, XW + 20, 720, 2.2);
  const vel = palco.grupo(cena, { o: 0 }, { conteudo: Array.from({ length: 16 }, (_, k) => `<path d="M${(r() * W).toFixed(0)},${(40 + k * 64).toFixed(0)} h${(300 + r() * 500).toFixed(0)}" stroke="#fff" stroke-width="${(4 + r() * 6).toFixed(1)}" stroke-linecap="round" opacity=".7"/>`).join('') });
  vel.poe(tVira, { o: 1, x: 300 }).vai(tVira, 0.4, { x: -300 }, 'linear').poe(tVira + 0.4, { o: 0 });
  som.efeito('chicote', tVira, { vol: 0.5, dur: 0.4, tom: 0.9 });

  // notas do coral
  for (let k = 0; k < 2; k++) som.efeito('murmurio', a0 + k * 4 * b, { dur: 2.2, vol: 0.4 });

  /* ---------- hora: celular, 3 curtidas, arrasta, vê a hora ---------- */
  som.efeito('vibra', h0, { vol: 0.9 });
  wd.vai(h0, 0.08, { x: XW + 6 }, 'linear').vai(h0 + 0.08, 0.08, { x: XW - 6 }, 'linear').vai(h0 + 0.16, 0.08, { x: XW }, 'linear');
  bD.vai(h0 + 0.2, 0.3, { a1: -10, a2: -150 }, 'suave');
  const tIn = h0 + 0.55, tOut = h0 + 8 * b - 0.9;
  const ins = insercao(palco, cena, tIn, tOut, { tipo: 'celular', cor: '#6a5a8a', pele: PELE.wendel, manga: ROUPA.wendel, notifs: ['Manuzinha curtiu|agora', 'Mônica 🤮 curtiu|agora', 'Sugar Mommy ❤️ curtiu|agora'] });
  const nt = ins.cel.notifs;
  nt.forEach((n, k) => {
    const t = tIn + 0.35 + k * 0.45;
    n.poe(t, { o: 1, x: -400 }).vai(t, 0.22, { x: 0 }, 'volta');
    som.efeito('notif', t, { vol: 0.6 });
  });
  // corações
  [[700, 360], [1250, 420], [1180, 760]].forEach(([x, y], k) => palco.forma(ins.g, `<path d="M0,30 C-50,-10 -30,-50 0,-24 C30,-50 50,-10 0,30 Z" fill="#e0245e"/>`, { x, y, o: 0 }).estala(tIn + 0.4 + k * 0.45, 0.3).onda('y', 8, 0.8));
  // arrasta as notificações para o lado com o polegar
  const tArr = tIn + 2.0;
  const polegar = palco.forma(ins.zoom, `<path d="M-40,120 C-50,40 -30,-20 0,-30 C30,-20 40,40 34,120 Z" fill="${PELE.wendel}"/><path d="M-16,-10 C-10,-20 10,-20 16,-10" fill="none" stroke-width="3"/>`, { x: 860, y: 640, o: 0, r: -20 });
  polegar.poe(tArr - 0.3, { o: 1, y: 760 }).vai(tArr - 0.3, 0.25, { y: 600 }, 'sai').vai(tArr, 0.3, { x: 1280 }, 'entra').vai(tArr + 0.3, 0.2, { o: 0 }, 'linear');
  nt.forEach((n, k) => n.vai(tArr + k * 0.04, 0.3, { x: 420, o: 0 }, 'entra'));
  som.efeito('chicote', tArr, { vol: 0.35, dur: 0.3, tom: 1.6 });
  // a hora pulsa
  const aviso = palco.forma(ins.zoom, `<rect x="-200" y="-90" width="400" height="140" rx="30" fill="none" stroke="#e63946" stroke-width="12"/>`, { x: 960, y: 320, o: 0 });
  aviso.estala(tArr + 0.4, 0.3).onda('s', 0.06, 0.3, { de: tArr + 0.7 });
  ins.zoom.vai(tArr + 0.4, 0.5, { s: 1.6, y: 760 }, 'forte');
  for (let k = 0; k < 2; k++) som.efeito('tique', tArr + 0.4 + k * b, { tom: 1.2 });
  reage(palco, cena, wd, tOut + 0.05, { ...q.naTela(tOut, XW + 100, 620), som, forte: true, pulo: 30 });
  bE.vai(tOut + 0.05, 0.2, { a1: -120, a2: -40 }, 'sai'); // o hinário voa
  sCanta.poe(tOut + 0.35, { o: 0 }); sBrava.poe(tOut + 0.35, { o: 1 });
  balao(palco, cena, 'SHHH!', { ...q.naTela(tOut, XW + 210, 680) }, { tam: 60, cauda: [-40, 80] }).estala(tOut + 0.4, 0.3);
  carimbo(palco, cena, tOut + 0.2, { x: 420, y: 260 });
}
