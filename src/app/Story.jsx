// The first screen, the scroll story, and the sell | wait split that opens onto a heap.
import { CROPS } from '../crops.js';
import { setLang } from './actions.js';
import { figures } from './engine.js';
import { Crops, Dash, Head, Listen } from './parts.jsx';
import { get } from './store.js';
import { LANGS, cropName, useT } from './text.js';
const codes = Object.keys(LANGS);
export function Hero() {
  const t = useT(), { lang, crop } = get();
  return <section className="hero" data-say="title sub">
    <div className="hero-copy"><Head as="h1" k="title" /><p className="lead">{t('sub')}</p><div className="acts"><a className="btn" href="#check">{t('cta')}</a><Listen id="hero" /></div></div>
    <div className="spot" id="spotHero" />
    <div className="ring" id="ring" role="group" aria-labelledby="pick">{codes.map((c, i) => { const a = i / codes.length * Math.PI * 2 - Math.PI / 2, name = cropName(crop, c); return <button key={c} data-code={c} lang={c} aria-pressed={c === lang} aria-label={`${name}, ${LANGS[c][0]}`} style={{ '--c': Math.cos(a).toFixed(3), '--s': Math.sin(a).toFixed(3), '--i': i }} onClick={() => setLang(c)}>{name}</button>; })}</div>
    <p className="pick" id="pick">{t('pick')}</p><Dash className="herodash" />
  </section>;
}
export function Story() {
  const t = useT(), { crop } = get(), F = figures(crop), apple = crop === 'apple', third = apple ? ['openh', 'openp'] : ['spr', 'sprb'];
  const Beat = (n, h, p, k) => <div className={'beat b' + n} key={n}><Head k={h} watch={false} /><p>{t(p)}</p><p className="fig" hidden={!F[n - 1]}><b>{F[n - 1]}%</b> <span>{t(k)}</span></p></div>;
  return <section className="story" id="story" data-say={`lose dry dryb rot rotb ${third.join(' ')} half src`}><div className="stage">
    <div className="gauge" aria-hidden="true"><i /><b id="gauge"><span>100%</span></b></div>{[0, 1, 2, 3, 4].map(i => <div className={'spot s' + i} key={i} />)}
    <div className="beat b0"><Head k="lose" watch={false} /></div>{Beat(1, 'dry', 'dryb', 'of6')}{Beat(2, 'rot', 'rotb', 'of6')}{Beat(3, ...third, crop === 'potato' ? 'sprof' : 'of6')}
    <div className="beat b4"><Head k="half" watch={false} /><p className="small"><a href={'project.html#ref-' + CROPS[crop].cite}>{t('src')}</a></p></div>
  </div></section>;
}
export function Split() {
  const t = useT(), { crop } = get(), c = CROPS[crop];
  return <section className="split" id="split" data-say="sub"><div className="splitstage">
    <p className="sr">{t('sell')} / {t('wait')}</p><div className="half hl" aria-hidden="true"><span>{t('sell')}</span></div><div className="half hr" aria-hidden="true"><span>{t('wait')}</span></div><i className="seam" />
    <div className="diamond" id="diamond" aria-hidden="true"><svg viewBox="-110 -110 220 220"><path className="df" d="M0-96 96 0 0 96-96 0Z" /><path className="dl" pathLength="1" d="M0-96 96 0 0 96-96 0Z" /><g className="dd"><circle cy="-96" r="4" /><circle cx="96" r="4" /><circle cy="96" r="4" /><circle cx="-96" r="4" /></g></svg><b>20</b></div>
    <p className="splitcap">{t('sub')}</p>
    <div className="heap" id="heap"><canvas id="heapc" aria-hidden="true" /><output className="heaplab" id="heaplab" /><div className="bar" id="bar"><p>{t(crop === 'apple' ? 'storedw' : 'stored')}</p><div className="track"><i /></div><ol dir="ltr">{Array.from({ length: c.days / c.unit + 1 | 0 }, (_, i) => <li key={i}>{i}</li>)}</ol></div></div>
  </div></section>;
}
export { Crops };
