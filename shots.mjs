import {chromium} from 'playwright-core';
const [,,out,w='1440',h='900',lang='en',mode='',only='']=process.argv;
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']});
const p=await b.newPage({viewport:{width:+w,height:+h},hasTouch:+w<600,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))/FILE_NOT/.test(m.text())||errs.push(m.text().slice(0,900))});
await p.goto('file://'+process.cwd()+'/site/index.html?lang='+lang);await p.waitForTimeout(1200);
const m=await p.evaluate(()=>{const s=document.querySelector('#story'),V=innerHeight,run=s.offsetHeight-2*V;const o={hero:0,dive:innerHeight*.5};[.02,.2,.43,.68,.86,1].forEach(q=>o['q'+q]=s.offsetTop+q*run);for(const i of['check','call'])o[i]=document.getElementById(i).offsetTop+ (i==='store'?60:0);o.check2=o.check+700;o.closeMid=document.body.scrollHeight-V*1.45;o.close=document.body.scrollHeight;return o});
console.log('overflowX',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
for(const k in m){if(only&&!only.split(',').includes(k))continue;await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),m[k]);await p.waitForTimeout(950);await p.screenshot({path:`${out}-${k}.png`})}
console.log('errors',errs);await b.close();
