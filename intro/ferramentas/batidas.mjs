#!/usr/bin/env node
/* Acha o BPM e a primeira batida de uma música, para encaixar a animação nela.

   Uso:  node intro/ferramentas/batidas.mjs intro/assets/musica/minha.mp3

   Mostra o BPM e o instante da 1ª batida, e grava <arquivo>.batidas.json com
   a lista de batidas. Depois, no roteiro.js:
     export const config = { bpm: <BPM>, inicioBatida: <1ª batida>, ... };
     som.musica('assets/musica/minha.mp3');
   e B(n) / C(c) passam a cair nas batidas da música.
   Confira no estúdio: a detecção pode errar pelo dobro ou pela metade
   (ex.: 70 em vez de 140); nesse caso use --min/--max para limitar. */
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const arq = args.find((a) => !a.startsWith('--'));
const opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : Number(args[i + 1]); };
if (!arq) { console.error('uso: node batidas.mjs <música> [--min 80] [--max 170]'); process.exit(1); }
const MIN = opt('min', 75), MAX = opt('max', 175);

const SR = 22050, HOP = 256, JAN = 1024;
const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', arq, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1 << 30 });
const x = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length / 4);
const dur = x.length / SR;

// envelope de ataques: aumento de energia (log) em duas faixas, graves e agudos
const nq = Math.floor((x.length - JAN) / HOP);
const env = new Float32Array(nq), grave = new Float32Array(nq);
let antG = 0, antA = 0, lp = 0, antEg = 0;
for (let q = 0; q < nq; q++) {
  let eg = 0, ea = 0;
  for (let i = q * HOP, f = i + JAN; i < f; i++) {
    lp += 0.06 * (x[i] - lp); // passa-baixa simples: separa graves (bumbo) do resto
    eg += lp * lp; const h = x[i] - lp; ea += h * h;
  }
  const g = Math.log(1e-9 + eg), a = Math.log(1e-9 + ea);
  env[q] = Math.max(0, g - antG) * 1.5 + Math.max(0, a - antA);
  grave[q] = Math.max(0, eg - antEg); // linear: o bumbo, mais forte, pesa mais que as notas do baixo
  antG = g; antA = a; antEg = eg;
}
// tira a média móvel (deixa só os picos)
const lim = new Float32Array(nq);
for (let q = 0; q < nq; q++) {
  let s = 0, n = 0;
  for (let k = Math.max(0, q - 20); k < Math.min(nq, q + 20); k++) { s += env[k]; n++; }
  lim[q] = Math.max(0, env[q] - s / n);
}

// autocorrelação nos períodos possíveis, com preferência leve por ~120 BPM
const qps = SR / HOP;
let melhor = { bpm: 0, nota: -1 };
for (let bpm = MIN; bpm <= MAX; bpm += 0.1) {
  const lag = (60 / bpm) * qps;
  let s = 0;
  for (const mult of [1, 2, 4]) {
    const L = lag * mult, Li = Math.floor(L), fr = L - Li;
    for (let q = 0; q + Li + 1 < nq; q++) s += lim[q] * (lim[q + Li] * (1 - fr) + lim[q + Li + 1] * fr) / mult;
  }
  const nota = s * Math.exp(-0.5 * (Math.log2(bpm / 120) / 0.9) ** 2);
  if (nota > melhor.nota) melhor = { bpm, nota };
}
const bpm = Math.round(melhor.bpm * 10) / 10;
const per = (60 / bpm) * qps;

// fase: deslocamento que mais coincide com os ataques do grave (o bumbo marca o tempo;
// chimbal e caixa caem muito no contratempo e puxariam meia batida para o lado)
let fase = 0, mf = -1;
for (let f = 0; f < per; f += 0.25) {
  let s = 0;
  for (let k = f; k < nq; k += per) s += grave[Math.round(k)] || 0;
  if (s > mf) { mf = s; fase = f; }
}
const inicio = Math.round((((fase * HOP + JAN * 0.5) / SR) % (60 / bpm)) * 1000) / 1000;
const batidas = [];
for (let t = inicio; t < dur; t += 60 / bpm) batidas.push(Math.round(t * 1000) / 1000);

writeFileSync(arq + '.batidas.json', JSON.stringify({ arquivo: arq, bpm, inicioBatida: inicio, duracao: dur, batidas }, null, 1));
console.log(`${arq}\n  duração ${dur.toFixed(1)} s\n  BPM ${bpm}  (1 batida = ${(60 / bpm).toFixed(3)} s, 1 compasso = ${(240 / bpm).toFixed(3)} s)\n  1ª batida em ${inicio} s\n\n  no roteiro.js:  export const config = { bpm: ${bpm}, inicioBatida: ${inicio}, fps: 30, duracao: ${dur.toFixed(1)} };\n  gravado ${arq}.batidas.json`);
