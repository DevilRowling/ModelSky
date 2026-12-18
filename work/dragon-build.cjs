const fs=require('fs'),get=f=>fs.readFileSync('work/'+f,'utf8').replace(/\r/g,'');
const out='outputs/ModelSky/';
let sky=get('sky-original.js');
function rep(a,b){if(!sky.includes(a))throw Error(a);sky=sky.replace(a,b)}
rep('function paint(){',get('dragon-part.js')+'\nfunction paint(){');
rep("ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';",`const dr=pack==='dragon',loc=dr&&key==='sol'?approach(w,h,t,key):null;
 ctx.clearRect(0,0,w,h);ctx.globalAlpha=1;ctx.globalCompositeOperation='lighter';`);
rep('const x=u*w,y=v*h,k=',`const speed=(.016+.147*z*z)*h;
 const x=dr?mod(u*w+t*speed,w):u*w,y=dr?mod(v*h+t*speed*.79,h):v*h,k=`);
rep('const pulse=.5+.5*sin(t*1.25);',`const pulse=.5+.5*sin(t*1.25);
 if(dr){
  const {sx,sy,R}=loc;
  glow(sx,sy,R*(2.2+pulse*.35),'#fc541c',.68);
  sun(sx,sy,R,t);
 }else{`);
rep('sun(X,Y,r,t);','sun(X,Y,r,t)}');
rep("}else if(key==='terra'){","}else if(key==='terra'){\n if(dr)paintValley(w,h,t);");
rep('u*(w+120)+t*(12+19*z)','u*(w+120)+t*(dr?h*(.12+.32*z):12+19*z)');
rep('moon(X,Y,r,t);','if(!dr)moon(X,Y,r,t);');
rep('function loop(now)', 'function loop(now)');
rep('\n}\nfunction loop(now)',"\n if(dr)dragonScene(w,h,t,key);\n}\nfunction loop(now)");
rep("s.value.endsWith('Luna')?15:", "pack==='sky'&&s.value.endsWith('Luna')?15:");
rep("function apply(k){\nif(k===current)return;",`let displayedPack=pack;
const originalMask=host.style.maskImage;
function apply(k){
if(k===current&&displayedPack===pack)return;`);
rep('current=k;host.hidden=',`displayedPack=pack;
host.dataset.pack=pack;
host.style.opacity=showcase?'1':pack==='dragon'?'.94':'.82';
host.style.maskImage=showcase?'none':pack==='dragon'?'linear-gradient(to right,#0008 0%,#0006 31%,#0005 52%,#000 73%)':originalMask;
layer.style.opacity=pack==='dragon'?'1':'.72';
current=k;host.hidden=`);
rep('{opacity:.82}',"{opacity:Number(host.style.opacity)}");
rep('if(!enabled||viewer)return;',`if(!enabled||viewer)return;
 if(showcase){apply(document.documentElement.dataset.scene||'Astra');return}`);
rep('#plain i{',`#dragon i{background:radial-gradient(ellipse at 56% 42%,#fdf4ff 3%,#a282c4 34%,#332d65 70%);overflow:hidden}#dragon i img{width:100%;display:block}#plain i{`);
rep('<button id="plain">','<button id="dragon"><i></i><span>龙吟<small>银白龙娘 · 五境</small></span></button>\n<button id="plain">');
rep("sky=ui.querySelector('#sky'),","sky=ui.querySelector('#sky'),dragon=ui.querySelector('#dragon'),");
rep("sky.setAttribute('aria-pressed',String(enabled));",`if(showcase){panel.hidden=true;return}
 dragon.setAttribute('aria-pressed',String(enabled&&pack==='dragon'));
 dragon.querySelector('small').textContent=enabled&&pack==='dragon'&&current?'银白龙娘 · '+themes[current.toLowerCase()][0]:'银白龙娘 · 五境';
 sky.setAttribute('aria-pressed',String(enabled&&pack==='sky'));`);
rep("textContent='自动联动'+(current?", "textContent='自动联动'+(pack==='sky'&&current?");
rep("art[name]=img;","art[name]=img;if(name==='aurora')dragon.querySelector('i').replaceChildren(img.cloneNode());");
rep('function positionPanel(){','function positionPanel(){if(showcase)return;');
const start=sky.indexOf('function choose(on)'),end=sky.indexOf("document.addEventListener('pointerdown'",start);
sky=sky.slice(0,start)+`function choose(on){
 enabled=on;
 if(on)pack=lastPack;
 try{localStorage.setItem('modelsky.pack.v1',on?pack:'plain');localStorage.setItem('modelsky.recentPack',lastPack)}catch{}
 if(on)detect();else apply('');
 refreshPanel();showMenu(false)
}
try{
 const choice=localStorage.getItem('modelsky.pack.v1');
 enabled=choice!=='plain';
 pack=lastPack=(choice==='dragon'||(choice==='plain'&&localStorage.getItem('modelsky.recentPack')==='dragon'))?'dragon':'sky';
}catch{}
if(showcase){enabled=true;pack=lastPack='dragon';window.addEventListener('scene',detect)}
open.onclick=()=>{refreshPanel();showMenu(menu.hidden)};
sky.onclick=()=>{lastPack='sky';choose(true)};
dragon.onclick=()=>{lastPack='dragon';choose(true)};
plain.onclick=()=>choose(false);
`+sky.slice(end);
rep('if(e.code===\'KeyK\')choose(!enabled);',"if(!showcase&&e.code==='KeyK')choose(!enabled);");
rep('layer.height=c.height;time=0;paint()',"layer.height=c.height;time=(pack==='dragon'&&paused)?5:0;paint()");
new Function(sky);
fs.writeFileSync(out+'sky.js',sky);
const loader=`const names=['astra','sol','terra','luna','aurora'];
async function loadArt(run){
 for(const key of names){
  const src='data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'dragon',key+'.png')).toString('base64');
  await run("document.getElementById('model-sky')?.dispatchEvent(new CustomEvent('modelsky-art',{detail:"+JSON.stringify({key,src})+"}))")
 }
}`;
let js=get('launch-original.cjs').replace('const sessions=',loader+'\nconst sessions=').replace("if(state==='load')console.log(await run(code));","if(state==='load'){console.log(await run(code));await loadArt(run)}");
fs.writeFileSync(out+'launch.cjs',js);
const data={};for(const k of ['astra','sol','terra','luna','aurora'])data[k]='data:image/png;base64,'+fs.readFileSync(out+'dragon/'+k+'.png').toString('base64');
const html=get('dragon-frame.html').replace('/*SCRIPT*/',()=>sky).replace('/*ART*/',()=>JSON.stringify(data));
fs.writeFileSync('outputs/龙吟.html',html);

