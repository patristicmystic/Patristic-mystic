import React,{useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {AppState,Platform,Pressable,Text,View,Alert} from 'react-native';
import {useIsFocused} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';
import * as DocumentPicker from 'expo-document-picker';
import {File} from 'expo-file-system';
import {useAuth} from '../auth/Auth';
import {useAppearance} from '../theme/Appearance';
import ActualBookCover,{bookCoverKey} from './ActualBookCover';
import {claimSpeech,releaseSpeech} from './NarrationControl';
import {parseAudiobook,splitNarration,type Audiobook} from '../data/audiobook';

type Position={track:number;chunk:number};
type Voice=Awaited<ReturnType<typeof Speech.getAvailableVoicesAsync>>[number];
export default function BookAudiobook({preview}:{preview:Audiobook}){const {session}=useAuth();return <Player key={session?.user.id||'guest'} owner={session?.user.id||'guest'} preview={preview}/>;}
function Player({owner,preview}:{owner:string;preview:Audiobook}){
 const {colors:c}=useAppearance();const focused=useIsFocused();
 const key='pm.audiobook.v1.'+owner,positionKey=key+'.position',coverKey=bookCoverKey(owner);
 const [imported,setImported]=useState<Audiobook|null>(null),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const book=imported||preview;
 const tracks=useMemo(()=>book.tracks.map(t=>({...t,chunks:splitNarration(t.text,Math.min(1200,Speech.maxSpeechInputLength||1200))})),[book]);
 const [position,setPosition]=useState<Position>({track:0,chunk:0}),[playing,setPlaying]=useState(false),[rate,setRate]=useState(.9),[auto,setAuto]=useState(true),[voices,setVoices]=useState<Voice[]>([]),[voice,setVoice]=useState(''),[expanded,setExpanded]=useState(false),[reading,setReading]=useState(false);
 const generation=useRef(0),alive=useRef(true),pos=useRef(position);pos.current=position;
 const autoRef=useRef(auto);autoRef.current=auto;
 const saveQueue=useRef<Promise<unknown>>(Promise.resolve());
 const stop=useCallback(()=>{generation.current++;if(releaseSpeech(stop))void Speech.stop().catch(()=>{});if(alive.current)setPlaying(false);},[]);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;stop();};},[stop]);
 useEffect(()=>{if(!focused)stop();},[focused,stop]);
 useEffect(()=>{const sub=AppState.addEventListener('change',s=>{if(s!=='active')stop()});return()=>sub.remove()},[stop]);
 useEffect(()=>{let valid=true;Promise.all([AsyncStorage.getItem(key),AsyncStorage.getItem(positionKey)]).then(([raw,saved])=>{if(!valid)return;const loaded=raw?parseAudiobook(raw):null;setImported(loaded);const b=loaded||preview;if(saved){const p=JSON.parse(saved);if(p.edition===b.edition&&Number.isInteger(p.track)&&p.track>=0&&p.track<b.tracks.length&&Number.isInteger(p.chunk)&&p.chunk>=0)setPosition({track:p.track,chunk:p.chunk});}}).catch(()=>{if(valid)setNotice('Unable to restore saved audiobook. You can import it again.');}).finally(()=>{if(valid)setReady(true)});Speech.getAvailableVoicesAsync().then(v=>{if(valid){const en=v.filter(x=>x.language.toLowerCase().startsWith('en')).sort((a,b)=>Number(b.quality==='Enhanced')-Number(a.quality==='Enhanced'));setVoices(en);}}).catch(()=>{});return()=>{valid=false}},[]);
 function move(p:Position){const t=tracks[p.track];if(!t)return;const next={track:p.track,chunk:Math.max(0,Math.min(t.chunks.length-1,p.chunk))};pos.current=next;setPosition(next);saveQueue.current=saveQueue.current.catch(()=>{}).then(()=>AsyncStorage.setItem(positionKey,JSON.stringify({...next,edition:book.edition}))).catch(()=>{if(alive.current)setNotice('Unable to save listening position.');});}
 async function start(at=pos.current){
  if(!ready||!focused||!tracks[at.track])return;
  stop();claimSpeech(stop);const id=++generation.current;setPlaying(true);setNotice('');
  try{await Speech.stop();}catch{}
  if(id!==generation.current||!alive.current)return;
  const selectedVoice=voices.find(v=>v.identifier===voice)||voices[0];
  function read(t:number,i:number){
   if(!alive.current||generation.current!==id)return;
   const track=tracks[t];if(!track){stop();return;}
   const chunk=track.chunks[i];if(!chunk){if(autoRef.current&&t+1<tracks.length){read(t+1,0);}else{move({track:t,chunk:track.chunks.length-1});stop();}return;}
   move({track:t,chunk:i});
   try{Speech.speak(chunk,{language:selectedVoice?.language||'en-US',voice:selectedVoice?.identifier,rate,pitch:1,onDone:()=>read(t,i+1),onStopped:()=>{if(generation.current===id)stop()},onError:()=>{if(generation.current===id){setNotice('Narration failed. Try another installed voice.');stop();}}});}
   catch{setNotice('Unable to narrate this section.');stop();}
  }
  read(at.track,Math.min(at.chunk,tracks[at.track].chunks.length-1));
 }
 async function importBook(){
  if(busy)return;stop();setBusy(true);setNotice('');
  try{const result=await DocumentPicker.getDocumentAsync({type:['application/json','text/plain','application/octet-stream'],copyToCacheDirectory:true});if(result.canceled)return;const asset=result.assets[0];if(asset.size&&asset.size>1500000)throw Error('Audiobook file is too large.');const raw=await new File(asset.uri).text();const b=parseAudiobook(raw);await saveQueue.current;await AsyncStorage.setItem(key,JSON.stringify(b));if(b.cover)await AsyncStorage.setItem(coverKey,b.cover);else await AsyncStorage.removeItem(coverKey);await AsyncStorage.removeItem(positionKey);if(alive.current){setImported(b);setPosition({track:0,chunk:0});setNotice('Private book imported. Press Play to listen.');}}catch(e){if(alive.current)setNotice(e instanceof Error?e.message:'Import failed.');}finally{if(alive.current)setBusy(false);}
 }
 function removeBook(){Alert.alert('Remove imported book?','This removes the local manuscript and saved listening position from this account on this device.',[{text:'Cancel',style:'cancel'},{text:'Remove',style:'destructive',onPress:()=>{stop();setBusy(true);void (async()=>{try{await saveQueue.current;await AsyncStorage.multiRemove([key,positionKey,coverKey]);if(alive.current){setImported(null);setPosition({track:0,chunk:0});setNotice('Private import removed.');}}catch{if(alive.current)setNotice('Unable to remove import.');}finally{if(alive.current)setBusy(false);}})();}}]);}
 const track=tracks[position.track]||tracks[0],chunk=Math.min(position.chunk,Math.max(0,track.chunks.length-1));
 const button=(label:string,fn:()=>void,disabled=false)=><Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={fn} style={{minHeight:44,paddingHorizontal:14,paddingVertical:10,borderRadius:14,backgroundColor:c.panel,borderWidth:1,borderColor:c.border,justifyContent:'center',opacity:disabled?.45:1}}><Text style={{color:c.gold,fontWeight:'600'}}>{label}</Text></Pressable>;
 return <View style={{gap:12,padding:16,borderWidth:1,borderColor:c.border,borderRadius:22,backgroundColor:c.panel}}>
  <Text style={{color:c.gold,fontSize:12,letterSpacing:1.2,textAlign:'center'}}>READ & LISTEN</Text>
  <ActualBookCover cover={book.cover} width={210}/>
  <Text style={{color:c.text,fontSize:23,fontWeight:'600',textAlign:'center'}}>{book.title}</Text>
  <Text style={{color:c.muted,textAlign:'center'}}>From Adam to Christ · Alberto Carlesimo</Text>
  <Text style={{color:c.muted,fontSize:13,lineHeight:19,textAlign:'center'}}>{book.edition}</Text>
  {!book.cover&&<Text style={{color:c.muted,fontSize:12,textAlign:'center'}}>Import the author's private edition to display the original cover and complete text.</Text>}
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{button(busy?'Importing…':imported?'Replace private edition':'Import private book file',()=>void importBook(),busy||!ready)}{imported&&button('Remove import',removeBook,busy)}</View>
  <Text style={{color:c.text,fontSize:18,fontWeight:'600'}}>{track.title}</Text>
  <Text style={{color:c.muted}}>Section {position.track+1} of {tracks.length} · segment {chunk+1} of {track.chunks.length}</Text>
  <View style={{height:4,borderRadius:2,backgroundColor:c.border}}><View style={{height:4,borderRadius:2,backgroundColor:c.gold,width:((chunk+1)/track.chunks.length*100)+'%'}}/></View>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
   {button('‹ Previous chapter',()=>{stop();move({track:position.track-1,chunk:0})},position.track===0||busy)}
   {button(playing?'Pause':'Play / Resume',()=>playing?stop():void start(),busy||!ready)}
   {button('Next chapter ›',()=>{stop();move({track:position.track+1,chunk:0})},position.track>=tracks.length-1||busy)}
  </View>
  <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
   {button('‹ Replay segment',()=>{stop();move({track:position.track,chunk:Math.max(0,chunk-1)});},busy)}
   {button('Skip segment ›',()=>{stop();move({track:position.track,chunk:chunk+1});},chunk>=track.chunks.length-1||busy)}
   {button(auto?'Auto-next: on':'Auto-next: off',()=>setAuto(v=>!v))}
   {button('Speed '+rate.toFixed(1)+'×',()=>{stop();setRate(v=>v>=1.3?.7:Math.round((v+.2)*10)/10);})}
   {button(voice?'Change voice':'Select voice',()=>{stop();const i=voices.findIndex(v=>v.identifier===voice);setVoice(voices[(i+1)%voices.length]?.identifier||'');},!voices.length)}
  </View>
  <Text style={{color:c.muted,fontSize:12}}>{voices.find(v=>v.identifier===voice)?.name||voices[0]?.name||'System voice'} · {Platform.OS==='ios'?'Turn off silent mode if no sound. ':''}Pause resumes at the start of the current segment. This preview stops when the app is backgrounded.</Text>
  {button(reading?'Show current narration segment':'Read full section',()=>setReading(v=>!v))}
  <Text selectable style={{fontFamily:Platform.OS==='ios'?'Georgia':undefined,color:c.text,fontSize:17,lineHeight:27,padding:12,borderRadius:12,backgroundColor:c.background}}>{reading?track.text:track.chunks[chunk]}</Text>
  {button(expanded?'Hide chapters':'Choose chapter',()=>setExpanded(v=>!v))}
  {expanded&&tracks.map((t,i)=><Pressable key={t.id} accessibilityRole="button" onPress={()=>{stop();move({track:i,chunk:0});setExpanded(false);}} style={{padding:12,minHeight:44,borderBottomWidth:1,borderColor:c.border}}><Text style={{color:i===position.track?c.gold:c.text}}>{t.title}</Text></Pressable>)}
  {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{notice}</Text>}
 </View>;
}
