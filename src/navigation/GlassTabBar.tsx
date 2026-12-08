import React,{useEffect,useRef,useState} from 'react';
import {Animated as NativeAnimated,AccessibilityInfo,Keyboard,Platform,Pressable,StyleSheet,Text,View} from 'react-native';
import Animated,{cancelAnimation,useAnimatedStyle,useSharedValue,withSpring} from 'react-native-reanimated';
import {scheduleOnRN} from 'react-native-worklets';
import {GestureDetector,usePanGesture} from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import {TabActions} from '@react-navigation/native';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {GlassBackdrop,useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import {MAIN_TABS} from './mainTabSwipe';

const labels=['Today','Bible','Book','Prayer','Fathers','Account'];
const StableGlassBackdrop=React.memo(GlassBackdrop);
const spring={duration:400,dampingRatio:1,overshootClamping:true} as const;

export default function GlassTabBar({state,descriptors,navigation}:BottomTabBarProps){
 const {colors:c}=useAppearance();
 const routes=MAIN_TABS.map(n=>state.routes.find(r=>r.name===n)).filter((r):r is typeof state.routes[number]=>!!r);
 const current=routes.findIndex(r=>r.key===state.routes[state.index].key);
 const [width,setWidth]=useState(0),[hidden,setHidden]=useState(()=>Keyboard.isVisible());
 const [reduced,setReduced]=useState(true);
 const lastVisible=useRef(Math.max(0,current));
 if(current>=0)lastVisible.current=current;
 const lens=useSharedValue(Math.max(0,current));
 const dragging=useSharedValue(false);
 const multiTouch=useSharedValue(false);
 const dragStart=useRef<{key:string;width:number}|null>(null);
 const latest=useRef({navigation,routes,width,current,reduced});
 latest.current={navigation,routes,width,current,reduced};
 const options=descriptors[state.routes[state.index].key].options;

 useEffect(()=>{
  let live=true;
  AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live)setReduced(v);}).catch(()=>{});
  const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);
  return()=>{live=false;sub.remove();};
 },[]);
 useEffect(()=>{
  const show=Keyboard.addListener(Platform.OS==='ios'?'keyboardWillShow':'keyboardDidShow',()=>setHidden(true));
  const hide=Keyboard.addListener(Platform.OS==='ios'?'keyboardWillHide':'keyboardDidHide',()=>setHidden(false));
  return()=>{show.remove();hide.remove();};
 },[]);

 function settle(index:number){
  const target=index<0?lastVisible.current:index;
  lens.set(latest.current.reduced?target:withSpring(target,spring));
 }
 useEffect(()=>{if(!dragStart.current)settle(current);},[current,reduced]);

 function select(index:number){
  const {routes,navigation}=latest.current;
  const route=routes[index];if(!route)return;
  const before=navigation.getState(),key=before.routes[before.index]?.key;
  const event=navigation.emit({type:'tabPress',target:route.key,canPreventDefault:true});
  const after=navigation.getState();
  if(!event.defaultPrevented&&after.key===before.key&&after.routes[after.index]?.key===key&&route.key!==key){
   if(Platform.OS!=='web')void Haptics.selectionAsync().catch(()=>{});
   navigation.dispatch({...TabActions.jumpTo(route.name),target:before.key});
  }else settle(latest.current.current);
 }

 function beginDrag(){
  const a=latest.current,s=a.navigation.getState();
  dragStart.current={key:s.routes[s.index]?.key,width:a.width};
 }
 function finishDrag(accepted:boolean,index:number){
  const a=latest.current,started=dragStart.current;
  dragStart.current=null;
  const s=a.navigation.getState();
  if(!accepted||!started||started.key!==s.routes[s.index]?.key||started.width!==a.width||Keyboard.isVisible()){
   settle(a.current);
   return;
  }
  select(index);
 }
 const count=routes.length||6,slot=width/count;
 const dragPosition=(x:number)=>{
  'worklet';
  return Math.min(count-1,Math.max(0,x/slot-.5));
 };
 const pan=usePanGesture({
  enabled:slot>0&&!hidden,runOnJS:false,activeOffsetX:[-8,8],failOffsetY:[-12,12],
  minPointers:1,maxPointers:1,cancelsTouchesInView:true,
  onBegin:()=>{'worklet';multiTouch.set(false);},
  onTouchesDown:e=>{'worklet';if(e.allTouches.length>1)multiTouch.set(true);},
  onActivate:e=>{
   'worklet';
   dragging.set(true);
   cancelAnimation(lens);
   if(!reduced)lens.set(dragPosition(e.x));
   scheduleOnRN(beginDrag);
  },
  onUpdate:e=>{
   'worklet';
   if(e.numberOfPointers>1)multiTouch.set(true);
   if(dragging.get()&&!multiTouch.get()&&!reduced)lens.set(dragPosition(e.x));
  },
  onDeactivate:e=>{
   'worklet';
   if(!dragging.get())return;
   dragging.set(false);
   const valid=Number.isFinite(e.x)&&!e.canceled&&!multiTouch.get()&&Math.abs(e.translationX)>Math.abs(e.translationY)*1.3;
   scheduleOnRN(finishDrag,valid,Math.round(dragPosition(e.x)));
  },
 });
 const lensStyle=useAnimatedStyle(()=>({transform:[{translateX:lens.get()*slot}]}));
 if(hidden&&options.tabBarHideOnKeyboard)return null;
 const style=StyleSheet.flatten(options.tabBarStyle)||{};
 const barHeight=typeof style.height==='number'?style.height:64;
 const size=slot<58?20:22;
 const labelStyle=StyleSheet.flatten(options.tabBarLabelStyle)||{};
 return <NativeAnimated.View style={[style,{height:barHeight,overflow:'visible',paddingHorizontal:4,paddingVertical:4,position:'relative'}]}>
  <StableGlassBackdrop radius={d.surface.tabRadius}/>
  <GestureDetector gesture={pan}><View collapsable={false} onLayout={e=>setWidth(e.nativeEvent.layout.width)} style={{flex:1,flexDirection:'row',position:'relative'}}>
   {current>=0&&slot>0&&<Animated.View pointerEvents="none" style={[{position:'absolute',top:0,bottom:0,left:2,width:Math.max(1,slot-4),borderRadius:d.surface.tabLensRadius,backgroundColor:c.raised,borderWidth:StyleSheet.hairlineWidth,borderColor:c.heroLine},lensStyle]}/>}
   {routes.map((route,index)=>{
    const selected=route.key===state.routes[state.index].key,color=selected?c.gold:c.muted;
    return <Pressable key={route.key} accessibilityRole="tab" accessibilityState={{selected}} accessibilityLabel={labels[index]} onPress={()=>select(index)} onLongPress={()=>navigation.emit({type:'tabLongPress',target:route.key})} style={{flex:1,minWidth:0,justifyContent:'center',alignItems:'center',gap:3}}>
     <View style={{width:size+6,height:size+6,alignItems:'center',justifyContent:'center'}}>{descriptors[route.key].options.tabBarIcon?.({focused:selected,color,size})}</View>
     <Text numberOfLines={2} maxFontSizeMultiplier={1.45} style={{color,fontWeight:selected?'700':'500',fontSize:typeof labelStyle.fontSize==='number'?labelStyle.fontSize:11,textAlign:'center'}}>{labels[index]}</Text>
    </Pressable>;
   })}
  </View></GestureDetector>
 </NativeAnimated.View>;
}
