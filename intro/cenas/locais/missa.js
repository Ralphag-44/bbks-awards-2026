/* LOCAL 4: Wendel numa missa cheia, cantando com o hinário.
   Câmera: abre bem aberta na igreja inteira, desce pelo corredor vazio entre
   os dois lados de bancos até o padre, e então vai até o Wendel.
   Hora (2 compassos): o celular vibra, chegam 3 curtidas (Manuzinha, Mônica 🤮,
   Sugar Mommy ❤️), ele arrasta para o lado e vê a hora. */
import { W, COR } from '../../motor/palco.js';
import { sorteio } from '../../motor/tempo.js';
import { braco, figurante, multidao, balao, reage, carimbo, insercao, fumaca, OBJ, PELE, ROUPA } from '../kit.js';

const T = COR.tinta;

export default function missa({ palco, som }, { cena, q, ativ: [a0, a1], hora: [h0, h1] }) {
  const b = 0.6, r = sorteio(77);
  const c = `stroke="${T}" stroke-width="5" stroke-linejoin="round"`;

  /* nave da igreja: pedra, arcos, vitrais, velas */
  const vitral = (x, y, w, h) => {
    const cores = ['#c0392b', '#2e86ab', '#f2c14e', '#3d9970', '#8e44ad', '#e67e22'];
    let v = '';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) v += `<rect x="${x + (i * w) / 4}" y="${y + (j * h) / 6}" width="${w / 4}" height="${h / 6}" fill="${cores[Math.floor(r() * 6)]}" stroke="${T}" stroke-width="3"/>`;
    return `<clipPath id="mv${x}"><path d="M${x},${y + h} V${y + w / 2} A${w / 2},${w / 2} 0 0 1 ${x + w},${y + w / 2} V${y + h} Z"/></clipPath>
      <g clip-path="url(#mv${x})">${v}</g><path d="M${x},${y + h} V${y + w / 2} A${w / 2},${w / 2} 0 0 1 ${x + w},${y + w / 2} V${y + h} Z" fill="none" ${c} stroke-width="8"/>`;
  };
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `
    <rect x="-300" y="-300" width="${W + 600}" height="1700" fill="#cfc2a8"/>
    ${Array.from({ length: 16 }, (_, j) => Array.from({ length: 14 }, (_, i) => `<rect x="${-200 + i * 170 + (j % 2) * 85}" y="${-100 + j * 70}" width="166" height="66" fill="#c4b698" stroke="#b0a284" stroke-width="3"/>`).join('')).join('')}
    ${vitral(160, 100, 240, 460)}${vitral(1520, 100, 240, 460)}
    <!-- altar ao fundo: arco grande com rosácea -->
    <path d="M620,700 V330 A340,340 0 0 1 1300,330 V700 Z" fill="#b5a687" ${c}/>
    <circle cx="960" cy="300" r="150" fill="#f2c14e" ${c}/>
    ${Array.from({ length: 12 }, (_, k) => `<path d="M960,300 L${(960 + Math.cos(k * Math.PI / 6) * 150).toFixed(0)},${(300 + Math.sin(k * Math.PI / 6) * 150).toFixed(0)}" stroke="${T}" stroke-width="4"/>`).join('')}
    <circle cx="960" cy="300" r="50" fill="#c0392b" ${c}/>
    <rect x="760" y="560" width="400" height="140" fill="#f6efdc" ${c}/><path d="M760,600 H1160" stroke="#c9a35a" stroke-width="10"/>
    ${[800, 1120].map((x) => `<rect x="${x - 10}" y="480" width="20" height="80" fill="#f6efdc" ${c}/><path d="M${x},480 c-10,-14 -4,-30 0,-40 c4,10 10,26 0,40 Z" fill="#ffcf4a" stroke="${T}" stroke-width="3"/>`).join('')}
  ` });
  // feixes de luz dos vitrais
  palco.grupo(q, {}, { conteudo: `<g style="mix-blend-mode:screen" opacity=".22">
    <path d="M160,300 L400,300 L900,1100 L420,1100 Z" fill="#ffe7a8"/><path d="M1520,300 L1760,300 L1500,1100 L1020,1100 Z" fill="#ffe7a8"/></g>` })
    .onda('o', 0.25, 3.3);

  /* padre de braços abertos, coroinhas, incenso e lustres */
  const padre = figurante(palco, q, { x: 960, y: 440, s: 0.5 }, { cabelo: 'careca', pele: '#e8c2a8', roupa: '#f6efdc', expr: 'canta', oculos: true, bracos: 'cima', periodo: 4 * b,
    extra: `<path d="M-40,108 L-30,330 M40,108 L30,330" stroke="#c9a35a" stroke-width="22"/><path d="M-6,180 h12 M0,170 v30" stroke="#c9a35a" stroke-width="6"/>` });
  padre.onda('r', 2, 4 * b);
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<rect x="760" y="560" width="400" height="140" fill="#f6efdc" ${c}/><path d="M760,600 H1160" stroke="#c9a35a" stroke-width="10"/>
    <path d="M940,580 h40 M960,566 v40" stroke="#c9a35a" stroke-width="8"/>` });
  [[700, '#c0392b'], [1220, '#c0392b']].forEach(([x, cor], k) => {
    const cr = figurante(palco, q, { x, y: 520, s: 0.36 }, { cabelo: 'franja', corCabelo: '#6b4a2e', roupa: cor, expr: 'fecha', gola: 'laco', bracos: 'segura',
      objeto: `<g transform="translate(0 -50)"><rect x="-8" y="-90" width="16" height="110" fill="#f6efdc" stroke="${T}" stroke-width="3"/><path d="M0,-90 c-8,-12 -3,-24 0,-32 c3,8 8,20 0,32 Z" fill="#ffcf4a" stroke="${T}" stroke-width="2"/></g>` });
    cr.onda('y', 3, 4 * b, { fase: k });
  });
  fumaca(palco, q, 1080, 540, { n: 7, cor: '#e8e0f0', alt: 320, semente: 6 });
  [[560, 0], [1360, 1.5]].forEach(([x, f]) => {
    const l = palco.grupo(q, { x, y: -100 }, { filtro: 'boil', conteudo: `<path d="M0,0 V200" stroke="${T}" stroke-width="4"/>
      <path d="M-110,200 Q0,260 110,200" fill="none" stroke="#c9a35a" stroke-width="12"/><path d="M-110,200 Q0,260 110,200" fill="none" stroke="${T}" stroke-width="3"/>
      ${[-100, -50, 0, 50, 100].map((dx) => `<rect x="${dx - 6}" y="${(200 + (1 - (dx / 110) ** 2) * 30 - 34).toFixed(0)}" width="12" height="30" fill="#f6efdc" stroke="${T}" stroke-width="2"/><path d="M${dx},${(200 + (1 - (dx / 110) ** 2) * 30 - 34).toFixed(0)} c-6,-8 -2,-16 0,-22 c2,6 6,14 0,22 Z" fill="#ffcf4a"/>`).join('')}` });
    l.aplicaExtra = (e, t) => l.set('transform', `translate(${x} -100) rotate(${(Math.sin(t * 1.3 + f) * 3).toFixed(2)})`);
  });

  /* corredor central: tapete vermelho do fundo até a frente */
  palco.grupo(q, {}, { filtro: 'boil', conteudo: `<path d="M890,700 L1030,700 L1250,1400 L670,1400 Z" fill="#9b2335" ${c}/>
    <path d="M906,700 L700,1400 M1014,700 L1220,1400" stroke="#c9a35a" stroke-width="8"/>` });

  /* bancos dos dois lados do corredor, fiéis de frente para a câmera */
  const XW = 1200; // onde o Wendel senta (lado direito, colado no corredor)
  const corredor = (s) => 150 + 260 * s; // meia largura do corredor em cada fileira
  const banco = (y, alt, s) => { const g = corredor(s) - 20; return `<path d="M-200,${y} H${960 - g} V${y + alt} H-200 Z M${960 + g},${y} H${W + 200} V${y + alt} H${960 + g} Z" fill="#7a4a2a" ${c}/><path d="M-200,${y + 16} H${960 - g} M${960 + g},${y + 16} H${W + 200}" stroke="#a8693e" stroke-width="8"/>`; };
  const fiel = (rr) => ({ expr: rr() < 0.7 ? 'canta' : 'fecha', oculos: rr() < 0.25, cabelo: ['curto', 'coque', 'careca', 'longo', 'ondulado'][Math.floor(rr() * 5)], gola: rr() < 0.3 ? 'gravata' : null, corCabelo: rr() < 0.4 ? '#9a9a9a' : ['#1d1a18', '#3b2a20', '#6b4a2e'][Math.floor(rr() * 3)] });
  const fila = (y, s, semente, buracos = []) => {
    const pos = [], g = corredor(s);
    const livre = (x) => Math.abs(x - 960) > g + 70 * s && buracos.every(([bx, bl]) => Math.abs(x - bx) > bl);
    for (let x = -40; x < W + 80; x += 250 * s + r() * 40) if (livre(x)) pos.push([x, y, s]);
    multidao(palco, q, pos, { semente, extra: fiel, balanca: 4, periodo: 4 * b });
  };
  fila(620, 0.45, 3); palco.grupo(q, {}, { filtro: 'boil', conteudo: banco(668, 60, 0.45) });
  fila(740, 0.58, 4, [[XW, 120], [XW + 190, 110]]);
  // a senhora do lado (canta; depois faz "shhh")
  const senhora = { cabelo: 'coque', corCabelo: '#9a9a9a', oculos: true, roupa: '#8e44ad', pele: '#f1d0bb' };
  const sCanta = figurante(palco, q, { x: XW + 190, y: 740, s: 0.58 }, { ...senhora, expr: 'canta' });
  const sBrava = figurante(palco, q, { x: XW + 190, y: 740, s: 0.58, o: 0 }, { ...senhora, expr: 'bravo' });
  sCanta.onda('y', 4, 4 * b);

  // Wendel na fileira do meio, colado no corredor, com o hinário
  const wd = palco.personagem('wendel', q, { x: XW, y: 768, s: 0.44 }, { cenario: false, moldura: null, faixa: false });
  wd.onda('r', 2, 4 * b);
  const pe = { pele: PELE.wendel, manga: ROUPA.wendel };
  const bE = braco(palco, wd, { ...pe, ombro: [150, 560], a1: 40, a2: 135, pose: 'punho', esq: true, objeto: OBJ.livro, mangaAnte: 0.5 });
  const bD = braco(palco, wd, { ...pe, ombro: [450, 560], a1: -30, a2: -110, pose: 'punho', mangaAnte: 0.5 });
  palco.grupo(q, {}, { filtro: 'boil', conteudo: banco(810, 70, 0.58) });
  fila(900, 0.78, 5);
  palco.grupo(q, {}, { filtro: 'boil', conteudo: banco(980, 120, 0.78) });

  /* câmera: igreja inteira bem aberta → desce o corredor até o padre → Wendel */
  q.corta(a0 - 0.3, 960, 560, 0.82);
  q.foca(a0 + 0.4, 2.2, 960, 470, 2.0, 'suave');       // pelo corredor vazio
  q.foca(a0 + 2.6, 1.1, 960, 455, 2.12, 'linear');     // o padre
  q.foca(a0 + 3.7, 0.9, XW + 20, 720, 2.2, 'suave');   // até o Wendel
  q.foca(a0 + 4.6, a1 - a0 - 4.6, XW + 20, 720, 2.34, 'linear');
  q.corta(h0 - 0.25, XW + 20, 720, 2.2);

  // notas do coral
  for (let k = 0; k < 3; k++) som.efeito('murmurio', a0 + k * 4 * b, { dur: 2.2, vol: 0.4 });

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
