import React,{useEffect,useRef,useState} from 'react';
import {Pressable,Text,View} from 'react-native';
import {GestureDetector,usePanGesture} from 'react-native-gesture-handler';
import {useMainTabGesture} from '../navigation/TabSwipeSurface';
import {useAppearance} from '../theme/Appearance';

const formatTime=(s:number)=>{const t=Number.isFinite(s)?Math.max(0,Math.floor(s)):0;return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};

export default function PlaybackScrubber({enabled,duration,time,onSeek}:{
 enabled:boolean;duration:number;time:number;onSeek:(seconds:number)=>void|Promise<void>;
}){
 const {colors:c}=useAppearance();
 const seekToTime=onSeek;
 function seek(delta:number){void seekToTime(time+delta);}
 const parentGesture=useMainTabGesture();
 const [barWidth,setBarWidth]=useState(0),[scrubTime,setScrubTime]=useState<number|null>(null);
 const canScrub=enabled&&duration>0&&barWidth>0;
 const scrubSession=useRef(false),scrubCanceled=useRef(false);
 const scrubFrame=useRef<number|null>(null),scrubPreview=useRef(0);
 const scrubTarget=(x:number)=>Math.max(0,Math.min(1,(x-8)/Math.max(1,barWidth-16)))*duration;
 function cancelScrubFrame(){if(scrubFrame.current!==null)cancelAnimationFrame(scrubFrame.current);scrubFrame.current=null;}
 function previewScrub(x:number){scrubPreview.current=scrubTarget(x);if(scrubFrame.current===null)scrubFrame.current=requestAnimationFrame(()=>{scrubFrame.current=null;if(scrubSession.current)setScrubTime(scrubPreview.current);});}
 const scrub=usePanGesture({
  enabled:canScrub,block:parentGesture??undefined,runOnJS:true,activeOffsetX:[-5,5],failOffsetY:[-8,8],
  minPointers:1,maxPointers:1,cancelsTouchesInView:true,
  onBegin:()=>{scrubCanceled.current=false;},
  onTouchesDown:e=>{if(e.allTouches.length>1)scrubCanceled.current=true;},
  onActivate:e=>{if(!scrubCanceled.current){scrubSession.current=true;setScrubTime(scrubTarget(e.x));}},
  onUpdate:e=>{if(scrubSession.current&&!scrubCanceled.current)previewScrub(e.x);},
  onDeactivate:e=>{
   if(!scrubSession.current)return;
   scrubSession.current=false;
   cancelScrubFrame();
   if(!e.canceled&&!scrubCanceled.current&&Number.isFinite(e.x))void seekToTime(scrubTarget(e.x));
   setScrubTime(null);
  },
 });
 useEffect(()=>{scrubSession.current=false;cancelScrubFrame();setScrubTime(null);},[canScrub,barWidth,duration]);
 useEffect(()=>()=>{scrubSession.current=false;cancelScrubFrame();},[]);
 const displayTime=scrubTime??time;
 const fraction=duration>0?Math.max(0,Math.min(1,displayTime/duration)):0;
 return <>
  <GestureDetector gesture={scrub}><Pressable collapsable={false} disabled={!canScrub} accessibilityRole="adjustable" accessibilityLabel="Listening position" accessibilityHint="Swipe up or down to move 15 seconds" accessibilityValue={{min:0,max:Math.max(0,Math.floor(duration)),now:Math.floor(displayTime),text:formatTime(displayTime)+' of '+formatTime(duration)}} accessibilityActions={[{name:'increment',label:'Forward 15 seconds'},{name:'decrement',label:'Back 15 seconds'}]} onAccessibilityAction={e=>{if(e.nativeEvent.actionName==='increment')seek(15);if(e.nativeEvent.actionName==='decrement')seek(-15);}} onLayout={e=>setBarWidth(e.nativeEvent.layout.width)} onPress={e=>{if(canScrub&&!scrubSession.current&&!scrubCanceled.current)void seekToTime(scrubTarget(e.nativeEvent.locationX));}} style={{width:'100%',height:44,justifyContent:'center',paddingHorizontal:8}}><View pointerEvents="none" style={{height:5,backgroundColor:c.border,borderRadius:3}}><View style={{width:(fraction*100)+'%',height:5,backgroundColor:c.gold,borderRadius:3}}/><View style={{position:'absolute',left:(fraction*100)+'%',top:-5.5,marginLeft:-8,width:16,height:16,borderRadius:8,backgroundColor:c.gold}}/></View></Pressable></GestureDetector>
  <View style={{width:'100%',flexDirection:'row',justifyContent:'space-between'}}><Text style={{color:c.muted}}>{formatTime(displayTime)}</Text><Text style={{color:c.muted}}>{formatTime(duration)}</Text></View>
 </>;
}
