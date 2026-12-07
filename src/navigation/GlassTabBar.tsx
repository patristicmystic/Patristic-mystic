import React,{useEffect,useRef,useState} from 'react';
import {Animated,AccessibilityInfo,Keyboard,PanResponder,Platform,Pressable,StyleSheet,Text,View} from 'react-native';
import * as Haptics from 'expo-haptics';
import {TabActions} from '@react-navigation/native';
import type {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {GlassBackdrop,useAppearance} from '../theme/Appearance';
import {MAIN_TABS} from './mainTabSwipe';
const names=MAIN_TABS;
const labels=['Today','Bible','Book','Prayer','Fathers','Account'];
// Illuminated-manuscript accents, kept local to icons rather than the app palette.
const iconColors=['#F4CB70','#91C6E7','#F0AD8C','#B8D99C','#D6B4E8','#C4D0DB'];
const iconWashes=['#48391D','#263D4C','#4B3027','#30462B','#42324B','#303D43'];
const limit=(n:number,max:number)=>Math.min(max,Math.max(0,n));
const StableGlassBackdrop=React.memo(GlassBackdrop);

// A single glass lens tracks the finger across the six destinations.
// Only release commits a navigation action, so moving across tabs does not
// manufacture intermediate visits or mount six screens during a drag.
export default function GlassTabBar({state,descriptors,navigation}:BottomTabBarProps){
 const {colors:c,dark,reduceTransparency}=useAppearance();
 const routes=names.map(n=>state.routes.find(r=>r.name===n)).filter((r):r is typeof state.routes[number]=>!!r);
 const current=routes.findIndex(r=>r.key===state.routes[state.index].key);
 const dragStart=useRef<{key:string;width:number}|null>(null),hoverRef=useRef<number|null>(null);
 const [width,setWidth]=useState(0),[hover,setHover]=useState<number|null>(null),[hidden,setHidden]=useState(false);
 const [reduced,setReduced]=useState(true);
 const lastVisible=useRef(Math.max(0,current));
 if(current>=0)lastVisible.current=current;
 const [lens]=useState(()=>new Animated.Value(Math.max(0,current)));
 const row=useRef<React.ComponentRef<typeof View>>(null),origin=useRef<number|null>(null),layoutRevision=useRef(0),drag=useRef(false),cancelled=useRef(false),latest=useRef({state,descriptors,navigation,routes,width,current,reduced});
 latest.current={state,descriptors,navigation,routes,width,current,reduced};
 useEffect(()=>{let live=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live)setReduced(v)}).catch(()=>{});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);return()=>{live=false;sub.remove()}},[]);
 const options=descriptors[state.routes[state.index].key].options;
 const hideOnKeyboard=options.tabBarHideOnKeyboard;
 useEffect(()=>{const show=Keyboard.addListener(Platform.OS==='ios'?'keyboardWillShow':'keyboardDidShow',()=>setHidden(true)),hide=Keyboard.addListener(Platform.OS==='ios'?'keyboardWillHide':'keyboardDidHide',()=>setHidden(false));return()=>{show.remove();hide.remove()}},[]);
 const settle=(index:number)=>{const target=index<0?lastVisible.current:index;lens.stopAnimation();if(latest.current.reduced)lens.setValue(target);else Animated.spring(lens,{toValue:target,damping:24,stiffness:245,mass:.8,useNativeDriver:true}).start();};
 useEffect(()=>{if(!drag.current)settle(current)},[current,reduced]);
 function select(index:number){
  const {routes,state,navigation}=latest.current;const route=routes[index];if(!route)return;
  const event=navigation.emit({type:'tabPress',target:route.key,canPreventDefault:true});
  const after=latest.current.state;
  if(!event.defaultPrevented&&after.key===state.key&&after.routes[after.index]?.key===state.routes[state.index]?.key&&route.key!==state.routes[state.index].key){
   if(Platform.OS!=='web')void Haptics.selectionAsync().catch(()=>{});
   navigation.dispatch({...TabActions.jumpTo(route.name),target:state.key});
  }else settle(latest.current.current);
 }
 const position=(x:number)=>{const n=latest.current.routes.length,w=latest.current.width,o=origin.current;return w>0&&n>0&&o!==null&&Number.isFinite(x)?limit((x-o)/(w/n)-.5,n-1):null;};
 const resetDrag=()=>{drag.current=false;dragStart.current=null;cancelled.current=false;hoverRef.current=null;setHover(null);settle(latest.current.current);};
 const [pan]=useState(()=>PanResponder.create({
  onMoveShouldSetPanResponderCapture:(_,g)=>g.numberActiveTouches===1&&Math.abs(g.dx)>7&&Math.abs(g.dx)>Math.abs(g.dy)*1.3,
  onPanResponderGrant:(_,g)=>{drag.current=true;cancelled.current=false;const a=latest.current;dragStart.current={key:a.state.routes[a.state.index]?.key,width:a.width};lens.stopAnimation();const p=position(g.moveX);if(p!==null){lens.setValue(p);hoverRef.current=Math.round(p);setHover(hoverRef.current);}row.current?.measureInWindow(x=>{if(drag.current&&Number.isFinite(x))origin.current=x;});},
  onPanResponderMove:(_,g)=>{if(g.numberActiveTouches>1)cancelled.current=true;if(cancelled.current)return;const p=position(g.moveX);if(p===null)return;lens.setValue(p);const index=Math.round(p);if(hoverRef.current!==index){hoverRef.current=index;setHover(index);}},
  onPanResponderTerminationRequest:()=>true,
  onPanResponderTerminate:resetDrag,
  onPanResponderRelease:(_,g)=>{const p=position(g.moveX);const a=latest.current,started=dragStart.current;if(!drag.current||!started||started.key!==a.state.routes[a.state.index]?.key||started.width!==a.width||Keyboard.isVisible()||cancelled.current||p===null||Math.abs(g.dx)<=7||Math.abs(g.dx)<=Math.abs(g.dy)*1.3){resetDrag();return;}const index=Math.round(p);drag.current=false;dragStart.current=null;hoverRef.current=null;setHover(null);select(index);}
 }));
 const count=routes.length||6,slot=width/count;
 const translateX=React.useMemo(()=>Animated.multiply(lens,slot),[lens,slot]);
 if(hidden&&hideOnKeyboard)return null;
 const style=StyleSheet.flatten(options.tabBarStyle)||{};
 const barHeight=typeof style.height==='number'?style.height:64;
 const size=slot<58?21:23;
 const labelStyle=StyleSheet.flatten(options.tabBarLabelStyle)||{};
 return <Animated.View style={[style,{height:barHeight,overflow:'visible',paddingHorizontal:4,paddingVertical:4,position:'relative'}]}>
  <StableGlassBackdrop radius={30}/>
  <View ref={row} collapsable={false} onLayout={e=>{const revision=++layoutRevision.current;origin.current=null;setWidth(e.nativeEvent.layout.width);row.current?.measureInWindow(x=>{if(revision===layoutRevision.current&&Number.isFinite(x))origin.current=x;});}} {...pan.panHandlers} style={{flex:1,flexDirection:'row',position:'relative'}}>
   {(current>=0||hover!==null)&&slot>0&&<Animated.View pointerEvents="none" style={{position:'absolute',top:0,bottom:0,left:2,width:Math.max(1,slot-4),borderRadius:26,overflow:'hidden',backgroundColor:c.raised,borderWidth:1,borderColor:c.heroLine,transform:[{translateX}]}}><View style={{...StyleSheet.absoluteFill,backgroundColor:c.amberWash,opacity:reduceTransparency?1:dark?.68:.78,borderTopWidth:StyleSheet.hairlineWidth,borderTopColor:dark?'#C2A36B':'#FFF9EC'}}/></Animated.View>}
   {routes.map((route,index)=>{
    const selected=route.key===state.routes[state.index].key,highlight=(hover??current)===index;
    const color=highlight?c.gold:c.muted;
    return <Pressable key={route.key} accessibilityRole="tab" accessibilityState={{selected}} accessibilityLabel={labels[index]} onPress={()=>select(index)} onLongPress={()=>navigation.emit({type:'tabLongPress',target:route.key})} style={{flex:1,minWidth:0,justifyContent:'center',alignItems:'center',gap:2}}>
     <View style={{width:size+7,height:size+7,borderRadius:10,alignItems:'center',justifyContent:'center',backgroundColor:highlight?iconWashes[index]:'transparent'}}>{descriptors[route.key].options.tabBarIcon?.({focused:highlight,color:highlight?iconColors[index]:color,size})}</View>
     <Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={{color,fontWeight:highlight?'700':'500',fontSize:typeof labelStyle.fontSize==='number'?labelStyle.fontSize:10,textAlign:'center'}}>{labels[index]}</Text>
    </Pressable>;
   })}
  </View>
 </Animated.View>;
}
