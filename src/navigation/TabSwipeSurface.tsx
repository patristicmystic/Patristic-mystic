import React,{createContext,useContext,useEffect,useRef,useState} from 'react';
import {View,Keyboard,Platform,ScrollView,useWindowDimensions,type ScrollViewProps} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {GestureDetector,useNativeGesture,usePanGesture,GestureStateManager} from 'react-native-gesture-handler';
import {TabActions,useIsFocused} from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import {MAIN_TABS,neighboringTab,type MainTab} from './mainTabSwipe';

type TabNavigation={getState:()=>{key:string;index:number;routes:readonly {name:string;key:string}[]};dispatch:(action:ReturnType<typeof TabActions.jumpTo>&{target:string})=>void;emit?:(event:{type:'tabPress';target:string;canPreventDefault:true})=>{defaultPrevented?:boolean}};
const Context=createContext<ReturnType<typeof usePanGesture>|null>(null);
export const useMainTabGesture=()=>useContext(Context);

// Horizontal collections keep priority over the parent page swipe.
export const LocalHorizontalScroll=React.forwardRef<React.ComponentRef<typeof ScrollView>,ScrollViewProps>(function LocalHorizontalScroll(props,ref){
 const parent=useMainTabGesture();
 const native=useNativeGesture({block:parent??undefined,enabled:!!parent,disallowInterruption:false,delaysChildPressedState:false});
 const scroll=<ScrollView {...props} ref={ref}/>;
 return parent?<GestureDetector gesture={native}>{scroll}</GestureDetector>:scroll;
});

export default function TabSwipeSurface({navigation,tab,children}:{navigation:TabNavigation|undefined;tab:MainTab;children:React.ReactNode}){
 const focused=useIsFocused(),{left,right}=useSafeAreaInsets();
 const {width,height}=useWindowDimensions();
 const layout=width+':'+height+':'+left+':'+right;
 const [keyboard,setKeyboard]=useState(()=>Keyboard.isVisible());
 useEffect(()=>{
  if(!focused)return;
  setKeyboard(Keyboard.isVisible());
  const show=Keyboard.addListener('keyboardDidShow',()=>setKeyboard(true)),hide=Keyboard.addListener('keyboardDidHide',()=>setKeyboard(false));
  const willShow=Platform.OS==='ios'?Keyboard.addListener('keyboardWillShow',()=>setKeyboard(true)):undefined;
  return()=>{show.remove();hide.remove();willShow?.remove();};
 },[focused]);
 const enabled=focused&&!!navigation&&!keyboard;
 const latest=useRef({navigation,tab,enabled,left,layout});latest.current={navigation,tab,enabled,left,layout};
 const start=useRef({key:'',layout:'',time:0,x:0,multi:false,slow:false,active:false});
 useEffect(()=>{if(!enabled)start.current.active=false;},[enabled]);
 const pan=usePanGesture({
  enabled,runOnJS:true,activeOffsetX:[-22,22],failOffsetY:[-12,12],minPointers:1,maxPointers:1,
  cancelsTouchesInView:true,
  onBegin:e=>{const a=latest.current,s=a.navigation?.getState();start.current={key:s?.routes[s.index]?.key||'',layout:a.layout,time:Date.now(),x:e.absoluteX,multi:e.numberOfPointers>1,slow:false,active:false};},
  onTouchesDown:e=>{
   const g=start.current;
   if(e.allTouches.length>1)g.multi=true;
   const x=e.allTouches[0]?.absoluteX;
   if(!g.active&&(g.multi||(x!==undefined&&x<=latest.current.left+40)))GestureStateManager.fail(e.handlerTag);
  },
  onTouchesMove:e=>{const g=start.current;if(!g.active&&Date.now()-g.time>650){g.slow=true;GestureStateManager.fail(e.handlerTag);}},
  onActivate:e=>{const g=start.current;if(Date.now()-g.time>650||g.multi){g.slow=true;GestureStateManager.fail(e.handlerTag);return;}g.active=true;},
  onDeactivate:e=>{
   const a=latest.current,g=start.current,n=a.navigation;
   if(!g.active)return;
   g.active=false; // Consume the gesture before any navigation event can re-enter.
   if(!a.enabled||!n||g.layout!==a.layout||Keyboard.isVisible())return;
   const state=n.getState(),current=state.routes[state.index];
   const target=neighboringTab(a.tab,e.translationX,e.translationY,e.velocityX,{canceled:e.canceled,multiTouch:g.multi,slowStart:g.slow,stale:current?.key!==g.key||current?.name!==a.tab,leftEdge:g.x<=Math.max(40,a.left+40)});
   if(!target)return;
   const route=state.routes.find(r=>r.name===target);if(!route||!MAIN_TABS.includes(target))return;
   const event=n.emit?.({type:'tabPress',target:route.key,canPreventDefault:true});
   if(event?.defaultPrevented)return;
   const after=n.getState();if(after.key!==state.key||after.routes[after.index]?.key!==g.key||!latest.current.enabled||Keyboard.isVisible()||g.layout!==latest.current.layout)return;
   if(Platform.OS!=='web')void Haptics.selectionAsync().catch(()=>{});
   n.dispatch({...TabActions.jumpTo(target),target:state.key});
  }
 });
 return <Context.Provider value={pan}><GestureDetector gesture={pan}><View collapsable={false} style={{flex:1,minHeight:0}}>{children}</View></GestureDetector></Context.Provider>;
}
