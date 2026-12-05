import React from 'react';
import {View,Text,ScrollView,Pressable,Linking,Alert} from 'react-native';
import Header from '@components/Shared/Header';
import {useAppearance,AppearancePicker,sanctuaryDesign as d} from '../theme/Appearance';
import Constants from 'expo-constants';
export const SettingsScreen:React.FC<any>=({navigation})=>{
 const {colors:c}=useAppearance();
 const panel={padding:16,gap:10,borderRadius:d.radius.panel,backgroundColor:c.panel,borderWidth:1,borderColor:c.border} as const;
 return <View style={{flex:1,backgroundColor:c.background}}>
  <Header title="Settings" showBack onBack={()=>navigation.goBack()}/>
  <ScrollView contentContainerStyle={{padding:d.space.edge,gap:16,paddingBottom:36,width:'100%',maxWidth:760,alignSelf:'center'}}>
   <AppearancePicker/>
   <View style={panel}><Text style={{...d.type.section,color:c.text}}>About</Text><Text style={{...d.type.body,color:c.text}}>Patristic Mystic {Constants.expoConfig?.version||'9.0.0'}</Text><Text style={{...d.type.supporting,color:c.muted}}>A patristic evangelical ministry of Torn Veil Ministries.</Text><Text style={{...d.type.supporting,color:c.muted}}>Notifications are not available in this preview. No notification permission is needed.</Text></View>
   <View style={panel}><Text style={{...d.type.section,color:c.text}}>AI and privacy</Text><Text style={{...d.type.body,color:c.text}}>Live historical dialogue requires your consent and an activated provider. Use the conversation menu to withdraw consent. Offline reading does not send your questions to the AI provider.</Text><Text style={{...d.type.supporting,color:c.muted}}>The full public privacy policy and support contact must be finalized before distribution.</Text></View>
   <View style={panel}><Text style={{...d.type.section,color:c.text}}>Sources and editions</Text><Text style={{...d.type.body,color:c.text}}>The Scripture library identifies installed editions. NASB reading opens the authorized online edition. Ancient writings identify their editions in the library. Full redistribution and attribution review is pending.</Text><Pressable accessibilityRole="link" onPress={()=>void Linking.openURL('https://www.biblegateway.com/versions/New-American-Standard-Bible-NASB/').catch(()=>Alert.alert('Unable to open source'))} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>NASB edition information ↗</Text></Pressable></View>
  </ScrollView>
 </View>;
};
export default SettingsScreen;
