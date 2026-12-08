import React from 'react';
import {Text,View,StyleSheet} from 'react-native';
import Svg,{Defs,LinearGradient,Stop,Pattern,Rect,Circle,Path} from 'react-native-svg';
import {sanctuaryDesign as d} from '../theme/Appearance';

export default function ManuscriptHeading({title,edition,ink,font,size,dark}:{
 title:string;
 edition:string;
 ink:{page:string;text:string;muted:string;gold:string;line:string};
 font:string;
 size:number;
 dark:boolean;
}){
 return <View style={{alignItems:'center',gap:d.space.md,paddingHorizontal:d.space.sm,paddingTop:d.space.lg,paddingBottom:d.space.xl}}>
  <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
   <Svg width="100%" height="100%">
    <Defs>
     <LinearGradient id="folioWash" x1="0" y1="0" x2="0" y2="1">
      <Stop offset="0" stopColor={ink.gold} stopOpacity={dark?.12:.19}/>
      <Stop offset="1" stopColor={ink.page} stopOpacity={0}/>
     </LinearGradient>
     <Pattern id="folioGrain" width="13" height="17" patternUnits="userSpaceOnUse">
      <Circle cx={2} cy={3} r={.48} fill={ink.gold} opacity={.24}/>
      <Circle cx={9} cy={12} r={.33} fill={ink.line} opacity={.25}/>
      <Path d="M5 7h1.5 M10 16h1" stroke={ink.line} strokeWidth={.4} opacity={.28}/>
     </Pattern>
    </Defs>
    <Rect width="100%" height="100%" fill="url(#folioWash)"/>
    <Rect width="100%" height="100%" fill="url(#folioGrain)" opacity={dark?.23:.38}/>
   </Svg>
  </View>
  <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants">
   <Svg width={136} height={36} viewBox="0 0 136 36">
    <Path d="M17 18h31m40 0h31M30 13h22m32 0h22M30 23h22m32 0h22" stroke={ink.line} strokeWidth={.8}/>
    <Path d="M68 4 82 18 68 32 54 18Z M68 10v16m-8-8h16 M12 18l3-3 3 3-3 3Zm106 0 3-3 3 3-3 3Z" fill="none" stroke={ink.gold} strokeWidth={1.2} strokeLinejoin="round" strokeLinecap="round"/>
   </Svg>
  </View>
  <Text accessibilityRole="header" style={{fontFamily:font,fontSize:Math.max(29,size+9),color:ink.text,textAlign:'center'}}>{title}</Text>
  <Text style={[d.type.supporting,{fontFamily:font,fontStyle:'italic',color:ink.muted,textAlign:'center'}]}>{edition}</Text>
 </View>;
}
