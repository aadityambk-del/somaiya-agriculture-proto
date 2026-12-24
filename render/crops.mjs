// node render/crops.mjs outdir potato|garlic|apple stills|film|heap   renders one crop's pictures
import { execFileSync } from 'child_process'; const [, , out, kind, part] = process.argv, L = [], add = (f, s, o) => L.push(`${out}/${kind}-${f}.png`, s, JSON.stringify({ kind, limit: 230000, ...o }));
const film = () => { for (let i = 0; i <= 48; i++) add('f' + String(i).padStart(2, '0'), 'cropShot', { k: i / 16, spp: 100, w: 720, h: 720 }); };
if (part === 'film') film(); else if (part === 'stills') { for (let i = 0; i < 4; i++) { add(`on${i}`, 'cropShot', { i, spp: 120, w: 420, h: 420, turn: i * .15 }); add(`on${i}b`, 'cropShot', { i, k: 2, spp: 120, w: 420, h: 420, turn: i * .15 }); } film(); }
else { add('map', 'heapMap', {}); add('heap0', 'heap', { spp: 48 }); add('heap1', 'heap', { bad: 1, spp: 48 }); }
execFileSync('node', ['render/render.mjs', ...L], { stdio: 'inherit' });
