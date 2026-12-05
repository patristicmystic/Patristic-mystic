import React,{useEffect,useRef,useState} from 'react';
import {AppState,Platform,Pressable,Text,View} from 'react-native';
import {useIsFocused} from '@react-navigation/native';
import * as Speech from 'expo-speech';
import {useAppearance} from '../theme/Appearance';

import {splitNarration} from '../data/audiobook';
import {speechOwnership} from '../services/speechOwnership';
export function claimSpeech(stop:()=>void){speechOwnership.claim(stop);}
export function releaseSpeech(stop:()=>void){return speechOwnership.release(stop);}
export default function NarrationControl({text,language='en-US',active=true,label='Listen',autoPlay=false,onComplete,large=false}:{text:string;language?:string;active?:boolean;label?:string;autoPlay?:boolean;onComplete?:()=>void;large?:boolean}){
 const {colors:c}=useAppearance();const focused=useIsFocused();
 const [speaking,setSpeaking]=useState(false);const [voices,setVoices]=useState<Awaited<ReturnType<typeof Speech.getAvailableVoicesAsync>>>([]);const [voiceId,setVoiceId]=useState('');const [voiceOpen,setVoiceOpen]=useState(false);const [rate,setRate]=useState(.9);
 useEffect(()=>{let active=true;Speech.getAvailableVoicesAsync().then(v=>{if(active)setVoices(v.filter(x=>x.language.toLowerCase().startsWith(language.slice(0,2).toLowerCase())).sort((a,b)=>Number(b.quality==='Enhanced')-Number(a.quality==='Enhanced')))}).catch(()=>{});return()=>{active=false}},[language]);const [notice,setNotice]=useState('');
 const generation=useRef(0);const alive=useRef(true);const started=useRef(false);const completeRef=useRef(onComplete);completeRef.current=onComplete;
 const stop=React.useCallback(()=>{
  generation.current++;
  if(releaseSpeech(stop)){void Speech.stop().catch(()=>{});}
  if(alive.current)setSpeaking(false);
 },[]);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;stop();}},[stop]);
 useEffect(()=>{stop();setNotice('');},[text,language,stop]);
 useEffect(()=>{if(!active||!focused)stop();},[active,focused,stop]);
 useEffect(()=>{const sub=AppState.addEventListener('change',s=>{if(s!=='active')stop()});return()=>sub.remove();},[stop]);
 async function play(){
  if(!active||!focused||!text.trim())return;
  if(speaking){stop();return;}
  const id=++generation.current;setSpeaking(true);setNotice('');
  try{
   claimSpeech(stop);
   await Speech.stop();
   if(!alive.current||generation.current!==id||!speechOwnership.owns(stop))return;
   const voices=await Speech.getAvailableVoicesAsync().catch(()=>[]);
   if(!alive.current||generation.current!==id||!speechOwnership.owns(stop))return;
   const candidates=voices.filter(v=>v.language.toLowerCase().startsWith(language.slice(0,2).toLowerCase()));
   const voice=candidates.find(v=>v.identifier===voiceId)||candidates.find(v=>v.quality==='Enhanced')||candidates[0];
   const max=Math.min(1800,Speech.maxSpeechInputLength||1800);
   const chunks=splitNarration(text,max);
   let queued=0,finished=0;
   function fill(){while(alive.current&&generation.current===id&&speechOwnership.owns(stop)&&queued<chunks.length&&queued-finished<2){
    const index=queued++;try{Speech.speak(chunks[index],{language,voice:voice?.identifier,rate,pitch:1,onDone:()=>{if(generation.current!==id)return;finished++;if(finished===chunks.length){stop();completeRef.current?.();}else fill();},onStopped:()=>{if(generation.current===id)stop()},onError:()=>{if(generation.current===id){setNotice('Narration is unavailable. Check the device voice settings.');stop();}}});}
    catch{setNotice('Narration is unavailable. Check the device voice settings.');stop();return;}
   }}
   fill();
  }catch{if(alive.current&&generation.current===id){setNotice('Unable to start narration.');stop();}}
 }
 useEffect(()=>{if(!autoPlay){started.current=false;return;}if(!active||!focused||started.current||AppState.currentState!=='active')return;started.current=true;void play();},[autoPlay,active,focused]);
 if(!text.trim())return null;
 return <View style={{gap:5}}>
  <Pressable accessibilityRole="button" accessibilityLabel={speaking?'Stop narration':label} disabled={!active||!focused} onPress={()=>void play()} style={({pressed})=>({minHeight:large?58:44,alignSelf:large?'stretch':'flex-start',alignItems:'center',paddingHorizontal:15,paddingVertical:10,borderRadius:large?30:18,borderWidth:1,borderColor:large?c.gold:c.border,backgroundColor:large?c.gold:c.panel,opacity:pressed?.7:1,justifyContent:'center'})}><Text style={{color:large?c.inverse:c.gold,fontWeight:'600',fontSize:large?18:14}}>{speaking?'Stop narration':label+'  ›'}</Text></Pressable>
  <Pressable accessibilityRole="button" onPress={()=>setVoiceOpen(v=>!v)} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.muted,fontSize:13}}>{voiceOpen?'Hide voice settings':'Voice & speed'}</Text></Pressable>
  {voiceOpen&&<View style={{gap:8}}><Text style={{color:c.muted,fontSize:13}}>Installed device voices · not studio recordings</Text>{voices.slice(0,12).map(v=><Pressable key={v.identifier} onPress={()=>{stop();setVoiceId(v.identifier)}} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:voiceId===v.identifier?c.gold:c.text}}>{v.name}{v.quality==='Enhanced'?' · Enhanced':''}{voiceId===v.identifier?' ✓':''}</Text></Pressable>)}<Pressable onPress={()=>{stop();setRate(v=>v>=1.2?.8:Math.round((v+.1)*10)/10)}} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold}}>Speed {rate.toFixed(1)}×</Text></Pressable></View>}
  {speaking&&<Text style={{fontSize:12,color:c.muted}}>{Platform.OS==='ios'?'Device narration · turn off silent mode if needed.':'Device narration · installed voice.'}</Text>}
  {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted,fontSize:12}}>{notice}</Text>}
 </View>;
}
