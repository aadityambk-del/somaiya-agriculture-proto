// Official monthly prices for each crop, and month names in 16 languages.
import ONION from './market.json';
import MORE from './market-crops.json';
export const marketsOf = crop => crop === 'onion' ? ONION.markets : MORE.crops[crop];
export const latest = (id, crop) => { const s = marketsOf(crop)[id]; let i = s.p.length - 1; while (!s.p[i]) i--; return { price: s.p[i], y: s.y0 + (i / 12 | 0), m: i % 12 }; };
const LOC = { kok: 'mr-IN', mai: 'hi-IN' };
// browsers have no month names for these four
const OWN = {
  pa: 'ਜਨਵਰੀ ਫ਼ਰਵਰੀ ਮਾਰਚ ਅਪ੍ਰੈਲ ਮਈ ਜੂਨ ਜੁਲਾਈ ਅਗਸਤ ਸਤੰਬਰ ਅਕਤੂਬਰ ਨਵੰਬਰ ਦਸੰਬਰ', ne: 'जनवरी फेब्रुअरी मार्च अप्रिल मे जुन जुलाई अगस्ट सेप्टेम्बर अक्टोबर नोभेम्बर डिसेम्बर',
  or: 'ଜାନୁଆରୀ ଫେବୃଆରୀ ମାର୍ଚ୍ଚ ଅପ୍ରେଲ ମଇ ଜୁନ ଜୁଲାଇ ଅଗଷ୍ଟ ସେପ୍ଟେମ୍ବର ଅକ୍ଟୋବର ନଭେମ୍ବର ଡିସେମ୍ବର', as: 'জানুৱাৰী ফেব্ৰুৱাৰী মাৰ্চ এপ্ৰিল মে\' জুন জুলাই আগষ্ট ছেপ্টেম্বৰ অক্টোবৰ নৱেম্বৰ ডিচেম্বৰ' };
export const monthName = (lang, m, style = 'long') => OWN[lang] ? OWN[lang].split(' ')[m] : new Intl.DateTimeFormat((LOC[lang] || lang + '-IN') + '-u-nu-latn-ca-gregory', { month: style }).format(new Date(2024, m, 15));
