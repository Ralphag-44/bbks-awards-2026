/* =========================================================
   Vault — busca de convidado e abertura do cofre.
   Os dados vêm de vault-data.js (gerado por build.mjs):
   só hashes dos apelidos e páginas criptografadas.

     Vault.findGuest(nome)          -> { idx, displayName, question }
                                       | { ambiguous: true } | null
     Vault.unlock(guest, resposta)  -> conteúdo do cofre | null
   ========================================================= */
(() => {
  const D = window.BBKS_VAULT;
  const subtle = window.crypto && window.crypto.subtle;
  const PEPPER = 'bbks26|';
  const META_PEPPER = 'bbks26meta|';
  const enc = new TextEncoder();

  /** "  João  da Silva! " -> "joao da silva" (igual ao build.mjs) */
  function normalizeName(s) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9 ]/g, ' ').trim().replace(/\s+/g, ' ');
  }

  /** "Chu chú" -> "chuchu" (respostas ignoram espaços) */
  function normalizeKey(s) {
    return normalizeName(s).replace(/\s+/g, '');
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

  async function nameHash(name) {
    const d = await subtle.digest('SHA-256', enc.encode(PEPPER + normalizeName(name)));
    return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 20);
  }

  async function findGuest(name) {
    if (!D || !subtle) throw new Error('vault indisponível');
    const [h] = await Promise.all([nameHash(name), sleep(400)]);
    if (D.ambiguous.includes(h)) return { ambiguous: true };
    const entry = D.names[h];
    if (!entry) return null;
    // nome e pergunta só abrem com o apelido digitado
    const k = await subtle.digest('SHA-256', enc.encode(META_PEPPER + normalizeName(name)));
    const key = await subtle.importKey('raw', k, 'AES-GCM', false, ['decrypt']);
    const meta = JSON.parse(new TextDecoder().decode(await subtle.decrypt({ name: 'AES-GCM', iv: unb64(entry[0]) }, key, unb64(entry[1]))));
    return { idx: meta.i, displayName: meta.n, question: meta.q };
  }

  async function unlock(guest, answer) {
    const g = D.guests[guest.idx];
    const t0 = performance.now();
    try {
      const mat = await subtle.importKey('raw', enc.encode(normalizeKey(answer)), 'PBKDF2', false, ['deriveKey']);
      const kek = await subtle.deriveKey(
        { name: 'PBKDF2', salt: unb64(g.salt), iterations: D.iter, hash: 'SHA-256' },
        mat, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      for (const [iv, ct] of g.locks) {
        let raw;
        try { raw = await subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, kek, unb64(ct)); }
        catch { continue; }
        const key = await subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
        const pt = await subtle.decrypt({ name: 'AES-GCM', iv: unb64(g.data[0]) }, key, unb64(g.data[1]));
        return JSON.parse(new TextDecoder().decode(pt));
      }
      return null;
    } finally {
      // tempo mínimo para a animação do botão respirar
      const left = 700 - (performance.now() - t0);
      if (left > 0) await sleep(left);
    }
  }

  window.Vault = { findGuest, unlock, normalizeName, normalizeKey };
})();
