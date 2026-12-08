import React,{useEffect,useMemo,useState,useRef} from 'react';
import {View,Text,Pressable,PanResponder} from 'react-native';
import Svg,{Polygon,Ellipse,Rect,Defs,LinearGradient,Stop,Path,Circle,Text as SvgText,G} from 'react-native-svg';
import {useAppearance} from '../theme/Appearance';

type Point=[number,number,number];
type Face={points:Point[];fill:string};
type Block={x:number;y:number;z:number;w:number;d:number;h:number;color:string};
const stone='#C4A779',gold='#C89A47',wood='#80542F',linen='#E2D6BA',purple='#74496F';
const box=(x:number,y:number,z:number,w:number,d:number,h:number,color:string):Block=>({x,y,z,w,d,h,color});
// These marker positions belong to our illustrative geometry, not surveyed coordinates.
const landmarks:Point[][]=[
 [[0,5.4,.05],[-4,-.4,.05],[-2,2,.08],[0,1,2.5]],
 [[0,4.4,.9],[0,3.5,.95],[0,2.1,.7],[-1.55,-.15,.95],[1.53,-.15,.85],[0,-1,.95],[1.5,-1.9,2.5],[0,-2.8,.95]],
 [[0,1.4,.4],[-4.1,2.7,.9],[0,3.4,1.2],[0,-.3,.4],[0,-3.3,.7]],
 [[-5.8,3,.1],[0,4,.1],[0,2,.1],[0,1,.4],[0,-.7,.4],[0,-3.3,.4]],
 [[0,4.4,.2],[0,1.5,.2],[-2.8,-1.95,1.72],[-1.65,-1.95,1.72],[0,-1.8,2.4],[1.65,-1.95,1.72],[2.8,-1.95,1.72],[0,-3.1,1.1]]
];
function geometry(scene:number){
 const blocks:Block[]=[box(-8,-6,-.35,16,12,.35,scene===0?'#536749':stone)];
 const add=(...b:Block[])=>blocks.push(...b);
 function fence(x:number,y:number,w:number,d:number,h=.8,color=linen){
  add(box(x,y,0,w,.15,h,color),box(x,y+d,0,w,.15,h,color),box(x,y,0,.15,d,h,color),box(x+w,y,0,.15,d,h,color));
 }
 function column(x:number,y:number,h=2.7,color=stone){add(box(x-.15,y-.15,0,.3,.3,h,color),box(x-.24,y-.24,0,.48,.48,.18,color),box(x-.24,y-.24,h-.15,.48,.48,.15,color))}
 function menorah(x:number,y:number,z:number){
  add(box(x-.26,y-.17,z,.52,.34,.09,gold),box(x-.055,y-.055,z+.09,.11,.11,.75,gold));
  for(let i=-3;i<=3;i++){const dx=i*.14;const h=.24+Math.abs(i)*.09;
   if(i!==0){add(box(x+Math.min(0,dx),y-.035,z+.79-h,Math.abs(dx),.07,.075,gold),box(x+dx-.033,y-.033,z+.79-h,.066,.066,h,gold));}
   add(box(x+dx-.055,y-.055,z+.78,.11,.11,.09,'#E9C46C'),box(x+dx-.025,y-.025,z+.87,.05,.05,.08,'#F9D98C'));
  }
 }
 if(scene===0){
  add(box(-7,-1,0,14,1.2,.03,'#6B9AA3'));
  [[-5,-3],[-3,3],[4,3],[6,-3],[0,-3],[0,1]].forEach(([x,y],i)=>{add(box(x-.12,y-.12,0,.24,.24,1.5,wood),box(x-.6,y-.6,1.15,1.2,1.2,1.3,i===5?'#A9A15C':'#74865A'))});
 }else if(scene===1){
  // Exodus 27:13–16: distinguish the entrance screen from the linen enclosure.
  // Cutaway schematic: front edge represents east; dimensions are illustrative.
  add(box(-6,-4.5,0,12,.15,.85,linen),box(-6,-4.5,0,.15,9,.85,linen),box(5.85,-4.5,0,.15,9,.85,linen),box(-6,4.5,0,3.6,.15,.85,linen),box(2.4,4.5,0,3.6,.15,.85,linen));
  const gateColors=['#42658E',purple,'#943B44',linen];
  for(let i=0;i<12;i++)add(box(-2.4+i*.4,4.5,0,.4,.12,.7,gateColors[i%gateColors.length]));
  for(const x of [-2.4,-.8,.8,2.4])add(box(x-.06,4.45,0,.12,.22,.9,wood));
  add(box(-2.3,-3.8,0,4.6,5.2,.12,wood),box(-2.3,-3.8,.12,.18,5.2,2.4,gold),box(-2.3,-3.8,.12,4.6,.18,2.4,gold),box(2.12,-3.8,.12,.18,5.2,2.4,gold),box(-2.3,-1.9,.12,4.6,.12,2.35,purple));
  add(box(-.8,3,0,1.6,1.1,.9,'#986D42'),box(-.4,1.8,0,.8,.6,.65,'#AF8B5A'),box(-.65,-3.1,.12,1.3,.65,.7,gold),box(1.2,-.5,.12,.65,.7,.75,gold),box(-.35,-1.25,.12,.7,.65,.9,gold));
  menorah(-1.55,-.15,.12);
  // Leviticus 24:5–6: twelve loaves in two groups of six, depicted schematically.
  for(let i=0;i<12;i++)add(box(1.25+(i%6)*.09,-.42+Math.floor(i/6)*.28,.88,.075,.16,.045,'#CFA76F'));
  for(let i=0;i<4;i++)add(box(-.91+(i%2)*1.55,2.96+Math.floor(i/2)*1.05,.86,.16,.16,.14,'#B8894C'));
 }else if(scene===2||scene===3){
  fence(-7,-5,14,10,scene===3?1.15:.65,stone);
  add(box(-3.8,-4.5,0,7.6,6,.35,'#D8C6A5'),box(-3,-4.1,.35,.32,5.3,3.6,stone),box(2.68,-4.1,.35,.32,5.3,3.6,stone),box(-3,-4.1,.35,6,.32,3.6,stone),box(-3,-2,.35,6,.18,3.5,scene===3?linen:gold));
  add(box(-3.3,-4.4,3.95,6.6,2.4,.35,scene===3?'#DDD3BF':wood),box(-3.3,-4.4,4.3,6.6,.35,.45,gold));
  for(const x of [-2.6,2.6])column(x,1.5,3.1,scene===3?stone:'#AD864F');
  add(box(-1,2.7,0,2,1.5,1.1,'#AD8760'),box(-4.8,2,0,1.4,1.4,.8,'#96734D'));
  if(scene===3){fence(-5,-3.5,10,7,.45,'#B5A58C');for(let x=-6;x<=6;x+=2){column(x,-4.8,2);column(x,4.8,2)};add(box(-6.8,-5,2,13.6,.5,.25,stone),box(-6.8,4.5,2,13.6,.5,.25,stone))}
  else add(box(-.65,-3.5,.35,1.3,.7,.7,gold));
 }else{
  add(box(-3.8,-4.6,0,7.6,9.2,.16,stone),box(-3.8,-4.6,.16,.2,9.2,2.7,stone),box(3.6,-4.6,.16,.2,9.2,2.7,stone),box(-3.8,-4.6,.16,7.6,.25,2.7,stone));
  add(box(-3.5,-1.65,.16,7,.25,1.9,wood),box(-.55,-1.8,.16,1.1,.3,2.35,gold),box(-.85,-3.65,.16,1.7,1.1,.95,linen));
  for(const x of [-2.8,-1.65,1.65,2.8])add(box(x-.38,-1.92,.9,.76,.06,.8,gold));
  for(const x of [-2.5,2.5])for(const y of [0,1.6,3.2])add(box(x-.7,y,.16,1.4,.3,.48,wood));
  for(const x of [-3.15,3.15])for(const y of [-.4,2.5])column(x,y,2.6);
 }
 return blocks;
}
function shade(hex:string,factor:number){const n=parseInt(hex.slice(1),16);return '#'+[n>>16&255,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*factor))).toString(16).padStart(2,'0')).join('')}
function projector(angle:number){const a=angle*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);return ([x,y,z]:Point)=>[180+(x*cs-y*sn)*12,145+(x*sn+y*cs)*6.7-z*19];}
function renderFaces(blocks:Block[],angle:number){
 const a=angle*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);
 const project=projector(angle);
 const faces:{points:string;fill:string;depth:number}[]=[];
 for(const b of blocks){
  const {x,y,z,w,d,h,color}=b;
  const p:Point[]=[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z],[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]];
  const sides=[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]];
  sides.forEach((ids,i)=>{const pts=ids.map(j=>p[j]);const xy=pts.map(project);const cross=(xy[1][0]-xy[0][0])*(xy[2][1]-xy[0][1])-(xy[1][1]-xy[0][1])*(xy[2][0]-xy[0][0]);if(i<4&&cross<=0)return;faces.push({points:xy.map(v=>v.join(',')).join(' '),fill:shade(color,[.78,.65,.86,.7,1.08][i]),depth:pts.reduce((sum,[x,y,z])=>sum+(x*sn+y*cs)*.82+z*.57,0)/4})});
 }
 return faces.sort((a,b)=>a.depth-b.depth);
}
export default function SacredSpaceModel({scene,title,station,onSelect,stationNames,expanded=false}:{scene:number;title:string;station:number;onSelect:(index:number)=>void;stationNames:string[];expanded?:boolean}){
 const {colors:c}=useAppearance();const [angle,setAngle]=useState(35);const start=useRef(35);const current=useRef(angle);current.current=angle;
 const blocks=useMemo(()=>geometry(scene),[scene]);
 const faces=useMemo(()=>renderFaces(blocks,angle),[blocks,angle]);
 const markers=useMemo(()=>(landmarks[scene]||[]).map(projector(angle)),[scene,angle]);
 const [showMarkers,setShowMarkers]=useState(true);const [zoom,setZoom]=useState(1);
 const [focusStation,setFocusStation]=useState(false);
 const target=focusStation?markers[station]:undefined;
 const viewWidth=360/zoom,viewHeight=280/zoom;
 const centerX=target&&zoom>1?Math.max(viewWidth/2,Math.min(360-viewWidth/2,target[0])):180;
 const centerY=target&&zoom>1?Math.max(viewHeight/2,Math.min(280-viewHeight/2,target[1]-14)):140;
 const viewport=`${centerX-viewWidth/2} ${centerY-viewHeight/2} ${viewWidth} ${viewHeight}`;
 const frame=useRef<number|null>(null),desired=useRef(35);
 useEffect(()=>()=>{if(frame.current!==null)cancelAnimationFrame(frame.current);},[]);
 const drag=useMemo(()=>PanResponder.create({
  onMoveShouldSetPanResponder:(_,g)=>g.numberActiveTouches===1&&g.x0>28&&Math.abs(g.dx)>12&&Math.abs(g.dx)>Math.abs(g.dy)*1.5,
  onPanResponderGrant:()=>{start.current=current.current;},
  onPanResponderMove:(_,g)=>{
   if(g.numberActiveTouches!==1)return;
   desired.current=((Math.round((start.current+g.dx*.55)/2)*2)%360+360)%360;
   if(frame.current===null)frame.current=requestAnimationFrame(()=>{frame.current=null;setAngle(desired.current);});
  },
  onPanResponderTerminate:()=>{if(frame.current!==null){cancelAnimationFrame(frame.current);frame.current=null;}},
 }),[]);

 return <View style={{gap:10}}>
  <View accessibilityLabel={'Illustrative three-dimensional architectural model of '+title} style={{borderRadius:20,overflow:'hidden',borderWidth:1,borderColor:c.heroLine,backgroundColor:'#211913'}} {...drag.panHandlers}>
   <Svg width="100%" height={expanded?380:280} viewBox={viewport}>
    <Defs><LinearGradient id="sceneGround" x1="0" y1="0" x2="0%" y2="100%"><Stop offset={0} stopColor="#392B20"/><Stop offset={1} stopColor="#16120F"/></LinearGradient></Defs>
    <Rect x={-60} y={-60} width={480} height={400} fill="url(#sceneGround)"/>
    <Ellipse cx={180} cy={201} rx={135} ry={35} fill="#0C0907" opacity={.65}/>
    {faces.map((f,i)=><Polygon key={i} points={f.points} fill={f.fill} stroke="#3F3328" strokeWidth={.45} strokeLinejoin="round"/>)}
    {showMarkers&&markers.map(([x,y],i)=><G key={i} onPress={()=>onSelect(i)} accessibilityLabel={stationNames[i]}><Path d={'M'+x+' '+(y-10)+'V'+y} stroke="#E5C78C" strokeWidth={1.4}/><Circle cx={x} cy={y-19} r={12} fill={station===i?'#E5C78C':'#211913'} stroke="#E5C78C" strokeWidth={1.3}/><SvgText x={x} y={y-15} fontSize={10} fontWeight="bold" textAnchor="middle" fill={station===i?'#211913':'#FFF4DF'}>{String(i+1)}</SvgText></G>)}
   </Svg>
  </View>
  <View style={{flexDirection:'row',gap:8,alignItems:'center',justifyContent:'space-between'}}>
   {[-45,0,45].map((delta,i)=><Pressable key={i} accessibilityRole="button" accessibilityLabel={delta===0?'Reset view':delta<0?'Rotate left':'Rotate right'} onPress={()=>{if(delta===0){setZoom(1);setFocusStation(false);}setAngle(v=>delta===0?35:((v+delta)%360+360)%360)}} style={{flex:1,minHeight:44,borderWidth:1,borderColor:c.border,borderRadius:12,alignItems:'center',justifyContent:'center',backgroundColor:c.panel}}><Text style={{color:c.gold,fontWeight:'600'}}>{delta===0?'Reset':delta<0?'‹ Rotate':'Rotate ›'}</Text></Pressable>)}
  </View>
  <View style={{flexDirection:'row',gap:8,alignItems:'center'}}>{[-.2,.2].map(delta=><Pressable key={delta} accessibilityRole="button" accessibilityLabel={delta<0?'Zoom out':'Zoom in'} disabled={delta<0?zoom<=.8:zoom>=1.8} onPress={()=>setZoom(v=>Math.max(.8,Math.min(1.8,Math.round((v+delta)*10)/10)))} style={{minHeight:44,minWidth:52,alignItems:'center',justifyContent:'center',borderRadius:12,borderWidth:1,borderColor:c.border}}><Text style={{color:c.gold,fontSize:20}}>{delta<0?'−':'+'}</Text></Pressable>)}<Text style={{color:c.muted,flex:1,textAlign:'right'}}>{Math.round(zoom*100)}% · {Math.round(((angle%360)+360)%360)}°</Text></View>
  <Pressable accessibilityRole="button" accessibilityState={{selected:focusStation}} onPress={()=>{setFocusStation(v=>!v);if(!focusStation)setZoom(1.6);else setZoom(1);}} style={{minHeight:44,justifyContent:'center',alignItems:'center',borderRadius:12,borderWidth:1,borderColor:focusStation?c.gold:c.border,backgroundColor:focusStation?c.raised:c.panel,padding:8}}><Text style={{color:c.gold,fontWeight:'600',textAlign:'center'}}>{focusStation?'Return to whole sanctuary':'Focus on selected station'}</Text></Pressable>
  <Pressable accessibilityRole="button" accessibilityState={{selected:showMarkers}} onPress={()=>setShowMarkers(v=>!v)} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{showMarkers?'Hide numbered stations':'Show numbered stations'}</Text></Pressable>
  <Text style={{color:c.text,fontSize:15,fontWeight:'600'}}>{stationNames[station]}</Text>
  <Text style={{color:c.muted,fontSize:12,lineHeight:18}}>Interactive architectural study model · illustrative, not surveyed or photorealistic. Drag to rotate, zoom, and select numbered stations.</Text>
 </View>;
}
