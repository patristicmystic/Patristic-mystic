import React,{useEffect,useState} from 'react';
import {View,Image,useWindowDimensions,AccessibilityInfo} from 'react-native';
import Animated,{useSharedValue,useAnimatedStyle,withTiming,withDelay,Easing,ReduceMotion} from 'react-native-reanimated';
import {scheduleOnRN} from 'react-native-worklets';
const door=require('../../assets/images/original-door.webp');
export function withLaunchDoor(App:React.ComponentType<any>){
 return function BrandedApplication(props:any){
  const {width,height}=useWindowDimensions();
  const opacity=useSharedValue(1);
  const [visible,setVisible]=useState(true);
  const finish=()=>setVisible(false);
  useEffect(()=>{
   let active=true;
   AccessibilityInfo.isReduceMotionEnabled().then(reduced=>{
    if(!active)return;
    if(reduced){setVisible(false);return;}
    opacity.value=withDelay(420,withTiming(0,{duration:320,easing:Easing.out(Easing.cubic),reduceMotion:ReduceMotion.System},done=>{if(done)scheduleOnRN(finish);}));
   }).catch(()=>{if(active)setVisible(false);});
   return ()=>{active=false;};
  },[opacity]);
  const style=useAnimatedStyle(()=>({opacity:opacity.value}));
  const size=Math.min(width*0.64,height*0.44,340);
  return <View style={{flex:1,backgroundColor:'#151310'}}>
   <App {...props}/>
   {visible&&<Animated.View accessibilityLabel="Patristic Mystic" pointerEvents="none" style={[{position:'absolute',top:0,bottom:0,left:0,right:0,backgroundColor:'#151310',alignItems:'center',justifyContent:'center',zIndex:9999},style]}>
    <Image source={door} resizeMode="contain" style={{width:size,height:size}}/>
   </Animated.View>}
  </View>;
 };
}
