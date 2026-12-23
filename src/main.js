import { S, LANGS } from './strings.js';
import { decide } from './calc.js';
import { createOnion } from './onion.js';
import { sceneHTML, createStore, PER } from './scene.js';
import { createHeap } from './heap.js';
import { createPast, latest, MARKETS } from './past.js';
import { createSell } from './sell.js';
import { placeName } from './places.js';
import Lenis from 'lenis';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const inr = n => Math.round(n).toLocaleString('en-IN');
const iso = s => lang === 'ur' ? s.replace(/₹[\d,]+/g, '\u2066$&\u2069') : s; // keep ₹ in front of the number in right-to-left text
let lang = 'en', gl = null;
const t = (k, v = {}) => iso(S[lang][k].replace(/\{(\w)\}/g, (_, x) => v[x]));

/* ---------- onion pictures used in the tray and on the pad ---------- */
const bulb = (g = 0) => `<span class="bulb" aria-hidden="true"><img src="img/on${g}.webp" alt="" draggable="false" width="300" height="329"><img class="bad" src="img/on${g}b.webp" alt="" draggable="false" width="300" height="329"></span>`;

/* ---------- voice ---------- */
const synth = window.speechSynthesis; let voices = [], talker = null, toastT;
const loadVoices = () => { voices = synth ? synth.getVoices() : []; }; loadVoices(); synth?.addEventListener?.('voiceschanged', loadVoices);
const voiceFor = () => { for (const c of LANGS[lang][2]) { const v = voices.find(v => v.lang.replace('_', '-').toLowerCase().startsWith(c.toLowerCase())); if (v) return v; } };
const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 3600); };
const hush = () => { synth?.cancel(); talker?.classList.remove('talking'); talker = null; };
function speak(text, el) {
  text = text.replace(/[\u2066\u2069]/g, '');
  const same = el && talker === el; hush(); if (same) return;
  const v = voiceFor(); if (!v) return toast(t('novoice'));
  const u = new SpeechSynthesisUtterance(text.replace(/₹\s?([\d,]+)/g, (_, n) => n.replace(/,/g, '') + ' ' + ({ en: 'rupees', hi: 'रुपये', mr: 'रुपये', gu: 'રૂપિયા', pa: 'ਰੁਪਏ', bn: 'টাকা', as: 'টকা', or: 'ଟଙ୍କା', ta: 'ரூபாய்', te: 'రూపాయలు', kn: 'ರೂಪಾಯಿ', ml: 'രൂപ', ur: 'روپے', ne: 'रुपैयाँ', kok: 'रुपया', mai: 'टका' }[lang])));
  u.voice = v; u.lang = v.lang; u.rate = .88; talker = el; el?.classList.add('talking');
  u.onend = u.onerror = () => { if (talker === el) hush(); }; synth.speak(u);
}
const verdictText = () => $('#verdict').textContent + '. ' + $('#need').textContent;
const say = keys => keys === '@verdict' ? t('take') + ' ' + t('takeb') + ' ' + verdictText() : keys.split(' ').map(k => t(k)).join(' ').replace(/([^.?!।۔])\s(?=\S)/g, '$1 ');
const current = () => $$('main>section').reduce((b, s) => { const r = s.getBoundingClientRect(), m = innerHeight * .55; return r.top <= m ? s : b; }, $('.hero'));
$$('[data-listen]').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.listen) return speak(b.dataset.listen === '@paid' ? past.text() : verdictText(), b);
  const s = b.id === 'fab' ? current() : b.closest('section');
  if (s.id === 'story') { const a = $$('.beat').find(x => +x.style.opacity > .5); if (a) return speak($$('h2,p', a).map(x => x.textContent.trim()).join('. '), b); }
  speak(say(s.dataset.say), b);
}));

/* ---------- headlines: letters rise from a blur. Only Latin is split into letters; other scripts would break apart, so they move by word ---------- */
function splitText(e, text) {
  let n = 0; const seen = e.classList.contains('in'); e.setAttribute('aria-label', text); e.classList.add('sp'); e.classList.remove('in');
  e.innerHTML = text.split(' ').map(w => `<span class="w" aria-hidden="true">${(lang === 'en' ? [...w] : [w]).map(c => `<span class="c" style="--n:${n++}">${c}</span>`).join('')}</span>`).join(' ');
  e.style.setProperty('--st', lang === 'en' ? '20ms' : '85ms'); if (seen) { void e.offsetWidth; e.classList.add('in'); }
}
const heads = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); heads.unobserve(e.target); } }), { threshold: .3 });
$$('h1[data-t],h2[data-t]').forEach(h => { if (!h.closest('.beat,dialog')) heads.observe(h); });

/* ---------- language ---------- */
function paint() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
  $$('[data-t]').forEach(e => { /^H[12]$/.test(e.tagName) && !e.closest('dialog') && !calm.matches ? splitText(e, t(e.dataset.t)) : (e.textContent = t(e.dataset.t)); });
  $('#langname').textContent = LANGS[lang][0];
  $$('[data-code]').forEach(b => b.setAttribute('aria-pressed', b.dataset.code === lang));
  $$('.fixes button').forEach(b => { $('b', b).textContent = t(b.dataset.fix); $('.txt span', b).textContent = t(b.dataset.fix + 'b'); });
  past.names(); sell.names(); renderAnswer(true); fixState(); phoneShow(); measure();
}
function setLang(l, animate = true) {
  if (!S[l] || (l === lang && animate)) return; hush(); store.set('parat-lang', l);
  if (!animate || calm.matches) { lang = l; return paint(); }
  gl?.kick(); document.body.classList.add('sw');
  setTimeout(() => { lang = l; const a = anchor(); paint(); a(); requestAnimationFrame(() => document.body.classList.remove('sw')); }, 160);
}
// keep the reader on the same spot when text length changes the page height
function anchor() { const s = current(), y = s.getBoundingClientRect().top; return () => scrollBy({ top: s.getBoundingClientRect().top - y, behavior: 'instant' }); }
const lenis = calm.matches ? null : new Lenis({ lerp: .11, anchors: true, prevent: n => n.closest?.('dialog') });
const glide = y => lenis ? lenis.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: 'instant' });
const codes = Object.keys(LANGS);
$('#ring').innerHTML = codes.map((c, i) => { const a = (i / codes.length) * Math.PI * 2 - Math.PI / 2; return `<button data-code="${c}" lang="${c}" aria-label="${LANGS[c][1]}, ${LANGS[c][0]}" style="--c:${Math.cos(a).toFixed(3)};--s:${Math.sin(a).toFixed(3)};--i:${i}">${LANGS[c][1]}</button>`; }).join('');
$('#langgrid').innerHTML = codes.map(c => `<button data-code="${c}" lang="${c}"><b>${LANGS[c][0]}</b><span>${LANGS[c][1]}</span></button>`).join('');
const dlg = $('#langs');
$$('[data-code]').forEach(b => b.addEventListener('click', () => { setLang(b.dataset.code); if (dlg.open) dlg.close(); }));
[$('#langbtn'), $('[data-lang]')].forEach(b => b.addEventListener('click', () => { dlg.showModal(); lenis?.stop(); }));
dlg.addEventListener('close', () => lenis?.start());
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

/* ---------- the dashboard: jump straight to a part ---------- */
const menu = $('#menu');
function jump(id) { const go = () => { lenis?.start(); const e = document.getElementById(id), y = () => e.getBoundingClientRect().top + scrollY; for (let i = 0; i < 3; i++) lenis ? lenis.scrollTo(y(), { immediate: true, force: true }) : scrollTo({ top: y(), behavior: 'instant' }); e.tabIndex = -1; e.focus({ preventScroll: true }); requestAnimationFrame(() => { if (Math.abs(e.getBoundingClientRect().top) > 4) scrollBy({ top: e.getBoundingClientRect().top, behavior: 'instant' }); document.body.classList.remove('sw'); }); }; hush(); if (calm.matches) return go(); document.body.classList.add('sw'); setTimeout(go, 160); }
$$('[data-jump]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); if (menu.open) menu.close(); history.replaceState(null, '', a.getAttribute('href')); jump(a.hash.slice(1)); }));
$$('[data-menu]').forEach(b => b.addEventListener('click', () => { dash(); menu.showModal(); lenis?.stop(); }));
menu.addEventListener('close', () => lenis?.start()); menu.addEventListener('click', e => { if (e.target === menu) menu.close(); });
function dash() { const L = latest(past.market()), n = st.pastN + 20, k = st.pastBad + st.bad.size, v = { check: checked ? t(vKey[calc().verdict]) : '', past: `${placeName(past.market(), lang)} ₹${inr(L.price)}`, sell: '₹' + inr(sell.worth()) }; $$('[data-v]', document).forEach(e => { if (e.tagName === 'SPAN') e.textContent = iso(v[e.dataset.v] ?? ''); }); }

/* ---------- the 20-onion check ---------- */
const st = { bad: new Set(), pastBad: 0, pastN: 0, months: 2, price: 1200, quintals: 50, wait: 30, expected: 1500 };
st.price = Math.round(latest(MARKETS[0]).price / 50) * 50; st.own = false; // starts from the latest official monthly average; own = the farmer has set an expected price
const lim = { price: [100, 10000, 50], quintals: [1, 5000, 5], wait: [5, 120, 5], expected: [50, 20000, 50] };
const tray = $('#tray');
function fillTray() {
  tray.innerHTML = Array.from({ length: 20 }, (_, i) => `<button class="on" aria-pressed="false" aria-label="${i + 1}" style="--i:${i};--rot:${((i * 37) % 26) - 13}deg">${bulb((i * 7 + (i / 5 | 0) + st.pastN / 20) % 4)}</button>`).join('');
  tray.classList.remove('in'); void tray.offsetWidth; tray.classList.add('in');
}
fillTray();
tray.addEventListener('click', e => {
  const b = e.target.closest('.on'); if (!b) return; const i = $$('.on', tray).indexOf(b), on = !st.bad.has(i);
  on ? st.bad.add(i) : st.bad.delete(i); b.setAttribute('aria-pressed', on); navigator.vibrate?.(10); renderAnswer();
});
$('#more').addEventListener('click', () => { st.pastBad += st.bad.size; st.pastN += 20; st.bad.clear(); fillTray(); renderAnswer(); });
$('#reset').addEventListener('click', () => { st.pastBad = st.pastN = 0; st.bad.clear(); fillTray(); renderAnswer(); $('#more').focus({ preventScroll: true }); });
$('#months').innerHTML = [1, 2, 3, 4, 5, 6].map(m => `<button data-m="${m}">${m}</button>`).join('');
$('#months').addEventListener('click', e => { const m = e.target.dataset.m; if (m) { st.months = +m; renderAnswer(); } });
$$('.step').forEach(w => {
  const k = w.dataset.step, [lo, hi, inc] = lim[k], inp = $('input', w), [dn, up] = $$('button', w); let h1, h2;
  const set = v => { st[k] = clamp(Math.round(v), lo, hi); if (k === 'expected') st.own = true; else if (k !== 'quintals') guess(); if (k === 'price') st.expected = clamp(st.expected, Math.round(st.price * YR[0]), Math.round(st.price * YR[1])); renderAnswer(); };
  [[dn, -1], [up, 1]].forEach(([b, s]) => {
    const go = () => set((s > 0 ? Math.floor(st[k] / inc) : Math.ceil(st[k] / inc)) * inc + s * inc), stop = () => { clearTimeout(h1); clearInterval(h2); };
    b.addEventListener('pointerdown', e => { if (e.button) return; h1 = setTimeout(() => { h2 = setInterval(go, 80); }, 420); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(x => b.addEventListener(x, stop)); b.addEventListener('click', go); b.addEventListener('contextmenu', e => e.preventDefault());
  });
  inp.addEventListener('focus', () => inp.select());
  inp.addEventListener('change', () => { const v = +inp.value.replace(/[^\d]/g, ''); v ? set(v) : renderAnswer(true); });
});
const calc = (bad = st.pastBad + st.bad.size, n = st.pastN + 20, over = {}) => decide({ bad, n, daysStored: st.months * 30, price: st.price, quintals: st.quintals, wait: st.wait, expected: st.expected, ...over });

/* pad: x is days (0 to 120), y is price as a multiple of today's price */
const pad = $('#pad'), drag = $('#drag'), YR = [.6, 2.6]; drag.innerHTML = bulb(0);
const yOf = p => 100 - (p / st.price - YR[0]) / (YR[1] - YR[0]) * 100;
let pos = null, target = null, shown = { now: 0, later: 0 }, lastV = '';
const tweens = {};
function tween(key, to, fn) { const from = shown[key]; cancelAnimationFrame(tweens[key]); if (calm.matches || document.hidden) { shown[key] = to; return fn(to); } const s = performance.now(); (function f(n) { const p = clamp((n - s) / 360, 0, 1), v = lerp(from, to, 1 - (1 - p) ** 3); shown[key] = v; fn(v); if (p < 1) tweens[key] = requestAnimationFrame(f); })(s); }
const needText = r => t('need', { d: st.wait, p: inr(Math.ceil(r.need / 10) * 10) });
const vKey = { sell: 'vSell', wait: 'vWait', close: 'vClose' };
function renderAnswer(force) {
  const k = st.pastBad + st.bad.size, n = st.pastN + 20, r = calc();
  $('#badn').textContent = t('badn', { k, n }); $('#reset').hidden = !(n > 20 || k);
  $$('#months button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === st.months));
  for (const f of ['price', 'quintals', 'wait', 'expected']) { const i = $('#' + f); if (document.activeElement !== i || force !== 'typing') i.value = inr(st[f]); }
  $('#answer').dataset.v = r.verdict; const v = $('#verdict'); v.textContent = t(vKey[r.verdict]);
  if (r.verdict !== lastV) { v.classList.remove('pop'); void v.offsetWidth; v.classList.add('pop'); lastV = r.verdict; }
  $('#need').textContent = needText(r); $('#laterlab').textContent = t('later', { d: st.wait });
  const top = Math.max(r.now, r.later);
  tween('now', r.now, x => { $('#mnow').textContent = '₹' + inr(x); }); tween('later', r.later, x => { $('#mlater').textContent = '₹' + inr(x); });
  $('#bnow').style.cssText = `--p:${r.now / top}`; $('#blater').style.cssText = `--p:${r.later / top}`;
  const line = key => Array.from({ length: 25 }, (_, i) => { const d = i * 5; return [i / 24 * 100, clamp(yOf(d ? calc(k, n, { wait: d })[key] : st.price), -5, 105)]; });
  const P = a => a.map(p => p.map(x => x.toFixed(2)).join(' ')).join('L'), hi = line('needHi'), lo = line('needLo');
  $('#zw').setAttribute('d', `M0 0L${P(hi)}L100 0Z`); $('#zc').setAttribute('d', `M${P(hi)}L${P([...lo].reverse())}Z`); $('#ln').setAttribute('d', 'M' + P(line('need')));
  target = { x: st.wait / 120 * 100, y: clamp(yOf(st.expected), 0, 100) }; if (!pos || calm.matches) { pos = { ...target }; } placeDrag(); pastSoon();
}
const past = createPast($, { t, inr, lang: () => lang, state: () => { const bad = st.pastBad + st.bad.size, n = st.pastN + 20; return { bad, n, daysStored: st.months * 30, wait: st.wait, price: st.price, good: st.quintals * (1 - bad / n) }; }, usePrice: p => { st.price = clamp(p, ...lim.price); st.own = false; guess(); renderAnswer(); } });
function guess() { if (!st.own) st.expected = clamp(Math.round(past.middle(st.price, st.wait) / 10) * 10, Math.round(st.price * YR[0]), Math.round(st.price * YR[1])); } guess();
let checked = false; ['pointerdown', 'keydown'].forEach(x => $('.left').addEventListener(x, e => { if (e.key !== 'Tab') { checked = true; pastSoon(); } }));
const sell = createSell($, { t, inr, lang: () => lang, state: () => ({ ...st, checked, bad: st.pastBad + st.bad.size, n: st.pastN + 20 }), setQty: v => { st.quintals = v; renderAnswer(); }, saved: () => store.get('parat-me'), save: v => store.set('parat-me', v), toast, marketId: () => past.market() });
let pastDue = 0; const pastSoon = () => { cancelAnimationFrame(pastDue); pastDue = requestAnimationFrame(() => { past.draw(); sell.draw(); dash(); }); };
const placeDrag = () => { const w = pad.clientWidth, h = pad.clientHeight; drag.style.transform = `translate(${pos.x / 100 * w}px,${pos.y / 100 * h}px)`; };
let held = false; const fromPointer = e => { st.own = true; const r = pad.getBoundingClientRect(); st.wait = clamp(Math.round((e.clientX - r.left) / r.width * 120), 5, 120); st.expected = Math.max(10, Math.round(st.price * lerp(YR[1], YR[0], clamp((e.clientY - r.top) / r.height, 0, 1)) / 10) * 10); renderAnswer(); };
pad.addEventListener('pointerdown', e => { if (e.button) return; held = true; pad.setPointerCapture(e.pointerId); pad.classList.add('held'); fromPointer(e); });
pad.addEventListener('pointermove', e => { if (held) fromPointer(e); });
['pointerup', 'pointercancel'].forEach(x => pad.addEventListener(x, () => { held = false; pad.classList.remove('held'); }));
drag.addEventListener('keydown', e => { const m = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!m) return; e.preventDefault(); st.own = true; st.wait = clamp(st.wait + m[0], 5, 120); st.expected = clamp(st.expected + m[1] * Math.max(10, Math.round(st.price / 240) * 10), Math.round(st.price * YR[0]), Math.round(st.price * YR[1])); renderAnswer(); });

/* ---------- the store ---------- */
const scene = $('#scene'); scene.innerHTML = sceneHTML(); const film = createStore(scene); const fixed = new Set(), FIX = ['floor', 'side', 'roof', 'heap'];
$('#fixes').innerHTML = FIX.map(f => `<button data-fix="${f}"><i class="tick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5 9-11"/></svg></i><b></b><span class="txt"><span></span></span></button>`).join('');
let step = -1;
function fixState(s = step) { step = s; FIX.forEach((f, i) => { i <= s ? fixed.add(f) : fixed.delete(f); }); scene.className = 'scene ' + [...fixed].map(f => 'f-' + f).join(' ') + ' f' + fixed.size;
  $$('.fixes button').forEach((b, i) => { b.toggleAttribute('aria-current', i <= s); b.classList.toggle('open', i === Math.max(0, Math.min(3, s))); b.setAttribute('aria-expanded', i === Math.max(0, Math.min(3, s))); }); $('#fixmsg').textContent = t(s >= 3 ? 'good' : 'fixb'); }
const goFix = i => { const s = $('#store'); glide(s.offsetTop + (s.offsetHeight - innerHeight) * (i + .55) / 4.3); };
$('#fixes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) goFix(FIX.indexOf(b.dataset.fix)); });
scene.addEventListener('click', e => { const g = e.target.closest('[data-f]'); if (g) goFix(FIX.indexOf(g.dataset.f)); });

/* ---------- sell | wait, then the heap ---------- */
const split = $('#split'), heap = createHeap($('#heapc')), H = { l: $('.hl'), r: $('.hr'), ls: $('.hl span'), rs: $('.hr span'), seam: $('.seam'), d: $('#diamond'), db: $('#diamond b'), dl: $('.dl'), df: $('.df'), cap: $('.splitcap'), heap: $('#heap'), bar: $('#bar'), fill: $('.track i'), lab: $('#heaplab') };
const seg = (p, a, b) => ease((p - a) / (b - a));
let sp = -1;
function paintSplit(p, W, V) {
  const out = seg(p, 0, .10) * (1 - seg(p, .41, .49)), gap = seg(p, .09, .19) * (1 - seg(p, .34, .42)), dw = H.d.offsetWidth * .54, m = W <= 900;
  // on a phone the words sit above and below the diamond, on a wide screen beside it
  H.ls.style.transform = `translateX(${(1 - out) * 101}%)`; H.rs.style.transform = `translateX(${(out - 1) * 101}%)`;
  H.l.style.transform = m ? `translate(${gap * H.l.offsetWidth / 2}px,${gap * -dw * 1.75}px)` : `translateX(${-gap * dw}px)`; H.r.style.transform = m ? `translate(${-gap * H.r.offsetWidth / 2}px,${gap * dw * 1.75}px)` : `translateX(${gap * dw}px)`;
  H.seam.style.transform = `scaleY(${Math.min(seg(p, -.03, .05), 1 - seg(p, .47, .51)) * (1 - gap)})`;
  const d = seg(p, .16, .26), dx = seg(p, .33, .40); H.d.style.opacity = d * (1 - dx); H.d.style.transform = `rotate(${dx * 70}deg) scale(${1 - dx * .75})`; H.dl.style.strokeDashoffset = 1 - d; H.df.style.opacity = seg(p, .21, .28); H.db.style.opacity = seg(p, .19, .25); H.db.style.filter = `blur(${((1 - seg(p, .19, .25)) + dx) * 14}px)`;
  const cap = Math.min(seg(p, .20, .26), 1 - seg(p, .34, .40)); H.cap.style.opacity = cap; H.cap.style.filter = `blur(${(1 - cap) * 8}px)`;
  const g = clamp((p - .50) / .14, 0, 1), gg = g * g * (3 - 2 * g), a = (1 - gg) * Math.PI * .75 + Math.PI / 4, R = gg ** 1.6 * Math.hypot(W, V) * .76 + (g > 0 ? 6 : 0);
  H.heap.style.visibility = g > 0 ? 'visible' : 'hidden'; H.heap.style.clipPath = g >= 1 ? 'none' : `polygon(${[0, 1, 2, 3].map(i => `${(W / 2 + Math.cos(a + i * Math.PI / 2) * R).toFixed(1)}px ${(V / 2 + Math.sin(a + i * Math.PI / 2) * R).toFixed(1)}px`).join(',')})`;
  if (g > 0) { const time = clamp((p - .66) / .18, 0, 1), pick = seg(p, .86, .93), b = seg(p, .61, .66); heap.draw(time, pick); $('#heapc').style.transform = `scale(${1.22 - .22 * gg})`;
    H.fill.style.clipPath = `inset(0 ${(1 - time) * 100}% 0 0 round 13px)`; H.bar.style.opacity = b; H.bar.style.transform = `translateY(${(1 - b) * 50}px)`; const lb = seg(p, .90, .95); H.lab.style.opacity = lb; H.lab.style.filter = `blur(${(1 - lb) * 10}px)`; H.lab.style.transform = `translateY(${(1 - lb) * 24}px)`; H.lab.textContent = t('badn', { k: heap.badInSample(), n: 20 }); }
}

/* ---------- a button that trails the mouse through the story ---------- */
const trail = $('#trail'); let trx = 0, tryy = 0, px = 0, py = 0, moved = 0;

/* ---------- simple phone ---------- */
let digits = '', pstate = 'idle', pt;
$('#keys').innerHTML = [...'123456789*0#'].map((k, i) => `<button data-k="${k}" style="--x:${i % 3};--y:${i / 3 | 0}">${k}</button>`).join('');
function phoneShow() { $('#pnum').textContent = digits || '0 – 20'; const m = $('#pmsg'); if (pstate === 'done') { const r = calc(+digits, 20); m.textContent = t(vKey[r.verdict]) + '. ' + needText(r); } else m.textContent = pstate === 'idle' ? t('callb') : t('badn', { k: digits, n: 20 }); }
$('#keys').addEventListener('click', e => {
  const k = e.target.dataset.k; if (!k) return; clearTimeout(pt); hush(); navigator.vibrate?.(12);
  if (k === '*' || k === '#') { digits = ''; pstate = 'idle'; return phoneShow(); }
  if (pstate === 'done') digits = ''; digits = String(+(digits + k)); if (+digits > 20) digits = k; pstate = 'typing'; phoneShow();
  pt = setTimeout(() => { pstate = 'done'; phoneShow(); speak($('#pmsg').textContent, $('#phone')); }, 1100);
});

/* ---------- scroll: one onion, moved and opened by the page ---------- */
try { gl = createOnion($('#onion')); } catch { document.body.classList.add('nogl'); }
const story = $('#story'), stage = $('.stage'), closeS = $('#close'), hero = $('.hero'), fab = $('#fab'), menufab = $('#menufab');
const spots = $$('.stage .spot'), beats = $$('.beat'), nums = $$('.behind span'), parallax = $$('[data-depth]', scene);
const WIN = [[-1, -.5, .045, .085], [.10, .14, .28, .32], [.34, .38, .48, .52], [.55, .59, .74, .79], [.84, .89, 2, 3]], STOPS = [0, .26, .46, .72, 1];
const fade = (q, w) => Math.min(ease((q - w[0]) / (w[1] - w[0])), 1 - ease((q - w[2]) / (w[3] - w[2])));
let M = {}, q = 0, cq = 1, mx = 0, my = 0, tx = 0, ty = 0, last = performance.now(), shut = false;
const setK = (e, k) => { if (e._k !== k) e.style.setProperty('--k', e._k = k); }; // writing an unchanged value still costs a restyle
function measure() { const V = innerHeight; const h = $('#spotHero').getBoundingClientRect(); for (const e of ['#earth', '#turf']) $(e).style.top = h.top + scrollY + h.height * .5 + h.width * .36 + 'px'; heap.resize(); sp = -1; M = { V, ground: h.top + scrollY + h.height * .5 + h.width * .36, storyTop: story.offsetTop, storyH: story.offsetHeight, spots: spots.map(s => { const r = s.getBoundingClientRect(), p = stage.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top - p.top + r.height / 2, r: r.width / 2 }; }) }; }
const rectPose = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; };
const mix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), r: lerp(a.r, b.r, k) });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX; py = e.clientY; moved = 1; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth === rw && matchMedia('(pointer:coarse)').matches) return; rw = innerWidth; gl?.resize(); measure(); placeDrag(); });
function frame(now) {
  requestAnimationFrame(frame); lenis?.raf(now); const dt = Math.min(.05, (now - last) / 1000); last = now; const y = scrollY, V = M.V, red = calm.matches;
  if (pos && target && (Math.abs(pos.x - target.x) + Math.abs(pos.y - target.y) > .02)) { const k = held ? 1 - Math.exp(-dt * 40) : 1 - Math.exp(-dt * 14); pos.x = lerp(pos.x, target.x, k); pos.y = lerp(pos.y, target.y, k); placeDrag(); }
  const run = M.storyH - 2 * V, goal = clamp((y - M.storyTop) / run, 0, 1);
  const g = red ? STOPS.reduce((a, b) => Math.abs(b - goal) < Math.abs(a - goal) ? b : a) : goal; q = red ? g : lerp(q, g, 1 - Math.exp(-dt * 9)); if (Math.abs(q - g) < .0002) q = g;
  const inStory = y > M.storyTop - V && y < M.storyTop + M.storyH - V;
  if (inStory || shut) { beats.forEach((b, i) => { const o = fade(q, WIN[i]), c = i === 4 ? 0 : -50, m = innerWidth <= 900; b.style.opacity = o; b.style.visibility = o > .01 ? 'visible' : 'hidden'; const h = b.firstElementChild; if (o > .3) h.classList.add('in'); else if (o < .02) h.classList.remove('in'); b.style.transform = `translate(${i === 4 && !m ? '-50%' : 0},calc(${m ? 0 : c}% + ${red ? 0 : (1 - o) * (q < (WIN[i][1] + WIN[i][2]) / 2 ? 40 : -40)}px))`; });
    nums.forEach((s, i) => { const w = WIN[i + 1], o = fade(q, w); s.style.opacity = inStory ? o : 0; const top = [22, 22, 8][i], c = Math.round(top * ease((q - w[0]) / (w[1] - w[0] + .06))) + '%'; if (s.textContent !== c) s.textContent = c; s.style.transform = red ? '' : `translateY(${((w[0] + w[3]) / 2 - q) * 130}vh)`; }); }
  if (inStory) { const lost = 22.15 * ease((q - .10) / .18) + 21.96 * ease((q - .34) / .14) + 7.65 * ease((q - .55) / .20), g = $('.gauge'); g.style.opacity = Math.min(ease((q - .05) / .05), 1); const b = $('#gauge'); b.style.transform = `translateY(${lost / 100 * g.offsetHeight}px)`; b.firstChild.textContent = Math.round(100 - lost) + '%'; }
  const sr0 = split.getBoundingClientRect(), st0 = $('#store').getBoundingClientRect(); if (sr0.top < V && sr0.bottom > 0) { setK(split, ease(sr0.top / V * 1.6).toFixed(3)); let p = clamp(-sr0.top / (sr0.height - 2 * V), 0, 1); if (red) p = p < .45 ? .3 : p < .7 ? .68 : 1; const nsp = red || sp < 0 ? p : lerp(sp, p, 1 - Math.exp(-dt * 11)); if (Math.abs(nsp - sp) > .00004) paintSplit(sp = nsp, innerWidth, V); }
  if (st0.top < V && st0.bottom > 0) { setK($('#store'), ease(st0.top / V * 1.6).toFixed(3)); const p = clamp(-st0.top / (st0.height - V), 0, 1), s = Math.min(3, Math.floor(p * 4.3 - .25)); $('#arc').style.strokeDashoffset = 1 - p; if (s !== step) fixState(s); film.tick((s + 1) * PER, dt, red); }
  if (st0.top < V * 5) film.load(); if (sr0.top < V * 5) heap.load();
  const near = moved && !red && ((inStory && q > .08) || (sr0.top < V * .3 && sp < .5 && sr0.bottom > V)) && !dlg.open && !menu.open; trail.classList.toggle('on', !!near); if (near && !trail.matches(':hover')) { const w = trail.offsetWidth, kk = 1 - Math.exp(-dt * 7); trx = lerp(trx, clamp(px + 22, 8, innerWidth - w - 14), kk); tryy = lerp(tryy, clamp(py + 24, 8, V - 150), kk); trail.style.transform = `translate(${trx}px,${tryy}px)`; }
  shut = inStory;
  const callR = $('#call').getBoundingClientRect(), toolR = $('#check').getBoundingClientRect(), cr = closeS.getBoundingClientRect(), covered = y > M.storyTop + M.storyH - 8 && cr.top > V + 40; menufab.classList.toggle('hide', y < V * .5); fab.classList.toggle('hide', y < V * .5 || [toolR, callR].some(r => r.top < V * .6 && r.bottom > V * .5));
  tx = red ? 0 : tx; ty = red ? 0 : ty; mx = lerp(mx, tx, 1 - Math.exp(-dt * 5)); my = lerp(my, ty, 1 - Math.exp(-dt * 5));
  if (y < V) { const R = $('#ring').style; R.setProperty('--mx', mx.toFixed(3)); R.setProperty('--my', my.toFixed(3)); if (innerWidth > 900) R.opacity = $('#pick').style.opacity = 1 - ease((y / V - .1) / .22); }
  if (!red) { const sr = scene.getBoundingClientRect(); if (sr.bottom > 0 && sr.top < V) { const k = clamp((sr.top + sr.height / 2 - V / 2) / V, -1, 1); parallax.forEach(p => { p.style.transform = `translate(${mx * p.dataset.depth * -10}px,${k * p.dataset.depth * 60}px)`; }); } }
  if (!gl || covered || document.hidden) return;
  if (cr.top <= V + 40) { // the layers come back: the story plays in reverse
    const c = clamp(1 - (cr.top + cr.height - V) / (cr.height * .62), 0, 1); const cg = red ? 0 : 1 - ease(c); cq = red ? 0 : lerp(cq, cg, 1 - Math.exp(-dt * 7)); return gl.render(cq, rectPose($('#spotClose')), now / 1000, red ? 0 : dt, { x: mx, y: my }, .9);
  }
  cq = 1; const off = Math.max(0, M.storyTop - y), hp = rectPose($('#spotHero')); const seg = [0, .12, .34, .55, .80], end = [0.07, .13, .42, .62, .90];
  let p = { ...M.spots[0] }; for (let i = 1; i < 5; i++) p = mix(p, M.spots[i], ease((q - seg[i] + .06) / (end[i] - seg[i] + .06)));
  p.y += off; if (off > 0) p = mix(hp, { ...p, y: p.y - off }, ease(1 - off / M.storyTop));
  gl.render(q, p, now / 1000, red ? 0 : dt, { x: mx, y: my }, 1 - ease((q - .02) / .1) * .75, ease(1 - off / M.storyTop) * (1 - ease((q - .05) / .07)), 1 - ease((q - .04) / .06), M.ground - y);
}
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { tray.classList.remove('in'); void tray.offsetWidth; tray.classList.add('in'); o.disconnect(); } }, { threshold: .3 }).observe(tray);
// the first time the pad is seen, the onion shows how it is dragged: sell, unsure, wait
let touched = false; ['pointerdown', 'keydown'].forEach(x => $('#check').addEventListener(x, () => { touched = true; }, true));
new IntersectionObserver((e, o) => { if (!e[0].isIntersecting || calm.matches) return; o.disconnect(); if (touched) return; const end = [st.wait, st.expected], P = [[95, st.price * .85], [80, st.price * 1.13], end], t0 = performance.now(); pad.classList.add('held');
  (function go(n) { if (touched) return pad.classList.remove('held'); const u = clamp((n - t0) / 3000, 0, 1) * 2, i = Math.min(1, Math.floor(u)), k = ease((u - i) * 1.35 - .15); st.wait = Math.round(lerp(P[i][0], P[i + 1][0], k)); st.expected = Math.round(lerp(P[i][1], P[i + 1][1], k) / 10) * 10; renderAnswer(); if (u < 2) requestAnimationFrame(go); else { [st.wait, st.expected] = end; renderAnswer(); pad.classList.remove('held'); } })(t0); }, { threshold: .8 }).observe(pad);
lang = new URLSearchParams(location.search).get('lang') || store.get('parat-lang') || 'en'; if (!S[lang]) lang = 'en';
paint(); requestAnimationFrame(frame); document.fonts?.ready.then(measure); addEventListener('load', () => { measure(); if (document.getElementById(location.hash.slice(1))?.matches('section')) jump(location.hash.slice(1)); });
