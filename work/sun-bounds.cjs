const src=require('fs').readFileSync('work/dragon-part.js','utf8');
let x,y,max=0;
function pt(...a){for(let i=0;i<a.length;i+=2)max=Math.max(max,Math.hypot(x*a[i],y+x*a[i+1]))}
const ctx=new Proxy({moveTo:pt,lineTo:pt,bezierCurveTo:pt,createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
const {solarWing,vestments,approach}=new Function('ctx','sin','cos','PI','showcase','mix',src.slice(src.indexOf('function approach'),src.indexOf('// Draw the unmodified'))+src.slice(src.indexOf('function solarWing'),src.indexOf('function dragonScene'))+';return {solarWing,vestments,approach}')(ctx,Math.sin,Math.cos,Math.PI,false,(a,b,q)=>a+(b-a)*q);
for(let i=0;i<3600;i++){
 let t=i/30,p=approach(1600,1000,t,'sol');y=(p.y-p.sy)/p.R-.21*.963;x=.000898;solarWing(898,p.beat,1);
 y+=.21*.963;x=.642;for(let s of [1,-1])for(let f of [true,false])vestments(1,t,s,f);
}
console.log(max);if(!(max<.995))throw Error('outside')
