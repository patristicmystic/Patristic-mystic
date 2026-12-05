import React,{useState,useEffect} from 'react';
import {View,Text,Pressable,Modal,ScrollView,Image,Linking} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAudioPlayer,useAudioPlayerStatus,setAudioModeAsync} from 'expo-audio';
import Svg,{Path} from 'react-native-svg';
import {earlyTeachings,originalPodcast,type EarlyTeaching} from '../data/earlyTeachings';
import {useAppearance,sanctuaryDesign as d} from '../theme/Appearance';
const logo=require('../../assets/images/original-door.webp');
function time(v:number){const t=Math.max(0,Math.floor(Number.isFinite(v)?v:0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');}

export function AudioPlayer({episode,onClose}:{episode:EarlyTeaching;onClose:()=>void}){
 const {colors:c}=useAppearance();
 const player=useAudioPlayer(episode.audio,{updateInterval:500});
 const status=useAudioPlayerStatus(player);
 const [rate,setRate]=useState(1);
 const [error,setError]=useState('');
 const [ready,setReady]=useState(false);
 useEffect(()=>{let active=true;setAudioModeAsync({playsInSilentMode:true}).then(()=>{if(active)setReady(true)}).catch(()=>{if(active)setError('Unable to configure audio playback.')});return()=>{active=false}},[]);
 const barWidth=React.useRef(0);
 const duration=status.duration||0;
 const position=status.currentTime||0;
 const progress=duration>0?Math.min(1,Math.max(0,position/duration)):0;
 const seek=(offset:number)=>void player.seekTo(Math.max(0,Math.min(duration,position+offset))).catch(()=>setError('Unable to seek.'));
 function toggle(){try{if(status.playing)player.pause();else{if(duration>0&&position>=duration-0.5)void player.seekTo(0).then(()=>player.play()).catch(()=>setError('Unable to restart.'));else player.play();}}catch{setError('Unable to play this recording.');}}
 const action=(label:string,fn:()=>void,disabled=false)=><Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={fn} style={{minHeight:48,padding:14,borderRadius:14,borderWidth:1,borderColor:c.border,alignItems:'center',justifyContent:'center',opacity:disabled?.45:1}}><Text style={{color:c.gold,fontWeight:'600'}}>{label}</Text></Pressable>;
 return <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
  <SafeAreaView style={{flex:1,backgroundColor:c.background}}>
   <ScrollView contentContainerStyle={{padding:24,gap:24,alignItems:'center',width:'100%',maxWidth:660,alignSelf:'center'}}>
    <View style={{width:'100%',alignItems:'flex-start'}}>{action('‹ Early Teachings',onClose)}</View>
    <View style={{width:'100%',aspectRatio:1,maxWidth:300,backgroundColor:c.hero,borderRadius:28,borderWidth:1,borderColor:c.heroLine,justifyContent:'center',alignItems:'center',gap:20,padding:20}}>
     <Image source={logo} style={{width:100,height:100,borderRadius:18}} accessibilityLabel="Original Torn Veil Ministries door logo"/>
     <Text style={{...d.type.eyebrow,color:'#E5C78C',textAlign:'center'}}>TORN VEIL MINISTRIES</Text>
     <Text style={{...d.type.section,color:c.onHero,textAlign:'center'}}>The Early Teachings</Text>
    </View>
    <Text style={{...d.type.title,color:c.text,textAlign:'center'}}>{episode.title}</Text>
    <Text style={{...d.type.supporting,color:c.muted}}>Originally published {episode.date}</Text>
    <View style={{width:'100%',gap:8}}>
     <Pressable accessibilityRole="adjustable" accessibilityLabel="Playback progress" accessibilityValue={{min:0,max:100,now:Math.round(progress*100)}} accessibilityActions={[{name:'increment'},{name:'decrement'}]} onAccessibilityAction={e=>seek(e.nativeEvent.actionName==='increment'?15:-15)} onPress={e=>{const x=e.nativeEvent.locationX; if(duration&&barWidth.current>0)void player.seekTo(Math.min(duration,Math.max(0,x/barWidth.current*duration))).catch(()=>setError('Unable to seek.'));}} onLayout={e=>{barWidth.current=e.nativeEvent.layout.width}} style={{height:32,justifyContent:'center'}}>
      <View pointerEvents="none" style={{height:5,backgroundColor:c.border,borderRadius:3,overflow:'hidden'}}><View style={{width:(progress*100)+'%',height:5,backgroundColor:c.gold}}/></View>
     </Pressable>
     <View style={{flexDirection:'row',justifyContent:'space-between'}}><Text style={{color:c.muted}}>{time(position)}</Text><Text style={{color:c.muted}}>{duration?time(duration):'~'+episode.minutes+':00'}</Text></View>
    </View>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:16}}>
     {action('−15s',()=>seek(-15),!status.isLoaded)}
     <Pressable accessibilityRole="button" accessibilityLabel={status.playing?'Pause':'Play'} disabled={!ready||!status.isLoaded} onPress={toggle} style={{width:76,height:76,borderRadius:38,backgroundColor:c.gold,alignItems:'center',justifyContent:'center',opacity:ready&&status.isLoaded?1:.45}}>
      <Svg width={32} height={32} viewBox="0 0 32 32"><Path d={status.playing?'M9 6H13V26H9Z M19 6H23V26H19Z':'M10 5L26 16L10 27Z'} fill={c.inverse}/></Svg>
     </Pressable>
     {action('+15s',()=>seek(15),!status.isLoaded)}
    </View>
    {action(rate+'× speed',()=>{const next=rate===1?1.25:rate===1.25?1.5:rate===1.5?2:1;try{player.playbackRate=next;setRate(next)}catch{setError('Playback speed unavailable.')}},!status.isLoaded)}
    {!status.isLoaded&&!error&&!status.error&&<Text style={{color:c.muted}}>Loading original audio…</Text>}
    {(error||status.error)&&<Text style={{color:c.muted}}>The recording could not be played. Try reopening this episode or use the original podcast link.</Text>}
    <Text style={{...d.type.body,color:c.text,textAlign:'center'}}>{episode.description}</Text>
    <Text style={{...d.type.supporting,color:c.muted,textAlign:'center'}}>Original archive · previously released as Newness of Life Ministries.</Text>
    {action('Original podcast source ›',()=>void Linking.openURL(originalPodcast).catch(()=>setError('Unable to open source.')))}
   </ScrollView>
  </SafeAreaView>
 </Modal>;
}
export default function EarlyTeachings(){
 const {colors:c}=useAppearance();
 const [selected,setSelected]=useState<EarlyTeaching|null>(null);
 return <View style={{gap:12}}>
  <View style={{backgroundColor:c.hero,borderColor:c.heroLine,borderWidth:1,borderRadius:d.radius.hero,padding:20,gap:12}}>
   <View style={{flexDirection:'row',gap:14,alignItems:'center'}}>
    <Image source={logo} style={{width:64,height:64,borderRadius:14}} accessibilityLabel="Torn Veil Ministries logo"/>
    <View style={{flex:1,gap:4}}><Text style={{...d.type.eyebrow,color:'#E5C78C'}}>THE ARCHIVE · 2020</Text><Text style={{...d.type.title,color:c.onHero}}>The Early Teachings</Text></View>
   </View>
   <Text style={{...d.type.body,color:'#D6C4A5'}}>Six original audio teachings from the ministry archive, presented under the Torn Veil Ministries name.</Text>
   <Text style={{...d.type.supporting,color:'#D6C4A5'}}>6 episodes · approximately 2 hours 10 minutes</Text>
  </View>
  <View style={{backgroundColor:c.panel,borderWidth:1,borderColor:c.border,borderRadius:d.radius.panel,overflow:'hidden'}}>
   {earlyTeachings.map((ep,i)=><Pressable key={ep.id} accessibilityRole="button" accessibilityLabel={'Listen to '+ep.title} onPress={()=>setSelected(ep)} style={({pressed})=>({padding:16,flexDirection:'row',alignItems:'center',gap:14,borderBottomWidth:i===earlyTeachings.length-1?0:1,borderColor:c.border,opacity:pressed?.65:1})}>
    <View style={{width:46,height:46,borderRadius:23,backgroundColor:c.quiet,alignItems:'center',justifyContent:'center'}}><Svg width={20} height={20} viewBox="0 0 24 24"><Path d="M8 4L21 12L8 20Z" fill={c.gold}/></Svg></View>
    <View style={{flex:1,gap:4}}><Text style={{...d.type.headline,color:c.text}}>{ep.title}</Text><Text style={{...d.type.supporting,color:c.muted}}>{ep.minutes} min · 2020</Text></View>
   </Pressable>)}
  </View>
  {selected&&<AudioPlayer key={selected.id} episode={selected} onClose={()=>setSelected(null)}/>}
 </View>;
}
