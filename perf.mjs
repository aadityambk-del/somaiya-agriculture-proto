// wheels through the whole page and reports frame times
import {chromium} from 'playwright-core';const [,,w='1440',h='900',thr='1']=process.argv;
const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']});const p=await b.newPage({viewport:{width:+w,height:+h}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('file://'+process.cwd()+'/site/index.html'+(process.argv[5]?'?crop='+process.argv[5]:''));await p.waitForTimeout(1200);if(+thr>1){const c=await p.context().newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:+thr})}
await p.evaluate(()=>{window.F=[];let l=performance.now();(function f(n){F.push([n-l,scrollY]);l=n;requestAnimationFrame(f)})(l)});await p.mouse.move(+w/2,+h/2);
const T=await p.evaluate(()=>document.body.scrollHeight);for(let y=0;y<T+800;y+=240){await p.mouse.wheel(0,240);await p.waitForTimeout(28)}await p.waitForTimeout(900);
console.log(w,'cpu/'+thr,await p.evaluate(()=>{const f=F.slice(5).map(x=>x[0]).sort((a,b)=>a-b),q=x=>+f[Math.floor(f.length*x)].toFixed(1);return{frames:f.length,median:q(.5),p95:q(.95),p99:q(.99),worst:q(.9999),slowAt:F.slice(5).filter(x=>x[0]>34).slice(0,8).map(x=>Math.round(x[1]/innerHeight*10)/10+'vh:'+Math.round(x[0]))}}),er);await b.close();
