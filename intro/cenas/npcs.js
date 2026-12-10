/* Os três de Prehevil (Fear & Hunger), desenhados no traço da turma a partir
   das referências em preinfo/referencias-fh/. Mesmo sistema de coordenadas
   dos figurantes do kit: cabeça em (0,0), ombros em y≈150, base em y=330,
   então os braços do kit encaixam igual (ombros em x≈±90, y 150).

   Marina: cabelo comprido ondulado com franja reta, olhos lilás com olheira,
           blusa branca de gola franzida e laço preto.
   Daan:   cabelo cinza-azulado bagunçado, tapa-olho, colete escuro, camisa
           branca com gravata de fita, ar cansado.
   Cahara: cabelo castanho na altura do queixo repartido no meio, rosto magro,
           couraça de couro sem manga com o desenho de tridente, luvas longas. */
import { COR } from '../motor/palco.js';

const T = COR.tinta;
const c = `stroke="${T}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const fio = (cor, w = 2.5, op = 0.6) => `fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"`;

// olho aberto com íris e olheira. lado = -1 (esquerda da tela) | 1
const olho = (x, iris, { cansado = false, fundo = false } = {}) => `
  ${fundo ? `<ellipse cx="${x}" cy="4" rx="24" ry="18" fill="#000" opacity=".12"/>` : ''}
  <path d="M${x - 18},${4} Q${x},${-10} ${x + 18},${4} Q${x},${16} ${x - 18},${4} Z" fill="#fbf8f4" ${c} stroke-width="3"/>
  <circle cx="${x}" cy="${cansado ? 5 : 4}" r="8.5" fill="${iris}"/><circle cx="${x}" cy="${cansado ? 5 : 4}" r="3.6" fill="${T}"/><circle cx="${x + 2.5}" cy="${cansado ? 2 : 1}" r="2" fill="#fff"/>
  <path d="M${x - 19},${cansado ? 1 : 3} Q${x},${cansado ? -8 : -11} ${x + 19},${cansado ? 1 : 3}" fill="none" stroke="${T}" stroke-width="${cansado ? 6 : 5}" stroke-linecap="round"/>
  <path d="M${x - 15},16 Q${x},25 ${x + 15},16" ${fio('#8a6f80', 3, 0.55)}/>
  <path d="M${x - 12},21 Q${x},28 ${x + 12},21" ${fio('#8a6f80', 2, 0.35)}/>`;

export function marinaSVG() {
  const P = '#f1e3da', H = '#5f5650', Hs = '#463f3a';
  return `<g>
    <!-- cabelo de trás, comprido e ondulado -->
    <path d="M-80,-40 C-124,20 -96,64 -124,112 C-142,160 -102,190 -122,242 C-104,284 -62,276 -50,254 L50,254 C62,276 104,284 122,242 C102,190 142,160 124,112 C96,64 124,20 80,-40 Z" fill="${H}" ${c}/>
    <path d="M-104,80 C-92,120 -118,150 -100,190 M104,80 C92,120 118,150 100,190 M-112,200 C-100,230 -110,250 -92,262 M112,200 C100,230 110,250 92,262" ${fio(Hs, 4, 0.8)}/>
    <!-- blusa branca de mangas bufantes -->
    <path d="M-124,330 C-132,240 -146,176 -112,132 C-92,112 -62,104 -36,100 L36,100 C62,104 92,112 112,132 C146,176 132,240 124,330 Z" fill="#f5f3ee" ${c}/>
    <path d="M-112,132 C-132,170 -128,220 -118,250 M112,132 C132,170 128,220 118,250" ${fio('#b9b4aa', 3, 0.9)}/>
    <path d="M-90,166 Q0,196 90,166" ${fio('#b9b4aa', 3, 0.9)}/>
    ${[200, 236, 272, 308].map((y) => `<circle cx="0" cy="${y}" r="5" fill="#fff" ${c} stroke-width="2.5"/>`).join('')}
    <path d="M-34,112 C-60,140 -80,150 -100,148" ${fio('#b9b4aa', 3, 0.7)}/>
    <!-- pescoço e gola franzida -->
    <path d="M-24,46 L-27,100 L27,100 L24,46 Z" fill="${P}" ${c}/>
    <path d="M-24,70 Q0,80 24,70" ${fio('#c9a898', 3, 0.5)}/>
    <path d="M-38,108 C-42,92 -36,76 -32,68 C-26,74 -20,66 -14,72 C-8,64 -2,72 4,66 C10,72 16,64 22,72 C28,66 32,74 32,68 C36,76 42,92 38,108 Z" fill="#fbfaf6" ${c} stroke-width="3"/>
    <path d="M-30,96 C-20,88 -10,98 0,90 C10,98 20,88 30,96" ${fio('#b9b4aa', 2.5, 0.9)}/>
    <!-- laço preto -->
    <path d="M0,110 C-14,96 -32,100 -30,112 C-28,124 -12,120 0,110 Z M0,110 C14,96 32,100 30,112 C28,124 12,120 0,110 Z" fill="#1d1a18" ${c} stroke-width="3"/>
    <path d="M-3,112 L-14,176 M3,112 L16,170" stroke="#1d1a18" stroke-width="5" stroke-linecap="round"/>
    <circle cx="0" cy="110" r="6" fill="#1d1a18"/>
    <!-- rosto -->
    <path d="M-62,-6 C-64,50 -38,84 0,86 C38,84 64,50 62,-6 C60,-60 30,-84 0,-84 C-30,-84 -60,-60 -62,-6 Z" fill="${P}" ${c}/>
    <path d="M-50,40 Q-40,62 -20,74" ${fio('#d8bfb2', 4, 0.6)}/>
    ${olho(-25, '#a99bc4')}${olho(25, '#a99bc4')}
    <path d="M-38,-20 Q-26,-24 -14,-20 M14,-20 Q26,-24 38,-20" ${fio(Hs, 3, 0.7)}/>
    <path d="M0,10 Q-5,28 0,34" ${fio('#b5938a', 3, 0.8)}/>
    <path d="M-12,52 Q0,48 12,52" fill="none" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M-9,55 Q0,60 9,55" fill="#d99a9a" opacity=".7"/>
    <!-- franja reta e mechas da frente -->
    <path d="M-72,-16 C-76,-80 -42,-104 0,-104 C42,-104 76,-80 72,-16 L62,-22 L48,-14 L34,-22 L18,-14 L2,-22 L-14,-14 L-30,-22 L-46,-14 L-60,-22 Z" fill="${H}" ${c}/>
    <path d="M-48,-90 C-52,-60 -46,-40 -46,-20 M-16,-100 C-18,-70 -14,-40 -14,-18 M18,-100 C18,-70 16,-40 18,-18 M50,-88 C50,-60 46,-40 46,-18" ${fio(Hs, 3, 0.8)}/>
    <path d="M-70,-26 C-92,20 -72,62 -90,112 C-74,134 -56,112 -60,82 C-54,42 -64,10 -58,-20 Z M70,-26 C92,20 72,62 90,112 C74,134 56,112 60,82 C54,42 64,10 58,-20 Z" fill="${H}" ${c}/>
  </g>`;
}

export function daanSVG() {
  const P = '#e7ded8', H = '#8e99a8', Hs = '#5f6a7a';
  return `<g>
    <!-- camisa branca e colete escuro -->
    <path d="M-118,330 C-124,220 -112,150 -76,122 C-60,110 -40,104 -30,102 L30,102 C40,104 60,110 76,122 C112,150 124,220 118,330 Z" fill="#efebe5" ${c}/>
    <path d="M-110,190 C-104,230 -112,280 -108,320 M110,190 C104,230 112,280 108,320" ${fio('#b5b0a8', 3, 0.9)}/>
    <path d="M-98,330 C-102,226 -96,164 -70,128 L-30,146 L-6,250 L-6,330 Z M98,330 C102,226 96,164 70,128 L30,146 L6,250 L6,330 Z" fill="#2d2a33" ${c}/>
    <path d="M-90,330 C-92,240 -88,180 -70,150" ${fio('#4a4652', 4, 0.9)}/>
    ${[262, 290, 318].map((y) => `<circle cx="-14" cy="${y}" r="5" fill="#8a8494" ${c} stroke-width="2"/><circle cx="14" cy="${y}" r="5" fill="#8a8494" ${c} stroke-width="2"/>`).join('')}
    <path d="M-72,220 L-40,214" stroke="#8a8494" stroke-width="5" stroke-linecap="round"/>
    <!-- pescoço, gola aberta e gravata de fita -->
    <path d="M-23,48 L-26,104 L26,104 L23,48 Z" fill="${P}" ${c}/>
    <path d="M-26,98 L-46,138 L-8,124 Z M26,98 L46,138 L8,124 Z" fill="#f7f4ef" ${c} stroke-width="3"/>
    <path d="M0,122 C-26,112 -30,132 -12,134 C-4,135 -2,128 0,122 C4,130 10,136 16,132 C30,128 22,112 0,122" fill="none" stroke="#b9b3c4" stroke-width="6"/>
    <path d="M-4,128 C-10,160 -16,190 -12,222 M4,128 C10,160 8,192 14,218" stroke="#b9b3c4" stroke-width="5" stroke-linecap="round" fill="none"/>
    <!-- rosto cansado -->
    <path d="M-60,-6 C-62,50 -36,84 0,86 C36,84 62,50 60,-6 C58,-60 30,-84 0,-84 C-30,-84 -58,-60 -60,-6 Z" fill="${P}" ${c}/>
    <path d="M-48,36 Q-40,62 -20,74 M48,36 Q40,62 20,74" ${fio('#c9b9b0', 4, 0.6)}/>
    ${olho(-25, '#9aa3ad', { cansado: true })}
    <!-- tapa-olho e a tira -->
    <path d="M-62,-34 L64,-12" stroke="${T}" stroke-width="5"/>
    <path d="M8,-10 Q26,-18 44,-10 Q50,14 26,24 Q4,14 8,-10 Z" fill="#1d1a18" ${c}/>
    <path d="M-38,-22 L-12,-18" stroke="${Hs}" stroke-width="4" stroke-linecap="round"/>
    <path d="M0,10 Q-6,28 2,34" ${fio('#a8938a', 3, 0.8)}/>
    <path d="M-14,54 L14,52" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/>
    <!-- cabelo bagunçado caindo na testa -->
    <path d="M-70,10 C-82,-70 -40,-104 6,-102 C54,-100 84,-70 72,0 L64,-30 L58,6 L46,-40 L34,-8 L20,-48 L4,-12 L-10,-46 L-24,-6 L-38,-44 L-52,4 L-60,-26 Z" fill="${H}" ${c}/>
    <path d="M-72,-10 C-84,20 -76,40 -70,52 L-60,20 Z M72,-10 C84,20 78,40 72,52 L62,18 Z" fill="${H}" ${c}/>
    <path d="M-40,-90 C-30,-70 -34,-56 -38,-44 M2,-98 C10,-80 6,-60 4,-12 M40,-90 C46,-70 42,-56 46,-40" ${fio(Hs, 3, 0.8)}/>
  </g>`;
}

export function caharaSVG() {
  const P = '#e9cfba', H = '#5a4a3f', Hs = '#3c312a', L = '#a2683e', Ls = '#7a4c2c', F = '#2b2627';
  return `<g>
    <!-- ombros e braços de fora -->
    <path d="M-136,330 C-140,204 -116,132 -62,112 L62,112 C116,132 140,204 136,330 Z" fill="${P}" ${c}/>
    <path d="M-120,180 C-104,160 -96,150 -84,146 M120,180 C104,160 96,150 84,146" ${fio('#c29a80', 4, 0.8)}/>
    <!-- couraça de couro sem manga -->
    <path d="M-92,330 C-96,226 -94,160 -72,122 C-46,108 46,108 72,122 C94,160 96,226 92,330 Z" fill="${L}" ${c}/>
    <path d="M-30,110 Q0,132 30,110" fill="${P}" ${c} stroke-width="3"/>
    <path d="M-80,300 C-84,230 -82,180 -70,140" ${fio(Ls, 6, 0.9)}/><path d="M80,300 C84,230 82,180 70,140" ${fio(Ls, 6, 0.9)}/>
    <!-- o desenho de tridente / galhos -->
    <g fill="none" stroke="${F}" stroke-width="9" stroke-linecap="round">
      <path d="M0,132 V318"/>
      <path d="M0,170 C-28,180 -50,162 -58,140 M0,170 C28,180 50,162 58,140"/>
      <path d="M0,218 C-38,228 -62,208 -72,186 M0,218 C38,228 62,208 72,186"/>
      <path d="M0,266 C-34,274 -56,260 -66,242 M0,266 C34,274 56,260 66,242"/>
    </g>
    <rect x="-96" y="302" width="192" height="28" fill="${Ls}" ${c}/>
    <!-- pescoço -->
    <path d="M-26,46 L-30,114 L30,114 L26,46 Z" fill="${P}" ${c}/>
    <path d="M-14,90 L0,112 L14,90" ${fio('#c29a80', 3, 0.7)}/>
    <!-- rosto magro, olhos fundos -->
    <path d="M-60,-4 C-62,48 -36,86 0,88 C36,86 62,48 60,-4 C58,-60 30,-84 0,-84 C-30,-84 -58,-60 -60,-4 Z" fill="${P}" ${c}/>
    <path d="M-48,26 Q-40,52 -26,64 M48,26 Q40,52 26,64" ${fio('#b98f78', 4, 0.7)}/>
    ${olho(-25, '#8f9c8a', { cansado: true, fundo: true })}${olho(25, '#8f9c8a', { cansado: true, fundo: true })}
    <path d="M-44,-16 L-10,-12 M44,-16 L10,-12" stroke="${Hs}" stroke-width="7" stroke-linecap="round"/>
    <path d="M0,8 Q-7,30 2,36" ${fio('#a07a66', 3, 0.85)}/>
    <path d="M-15,56 Q0,52 15,56" fill="none" stroke="${T}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M-10,72 Q0,76 10,72" ${fio('#a07a66', 2.5, 0.6)}/>
    <!-- cabelo repartido no meio, caindo até o queixo -->
    <path d="M-74,62 C-92,-30 -66,-104 0,-102 C66,-104 92,-30 74,62 L64,34 C66,0 56,-40 34,-62 C22,-46 10,-40 0,-62 C-10,-40 -22,-46 -34,-62 C-56,-40 -66,0 -64,34 Z" fill="${H}" ${c}/>
    <path d="M-62,-30 C-78,10 -70,46 -80,74 L-62,52 Z M62,-30 C78,10 70,46 80,74 L62,52 Z" fill="${H}" ${c}/>
    <path d="M-30,-60 C-44,-30 -52,-4 -54,24 M30,-60 C44,-30 52,-4 54,24 M-6,-92 C-20,-70 -30,-60 -34,-62 M6,-92 C20,-70 30,-60 34,-62" ${fio(Hs, 3, 0.85)}/>
  </g>`;
}

/* ---------- bustos no mesmo formato das caricaturas da turma ----------
   Caixa 600×700, âncora (300,350), cabeça grande, ombros em y≈560: ficam do
   mesmo tamanho da Lua e do Labubu e usam os mesmos ombros dos braços
   ([150,560] e [450,560]). */
const olhoG = (x, y, iris, op = {}, s = 1.6) => `<g transform="translate(${x} ${y - 4 * s}) scale(${s})">${olho(0, iris, op)}</g>`;

export function marinaBusto() {
  const P = '#efe4dc', Ps = '#d9c4b8', H = '#6a625c', Hs = '#4b443f', B = '#f4f2ec', Bs = '#c9c4ba';
  const cachos = (l) => [440, 500, 560, 620].map((y, k) => `<path d="M${300 + l * (150 + (k % 2) * 14)},${y} c${l * 22},-6 ${l * 26},22 ${l * 8},30 c${-l * 14},6 ${-l * 22},-10 ${-l * 12},-20" ${fio(Hs, 4, 0.85)}/>`).join('');
  return `<g>
    <!-- cabelo de trás: volumoso, ondulado, com cachos até os ombros -->
    <path d="M152,250 C118,330 150,380 118,440 C92,500 140,546 108,606 C92,660 150,700 196,668 L404,668 C450,700 508,660 492,606 C460,546 508,500 482,440 C450,380 482,330 448,250 C426,150 370,118 300,118 C230,118 174,150 152,250 Z" fill="${H}" ${c}/>
    ${cachos(-1)}${cachos(1)}
    <!-- blusa branca de ombros bufantes -->
    <path d="M28,700 C28,612 70,560 170,540 C210,532 240,528 262,522 L338,522 C360,528 390,532 430,540 C530,560 572,612 572,700 Z" fill="${B}" ${c}/>
    <path d="M118,566 C88,604 78,650 82,700 M482,566 C512,604 522,650 518,700" ${fio(Bs, 4, 0.9)}/>
    <path d="M150,600 Q300,644 450,600" ${fio(Bs, 4, 0.9)}/>
    <path d="M300,600 V700" ${fio(Bs, 3, 0.7)}/>
    ${[618, 656, 694].map((y) => `<circle cx="300" cy="${y}" r="6" fill="#fff" ${c} stroke-width="3"/>`).join('')}
    <!-- pescoço e gola alta franzida -->
    <path d="M268,420 L264,532 L336,532 L332,420 Z" fill="${P}" ${c}/>
    <path d="M268,452 Q300,466 332,452" ${fio(Ps, 4, 0.8)}/>
    <path d="M248,534 C244,508 250,488 256,474 L268,486 L278,470 L290,484 L300,468 L310,484 L322,470 L332,486 L344,474 C350,488 356,508 352,534 Z" fill="#fbfaf6" ${c} stroke-width="4"/>
    <path d="M256,512 C270,502 284,516 300,504 C316,516 330,502 344,512" ${fio(Bs, 3, 0.9)}/>
    <!-- laço preto com as fitas -->
    <path d="M300,540 C280,518 248,524 252,544 C256,564 284,558 300,540 Z M300,540 C320,518 352,524 348,544 C344,564 316,558 300,540 Z" fill="#1d1a18" ${c} stroke-width="3"/>
    <path d="M296,546 L276,640 M304,546 L326,630" stroke="#1d1a18" stroke-width="6" stroke-linecap="round"/>
    <circle cx="300" cy="540" r="9" fill="#1d1a18"/>
    <!-- rosto pálido -->
    <path d="M200,320 C198,420 248,478 300,480 C352,478 402,420 400,320 C398,230 356,190 300,190 C244,190 202,230 200,320 Z" fill="${P}" ${c}/>
    <path d="M216,380 Q228,430 262,458 M384,380 Q372,430 338,458" ${fio(Ps, 5, 0.7)}/>
    <ellipse cx="240" cy="398" rx="20" ry="10" fill="#e8a8a8" opacity=".35"/><ellipse cx="360" cy="398" rx="20" ry="10" fill="#e8a8a8" opacity=".35"/>
    ${olhoG(255, 345, '#a597c9')}${olhoG(345, 345, '#a597c9')}
    <path d="M300,368 Q292,392 300,402" ${fio('#b5938a', 3.5, 0.85)}/>
    <path d="M282,432 Q300,426 318,432" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>
    <path d="M287,436 Q300,444 313,436" fill="#d99a9a" opacity=".7"/>
    <!-- franja reta e o topo -->
    <path d="M188,322 C176,210 230,150 300,150 C370,150 424,210 412,322 L400,300 L386,312 L372,298 L356,310 L340,296 L324,308 L308,294 L292,308 L276,296 L260,310 L244,298 L228,312 L212,300 Z" fill="${H}" ${c}/>
    <path d="M236,176 C230,220 232,260 236,296 M276,158 C272,210 274,260 276,294 M324,158 C328,210 326,260 324,294 M364,176 C370,220 368,260 364,296" ${fio(Hs, 4, 0.8)}/>
    <!-- mechas da frente emoldurando o rosto -->
    <path d="M198,300 C170,360 192,424 166,484 C148,534 174,580 202,562 C218,520 202,470 216,420 C224,380 212,340 216,302 Z M402,300 C430,360 408,424 434,484 C452,534 426,580 398,562 C382,520 398,470 384,420 C376,380 388,340 384,302 Z" fill="${H}" ${c}/>
    <path d="M190,360 C182,420 188,470 178,520 M410,360 C418,420 412,470 422,520" ${fio(Hs, 3.5, 0.8)}/>
  </g>`;
}

export function caharaBusto() {
  const P = '#e6cbb5', Ps = '#b98f78', H = '#6b5f55', Hs = '#463d36', L = '#a2683e', Ls = '#7a4c2c', F = '#2b2627';
  return `<g>
    <!-- ombros de fora, musculosos -->
    <path d="M30,700 C34,620 74,562 180,540 L420,540 C526,562 566,620 570,700 Z" fill="${P}" ${c}/>
    <path d="M112,560 C80,600 70,650 72,700 M488,560 C520,600 530,650 528,700" ${fio(Ps, 5, 0.85)}/>
    <path d="M86,590 C110,570 140,566 160,580 M514,590 C490,570 460,566 440,580" ${fio(Ps, 4, 0.7)}/>
    <!-- couraça de couro sem manga, com o desenho de árvore/tridente -->
    <path d="M118,700 C116,620 128,568 170,546 C212,536 250,546 270,558 L330,558 C350,546 388,536 430,546 C472,568 484,620 482,700 Z" fill="${L}" ${c}/>
    <path d="M140,700 C138,630 146,590 172,566 M460,700 C462,630 454,590 428,566" ${fio(Ls, 7, 0.9)}/>
    <path d="M258,548 L300,606 L342,548 Z" fill="${P}" ${c} stroke-width="4"/>
    <g fill="none" stroke="${F}" stroke-width="10" stroke-linecap="round">
      <path d="M300,616 V700"/>
      <path d="M300,640 C262,650 230,632 216,604 M300,640 C338,650 370,632 384,604"/>
      <path d="M300,682 C250,692 212,672 196,644 M300,682 C350,692 388,672 404,644"/>
    </g>
    <!-- pescoço grosso -->
    <path d="M264,428 L256,556 L344,556 L336,428 Z" fill="${P}" ${c}/>
    <path d="M276,470 L270,540 M324,470 L330,540" ${fio(Ps, 4, 0.7)}/>
    <!-- rosto magro, maçãs fundas -->
    <path d="M206,318 C204,410 250,474 300,478 C350,474 396,410 394,318 C392,232 352,192 300,192 C248,192 208,232 206,318 Z" fill="${P}" ${c}/>
    <path d="M222,366 Q234,420 262,448 M378,366 Q366,420 338,448" ${fio(Ps, 6, 0.8)}/>
    <path d="M236,392 Q246,408 256,412 M364,392 Q354,408 344,412" ${fio(Ps, 4, 0.6)}/>
    ${olhoG(256, 342, '#9aa89a', { cansado: true, fundo: true }, 1.5)}${olhoG(344, 342, '#9aa89a', { cansado: true, fundo: true }, 1.5)}
    <path d="M220,310 L282,318 M380,310 L318,318" stroke="${Hs}" stroke-width="10" stroke-linecap="round"/>
    <path d="M300,352 Q288,392 302,404" ${fio('#a07a66', 3.5, 0.9)}/>
    <path d="M278,436 Q300,430 322,436" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>
    <path d="M284,456 Q300,462 316,456" ${fio('#a07a66', 3, 0.6)}/>
    <!-- cabelo bagunçado, repartido no meio, até o queixo -->
    <path d="M192,372 C164,236 214,156 300,156 C386,156 436,236 408,372 L396,334 C400,276 382,238 352,214 C336,240 318,246 300,212 C282,246 264,240 248,214 C218,238 200,276 204,334 Z" fill="${H}" ${c}/>
    <path d="M206,270 C180,336 190,400 172,470 L194,448 L198,484 L216,432 C210,380 214,330 224,286 Z M394,270 C420,336 410,400 428,470 L406,448 L402,484 L384,432 C390,380 386,330 376,286 Z" fill="${H}" ${c}/>
    <path d="M232,178 C222,166 214,162 204,164 C216,170 222,182 226,196 M368,178 C378,166 386,162 396,164 C384,170 378,182 374,196" fill="${H}" ${c} stroke-width="4"/>
    <path d="M260,190 C240,220 226,260 222,300 M340,190 C360,220 374,260 378,300 M300,170 C286,190 280,200 274,218 M300,170 C314,190 320,200 326,218" ${fio(Hs, 4, 0.85)}/>
  </g>`;
}

export const NPC = {
  marina: { svg: marinaBusto, pele: '#efe4dc', roupa: '#f4f2ec', ancora: [300, 350] },
  daan: { svg: daanSVG, pele: '#e7ded8', roupa: '#efebe5' },
  cahara: { svg: caharaBusto, pele: '#e6cbb5', roupa: '#e6cbb5', luva: '#2b2627', ancora: [300, 350] },
};

/** coloca um dos três no palco. Marina e Cahara são bustos com a mesma âncora
 *  das caricaturas (300,350); o Daan usa a âncora dos figurantes (cabeça em 0,0). */
export function npc(palco, camada, nome, props) {
  return palco.grupo(camada, props, { filtro: 'boil', conteudo: NPC[nome].svg(), ancora: NPC[nome].ancora || [0, 0] });
}
