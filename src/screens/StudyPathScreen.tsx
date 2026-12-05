import React,{useCallback,useRef,useState} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {View,Text,Pressable,Linking,Alert} from 'react-native';
import {Page,Button,S} from './MinistryScreens';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import {api,useAuth} from '../auth/Auth';
import {isNewTestament} from '../data/scriptureBooks';
import paths from '../data/studyPaths.json';
import sonship from '../data/sonshipPath.json';

const stageId=(id:string)=>'sonship:'+id;
export default function StudyPathScreen({navigation,route}:any){
 const {colors:c}=useAppearance();
 const {session}=useAuth();
 const owner=session?.user.id;
 const ownerRef=useRef(owner);ownerRef.current=owner;
 const [done,setDone]=useState<string[]>([]);
 const [ready,setReady]=useState(false);
 const [status,setStatus]=useState('');
 const [busy,setBusy]=useState(false);
 const [collection,setCollection]=useState<'sonship'|'library'>('sonship');
 const lock=useRef(false);
 const id=typeof route.params?.id==='string'?route.params.id:'';
 const stage=sonship.find(x=>stageId(x.id)===id);
 const lesson=paths.find(x=>x.id===id);
 const completed=sonship.filter(x=>done.includes(stageId(x.id))).length;
 useFocusEffect(useCallback(()=>{
  let active=true;setDone([]);setStatus('');setReady(false);
  if(!session){setReady(true);return;}
  api('/rest/v1/study_progress?select=lesson_id','GET',undefined,session.access_token).then(rows=>{
   if(active){if(!Array.isArray(rows))throw Error('Invalid progress');setDone(rows.map((r:any)=>String(r.lesson_id)));setReady(true);}
  }).catch(()=>{if(active)setStatus('Unable to load saved progress. Reopen the Journey to retry.')});
  return()=>{active=false};
 },[owner,session?.access_token]));
 async function complete(){
  if(!stage&&!lesson||lock.current||!ready)return;
  if(!session){navigation.getParent()?.navigate('AccountTab');return;}
  if(done.includes(id))return;
  lock.current=true;setBusy(true);setStatus('');
  const currentOwner=session.user.id;
  try{
   await api('/rest/v1/study_progress','POST',{lesson_id:id},session.access_token);
   if(ownerRef.current===currentOwner){setDone(v=>[...new Set([...v,id])]);setStatus('Progress saved.');}
  }catch{if(ownerRef.current===currentOwner)setStatus('Progress could not be saved. Reopen this lesson and try again.');}
  finally{lock.current=false;setBusy(false);}
 }
 const open=(nextId:string)=>navigation.push('Journey',{id:nextId});
 const label=(value:string)=><Text style={{...d.type.eyebrow,color:c.gold}}>{value}</Text>;
 const heading=(value:string)=><Text style={{...d.type.section,color:c.text}}>{value}</Text>;
 const body=(value:string)=><Text selectable style={{...d.type.body,color:c.text}}>{value}</Text>;
 const small=(value:string)=><Text style={{...d.type.supporting,color:c.muted}}>{value}</Text>;
 const panel={backgroundColor:c.panel,borderColor:c.border,borderWidth:1,borderRadius:d.radius.panel,padding:18,gap:12} as const;
 const select=(value:'sonship'|'library',title:string)=><Pressable accessibilityRole="button" accessibilityState={{selected:collection===value}} onPress={()=>setCollection(value)} style={{flex:1,minHeight:44,padding:10,justifyContent:'center',alignItems:'center',borderRadius:20,backgroundColor:collection===value?c.gold:c.panel}}><Text style={{color:collection===value?c.inverse:c.text,fontWeight:'600',textAlign:'center'}}>{title}</Text></Pressable>;
 const sourceLink=(title:string,url:string)=> <Pressable accessibilityRole="link" onPress={()=>void Linking.openURL(url).catch(()=>Alert.alert('Unable to open reading','Check your connection.'))} style={{minHeight:44,justifyContent:'center'}}><Text style={{...d.type.supporting,color:c.gold}}>{title} ↗</Text></Pressable>;
 const stageIndex=stage?sonship.findIndex(x=>x.id===stage.id):-1;
 return <Page>
  {label('MYSTIC ACADEMY · GUIDED FORMATION')}
  {stage?<>{label('STAGE '+(stageIndex+1)+' OF '+sonship.length)}
   <Text style={{...d.type.title,color:c.text}}>{stage.title}</Text>{small(stage.subtitle)}
   <View style={panel}>{label('SCRIPTURE')}{stage.refs.map(([ref,book,chapter])=><Pressable key={ref} accessibilityRole="button" onPress={()=>navigation.navigate('BibleLibrary',{studyReference:{book,chapter,edition:isNewTestament(book)?'NASB 2020 (online)':'Brenton'}})} style={{minHeight:44,justifyContent:'center',borderBottomWidth:1,borderColor:c.border}}><Text style={{...d.type.body,color:c.gold}}>{ref} ›</Text></Pressable>)}</View>
   <View style={panel}>{label('THE ANCIENT WITNESSES')}{sourceLink(stage.father,stage.url)}{small('Suggested primary-source reading. Check the original section in context.')}{heading('Study reflection')}{body(stage.summary)}</View>
   <View style={panel}>{label('REFLECT')}{body(stage.question)}{label('PRACTICE')}{body(stage.practice)}{label('PRAYER')}{body(stage.prayer)}</View>
   <Button label={done.includes(id)?'Completed':owner?'Mark stage complete':'Sign in to save progress'} disabled={busy||!ready||done.includes(id)} onPress={()=>void complete()}/>
   {stageIndex<sonship.length-1&&<Button label="Next stage ›" onPress={()=>navigation.replace('Journey',{id:stageId(sonship[stageIndex+1].id)})}/>}
  </>:lesson?<><Text style={{...d.type.title,color:c.text}}>{lesson.title}</Text>{small(lesson.pillar)}<View style={panel}>{label('SCRIPTURE')}{body(lesson.reading)}{label('PRIMARY SOURCE')}{body(lesson.father)}{heading('Study introduction')}{body(lesson.summary)}{label('REFLECT')}{body(lesson.question)}</View><Button label={done.includes(id)?'Completed':owner?'Mark complete':'Sign in to save progress'} disabled={busy||!ready||done.includes(id)} onPress={()=>void complete()}/></>:<>
   <Text style={{...d.type.display,color:c.text}}>The Journey</Text>
   {body('From creation in the image of God to participation in the life of Christ.')}
   <View style={{flexDirection:'row',gap:8}}>{select('sonship','Path of Sonship')}{select('library','Study collection')}</View>
   {collection==='sonship'?<><View style={panel}>{label('YOUR PATH')}{heading('Eight stages of formation')}{small(owner?ready?completed+' of '+sonship.length+' stages completed':'Loading saved progress…':'Read freely. Sign in to save your progress.')}<View style={{height:6,borderRadius:3,backgroundColor:c.border,overflow:'hidden'}}><View style={{height:6,width:(completed/sonship.length*100)+'%',backgroundColor:c.gold}}/></View></View>
   {sonship.map((x,i)=><Pressable key={x.id} accessibilityRole="button" onPress={()=>open(stageId(x.id))} style={({pressed})=>({...panel,flexDirection:'row',alignItems:'center',opacity:pressed?.75:1})}><View style={{width:38,height:38,borderRadius:19,borderWidth:1,borderColor:c.gold,alignItems:'center',justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{done.includes(stageId(x.id))?'✓':String(i+1).padStart(2,'0')}</Text></View><View style={{flex:1,gap:4}}>{heading(x.title)}{small(x.subtitle)}</View><Text style={{fontSize:22,color:c.gold}}>›</Text></Pressable>)}</>:paths.map(x=><Pressable key={x.id} accessibilityRole="button" onPress={()=>open(x.id)} style={panel}>{heading((done.includes(x.id)?'✓ ':'')+x.title)}{small(x.pillar+' · '+x.reading)}</Pressable>)}
  </>}
  {!!status&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{status}</Text>}
  {small('Editorial formation guides, not direct quotations. Primary-source references remain subject to editorial verification.')}
 </Page>;
}
