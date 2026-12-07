import React,{useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {AppState,Pressable,Text,View} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {setAudioModeAsync,useAudioPlaylist,useAudioPlaylistStatus,type AudioPlaylistStatus,type AudioSource} from 'expo-audio';
import * as Speech from 'expo-speech';
import Svg,{Path} from 'react-native-svg';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
import {speechOwnership} from '../services/speechOwnership';
import {savedBookSeconds,updateBookQueue,type BookQueueTrack} from '../data/bookPlaybackQueue';
import PlaybackScrubber from './PlaybackScrubber';

type Props={
  tracks:BookQueueTrack[];
  active:boolean;
  autoPlay:boolean;
  continuous:boolean;
  background:boolean;
  rate:number;
  onBackgroundChange:(value:boolean)=>void;
  onRateChange:(value:number)=>void;
  onTrackChange:(id:string)=>void;
  onAutoPlayHandled:()=>void;
};

const rates=[.75,1,1.25,1.5,1.75,2];
// A manual chapter selection can remount while the previous offset is still being written.
let recordingWrites=Promise.resolve();
const metadata=(title:string)=>({title,artist:'Torn Veil Ministries',albumTitle:'A House Not Made With Hands'});

export default function NativeBookPlaylist(props:Props){
  const {colors:c}=useAppearance();
  // Manual selection remounts the run. A native track change only updates the reader.
  const [tracks]=useState(()=>props.tracks);
  const [sources]=useState<AudioSource[]>(()=>tracks.map(({source,title})=>
    typeof source==='number'?{assetId:source,name:title}:{uri:source,name:title}));
  const player=useAudioPlaylist({sources,updateInterval:250,loop:'none'});
  const status=useAudioPlaylistStatus(player);
  const config=useRef(props);
  config.current=props;
  const [ready,setReady]=useState(false);
  const [error,setError]=useState('');
  const [sleep,setSleep]=useState(0);
  const [pendingSeek,setPendingSeek]=useState<{index:number;seconds:number}|null>(null);
  const [resolved]=useState(()=>player.sources);
  const alive=useRef(true),restored=useRef(false),restoring=useRef(false);
  const lastIndex=useRef(0),lastWrite=useRef(0),wasPlaying=useRef(false);
  const previousStatus=useRef<AudioPlaylistStatus|null>(null);
  const attempt=useRef(0),starting=useRef(false),remote=useRef(false),ended=useRef(false);
  const deadline=useRef(0),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const seekRevision=useRef(0),seeking=useRef(false);
  const seekTimeout=useRef<ReturnType<typeof setTimeout>|null>(null);

  const persist=useCallback((snapshot:AudioPlaylistStatus,override?:number)=>{
    const track=tracks[snapshot.currentIndex];
    const seconds=override??snapshot.currentTime;
    if(!restored.current||!track||(snapshot.duration<=0&&override!==0)||!Number.isFinite(seconds))return;
    const saved=seconds>=snapshot.duration-.5?0:Math.max(0,seconds);
    recordingWrites=recordingWrites.catch(()=>{}).then(()=>AsyncStorage.setItem(track.storageKey,String(saved)))
      .catch(()=>{if(alive.current)setError('Listening position could not be saved.');});
  },[tracks]);

  const stop=useCallback(()=>{
    attempt.current++;
    starting.current=false;
    speechOwnership.release(stop);
    try{persist(player.currentStatus);}catch{}
    try{player.pause();}catch{}
    if(remote.current){try{player.setActiveForLockScreen(false);}catch{}}
    remote.current=false;
  },[player,persist]);

  const updateQueue=useCallback(()=>{
    updateBookQueue(player,resolved,config.current.continuous&&!deadline.current);
  },[player,resolved]);

  const start=useCallback(async()=>{
    const id=++attempt.current;
    starting.current=true;
    setError('');
    try{
      speechOwnership.claim(stop);
      await Speech.stop();
      await setAudioModeAsync({playsInSilentMode:true,shouldPlayInBackground:config.current.background,interruptionMode:'doNotMix'});
      if(id!==attempt.current||!alive.current||!speechOwnership.owns(stop))return;
      if(!config.current.active||AppState.currentState!=='active'){stop();return;}
      if(ended.current){
        player.skipTo(player.currentIndex);
        ended.current=false;
      }
      updateQueue();
      if(config.current.background){
        player.setActiveForLockScreen(true,metadata(tracks[player.currentIndex]?.title??tracks[0].title),{
          showSeekBackward:true,showSeekForward:true,
          seekBackwardIntervalSeconds:15,seekForwardIntervalSeconds:15,
        });
        remote.current=true;
      }
      player.playbackRate=config.current.rate;
      player.play();
    }catch{
      if(alive.current&&id===attempt.current){stop();setError('Unable to play this recording.');}
    }finally{
      if(id===attempt.current)starting.current=false;
    }
  },[player,stop,tracks,updateQueue]);

  const finishSleep=useCallback(()=>{
    if(timer.current)clearTimeout(timer.current);
    timer.current=null;
    deadline.current=0;
    setSleep(0);
  },[]);
  const checkSleep=useCallback(()=>{
    if(deadline.current&&Date.now()>=deadline.current){
      stop();
      finishSleep();
    }
  },[finishSleep,stop]);

  useLayoutEffect(()=>{
    alive.current=true;
    return ()=>{
      alive.current=false;
      if(timer.current)clearTimeout(timer.current);
      if(seekTimeout.current)clearTimeout(seekTimeout.current);
      stop();
    };
  },[stop]);

  useEffect(()=>{
    if(!props.active)stop();
  },[props.active,stop]);

  useEffect(()=>{
    try{updateQueue();}catch{stop();setError('Unable to update the listening queue.');}
  },[props.continuous,stop,updateQueue]);

  useEffect(()=>{
    const change=AppState.addEventListener('change',state=>{
      if(state!=='active'&&!config.current.background){stop();return;}
      checkSleep();
      const snapshot=player.currentStatus;
      const track=tracks[snapshot.currentIndex];
      if(track&&snapshot.currentIndex!==lastIndex.current){
        lastIndex.current=snapshot.currentIndex;
        config.current.onTrackChange(track.id);
        if(remote.current)player.updateLockScreenMetadata(metadata(track.title));
      }
      persist(snapshot);
    });
    return()=>change.remove();
  },[player,tracks,checkSleep,persist,stop]);

  useEffect(()=>{
    if(!status.isLoaded||status.duration<=0||restoring.current||restored.current)return;
    restoring.current=true;
    void (async()=>{
      try{
        const track=tracks[0];
        await recordingWrites;
        const saved=savedBookSeconds(await AsyncStorage.getItem(track.storageKey),status.duration);
        if(alive.current&&saved>0)await player.seekTo(saved);
      }catch{
        if(alive.current)setError('Listening position could not be restored.');
      }finally{
        if(alive.current){
          restored.current=true;
          lastWrite.current=Date.now();
          setReady(true);
          if(config.current.autoPlay){
            config.current.onAutoPlayHandled();
            if(config.current.active&&AppState.currentState==='active')void start();
          }
        }
      }
    })();
  },[player,start,status.isLoaded,status.duration,tracks]);

  useEffect(()=>{
    if(!ready)return;
    const snapshot=player.currentStatus;
    if(snapshot.currentIndex!==status.currentIndex)return;
    // A delayed OS interruption resume must still respect navigation and audio handoff.
    if(snapshot.playing&&(!config.current.active||!speechOwnership.owns(stop)
      ||(!config.current.background&&AppState.currentState!=='active'))){
      stop();
      return;
    }
    const track=tracks[snapshot.currentIndex];
    if(!track)return;
    const previous=previousStatus.current;
    previousStatus.current=snapshot;
    if(snapshot.currentIndex!==lastIndex.current){
      lastIndex.current=snapshot.currentIndex;
      if(previous&&previous.currentIndex+1===snapshot.currentIndex&&previous.duration>0
        &&previous.currentTime>=previous.duration-1)persist(previous,0);
      ended.current=false;
      seekRevision.current++;
      setPendingSeek(null);
      config.current.onTrackChange(track.id);
      if(remote.current)player.updateLockScreenMetadata(metadata(track.title));
      persist(snapshot);
    }else if(!seeking.current&&((wasPlaying.current&&!snapshot.playing)||(snapshot.playing&&Date.now()-lastWrite.current>=5000))){
      lastWrite.current=Date.now();
      persist(snapshot);
    }
    wasPlaying.current=snapshot.playing;
    // AVQueuePlayer emits an end event. Media3 can report the last item's finished position.
    if(!ended.current&&(status.didJustFinish||(!snapshot.playing&&snapshot.isLoaded&&snapshot.duration>0
      &&snapshot.currentTime>=snapshot.duration-.05))){
      ended.current=true;
      persist(snapshot,0);
      finishSleep();
    }
    checkSleep();
  },[checkSleep,finishSleep,persist,player,ready,status,stop,tracks]);

  useEffect(()=>{
    if(pendingSeek&&(pendingSeek.index!==status.currentIndex||Math.abs(status.currentTime-pendingSeek.seconds)<=1)){
      setPendingSeek(null);
    }
  },[pendingSeek,status.currentIndex,status.currentTime]);

  async function seek(seconds:number){
    const snapshot=player.currentStatus;
    if(!ready||!props.active||seeking.current||!snapshot.isLoaded||snapshot.duration<=0||!Number.isFinite(seconds))return;
    const target=Math.max(0,Math.min(snapshot.duration-.1,seconds));
    const index=snapshot.currentIndex,revision=++seekRevision.current;
    seeking.current=true;
    if(seekTimeout.current)clearTimeout(seekTimeout.current);
    setPendingSeek({index,seconds:target});
    try{
      await player.seekTo(target);
      if(!alive.current||revision!==seekRevision.current||player.currentIndex!==index)return;
      ended.current=false;
      persist(snapshot,target);
      seekTimeout.current=setTimeout(()=>setPendingSeek(null),1500);
    }catch{
      if(alive.current&&revision===seekRevision.current){setPendingSeek(null);setError('Unable to seek.');}
    }finally{seeking.current=false;}
  }

  function adjustRate(){
    const rate=rates[(rates.indexOf(props.rate)+1)%rates.length];
    try{player.playbackRate=rate;props.onRateChange(rate);}catch{setError('Playback speed could not be changed on this device.');}
  }

  function cycleSleep(){
    const next=sleep===0?15:sleep===15?30:sleep===30?60:0;
    finishSleep();
    if(next){
      deadline.current=Date.now()+next*60000;
      setSleep(next);
      timer.current=setTimeout(checkSleep,next*60000);
    }
    try{updateQueue();}catch{stop();setError('Unable to set the sleep timer.');}
  }

  const canControl=ready&&props.active;
  const button=(label:string,action:()=>void)=><Pressable accessibilityRole="button" disabled={!canControl} onPress={action}
    style={{minHeight:44,minWidth:60,alignItems:'center',justifyContent:'center'}}>
    <Text style={[d.type.headline,{color:c.gold}]}>{label}</Text>
  </Pressable>;
  const nativeError=(status as AudioPlaylistStatus&{error?:unknown}).error;
  return <View style={{gap:14,alignItems:'center'}}>
    <PlaybackScrubber key={status.currentIndex} enabled={canControl&&status.isLoaded} duration={status.duration}
      time={pendingSeek?.index===status.currentIndex?pendingSeek.seconds:status.currentTime} onSeek={seek}/>
    <View style={{flexDirection:'row',alignItems:'center',gap:24}}>
      {button('−15s',()=>void seek(player.currentTime-15))}
      <Pressable accessibilityRole="button" accessibilityLabel={status.playing?'Pause book':'Play book'} disabled={!canControl}
        onPress={()=>{if(starting.current)stop();else if(player.playing){player.pause();persist(player.currentStatus);}else void start();}}
        style={{width:80,height:80,borderRadius:40,backgroundColor:c.gold,alignItems:'center',justifyContent:'center',opacity:canControl?1:.4}}>
        <Svg width={36} height={36} viewBox="0 0 24 24"><Path d={status.playing?'M8 4H11V20H8Z M14 4H17V20H14Z':'M8 4L20 12L8 20Z'} fill={c.inverse}/></Svg>
      </Pressable>
      {button('+15s',()=>void seek(player.currentTime+15))}
    </View>
    <View style={{flexDirection:'row',justifyContent:'center',gap:22}}>
      {button(props.rate+'×',adjustRate)}{button(sleep?'Sleep '+sleep+'m':'Sleep timer',cycleSleep)}
    </View>
    <Pressable accessibilityRole="switch" accessibilityState={{checked:props.background}}
      onPress={()=>{stop();props.onBackgroundChange(!props.background);}} style={{minHeight:44,justifyContent:'center'}}>
      <Text style={{color:c.gold,fontWeight:'600',textAlign:'center'}}>{props.background?'Lock Screen listening · On':'Lock Screen listening · Off'}</Text>
    </Pressable>
    {!!(error||nativeError)&&<Text style={{color:c.muted}}>{error||'Unable to load this recording.'}</Text>}
  </View>;
}
