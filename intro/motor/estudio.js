/* Estúdio: toca a animação com som, permite pular para qualquer ponto
   e recarrega sozinho quando um arquivo muda (mantendo o tempo). */
const fmt = (t) => {
  const m = Math.floor(t / 60), s = t - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
};

export class Estudio {
  constructor({ linha, palco, som, quadro }) {
    Object.assign(this, { linha, palco, som, quadro });
    this.t = Math.min(Number(new URLSearchParams(location.hash.slice(1)).get('t')) || 0, linha.duracao);
    this.tocando = false;
    this.repete = localStorage.getItem('intro.repete') === '1';
    this.monta();
    this.ir(this.t);
    this.recarga();
  }

  monta() {
    const ui = document.getElementById('controles');
    const L = this.linha;
    const compassos = Math.floor((L.duracao - L.inicioBatida) / (240 / L.bpm));
    ui.innerHTML = `
      <div class="barra">
        <button id="bInicio" title="Início (Home)">⏮</button>
        <button id="bToca" class="toca" title="Tocar / pausar (espaço)">▶</button>
        <button id="bMarcaAnt" title="Marca anterior ([)">«</button>
        <button id="bMarcaProx" title="Próxima marca (])">»</button>
        <span id="tempo" class="tempo">0:00.00</span>
        <span class="info">${L.bpm} BPM · ${L.fps} qps · ${fmt(L.duracao)}</span>
        <span class="esp"></span>
        <button id="bRepete" aria-pressed="${this.repete}" title="Repetir (R)">⟳ repetir</button>
        <button id="bMudo" aria-pressed="false" title="Mudo (M)">🔈 som</button>
        <button id="bGuia" aria-pressed="false" title="Área segura (G)">▭ guia</button>
      </div>
      <div class="trilho" id="trilho">
        <div class="compassos">${Array.from({ length: compassos + 1 }, (_, c) => `<i style="left:${(L.compasso(c) / L.duracao) * 100}%">${c % 4 === 0 ? c : ''}</i>`).join('')}</div>
        ${L.marcas.map((m, i) => `<button class="marca" data-i="${i}" style="left:${(m.t / L.duracao) * 100}%" title="${fmt(m.t)}">${m.nome}</button>`).join('')}
        <div class="cabeca" id="cabeca"></div>
      </div>
      <p class="dica">espaço tocar · ←/→ 1 quadro · shift+←/→ 1 batida · [ ] marcas · clique no trilho para pular · edite <code>roteiro.js</code> e a página recarrega sozinha</p>`;
    const $ = (id) => document.getElementById(id);
    this.el = { tempo: $('tempo'), cabeca: $('cabeca'), toca: $('bToca'), trilho: $('trilho') };
    $('bInicio').onclick = () => this.ir(0);
    $('bToca').onclick = () => this.alterna();
    $('bMarcaAnt').onclick = () => this.marca(-1);
    $('bMarcaProx').onclick = () => this.marca(1);
    $('bRepete').onclick = (e) => { this.repete = !this.repete; e.target.setAttribute('aria-pressed', this.repete); localStorage.setItem('intro.repete', this.repete ? '1' : '0'); };
    $('bMudo').onclick = (e) => { const m = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', m); this.som.silencia(m); };
    $('bGuia').onclick = (e) => { const g = document.body.classList.toggle('guia'); e.target.setAttribute('aria-pressed', g); };
    ui.querySelectorAll('.marca').forEach((b) => (b.onclick = (ev) => { ev.stopPropagation(); this.ir(L.marcas[b.dataset.i].t); }));
    let arrasta = false;
    const pula = (ev) => { const r = this.el.trilho.getBoundingClientRect(); this.ir(((ev.clientX - r.left) / r.width) * L.duracao); };
    this.el.trilho.onpointerdown = (ev) => { if (ev.target.classList.contains('marca')) return; arrasta = true; this.el.trilho.setPointerCapture(ev.pointerId); pula(ev); };
    this.el.trilho.onpointermove = (ev) => arrasta && pula(ev);
    this.el.trilho.onpointerup = () => (arrasta = false);
    document.getElementById('palco').onclick = () => this.alterna();
    addEventListener('keydown', (ev) => {
      if (ev.target.closest('input,textarea')) return;
      const q = 1 / L.fps, b = 60 / L.bpm;
      const acoes = {
        ' ': () => this.alterna(), Home: () => this.ir(0), End: () => this.ir(L.duracao),
        ArrowLeft: () => this.ir(this.t - (ev.shiftKey ? b : q)), ArrowRight: () => this.ir(this.t + (ev.shiftKey ? b : q)),
        '[': () => this.marca(-1), ']': () => this.marca(1),
        m: () => $('bMudo').click(), g: () => $('bGuia').click(), r: () => $('bRepete').click(),
      };
      const f = acoes[ev.key];
      if (f) { ev.preventDefault(); f(); }
    });
  }

  marca(dir) {
    const ms = this.linha.marcas.map((m) => m.t);
    const alvo = dir > 0 ? ms.find((t) => t > this.t + 0.01) : [...ms].reverse().find((t) => t < this.t - 0.05);
    this.ir(alvo ?? (dir > 0 ? this.linha.duracao : 0));
  }

  ir(t) {
    this.t = Math.max(0, Math.min(this.linha.duracao, t));
    if (this.tocando) this.som.toca(this.t).then(() => {}); // re-sincroniza o som
    this.desenha();
  }

  desenha() {
    this.quadro(this.t);
    this.el.tempo.textContent = fmt(this.t);
    this.el.cabeca.style.left = (this.t / this.linha.duracao) * 100 + '%';
    history.replaceState(null, '', '#t=' + this.t.toFixed(2));
  }

  async alterna() {
    if (this.tocando) {
      this.tocando = false;
      this.som.para();
      this.el.toca.textContent = '▶';
      return;
    }
    if (this.t >= this.linha.duracao - 0.05) this.t = 0;
    this.tocando = true;
    this.el.toca.textContent = '⏸';
    await this.som.toca(this.t);
    const passo = () => {
      if (!this.tocando) return;
      this.t = this.som.agora();
      if (this.t >= this.linha.duracao) {
        if (this.repete) { this.t = 0; this.som.toca(0); } else { this.t = this.linha.duracao; this.desenha(); this.alterna(); return; }
      }
      this.desenha();
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }

  /* recarrega a página quando servir.mjs avisa que um arquivo mudou */
  recarga() {
    if (!window.EventSource) return;
    const es = new EventSource('/__mudou');
    es.onmessage = () => location.reload();
  }
}
