// The store a farmer can fix by scrolling or tapping. The film itself is drawn by the scroll engine.
import { engine } from './engine.js';
import { Head } from './parts.jsx';
import { get, useApp } from './store.js';
import { useT } from './text.js';
const FIX = ['floor', 'side', 'roof', 'heap'], HEAP = { garlic: 'heap3', potato: 'heap15' };
const Farm = () => <><div className="skyc" data-depth=".6" /><div className="world"><img className="far" src="img/store.webp" alt="" loading="lazy" decoding="async" /><canvas id="storec" width="1080" height="600" /><i className="heat" />
  <svg viewBox="0 0 1920 1200" role="img" aria-label="Store"><defs><filter id="soft" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="3" /></filter></defs>
    <g className="wind" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" filter="url(#soft)"><path className="ac" d="M-60 742C200 712 420 772 700 744S1000 722 1160 742" /><path className="ac" d="M-80 790C180 770 460 812 740 790S1020 776 1180 794" /><path className="ac" d="M-40 690C240 672 440 706 700 690S980 676 1140 696" /><path className="up" d="M60 980C200 975 260 960 290 880S320 720 400 655" /><path className="up" d="M260 1000C420 990 470 960 500 880S520 720 600 655" /><path className="up" d="M1040 960C900 965 760 960 730 880S740 720 800 650" /></g>
    <g fill="#0000" className="hot"><rect data-f="floor" x="110" y="850" width="800" height="100" /><rect data-f="side" x="130" y="630" width="760" height="110" /><rect data-f="heap" x="130" y="740" width="760" height="110" /><rect data-f="roof" x="0" y="440" width="990" height="190" /></g>
    <circle className="dial" pathLength="1" cx="505" cy="745" r="425" /><circle className="arc" id="arc" pathLength="1" cx="505" cy="745" r="425" transform="rotate(-90 505 745)" /></svg></div></>;
export function Store() {
  const t = useT(), { crop } = get(), step = useApp(s => s.fix), open = Math.max(0, Math.min(3, step)), done = FIX.slice(0, step + 1);
  return <section className="sheet store" id="store" data-say="fix floor floorb side sideb roof roofb heap heapb" hidden={crop === 'apple'}><div className="pin">
    <div className={['scene', ...done.map(f => 'f-' + f), 'f' + done.length].join(' ')} id="scene" onClick={e => { const g = e.target.closest('[data-f]'); if (g) engine.goFix(FIX.indexOf(g.dataset.f)); }}><Farm /></div>
    <div className="panel"><div className="head"><Head k="fix" /><p id="fixmsg">{t(step >= 3 ? 'good' : 'fixb')}</p></div>
      <div className="fixes" id="fixes">{FIX.map((f, i) => <button key={f} data-fix={f} className={i === open ? 'open' : ''} aria-expanded={i === open} aria-current={i <= step ? 'step' : undefined} onClick={() => engine.goFix(i)}><i className="tick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5 9-11" /></svg></i><b>{t(f)}</b><span className="txt"><span>{t(f === 'heap' && HEAP[crop] || f + 'b')}</span></span></button>)}</div></div>
  </div></section>;
}
