import React from 'react';
import {View,Text,ScrollView,useWindowDimensions} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import Header from '@components/Shared/Header';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';

export const LiturgyScreen:React.FC<any>=()=>{
 const {colors:c}=useAppearance();
 const {width}=useWindowDimensions();
 const hour=new Date().getHours();
 const current=hour>=6&&hour<9?'First Hour (6 AM)':hour>=9&&hour<12?'Third Hour (9 AM)':hour>=12&&hour<15?'Sixth Hour (Noon)':hour>=15&&hour<18?'Ninth Hour (3 PM)':'Vespers (Evening)';
 return <View style={{flex:1,backgroundColor:c.background}}>
  <Header title="The Hours" subtitle="A rhythm of prayer" showBack={false}/>
  <ScrollView contentContainerStyle={{width:'100%',maxWidth:width>=760?760:1100,alignSelf:'center',padding:d.space.edge,paddingBottom:d.space.xxl,gap:d.space.lg}}>
   <View style={{borderRadius:d.radius.hero,borderCurve:'continuous',backgroundColor:c.hero,borderColor:c.heroLine,borderWidth:1,padding:d.space.xl,gap:d.space.base,alignItems:'center'}}>
    <Svg width={54} height={54} viewBox="0 0 48 48" accessible={false}>
     <Path d="M24 3V45 M10 17H38 M3 24A21 21 0 1 0 45 24A21 21 0 1 0 3 24" stroke="#E5C78C" strokeWidth="1.2" strokeLinecap="round" fill="none"/>
    </Svg>
    <Text style={[d.type.eyebrow,{color:'#E5C78C'}]}>A MOMENT IN HIS PRESENCE</Text>
    <Text style={[d.type.title,{color:c.onHero,textAlign:'center'}]}>{current}</Text>
    <Text style={[d.type.supporting,{color:'#D6C4A5',textAlign:'center'}]}>Set aside a quiet moment for worship and reflection.</Text>
   </View>
   <View style={{gap:d.space.md}}>
    <Text style={[d.type.eyebrow,{color:c.gold}]}>01 · OPENING PRAYER</Text>
    <Text selectable style={[d.type.section,{color:c.text,lineHeight:36,fontStyle:'italic'}]}>O come, let us worship the Lord, our King and God...</Text>
   </View>
   <View style={{height:1,backgroundColor:c.border}}/>
   <View style={{gap:d.space.md}}>
    <Text style={[d.type.eyebrow,{color:c.gold}]}>02 · SELECTED PSALM</Text>
    <Text selectable style={[d.type.section,{color:c.text,lineHeight:36}]}>Blessed are those whose way is blameless, who walk in the law of the Lord...</Text>
   </View>
   <Text style={[d.type.supporting,{color:c.muted}]}>Sample prayer excerpts · not a complete canonical office.</Text>
  </ScrollView>
 </View>;
};
export default LiturgyScreen;
