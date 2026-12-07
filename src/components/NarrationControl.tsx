import React,{useEffect,useRef,useState} from 'react';
import {AppState,Platform,Pressable,Text,View} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import {useIsFocused} from '@react-navigation/native';
import * as Speech from 'expo-speech';
import {setAudioModeAsync,setIsAudioActiveAsync} from 'expo-audio';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAppearance} from '../theme/Appearance';

import {splitNarration} from '../data/audiobook';
import {speechOwnership} from '../services/speechOwnership';
import {rankNarrators,selectNarrator} from '../services/narratorVoices';
const defaultRate=(profile:string)=>profile==='prayer'?.84:profile==='book'?.90:.92;
export function claimSpeech(stop:()=>void){speechOwnership.claim(stop);}
export function releaseSpeech(stop:()=>void){return speechOwnership.release(stop);}
export default function NarrationControl({text,language='en-US',active=true,label='Listen',autoPlay=false,onComplete,large=false,voiceProfile='scripture',progressKey}:{text:string;language?:string;active?:boolean;label?:string;autoPlay?:boolean;onComplete?:()=>void;large?:boolean;voiceProfile?:'scripture'|'book'|'prayer'|'study';progressKey?:string}){
 const {colors:c}=useAppearance();const focused=useIsFocused();
 const chunks=React.useMemo(()=>splitNarration(text,Math.min(1200,Speech.maxSpeechInputLength||1200)),[text]);
 const [position,setPosition]=useState(0),[positionReady,setPositionReady]=useState(!progressKey);const positionRef=useRef(0);const playing=useRef(false);const paused=useRef(false);const resumePending=useRef<(()=>void)|null>(null);const transportLock=useRef<number|null>(null);const [isPaused,setIsPaused]=useState(false);
 const [passageOpen,setPassageOpen]=useState(false);
 const [sleep,setSleep]=useState(0);const sleepTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>{let current=true;positionRef.current=0;setPosition(0);setPositionReady(!progressKey);if(progressKey)AsyncStorage.getItem(progressKey).then(raw=>{if(!current)return;const n=Number(raw);if(Number.isInteger(n)&&n>=0&&n<chunks.length){positionRef.current=n;setPosition(n)}}).catch(()=>{}).finally(()=>{if(current)setPositionReady(true)});return()=>{current=false};},[progressKey,chunks]);
 const positionWrites=useRef(Promise.resolve());
 function savePosition(next:number){positionRef.current=next;if(alive.current)setPosition(next);if(progressKey)positionWrites.current=positionWrites.current.catch(()=>{}).then(()=>AsyncStorage.setItem(progressKey,String(next))).catch(()=>{if(alive.current)setNotice('Listening position could not be saved.');});}
 const [speaking,setSpeaking]=useState(false);const [voicesReady,setVoicesReady]=useState(false);const [voices,setVoices]=useState<Awaited<ReturnType<typeof Speech.getAvailableVoicesAsync>>>([]);const [voiceId,setVoiceId]=useState('');const [voiceOpen,setVoiceOpen]=useState(false);const [allVoices,setAllVoices]=useState(false);const [rate,setRate]=useState(defaultRate(voiceProfile));const [prefsReady,setPrefsReady]=useState(false);const rateRef=useRef(rate);rateRef.current=rate;
 const prefKey='pm.narration.preferences.v1.'+voiceProfile+'.'+language;
 useEffect(()=>{if(!focused)return;let alive=true;setPrefsReady(false);AsyncStorage.getItem(prefKey).then(raw=>{if(!alive)return;const p=raw?JSON.parse(raw):{};setVoiceId(typeof p.voice==='string'?p.voice:'');setRate(typeof p.rate==='number'&&Number.isFinite(p.rate)&&p.rate>=.8&&p.rate<=1.2?p.rate:defaultRate(voiceProfile));}).catch(()=>{if(alive){setVoiceId('');setRate(defaultRate(voiceProfile))}}).finally(()=>{if(alive)setPrefsReady(true)});return()=>{alive=false}},[prefKey,focused]);
 const preferenceWrites=useRef(Promise.resolve());
 function savePrefs(voice:string,r:number){rateRef.current=r;setVoiceId(voice);setRate(r);preferenceWrites.current=preferenceWrites.current.catch(()=>{}).then(()=>AsyncStorage.setItem(prefKey,JSON.stringify({voice,rate:r}))).catch(()=>{if(alive.current)setNotice('Unable to save narration preferences.');});}
 useEffect(()=>{if(!focused||!active)return;let live=true;let revision=0;let timeout:ReturnType<typeof setTimeout>|undefined;const refresh=()=>{const id=++revision;if(timeout)clearTimeout(timeout);setVoicesReady(false);timeout=setTimeout(()=>{if(live&&id===revision){revision++;setVoices([]);setVoicesReady(true);setNotice('Voice list unavailable. System narration is still available.');}},4500);Speech.getAvailableVoicesAsync().then(v=>{if(live&&id===revision)setVoices(rankNarrators(v,language))}).catch(()=>{if(live&&id===revision)setVoices([]);}).finally(()=>{if(live&&id===revision){if(timeout)clearTimeout(timeout);setVoicesReady(true);}});};refresh();const sub=AppState.addEventListener('change',s=>{if(s==='active')refresh();});return()=>{live=false;if(timeout)clearTimeout(timeout);sub.remove();};},[language,focused,active]);const [notice,setNotice]=useState('');
 const startupTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const [starting,setStarting]=useState(false);
 const clearStartup=()=>{if(startupTimer.current)clearTimeout(startupTimer.current);startupTimer.current=null;};
 const generation=useRef(0);const alive=useRef(true);const started=useRef(false);const completeRef=useRef(onComplete);completeRef.current=onComplete;
 const stop=React.useCallback(()=>{
  generation.current++;playing.current=false;paused.current=false;resumePending.current=null;transportLock.current=null;clearStartup();
  if(releaseSpeech(stop)){void Speech.stop().catch(()=>{});}
  if(alive.current){setSpeaking(false);setStarting(false);setIsPaused(false);}
 },[]);
 function clearSleep(){if(sleepTimer.current){clearTimeout(sleepTimer.current);sleepTimer.current=null;}if(alive.current)setSleep(0);}
 function cycleSleep(){const next=sleep===0?15:sleep===15?30:sleep===30?60:0;clearSleep();setSleep(next);if(next)sleepTimer.current=setTimeout(()=>{stop();clearSleep();},next*60000);}
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;clearSleep();stop();}},[stop]);
 useEffect(()=>{stop();setNotice('');},[text,language,stop]);
 useEffect(()=>{if(!active||!focused){stop();clearSleep();}},[active,focused,stop]);
 useEffect(()=>{const sub=AppState.addEventListener('change',s=>{if(s!=='active'){stop();clearSleep()}});return()=>sub.remove();},[stop]);
 function valid(id:number){return alive.current&&generation.current===id&&speechOwnership.owns(stop);}
 function available(){return active&&focused&&(!AppState.currentState||AppState.currentState==='active');}
 async function speakSequence(parts:string[],initial:number,isPreview=false,systemOnly=false,requestedVoice?:string){
  playing.current=true;paused.current=false;resumePending.current=null;setIsPaused(false);const id=++generation.current;setSpeaking(true);setStarting(true);setNotice('');
  try{
   claimSpeech(stop);
   startupTimer.current=setTimeout(()=>{if(valid(id)){stop();setNotice('Audio initialization timed out. Try again.');}},8000);
   await Speech.stop();
   if(!valid(id))return;
   let applicationSession=true;
   if(Platform.OS==='ios'){
    try{await setAudioModeAsync({playsInSilentMode:true,allowsRecording:false,shouldPlayInBackground:false,interruptionMode:'duckOthers'});
    if(!valid(id))return;
    await setIsAudioActiveAsync(true);}catch{if(!valid(id))return;applicationSession=false;setNotice('Using system speech audio session. Turn off Silent Mode if needed.');}
   }
   if(!valid(id))return;
   clearStartup();
   const preferred=systemOnly?undefined:selectNarrator(voices,language,requestedVoice??voiceId)?.identifier;
   let index=initial,attempt=0,defaultVoice=!preferred;
   function speakNext(){
    if(!valid(id))return;
    if(index>=parts.length){
     if(!isPreview){savePosition(0);const timed=!!sleepTimer.current;stop();clearSleep();if(!timed)completeRef.current?.();}
     else stop();
     return;
    }
    const run=++attempt;let began=false;
    const current=()=>valid(id)&&run===attempt;
    function failed(){
     if(!current())return;
     clearStartup();attempt++;
     if(!began&&!defaultVoice&&!requestedVoice){
      defaultVoice=true;setNotice('Selected voice could not start. Trying the system voice.');
      void Speech.stop().then(()=>{if(valid(id))speakNext()}).catch(()=>{if(valid(id)){stop();setNotice('Unable to restart speech.');}});
     }else{stop();setNotice(requestedVoice?'This voice could not be auditioned. Try a different installed voice.':'Speech did not start or was interrupted. Turn off Silent Mode, raise media volume, and check audio output in Control Center.');}
    }
    setStarting(true);
    startupTimer.current=setTimeout(failed,7000);
    try{Speech.speak(parts[index],{
     language,...(!defaultVoice&&preferred?{voice:preferred}:{}),rate:rateRef.current,pitch:1,volume:1,
     ...(Platform.OS==='ios'?{useApplicationAudioSession:applicationSession}:{}),
     onStart:()=>{if(current()){began=true;clearStartup();setStarting(false);if(paused.current){setSpeaking(false);setIsPaused(true);}}},
     onDone:()=>{if(!current())return;clearStartup();attempt++;index++;if(!isPreview&&index<parts.length)savePosition(index);if(paused.current){resumePending.current=speakNext;}else speakNext();},
     onStopped:failed,onError:failed
    });}catch{failed();}
   }
   speakNext();
  }catch(e){if(valid(id)){stop();setNotice('Unable to initialize audio. '+(e instanceof Error?e.message:'Try again.'));}}
 }
 async function play(){
  if(transportLock.current!==null)return;
  if(playing.current){
   if(Platform.OS!=='ios'||starting){stop();return;}
   const id=generation.current;if(!valid(id))return;transportLock.current=id;
   try{
    if(paused.current){const next=resumePending.current;resumePending.current=null;paused.current=false;if(next)next();else await Speech.resume();if(valid(id)){setIsPaused(false);setSpeaking(true);}}
    else{paused.current=true;await Speech.pause();if(valid(id)){setIsPaused(true);setSpeaking(false);}}
   }catch{if(valid(id)){stop();setNotice('Unable to pause or resume this voice. Play again to restart the saved passage.');}}
   finally{if(transportLock.current===id)transportLock.current=null;}
   return;
  }
  if(!available()){setNotice('Open this reading and keep the app in the foreground to listen.');return;}
  if(!text.trim())return;
  if(!positionReady||!prefsReady||!voicesReady){setNotice('Preparing your listening position and available voices. Please tap again.');return;}
  await speakSequence(chunks,positionRef.current);
 }
 useEffect(()=>{if(!autoPlay){started.current=false;return;}if(!active||!focused||!prefsReady||!positionReady||!voicesReady||started.current||AppState.currentState!=='active')return;started.current=true;void play();},[autoPlay,active,focused,prefsReady,positionReady,voicesReady]);
 function changeSpeed(delta:number){if(!prefsReady)return;const next=delta===0?defaultRate(voiceProfile):Math.max(.8,Math.min(1.2,Math.round((rateRef.current+delta*.05)*100)/100));savePrefs(voiceId,next);if(playing.current)setNotice('Speed changes at the next passage.');}
 const selectedVoice=React.useMemo(()=>selectNarrator(voices,language,voiceId),[voices,language,voiceId]);const playbackReady=positionReady&&prefsReady&&voicesReady;
 const wordCounts=React.useMemo(()=>chunks.map(part=>part.trim().split(/\s+/).filter(Boolean).length),[chunks]);
 const minutes=Math.max(1,Math.ceil(wordCounts.slice(position).reduce((sum,n)=>sum+n,0)/(150*rate)));
 function skipPassage(delta:number){if(!playbackReady)return;const next=Math.max(0,Math.min(chunks.length-1,positionRef.current+delta));if(next===positionRef.current)return;stop();savePosition(next);}
 const preview=async(systemOnly=false,requestedVoice?:string)=>{if(!available()){setNotice('Open this reading to test audio.');return;}if(!playbackReady)return;stop();const sample=voiceProfile==='book'?(chunks[positionRef.current]||chunks[0]||'').slice(0,260):language.startsWith('en')?'May the peace of God fill your heart, and may his light guide your steps.':chunks[0]?.slice(0,160)||'';if(sample.trim())await speakSequence([sample],0,true,systemOnly,requestedVoice);};
 if(!text.trim())return null;
 return <View style={{gap:12}}>
  {large&&<View style={{gap:4,padding:14,backgroundColor:c.quiet,borderRadius:16,borderWidth:1,borderColor:c.border}}><Text style={{color:c.gold,fontSize:12,fontWeight:'600'}}>NARRATION</Text><Text style={{color:c.text,fontSize:17,fontWeight:'600'}}>{voicesReady?selectedVoice?.name||'System voice':'Finding installed voices…'}</Text><Text style={{color:c.muted,fontSize:12}}>{rate.toFixed(2)}× · {selectedVoice&&/premium|enhanced/i.test(selectedVoice.name+' '+selectedVoice.identifier+' '+selectedVoice.quality)?'Enhanced device voice':'Device speech'} · Saved by passage, not exact audio time</Text></View>}
  {large?<View style={{gap:12,alignItems:'center',paddingVertical:10}}><Text style={{color:c.muted,fontSize:12}}>About {minutes} min remaining in this section · estimate</Text><View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:24}}><Pressable accessibilityRole="button" accessibilityLabel="Previous passage" disabled={!playbackReady||position===0} onPress={()=>skipPassage(-1)} style={{width:52,height:52,borderRadius:26,borderWidth:1,borderColor:c.border,alignItems:'center',justifyContent:'center',opacity:(!playbackReady||position===0)?.35:1}}><Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M6 5V19 M19 5L8 12L19 19Z" stroke={c.gold} strokeWidth={1.7} fill="none" strokeLinejoin="round"/></Svg></Pressable><Pressable accessibilityRole="button" accessibilityLabel={speaking?'Pause narration':isPaused?'Resume narration':'Play narration'} disabled={!playbackReady&&!speaking&&!isPaused} onPress={()=>void play()} style={{width:84,height:84,borderRadius:42,backgroundColor:c.gold,alignItems:'center',justifyContent:'center',opacity:playbackReady||speaking||isPaused?1:.4}}><Svg width={34} height={34} viewBox="0 0 24 24"><Path d={speaking?'M8 4H11V20H8Z M14 4H17V20H14Z':'M8 4L20 12L8 20Z'} fill={c.inverse}/></Svg></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Next passage" disabled={!playbackReady||position>=chunks.length-1} onPress={()=>skipPassage(1)} style={{width:52,height:52,borderRadius:26,borderWidth:1,borderColor:c.border,alignItems:'center',justifyContent:'center',opacity:(!playbackReady||position>=chunks.length-1)?.35:1}}><Svg width={24} height={24} viewBox="0 0 24 24"><Path d="M18 5V19 M5 5L16 12L5 19Z" stroke={c.gold} strokeWidth={1.7} fill="none" strokeLinejoin="round"/></Svg></Pressable></View><Text style={{color:c.text,fontWeight:'600'}}>{!playbackReady?'Preparing narrator…':starting?'Starting audio…':speaking?'Pause narration':isPaused||position>0?'Resume narration':'Play section'}</Text><Text style={{color:c.muted,fontSize:12,textAlign:'center'}}>Passage controls pause playback; tap play to resume.</Text></View>:<Pressable accessibilityRole="button" accessibilityLabel={speaking?'Pause narration':isPaused||position>0?'Resume narration':label} accessibilityState={{busy:starting||(!playbackReady&&!isPaused),disabled:!playbackReady&&!speaking&&!isPaused}} disabled={!playbackReady&&!speaking&&!isPaused} onPress={()=>void play()} style={({pressed})=>({minHeight:large?58:44,alignSelf:large?'stretch':'flex-start',alignItems:'center',paddingHorizontal:15,paddingVertical:10,borderRadius:large?30:18,borderWidth:1,borderColor:large?c.gold:c.border,backgroundColor:large?c.gold:c.panel,opacity:pressed?.7:1,justifyContent:'center'})}><Text style={{color:large?c.inverse:c.gold,fontWeight:'600',fontSize:large?18:14}}>{!playbackReady&&!speaking?'Preparing narrator…':starting?'Starting audio…':speaking?'Pause narration':isPaused||position>0?'Resume narration  ›':label+'  ›'}</Text></Pressable>}
  {chunks.length>1&&positionReady&&<View style={{gap:8,paddingVertical:8}}><View accessibilityRole="progressbar" accessibilityValue={{min:0,max:Math.max(1,chunks.length),now:position}} style={{height:4,borderRadius:2,overflow:'hidden',backgroundColor:c.border}}><View style={{height:4,width:(position/Math.max(1,chunks.length)*100)+'%',backgroundColor:c.gold}}/></View><Text style={{color:c.muted,fontSize:13,textAlign:'center'}}>Passage {Math.min(position+1,chunks.length)} of {chunks.length}{progressKey?' · saved on device':''}</Text><View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:8}}>{(large?[{label:'Restart',next:0,disabled:position===0}]:[{label:'‹ Passage',next:Math.max(0,position-1),disabled:position===0},{label:'Restart',next:0,disabled:position===0},{label:'Passage ›',next:Math.min(chunks.length-1,position+1),disabled:position>=chunks.length-1}]).map(b=><Pressable key={b.label} accessibilityRole="button" disabled={b.disabled||!playbackReady} onPress={()=>{stop();savePosition(b.next)}} style={{minHeight:44,justifyContent:'center',opacity:b.disabled?.4:1}}><Text style={{color:c.gold,fontWeight:'600'}}>{b.label}</Text></Pressable>)}</View></View>}
  {large&&<View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:14}}>{[-1,0,1].map(n=><Pressable key={n} accessibilityRole="button" accessibilityLabel={n<0?'Slower playback':n>0?'Faster playback':'Reset playback speed'} disabled={!prefsReady} onPress={()=>changeSpeed(n)} style={{minHeight:44,minWidth:48,alignItems:'center',justifyContent:'center'}}><Text style={{color:c.gold,fontSize:16,fontWeight:'600'}}>{n<0?'−':n>0?'+':rate.toFixed(2)+'×'}</Text></Pressable>)}</View>}
  {large&&<View style={{gap:8,borderTopWidth:1,borderColor:c.border}}><Pressable accessibilityRole="button" accessibilityState={{expanded:passageOpen}} onPress={()=>setPassageOpen(v=>!v)} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{passageOpen?'Hide current passage':'Read current passage'} {passageOpen?'−':'+'}</Text></Pressable>{passageOpen&&<Text selectable style={{color:c.text,fontSize:16,lineHeight:25,fontFamily:Platform.OS==='ios'?'Georgia':'serif',padding:12,backgroundColor:c.quiet,borderRadius:12}}>{chunks[position]||''}</Text>}</View>}
  <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:8}}><Pressable accessibilityRole="button" accessibilityState={{expanded:voiceOpen}} onPress={()=>setVoiceOpen(v=>!v)} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontSize:14,fontWeight:'600'}}>{voiceOpen?'Hide voice settings':'Voice & speed'}</Text></Pressable>{large&&<Pressable accessibilityRole="button" onPress={cycleSleep} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontSize:14,fontWeight:'600'}}>{sleep?'Sleep · '+sleep+' min':'Sleep timer'}</Text></Pressable>}</View>
  {voiceOpen&&<View style={{gap:10,padding:14,borderRadius:18,borderWidth:1,borderColor:c.border,backgroundColor:c.panel}}>
    <Text style={{color:c.text,fontWeight:'600'}}>Narrator · {selectedVoice?.name||'System default'}</Text>
    <Text style={{color:c.muted,fontSize:13,lineHeight:19}}>Best installed voice is selected automatically. Premium and Enhanced voices sound more natural when available. This is device narration, not a studio recording.</Text>
    <View style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}>{[{label:'Automatic',action:()=>{stop();savePrefs('',rate)}},{label:voiceProfile==='book'?'Preview this passage':'Hear voice',action:()=>void preview()},{label:'Test system voice',action:()=>void preview(true)}].map(b=><Pressable key={b.label} accessibilityRole="button" disabled={!playbackReady} onPress={b.action} style={{minHeight:44,paddingHorizontal:14,borderRadius:22,borderWidth:1,borderColor:c.border,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{b.label}</Text></Pressable>)}</View>
    {(allVoices?voices:voices.slice(0,5)).map(v=><View key={v.identifier} style={{flexDirection:'row',alignItems:'center',gap:8,borderBottomWidth:1,borderColor:c.border}}><Pressable accessibilityRole="button" accessibilityState={{selected:selectedVoice?.identifier===v.identifier}} disabled={!prefsReady} onPress={()=>{stop();savePrefs(v.identifier,rate)}} style={{flex:1,minHeight:44,paddingVertical:8,justifyContent:'center'}}><Text style={{color:selectedVoice?.identifier===v.identifier?c.gold:c.text}}>{v.name}{/premium/i.test(v.name+' '+v.identifier)?' · Premium':v.quality==='Enhanced'?' · Enhanced':''}{selectedVoice?.identifier===v.identifier?' ✓':''}</Text><Text style={{color:c.muted,fontSize:12}}>{v.language}</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel={'Audition '+v.name} disabled={!playbackReady} onPress={()=>void preview(false,v.identifier)} style={{minWidth:58,minHeight:44,justifyContent:'center',alignItems:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>Hear</Text></Pressable></View>)}
    {voices.length>5&&<Pressable accessibilityRole="button" accessibilityState={{expanded:allVoices}} onPress={()=>setAllVoices(v=>!v)} style={{minHeight:44,justifyContent:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{allVoices?'Show recommended voices':'Show all '+voices.length+' voices'}</Text></Pressable>}
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>{[-1,0,1].map(n=><Pressable key={n} accessibilityRole="button" accessibilityLabel={n<0?'Slower':n>0?'Faster':'Reset speed'} disabled={!prefsReady} onPress={()=>changeSpeed(n)} style={{minHeight:44,minWidth:44,justifyContent:'center',alignItems:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{n<0?'−':n>0?'+':rate.toFixed(2)+'×'}</Text></Pressable>)}</View>
    {Platform.OS==='ios'&&<Text style={{color:c.muted,fontSize:13,lineHeight:19}}>For additional voices, download an Enhanced or Premium English voice in iPhone Settings → Accessibility → Read & Speak (Spoken Content on older iOS), then return to the app. Available voices refresh automatically.</Text>}
  </View>}
  {isPaused&&<Text accessibilityLiveRegion="polite" style={{color:c.muted,fontSize:13}}>Paused in this passage. Resume continues the current device utterance.</Text>}
  {starting&&<Text accessibilityLiveRegion="polite" style={{fontSize:13,color:c.muted}}>Preparing speech playback… Tap again to cancel.</Text>}
  {speaking&&!starting&&<Text style={{fontSize:12,color:c.muted}}>{Platform.OS==='ios'?'Device narration · turn off silent mode if needed.':'Device narration · installed voice.'}</Text>}
  {!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted,fontSize:12}}>{notice}</Text>}
 </View>;
}
