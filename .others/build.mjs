#!/usr/bin/env node
/* =========================================================
   Build dos cofres — lê privado/dados.json e gera
   assets/js/vault-data.js (só dados criptografados).

   Uso:  node build.mjs [caminho/do/dados.json]

   Para cada pessoa:
   - sorteia uma chave mestra (AES-256) e criptografa a página dela;
   - para cada resposta aceita, deriva uma chave (PBKDF2-SHA256)
     e guarda uma cópia da chave mestra trancada com ela.
   Os apelidos viram hashes, então a lista não fica legível no site.
   ========================================================= */
import { readFileSync, writeFileSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const subtle = crypto.subtle;
const SRC = process.argv[2] || new URL('../privado/dados.json', import.meta.url);
const OUT = new URL('./assets/js/vault-data.js', import.meta.url);
const PEPPER = 'bbks26|';

/* --- normalização: IGUAL à de assets/js/vault.js --- */
const normalizeName = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9 ]/g, ' ').trim().replace(/\s+/g, ' ');
const normalizeKey = (s) => normalizeName(s).replace(/\s+/g, '');

const enc = new TextEncoder();
const b64 = (buf) => Buffer.from(buf).toString('base64');
const rnd = (n) => crypto.getRandomValues(new Uint8Array(n));

async function nameHash(alias) {
  const d = await subtle.digest('SHA-256', enc.encode(PEPPER + normalizeName(alias)));
  return Buffer.from(d).toString('hex').slice(0, 20);
}

async function aesEncrypt(key, bytes) {
  const iv = rnd(12);
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes);
  return [b64(iv), b64(ct)];
}

async function seal(payload, answers, iterations) {
  const raw = rnd(32);
  const master = await subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
  const data = await aesEncrypt(master, enc.encode(JSON.stringify(payload)));
  const salt = rnd(16);
  const keys = [...new Set(answers.map(normalizeKey).filter(Boolean))];
  if (!keys.length) throw new Error('sem respostas');
  const locks = [];
  for (const k of keys) {
    const mat = await subtle.importKey('raw', enc.encode(k), 'PBKDF2', false, ['deriveKey']);
    const kek = await subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
      mat, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    locks.push(await aesEncrypt(kek, raw));
  }
  locks.sort(() => Math.random() - 0.5);
  return { salt: b64(salt), locks, data, keys };
}

function audience(cat, ids) {
  const p = cat.para ?? 'todos';
  if (p === 'todos') return ids;
  if (Array.isArray(p)) return p;
  if (p && Array.isArray(p.exceto)) return ids.filter((id) => !p.exceto.includes(id));
  throw new Error(`categoria "${cat.id}": campo "para" inválido`);
}

const src = JSON.parse(readFileSync(SRC, 'utf8'));
const iterations = src.iteracoes || 200000;
const ids = src.pessoas.map((p) => p.id);
// envio: e-mail (FormSubmit) + arquivo .zip no formulário do Tally
const envio = {
  email: src.envio?.formsubmit ? `https://formsubmit.co/ajax/${src.envio.formsubmit}` : null,
  tally: src.envio?.tally?.form && src.envio?.tally?.campo ? { form: src.envio.tally.form, campo: src.envio.tally.campo } : null,
};
if (!envio.email && !envio.tally) console.warn('  ! sem "envio" em dados.json: os votos não serão enviados');
const problems = [];

// validação
for (const c of src.categorias) {
  const n = (c.opcoes || []).filter((o) => !o.bloqueada && !o.especial).length;
  if (c.tipo === 'urna') {
    if (n < 2) problems.push(`categoria "${c.id}" (urna) precisa de pelo menos 2 candidatos`);
    const nums = c.opcoes.filter((o) => !o.especial).map((o) => String(o.numero || ''));
    if (nums.some((x) => !/^\d{2}$/.test(x))) problems.push(`categoria "${c.id}" (urna): todo candidato precisa de "numero" com 2 dígitos`);
    if (new Set(nums).size !== nums.length) problems.push(`categoria "${c.id}" (urna): número repetido`);
  } else if (n < 3 || n > 11) problems.push(`categoria "${c.id}" tem ${n} opções escolhíveis (precisa de 3 a 11)`);
  for (const id of audience(c, ids)) if (!ids.includes(id)) problems.push(`categoria "${c.id}": pessoa "${id}" não existe`);
}
const pickOpt = (o) => Object.fromEntries(['nome', 'detalhe', 'bloqueada', 'foto', 'numero', 'partido', 'vice', 'fotoVice', 'especial', 'jogador', 'poder', 'fx']
  .filter((k) => o[k] !== undefined && o[k] !== '').map((k) => [k, o[k]]));
const cats = src.categorias.map((c) => ({
  id: c.id, titulo: c.titulo, descricao: c.descricao || '',
  ...(c.tipo ? { tipo: c.tipo } : {}), ...(c.estilo ? { estilo: c.estilo } : {}), ...(c.secao ? { secao: c.secao } : {}), ...(c.secreta ? { secreta: true, ocultoDe: src.pessoas.filter((p) => !audience(c, ids).includes(p.id)).map((p) => p.nome) } : {}),
  opcoes: c.opcoes.map(pickOpt),
  para: audience(c, ids),
}));

const out = { v: 1, iter: iterations, names: {}, ambiguous: [], guests: [] };
const seen = new Map();
const ambiguous = new Set((src.ambiguos || []).map(normalizeName));

// nome de exibição e pergunta ficam criptografados com uma chave derivada do apelido:
// sem digitar um apelido válido não dá para ler quem está na lista nem as perguntas
const META_PEPPER = 'bbks26meta|';
async function metaKey(alias) {
  const d = await subtle.digest('SHA-256', enc.encode(META_PEPPER + normalizeName(alias)));
  return subtle.importKey('raw', d, 'AES-GCM', false, ['encrypt']);
}

async function addGuest(label, aliases, question, payload, answers) {
  const idx = out.guests.length;
  for (const a of aliases) {
    const n = normalizeName(a);
    if (seen.has(n)) problems.push(`apelido "${a}" repetido (${seen.get(n)} e ${label})`);
    if (ambiguous.has(n)) problems.push(`apelido "${a}" também está em "ambiguos"`);
    seen.set(n, label);
    out.names[await nameHash(a)] = await aesEncrypt(await metaKey(a), enc.encode(JSON.stringify({ i: idx, n: payload.nome, q: question })));
  }
  const s = await seal(payload, answers, iterations);
  out.guests.push({ salt: s.salt, locks: s.locks, data: s.data });
  return s.keys.length;
}

for (const p of src.pessoas) {
  const mine = cats.filter((c) => c.para.includes(p.id)).map(({ para, ...c }) => c);
  if (!mine.length) problems.push(`${p.nome} não tem nenhuma categoria`);
  const n = await addGuest(p.nome, p.apelidos, p.pergunta,
    { id: p.id, nome: p.nome, tema: p.tema, envio, categorias: mine }, p.respostas);
  console.log(`  ✓ ${p.nome.padEnd(18)} tema ${p.tema.padEnd(10)} ${mine.length} categorias, ${n} respostas aceitas`);
}

const m = src.mestre;
await addGuest('mestre', m.apelidos, m.pergunta, {
  id: 'mestre', nome: 'Mestre de Cerimônias', mestre: true,
  pessoas: src.pessoas.map((p) => ({ id: p.id, nome: p.nome, tema: p.tema })),
  categorias: cats,
}, [m.senha]);
console.log('  ✓ mestre');

for (const a of ambiguous) out.ambiguous.push(await nameHash(a));

if (problems.length) {
  console.error('\n✗ Problemas encontrados:\n  - ' + problems.join('\n  - '));
  process.exit(1);
}

writeFileSync(OUT, '/* Gerado por build.mjs — não edite à mão. */\nwindow.BBKS_VAULT=' + JSON.stringify(out) + ';\n');
console.log(`\nGerado ${OUT.pathname} (${out.guests.length} cofres, ${iterations} iterações PBKDF2)`);
