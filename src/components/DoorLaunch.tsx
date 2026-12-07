import React,{useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,AppState,Easing,Image,Pressable,StatusBar,StyleSheet,View,useWindowDimensions} from 'react-native';
import Svg,{Defs,Path,ClipPath,G,Image as SvgImage,LinearGradient,Stop,Rect} from 'react-native-svg';

const logo=require('../../assets/images/original-door.webp');
const background='#15170E';
// These coordinates refer only to the approved, immutable 1254px image.
const leaf='M420 196 L643 268 L644 965 L420 1030 Z';
const frame='M0 0 H1254 V1254 H0 Z M420 187 V1036 H835 V187 Z';
const corners=[[420,196],[643,268],[644,965],[420,1030]];
const aperture=[[419,186],[836,186],[836,1037],[419,1037]];

// Rectify the original door leaf in two affine triangles, using the exact source pixels.
// No projective native view transform: only SVG image clipping and a native-driven hinge scale.
function affine(source:number[][],target:number[][]){
 const [p,q,r]=source,[u,v,w]=target;
 const ax=q[0]-p[0],ay=q[1]-p[1],bx=r[0]-p[0],by=r[1]-p[1];
 const det=ax*by-ay*bx;
 const ux=v[0]-u[0],uy=v[1]-u[1],vx=w[0]-u[0],vy=w[1]-u[1];
 const a=(ux*by-vx*ay)/det,b=(uy*by-vy*ay)/det,c=(vx*ax-ux*bx)/det,d=(vy*ax-uy*bx)/det;
 return 'matrix('+[a,b,c,d,u[0]-a*p[0]-c*p[1],u[1]-b*p[0]-d*p[1]].join(' ')+')';
}
const triangles=[[0,1,2],[0,2,3]].map((ids,i)=>{
 const source=ids.map(j=>corners[j]),target=ids.map(j=>aperture[j]);
 return {id:'closedLeaf'+i,d:'M'+target.map(p=>p.join(' ')).join(' L')+' Z',matrix:affine(source,target)};
});
const ArtworkLayer=React.memo(function ArtworkLayer({part}:{part:'frame'|'leaf'}){
 return <Svg width="100%" height="100%" viewBox="0 0 1254 1254" style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
  <Defs><ClipPath id="framePixels"><Path d={frame} clipRule="evenodd" fillRule="evenodd"/></ClipPath>{triangles.map(t=><ClipPath key={t.id} id={t.id}><Path d={t.d}/></ClipPath>)}</Defs>
  {part==='frame'?<G clipPath="url(#framePixels)"><SvgImage href={logo} x={0} y={0} width={1254} height={1254}/></G>:triangles.map(t=><G key={t.id} clipPath={'url(#'+t.id+')'}><G transform={t.matrix}><SvgImage href={logo} x={0} y={0} width={1254} height={1254}/></G></G>)}
 </Svg>;
});
const PortalLight=React.memo(function PortalLight(){
 return <Svg width="100%" height="100%" viewBox="0 0 1254 1254" style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
  <Defs><LinearGradient id="portalLight" x1="0%" y1="50%" x2="100%" y2="50%"><Stop offset={0} stopColor="#302015"/><Stop offset={0.75} stopColor="#9B682D"/><Stop offset={1} stopColor="#E3B86A"/></LinearGradient></Defs>
  <Rect x={419} y={186} width={417} height={851} fill="url(#portalLight)"/>
 </Svg>;
});
export function BrandedLoading(){
 return <View style={styles.loading} accessibilityLabel="Loading Patristic Mystic"><StatusBar barStyle="light-content"/></View>;
}
export default function DoorLaunch({ready,onDone,onArtworkReady}:{ready:boolean;onDone:()=>void;onArtworkReady:()=>void}){
 const {width,height}=useWindowDimensions();
 const size=Math.max(1,Math.min(width*.72/.386,height*.78/.73,1300));
 const hinge=(420/1254-.5)*size;
 const [value]=useState(()=>new Animated.Value(0));
 const [travel]=useState(()=>new Animated.Value(0));
 const [motion,setMotion]=useState<boolean|null>(null);
 const animationStarted=useRef(false);
 const completed=useRef(false);
 const done=useRef(onDone);
 done.current=onDone;
 const finish=React.useCallback(()=>{
  if(completed.current)return;
  completed.current=true;value.stopAnimation();travel.stopAnimation();done.current();
 },[value,travel]);
 useEffect(()=>{
  let active=true;
  const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',enabled=>{if(active)setMotion(enabled)});
  const timer=setTimeout(()=>{if(active)setMotion(v=>v??true)},800);
  AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(active)setMotion(old=>old??v)}).catch(()=>{if(active)setMotion(true)});
  return()=>{active=false;clearTimeout(timer);sub.remove()};
 },[]);
 useEffect(()=>{
  if(!ready||motion===null||completed.current)return;
  if(motion){finish();return;}
  if(animationStarted.current)return;animationStarted.current=true;
  const animation=Animated.parallel([
   Animated.timing(value,{toValue:1,duration:620,easing:Easing.inOut(Easing.sin),useNativeDriver:true,isInteraction:false}),
   Animated.timing(travel,{toValue:1,delay:445,duration:280,easing:Easing.out(Easing.cubic),useNativeDriver:true,isInteraction:false})
  ]);
  animation.start(({finished})=>{if(finished)finish()});
  const deadline=setTimeout(finish,1600);
  const state=AppState.addEventListener('change',next=>{if(next==='background')finish()});
  return()=>{clearTimeout(deadline);state.remove();animation.stop();animationStarted.current=false;};
 },[ready,motion,value,travel,finish]);

 // One native-driven horizontal foreshortening of the original door leaf.
 // The original artwork opens on its hinge. A gentle final move through the
 // aperture reveals the actual live Home, not a screenshot or a second splash.
 const leafStyle={transform:[{translateX:hinge},{scaleX:value.interpolate({inputRange:[0,.14,.48,.82,1],outputRange:[1,.96,.55,.025,.025],extrapolate:'clamp'})},{translateX:-hinge}]};
 const lightStyle={opacity:value.interpolate({inputRange:[0,.16,.62,.87],outputRange:[1,1,.3,0],extrapolate:'clamp'})};
 const overlayStyle={opacity:travel.interpolate({inputRange:[0,.12,1],outputRange:[1,1,0],extrapolate:'clamp'})};
 const portalScale=travel.interpolate({inputRange:[0,1],outputRange:[1,Math.min(2.4,Math.max(1.55,width/(size*417/1254)*1.10))]});
 const marginX=Math.max(0,(width-size)/2),marginY=Math.max(0,(height-size)/2);
 return <Animated.View accessibilityViewIsModal style={[styles.overlay,overlayStyle]}>
  <StatusBar barStyle="light-content"/>
  <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:background,opacity:value.interpolate({inputRange:[0,.22,.8],outputRange:[1,1,0],extrapolate:'clamp'})}]}/>
  <View pointerEvents="none" style={{position:'absolute',left:0,top:0,bottom:0,width:marginX,backgroundColor:background}}/>
  <View pointerEvents="none" style={{position:'absolute',right:0,top:0,bottom:0,width:marginX,backgroundColor:background}}/>
  <View pointerEvents="none" style={{position:'absolute',left:0,right:0,top:0,height:marginY,backgroundColor:background}}/>
  <View pointerEvents="none" style={{position:'absolute',left:0,right:0,bottom:0,height:marginY,backgroundColor:background}}/>
  <Animated.View pointerEvents="none" style={{position:'absolute',left:(width-size)/2,top:(height-size)/2,width:size,height:size,opacity:1,transform:[{scale:portalScale}]}}>
   <Image source={logo} resizeMode="contain" onLoadEnd={onArtworkReady} style={{position:'absolute',width:size,height:size,opacity:0}} accessible={false}/>
   <Animated.View style={[StyleSheet.absoluteFill,lightStyle]}><PortalLight/></Animated.View>
   <Animated.View shouldRasterizeIOS renderToHardwareTextureAndroid style={[StyleSheet.absoluteFill,leafStyle]}>
    <ArtworkLayer part="leaf"/>
   </Animated.View>
   <View pointerEvents="none" shouldRasterizeIOS renderToHardwareTextureAndroid style={StyleSheet.absoluteFill}><ArtworkLayer part="frame"/></View>
  </Animated.View>
  {ready&&<Pressable accessibilityRole="button" accessibilityLabel="Skip opening animation" onPress={finish} style={StyleSheet.absoluteFill}/>}
 </Animated.View>;
}
const styles=StyleSheet.create({
 loading:{flex:1,backgroundColor:background},
 overlay:{...StyleSheet.absoluteFill,zIndex:1000,elevation:30,backgroundColor:'transparent',overflow:'hidden'},
});
