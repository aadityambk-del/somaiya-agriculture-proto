// The whole decision, in one small file. No server, no price forecast.
// 1. Spoilage: each onion has a constant daily chance of going bad (exponential survival).
//    The farmer's sample updates a Gamma prior centred on the ICAR control trial.
// 2. Drying: weight falls in a straight line at the ICAR control rate.
// 3. Break-even price = today's price / share of today's sellable weight still left.
// Potato, garlic and apple use the same steps with their own trials (crops.js).
import { CROPS } from './crops.js';
export const ICAR = CROPS.onion;
const prior = c => -Math.log(1 - c.bad) / c.days;           // about 0.00195 per day for onion
const PRIOR_EVENTS = 1;                                     // weak: worth one bad onion

const gammaQ = (shape, z) => shape * Math.max(0, 1 - 1 / (9 * shape) + z / Math.sqrt(9 * shape)) ** 3; // Wilson-Hilferty

export function spoilRate({ bad, n, daysStored, crop = ICAR }) {
  const shape = PRIOR_EVENTS + bad;
  // onions already bad stop being "at risk" about halfway through, on average
  const exposure = PRIOR_EVENTS / prior(crop) + daysStored * (n - bad / 2);
  return { mid: shape / exposure, lo: gammaQ(shape, -1.28) / exposure, hi: gammaQ(shape, 1.28) / exposure }; // 80% range
}
export const left = (rate, d, crop = ICAR) => Math.exp(-rate * d) * (1 - crop.dry * d / crop.days);

export function decide({ bad, n, daysStored, price, quintals, wait, expected, crop = ICAR }) {
  const r = spoilRate({ bad, n, daysStored, crop });
  const good = quintals * (1 - bad / n);
  const need = price / left(r.mid, wait, crop), needLo = price / left(r.lo, wait, crop), needHi = price / left(r.hi, wait, crop);
  const now = good * price, later = good * left(r.mid, wait, crop) * expected;
  const verdict = wait === 0 ? 'close' : expected > needHi ? 'wait' : expected < needLo ? 'sell' : 'close';
  return { r, now, later, need, needLo, needHi, verdict, leftShare: left(r.mid, wait, crop) };
}
