// The whole decision, in one small file. No server, no price forecast.
// 1. Spoilage: each onion has a constant daily chance of going bad (exponential survival).
//    The farmer's sample updates a Gamma prior centred on the ICAR control trial.
// 2. Drying: weight falls in a straight line at the ICAR control rate.
// 3. Break-even price = today's price / share of today's sellable weight still left.
export const ICAR = { days: 180, dry: 0.2215, bad: 0.0765 + 0.2196 };
const PRIOR_RATE = -Math.log(1 - ICAR.bad) / ICAR.days;   // about 0.00195 per day
const PRIOR_EVENTS = 1;                                     // weak: worth one bad onion

const gammaQ = (shape, z) => shape * Math.max(0, 1 - 1 / (9 * shape) + z / Math.sqrt(9 * shape)) ** 3; // Wilson-Hilferty

export function spoilRate({ bad, n, daysStored }) {
  const shape = PRIOR_EVENTS + bad;
  // onions already bad stop being "at risk" about halfway through, on average
  const exposure = PRIOR_EVENTS / PRIOR_RATE + daysStored * (n - bad / 2);
  return { mid: shape / exposure, lo: gammaQ(shape, -1.28) / exposure, hi: gammaQ(shape, 1.28) / exposure }; // 80% range
}
export const left = (rate, d) => Math.exp(-rate * d) * (1 - ICAR.dry * d / ICAR.days);

export function decide({ bad, n, daysStored, price, quintals, wait, expected }) {
  const r = spoilRate({ bad, n, daysStored });
  const good = quintals * (1 - bad / n);
  const need = price / left(r.mid, wait), needLo = price / left(r.lo, wait), needHi = price / left(r.hi, wait);
  const now = good * price, later = good * left(r.mid, wait) * expected;
  const verdict = wait === 0 ? 'close' : expected > needHi ? 'wait' : expected < needLo ? 'sell' : 'close';
  return { r, now, later, need, needLo, needHi, verdict, leftShare: left(r.mid, wait) };
}
