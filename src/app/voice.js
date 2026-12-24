// Reads text aloud when the phone has a voice for the chosen language.
import { LANGS, t } from './text.js';
import { get, set } from './store.js';
import { toast } from './actions.js';
const synth = window.speechSynthesis; let voices = [];
const load = () => { voices = synth ? synth.getVoices() : []; }; load(); synth?.addEventListener?.('voiceschanged', load);
const RUPEES = { en: 'rupees', hi: 'रुपये', mr: 'रुपये', gu: 'રૂપિયા', pa: 'ਰੁਪਏ', bn: 'টাকা', as: 'টকা', or: 'ଟଙ୍କା', ta: 'ரூபாய்', te: 'రూపాయలు', kn: 'ರೂಪಾಯಿ', ml: 'രൂപ', ur: 'روپے', ne: 'रुपैयाँ', kok: 'रुपया', mai: 'टका' };
export const hush = () => { synth?.cancel(); if (get().talking) set({ talking: null }); };
export function speak(text, who) { // who = the button that asked; asking twice stops it
  const same = get().talking === who, { lang } = get(); hush(); if (same) return;
  let v; for (const c of LANGS[lang][2]) if ((v = voices.find(v => v.lang.replace('_', '-').toLowerCase().startsWith(c.toLowerCase())))) break; if (!v) return toast(t('novoice'));
  const u = new SpeechSynthesisUtterance(text.replace(/[\u2066\u2069]/g, '').replace(/₹\s?([\d,]+(?:\.\d+)?)/g, (_, n) => n.replace(/,/g, '') + ' ' + RUPEES[lang])); u.voice = v; u.lang = v.lang; u.rate = .88; set({ talking: who });
  u.onend = u.onerror = () => { if (get().talking === who) hush(); }; synth.speak(u);
}
const $ = s => document.querySelector(s), verdict = () => $('#verdict').textContent + '. ' + $('#need').textContent;
export const current = () => [...document.querySelectorAll('main>section')].reduce((b, s) => s.offsetParent !== null && s.getBoundingClientRect().top <= innerHeight * .55 ? s : b, $('.hero'));
export function readSection(s, who) {
  if (s.id === 'story') { const a = [...document.querySelectorAll('.beat')].find(x => +x.style.opacity > .5); if (a) return speak([...a.querySelectorAll('h2,p:not([hidden])')].map(x => x.textContent.trim()).join('. '), who); }
  const say = s.dataset.say; speak(say === '@verdict' ? `${t('take')} ${t('takeb')} ${verdict()}` : say.split(' ').map(k => t(k)).join(' '), who);
}
export const readAnswer = who => speak(verdict(), who), readPast = who => speak($('#paid').textContent, who);
