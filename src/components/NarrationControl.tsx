import React,{useEffect,useRef,useState} from 'react';
import {AppState,Platform,Pressable,Text,View} from 'react-native';
import {useIsFocused} from '@react-navigation/native';
import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAppearance} from '../theme/Appearance';

import {splitNarration} from '../data/audiobook';
import {speechOwnership} from '../services/speechOwnership';
export function claimSpeech(stop:()=>void){speechOwnership.claim(stop);}
export function releaseSpeech(stop:()=>void){return speechOwnership.release(stop);}
export default function NarrationControl({text,language='en-US',active=true,label='Listen',autoPlay=false,onComplete,large=false,voiceProfile='scripture',progressKey}:{text:string;language?:string;active?:boolean;label?:string;autoPlay?:boolean;onComplete?:()=>void;large?:boolean;voiceProfile?:'scripture'|'book'|'prayer'|'study';progressKey?:string}){
 const {colors:c}=useAppearance();const focused=useIsFocused();
 const chunks=React.useMemo(()=>splitNarration(text,Math.min(1200,Speech.maxSpeechInputLength||1200)),[text]);
 const [position,setPosition]=useState(0),[positionReady,setPositionReady]=useState(!progressKey);const positionRef=useRef(0);const playing=useRef(false);
 useEffect(()=>{let current=true;positionRef.current=0;setPosition(0);setPositionReady(!progressKey);if(progressKey)AsyncStorage.getItem(progressKey).then(raw=>{if(!current)return;const n=Number(raw);if(Number.isInteger(n)&&n>=0&&n<chunks.length){positionRef.current=n;setPosition(n)}}).catch(()=>{}).finally(()=>{if(current)setPositionReady(true)});return()=>{current=false};},[progressKey,chunks]);
 function savePosition(next:number){positionRef.current=next;if(alive.current)setPosition(next);if(progressKey)void AsyncStorage.setItem(progressKey,String(next)).catch(()=>{});}
 const [speaking,setSpeaking]=useState(false);const [voices,setVoices]=useState<Awaited<ReturnType<typeof Speech.getAvailableVoicesAsync>>>([]);const [voiceId,setVoiceId]=useState('');const [voiceOpen,setVoiceOpen]=useState(false);const [rate,setRate]=useState(.9);const [prefsReady,setPrefsReady]=useState(false);
 const prefKey='pm.narration.preferences.v1.'+voiceProfile+'.'+language;
 useEffect(()=>{let alive=true;setPrefsReady(false);AsyncStorage.getItem(prefKey).then(raw=>{if(!alive)return;const p=raw?JSON.parse(raw):{};setVoiceId(typeof p.voice==='string'?p.voice:'');setRate(typeof p.rate==='number'&&Number.isFinite(p.rate)&&p.rate>=.8&&p.rate<=1.2?p.rate:.9);}).catch(()=>{if(alive){setVoiceId('');setRate(.9)}}).finally(()=>{if(alive)setPrefsReady(true)});return()=>{alive=false}},[prefKey]);
 function savePrefs(voice:string,r:number){setVoiceId(voice);setRate(r);void AsyncStorage.setItem(prefKey,JSON.stringify({voice,rate:r})).catch(()=>{});}
 useEffect(()=>{let active=true;Speech.getAvailableVoicesAsync().then(v=>{if(active)setVoices(v.filter(x=>x.language.toLowerCase().startsWith(language.slice(0,2).toLowerCase())).sort((a,b)=>Number(b.quality==='Enhanced')-Number(a.quality==='Enhanced')))}).catch(()=>{});return()=>{active=false}},[language]);const [notice,setNotice]=useState('');
 const generation=useRef(0);const alive=useRef(true);const started=useRef(false);const completeRef=useRef(onComplete);completeRef.current=onComplete;
 const stop=React.useCallback(()=>{
  generation.current++;playing.current=false;
  if(releaseSpeech(stop)){void Speech.stop().catch(()=>{});}
  if(alive.current)setSpeaking(false);
 },[]);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;stop();}},[stop]);
 useEffect(()=>{stop();setNotice('');},[text,language,stop]);
 useEffect(()=>{if(!active||!focused)stop();},[active,focused,stop]);
 useEffect(()=>{const sub=AppState.addEventListener('change',s=>{if(s!=='active')stop()});return()=>sub.remove();},[stop]);
 async function play(){
  if(!active||!focused||!prefsReady||!positionReady||!text.trim()||AppState.currentState!=='active')return;
  if(playing.current){stop();return;}
  playing.current=true;const id=++generation.current;setSpeaking(true);setNotice('');
  try{
   claimSpeech(stop);
   await Speech.stop();
   if(!alive.current||generation.current!==id||!speechOwnership.owns(stop))return;
   const voices=await Speech.getAvailableVoicesAsync().catch(()=>[]);
   if(!alive.current||generation.current!==id||!speechOwnership.owns(stop))return;
   const candidates=voices.filter(v=>v.language.toLowerCase().startsWith(language.slice(0,2).toLowerCase()));
   const voice=candidates.find(v=>v.identifier===voiceId)||candidates.find(v=>v.quality==='Enhanced')||candidates[0];
   let queued=progressKey?positionRef.current:0,finished=queued;
   function fill(){while(alive.current&&generation.current===id&&speechOwnership.owns(stop)&&queued<chunks.length&&queued-finished<2){
    const index=queued++;try{Speech.speak(chunks[index],{language,voice:voice?.identifier,rate,pitch:1,onDone:()=>{if(generation.current!==id)return;finished++;if(finished===chunks.length){if(progressKey)savePosition(0);stop();completeRef.current?.();}else{if(progressKey)savePosition(finished);fill();}},onStopped:()=>{if(generation.current===id)stop()},onError:()=>{if(generation.current===id){setNotice('Narration is unavailable. Check the device voice settings.');stop();}}});}
    catch{setNotice('Narration is unavailable. Check the device voice settings.');stop();return;}
   }}
   fill();
  }catch{if(alive.current&&generation.current===id){setNotice('Unable to start narration.');stop();}}
 }
 useEffect(()=>{if(!autoPlay){started.current=false;return;}if(!active||!focused||!prefsReady||!positionReady||started.current||AppState.currentState!=='active')return;started.current=true;void play();},[autoPlay,active,focused,prefsReady,positionReady]);
 if(!text.trim())return null;
 return <View style={{gap:5}}>
  <Pressable accessibilityRole="button" accessibilityLabel={speaking?(progressKey?'Pause narration':'Stop narration'):progressKey&&position>0?'Resume narration':label} disabled={!active||!focused||!prefsReady||!positionReady} onPress={()=>void play()} style={({pressed})=>({minHeight:large?58:44,alignSelf:large?'stretch':'flex-start',alignItems:'center',paddingHorizontal:15,paddingVertical:10,borderRadius:large?30:18,borderWidth:1,borderColor:large?c.gold:c.border,backgroundColor:large?c.gold:c.panel,opacity:pressed?.7:1,justifyContent:'center'})}><Text style={{color:large?c.inverse:c.gold,fontWeight:'600',fontSize:large?18:14}}>{speaking?(progressKey?'Pause narration':'Stop narration'):progressKey&&position>0?'Resume narration  ›':label+'  ›'}</Text></Pressable>
  {progressKey&&positionReady&&<View style={{gap:8,paddingVertical:8}}><View accessibilityRole="progressbar" accessibilityValue={{min:0,max:Math.max(1,chunks.length),now:position}} style={{height:4,borderRadius:2,overflow:'hidden',backgroundColor:c.border}}><View style={{height:4,width:(position/Math.max(1,chunks.length)*100)+'%',backgroundColor:c.gold}}/></View><Text style={{color:c.muted,fontSize:13,textAlign:'center'}}>Passage {Math.min(position+1,chunks.length)} of {chunks.length} · position saved on this device</Text>{position>0&&<Pressable accessibilityRole="button" onPress={()=>{stop();savePosition(0)}} style={{minHeight:44,alignItems:'center',justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>Restart section</Text></Pressable>}</View>}
  <Pressable accessibilityRole="button" onPress={()=>setVoiceOpen(v=>!v)} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.muted,fontSize:13}}>{voiceOpen?'Hide voice settings':'Voice & speed'}</Text></Pressable>
  {voiceOpen&&<View style={{gap:8}}><Text style={{color:c.muted,fontSize:13}}>Installed device voices · not studio recordings</Text>{voices.slice(0,12).map(v=><Pressable key={v.identifier} disabled={!prefsReady} onPress={()=>{stop();savePrefs(v.identifier,rate)}} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:voiceId===v.identifier?c.gold:c.text}}>{v.name}{v.quality==='Enhanced'?' · Enhanced':''}{voiceId===v.identifier?' ✓':''}</Text></Pressable>)}<Pressable disabled={!prefsReady} onPress={()=>{stop();savePrefs(voiceId,rate>=1.2?.8:Math.round((rate+.1)*10)/10)}} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold}}>Speed {rate.toFixed(1)}×</Text></Pressable></View>}
  {speaking&&<Text style={{fontSize:12,color:c.muted}}>{Platform.OS==='ios'?'Device narration · turn off silent mode if needed.':'Device narration · installed voice.'}</Text>}
  {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted,fontSize:12}}>{notice}</Text>}
 </View>;
}
