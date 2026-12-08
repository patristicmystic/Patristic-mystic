import React from 'react';
import {Pressable,StyleSheet,Text,View} from 'react-native';
import {sanctuaryDesign as d,useAppearance} from '../theme/Appearance';

export default function SanctuaryRow({title,detail,icon,onPress,separator=false}:{
 title:string;
 detail?:string;
 icon:React.ReactNode;
 onPress:()=>void;
 separator?:boolean;
}){
 const {colors:c}=useAppearance();
 return <Pressable accessibilityRole="button" onPress={onPress} style={({pressed})=>({
  flexDirection:'row',alignItems:'center',gap:d.space.md,minHeight:d.surface.rowHeight,
  paddingVertical:d.space.sm,borderBottomWidth:separator?StyleSheet.hairlineWidth:0,
  borderColor:c.border,opacity:pressed?.68:1,
 })}>
  <View accessible={false} importantForAccessibility="no-hide-descendants" style={{width:32,alignItems:'center'}}>{icon}</View>
  <View style={{flex:1,minWidth:0,gap:d.space.xs}}>
   <Text style={[d.type.headline,{color:c.text}]}>{title}</Text>
   {!!detail&&<Text style={[d.type.supporting,{color:c.muted}]}>{detail}</Text>}
  </View>
  <Text accessible={false} style={{color:c.gold,fontSize:21}}>›</Text>
 </Pressable>;
}
