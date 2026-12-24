// Potato, garlic and apple spoil in 25 rendered pictures. One small canvas is moved by the page, so a scroll costs almost nothing.
import { picture } from './picture.js';
export const LAST = 24, FIT = { potato: [1.39, 0], garlic: [1.36, -.2], apple: [1.39, 0] }; // picture half-width and vertical shift, in crop radii
const ramp = (x, a, b) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function createFilm(canvas) {
  const x = canvas.getContext('2d'), sets = {}; let kind = '', shown = -1;
  async function load(k) { if (sets[k]) return; const im = sets[k] = []; const get = async i => { im[i] ||= await picture(`img/${k}-f${String(i).padStart(2, '0')}.webp`); shown = -1; }; await get(0); for (const s of [8, 4, 2, 1]) await Promise.all(Array.from({ length: LAST / s + 1 }, (_, j) => get(j * s))); }
  return {
    use(k) { kind = k; shown = -1; canvas.hidden = !k; if (k) load(k); },
    render(q, pose, tilt) {
      if (!kind) return; const [f, dy] = FIT[kind], s = pose.r * f * 2 / canvas.offsetWidth; canvas.style.transform = `translate(${pose.x - canvas.offsetWidth / 2}px,${pose.y + dy * pose.r - canvas.offsetWidth / 2}px) scale(${s}) rotate(${tilt.x * 2.4}deg)`;
      const at = (ramp(q, .08, .28) + ramp(q, .32, .48) + ramp(q, .54, .76)) * LAST / 3, im = sets[kind]; let a = Math.floor(at), k = at - a; const ok = i => im[i]?.naturalWidth;
      if (!ok(a) || (k > .02 && !ok(a + 1))) { a = Math.round(at); while (a > 0 && !ok(a)) a--; k = 0; } if (!ok(a)) return; const key = a + k; if (Math.abs(key - shown) < .012) return; shown = key;
      x.globalCompositeOperation = 'copy'; x.globalAlpha = 1 - (k > .02 ? k : 0); x.drawImage(im[a], 0, 0, 720, 720); if (k > .02) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = k; x.drawImage(im[a + 1], 0, 0, 720, 720); } // the two add up, so the edge never thins
    } };
}
