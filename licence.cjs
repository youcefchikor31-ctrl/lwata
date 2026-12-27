/*! © 2026 TEKHYAT N11. All rights reserved. Third-party parts belong to their authors: see Crédits. */
// One code = one laptop. A code is this laptop's number plus an Ed25519 signature of it, so the game checks it offline.
// Only the public key is here: codes are made by tools/codes/codes.mjs with a private key that never enters the repo or the build.
const crypto = require('node:crypto');

const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';   // Crockford base32: no I, L, O or U to mix up
const PC_LEN = 12; const SIG_LEN = 103;            // 60 bits (50 + 10 check bits) and 64 bytes
const message = (pc) => Buffer.from(`TEKHYAT-N11|1|${pc}`);
const END_LEN = 8; const trialMessage = (pc, end) => Buffer.from(`TEKHYAT-N11|trial|${pc}|${end}`);   // the end in seconds, 40 bits; signed over other words than a lasting code, so neither can pass for the other

function encode(buf) { let out = ''; let bits = 0; let v = 0; for (const b of buf) { v = (v << 8) | b; bits += 8; while (bits >= 5) { bits -= 5; out += ABC[(v >> bits) & 31]; } v &= (1 << bits) - 1; } if (bits) out += ABC[(v << (5 - bits)) & 31]; return out; }
function decode(text, bytes) { const out = Buffer.alloc(bytes); let n = 0; let bits = 0; let v = 0; for (const c of text) { v = (v << 5) | ABC.indexOf(c); bits += 5; if (bits >= 8) { bits -= 8; if (n < bytes) out[n++] = (v >> bits) & 255; } v &= (1 << bits) - 1; } return out; }

/** What people type or paste, reduced to the letters that count. */
const tidy = (s) => String(s ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
const group = (s, n) => s.match(new RegExp(`.{1,${n}}`, 'g')).join('-');
const check = (body) => { const h = crypto.createHash('sha256').update(`pc|${body}`).digest(); return ABC[h[0] >> 3] + ABC[h[1] >> 3]; };

/** The number of a laptop, from ids of the machine. They are hashed: nothing about the owner can be read back. */
function pcNumber(ids) { const body = encode(crypto.createHash('sha256').update(`TEKHYAT-N11|${ids.join('|')}`).digest()).slice(0, PC_LEN - 2); return group(body + check(body), 4); }
/** The tidy number, or null when a letter is missing or wrong. */
function readPc(text) { const t = tidy(text); return t.length === PC_LEN && !t.includes('U') && check(t.slice(0, -2)) === t.slice(-2) ? t : null; }

function makeCode(pcText, privateKey) { const pc = readPc(pcText); if (!pc) throw new Error('This PC number is not complete or has a wrong letter.'); return `N11-${group(pc + encode(crypto.sign(null, message(pc), privateKey)), 5)}`; }

/** A code that opens one laptop until a moment (milliseconds since 1970): N11T-... */
function makeTrial(pcText, untilMs, privateKey) {
  const pc = readPc(pcText); if (!pc) throw new Error('This PC number is not complete or has a wrong letter.'); const end = Math.floor(untilMs / 1000); if (!(end > 0 && end < 2 ** 40)) throw new Error('This end time cannot be written in a code.');
  let e = ''; for (let i = 0, v = end; i < END_LEN; i++, v = Math.floor(v / 32)) e = ABC[v % 32] + e; return `N11T-${group(pc + e + encode(crypto.sign(null, trialMessage(pc, end), privateKey)), 5)}`;
}
const trialParts = (t) => ({ pc: readPc(t.slice(0, PC_LEN)), end: [...t.slice(PC_LEN, PC_LEN + END_LEN)].reduce((v, c) => v * 32 + ABC.indexOf(c), 0), sig: t.slice(PC_LEN + END_LEN) });
const bare = (text) => { const t = tidy(text); return t.startsWith('N11') ? t.slice(3) : t; };
/** When a trial code ends, in milliseconds. Only for a code readCode has accepted. */
function trialEnd(text) { return trialParts(bare(text).slice(1)).end * 1000; }

/** 'ok' (for ever) | 'trial' (good until trialEnd) | 'expired' | 'empty' | 'short' (part of it is missing) | 'wrong' (not one of ours) | 'other' (a real code, for another laptop) */
function readCode(text, pcText, publicKey, now = Date.now()) {
  const T = bare(text); if (T.length === 1 + PC_LEN + END_LEN + SIG_LEN && T[0] === 'T' && !T.includes('U')) {
    const { pc, end, sig } = trialParts(T.slice(1)); if (!pc || encode(decode(sig, 64)) !== sig || !crypto.verify(null, trialMessage(pc, end), publicKey, decode(sig, 64))) return 'wrong';
    return pc !== tidy(pcText) ? 'other' : now < end * 1000 ? 'trial' : 'expired';
  }
  let t = tidy(text); if (!t) return 'empty'; if (t.startsWith('N11')) t = t.slice(3);   // tidy turns the letters of the prefix into the same three signs
  if (t.length < PC_LEN + SIG_LEN) return 'short'; if (t.length > PC_LEN + SIG_LEN || t.includes('U')) return 'wrong';
  const pc = readPc(t.slice(0, PC_LEN)); const sig = t.slice(PC_LEN); if (!pc || encode(decode(sig, 64)) !== sig) return 'wrong';
  if (!crypto.verify(null, message(pc), publicKey, decode(sig, 64))) return 'wrong';
  return pc === tidy(pcText) ? 'ok' : 'other';
}
module.exports = { makeCode, makeTrial, pcNumber, readCode, readPc, trialEnd };
