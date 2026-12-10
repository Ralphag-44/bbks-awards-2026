/* FINAL da sequência "Está na hora":
   grade    todos se assustam ao mesmo tempo (C34)
   corrida  a turma inteira correndo pela rua (C35–C38)
   chegada  a porta da premiação: JP esperando, todos entram, o urso fica de fora (C38–C40) */
import { W, H, COR } from '../../motor/palco.js';
import { sorteio } from '../../motor/tempo.js';
import { corredor, susto, balao, braco, figurante, figuranteSVG, sorteiaFigurante, OBJ, PELE, ROUPA, ursoSVG } from '../kit.js';

const T = COR.tinta;
const NS = 'http://www.w3.org/2000/svg';
const c = `stroke="${T}" stroke-width="5" stroke-linejoin="round"`;

/* ---------- grade: 8 quadros, um "!" em cada, e o 19:58 gigante ---------- */
export function grade({ palco, som }, t0, t1) {
  const b = 0.6;
  const cena = palco.cena();
  palco.fundo(COR.papel, cena);
  const quadros = [
    { ids: ['calvo'], cor: '#c8372b' }, { ids: ['lua', 'labubu'], cor: '#5e2f1b' }, { ids: ['thiago'], cor: '#3b4a72' }, { ids: ['wendel'], cor: '#cfc2a8' },
    { ids: ['pedro'], cor: '#3a1a5a' }, { ids: ['theo'], cor: '#232a40' }, { ids: ['artur', 'canto'], cor: '#8a9aa8' }, { ids: ['neto'], cor: '#2f5a46' },
  ];
  quadros.forEach((qd, k) => {
    const x = 50 + (k % 4) * 460, y = 40 + Math.floor(k / 4) * 510, w = 440, h = 480;
    const p = palco.grupo(cena, { x: x + w / 2, y: y + h / 2, o: 0 }, { ancora: [w / 2, h / 2] });
    p.el.innerHTML = `<clipPath id="grd${k}"><rect width="${w}" height="${h}"/></clipPath><rect width="${w}" height="${h}" fill="${qd.cor}"/>`;
    const dentro = palco.grupo(p, {});
    dentro.el.setAttribute('clip-path', `url(#grd${k})`);
    const n = qd.ids.length;
    qd.ids.forEach((id, i) => {
      const s = n === 1 ? 0.62 : 0.46, px = n === 1 ? w / 2 : w * (0.3 + 0.4 * i);
      const pe = palco.personagem(id, dentro, { x: px, y: 310 + i * 10, s }, { cenario: false, moldura: null, faixa: false });
      pe.onda('x', 4, 0.06, { de: t0 + 2 * b });
    });
    palco.grupo(p, {}, { filtro: 'boil', conteudo: `<rect width="${w}" height="${h}" fill="none" stroke="${T}" stroke-width="8"/>` });
    const tk = t0 + k * 0.14;
    p.estala(tk, 0.3);
    p.poe(tk, { r: (k % 2 ? 2 : -2) });
    susto(palco, p, { x: w - 60, y: 120, s: 0.7 }).estala(tk + 0.12, 0.3);
    som.efeito('pop', tk, { tom: 1 + k * 0.08, vol: 0.6 });
  });
  const tg = t0 + 2 * b;
  const grande = palco.texto('19:58!!!', cena, { x: W / 2, y: H / 2 + 40, o: 0 }, { tam: 330, cor: COR.vermelho, giro: -4 });
  grande.estala(tg, 0.4);
  grande.onda('s', 0.04, 0.12, { de: tg + 0.4 });
  palco.tremor(tg, 22, 0.8);
  som.efeito('impacto', tg); som.efeito('prato', tg, { dur: 1.2, vol: 0.7 });
  som.efeito('viva', tg, { dur: 1.4, vol: 0.9 });
  cena.poe(t1 + 0.5, { o: 0 });
  return cena;
}

/* ---------- corrida pela rua ---------- */
export function corrida({ palco, som }, t0, t1) {
  const r = sorteio(2026);
  const cena = palco.cena();
  // céu de fim de tarde
  palco.grupo(cena, {}, { conteudo: `<defs><linearGradient id="ceuCorrida" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b2350"/><stop offset=".55" stop-color="#b5507a"/><stop offset="1" stop-color="#f2a65a"/></linearGradient></defs>
    <rect x="-300" y="-300" width="${W + 600}" height="1100" fill="url(#ceuCorrida)"/>
    ${Array.from({ length: 30 }, () => `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * 300).toFixed(0)}" r="${(1.5 + r() * 2.5).toFixed(1)}" fill="#fff" opacity=".7"/>`).join('')}` });
  // faixas que rolam: prédios (devagar), postes (médio), calçada (rápido)
  const rolante = (conteudo, largura, vel) => {
    const g = palco.grupo(cena, {}, { filtro: 'boil', conteudo: `<g>${conteudo}</g><g transform="translate(${largura} 0)">${conteudo}</g>` });
    g.aplicaExtra = (e, t) => g.set('transform', `translate(${(-((t * vel) % largura)).toFixed(1)} 0)`);
    return g;
  };
  let predios = '';
  for (let x = 0; x < W + 200;) {
    const w = 140 + r() * 160, h = 180 + r() * 300, cor = ['#3a2a4a', '#2e2340', '#463252'][Math.floor(r() * 3)];
    predios += `<rect x="${x.toFixed(0)}" y="${(760 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${cor}" ${c}/>`;
    for (let yy = 790 - h; yy < 720; yy += 50) for (let xx = x + 20; xx < x + w - 30; xx += 44) if (r() < 0.5) predios += `<rect x="${xx.toFixed(0)}" y="${yy.toFixed(0)}" width="22" height="26" fill="#f2c14e" opacity=".85"/>`;
    x += w + 10;
  }
  rolante(predios, W + 200, 120);
  let postes = '';
  for (let x = 100; x < W + 200; x += 530) postes += `<g ${c}><rect x="${x}" y="380" width="22" height="440" fill="#2b2b30"/><path d="M${x + 11},390 C${x + 11},340 ${x + 80},330 ${x + 120},350" fill="none" stroke-width="10"/><circle cx="${x + 124}" cy="364" r="20" fill="#ffe08a"/></g>
    <g ${c}><path d="M${x + 260},820 V600" stroke-width="16"/><circle cx="${x + 260}" cy="560" r="90" fill="#2f5a46"/><circle cx="${x + 210}" cy="610" r="60" fill="#3d7a5a"/></g>`;
  // pedestres na calçada de trás e carros passando
  let fundo2 = '';
  for (let x = 160; x < W + 200; x += 330) {
    const op = sorteiaFigurante(r, { expr: r() < 0.5 ? 'grita' : 'sorri', costas: false });
    fundo2 += `<g transform="translate(${x} 700) scale(0.3)">${figuranteSVG(op)}</g>`;
  }
  rolante(fundo2, W + 400, 300);
  let carros = '';
  for (let x = 0; x < W + 400; x += 700) {
    const cor = ['#c0392b', '#2e86ab', '#f2c14e'][Math.floor(r() * 3)];
    carros += `<g transform="translate(${x} 790)" ${c}><path d="M0,0 L20,-60 L80,-100 L220,-100 L280,-60 L320,-50 L320,0 Z" fill="${cor}"/><path d="M90,-90 L210,-90 L250,-60 L60,-60 Z" fill="#b8d4e0"/><circle cx="70" cy="0" r="30" fill="#1d1a18"/><circle cx="250" cy="0" r="30" fill="#1d1a18"/><circle cx="310" cy="-34" r="10" fill="#fff6c2"/></g>`;
  }
  rolante(carros, W + 300, 700);
  rolante(postes, 1590, 500);
  let calcada = `<rect x="0" y="800" width="${W + 400}" height="400" fill="#5a5560" ${c}/><rect x="0" y="800" width="${W + 400}" height="40" fill="#8a8590" ${c}/>`;
  for (let x = 0; x < W + 400; x += 240) calcada += `<path d="M${x},840 L${x - 120},1200" stroke="${T}" stroke-width="4" opacity=".5"/>`;
  rolante(calcada, 1920 + 240 * 0, 1100);
  // linhas de velocidade
  const linhas = palco.grupo(cena, {}, { filtro: 'boil' });
  const ls = Array.from({ length: 14 }, () => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('stroke', '#fff'); p.setAttribute('stroke-width', (3 + r() * 5).toFixed(1)); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('opacity', '.55');
    linhas.el.appendChild(p);
    return { p, y: 120 + r() * 900, w: 120 + r() * 300, v: 1600 + r() * 1200, f: r() };
  });
  linhas.aplicaExtra = (e, t) => ls.forEach((l) => {
    const x = W + 400 - ((t * l.v + l.f * 3000) % (W + 800));
    l.p.setAttribute('d', `M${x.toFixed(0)},${l.y.toFixed(0)} h${l.w.toFixed(0)}`);
  });

  const violao = `<g transform="translate(0 -60) rotate(-30)" stroke="${T}" stroke-width="4" stroke-linejoin="round"><rect x="-10" y="-160" width="20" height="120" fill="#5a3a20"/><path d="M0,-40 C-50,-40 -60,10 -40,30 C-70,60 -50,110 0,110 C50,110 70,60 40,30 C60,10 50,-40 0,-40 Z" fill="#d08a3e"/><circle cy="20" r="16" fill="#2b1a10"/></g>`;
  const grupos = [
    [['calvo', {}], ['wendel', { objeto: OBJ.celular }], ['pedro', { objeto: OBJ.taca('#e0245e') }], ['theo', { objeto: OBJ.cigarro }]],
    [['thiago', { objeto: violao }], ['neto', { objeto: OBJ.lequeMagic }], ['lua', {}], ['labubu', { objeto: OBJ.leque }]],
    [['artur', {}], ['canto', { manga: PELE.canto }], ['urso', {}]],
  ];
  const dur = 2.6;
  grupos.forEach((g, gi) => g.forEach(([id, op], i) => {
    const frente = i % 2 === 0, s = frente ? 0.5 : 0.4, y = frente ? 860 : 750;
    const ts = t0 + gi * 2.4 + i * 0.32;
    const urso = id === 'urso';
    const a = corredor(palco, cena, urso ? 'urso' : id, { x: -380, y, s: urso ? 0.62 : s, o: 0 }, {
      ...op, urso, vel: urso ? 0.8 : 1.1 + (i % 3) * 0.1, fase: i * 1.3,
      calca: urso ? '#7a4a2a' : ['#2b3a55', '#3a3a40', '#5a4a3a', '#1d1a18'][i % 4], sapato: urso ? '#5a3a26' : '#222',
      ombros: urso ? [[150, 470], [450, 470]] : undefined,
    });
    a.poe(ts, { o: 1 }).vai(ts, dur, { x: W + 420 }, 'linear');
    if (frente) som.efeito('chicote', ts + dur * 0.4, { vol: 0.25, dur: 0.35, tom: 0.9 + i * 0.1 });
    if (urso) som.efeito('urso', ts + 0.6, { vol: 0.9 });
  }));
  // reordena: fileira de trás primeiro
  return cena;
}

/* ---------- chegada: porta da premiação ---------- */
export function chegada({ palco, som, linha }, t0, t1) {
  const b = 0.6;
  const cena = palco.cena();
  // fachada do teatro com letreiro de lâmpadas
  palco.grupo(cena, {}, { filtro: 'boil', conteudo: `
    <rect x="-300" y="-300" width="${W + 600}" height="1700" fill="#1d1630"/>
    <path d="M260,1080 L260,120 L1660,120 L1660,1080 Z" fill="#7a2233" ${c}/>
    ${Array.from({ length: 6 }, (_, i) => `<rect x="${300 + i * 236}" y="520" width="40" height="560" fill="#8e2a3e" ${c}/>`).join('')}
    <rect x="420" y="140" width="1080" height="230" rx="20" fill="#1d1a18" ${c}/>
    <path d="M200,420 L1720,420 L1660,480 L260,480 Z" fill="#c9a35a" ${c}/>
    <!-- portas -->
    <rect x="740" y="560" width="440" height="460" fill="#ffd27a" ${c}/>
    <path d="M740,560 C740,480 1180,480 1180,560" fill="#c9a35a" ${c}/>
    <!-- tapete vermelho -->
    <path d="M760,1020 L1160,1020 L1500,1200 L420,1200 Z" fill="#c0392b" ${c}/>
    ${[560, 1360].map((x) => `<g ${c}><rect x="${x - 10}" y="880" width="20" height="160" fill="#c9a35a"/><circle cx="${x}" cy="874" r="18" fill="#c9a35a"/></g>`).join('')}
    <path d="M560,900 C660,980 760,960 760,940 M1360,900 C1260,980 1160,960 1160,940" fill="none" stroke="#7a1a2a" stroke-width="14"/>
  ` });
  // holofotes varrendo o céu
  const holo = palco.grupo(cena, {});
  holo.el.innerHTML = [0, 1].map((k) => `<path class="h${k}" d="M0,0 L-80,-1400 L80,-1400 Z" fill="#fff6c2" opacity=".18"/>`).join('');
  const hs = [0, 1].map((k) => holo.el.querySelector('.h' + k));
  holo.aplicaExtra = (e, t) => hs.forEach((h, k) => h.setAttribute('transform', `translate(${k ? 1500 : 420} 1000) rotate(${(Math.sin(t * 0.9 + k * 2) * 25).toFixed(1)})`));
  holo.el.parentNode.insertBefore(holo.el, holo.el.parentNode.children[1]);
  const letreiro = palco.texto('BBKS AWARDS 2026', cena, { x: 960, y: 270 }, { tam: 140, cor: COR.amarelo, contorno: '#1d1a18' });
  // lâmpadas piscando em volta do letreiro
  const lamp = palco.grupo(cena, {});
  const bulbos = [];
  for (let k = 0; k < 40; k++) {
    const u = k / 40, per = 2 * (1080 + 230), d = u * per;
    let x, y;
    if (d < 1080) { x = 420 + d; y = 140; } else if (d < 1310) { x = 1500; y = 140 + d - 1080; } else if (d < 2390) { x = 1500 - (d - 1310); y = 370; } else { x = 420; y = 370 - (d - 2390); }
    const e = document.createElementNS(NS, 'circle');
    e.setAttribute('cx', x); e.setAttribute('cy', y); e.setAttribute('r', 11); e.setAttribute('stroke', T); e.setAttribute('stroke-width', 3);
    lamp.el.appendChild(e); bulbos.push(e);
  }
  lamp.aplicaExtra = (e, t) => bulbos.forEach((el, k) => el.setAttribute('fill', (Math.floor(t * 8) + k) % 3 === 0 ? '#fff6c2' : '#c9a35a'));

  // JP na porta, batendo no relógio
  const jp = palco.personagem('jp', cena, { x: 600, y: 780, s: 0.5 }, { cenario: false, moldura: null, faixa: false });
  const pj = { pele: PELE.jp, manga: ROUPA.jp };
  const bjp = braco(palco, jp, { ...pj, ombro: [150, 560], a1: 40, a2: 120, pose: 'punho', esq: true, relogio: true });
  const djp = braco(palco, jp, { ...pj, ombro: [450, 560], a1: -40, a2: -110, pose: 'aberta' });
  djp.onda('a2', 10, 0.25, { ate: t0 + 2 });
  const bl = balao(palco, cena, 'ATRASADOS!', { x: 640, y: 470 }, { tam: 56, cauda: [-40, 80] });
  bl.estala(t0 + 0.3, 0.3).vai(t0 + 2.2, 0.2, { o: 0 }, 'linear');

  // público atrás das cordas e fotógrafos com flash
  const r2 = sorteio(77);
  const publico = [];
  for (let x = 60; x < 600; x += 95) publico.push([x, 900 + r2() * 20, 0.42]);
  for (let x = 1330; x < 1900; x += 95) publico.push([x, 900 + r2() * 20, 0.42]);
  publico.forEach(([x, y, s], k) => figurante(palco, cena, { x, y, s }, { ...sorteiaFigurante(r2, { expr: 'grita', bracos: 'cima', fase: k, periodo: 0.3 }) }).onda('y', 8, 0.3, { fase: k }));
  const camera = `<g transform="translate(0 -60)" stroke="${T}" stroke-width="4"><rect x="-44" y="-30" width="88" height="60" rx="8" fill="#1d1a18"/><circle r="20" fill="#4a4a5a"/><rect x="-30" y="-46" width="30" height="16" fill="#1d1a18"/></g>`;
  [[200, 1010], [480, 1040], [1440, 1040], [1720, 1010]].forEach(([x, y], k) => {
    const f = figurante(palco, cena, { x, y, s: 0.62 }, { costas: true, cabelo: ['careca', 'curto', 'bone', 'curto'][k], chapeu: k === 2 ? 'bone' : null, roupa: ['#34495e', '#7f8c8d', '#2c3e50', '#5a4a3a'][k], bracos: 'segura', objeto: camera });
    const fl = palco.grupo(cena, { x: x + (k < 2 ? 40 : -40), y: y - 140, o: 0 }, { conteudo: `<path d="M0,-60 L14,-14 L60,0 L14,14 L0,60 L-14,14 L-60,0 L-14,-14 Z" fill="#fff"/><circle r="26" fill="#fff"/>` });
    for (let tf = t0 + 0.2 + k * 0.23; tf < t1 - 1.4; tf += 0.55 + (k % 2) * 0.2) { fl.poe(tf, { o: 1, s: 0.4 }).vai(tf, 0.15, { s: 1.4, o: 0 }, 'sai'); som.efeito('tique', tf, { tom: 2.2, vol: 0.35 }); }
  });

  // folhas da porta (fecham no fim)
  const folhaE = palco.grupo(cena, { x: 740, y: 560, sx: 0.12 }, { filtro: 'boil', conteudo: `<rect width="220" height="460" fill="#5a1a2a" ${c}/><circle cx="196" cy="240" r="12" fill="#c9a35a" ${c}/>` });
  const folhaD = palco.grupo(cena, { x: 1180, y: 560, sx: 0.12 }, { filtro: 'boil', conteudo: `<rect x="-220" width="220" height="460" fill="#5a1a2a" ${c}/><circle cx="-196" cy="240" r="12" fill="#c9a35a" ${c}/>` });

  // a turma entra correndo, pequena, pelo tapete
  const fila = ['calvo', 'wendel', 'pedro', 'theo', 'thiago', 'neto', 'lua', 'labubu', 'artur', 'canto'];
  const passo = 0.17, viagem = 0.85;
  fila.forEach((id, k) => {
    const ts = t0 + 0.35 + k * passo;
    const a = corredor(palco, cena, id, { x: -100, y: 1060, s: 0.3, o: 0 }, { vel: 1.4, fase: k });
    a.poe(ts, { o: 1 }).vai(ts, viagem, { x: 960 + (k % 3 - 1) * 60, y: 770, s: 0.12 }, 'entra').poe(ts + viagem, { o: 0 });
    som.efeito('pop', ts + viagem, { tom: 1.2 + k * 0.05, vol: 0.35 });
  });
  // JP entra atrás deles
  const tJp = t0 + 0.35 + fila.length * passo + 0.2;
  jp.vai(tJp, 0.4, { x: 900, y: 720, s: 0.2 }, 'entra').poe(tJp + 0.4, { o: 0 });
  bjp.poe(tJp + 0.4, { o: 0 }); djp.poe(tJp + 0.4, { o: 0 });
  // porta fecha; o urso chega atrasado e bate nela
  const tFecha = tJp + 0.45;
  folhaE.vai(tFecha, 0.18, { sx: 1 }, 'entra'); folhaD.vai(tFecha, 0.18, { sx: 1 }, 'entra');
  som.efeito('porta', tFecha + 0.18);
  palco.tremor(tFecha + 0.18, 10, 0.3);
  const urso = palco.grupo(cena, { x: -300, y: 860, s: 0.36 }, { filtro: 'boil', conteudo: ursoSVG({ expr: 'bravo' }) });
  const tBate = tFecha + 0.5;
  urso.vai(tFecha - 0.2, tBate - tFecha + 0.2, { x: 900, y: 820, s: 0.3 }, 'entra');
  urso.vai(tBate, 0.12, { sx: 0.6, sy: 1.25 }, 'sai').vai(tBate + 0.12, 0.5, { sx: 1, sy: 1, y: 860, r: -12 }, 'elastico');
  som.efeito('impacto', tBate, { vol: 0.6 });
  som.efeito('trombone', tBate + 0.3, { vol: 0.6 });
  palco.tremor(tBate, 14, 0.4);
  // estrelinhas girando na cabeça do urso
  const est = palco.forma(cena, [0, 120, 240].map((g) => `<path transform="rotate(${g}) translate(60 0)" d="M0,-14 L4,-4 L14,0 L4,4 L0,14 L-4,4 L-14,0 L-4,-4 Z" fill="${COR.amarelo}"/>`).join(''), { x: 900, y: 700, o: 0, sy: 0.4 });
  est.poe(tBate + 0.1, { o: 1 }).vai(tBate + 0.1, 3, { r: 720 }, 'linear');

  // íris fechando no letreiro
  const iris = palco.grupo('transicao', { o: 0 });
  const furo = document.createElementNS(NS, 'path');
  furo.setAttribute('fill', '#000'); furo.setAttribute('fill-rule', 'evenodd');
  iris.el.appendChild(furo);
  const tI = t1 - 1.3;
  iris.poe(tI, { o: 1, raio: 1400 }).vai(tI, 0.8, { raio: 170 }, 'suave').vai(tI + 0.9, 0.35, { raio: 0 }, 'entra');
  iris.aplicaExtra = (e) => {
    const R = Math.max(0, e.raio ?? 1400), cx = 960, cy = 270;
    furo.setAttribute('d', `M-100,-100 H${W + 100} V${H + 100} H-100 Z M${cx - R},${cy} a${R},${R} 0 1,0 ${2 * R},0 a${R},${R} 0 1,0 ${-2 * R},0 Z`);
  };
  som.efeito('iris', tI);
  linha.marca(tI, 'Íris');
  return cena;
}
