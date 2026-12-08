import React,{useMemo,useRef,useState} from 'react';
import {View,Text,Pressable,ActivityIndicator,ScrollView,useWindowDimensions} from 'react-native';
import {WebView} from 'react-native-webview';
import NarrationControl from './NarrationControl';
import {holyPlaceHtml,type SanctuaryEra} from './holyPlaceHtml';
import {sacredTour,sacredViewpoint} from '../data/sacredViewpoints';
type ViewerProps={era?:SanctuaryEra;immersive?:boolean;station?:string;reduced?:boolean;stationNarration?:Readonly<Record<string,string>>;onStudy?:(station:string)=>void};
export default function HolyPlaceViewer({era='tabernacle',station='',immersive=false,reduced=false,stationNarration,onStudy}:ViewerProps){
 return <HolyPlaceScene key={era+':'+station} era={era} station={station} immersive={immersive} reduced={reduced} stationNarration={stationNarration} onStudy={onStudy}/>;
}
function HolyPlaceScene({era,station,immersive,reduced,stationNarration,onStudy}:Required<Pick<ViewerProps,'era'|'station'|'immersive'|'reduced'>>&Pick<ViewerProps,'stationNarration'|'onStudy'>){
 const {width,height,fontScale}=useWindowDimensions();const wide=immersive&&width>height&&width>=700&&fontScale<=1.25;const viewpoint=sacredViewpoint(era,station);const [controlsOpen,setControlsOpen]=useState(false);
 const tour=useMemo(()=>sacredTour(era),[era]);
 const [tourIndex,setTourIndex]=useState(()=>tour.findIndex(stop=>stop.station===station));
 const selectedTourStop=tour[tourIndex];
 const web=useRef<React.ComponentRef<typeof WebView>>(null);
 const [ready,setReady]=useState(false),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 const source=useMemo(()=>({html:holyPlaceHtml(era,viewpoint?.action||'reset',reduced),baseUrl:'about:blank'}),[era,viewpoint?.action,reduced]);
 React.useEffect(()=>{if(ready||error)return;const timer=setTimeout(()=>setError(true),12000);return()=>clearTimeout(timer);},[ready,error,retry]);
 const control=(action:string)=>web.current?.injectJavaScript('window.pmHolyPlace&&window.pmHolyPlace('+JSON.stringify(action)+');true;');
 function moveTour(step:number){
  const next=tourIndex+step;
  if(!ready||error||next<0||next>=tour.length)return;
  control(tour[next].action);
  setTourIndex(next);
 }
 const btn=(label:string,action:string)=><Pressable key={action} accessibilityRole="button" disabled={!ready||error} onPress={()=>{if(action==='reset')setTourIndex(-1);else if(action===viewpoint?.action)setTourIndex(tour.findIndex(stop=>stop.station===station));control(action);}} style={{minHeight:44,flexGrow:1,paddingHorizontal:10,justifyContent:'center',alignItems:'center',backgroundColor:'#392D20',borderRadius:12,opacity:ready&&!error?1:.5}}><Text style={{color:'#F0D7A5',fontWeight:'600'}}>{label}</Text></Pressable>;
 return <View style={{flex:immersive?1:undefined,minHeight:0,gap:8,padding:immersive?8:12,backgroundColor:'#1E1812',borderRadius:immersive?0:20}}>
 <Text accessibilityRole="header" style={{fontFamily:'Georgia',fontSize:immersive?19:23,color:'#FFF0D3'}}>{era==='eden'?'Walk through the garden':era==='church'?'Inside the Christian sanctuary':era==='solomon'?'Inside Solomon’s Temple':era==='herodian'?'Inside the Herodian sanctuary':'Inside the Holy Place'}</Text>
 <Text style={{color:'#D6C4A5',lineHeight:20}}>{era==='eden'?'Drag to look around. Follow the garden path or choose a viewpoint.':'Drag to look around. Move along the central aisle or select a viewpoint.'}</Text>
 {station!==''&&<Text style={{color:'#E5C78C',fontSize:13,lineHeight:19}}>{viewpoint?viewpoint.label+' · '+viewpoint.note:'The selected station is not modeled in this interior view. Explore the overview or return to Study.'}</Text>}
 <View style={{flex:immersive?1:undefined,minHeight:0,flexDirection:wide?'row':'column',gap:8}}>
 <View style={{flex:immersive?1:undefined,minHeight:immersive?80:340,height:immersive?undefined:340,borderRadius:12,overflow:'hidden',backgroundColor:'#211A14'}}>
 {!error&&<WebView key={retry} ref={web} source={source} style={{flex:1,backgroundColor:'#211A14'}} originWhitelist={['about:blank','data:*']} onShouldStartLoadWithRequest={r=>r.url==='about:blank'||r.url.startsWith('data:text/html')} javaScriptEnabled javaScriptCanOpenWindowsAutomatically={false} setSupportMultipleWindows={false} allowFileAccess={false} allowFileAccessFromFileURLs={false} allowUniversalAccessFromFileURLs={false} mixedContentMode="never" sharedCookiesEnabled={false} thirdPartyCookiesEnabled={false} incognito scrollEnabled={false} bounces={false} onMessage={e=>{if(e.nativeEvent.data==='ready'){if(retry&&selectedTourStop)control(selectedTourStop.action);setReady(true);}else if(e.nativeEvent.data==='error')setError(true);}} onError={()=>setError(true)} onContentProcessDidTerminate={()=>{setReady(false);setError(true);}} onRenderProcessGone={()=>{setReady(false);setError(true);}}/>}
 {!ready&&!error&&<View pointerEvents="none" style={{position:'absolute',top:0,bottom:0,left:0,right:0,justifyContent:'center',alignItems:'center'}}><ActivityIndicator color="#E5C78C"/></View>}
 {error&&<View style={{flex:1,justifyContent:'center',padding:18,gap:14}}><Text style={{color:'#FFF0D3'}}>This viewer is unavailable on your device. You can still use the photographs and station readings.</Text><Pressable accessibilityRole="button" onPress={()=>{setReady(false);setError(false);setRetry(v=>v+1);}}><Text style={{color:'#E5C78C'}}>Retry viewer</Text></Pressable></View>}
 </View>
 <View style={{width:wide?Math.min(260,width*.30):undefined,gap:6,flexShrink:0}}>
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>{[['Forward','forward'],['Back','back'],['Reset','reset'],...(viewpoint&&viewpoint.action!=='reset'?[['Station view',viewpoint.action]]:[])].map(([a,b])=>btn(a,b))}</View>
 {immersive&&<Pressable accessibilityRole="button" accessibilityState={{expanded:controlsOpen}} onPress={()=>setControlsOpen(v=>!v)} style={{minHeight:44,justifyContent:'center',alignItems:'center'}}><Text style={{color:'#E5C78C',fontWeight:'600'}}>{controlsOpen?'Hide viewpoints −':'Viewpoints & zoom +'}</Text></Pressable>}
 {(controlsOpen||!immersive)&&<ScrollView style={{flexGrow:0,maxHeight:wide?Math.max(74,height*.44):immersive?Math.max(74,Math.min(210,height*.27)):undefined}} contentContainerStyle={{gap:8,paddingBottom:6}}>{tour.length>0&&<View style={{gap:6}}>
 <Text accessibilityLiveRegion="polite" style={{color:'#FFF0D3'}}>{tourIndex<0?'Guided viewpoints':tour[tourIndex].label+' · '+(tourIndex+1)+' / '+tour.length}</Text>
 {selectedTourStop&&<Text style={{color:'#D6C4A5'}}>{selectedTourStop.note}</Text>}
 {selectedTourStop&&stationNarration?.[selectedTourStop.station]&&<NarrationControl key={selectedTourStop.station}
  text={stationNarration[selectedTourStop.station]} voiceProfile="study" active={ready&&!error&&(controlsOpen||!immersive)} label="Listen to viewpoint"/>}
 {selectedTourStop&&onStudy&&<Pressable accessibilityRole="button" onPress={()=>onStudy(selectedTourStop.station)} style={{minHeight:44,justifyContent:'center'}}>
  <Text style={{color:'#F0D7A5',fontWeight:'600'}}>Read station notes and sources ›</Text>
 </Pressable>}
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>
 {([['Previous stop',-1],[tourIndex<0?'Start tour':'Next stop',1]] as const).map(([label,step])=>{
  const disabled=!ready||error||tourIndex+step<0||tourIndex+step>=tour.length;
  return <Pressable key={step} accessibilityRole="button" disabled={disabled} onPress={()=>moveTour(step)} style={{minHeight:44,flexGrow:1,justifyContent:'center',paddingHorizontal:10,opacity:disabled?.5:1}}><Text style={{color:'#F0D7A5'}}>{label}</Text></Pressable>;
 })}
 </View></View>}
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{[['Step left','left'],['Step right','right'],['Zoom +','in'],['Zoom −','out']].map(([a,b])=>btn(a,b))}</View>
 <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{(era==='eden'?[['Garden path','garden'],['River','river'],['Tree of life','tree']]:era==='church'?[['Nave','nave'],['Royal Doors','doors'],['Candles','candles']]:[[era==='solomon'?'Lampstands':'Lampstand','lamp'],[era==='solomon'?'Tables':'Bread table','bread'],['Incense altar','incense'],[era==='solomon'?'Inner doors':'Veil','veil']]).map(([a,b])=>btn(a,b))}</View>
 <Text style={{color:'#D6C4A5',fontSize:12,lineHeight:18}}>Computer-rendered educational reconstruction · approximate dimensions and interpretive materials, not photorealistic or archaeological documentation. {era==='eden'?'Illustrative landscape inspired by Genesis 2–3; not an identified geographical location.':era==='church'?'Representative Orthodox nave with stylized icon panels and closed Royal Doors; not a particular historic church. Real church photography remains available.':era==='solomon'?'Inner doors remain closed. Ten lampstands and ten tables follow 2 Chronicles 4:7–8; their exact forms and table arrangement are interpretive. See 1 Kings 6–7.':era==='herodian'?'The inner veil remains closed. Josephus describes the lampstand, bread table, incense altar and empty innermost chamber (Jewish War 5.5.5). No Ark is depicted.':'The veil remains closed. Exodus 25–26; 30:1–6; Leviticus 24:5–9.'}</Text></ScrollView>}
 {!controlsOpen&&immersive&&<Text style={{color:'#D6C4A5',fontSize:Math.min(14,11*fontScale)}}>Illustrative reconstruction · not photorealistic</Text>}
 </View></View>
 </View>;
}
