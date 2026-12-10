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
    <path d="M118,700 C110,628 128,582 186,558 C220,544 244,532 262,522 L338,522 C356,532 380,544 414,558 C472,582 490,628 482,700 Z" fill="${B}" ${c}/>
    <path d="M168,572 C146,606 140,650 142,700 M432,572 C454,606 460,650 458,700" ${fio(Bs, 4, 0.9)}/>
    <path d="M186,604 Q300,640 414,604" ${fio(Bs, 4, 0.9)}/>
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
    <path d="M188,322 C172,214 226,146 300,146 C374,146 428,214 412,322 Q404,298 390,306 Q378,290 362,302 Q348,286 332,298 Q316,284 300,296 Q284,284 268,298 Q252,286 238,302 Q222,290 210,306 Q196,298 188,322 Z" fill="${H}" ${c}/>
    <path d="M226,186 C214,214 226,250 220,290 M262,164 C252,200 266,240 258,286 M300,154 C292,196 306,240 298,280 M338,164 C348,200 334,240 342,286 M374,186 C386,214 374,250 380,290" ${fio(Hs, 3.5, 0.75)}/>
    <path d="M240,168 C262,156 290,154 312,158" ${fio('#8a827b', 5, 0.5)}/>
    <!-- mechas da frente emoldurando o rosto -->
    <path d="M198,300 C170,360 192,424 166,484 C148,534 174,580 202,562 C218,520 202,470 216,420 C224,380 212,340 216,302 Z M402,300 C430,360 408,424 434,484 C452,534 426,580 398,562 C382,520 398,470 384,420 C376,380 388,340 384,302 Z" fill="${H}" ${c}/>
    <path d="M190,360 C182,420 188,470 178,520 M410,360 C418,420 412,470 422,520" ${fio(Hs, 3.5, 0.8)}/>
  </g>`;
}

export function caharaBusto() {
  // referência: cabelo cinza-castanho bagunçado repartido no meio até o queixo,
  // rosto comprido e magro, olhos claros cansados, ombros de fora musculosos,
  // couraça de couro sem manga com o desenho de tridente/galhos, luvas compridas
  const P = '#e3c6ae', Ps = '#b38a72', H = '#5e554e', Hs = '#3c3530', L = '#9c6439', Ls = '#6e4426', F = '#2b2627';
  const lado = (d) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (m, x, y) => `${600 - Number(x)},${y}`);
  const mechaE = 'M300,164 C258,162 218,184 204,232 C192,274 198,330 188,382 C182,420 170,452 150,474 C186,472 204,446 214,416 C216,446 210,474 198,498 C230,478 238,436 234,394 C242,352 238,304 250,266 C262,230 280,204 300,190 Z';
  return `<g>
    <!-- cabelo de trás, aparecendo dos lados do pescoço -->
    <path d="M200,300 C184,200 232,150 300,150 C368,150 416,200 400,300 L418,430 C420,458 404,476 388,480 L212,480 C196,476 180,458 182,430 Z" fill="${Hs}" ${c}/>
    <!-- trapézio, ombros e deltoides de fora -->
    <path d="M108,700 C108,640 124,598 164,576 C202,558 234,542 262,524 L338,524 C366,542 398,558 436,576 C476,598 492,640 492,700 Z" fill="${P}" ${c}/>
    <path d="M164,576 C140,606 132,650 132,700 M436,576 C460,606 468,650 468,700" ${fio(Ps, 5, 0.9)}/>
    <!-- couraça de couro sem manga, com costura -->
    <path d="M160,700 C156,640 160,600 176,570 C206,558 238,552 260,548 L300,604 L340,548 C362,552 394,558 424,570 C440,600 444,640 440,700 Z" fill="${L}" ${c}/>
    <path d="M178,700 C174,646 178,608 192,584 M422,700 C426,646 422,608 408,584" fill="none" stroke="${Ls}" stroke-width="4" stroke-dasharray="10 8"/>
    <path d="M268,560 L300,600 L332,560" fill="none" stroke="${Ls}" stroke-width="4" stroke-dasharray="8 7"/>
    <!-- o desenho de tridente: um tronco no meio e galhos subindo para os lados -->
    <g fill="none" stroke="${F}" stroke-width="9" stroke-linecap="round">
      <path d="M300,612 V700"/>
      <path d="M300,636 C282,632 270,618 266,600 M300,636 C318,632 330,618 334,600"/>
      <path d="M300,662 C268,660 244,640 234,608 M300,662 C332,660 356,640 366,608"/>
      <path d="M300,690 C256,690 222,668 206,630 M300,690 C344,690 378,668 394,630"/>
    </g>
    <!-- pescoço forte -->
    <path d="M262,428 L256,540 C280,556 320,556 344,540 L338,428 Z" fill="${P}" ${c}/>
    <path d="M272,452 L286,530 M328,452 L314,530" ${fio(Ps, 4, 0.7)}/>
    <!-- rosto comprido e magro -->
    <path d="M214,316 C212,410 252,478 300,484 C348,478 388,410 386,316 C384,236 350,196 300,196 C250,196 216,236 214,316 Z" fill="${P}" ${c}/>
    <path d="M232,418 C250,462 280,480 300,482 C320,480 350,462 368,418 C350,450 322,466 300,466 C278,466 250,450 232,418 Z" fill="#b8987f" opacity=".35"/>
    <path d="M228,362 Q238,410 262,440 M372,362 Q362,410 338,440" ${fio(Ps, 6, 0.85)}/>
    <path d="M236,382 Q250,400 262,404 M364,382 Q350,400 338,404" ${fio(Ps, 4, 0.6)}/>
    ${olhoG(258, 338, '#a9b8a6', { cansado: true, fundo: true }, 1.35)}${olhoG(342, 338, '#a9b8a6', { cansado: true, fundo: true }, 1.35)}
    <path d="M226,306 C246,296 266,298 286,306 M374,306 C354,296 334,298 314,306" stroke="${Hs}" stroke-width="9" stroke-linecap="round" fill="none"/>
    <path d="M300,330 L295,390 Q300,402 312,397" ${fio('#9a7460', 3.5, 0.9)}/>
    <path d="M280,432 Q300,427 320,432" fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round"/>
    <path d="M286,450 Q300,455 314,450" ${fio('#9a7460', 3, 0.6)}/>
    <!-- cabelo da frente: repartido no meio, caindo bagunçado até o queixo -->
    <path d="M206,236 C200,190 246,152 300,150 C354,152 400,190 394,236 C376,200 338,184 300,190 C262,184 224,200 206,236 Z" fill="${H}" ${c}/>
    <path d="${mechaE}" fill="${H}" ${c}/><path d="${lado(mechaE)}" fill="${H}" ${c}/>
    <path d="M250,190 C236,226 226,270 222,320 M266,206 C256,240 252,280 248,318 M350,190 C364,226 374,270 378,320 M334,206 C344,240 348,280 352,318" ${fio(Hs, 3.5, 0.85)}/>
    <path d="M196,420 C188,450 176,468 160,478 M404,420 C412,450 424,468 440,478 M226,420 C226,450 218,474 206,492 M374,420 C374,450 382,474 394,492" ${fio(Hs, 3, 0.8)}/>
    <path d="M286,176 C270,170 254,174 244,184 M314,176 C330,170 346,174 356,184" ${fio(Hs, 3, 0.7)}/>
  </g>`;
}

/* Taylor (referências em preinfo/referencias-taylor/, fotos da Eras Tour):
   loira de ondas soltas na altura dos ombros, franja reta cobrindo a testa,
   olhos azuis com delineado gatinho, batom vermelho, body de paetê
   (era Lover: degradê rosa → azul, cheio de brilhinhos) e gargantilha brilhante. */
export function taylorBusto() {
  const P = '#f7dfd0', Ps = '#e2b9a4', H = '#ecc97f', Hs = '#c79c52', Hl = '#f8e4ae';
  const onda = (l) => [400, 460, 520, 580].map((y, k) => `<path d="M${300 + l * (140 + (k % 2) * 18)},${y} c${l * 24},10 ${l * 18},34 ${l * -2},44" ${fio(Hs, 4, 0.9)}/>`).join('');
  const brilhos = Array.from({ length: 34 }, (_, k) => {
    const x = 150 + ((k * 97) % 300), y = 560 + ((k * 53) % 140);
    return `<circle cx="${x}" cy="${y}" r="${3 + (k % 3) * 2}" fill="${['#fff', '#fdf0a6', '#bfe6ff', '#ffd1ec'][k % 4]}" opacity=".9"/>`;
  }).join('');
  const estrela = (x, y, r) => `<path d="M${x},${y - r} L${x + r * 0.28},${y - r * 0.28} L${x + r},${y} L${x + r * 0.28},${y + r * 0.28} L${x},${y + r} L${x - r * 0.28},${y + r * 0.28} L${x - r},${y} L${x - r * 0.28},${y - r * 0.28} Z" fill="#fff" opacity=".95"/>`;
  // olho com delineado gatinho e íris azul
  const olhoT = (x, l) => `<g transform="translate(${x} 342) scale(1.55)">
    <path d="M-18,4 Q0,-11 18,4 Q0,15 -18,4 Z" fill="#fbf8f4" ${c} stroke-width="3"/>
    <circle cx="0" cy="3" r="8.5" fill="#5aa0d6"/><circle cx="0" cy="3" r="3.6" fill="${T}"/><circle cx="2.5" cy="0" r="2" fill="#fff"/>
    <path d="M${-19 * l},3 Q0,-13 ${19 * l},1 L${27 * l},-7" fill="none" stroke="${T}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
    ${[-10, -2, 6].map((dx) => `<path d="M${dx * l},-8 l${-2 * l},-6" stroke="${T}" stroke-width="2.5"/>`).join('')}</g>`;
  return `<g>
    <!-- cabelo de trás: ondas soltas até o ombro -->
    <path d="M160,250 C130,330 160,380 136,440 C116,500 150,560 132,610 C170,640 230,628 250,600 L350,600 C370,628 430,640 468,610 C450,560 484,500 464,440 C440,380 470,330 440,250 C420,150 370,120 300,120 C230,120 180,150 160,250 Z" fill="${H}" ${c}/>
    ${onda(-1)}${onda(1)}
    <!-- body de paetê, decote em V, ombros finos -->
    <defs><linearGradient id="tayPaete" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6b3d6"/><stop offset=".55" stop-color="#c7b6f0"/><stop offset="1" stop-color="#8fc8f2"/></linearGradient></defs>
    <path d="M124,700 C118,630 140,586 196,566 C230,554 250,546 262,540 L300,620 L338,540 C350,546 370,554 404,566 C460,586 482,630 476,700 Z" fill="url(#tayPaete)" ${c}/>
    ${brilhos}${estrela(190, 640, 14)}${estrela(410, 610, 12)}${estrela(330, 680, 10)}
    <!-- pescoço, colo e gargantilha brilhante -->
    <path d="M268,420 L264,540 L300,620 L336,540 L332,420 Z" fill="${P}" ${c}/>
    <path d="M272,452 Q300,466 328,452" ${fio(Ps, 4, 0.8)}/>
    <path d="M266,500 Q300,516 334,500" fill="none" stroke="#e9f3ff" stroke-width="9" stroke-linecap="round"/>
    <path d="M266,500 Q300,516 334,500" fill="none" stroke="${T}" stroke-width="2" stroke-dasharray="3 6"/>
    <!-- rosto -->
    <path d="M204,316 C202,416 250,474 300,478 C350,474 398,416 396,316 C394,230 356,192 300,192 C244,192 206,230 204,316 Z" fill="${P}" ${c}/>
    <path d="M220,380 Q232,428 264,454 M380,380 Q368,428 336,454" ${fio(Ps, 5, 0.7)}/>
    <ellipse cx="238" cy="394" rx="22" ry="11" fill="#f2a0a8" opacity=".45"/><ellipse cx="362" cy="394" rx="22" ry="11" fill="#f2a0a8" opacity=".45"/>
    ${olhoT(254, -1)}${olhoT(346, 1)}
    <path d="M300,362 Q292,390 302,400" ${fio('#c48f7c', 3.5, 0.85)}/>
    <!-- batom vermelho, sorrisinho -->
    <path d="M276,428 Q290,420 300,426 Q310,420 324,428 Q312,446 300,446 Q288,446 276,428 Z" fill="#c8102e" ${c} stroke-width="3"/>
    <path d="M278,429 Q300,436 322,429" fill="none" stroke="#7a0a1c" stroke-width="2.5"/>
    <!-- franja reta cobrindo a testa e o topo -->
    <path d="M190,318 C176,210 228,148 300,148 C372,148 424,210 410,318 C400,300 392,292 384,296 C376,276 362,282 352,290 C344,270 326,276 316,286 C306,268 290,270 282,286 C270,272 252,276 246,292 C234,282 220,286 214,300 C206,296 198,304 190,318 Z" fill="${H}" ${c}/>
    <path d="M232,190 C224,222 232,256 226,290 M268,170 C260,206 272,244 266,284 M304,160 C298,200 310,240 304,282 M340,170 C348,206 336,244 344,286 M374,192 C382,222 374,256 380,292" ${fio(Hs, 3.5, 0.75)}/>
    <path d="M244,174 C268,160 300,158 330,166" ${fio(Hl, 7, 0.8)}/>
    <!-- mechas da frente, onduladas -->
    <path d="M198,300 C172,350 196,400 170,452 C150,500 168,546 200,540 C214,500 200,462 214,420 C224,384 212,342 216,302 Z M402,300 C428,350 404,400 430,452 C450,500 432,546 400,540 C386,500 400,462 386,420 C376,384 388,342 384,302 Z" fill="${H}" ${c}/>
    <path d="M188,360 C180,410 190,460 180,510 M412,360 C420,410 410,460 420,510" ${fio(Hs, 3.5, 0.8)}/>
    <path d="M196,330 C190,360 196,390 190,420" ${fio(Hl, 5, 0.7)}/>
  </g>`;
}

export const NPC = {
  taylor: { svg: taylorBusto, pele: '#f7dfd0', roupa: '#d9b8ee', ancora: [300, 350] },
  marina: { svg: marinaBusto, pele: '#efe4dc', roupa: '#f4f2ec', ancora: [300, 350] },
  daan: { svg: daanSVG, pele: '#e7ded8', roupa: '#efebe5' },
  cahara: { svg: caharaBusto, pele: '#e6cbb5', roupa: '#e6cbb5', luva: '#2b2627', ancora: [300, 350] },
};

/** coloca um dos três no palco. Marina e Cahara são bustos com a mesma âncora
 *  das caricaturas (300,350); o Daan usa a âncora dos figurantes (cabeça em 0,0). */
export function npc(palco, camada, nome, props) {
  return palco.grupo(camada, props, { filtro: 'boil', conteudo: NPC[nome].svg(), ancora: NPC[nome].ancora || [0, 0] });
}
