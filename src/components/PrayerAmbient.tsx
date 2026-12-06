import React,{useCallback,useEffect,useRef,useState} from 'react';
import {AppState,Pressable,Text,View} from 'react-native';
import {useAudioPlayer,useAudioPlayerStatus,setAudioModeAsync} from 'expo-audio';
import * as Speech from 'expo-speech';
import {speechOwnership} from '../services/speechOwnership';
import {useAppearance} from '../theme/Appearance';
const sound=require('../data/generated/prayer-ambient.wav');
export default function PrayerAmbient({active}:{active:boolean}){
 const {colors:c}=useAppearance();const player=useAudioPlayer(sound);const status=useAudioPlayerStatus(player);
 const [notice,setNotice]=useState(''),[starting,setStarting]=useState(false);const generation=useRef(0),activeRef=useRef(active),alive=useRef(true);activeRef.current=active;
 const stop=useCallback(()=>{generation.current++;speechOwnership.release(stop);try{player.pause();}catch{}if(alive.current)setStarting(false);},[player]);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;stop();}},[stop]);
 useEffect(()=>{if(!active)stop();},[active,stop]);
 useEffect(()=>{const sub=AppState.addEventListener('change',s=>{if(s!=='active')stop();});return()=>sub.remove();},[stop]);
 async function toggle(){if(status.playing||starting){stop();return;}if(!active||!status.isLoaded)return;const id=++generation.current;setStarting(true);setNotice('');try{speechOwnership.claim(stop);await Speech.stop();await setAudioModeAsync({playsInSilentMode:true,shouldPlayInBackground:false,interruptionMode:'duckOthers'});if(!alive.current||!activeRef.current||generation.current!==id||!speechOwnership.owns(stop)||AppState.currentState!=='active')return;player.loop=true;player.volume=.35;player.play();}catch{if(alive.current&&generation.current===id){stop();setNotice('Ambient sound could not start.');}}finally{if(alive.current&&generation.current===id)setStarting(false);}}
 return <View style={{gap:8}}><Pressable accessibilityRole="button" accessibilityState={{disabled:!active||!status.isLoaded}} disabled={!active||!status.isLoaded} onPress={()=>void toggle()} style={{minHeight:48,borderRadius:24,padding:14,borderWidth:1,borderColor:c.border,backgroundColor:c.panel,alignItems:'center'}}><Text style={{color:c.gold,fontWeight:'600'}}>{starting?'Cancel sound':status.playing?'Stop ambient sound':'Play quiet ambient sound'}</Text></Pressable><Text style={{color:c.muted,lineHeight:20}}>Original, gentle synthesized tones. Optional; stops when you leave or start another narration.</Text>{!!notice&&<Text accessibilityLiveRegion="polite" style={{color:c.muted}}>{notice}</Text>}</View>;
}
