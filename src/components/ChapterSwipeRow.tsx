import React,{useEffect,useRef} from 'react';
import {View,type ViewProps} from 'react-native';
import {GestureDetector,GestureStateManager,usePanGesture} from 'react-native-gesture-handler';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {chapterSwipeDirection} from '../services/chapterSwipe';
import {useMainTabGesture} from '../navigation/TabSwipeSurface';

// Chapter controls and Scripture body have priority over the main page swipe.
// Deliberate horizontal movement cancels a tap; vertical scrolling and left-edge back retain priority.
export default function ChapterSwipeRow({enabled,onChapter,chapterKey,children,...props}:ViewProps&{enabled:boolean;onChapter:(direction:-1|1)=>void;chapterKey:string}){
 const {left}=useSafeAreaInsets();const parent=useMainTabGesture();
 const current=useRef({enabled,onChapter,chapterKey,left});
 current.current={enabled,onChapter,chapterKey,left};
 const session=useRef({key:'',multiTouch:false,startX:0,active:false});
 useEffect(()=>{if(!enabled)session.current.active=false;},[enabled]);
 const pan=usePanGesture({
  enabled,block:parent??undefined,runOnJS:true,activeOffsetX:[-12,12],failOffsetY:[-10,10],minPointers:1,maxPointers:1,
  cancelsTouchesInView:true,
  onBegin:e=>{session.current={key:current.current.chapterKey,multiTouch:e.numberOfPointers>1,startX:e.absoluteX,active:false};},
  onActivate:()=>{session.current.active=true;},
  onTouchesDown:e=>{
   const s=session.current;
   if(e.allTouches.length>1)s.multiTouch=true;
   const x=e.allTouches[0]?.absoluteX;
   if(!s.active&&(s.multiTouch||(x!==undefined&&x<=current.current.left+32)))GestureStateManager.fail(e.handlerTag);
  },
  onUpdate:e=>{if(e.numberOfPointers>1)session.current.multiTouch=true;},
  onDeactivate:e=>{
   const s=session.current,a=current.current;
   if(!s.active)return;
   s.active=false;
   if(!a.enabled||s.key!==a.chapterKey)return;
   const direction=chapterSwipeDirection(e.translationX,e.translationY,s.startX,a.left,e.canceled,s.multiTouch);
   if(direction)a.onChapter(direction);
  }
 });
 return <GestureDetector gesture={pan}><View {...props} collapsable={false}>{children}</View></GestureDetector>;
}
