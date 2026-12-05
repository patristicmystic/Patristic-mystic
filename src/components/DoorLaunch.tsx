import React,{useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,AppState,Easing,Image,Pressable,StatusBar,StyleSheet,View,useWindowDimensions} from 'react-native';
import Svg,{Defs,LinearGradient,Stop,Path,ClipPath,G,Image as SvgImage} from 'react-native-svg';

const logo=require('../../assets/images/original-door.webp');
const background='#211913';
const leaf='M420 196 L643 268 L644 965 L420 1030 Z';

// Original artwork pixels. The two SVG layers are static; only their
// opacity and transform are animated on the native UI thread.
function DoorInterior(){
 return <Svg width="100%" height="100%" viewBox="0 0 1254 1254" style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
  <Defs><LinearGradient id="inside" x1="0%" x2="100%" y1="0%" y2="100%"><Stop offset={0} stopColor="#4E2D13"/><Stop offset={0.65} stopColor="#AB6824"/><Stop offset={1} stopColor="#D49A43"/></LinearGradient></Defs>
  <Path d={leaf} fill="url(#inside)"/>
 </Svg>;
}
function DoorLeaf(){
 return <Svg width="100%" height="100%" viewBox="0 0 1254 1254" style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
  <Defs><ClipPath id="leafPixels"><Path d={leaf}/></ClipPath></Defs>
  <G clipPath="url(#leafPixels)"><SvgImage href={logo} x={0} y={0} width={1254} height={1254}/></G>
 </Svg>;
}
export function BrandedLoading(){
 return <View style={styles.loading} accessibilityLabel="Loading Patristic Mystic"><StatusBar barStyle="light-content"/></View>;
}
export default function DoorLaunch({ready,onDone,onArtworkReady}:{ready:boolean;onDone:()=>void;onArtworkReady:()=>void}){
 const {width,height}=useWindowDimensions();
 const size=Math.min(width*.88/.386,height*.88/.73,1550);
 const hinge=(420/1254-.5)*size;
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
  const timer=setTimeout(()=>{if(active)setMotion(v=>v??true)},400);
  AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(active)setMotion(old=>old??v)}).catch(()=>{if(active)setMotion(true)});
  return()=>{active=false;clearTimeout(timer);sub.remove()};
 },[]);
 useEffect(()=>{
  if(!ready||motion===null||completed.current)return;
  if(motion){finish();return;}
  const anim=Animated.timing(value,{toValue:1,duration:1650,easing:Easing.inOut(Easing.cubic),useNativeDriver:true});
  anim.start(({finished})=>{if(finished)finish()});
  const deadline=setTimeout(finish,2500);
  const state=AppState.addEventListener('change',next=>{if(next==='background')finish()});
  return()=>{clearTimeout(deadline);state.remove();anim.stop()};
 },[ready,motion,value,finish]);
 const opacity=value.interpolate({inputRange:[0,.72,1],outputRange:[1,1,0],extrapolate:'clamp'});
 const interiorOpacity=value.interpolate({inputRange:[0,.08,1],outputRange:[0,1,1],extrapolate:'clamp'});
 const scaleX=value.interpolate({inputRange:[0,.78,1],outputRange:[1,.1,.1],extrapolate:'clamp'});
 return <Animated.View accessibilityViewIsModal style={[styles.overlay,{opacity}]}>
  <StatusBar hidden barStyle="light-content"/>
  <View pointerEvents="none" style={{position:'absolute',left:(width-size)/2,top:(height-size)/2,width:size,height:size}}>
   <Image source={logo} resizeMode="contain" onLoadEnd={onArtworkReady} accessibilityLabel="Torn Veil Ministries gold door" style={{width:size,height:size}}/>
   {motion===false&&<>
    <Animated.View style={[StyleSheet.absoluteFill,{opacity:interiorOpacity}]}><DoorInterior/></Animated.View>
    <Animated.View style={[StyleSheet.absoluteFill,{opacity:interiorOpacity,transform:[{translateX:hinge},{scaleX},{translateX:-hinge}]}]}><DoorLeaf/></Animated.View>
   </>}
  </View>
  {ready&&<Pressable accessibilityRole="button" accessibilityLabel="Skip opening animation" onPress={finish} style={StyleSheet.absoluteFill}/>}
 </Animated.View>;
}
const styles=StyleSheet.create({
 loading:{flex:1,backgroundColor:background},
 overlay:{...StyleSheet.absoluteFill,zIndex:1000,elevation:30,backgroundColor:background,overflow:'hidden'},
});
