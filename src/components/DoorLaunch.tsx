import React,{useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,AppState,Easing,Image,Pressable,StatusBar,StyleSheet,View,useWindowDimensions} from 'react-native';
import Svg,{Defs,LinearGradient,Stop,Path,ClipPath,G,Image as SvgImage} from 'react-native-svg';

const logo=require('../../assets/images/original-door.webp');
const background='#211913';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const x=clamp(v);return x*x*(3-2*x);};

// Animate pixels from the approved artwork itself, not a substitute drawing.
function OpeningLeaf({progress}:{progress:number}){
 const t=smooth(progress/.78);
 const scale=1-.90*t;
 const leaf='M420 196 L643 268 L644 965 L420 1030 Z';
 return <Svg width="100%" height="100%" viewBox="0 0 1254 1254" style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
  <Defs>
   <ClipPath id="leafPixels"><Path d={leaf}/></ClipPath>
   <LinearGradient id="inside" x1="0%" x2="100%" y1="0%" y2="100%"><Stop offset={0} stopColor="#4E2D13"/><Stop offset={0.65} stopColor="#AB6824"/><Stop offset={1} stopColor="#D49A43"/></LinearGradient>
  </Defs>
  <Path d={leaf} fill="url(#inside)" opacity={Math.min(1,t*8)}/>
  <G transform={'translate(420 0) scale('+scale+' 1) translate(-420 0)'}>
   <G clipPath="url(#leafPixels)">
    <SvgImage href={logo} x={0} y={0} width={1254} height={1254}/>
   </G>
  </G>
 </Svg>;
}

export function BrandedLoading(){
 return <View style={styles.loading} accessibilityLabel="Loading Patristic Mystic">
  <StatusBar barStyle="light-content"/>
 </View>;
}

export default function DoorLaunch({ready,onDone,onArtworkReady}:{ready:boolean;onDone:()=>void;onArtworkReady:()=>void}){
 const {width,height}=useWindowDimensions();
 // The original artwork has a generous textured border. Enlarge the artwork
 // behind a clipped stage so the actual door, not its padding, dominates.
 const size=Math.min(width*.88/.386,height*.88/.73,1550);
 const artLeft=(width-size)/2;
 const artTop=(height-size)/2;
 const value=useRef(new Animated.Value(0)).current;
 const [progress,setProgress]=useState(0);
 const [motion,setMotion]=useState<boolean|null>(null);
 const completed=useRef(false);
 const done=useRef(onDone);
 done.current=onDone;
 const finish=React.useCallback(()=>{
  if(completed.current)return;
  completed.current=true;
  value.stopAnimation();
  done.current();
 },[value]);

 useEffect(()=>{
  let active=true;
  const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',enabled=>{if(active)setMotion(enabled);});
  const timeout=setTimeout(()=>{if(active)setMotion(v=>v??true);},400);
  AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(active)setMotion(old=>old??v)}).catch(()=>{if(active)setMotion(true)});
  return ()=>{active=false;clearTimeout(timeout);sub.remove();};
 },[finish]);

 useEffect(()=>{
  if(!ready||motion===null||completed.current)return;
  if(motion){finish();return;}
  const listener=value.addListener(({value:v})=>setProgress(v));
  const anim=Animated.timing(value,{toValue:1,duration:1550,easing:Easing.linear,useNativeDriver:false});
  anim.start(({finished})=>{if(finished)finish()});
  const deadline=setTimeout(finish,2200);
  const state=AppState.addEventListener('change',next=>{if(next==='background')finish()});
  return ()=>{clearTimeout(deadline);state.remove();value.removeListener(listener);anim.stop()};
 },[ready,motion,value,finish]);

 const opacity=1-smooth((progress-.76)/.24);
 // One fixed full-screen composition from the very first frame; no small
 // logo, preliminary title card, or reflow during the opening.
 return <View accessibilityViewIsModal style={[styles.overlay,{opacity,overflow:'hidden'}]}>
  <StatusBar hidden barStyle="light-content"/>
  <View pointerEvents="none" style={{position:'absolute',left:artLeft,top:artTop,width:size,height:size}}>
   <Image source={logo} resizeMode="contain" onLoadEnd={onArtworkReady} accessibilityLabel="Torn Veil Ministries gold door" style={{width:size,height:size}}/>
   {motion===false&&progress>0&&<OpeningLeaf progress={progress}/>}
  </View>
  {ready&&<Pressable accessibilityRole="button" accessibilityLabel="Skip opening animation" onPress={finish} style={StyleSheet.absoluteFill}/>}
 </View>;
}
const styles=StyleSheet.create({
 loading:{flex:1,backgroundColor:background,alignItems:'center',justifyContent:'center'},
 overlay:{...StyleSheet.absoluteFill,zIndex:1000,elevation:30,backgroundColor:background,alignItems:'center',justifyContent:'center'},
});
