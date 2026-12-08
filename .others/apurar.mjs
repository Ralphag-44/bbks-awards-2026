#!/usr/bin/env node
/* =========================================================
   Apuração — soma os pontos de todos os votos.

   Uso:  node apurar.mjs <pasta-com-os-zips> [--com-testes]

   1. No Tally, baixe os arquivos enviados (os voto-*.zip)
      para uma pasta (pode ser fora do projeto, ex.: ~/votos).
   2. Rode o comando acima. Aceita .zip (gerados pelo site)
      e .json (o voto.json de dentro do zip).

   Regras (as mesmas do site, assets/js/pacote.js):
   - urna: 1 ponto para o escolhido (branco/nulo = 0)
   - demais: 1º = 3, 2º = 2, 3º = 1
   Se a mesma pessoa votou mais de uma vez, vale o ÚLTIMO envio.
   Arquivos marcados como teste são ignorados (a não ser com --com-testes).

   Gera <pasta>/resultado.csv e <pasta>/resultado.json.
   ========================================================= */
import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';

const args = process.argv.slice(2);
const comTestes = args.includes('--com-testes');
const dir = args.find((a) => !a.startsWith('--'));
if (!dir) {
  console.error('Uso: node apurar.mjs <pasta-com-os-zips> [--com-testes]');
  process.exit(1);
}

/* lê voto.json de um zip (sem compressão, como o site gera) */
function jsonDoZip(buf) {
  let off = 0;
  while (off + 30 <= buf.length && buf.readUInt32LE(off) === 0x04034b50) {
    const metodo = buf.readUInt16LE(off + 8);
    const tam = buf.readUInt32LE(off + 18);
    const nLen = buf.readUInt16LE(off + 26);
    const xLen = buf.readUInt16LE(off + 28);
    const nome = buf.toString('utf8', off + 30, off + 30 + nLen);
    const ini = off + 30 + nLen + xLen;
    if (nome === 'voto.json') {
      if (metodo !== 0) throw new Error('zip comprimido: extraia o voto.json e rode de novo');
      return JSON.parse(buf.toString('utf8', ini, ini + tam));
    }
    off = ini + tam;
  }
  throw new Error('voto.json não encontrado no zip');
}

function listar(d) {
  return readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    if (statSync(p).isDirectory()) return listar(p);
    return ['.zip', '.json'].includes(extname(n).toLowerCase()) && !n.startsWith('resultado') ? [p] : [];
  });
}

const votos = new Map(); // votante.id -> dados (o mais recente)
let ignorados = 0;
for (const arq of listar(resolve(dir))) {
  let d;
  try {
    const buf = readFileSync(arq);
    d = extname(arq).toLowerCase() === '.zip' ? jsonDoZip(buf) : JSON.parse(buf.toString('utf8'));
  } catch (e) {
    console.warn(`  ! ${arq}: ${e.message}`);
    continue;
  }
  if (d.evento !== 'BBKS Awards 2026' || !Array.isArray(d.votos)) { console.warn(`  ! ${arq}: não é um voto do BBKS Awards`); continue; }
  if (d.teste && !comTestes) { ignorados++; continue; }
  const id = d.votante?.id || d.votante?.nome;
  const ant = votos.get(id);
  if (!ant || ant.enviadoEm < d.enviadoEm) {
    if (ant) console.log(`  ↻ ${d.votante.nome}: usando o envio de ${d.enviadoEmLocal} (descartado o de ${ant.enviadoEmLocal})`);
    votos.set(id, d);
  } else console.log(`  ↻ ${d.votante.nome}: descartado envio antigo de ${d.enviadoEmLocal}`);
}

console.log(`\n${votos.size} votante(s): ${[...votos.values()].map((d) => d.votante.nome).sort().join(', ')}`);
if (ignorados) console.log(`(${ignorados} arquivo(s) de teste ignorado(s); use --com-testes para incluir)`);

// soma por categoria
const cats = new Map();
for (const d of votos.values()) {
  for (const v of d.votos) {
    if (!cats.has(v.categoria)) cats.set(v.categoria, { titulo: v.titulo, tipo: v.tipo, votantes: 0, opcoes: new Map() });
    const c = cats.get(v.categoria);
    c.votantes++;
    for (const e of v.escolhas) {
      if (e.opcao === null) continue;
      const nome = e.numero ? `${e.numero} · ${e.opcao}` : e.opcao;
      if (!c.opcoes.has(nome)) c.opcoes.set(nome, { pontos: 0, p1: 0, p2: 0, p3: 0, eleitores: [] });
      const o = c.opcoes.get(nome);
      o.pontos += e.pontos;
      o['p' + e.colocacao]++;
      o.eleitores.push(`${d.votante.nome} (${e.colocacao}º)`);
    }
  }
}

// desempate: mais pontos > mais 1º lugares > mais 2º > mais 3º
const ordenar = (a, b) => b[1].pontos - a[1].pontos || b[1].p1 - a[1].p1 || b[1].p2 - a[1].p2 || b[1].p3 - a[1].p3;

const resultado = [];
const linhas = [['categoria', 'posicao', 'opcao', 'pontos', 'votos_1o', 'votos_2o', 'votos_3o', 'quem_votou']];
for (const [id, c] of cats) {
  const rank = [...c.opcoes].sort(ordenar);
  console.log(`\n■ ${c.titulo}  (${c.votantes} voto${c.votantes === 1 ? '' : 's'})`);
  let pos = 0, prev = null;
  rank.forEach(([nome, o], k) => {
    if (!prev || ordenar(prev, [nome, o]) !== 0) pos = k + 1;
    prev = [nome, o];
    const det = c.tipo === 'urna' ? `${o.p1} voto${o.p1 === 1 ? '' : 's'}` : `1º×${o.p1} 2º×${o.p2} 3º×${o.p3}`;
    console.log(`  ${String(pos).padStart(2)}. ${nome.padEnd(32)} ${String(o.pontos).padStart(3)} pts   ${det}`);
    linhas.push([c.titulo, pos, nome, o.pontos, o.p1, o.p2, o.p3, o.eleitores.join(', ')]);
  });
  resultado.push({ categoria: id, titulo: c.titulo, tipo: c.tipo, votantes: c.votantes, ranking: rank.map(([nome, o]) => ({ opcao: nome, ...o })) });
}

const cell = (v) => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
writeFileSync(join(dir, 'resultado.csv'), '\ufeff' + linhas.map((l) => l.map(cell).join(';')).join('\r\n') + '\r\n');
writeFileSync(join(dir, 'resultado.json'), JSON.stringify({ geradoEm: new Date().toISOString(), votantes: [...votos.values()].map((d) => ({ ...d.votante, enviadoEm: d.enviadoEm })), categorias: resultado }, null, 2));
console.log(`\nSalvo em ${join(dir, 'resultado.csv')} e resultado.json`);
