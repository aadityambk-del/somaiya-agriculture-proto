// Keeps the farmer list encrypted on this computer. The key comes from the password and is never stored.
const te = new TextEncoder(), b64 = u => btoa(Array.from(u, c => String.fromCharCode(c)).join('')), un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const ROUNDS = 600000;
async function keyFrom(pass, salt, rounds) { const k = await crypto.subtle.importKey('raw', te.encode(pass), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
export async function create(pass) { const salt = crypto.getRandomValues(new Uint8Array(16)); return { key: await keyFrom(pass, salt, ROUNDS), salt }; }
export async function seal(box, data) { const iv = crypto.getRandomValues(new Uint8Array(12)); return JSON.stringify({ v: 1, rounds: ROUNDS, salt: b64(box.salt), iv: b64(iv), data: b64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, box.key, te.encode(JSON.stringify(data))))) }); }
export async function unseal(pass, text) { // throws when the password is wrong or the file was changed
  const o = JSON.parse(text); if (o.v !== 1 || !(o.rounds >= 1e5 && o.rounds <= 5e6)) throw Error('format'); const salt = un(o.salt), key = await keyFrom(pass, salt, o.rounds);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un(o.iv) }, key, un(o.data)); return { box: { key, salt }, data: JSON.parse(new TextDecoder().decode(plain)) };
}
