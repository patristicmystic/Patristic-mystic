import React from 'react';
import {View,Text,Pressable,Modal,ScrollView,Linking} from 'react-native';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import type {TeachingPlayerProps} from './TeachingPlayer';

export default function TeachingPlayer({videoId,title,description,onClose}:TeachingPlayerProps){
 const {colors:c}=useAppearance();
 const valid=/^[A-Za-z0-9_-]{11}$/.test(videoId);
 return <Modal visible onRequestClose={onClose}>
  <ScrollView style={{backgroundColor:c.background}} contentContainerStyle={{padding:20,alignItems:'center',gap:16}}>
   <Pressable accessibilityRole="button" onPress={onClose}><Text style={{color:c.gold}}>‹ Teaching Vault</Text></Pressable>
   {valid&&<View style={{width:'100%',maxWidth:960,aspectRatio:16/9,minHeight:200,backgroundColor:'#000'}}>
    {React.createElement('iframe',{title,src:'https://www.youtube.com/embed/'+videoId+'?playsinline=1&rel=0',allow:'accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen',allowFullScreen:true,referrerPolicy:'strict-origin-when-cross-origin',style:{width:'100%',height:'100%',border:0}})}
   </View>}
   <Text style={{...d.type.title,color:c.text}}>{title}</Text>
   <Text style={{...d.type.body,color:c.muted}}>{description}</Text>
   {valid&&<Pressable accessibilityRole="button" onPress={()=>void Linking.openURL('https://www.youtube.com/watch?v='+videoId)}><Text style={{color:c.gold}}>Open original video on YouTube ›</Text></Pressable>}
  </ScrollView>
 </Modal>;
}
