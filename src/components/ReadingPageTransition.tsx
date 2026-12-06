import React,{useEffect,useLayoutEffect,useRef} from 'react';
import {AccessibilityInfo,Animated,Easing,View} from 'react-native';

// Animate only deliberate page changes, never initial restoration, tab focus or appearance changes.
// Keep the gesture recognizer outside this component.
export default function ReadingPageTransition({pageKey,direction,children}:{pageKey:string;direction:-1|0|1;children:React.ReactNode}){
 const previous=useRef(pageKey),motion=useRef(false);
 const offset=useRef(new Animated.Value(0)).current,opacity=useRef(new Animated.Value(1)).current;
 const running=useRef<Animated.CompositeAnimation|null>(null);
 useEffect(()=>{
  let live=true,updated=false;
  const apply=(reduce:boolean)=>{if(!live)return;motion.current=!reduce;if(reduce){running.current?.stop();offset.setValue(0);opacity.setValue(1);}};
  const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',v=>{updated=true;apply(v);});
  void AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(!updated)apply(v);}).catch(()=>{});
  return()=>{live=false;sub.remove();running.current?.stop();};
 },[offset,opacity]);
 useLayoutEffect(()=>{
  if(previous.current===pageKey)return;
  previous.current=pageKey;running.current?.stop();
  if(!motion.current||direction===0){offset.setValue(0);opacity.setValue(1);return;}
  offset.setValue(direction*14);opacity.setValue(.86);
  const animation=Animated.parallel([
   Animated.timing(offset,{toValue:0,duration:160,easing:Easing.out(Easing.cubic),useNativeDriver:true}),
   Animated.timing(opacity,{toValue:1,duration:140,useNativeDriver:true})
  ]);
  running.current=animation;animation.start();
  return()=>animation.stop();
 },[pageKey,direction,offset,opacity]);
 return <View style={{width:'100%',overflow:'hidden'}}><Animated.View style={{opacity,transform:[{translateX:offset}]}}>{children}</Animated.View></View>;
}
