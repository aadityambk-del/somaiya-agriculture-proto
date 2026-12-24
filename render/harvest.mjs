// node render/harvest.mjs outdir   renders the branch, plants, soil, leaves and falling apple for the opening of each crop
import { execFileSync } from 'child_process'; const out = process.argv[2], L = [], add = (f, s, o = {}) => L.push(`${out}/${f}.png`, s, JSON.stringify({ limit: 230000, ...o }));
add('branch', 'appleBranch'); add('branch1', 'appleBranch', { layer: 1 }); add('plant', 'potatoPlant'); add('mound', 'mound'); add('ridge', 'ridge'); add('garlic-leaves', 'garlicLeaves'); add('garlic-dry', 'garlicLeaves', { dry: 1 }); add('garlic-row', 'garlicRow'); add('potato-row', 'potatoRow'); add('braid', 'braid'); add('sack', 'sack');
for (let i = 0; i < 3; i++) { add('leaf' + i, 'leafOne', { i }); add('peel' + i, 'peel', { i }); } for (let i = 0; i < 4; i++) add('clod' + i, 'clod', { i }); for (let i = 0; i < 24; i++) add('apple-t' + String(i).padStart(2, '0'), 'appleTurn', { i, n: 24 });
execFileSync('node', ['render/render.mjs', ...L], { stdio: 'inherit' });
