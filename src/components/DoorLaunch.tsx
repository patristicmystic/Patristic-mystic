import React,{useEffect,useMemo,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,AppState,Easing,Image,Pressable,StatusBar,StyleSheet,View,useWindowDimensions} from 'react-native';
import Svg,{Defs,Path,ClipPath,G,Image as SvgImage,LinearGradient,Stop,Rect} from 'react-native-svg';

const logo=require('../../assets/images/original-door.webp');
const background='#211913';
// These coordinates refer only to the approved, immutable 1254px image.
const leaf='M420 196 L643 268 L644 965 L420 1030 Z';
const frame='M0 0 H1254 V1254 H0 Z M420 187 V1036 H835 V187 Z';
const corners=[[420,196],[643,268],[644,965],[420,1030]];
const aperture=[[419,186],[836,186],[836,1037],[419,1037]];

// Rectify the perspective of the existing trapezoid into a closed leaf.
// Solve the four-point homography around the native view's central origin.
// This changes only the temporary animated projection, never the logo file.
function closedProjection(size:number){
 const rows:number[][]=[];
 for(let i=0;i<4;i++){
  const [x,y]=corners[i].map(v=>v/1254-.5);
  const [u,v]=aperture[i].map(v=>v/1254-.5);
  rows.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]);
 }
 for(let i=0;i<8;i++){
  let pivot=i;
  for(let j=i+1;j<8;j++)if(Math.abs(rows[j][i])>Math.abs(rows[pivot][i]))pivot=j;
  [rows[i],rows[pivot]]=[rows[pivot],rows[i]];
  const n=rows[i][i];if(Math.abs(n)<1e-9)return [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
  for(let j=i;j<9;j++)rows[i][j]/=n;
  for(let k=0;k<8;k++)if(k!==i){const m=rows[k][i];for(let j=i;j<9;j++)rows[k][j]-=m*rows[i][j];}
 }
 const [a,b,c,d,e,f,g,h]=rows.map(r=>r[8]);
 return [a,d,0,g/size,b,e,0,h/size,0,0,1,0,c*size,f*size,0,1];
}

function ArtworkLayer({part}:{part:'frame'|'leaf'}){
 const id=part==='frame'?'framePixels':'leafPixels';
 return <Svg width="100%" height="100%" viewBox="0 0 1254 1254" style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
  <Defs><ClipPath id={id}><Path d={part==='frame'?frame:leaf} clipRule="evenodd" fillRule="evenodd"/></ClipPath></Defs>
  <G clipPath={'url(#'+id+')'}><SvgImage href={logo} x={0} y={0} width={1254} height={1254}/></G>
 </Svg>;
}
function PortalLight(){
 return <Svg width="100%" height="100%" viewBox="0 0 1254 1254" style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
  <Defs><LinearGradient id="portalLight" x1="0%" y1="50%" x2="100%" y2="50%"><Stop offset={0} stopColor="#302015"/><Stop offset={0.75} stopColor="#9B682D"/><Stop offset={1} stopColor="#E3B86A"/></LinearGradient></Defs>
  <Rect x={419} y={186} width={417} height={851} fill="url(#portalLight)"/>
 </Svg>;
}
export function BrandedLoading(){
 return <View style={styles.loading} accessibilityLabel="Loading Patristic Mystic"><StatusBar barStyle="light-content"/></View>;
}
export default function DoorLaunch({ready,onDone,onArtworkReady}:{ready:boolean;onDone:()=>void;onArtworkReady:()=>void}){
 const {width,height}=useWindowDimensions();
 const size=Math.max(1,Math.min(width*.90/.386,height*.90/.73,1800));
 const hinge=(420/1254-.5)*size;
 const projection=useMemo(()=>closedProjection(size),[size]);
 const portalScale=Math.max(2.8,width/(size*415/1254)*1.35,height/(size*849/1254)*1.25);
 const value=useRef(new Animated.Value(0)).current;
 const [motion,setMotion]=useState<boolean|null>(null);
 const completed=useRef(false);
 const done=useRef(onDone);
 done.current=onDone;
 const finish=React.useCallback(()=>{
  if(completed.current)return;
  completed.current=true;value.stopAnimation();done.current();
 },[value]);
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
  const anim=Animated.timing(value,{toValue:1,duration:1900,easing:Easing.linear,useNativeDriver:true,isInteraction:false});
  anim.start(({finished})=>{if(finished)finish()});
  const deadline=setTimeout(finish,2800);
  const state=AppState.addEventListener('change',next=>{if(next==='background')finish()});
  return()=>{clearTimeout(deadline);state.remove();anim.stop()};
 },[ready,motion,value,finish]);

 // Closed from the first visible frame. Open inward about the hinge, then
 // travel through the real aperture into Home, not a separate splash image.
 const angle=value.interpolate({inputRange:[0,.08,.25,.45,.64,1],outputRange:['0deg','0deg','22deg','63deg','86deg','86deg'],extrapolate:'clamp'});
 const zoom=value.interpolate({inputRange:[0,.52,.68,.83,1],outputRange:[1,1,1.12,1.85,portalScale],extrapolate:'clamp'});
 const light=value.interpolate({inputRange:[0,.22,.58,.78],outputRange:[1,1,.68,0],extrapolate:'clamp'});
 const backdrop=value.interpolate({inputRange:[0,.48,.70,1],outputRange:[1,1,0,0],extrapolate:'clamp'});
 const opacity=value.interpolate({inputRange:[0,.84,1],outputRange:[1,1,0],extrapolate:'clamp'});
 return <Animated.View accessibilityViewIsModal style={[styles.overlay,{opacity}]}>
  <StatusBar hidden barStyle="light-content"/>
  <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:background,opacity:backdrop}]}/>
  <Animated.View pointerEvents="none" style={{position:'absolute',left:(width-size)/2,top:(height-size)/2,width:size,height:size,transform:[{scale:zoom}]}}>
   <Image source={logo} resizeMode="contain" onLoadEnd={onArtworkReady} style={{position:'absolute',width:size,height:size,opacity:0}} accessible={false}/>
   <Animated.View style={[StyleSheet.absoluteFill,{opacity:light}]}><PortalLight/></Animated.View>
   <Animated.View style={[StyleSheet.absoluteFill,{transform:[{perspective:size*2},{translateX:hinge},{rotateY:angle},{translateX:-hinge}]}]}>
    <View style={[StyleSheet.absoluteFill,{transform:[{matrix:projection}]}]}><ArtworkLayer part="leaf"/></View>
   </Animated.View>
   <ArtworkLayer part="frame"/>
  </Animated.View>
  {ready&&<Pressable accessibilityRole="button" accessibilityLabel="Skip opening animation" onPress={finish} style={StyleSheet.absoluteFill}/>}
 </Animated.View>;
}
const styles=StyleSheet.create({
 loading:{flex:1,backgroundColor:background},
 overlay:{...StyleSheet.absoluteFill,zIndex:1000,elevation:30,backgroundColor:'transparent',overflow:'hidden'},
});
