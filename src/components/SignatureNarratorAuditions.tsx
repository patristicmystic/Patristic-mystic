import React,{useCallback,useEffect,useRef,useState} from 'react';
import {AppState,Pressable,Text,View,Linking} from 'react-native';
import {useIsFocused} from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import {File} from 'expo-file-system';
import {useAudioPlayer,useAudioPlayerStatus,setAudioModeAsync,setIsAudioActiveAsync} from 'expo-audio';
import * as Speech from 'expo-speech';
import {speechOwnership} from '../services/speechOwnership';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';

const samples=[
 {id:'A',title:'Signature narrator · selected take',url:'https://suno.com/song/0021f07d-f84d-48d9-8b35-3d1875a29a80'},
 {id:'B',title:'Your voice · alternate take',url:'https://suno.com/song/8a27d2b3-0e95-4cb0-9c29-1e5508206da4'}
] as const;
type Slot=typeof samples[number]['id'];
function AuditionPlayer({uri,title}:{uri:string;title:string}){
 const {colors:c}=useAppearance(),focused=useIsFocused();
 const player=useAudioPlayer({uri},{updateInterval:250}),status=useAudioPlayerStatus(player);
 const active=useRef(false),attempt=useRef(0),busyRef=useRef(false);const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const pause=useCallback(()=>{attempt.current++;busyRef.current=false;speechOwnership.release(pause);try{player.pause()}catch{}if(active.current)setBusy(false);},[player]);
 useEffect(()=>{active.current=true;return()=>{active.current=false;pause();};},[pause]);
 useEffect(()=>{if(!focused)pause();const sub=AppState.addEventListener('change',s=>{if(s!=='active')pause();});return()=>sub.remove();},[focused,pause]);
 async function toggle(){
  if(status.playing||busyRef.current){pause();return;}
  if(!focused||!status.isLoaded||AppState.currentState!=='active')return;
  const id=++attempt.current;busyRef.current=true;setBusy(true);setNotice('');
  const valid=()=>active.current&&attempt.current===id&&speechOwnership.owns(pause)&&AppState.currentState==='active';
  try{speechOwnership.claim(pause);await Speech.stop();if(!valid())return;
   await setAudioModeAsync({playsInSilentMode:true,allowsRecording:false,shouldPlayInBackground:false,interruptionMode:'doNotMix'});
   if(!valid())return;await setIsAudioActiveAsync(true);if(!valid())return;
   if(status.duration>0&&status.currentTime>=status.duration-.15)await player.seekTo(0);
   if(valid())player.play();
  }catch{if(valid()){pause();setNotice('Unable to play the imported sample. Check the audio file and output.');}}
  finally{if(active.current&&attempt.current===id){busyRef.current=false;setBusy(false);}}
 }
 const duration=status.duration||0,position=status.currentTime||0;
 return <View style={{gap:8,padding:12,borderRadius:14,backgroundColor:c.quiet}}><Text style={{...d.type.headline,color:c.text}}>{title} · local audition</Text>
 <View style={{height:5,borderRadius:3,backgroundColor:c.border,overflow:'hidden'}}><View style={{height:5,width:(duration>0?Math.min(100,position/duration*100):0)+'%',backgroundColor:c.gold}}/></View>
 <Text style={{...d.type.supporting,color:c.muted}}>{Math.floor(position)} / {Math.ceil(duration)} seconds</Text>
 <Pressable accessibilityRole="button" disabled={!status.isLoaded} onPress={()=>void toggle()} style={{minHeight:48,justifyContent:'center',alignItems:'center',borderRadius:22,backgroundColor:c.gold,opacity:status.isLoaded?1:.55}}><Text style={{color:c.inverse,fontWeight:'700'}}>{busy?'Cancel starting':status.playing?'Pause':status.isLoaded?'Play audition':'Loading audio…'}</Text></Pressable>
 {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{notice}</Text>}</View>;
}
export default function SignatureNarratorAuditions(){
 const {colors:c}=useAppearance();const [files,setFiles]=useState<Partial<Record<Slot,{uri:string;name:string}>>>({}),[selected,setSelected]=useState<Slot|null>(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const lock=useRef(false),mounted=useRef(true);useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;}},[]);
 async function pick(slot:Slot){
  if(lock.current)return;lock.current=true;setBusy(true);setSelected(null);setNotice('');
  try{const result=await DocumentPicker.getDocumentAsync({type:'audio/*',copyToCacheDirectory:true});if(result.canceled||!mounted.current)return;
   const asset=result.assets[0];const file=new File(asset.uri);
   if(!asset.name.toLowerCase().endsWith('.mp3')||!file.exists||!file.size||file.size<1024||file.size>20*1024*1024)throw Error('Choose the downloaded MP3 sample (under 20 MB).');
   if(!mounted.current)return;setFiles(old=>({...old,[slot]:{uri:file.uri,name:asset.name}}));setSelected(slot);
  }catch(e){if(mounted.current)setNotice(e instanceof Error?e.message:'Unable to open sample.');}finally{lock.current=false;if(mounted.current)setBusy(false);}
 }
 const file=selected?files[selected]:undefined;
 const button=(label:string,onPress:()=>void)=><Pressable accessibilityRole="button" disabled={busy} onPress={onPress} style={{minHeight:44,paddingHorizontal:10,justifyContent:'center',borderRadius:12,borderWidth:1,borderColor:c.border}}><Text style={{color:c.gold,fontWeight:'600'}}>{label}</Text></Pressable>;
 return <View style={{gap:10,borderTopWidth:1,borderColor:c.border,paddingTop:12}}>
 <Text style={{...d.type.eyebrow,color:c.gold}}>SIGNATURE NARRATOR · PREVIEW</Text>
 <Text style={{...d.type.supporting,color:c.muted}}>The ministry owner's newest recorded Patristic Mystic Voice, generated with full Suno v6. Take A is the selected reference for narration; the shorter alternate is available for comparison. Open the originals, then import the downloaded MP3s to compare playback on this device. Files remain local to this preview session. No voice is approved for Scripture or book narration yet.</Text>
 {samples.map(s=><View key={s.id} style={{gap:6,padding:12,borderRadius:12,backgroundColor:c.quiet}}><Text style={{...d.type.headline,color:c.text}}>{s.title}</Text><Text style={{...d.type.supporting,color:c.muted}}>{files[s.id]?.name||'No local MP3 imported'}</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{button('Open Suno sample',()=>void Linking.openURL(s.url).catch(()=>setNotice('Unable to open Suno sample.')))}{button(files[s.id]?'Replace MP3':'Import MP3',()=>void pick(s.id))}{files[s.id]&&button('Select audition',()=>setSelected(s.id))}</View></View>)}
 {file&&selected&&<AuditionPlayer key={selected+':'+file.uri} uri={file.uri} title={selected==='A'?'Signature narrator':'Alternate take'}/>}
 {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{notice}</Text>}
 <Text style={{...d.type.supporting,color:c.muted}}>This comparison does not replace your current narrator or transmit your readings to Suno.</Text>
 </View>;
}
