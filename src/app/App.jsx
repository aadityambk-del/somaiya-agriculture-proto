import { useEffect } from 'react';
import { setLang } from './actions.js';
import { Check } from './Check.jsx';
import { start } from './engine.js';
import { Crops, Dash, Dialog, Head, Listen, Tiles } from './parts.jsx';
import { Past } from './Past.jsx';
import { Phone } from './Phone.jsx';
import { Sell } from './Sell.jsx';
import { get, set, useApp } from './store.js';
import { Store } from './Store.jsx';
import { Hero, Split, Story } from './Story.jsx';
import { LANGS, useT } from './text.js';
const openMenu = () => set({ menu: true }), openLangs = () => set({ langs: true });
const Header = () => { const t = useT(); return <header className="top"><a className="brand" href="#top">{["hi", "mr", "ne", "kok", "mai"].includes(get().lang) ? 'सही समय' : 'Sahi Samay'}</a><nav><a className="plain" href="project.html">{t('proj')}</a><button className="langbtn menubtn" data-menu="" aria-haspopup="dialog" onClick={openMenu}><Tiles /><span>{t('menu')}</span></button>
  <button className="langbtn" id="langbtn" aria-haspopup="dialog" onClick={openLangs}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></svg><span id="langname">{LANGS[get().lang][0]}</span></button></nav></header>; };
const Close = () => { const t = useT(); return <section className="close" id="close" data-say="end endb">{DECO[get().crop] && ['l', 'r'].map(s => <img key={s} className={`deco ${s} d-${DECO[get().crop]}`} src={`img/${DECO[get().crop]}.webp`} alt="" loading="lazy" />)}<div className="spot" id="spotClose" /><div className="closecopy"><Head k="end" /><p>{t('endb')}</p><a className="btn" href="#check">{t('cta')}</a></div><footer><a href="project.html">{t('proj')}</a><a href="government.html">{t('gov')}</a><a href="admin.html">{t('adm')}</a><button className="link" data-lang="" onClick={openLangs}>{t('language')}</button></footer></section>; };
const Toast = () => { const m = useApp(s => s.toast); return <div className={'toast' + (m ? ' show' : '')} id="toast" role="status">{m}</div>; };
const MenuFab = () => { const t = useT(), hide = useApp(s => s.menuHide); return <button className={'fab menufab' + (hide ? ' hide' : '')} id="menufab" data-menu="" aria-haspopup="dialog" onClick={openMenu}><Tiles /><span>{t('menu')}</span></button>; };
// pictures of the place each crop grows in. The scroll engine moves them; hidden ones are never downloaded
const PLACE = { branch: ['apple'], branch1: ['apple'], plant: ['potato'], mound: ['potato', 'garlic'], gleaf: ['garlic'], gdry: ['garlic'] }, FILE = { gleaf: 'garlic-leaves', gdry: 'garlic-dry' };
const Wild = ({ ids, crop, front }) => <div className={'wilds' + (front ? ' front' : '')} aria-hidden="true">{ids.map(k => <img key={k} id={'o-' + k} className="wild" src={PLACE[k].includes(crop) ? `img/${FILE[k] || k}.webp` : undefined} alt="" hidden={!PLACE[k].includes(crop)} />)}</div>;
const DECO = { apple: 'branch', garlic: 'braid', potato: 'sack' };
export function App() {
  const t = useT(), { lang, crop } = get(); useEffect(start, []);
  return <>
    <a className="skip" href="#check">{t('cta')}</a>
    <div className="sky" id="o-sky" aria-hidden="true" />
    <div className="earth" id="earth" aria-hidden="true"><i className="g0" /><div className="soil" /></div><div className="behind" aria-hidden="true"><span /><span /><span /></div>
    <Wild ids={['branch', 'plant', 'gleaf', 'gdry']} crop={crop} />
    <canvas id="onion" aria-hidden="true" hidden={crop !== 'onion'} /><canvas id="cropc" width="720" height="720" aria-hidden="true" hidden={crop === 'onion'} /><canvas id="bits" aria-hidden="true" hidden={crop === 'onion'} />
    <Wild ids={['branch1', 'mound']} crop={crop} front />
    <div className="turf" id="turf" aria-hidden="true"><i className="g1" /><i className="g2" /></div>
    <Header />
    <main id="top"><Crops className="herocrops" /><Hero /><Story /><Split /><Check /><Past /><Store /><Sell /><Phone /><Close /></main>
    <a className="trail btn" id="trail" href="#check" tabIndex="-1" aria-hidden="true">{t('cta')}</a><Listen id="fab" className="fab" /><MenuFab />
    <Dialog name="menu" id="menu" labelledby="menuh"><h2 id="menuh">{t('menu')}</h2><Crops /><Dash /></Dialog>
    <Toast />
    <Dialog name="langs" id="langs" labelledby="langh"><h2 id="langh">{t('language')}</h2><div className="langgrid" id="langgrid">{Object.keys(LANGS).map(c => <button key={c} data-code={c} lang={c} aria-pressed={c === lang} onClick={() => { set({ langs: false }); setLang(c); }}><b>{LANGS[c][0]}</b><span>{LANGS[c][1]}</span></button>)}</div></Dialog>
  </>;
}
