// Self-contained first-person sanctuary renderer. No network, CDN, paid assets or external libraries.
export type SanctuaryEra='eden'|'tabernacle'|'solomon'|'herodian'|'church';
export function holyPlaceHtml(era:SanctuaryEra='tabernacle',initialViewpoint='reset',reducedMotion=false):string{const variant=era==='eden'||era==='solomon'||era==='herodian'||era==='church'?era:'tabernacle';const initial=['reset','garden','river','tree','nave','doors','lamp','bread','incense','veil'].includes(initialViewpoint)?initialViewpoint:'reset';return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'"><style>html,body,canvas{margin:0;width:100%;height:100%;display:block;background:#1e1812;overflow:hidden;touch-action:none}</style></head><body><canvas id="scene"></canvas><script>
(function(){
const send=s=>window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(s);
try{
const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas');
const era='${variant}',first=era==='solomon',temple=first||era==='herodian',garden=era==='eden',church=era==='church',half=garden?9:church?6:temple?5:2.5,length=garden?24:church?18:temple?20:10,ceiling=church?8:first?15:temple?24:5,entry=length-1.8;
let yaw=0,pitch=0,camera=[0,1.6,entry],zoom=1,frame=0,faces=[],lights=[],reportedReady=false;
let transition=null,frameTime=0;
const shadeSources=[],reducedMotion=${reducedMotion===true};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const add=(points,color,detail=1,material='flat')=>{
 const center=[0,1,2].map(i=>points.reduce((sum,p)=>sum+p[i],0)/points.length);
 const radius=Math.max(...points.map(p=>Math.hypot(p[0]-center[0],p[1]-center[1],p[2]-center[2])));
 faces.push({points,color,detail,center,radius,material,lit:null});
};
const flame=(x,y,z)=>lights.push([x,y,z]);
const contact=(x,z,r)=>shadeSources.push({x,z,r});
const terrain=(x,z,color,material='stone')=>add([[x,0,z],[x+1,0,z],[x+1,0,z+1],[x,0,z+1]],color,.96,material);
const rgb=(a,k)=>'rgb('+Math.round(clamp(a[0]*k,0,255))+','+Math.round(clamp(a[1]*k,0,255))+','+Math.round(clamp(a[2]*k,0,255))+')';
function box(x,y,z,w,h,d,color){const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2;
add([[a,c,f],[b,c,f],[b,e,f],[a,e,f]],color,.82);add([[a,c,g],[a,e,g],[b,e,g],[b,c,g]],color,1);
add([[a,e,f],[b,e,f],[b,e,g],[a,e,g]],color,1.22);add([[a,c,f],[a,e,f],[a,e,g],[a,c,g]],color,.70);
add([[b,c,f],[b,c,g],[b,e,g],[b,e,f]],color,.91);}
function tube(a,b,r,color,steps=10){let v=b.map((n,i)=>n-a[i]),len=Math.hypot(...v);if(len<.0001)return;v=v.map(n=>n/len);
let u=Math.abs(v[1])>.95?[1,0,0]:[v[2],0,-v[0]],l=Math.hypot(...u);u=u.map(n=>n/l);
let q=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];
const pt=(p,t)=>p.map((n,i)=>n+r*(u[i]*Math.cos(t)+q[i]*Math.sin(t)));
for(let i=0;i<steps;i++){let t=i*2*Math.PI/steps,k=(i+1)*2*Math.PI/steps;add([pt(a,t),pt(a,k),pt(b,k),pt(b,t)],color,.68+.43*(1+Math.cos(t))/2);}}
const gold=[178,119,43],wood=[104,65,37];
function ellipsoid(x,y,z,rx,ry,rz,color){
 const rings=4,slices=8;
 const p=(a,b)=>[x+rx*Math.cos(a)*Math.cos(b),y+ry*Math.sin(a),z+rz*Math.cos(a)*Math.sin(b)];
 for(let j=0;j<rings;j++)for(let i=0;i<slices;i++){
  const a=-Math.PI/2+j*Math.PI/rings,b=a+Math.PI/rings,c=i*2*Math.PI/slices,d=c+2*Math.PI/slices;
  add([p(a,c),p(a,d),p(b,d),p(b,c)],color,.72+.38*(j/(rings-1))+.10*Math.cos(c));
 }
}
if(garden){
// Low bank stones and subtle water highlights make the river legible from the path.
for(let z=0;z<length;z+=2){
 box(2.9,.06,z,.26,.12,.64,[95,106,76]);
 add([[3.15,.012,z+.11],[5.7,.012,z+.28],[5.7,.012,z+.33],[3.15,.012,z+.19]],[99,151,146],1);
}
// A contemplative landscape inspired by Genesis, not a geographical reconstruction.
for(let z=-2;z<length+4;z++)for(let x=-half-2;x<half+2;x++){let n=Math.round(8*Math.sin(x*4+z*7)),path=Math.abs(x+.5)<1.4,river=x>=3&&x<6;terrain(x,z,river?[42+n,105+n,112+n]:path?[139+n,113+n,69+n]:[61+n,93+n,45+n],river?'water':path?'earth':'grass');}
for(let z=0;z<length;z+=3)for(let side of [-1,1]){let x=side*(side>0?7.3:4.7)+.45*Math.sin(z),h=3.2+.35*Math.sin(z*2);contact(x-.4,z+.6,2.0);tube([x,0,z],[x,h,z],.23,wood,8);for(let k=0;k<3;k++){const a=k*Math.PI*2/3+z;ellipsoid(x+.8*Math.cos(a),h-.15,z+.8*Math.sin(a),1.4,1.3,1.25,[47+7*k,95+6*k,44]);}}
contact(-.45,2.15,2.35);tube([0,0,1.6],[0,4.7,1.6],.43,[102,69,39],12);for(let k=0;k<5;k++){let a=k*Math.PI*2/5;const p=[1.5*Math.cos(a),4.4,1.6+1.5*Math.sin(a)];tube([0,2.4,1.6],p,.13,wood,8);ellipsoid(p[0],p[1]+.4,p[2],2.0,1.8,1.9,[66+5*k,117+3*k,53]);}
for(let z=1;z<length;z+=2)for(let side of [-1,1]){const x=side*2.15;contact(x,z+.15,.7);ellipsoid(x,.3,z,.55,.44,.55,[74,108,52]);}
// Reed banks and alternating water glints reinforce the change from path to river.
for(let z=1;z<length;z+=1.65){
 for(let i=0;i<3;i++){
  const x=2.95+.14*Math.sin(z*3+i),h=.28+.13*i;
  tube([x,0,z+i*.11],[x+.09,h,z+.12+i*.11],.021,[91,113,62],4);
 }
}
}else if(church){
// Representative iconostasis and nave; no named church or historic icon is reproduced.
for(let z=0;z<length;z+=1){box(-half,4,z,.2,8,1,[162,139,106]);box(half,4,z,.2,8,1,[162,139,106]);for(let x=-half;x<half;x++)terrain(x,z,Math.abs(x+.5)<1.4?[111,43,42]:((x+z)%2===0?[170,151,123]:[126,113,94]),Math.abs(x+.5)<1.4?'linen':'stone');}
for(let z=0;z<length;z+=3){for(let side of [-1,1]){let x=side*4.15;contact(x,z,.75);tube([x,0,z],[x,5.2,z],.25,[155,130,89],12);box(x,.17,z,.73,.34,.73,[181,151,90]);box(x,5.16,z,.7,.32,.7,gold);}for(let i=0;i<16;i++){let a=i*Math.PI/16,b=(i+1)*Math.PI/16;const p=(t,zz)=>[half*Math.cos(t),5.2+2.8*Math.sin(t),zz];add([p(a,z),p(b,z),p(b,Math.min(length,z+3)),p(a,Math.min(length,z+3))],[84,91,117],.83+.15*Math.sin(a));}}
// Broad ribs mark the nave bays. These define a representative interior rather
// than attributing a particular vault or iconostasis to any named church.
for(let z=2.9;z<length;z+=3)for(let i=0;i<14;i++){
 const a=i*Math.PI/14,b=(i+1)*Math.PI/14;
 const rib=(t,zz)=>[(half-.16)*Math.cos(t),5.15+2.72*Math.sin(t),zz];
 add([rib(a,z-.12),rib(b,z-.12),rib(b,z+.12),rib(a,z+.12)],[175,142,90],.82+.13*Math.sin(a),'stone');
}
for(const side of [-1,1])box(side*(half-.16),.24,length/2,.12,.26,length,[127,104,77]);
// Stylized trim frames the iconostasis without replicating any historical icon.
box(0,.22,1,11.8,.18,.28,[145,105,61]);box(0,4.5,.94,11.9,.18,.26,gold);
box(0,2.3,.6,11.8,4.6,.25,[109,69,40]);for(let x of [-4.7,-2.8,-.85,.85,2.8,4.7]){box(x,2.2,.82,1.5,2.75,.18,gold);box(x,2.2,.94,1.18,2.4,.08,[80,49,41]);box(x,2.48,1.01,.99,1.7,.04,[43,66,78]);ellipsoid(x,2.96,1.06,.29,.29,.04,[194,146,70]);}box(0,2.5,1.02,.035,3.2,.1,[61,37,22]);for(let x of [-1.7,1.7]){tube([x,0,3],[x,1.25,3],.09,gold);for(let k=-1;k<=1;k++){tube([x+k*.18,1.2,3],[x+k*.18,1.56,3],.045,[229,194,133]);ellipsoid(x+k*.18,1.62,3,.045,.1,.045,[255,194,76]);flame(x+k*.18,1.62,3);}}
}else{
// Visitor faces west; the room proportions and ornamental details are interpretive.
const wall=first?[160,111,47]:temple?[168,132,73]:wood;
for(let z=0;z<length;z+=.5){
 box(-half,ceiling/2,z,.13,ceiling,.5,wall);box(half,ceiling/2,z,.13,ceiling,.5,wall);box(0,ceiling-.02,z,half*2,.06,.5,first?[126,81,38]:temple?[126,98,61]:[85,54,57]);
}
for(let z=.25;z<length;z+=temple?1:.5){box(-half+.11,ceiling/2,z,.05,ceiling,.035,gold);box(half-.11,ceiling/2,z,.05,ceiling,.035,gold);}
// Low trim, textile folds and stone courses distinguish the three interiors.
for(let side of [-1,1]){
 const x=side*(half-.11);
 if(first){
  box(x,.32,length/2,.10,.18,length,[205,155,74]);box(x,4.4,length/2,.08,.12,length,gold);
 }else if(temple){
  for(let y of [.25,1.15,2.05,2.95])box(x,y,length/2,.07,.045,length,[125,103,70]);
 }else{
  for(let z=1;z<length;z+=1)box(x,3.93,z,.045,.63,.42,[99,55,67]);
 }
}
// Surface seams are interpretive. Low-cost surface strips distinguish the textile,
 // gilt joinery, and ashlar without adding solid blocks for every joint.
for(const side of [-1,1]){
 const x=side*(half-.105);
 if(temple&&!first){
  for(let course=0;course<6;course++)for(let z=(course%2)*.7-.7;z<length;z+=1.4){
   const a=Math.max(0,z),b=Math.min(length,z+1.37),y=.36+course*.55;
   if(b>a)add([[x,y,a],[x,y,b],[x,y+.51,b],[x,y+.51,a]],[181,163,129],.82+.15*Math.sin(z*4+course), 'stone');
  }
 }else{
  for(let z=.45;z<length;z+=first?1.05:.38){
   const y=first?4.6:3.78;
   add([[x,y,z],[x,y,z+.07],[x,y+.8,z+.07],[x,y+.8,z]],first?[200,147,64]:[116,79,101],.86+.14*Math.sin(z*9),first?'metal':'linen');
  }
 }
}
const tile=temple?1:.5;
for(let x=-half;x<half;x+=tile)for(let z=0;z<length;z+=tile){const n=Math.round(8*Math.sin(x*8+z*3));add([[x,0,z],[x+tile,0,z],[x+tile,0,z+tile],[x,0,z+tile]],first?[145+n,105,48]:temple?[149+n,134,107]:[115+n,91,63],.8,first?'metal':temple?'stone':'earth');}
if(first){
// Kings describes carved, gold-covered surfaces and inner doors. Abstract relief motifs, not recovered designs.
for(let side of [-1,1])for(let z=1;z<length;z+=2){let x=side*(half-.15);tube([x,1.2,z],[x,3.8,z],.04,gold,6);for(let k=0;k<4;k++){tube([x,2.5+k*.32,z],[x,2.95+k*.32,z-.42],.045,gold,6);tube([x,2.5+k*.32,z],[x,2.95+k*.32,z+.42],.045,gold,6);}}
box(0,ceiling/2,.05,half*2,ceiling,.18,[150,104,45]);for(let x of [-1.12,1.12]){box(x,2.75,.23,2.18,5.5,.20,[193,137,54]);for(let y of [1.1,2.75,4.4])box(x,y,.35,1.84,1.25,.035,[149,100,38]);}box(0,2.75,.37,.045,5.4,.06,[65,39,23]);
}else{
// Woven veil, closed. Herodian textile colors are illustrative rather than an exact reconstruction.
for(let x=-half;x<half;x+=.065){let col=Math.floor((x+half)/.63)%4;let tone=[[52,57,111],[81,46,94],[119,40,48],[159,140,105]][col];
let z=.10+.055*Math.sin(x*21);add([[x,.05,z],[x+.067,.05,z],[x+.067,ceiling-.1,z],[x,ceiling-.1,z]],tone,.78+.24*Math.cos(x*21));}
if(!temple)for(let x of [-2.1,-.7,.7,2.1])tube([x,0,.22],[x,4.95,.22],.065,gold);
}
const altarZ=temple?2.6:1.5,objectZ=temple?8:4.1;contact(0,altarZ,.76);
box(0,.56,altarZ,.54,1.12,.54,gold);box(0,1.15,altarZ,.66,.12,.66,gold);for(let x of [-.26,.26])for(let z of [altarZ-.26,altarZ+.26])box(x,1.28,z,.085,.19,.085,gold);
function table(x,z,loaves){contact(x,z,.83);for(let dx of [-.35,.35])for(let dz of [-.55,.55])box(x+dx,.48,z+dz,.095,.96,.095,gold);box(x,1.02,z,.93,.14,1.38,gold);box(x,.82,z,.83,.07,1.3,gold);if(loaves)for(let dz of [-.32,.32])for(let i=0;i<6;i++)tube([x,1.11+i*.052,z+dz],[x,1.155+i*.052,z+dz],.19,[192,145,77],12);}
function lamp(mx,mz,seven){contact(mx,mz,.46);tube([mx,0,mz],[mx,1.86,mz],.066,gold);tube([mx,.015,mz],[mx,.09,mz],.28,gold);
if(seven)for(let sign of [-1,1])for(let k=1;k<=3;k++){let end=.22*k,base=1.34-.24*k,a=[mx,base,mz];for(let i=1;i<=10;i++){let t=i/10,b=[mx,base+(1.86-base)*(1-Math.cos(t*Math.PI/2)),mz+sign*end*Math.sin(t*Math.PI/2)];tube(a,b,.034,gold,8);a=b;}}
for(let k=seven?-3:0;k<=(seven?3:0);k++){let z=mz+k*.22;tube([mx,1.86,z],[mx,1.94,z],.086,gold);tube([mx,1.94,z],[mx,2.06,z],.026,[255,191,83],8);flame(mx,2.06,z);}}
if(first){
// 2 Chronicles 4:7–8: ten lampstands and ten tables; lamp shape and arrangement of tables are not established.
// Keep the five lamps on each side; use a simple lamp silhouette without asserting a seven-branched design.
for(let i=0;i<5;i++)for(let sign of [-1,1]){let z=4.2+i*2.7;lamp(sign*3.8,z,false);table(sign*2.1,z,false);}
}else{lamp(temple?-3.5:-1.65,objectZ,true);table(temple?3.5:1.675,objectZ,true);}
}
// Bake bounded illumination once, rather than evaluating each lamp on each drag frame.
// Warm local highlights approximate oil/candle light; no physical light simulation.
for(const face of faces){
 const [x,y,z]=face.center;let light=0;
 for(const p of lights){const d2=(x-p[0])**2+(y-p[1])**2+(z-p[2])**2;light+=.95/(1+d2*1.8);}
 const grain=1+.052*Math.sin(x*31.7+y*17.3+z*12.9);
 let contactShade=0;
 if(y<.03&&face.material!=='water')for(const source of shadeSources){
  const d2=(x-source.x)**2+(z-source.z)**2;
  contactShade=Math.max(contactShade,Math.max(0,1-d2/(source.r**2)));
 }
 const base=face.detail*grain*(garden?1.06:.86+Math.min(.45,light*.32))*(1-contactShade*.31);
 face.lit=face.color.map((v,i)=>clamp(v*base+Math.min(20,light*9)*[1,.57,.21][i],0,255));
}
function draw(){let W=canvas.clientWidth,H=canvas.clientHeight;if(W<1||H<1)return false;let d=Math.min(devicePixelRatio||1,1.6,Math.sqrt(1600000/(W*H))),w=Math.round(W*d),h=Math.round(H*d);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}ctx.setTransform(d,0,0,d,0,0);
let bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,garden?'#86a8a0':church?'#242b39':'#211a14');bg.addColorStop(1,garden?'#d8d8a5':church?'#54412d':'#47321d');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
let co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),f=Math.min(W,H)*.83*zoom;
const trans=p=>{let x=p[0]-camera[0],y=p[1]-camera[1],z=camera[2]-p[2];let xx=x*co-z*si,zz=x*si+z*co;return [xx,y*cp-zz*sp,y*sp+zz*cp];};
let polys=[];for(const face of faces){
 const center=trans(face.center),r=face.radius;
 if(center[2]+r<.12)continue;
 const far=Math.max(.12,center[2]+r);
 if(center[2]>r&&(Math.abs(center[0])-r>far*W/(2*f)||Math.abs(center[1])-r>far*H/(2*f)))continue;
 let cameraPoints=face.points.map(trans); // near-plane polygon clipping
if(cameraPoints.every(p=>p[2]<.12))continue;
let clipped=[];for(let i=0;i<cameraPoints.length;i++){let a=cameraPoints[i],b=cameraPoints[(i+1)%cameraPoints.length],ai=a[2]>=.12,bi=b[2]>=.12;if(ai)clipped.push(a);if(ai!==bi){let t=(.12-a[2])/(b[2]-a[2]);clipped.push(a.map((n,j)=>n+t*(b[j]-n)));}}
if(clipped.length<3)continue;let depth=clipped.reduce((sum,p)=>sum+p[2],0)/clipped.length;const pts=clipped.map(p=>[W/2+f*p[0]/p[2],H/2-f*p[1]/p[2]]);if(pts.every(p=>p[0]<-2)||pts.every(p=>p[0]>W+2)||pts.every(p=>p[1]<-2)||pts.every(p=>p[1]>H+2))continue;polys.push({pts,depth,face});}
polys.sort((a,b)=>b.depth-a.depth);for(const {pts,depth,face} of polys){let k=clamp(1.07-depth*(garden?.013:.023),garden?.80:.68,1);let fill=rgb(face.lit,k);
 if(face.material!=='flat'&&depth<12){
  const minX=Math.min(...pts.map(p=>p[0])),maxX=Math.max(...pts.map(p=>p[0]));
  const minY=Math.min(...pts.map(p=>p[1])),maxY=Math.max(...pts.map(p=>p[1]));
  if(maxX-minX>12&&maxY-minY>10){
   const gl=ctx.createLinearGradient(minX,minY,maxX,maxY);
   const sheen=face.material==='water'?.22:face.material==='metal'?.17:.095;
   gl.addColorStop(0,rgb(face.lit,k*(1-sheen)));
   gl.addColorStop(.56,rgb(face.lit,k*(1+sheen)));
   gl.addColorStop(1,fill);fill=gl;
  }
 }
 ctx.fillStyle=fill;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill();const grout=face.center[1]<.015&&face.material==='stone';
 ctx.strokeStyle=grout?rgb(face.lit,k*.74):fill;
 ctx.lineWidth=grout?.55:.35;ctx.stroke();}
// Subtle projected lamp glow; only for visible lamp positions, never a flashing animation.
for(const lamp of lights){const p=trans(lamp);if(p[2]<.4)continue;const x=W/2+f*p[0]/p[2],y=H/2-f*p[1]/p[2],r=clamp(f*.25/p[2],5,45);if(x<-r||x>W+r||y<-r||y>H+r)continue;const glow=ctx.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,'rgba(255,220,146,.23)');glow.addColorStop(1,'rgba(255,174,61,0)');ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,2*r,2*r);}
let vignette=ctx.createRadialGradient(W/2,H*.46,Math.min(W,H)*.2,W/2,H*.5,Math.max(W,H)*.75);vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,garden?'rgba(18,37,22,.18)':'rgba(0,0,0,.42)');ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);return true;}
function currentPose(){return {camera:camera.slice(),yaw,pitch,zoom};}
function usePose(pose){camera=pose.camera.slice();yaw=pose.yaw;pitch=pose.pitch;zoom=pose.zoom;}
function moveCamera(time){
 if(!transition)return;
 const {from,to,started}=transition,t=clamp((time-started)/290,0,1),a=t*t*(3-2*t);
 const mix=(x,y)=>x+(y-x)*a;
 usePose({camera:from.camera.map((v,i)=>mix(v,to.camera[i])),yaw:mix(from.yaw,to.yaw),pitch:mix(from.pitch,to.pitch),zoom:mix(from.zoom,to.zoom)});
 if(t===1)transition=null;
}
function request(){
 if(frame)return;
 frame=requestAnimationFrame(time=>{
  frame=0;frameTime=Number.isFinite(time)?time:frameTime+16;
  try{
   moveCamera(frameTime);const rendered=draw();
   if(!reportedReady&&rendered){reportedReady=true;send('ready');}
   if(transition)request();
  }catch{transition=null;send('error');}
 });
}
let pointer=null;canvas.addEventListener('pointerdown',e=>{if(pointer)return;transition=null;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!pointer||pointer.id!==e.pointerId)return;yaw=clamp(yaw+(e.clientX-pointer.x)*.004,-1.12,1.12);pitch=clamp(pitch+(e.clientY-pointer.y)*.004,-.64,.64);pointer.x=e.clientX;pointer.y=e.clientY;request();});for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{pointer=null;});
window.pmHolyPlace=function(action){const from=currentPose();if(transition)usePose(transition.to);switch(action){case 'forward':camera[2]=Math.max(garden?4.2:church?3.2:temple?4.0:3.0,camera[2]-.6);break;case 'back':camera[2]=Math.min(length-1,camera[2]+.6);break;case 'river':if(garden){camera=[.6,1.6,12];yaw=.65;pitch=-.16;}break;case 'tree':if(garden){camera=[0,1.6,5.8];yaw=0;pitch=.17;}break;case 'garden':if(garden){camera=[0,1.6,16];yaw=-.48;pitch=0;}break;case 'nave':if(church){camera=[0,1.6,11];yaw=0;pitch=.14;}break;case 'doors':if(church){camera=[0,1.6,4.4];yaw=pitch=0;}break;case 'candles':if(church){camera=[.35,1.6,6.4];yaw=.4;pitch=-.1;}break;case 'lamp':camera=[-.35,1.6,temple?11.6:6];yaw=-.42;pitch=0;break;case 'bread':camera=[.35,1.6,temple?11.6:6];yaw=.42;pitch=0;break;case 'incense':camera=[0,1.6,temple?4.2:3];yaw=pitch=0;break;case 'veil':if(!garden&&!church){camera=[0,1.6,temple?4.2:3];yaw=pitch=0;zoom=1.12;}break;case 'left':camera[0]=Math.max(-.85,camera[0]-.35);break;case 'right':camera[0]=Math.min(.85,camera[0]+.35);break;case 'reset':camera=[0,1.6,entry];yaw=pitch=0;zoom=1;break;case 'in':zoom=Math.min(1.7,zoom+.15);break;case 'out':zoom=Math.max(.8,zoom-.15);break;
 default:return;
 }
 if(reportedReady&&!pointer&&!reducedMotion){
  const to=currentPose();usePose(from);
  transition={from,to,started:typeof performance==='undefined'?frameTime:performance.now()};
 }
 request();
};window.addEventListener('resize',request);window.pmHolyPlace('${initial}');
}catch(e){send('error');}
})();
</script></body></html>`;}
