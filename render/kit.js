// Shared pieces for the offline renders: light, noise, onion, grass, soil. Nothing here ships to visitors.
import * as THREE from 'three/webgpu';
import * as T from 'three/tsl';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE, T, mergeGeometries };
export const lin = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const h = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const noise = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let u = x - X, v = y - Y, w = z - Z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(h(X, Y, Z), h(X + 1, Y, Z), u), L(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v), L(L(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), L(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w) * 2 - 1; };
export const fbm = (x, y, z, o = 4) => { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 1.9; a *= .5; } return s; };
export const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const mix = (a, b, t) => a + (b - a) * t;

// Sky as light: a blue-white dome, warm ground bounce and a sun with a soft edge
export function sky({ sun = [-.55, .75, .5], power = 60, size = .06, top = [.42, .62, .95], hor = [.95, .95, .93], ground = [.42, .32, .24], level = 1, sunCol = [1, .93, .82] } = {}) {
  const W = 1024, H = 512, d = new Float32Array(W * H * 4), s = new THREE.Vector3(...sun).normalize(), v = new THREE.Vector3();
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const ph = (j + .5) / H * Math.PI - Math.PI / 2, th = ((i + .5) / W - .5) * 2 * Math.PI; v.set(Math.cos(ph) * Math.cos(th), Math.sin(ph), Math.cos(ph) * Math.sin(th));
    const e = v.y, k = e > 0 ? Math.pow(e, .55) : 0, g = smooth(0, -.12, e), a = Math.acos(Math.min(1, v.dot(s))), q = (j * W + i) * 4, S = power * smooth(size * 1.25, size * .8, a) + 1.2 * Math.exp(-a * 5);
    for (let c = 0; c < 3; c++) d[q + c] = level * mix(mix(hor[c], top[c], k), ground[c], g) + S * sunCol[c]; d[q + 3] = 1; }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; return t;
}
export const std = o => new THREE.MeshPhysicalMaterial(o);

/* ---------- onion ---------- */
// radius and height along the profile, s 0 (root plate) to 1 (dry neck)
export function profile(s) {
  const a = Math.min(1, s / .8), k = smooth(.62, .88, s), th = Math.PI * (.015 + .985 * a);
  let r = Math.pow(Math.sin(th), .88), y = -Math.cos(th) * .86; // globe
  const n = Math.max(0, (s - .70) / .30); // neck
  const rn = mix(.40, .075, Math.pow(smooth(0, .62, n), .8)) * (1 - .12 * n), yn = .74 + n * .56;
  r = mix(r, rn, k); y = mix(y, yn, k); return [Math.max(r, .012), y];
}
export function onionGeo(seed, bad = 0, U = 220, V = 150, o = {}) {
  const R = rng(seed * 97 + 13), sq = o.squash ?? (.90 + R() * .12), lean = (R() - .5) * .10, neck = .75 + R() * .5, rd = o.rot ?? R() * 6.28, ry = o.roty ?? (R() * .7 - .15), dir = [Math.cos(rd) * Math.cos(ry), Math.sin(ry), Math.sin(rd) * Math.cos(ry)];
  const p = [], uv = [], u1 = [], ix = [];
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const s = j / V, a = (i % U) / U * Math.PI * 2; let [r, y] = profile(s); const c = Math.cos(a), z = Math.sin(a), body = smooth(.02, .16, s) * (1 - smooth(.66, .86, s)), nk = smooth(.70, .95, s);
    r *= 1 + .028 * fbm(c * 1.3 + seed, y * 1.1, z * 1.3, 3) + body * (.0075 * Math.sin(a * 9 + 2 * noise(c, y * 2 + seed, z)) + .0032 * Math.sin(a * 34 + 3 * noise(c * 2, y * 3, z * 2 + seed)) + .0016 * Math.sin(a * 83 + seed));
    r *= 1 + nk * (.22 * Math.sin(a * 7 + s * 9 + seed) + .14 * Math.sin(a * 13 - s * 20)); // the dry neck twists
    if (s > .97) y += .05 * noise(c * 5, seed, z * 5);
    if (y > .74) y = .74 + (y - .74) * neck;
    if (bad) { const L = Math.hypot(r, y) || 1, d = (c * r * dir[0] + y * dir[1] + z * r * dir[2]) / L, m = smooth(.74, .97, d + .16 * fbm(c * 3 + seed, y * 3, z * 3, 3)); r *= 1 - m * (.11 + .035 * fbm(c * 9, y * 5 + seed, z * 9, 3)) - bad * .03 * (1 + Math.sin(a * 15 + 4 * noise(c * 2, y * 2, z * 2))) * body; y *= 1 - m * .07; }
    p.push(c * r + y * lean, y * sq, z * r); uv.push(i / U, s); u1.push(seed % 64 + .5, bad ? rd / 6.28318 * .49 + .5 + (0) : 0); }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const q = j * (U + 1) + i; ix.push(q, q + U + 1, q + 1, q + 1, q + U + 1, q + U + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('uv1', new THREE.Float32BufferAttribute(u1, 2)); g.setIndex(ix); g.computeVertexNormals();
  const n = g.attributes.normal; for (let j = 0; j <= V; j++) { const a = j * (U + 1), b = a + U, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
  g.userData = { dir, sq, rot: rd }; return g;
}
export function rootsGeo(seed, sq = .95, count = 34, len = .16) { const R = rng(seed + 501), L = []; for (let i = 0; i < count; i++) { const a = R() * 6.28, r0 = Math.sqrt(R()) * .10, l = len * (.5 + R()), P = []; let x = Math.cos(a) * r0, y = -.84 * sq, z = Math.sin(a) * r0; for (let k = 0; k < 7; k++) { P.push(new THREE.Vector3(x, y, z)); x += Math.cos(a) * l * .16 + (R() - .5) * .03; z += Math.sin(a) * l * .16 + (R() - .5) * .03; y -= l / 7 * (1 - k * .06); } L.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 10, .0065 + R() * .004, 5)); } return mergeGeometries(L); }

// Skin: worked out from the surface position, so it never repeats or shows a seam. uv1.x picks the onion, uv1.y the rot direction (0 = sound)
function skinNodes(id) {
  const { uv, vec3, vec2, float, sin, cos, mix, smoothstep, mx_noise_float, mx_fractal_noise_float, abs } = T, u = uv(0), PI2 = Math.PI * 2;
  const a = u.x.mul(PI2), s = u.y, r = sin(s.mul(3.0).clamp(0, 3.1)).max(.12), d = vec3(cos(a).mul(r), s.mul(2.2), sin(a).mul(r)), sd = vec3(id.x.mul(7.3), id.x.mul(3.1), 0), D = d.add(sd);
  const ring = vec3(cos(a), sin(a), 0), wob = mx_noise_float(D.mul(1.7)).mul(.10);
  // thin veins running pole to pole
  const v1 = mx_noise_float(vec3(cos(a.add(wob)).mul(17), sin(a.add(wob)).mul(17), s.mul(1.4).add(id.x))), v2 = mx_noise_float(vec3(cos(a.add(wob)).mul(44), sin(a.add(wob)).mul(44), s.mul(2.2).add(id.x.mul(2))));
  const vein = smoothstep(.16, .0, abs(v1)).mul(.62).add(smoothstep(.14, .0, abs(v2)).mul(.38));
  const blot = mx_fractal_noise_float(D.mul(1.5), 4), fine = mx_fractal_noise_float(vec3(ring.xy.mul(9), s.mul(9)).add(sd), 3), hue = mx_noise_float(vec3(id.x.mul(5.37), 1.7, 2.3));
  let c = mix(vec3(.15, .009, .030), vec3(.32, .026, .058), blot.mul(.9).add(.5).clamp(0, 1)); c = mix(mix(c, c.mul(vec3(1.45, 2.1, .85)), hue.mul(1.7).clamp(0, 1)), c.mul(vec3(.66, .8, 1.15)), hue.mul(-1.7).clamp(0, 1));
  c = mix(c, vec3(.38, .08, .09), smoothstep(.16, .62, blot.add(fine.mul(.5))).mul(.30)); // rubbed, paler places
  c = mix(c, vec3(.095, .008, .028), vein.mul(.55)); c = mix(c, vec3(.52, .15, .14), smoothstep(.22, .6, v2).mul(.28));
  c = mix(c, vec3(.50, .27, .13), smoothstep(.70, .86, s.add(blot.mul(.10))).mul(.9)); c = mix(c, vec3(.46, .26, .14), smoothstep(.10, .015, s.add(fine.mul(.05)))); // straw neck and base
  c = c.mul(fine.mul(.35).add(1));
  // rot: a soaked brown patch, black mould powder in the middle, a pale fuzzy rim
  const ang = id.y.sub(.5).div(.49).mul(PI2), rd = vec3(cos(ang), .12, sin(ang)), bb = vec3(cos(a).mul(r), s.div(.8).mul(3.1).cos().negate().mul(.86), sin(a).mul(r)).normalize(), nd = bb.dot(rd).add(mx_fractal_noise_float(D.mul(2.6), 4).mul(.34));
  const on = smoothstep(.2, .4, id.y), m = smoothstep(.62, .84, nd).mul(on), core = smoothstep(.84, 1.06, nd.add(fine.mul(.14))).mul(on), rim = smoothstep(.70, .82, nd).sub(smoothstep(.86, 1.0, nd)).clamp(0, 1).mul(on), sp = mx_fractal_noise_float(D.mul(38), 3);
  c = mix(c, c.mul(vec3(.62, .55, .50)).add(vec3(.035, .022, .010)), on.mul(.75)); c = mix(c, vec3(.075, .032, .014), m.mul(.94)); c = mix(c, vec3(.33, .31, .25), rim.mul(smoothstep(-.6, .9, sp)).mul(.16)); c = mix(c, vec3(.018, .017, .016), core.mul(smoothstep(-.7, .2, sp)).mul(.8));
  return { c, r: float(.30).add(fine.mul(.20)).add(smoothstep(.72, .86, s).mul(.35)).add(core.mul(.5)).sub(m.mul(.06)).clamp(.2, .95) };
}
// Bake a node graph over the 0..1 square into an 8-bit texture
let baker, ready;
export async function bake(node, w, h, srgb = true) {
  ready ||= (async () => { const r = new THREE.WebGPURenderer(); await r.init(); return r; })(); baker = await ready; // several pictures may be asked for at once
  const m = new THREE.MeshBasicNodeMaterial(); m.fragmentNode = T.vec4(srgb ? T.sRGBTransferOETF(node.clamp(0, 1)) : node, 1); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), sc = new THREE.Scene(); sc.add(q);
  const rt = new THREE.RenderTarget(w, h, { colorSpace: THREE.NoColorSpace }); baker.setRenderTarget(rt); baker.render(sc, new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1)); baker.setRenderTarget(null);
  const raw = await baker.readRenderTargetPixelsAsync(rt, 0, 0, w, h), bpr = raw.length / h | 0, d = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) d.set(raw.subarray(y * bpr, y * bpr + w * 4), (h - 1 - y) * w * 4); rt.dispose();
  const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
export async function skinMat(seed, bad = 0, rot = 0, w = 1536, h = 768) { const n = skinNodes(T.uniform(new THREE.Vector2(seed % 64 + .5, bad ? rot / 6.28318 * .49 + .5 : 0)));
  return std({ map: await bake(n.c, w, h), roughnessMap: await bake(T.vec3(n.r), w >> 1, h >> 1, false), roughness: 1, specularIntensity: .75 }); }
export const rootMat = () => std({ color: lin(.72, .60, .44), roughness: .9 });
export async function onion(seed, bad, o = {}) { const g = new THREE.Group(), b = onionGeo(seed, bad, o.U, o.V, o); g.add(new THREE.Mesh(b, o.mat || await skinMat(seed, bad, b.userData.rot))); if (o.flakes) for (let i = 0; i < o.flakes; i++) g.add(new THREE.Mesh(flakeGeo(seed * 5 + i, b.userData.sq), std({ color: lin(.80, .47, .36), roughness: .42, side: THREE.DoubleSide, transmission: .25, thickness: 0 })));
  if (!o.noRoots) g.add(new THREE.Mesh(rootsGeo(seed, b.userData.sq), o.root || rootMat())); return g; }

// A torn piece of dry outer skin lifting off the bulb
export function flakeGeo(seed, sq = .95) { const R = rng(seed + 900), a0 = R() * 6.28, w = .35 + R() * .5, s0 = .22 + R() * .2, s1 = s0 + .22 + R() * .2, U = 46, V = 46, p = [], uv = [], ix = [], keep = [];
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const u = i / U * 2 - 1, v = j / V, a = a0 + u * w * .5, s = mix(s0, s1, v), [r, y] = profile(s), e = Math.max(Math.abs(u), Math.abs(v * 2 - 1)), l = 1.012 + .11 * Math.pow(Math.max(0, v - .35), 2) * 2.2 + .05 * e ** 4 + .008 * noise(u * 4, v * 4, seed); p.push(Math.cos(a) * r * l, y * sq * l, Math.sin(a) * r * l); uv.push(a / 6.28318 % 1, s); keep.push(e + .34 * fbm(u * 2.4 + seed, v * 2.4, 3, 4) < .86); }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const q = j * (U + 1) + i; if (keep[q] && keep[q + 1] && keep[q + U + 1] && keep[q + U + 2]) ix.push(q, q + U + 1, q + 1, q + 1, q + U + 1, q + U + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; }
// blades: curved, tapered, folded down the middle
export function bladesGeo(n, seed, at) { const R = rng(seed), p = [], nn = [], ix = [], uv = []; const S = 9;
  for (let b = 0; b < n; b++) { const { x, y = 0, z, h, w, lean = .5 } = at(R, b), yaw = R() * 6.28, dir = (R() - .5) * 2 * lean + .10, dz = (R() - .5) * lean * 1.2, curl = .6 + R() * 1.6, base = p.length / 3, sx = Math.cos(yaw), sz = Math.sin(yaw) * .8, u = R();
    for (let k = 0; k <= S; k++) { const t = k / S, bend = Math.pow(t, 1.5 + curl * .5), cx = x + dir * h * bend, cz = z + dz * h * bend, cy = y + h * (t - .22 * Math.abs(dir) * curl * t * t * t), ww = w * Math.pow(Math.max(0, 1 - Math.pow(t, 2.2)), .8) * (.55 + .45 * Math.min(1, t * 5)) * .5, tw = (R() * 0 + t * (u - .5) * 1.6); const ax = sx * Math.cos(tw) - sz * Math.sin(tw), az = sx * Math.sin(tw) + sz * Math.cos(tw);
      p.push(cx - ax * ww, cy, cz - az * ww, cx - az * ww * .28, cy - ww * .1, cz + ax * ww * .28, cx + ax * ww, cy, cz + az * ww); for (let q = 0; q < 3; q++) uv.push(q / 2, t); if (k < S) { const a = base + k * 3; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; }
export function gridGeo(w, h, U, V, f) { const p = [], uv = [], ix = []; for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { p.push(...f((i / U - .5) * w, j / V * h)); uv.push(i / U, j / V); } for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const q = j * (U + 1) + i; ix.push(q, q + 1, q + U + 1, q + 1, q + U + 2, q + U + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; }
export function clodGeo(seed, d = 3) { const g = new THREE.IcosahedronGeometry(1, d * 3).deleteAttribute('uv'), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 + .42 * fbm(x * 1.4 + seed, y * 1.4, z * 1.4, 2) + .16 * fbm(x * 5, y * 5 + seed, z * 5, 3); a.setXYZ(i, x * k, y * k * .8, z * k); } g.computeVertexNormals(); return g; }
