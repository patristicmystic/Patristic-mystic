import React from 'react';
import {View} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import {useAppearance} from '../theme/Appearance';
export default function SacredDivider(){
 const {colors:c}=useAppearance();
 return <View accessible={false} pointerEvents="none" style={{flexDirection:'row',alignItems:'center',gap:12,marginVertical:4}}>
  <View style={{height:1,flex:1,backgroundColor:c.border}}/>
  <Svg width={22} height={22} viewBox="0 0 24 24"><Path d="M10 3H14V9H21V13H14V21H10V13H3V9H10Z" fill="none" stroke={c.gold} strokeWidth={1.5} strokeLinejoin="round"/></Svg>
  <View style={{height:1,flex:1,backgroundColor:c.border}}/>
 </View>;
}
