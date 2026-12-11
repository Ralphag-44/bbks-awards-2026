// "Quem você votou no primeiro turno?": painel de apuração no estilo do TSE.
// Começa tudo zerado; cada avanço totaliza: primeiro quem não teve voto (e brancos/nulos),
// depois cada candidato do menos ao mais votado, reordenando a lista. No fim, ELEITO ou 2º TURNO.
'use strict';
(() => {
  const { esc, som, flash, espera } = BBK;
  const pct = (v) => `${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
  const hora = () => new Date().toLocaleTimeString('pt-BR');
  const COLS = 2, W = 820, H = 100, GX = 40, GY = 12, X0 = 110, Y0 = 214;

  TEMAS.tse = {
    classe: 'tema-tse',
    slides: (c) => [{ tipo: 'categoria', c, menu: true }, { tipo: 'apuracao', c }],
    monta(el, s) {
      const u = s.c.urna;
      if (s.tipo === 'categoria') {
        el.classList.add('tse-capa');
        el.innerHTML = `
          <div class="tse-selo sobe" style="--d:0"><span>BBKS</span><b>Eleições 2026</b></div>
          <div class="tse-kicker sobe" style="--d:.2">${esc(s.c.kicker)} · Presidente · 1º turno</div>
          <div class="tse-titulo sobe" style="--d:.4">${esc(s.c.titulo)}</div>
          <div class="tse-linha sobe" style="--d:.7"><i></i><i></i><i></i></div>`;
        return true;
      }
      if (s.tipo !== 'apuracao') return false;
      const validos = u.candidatos.reduce((a, c) => a + c.votos, 0);
      s.validos = validos;
      s.cands = u.candidatos.map((c) => ({ ...c, pct: validos ? (100 * c.votos) / validos : 0, apurado: false }));
      // ordem inicial: por número, como na urna
      s.cands.sort((a, b) => +a.numero - +b.numero);
      el.classList.add('apuracao');
      el.innerHTML = `
        <header class="tse-topo">
          <div class="tse-marca"><span class="tse-mini">BBKS</span><div><b>Eleições BBKS 2026</b><small>Presidente · 1º turno · Brasil</small></div></div>
          <div class="tse-secoes"><span>Seções totalizadas</span><b class="sec-pct">0,00%</b><div class="tse-barra"><i class="sec-barra"></i></div></div>
          <div class="tse-hora">Atualizado às <b class="hora">${hora()}</b></div>
        </header>
        <div class="tse-lista">${s.cands.map((c) => `
          <div class="cand" data-n="${c.numero}">
            <img class="cf" src="${esc(c.foto)}" alt="">
            <div class="ci">
              <div class="cn">${esc(c.nome)}</div>
              <div class="cp"><b>${esc(c.numero)}</b> · ${esc(c.partido)} <span>· Vice: ${esc(c.vice)}</span></div>
              <div class="cb"><i></i></div>
            </div>
            <div class="cr"><b class="pc">0,00%</b><span class="vt">0 votos</span></div>
            <div class="tag"></div>
          </div>`).join('')}
        </div>
        <footer class="tse-resumo">
          <div><span>Eleitorado</span><b>${u.eleitores}</b></div>
          <div><span>Comparecimento</span><b>${u.eleitores}</b></div>
          <div><span>Votos válidos</span><b class="r-val">0</b></div>
          <div><span>Brancos</span><b class="r-bra">0</b></div>
          <div><span>Nulos</span><b class="r-nul">0</b></div>
          <div><span>Abstenção</span><b>0</b></div>
        </footer>`;
      // fila de totalização: zerados (com brancos/nulos), depois do menos ao mais votado
      const comVoto = [...new Set(s.cands.filter((c) => c.votos > 0).map((c) => c.votos))].sort((a, b) => a - b);
      s.fila = ['zeros', ...comVoto.map((v) => v)];
      posiciona(el, s, false);
      return true;
    },
    entra(el, s, ctx) {
      if (s.tipo !== 'apuracao') return false;
      s.k = 0;
      if (ctx.pular) { while (s.k < s.fila.length) passo(el, s, false); }
      return true;
    },
    adianta(el, s) {
      if (s.tipo !== 'apuracao' || s.k >= s.fila.length) return false;
      passo(el, s, true);
      return true;
    },
  };

  function posiciona(el, s, anima = true) {
    // apurados por votos (desc); os não apurados ficam por número
    const ord = [...s.cands].sort((a, b) => (b.apurado ? b.votos + 1 : 0) - (a.apurado ? a.votos + 1 : 0) || +a.numero - +b.numero);
    ord.forEach((c, i) => {
      const d = el.querySelector(`.cand[data-n="${c.numero}"]`);
      const x = X0 + (i % COLS) * (W + GX), y = Y0 + Math.floor(i / COLS) * (H + GY);
      d.style.transition = anima ? '' : 'none';
      d.style.transform = `translate(${x}px, ${y}px)`;
      d.classList.toggle('lider', i === 0 && c.apurado && c.votos > 0);
    });
  }

  function conta(elNum, de, ate, dur, fmt) {
    const t0 = performance.now();
    const f = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      elNum.textContent = fmt(de + (ate - de) * e);
      if (k < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  function passo(el, s, anima) {
    const etapa = s.fila[s.k++];
    const u = s.c.urna;
    const alvo = etapa === 'zeros' ? s.cands.filter((c) => c.votos === 0) : s.cands.filter((c) => c.votos === etapa);
    for (const c of alvo) {
      c.apurado = true;
      const d = el.querySelector(`.cand[data-n="${c.numero}"]`);
      d.classList.add('apurado');
      if (c.votos === 0) d.classList.add('zerado');
      d.querySelector('.cb i').style.width = `${c.pct}%`;
      const vt = (v) => `${Math.round(v)} voto${Math.round(v) === 1 ? '' : 's'}`;
      if (anima) { conta(d.querySelector('.pc'), 0, c.pct, 1400, pct); conta(d.querySelector('.vt'), 0, c.votos, 1400, vt); }
      else { d.querySelector('.pc').textContent = pct(c.pct); d.querySelector('.vt').textContent = vt(c.votos); }
    }
    if (etapa === 'zeros') {
      el.querySelector('.r-bra').textContent = u.branco;
      el.querySelector('.r-nul').textContent = u.nulo;
    }
    const contados = s.cands.filter((c) => c.apurado).reduce((a, c) => a + c.votos, 0) + u.branco + u.nulo;
    const sec = (100 * contados) / u.eleitores;
    el.querySelector('.sec-pct').textContent = pct(sec);
    el.querySelector('.sec-barra').style.width = `${sec}%`;
    const val = s.cands.filter((c) => c.apurado).reduce((a, c) => a + c.votos, 0);
    el.querySelector('.r-val').textContent = val;
    el.querySelector('.hora').textContent = hora();
    posiciona(el, s, anima);
    if (anima) som.blip();

    if (s.k === s.fila.length) {
      // resultado: mais da metade dos válidos elege; senão os dois primeiros vão ao 2º turno
      const ord = [...s.cands].sort((a, b) => b.votos - a.votos);
      const eleito = ord[0].pct > 50;
      const marca = eleito ? [ord[0]] : ord.slice(0, 2);
      const fim = () => {
        for (const c of marca) {
          const d = el.querySelector(`.cand[data-n="${c.numero}"]`);
          d.classList.add(eleito ? 'eleito' : 'turno2');
          d.querySelector('.tag').textContent = eleito ? 'ELEITO' : '2º TURNO';
        }
        el.classList.add('finalizado');
        if (anima) { som.urna(); flash(); }
      };
      if (anima) espera(1700, fim); else fim();
    }
  }
})();
