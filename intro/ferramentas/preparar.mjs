#!/usr/bin/env node
/* Prepara as 11 caricaturas de preinfo/ para a animação.

   Uso:  node intro/ferramentas/preparar.mjs

   Para cada personagens/NN-Nome/personagem.svg:
   - separa as camadas em cenario, figura (corpo + cabeça) e faixa;
   - prefixa os ids (todos os SVGs usam boil, papel, hach, lenteE...)
     para que os 11 possam ficar na mesma cena sem um estragar o outro;
   - tira a fonte embutida (20 KB por arquivo), o filtro de traço tremido
     e a textura de papel: o palco tem uma cópia única de cada um, igual
     para tudo, o que mantém o "fervor" do traço em sincronia;
   - troca o texto da faixa pelo nome de exibição do site.

   Saída: intro/gerado/personagens.js  (e a fonte em intro/assets/fonte/)
   Se um personagem for redesenhado, troque o personagem.svg e rode de novo. */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const INTRO = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = join(INTRO, 'preinfo', 'Turma_Caricaturas');
const PASTA = join(BASE, 'personagens');

// pasta -> id curto e nome de exibição (os mesmos do site)
const NOMES = {
  Neto: ['neto', 'Neto'], Thiago: ['thiago', 'Thiago'], Lua: ['lua', 'Lua'], Canto: ['canto', 'Canto'],
  Wendel: ['wendel', 'Wendel'], 'Joao Pedro': ['jp', 'JP'], Labubu: ['labubu', 'Labubu'], Theo: ['theo', 'Theo'],
  Pedro: ['pedro', 'Pedro'], Artur: ['artur', 'Artur'], Calvo: ['calvo', 'Calvo'],
};
const GLOBAIS = new Set(['boil', 'papel']); // vêm do palco, não do personagem

const problemas = [];
const saida = [];

for (const dir of readdirSync(PASTA).sort()) {
  const m = dir.match(/^(\d\d)-(.+)$/);
  if (!m || !NOMES[m[2]]) { problemas.push(`pasta desconhecida: ${dir}`); continue; }
  const [id, nome] = NOMES[m[2]];
  const num = Number(m[1]);
  const svg = readFileSync(join(PASTA, dir, 'personagem.svg'), 'utf8');

  const descricao = (svg.match(/aria-label="([^"]*)"/) || [])[1] || '';
  let defs = svg.slice(svg.indexOf('<defs>') + 6, svg.indexOf('</defs>'));
  defs = defs
    .replace(/<style>@font-face[\s\S]*?<\/style>/, '')
    .replace(/<filter id="boil"[\s\S]*?<\/filter>/, '')
    .replace(/<filter id="papel"[\s\S]*?<\/filter>/, '')
    .trim();

  // corpo do SVG: entre </defs> e o retângulo de papel
  let corpo = svg.slice(svg.indexOf('</defs>') + 7, svg.lastIndexOf('<rect width="600" height="700" filter="url(#papel)"'));
  const abre = corpo.match(/^<g filter="url\(#boil\)"([^>]*)>\s*$/m);
  if (!abre) { problemas.push(`${dir}: grupo principal não encontrado`); continue; }
  const attrs = abre[1].trim();
  corpo = corpo.replace(abre[0], '').replace(/^<\/g>\s*$/m, '');
  const linhas = corpo.split('\n');
  const iFig = linhas.findIndex((l) => /^ {2}<!-- (Corpo|Cabelo comprido)/.test(l));
  const iFaixa = linhas.findIndex((l) => /^ {2}<!-- Faixa com o nome/.test(l));
  if (iFig < 0 || iFaixa < iFig) { problemas.push(`${dir}: marcadores de camada não encontrados`); continue; }
  const cenario = linhas.slice(0, iFig).join('\n').trim();
  const figura = linhas.slice(iFig, iFaixa).join('\n').trim();
  let faixa = linhas.slice(iFaixa).join('\n').trim()
    .replace(/<g filter="url\(#boil\)"[^>]*>/, '<g>')
    .replace(/(<text[^>]*>)[^<]*(<\/text>)/, (_, a, b) => a + nome.toUpperCase() + b);

  // prefixo nos ids
  const ids = [...defs.matchAll(/\bid="([^"]+)"/g)].map((x) => x[1]).filter((x) => !GLOBAIS.has(x));
  const ns = (s) => {
    for (const x of ids) {
      s = s.replaceAll(`id="${x}"`, `id="${id}-${x}"`)
        .replaceAll(`url(#${x})`, `url(#${id}-${x})`)
        .replaceAll(`href="#${x}"`, `href="#${id}-${x}"`);
    }
    return s;
  };
  const p = { id, nome, num, estilo: num >= 9 ? 'luz-e-sombra' : 'traco-tremido', descricao,
    attrs, defs: ns(defs), cenario: ns(cenario), figura: ns(figura), faixa: ns(faixa) };

  // nada pode sobrar apontando para um id que não existe
  const todos = p.defs + p.cenario + p.figura + p.faixa;
  for (const r of todos.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)) {
    const alvo = r[1] || r[2];
    if (!GLOBAIS.has(alvo) && !p.defs.includes(`id="${alvo}"`)) problemas.push(`${dir}: referência solta #${alvo}`);
  }
  saida.push(p);
  console.log(`  ✓ ${String(num).padStart(2, '0')} ${nome.padEnd(7)} ${p.estilo.padEnd(14)} cenário ${kb(p.cenario)}  figura ${kb(p.figura)}  ids ${ids.length}`);
}

if (problemas.length) {
  console.error('\n✗ Problemas:\n  - ' + problemas.join('\n  - '));
  process.exit(1);
}

mkdirSync(join(INTRO, 'gerado'), { recursive: true });
writeFileSync(join(INTRO, 'gerado', 'personagens.js'),
  '// GERADO por ferramentas/preparar.mjs a partir de preinfo/. Não edite à mão.\n' +
  'export const PERSONAGENS = ' + JSON.stringify(Object.fromEntries(saida.map((p) => [p.id, p])), null, 1) + ';\n' +
  `export const ORDEM = ${JSON.stringify(saida.map((p) => p.id))};\n`);

mkdirSync(join(INTRO, 'assets', 'fonte'), { recursive: true });
for (const f of ['gochi-hand-latin-400-normal.woff2', 'LICENSE']) {
  copyFileSync(join(BASE, 'ferramentas', 'fonte-Gochi-Hand', f), join(INTRO, 'assets', 'fonte', f === 'LICENSE' ? 'LICENSE-Gochi-Hand.txt' : 'gochi-hand.woff2'));
}
console.log(`\nGerado intro/gerado/personagens.js (${saida.length} personagens)`);

function kb(s) { return (s.length / 1024).toFixed(1).padStart(5) + ' KB'; }
