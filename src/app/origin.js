// How each crop reaches the farmer. An apple hangs on its branch, snaps off, falls, bounces and settles in the grass.
// A potato is dug out of its ridge. Garlic is pulled up by its leaves, which then dry to straw.
// Real time and simple physics decide the motion, so it looks the same however fast the page is scrolled. Only transforms are written.
import { picture } from '../picture.js';
import { clamp, ease, lerp } from './text.js';
const $ = s => document.querySelector(s), TURNS = 24, rand = (a, b) => a + Math.random() * (b - a);
export const HERO = { apple: { r: .66, up: 1.0 }, potato: { r: .80, sink: .42 }, garlic: { r: .56, sink: .46 } }; // size of the crop against the first screen's spot, and how it sits
const FALLS = { apple: ['leaf', 3], potato: ['clod', 4], garlic: ['peel', 3] };
export function createOrigin() {
  const L = Object.fromEntries(['sky', 'branch', 'branch1', 'plant', 'mound', 'gleaf', 'gdry'].map(k => [k, $('#o-' + k)])), c = $('#bits'), x = c.getContext('2d'), art = {}; let kind = '', G = null, W = 0, V = 0, D = 1, bits = [], dirty = false, turns = [];
  const S = { free: false, t: 0, y: 0, v: 0, turn: 0, tilt: 0, spin: 0, squash: 0, hits: 0, back: 1, kick: 9, next: 1.6, amb: 0 };
  const load = async k => { const [name, n] = FALLS[k]; for (let i = 0; i < n; i++) art[name + i] ||= await picture(`img/${name}${i}.webp`); if (k === 'apple') { art.fruit ||= await picture('img/apple-on0.webp'); if (!turns.length) for (let i = 0; i < TURNS; i++) turns[i] = await picture(`img/apple-t${String(i).padStart(2, '0')}.webp`); } };
  const reset = () => Object.assign(S, { free: false, t: 0, y: 0, v: 0, turn: 0, tilt: 0, spin: 0, squash: 0, hits: 0, back: 1, kick: 9, next: 1.6 });
  // sizes and places in page pixels, worked out once per layout
  function measure(spot, ground) {
    W = innerWidth; V = innerHeight; D = Math.min(1.5, devicePixelRatio || 1); c.width = Math.round(W * D); c.height = Math.round(V * D); dirty = true; if (!kind) return; const h = HERO[kind], r = spot.r * h.r, y = h.up ? spot.y - spot.r * h.up * .66 : ground - r * h.sink;
    G = { x: spot.x, y, r, ground, rest: ground - r * .84, out: ground - r * (kind === 'garlic' ? 1.55 : 1.5) }; const put = (e, x0, x1, y1, w = 1) => { e.style.left = G.x + x0 * r + 'px'; e.style.width = (x1 - x0) * r * w + 'px'; e.style.top = y - y1 * r + 'px'; };
    if (kind === 'apple') { put(L.branch, -3, 5, 3.2); put(L.branch1, -3, 5, 3.2); L.sky.style.height = ground + 40 + 'px'; } else L.sky.style.height = ground + 40 + 'px';
    if (kind === 'potato') { const k = .92; L.plant.style.width = 5.2 * r * k + 'px'; L.plant.style.left = G.x - 2.6 * r * k + 'px'; L.plant.style.top = ground - r * (.1 + 3.7 * k) + 'px'; }
    if (kind !== 'apple') { const k = kind === 'potato' ? .86 : .62; L.mound.style.width = 5 * r * k + 'px'; L.mound.style.left = G.x - 2.5 * r * k + 'px'; L.mound.style.top = ground - 1.02 * r * k + 'px'; }
    if (kind === 'garlic') for (const e of [L.gleaf, L.gdry]) { e.style.width = 3.3 * r + 'px'; }
  }
  const add = (name, o) => { if (bits.length < 64) bits.push({ name, x: 0, y: 0, vx: 0, vy: 0, a: rand(0, 6.28), w: rand(-3, 3), s: 20, life: 9, t: 0, p: rand(0, 6.28), kind: 'clod', ...o }); };
  const pickArt = () => FALLS[kind][0] + (Math.random() * FALLS[kind][1] | 0);
  function burst() { // what flies up or shakes loose at the moment of harvest
    const { x, y, r, ground } = G; S.kick = 0;
    if (kind === 'apple') for (let i = 0; i < 9; i++) add(pickArt(), { kind: 'leaf', x: x + rand(-1.6, 1.6) * r, y: y - rand(1.1, 1.9) * r, vy: rand(0, 60), vx: rand(-50, 50), s: r * rand(.32, .5), life: rand(3.5, 6) });
    else for (let i = 0; i < 34; i++) { const a = rand(-1, 1); add('clod' + (Math.random() * 4 | 0), { x: x + a * r * .95, y: ground - r * rand(.1, .5), vx: a * r * rand(.6, 2.6), vy: -r * rand(1.4, 6.2), s: r * (.05 + .19 * Math.random() ** 2.4), w: rand(-9, 9), life: rand(1.6, 3), floor: ground - r * rand(-.05, .12) }); }
  }
  function physics(dt, y0, calm) {
    const go = y0 > V * .05, r = G.r, g = r * 15.5; S.kick += dt;
    if (calm) { S.free = go; S.back = go ? 0 : 1; S.turn = S.tilt = S.squash = 0; S.y = go ? (kind === 'apple' ? G.rest : G.out) - G.y : 0; return; }
    if (go && !S.free) { S.free = true; S.t = 0; S.v = 0; S.hits = 0; S.from = S.y; S.back = 0; burst(); }
    if (!go && S.free && y0 < V * .02) { S.free = false; S.t = 0; S.from = S.y; S.fromTilt = S.tilt; S.fromTurn = S.turn % 1; }
    S.t += dt; const now = performance.now() / 1000;
    if (!S.free) { const k = ease(S.t / .55), pull = clamp(y0 / (V * .05), 0, 1); S.back = k; S.y = lerp(S.from || 0, 0, k); S.turn = lerp(S.fromTurn || 0, 0, k); S.squash *= Math.exp(-dt * 12); S.tilt = lerp(S.fromTilt || 0, 0, k) + (kind === 'apple' ? .035 * Math.sin(now * 1.35) + .012 * Math.sin(now * 3.1) + pull * .05 * Math.sin(now * 26) : pull * .03 * Math.sin(now * 30)); return; }
    if (kind === 'apple') {
      const floor = G.rest - G.y, steps = 3; for (let i = 0; i < steps; i++) { const h = dt / steps; S.v += g * h; S.y += S.v * h; if (S.y > floor) { S.y = floor; if (S.v > r * .5) { S.squash = Math.min(.11, S.v / (r * 60)); S.v *= -.40; if (S.hits++ < 2) for (let j = 0; j < 3; j++) add(pickArt(), { kind: 'leaf', x: G.x + rand(-.6, .6) * r, y: G.ground - r * .2, vy: -r * rand(.6, 1.4), vx: rand(-80, 80), s: r * rand(.16, .24), life: 1.6 }); } else S.v = 0; } }
      const u = clamp(S.t / 1.55, 0, 1); S.turn = 1 - (1 - u) ** 2.6; S.tilt = u >= 1 ? .10 * Math.exp(-(S.t - 1.55) * 2.6) * Math.sin((S.t - 1.55) * 7) : 0; S.squash *= Math.exp(-dt * 13);
    } else { // tugged free, then swinging to a stop
      const goal = G.out - G.y, wind = .16; if (S.t < wind) { S.y = (S.from || 0) + r * .10 * Math.sin(S.t / wind * Math.PI); return; } const w = kind === 'garlic' ? 9.5 : 11, z = .42, u = S.t - wind; S.y = goal * (1 - Math.exp(-z * w * u) * (Math.cos(w * u) + z * Math.sin(w * u))); S.tilt = (kind === 'garlic' ? .20 : .30) * Math.exp(-u * 1.9) * Math.sin(u * (kind === 'garlic' ? 5.2 : 6.4)); S.squash = -.05 * Math.exp(-u * 6);
    }
  }
  function drawBits(dt, y0) {
    if (!bits.length) { if (dirty) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); dirty = false; } return; }
    dirty = true; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); let n = 0;
    for (const b of bits) { b.t += dt; const g = G.r * 13; let flip = 1;
      if (b.kind === 'leaf') { b.vy += (b.s * 2.1 - b.vy) * Math.min(1, dt * 2.4); const f = Math.sin(b.t * 2.6 + b.p); b.x += (b.vx * Math.exp(-b.t) + f * b.s * 1.5) * dt; b.y += b.vy * dt * (1 + .35 * Math.cos(b.t * 5.2 + b.p * 2)); b.a += Math.cos(b.t * 2.6 + b.p) * dt * 1.7; flip = .28 + .72 * Math.abs(Math.cos(b.t * 1.9 + b.p)); }
      else { b.vy += g * dt; b.x += b.vx * dt; b.y += b.vy * dt; const f = b.floor ?? G.ground - b.s * .34; if (!b.air && b.y > f && b.vy > 0) { b.y = f; b.vy *= b.name === 'fruit' ? -.38 : -.26; b.vx *= .62; b.w = b.name === 'fruit' ? b.vx / (b.s * .5) : b.w * .45; if (b.vy > -G.r * .5) b.vy = 0; } b.a += b.w * dt; if (b.vy === 0) { b.vx *= Math.exp(-dt * 2.2); b.w *= Math.exp(-dt * 2.2); } }
      const sy = b.fixed ? b.y : b.y - y0, o = Math.min(1, (b.life - b.t) * 1.6, b.fixed ? b.t * 2 : 1); if (b.t > b.life || sy > V + 90) continue; bits[n++] = b; if (sy < -90) continue; const im = art[b.name]; if (!im?.naturalWidth) continue;
      const q = b.s * D, cs = Math.cos(b.a), sn = Math.sin(b.a); x.globalAlpha = o * (b.o || 1); x.setTransform(cs * flip, sn * flip, -sn, cs, b.x * D, sy * D); x.drawImage(im, -q / 2, -q / 2, q, q); }
    bits.length = n;
  }
  return {
    use(k) { kind = k === 'onion' ? '' : k; bits = []; dirty = true; G = null; reset(); if (kind) load(kind); },
    measure, get ready() { return !!(kind && G); },
    // the crop's place on the first screen, in window pixels. `story` is how far the page has scrolled into it
    pose(dt, y0, calm) { physics(dt, y0, calm); return { x: G.x, y: G.y + S.y - y0, r: G.r }; },
    extra(k) { const turn = S.turn % 1 > .004 && k < 1 && turns.length === TURNS ? turns : null, i = S.turn * TURNS; return { rot: S.tilt * (1 - k), sx: 1 + S.squash * (1 - k), sy: 1 - S.squash * (1 - k), pivot: kind === 'apple' && !S.free ? 1.3 : kind === 'garlic' ? .8 : 0, turn, at: i % TURNS }; },
    // branch, plant, leaves and soil answer the crop leaving them
    layers(p, k, q, y0, calm) {
      const near = y0 < V * 1.4, ring = Math.exp(-S.kick * 2.4), now = performance.now() / 1000;
      if (kind === 'apple' && near) { const a = calm ? 0 : S.free ? -.030 * ring * Math.cos(S.kick * 11) - .012 * (1 - ring) : .006 * Math.sin(now * 1.35); L.branch.style.transform = L.branch1.style.transform = `rotate(${a}rad)`; }
      if (kind === 'potato' && near) { const s = S.free ? 1 - S.back : 0, o = clamp(s ? S.kick / .5 : 0, 0, 1); L.plant.style.transform = `rotate(${calm ? 0 : .012 * Math.sin(now * 1.2) + (S.free ? .16 * ease(o) + .05 * ring * Math.sin(S.kick * 12) : 0)}rad) scale(${1 - .06 * ease(o)},${1 - .16 * ease(o)})`; L.mound.style.transform = `scale(${1 + .10 * ease(o)},${1 - .42 * ease(o)})`; }
      if (kind === 'garlic') { const o = S.free ? clamp(S.kick / .4, 0, 1) : 1 - S.back; if (near) L.mound.style.transform = `scale(${1 + .10 * ease(o)},${1 - .42 * ease(o)})`;
        const gone = ease((q - .055) / .075), dry = ease((k - .35) / .6), vis = gone < 1 && y0 < V * 9; for (const [e, a] of [[L.gleaf, 1 - dry], [L.gdry, dry]]) { const show = vis && a > .01; if (e._v !== show) e.style.visibility = (e._v = show) ? 'visible' : 'hidden'; if (!show) continue; const s = p.r / G.r, rot = S.tilt * (1 - k), px = p.x + Math.sin(rot) * p.r * .45, py = p.y - p.r * (.8 + .45 * Math.cos(rot)); /* the tip of the bulb's neck */ e.style.opacity = a * (1 - gone); e.style.transform = `translate(${px - 1.65 * G.r}px,${py - 2.73 * G.r + gone * V * .22}px) rotate(${rot * 1.5 + (calm ? 0 : .02 * Math.sin(now * 1.6)) + gone * .5}rad) scale(${s})`; } }
    },
    tick(dt, y0, inStory, inClose, calm) {
      if (calm) { if (bits.length) { bits = []; dirty = true; } return drawBits(dt, y0); }
      if (kind === 'apple' && y0 < V * .4 && (S.next -= dt) < 0) { S.next = rand(3.2, 5.5); const wide = W > 900, off = rand(1.6, wide ? 3.3 : 2.2) * (Math.random() < .35 ? -1 : 1); add('fruit', { x: G.x + off * G.r, y: G.y - G.r * 1.1, s: G.r * rand(.62, .84), w: rand(-1.5, 1.5), vx: rand(-14, 14), life: 7 }); add(pickArt(), { kind: 'leaf', x: G.x + off * G.r, y: G.y - G.r, s: G.r * .36, life: 5 }); }
      if ((inStory || inClose) && (S.amb -= dt) < 0) { S.amb = rand(.35, .8) * (W > 900 ? 1 : 1.7); const far = Math.random(), s = (kind === 'potato' ? rand(5, 20) : lerp(22, 64, far)) * (W > 900 ? 1 : .7); add(pickArt(), { fixed: true, air: true, kind: kind === 'potato' ? 'clod' : 'leaf', x: rand(0, W), y: -60, s, o: kind === 'potato' ? .8 : .55 + .45 * far, vy: kind === 'potato' ? 0 : 40, life: 14 }); }
      drawBits(dt, y0);
    } };
}
