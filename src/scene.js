import { picture } from './picture.js';
// The onion store (kanda chawl): a rendered farm with 37 frames of the building changing, plus the moving air and the progress ring drawn on top.
export const PER = 9, FRAMES = 4 * PER + 1;
// Plays between the finished steps, blending neighbouring frames so the change looks filmed
export function createStore(root) {
  const c = root.querySelector('#storec'), x = c.getContext('2d'), sets = {}; let at = 0, shown = -1, asked = false, kind = 'onion', im = sets.onion = [];
  const ok = i => im[i]?.naturalWidth;
  // the sides are shut up to frame 9, so every crop shares those; after that the stock inside shows
  async function load() { if (asked || kind === 'apple') return; asked = true; const set = im, pre = kind === 'onion' ? '' : kind + '-'; for (let i = 0; i < FRAMES; i += 2) await Promise.all([0, 1].map(async j => { const n = i + j; if (n < FRAMES) set[n] ||= await picture(`img/${n > 9 ? pre : ''}s${String(n).padStart(2, '0')}.webp`); })); if (set === im) shown = -1; }
  return { load, use(k) { const had = asked; kind = k; im = sets[k] ||= []; asked = false; shown = -1; if (had) load(); },
    tick(goal, dt, jump) { at = jump ? goal : at + Math.max(-1, Math.min(1, (goal - at) * .35)) * Math.min(1, dt * 60) * .42; if (Math.abs(goal - at) < .02) at = goal; if (at === shown) return;
      const a = Math.floor(at), f = at - a; if (!ok(a) || (f && !ok(a + 1))) return; shown = at; x.globalAlpha = 1; x.clearRect(0, 0, 1080, 600); x.drawImage(im[a], 0, 0, 1080, 600); if (f) { x.globalAlpha = f; x.drawImage(im[a + 1], 0, 0, 1080, 600); } } };
}
