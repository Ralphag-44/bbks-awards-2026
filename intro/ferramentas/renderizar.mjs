#!/usr/bin/env node
/* Renderiza a abertura em MP4, quadro a quadro, com o som junto.
   Precisa só do Google Chrome e do ffmpeg (sem npm install).

   node intro/ferramentas/renderizar.mjs                 vídeo inteiro 1920×1080 → intro/saida/abertura.mp4
   node intro/ferramentas/renderizar.mjs --previa        960×540, bem mais rápido, para conferir
   node intro/ferramentas/renderizar.mjs --rascunho      640×360 a 15 qps, o mais rápido, só para ver o movimento
   node intro/ferramentas/renderizar.mjs --de 8 --ate 14 só um trecho (em segundos)
   node intro/ferramentas/renderizar.mjs --quadro 12.5   só um PNG daquele instante
   --roteiro cenas/bar                                   outro roteiro (padrão: roteiro.js)
   opções: --trabalhadores N (Chromes em paralelo; padrão: conforme a memória livre, até 4) · --sem-som · --saida arquivo.mp4 · --crf 16

   Cada quadro é calculado a partir do tempo (não de um relógio), então o
   vídeo sai igual à prévia do estúdio, sem quadros pulados. */
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import os from 'node:os';
import { tmpdir, freemem } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { servir } from './servir.mjs';

const INTRO = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1] === undefined || args[i + 1].startsWith('--') ? true : args[i + 1]; };
const RASCUNHO = !!opt('rascunho', false);
const PREVIA = RASCUNHO || !!opt('previa', false);
const QUADRO = opt('quadro', null);
const SEM_SOM = !!opt('sem-som', false);
// cada Chrome em 1080p com os filtros usa ~1,5 GB: abre quantos a memória livre aguenta
// Deixa folga para o resto do PC (navegador, editor…): usa no máximo metade da
// memória livre e no máximo 3 Chromes, e só um render por vez (trava em saida/.renderizando).
const TRAB_AUTO = Math.max(1, Math.min(3, Math.floor((freemem() * 0.5) / (RASCUNHO ? 0.8e9 : PREVIA ? 1.1e9 : 1.8e9))));
const TRAB = Math.max(1, Number(opt('trabalhadores', TRAB_AUTO)));
const CRF = String(opt('crf', RASCUNHO ? 28 : PREVIA ? 23 : 16));
// a página é desenhada já na resolução final (os filtros ficam bem mais baratos em tela pequena)
const ESCALA = RASCUNHO ? 1 / 3 : PREVIA ? 0.5 : 1;
const PASSO = RASCUNHO ? 2 : 1; // rascunho: um quadro sim, um não (15 qps)
const TAM = `${Math.round(1920 * ESCALA)}×${Math.round(1080 * ESCALA)}`;
const CHROME = ['google-chrome-stable', 'google-chrome', 'chromium', 'chromium-browser'].find((c) => { try { execFileSync('which', [c], { stdio: 'ignore' }); return true; } catch { return false; } });
if (!CHROME) { console.error('✗ Chrome/Chromium não encontrado'); process.exit(1); }

/* ---------- Chrome DevTools Protocol, o mínimo necessário ---------- */
async function abreChrome() {
  const perfil = mkdtempSync(join(tmpdir(), 'intro-chrome-'));
  const proc = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--no-first-run',
    '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', '--force-color-profile=srgb', '--window-size=1920,1080', 'about:blank'],
  { stdio: ['ignore', 'ignore', 'pipe'], detached: true }); // grupo próprio: dá para matar todos os processos do Chrome juntos
  const url = await new Promise((ok, erro) => {
    let buf = '';
    proc.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) ok(m[1]); });
    proc.on('exit', () => erro(new Error('o Chrome fechou:\n' + buf)));
  });
  const ws = new WebSocket(url);
  await new Promise((ok) => (ws.onopen = ok));
  let id = 0;
  const pend = new Map(), ouv = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { const [ok, erro] = pend.get(m.id); pend.delete(m.id); m.error ? erro(new Error(m.error.message)) : ok(m.result); } else ouv.forEach((f) => f(m));
  };
  const envia = (method, params = {}, sessionId) => new Promise((ok, erro) => { const i = ++id; pend.set(i, [ok, erro]); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
  const { targetId } = await envia('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await envia('Target.attachToTarget', { targetId, flatten: true });
  const pag = (m, p) => envia(m, p, sessionId);
  const erros = [];
  ouv.push((m) => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Runtime.exceptionThrown') erros.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') erros.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
  });
  await pag('Runtime.enable');
  await pag('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: QUADRO !== null ? 1 : ESCALA, mobile: false });
  const avalia = async (expression) => {
    const r = await pag('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  return {
    pag, avalia, erros,
    async abre(endereco) {
      await pag('Page.navigate', { url: endereco });
      for (let i = 0; i < 300; i++) {
        if (await avalia('!!(window.__intro && window.__intro.pronto)').catch(() => false)) return;
        if (erros.length) throw new Error('erro na página:\n  ' + erros.join('\n  '));
        await new Promise((r) => setTimeout(r, 100));
      }
      throw new Error('a página não ficou pronta em 30 s');
    },
    async foto(t, formato = 'jpeg') {
      await avalia(`__intro.seek(${t})`);
      const r = await pag('Page.captureScreenshot', { format: formato, quality: formato === 'jpeg' ? 95 : undefined, clip: { x: 0, y: 0, width: 1920, height: 1080, scale: 1 } });
      return Buffer.from(r.data, 'base64');
    },
    fecha() {
      try { ws.close(); } catch {}
      // mata o Chrome e apaga o perfil temporário na hora (o /tmp é RAM; um timer não roda se o processo já saiu)
      try { process.kill(-proc.pid, 'SIGKILL'); } catch { try { proc.kill('SIGKILL'); } catch {} }
      for (let k = 0; k < 20; k++) { try { rmSync(perfil, { recursive: true, force: true }); break; } catch { const t = Date.now(); while (Date.now() - t < 50); } }
    },
  };
}

function ffmpeg(argumentos) {
  const p = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...argumentos], { stdio: ['pipe', 'inherit', 'inherit'] });
  p.fim = new Promise((ok, erro) => p.on('exit', (c) => (c ? erro(new Error('ffmpeg falhou (' + c + ')')) : ok())));
  return p;
}

/* ---------- principal ---------- */
// um render por vez: dois ao mesmo tempo estouram a memória e travam o PC
const TRAVA = join(INTRO, 'saida', '.renderizando');
mkdirSync(join(INTRO, 'saida'), { recursive: true });
if (existsSync(TRAVA)) {
  const pid = Number(readFileSync(TRAVA, 'utf8'));
  let vivo = false; try { process.kill(pid, 0); vivo = true; } catch {}
  if (vivo) { console.error(`✗ já tem um render rodando (processo ${pid}). Espere ele terminar ou feche-o.`); process.exit(1); }
}
writeFileSync(TRAVA, String(process.pid));
process.on('exit', () => { try { if (readFileSync(TRAVA, 'utf8') === String(process.pid)) rmSync(TRAVA); } catch {} });
try { os.setPriority(10); } catch {} // prioridade baixa: o PC continua respondendo
const srv = await servir(0, { recarga: false });
const ROTEIRO = String(opt('roteiro', 'roteiro')).replace(/\.js$/, '');
const BASE = ROTEIRO === 'roteiro' ? 'abertura' : ROTEIRO.split('/').pop();
const ENDERECO = `http://127.0.0.1:${srv.address().port}/index.html?render&roteiro=${encodeURIComponent(ROTEIRO)}`;
const SAIDA_DIR = join(INTRO, 'saida');
mkdirSync(SAIDA_DIR, { recursive: true });
const limpa = [];
const sai = (c) => { limpa.forEach((f) => f()); srv.close(); process.exit(c); };
process.on('SIGINT', () => sai(130));

try {
  const c0 = await abreChrome();
  limpa.push(() => c0.fecha());
  await c0.abre(ENDERECO);
  const { duracao, fps } = await c0.avalia('({ duracao: __intro.duracao, fps: __intro.fps })');

  if (QUADRO !== null) {
    const t = Number(QUADRO);
    const arq = join(SAIDA_DIR, `${BASE}-quadro-${t.toFixed(2)}.png`);
    writeFileSync(arq, await c0.foto(t, 'png'));
    console.log('pronto:', arq);
    sai(0);
  }

  const de = Number(opt('de', 0)), ate = Math.min(Number(opt('ate', duracao)), duracao);
  const n0 = Math.round(de * fps), n1 = Math.round(ate * fps), total = n1 - n0;
  const saida = resolve(opt('saida', join(SAIDA_DIR, `${BASE}${RASCUNHO ? '-rascunho' : PREVIA ? '-previa' : ''}${de || ate < duracao ? `-${de}-${ate}` : ''}.mp4`)));
  const tmp = mkdtempSync(join(tmpdir(), 'intro-render-'));
  limpa.push(() => rmSync(tmp, { recursive: true, force: true }));
  console.log(`${Math.ceil(total / PASSO)} quadros (${de}s → ${ate}s, ${fps / PASSO} qps, ${TAM}) com ${TRAB} Chrome(s)…`);

  // som em paralelo com a imagem
  const somPronto = SEM_SOM ? null : c0.avalia('__intro.wav()').then((b64) => { const f = join(tmp, 'som.wav'); writeFileSync(f, Buffer.from(b64, 'base64')); return f; });
  somPronto?.catch(() => {}); // o erro aparece quando for aguardado

  // divide os quadros em blocos contínuos, um por Chrome
  const blocos = [];
  const tam = Math.ceil(total / TRAB / PASSO) * PASSO; // blocos alinhados ao passo
  for (let k = 0; k < TRAB && k * tam < total; k++) blocos.push([n0 + k * tam, Math.min(n1, n0 + (k + 1) * tam)]);
  let feitos = 0;
  const inicio = Date.now();
  const progresso = () => {
    const s = (Date.now() - inicio) / 1000, v = feitos / s;
    process.stdout.write(`${process.stdout.isTTY ? '\r' : '\n'}  ${feitos}/${total} quadros · ${v.toFixed(1)} q/s · faltam ~${Math.ceil((total - feitos) / Math.max(v, 0.01))} s   `);
  };
  const partes = await Promise.all(blocos.map(async ([a, b], k) => {
    const c = k === 0 ? c0 : await abreChrome();
    if (k) { limpa.push(() => c.fecha()); await c.abre(ENDERECO); }
    const arq = join(tmp, `parte-${k}.mp4`);
    const ff = ffmpeg(['-f', 'image2pipe', '-framerate', String(fps / PASSO), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', PREVIA ? 'veryfast' : 'slow', '-crf', CRF, '-pix_fmt', 'yuv420p', '-r', String(fps / PASSO), arq]);
    for (let i = a; i < b; i += PASSO) {
      const img = await c.foto(i / fps);
      if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once('drain', r));
      feitos += PASSO;
      if (process.stdout.isTTY ? feitos % 5 === 0 : feitos % Math.ceil(total / 10) === 0) progresso();
    }
    ff.stdin.end();
    await ff.fim;
    if (c.erros.length) console.warn('\n  avisos da página:', c.erros.join(' | '));
    return arq;
  }));
  progresso();
  console.log('\n  juntando…');
  const lista = join(tmp, 'lista.txt');
  writeFileSync(lista, partes.map((p) => `file '${p}'`).join('\n'));
  const video = join(tmp, 'video.mp4');
  await ffmpeg(['-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', video]).fim;
  const som = await somPronto;
  if (som) {
    await ffmpeg(['-i', video, '-ss', String(de), '-t', String(ate - de), '-i', som, '-map', '0:v', '-map', '1:a',
      '-c:v', 'copy', '-af', 'alimiter=limit=0.891:level=false', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', saida]).fim;
  } else {
    await ffmpeg(['-i', video, '-c', 'copy', '-movflags', '+faststart', saida]).fim;
  }
  console.log(`pronto: ${saida}  (${((Date.now() - inicio) / 1000).toFixed(0)} s)`);
  sai(0);
} catch (e) {
  console.error('\n✗', e.message);
  sai(1);
}
