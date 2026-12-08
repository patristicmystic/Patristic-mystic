import React,{useCallback,useEffect,useRef,useState} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {View,Text,Pressable,Linking,Alert,Platform,StyleSheet} from 'react-native';
import {Page,Button,S} from './MinistryScreens';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import {useAuth} from '../auth/Auth';
import {preferredNT} from '../data/scriptureCorpus';
import {studyReferences,bibleBookName} from '../data/scriptureBooks';
import {mergeJourneyProgress,stageId} from '../data/journeyProgress';
import {readProgress,saveProgress,syncProgress} from '../services/journey-progress';
import {isNewTestament} from '../data/scriptureBooks';
import sourceLinks from '../data/formationSourceLinks.json';
import paths from '../data/studyPaths.json';
import sonship from '../data/sonshipPath.json';

export default function StudyPathScreen(props:any){const {session}=useAuth();return <Journey key={session?.user.id||'guest'} {...props}/>;}
function Journey({navigation,route}:any){
 const {colors:c}=useAppearance();
 const {session}=useAuth();
 const owner=session?.user.id||'guest';
 const mounted=useRef(true);useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[]);
 const [done,setDone]=useState<string[]>([]);
 const [ready,setReady]=useState(false);
 const [retry,setRetry]=useState(0);
 const [status,setStatus]=useState('');
 const [busy,setBusy]=useState(false);
 const [collection,setCollection]=useState<'sonship'|'library'>('sonship');
 const lock=useRef(false);
 const id=typeof route.params?.id==='string'?route.params.id:'';
 const stage=sonship.find(x=>stageId(x.id)===id);
 const lesson=paths.find(x=>x.id===id);
 const completed=sonship.filter(x=>done.includes(stageId(x.id))).length;
 useFocusEffect(useCallback(()=>{
  let active=true;setReady(false);setStatus('');
  readProgress(owner).then(local=>{if(active){setDone(v=>mergeJourneyProgress(v,local));setReady(true);}}).catch(()=>{if(active){setReady(false);setStatus('Unable to read device progress. Saved progress is protected. Retry before completing a lesson.');}});
  if(session)void syncProgress(session).then(all=>{if(active){setDone(v=>mergeJourneyProgress(v,all));setReady(true);}}).catch(()=>{if(active)setStatus('Account sync unavailable. Your saved device progress is retained.');});
  return()=>{active=false;};
 },[owner,session?.access_token,retry]));
 async function complete(){
  if((!stage&&!lesson)||lock.current||!ready||done.includes(id))return;
  lock.current=true;setBusy(true);setStatus('');
  try{
   const all=await saveProgress(owner,[id]);
   if(mounted.current){setDone(v=>mergeJourneyProgress(v,all));setStatus(session?'Saved on this device. Syncing account…':'Progress saved on this device.');}
   if(session)void syncProgress(session).then(synced=>{if(mounted.current){setDone(v=>mergeJourneyProgress(v,synced));setStatus('Progress saved and synced.');}}).catch(()=>{if(mounted.current)setStatus('Progress saved on this device. Account sync will retry when you return.');});
  }catch{if(mounted.current){setReady(false);setStatus('Unable to confirm saved progress. Retry loading before completing a lesson.');}}
  finally{lock.current=false;if(mounted.current)setBusy(false);}
 }
 const open=(nextId:string)=>navigation.push('Journey',{id:nextId});
 const progressNotice=()=>!!status&&<View style={{gap:8}}><Text accessibilityLiveRegion="polite" style={{...d.type.supporting,color:c.muted}}>{status}</Text>{!ready&&<Pressable accessibilityRole="button" disabled={busy} onPress={()=>{setStatus('');setRetry(v=>v+1);}} style={{minHeight:44,justifyContent:'center'}}><Text style={{...d.type.headline,color:c.gold}}>Retry saved progress ›</Text></Pressable>}</View>;
 const label=(value:string)=><Text style={{...d.type.eyebrow,color:c.gold}}>{value}</Text>;
 const heading=(value:string)=><Text style={{...d.type.section,color:c.text}}>{value}</Text>;
 const body=(value:string)=><Text selectable style={{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:18,lineHeight:29,color:c.text,flexShrink:1}}>{value}</Text>;
 const small=(value:string)=><Text style={{...d.type.supporting,color:c.muted}}>{value}</Text>;
 const panel={borderColor:c.border,borderTopWidth:StyleSheet.hairlineWidth,paddingTop:d.space.base,gap:d.space.md,minWidth:0} as const;
 const progressPanel={backgroundColor:c.emeraldWash,borderRadius:d.radius.hero,padding:d.space.lg,gap:d.space.md} as const;
 const select=(value:'sonship'|'library',title:string)=><Pressable accessibilityRole="button" accessibilityState={{selected:collection===value}} onPress={()=>setCollection(value)} style={{flex:1,minHeight:44,padding:10,justifyContent:'center',alignItems:'center',borderRadius:20,backgroundColor:collection===value?c.gold:c.panel}}><Text style={{color:collection===value?c.inverse:c.text,fontWeight:'600',textAlign:'center'}}>{title}</Text></Pressable>;
 const sourceLink=(title:string,url:string)=> <Pressable accessibilityRole="link" onPress={()=>void Linking.openURL(url).catch(()=>Alert.alert('Unable to open reading','Check your connection.'))} style={{minHeight:44,justifyContent:'center'}}><Text style={{...d.type.supporting,color:c.gold}}>{title} ↗</Text></Pressable>;
 const installedSource=stage?(sourceLinks.stages as Record<string,{workId:string;page:number;section:string}>)[stage.id]:lesson?(sourceLinks.lessons as Record<string,{workId:string;page:number;section:string}>)[lesson.id]:undefined;
 const sourceReading=()=>installedSource?<Pressable accessibilityRole="button" onPress={()=>navigation.navigate('AncientLibrary',{workId:installedSource.workId,readingPage:installedSource.page,collection:'Christian'})} style={{minHeight:48,justifyContent:'center',padding:12,borderRadius:18,borderWidth:1,borderColor:c.border,backgroundColor:c.raised}}><Text style={{...d.type.headline,color:c.gold}}>Read in the offline library ›</Text><Text style={{...d.type.supporting,color:c.muted}}>Original section {installedSource.section} · app page {installedSource.page+1}</Text></Pressable>:small('This work is not installed in the offline collection. The citation is a suggested reading, not a verified quotation.');
 const companionMap=(stage?sourceLinks.companions.stages:sourceLinks.companions.lessons) as Record<string,{workId:string;page:number;section:string;title:string}[]>;
 const companionReadings=()=> (companionMap[stage?.id||lesson?.id||'']||[]).map(entry=><Pressable key={entry.workId+':'+entry.page} accessibilityRole="button" onPress={()=>navigation.navigate('AncientLibrary',{workId:entry.workId,readingPage:entry.page,collection:'Christian'})} style={{minHeight:48,justifyContent:'center',padding:12,borderRadius:18,borderWidth:1,borderColor:c.border,backgroundColor:c.raised}}><Text style={{...d.type.headline,color:c.gold}}>{entry.title} ›</Text><Text style={{...d.type.supporting,color:c.muted}}>Related selected passage · {entry.section}</Text></Pressable>);
 const stageIndex=stage?sonship.findIndex(x=>x.id===stage.id):-1;
 const openScripture=(book:string,chapter:string,verse?:string)=>navigation.navigate('BibleLibrary',{studyReference:{book,chapter,verse,edition:isNewTestament(book)?preferredNT:'Brenton'}});
 const lessonReadings=lesson?studyReferences(lesson.reading):[];
 const nextStage=sonship.find(x=>!done.includes(stageId(x.id)));
 return <Page key={id||'journey-list'}>
  {label('MYSTIC ACADEMY · GUIDED FORMATION')}
  {stage?<>{label('STAGE '+(stageIndex+1)+' OF '+sonship.length)}
   <Text style={{...d.type.title,color:c.text}}>{stage.title}</Text>{small(stage.subtitle)}
   <View style={panel}>{label('SCRIPTURE')}{stage.refs.map(([ref,book,chapter])=><Pressable key={ref} accessibilityRole="button" onPress={()=>openScripture(book,chapter,ref.match(/:(\d+)/)?.[1])} style={{minHeight:44,justifyContent:'center',borderBottomWidth:StyleSheet.hairlineWidth,borderColor:c.border}}><Text style={{...d.type.body,color:c.gold}}>{ref} ›</Text></Pressable>)}</View>
   <View style={panel}>{label('READ IN CONTEXT')}{body(stage.context)}{small('Editorial biblical study notes. Read each passage in its literary context.')}</View>
   <View style={panel}>{label('THE ANCIENT WITNESSES')}{body(stage.father.includes('Cyril of Jerusalem')?stage.father+' (traditional attribution of the Mystagogical Catecheses)':stage.father)}{sourceReading()}{companionReadings()}{sourceLink('Compare online edition',stage.url)}{small('Suggested primary-source reading. Check the original section in context.')}{heading('Study reflection')}{body(stage.summary)}</View>
   <View style={panel}>{label('REFLECT')}{body(stage.question)}{label('PRACTICE')}{body(stage.practice)}{label('PRAYER')}{body(stage.prayer)}{small('Original devotional prayer, not an ancient quotation.')}<Pressable accessibilityRole="button" onPress={()=>navigation.navigate('SecretPlace')} style={{minHeight:44,justifyContent:'center'}}><Text style={{...d.type.headline,color:c.gold}}>Take a moment in the Secret Place ›</Text></Pressable><Pressable accessibilityRole="button" onPress={()=>navigation.navigate('PersonalSanctuary')} style={{minHeight:44,justifyContent:'center'}}><Text style={{...d.type.headline,color:c.gold}}>Record a private reflection ›</Text></Pressable></View>
   <View style={panel}>{label('CONTINUE STUDYING')}{stage.related.map(relatedId=>{const related=paths.find(x=>x.id===relatedId);return related?<Pressable key={related.id} accessibilityRole="button" onPress={()=>open(related.id)} style={{minHeight:48,justifyContent:'center',borderBottomWidth:StyleSheet.hairlineWidth,borderColor:c.border}}><Text style={{...d.type.headline,color:c.gold}}>{related.title} ›</Text>{small(related.pillar)}</Pressable>:null;})}</View>
   <View style={{gap:8}}><Button label={done.includes(id)?'Stage completed ✓':busy?'Saving…':!ready?'Loading progress…':'Mark stage complete'} disabled={busy||!ready||done.includes(id)} onPress={()=>void complete()}/>{progressNotice()}</View>
   {stageIndex<sonship.length-1&&<Pressable accessibilityRole="button" accessibilityState={{disabled:busy}} disabled={busy} onPress={()=>navigation.push('Journey',{id:stageId(sonship[stageIndex+1].id)})} style={{minHeight:48,borderRadius:d.radius.pill,borderWidth:1,borderColor:c.border,backgroundColor:c.panel,justifyContent:'center',padding:12,opacity:busy?.45:1}}><Text style={{...d.type.headline,color:c.gold,textAlign:'center'}}>{done.includes(id)?'Continue to next stage ›':'Next stage (without completing) ›'}</Text></Pressable>}
  </>:lesson?<><Text style={{...d.type.title,color:c.text}}>{lesson.title}</Text>{small(lesson.pillar)}<View style={panel}>{label('SCRIPTURE')}{lessonReadings.map((ref,i)=><Pressable key={ref.book+':'+ref.chapter+':'+ref.verse+':'+i} accessibilityRole="button" onPress={()=>openScripture(ref.book,ref.chapter,ref.verse)} style={{minHeight:44,justifyContent:'center',borderBottomWidth:StyleSheet.hairlineWidth,borderColor:c.border}}><Text style={{...d.type.body,color:c.gold,flexShrink:1}}>{bibleBookName(ref.book)+' '+ref.chapter+':'+ref.verse+(ref.endVerse!==ref.verse?'–'+ref.endVerse:'')} ›</Text></Pressable>)}{!lessonReadings.length&&body(lesson.reading)}{label('PRIMARY SOURCE')}{body(lesson.father)}{sourceReading()}{companionReadings()}{heading('Study introduction')}{body(lesson.summary)}{label('REFLECT')}{body(lesson.question)}</View><View style={{gap:8}}><Button label={done.includes(id)?'Lesson completed ✓':busy?'Saving…':!ready?'Loading progress…':'Mark complete'} disabled={busy||!ready||done.includes(id)} onPress={()=>void complete()}/>{progressNotice()}</View></>:<>
   <Text style={{...d.type.display,color:c.text}}>The Journey</Text>
   {body('From creation in the image of God to participation in the life of Christ.')}
   <View style={{flexDirection:'row',gap:8}}>{select('sonship','Path of Sonship')}{select('library','Study collection')}</View>
   {collection==='sonship'?<><View style={progressPanel}>{label('YOUR PATH')}{heading('Eight stages of formation')}{small(ready?completed+' of '+sonship.length+' stages completed':'Loading saved progress…')}<View style={{height:6,borderRadius:3,backgroundColor:c.border,overflow:'hidden'}}><View style={{height:6,width:(completed/sonship.length*100)+'%',backgroundColor:c.gold}}/></View></View>
   {ready&&nextStage&&<Pressable accessibilityRole="button" accessibilityHint="Opens your first unfinished stage" onPress={()=>open(stageId(nextStage.id))} style={{...progressPanel,backgroundColor:c.amberWash}}>{label(completed?'CONTINUE YOUR FORMATION':'BEGIN YOUR FORMATION')}{heading(nextStage.title+' ›')}{small(nextStage.subtitle)}</Pressable>}{sonship.map((x,i)=><Pressable key={x.id} accessibilityRole="button" onPress={()=>open(stageId(x.id))} style={({pressed})=>({...panel,flexDirection:'row',alignItems:'center',opacity:pressed?.75:1})}><View style={{width:38,height:38,borderRadius:19,borderWidth:1,borderColor:c.gold,alignItems:'center',justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{done.includes(stageId(x.id))?'✓':String(i+1).padStart(2,'0')}</Text></View><View style={{flex:1,gap:4}}>{heading(x.title)}{small(x.subtitle)}</View><Text style={{fontSize:22,color:c.gold}}>›</Text></Pressable>)}</>:paths.map(x=><Pressable key={x.id} accessibilityRole="button" onPress={()=>open(x.id)} style={panel}>{heading((done.includes(x.id)?'✓ ':'')+x.title)}{small(x.pillar+' · '+x.reading)}</Pressable>)}
  </>}
  {!stage&&!lesson&&progressNotice()}
  {!session&&small('Progress is stored on this device. Sign in to keep separate account progress and enable synchronization.')}
  {small('Editorial formation guides, not direct quotations. Primary-source references remain subject to editorial verification.')}
 </Page>;
}
