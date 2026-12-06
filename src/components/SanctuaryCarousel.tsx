import React,{useRef,useState} from 'react';
import {ScrollView,View,Text,Pressable,useWindowDimensions} from 'react-native';
import {useAppearance} from '../theme/Appearance';
// Native horizontal scrolling owns the gesture; buttons remain usable by VoiceOver.
export default function SanctuaryCarousel<T>({items,renderItem,keyFor,label}:{items:readonly T[];renderItem:(item:T,index:number)=>React.ReactNode;keyFor:(item:T,index:number)=>string;label:string}){
 const {colors:c}=useAppearance(),{width,fontScale}=useWindowDimensions();
 const [measured,setMeasured]=useState(0),[index,setIndex]=useState(0);
 const scroll=useRef<ScrollView>(null);
 const viewport=measured||Math.max(1,width-40),cardWidth=Math.max(1,Math.min(viewport-(fontScale>1.3?0:24),440)),stride=cardWidth+12;
 const current=Math.min(index,Math.max(0,items.length-1));
 function go(next:number){const i=Math.max(0,Math.min(items.length-1,next));scroll.current?.scrollTo({x:i*stride,animated:false});setIndex(i);}
 if(!items.length)return null;
 return <View onLayout={e=>setMeasured(e.nativeEvent.layout.width)} style={{gap:8}}>
 <ScrollView ref={scroll} horizontal directionalLockEnabled nestedScrollEnabled showsHorizontalScrollIndicator={false} decelerationRate="fast" snapToInterval={stride} snapToAlignment="start" disableIntervalMomentum contentContainerStyle={{gap:12,paddingRight:Math.max(0,viewport-cardWidth)}} onMomentumScrollEnd={e=>setIndex(Math.max(0,Math.min(items.length-1,Math.round(e.nativeEvent.contentOffset.x/stride))))}>
 {items.map((item,i)=><View key={keyFor(item,i)} style={{width:cardWidth}}>{renderItem(item,i)}</View>)}
 </ScrollView>
 {items.length>1&&<View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Pressable accessibilityRole="button" accessibilityLabel={'Previous '+label} disabled={current===0} onPress={()=>go(current-1)} style={{minHeight:44,minWidth:44,justifyContent:'center',alignItems:'center',opacity:current===0?.35:1}}><Text style={{color:c.gold,fontSize:23}}>‹</Text></Pressable><Text accessibilityLiveRegion="polite" style={{color:c.muted,fontSize:12}}>{current+1} / {items.length} · Swipe to explore</Text><Pressable accessibilityRole="button" accessibilityLabel={'Next '+label} disabled={current===items.length-1} onPress={()=>go(current+1)} style={{minHeight:44,minWidth:44,justifyContent:'center',alignItems:'center',opacity:current===items.length-1?.35:1}}><Text style={{color:c.gold,fontSize:23}}>›</Text></Pressable></View>}
 </View>;
}
