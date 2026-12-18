(()=>{if(document.getElementById("model-sky"))return;
const host=document.createElement('div');host.id='model-sky';host.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483646;overflow:hidden;mix-blend-mode:screen;opacity:.82;mask-image:linear-gradient(to right,#000 15%,#0009 33%,#0009 63%,#000 78%)';
const root=host.attachShadow({mode:'closed'});
root.innerHTML='<style>canvas{position:absolute;inset:0;opacity:.72}select,button,h1,section,span{display:none}</style><canvas></canvas><select><option>GPT-Astra<option>GPT-Sol<option>GPT-Terra<option>GPT-Luna<option>GPT-Aurora</select><h1></h1><section></section><span id="label"></span>';
host.hidden=true;document.body.prepend(host);
let sceneWidth=innerWidth;

const button=document.createElement('button');

const themes={aurora:['极光','#041226','#94ffe2','#16537b'],astra:['群星','#080f27','#bcd7ff','#6850c8'],sol:['太阳','#27100c','#ffda90','#ec6020'],terra:['大地','#082421','#bfe8b2','#409982'],luna:['月夜','#15162b','#e1dcff','#848cc7']},s=root.querySelector('select'),c=root.querySelector('canvas'),g=c.getContext('2d');
function draw(){let name=s.value.split('-').pop(),[title,b,a,d]=themes[name.toLowerCase()],w=c.width=Math.max(1,sceneWidth),h=c.height=innerHeight,x=w*.77,y=h*.39,r=Math.min(w,h)*.15;
host.style.cssText+=';'+'--bg:'+b+';--a:'+a;root.querySelector('h1').textContent=name;root.querySelector('#label').textContent=title;
function dot(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
let seed=13,R=()=> (seed=seed*16807%2147483647)/2147483647;
for(let j=0;j<8;j++){let X=x+(j-4)*r*.6,Y=y-(j-4)*r*.35,k=g.createRadialGradient(X,Y,0,X,Y,3*r);k.addColorStop(0,d+'39');k.addColorStop(1,d+'00');dot(X,Y,3*r,k)}
for(let j=0;j<(name=='Astra'?450:name=='Aurora'?38:120);j++){let X=R()*w,Y=R()*h,t=R()**6*1.6+.25;g.globalAlpha=R();dot(X,Y,t,a);if(t>1.8){g.fillRect(X-5,Y,10,1);g.fillRect(X,Y-5,1,10)}}g.globalAlpha=1;
if(name=='Terra'){for(let j=0;j<4;j++){g.fillStyle=['#528f80','#306e60','#205148','#103731'][j];g.beginPath();g.moveTo(0,h);for(let i=0;i<=w;i++)g.lineTo(i,h*(.6+j*.09+.07*Math.sin(i/109+j)+.012*Math.sin(i/21)));g.lineTo(w,h);g.fill()}}
}
s.onchange=draw;draw()


const layer=document.createElement('canvas'),ctx=layer.getContext('2d'),toggle=document.createElement('button');
c.after(layer);button.after(toggle);toggle.id='motion';
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,last=0,id=0;
const {sin,cos,PI}=Math;
let seed2=713;
const rand=()=> (seed2=seed2*16807%2147483647)/2147483647;
const points=Array.from({length:520},()=>[rand(),rand(),rand(),rand()*6.28]);
function glow(x,y,r,color,alpha){
 const v=ctx.createRadialGradient(x,y,0,x,y,r);
 v.addColorStop(0,color);v.addColorStop(1,color+'00');
 ctx.globalAlpha=alpha;ctx.fillStyle=v;ctx.fillRect(x-r,y-r,r*2,r*2)
}
const plasma=document.createElement('canvas'),pc=plasma.getContext('2d');
const N=320;plasma.width=plasma.height=N;
const pixels=pc.createImageData(N,N),data=pixels.data,field=[];
for(let j=0;j<N*N;j++){
 const x=(j%N-160)/108,y=(Math.floor(j/N)-160)/108,rho=Math.hypot(x,y);
 if(rho<1.46)field.push([j*4,x,y,rho,Math.atan2(y,x)])
}
function sun(x,y,r,t){
 for(const [i,u,v,d,p] of field){
 const z=t*2.1,flow=sin(6*p-z)+.55*sin(13*p+z*.7)+.27*sin(27*p-z*1.4);
 const f=p+.054*flow+(d-1)*.36*sin(5*p-z);
 const fire=.5+.22*sin(17*f-z+sin(9*f+z))+.15*sin(39*f+z*1.7)+.09*sin(76*f-z*2)+.04*sin(137*f+z*3);
 const edge=1+.38*fire**2+.025*sin(8*p-z);
 let k,alpha=1;
 if(d<1){
 k=.995-.24*d*d-.075*d**8
 }else{
 const h=(d-1)/(edge-.94);
 k=.7-.61*h+.1*sin(50*d-z*3+flow);
 alpha=Math.max(0,Math.min(1,(1-h)*1.6))
 }
 data[i]=185+160*k;data[i+1]=Math.max(0,340*k-58);data[i+2]=Math.max(0,430*k-303);data[i+3]=255*alpha
 }
 pc.putImageData(pixels,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 const size=N*r/108;ctx.drawImage(plasma,x-size/2,y-size/2,size,size);ctx.globalCompositeOperation='lighter'
}
const lunar=document.createElement('canvas'),lc=lunar.getContext('2d');
lunar.width=lunar.height=N;
const lunarFrame=lc.createImageData(N,N),surface=[];
for(let j=0;j<N*N;j++){
 const u=(j%N-159.5)/159.5,v=(Math.floor(j/N)-159.5)/159.5,q=u*u+v*v;
 if(q<=1)surface.push([j*4,u,Math.sqrt(1-q)])
}
function moon(x,y,r,t){
 const theta=2*PI*(t/18+.125),sx=sin(theta),sz=-cos(theta),lit=(1+sz)/2;
 glow(x,y,r*(1.9+lit),'#a6bfff',.14+.42*lit);
 const pixels=lunarFrame.data;
 for(const [i,u,z] of surface){
 const dot=u*sx+z*sz;
 const a=Math.max(0,Math.min(1,.5+dot*8));
 const k=a*a*(3-2*a)*(.72+.28*Math.sqrt(Math.max(0,dot)))*(.8+.2*z);
 pixels[i]=36+219*k;pixels[i+1]=41+212*k;pixels[i+2]=66+188*k;pixels[i+3]=255
 }
 lc.putImageData(lunarFrame,0,0);
 ctx.save();ctx.translate(x,y);ctx.rotate(-.18);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 ctx.beginPath();ctx.arc(0,0,r,0,2*PI);ctx.clip();ctx.drawImage(lunar,-r,-r,2*r,2*r);
 for(const [u,v,z,p] of points.slice(0,140)){
 const radius=r*(.009+.12*z**5);ctx.fillStyle='#55567e';ctx.globalAlpha=.035+.07*z;
 ctx.beginPath();ctx.ellipse((u*2-1)*r,(v*2-1)*r,radius,radius*.82,p,0,2*PI);ctx.fill()
 }
 ctx.restore()
}
/* A slowly folding curtain of light. Reuse the ray textures between frames. */
const auroraRays=[];
function makeRay(colors){
 const ray=document.createElement('canvas');ray.width=4;ray.height=256;
 const p=ray.getContext('2d'),fade=p.createLinearGradient(0,0,0,256);
 for(const [at,color] of colors)fade.addColorStop(at,color);
 p.fillStyle=fade;p.fillRect(0,0,4,256);return ray
}
function polarSky(w,h,t){
 if(!auroraRays.length)auroraRays.push(
  makeRay([[0,'#8953ed00'],[.26,'#9a62fc32'],[.58,'#6a77f880'],[.76,'#4dd4fbab'],[.815,'#6ceafa82'],[.9,'#3fa6ff16'],[1,'#5166cc00']]),
  makeRay([[0,'#5783ff00'],[.28,'#517fff24'],[.56,'#20dabe64'],[.75,'#35f3ad9a'],[.807,'#6bffc8ca'],[.832,'#25e5a967'],[.87,'#05cf9829'],[1,'#20ac9600']])
 );
 ctx.save();
 glow(w*(.76+.06*sin(.14*t)),h*.31,h*.57,'#005372',.55);
 glow(w*.20,h*.19,h*.46,'#26369b',.44);
 const n=Math.min(1180,Math.ceil(w*.8)),step=w/n;
 for(let j=0;j<2;j++){
  const phase=.16*t+j*2.8;
  for(let i=-45;i<n+45;i++){
   const u=i/n,q=u*7.4+phase*.58+.5*sin(10*u-phase);
   const fold=sin(q*2.4+.76*cos(q*1.7-.7*phase));
   const arc=(j?.39:.29)+.134*cos(5.4*u+phase*.49+j)+.056*sin(q)+.032*fold+.014*cos(4*q+phase);
   const height=h*(.48+.12*sin(q*1.66-phase)+.09*fold);
   const intensity=.65+.16*cos(3*q-.45*phase)+.13*fold;
   const strands=.79+.1*sin(162*u+phase*3+2*fold)+.064*cos(394*u+4*fold-.53*t)+.053*sin(769*u+phase);
   const lean=.24*(u-.5)+.074*sin(5*u+phase*.6);
   const edge=h*arc;
   ctx.setTransform(1,0,lean,1,i*step,edge);
   ctx.globalAlpha=Math.max(.03,Math.min(1,intensity*strands*(j?1:.83)));
   ctx.drawImage(auroraRays[j],-step*.1,-.807*height,step*1.24,height)
  }
 }
 ctx.restore();
 for(const [u,v,z,p] of points.slice(0,105)){
  ctx.globalAlpha=.21+.12*sin(.8*t+p);
  ctx.fillStyle='#c8fff7';ctx.beginPath();ctx.arc(u*w,v*h,z+.28,0,PI*2);ctx.fill()
 }
 ctx.globalAlpha=1
}

function paint(){
 if(sceneWidth<2||layer.height<2)return;
 const w=layer.width,h=layer.height,t=time,X=w*.77,Y=h*.39,r=Math.min(w,h)*.15,key=s.value.split('-').pop().toLowerCase(),a=themes[key][2];
 ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
 if(key==='aurora'){polarSky(w,h,t)}else if(key==='astra'){
 for(const [u,v,z,p] of points){
 const x=u*w,y=v*h,k=(.5+.5*sin(t*(1+z*1.6)+p))**2,q=.55+z*z*1.45+k*.7;
 if(z>.86)glow(x,y,q*5,a,.38*k);
 ctx.fillStyle=z>.7?'#fffafa':a;ctx.globalAlpha=.13+.86*k;ctx.beginPath();ctx.arc(x,y,q*.68,0,7);ctx.fill();
 if(z>.94){ctx.globalAlpha=k*.78;ctx.fillRect(x-.5,y-q*3,1,q*6);ctx.fillRect(x-q*2,y-.5,q*4,1)}
 }
 const f=(t+6)%9;
 if(f<1.6){const x=w*(.94-.31*f),y=h*.045+w*.115*f;
 const tail=ctx.createLinearGradient(x,y,x+125,y-46);tail.addColorStop(0,'white');tail.addColorStop(1,'#abcaff00');ctx.strokeStyle=tail;ctx.globalAlpha=sin(PI*f/1.6);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+125,y-46);ctx.stroke()}
 }else if(key==='sol'){
 const pulse=.5+.5*sin(t*1.25);
 glow(X,Y,r*(2.6+pulse*.65),'#ff8625',.34+.24*pulse);
 sun(X,Y,r,t);
 for(const [u,v,z,p] of points.slice(0,75))glow(u*w+15*sin(t+p),h*(1-(v+t*(.018+.024*z))%1),2+z*4,a,.35+.3*sin(p+t))
 }else if(key==='terra'){
 for(const [u,v,z,p] of points.slice(0,44)){
 const x=(u*(w+120)+t*(12+19*z))%(w+120)-60,y=h*(.24+v*.74)+22*sin(.7*t+p);
 ctx.save();ctx.translate(x,y);ctx.rotate(.7*sin(p+t)+p);ctx.scale(.4+.6*Math.abs(cos(p+t*.8)),1);ctx.globalAlpha=.22+.28*z;ctx.fillStyle=z>.5?'#87c575':'#ead481';ctx.beginPath();ctx.moveTo(-9,0);ctx.quadraticCurveTo(1,-8,9,0);ctx.quadraticCurveTo(-1,8,-9,0);ctx.fill();ctx.restore()
 }
 }else{
 moon(X,Y,r,t);
 for(let j=0;j<6;j++){
 const x=((j*.37+t*(.009+j*.001))%1)*w*1.8-w*.4;
 ctx.save();ctx.translate(x,h*(.3+j*.068)+8*sin(t*.27+j));ctx.scale(1,.095);
 glow(0,0,w*.31,'#b8bbff',.16);ctx.restore()
 }
 }
}
function loop(now){if(now-last>=(s.value.endsWith('Luna')?15:s.value.endsWith('Aurora')?40:33)){time+=Math.min(.08,(now-last)/1000);last=now;paint()}id=requestAnimationFrame(loop)}
function resume(){cancelAnimationFrame(id);toggle.textContent=paused?'播放动效':'暂停动效';if(!host.hidden&&!paused&&!document.hidden){last=performance.now();id=requestAnimationFrame(loop)}}
function resetScene(){draw();layer.width=c.width;layer.height=c.height;time=0;paint()}
toggle.onclick=()=>{paused=!paused;resume()};
document.addEventListener('visibilitychange',resume);s.onchange=resetScene;resetScene();resume()

function change(key){
s.value='GPT-'+key;resetScene();
const [,bg,accent]=themes[key.toLowerCase()];
host.style.background=bg;
}
let current='',enabled=true,previous=null,missingSince=0;
function snapshot(){
 const frame=document.createElement('canvas');
 frame.width=c.width;frame.height=c.height;
 frame.style.cssText='inset:0;width:100%;height:100%;opacity:1';
 const pen=frame.getContext('2d');
 pen.fillStyle=themes[current.toLowerCase()][1];pen.fillRect(0,0,c.width,c.height);
 for(const item of [c,layer,previous]){
 if(!item)continue;
 pen.globalAlpha=Number(getComputedStyle(item).opacity);
 pen.drawImage(item,0,0,c.width,c.height)
 }
 return frame
}
function apply(k){
if(k===current)return;
const smooth=k&&!paused&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
const frame=smooth&&current?snapshot():null;
previous?.remove();previous=null;
host.getAnimations().forEach(a=>a.cancel());
current=k;host.hidden=!k;host.dataset.theme=k;refreshPanel();
if(k)change(k);
if(frame){
 previous=frame;root.append(frame);
 const fade=frame.animate([{opacity:1},{opacity:0}],{duration:950,easing:'cubic-bezier(.37,0,.23,1)'});
 fade.onfinish=()=>{frame.remove();if(previous===frame)previous=null}
}else if(smooth)host.animate([{opacity:0},{opacity:.82}],{duration:550,easing:'ease-out'});
resume()
}
function visible(el){
 return el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden'
}
function isChat(){
 for(const el of document.querySelectorAll('form[data-chatgpt-composer],[placeholder*="询问 ChatGPT"],[data-placeholder*="询问 ChatGPT"],[placeholder*="Ask ChatGPT"],[data-placeholder*="Ask ChatGPT"]')){
  if(visible(el)&&!el.closest('aside,[role=dialog]'))return true
 }
 for(const el of document.querySelectorAll('[role=tab][aria-selected=true],button[aria-pressed=true],button[data-state=active]')){
  if(!visible(el)||el.closest('article,aside,[role=dialog]'))continue;
  if(/^(聊天|Chat)$/i.test(el.innerText.trim()))return true;
  if(/^(工作|Work)$/i.test(el.innerText.trim()))return false
 }
 return !!document.querySelector('[data-chatgpt-conversation-turn]')&&!document.querySelector('form[data-thread-find-composer]:not([data-chatgpt-composer])')
}
const picker='[data-composer-navigation-target="reasoning"],[data-composer-model-picker],button[data-testid*="model"],button[aria-label*="模型"],button[aria-label*="model" i],button[data-selected-reasoning-effort]';
const excluded='article,aside,nav,[role=dialog],[role=menu],[role=listbox],[data-chatgpt-conversation-turn],[contenteditable=true]';
function fromModel(value,explicit=false){
 // Never infer a codename from a version number or the reasoning setting.
 const raw=String(value||'').trim();
 if(raw.length>140)return '';
 const m=raw.match(/(?:^|[^a-z0-9])gpt[\s_‐‑–—-]*\d+(?:\.\d+)*[\s_‐‑–—-]+(astra|sol|terra|luna)(?![a-z0-9])/i)
     ||explicit&&raw.match(/^(?:\d+(?:\.\d+)*[\s_-]+)?(astra|sol|terra|luna)(?:-wm)?$/i);
 return m?m[1][0].toUpperCase()+m[1].slice(1).toLowerCase():''
}
function readPicker(el){
 const label=el.matches('[data-model-selection-label]')?el:el.querySelector('[data-model-selection-label]');
 const slug=fromModel(label?.getAttribute('data-model-selection-label'),true);
 if(slug)return slug;
 for(const text of [el.getAttribute('aria-label'),el.title,el.innerText]){
  const name=fromModel(text);
  if(name)return name
 }
 return ''
}
function selectedModel(chat){
 for(const el of document.querySelectorAll(picker)){
  if(el.closest(excluded)||!visible(el))continue;
  const theme=readPicker(el);
  if(theme)return theme
 }
 for(const el of document.querySelectorAll('button[aria-haspopup],[role="combobox"],[data-model-selection-label]')){
  if(el.closest(excluded)||!visible(el))continue;
  if(chat&&!el.closest('form[data-chatgpt-composer],[data-composer-model-picker],[data-composer-input-layout]'))continue;
  const theme=readPicker(el);
  if(theme)return theme
 }
 // Only the checked row is a selection. Ignore hover, list order and disabled alternatives.
 for(const row of document.querySelectorAll('[data-model-picker-list] [role=menuitemradio][aria-checked=true],[role=menuitemradio][data-model-selected=true]')){
  if(!visible(row)||row.matches('[aria-checked=false]')||row.closest('aside,article'))continue;
  const theme=readPicker(row);
  if(theme)return theme
 }
 return ''
}

// Move only our canvas host. The client owns the viewer, its focus and its controls.
const viewerSelector='[data-image-preview-toolbar],[data-image-viewer-canvas],[data-image-preview-navigation],[class*="imageOverlay-"],[data-testid="image-viewer"],[data-testid="image-lightbox"],[role=dialog] img,dialog[open] img,[aria-modal=true] canvas';
const topZ=host.style.zIndex;
let viewer=null;
function findViewer(){
 const overlays=document.querySelectorAll('.codex-dialog-overlay[class*="imageOverlay-"]');
 for(const overlay of overlays)if(visible(overlay))return overlay;
 let fallback=null;
 for(const mark of document.querySelectorAll(viewerSelector)){
  let node=mark, candidate=null;
  if(mark.closest('[hidden],dialog:not([open])'))continue;
  while(node&&node!==document.body&&!node.matches('#root,#app')){
   const css=getComputedStyle(node);
   if(css.display==='none'){candidate=null;break}
   const modal=node.matches('dialog[open],[role=dialog],[aria-modal=true],[data-testid="image-viewer"],[data-testid="image-lightbox"]');
   if(modal||css.position==='fixed'||(css.position==='absolute'&&css.zIndex!=='auto')){
    const r=node.getBoundingClientRect();
    if(r.width>innerWidth*.52&&r.height>innerHeight*.52&&r.right>0&&r.bottom>0&&
       !node.querySelector('form[data-thread-find-composer],form[data-chatgpt-composer]')){
      candidate=node
    }
   }
   node=node.parentElement
  }
  if(candidate&&visible(candidate)){
   if(candidate.matches('[class*="imageOverlay-"]'))fallback=candidate;
   else return candidate
  }
 }
 return fallback
}
function syncLayers(){
 const front=findViewer();
 if(front){
  // Keep the native stacking order of the dialog, backdrop and pop-up menus.
  // Use the same stacking level, placing the theme immediately before the viewer.
  const z=getComputedStyle(front).zIndex;
  const level=z==='auto'?'0':z;
  if(host.style.zIndex!==level)host.style.zIndex=level;
  if(host.nextSibling!==front)front.parentNode.insertBefore(host,front);
 }else if(viewer||!host.isConnected){
  host.style.zIndex=topZ;
  document.body.prepend(host)
 }
 if(viewer!==front){viewer=front;refreshPanel()}
}
// Keep both canvases, the theme background and any crossfade inside the chat column.
// Only measure shell elements. Never read the page loaded inside a preview.
const standalone=document.documentElement.hasAttribute('data-silverwing-preview');
const sidePane='aside[data-app-shell-focus-area="right-panel"]';
const previewMark='[data-app-shell-tab-panel-controller="right"],[data-browser-sidebar-address-input],[data-browser-sidebar-open-external],[data-browser-toolbar-overflow],[data-mcp-app-side-panel-frame-container]';
const workspaceMark=sidePane+','+previewMark;
let watchedPane=null,chatLeft=0;
const paneObserver=new ResizeObserver(syncWorkspace);
function previewPane(){
 for(const el of document.querySelectorAll(workspaceMark)){
  if(el.closest('[hidden],[aria-hidden="true"]')||!visible(el))continue;
  let pane=el.closest(sidePane);
  if(!pane){
   // The tab host or toolbar can also be mounted outside the workspace aside.
   for(let p=el;p&&p!==document.body&&!p.matches('#root,#app,[data-app-shell-main-pane]');p=p.parentElement){
    const r=p.getBoundingClientRect();
    if(r.height<innerHeight*.4||r.width<100)continue;
    if(p.querySelector('form[data-thread-find-composer],form[data-chatgpt-composer]'))break;
    if(pane&&r.left<pane.getBoundingClientRect().left-24)break;
    pane=p
   }
  }
  if(!pane)continue;
  const r=pane.getBoundingClientRect();
  if(r.height>0&&r.right>0&&r.left<innerWidth&&r.width>0)return pane
 }
 return document.querySelector(sidePane)
}
function syncWorkspace(){
 const pane=standalone?null:previewPane();
 if(pane!==watchedPane){
  paneObserver.disconnect();watchedPane=pane;
  if(pane)paneObserver.observe(pane)
 }
 let left=0,right=innerWidth;
 if(pane&&!pane.closest('[hidden],[aria-hidden="true"]')&&visible(pane)){
  const r=pane.getBoundingClientRect();
  if(r.width>0&&r.height>0&&r.left<innerWidth&&r.right>0){
   const main=document.querySelector('[data-app-shell-main-pane]')?.getBoundingClientRect();
   if(main&&main.width>0&&main.left>=r.right-1)left=Math.min(innerWidth,Math.ceil(r.right));
   else right=Math.max(0,Math.floor(r.left))
  }
 }
 const width=right-left;
 if(left===chatLeft&&width===sceneWidth&&c.height===innerHeight)return;
 chatLeft=left;sceneWidth=width;
 host.style.left=left+'px';host.style.right='auto';
 host.style.width=width+'px';
 // Preserve the current animation time and pause state while the divider moves.
 if(width>0&&innerHeight>0){
  draw();layer.width=c.width;layer.height=c.height;paint()
 }
 positionPanel()
}
window.addEventListener('resize',syncWorkspace);
const layerObserver=new MutationObserver(records=>{
 if(!standalone&&(watchedPane&&!watchedPane.isConnected||records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1&&n!==host&&(n.matches(workspaceMark)||n.querySelector(workspaceMark))))))syncWorkspace();
 if(viewer||!host.isConnected||records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1&&n!==host&&(n.matches(viewerSelector)||n.querySelector(viewerSelector)))))syncLayers()
});
layerObserver.observe(document.body,{childList:true,subtree:true});
function detect(){
 if(document.hidden)return;
 syncWorkspace();
 syncLayers();
 if(!enabled||viewer)return;
 const chat=isChat(),key=selectedModel(chat);
 if(key||chat){missingSince=0;apply(key||'Aurora');return}
 if(!missingSince)missingSince=performance.now();
 if(performance.now()-missingSince>1100)apply('')
}
const panel=document.createElement('div');
panel.id='modelsky-switch';panel.style.cssText='position:fixed;left:12px;bottom:54px;z-index:2147483647;-webkit-app-region:no-drag';
document.body.append(panel);
const ui=panel.attachShadow({mode:'open'});
ui.innerHTML=`<style>
:host{color:#f3f5ff;font:13px/1.4 "Segoe UI","Microsoft YaHei",sans-serif}
button{cursor:pointer;color:inherit;border:0;font:inherit;background:none;display:flex;align-items:center;gap:10px}
button:focus-visible{outline:2px solid #9fd8ff}button:hover{background:#ffffff15}
#open{box-sizing:border-box;width:32px;height:32px;justify-content:center;padding:0;border-radius:50%;background:transparent;color:#cefaff}
#open svg{box-sizing:border-box;width:var(--meter-size,24px);height:var(--meter-size,24px);padding:var(--meter-pad,4px);border-radius:50%;background:linear-gradient(140deg,#343964,#174955);box-shadow:inset 0 0 0 1px #b1deff42;pointer-events:none}
#open:hover,#open[aria-expanded=true]{filter:brightness(1.28)}
section{position:absolute;bottom:42px;left:0;width:226px;padding:9px;background:#191c27f7;box-shadow:0 10px 36px #0006;border:1px solid #ffffff20;border-radius:17px;backdrop-filter:blur(24px)}
header{padding:5px 9px 10px;font-weight:600}section button{width:100%;border-radius:10px;padding:9px;text-align:left}
small{display:block;color:#aeb8cd;font-size:11px;margin-top:2px}
i{width:35px;height:35px;border-radius:10px;background:radial-gradient(circle at 70% 29%,white 1px,transparent 2px),radial-gradient(circle at 25% 55%,white 1px,transparent 2px),linear-gradient(145deg,#15153b,#6560c9 50%,#4fd8c4);box-shadow:inset 0 0 0 1px #ffffff20}
#plain i{background:linear-gradient(135deg,#414550 50%,#252730 50%)}
[aria-pressed=true]{background:#98b7ff16}[aria-pressed=true]:after{content:'✓';margin-left:auto;color:#87eddb;font-size:17px}
</style>
<button id="open" title="切换主题套装" aria-label="切换主题套装" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M10 3Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 3Z"/><path d="M19 1V9M15 5H23"/></svg></button>
<section hidden aria-label="主题套装"><header>主题套装</header>
<button id="sky"><i></i><span>星穹<small></small></span></button>
<button id="plain"><i></i><span>原版外观<small>关闭动态主题</small></span></button></section>`;
const menu=ui.querySelector('section'),open=ui.querySelector('#open'),sky=ui.querySelector('#sky'),plain=ui.querySelector('#plain');
function showMenu(on){
 menu.hidden=!on;open.setAttribute('aria-expanded',String(on));
 if(on)menu.style.left=Math.min(0,14-panel.getBoundingClientRect().left)+'px'
}
function refreshPanel(){
 sky.setAttribute('aria-pressed',String(enabled));plain.setAttribute('aria-pressed',String(!enabled));
 sky.querySelector('small').textContent='自动联动'+(current?' · '+themes[current.toLowerCase()][0]:'');
 if(viewer){showMenu(false);panel.hidden=true;return}
 panel.hidden=false;
}
function positionPanel(){
 if(viewer||document.hidden)return;
 const bar=document.elementsFromPoint(7,innerHeight-24).map(el=>el.getBoundingClientRect()).find(r=>r.left<20&&r.right>195&&r.right<Math.min(490,innerWidth*.58,sceneWidth-2));
 // Match the visible usage ring, independently of the surrounding hit target.
 let ring;
 for(const svg of document.querySelectorAll('svg[viewBox="2.5 2.5 27 27"]')){
  const r=svg.getBoundingClientRect();
  if(r.width<16||r.width>32||Math.abs(r.height-r.width)>1||r.left<54||
     r.right>Math.min(490,innerWidth)||r.top<innerHeight-76||r.bottom>innerHeight+1||
     (bar&&Math.abs(bar.right-r.right)>68)||!visible(svg))continue;
  ring=r;break
 }
 const size=ring?.width??24;
 open.style.setProperty('--meter-size',size+'px');
 open.style.setProperty('--meter-pad',size/6+'px');
 panel.style.left=(ring?ring.left+size/2-54:bar?Math.round(bar.right-88):12)+'px';
 panel.style.bottom=(ring?innerHeight-ring.top-ring.height/2-16:bar?10:54)+'px';
 const x=parseFloat(panel.style.left);
 const covered=x<chatLeft||x+32>chatLeft+sceneWidth;
 panel.style.visibility=covered?'hidden':'';
 if(covered&&!menu.hidden)showMenu(false);
 if(!menu.hidden)showMenu(true)
}
function choose(on){
 enabled=on;try{localStorage.setItem('modelsky.pack.v1',on?'sky':'plain')}catch{}
 if(on)detect();else apply('');
 refreshPanel();showMenu(false)
}
try{enabled=localStorage.getItem('modelsky.pack.v1')!=='plain'}catch{}
open.onclick=()=>{refreshPanel();showMenu(menu.hidden)};
sky.onclick=()=>choose(true);plain.onclick=()=>choose(false);
document.addEventListener('pointerdown',e=>{if(!e.composedPath().includes(panel))showMenu(false)},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){showMenu(false);open.focus()}});
window.addEventListener('resize',positionPanel);positionPanel();setInterval(positionPanel,1100);refreshPanel();
document.addEventListener('keydown',e=>{
if(!e.ctrlKey||!e.altKey||e.repeat)return;
if(e.code==='KeyK')choose(!enabled);
if(e.code==='KeyJ'){paused=!paused;resume()}
});
document.addEventListener('visibilitychange',detect);window.addEventListener('focus',detect);detect();setInterval(detect,250);
return 'ready'
})();







