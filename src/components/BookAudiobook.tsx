import React,{useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {AppState,Platform,Pressable,Text,View,Alert} from 'react-native';
import {useIsFocused} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';
import * as DocumentPicker from 'expo-document-picker';
import {File} from 'expo-file-system';
import {useAuth} from '../auth/Auth';
import {useAppearance,GlassBackdrop,sanctuaryDesign as d} from '../theme/Appearance';
import Svg,{Path} from 'react-native-svg';
import ActualBookCover,{bookCoverKey} from './ActualBookCover';
import {claimSpeech,releaseSpeech} from './NarrationControl';
import {parseAudiobook,splitNarration,type Audiobook} from '../data/audiobook';

type Position={track:number;chunk:number};
type BookRequest={id:number;mode:'Listen'|'Read'|'Study';play?:boolean};
type Voice=Awaited<ReturnType<typeof Speech.getAvailableVoicesAsync>>[number];
export default function BookAudiobook({preview,study,request}:{preview:Audiobook;study:React.ReactNode;request?:BookRequest}){const {session}=useAuth();return <Player key={session?.user.id||'guest'} owner={session?.user.id||'guest'} preview={preview} study={study} request={request}/>;}
function Player({owner,preview,study,request}:{owner:string;preview:Audiobook;study:React.ReactNode;request?:BookRequest}){
 const {colors:c}=useAppearance();const focused=useIsFocused();
 const key='pm.audiobook.v1.'+owner,positionKey=key+'.position',coverKey=bookCoverKey(owner);
 const [imported,setImported]=useState<Audiobook|null>(null),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const book=imported||preview;
 const tracks=useMemo(()=>book.tracks.map(t=>({...t,chunks:splitNarration(t.text,Math.min(1200,Speech.maxSpeechInputLength||1200))})),[book]);
 const [position,setPosition]=useState<Position>({track:0,chunk:0}),[playing,setPlaying]=useState(false),[rate,setRate]=useState(.9),[auto,setAuto]=useState(true),[voices,setVoices]=useState<Voice[]>([]),[voice,setVoice]=useState(''),[expanded,setExpanded]=useState(false),[mode,setMode]=useState<'Listen'|'Read'|'Study'>('Listen'),[settings,setSettings]=useState(false),[paused,setPaused]=useState(false);
 const generation=useRef(0),alive=useRef(true),pos=useRef(position);pos.current=position;
 const autoRef=useRef(auto);autoRef.current=auto;
 const saveQueue=useRef<Promise<unknown>>(Promise.resolve());
 const handledRequest=useRef<number|null>(null);const starting=useRef(false);
 const [readerSize,setReaderSize]=useState(19);
 const stop=useCallback(()=>{generation.current++;if(releaseSpeech(stop))void Speech.stop().catch(()=>{});if(alive.current){setPlaying(false);setPaused(false);}},[]);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;stop();};},[stop]);
 useEffect(()=>{if(!focused)stop();},[focused,stop]);
 useEffect(()=>{const sub=AppState.addEventListener('change',s=>{if(s!=='active')stop()});return()=>sub.remove()},[stop]);
 useEffect(()=>{let valid=true;Promise.all([AsyncStorage.getItem(key),AsyncStorage.getItem(positionKey)]).then(([raw,saved])=>{if(!valid)return;const loaded=raw?parseAudiobook(raw):null;setImported(loaded);const b=loaded||preview;if(saved){const p=JSON.parse(saved);if(p.edition===b.edition&&Number.isInteger(p.track)&&p.track>=0&&p.track<b.tracks.length&&Number.isInteger(p.chunk)&&p.chunk>=0)setPosition({track:p.track,chunk:p.chunk});}}).catch(()=>{if(valid)setNotice('Unable to restore saved audiobook. You can import it again.');}).finally(()=>{if(valid)setReady(true)});Speech.getAvailableVoicesAsync().then(v=>{if(valid){const en=v.filter(x=>x.language.toLowerCase().startsWith('en')).sort((a,b)=>Number(b.quality==='Enhanced')-Number(a.quality==='Enhanced'));setVoices(en);}}).catch(()=>{});return()=>{valid=false}},[]);
 function move(p:Position){const t=tracks[p.track];if(!t)return;const next={track:p.track,chunk:Math.max(0,Math.min(t.chunks.length-1,p.chunk))};pos.current=next;setPosition(next);saveQueue.current=saveQueue.current.catch(()=>{}).then(()=>AsyncStorage.setItem(positionKey,JSON.stringify({...next,edition:book.edition}))).catch(()=>{if(alive.current)setNotice('Unable to save listening position.');});}
 async function start(at=pos.current){
  if(!ready||!focused||!tracks[at.track]||starting.current)return;
  starting.current=true;
  stop();claimSpeech(stop);const id=++generation.current;setPlaying(true);setNotice('');
  try{await Speech.stop();}catch{}finally{starting.current=false;}
  if(id!==generation.current||!alive.current)return;
  const selectedVoice=voices.find(v=>v.identifier===voice)||voices[0];
  // Keep the next utterance queued natively before the current one finishes.
  // This avoids a JS round trip at each sentence boundary. Bound the queue to two.
  let cursor={track:at.track,chunk:Math.min(at.chunk,tracks[at.track].chunks.length-1)};
  let outstanding=0,ended=false;
  function valid(){return alive.current&&generation.current===id;}
  function fill(){
   while(valid()&&outstanding<2&&!ended){
    const t=cursor.track,i=cursor.chunk,track=tracks[t];
    if(!track){ended=true;break;}
    const chunk=track.chunks[i];
    if(!chunk){if(autoRef.current&&t+1<tracks.length){cursor={track:t+1,chunk:0};continue;}ended=true;break;}
    cursor={track:t,chunk:i+1};outstanding++;
    try{Speech.speak(chunk,{language:selectedVoice?.language||'en-US',voice:selectedVoice?.identifier,rate,pitch:1,
      onStart:()=>{if(valid())move({track:t,chunk:i});},
      onDone:()=>{if(!valid())return;outstanding--;fill();if(ended&&outstanding===0)stop();},
      onStopped:()=>{if(valid())stop();},onError:()=>{if(valid()){setNotice('Narration failed. Try another voice in playback settings.');stop();}}});}
    catch{setNotice('Unable to start narration.');stop();return;}
   }
  }
  fill();
 }
 useEffect(()=>{if(!focused||!ready||!request||handledRequest.current===request.id)return;handledRequest.current=request.id;setMode(request.mode);setExpanded(false);setSettings(false);if(request.play&&imported&&!playing)void start();},[request,ready,focused]);
 async function togglePlayback(){
  if(Platform.OS==='ios'&&playing){
   try{if(paused){await Speech.resume();if(alive.current)setPaused(false);}else{await Speech.pause();if(alive.current)setPaused(true);}}catch{stop();}return;
  }
  if(playing){stop();return;}
  await start();
 }

 async function importBook(){
  if(busy)return;stop();setBusy(true);setNotice('');
  try{const result=await DocumentPicker.getDocumentAsync({type:['application/json','text/plain','application/octet-stream'],copyToCacheDirectory:true});if(result.canceled)return;const asset=result.assets[0];if(asset.size&&asset.size>1500000)throw Error('Audiobook file is too large.');const raw=await new File(asset.uri).text();const b=parseAudiobook(raw);await saveQueue.current;await AsyncStorage.setItem(key,JSON.stringify(b));if(b.cover)await AsyncStorage.setItem(coverKey,b.cover);else await AsyncStorage.removeItem(coverKey);await AsyncStorage.removeItem(positionKey);if(alive.current){setImported(b);setPosition({track:0,chunk:0});setNotice('Book ready. Press Play to listen.');setMode('Listen');setSettings(false);}}catch(e){if(alive.current)setNotice(e instanceof Error?e.message:'Import failed.');}finally{if(alive.current)setBusy(false);}
 }
 function removeBook(){Alert.alert('Remove imported book?','This removes the local manuscript and saved listening position from this account on this device.',[{text:'Cancel',style:'cancel'},{text:'Remove',style:'destructive',onPress:()=>{stop();setBusy(true);void (async()=>{try{await saveQueue.current;await AsyncStorage.multiRemove([key,positionKey,coverKey]);if(alive.current){setImported(null);setPosition({track:0,chunk:0});setNotice('Private import removed.');}}catch{if(alive.current)setNotice('Unable to remove import.');}finally{if(alive.current)setBusy(false);}})();}}]);}
 const track=tracks[position.track]||tracks[0],chunk=Math.min(position.chunk,Math.max(0,track.chunks.length-1));
 const button=(label:string,fn:()=>void,disabled=false)=><Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={fn} style={({pressed})=>({minHeight:44,paddingHorizontal:d.space.base,paddingVertical:d.space.md,borderRadius:d.radius.control,justifyContent:'center',alignItems:'center',opacity:disabled?.4:pressed?.65:1})}><Text style={[d.type.headline,{color:c.gold}]}>{label}</Text></Pressable>;
 const progress=(chunk+1)/Math.max(1,track.chunks.length);
 const totalSegments=tracks.reduce((n,t)=>n+t.chunks.length,0);
 const overall=Math.round((tracks.slice(0,position.track).reduce((n,t)=>n+t.chunks.length,0)+chunk)/Math.max(1,totalSegments)*100);
 const playingNow=playing&&!paused;
 const selectMode=(m:'Listen'|'Read'|'Study')=>{setMode(m);setExpanded(false);setSettings(false);};
 return <View style={{gap:d.space.base}}>
  <View style={{alignItems:'center',gap:d.space.md,paddingVertical:d.space.sm}}>
   <ActualBookCover cover={book.cover} width={156}/>
   <Text accessibilityRole="header" style={[d.type.title,{color:c.text,textAlign:'center'}]}>{book.title}</Text>
   <Text style={[d.type.supporting,{color:c.muted,textAlign:'center'}]}>From Adam to Christ · Alberto Carlesimo</Text>
  </View>
  <View style={{flexDirection:'row',padding:4,gap:4,borderRadius:d.radius.pill,borderWidth:1,borderColor:c.border,overflow:'hidden'}}>
   <GlassBackdrop/>
   {(['Listen','Read','Study'] as const).map(m=><Pressable key={m} accessibilityRole="tab" accessibilityState={{selected:mode===m}} onPress={()=>selectMode(m)} style={{flex:1,minHeight:44,borderRadius:d.radius.pill,backgroundColor:mode===m?c.gold:'transparent',alignItems:'center',justifyContent:'center'}}><Text style={[d.type.headline,{color:mode===m?c.inverse:c.text}]}>{m}</Text></Pressable>)}
  </View>
  {!ready?<Text style={[d.type.body,{color:c.muted,textAlign:'center'}]}>Opening your book…</Text>:<>
   {!imported&&<View style={{gap:6,padding:d.space.base,borderRadius:d.radius.panel,borderWidth:1,borderColor:c.border,backgroundColor:c.panel}}>
    <Text style={[d.type.headline,{color:c.text}]}>Companion preview</Text><Text style={[d.type.supporting,{color:c.muted}]}>Add your private book file once for the complete manuscript and original cover.</Text>
    {button(busy?'Opening file…':'Add complete book',()=>void importBook(),busy)}
   </View>}
   {mode!=='Study'&&<>
    <View style={{alignItems:'center',gap:d.space.sm,paddingVertical:d.space.md}}>
     <Text style={[d.type.eyebrow,{color:c.gold}]}>SECTION {position.track+1} OF {tracks.length}</Text>
     <Text style={[d.type.section,{color:c.text,textAlign:'center'}]}>{track.title}</Text>
     <View accessibilityRole="progressbar" accessibilityValue={{min:0,max:100,now:Math.round(progress*100)}} style={{width:'100%',height:4,backgroundColor:c.border,borderRadius:2,overflow:'hidden'}}><View style={{width:(progress*100)+'%',height:4,backgroundColor:c.gold}}/></View>
     <Text style={[d.type.supporting,{color:c.muted}]}>{Math.round(progress*100)}% of this section · {overall}% of book</Text>
     <View style={{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:d.space.lg,width:'100%'}}>
      {button('‹ Prev',()=>{stop();move({track:position.track-1,chunk:0});},position.track===0||busy)}
      <Pressable accessibilityRole="button" accessibilityLabel={playingNow?'Pause book':paused?'Resume book':'Play book'} disabled={busy} onPress={()=>void togglePlayback()} style={({pressed})=>({width:76,height:76,borderRadius:38,backgroundColor:c.gold,alignItems:'center',justifyContent:'center',opacity:pressed?.78:1})}>
       <Svg width={34} height={34} viewBox="0 0 24 24" accessible={false}><Path d={playingNow?'M8 4H11V20H8Z M14 4H17V20H14Z':'M8 4L20 12L8 20Z'} fill={c.inverse}/></Svg>
      </Pressable>
      {button('Next ›',()=>{stop();move({track:position.track+1,chunk:0});},position.track>=tracks.length-1||busy)}
     </View>
     <Text style={[d.type.headline,{color:c.text}]}>{playingNow?'Playing':paused?'Paused':'Play audiobook'}</Text>
    </View>
    <View style={{flexDirection:'row',justifyContent:'space-between',flexWrap:'wrap',borderTopWidth:1,borderColor:c.border}}>
     {button(expanded?'Hide contents':'Contents',()=>{setExpanded(v=>!v);setSettings(false)})}
     {button(settings?'Done':'Playback settings',()=>{setSettings(v=>!v);setExpanded(false)})}
    </View>
    {expanded&&<View style={{gap:0}}>{tracks.map((t,i)=><Pressable key={t.id} accessibilityRole="button" accessibilityState={{selected:i===position.track}} onPress={()=>{stop();move({track:i,chunk:0});setExpanded(false);}} style={{paddingVertical:d.space.base,minHeight:48,borderBottomWidth:1,borderColor:c.border}}><Text style={[d.type.body,{color:i===position.track?c.gold:c.text}]}>{t.title}{i===position.track?'  ✓':''}</Text></Pressable>)}</View>}
    {settings&&<View style={{gap:4,padding:d.space.md,backgroundColor:c.panel,borderRadius:d.radius.panel}}>
     {button('Speed '+rate.toFixed(1)+'×',()=>{stop();setRate(v=>v>=1.3?.7:Math.round((v+.2)*10)/10);})}
     {button('Voice: '+(voices.find(v=>v.identifier===voice)?.name||voices[0]?.name||'System default'),()=>{stop();const i=voices.findIndex(v=>v.identifier===voice);setVoice(voices[(i+1)%voices.length]?.identifier||'');},!voices.length)}
     {button(auto?'Continue automatically: on':'Continue automatically: off',()=>{stop();setAuto(v=>!v);})}
     {button('Replay previous segment',()=>{stop();move({track:position.track,chunk:Math.max(0,chunk-1)});})}
     {button('Skip segment',()=>{stop();move({track:position.track,chunk:chunk+1});},chunk>=track.chunks.length-1)}
     {imported&&button('Replace private edition',()=>void importBook(),busy)}
     {imported&&button('Remove private edition',removeBook,busy)}
     <Text style={[d.type.supporting,{color:c.muted}]}>Uses your installed device voice. Playback stops when you leave this screen or lock your device. On iPhone, turn off silent mode if needed.</Text>
    </View>}
    {mode==='Read'&&<View style={{gap:d.space.md,paddingVertical:d.space.md}}>
     <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderBottomWidth:1,borderColor:c.border}}>{button('A−',()=>setReaderSize(v=>Math.max(15,v-2)))}<Text style={[d.type.supporting,{color:c.muted}]}>Text size</Text>{button('A+',()=>setReaderSize(v=>Math.min(31,v+2)))}</View>
     {track.text.split(/\n\s*\n/).filter(Boolean).map((paragraph,i)=><Text key={i} selectable style={{fontFamily:Platform.OS==='ios'?'Georgia':undefined,color:c.text,fontSize:readerSize,lineHeight:Math.round(readerSize*1.65)}}>{paragraph}</Text>)}
     {button('Next section ›',()=>{stop();move({track:position.track+1,chunk:0});},position.track>=tracks.length-1)}
    </View>}
   </>}
   {mode==='Study'&&study}
  </>}
  {!!notice&&<Text accessibilityLiveRegion="polite" style={[d.type.supporting,{color:c.muted}]}>{notice}</Text>}
 </View>;
}
