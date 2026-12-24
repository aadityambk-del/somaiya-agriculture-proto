// The scroll engine. React builds the page once; this moves it, 60 times a second, by writing only transforms and opacity straight to the elements.
// Running those writes through React would redraw components on every frame and bring the lag back.
import Lenis from 'lenis';
import { createOnion } from '../onion.js';
import { createStore, PER } from '../scene.js';
import { createHeap } from '../heap.js';
import { createFilm } from '../cropfilm.js';
import { createOrigin } from './origin.js';
import { CROPS } from '../crops.js';
import { calm, get, set } from './store.js';
import { clamp, ease, lerp, t } from './text.js';
import { current, hush } from './voice.js';
const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const WIN = [[-1, -.5, .045, .085], [.10, .14, .28, .32], [.34, .38, .48, .52], [.55, .59, .74, .79], [.84, .89, 2, 3]], STOPS = [0, .26, .46, .72, 1];
const fade = (q, w) => Math.min(ease((q - w[0]) / (w[1] - w[0])), 1 - ease((q - w[2]) / (w[3] - w[2]))), seg = (p, a, b) => ease((p - a) / (b - a));
const setK = (e, k) => { if (e._k !== k) e.style.setProperty('--k', e._k = k); }; // writing an unchanged value still costs a restyle
const rectPose = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; };
const mix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), r: lerp(a.r, b.r, k) });
export const engine = { kick() {}, measure() {}, useCrop() {}, lock() {}, jump() {}, goFix() {}, anchor: () => () => {} }; // filled in when the page is ready
export const figures = crop => { const c = CROPS[crop]; return [Math.round(c.story[0]), Math.round(c.story[1]), crop === 'onion' ? 8 : c.fig3 || 0]; };
export function start() {
  const lenis = calm.matches ? null : new Lenis({ lerp: .2, anchors: true, prevent: n => n.closest?.('dialog') }), film = createStore($('#scene')), heap = createHeap($('#heapc')), cropFilm = createFilm($('#cropc')), origin = createOrigin();
  let gl = null; try { gl = createOnion($('#onion')); } catch { document.body.classList.add('nogl'); }
  const E = Object.fromEntries(Object.entries({ hl: '.hl', hr: '.hr', ls: '.hl span', rs: '.hr span', seam: '.seam', d: '#diamond', db: '#diamond b', dl: '.dl', df: '.df', cap: '.splitcap', heap: '#heap', heapc: '#heapc', bar: '#bar', fill: '.track i', lab: '#heaplab', split: '#split', store: '#store', story: '#story', stage: '.stage', close: '#close', call: '#call', check: '#check', scene: '#scene', arc: '#arc', gauge: '.gauge', gaugeB: '#gauge', gaugeT: '#gauge span', ring: '#ring', pick: '#pick', trail: '#trail', cropc: '#cropc', spotHero: '#spotHero', spotClose: '#spotClose', earth: '#earth', turf: '#turf' }).map(([k, s]) => [k, $(s)]));
  const spots = $$('.stage .spot'), beats = $$('.beat'), nums = $$('.behind span'), parallax = $$('[data-depth]', E.scene);
  let M = {}, q = 0, cq = 1, sp = -1, mx = 0, my = 0, tx = 0, ty = 0, last = performance.now(), shut = false, wasCovered = false, trx = 0, tryy = 0, px = 0, py = 0, moved = 0, figs = figures(get().crop), on = true;
  const look = (k, v) => { if (get()[k] !== v) set({ [k]: v }); };

  function measure() { const V = innerHeight, h = E.spotHero.getBoundingClientRect(), ground = h.top + scrollY + h.height * .5 + h.width * .36; E.earth.style.top = E.turf.style.top = ground + 'px'; origin.measure({ x: h.left + h.width / 2, y: h.top + scrollY + h.height / 2, r: h.width / 2 }, ground); heap.resize(); sp = -1; const p = E.stage.getBoundingClientRect(); M = { V, ground, storyTop: E.story.offsetTop, storyH: E.story.offsetHeight, spots: spots.map(s => { const r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top - p.top + r.height / 2, r: r.width / 2 }; }) }; }
  const glide = y => lenis ? lenis.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: 'instant' });
  function jump(id) {
    const go = () => { lenis?.start(); const e = document.getElementById(id), y = () => e.getBoundingClientRect().top + scrollY; for (let i = 0; i < 3; i++) lenis ? lenis.scrollTo(y(), { immediate: true, force: true }) : scrollTo({ top: y(), behavior: 'instant' }); e.tabIndex = -1; e.focus({ preventScroll: true }); requestAnimationFrame(() => { if (Math.abs(e.getBoundingClientRect().top) > 4) scrollBy({ top: e.getBoundingClientRect().top, behavior: 'instant' }); document.body.classList.remove('sw'); }); };
    hush(); if (calm.matches) return go(); document.body.classList.add('sw'); setTimeout(go, 160);
  }
  function useCrop(c) { figs = figures(c); heap.use(c); film.use(c); cropFilm.use(c === 'onion' ? '' : c); origin.use(c); measure(); }
  Object.assign(engine, { measure, jump, useCrop, kick: () => gl?.kick(), lock: x => x ? lenis?.stop() : lenis?.start(), goFix: i => glide(E.store.offsetTop + (E.store.offsetHeight - innerHeight) * (i + .55) / 4.3),
    anchor() { const s = current(), y = s.getBoundingClientRect().top; return () => scrollBy({ top: s.getBoundingClientRect().top - y, behavior: 'instant' }); } });

  /* sell | wait, then the heap */
  function paintSplit(p, W, V) {
    const out = seg(p, 0, .10) * (1 - seg(p, .41, .49)), gap = seg(p, .09, .19) * (1 - seg(p, .34, .42)), dw = E.d.offsetWidth * .54, m = W <= 900;
    // on a phone the words sit above and below the diamond, on a wide screen beside it
    E.ls.style.transform = `translateX(${(1 - out) * 101}%)`; E.rs.style.transform = `translateX(${(out - 1) * 101}%)`;
    E.hl.style.transform = m ? `translate(${gap * E.hl.offsetWidth / 2}px,${gap * -dw * 1.75}px)` : `translateX(${-gap * dw}px)`; E.hr.style.transform = m ? `translate(${-gap * E.hr.offsetWidth / 2}px,${gap * dw * 1.75}px)` : `translateX(${gap * dw}px)`;
    E.seam.style.transform = `scaleY(${Math.min(seg(p, -.03, .05), 1 - seg(p, .47, .51)) * (1 - gap)})`;
    const d = seg(p, .16, .26), dx = seg(p, .33, .40); E.d.style.opacity = d * (1 - dx); E.d.style.transform = `rotate(${dx * 70}deg) scale(${1 - dx * .75})`; E.dl.style.strokeDashoffset = 1 - d; E.df.style.opacity = seg(p, .21, .28); E.db.style.opacity = seg(p, .19, .25); E.db.style.filter = `blur(${((1 - seg(p, .19, .25)) + dx) * 14}px)`;
    const cap = Math.min(seg(p, .20, .26), 1 - seg(p, .34, .40)); E.cap.style.opacity = cap; E.cap.style.filter = `blur(${(1 - cap) * 8}px)`;
    const g = clamp((p - .50) / .14, 0, 1), gg = g * g * (3 - 2 * g), a = (1 - gg) * Math.PI * .75 + Math.PI / 4, R = gg ** 1.6 * Math.hypot(W, V) * .76 + (g > 0 ? 6 : 0);
    E.heap.style.visibility = g > 0 ? 'visible' : 'hidden'; E.heap.style.clipPath = g >= 1 ? 'none' : `polygon(${[0, 1, 2, 3].map(i => `${(W / 2 + Math.cos(a + i * Math.PI / 2) * R).toFixed(1)}px ${(V / 2 + Math.sin(a + i * Math.PI / 2) * R).toFixed(1)}px`).join(',')})`;
    if (g > 0) { const time = clamp((p - .66) / .18, 0, 1), pick = seg(p, .86, .93), b = seg(p, .61, .66), lb = seg(p, .90, .95); heap.draw(time, pick); E.heapc.style.transform = `scale(${1.22 - .22 * gg})`;
      E.fill.style.clipPath = `inset(0 ${(1 - time) * 100}% 0 0 round 13px)`; E.bar.style.opacity = b; E.bar.style.transform = `translateY(${(1 - b) * 50}px)`; E.lab.style.opacity = lb; E.lab.style.filter = `blur(${(1 - lb) * 10}px)`; E.lab.style.transform = `translateY(${(1 - lb) * 24}px)`; E.lab.textContent = t('badn', { k: heap.badInSample(), n: 20 }); }
  }

  function frame(now) {
    if (!on) return; requestAnimationFrame(frame); lenis?.raf(now); const dt = Math.min(.05, (now - last) / 1000), y = scrollY, V = M.V, red = calm.matches, { crop, menu, langs } = get(); last = now;
    /* the story */
    const goal = clamp((y - M.storyTop) / (M.storyH - 2 * V), 0, 1), g = red ? STOPS.reduce((a, b) => Math.abs(b - goal) < Math.abs(a - goal) ? b : a) : goal; q = red ? g : lerp(q, g, 1 - Math.exp(-dt * 20)); if (Math.abs(q - g) < .0002) q = g;
    const inStory = y > M.storyTop - V && y < M.storyTop + M.storyH - V;
    if (inStory || shut) {
      beats.forEach((b, i) => { const o = fade(q, WIN[i]), c = i === 4 ? 0 : -50, m = innerWidth <= 900, h = b.firstElementChild; b.style.opacity = o; b.style.visibility = o > .01 ? 'visible' : 'hidden'; if (o > .3) h.classList.add('in'); else if (o < .02) h.classList.remove('in'); b.style.transform = `translate(${i === 4 && !m ? '-50%' : 0},calc(${m ? 0 : c}% + ${red ? 0 : (1 - o) * (q < (WIN[i][1] + WIN[i][2]) / 2 ? 40 : -40)}px))`; });
      nums.forEach((s, i) => { const w = WIN[i + 1], o = fade(q, w), c = !figs[i] ? '' : Math.round(figs[i] * ease((q - w[0]) / (w[1] - w[0] + .06))) + '%'; s.style.opacity = inStory ? o : 0; if (s.textContent !== c) s.textContent = c; s.style.transform = red ? '' : `translateY(${((w[0] + w[3]) / 2 - q) * 130}vh)`; });
    }
    if (inStory) { const G = CROPS[crop].story, lost = G[0] * ease((q - .10) / .18) + G[1] * ease((q - .34) / .14) + G[2] * ease((q - .55) / .20); E.gauge.style.opacity = Math.min(ease((q - .05) / .05), 1); E.gaugeB.style.transform = `translateY(${lost / 100 * E.gauge.offsetHeight}px)`; E.gaugeT.textContent = Math.round(100 - lost) + '%'; }
    shut = inStory;
    /* the split and the store */
    const sr0 = E.split.getBoundingClientRect(), st0 = E.store.getBoundingClientRect();
    if (sr0.top < V && sr0.bottom > 0) { setK(E.split, ease(sr0.top / V * 1.6).toFixed(3)); let p = clamp(-sr0.top / (sr0.height - 2 * V), 0, 1); if (red) p = p < .45 ? .3 : p < .7 ? .68 : 1; const nsp = red || sp < 0 ? p : lerp(sp, p, 1 - Math.exp(-dt * 20)); if (Math.abs(nsp - sp) > .00004) paintSplit(sp = nsp, innerWidth, V); }
    if (st0.top < V && st0.bottom > 0) { setK(E.store, ease(st0.top / V * 1.6).toFixed(3)); const p = clamp(-st0.top / (st0.height - V), 0, 1), s = Math.min(3, Math.floor(p * 4.3 - .25)); E.arc.style.strokeDashoffset = 1 - p; look('fix', s); film.tick((s + 1) * PER, dt, red); }
    if (st0.top < V * 5) film.load(); if (sr0.top < V * 5) heap.load();
    /* a button that trails the mouse through the story */
    const near = moved && !red && ((inStory && q > .08) || (sr0.top < V * .3 && sp < .5 && sr0.bottom > V)) && !langs && !menu; E.trail.classList.toggle('on', !!near);
    if (near && !E.trail.matches(':hover')) { const w = E.trail.offsetWidth, k = 1 - Math.exp(-dt * 7); trx = lerp(trx, clamp(px + 22, 8, innerWidth - w - 14), k); tryy = lerp(tryy, clamp(py + 24, 8, V - 150), k); E.trail.style.transform = `translate(${trx}px,${tryy}px)`; }
    const cr = E.close.getBoundingClientRect(), covered = y > M.storyTop + M.storyH - 8 && cr.top > V + 40; look('menuHide', y < V * .5); look('fabHide', y < V * .5 || [E.check, E.call].some(e => { const r = e.getBoundingClientRect(); return r.top < V * .6 && r.bottom > V * .5; }));
    tx = red ? 0 : tx; ty = red ? 0 : ty; mx = lerp(mx, tx, 1 - Math.exp(-dt * 5)); my = lerp(my, ty, 1 - Math.exp(-dt * 5));
    if (y < V) { const R = E.ring.style; R.setProperty('--mx', mx.toFixed(3)); R.setProperty('--my', my.toFixed(3)); if (innerWidth > 900) R.opacity = E.pick.style.opacity = 1 - ease((y / V - .1) / .22); }
    if (!red) { const sr = E.scene.getBoundingClientRect(); if (sr.bottom > 0 && sr.top < V) { const k = clamp((sr.top + sr.height / 2 - V / 2) / V, -1, 1); parallax.forEach(p => { p.style.transform = `translate(${mx * p.dataset.depth * -10}px,${k * p.dataset.depth * 60}px)`; }); } }
    if (covered !== wasCovered) { wasCovered = covered; E.cropc.style.visibility = covered ? 'hidden' : ''; }
    /* one onion, potato, garlic or apple, moved and opened by the page */
    const onion = crop === 'onion', tilt = { x: mx, y: my }; if ((!gl && onion) || covered || document.hidden) return;
    if (cr.top <= V + 40) { // the layers come back: the story plays in reverse
      const c = clamp(1 - (cr.top + cr.height - V) / (cr.height * .62), 0, 1), cg = red ? 0 : 1 - ease(c), at = rectPose(E.spotClose); cq = red ? 0 : lerp(cq, cg, 1 - Math.exp(-dt * 14)); return onion ? gl.render(cq, at, now / 1000, red ? 0 : dt, tilt, .9) : (origin.ready && origin.tick(dt, y, false, true, red), cropFilm.render(cq, at, tilt));
    }
    cq = 1; const off = Math.max(0, M.storyTop - y), hp = rectPose(E.spotHero), from = [0, .12, .34, .55, .80], end = [0.07, .13, .42, .62, .90];
    let p = { ...M.spots[0] }; for (let i = 1; i < 5; i++) p = mix(p, M.spots[i], ease((q - from[i] + .06) / (end[i] - from[i] + .06)));
    p.y += off; const wild = !onion && origin.ready, into = wild ? ease((1 - off / M.storyTop - .30) / .70) : ease(1 - off / M.storyTop); if (off > 0) p = mix(wild ? origin.pose(dt, y, red) : hp, { ...p, y: p.y - off }, into);
    if (!onion) { if (wild) { origin.layers(p, into, q, y, red); origin.tick(dt, y, inStory && q > .06, false, red); } return cropFilm.render(q, p, tilt, wild ? origin.extra(into) : undefined); }
    gl.render(q, p, now / 1000, red ? 0 : dt, tilt, 1 - ease((q - .02) / .1) * .75, ease(1 - off / M.storyTop) * (1 - ease((q - .05) / .07)), 1 - ease((q - .04) / .06), M.ground - y);
  }
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX; py = e.clientY; moved = 1; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  let rw = innerWidth; addEventListener('resize', () => { if (innerWidth === rw && matchMedia('(pointer:coarse)').matches) return; rw = innerWidth; gl?.resize(); measure(); });
  if (get().crop !== 'onion') useCrop(get().crop); measure(); requestAnimationFrame(frame); new ResizeObserver(measure).observe($('.hero')); // a late font or a long word changes the height, and the soil must follow
  // fetch and prepare the pictures while the page is idle, so no scroll has to wait for them
  const ready = () => { measure(); const id = location.hash.slice(1); if (document.getElementById(id)?.matches('section')) jump(id); const idle = window.requestIdleCallback || (f => setTimeout(f, 300)); setTimeout(() => idle(() => { heap.load(); idle(() => film.load()); }), 900); };
  if (document.readyState === 'complete') ready(); else addEventListener('load', ready);
}
