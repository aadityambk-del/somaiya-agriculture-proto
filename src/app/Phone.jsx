// A keypad phone demo, for farmers without a smartphone.
import { useRef } from 'react';
import { calc, needText, verdictKey } from './actions.js';
import { Head, Listen } from './parts.jsx';
import { get, set, useApp } from './store.js';
import { useT } from './text.js';
import { hush, speak } from './voice.js';
export function Phone() {
  const t = useT(), s = useApp(s => s.pstate === 'done' ? s : [s.digits, s.pstate, s.talking].join()) && get(), timer = useRef(0);
  const reply = s => { const r = calc(s, { bad: +s.digits, n: 20 }); return t(verdictKey(r)) + '. ' + needText(r, s.wait); };
  const press = k => { clearTimeout(timer.current); hush(); navigator.vibrate?.(12); if (k === '*' || k === '#') return set({ digits: '', pstate: 'idle' }); const { digits, pstate } = get(); let d = String(+((pstate === 'done' ? '' : digits) + k)); if (+d > 20) d = k; set({ digits: d, pstate: 'typing' }); timer.current = setTimeout(() => { if (get().pstate !== 'typing') return; set({ pstate: 'done' }); speak(reply(get()), 'phone'); }, 1100); };
  return <section className="sheet call" id="call" data-say="call callb demo"><div className="wrap callgrid">
    <div className="head"><Head k="call" /><p>{t('callb')}</p><p className="small">{t('demo')}</p><Listen id="call" /></div>
    <div className={'phone' + (s.talking === 'phone' ? ' talking' : '')} id="phone"><div className="ear" /><div className="screen" aria-live="polite"><p id="pnum" dir="ltr">{s.digits || '0 – 20'}</p><p id="pmsg">{s.pstate === 'done' ? reply(s) : s.pstate === 'idle' ? t('callb') : t('badn', { k: s.digits, n: 20 })}</p></div>
      <div className="keys" id="keys" dir="ltr">{[...'123456789*0#'].map((k, i) => <button key={k} data-k={k} style={{ '--x': i % 3, '--y': i / 3 | 0 }} onClick={() => press(k)}>{k}</button>)}</div></div>
  </div></section>;
}
