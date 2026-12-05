import React from 'react';
import {BrandMark} from '../BrandIdentity';
import {View,Text,Pressable} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Svg,{Path} from 'react-native-svg';
import {useAppearance,GlassBackdrop,sanctuaryDesign as d} from '../../theme/Appearance';

interface HeaderProps {
 title:string;subtitle?:string;onSettings?:()=>void;onBack?:()=>void;showSettings?:boolean;showBack?:boolean;
}

export const Header:React.FC<HeaderProps>=({title,subtitle,onSettings,onBack,showSettings=false,showBack=false})=>{
 const {colors:c}=useAppearance();
 const insets=useSafeAreaInsets();
 const action=(label:string,path:string,fn:()=>void)=><Pressable accessibilityRole="button" accessibilityLabel={label} onPress={fn}
  style={({pressed})=>({width:44,height:44,borderRadius:22,overflow:'hidden',borderWidth:1,borderColor:c.border,alignItems:'center',justifyContent:'center',opacity:pressed?.65:1})}>
  <GlassBackdrop/><Svg width={22} height={22} viewBox="0 0 24 24" accessible={false}><Path d={path} fill="none" stroke={c.gold} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"/></Svg>
 </Pressable>;
 return <View style={{backgroundColor:c.background,paddingTop:16,paddingBottom:d.space.base,paddingHorizontal:d.space.edge,borderBottomWidth:1,borderBottomColor:c.border}}>
  <View style={{width:'100%',maxWidth:1100,alignSelf:'center',flexDirection:'row',alignItems:'center',gap:d.space.md}}>
   {showBack&&onBack&&action('Go back','M15 5L8 12L15 19',onBack)}
   <BrandMark size={44}/>
   <View style={{flex:1,gap:3}}>
    <Text style={[d.type.eyebrow,{color:c.gold}]}>TORN VEIL MINISTRIES</Text>
    <Text accessibilityRole="header" style={[d.type.title,{color:c.text}]}>{title}</Text>
    {!!subtitle&&<Text style={[d.type.supporting,{color:c.muted}]}>{subtitle}</Text>}
   </View>
   {showSettings&&onSettings&&action('Settings','M12 3V6 M12 18V21 M3 12H6 M18 12H21 M6 6L8 8 M16 16L18 18 M6 18L8 16 M16 8L18 6 M12 7A5 5 0 1 0 12 17A5 5 0 1 0 12 7',onSettings)}
  </View>
 </View>;
};
export default Header;
