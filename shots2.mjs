import {chromium} from 'playwright-core';
const [,,out,w='1440',h='900',lang='en',mode='']=process.argv;const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']});
const p=await b.newPage({viewport:{width:+w,height:+h},hasTouch:+w<600,reducedMotion:mode==='reduced'?'reduce':'no-preference'});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,500)));p.on('console',m=>{if(m.type()==='error'&&!/FILE_NOT/.test(m.text()))errs.push(m.text().slice(0,600))});
await p.goto('file://'+process.cwd()+'/site/index.html?lang='+lang);await p.waitForTimeout(1500);
const m=await p.evaluate(()=>{const V=innerHeight,g=i=>document.getElementById(i),s=g('split'),r=s.offsetHeight-2*V,k=g('store');const o={a0:0,a1:V*.55,a2:g('story').offsetTop+20};[.05,.14,.3,.38,.56,.61,.76,1].forEach((q,i)=>o['b'+i]=s.offsetTop+q*r);[0,.4,.98].forEach((q,i)=>o['c'+i]=k.offsetTop+q*(k.offsetHeight-V));return o});
for(const k in m){await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),m[k]);await p.waitForTimeout(900);await p.screenshot({path:`${out}-${k}.png`})}
console.log(w,lang,mode,'overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),errs);await b.close();
