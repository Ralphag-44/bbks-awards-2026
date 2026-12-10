/* Som: efeitos, trilha e música presos na mesma linha do tempo da imagem.

   - Efeitos são sintetizados (Web Audio), sem arquivos nem licença:
     chicote, splash, pop, tique, papel, iris, impacto, prato, tambor,
     sino, fanfarra, subida.
   - A trilha provisória é gerada nota a nota a partir do BPM da linha,
     então os cortes caem exatamente na batida. Para usar uma música de
     verdade: som.musica('assets/musica/arquivo.mp3', {...}) e rode
     ferramentas/batidas.mjs no arquivo para achar o BPM e a 1ª batida.
   - A mesma lista de deixas toca ao vivo no estúdio e é renderizada
     num OfflineAudioContext para o vídeo final (som idêntico). */
import { sorteio } from './tempo.js';

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const ruidos = new WeakMap();
function bufRuido(ctx) {
  if (!ruidos.has(ctx)) {
    const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = b.getChannelData(0), r = sorteio(99);
    for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
    ruidos.set(ctx, b);
  }
  return ruidos.get(ctx);
}
function ruido(ctx, when, dur, off = 0) {
  const s = ctx.createBufferSource();
  s.buffer = bufRuido(ctx); s.loop = true;
  s.start(Math.max(0, when), off % 1.5); s.stop(Math.max(0, when) + dur + 0.05);
  return s;
}
function ganho(ctx, when, pico, ataque, queda, sustenta = 0) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(pico, when + ataque);
  g.gain.setValueAtTime(pico, when + ataque + sustenta);
  g.gain.exponentialRampToValueAtTime(0.0001, when + ataque + sustenta + queda);
  return g;
}
function filtro(ctx, tipo, f, q = 1) { const b = ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; return b; }
function osc(ctx, tipo, f, when, dur) { const o = ctx.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, when); o.start(when); o.stop(when + dur + 0.05); return o; }
const liga = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; };

/* ---------- instrumentos e efeitos: (ctx, saída, quando, opções) ---------- */
export const SONS = {
  chicote(ctx, out, w, { vol = 1, dur = 0.45, tom = 1, pan = 0 }) {
    const f = filtro(ctx, 'bandpass', 300 * tom, 1.4);
    f.frequency.setValueAtTime(300 * tom, w);
    f.frequency.exponentialRampToValueAtTime(3200 * tom, w + dur * 0.55);
    f.frequency.exponentialRampToValueAtTime(500 * tom, w + dur);
    const p = ctx.createStereoPanner();
    p.pan.setValueAtTime(-0.7 + pan, w); p.pan.linearRampToValueAtTime(0.7 + pan, w + dur);
    liga(ruido(ctx, w, dur), f, ganho(ctx, w, 0.9 * vol, dur * 0.5, dur * 0.5), p, out);
  },
  splash(ctx, out, w, { vol = 1 }) {
    liga(ruido(ctx, w, 0.4, 0.3), filtro(ctx, 'lowpass', 1400), ganho(ctx, w, 0.7 * vol, 0.005, 0.35), out);
    const o = osc(ctx, 'sine', 140, w, 0.3); o.frequency.exponentialRampToValueAtTime(50, w + 0.25);
    liga(o, ganho(ctx, w, 0.8 * vol, 0.005, 0.28), out);
  },
  pop(ctx, out, w, { vol = 1, tom = 1 }) {
    const o = osc(ctx, 'sine', 700 * tom, w, 0.15); o.frequency.exponentialRampToValueAtTime(180 * tom, w + 0.09);
    liga(o, ganho(ctx, w, 0.6 * vol, 0.003, 0.13), out);
    liga(ruido(ctx, w, 0.02, 0.7), filtro(ctx, 'highpass', 3000), ganho(ctx, w, 0.25 * vol, 0.001, 0.02), out);
  },
  tique(ctx, out, w, { vol = 1, tom = 1 }) {
    liga(osc(ctx, 'square', 1800 * tom, w, 0.04), filtro(ctx, 'bandpass', 2200 * tom, 2), ganho(ctx, w, 0.25 * vol, 0.001, 0.035), out);
  },
  papel(ctx, out, w, { vol = 1, dur = 0.6 }) {
    const r = sorteio(Math.round(w * 1000));
    for (let i = 0; i < 9; i++) {
      const t = w + r() * dur, d = 0.03 + r() * 0.08;
      liga(ruido(ctx, t, d, r()), filtro(ctx, 'bandpass', 2200 + r() * 2500, 0.8), ganho(ctx, t, (0.25 + r() * 0.35) * vol, 0.005, d), out);
    }
    liga(ruido(ctx, w, dur, 0.4), filtro(ctx, 'bandpass', 1200, 0.6), ganho(ctx, w, 0.25 * vol, dur * 0.4, dur * 0.6), out);
  },
  iris(ctx, out, w, { vol = 1 }) {
    const o = osc(ctx, 'triangle', 1100, w, 0.45); o.frequency.exponentialRampToValueAtTime(160, w + 0.4);
    liga(o, ganho(ctx, w, 0.35 * vol, 0.01, 0.42), out);
  },
  impacto(ctx, out, w, { vol = 1 }) {
    const o = osc(ctx, 'sine', 130, w, 0.7); o.frequency.exponentialRampToValueAtTime(38, w + 0.5);
    liga(o, ganho(ctx, w, 1.0 * vol, 0.004, 0.65), out);
    liga(ruido(ctx, w, 0.3, 0.9), filtro(ctx, 'lowpass', 2500), ganho(ctx, w, 0.6 * vol, 0.002, 0.25), out);
  },
  prato(ctx, out, w, { vol = 1, dur = 2.2 }) {
    liga(ruido(ctx, w, dur, 0.2), filtro(ctx, 'highpass', 5000), ganho(ctx, w, 0.45 * vol, 0.004, dur), out);
    const hp = filtro(ctx, 'highpass', 7000), g = ganho(ctx, w, 0.18 * vol, 0.002, dur * 0.7);
    liga(hp, g, out);
    for (const m of [2, 3, 4.16, 5.43, 6.79, 8.21]) liga(osc(ctx, 'square', 263 * m, w, dur), hp);
  },
  tambor(ctx, out, w, { vol = 1, dur = 2 }) { // rufar com crescendo
    const passo = 1 / 26, n = Math.floor(dur / passo), r = sorteio(Math.round(w * 100));
    for (let i = 0; i < n; i++) {
      const t = w + i * passo + r() * 0.006, v = (0.15 + 0.85 * (i / n) ** 1.6) * vol;
      liga(ruido(ctx, t, 0.06, r()), filtro(ctx, 'bandpass', 1900, 0.9), ganho(ctx, t, 0.5 * v, 0.002, 0.055), out);
      liga(osc(ctx, 'triangle', 190, t, 0.05), ganho(ctx, t, 0.25 * v, 0.002, 0.045), out);
    }
  },
  sino(ctx, out, w, { vol = 1, nota = 84 }) {
    for (const [m, a, d] of [[1, 0.5, 1.6], [2.76, 0.22, 0.9], [5.4, 0.12, 0.5]]) liga(osc(ctx, 'sine', hz(nota) * m, w, d), ganho(ctx, w, a * vol, 0.002, d), out);
  },
  fanfarra(ctx, out, w, { vol = 1, notas = [60, 64, 67, 72], dur = 0.8 }) { // metais: serras desafinadas num filtro que abre
    const f = filtro(ctx, 'lowpass', 500, 2);
    f.frequency.setValueAtTime(500, w); f.frequency.exponentialRampToValueAtTime(3200, w + 0.06); f.frequency.exponentialRampToValueAtTime(1400, w + dur);
    const g = ganho(ctx, w, 0.16 * vol, 0.03, 0.35, dur);
    liga(f, g, out);
    for (const n of notas) for (const det of [-9, 0, 8]) { const o = osc(ctx, 'sawtooth', hz(n), w, dur + 0.4); o.detune.value = det; o.connect(f); }
  },
  subida(ctx, out, w, { vol = 1, dur = 2 }) {
    const f = filtro(ctx, 'bandpass', 400, 2);
    f.frequency.setValueAtTime(400, w); f.frequency.exponentialRampToValueAtTime(7000, w + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, w); g.gain.exponentialRampToValueAtTime(0.5 * vol, w + dur); g.gain.setValueAtTime(0.0001, w + dur + 0.01);
    liga(ruido(ctx, w, dur, 0.5), f, g, out);
    const o = osc(ctx, 'sine', 200, w, dur); o.frequency.exponentialRampToValueAtTime(1200, w + dur);
    const g2 = ctx.createGain(); g2.gain.setValueAtTime(0.0001, w); g2.gain.exponentialRampToValueAtTime(0.12 * vol, w + dur); g2.gain.setValueAtTime(0.0001, w + dur + 0.01);
    liga(o, g2, out);
  },

  /* bateria e banda da trilha provisória */
  bumbo(ctx, out, w, { vol = 1 }) {
    const o = osc(ctx, 'sine', 150, w, 0.4); o.frequency.exponentialRampToValueAtTime(45, w + 0.12);
    liga(o, ganho(ctx, w, 0.95 * vol, 0.002, 0.35), out);
  },
  caixa(ctx, out, w, { vol = 1 }) {
    liga(ruido(ctx, w, 0.2, w % 1), filtro(ctx, 'bandpass', 1800, 0.7), ganho(ctx, w, 0.5 * vol, 0.001, 0.17), out);
    liga(osc(ctx, 'triangle', 185, w, 0.12), ganho(ctx, w, 0.35 * vol, 0.001, 0.1), out);
  },
  palma(ctx, out, w, { vol = 1 }) {
    for (const d of [0, 0.011, 0.022]) liga(ruido(ctx, w + d, 0.12, d * 30), filtro(ctx, 'bandpass', 1300, 1.5), ganho(ctx, w + d, 0.45 * vol, 0.001, d === 0.022 ? 0.14 : 0.02), out);
  },
  chimbal(ctx, out, w, { vol = 1, aberto = false }) {
    const d = aberto ? 0.28 : 0.045;
    liga(ruido(ctx, w, d, (w * 7) % 1), filtro(ctx, 'highpass', 7500), ganho(ctx, w, 0.22 * vol, 0.001, d), out);
  },
  baixo(ctx, out, w, { vol = 1, nota = 36, dur = 0.25 }) {
    const f = filtro(ctx, 'lowpass', 900, 4);
    f.frequency.setValueAtTime(1300, w); f.frequency.exponentialRampToValueAtTime(260, w + dur);
    liga(osc(ctx, 'sawtooth', hz(nota), w, dur + 0.1), f, ganho(ctx, w, 0.42 * vol, 0.005, dur * 0.9, dur * 0.1), out);
    liga(osc(ctx, 'sine', hz(nota), w, dur + 0.1), ganho(ctx, w, 0.4 * vol, 0.005, dur), out);
  },
  acorde(ctx, out, w, { vol = 1, notas = [60, 64, 67], dur = 0.18 }) { // pegada curta de guitarra/teclado
    const f = filtro(ctx, 'lowpass', 2600, 1);
    const g = ganho(ctx, w, 0.075 * vol, 0.004, dur);
    liga(f, g, out);
    for (const n of notas) for (const det of [-6, 6]) { const o = osc(ctx, 'square', hz(n), w, dur + 0.1); o.detune.value = det; o.connect(f); }
  },
  pad(ctx, out, w, { vol = 1, notas = [60, 64, 67], dur = 2 }) {
    const f = filtro(ctx, 'lowpass', 1100, 0.7);
    const g = ganho(ctx, w, 0.06 * vol, dur * 0.3, dur * 0.4, dur * 0.3);
    liga(f, g, out);
    for (const n of notas) for (const det of [-12, 0, 11]) { const o = osc(ctx, 'sawtooth', hz(n), w, dur + 0.2); o.detune.value = det; o.connect(f); }
  },
  melodia(ctx, out, w, { vol = 1, nota = 72, dur = 0.2 }) {
    liga(osc(ctx, 'triangle', hz(nota), w, dur + 0.1), ganho(ctx, w, 0.2 * vol, 0.006, dur), out);
    liga(osc(ctx, 'square', hz(nota), w, dur + 0.1), filtro(ctx, 'lowpass', 2400), ganho(ctx, w, 0.05 * vol, 0.006, dur * 0.8), out);
  },

  /* timbres das cenas "Está na hora" */
  pluck(ctx, out, w, { vol = 1, nota = 60, dur = 0.8 }) { // corda dedilhada (violão)
    const f = filtro(ctx, 'lowpass', 3200, 0.8);
    f.frequency.setValueAtTime(3200, w); f.frequency.exponentialRampToValueAtTime(700, w + dur * 0.6);
    liga(osc(ctx, 'sawtooth', hz(nota), w, dur), f, ganho(ctx, w, 0.13 * vol, 0.003, dur), out);
    liga(osc(ctx, 'triangle', hz(nota), w, dur), ganho(ctx, w, 0.12 * vol, 0.003, dur * 0.8), out);
  },
  orgao(ctx, out, w, { vol = 1, notas = [60, 64, 67], dur = 2 }) {
    const g = ganho(ctx, w, 0.05 * vol, 0.08, 0.4, dur - 0.1);
    liga(filtro(ctx, 'lowpass', 2800), g, out);
    for (const n of notas) for (const [m, a] of [[0.5, 0.6], [1, 1], [2, 0.5], [3, 0.25], [4, 0.2]]) {
      const o = osc(ctx, 'sine', hz(n) * m, w, dur + 0.5), og = ctx.createGain(); og.gain.value = a; o.connect(og); og.connect(g);
    }
  },
  coro(ctx, out, w, { vol = 1, notas = [60, 64, 67], dur = 2 }) { // "aaah" de coral: serras num filtro de vogal
    const g = ganho(ctx, w, 0.05 * vol, dur * 0.3, dur * 0.4, dur * 0.3);
    const f1 = filtro(ctx, 'bandpass', 800, 5), f2 = filtro(ctx, 'bandpass', 1150, 6);
    f1.connect(g); f2.connect(g); g.connect(out);
    for (const n of notas) for (const det of [-14, 0, 13]) { const o = osc(ctx, 'sawtooth', hz(n), w, dur + 0.3); o.detune.value = det; o.connect(f1); o.connect(f2); }
  },
  supersaw(ctx, out, w, { vol = 1, notas = [60, 64, 67], dur = 0.25 }) {
    const f = filtro(ctx, 'lowpass', 4000, 1);
    liga(f, ganho(ctx, w, 0.05 * vol, 0.005, dur), out);
    for (const n of notas) for (const det of [-25, -10, 0, 10, 25]) { const o = osc(ctx, 'sawtooth', hz(n), w, dur + 0.2); o.detune.value = det; o.connect(f); }
  },
  chiado(ctx, out, w, { vol = 1, dur = 2 }) { // chiado de vinil
    const r = sorteio(Math.round(w * 50));
    liga(ruido(ctx, w, dur, 0.3), filtro(ctx, 'bandpass', 4000, 0.5), ganho(ctx, w, 0.025 * vol, 0.1, 0.1, dur - 0.2), out);
    for (let t = 0; t < dur; t += 0.05 + r() * 0.25) liga(ruido(ctx, w + t, 0.01, r()), filtro(ctx, 'highpass', 2000), ganho(ctx, w + t, 0.12 * vol * r(), 0.001, 0.008), out);
  },
  guitarra(ctx, out, w, { vol = 1, nota = 40, dur = 0.4 }) { // power chord distorcido
    const ws = ctx.createWaveShaper(), k = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; k[i] = Math.tanh(x * 6); }
    ws.curve = k;
    const g0 = ctx.createGain(); g0.gain.value = 0.5;
    liga(g0, ws, filtro(ctx, 'lowpass', 2600, 1), ganho(ctx, w, 0.14 * vol, 0.004, dur * 0.4, dur * 0.6), out);
    for (const m of [0, 7, 12]) for (const det of [-8, 8]) { const o = osc(ctx, 'sawtooth', hz(nota + m), w, dur + 0.1); o.detune.value = det; o.connect(g0); }
  },
  chip(ctx, out, w, { vol = 1, nota = 72, dur = 0.12 }) { // 8 bits
    liga(osc(ctx, 'square', hz(nota), w, dur), ganho(ctx, w, 0.06 * vol, 0.002, dur * 0.4, dur * 0.5), out);
  },
  zumbido(ctx, out, w, { vol = 1, nota = 33, dur = 4 }) { // drone grave de tensão
    const f = filtro(ctx, 'lowpass', 300, 2);
    liga(f, ganho(ctx, w, 0.18 * vol, dur * 0.4, dur * 0.3, dur * 0.3), out);
    for (const det of [-10, 0, 9]) { const o = osc(ctx, 'sawtooth', hz(nota), w, dur + 0.2); o.detune.value = det; o.connect(f); }
  },
  viva(ctx, out, w, { vol = 1, dur = 1.5 }) { // multidão gritando
    const r = sorteio(Math.round(w * 33));
    for (let i = 0; i < 14; i++) {
      const t = w + r() * 0.3, d = dur * (0.6 + r() * 0.4), f = 500 + r() * 600;
      const o = osc(ctx, 'sawtooth', 160 + r() * 140, t, d); o.frequency.linearRampToValueAtTime(220 + r() * 160, t + d);
      liga(o, filtro(ctx, 'bandpass', f, 3), ganho(ctx, t, 0.03 * vol, 0.08, d * 0.6, d * 0.3), out);
    }
    liga(ruido(ctx, w, dur, 0.1), filtro(ctx, 'bandpass', 900, 0.8), ganho(ctx, w, 0.1 * vol, 0.1, dur * 0.6, dur * 0.3), out);
  },
  vibra(ctx, out, w, { vol = 1, dur = 0.9 }) { // celular vibrando
    for (let t = 0; t < dur; t += 0.45) liga(osc(ctx, 'square', 150, w + t, 0.3), filtro(ctx, 'lowpass', 400), ganho(ctx, w + t, 0.2 * vol, 0.01, 0.05, 0.25), out);
  },
  notif(ctx, out, w, { vol = 1 }) { // "plim" de notificação
    liga(osc(ctx, 'sine', 1318, w, 0.3), ganho(ctx, w, 0.25 * vol, 0.002, 0.25), out);
    liga(osc(ctx, 'sine', 1760, w + 0.08, 0.35), ganho(ctx, w + 0.08, 0.22 * vol, 0.002, 0.3), out);
  },
  assobio(ctx, out, w, { vol = 1 }) { // assobio de chamar (fiu-fiuuu)
    [[0, 0.16, 1700, 2500], [0.24, 0.45, 1500, 2900]].forEach(([d, dur, f0, f1]) => {
      const o = osc(ctx, 'sine', f0, w + d, dur); o.frequency.exponentialRampToValueAtTime(f1, w + d + dur * 0.7);
      liga(o, ganho(ctx, w + d, 0.22 * vol, 0.02, dur), out);
    });
  },
  motor(ctx, out, w, { vol = 1, dur = 2, tom = 1, ruim = false }) { // motor de carro/moto
    const o = osc(ctx, 'sawtooth', 55 * tom, w, dur); o.frequency.linearRampToValueAtTime(95 * tom, w + dur);
    const l = osc(ctx, 'sine', ruim ? 7 : 22, w, dur), lg = ctx.createGain(); lg.gain.value = ruim ? 25 : 8; l.connect(lg); lg.connect(o.frequency);
    liga(o, filtro(ctx, 'lowpass', 700), ganho(ctx, w, 0.35 * vol, 0.05, 0.3, dur - 0.35), out);
  },
  helice(ctx, out, w, { vol = 1, dur = 2 }) { // helicóptero: ruído picotado
    for (let k = 0; k * 0.085 < dur; k++) liga(ruido(ctx, w + k * 0.085, 0.06, k * 0.01), filtro(ctx, 'lowpass', 500), ganho(ctx, w + k * 0.085, 0.5 * vol, 0.004, 0.05), out);
  },
  jato(ctx, out, w, { vol = 1, dur = 2 }) { // turbina subindo
    const f = filtro(ctx, 'bandpass', 300, 0.8);
    f.frequency.setValueAtTime(300, w); f.frequency.exponentialRampToValueAtTime(2400, w + dur);
    liga(ruido(ctx, w, dur, 0.2), f, ganho(ctx, w, 0.7 * vol, dur * 0.4, dur * 0.5, dur * 0.1), out);
  },
  tocaFone(ctx, out, w, { vol = 1 }) { // telefone chamando
    for (let k = 0; k < 2; k++) [440, 480].forEach((f) => liga(osc(ctx, 'sine', f, w + k * 0.5, 0.35), ganho(ctx, w + k * 0.5, 0.12 * vol, 0.01, 0.3, 0.05), out));
  },
  boing(ctx, out, w, { vol = 1 }) { // corda arrebentando
    const o = osc(ctx, 'triangle', 330, w, 0.8); o.frequency.exponentialRampToValueAtTime(90, w + 0.6);
    const l = osc(ctx, 'sine', 18, w, 0.8), lg = ctx.createGain(); lg.gain.value = 40; l.connect(lg); lg.connect(o.frequency);
    liga(o, ganho(ctx, w, 0.4 * vol, 0.003, 0.75), out);
  },
  porta(ctx, out, w, { vol = 1 }) { // porta batendo
    liga(osc(ctx, 'sine', 90, w, 0.5), ganho(ctx, w, 1 * vol, 0.002, 0.45), out);
    liga(ruido(ctx, w, 0.25, 0.4), filtro(ctx, 'lowpass', 900), ganho(ctx, w, 0.7 * vol, 0.001, 0.22), out);
  },
  urso(ctx, out, w, { vol = 1 }) { // rosnado
    const o = osc(ctx, 'sawtooth', 70, w, 1.1); o.frequency.linearRampToValueAtTime(55, w + 1);
    const l = osc(ctx, 'sine', 23, w, 1.1), lg = ctx.createGain(); lg.gain.value = 0.5;
    const g = ganho(ctx, w, 0.35 * vol, 0.08, 0.5, 0.5); l.connect(lg); lg.connect(g.gain);
    liga(o, filtro(ctx, 'lowpass', 500, 3), g, out);
    liga(ruido(ctx, w, 1.1, 0.7), filtro(ctx, 'bandpass', 350, 2), ganho(ctx, w, 0.2 * vol, 0.1, 0.8), out);
  },

  /* ambientes e ruídos de lugar */
  sinoIgreja(ctx, out, w, { vol = 1, nota = 52, badaladas = 2, intervalo = 1.1 }) { // badalada grave de campanário, cauda longa
    for (let k = 0; k < badaladas; k++) {
      const t = w + k * intervalo;
      for (const [m, a, d] of [[0.5, 0.35, 4.5], [1, 0.4, 3.8], [1.19, 0.18, 2.6], [1.5, 0.12, 2.2], [2, 0.16, 2.4], [2.74, 0.08, 1.4], [3.76, 0.05, 1]]) {
        liga(osc(ctx, 'sine', hz(nota) * m, t, d), ganho(ctx, t, a * vol * 0.6, 0.004, d), out);
      }
      liga(ruido(ctx, t, 0.08, k * 0.3), filtro(ctx, 'bandpass', 1800, 2), ganho(ctx, t, 0.12 * vol, 0.002, 0.07), out);
    }
  },
  protesto(ctx, out, w, { vol = 1, dur = 4 }) { // multidão de ato: rumor contínuo + gritos de palavra de ordem no compasso
    const r = sorteio(Math.round(w * 17) + 3);
    liga(ruido(ctx, w, dur, 0.3), filtro(ctx, 'bandpass', 700, 0.6), ganho(ctx, w, 0.13 * vol, 0.3, 0.5, dur - 0.8), out);
    for (let t = 0; t < dur - 0.3; t += 0.6) { // "ô-ô" de multidão em cada batida
      const forte = Math.round(t / 0.6) % 2 === 0;
      for (let i = 0; i < 9; i++) {
        const tt = w + t + r() * 0.05, d = 0.28 + r() * 0.1;
        const o = osc(ctx, 'sawtooth', (forte ? 200 : 170) + r() * 90, tt, d);
        liga(o, filtro(ctx, 'bandpass', 650 + r() * 400, 4), ganho(ctx, tt, 0.022 * vol, 0.04, d * 0.8), out);
      }
    }
  },
  transito(ctx, out, w, { vol = 1, dur = 4 }) { // cidade ao longe: zumbido grave e um carro passando
    liga(ruido(ctx, w, dur, 0.6), filtro(ctx, 'lowpass', 260), ganho(ctx, w, 0.22 * vol, 0.4, 0.6, dur - 1), out);
    const f = filtro(ctx, 'bandpass', 400, 1.2);
    f.frequency.setValueAtTime(320, w + 0.6); f.frequency.linearRampToValueAtTime(900, w + 1.4); f.frequency.linearRampToValueAtTime(380, w + 2.4);
    liga(ruido(ctx, w + 0.6, 1.9, 0.9), f, ganho(ctx, w + 0.6, 0.3 * vol, 0.8, 1.0), out);
  },
  sirene(ctx, out, w, { vol = 1, dur = 3 }) { // sirene de polícia bem longe
    const o = osc(ctx, 'triangle', 700, w, dur);
    for (let t = 0; t < dur; t += 0.9) { o.frequency.linearRampToValueAtTime(950, w + t + 0.45); o.frequency.linearRampToValueAtTime(700, w + t + 0.9); }
    liga(o, filtro(ctx, 'lowpass', 1200), ganho(ctx, w, 0.05 * vol, 0.6, 0.8, dur - 1.4), out);
  },
  miau(ctx, out, w, { vol = 1 }) {
    const o = osc(ctx, 'sawtooth', 520, w, 0.6); o.frequency.linearRampToValueAtTime(760, w + 0.2); o.frequency.linearRampToValueAtTime(480, w + 0.55);
    const f = filtro(ctx, 'bandpass', 1100, 3); f.frequency.linearRampToValueAtTime(1600, w + 0.2); f.frequency.linearRampToValueAtTime(900, w + 0.55);
    liga(o, f, ganho(ctx, w, 0.16 * vol, 0.06, 0.5), out);
  },
  pesos(ctx, out, w, { vol = 1 }) { // anilhas batendo (metal)
    for (const [m, a, d] of [[1, 0.25, 0.5], [2.4, 0.15, 0.35], [3.9, 0.1, 0.25], [5.3, 0.06, 0.18]]) liga(osc(ctx, 'square', 310 * m, w, d), filtro(ctx, 'bandpass', 310 * m, 6), ganho(ctx, w, a * vol, 0.001, d), out);
    liga(ruido(ctx, w, 0.1, 0.2), filtro(ctx, 'highpass', 2000), ganho(ctx, w, 0.2 * vol, 0.001, 0.08), out);
  },
  aviso(ctx, out, w, { vol = 1 }) { // "plim-plom" do alto-falante do aeroporto
    [[76, 0], [72, 0.38], [67, 0.76]].forEach(([n, d]) => liga(osc(ctx, 'sine', hz(n), w + d, 1.1), ganho(ctx, w + d, 0.22 * vol, 0.01, 1.0), out));
  },
  copos(ctx, out, w, { vol = 1 }) { // tim-tim de copos
    [[0, 2900], [0.07, 3400]].forEach(([d, f]) => { for (const m of [1, 2.3]) liga(osc(ctx, 'sine', f * m, w + d, 0.6), ganho(ctx, w + d, 0.08 * vol / m, 0.001, 0.55), out); });
  },
  buzina(ctx, out, w, { vol = 1, ruim = false }) { // buzina (a da lata-velha engasga)
    const partes = ruim ? [[0, 0.12], [0.18, 0.08], [0.32, 0.4]] : [[0, 0.4]];
    partes.forEach(([d, dur]) => [370, 440].forEach((f) => { const o = osc(ctx, 'sawtooth', ruim ? f * 0.8 : f, w + d, dur); if (ruim) o.frequency.linearRampToValueAtTime(f * 0.7, w + d + dur); liga(o, filtro(ctx, 'lowpass', 1400), ganho(ctx, w + d, 0.12 * vol, 0.01, 0.05, dur), out); }));
  },
  vento(ctx, out, w, { vol = 1, dur = 0.8 }) { // rajada de vento passando
    const f = filtro(ctx, 'bandpass', 400, 1.5);
    f.frequency.setValueAtTime(300, w); f.frequency.exponentialRampToValueAtTime(2200, w + dur * 0.5); f.frequency.exponentialRampToValueAtTime(500, w + dur);
    liga(ruido(ctx, w, dur, 1.1), f, ganho(ctx, w, 0.6 * vol, dur * 0.4, dur * 0.6), out);
  },
  brilho(ctx, out, w, { vol = 1, notas = [84, 88, 91, 96, 100] }) { // arpejo cintilante (arco-íris, mágica)
    notas.forEach((n, k) => liga(osc(ctx, 'sine', hz(n), w + k * 0.06, 0.6), ganho(ctx, w + k * 0.06, 0.1 * vol, 0.005, 0.55), out));
  },
  passos(ctx, out, w, { vol = 1, n = 4, intervalo = 0.15 }) { // passos rápidos
    for (let k = 0; k < n; k++) liga(ruido(ctx, w + k * intervalo, 0.06, k * 0.13), filtro(ctx, 'lowpass', 600), ganho(ctx, w + k * intervalo, 0.35 * vol, 0.002, 0.06), out);
  },

  /* baralho */
  carta(ctx, out, w, { vol = 1, dur = 0.22 }) { // carta deslizando no feltro e batendo
    const f = filtro(ctx, 'bandpass', 2600, 0.9);
    f.frequency.setValueAtTime(3800, w); f.frequency.exponentialRampToValueAtTime(1500, w + dur);
    liga(ruido(ctx, w, dur, (w * 3) % 1), f, ganho(ctx, w, 0.35 * vol, dur * 0.25, dur * 0.75), out);
    liga(ruido(ctx, w + dur, 0.03, 0.2), filtro(ctx, 'lowpass', 1800), ganho(ctx, w + dur, 0.5 * vol, 0.001, 0.03), out);
  },
  virar(ctx, out, w, { vol = 1 }) { // carta virando: estalo seco
    liga(ruido(ctx, w, 0.04, 0.6), filtro(ctx, 'highpass', 2500), ganho(ctx, w, 0.4 * vol, 0.001, 0.035), out);
    liga(osc(ctx, 'sine', 900, w, 0.04), ganho(ctx, w, 0.1 * vol, 0.001, 0.03), out);
  },

  /* banda de bar (jazz) */
  ride(ctx, out, w, { vol = 1 }) {
    const hp = filtro(ctx, 'highpass', 6000), g = ganho(ctx, w, 0.07 * vol, 0.002, 0.45);
    liga(hp, g, out);
    for (const m of [3.1, 4.3, 5.7, 7.9]) liga(osc(ctx, 'square', 300 * m, w, 0.5), hp);
    liga(ruido(ctx, w, 0.4, (w * 5) % 1), filtro(ctx, 'highpass', 8000), ganho(ctx, w, 0.08 * vol, 0.002, 0.35), out);
  },
  vassourinha(ctx, out, w, { vol = 1 }) { // caixa tocada com escovinha
    liga(ruido(ctx, w, 0.25, (w * 11) % 1), filtro(ctx, 'bandpass', 3000, 0.6), ganho(ctx, w, 0.16 * vol, 0.04, 0.2), out);
  },
  contrabaixo(ctx, out, w, { vol = 1, nota = 36, dur = 0.5 }) {
    const f = filtro(ctx, 'lowpass', 700, 1);
    f.frequency.setValueAtTime(900, w); f.frequency.exponentialRampToValueAtTime(320, w + 0.15);
    liga(osc(ctx, 'triangle', hz(nota), w, dur + 0.1), f, ganho(ctx, w, 0.55 * vol, 0.008, dur * 0.9), out);
    liga(osc(ctx, 'sine', hz(nota), w, dur + 0.1), ganho(ctx, w, 0.35 * vol, 0.008, dur), out);
  },
  rhodes(ctx, out, w, { vol = 1, notas = [60, 64, 67], dur = 1 }) { // piano elétrico: seno + leve sino
    for (const n of notas) {
      liga(osc(ctx, 'sine', hz(n), w, dur + 0.3), ganho(ctx, w, 0.07 * vol, 0.006, dur), out);
      liga(osc(ctx, 'sine', hz(n) * 4, w, 0.4), ganho(ctx, w, 0.012 * vol, 0.002, 0.25), out);
    }
  },
  trombone(ctx, out, w, { vol = 1 }) { // "uá uá uá uááá" de quem perdeu
    [[58, 0, 0.32], [57, 0.36, 0.32], [56, 0.72, 0.32], [55, 1.08, 1.1]].forEach(([m, d, dur]) => {
      const t = w + d, f = filtro(ctx, 'lowpass', 400, 6);
      f.frequency.setValueAtTime(380, t); f.frequency.exponentialRampToValueAtTime(1500, t + 0.09); f.frequency.exponentialRampToValueAtTime(520, t + dur);
      const g = ganho(ctx, t, 0.22 * vol, 0.03, 0.12, dur - 0.1);
      liga(f, g, out);
      for (const det of [-7, 7]) {
        const o = osc(ctx, 'sawtooth', hz(m), t, dur + 0.15); o.detune.value = det;
        if (dur > 1) { const lfo = osc(ctx, 'sine', 5.5, t, dur + 0.15), lg = ctx.createGain(); lg.gain.value = 22; lfo.connect(lg); lg.connect(o.detune); }
        o.connect(f);
      }
    });
  },
  murmurio(ctx, out, w, { vol = 1, dur = 10 }) { // gente conversando ao fundo
    const r = sorteio(Math.round(w * 10) + 5);
    for (let t = 0; t < dur; t += 0.18 + r() * 0.3) {
      const d = 0.25 + r() * 0.5, f = 300 + r() * 500;
      liga(ruido(ctx, w + t, d, r()), filtro(ctx, 'bandpass', f, 4), ganho(ctx, w + t, (0.04 + r() * 0.05) * vol, d * 0.4, d * 0.6), out);
    }
  },
};

/* ---------- trilha provisória gerada no BPM da linha do tempo ----------
   plano: [{ tipo, compassos }], tipos: rufar, intro, groove, pausa, final.
   Progressão I–V–vi–IV em dó maior (tom = semitons para transpor). */
const PROG = [
  { baixo: 36, acorde: [60, 64, 67] }, { baixo: 43, acorde: [59, 62, 67] },
  { baixo: 45, acorde: [57, 60, 64] }, { baixo: 41, acorde: [57, 60, 65] },
];
const MENOR = [ // Am, Dm, E, Am
  { acorde: [57, 60, 64], baixo: 33 }, { acorde: [57, 62, 65], baixo: 38 }, { acorde: [56, 59, 64], baixo: 40 }, { acorde: [57, 60, 64], baixo: 33 },
];
const JAZZ = [ // Gm7, C7, Fmaj7, Dm7: acorde e linha de baixo andando (uma nota por batida)
  { acorde: [58, 62, 65, 69], anda: [43, 46, 50, 47] },
  { acorde: [58, 64, 67, 69], anda: [36, 40, 43, 40] },
  { acorde: [57, 60, 64, 67], anda: [41, 45, 48, 49] },
  { acorde: [57, 60, 65, 69], anda: [38, 41, 45, 42] },
];
export function compor(linha, plano, { tom = 0 } = {}) {
  const ev = [], B = (n) => linha.batida(n);
  const n = (nome, b, o = {}) => ev.push({ nome, t: B(b), bus: 'musica', ...o });
  const tr = (a) => a.map((x) => x + tom);
  let c = 0;
  for (const sec of plano) {
    for (let k = 0; k < sec.compassos; k++, c++) {
      const b = c * 4, ch = PROG[c % 4], dB = 60 / linha.bpm;
      if (sec.tipo === 'rufar') {
        if (k === 0) n('tambor', b, { dur: sec.compassos * 4 * dB, vol: 0.8 });
        if (k === 0) n('subida', b, { dur: sec.compassos * 4 * dB, vol: 0.6 });
        n('pad', b, { notas: tr(ch.acorde), dur: 4 * dB, vol: 0.7 });
      }
      if (sec.tipo === 'intro') {
        n('pad', b, { notas: tr(ch.acorde), dur: 4 * dB });
        n('bumbo', b, { vol: 0.8 });
        for (let i = 0; i < 8; i++) n('chimbal', b + i / 2, { vol: i % 2 ? 0.6 : 0.9 });
        n('baixo', b, { nota: ch.baixo + tom, dur: 3 * dB, vol: 0.8 });
      }
      if (sec.tipo === 'groove') {
        for (const x of [0, 1.5, 2, 2.75]) n('bumbo', b + x, { vol: x === 0 ? 1 : 0.75 });
        for (const x of [1, 3]) { n('caixa', b + x); n('palma', b + x, { vol: 0.6 }); }
        for (let i = 0; i < 8; i++) n('chimbal', b + i / 2, { vol: i % 2 ? 0.55 : 0.85, aberto: i === 7 });
        const linhaBaixo = [0, 0, 12, 0, 7, 0, 12, 10];
        linhaBaixo.forEach((d, i) => { if (i !== 3) n('baixo', b + i / 2, { nota: ch.baixo + d + tom, dur: 0.22 }); });
        for (const x of [0.5, 1.5, 2.5, 3.25, 3.5]) n('acorde', b + x, { notas: tr(ch.acorde.map((m) => m + 12)) });
        if (c % 2) { // gancho melódico nos compassos ímpares
          const a = ch.acorde.map((m) => m + 12 + tom);
          [[0, a[2]], [0.5, a[1]], [1, a[2] + 2], [1.5, a[2]], [2.5, a[0] + 12], [3, a[2]]].forEach(([x, m]) => n('melodia', b + x, { nota: m, dur: 0.22 }));
        }
      }
      if (sec.tipo === 'pausa') {
        n('acorde', b, { notas: tr(ch.acorde.map((m) => m + 12)), dur: 0.6, vol: 1.2 });
        n('bumbo', b);
      }
      if (sec.tipo === 'jazz') { // bar: swing, contrabaixo andando, piano elétrico; ii–V–I–vi em fá
        const J = JAZZ[c % 4], sw = 2 / 3; // colcheia de swing
        for (const x of [0, 1, 1 + sw, 2, 3, 3 + sw]) n('ride', b + x, { vol: x % 1 ? 0.6 : 1 });
        for (const x of [1, 3]) n('vassourinha', b + x);
        J.anda.forEach((m, i) => n('contrabaixo', b + i, { nota: m + tom, dur: 0.55 }));
        n('rhodes', b, { notas: tr(J.acorde), dur: 1.4 });
        n('rhodes', b + 2 + sw, { notas: tr(J.acorde), dur: 0.9, vol: 0.8 });
      }
      if (sec.tipo === 'marcha') { // marcha em lá menor: caixa de rufo, bumbo nos tempos, metais
        const M = MENOR[c % 4];
        for (const x of [0, 2]) n('bumbo', b + x, { vol: 0.9 });
        for (const x of [1, 3]) n('prato', b + x, { dur: 0.25, vol: 0.4 });
        [0, 0.5, 0.75, 1, 1.5, 2, 2.5, 2.75, 3, 3.25, 3.5, 3.75].forEach((x) => n('caixa', b + x, { vol: x % 1 ? 0.45 : 0.75 }));
        n('fanfarra', b, { notas: tr(M.acorde), dur: 0.5, vol: 0.8 });
        n('fanfarra', b + 2, { notas: tr(M.acorde.map((m) => m + 12)), dur: 0.9, vol: 0.7 });
        n('baixo', b, { nota: M.baixo + tom, dur: 0.5 }); n('baixo', b + 2, { nota: M.baixo + 7 + tom, dur: 0.5 });
      }
      if (sec.tipo === 'violao') { // dedilhado e batida de violão
        const a = ch.acorde.map((m) => m - 12 + tom);
        [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].forEach((x, i) => {
          const desce = i % 2 === 0;
          [ch.baixo + 12 + tom, ...a, a[0] + 12].forEach((m, k) => n('pluck', b + x + (desce ? k : 4 - k) * 0.012, { nota: m, dur: 0.9, vol: i % 4 === 0 ? 1 : 0.6 }));
        });
      }
      if (sec.tipo === 'orgao') {
        n('orgao', b, { notas: tr([ch.baixo, ...ch.acorde]), dur: 4 * dB });
        n('coro', b, { notas: tr(ch.acorde.map((m) => m + 12)), dur: 4 * dB, vol: 0.8 });
      }
      if (sec.tipo === 'eletronica') { // bate-estaca
        for (let i = 0; i < 4; i++) { n('bumbo', b + i, { vol: 1.1 }); n('chimbal', b + i + 0.5, { aberto: true, vol: 0.7 }); n('baixo', b + i + 0.5, { nota: ch.baixo + 12 + tom, dur: 0.2 }); }
        for (const x of [1, 3]) n('palma', b + x);
        for (const x of [0, 0.75, 1.5, 2.5, 3]) n('supersaw', b + x, { notas: tr(ch.acorde.map((m) => m + 12)), dur: 0.22 });
      }
      if (sec.tipo === 'lofi') {
        n('chiado', b, { dur: 4 * dB });
        for (const x of [0, 1.75, 2.5]) n('bumbo', b + x, { vol: 0.6 });
        for (const x of [1, 3]) n('caixa', b + x + 0.04, { vol: 0.4 });
        for (let i = 0; i < 8; i++) n('chimbal', b + i / 2 + (i % 2 ? 0.06 : 0), { vol: 0.35 });
        n('rhodes', b, { notas: tr(ch.acorde.map((m) => m - 1)), dur: 1.8 }); n('rhodes', b + 2.5, { notas: tr(ch.acorde.map((m) => m - 1)), dur: 1.2, vol: 0.7 });
        n('contrabaixo', b, { nota: ch.baixo - 1 + tom, dur: 1 });
      }
      if (sec.tipo === 'rock') {
        for (const x of [0, 0.5, 2, 2.5]) n('bumbo', b + x);
        for (const x of [1, 3]) n('caixa', b + x, { vol: 1.1 });
        for (let i = 0; i < 8; i++) { n('chimbal', b + i / 2, { vol: 0.6 }); n('guitarra', b + i / 2, { nota: ch.baixo - 12 + 12 + tom, dur: 0.28, vol: i % 2 ? 0.8 : 1 }); }
        if (k === 0) n('prato', b, { dur: 1.5, vol: 0.6 });
      }
      if (sec.tipo === 'taverna') { // 8 bits de jogo de aventura
        const a = ch.acorde.map((m) => m + 12 + tom);
        for (let i = 0; i < 16; i++) n('chip', b + i / 4, { nota: a[i % 3] + (i % 6 === 5 ? 12 : 0), dur: 0.1 });
        for (let i = 0; i < 4; i++) n('melodia', b + i, { nota: ch.baixo + 12 + tom, dur: 0.3, vol: 0.6 });
        for (const x of [0, 2]) n('bumbo', b + x, { vol: 0.6 });
      }
      if (sec.tipo === 'tensao') { // relógio correndo
        if (k === 0) n('zumbido', b, { dur: sec.compassos * 4 * dB, vol: 0.8 });
        for (let i = 0; i < 4; i++) n('tique', b + i, { tom: i % 2 ? 0.8 : 1, vol: 0.7 });
        n('bumbo', b, { vol: 0.5 });
      }
      if (sec.tipo === 'final') {
        if (k === 0) {
          n('fanfarra', b, { notas: tr([60, 64, 67, 72]), dur: 0.25 * dB * 2, vol: 1 });
          n('fanfarra', b + 0.75, { notas: tr([60, 64, 67, 72]), dur: 0.2 * dB, vol: 0.9 });
          n('fanfarra', b + 1, { notas: tr([65, 69, 72, 77]), dur: 3 * dB * sec.compassos, vol: 1.1 });
          n('prato', b + 1, { dur: 3.5 });
          n('bumbo', b + 1, { vol: 1.2 });
          n('baixo', b + 1, { nota: 41 + tom, dur: 3 * dB, vol: 1 });
        }
      }
    }
  }
  return ev;
}

/* ---------- motor ---------- */
export class Som {
  constructor(linha) {
    this.linha = linha;
    this.deixas = [];
    this.musicas = [];
    this.volMusica = 0.6; this.volEfeitos = 0.9;
    this.mudo = false;
  }
  /** efeito sonoro no tempo t */
  efeito(nome, t, opts = {}) {
    if (!SONS[nome]) throw new Error(`som desconhecido: ${nome} (use: ${Object.keys(SONS).join(', ')})`);
    this.deixas.push({ nome, t, bus: 'efeitos', ...opts });
    return this;
  }
  /** trilha gerada (veja compor) */
  trilha(plano, opts) { this.deixas.push(...compor(this.linha, plano, opts)); return this; }
  /** arquivo de música (mp3/ogg/wav, servido pelo estúdio)
   *  em: quando começa no vídeo; inicio: de que ponto do arquivo; entrada/saida: fade em segundos */
  /*  cresce: volume do começo (fração de vol), sobe em linha reta até vol no fim
   *  substitui: se o arquivo existir, cala a trilha gerada (se não existir, ela toca) */
  musica(url, { em = 0, inicio = 0, vol = 1, entrada = 0, saida = 1.5, ate, cresce, substitui = false } = {}) {
    this.musicas.push({ url, em, inicio, vol, entrada, saida, ate, cresce, substitui });
    return this;
  }

  async carrega(ctx) {
    for (const m of this.musicas) {
      if (m.falhou) continue;
      try {
        if (!m.bytes) { const r = await fetch(m.url); if (!r.ok) throw new Error(r.status); m.bytes = await r.arrayBuffer(); }
        m.buffers ||= new Map();
        if (!m.buffers.has(ctx.sampleRate)) m.buffers.set(ctx.sampleRate, await ctx.decodeAudioData(m.bytes.slice(0)));
      } catch (e) { m.falhou = true; console.warn(`música ${m.url} não carregou (${e.message}); segue sem ela`); }
    }
  }

  /** agenda tudo que acontece a partir de t0, com t0 tocando em ctx.currentTime = base */
  agenda(ctx, destino, t0, base) {
    const fim = this.linha.duracao;
    const mus = ctx.createGain(); mus.gain.value = this.volMusica; mus.connect(destino);
    const efe = ctx.createGain(); efe.gain.value = this.volEfeitos; efe.connect(destino);
    const calaTrilha = this.musicas.some((m) => m.substitui && m.buffers?.get(ctx.sampleRate));
    for (const d of this.deixas) {
      if (d.t < t0 - 0.02 || d.t > fim) continue;
      if (calaTrilha && d.bus === 'musica') continue;
      SONS[d.nome](ctx, d.bus === 'musica' ? mus : efe, base + Math.max(0, d.t - t0), d);
    }
    for (const m of this.musicas) {
      const buf = m.buffers?.get(ctx.sampleRate);
      if (!buf) continue;
      const ate = Math.min(m.ate ?? fim, fim, m.em + buf.duration - m.inicio);
      if (ate <= t0) continue;
      const s = ctx.createBufferSource(); s.buffer = buf;
      const g = ctx.createGain(); g.gain.value = m.vol;
      const quando = base + Math.max(0, m.em - t0), off = m.inicio + Math.max(0, t0 - m.em);
      // crescendo: um ganho a mais, de cresce até 1, do começo ao fim
      let saidaNo = g;
      if (m.cresce != null) {
        const cr = ctx.createGain(), u0 = Math.max(0, Math.min(1, (t0 - m.em) / Math.max(0.01, ate - m.em)));
        cr.gain.setValueAtTime(m.cresce + (1 - m.cresce) * u0, quando);
        cr.gain.linearRampToValueAtTime(1, base + ate - t0);
        g.connect(cr); saidaNo = cr;
      }
      if (m.entrada && t0 < m.em + m.entrada) {
        g.gain.setValueAtTime(m.vol * Math.max(0.0001, (t0 - m.em) / m.entrada), quando);
        g.gain.linearRampToValueAtTime(m.vol, base + m.em + m.entrada - t0);
      }
      if (m.saida) {
        const ini = Math.max(t0, ate - m.saida);
        g.gain.setValueAtTime(m.vol, base + ini - t0);
        g.gain.linearRampToValueAtTime(0.0001, base + ate - t0);
      }
      s.connect(g); saidaNo.connect(mus);
      s.start(quando, off); s.stop(base + ate - t0 + 0.05);
    }
  }

  mestre(ctx) {
    const c = ctx.createDynamicsCompressor();
    c.threshold.value = -12; c.ratio.value = 4; c.attack.value = 0.003; c.release.value = 0.2;
    const g = ctx.createGain(); g.gain.value = 0.8;
    c.connect(g); g.connect(ctx.destination);
    return c;
  }

  /* ao vivo (estúdio) */
  async toca(t0) {
    this.para();
    this.ctx ||= new AudioContext({ latencyHint: 'interactive', sampleRate: 48000 });
    await this.ctx.resume();
    await this.carrega(this.ctx);
    this.bus = this.ctx.createGain();
    this.bus.gain.value = this.mudo ? 0 : 1;
    this.bus.connect(this.mestreVivo ||= this.mestre(this.ctx));
    this.base = this.ctx.currentTime + 0.06;
    this.t0 = t0;
    this.agenda(this.ctx, this.bus, t0, this.base);
  }
  /** tempo atual da animação segundo o relógio do áudio (a imagem segue o som) */
  agora() { return this.ctx ? this.t0 + (this.ctx.currentTime - this.base) : 0; }
  para() { if (this.bus) { this.bus.gain.value = 0; this.bus.disconnect(); this.bus = null; } }
  silencia(m) { this.mudo = m; if (this.bus) this.bus.gain.value = m ? 0 : 1; }

  /* offline (vídeo): devolve um WAV 48 kHz estéreo */
  async renderiza() {
    const sr = 48000, ctx = new OfflineAudioContext(2, Math.ceil(this.linha.duracao * sr), sr);
    await this.carrega(ctx);
    this.agenda(ctx, this.mestre(ctx), 0, 0);
    return wav(await ctx.startRendering());
  }
}

function wav(buf) {
  const n = buf.length, ch = buf.numberOfChannels, sr = buf.sampleRate;
  const out = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const str = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); out.setUint32(4, 36 + n * ch * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, ch, true);
  out.setUint32(24, sr, true); out.setUint32(28, sr * ch * 2, true); out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true);
  str(36, 'data'); out.setUint32(40, n * ch * 2, true);
  const dados = [...Array(ch)].map((_, c) => buf.getChannelData(c));
  let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const v = Math.max(-1, Math.min(1, dados[c][i])); out.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2; }
  return out.buffer;
}
