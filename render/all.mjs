// node render/all.mjs outdir a|b|c   renders the final pictures in three groups
import { execFileSync } from 'child_process'; const [, , out, part] = process.argv, L = [], add = (f, s, o) => L.push(`${out}/${f}.png`, s, JSON.stringify({ limit: 200000, ...o }));
if (part === 'a') { for (const b of [0, 1]) for (let i = 0; i < 4; i++) add(`on${i}${b ? 'b' : ''}`, 'single', { i, bad: b }); add('crate', 'crate', {}); add('phone', 'phone', {}); add('phoned', 'phone', { down: 1 }); add('tex', 'skinTex', {}); for (let i = 0; i < 3; i++) add('grass' + i, 'grass', { layer: i, spp: 110 }); add('soil', 'soil', { spp: 64 }); add('map', 'heapMap', {}); add('heap0', 'heap', { spp: 72 }); add('heap1', 'heap', { bad: 1, spp: 72 }); add('bg', 'store', { spp: 64 }); }
if (part === 'h') { add('heap0', 'heap', { spp: 64 }); add('heap1', 'heap', { bad: 1, spp: 64 }); add('bg', 'store', { spp: 64 }); }
if (part === 'g') for (let i = 0; i < 3; i++) add('grass' + i, 'grass', { layer: i, spp: 90 });
const N = 9, e = x => x * x * (3 - 2 * x), F = []; for (let k = 0; k <= 4 * N; k++) { const s = Math.min(3, k / N | 0), p = [0, 1, 2, 3].map(j => j < s ? 1 : j === s ? e(k / N - s) : 0); F.push(['s' + String(k).padStart(2, '0'), p]); }
if (part === 'b' || part === 'c') F.forEach(([n, p], i) => { if ((i < 18) === (part === 'b')) add(n, 'store', { p, spp: 44, crop: [0, 390, 1080, 600] }); });
// the store film for another crop: node render/all.mjs outdir film potato   (the sides are shut up to frame 9, so those frames are shared)
if (part === 'film') F.forEach(([n, p], i) => { if (i > 9 && (process.argv[5] ? (i % 2) + '' === process.argv[5] : 1)) add(`${process.argv[4]}-${n}`, 'store', { kind: process.argv[4], p, spp: 44, crop: [0, 390, 1080, 600] }); });
execFileSync('node', ['render/render.mjs', ...L], { stdio: 'inherit' });
