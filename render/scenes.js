import { PhysicalCamera } from 'three-gpu-pathtracer';
import { THREE, T, mergeGeometries, sky, onion, std, lin, rng, fbm, noise, smooth, mix, bladesGeo, gridGeo, clodGeo, rootMat, bake, skinMat, onionGeo, rootsGeo, flakeGeo } from './kit.js';
import { crop, cropGeo, cropMat, cropParts, partMat } from './crops.js';
const persp = (fov, a, pos, at) => { const c = new THREE.PerspectiveCamera(fov, a, .05, 400); c.position.set(...pos); c.lookAt(...at); return c; };
const ortho = (w, h, cx, cy, z = 30) => { const c = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, .1, 100); c.position.set(cx, cy, z); return c; };
const greens = [[.36, .50, .13], [.44, .58, .17], [.29, .43, .12], [.52, .62, .22], [.40, .54, .20], [.70, .64, .34]];
const M4 = (x, y, z, s, R) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6, R() * 6, R() * 6)), new THREE.Vector3(s * (.8 + R() * .5), s * (.8 + R() * .5), s * (.8 + R() * .5)));
export function scatter(R, n, protos, mats, at) { const by = mats.map(() => []); for (let i = 0; i < n; i++) { const m = R() * mats.length | 0; by[m].push(protos[R() * protos.length | 0].clone().applyMatrix4(at(R, i))); } return by.map((g, i) => g.length ? new THREE.Mesh(mergeGeometries(g), mats[i]) : null).filter(Boolean); }

// A cut bank of field soil, seen straight on. 24 units across, 20 deep
export function soil({ w = 2400, h = 2000, n = 1 }) {
  const scene = new THREE.Scene(); scene.environment = sky({ sun: [-.45, .80, .55], level: 1.25, power: 74, size: .12, ground: [.62, .50, .40] }); const R = rng(4);
  const f = (x, y) => .55 * fbm(x * .35, y * .5, 1, 3) + .42 * Math.pow(Math.abs(fbm(x * 1.1 + 5, y * 1.3, 2, 4)), .8) + .16 * fbm(x * 4, y * 4.4, 3, 4) + .05 * fbm(x * 15, y * 15, 4, 3);
  const wall = gridGeo(26, 21, 1200, 960, (x, y) => [x, -y + (y < .02 ? .1 : 0), -f(x, y) * 1.5 - .25 * smooth(.6, 0, y)]); wall.index.array.reverse?.(); wall.computeVertexNormals();
  scene.add(new THREE.Mesh(wall, std({ color: lin(.60, .44, .32), roughness: .95, side: THREE.DoubleSide })));
  const P = Array.from({ length: 9 }, (_, i) => clodGeo(i * 3 + 1, 3)), small = P.map((_, i) => clodGeo(i + 50, 1)), earth = [[.62, .46, .34], [.54, .39, .28], [.67, .51, .38], [.50, .36, .26]].map(c => std({ color: lin(...c), roughness: .95 })), stone = [[.66, .60, .53], [.55, .47, .42], [.74, .66, .56]].map(c => std({ color: lin(...c), roughness: .7 }));
  const at = (lo, hi, pw, sink) => R => { const x = (R() - .5) * 26, y = R() * 20.5, s = lo + (hi - lo) * Math.pow(R(), pw); return M4(x, -y - s * .6, -f(x, y) * 1.5 + s * sink, s, R); };
  scene.add(...scatter(R, 420, P, earth, at(.09, .42, 4, .1)), ...scatter(R, 7000, small, earth, at(.018, .085, 3, .3)), ...scatter(R, 110, P, stone, at(.05, .24, 4, .15)));
  const rl = []; for (let i = 0; i < 90; i++) { let x = (R() - .5) * 25, y = R() * 9 * R(), a = -1.57 + (R() - .5) * 1.6; const Q = []; for (let k = 0; k < 9; k++) { Q.push(new THREE.Vector3(x, -y, -f(x, y) * 1.5 + .07)); a += (R() - .5) * .9; x += Math.cos(a) * .16; y += Math.abs(Math.sin(a)) * .16; } rl.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Q), 24, .009 + R() * .012, 5)); } scene.add(new THREE.Mesh(mergeGeometries(rl), std({ color: lin(.80, .70, .54), roughness: .8 })));
  return { scene, camera: ortho(24, 20, 0, -10), w, h, spp: 90, exposure: 1.12, tone: 'neutral', bounces: 5 };
}
// Turf along the top edge, in three depths so it can sway. 24 across, 5 tall
export function grass({ layer = 1, w = 2400, h = 500 }) {
  const scene = new THREE.Scene(); scene.environment = sky({ sun: [-.45, .62, .45], level: 1.25, power: 78, size: .12 });
  const L = [{ n: 6500, z: [-3.2, -1], h: [1.5, 2.8], w: [.07, .13] }, { n: 7500, z: [-1, .5], h: [.8, 2.7], w: [.05, .11] }, { n: 520, z: [.4, 1.2], h: [.35, 1.35], w: [.06, .12] }][layer];
  greens.forEach((c, i) => { const n = Math.round(L.n * (i === 5 ? .06 : .188)); scene.add(new THREE.Mesh(bladesGeo(n, 30 + i + layer * 10, R => { const x = (R() - .5) * 26, clump = .62 + .55 * smooth(-.3, .4, fbm(x * .55 + layer * 9, 2, 1, 3)); return { x, y: (layer === 2 ? -.10 : -.20) - R() * .1, z: mix(...L.z, R()), h: mix(...L.h, Math.pow(R(), 1.4)) * clump, w: mix(...L.w, R()), lean: .75 }; }), std({ color: lin(...c), roughness: .42, side: THREE.DoubleSide, transmission: .28, thickness: 0 }))); });
  if (layer === 1) { const R = rng(8); scene.add(...scatter(R, 1500, Array.from({ length: 6 }, (_, i) => clodGeo(i + 70, 1)), [std({ color: lin(.46, .32, .21), roughness: .95 }), std({ color: lin(.38, .26, .17), roughness: .95 })], R => M4((R() - .5) * 26, -.15 - R() * .13, .50 + R() * .2, .04 + .12 * R() ** 2, R))); }
  return { scene, camera: ortho(24, 5, 0, 2), w, h, spp: 160, exposure: 1.2, tone: 'neutral', bounces: 6 };
}
export async function test({ w = 1200, h = 640 }) {
  const scene = new THREE.Scene(); scene.environment = sky({ level: .75, power: 55, size: .09 });
  let i = 0; for (const [s, b] of [[3, 0], [8, 0], [21, 0], [5, 1]]) { const o = await onion(s, b, { rot: 1.2, flakes: 0 }); o.position.x = (i - 1.5) * 2.35; o.rotation.set(.12, i * 1.3, 0); if (b) o.rotation.y = 0; scene.add(o); i++; }
  return { scene, camera: persp(20, w / h, [0, 1.2, 15], [0, .1, 0]), w, h, spp: 120, tone: 'neutral', exposure: 1.25 };
}

/* ---------- the heap from above ---------- */
const GOOD = [3, 8, 21, 14, 27, 33, 40, 52], BAD = [5, 11, 17, 29, 36, 44]; const cache = {};
async function kinds(U = 96, V = 64, tw = 1024, kind = 'onion') { const k = U + '-' + tw + kind; if (cache[k]) return cache[k]; const one = async (s, b) => { if (kind !== 'onion') { const o = { dry: b ? .9 : 0, rot: b ? .85 : 0, U: Math.min(U, 72), V: Math.min(V, 48), w: tw, lite: 1 }; return { g: cropGeo(kind, s, o), parts: cropParts(kind, s, o), m: await cropMat(kind, s, o) }; } const g = onionGeo(s, b, U, V, b ? { rot: 0, roty: .1 } : {}), r = rootsGeo(s, g.userData.sq, 16); return { g, r, m: await skinMat(s, b, 0, tw, tw >> 1) }; }; const o = { good: [], bad: [] }; for (const s of GOOD) o.good.push(await one(s, 0)); for (const s of BAD) o.bad.push(await one(s, 1)); return cache[k] = o; }
const SHARE = { onion: .296, potato: .228, garlic: .345, apple: .216 }, GAP = { onion: 1, potato: 1.0, garlic: 1.06, apple: 1.06 };
export async function heap({ w = 2400, h = 1500, bad = 0, ids = 0, kind = 'onion', spp = 110 }) {
  const R = rng(77), W = 25.6, Hh = 16, K = await kinds(96, 64, 1024, kind), it = [], step = 1.02;
  // three staggered layers, then a relaxation pass so onions rest against each other instead of overlapping
  for (let l = 0; l < 3; l++) for (let j = -1; j < 20; j++) for (let i = -1; i < 27; i++) it.push({ l, x: (i + (j % 2) * .5 + l * .5) * step - W / 2 + (R() - .5) * .8, y: (j * .87 + l * .58) * step - Hh / 2 + (R() - .5) * .8, z: l * .74 + (R() - .5) * .22, s: .41 + R() * .18 });
  for (let k = 0; k < 40; k++) for (let a = 0; a < it.length; a++) for (let b = a + 1; b < it.length; b++) { const A = it[a], B = it[b], dx = B.x - A.x; if (Math.abs(dx) > 1.2) continue; const dy = B.y - A.y; if (Math.abs(dy) > 1.2) continue; const dz = B.z - A.z, d = Math.hypot(dx, dy, dz) || 1e-3, m = (A.s + B.s) * .98 * GAP[kind]; if (d < m) { const p = (m - d) / d * .25; A.x -= dx * p; A.y -= dy * p; A.z -= dz * p * .6; B.x += dx * p; B.y += dy * p; B.z += dz * p * .6; } }
  const scene = new THREE.Scene(); scene.environment = sky({ sun: [-.5, .55, .85], level: 1.1, power: 62, size: .16, hor: [1, .97, .93], ground: [.8, .72, .66] });
  // pick which ones spoil: spreading outward from a few places, 29.6% of what can be seen
  const top = it.filter(o => o.l === 2 && Math.abs(o.x) < W / 2 + .1 && Math.abs(o.y) < Hh / 2 + .1); it.forEach(o => { o.t = 9; }); top.forEach((o, i) => { o.id = i + 1; }); const seeds = Array.from({ length: 9 }, () => [(R() - .5) * W, (R() - .5) * Hh]);
  const order = top.map(o => [Math.min(...seeds.map(q => Math.hypot(o.x - q[0], o.y - q[1]))) + R() * 2.6, o]).sort((a, b) => a[0] - b[0]), nb = Math.round(top.length * SHARE[kind]); order.forEach(([, o], k) => { o.t = k < nb ? .04 + .92 * Math.pow(k / nb, .75) : 9; });
  const pm = {}, G = new Map(), put = (m, g) => { (G.get(m) || G.set(m, []).get(m)).push(g); }, roots = [];
  it.forEach((o, i) => { const tilt = (R() - .5) * 1.1, roll = R() * 6.28, spin = R() * 6.28, gi = R() * 8 | 0, bi = R() * 6 | 0, isB = bad && o.t < 9, k = isB ? K.bad[bi] : K.good[gi];
    // lying on its side: neck in the picture plane, so the side (and any rot) faces up at the viewer
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, 0, 0)).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), o.t < 9 ? -Math.PI / 2 + (spin - 3.14) * .12 : spin));
    const M = new THREE.Matrix4().compose(new THREE.Vector3(o.x, o.y, o.z), q, new THREE.Vector3(o.s, o.s, o.s)); put(ids ? i : k.m, k.g.clone().applyMatrix4(M)); if (!ids) k.r ? roots.push(k.r.clone().applyMatrix4(M)) : k.parts.forEach(([g, m]) => put(pm[m] ||= partMat(m), g.clone().applyMatrix4(M))); });
  const camera = ortho(W, Hh, 0, 0);
  if (ids) return { it, G, camera, W, Hh, w, h, top };
  for (const [m, g] of G) scene.add(new THREE.Mesh(mergeGeometries(g), m)); if (roots.length) scene.add(new THREE.Mesh(mergeGeometries(roots), rootMat())); const back = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), std({ color: lin(.4, .2, .2) })); back.position.z = -1; scene.add(back);
  return { scene, camera, w, h, spp, exposure: 1.2, tone: 'neutral', bounces: 5 };
}
// Where each top onion can be seen, as outlines in 0..1000 units, so the page can rot them one by one
export async function heapMap({ kind = 'onion' } = {}) {
  const w = 1280, h = 800, { it, G, camera, top } = await heap({ ids: 1, kind }), r = new THREE.WebGPURenderer({ antialias: false }); await r.init(); const sc = new THREE.Scene();
  it.forEach((o, i) => { const m = new THREE.MeshBasicNodeMaterial(), id = o.id || 0; m.fragmentNode = T.vec4((id & 255) / 255, (id >> 8) / 255, 0, 1); sc.add(new THREE.Mesh(G.get(i)[0], m)); });
  const rt = new THREE.RenderTarget(w, h, { colorSpace: THREE.NoColorSpace }); r.setRenderTarget(rt); r.render(sc, camera); const raw = await r.readRenderTargetPixelsAsync(rt, 0, 0, w, h), bpr = raw.length / h | 0, id = new Int32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) id[y * w + x] = raw[y * bpr + x * 4] + raw[y * bpr + x * 4 + 1] * 256;
  const out = []; for (const o of top) { const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && id[y * w + x] === o.id; let n = 0, sx = 0, sy = 0; for (let k = 0; k < id.length; k++) if (id[k] === o.id) { n++; sx += k % w; sy += k / w | 0; } if (n < 250) continue; const cx = sx / n, cy = sy / n, P = [];
    for (let a = 0; a < 40; a++) { const c = Math.cos(a / 40 * 6.28318), s = Math.sin(a / 40 * 6.28318); let m = 0; for (let d = 0; d < 70; d += .5) if (at(Math.round(cx + c * d), Math.round(cy + s * d))) m = d; P.push(Math.round((cx + c * (m + .7)) / w * 10000), Math.round((cy + s * (m + .7)) / h * 10000)); }
    out.push({ x: +(cx / w).toFixed(4), y: +(cy / h).toFixed(4), n, t: +o.t.toFixed(3), p: P }); }
  const s = new THREE.Scene(); s.environment = sky(); return { scene: s, camera, w: 16, h: 16, spp: 1, denoise: false, meta: out };
}
/* ---------- single onions for the tray, sound and spoiled in the same pose ---------- */
export async function single({ i = 0, bad = 0, w = 420, h = 460 }) {
  const s = [3, 8, 21, 14][i], scene = new THREE.Scene(); scene.environment = sky({ sun: [-.5, .75, .75], level: 1.15, power: 62, size: .14, ground: [.75, .6, .48] }); const g = onionGeo(s, bad, 260, 180, { rot: 1.35, roty: -.1 }), o = new THREE.Group(); o.add(new THREE.Mesh(g, await skinMat(s, bad, 1.35)), new THREE.Mesh(rootsGeo(s, g.userData.sq, 30, .12), rootMat())); if (bad) o.scale.set(1.02, .95, 1); o.rotation.set(.16, 0, 0); scene.add(o);
  return { scene, camera: persp(16, w / h, [0, 1.6, 9], [0, .14, 0]), w, h, spp: 260, exposure: 1.1, tone: 'neutral' };
}
const wood = async (seed, base = [.72, .52, .33], rough = .7) => { const { vec3, uv, mx_noise_float, mx_fractal_noise_float, smoothstep, mix, float, sin } = T, u = uv(0), p = vec3(u.x.mul(3).add(seed * 5.3), u.y.mul(34), seed), w = mx_fractal_noise_float(p, 4), ring = sin(u.y.mul(60).add(mx_noise_float(vec3(u.x.mul(2.2), u.y.mul(5), seed * 3.1)).mul(9))).mul(.5).add(.5), c = lin(...base), knot = smoothstep(.62, .8, mx_noise_float(vec3(u.x.mul(6), u.y.mul(3), seed * 9.7)));
  let k = mix(vec3(c.r, c.g, c.b).mul(.62), vec3(c.r, c.g, c.b).mul(1.18), ring.mul(.55).add(w.mul(.6)).add(.25).clamp(0, 1)); k = k.mul(smoothstep(.3, .55, w).mul(.4).oneMinus()); k = mix(k, k.mul(vec3(.35, .28, .22)), knot); return std({ map: await bake(k, 1024, 256), roughness: rough }); };
export { wood };
export const plank = (w, h, d, seed) => { const g = new THREE.BoxGeometry(w, h, d, Math.ceil(w * 8), 4, 2), a = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), e = Math.abs(Math.abs(y) - h / 2) < 1e-4 ? 1 : 0; a.setY(i, y + e * .012 * fbm(x * 3, seed, z * 9, 3) + .012 * noise(x * .6, seed * 3, 1)); a.setZ(i, z + .012 * fbm(x * 2, y * 8, seed, 3)); u.setXY(i, x / 5 + .5 + seed * .37, (y / h) * .9 + .5); } g.computeVertexNormals(); return g; };
export async function crate({ w = 1500, h = 1340 }) {
  const scene = new THREE.Scene(); scene.environment = sky({ sun: [-.55, .6, .8], level: 1.25, power: 66, size: .14, ground: [.8, .7, .6] }); const W = 15, H = 13.4, mats = []; for (let i = 0; i < 5; i++) mats.push(await wood(i + 1, [[.80, .60, .40], [.74, .54, .35], [.84, .65, .45], [.70, .50, .33], [.78, .57, .37]][i]));
  const add = (g, i, x, y, z, rz = 0) => { const m = new THREE.Mesh(g, mats[i % 5]); m.position.set(x, y, z); m.rotation.z = rz; scene.add(m); };
  for (let i = 0; i < 8; i++) add(plank(W - .6, 1.52, .22, i), i, 0, -H / 2 + .95 + i * 1.64, -.9, (i % 3 - 1) * .002); add(new THREE.PlaneGeometry(W, H), 3, 0, 0, -1.6);
  for (const s of [-1, 1]) { add(plank(W - .08, .46, 1.7, s + 20), s + 2, 0, s * (H / 2 - .27), -.1); const g = plank(H - .1, .46, 1.72, s + 30); add(g, s + 1, s * (W / 2 - .27), 0, -.08, Math.PI / 2); for (const t of [-1, 1]) for (const d of [-.16, .16]) { const n = new THREE.Mesh(new THREE.SphereGeometry(.055, 12, 8), std({ color: lin(.6, .6, .62), metalness: 1, roughness: .4 })); n.position.set(s * (W / 2 - .27), t * (H / 2 - .5) + d, .78); scene.add(n); } }
  return { scene, camera: ortho(W, H, 0, 0), w, h, spp: 120, exposure: 1.15, tone: 'neutral', bounces: 5 };
}

/* ---------- the onion store ---------- */
// p = [floor raised, sides open, roof widened, heap lowered], each 0 to 1
let st;
async function storeParts(kind) {
  const R = rng(5), W = []; for (let i = 0; i < 4; i++) W.push(await wood(i + 11, [[.60, .43, .28], [.52, .37, .24], [.67, .49, .32], [.46, .32, .21]][i], .75));
  const bam = []; for (let i = 0; i < 3; i++) bam.push(await wood(i + 31, [[.80, .66, .42], [.72, .57, .35], [.85, .72, .50]][i], .5)); const K = await kinds(30, 22, 512, kind);
  const { vec3, uv, mx_noise_float, mx_fractal_noise_float, mix: mx, smoothstep, float, fract, floor } = T, u = uv(0), cell = vec3(floor(u.x.mul(38)), floor(u.y.mul(9)), 1.5), c0 = mx(vec3(.42, .13, .055), vec3(.62, .25, .12), mx_noise_float(cell.mul(3.7)).mul(.9).add(.5).clamp(0, 1)), gr = mx_fractal_noise_float(vec3(u.x.mul(26), u.y.mul(12), 4), 4);
  const tile = std({ map: await bake(mx(c0, vec3(.20, .12, .08), smoothstep(.05, .5, gr).mul(.55)).mul(smoothstep(0, .16, fract(u.y.mul(9))).mul(.4).add(.6)), 2048, 1024), roughness: .85, side: THREE.DoubleSide });
  const tarp = std({ map: await bake(mx(vec3(.10, .22, .36), vec3(.15, .30, .45), mx_fractal_noise_float(vec3(u.x.mul(3), u.y.mul(40), 2), 4).mul(.5).add(.5).clamp(0, 1)), 1024, 512), roughness: .55, side: THREE.DoubleSide });
  return { W, bam, K, tile, tarp };
}
function world() { // everything around the store, the same in every frame
  const g = [], R = rng(12), add = (geo, m) => { const o = new THREE.Mesh(geo, m); g.push(o); return o; }, H = (x, z) => .10 * fbm(x * .3, z * .3, 2, 3) + .035 * fbm(x * 2.2, z * 2.2, 5, 3) + (z > 5 ? .12 * Math.cos((z - 5.5) * 5.2) * smooth(5, 5.6, z) : 0) + (z < -6 ? .10 * Math.cos(z * 3) : 0);
  const ground = gridGeo(140, 78, 1000, 620, (x, y) => { const z = 13 - y; return [x, H(x, z), z]; }); { const n = ground.attributes.normal; if (n.getY(5000) < 0) { for (let i = 0; i < ground.index.count; i += 3) { const a = ground.index.getX(i); ground.index.setX(i, ground.index.getX(i + 1)); ground.index.setX(i + 1, a); } ground.computeVertexNormals(); } } add(ground, std({ color: lin(.66, .51, .37), roughness: .95 }));
  const P = Array.from({ length: 6 }, (_, i) => clodGeo(i + 90, 1)); g.push(...scatter(R, 2600, P, [[.60, .45, .33], [.70, .56, .42]].map(c => std({ color: lin(...c), roughness: .95 })), R => { const x = (R() - .5) * 30, z = 11 - R() * 18; return M4(x, H(x, z), z, .015 + .07 * R() ** 4, R); }));
  // onion plants in rows, near and far
  const rowG = [[.50, .60, .24], [.58, .67, .30], [.43, .54, .21]]; rowG.forEach((c, i) => { add(bladesGeo(5200, 60 + i, R => { const row = R() * 7 | 0, z = 6.0 + row * .95 + (R() - .5) * .22, x = Math.round((R() - .5) * 26 / .34) * .34 + (R() - .5) * .14; return { x, y: H(x, z), z, h: .34 + R() * .34, w: .022 + R() * .016, lean: .8 }; }), std({ color: lin(...c), roughness: .4, side: THREE.DoubleSide }));
    add(bladesGeo(9000, 160 + i, R => { const z = -7 - (R() * 26 | 0) * 1.05 + (R() - .5) * .3, x = (R() - .5) * 90; return { x, y: H(x, z), z, h: .5 + R() * .5, w: .07 + R() * .05, lean: .8 }; }), std({ color: lin(...c), roughness: .5, side: THREE.DoubleSide })); });
  greens.slice(0, 5).forEach((c, i) => add(bladesGeo(4200, 260 + i, R => { let x, z; do { x = (R() - .5) * 34; z = 5.2 - R() * 11; } while (fbm(x * .45 + 3, z * .45, 7, 3) < .06 + (Math.abs(x + 3.8) < 4.9 && Math.abs(z) < 2.6 ? .5 : 0)); return { x, y: H(x, z), z, h: .08 + R() * .22, w: .014 + R() * .014, lean: .9 }; }), std({ color: lin(...c), roughness: .5, side: THREE.DoubleSide })));
  const leafG = new THREE.BufferGeometry(); leafG.setAttribute('position', new THREE.Float32BufferAttribute([0, -.10, 0, .034, -.01, .012, 0, .10, 0, -.034, -.01, .012], 3)); leafG.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); leafG.setIndex([0, 1, 2, 0, 2, 3]); leafG.computeVertexNormals();
  const tree = (x, z, s, k) => { const L = rng(k), leaf = [], bl = Array.from({ length: 22 }, () => { const a = L() * 6.28, r = Math.sqrt(L()) * 1.9; return [Math.cos(a) * r, 2.9 + (1 - (r / 1.9) ** 2) * 1.9 * L() + L() * .5, Math.sin(a) * r, .45 + L() * .55]; }); for (let i = 0; i < (z < -40 ? 3200 : 21000); i++) { const b = bl[L() * 22 | 0], a = L() * 6.28, c = L() * 2 - 1, q = Math.sqrt(1 - c * c), r = b[3] * (.55 + .5 * L()); const f = leafG.clone(); f.applyMatrix4(M4(x + s * (b[0] + Math.cos(a) * q * r), s * (b[1] + c * r * .8), z + s * (b[2] + Math.sin(a) * q * r), z < -40 ? s * 2.3 : s, L)); leaf.push(f); } const G = [0, 1, 2].map(j => mergeGeometries(leaf.filter((_, i) => i % 3 === j))); G.forEach((f, j) => add(f, std({ color: lin(...[[.42, .55, .28], [.50, .63, .32], [.36, .48, .26]][j].map((v, q) => mix(v, [.74, .82, .80][q], Math.min(.6, -z / 70)))), roughness: .5, side: THREE.DoubleSide }))); add(new THREE.CylinderGeometry(.07 * s, .13 * s, 3.4 * s, 10).translate(x, 1.6 * s, z), std({ color: lin(.40, .30, .22), roughness: .9 })); };
  for (let i = 0; i < 26; i++) { const L = rng(i + 400); tree((i - 12.5) * 5.2 + L() * 4, -44 - L() * 16, 1.0 + L() * .8, i + 1); } tree(13.5, -20, .92, 41); tree(17.6, -23, 1.1, 42);
  const hill = (z, h0, a, c, k) => add(gridGeo(420, 1, 700, 40, (x, y) => [x, Math.sin(y * 1.57) * (h0 + a * fbm(x * .02 + k, 1, k, 5)) + .5 * fbm(x * .2, y * 6, k, 3) - .5, z - y * 30]), std({ color: lin(...c), roughness: 1, side: THREE.DoubleSide })); hill(-105, 5.5, 9, [.47, .54, .46], 2); hill(-150, 13, 17, [.60, .65, .72], 6);
  return g;
}
export async function store({ p = [0, 0, 0, 0], w = 1920, h = 1200, spp = 70, bokeh = 90, crop, kind = 'onion' }) {
  if (st?.kind !== kind) st = { ...await storeParts(kind), kind, world: st?.world }; st.world ||= world(); const [fl, sd, rf, hp] = p, scene = new THREE.Scene(), g = new THREE.Group(); st.world.forEach(o => scene.add(o)); scene.add(g); g.position.set(-3.75, 0, 0); g.rotation.y = -.30;
  scene.environment = sky({ sun: [.42, .56, .66], level: 1.35, power: 105, size: .07, sunCol: [1, .87, .68], hor: [1, .97, .93], ground: [.55, .45, .34] });
  const L = 6.6, D = 2.3, wall = 2.05, y0 = mix(.10, .72, fl), add = (geo, m, x = 0, y = 0, z = 0, e = [0, 0, 0]) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(...e); g.add(o); return o; }, B = (a, b, c) => { const q = new THREE.BoxGeometry(a, b, c); return q; };
  const pole = (r, l, m, x, y, z, e, k) => { const c = new THREE.CylinderGeometry(r, r * 1.05, l, 12, 10), a = c.attributes.position, uvA = c.attributes.uv; for (let i = 0; i < a.count; i++) { const yy = a.getY(i), n = 1 + .10 * Math.exp(-Math.pow(((yy / .42 + k) % 1 + 1) % 1 - .5, 2) * 260); a.setX(i, a.getX(i) * n + .012 * noise(yy, k, 1)); a.setZ(i, a.getZ(i) * n); uvA.setXY(i, yy / 4 + k * .37, uvA.getX(i)); } c.computeVertexNormals(); return add(c, m, x, y, z, e); };
  const X = [-3.2, -1.6, 0, 1.6, 3.2]; for (const x of X) for (const z of [-D / 2, D / 2]) { add(plank(y0 + wall + .1, .13, .13, x + z).rotateZ(Math.PI / 2), st.W[(x * 10 | 0) & 3], x, (y0 + wall) / 2, z); add(B(.34, .30, .34), std({ color: lin(.66, .62, .56), roughness: .9 }), x, .10, z); }
  for (let i = 0; i < 9; i++) add(plank(L + .3, .27, .07, i), st.W[i % 4], 0, y0, -D / 2 + .1 + i * .265, [Math.PI / 2, 0, 0]); add(plank(L + .34, .15, .08, 41), st.W[2], 0, y0 - .05, D / 2 + .12); for (const s of [-1, 1]) add(plank(D + .2, .15, .08, 42).rotateY(Math.PI / 2), st.W[1], s * (L / 2 + .12), y0 - .05, 0);
  const n = 46; for (let i = 0; i <= n; i++) pole(.026, wall - .02, st.bam[i % 3], -L / 2 + i * L / n, y0 + wall / 2, D / 2 + .02, [0, 0, 0], i * .31); for (const s of [-1, 1]) for (let i = 1; i < 16; i++) pole(.026, wall - .02, st.bam[i % 3], s * L / 2, y0 + wall / 2, -D / 2 + i * D / 16, [0, 0, 0], i * .77);
  for (const f of [.34, .68, .99]) { pole(.036, L + .1, st.bam[1], 0, y0 + wall * f, D / 2 + .06, [0, 0, Math.PI / 2], f * 7); for (const s of [-1, 1]) pole(.034, D + .1, st.bam[2], s * (L / 2 + .04), y0 + wall * f, 0, [Math.PI / 2, 0, 0], f * 5); }
  // onions: a shell two deep at the sides and on top, dark filling inside
  const R = rng(31), top = mix(1.92, 1.12, hp), rs = .098, G = new Map(), put = (x, y, z) => { const k = st.K.good[R() * 8 | 0], s = rs * (.88 + R() * .22), M = new THREE.Matrix4().compose(new THREE.Vector3(x + (R() - .5) * .05, y + (R() - .5) * .04, z + (R() - .5) * .05), new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6, R() * 6, R() * 6)), new THREE.Vector3(s, s, s)); (G.get(k.m) || G.set(k.m, []).get(k.m)).push(k.g.clone().applyMatrix4(M)); };
  const pr = .185, nx = Math.floor((L - .2) / pr), ny = Math.floor(top / (pr * .87)); for (let j = 0; j < ny; j++) { const y = y0 + .13 + j * pr * .87; for (let i = 0; i <= nx; i++) { const x = -L / 2 + .12 + (i + (j % 2) * .5) * pr; if (x > L / 2 - .1) continue; put(x, y, D / 2 - .12); put(x + pr / 2, y, D / 2 - .29); } for (const s of [-1, 1]) for (let i = 1; i < 11; i++) put(s * (L / 2 - .12), y, D / 2 - .12 - (i + (j % 2) * .5) * pr); }
  for (let i = 0; i <= nx; i++) for (let j = 0; j < 12; j++) put(-L / 2 + .12 + (i + (j % 2) * .5) * pr, y0 + .13 + ny * pr * .87 - .03 + .05 * Math.sin(i * .7) * Math.sin(j), D / 2 - .12 - j * pr); for (const [m, a] of G) g.add(new THREE.Mesh(mergeGeometries(a), m)); add(B(L - .7, top - .12, D - .8), std({ color: kind === 'potato' ? lin(.30, .21, .11) : kind === 'garlic' ? lin(.48, .42, .36) : lin(.25, .08, .10), roughness: 1 }), 0, y0 + top / 2, -.05);
  // sheets that shut the air out, rolled up under the eave when the side opens
  const len = mix(wall * .93, .10, sd), roll = mix(.03, .085, sd); for (let i = 0; i < 4; i++) { const cx = -L / 2 + L / 8 + i * L / 4, q = gridGeo(L / 4 - .05, len, 60, 30, (x, y) => [cx + x, y0 + wall - .02 - y, D / 2 + .19 + .035 * Math.sin(x * 11 + i * 2 + noise(x * 3, y, i) * 2) * (.3 + y / wall) + .03 * noise(x * 2 + i * 5, y * 2, 3)]); add(q, st.tarp); add(new THREE.CylinderGeometry(roll, roll, L / 4 - .05, 20), st.tarp, cx, y0 + wall - .02 - len, D / 2 + .20, [0, 0, Math.PI / 2]); }
  for (const s of [-1, 1]) { const q = gridGeo(D - .05, len, 40, 20, (x, y) => [s * (L / 2 + .17), y0 + wall - .02 - y, x]); add(q, st.tarp); add(new THREE.CylinderGeometry(roll, roll, D - .05, 20), st.tarp, s * (L / 2 + .18), y0 + wall - .02 - len, 0, [Math.PI / 2, 0, 0]); }
  // tiled roof: from low and tight to high and wide
  const ev = mix(.10, .85, rf), rise = mix(.42, 1.42, rf), rl = L + mix(.3, 1.7, rf), half = D / 2 + ev, ye = y0 + wall + .06 - mix(0, .16, rf), sl = Math.hypot(half, rise); for (const s of [-1, 1]) { const q = gridGeo(rl, 1, 760, 108, (x, v) => { const row = v * 9, fr = row % 1, bar = Math.abs(Math.sin(x / rl * 38 * Math.PI)); return [x, ye + v * rise + .075 * Math.pow(bar, .7) + .06 * (1 - fr) - .02, s * (half * (1 - v)) + s * .02]; }); add(q, st.tile); }
  add(new THREE.CylinderGeometry(.13, .13, rl + .06, 20, 1), st.tile, 0, ye + rise + .06, 0, [0, 0, Math.PI / 2]); for (const s of [-1, 1]) { const tri = new THREE.BufferGeometry(); const xx = s * (L / 2 + .02); tri.setAttribute('position', new THREE.Float32BufferAttribute([xx, ye + rise * ev / half, D / 2, xx, ye + rise * ev / half, -D / 2, xx, ye + rise - .05, 0], 3)); tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, .5, 1], 2)); tri.computeVertexNormals(); const m = st.W[0].clone(); m.side = THREE.DoubleSide; add(tri, m); for (const t of [-1, 1]) add(plank(sl + .1, .13, .05, 5 + s).applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.atan2(rise, half))).rotateY(t > 0 ? Math.PI / 2 : -Math.PI / 2), st.W[3], s * (rl / 2 - .02), ye + rise / 2 - .02, t * half / 2); }
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) add(plank(sl, .08, .06, i).applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.atan2(rise, half))).rotateY(s > 0 ? Math.PI / 2 : -Math.PI / 2), st.W[i % 4], -rl / 2 + .2 + i * (rl - .4) / 8, ye + rise / 2 - .06, s * half / 2);
  const cam = new PhysicalCamera(31, w / h, .05, 400); cam.position.set(.6, 2.7, 21); cam.lookAt(.6, 3.0, 0); cam.focusDistance = 22; cam.bokehSize = bokeh; if (crop) { cam.setViewOffset(1920, 1200, ...crop); w = crop[2]; h = crop[3]; }
  return { scene, camera: cam, w, h, spp, exposure: 1.08, tone: 'neutral', bounces: 5 };
}

/* ---------- a keypad phone, straight on. 50 px = 1 unit, laid out to match the buttons in the page ---------- */
export function phone({ down = 0, w = 960, h = 1587, spp = 160 }) {
  const scene = new THREE.Scene(); scene.environment = sky({ sun: [-.45, .7, .75], level: 1.35, power: 52, size: .22, ground: [.95, .80, .64] }); const Wd = 6.4, Hh = 10.58;
  const rr = (w, h, r, r2 = r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r2, y); s.lineTo(x + w - r2, y); s.quadraticCurveTo(x + w, y, x + w, y + r2); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r2); s.quadraticCurveTo(x, y, x + r2, y); return s; };
  const ex = (sh, d, b, z, m, x = 0, y = 0, bs = 8) => { const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: bs, curveSegments: 20 }), o = new THREE.Mesh(g, m); o.position.set(x, y, z); scene.add(o); return o; }, P = (x, y) => [x / 50 - Wd / 2, Hh / 2 - y / 50];
  const blue = std({ color: lin(.13, .32, .56), roughness: .34, clearcoat: .35, clearcoatRoughness: .25 }), dark = std({ color: lin(.05, .08, .12), roughness: .25, clearcoat: .8 }), key = std({ color: lin(.93, .94, .95), roughness: .42, clearcoat: .15 });
  ex(rr(Wd - .04, Hh - .04, 1.0, 1.5), 1, .42, -1.42, blue, 0, 0, 14); ex(rr(Wd - .5, 4.75, .7, .35), .05, .05, -.03, dark, 0, P(0, 122)[1], 5);
  const [, sy] = P(0, 45 + 98); ex(rr(276 / 50, 196 / 50, .30), .02, .015, .06, std({ color: lin(.80, .88, .66), roughness: .65 }), 0, sy); ex(rr(1.3, .13, .06), .02, .02, .09, std({ color: lin(.55, .58, .62), metalness: .9, roughness: .35 }), 0, P(0, 28)[1]);
  ex(rr(Wd - .62, 5.05, .5, .9), .03, .03, -.02, std({ color: lin(.08, .20, .36), roughness: .5 }), 0, P(0, 259 + 119)[1], 4);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const [x, y] = P(22 + i * 95.33 + 42.67, 259 + j * 62 + 26); ex(rr(1.68, 1.01, .34), .16, .12, down ? -.16 : .02, key, x, y, 10); }
  return { scene, camera: ortho(Wd, Hh, 0, 0), w, h, spp, exposure: .74, tone: 'neutral', bounces: 6 };
}
/* ---------- skin and flesh pictures for the live onion ---------- */
export async function skinTex() { const m = await skinMat(3, 0, 0, 1024, 512), scene = new THREE.Scene(), g = new THREE.PlaneGeometry(2, 1); const q = m.map; q.colorSpace = THREE.SRGBColorSpace; scene.add(new THREE.Mesh(g, std({ color: 0, emissive: 0xffffff, emissiveMap: q, roughness: 1, specularIntensity: 0 }))); return { scene, camera: ortho(2, 1, 0, 0), w: 1024, h: 512, spp: 4, denoise: false, tone: 'none' }; }

/* ---------- potato, garlic, apple ---------- */
const POSE = { potato: [.10, 0, 1.18], garlic: [.14, 0, 0], apple: [.30, 0, .10] }, CSEED = { potato: [3, 8, 21, 14], garlic: [4, 9, 13, 23], apple: [2, 7, 12, 19] };
// one crop at any stage: k from 0 (fresh) to 3 (dried, rotted, sprouted)
export async function cropShot({ kind, i = 0, k = 0, w = 640, h = 640, spp = 110, fov = 17, turn = 0 }) {
  const c = x => Math.min(1, Math.max(0, x)), dry = c(k), rot = c(k - 1) * (kind === 'apple' ? 1 : .92) + (kind === 'apple' ? .55 * c(k - 2) : 0), spr = kind === 'apple' ? 0 : c(k - 2), scene = new THREE.Scene(); scene.environment = sky({ sun: [-.5, .75, .75], level: 1.15, power: 62, size: .14, ground: [.75, .6, .48] });
  const lie = kind === 'potato', o = await crop(kind, CSEED[kind][i], { dry, rot, spr, ra: 1.25, ry: lie ? 0 : .02 }), g = new THREE.Group(); o.rotation.y = turn; g.add(o); g.rotation.set(...POSE[kind]); scene.add(g);
  return { scene, camera: persp(kind === 'garlic' ? fov * 1.16 : fov, w / h, [0, 1.4, 9.2], [0, kind === 'garlic' ? .42 : 0, 0]), w, h, spp, exposure: 1.1, tone: 'neutral' };
}
export * from './harvest.js';
