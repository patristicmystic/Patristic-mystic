import React from 'react';
import {Image,View,Text} from 'react-native';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';

// Single approved asset used throughout the application; never substitute another mark.
export const ministryDoor=require('../../assets/images/original-door.webp');
export function BrandMark({size=44}:{size?:number}){
 return <View style={{width:size,height:size,borderRadius:size*.22,overflow:'hidden',backgroundColor:'#211913'}}>
  <Image source={ministryDoor} resizeMode="contain" accessibilityLabel="Torn Veil Ministries gold door" style={{width:size,height:size}}/>
 </View>;
}
export function BrandSignature({subtitle}:{subtitle?:string}){
 const {colors:c}=useAppearance();
 return <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
  <BrandMark size={42}/>
  <View style={{flex:1,gap:3}}>
   <Text style={{...d.type.eyebrow,color:c.gold,letterSpacing:1.5}}>TORN VEIL MINISTRIES</Text>
   {!!subtitle&&<Text style={{...d.type.supporting,color:c.muted}}>{subtitle}</Text>}
  </View>
 </View>;
}
