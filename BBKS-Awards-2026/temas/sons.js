// Efeitos sonoros dos temas, sintetizados com Web Audio (sem arquivos).
'use strict';
(() => {
  const som = BBK.som;
  const ok = () => som.ligado && som.ctx;

  // ruído filtrado com envelope; f0→f1 varre a frequência do filtro
  function ruido({ tipo = 'bandpass', f0 = 1000, f1 = f0, q = 1, vol = 0.5, ataque = 0.005, dur = 0.3, atraso = 0 }) {
    if (!ok()) return;
    const c = som.ctx, t = c.currentTime + atraso;
    const src = som.fonte(), fl = c.createBiquadFilter(), g = c.createGain();
    fl.type = tipo; fl.Q.value = q;
    fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(fl).connect(g).connect(som.mestre); src.start(t, Math.random() * 2); src.stop(t + dur + 0.05);
  }
  function tom({ f = 440, f1 = f, tipo = 'sine', vol = 0.2, ataque = 0.01, dur = 0.3, atraso = 0, solta = 0.05 }) {
    if (!ok()) return;
    const c = som.ctx, t = c.currentTime + atraso;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (f1 !== f) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque);
    g.gain.setValueAtTime(vol, t + Math.max(ataque, dur - solta)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(som.mestre); o.start(t); o.stop(t + dur + 0.05);
  }

  Object.assign(som, {
    ruido, tom,
    blip: (atraso = 0) => tom({ f: 880, f1: 1320, tipo: 'triangle', vol: 0.12, dur: 0.12, atraso }),
    // fim da urna eletrônica: bipes rápidos e um longo
    urna: () => { for (let i = 0; i < 5; i++) tom({ f: 1200, tipo: 'square', vol: 0.06, dur: 0.07, atraso: i * 0.11 }); tom({ f: 1200, tipo: 'square', vol: 0.06, dur: 0.9, atraso: 0.6 }); },
    estatica: (dur = 1) => ruido({ tipo: 'highpass', f0: 1500, q: 0.3, vol: 0.18, dur }),
    clique: (atraso = 0) => ruido({ tipo: 'highpass', f0: 3000, vol: 0.4, dur: 0.04, atraso }),
    baque: (atraso = 0) => { tom({ f: 120, f1: 45, vol: 0.9, dur: 0.35, atraso }); ruido({ tipo: 'lowpass', f0: 900, f1: 200, vol: 0.5, dur: 0.18, atraso }); },
    maquina: (atraso = 0) => { ruido({ tipo: 'bandpass', f0: 2500, q: 2, vol: 0.35, dur: 0.035, atraso }); tom({ f: 180, vol: 0.12, dur: 0.04, atraso }); },
    corte: (atraso = 0) => { ruido({ tipo: 'bandpass', f0: 7000, f1: 1800, q: 1.5, vol: 0.6, ataque: 0.01, dur: 0.32, atraso }); tom({ f: 2600, f1: 1900, tipo: 'sawtooth', vol: 0.04, dur: 0.5, atraso }); },
    tiro: (atraso = 0) => { ruido({ tipo: 'lowpass', f0: 6000, f1: 300, vol: 1, ataque: 0.002, dur: 0.28, atraso }); tom({ f: 140, f1: 40, vol: 0.9, dur: 0.25, atraso }); },
    whoosh: (atraso = 0, dur = 0.5) => ruido({ tipo: 'bandpass', f0: 300, f1: 3500, q: 1.2, vol: 0.5, ataque: dur * 0.7, dur, atraso }),
    gongo: (atraso = 0) => { for (const [f, v] of [[98, 0.35], [196, 0.2], [293, 0.12], [415, 0.06]]) tom({ f, vol: v, ataque: 0.01, dur: 5, solta: 4.8, atraso }); },
    om: (atraso = 0) => { for (const f of [110, 165, 220]) tom({ f, vol: 0.09, ataque: 1.2, dur: 4, solta: 1.6, atraso }); },
    rumor: (dur = 2, atraso = 0) => ruido({ tipo: 'lowpass', f0: 140, f1: 90, q: 0.7, vol: 0.9, ataque: dur * 0.4, dur, atraso }),
    soco: (atraso = 0) => { tom({ f: 90, f1: 40, vol: 1, dur: 0.3, atraso }); ruido({ tipo: 'lowpass', f0: 3000, f1: 400, vol: 0.7, dur: 0.12, atraso }); },
    sirene: (dur = 2, atraso = 0) => { if (!ok()) return; const c = som.ctx, t = c.currentTime + atraso; const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      o.type = 'sawtooth'; o.frequency.value = 700; l.frequency.value = 1.6; lg.gain.value = 220; l.connect(lg).connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(som.mestre); o.start(t); l.start(t); o.stop(t + dur); l.stop(t + dur); },
    // "uá-uá-uá-uááá" do trombone triste
    trombone: (atraso = 0) => { [[311, 293], [293, 277], [277, 262], [262, 233]].forEach(([a, b], i) => {
      const d = i === 3 ? 1.3 : 0.45; tom({ f: a, f1: b, tipo: 'sawtooth', vol: 0.07, ataque: 0.04, dur: d, solta: 0.2, atraso: atraso + i * 0.5 }); }); },
    sino: (atraso = 0) => { for (const [f, v] of [[1318, 0.12], [1976, 0.06], [2637, 0.04]]) tom({ f, vol: v, dur: 1.6, solta: 1.5, atraso }); },
    papel: (atraso = 0) => ruido({ tipo: 'highpass', f0: 2500, q: 0.5, vol: 0.25, ataque: 0.05, dur: 0.35, atraso }),
  });
})();
