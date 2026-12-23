// "Sell your onions": a message the farmer sends, and the real places that buy.
import { lotCode, phone10 } from './lot.js';
import { placeName } from './places.js';
const PLACES_TO_SELL = [
  ['e-NAM', 'enamb', 'https://enam.gov.in/web/stakeholders-Involved/farmers', '18002700224'],
  ['BigBasket', 'bbb', 'https://www.bigbasket.com/'],
  ['Blinkit', 'bkb', 'https://seller.blinkit.com/'],
  ['ONDC', 'ondcb', 'https://ondc.org/'],
];
export function createSell($, { t, inr, lang, state, saved, save, toast, marketId, setQty }) {
  const form = $('#sellform'), f = k => form.elements[k], me = { name: '', village: '', mob: '', want: null };
  try { const o = JSON.parse(saved() || '{}'); for (const k of ['name', 'village', 'mob']) if (typeof o[k] === 'string') me[k] = o[k]; } catch {}
  const to = phone10(new URLSearchParams(location.search).get('to') || ''); // a farmer group's own link carries its number
  for (const k of ['name', 'village', 'mob']) f(k).value = me[k];
  const good = () => { const s = state(); return Math.max(1, Math.round(s.quintals * (1 - s.bad / s.n))); }, want = () => me.want ?? state().price;
  const lines = () => { const s = state(); return [t('lotq', { q: inr(good()) }), `${t('want')}: ₹${inr(want())} ${t('perq').replace('₹', '').trim()}`, ...(s.checked ? [t('badn', { k: s.bad, n: s.n }), `${t('stored')}: ${s.months}`] : []), `${t('market')}: ${placeName(marketId(), lang())}`]; };
  const ready = () => me.name.trim() && me.village.trim() && phone10(me.mob);
  const message = () => { const s = state(), d = new Date(), date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`; return [...lines(), '', `${me.name.trim()}, ${me.village.trim()}`, phone10(me.mob), '', lotCode({ name: me.name, village: me.village, phone: phone10(me.mob), market: marketId(), q: good(), price: want(), ...(s.checked ? { bad: s.bad, n: s.n, months: s.months } : { bad: 0, n: 0, months: 0 }), date })].join('\n').replace(/[\u2066\u2069]/g, ''); };
  function draw() {
    const [head, ...rest] = lines(); $('#sliphead').textContent = head; $('#sliplist').replaceChildren(...rest.map(x => { const li = document.createElement('li'); li.textContent = x; return li; }));
    $('#tocheck').hidden = state().checked; if (document.activeElement !== f('qty')) f('qty').value = inr(state().quintals); // never tell a buyer about quality the farmer has not checked
    $('#slipwho').textContent = [me.name.trim(), me.village.trim()].filter(Boolean).join(', '); $('#slipmob').textContent = phone10(me.mob);
    if (document.activeElement !== f('want')) f('want').value = inr(want()); $('#sendto').hidden = !to; $('#sendto').textContent = to ? t('sendto', { m: '+91 ' + to }) : '';
  }
  function names() {
    $('#places').innerHTML = PLACES_TO_SELL.map(([n, k, u, tel]) => `<li><h3>${n}</h3><p>${t(k)}</p><span>${tel ? `<a class="btn ghost" href="tel:${tel}">${t('callfree')}</a>` : ''}<a class="btn ghost" href="${u}" target="_blank" rel="noopener noreferrer" aria-label="${n}: ${t('open')}">${t('open')}</a></span></li>`).join(''); draw();
  }
  form.addEventListener('input', e => { const k = e.target.name; if (k === 'want') { const v = +e.target.value.replace(/[^\d]/g, ''); me.want = v ? Math.min(v, 20000) : null; } else if (k === 'qty') { const v = +e.target.value.replace(/[^\d]/g, ''); if (v) setQty(Math.min(v, 5000)); } else me[k] = e.target.value; form.classList.remove('miss'); save(JSON.stringify({ name: me.name, village: me.village, mob: me.mob })); draw(); });
  form.addEventListener('change', draw); form.addEventListener('submit', e => e.preventDefault());
  const check = () => { if (ready()) return true; form.classList.add('miss'); toast(t('fill')); (!me.name.trim() ? f('name') : !me.village.trim() ? f('village') : f('mob')).focus(); return false; };
  $('#send').addEventListener('click', e => { if (!check()) return e.preventDefault(); e.currentTarget.href = `https://wa.me/${to ? '91' + to : ''}?text=${encodeURIComponent(message())}`; });
  $('#copymsg').addEventListener('click', async () => { if (!check()) return; try { await navigator.clipboard.writeText(message()); } catch { const a = document.createElement('textarea'); a.value = message(); document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } toast(t('copied')); });
  return { draw, names, worth: () => good() * want() };
}
