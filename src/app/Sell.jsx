// "Sell your crop": a message the farmer sends, and the real places that buy.
import { useRef, useState } from 'react';
import { lotCode, phone10 } from '../lot.js';
import { placeName } from '../places.js';
import { sample, toast } from './actions.js';
import { Head, Jump } from './parts.jsx';
import { disk, get, set, useSlow } from './store.js';
import { inr, useT } from './text.js';
const PLACES_TO_SELL = [
  ['e-NAM', 'enamb', 'https://enam.gov.in/web/stakeholders-Involved/farmers', '18002700224'],
  ['BigBasket', 'bbb', 'https://www.bigbasket.com/'],
  ['Blinkit', 'bkb', 'https://seller.blinkit.com/'],
  ['ONDC', 'ondcb', 'https://ondc.org/'],
];
const to = phone10(new URLSearchParams(location.search).get('to') || ''); // a farmer group's own link carries its number
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`; };
export function Sell() {
  const t = useT(), s = useSlow(), { me } = s, { bad, n } = sample(s), good = Math.max(1, Math.round(s.quintals * (1 - bad / n))), want = s.want ?? s.price, form = useRef(null), [miss, setMiss] = useState(false), [draft, setDraft] = useState({});
  const lines = [t('lotq', { q: inr(good) }), `${t('want')}: ₹${inr(want)} ${t('perq').replace('₹', '').trim()}`, ...(s.checked ? [t('badn', { k: bad, n }), `${t(s.crop === 'apple' ? 'storedw' : 'stored')}: ${s.months}`] : []), `${t('market')}: ${placeName(s.market, s.lang)}`]; // never tell a buyer about quality the farmer has not checked
  const name = me.name.trim(), village = me.village.trim(), phone = phone10(me.mob), ready = name && village && phone;
  const message = !ready ? '' : [...lines, '', `${name}, ${village}`, phone, '', lotCode({ name: me.name, village: me.village, phone, market: s.market, q: good, price: want, ...(s.checked ? { bad, n, months: s.months } : { bad: 0, n: 0, months: 0 }), date: today(), crop: s.crop })].join('\n').replace(/[\u2066\u2069]/g, '');
  const write = (k, v) => { setMiss(false); const m = { ...get().me, [k]: v }; disk.set('parat-me', JSON.stringify(m)); set({ me: m }); }, count = (k, v) => { setMiss(false); setDraft({ [k]: v }); const x = +v.replace(/[^\d]/g, ''); if (k === 'want') set({ want: x ? Math.min(x, 100000) : null }); else if (x) set({ quintals: Math.min(x, 5000), want: get().want }); };
  const check = () => { if (ready) return true; setMiss(true); toast(t('fill')); form.current.elements[!name ? 'name' : !village ? 'village' : 'mob'].focus(); return false; };
  const copy = async () => { if (!check()) return; try { await navigator.clipboard.writeText(message); } catch { const a = document.createElement('textarea'); a.value = message; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } toast(t('copied')); };
  const num = (k, v, max) => ({ name: k, inputMode: 'numeric', autoComplete: 'off', maxLength: max, dir: 'ltr', value: draft[k] ?? inr(v), onChange: e => count(k, e.target.value), onBlur: () => setDraft({}) });
  return <section className="sheet selling" id="sell" data-say="sellh sellb where enamb bbb bkb ondcb"><div className="wrap">
    <div className="head"><Head k="sellh" /><p>{t('sellb')}</p></div>
    <div className="sellcols">
      <form id="sellform" autoComplete="on" className={miss ? 'miss' : undefined} ref={form} onSubmit={e => e.preventDefault()}>
        <label><span>{t('name')}</span><input name="name" autoComplete="name" maxLength="60" required value={me.name} onChange={e => write('name', e.target.value)} /></label>
        <label><span>{t('village')}</span><input name="village" autoComplete="address-level3" maxLength="60" required value={me.village} onChange={e => write('village', e.target.value)} /></label>
        <label><span>{t('mob')}</span><input name="mob" type="tel" inputMode="tel" autoComplete="tel-national" maxLength="16" dir="ltr" required value={me.mob} onChange={e => write('mob', e.target.value)} /></label>
        <label><span><span>{t('qty')}</span> (<span>{t('quin')}</span>)</span><input {...num('qty', s.quintals, 6)} /></label>
        <label><span>{t('want')}</span><input {...num('want', want, 7)} /></label>
        <p className="small">{t('priv')}</p>
      </form>
      <div className="slip"><h3 id="sliphead">{lines[0]}</h3><ul id="sliplist">{lines.slice(1).map(x => <li key={x}>{x}</li>)}</ul><Jump to="check" className="tocheck" id="tocheck" hidden={s.checked}>{t('cta')}</Jump><p className="who" id="slipwho">{[name, village].filter(Boolean).join(', ')}</p><p id="slipmob" dir="ltr">{phone}</p>
        <div className="acts"><a className="btn" id="send" href={ready ? `https://wa.me/${to ? '91' + to : ''}?text=${encodeURIComponent(message)}` : '#sell'} target="_blank" rel="noopener noreferrer" onClick={e => { if (!check()) e.preventDefault(); }}>{t('send')}</a><button className="btn ghost" id="copymsg" onClick={copy}>{t('copy')}</button></div><p className="sendto" id="sendto" hidden={!to}>{to ? t('sendto', { m: '+91 ' + to }) : ''}</p></div>
    </div>
    <h3 className="whereh">{t('where')}</h3><ul className="places" id="places">{PLACES_TO_SELL.map(([n, k, u, tel]) => <li key={n}><h3>{n}</h3><p>{t(k)}</p><span>{tel && <a className="btn ghost" href={'tel:' + tel}>{t('callfree')}</a>}<a className="btn ghost" href={u} target="_blank" rel="noopener noreferrer" aria-label={`${n}: ${t('open')}`}>{t('open')}</a></span></li>)}</ul><p className="small">{t('noaff')}</p>
  </div></section>;
}
