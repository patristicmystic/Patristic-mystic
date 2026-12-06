import {useMemo,useRef} from 'react';
import {PanResponder,Platform,type PanResponderGestureState} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {canStartEdgeBack,shouldFinishEdgeBack} from '../services/edgeBackGesture';

// Native stacks handle ordinary pushed pages; this handles local readers, tabs
// with history and full-screen modals. Never claim a tap or a vertical scroll.
export function useEdgeBack(enabled:boolean|(()=>boolean),onBack:()=>void){
 const {left}=useSafeAreaInsets();
 const current=useRef({enabled,onBack,left});
 current.current={enabled,onBack,left};
 return useMemo(()=>{
  const isEnabled=()=>typeof current.current.enabled==='function'?current.current.enabled():current.current.enabled;
  const canStart=(_:unknown,g:PanResponderGestureState)=>Platform.OS==='ios'&&isEnabled()&&canStartEdgeBack(g,current.current.left);
  return PanResponder.create({
   onMoveShouldSetPanResponderCapture:canStart,
   onMoveShouldSetPanResponder:canStart,
   onPanResponderTerminationRequest:()=>false,
   onPanResponderRelease:(_,g)=>{if(isEnabled()&&shouldFinishEdgeBack(g))current.current.onBack();},
  }).panHandlers;
 },[]);
}
