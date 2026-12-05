import {useMemo,useRef} from 'react';
import {PanResponder,Platform} from 'react-native';

// For in-screen readers and full-screen modals, not native stack transitions.
// Only claim a rightward drag originating at the left edge. Never claim taps or vertical scrolling.
export function useEdgeBack(enabled:boolean|(()=>boolean),onBack:()=>void){
 const current=useRef({enabled,onBack});
 current.current={enabled,onBack};
 return useMemo(()=>PanResponder.create({
  onMoveShouldSetPanResponderCapture:(_,g)=>Platform.OS==='ios'&&(typeof current.current.enabled==='function'?current.current.enabled():current.current.enabled)&&g.x0<=28&&g.dx>20&&Math.abs(g.dy)<g.dx*.55,
  onPanResponderTerminationRequest:()=>true,
  onPanResponderRelease:(_,g)=>{if((typeof current.current.enabled==='function'?current.current.enabled():current.current.enabled)&&g.dx>=72&&Math.abs(g.dy)<g.dx*.75)current.current.onBack();},
 }).panHandlers,[]);
}
