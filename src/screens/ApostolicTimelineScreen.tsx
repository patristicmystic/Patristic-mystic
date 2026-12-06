import React,{useEffect,useState} from 'react';
import {ScrollView,View,Text,Pressable,Platform} from 'react-native';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import {preferredNT} from '../data/scriptureCorpus';
import timeline from '../data/apostolicTimeline.json';
import WitnessPortrait from '../components/WitnessPortrait';
import SanctuaryCarousel from '../components/SanctuaryCarousel';
type Event={id:string;period:string;title:string;theme:string;summary:string;source:string;bible?:string[];workId?:string;page?:number;certainty:string};
const events:Event[]=timeline;
export default function ApostolicTimelineScreen({navigation,route}:any){
 const {colors:c}=useAppearance();const requested=events.find(e=>e.id===route?.params?.eventId)?.id||events[0].id;
 const [selected,setSelected]=useState(requested);
 useEffect(()=>setSelected(requested),[requested]);
 const event=events.find(e=>e.id===selected)||events[0],index=events.indexOf(event);
 const ordered=[...events.slice(events.findIndex(e=>e.id===requested)),...events.slice(0,events.findIndex(e=>e.id===requested))];
 const openSource=()=>{if(event.bible)navigation.navigate('BibleLibrary',{studyReference:{book:event.bible[0],chapter:event.bible[1],verse:event.bible[2],edition:preferredNT}});else if(event.workId)navigation.navigate('AncientLibrary',{workId:event.workId,readingPage:event.page??0,collection:'Christian'});};
 return <ScrollView directionalLockEnabled style={{flex:1,backgroundColor:c.background}} contentContainerStyle={{padding:18,gap:16,width:'100%',maxWidth:820,alignSelf:'center',paddingBottom:48}}>
 <View style={{gap:8,padding:18,borderRadius:24,backgroundColor:c.hero,borderWidth:1,borderColor:c.heroLine}}><Text style={{...d.type.eyebrow,color:'#F4CB70'}}>THE WITNESSES OF THE FAITH</Text><Text accessibilityRole="header" style={{...d.type.title,color:c.onHero}}>From Christ to the early Church</Text><Text style={{...d.type.supporting,color:'#E8D9B9'}}>Swipe to explore and select a witness to open the study.</Text></View>
 <SanctuaryCarousel key={requested} label="witness" items={ordered} keyFor={e=>e.id} renderItem={e=><Pressable accessibilityRole="button" accessibilityState={{selected:selected===e.id}} onPress={()=>setSelected(e.id)} style={{flex:1,gap:12,padding:17,borderRadius:24,borderWidth:selected===e.id?2:1,borderColor:selected===e.id?c.gold:c.border,backgroundColor:[c.amberWash,c.lapisWash,c.porphyryWash,c.emeraldWash][events.indexOf(e)%4]}}><View style={{flexDirection:'row',alignItems:'center',gap:12}}><WitnessPortrait name={e.title} id={e.id} size={84}/><View style={{flex:1,gap:6}}><Text style={{...d.type.eyebrow,color:c.gold}}>{e.period}</Text><Text style={{...d.type.section,color:c.text}}>{e.title}</Text></View></View><Text style={{...d.type.body,color:c.text}}>{e.theme}</Text><Text style={{color:c.gold,fontWeight:'700'}}>Witness {events.indexOf(e)+1} · {selected===e.id?'Selected':'Open study ›'}</Text></Pressable>}/>
 <View style={{padding:18,borderRadius:24,backgroundColor:c.panel,borderWidth:1,borderColor:c.border,gap:12}}><Text style={{...d.type.eyebrow,color:c.gold}}>WITNESS {index+1} / {events.length}</Text><Text style={{...d.type.title,color:c.text}}>{event.title}</Text><Text selectable style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:19,lineHeight:29,color:c.text}}>{event.summary}</Text><Text style={{...d.type.supporting,color:c.muted}}>{event.certainty}</Text><Text selectable style={{...d.type.supporting,color:c.gold}}>{event.source}</Text>{(event.bible||event.workId)&&<Pressable accessibilityRole="button" onPress={openSource} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'700'}}>{event.bible?'Read Scripture ›':'Open related primary work ›'}</Text></Pressable>}</View>
 <Text style={{...d.type.section,color:c.text}}>Chronological overview</Text>
 {events.map((e,i)=><Pressable key={e.id} accessibilityRole="button" accessibilityState={{selected:selected===e.id}} onPress={()=>setSelected(e.id)} style={{flexDirection:'row',alignItems:'center',gap:12,minHeight:66,borderBottomWidth:1,borderColor:c.border,paddingVertical:8}}><View style={{width:34,alignItems:'center'}}><Text style={{color:c.gold,fontWeight:'700'}}>{String(i+1).padStart(2,'0')}</Text></View><WitnessPortrait name={e.title} id={e.id} size={44}/><View style={{flex:1,gap:3}}><Text style={{...d.type.headline,color:c.text}}>{e.title}</Text><Text style={{...d.type.supporting,color:c.muted}}>{e.period}</Text></View><Text style={{color:c.gold,fontSize:20}}>{selected===e.id?'✓':'›'}</Text></Pressable>)}
 <Text style={{...d.type.supporting,color:c.muted}}>Periods are approximate. Chronology is not proof of direct discipleship. Summaries are editorial; portraits are traditional iconography, not contemporary likenesses. Consult the original sources in context.</Text>
 </ScrollView>;
}
