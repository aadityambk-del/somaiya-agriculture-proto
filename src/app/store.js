// One plain object holds everything the page knows. React components read it with useApp; the scroll engine reads it with get().
import { useSyncExternalStore } from 'react';
import { CROPS, isCrop } from '../crops.js';
import { S } from '../strings.js';
import { latest, marketsOf } from '../markets.js';
export const disk = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
const url = new URLSearchParams(location.search), pickOne = (a, ok, d) => a.find(x => x && ok(x)) || d;
const crop = pickOne([url.get('crop'), disk.get('parat-crop')], isCrop, 'onion'), lang = pickOne([url.get('lang'), disk.get('parat-lang')], l => Object.hasOwn(S, l), 'en');
let trays = 0; export const newTray = () => ++trays;
export const freshCheck = (crop, market) => ({ crop, market, bad: new Set(), pastBad: 0, pastN: 0, tray: ++trays, checked: false, months: 2, quintals: 50, wait: Math.min(30, CROPS[crop].max), price: Math.round(latest(market, crop).price / 50) * 50, own: false, want: null, pick: null, digits: '', pstate: 'idle' });
const mine = (() => { const me = { name: '', village: '', mob: '' }; try { const o = JSON.parse(disk.get('parat-me') || '{}'); for (const k in me) if (typeof o[k] === 'string') me[k] = o[k]; } catch {} return me; })();
let now = { ...freshCheck(crop, Object.keys(marketsOf(crop))[0]), lang, expected: 0, month: new Date().getMonth(), me: mine, menu: false, langs: false, fix: -1, talking: null, toast: '', fabHide: true, menuHide: true };
let settled = now, due = 0, at = -1e9; const subs = new Set(), slowSubs = new Set(), QUICK = new Set(['price', 'wait', 'expected', 'own', 'bad']), LOOK = new Set(['talking', 'toast', 'menu', 'langs', 'fix', 'fabHide', 'menuHide', 'digits', 'pstate']);
const flush = () => { clearTimeout(due); due = 0; at = performance.now(); settled = now; slowSubs.forEach(f => f()); };
export const get = () => now;
export function set(patch) {
  now = { ...now, ...patch }; subs.forEach(f => f());
  const keys = Object.keys(patch).filter(k => !LOOK.has(k)); if (!keys.length) return;
  // charts and lists follow a drag at most every 140 ms, so the drag itself stays smooth
  if (keys.some(k => !QUICK.has(k))) flush(); else if (!due) due = setTimeout(flush, Math.max(0, at + 140 - performance.now()));
}
const on = s => f => { s.add(f); return () => s.delete(f); }, onNow = on(subs), onSlow = on(slowSubs);
export const useApp = (pick = s => s) => useSyncExternalStore(onNow, () => pick(now));
export const useSlow = () => useSyncExternalStore(onSlow, () => settled);
