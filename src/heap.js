import ONION from './heapmap.json';
import MORE from './heapmaps.json';
import { CROPS } from './crops.js';
// A real-looking heap seen from above: one picture with every onion sound, one with the spoiled ones, and the outline of each onion,
// so they can spoil one at a time. 29.6% go bad over six months (the rot and sprouting share in the ICAR control).
import { picture } from './picture.js';
const r = i => { const x = Math.sin(i * 53.7 + 9.1) * 7919.3; return x - Math.floor(x); }, IW = 2400, IH = 1500;
export function createHeap(canvas) {
  let MAP = ONION, SHARE = CROPS.onion.bad, pre = '';
  const ctx = canvas.getContext('2d'), base = document.createElement('canvas'), bx = base.getContext('2d'); let good = {}, bad = {}, raw = [];
  let items = [], order = [], sample = [], W = 0, H = 0, dpr = 1, size = 60, k = 1, ox = 0, oy = 0, last = [0, 0], key = '', done = 0, asked = false;
  const again = () => { key = ''; done = -1; draw(...last); }; 
  async function load() { if (asked) return; asked = true; for (const i of [0, 1]) { const p = pre, im = await picture(`img/${p}heap${i}.webp`); if (p !== pre || !im.naturalWidth) return; raw[i] = im; fit(i); again(); } }
  function use(k) { pre = k === 'onion' ? '' : k + '-'; MAP = k === 'onion' ? ONION : MORE[k]; SHARE = CROPS[k].bad; raw = []; good = {}; bad = {}; W = 0; const had = asked; asked = false; resize(); ctx.clearRect(0, 0, W, H); if (had) load(); }
  // fit each picture to the screen once, so spoiling an onion only copies a few pixels
  function fit(i) { if (!raw[i] || !W) return; const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(raw[i], ox * dpr, oy * dpr, IW * k * dpr, IH * k * dpr); i ? bad = c : good = c; }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; dpr = Math.min(devicePixelRatio, 1.5); for (const c of [canvas, base]) { c.width = W * dpr; c.height = H * dpr; }
    k = Math.max(W / IW, H / IH); oy = (H - IH * k) / 2; ox = (W - IW * k) / 2;
    if (IW * k > W * 1.3) { let m = 9; for (let i = 0; i <= 24; i++) { const c = (W - IW * k) * i / 24, v = MAP.filter(([x]) => { const X = c + x / 4096 * IW * k; return X > 0 && X < W; }), d = Math.abs(v.filter(o => o[2] < 1).length / v.length - SHARE); if (d < m) { m = d; ox = c; } } } // on a tall screen, show the part whose spoiled share is closest to the whole heap
    size = 94 * k;
    items = MAP.map(([x, y, t, p]) => { const P = []; for (let i = 0; i < p.length; i += 2) P.push([ox + p[i] / 4096 * IW * k, oy + p[i + 1] / 4096 * IH * k]); const path = new Path2D(), n = P.length; P.forEach((a, i) => { const b = P[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!i) { const z = P[n - 1]; path.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); } path.quadraticCurveTo(a[0], a[1], m[0], m[1]); }); path.closePath();
      const X = P.map(a => a[0]), Y = P.map(a => a[1]); return { x: ox + x / 4096 * IW * k, y: oy + y / 4096 * IH * k, t, path, box: [Math.min(...X) - 2, Math.min(...Y) - 2, Math.max(...X) + 2, Math.max(...Y) + 2] }; }).filter(o => o.x > size * .5 && o.x < W - size * .5 && o.y > size * .4 && o.y < H - size * .4 || o.t < 1);
    order = items.filter(o => o.t < 1).sort((a, b) => a.t - b.t); const inside = items.filter(o => o.x > size * .5 && o.x < W - size * .5 && o.y > size * .4 && o.y < H - size * .4), gx = W > H ? 5 : 4, gy = 20 / gx, want = Math.round(20 * SHARE); let best = 99;
    for (let salt = 0; salt < 260 && best; salt++) { const S = []; // one onion from each part of the heap, away from the labels; keep a draw whose bad count matches the heap (about 6 in 20)
      for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { const tx = W * (.09 + .82 * (i + .22 + r(i + j * 9 + salt * 31) * .56) / gx), ty = H * (.25 + .47 * (j + .25 + .5 * r(i * 3 + j + salt * 17)) / gy); let a = null, m = 1e9; for (const o of inside) { const d = Math.hypot(o.x - tx, o.y - ty); if (d < m && !S.some(q => Math.hypot(q.x - o.x, q.y - o.y) < size * 1.22)) { m = d; a = o; } } if (a) S.push(a); }
      const off = Math.abs(S.filter(o => o.t < 1).length - want) + (20 - S.length) * 3; if (off < best) { best = off; sample = S; } }
    fit(0); fit(1); again();
  }
  const src = (c, im, [a, b, d, e]) => { a = Math.max(0, Math.floor(a)); b = Math.max(0, Math.floor(b)); d = Math.min(W, Math.ceil(d)); e = Math.min(H, Math.ceil(e)); if (d > a && e > b) c.drawImage(im, a * dpr, b * dpr, (d - a) * dpr, (e - b) * dpr, a, b, d - a, e - b); };
  const cut = (c, o, im, al = 1) => { if (!im.width) return; c.save(); c.clip(o.path); c.globalAlpha = al; src(c, im, o.box); c.restore(); };
  function draw(time, pick) {
    last = [time, pick]; const kk = time.toFixed(4) + pick.toFixed(3); if (!W || kk === key || !good.width) return; key = kk;
    let n = 0; while (bad.width && n < order.length && order[n].t + .06 <= time) n++; // fully spoiled ones are kept on a base layer
    if (n < done || done < 0) { bx.setTransform(1, 0, 0, 1, 0, 0); bx.drawImage(good, 0, 0); bx.setTransform(dpr, 0, 0, dpr, 0, 0); done = 0; } for (; done < n; done++) cut(bx, order[done], bad);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(base, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); for (let i = n; i < order.length && order[i].t < time; i++) cut(ctx, order[i], bad, (time - order[i].t) / .06);
    if (pick > 0) { ctx.fillStyle = `rgba(255,246,250,${pick * .72})`; ctx.fillRect(0, 0, W, H);
      sample.forEach((o, i) => { const p = Math.min(1, Math.max(0, pick * 2 - i / 20)), e = 1 - (1 - p) ** 3; if (!p) return; const spoiled = o.t < time, [a, b, c, d] = o.box, cx = (a + c) / 2, cy = (b + d) / 2; ctx.save(); ctx.globalAlpha = Math.min(1, p * 3); ctx.translate(cx, cy); ctx.scale(1 + .12 * e, 1 + .12 * e); ctx.translate(-cx, -cy); ctx.shadowColor = '#5a102f66'; ctx.shadowBlur = 14 * e * dpr; ctx.shadowOffsetY = 6 * e * dpr; ctx.fillStyle = '#8a2245'; ctx.fill(o.path); ctx.shadowColor = 'transparent'; cut(ctx, o, spoiled ? bad : good, Math.min(1, p * 3)); ctx.restore();
        ctx.globalAlpha = Math.min(1, p * 3); const q = size * (1.2 - .58 * e), l = size * .2; ctx.strokeStyle = spoiled ? '#7F1749' : '#2F7A34'; ctx.lineWidth = Math.max(3, size * .05); ctx.lineCap = 'round'; ctx.beginPath(); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.moveTo(cx + u * q, cy + v * (q - l)); ctx.lineTo(cx + u * q, cy + v * q); ctx.lineTo(cx + u * (q - l), cy + v * q); } ctx.stroke(); ctx.globalAlpha = 1; }); }
  }
  return { use, load, resize, draw, badInSample: () => sample.filter(o => o.t < 1).length };
}
