// market id: [district in Agmarknet, market name pattern, {name in each script}]
const n = (en, dv, gu, pa, bn, or, ta, te, kn, ml, ur) => ({ en, dv, gu, pa, bn, or, ta, te, kn, ml, ur });
export const PLACES = {
  lasalgaon: ['Nashik', /^(APMC )?Lasalgaon$/i, n('Lasalgaon', 'लासलगाव', 'લાસલગાંવ', 'ਲਾਸਲਗਾਂਵ', 'লাসলগাঁও', 'ଲାସଲଗାଁ', 'லாசல்காவ்', 'లాసల్‌గావ్', 'ಲಾಸಲಗಾಂವ್', 'ലാസൽഗാവ്', 'لاسل گاؤں')],
  pimpalgaon: ['Nashik', /Pimpalgaon Baswant$/i, n('Pimpalgaon', 'पिंपळगाव', 'પિંપળગાંવ', 'ਪਿੰਪਲਗਾਂਵ', 'পিম্পলগাঁও', 'ପିମ୍ପଲଗାଁ', 'பிம்பல்காவ்', 'పింపల్‌గావ్', 'ಪಿಂಪಳಗಾಂವ್', 'പിംപൽഗാവ്', 'پمپل گاؤں')],
  pune: ['Pune', /^(APMC )?Pune$/i, n('Pune', 'पुणे', 'પુણે', 'ਪੁਣੇ', 'পুনে', 'ପୁଣେ', 'புனே', 'పుణె', 'ಪುಣೆ', 'പുണെ', 'پونے')],
  solapur: ['Solapur', /^(APMC )?Solapur$/i, n('Solapur', 'सोलापूर', 'સોલાપુર', 'ਸੋਲਾਪੁਰ', 'সোলাপুর', 'ସୋଲାପୁର', 'சோலாப்பூர்', 'సోలాపూర్', 'ಸೊಲ್ಲಾಪುರ', 'സോലാപ്പൂർ', 'سولاپور')],
  mahuva: ['Bhavnagar', /Mahuva/i, n('Mahuva', 'महुवा', 'મહુવા', 'ਮਹੂਵਾ', 'মহুভা', 'ମହୁଭା', 'மஹுவா', 'మహువా', 'ಮಹುವಾ', 'മഹുവ', 'مہوا')],
  indore: ['Indore', /^Indore\(F&V\)/i, n('Indore', 'इंदौर', 'ઇન્દોર', 'ਇੰਦੌਰ', 'ইন্দোর', 'ଇନ୍ଦୋର', 'இந்தூர்', 'ఇండోర్', 'ಇಂದೋರ್', 'ഇൻഡോർ', 'اندور')],
  bengaluru: ['Bengaluru', /Bangalore|Bengaluru/i, n('Bengaluru', 'बेंगलुरु', 'બેંગલુરુ', 'ਬੈਂਗਲੁਰੂ', 'বেঙ্গালুরু', 'ବେଙ୍ଗାଲୁରୁ', 'பெங்களூரு', 'బెంగళూరు', 'ಬೆಂಗಳೂರು', 'ബെംഗളൂരു', 'بنگلورو')],
  kurnool: ['Kurnool', /^Kurnool APMC$/i, n('Kurnool', 'कुरनूल', 'કુર્નૂલ', 'ਕੁਰਨੂਲ', 'কুর্নুল', 'କର୍ନୁଲ', 'கர்னூல்', 'కర్నూలు', 'ಕರ್ನೂಲು', 'കുർണൂൽ', 'کرنول')],
  delhi: ['Delhi', /Azadpur/i, n('Delhi (Azadpur)', 'दिल्ली (आज़ादपुर)', 'દિલ્હી (આઝાદપુર)', 'ਦਿੱਲੀ (ਆਜ਼ਾਦਪੁਰ)', 'দিল্লি (আজাদপুর)', 'ଦିଲ୍ଲୀ (ଆଜାଦପୁର)', 'டெல்லி (ஆசாத்பூர்)', 'ఢిల్లీ (ఆజాద్‌పూర్)', 'ದೆಹಲಿ (ಆಜಾದ್‌ಪುರ)', 'ഡൽഹി (ആസാദ്പൂർ)', 'دہلی (آزاد پور)')],
};
const script = { hi: 'dv', mr: 'dv', ne: 'dv', kok: 'dv', mai: 'dv', as: 'bn' };
export const placeName = (id, lang) => PLACES[id][2][script[lang] || lang];
