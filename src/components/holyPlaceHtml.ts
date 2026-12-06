// Self-contained first-person sanctuary renderer. No network, CDN, paid assets or external libraries.
export function holyPlaceHtml():string{return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'"><style>html,body,canvas{margin:0;width:100%;height:100%;display:block;background:#1e1812;overflow:hidden;touch-action:none}</style></head><body><canvas id="scene"></canvas><script>
(function(){
const send=s=>window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(s);
try{
const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas');
let yaw=0,pitch=0,camera=[0,1.6,8.2],zoom=1,frame=0,faces=[];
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
// Visitor faces west; north is the right side and south is the left.
for(let z=0;z<10;z+=.5){box(-2.5,2.5,z,.13,5,.5,wood);box(2.5,2.5,z,.13,5,.5,wood);box(0,4.98,z,5,.06,.5,[85,54,57]);}
for(let z=.25;z<10;z+=.5){box(-2.39,2.5,z,.05,5,.035,gold);box(2.39,2.5,z,.05,5,.035,gold);}
for(let x=-2.5;x<2.5;x+=.5)for(let z=0;z<10;z+=.5)add([[x,0,z],[x+.5,0,z],[x+.5,0,z+.5],[x,0,z+.5]],[115+Math.round(8*Math.sin(x*8+z*3)),91,63],.8);
// Woven veil: blue, purple, scarlet and linen. Interpretive folds, not a recovered textile.
for(let x=-2.5;x<2.5;x+=.065){let col=Math.floor((x+2.5)/.63)%4;let tone=[[52,57,111],[81,46,94],[119,40,48],[159,140,105]][col];
let z=.10+.055*Math.sin(x*21);add([[x,.05,z],[x+.067,.05,z],[x+.067,4.9,z],[x,4.9,z]],tone,.78+.24*Math.cos(x*21));}
for(let x of [-2.1,-.7,.7,2.1])tube([x,0,.22],[x,4.95,.22],.065,gold);
// Incense altar in front of the veil; horn details.
box(0,.56,1.5,.54,1.12,.54,gold);box(0,1.15,1.5,.66,.12,.66,gold);for(let x of [-.26,.26])for(let z of [1.24,1.76])box(x,1.28,z,.085,.19,.085,gold);
// Table at north (right). Twelve loaves in two groups of six.
for(let x of [1.32,2.03])for(let z of [3.55,4.65])box(x,.48,z,.095,.96,.095,gold);
box(1.675,1.02,4.1,.93,.14,1.38,gold);box(1.675,.82,4.1,.83,.07,1.3,gold);
for(let z of [3.78,4.42])for(let i=0;i<6;i++)tube([1.675,1.11+i*.052,z],[1.675,1.155+i*.052,z],.19,[192,145,77],16);
// Seven lamps on six branches and central stem; branching shape interpretive.
const mx=-1.65,mz=4.1; tube([mx,0,mz],[mx,1.86,mz],.066,gold);tube([mx,.015,mz],[mx,.09,mz],.28,gold);
for(let sign of [-1,1])for(let k=1;k<=3;k++){let end=.22*k,base=1.34-.24*k;let a=[mx,base,mz];for(let i=1;i<=10;i++){let t=i/10,b=[mx,base+(1.86-base)*(1-Math.cos(t*Math.PI/2)),mz+sign*end*Math.sin(t*Math.PI/2)];tube(a,b,.034,gold,8);a=b;}}
for(let k=-3;k<=3;k++){let z=mz+k*.22;tube([mx,1.86,z],[mx,1.94,z],.086,gold);tube([mx,1.94,z],[mx,2.06,z],.026,[255,191,83],8);}
function draw(){frame=0;let W=canvas.clientWidth,H=canvas.clientHeight;if(W<1||H<1)return;let d=Math.min(devicePixelRatio||1,1.6),w=Math.round(W*d),h=Math.round(H*d);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}ctx.setTransform(d,0,0,d,0,0);
let bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#211a14');bg.addColorStop(1,'#47321d');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
let co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),f=Math.min(W,H)*.83*zoom;
const trans=p=>{let x=p[0]-camera[0],y=p[1]-camera[1],z=camera[2]-p[2];let xx=x*co-z*si,zz=x*si+z*co;return [xx,y*cp-zz*sp,y*sp+zz*cp];};
let polys=[];for(const face of faces){let pts=face.points.map(trans); // near-plane polygon clipping
let clipped=[];for(let i=0;i<pts.length;i++){let a=pts[i],b=pts[(i+1)%pts.length],ai=a[2]>=.12,bi=b[2]>=.12;if(ai)clipped.push(a);if(ai!==bi){let t=(.12-a[2])/(b[2]-a[2]);clipped.push(a.map((n,j)=>n+t*(b[j]-n)));}}
if(clipped.length<3)continue;let depth=clipped.reduce((sum,p)=>sum+p[2],0)/clipped.length;polys.push({pts:clipped.map(p=>[W/2+f*p[0]/p[2],H/2-f*p[1]/p[2]]),depth,face});}
polys.sort((a,b)=>b.depth-a.depth);for(const {pts,depth,face} of polys){let k=(face.detail||1)*clamp(1.07-depth*.029,.68,1);ctx.fillStyle='rgb('+face.color.map(n=>Math.round(clamp(n*k,0,255))).join(',')+')';ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.45;ctx.stroke();}
let vignette=ctx.createRadialGradient(W/2,H*.46,Math.min(W,H)*.2,W/2,H*.5,Math.max(W,H)*.75);vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,0,0,.52)');ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H);}
function request(){if(!frame)frame=requestAnimationFrame(draw);}
let pointer=null;canvas.addEventListener('pointerdown',e=>{if(pointer)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!pointer||pointer.id!==e.pointerId)return;yaw=clamp(yaw+(e.clientX-pointer.x)*.004,-1.12,1.12);pitch=clamp(pitch+(e.clientY-pointer.y)*.004,-.52,.52);pointer.x=e.clientX;pointer.y=e.clientY;request();});for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{pointer=null;});
window.pmHolyPlace=function(action){switch(action){case 'forward':camera[2]=Math.max(3.0,camera[2]-.6);break;case 'back':camera[2]=Math.min(9,camera[2]+.6);break;case 'lamp':camera=[-.35,1.6,6];yaw=-.42;pitch=0;break;case 'bread':camera=[.35,1.6,6];yaw=.42;pitch=0;break;case 'incense':camera=[0,1.6,3];yaw=pitch=0;break;case 'reset':camera=[0,1.6,8.2];yaw=pitch=0;zoom=1;break;case 'in':zoom=Math.min(1.7,zoom+.15);break;case 'out':zoom=Math.max(.8,zoom-.15);break;}request();};window.addEventListener('resize',request);request();send('ready');
}catch(e){send('error');}
})();
</script></body></html>`;}
