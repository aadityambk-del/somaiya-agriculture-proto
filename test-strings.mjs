import {KEYS,COUNTS,S} from './src/strings.js';
let bad=0;const ph=s=>(s.match(/\{\w\}/g)||[]).sort().join();
for(const l in S){if(COUNTS[l]!==KEYS.length){bad++;console.log('COUNT',l,COUNTS[l],'want',KEYS.length)}
 for(const k of KEYS)if(!S[l][k]||ph(S[l][k])!==ph(S.en[k])){bad++;console.log('MISMATCH',l,k,S[l][k])}}
const {C,CKEYS,CCOUNT}=await import('./src/crop-strings.js');for(const l in S){if(CCOUNT[l]!==CKEYS.length){bad++;console.log('CROP COUNT',l,CCOUNT[l],'want',CKEYS.length)}for(const k of CKEYS)if(!C[l]?.[k]||ph(C[l][k])!==ph(C.en[k])){bad++;console.log('CROP MISMATCH',l,k,C[l]?.[k])}}
console.log(bad?'FAIL':'ok',Object.keys(S).length,'languages x',KEYS.length);process.exit(bad?1:0);
