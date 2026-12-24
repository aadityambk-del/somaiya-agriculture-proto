// Potato, garlic and apple spoil in 49 rendered pictures (25 on a phone). One small canvas is moved by the page, so a scroll costs almost nothing.
import { picture } from './picture.js';
export const LAST = 48, FIT = { potato: [1.39, 0], garlic: [1.36, -.2], apple: [1.39, 0] }; // picture half-width and vertical shift, in crop radii
const ramp = (x, a, b) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function createFilm(canvas) {
  const x = canvas.getContext('2d'), sets = {}; let kind = '', shown = -1;
  async function load(k) { if (sets[k]) return; const im = sets[k] = []; const fine = innerWidth > 900 ? 1 : 2, get = async i => { im[i] ||= await picture(`img/${k}-f${String(i).padStart(2, '0')}.webp`); shown = -1; }; await get(0); for (const s of [16, 8, 4, 2, 1]) if (s >= fine) await Promise.all(Array.from({ length: LAST / s + 1 }, (_, j) => get(j * s))); }
  return {
    use(k) { kind = k; shown = -1; canvas.hidden = !k; if (k) load(k); },
    render(q, pose, tilt, e = {}) {
      if (!kind) return; const [f, dy] = FIT[kind], s = pose.r * f * 2 / canvas.offsetWidth; const rot = tilt.x * .042 + (e.rot || 0), pv = (e.pivot || 0) * pose.r, w = canvas.offsetWidth / 2;
      canvas.style.transform = `translate(${pose.x - Math.sin(rot) * pv - w}px,${pose.y - pv * (1 - Math.cos(rot)) + dy * pose.r - w}px) scale(${s * (e.sx || 1)},${s * (e.sy || 1)}) rotate(${rot}rad)`;
      const at = (ramp(q, .08, .28) + ramp(q, .32, .48) + ramp(q, .54, .76)) * LAST / 3, film = !(e.turn && at < .5), im = film ? sets[kind] : e.turn, pos = film ? at : e.at, wrap = i => film ? i : i % im.length; let a = Math.floor(pos), k = pos - a; if (innerWidth <= 900 && film) { a = Math.floor(pos / 2) * 2; k = (pos - a) / 2; } const nx = film && innerWidth <= 900 ? 2 : 1, ok = i => im[wrap(i)]?.naturalWidth;
      if (!ok(a) || (k > .02 && !ok(a + nx))) { a = Math.round(pos); while (a > 0 && !ok(a)) a--; k = 0; } if (!ok(a)) return; const key = (film ? 0 : 1000) + a + k; if (Math.abs(key - shown) < .012) return; shown = key;
      const step = film ? 0 : -.83 * 2 * Math.PI / im.length, put = (i, turn) => { if (turn) { x.translate(360, 360); x.rotate(turn); x.translate(-360, -360); } x.drawImage(im[wrap(i)], 0, 0, 720, 720); x.setTransform(1, 0, 0, 1, 0, 0); }; // while tumbling, both pictures are turned to the same angle first, so the stalk is never seen twice
      x.globalCompositeOperation = 'copy'; x.globalAlpha = 1 - (k > .02 ? k : 0); put(a, step * k); if (k > .02) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = k; put(a + nx, step * (k - 1)); } // the two add up, so the edge never thins
    } };
}
