/* =========================================================
   Pacote do voto — monta o arquivo .zip com todos os dados
   do voto (horário, quem votou, escolhas e pontos) e envia
   para o formulário do Tally (o "site que guarda os zips").

   Pontos:
   - urna (voto único): 1 ponto para o escolhido
     (branco/nulo não pontuam);
   - demais categorias: 1º = 3, 2º = 2, 3º = 1.

   Dentro do zip:
   - voto.json  → dados completos (usado pelo apurar.mjs)
   - voto.csv   → uma linha por escolha (abre em planilha)
   ========================================================= */
(() => {
  const PONTOS = { urna: 1, podio: [3, 2, 1] };
  const TALLY_API = 'https://api.tally.so';

  /* ---------- zip (sem compressão) ---------- */
  const CRC = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }
  function dosTime(d) {
    return {
      time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
      date: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(),
    };
  }
  // files: [{ name, text }] → Blob application/zip
  function zip(files, when = new Date()) {
    const enc = new TextEncoder();
    const { time, date } = dosTime(when);
    const parts = [];
    const central = [];
    let offset = 0;
    for (const f of files) {
      const name = enc.encode(f.name);
      const data = enc.encode(f.text);
      const crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true);
      h.setUint16(4, 20, true);
      h.setUint16(6, 0x0800, true);          // nomes em UTF-8
      h.setUint16(8, 0, true);               // sem compressão
      h.setUint16(10, time, true);
      h.setUint16(12, date, true);
      h.setUint32(14, crc, true);
      h.setUint32(18, data.length, true);
      h.setUint32(22, data.length, true);
      h.setUint16(26, name.length, true);
      parts.push(h, name, data);

      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true);
      c.setUint16(4, 20, true);
      c.setUint16(6, 20, true);
      c.setUint16(8, 0x0800, true);
      c.setUint16(12, time, true);
      c.setUint16(14, date, true);
      c.setUint32(16, crc, true);
      c.setUint32(20, data.length, true);
      c.setUint32(24, data.length, true);
      c.setUint16(28, name.length, true);
      c.setUint32(42, offset, true);
      central.push(c, name);
      offset += 30 + name.length + data.length;
    }
    const size = central.reduce((n, p) => n + p.byteLength, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true);
    e.setUint16(8, files.length, true);
    e.setUint16(10, files.length, true);
    e.setUint32(12, size, true);
    e.setUint32(16, offset, true);
    return new Blob([...parts, ...central, e], { type: 'application/zip' });
  }

  /* ---------- dados do voto ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  const slug = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'voto';
  const csvCell = (v) => { const s = v == null ? '' : String(v); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

  /**
   * votante: { id, nome, nomeDigitado }
   * categorias: [{ id, titulo, tipo, opcoes }]
   * picks: { [catId]: [i1, i2, i3] }  (índices em opcoes, ou null)
   */
  function montar({ votante, categorias, picks, teste = false }) {
    const agora = new Date();
    const votos = categorias.map((c) => {
      const a = picks[c.id] || [null, null, null];
      const urna = c.tipo === 'urna';
      const escolhas = (urna ? a.slice(0, 1) : a.slice(0, 3)).map((i, r) => {
        if (i === null || i === undefined) return { colocacao: r + 1, opcao: null, pontos: 0 };
        const o = c.opcoes[i];
        const pontos = urna ? (o.especial ? 0 : PONTOS.urna) : PONTOS.podio[r];
        return {
          colocacao: r + 1,
          opcao: o.nome,
          ...(o.numero ? { numero: o.numero } : {}),
          ...(o.especial ? { especial: o.especial } : {}),
          pontos,
        };
      });
      return { categoria: c.id, titulo: c.titulo, tipo: urna ? 'urna' : 'podio', escolhas };
    });

    const dados = {
      evento: 'BBKS Awards 2026',
      formato: 1,
      ...(teste ? { teste: true } : {}),
      enviadoEm: agora.toISOString(),
      enviadoEmLocal: agora.toLocaleString('pt-BR'),
      fusoHorario: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
      votante,
      regras: { urna: '1 ponto para o escolhido (branco/nulo = 0)', podio: '1º = 3, 2º = 2, 3º = 1' },
      totalPontosDistribuidos: votos.reduce((n, v) => n + v.escolhas.reduce((m, e) => m + e.pontos, 0), 0),
      votos,
    };

    const linhas = [['enviado_em', 'votante_id', 'votante', 'nome_digitado', 'categoria_id', 'categoria', 'tipo', 'colocacao', 'opcao', 'pontos']];
    for (const v of votos) {
      for (const e of v.escolhas) {
        linhas.push([dados.enviadoEmLocal, votante.id, votante.nome, votante.nomeDigitado, v.categoria, v.titulo, v.tipo, `${e.colocacao}º`, e.numero ? `${e.numero} · ${e.opcao}` : (e.opcao ?? '—'), e.pontos]);
      }
    }
    // BOM para o Excel/LibreOffice reconhecer acentos; ";" como separador (padrão BR)
    const csv = '\ufeff' + linhas.map((l) => l.map(csvCell).join(';')).join('\r\n') + '\r\n';

    const nome = `${teste ? 'TESTE-' : ''}voto-${slug(votante.id || votante.nome)}-${stamp(agora)}.zip`;
    const blob = zip([
      { name: 'voto.json', text: JSON.stringify(dados, null, 2) },
      { name: 'voto.csv', text: csv },
    ], agora);
    return { dados, nome, blob };
  }

  /* ---------- envio para o Tally ---------- */
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID()
    : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)));

  async function erroDe(r) {
    const j = await r.json().catch(() => null);
    return (j && (j.message || j.errorType)) || `HTTP ${r.status}`;
  }

  // tally: { form: '<id do formulário>', campo: '<blockGroupUuid do campo de arquivo>' }
  async function enviarTally(tally, nome, blob) {
    const respondentUuid = uuid();
    const fd = new FormData();
    fd.append('respondentUuid', respondentUuid);
    fd.append('blockGroupUuid', tally.campo);
    fd.append('asset', new File([blob], nome, { type: 'application/zip' }), nome);
    const up = await fetch(`${TALLY_API}/upload/${tally.form}/response-asset`, { method: 'POST', body: fd });
    if (!up.ok) throw new Error('upload: ' + await erroDe(up));
    const arquivo = await up.json();

    const r = await fetch(`${TALLY_API}/forms/${tally.form}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionUuid: uuid(),
        respondentUuid,
        responses: { [tally.campo]: [arquivo] },
        captchas: {},
        isCompleted: true,
        password: null,
        locale: 'en',
      }),
    });
    if (!r.ok) throw new Error('formulário: ' + await erroDe(r));
    return r.json(); // { submissionId, respondentId }
  }

  function baixar(nome, blob) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  window.Pacote = { montar, enviarTally, baixar, zip, PONTOS };
})();
