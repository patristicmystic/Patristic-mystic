import {LocalHorizontalScroll} from '../navigation/TabSwipeSurface';
import React,{useEffect,useRef,useState} from 'react';
import {ScrollView,View,Text,Pressable,useWindowDimensions} from 'react-native';
import {useAppearance} from '../theme/Appearance';
// Native horizontal scrolling owns the gesture; arrow controls remain usable by VoiceOver.
export default function SanctuaryCarousel<T>({items,renderItem,keyFor,label,selectedIndex,onIndexChange,fullPage=false}:{items:readonly T[];renderItem:(item:T,index:number)=>React.ReactNode;keyFor:(item:T,index:number)=>string;label:string;selectedIndex?:number;onIndexChange?:(index:number)=>void;fullPage?:boolean}){
 const {colors:c}=useAppearance(),{width,fontScale}=useWindowDimensions();
 const [measured,setMeasured]=useState(0),[index,setIndex]=useState(selectedIndex??0);
 const scroll=useRef<React.ComponentRef<typeof ScrollView>>(null),lastReported=useRef(selectedIndex??0);
 const viewport=Math.max(1,Math.min(measured||Math.max(1,width-40),width)),cardWidth=Math.max(1,Math.min(viewport-(fullPage||fontScale>1.3?0:24),fullPage?viewport:440)),stride=cardWidth+12;
 const clamp=(i:number)=>Math.max(0,Math.min(items.length-1,i));
 const current=clamp(index);
 const geometry=useRef({stride:0,length:0});
 const report=(i:number)=>{const next=clamp(i);setIndex(old=>old===next?old:next);if(lastReported.current!==next){lastReported.current=next;onIndexChange?.(next);}};
 useEffect(()=>{if(!measured)return;const next=clamp(selectedIndex??lastReported.current);const changed=Math.abs(geometry.current.stride-stride)>=.5||geometry.current.length!==items.length;geometry.current={stride,length:items.length};
  // A native swipe already moved the list. Do not scroll it a second time.
  if(!changed&&next===lastReported.current)return;
  lastReported.current=next;setIndex(next);scroll.current?.scrollTo({x:next*stride,animated:false});
 },[measured,stride,items.length,selectedIndex]);
 function go(next:number){const i=clamp(next);scroll.current?.scrollTo({x:i*stride,animated:false});report(i);}
 if(!items.length)return null;
 return <View onLayout={e=>{const next=Math.round(e.nativeEvent.layout.width*100)/100;if(next>0)setMeasured(old=>Math.abs(old-next)<.5?old:next);}} style={{gap:6,minWidth:0}}>
 <LocalHorizontalScroll ref={scroll} horizontal directionalLockEnabled nestedScrollEnabled showsHorizontalScrollIndicator={false} decelerationRate="fast" snapToInterval={stride} snapToAlignment="start" disableIntervalMomentum contentContainerStyle={{gap:12,paddingRight:Math.max(0,viewport-cardWidth)}} onScrollEndDrag={e=>{const target=e.nativeEvent.targetContentOffset?.x,offset=e.nativeEvent.contentOffset.x;/* Do not switch the displayed study before a moving card settles. */if(Math.abs(e.nativeEvent.velocity?.x??1)<.05&&Math.abs((target??offset)-offset)<1)report(Math.round(offset/stride));}} onMomentumScrollEnd={e=>report(Math.round(e.nativeEvent.contentOffset.x/stride))}>
 {items.map((item,i)=><View key={keyFor(item,i)} style={{width:cardWidth}}>{renderItem(item,i)}</View>)}
 </LocalHorizontalScroll>
 {items.length>1&&<View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Pressable accessibilityRole="button" accessibilityLabel={'Previous '+label} disabled={current===0} onPress={()=>go(current-1)} style={{minHeight:44,minWidth:44,justifyContent:'center',alignItems:'center',opacity:current===0?.35:1}}><Text style={{color:c.gold,fontSize:23}}>‹</Text></Pressable><Text accessibilityLiveRegion="polite" style={{color:c.muted,fontSize:12}}>{current+1} / {items.length}</Text><Pressable accessibilityRole="button" accessibilityLabel={'Next '+label} disabled={current===items.length-1} onPress={()=>go(current+1)} style={{minHeight:44,minWidth:44,justifyContent:'center',alignItems:'center',opacity:current===items.length-1?.35:1}}><Text style={{color:c.gold,fontSize:23}}>›</Text></Pressable></View>}
 </View>;
}
