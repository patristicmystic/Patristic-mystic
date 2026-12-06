import React from 'react';
import {StyleSheet,View} from 'react-native';
import Svg,{Defs,LinearGradient,RadialGradient,Stop,Rect,Path,Circle,G} from 'react-native-svg';
// Original, local decorative artwork inspired by ancient sanctuary arches and manuscript borders.
// No external image, network request, historical reconstruction or portrait is implied.
export default React.memo(function DailyBreadBackdrop(){
 return <View pointerEvents="none" accessible={false} style={StyleSheet.absoluteFill}>
 <Svg width="100%" height="100%" viewBox="0 0 420 360" preserveAspectRatio="xMidYMid slice">
  <Defs>
   <LinearGradient id="breadGround" x1={0} y1={0} x2={1} y2={1}><Stop offset={0} stopColor="#171C1A"/><Stop offset={0.56} stopColor="#263B36"/><Stop offset={1} stopColor="#1A1815"/></LinearGradient>
   <RadialGradient id="breadGlow" cx={0.84} cy={0.08} rx={0.8} ry={0.85}><Stop offset={0} stopColor="#A78042" stopOpacity={0.45}/><Stop offset={1} stopColor="#9E733B" stopOpacity={0}/></RadialGradient>
   <LinearGradient id="breadShade" x1={0} y1={0} x2={1} y2={0}><Stop offset={0} stopColor="#121713" stopOpacity={0.72}/><Stop offset={0.72} stopColor="#121713" stopOpacity={0.46}/><Stop offset={1} stopColor="#121713" stopOpacity={0.2}/></LinearGradient>
  </Defs>
  <Rect width={420} height={360} fill="url(#breadGround)"/>
  <Rect width={420} height={360} fill="url(#breadGlow)"/>
  <G fill="none" stroke="#C4A16A" opacity={0.32}>
   <Path d="M216 360V164A108 108 0 0 1 432 164V360" strokeWidth={2}/>
   <Path d="M232 360V164A92 92 0 0 1 416 164V360 M245 360V164A79 79 0 0 1 403 164V360" strokeWidth={1}/>
   <Circle cx={324} cy={164} r={56} strokeWidth={1}/><Circle cx={324} cy={164} r={47} strokeWidth={0.7}/>
   <Path d="M324 124V204 M284 164H364 M296 136L352 192 M352 136L296 192" strokeWidth={1.1}/>
   <Path d="M13 0V360 M20 0V360 M400 0V360 M407 0V360" strokeWidth={0.7}/>
  </G>
  <Rect width={420} height={360} fill="url(#breadShade)"/>
 </Svg></View>;
});
