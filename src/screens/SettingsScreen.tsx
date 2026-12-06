import React from 'react';
import {View,Text,ScrollView,Pressable,Platform} from 'react-native';
import NarrationControl from '../components/NarrationControl';
import {hasTVT,nasbCredit} from '../data/scriptureCorpus';
import {PrivateLibraryImport} from '../components/PrivateLibraryProvider';
import {bundledBook,isCompleteBook,privateDeviceBook} from '../data/bundledBook';
import {useAppearance,AppearancePicker,sanctuaryDesign as d} from '../theme/Appearance';
import Constants,{ExecutionEnvironment} from 'expo-constants';
import {refreshScriptureWidget} from '../services/scriptureWidget';
export const SettingsScreen:React.FC<any>=({navigation})=>{
 const {colors:c}=useAppearance();
 const [widgetBusy,setWidgetBusy]=React.useState(false),[widgetMessage,setWidgetMessage]=React.useState('');
 const widgetLock=React.useRef(false);
 const nativeWidget=Platform.OS==='ios'&&Constants.executionEnvironment!==ExecutionEnvironment.StoreClient;
 async function refreshWidget(){if(widgetLock.current||!nativeWidget)return;widgetLock.current=true;setWidgetBusy(true);try{const ok=await refreshScriptureWidget(true);setWidgetMessage(ok?'Timeline updated. iOS controls when widgets redraw.':'Unable to update the widget timeline. Check that the native widget extension is installed.');}catch{setWidgetMessage('Unable to refresh widgets.');}finally{widgetLock.current=false;setWidgetBusy(false);}}
 const panel={padding:16,gap:10,borderRadius:d.radius.panel,backgroundColor:c.panel,borderWidth:1,borderColor:c.border} as const;
 return <View style={{flex:1,backgroundColor:c.background}}>

  <ScrollView contentContainerStyle={{padding:d.space.edge,gap:16,paddingBottom:36,width:'100%',maxWidth:760,alignSelf:'center'}}>
   <AppearancePicker/>
   <View style={panel}><Text style={{...d.type.eyebrow,color:c.gold}}>LISTENING</Text><Text style={{...d.type.section,color:c.text}}>Narration voices</Text><Text style={{...d.type.supporting,color:c.muted}}>Audition the device narrator and choose a voice and pace for each reading type. Preferences apply throughout the app.</Text>{(['book','scripture','prayer','study'] as const).map(profile=><View key={profile} style={{gap:4,paddingVertical:6,borderTopWidth:1,borderColor:c.border}}><Text style={{...d.type.headline,color:c.text}}>{profile.charAt(0).toUpperCase()+profile.slice(1)}</Text><NarrationControl text="May the peace of God fill your heart, and may his light guide your steps." label="Hear sample" voiceProfile={profile}/></View>)}</View>
   <View style={panel}><Text style={{...d.type.section,color:c.text}}>Private preview content</Text><Text style={{...d.type.body,color:c.text}}>Book: {privateDeviceBook?'Complete manuscript installed':isCompleteBook(bundledBook)?'Complete manuscript bundled':'Not bundled · device import available'}</Text><Text style={{...d.type.body,color:c.text}}>TVT: {hasTVT?'Complete New Testament available offline':'Private translation not installed in this build'}</Text><PrivateLibraryImport/></View>
   <View style={panel}><Text style={{...d.type.section,color:c.text}}>Scripture widgets</Text><Text style={{...d.type.body,color:c.text}}>On a compatible iOS native build, add Patristic Mystic Daily Bread from the Home or Lock Screen widget gallery. A 30-day timeline refreshes after launch and when the local date or time zone changes while the app is active. Widgets use Brenton or KJV reference text and never expose private notes or unpublished translation content.</Text><Text style={{...d.type.supporting,color:c.muted}}>Widgets require an installed native build; they are not supported in Expo Go.</Text>{nativeWidget&&<Pressable accessibilityRole="button" accessibilityState={{disabled:widgetBusy,busy:widgetBusy}} disabled={widgetBusy} onPress={()=>void refreshWidget()} style={{minHeight:44,borderRadius:22,borderWidth:1,borderColor:c.border,alignItems:'center',justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{widgetBusy?'Refreshing…':'Refresh Daily Bread widget'}</Text></Pressable>}{!!widgetMessage&&<Text accessibilityLiveRegion="polite" style={{...d.type.supporting,color:c.muted}}>{widgetMessage}</Text>}</View>
   <View style={panel}><Text style={{...d.type.section,color:c.text}}>About</Text><Text style={{...d.type.body,color:c.text}}>Patristic Mystic {Constants.expoConfig?.version||'9.0.0'}</Text><Text style={{...d.type.supporting,color:c.muted}}>Private library preview · revision 2</Text><Text style={{...d.type.supporting,color:c.muted}}>A patristic evangelical ministry of Torn Veil Ministries.</Text><Text style={{...d.type.supporting,color:c.muted}}>Optional device prayer reminders can be enabled in Prayer → My daily prayer rule. The app never requests notification permission automatically.</Text></View>
   <View style={panel}><Text style={{...d.type.section,color:c.text}}>AI and privacy</Text><Text style={{...d.type.body,color:c.text}}>Live historical dialogue requires your consent and an activated provider. Use the conversation menu to withdraw consent. Offline reading does not send your questions to the AI provider.</Text><Text style={{...d.type.supporting,color:c.muted}}>The full public privacy policy and support contact must be finalized before distribution.</Text></View>
   <View style={panel}><Text style={{...d.type.section,color:c.text}}>Sources and editions</Text><Text style={{...d.type.body,color:c.text}}>The Scripture library identifies installed editions. TVT and the Brenton Septuagint are available offline when installed. NASB requires authorized offline content. Ancient writings identify their editions in the library.</Text><Text style={{...d.type.supporting,color:c.muted}}>TVT: Torn Veil Ministries · SBL Greek New Testament. Cross references from OpenBible.info (CC BY).</Text>{!!nasbCredit&&<Text style={{...d.type.supporting,color:c.muted}}>{nasbCredit}</Text>}</View>
  </ScrollView>
 </View>;
};
export default SettingsScreen;
