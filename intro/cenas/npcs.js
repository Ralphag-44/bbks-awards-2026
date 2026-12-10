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

export const NPC = {
  marina: { svg: marinaSVG, pele: '#f1e3da', roupa: '#f5f3ee' },
  daan: { svg: daanSVG, pele: '#e7ded8', roupa: '#efebe5' },
  cahara: { svg: caharaSVG, pele: '#e9cfba', roupa: '#e9cfba', luva: '#2b2627' },
};

/** coloca um dos três no palco (mesma âncora dos figurantes) */
export function npc(palco, camada, nome, props) {
  return palco.grupo(camada, props, { filtro: 'boil', conteudo: NPC[nome].svg() });
}
