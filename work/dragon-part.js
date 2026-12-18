// Silverwing. Artwork is loaded once from this installation; no remote assets.
const showcase=document.documentElement.hasAttribute('data-silverwing-preview');
let pack='sky',lastPack='sky';
const art=Object.create(null),scaledArt=new Map();
const sceneNames=['astra','sol','terra','luna','aurora'];
function acceptArt(name,src){
 if(!sceneNames.includes(name)||art[name]||!src.startsWith('data:image/png;base64,'))return;
 const img=new Image();
 img.onload=()=>{
  art[name]=img;
  host.dataset.images=Object.keys(art).length;
  if(pack==='dragon'&&current.toLowerCase()===name)paint()
 };
 img.src=src;
}
host.addEventListener('modelsky-art',e=>{if(e.detail)acceptArt(e.detail.key,e.detail.src)});
const mix=(a,b,q)=>a+(b-a)*q;
const mod=(a,m)=>(a%m+m)%m;
function sparkle(x,y,r,tint,power){
 ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';
 glow(0,0,r*2.5,tint,power*.4);ctx.globalAlpha=power;ctx.fillStyle=tint;
 ctx.beginPath();ctx.moveTo(0,-r*1.45);
 for(let i=0;i<4;i++){ctx.quadraticCurveTo(0,0,r*(i%2?1.45:1),0);ctx.rotate(PI/2)}
 ctx.fill();ctx.restore()
}
// Each membrane spans a wrist and four independently flexing finger bones.
// The far wing is foreshortened in side view, with the outer joints lagging the beat.
function wing(x,y,span,beat,kind,side,far){
 const front=kind==='sol',stroke=sin(beat),arc=sin(beat-.64);
 const colors=front?['#fffcff','#f1edff','#b7a9d9','#544172']:kind==='terra'?['#f5e5a5','#69d8ab','#26897d','#103448']:['#ffedff','#acaffe','#6560c9','#27255e'];
 const [bone,light,mid,shade]=colors;
 ctx.save();ctx.translate(x,y);ctx.scale(span*side,span);ctx.lineJoin='round';ctx.lineCap='round';
 const shoulder=[0,0];
 const elbow=front?[.19,-.042-.017*stroke]:[.095,-.19-.137*stroke];
 const wrist=front?[.415+.007*arc,-.139-.028*arc]:[.26+.07*cos(beat),-.46-.24*arc];
 const fan=front?[[1,-.081],[.835,.061],[.68,.101],[.496,.12],[.267,.094],[.045,.074]]:[[.96,-.46],[.92,-.195],[.77,-.004],[.54,.09],[.32,.154],[.11,.125]];
 const tips=fan.map(([u,v],j)=>{
  const f=sin(beat-.95-j*.095);
  return [u*(1-(front?.009:.115)*f*f)+(front?0:.11)*(1-f),v-f*(front?.048:.385)*(1-j*.145)]
 });
 if(!front){ctx.transform(far?.71:1,far?-.24:.02,far?.24:-.095,far?.83:1,0,0)}
 const M=p=>ctx.moveTo(...p),L=p=>ctx.lineTo(...p);
 const Q=(a,b)=>ctx.quadraticCurveTo(...a,...b);
 const between=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
 const trace=(col,w)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()};
 const rib=(j)=>{
  const pt=tips[j], bend=between(wrist,pt,.54);
  bend[1]-=(j===0?.115:.033)*(1+.22*arc)*(front?.31:1);bend[0]+=.051;
  return bend
 };
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=far?.65:.97;
 for(let i=0;i<tips.length-1;i++){
  const a=tips[i],b=tips[i+1],dip=between(between(a,b,.5),wrist,front?(i===0?.48:.42):.38);
  ctx.beginPath();M(wrist);Q(rib(i),a);Q(dip,b);Q(rib(i+1),wrist);ctx.closePath();
  const edge=between(a,b,.5);
  const g=ctx.createLinearGradient(...wrist,...edge);
  g.addColorStop(0,shade);g.addColorStop(.28,mid);g.addColorStop(.76,light);g.addColorStop(1,bone);
  ctx.fillStyle=g;ctx.fill();trace(front?shade:mid,front?.012:.007);trace(bone,.002);
  ctx.save();ctx.clip();
  for(let j=1;j<10;j++){
   ctx.beginPath();M(wrist);Q(between(rib(i),rib(i+1),j/10),between(a,b,j/10));trace(j%2?'#ffffff22':'#340c5030',.002)
  }
  ctx.restore()
 }
 ctx.beginPath();M(shoulder);L(elbow);L(wrist);Q(rib(5),tips[5]);L(shoulder);ctx.fillStyle=mid;ctx.fill();
 for(let i=1;i<tips.length;i++){
  ctx.beginPath();M(wrist);Q(rib(i),tips[i]);trace(shade,.013);trace(light,.008);trace(bone,.003)
 }
 ctx.beginPath();M(shoulder);Q([.08,-.01],elbow);Q([wrist[0]-.09,wrist[1]+.01],wrist);
 if(front){
  trace(shade,.026);trace(mid,.019);trace(bone,.008);
  // Taper the leading spar to a point rather than ending it in a rounded stroke.
  const edge=rib(0);
  for(const [thickness,color] of [[.014,shade],[.010,mid],[.005,bone]]){
   ctx.beginPath();M([wrist[0],wrist[1]-thickness]);
   Q([edge[0],edge[1]-thickness*.68],tips[0]);
   Q([edge[0],edge[1]+thickness*.68],[wrist[0],wrist[1]+thickness]);
   ctx.closePath();ctx.fillStyle=color;ctx.fill()
  }
 }else{
  Q(rib(0),tips[0]);trace(shade,.039);trace(mid,.029);trace(bone,.012)
 }
 const spur=front?.49:1;
 ctx.beginPath();M([wrist[0]-.028,wrist[1]+.03*spur]);Q([wrist[0]+.01,wrist[1]-.045*spur],[wrist[0]+.051,wrist[1]-.112*spur]);Q([wrist[0]+.066,wrist[1]-.03*spur],[wrist[0]+.024,wrist[1]+.02*spur]);ctx.fillStyle=bone;ctx.fill();
 ctx.beginPath();ctx.arc(...wrist,front?.014:.022,0,PI*2);ctx.fillStyle=light;ctx.fill();trace(bone,.006);ctx.restore()
}
function paintValley(w,h,t){
 ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#091d2f');sky.addColorStop(.56,'#3e7873');sky.addColorStop(.76,'#ffc67a');sky.addColorStop(1,'#2d5756');
 ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 glow(w*.69,h*.55,h*.54,'#ffd99a',.44);
 for(let i=0;i<5;i++){
  const step=Math.max(2,w/460),speed=[.026,.051,.116,.23,.46][i];
  function ridge(x){
   const m=(x/h-speed*t)*3.1+i*7.8;
   return h*(.585+.083*i+(.087-.012*i)*(sin(1.1*m)+.43*sin(2.53*m)+.16*cos(6.8*m)+.085*sin(18*m)+.04*sin(38*m)))
  }
  ctx.globalAlpha=1;ctx.fillStyle=['#487976','#335f61','#1d4948','#103938','#092524'][i];
  ctx.beginPath();ctx.moveTo(-1,h);for(let x=0;x<w+step;x+=step)ctx.lineTo(x,ridge(x));ctx.lineTo(w+2,h);ctx.fill();
  if(i>=2){
   const gap=h*(i===2?.009:i===3?.017:.034),shift=t*h*speed;
   ctx.beginPath();
   for(let j=Math.floor(-shift/gap)-2;j<(w-shift)/gap+2;j++){
    const x=j*gap+shift+gap*.27*sin(j*47.2),y=ridge(x),sz=gap*(1.5+3.4*(.5+.5*sin(j*18.13+i*5)));
    const top=y-sz,lean=.036*sz*cos(j);
    ctx.moveTo(x+lean,top);
    for(let side of [1,-1]){
     for(let n=0;n<8;n++){
      const level=side===1?n:7-n;
      const q=(level+1)/8;
      const ext=side*sz*(.025+.155*q)*(.86+.18*sin(j*21+level*1.61+side));
      const stem=x+lean*(1-q);
      if(side>0)ctx.lineTo(stem+ext*.2,top+(q-.14)*sz);
      ctx.lineTo(stem+ext*.68,top+(q-.048)*sz);
      ctx.lineTo(stem+ext,top+q*sz);
      if(side<0)ctx.lineTo(stem+ext*.24,top+(q-.15)*sz)
     }
     if(side>0)ctx.lineTo(x,y+.17*sz);
    }
    ctx.closePath()
   }
   ctx.fill()
  }
  if(i<3){ctx.save();ctx.translate(w*.67,h*(.63+.087*i));ctx.scale(1,.085);glow(0,0,w*.55,'#ffe7a6',.27);ctx.restore()}
 }
 ctx.restore()
}
function approach(w,h,t,key){
 const solar=key==='sol',earth=key==='terra',lunar=key==='luna';
 if(solar){
  // The sun stays fixed. Only the figure descends and floats with each wingbeat.
  const R=Math.min(.411*h,(showcase?.34:.245)*w);
  const sx=Math.min(w*(showcase?.62:.737),w-1.085*R),sy=h*(w<h?.443:.48);
  const beat=t*2.16+.45;
  const y=sy+R*(.153+.039*sin(beat-1.52)+.018*sin(t*.73)-.133*Math.exp(-1.24*t));
  return {x:sx,y,sx,sy,R,size:2*R,rot:0,beat,solar}
 }
 const narrow=w/h<1.12;
 let size=Math.min(h,w*(showcase?.92:.64));
 let center=w*(showcase?.62:narrow?.76:.79);
 if(!lunar){
  size=Math.min(size,w*(showcase?.795:.556));
  center=Math.min(center,w*(showcase?.635:.745));
 }
 if(lunar)size=Math.min(size,w*(showcase?.9:.63));
 let posY=h*(earth?.598:lunar?.48:.47);
 if(narrow&&!showcase)posY=h*(earth?.64:.36);
 if(showcase&&w<h)posY=h*(earth?.64:.54);
 const drift=Math.exp(-t*.76);
 const beat=(earth?3.64:3.14)*t+.45;
 const dy=size*(.014*sin(beat-1.52)+.013*sin(.79*t));
 let x=center,y=posY,rot=0;
 if(earth){x+=size*(drift*.21+.03*sin(.89*t));y+=dy+size*.041*sin(1.23*t)-drift*size*.1;rot=.06*cos(t*1.23)}
 else if(lunar){y+=size*.009*sin(.68*t);rot=.026*sin(.49*t)}
 else{x+=size*(.208*drift+.024*sin(.65*t));y+=dy+size*(.24*drift+.024*sin(.65*t));rot=.032*cos(.65*t)-.023*sin(beat)}
 if(earth||key==='astra'){
  size*=1-.23*drift;
  x=Math.min(x,w*.99-size*(earth?.393:.366)*(showcase?1:.92))
 }
 return {x,y,size,rot,beat,solar,lunar,earth}
}
// Draw the unmodified portrait and its reflections in the same 1199 x 1312 space.
function irisLight(t){
 ctx.save();
 ctx.beginPath();ctx.moveTo(868,579);
 ctx.bezierCurveTo(914,574,963,582,1003,600);
 ctx.quadraticCurveTo(1000,632,980,646);
 ctx.quadraticCurveTo(951,652,916,649);
 ctx.quadraticCurveTo(879,637,868,579);
 ctx.closePath();
 // Leave the vertical pupil dark.
 ctx.moveTo(952,602);ctx.ellipse(946,602,6,16,0,0,PI*2);
 ctx.clip('evenodd');
 ctx.globalCompositeOperation='source-over';
 const iris=ctx.createLinearGradient(930,577,940,652);
 iris.addColorStop(0,'#24154b');iris.addColorStop(.47,'#5b33ae');iris.addColorStop(1,'#cc99ff');
 ctx.fillStyle=iris;ctx.globalAlpha=.39;ctx.fillRect(860,574,150,82);
 ctx.globalCompositeOperation='lighter';
 const stream=(x,i)=>618+i*7.5-13*sin((x-870)*.039-.55*t+i*.32)-.15*(x-930);
 for(let j=-1;j<=1;j++){
  const col=j===0?'#b7f4ff':'#ffbdfb';
  ctx.beginPath();
  for(let x=863;x<=1010;x+=2)ctx.lineTo(x,stream(x,j));
  ctx.strokeStyle=col;ctx.lineWidth=j===0?1.25:.62;ctx.globalAlpha=j===0?.38:.23;ctx.stroke()
 }
 for(let i=0;i<85;i++){
  const [a,b,z,p]=points[i];
  const x=864+mod(a*145+t*(9+z*16),145);
  const y=i<60?stream(x,i%3-1)+(b-.5)*12:579+b*65+4*sin(p+t);
  const pulse=.5+.5*cos(p+t*(1.5+2*z));
  const col=i%3?'#f8ecff':'#adf6ff';
  if(i%9===0)sparkle(x,y,1.65+2.35*pulse,col,.43+.56*pulse);
  else{ctx.fillStyle=col;ctx.globalAlpha=.25+.74*pulse;ctx.beginPath();ctx.arc(x,y,.34+.73*z,0,7);ctx.fill()}
 }
 for(let i=0;i<2;i++){
  const x=864+mod(t*23+i*72,145),y=stream(x,0);
  glow(x,y,14,'#87bfff',.48);sparkle(x,y,4.6+1.8*sin(t*2.7+i*3),'#ffffff',.96)
 }
 ctx.restore()
}
function portrait(img,w,h,t){
 const zoom=Math.max(w/img.width,h/img.height)*(1.014+.009*sin(t*.42));
 const left=w-img.width*zoom-1;
 const top=Math.max(h-img.height*zoom,Math.min(0,h*(.456+.008*sin(t*.73))-603*zoom));
 ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 ctx.translate(left,top);ctx.scale(zoom,zoom);
 let portraitLayer=scaledArt.get('aurora');
 if(!portraitLayer){
  portraitLayer=document.createElement('canvas');
  portraitLayer.width=img.width;portraitLayer.height=img.height;
  const p=portraitLayer.getContext('2d');
  // Retain the curtains on the left, keep the iris in clear focus on the right.
  const fade=p.createLinearGradient(0,0,img.width,0);
  for(const [u,a] of [[0,.04],[.21,.09],[.46,.43],[.66,.82],[.77,1],[1,1]])
   fade.addColorStop(u,'rgba(12,9,36,'+a+')');
  p.fillStyle=fade;p.fillRect(0,0,img.width,img.height);
  p.globalAlpha=showcase?.83:.57;p.drawImage(img,0,0);
  p.globalAlpha=1;p.globalCompositeOperation='destination-in';
  const mask=p.createLinearGradient(0,0,img.width,0);
  for(const [u,a] of [[0,.02],[.18,.07],[.32,.32],[.45,.56],[.62,.73],[.76,1],[1,.88]])
   mask.addColorStop(u,'rgba(0,0,0,'+a+')');
  p.fillStyle=mask;p.fillRect(0,0,img.width,img.height);
  scaledArt.set('aurora',portraitLayer)
 }
 ctx.drawImage(portraitLayer,0,0);
 irisLight(t);
 for(const [x,y,r,phase] of [[519,235,7,1],[631,392,5,4],[521,696,8,6],[535,752,4,4],[733,745,4,2]]){
  sparkle(x,y,r,'#f7eaff',.12+.81*Math.pow(.5+.5*sin(t*1.6+phase),5))
 }
 ctx.restore()
}
function solarWing(span,beat,side){
 ctx.save();ctx.scale(side*span/1000,span/1000);
 const lift=24*sin(beat-.6),sweep=43*sin(beat-1.1);
 const wrist=[362,-366-lift],root=[55,8];
 const tips=[[1000,-175-sweep],[789,5-sweep*.86],[558,34-sweep*.64],[183,51]];
 const ctrl=[[650,-398-lift,884,-265-sweep],[540,-324-lift,705,-158-sweep],[451,-280-lift,540,-131-sweep],[311,-134-lift,247,-54]];
 const cuts=[[856,-211-sweep,739,-180-sweep],[703,-121-sweep,550,-130-sweep*.7],[485,-102-sweep*.6,336,-57]];
 const M=p=>ctx.moveTo(...p),B=(c,p)=>ctx.bezierCurveTo(...c,...p);
 const back=(c,p)=>B([c[2],c[3],c[0],c[1]],p);
 const ink=(c,w)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()};
 const fill=c=>{ctx.fillStyle=c;ctx.fill()};
 const pearl=ctx.createLinearGradient(400,wrist[1],435,106);
 ['#fffaff','#aa92c9','#dac8ed','#fff3e1','#ffdcab'].forEach((c,i)=>pearl.addColorStop(i/4,c));
 ctx.beginPath();M(root);B([244,-5,342,-145-lift],wrist);B(ctrl[3],tips[3]);ctx.closePath();fill('#b199c8');
 for(let i=0;i<3;i++){
  ctx.beginPath();M(wrist);B(ctrl[i],tips[i]);B(cuts[i],tips[i+1]);back(ctrl[i+1],wrist);
  fill(pearl);ink('#a47d9e',4);
  ctx.save();ctx.clip();
  for(let j=1;j<8;j++){
   const u=j/8,p=tips[i].map((v,k)=>mix(v,tips[i+1][k],u));
   const c=ctrl[i].map((v,k)=>mix(v,ctrl[i+1][k],u));c[1]+=16*sin(j*4+beat);
   ctx.beginPath();M(wrist);B(c,p);ink(j%2?'#fff8ff36':'#84639c1c',j%2?15:8)
  }
  ctx.restore();
  ctx.beginPath();M(tips[i]);B(cuts[i],tips[i+1]);ink('#fff5de',5)
 }
 for(let i=0;i<3;i++){
  const c=ctrl[i],end=i?[tips[i][0]+(i===1?39:12),tips[i][1]+78]:tips[0];
  ctx.beginPath();M(wrist);B(c,end);
  back([c[0]-22,c[1]+34,c[2]-6,c[3]+9],[350,wrist[1]+20]);
  fill('#b59bc8');ink('#795987',3);
  ctx.beginPath();M(wrist);B(c,end);ink(i?'#f9e9ff':'#fff6ed',i?6:9)
 }
 const y=wrist[1];
 ctx.beginPath();M(root);B([253,-16,350,y+109],[342,y+26]);B([312,y+11,280,y+26],[252,y+49]);
 B([287,y-13,328,y-9],wrist);ctx.lineTo(439,y-25);ctx.lineTo(398,y+7);
 B([335,y+43,437,-66],[172,66]);ctx.closePath();fill(pearl);ink('#ac8db7',4);
 ctx.beginPath();M([252,y+49]);B([288,y-8,332,y-9],wrist);ink('#fff9ee',8);
 ctx.restore()
}
// Flow along the hem travels from the waist out to the free ends.
function vestments(W,t,side,front){
 ctx.save();ctx.scale(side*W,W);
 for(const i of (front?[3]:[2,0,4,1])){
  const [x,y,len,drop,width]=[[.11,.01,.68,.39,.184],[.12,-.11,.68,.237,.083],[.17,.16,.54,.38,.17],[.155,-.035,.49,.35,.064],[.14,.06,.62,.39,.114]][i];
  const phase=t*1.92+side*.62+[0,1.31,-1.2,.63,-.43][i];
  const edge=(u,k)=>{
   const f=phase-u*7.6,a=sin(f),b=cos(f);
   return [x+len*u+.048*u*b+.03*k*u*a,y+drop*(1-(1-u)**2)+u*(.077*a+.052*sin(phase*.57-u*3))+
    k*width*Math.pow(sin(PI*u),.56)*(.68+.3*b)]
  };
  const g=ctx.createLinearGradient(x,y,x+len,y);
  const colors=i===1||i===3||i===4?['#b66d49','#ffeed0','#d59a86','#fff6db','#d18761']:['#771c36','#b02f41','#64132d','#ed6851','#8c1a37'];
  colors.forEach((c,j)=>g.addColorStop(j*.25,c));
  ctx.beginPath();
  for(let j=0;j<=64;j++)ctx.lineTo(...edge(j/64,-1));
  for(let j=64;j>=0;j--)ctx.lineTo(...edge(j/64,1));
  ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#ffe29a';ctx.lineWidth=.008;ctx.stroke();
  for(const k of [-.74,.34,.84]){
   ctx.beginPath();for(let j=0;j<=64;j++)ctx.lineTo(...edge(j/64,k));
   ctx.strokeStyle=k===.34?'#520e2844':'#fff5bbad';ctx.lineWidth=k===.34?.012:.004;ctx.stroke()
  }
 }
 ctx.restore()
}

function dragonScene(w,h,t,key){
 const img=art[key];if(!img)return;
 if(key==='aurora')return portrait(img,w,h,t);
 const {x,y,size,rot,beat,solar,earth,lunar}=approach(w,h,t,key);
 const k=showcase||solar?1:.92;
 const W=size*(solar?.321:lunar?.645:earth?.657:.61)*k,H=W*img.height/img.width;
 ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 if(lunar)glow(x,y-H*.08,W*.77,'#887adf',.45);
 ctx.globalAlpha=1;
 ctx.translate(x,y);ctx.rotate(rot);
 if(solar){
  ctx.save();ctx.translate(0,-H*.21);for(const side of [-1,1])solarWing(size*.449,beat,side);ctx.restore();
  for(const side of [-1,1])vestments(W,t,side,false)
 }else if(!lunar){
  const sx=W*(earth?-.171:-.154),sy=H*(earth?-.05:-.19);
  wing(sx-.045*W,sy,W*.575,beat-.14,key,1,true);
  wing(sx,sy,W*.635,beat,key,1,false)
 }
 let figure=scaledArt.get(key);
 const target=Math.min(img.width,Math.ceil((key==='astra'||earth?W*1.33:W)*1.45/128)*128);
 if(!figure||figure.width<target||figure.width>target*1.8){
  figure=document.createElement('canvas');figure.width=target;figure.height=Math.round(target*img.height/img.width);
  const res=figure.getContext('2d');res.imageSmoothingQuality='high';res.drawImage(img,0,0,figure.width,figure.height);scaledArt.set(key,figure)
 }
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';
 ctx.drawImage(figure,-W*.5,-H*.5,W,H);
 if(solar)for(const side of [-1,1])vestments(W,t,side,true);
 const glint=(u,v,r,p)=>sparkle((u-.5)*W,(v-.5)*H,W*r,'#fff4d5',.2+.79*Math.pow(.5+.5*cos(t*2.35+p),5));
 if(lunar){
  glint(.411,.089,.027,0);glint(.141,.646,.031,2.8);glint(.858,.633,.026,4.2);glint(.675,.073,.014,1)
 }else if(solar){
  glint(.50,.046,.045,1);glint(.782,.504,.034,2.9);glint(.17,.486,.044,1.4)
 }else if(!earth){
  glint(.35,.40,.027,0);glint(.565,.6,.022,3);
  const dx=W*(-.49-.048*cos(.7*t)),dy=H*(-.53-.035*sin(t));
  sparkle(dx,dy,.027*W,'#bfdeff',.88)
 }
 ctx.restore()
}

