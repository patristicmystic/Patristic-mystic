import React,{useEffect,useState,useMemo} from 'react';
import {View,Text,TextInput,Pressable,ScrollView,Platform,Alert,Share,StyleSheet} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import {useAuth} from '../auth/Auth';
import {scriptureCorpus} from '../data/scriptureCorpus';
import {resolveBook} from '../data/scriptureBooks';
import NarrationControl from '../components/NarrationControl';
import {useIsFocused} from '@react-navigation/native';
import {restorePsalterPlan} from '../data/prayerJourney';
import {useEdgeBack} from '../components/EdgeBack';

const needs=[{title:'Thanksgiving',numbers:[99,102,135]},{title:'Peace and trust',numbers:[22,26,90]},{title:'Repentance',numbers:[31,50,129]},{title:'Longing for God',numbers:[41,62,83]},{title:'Morning prayer',numbers:[5,62,142]}];
const serif=Platform.OS==='ios'?'Georgia':'serif';
export default function PsalterScreen(){const {session}=useAuth();return <Reader key={session?.user.id||'guest'} owner={session?.user.id||'guest'}/>;}
function Reader({owner}:{owner:string}){
 const {colors:c}=useAppearance();const focused=useIsFocused();const [mode,setMode]=useState<'browse'|'needs'|'plan'>('browse'),[query,setQuery]=useState(''),[selected,setSelected]=useState<number|null>(null),[days,setDays]=useState(20),[progress,setProgress]=useState(0),[ready,setReady]=useState(false),[busy,setBusy]=useState(false);
 const lock=React.useRef(false);
 const book=resolveBook(scriptureCorpus.Brenton,'PSA');const psalms:Record<string,string[][]>=book?scriptureCorpus.Brenton[book]:{};
 const numbers=useMemo(()=>Object.keys(psalms).map(Number).filter(n=>Number.isInteger(n)&&n>=1&&n<=151&&psalms[String(n)]?.length).sort((a,b)=>a-b),[psalms]);
 const key='pm.psalter.browse.plan.v1.'+owner;
 const [retry,setRetry]=useState(0),[restoreFailed,setRestoreFailed]=useState(false);
 useEffect(()=>{
  let live=true;setReady(false);setRestoreFailed(false);
  AsyncStorage.getItem(key).then(raw=>{
   if(!live)return;
   const restored=restorePsalterPlan(raw);
   setDays(restored.days);setProgress(restored.progress);setReady(true);
  }).catch(()=>{if(live)setRestoreFailed(true);});
  return()=>{live=false;};
 },[key,retry]);
 async function save(nextDays:number,nextProgress:number){if(lock.current||!ready)return false;lock.current=true;setBusy(true);try{await AsyncStorage.setItem(key,JSON.stringify({days:nextDays,progress:nextProgress}));setDays(nextDays);setProgress(nextProgress);return true;}catch{Alert.alert('Psalter','Could not save your progress.');return false;}finally{lock.current=false;setBusy(false);}}
 const start=Math.floor(progress*150/days)+1,end=Math.floor((progress+1)*150/days);
 const sessionNumbers=progress<days?Array.from({length:end-start+1},(_,i)=>start+i):[];
 const available=sessionNumbers.length>0&&sessionNumbers.every(n=>numbers.includes(n));
 const [readingPlan,setReadingPlan]=useState(false);
 const back=useEdgeBack(()=>focused&&(selected!==null||readingPlan),()=>{setSelected(null);setReadingPlan(false);});
 const rows=selected===null?[]:psalms[String(selected)]||[];
 const button=(label:string,onPress:()=>void,primary=false,disabled=false)=><Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>({minHeight:48,borderRadius:22,padding:14,justifyContent:'center',alignItems:'center',backgroundColor:primary?c.gold:c.panel,borderColor:c.border,borderWidth:1,opacity:disabled?.45:pressed?.75:1})}><Text style={{color:primary?c.inverse:c.text,fontWeight:'700',textAlign:'center'}}>{label}</Text></Pressable>;
 const title=(s:string)=><Text accessibilityRole="header" style={{...d.type.section,color:c.gold}}>{s}</Text>;
 const renderPsalm=(n:number)=><View key={n} style={{gap:12}}>{title('Psalm '+n)}{(psalms[String(n)]||[]).map(([v,t],i)=><Text selectable key={v+':'+i} style={{fontFamily:serif,fontSize:21,lineHeight:34,color:c.text}}><Text style={{color:c.gold,fontSize:13}}>{v}  </Text>{t}</Text>)}</View>;
 if(selected!==null||readingPlan)return <ScrollView {...back} key={readingPlan?'session'+progress:String(selected)} style={{flex:1,backgroundColor:c.background}} contentContainerStyle={{maxWidth:720,width:'100%',alignSelf:'center',padding:24,gap:22,paddingBottom:48}}>{button('‹ Back to Psalter',()=>{setSelected(null);setReadingPlan(false)})}<Text style={{...d.type.eyebrow,color:c.gold}}>BRENTON SEPTUAGINT · GREEK NUMBERING</Text>{readingPlan?<>{sessionNumbers.map(renderPsalm)}{button('Complete session',()=>{void save(days,progress+1).then(saved=>{if(saved)setReadingPlan(false)});},true,busy||!available)}</>:<>{renderPsalm(selected!)}{rows.length>0&&<NarrationControl text={rows.map(r=>r[1]).join('\n')} active={focused} voiceProfile="prayer" label="Listen to Psalm"/>}{button('Share Psalm',()=>void Share.share({message:'Psalm '+selected+' (Brenton Septuagint)\n'+rows.map(r=>r[0]+' '+r[1]).join('\n')}).catch(()=>{}))}</>}</ScrollView>;
 const filtered=numbers.filter(n=>!query.trim()||String(n).includes(query.trim())||(psalms[String(n)]||[]).some(r=>r[1].toLowerCase().includes(query.trim().toLowerCase())));
 return <ScrollView style={{flex:1,backgroundColor:c.background}} contentContainerStyle={{maxWidth:780,width:'100%',alignSelf:'center',padding:20,gap:16,paddingBottom:48}}><View style={{padding:24,backgroundColor:c.hero,borderColor:c.heroLine,borderWidth:1,borderRadius:28,gap:12}}><Text style={{...d.type.display,color:c.onHero}}>The Psalter</Text><Text style={{color:c.onHero,lineHeight:24}}>Read, pray and listen to the Psalms. Brenton Septuagint, Greek numbering.</Text><Text style={{color:c.gold}}>{numbers.length} available Psalms</Text></View><View style={{flexDirection:'row',gap:8}}>{(['browse','needs','plan'] as const).map(m=><Pressable key={m} accessibilityRole="tab" accessibilityState={{selected:mode===m}} onPress={()=>setMode(m)} style={{flex:1,minHeight:48,justifyContent:'center',alignItems:'center',borderRadius:20,backgroundColor:mode===m?c.raised:c.panel,borderWidth:1,borderColor:mode===m?c.gold:c.border}}><Text style={{color:mode===m?c.gold:c.text,fontWeight:'600'}}>{m==='browse'?'All Psalms':m==='needs'?'By need':'Plans'}</Text></Pressable>)}</View>{mode==='browse'?<><TextInput value={query} onChangeText={setQuery} placeholder="Search number or words" placeholderTextColor={c.muted} style={{color:c.text,backgroundColor:c.panel,borderColor:c.border,borderWidth:1,borderRadius:16,padding:14,fontSize:17}}/>{filtered.map(n=><Pressable accessibilityRole="button" key={n} onPress={()=>setSelected(n)} style={{paddingVertical:d.space.sm,borderBottomWidth:StyleSheet.hairlineWidth,borderColor:c.border,gap:d.space.xs}}><Text style={{...d.type.headline,color:c.gold}}>Psalm {n} ›</Text><Text numberOfLines={2} style={{color:c.text,lineHeight:23}}>{psalms[String(n)]?.[0]?.[1]}</Text></Pressable>)}{!filtered.length&&<Text style={{color:c.muted}}>No available Psalms match your search.</Text>}</>:mode==='needs'?needs.map(item=><View key={item.title} style={{backgroundColor:c.panel,borderColor:c.border,borderWidth:1,borderRadius:22,padding:18,gap:10}}>{title(item.title)}{item.numbers.filter(n=>numbers.includes(n)).map(n=><React.Fragment key={n}>{button('Psalm '+n,()=>setSelected(n))}</React.Fragment>)}</View>):<View style={{backgroundColor:c.panel,borderColor:c.border,borderWidth:1,borderRadius:24,padding:20,gap:14}}>{title('Read Psalms 1–150')}{restoreFailed&&<View style={{gap:d.space.xs}}><Text accessibilityLiveRegion="polite" style={{color:c.muted}}>Saved Psalter progress could not be read. It is protected.</Text>{button('Retry saved progress',()=>setRetry(v=>v+1))}</View>}<Text style={{color:c.muted}}>Choose a 7, 20 or 30-session personal reading rhythm. This is separate from the guided prayer Psalter journey. Psalm 151 is available in All Psalms.</Text><View style={{flexDirection:'row',gap:8}}>{[7,20,30].map(n=><View key={n} style={{flex:1}}>{button(n+' sessions',()=>{if(n===days)return;Alert.alert('Change plan?','This starts the selected plan at session one.',[{text:'Cancel',style:'cancel'},{text:'Change',onPress:()=>void save(n,0)}]);},days===n,!ready||busy)}</View>)}</View><Text style={{color:c.gold,fontWeight:'700'}}>{progress} / {days} sessions complete</Text><View style={{height:6,borderRadius:6,backgroundColor:c.quiet,overflow:'hidden'}}><View style={{height:6,backgroundColor:c.gold,width:(progress/days*100)+'%' as `${number}%`}}/></View>{progress===days?button('Start again',()=>void save(days,0),true,!ready||busy):<>{title('Psalms '+start+'–'+end)}{button('Continue reading',()=>setReadingPlan(true),true,!ready||!available)}{!available&&<Text style={{color:c.muted}}>Some text is unavailable. This session cannot be marked complete.</Text>}</>}</View>}</ScrollView>;
}
export {PsalterScreen};
