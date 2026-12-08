import React,{useState} from 'react';
import {View,Text,Pressable,ScrollView,StyleSheet} from 'react-native';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import {useEdgeBack} from '../components/EdgeBack';
import {canPopTab,popTab} from '../navigation/tabBack';
import {useIsFocused} from '@react-navigation/native';
import SaintService from '../services/SaintService';
import {dailyScripture} from '../data/dailyScripture';

type Mode='new'|'old'|'both';
function key(date:Date){return [String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
function oldDate(date:Date){const y=date.getFullYear()-(date.getMonth()<2?1:0);const offset=Math.floor(y/100)-Math.floor(y/400)-2;return new Date(date.getFullYear(),date.getMonth(),date.getDate()-offset);}
export default function CalendarScreen({navigation}:any){
 const {colors:c}=useAppearance();const focused=useIsFocused();const [selected,setSelected]=useState(()=>new Date()),[month,setMonth]=useState(()=>new Date()),[mode,setMode]=useState<Mode>('new');
 const back=useEdgeBack(()=>focused&&canPopTab(navigation.getParent()),()=>popTab(navigation.getParent()));
 const saints=SaintService.getAllSaints();
 function commemorations(date:Date){const modern=key(date),old=key(oldDate(date));return saints.filter(s=>(mode!=='old'&&s.julianDate===modern)||(mode!=='new'&&s.julianDate===old));}
 const start=new Date(month.getFullYear(),month.getMonth(),1);const count=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();const startWeek=(start.getDay()+6)%7;const days=Array.from({length:Math.ceil((startWeek+count)/7)*7},(_,i)=>new Date(start.getFullYear(),start.getMonth(),i-startWeek+1));
 const dateString=(date:Date)=>date.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
 const verse=dailyScripture(selected);
 const button=(title:string,fn:()=>void,selected=false)=><Pressable accessibilityRole="button" onPress={fn} style={({pressed})=>({minHeight:44,borderRadius:20,justifyContent:'center',alignItems:'center',paddingHorizontal:14,paddingVertical:8,backgroundColor:selected?c.gold:c.panel,borderColor:c.border,borderWidth:1,opacity:pressed?.75:1})}><Text style={{color:selected?c.inverse:c.text,fontWeight:'600'}}>{title}</Text></Pressable>;
 function navigateMonth(delta:number){setMonth(m=>new Date(m.getFullYear(),m.getMonth()+delta,1));}
 return <ScrollView {...back} style={{flex:1,backgroundColor:c.background}} contentContainerStyle={{width:'100%',maxWidth:760,alignSelf:'center',padding:20,gap:18,paddingBottom:40}}>
 <View style={{gap:8}}><Text style={{...d.type.eyebrow,color:c.gold}}>THE CHRISTIAN YEAR</Text><Text accessibilityRole="header" style={{...d.type.display,color:c.text}}>Calendar</Text><Text style={{color:c.muted,lineHeight:23}}>Selected fixed commemorations from the bundled library. Not a complete jurisdictional feast or fasting calendar.</Text></View>
 <View style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}>{button('New calendar',()=>setMode('new'),mode==='new')}{button('Old calendar',()=>setMode('old'),mode==='old')}{button('Both',()=>setMode('both'),mode==='both')}</View>
 <View style={{borderRadius:d.radius.hero,backgroundColor:c.quiet,padding:d.space.md,gap:d.space.md}}><View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>{button('‹',()=>navigateMonth(-1))}<Text style={{...d.type.section,color:c.gold,textAlign:'center',flex:1}}>{month.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</Text>{button('›',()=>navigateMonth(1))}</View>
 <View style={{flexDirection:'row'}}>{['M','T','W','T','F','S','S'].map((n,i)=><Text key={i} style={{flex:1,textAlign:'center',fontWeight:'700',color:c.muted}}>{n}</Text>)}</View>
 {Array.from({length:days.length/7},(_,w)=><View key={w} style={{flexDirection:'row'}}>{days.slice(w*7,w*7+7).map(date=>{const chosen=date.toDateString()===selected.toDateString(),today=date.toDateString()===new Date().toDateString(),items=commemorations(date);return <Pressable key={date.toDateString()} accessibilityRole="button" accessibilityLabel={dateString(date)+', '+items.length+' selected commemorations'} accessibilityState={{selected:chosen}} onPress={()=>{setSelected(date);setMonth(date)}} style={{flex:1,minHeight:58,borderRadius:15,alignItems:'center',justifyContent:'center',backgroundColor:chosen?c.gold:'transparent',borderWidth:today&&!chosen?1:0,borderColor:c.gold,opacity:date.getMonth()===month.getMonth()?1:.45,gap:4}}><Text style={{fontSize:17,fontWeight:chosen||today?'700':'400',color:chosen?c.inverse:c.text}}>{date.getDate()}</Text>{mode!=='new'&&<Text style={{fontSize:10,color:chosen?c.inverse:c.muted}}>{oldDate(date).getDate()} J</Text>}{!!items.length&&<View style={{width:5,height:5,borderRadius:3,backgroundColor:chosen?c.inverse:c.gold}}/>}</Pressable>})}</View>)}
 {button('Today',()=>{const now=new Date();setSelected(now);setMonth(now)},true)}</View>
 <View style={{borderTopWidth:StyleSheet.hairlineWidth,borderColor:c.border,paddingTop:d.space.base,gap:d.space.md}}><Text style={{...d.type.section,color:c.text}}>{dateString(selected)}</Text>{mode!=='new'&&<Text style={{color:c.muted}}>Julian date: {oldDate(selected).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'})}</Text>}{commemorations(selected).map(s=><Pressable key={s.id} accessibilityRole="button" onPress={()=>navigation.navigate('SaintDetail',{saintId:s.id})} style={{minHeight:52,borderWidth:1,borderColor:c.border,borderRadius:14,padding:12,justifyContent:'center',backgroundColor:c.porphyryWash}}><Text style={{...d.type.headline,color:c.text}}>{s.name} ›</Text></Pressable>)}{!commemorations(selected).length&&<Text style={{color:c.muted}}>No commemorations recorded in the installed selection for this date.</Text>}</View>
 <View style={{backgroundColor:c.lapisWash,borderColor:c.border,borderWidth:1,borderRadius:24,padding:18,gap:10}}><Text style={{...d.type.eyebrow,color:c.gold}}>DAILY DEVOTIONAL SCRIPTURE · NOT A LECTIONARY</Text><Text style={{...d.type.section,color:c.text}}>{verse.label}</Text><Text selectable style={{color:c.text,fontSize:18,lineHeight:28}}>{verse.text||'Text unavailable in the installed edition.'}</Text>{verse.text&&button('Read in Bible',()=>navigation.getParent()?.navigate('BibleTab',{studyReference:{edition:verse.edition,book:verse.book,chapter:verse.chapter,verse:verse.verse}}))}</View>
 </ScrollView>;
}
export {CalendarScreen};
