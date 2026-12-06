import {useMemo,useRef} from 'react';
import {PanResponder,Platform} from 'react-native';

// For in-screen readers and full-screen modals, not native stack transitions.
// Only claim a rightward drag originating at the left edge. Never claim taps or vertical scrolling.
export function useEdgeBack(enabled:boolean|(()=>boolean),onBack:()=>void){
 const current=useRef({enabled,onBack});
 current.current={enabled,onBack};
 return useMemo(()=>PanResponder.create({
  onMoveShouldSetPanResponderCapture:(_,g)=>Platform.OS==='ios'&&(typeof current.current.enabled==='function'?current.current.enabled():current.current.enabled)&&g.numberActiveTouches===1&&g.x0<=32&&g.dx>16&&Math.abs(g.dy)<g.dx*.55,
  onPanResponderTerminationRequest:()=>true,
  onPanResponderRelease:(_,g)=>{if((typeof current.current.enabled==='function'?current.current.enabled():current.current.enabled)&&(g.dx>=56||(g.dx>=32&&g.vx>.55))&&Math.abs(g.dy)<g.dx*.75)current.current.onBack();},
 }).panHandlers,[]);
}
