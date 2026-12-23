import { picture } from './picture.js';
// The onion store (kanda chawl): a rendered farm with 37 frames of the building changing, plus the moving air and the progress ring drawn on top.
export const PER = 9, FRAMES = 4 * PER + 1;
export function sceneHTML() {
  return `<div class="skyc" data-depth=".6"></div><div class="world"><img class="far" src="img/store.webp" alt="" loading="lazy" decoding="async"><canvas id="storec" width="1080" height="600"></canvas><i class="heat"></i>
  <svg viewBox="0 0 1920 1200" role="img" aria-label="Onion store"><defs><filter id="soft" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="3"/></filter></defs>
  <g class="wind" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" filter="url(#soft)"><path class="ac" d="M-60 742C200 712 420 772 700 744S1000 722 1160 742"/><path class="ac" d="M-80 790C180 770 460 812 740 790S1020 776 1180 794"/><path class="ac" d="M-40 690C240 672 440 706 700 690S980 676 1140 696"/><path class="up" d="M60 980C200 975 260 960 290 880S320 720 400 655"/><path class="up" d="M260 1000C420 990 470 960 500 880S520 720 600 655"/><path class="up" d="M1040 960C900 965 760 960 730 880S740 720 800 650"/></g>
  <g fill="#0000" class="hot"><rect data-f="floor" x="110" y="850" width="800" height="100"/><rect data-f="side" x="130" y="630" width="760" height="110"/><rect data-f="heap" x="130" y="740" width="760" height="110"/><rect data-f="roof" x="0" y="440" width="990" height="190"/></g>
  <circle class="dial" pathLength="1" cx="505" cy="745" r="425"/><circle class="arc" id="arc" pathLength="1" cx="505" cy="745" r="425" transform="rotate(-90 505 745)"/></svg></div>`;
}
// Plays between the finished steps, blending neighbouring frames so the change looks filmed
export function createStore(root) {
  const c = root.querySelector('#storec'), x = c.getContext('2d'), im = []; let at = 0, shown = -1, asked = false;
  const ok = i => im[i]?.naturalWidth;
  return { async load() { if (asked) return; asked = true; for (let i = 0; i < FRAMES; i += 2) await Promise.all([0, 1].map(async j => { if (i + j < FRAMES) im[i + j] = await picture(`img/s${String(i + j).padStart(2, '0')}.webp`); })); shown = -1; },
    tick(goal, dt, jump) { at = jump ? goal : at + Math.max(-1, Math.min(1, (goal - at) * .35)) * Math.min(1, dt * 60) * .42; if (Math.abs(goal - at) < .02) at = goal; if (at === shown) return;
      const a = Math.floor(at), f = at - a; if (!ok(a) || (f && !ok(a + 1))) return; shown = at; x.globalAlpha = 1; x.clearRect(0, 0, 1080, 600); x.drawImage(im[a], 0, 0, 1080, 600); if (f) { x.globalAlpha = f; x.drawImage(im[a + 1], 0, 0, 1080, 600); } } };
}
