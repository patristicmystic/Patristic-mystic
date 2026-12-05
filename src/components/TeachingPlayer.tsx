import React from 'react';
import {View,Text,Pressable,useWindowDimensions,Linking,Modal,ScrollView} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {WebView} from 'react-native-webview';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';

export type TeachingPlayerProps={videoId:string;title:string;description:string;onClose:()=>void};
export default function TeachingPlayer({videoId,title,description,onClose}:TeachingPlayerProps){
 const {width,height}=useWindowDimensions();
 const {colors:c}=useAppearance();
 const [failed,setFailed]=React.useState(false);
 const valid=/^[A-Za-z0-9_-]{11}$/.test(videoId);
 const playerWidth=Math.min(width-24,960);
 const playerHeight=Math.max(200,Math.round(playerWidth*9/16));
 const url='https://www.youtube.com/embed/'+videoId+'?playsinline=1&rel=0&controls=1&fs=1&autoplay=0';
 const external=()=>void Linking.openURL('https://www.youtube.com/watch?v='+videoId).catch(()=>setFailed(true));
 return <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
  <SafeAreaView style={{flex:1,backgroundColor:c.background}} edges={['top','bottom']}>
   <View style={{paddingHorizontal:16,paddingVertical:12,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Close teaching player" onPress={onClose} style={{minHeight:44,justifyContent:'center',paddingHorizontal:12}}><Text style={{color:c.gold,fontWeight:'600'}}>‹ Teaching Vault</Text></Pressable>
    <Text style={{...d.type.eyebrow,color:c.muted}}>NOW WATCHING</Text>
   </View>
   <ScrollView contentContainerStyle={{alignItems:'center',paddingBottom:32,gap:16}} bounces={false}>
    {valid&&!failed?<View style={{width:playerWidth,height:playerHeight,backgroundColor:'#000',overflow:'hidden'}}>
     <WebView key={videoId} source={{uri:url,headers:{Referer:'https://com.patristicmystic.app'}}}
      originWhitelist={['https://*']} javaScriptEnabled domStorageEnabled allowsInlineMediaPlayback allowsFullscreenVideo
      mediaPlaybackRequiresUserAction setSupportMultipleWindows={false}
      onError={()=>setFailed(true)} onHttpError={e=>{if(e.nativeEvent.url===url)setFailed(true)}}
      onShouldStartLoadWithRequest={req=>!req.isTopFrame||/^https:\/\/(www\.youtube\.com|youtube\.com|consent\.youtube\.com|consent\.google\.com)(\/|$)/.test(req.url)}
      style={{backgroundColor:'#000'}}/>
    </View>:<Text style={{color:c.text,padding:24}}>The embedded player could not load. Try the original video below.</Text>}
    <View style={{width:'100%',maxWidth:960,paddingHorizontal:20,gap:12}}>
     <Text style={{...d.type.title,color:c.text}}>{title}</Text>
     <Text style={{...d.type.body,color:c.muted}}>{description}</Text>
     <Text style={{...d.type.supporting,color:c.muted}}>Playback is provided by YouTube. Some videos may require opening YouTube because of playback or embedding restrictions.</Text>
     {valid&&<Pressable accessibilityRole="button" onPress={external} style={{minHeight:44,justifyContent:'center',alignItems:'flex-start'}}><Text style={{color:c.gold,fontWeight:'600'}}>Open original video on YouTube ›</Text></Pressable>}
    </View>
   </ScrollView>
  </SafeAreaView>
 </Modal>;
}
