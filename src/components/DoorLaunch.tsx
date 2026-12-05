import React,{useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,AppState,Easing,Image,Pressable,StatusBar,StyleSheet,View,useWindowDimensions} from 'react-native';
import Svg,{Defs,Path,ClipPath,G,Image as SvgImage} from 'react-native-svg';

const logo=require('../../assets/images/original-door.webp');
const background='#211913';
// Pixel coordinates measured from the locked 1254 x 1254 artwork.
const leaf='M420 196 L643 268 L644 965 L420 1030 Z';
const frame='M0 0 H1254 V1254 H0 Z M420 187 V1036 H835 V187 Z';

// Only original artwork pixels are used, never a substitute door.
function ArtworkLayer({part}:{part:'frame'|'leaf'}){
 const id=part==='frame'?'framePixels':'leafPixels';
 return <Svg width="100%" height="100%" viewBox="0 0 1254 1254" style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
  <Defs><ClipPath id={id}><Path d={part==='frame'?frame:leaf} clipRule="evenodd" fillRule="evenodd"/></ClipPath></Defs>
  <G clipPath={'url(#'+id+')'}><SvgImage href={logo} x={0} y={0} width={1254} height={1254}/></G>
 </Svg>;
}
export function BrandedLoading(){
 return <View style={styles.loading} accessibilityLabel="Loading Patristic Mystic"><StatusBar barStyle="light-content"/></View>;
}
export default function DoorLaunch({ready,onDone,onArtworkReady}:{ready:boolean;onDone:()=>void;onArtworkReady:()=>void}){
 const {width,height}=useWindowDimensions();
 // The actual doorway occupies only 38.6% of the original square image.
 // Crop its decorative margins so the frame dominates the first screen.
 const size=Math.min(width*.90/.386,height*.90/.73,1800);
 const hinge=(420/1254-.5)*size;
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
  const anim=Animated.timing(value,{toValue:1,duration:1850,easing:Easing.linear,useNativeDriver:true,isInteraction:false});
  anim.start(({finished})=>{if(finished)finish()});
  const deadline=setTimeout(finish,2700);
  const state=AppState.addEventListener('change',next=>{if(next==='background')finish()});
  return()=>{clearTimeout(deadline);state.remove();anim.stop()};
 },[ready,motion,value,finish]);

 // One uninterrupted opening: original artwork -> native hinged leaf
 // -> push forward through the transparent aperture into the actual Home.
 const originalOpacity=value.interpolate({inputRange:[0,.07,.20,1],outputRange:[1,1,0,0],extrapolate:'clamp'});
 const angle=value.interpolate({inputRange:[0,.08,.24,.46,.64,1],outputRange:['0deg','0deg','-18deg','-61deg','-83deg','-83deg'],extrapolate:'clamp'});
 const zoom=value.interpolate({inputRange:[0,.52,.68,.82,1],outputRange:[1,1,1.12,1.85,portalScale],extrapolate:'clamp'});
 const opacity=value.interpolate({inputRange:[0,.84,1],outputRange:[1,1,0],extrapolate:'clamp'});
 return <Animated.View accessibilityViewIsModal style={[styles.overlay,{opacity}]}>
  <StatusBar hidden barStyle="light-content"/>
  <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill,{backgroundColor:background,opacity:originalOpacity}]}/>
  <Animated.View pointerEvents="none" style={{position:'absolute',left:(width-size)/2,top:(height-size)/2,width:size,height:size,transform:[{scale:zoom}]}}>
   <Animated.View style={[StyleSheet.absoluteFill,{opacity:originalOpacity}]}>
    <Image source={logo} resizeMode="contain" onLoadEnd={onArtworkReady} accessibilityLabel="Torn Veil Ministries gold door" style={{width:size,height:size}}/>
   </Animated.View>
   {motion===false&&<>
    <ArtworkLayer part="frame"/>
    <Animated.View style={[StyleSheet.absoluteFill,{transform:[{perspective:size*2},{translateX:hinge},{rotateY:angle},{translateX:-hinge}]}]}>
     <ArtworkLayer part="leaf"/>
    </Animated.View>
   </>}
  </Animated.View>
  {ready&&<Pressable accessibilityRole="button" accessibilityLabel="Skip opening animation" onPress={finish} style={StyleSheet.absoluteFill}/>}
 </Animated.View>;
}
const styles=StyleSheet.create({
 loading:{flex:1,backgroundColor:background},
 overlay:{...StyleSheet.absoluteFill,zIndex:1000,elevation:30,backgroundColor:'transparent',overflow:'hidden'},
});
