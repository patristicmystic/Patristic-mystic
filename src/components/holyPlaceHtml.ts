// Self-contained first-person sanctuary renderer. No network, CDN, paid assets or external libraries.
export type SanctuaryEra='tabernacle'|'solomon'|'herodian';
export function holyPlaceHtml(era:SanctuaryEra='tabernacle'):string{const variant=era==='solomon'?'solomon':era==='herodian'?'herodian':'tabernacle';return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'"><style>html,body,canvas{margin:0;width:100%;height:100%;display:block;background:#1e1812;overflow:hidden;touch-action:none}</style></head><body><canvas id="scene"></canvas><script>
(function(){
const send=s=>window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(s);
try{
const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas');
const era='${variant}',first=era==='solomon',temple=era!=='tabernacle',half=temple?5:2.5,length=temple?20:10,ceiling=first?15:temple?24:5,entry=length-1.8;
let yaw=0,pitch=0,camera=[0,1.6,entry],zoom=1,frame=0,faces=[],reportedReady=false;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const add=(points,color,detail=0)=>faces.push({points,color,detail});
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
// Visitor faces west; the room proportions and ornamental details are interpretive.
const wall=first?[160,111,47]:temple?[168,132,73]:wood;
for(let z=0;z<length;z+=.5){
 box(-half,ceiling/2,z,.13,ceiling,.5,wall);box(half,ceiling/2,z,.13,ceiling,.5,wall);box(0,ceiling-.02,z,half*2,.06,.5,first?[126,81,38]:temple?[126,98,61]:[85,54,57]);
}
for(let z=.25;z<length;z+=temple?1:.5){box(-half+.11,ceiling/2,z,.05,ceiling,.035,gold);box(half-.11,ceiling/2,z,.05,ceiling,.035,gold);}
const tile=temple?1:.5;
for(let x=-half;x<half;x+=tile)for(let z=0;z<length;z+=tile){const n=Math.round(8*Math.sin(x*8+z*3));add([[x,0,z],[x+tile,0,z],[x+tile,0,z+tile],[x,0,z+tile]],first?[145+n,105,48]:temple?[149+n,134,107]:[115+n,91,63],.8);}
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
const altarZ=temple?2.6:1.5,objectZ=temple?8:4.1;
box(0,.56,altarZ,.54,1.12,.54,gold);box(0,1.15,altarZ,.66,.12,.66,gold);for(let x of [-.26,.26])for(let z of [altarZ-.26,altarZ+.26])box(x,1.28,z,.085,.19,.085,gold);
function table(x,z,loaves){for(let dx of [-.35,.35])for(let dz of [-.55,.55])box(x+dx,.48,z+dz,.095,.96,.095,gold);box(x,1.02,z,.93,.14,1.38,gold);box(x,.82,z,.83,.07,1.3,gold);if(loaves)for(let dz of [-.32,.32])for(let i=0;i<6;i++)tube([x,1.11+i*.052,z+dz],[x,1.155+i*.052,z+dz],.19,[192,145,77],12);}
function lamp(mx,mz,seven){tube([mx,0,mz],[mx,1.86,mz],.066,gold);tube([mx,.015,mz],[mx,.09,mz],.28,gold);
if(seven)for(let sign of [-1,1])for(let k=1;k<=3;k++){let end=.22*k,base=1.34-.24*k,a=[mx,base,mz];for(let i=1;i<=10;i++){let t=i/10,b=[mx,base+(1.86-base)*(1-Math.cos(t*Math.PI/2)),mz+sign*end*Math.sin(t*Math.PI/2)];tube(a,b,.034,gold,8);a=b;}}
for(let k=seven?-3:0;k<=(seven?3:0);k++){let z=mz+k*.22;tube([mx,1.86,z],[mx,1.94,z],.086,gold);tube([mx,1.94,z],[mx,2.06,z],.026,[255,191,83],8);}}
if(first){
// 2 Chronicles 4:7–8: ten lampstands and ten tables; lamp shape and arrangement of tables are not established.
// Keep the five lamps on each side; use a simple lamp silhouette without asserting a seven-branched design.
for(let i=0;i<5;i++)for(let sign of [-1,1]){let z=4.2+i*2.7;lamp(sign*3.8,z,false);table(sign*2.1,z,false);}
}else{lamp(temple?-3.5:-1.65,objectZ,true);table(temple?3.5:1.675,objectZ,true);}
function draw(){frame=0;let W=canvas.clientWidth,H=canvas.clientHeight;if(W<1||H<1)return;let d=Math.min(devicePixelRatio||1,1.6),w=Math.round(W*d),h=Math.round(H*d);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}ctx.setTransform(d,0,0,d,0,0);
let bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#211a14');bg.addColorStop(1,'#47321d');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
let co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),f=Math.min(W,H)*.83*zoom;
const trans=p=>{let x=p[0]-camera[0],y=p[1]-camera[1],z=camera[2]-p[2];let xx=x*co-z*si,zz=x*si+z*co;return [xx,y*cp-zz*sp,y*sp+zz*cp];};
let polys=[];for(const face of faces){let pts=face.points.map(trans); // near-plane polygon clipping
let clipped=[];for(let i=0;i<pts.length;i++){let a=pts[i],b=pts[(i+1)%pts.length],ai=a[2]>=.12,bi=b[2]>=.12;if(ai)clipped.push(a);if(ai!==bi){let t=(.12-a[2])/(b[2]-a[2]);clipped.push(a.map((n,j)=>n+t*(b[j]-n)));}}
if(clipped.length<3)continue;let depth=clipped.reduce((sum,p)=>sum+p[2],0)/clipped.length;polys.push({pts:clipped.map(p=>[W/2+f*p[0]/p[2],H/2-f*p[1]/p[2]]),depth,face});}
polys.sort((a,b)=>b.depth-a.depth);for(const {pts,depth,face} of polys){let k=(face.detail||1)*clamp(1.07-depth*.029,.68,1);ctx.fillStyle='rgb('+face.color.map(n=>Math.round(clamp(n*k,0,255))).join(',')+')';ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.45;ctx.stroke();}
let vignette=ctx.createRadialGradient(W/2,H*.46,Math.min(W,H)*.2,W/2,H*.5,Math.max(W,H)*.75);vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,0,0,.52)');ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);}
function request(){if(!frame)frame=requestAnimationFrame(()=>{try{draw();if(!reportedReady&&canvas.width>0&&canvas.height>0){reportedReady=true;send('ready');}}catch{frame=0;send('error');}});}
let pointer=null;canvas.addEventListener('pointerdown',e=>{if(pointer)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!pointer||pointer.id!==e.pointerId)return;yaw=clamp(yaw+(e.clientX-pointer.x)*.004,-1.12,1.12);pitch=clamp(pitch+(e.clientY-pointer.y)*.004,-.52,.52);pointer.x=e.clientX;pointer.y=e.clientY;request();});for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{pointer=null;});
window.pmHolyPlace=function(action){switch(action){case 'forward':camera[2]=Math.max(temple?4.0:3.0,camera[2]-.6);break;case 'back':camera[2]=Math.min(length-1,camera[2]+.6);break;case 'lamp':camera=[-.35,1.6,temple?11.6:6];yaw=-.42;pitch=0;break;case 'bread':camera=[.35,1.6,temple?11.6:6];yaw=.42;pitch=0;break;case 'incense':camera=[0,1.6,temple?4.2:3];yaw=pitch=0;break;case 'reset':camera=[0,1.6,entry];yaw=pitch=0;zoom=1;break;case 'in':zoom=Math.min(1.7,zoom+.15);break;case 'out':zoom=Math.max(.8,zoom-.15);break;}request();};window.addEventListener('resize',request);request();
}catch(e){send('error');}
})();
</script></body></html>`;}
